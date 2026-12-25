// En paralelo, parte 3 (T-157, D-254 › 2, 3, 5, 8 y 9): los frentes que trabajan en una copia del proyecto mientras
// el usuario sigue con el chat del proyecto. Empezar (la copia y el primer mensaje), saber de qué proyecto es una
// carpeta, juntar al terminar cada turno (y cada minuto lo que quedó esperando), traer lo del proyecto antes de cada
// turno de la copia, terminar y descartar. Lo de git está en `infra/copias.ts`; esto decide cuándo.
import { existsSync } from 'node:fs'
import { dirname } from 'node:path'
import type { CopiaParalelo } from '../../compartido/puente'
import { type FichaPapelera, instruccionPapelera, sinContar } from '../core/papelera'
import {
  type Copia,
  type DatosCopias,
  frentesFueraDelAvance,
  instruccionPonerseAlDia,
  juntadosSinContar,
  LINEA_DEPENDENCIAS,
  nombreSeguro,
  type PuedeParalelo,
  puedeIrEnParalelo,
  sumarHechos,
} from '../core/paralelo'
import {
  borrarCopia,
  cambiadosEnLaCopia,
  carpetaDeCopia,
  crearCopia,
  deQuien,
  faltaParaTerminar,
  guardarCopias,
  type Juntado,
  juntar,
  leerArchivoCopias,
  mismaRuta,
  sinGuardar,
  traerALaCopia,
  ultimoCambioDeEstado,
} from '../infra/copias'
import {
  anotarDicha,
  enPapelera,
  limpiarPapelera,
  PapeleraLlena,
  papeleraDe,
  papeleraEntera,
} from '../infra/papelera'

/** Cada cuánto se prueba juntar lo que quedó esperando (PA-8: «en menos de un minuto»). */
export const VUELTA_MS = 45_000

export interface DependenciasParalelo {
  /** La carpeta de datos de Iridium (`copias.json` y `copias/`). */
  datos: string
  /** Si la IA de esa carpeta (el proyecto o una copia) está trabajando. */
  trabajando: (ruta: string) => boolean
  /** Le manda un mensaje a la conversación de esa carpeta, como Continuar. */
  mandar: (ruta: string, texto: string, nueva: boolean) => Promise<void>
  /** «A la vez» de Ajustes › Capacidades (D-254 › 8). */
  aLaVez: () => Promise<number>
  /** Cambió algo de las copias de ese proyecto (para la ventana). */
  alCambio: (proyecto: string) => void
  /** Se juntó algo con el proyecto: sube solo como siempre (D-222). */
  alJuntar?: (proyecto: string) => void
  registrar?: (texto: string) => void
  ahora?: () => number
  /** Cuándo cambió por última vez el `estado.md` general en un commit (ms); por defecto, lo dice git. */
  ultimoEstado?: (proyecto: string) => Promise<number | null>
  /** Se borró una copia (a mano o sola, D-274 › 6): la conversación de esa carpeta se olvida. */
  alTerminar?: (carpeta: string) => void
}

/**
 * Una copia del avance quieta se cierra en la vuelta recién pasado este tiempo desde que se abrió (D-274 › 6): así no se
 * cierra entre que se crea y su IA empieza; lo normal es que la cierre el avance solo apenas termina el paso.
 */
export const CERRAR_QUIETA_MS = 5 * 60_000

/** Lo que se suma a la instrucción con otra IA trabajando en el mismo proyecto (D-274 › 9). */
export const INSTRUCCION_OTRA_IA =
  'Otra IA trabaja en paralelo en este proyecto: si una prueba falla por tiempo, vuelve a correr solo esa antes de buscar el error.'

/** Lo que el avance solo deja afuera por las copias (D-254 › 10). */
export interface FueraDelAvance {
  /** Los proyectos donde trabaja la IA de alguna de sus copias: cuentan como con una sesión en marcha. */
  trabajando: string[]
  /** Por proyecto, las carpetas de los frentes que no toma: con copia abierta o que chocan con una. */
  frentes: { ruta: string; carpetas: string[] }[]
  /**
   * Las copias abiertas sin su IA trabajando (T-258): el enjambre sigue el paso de su frente dentro de esa misma copia,
   * en vez de esperar a que se cierre.
   */
  quietas: { ruta: string; frente: string; carpeta: string }[]
  /**
   * Las copias que abrió el avance solo y no se pudieron juntar (T-285), sin su IA trabajando: el avance las retoma con
   * el pedido de juntar. Si no, su frente y los que chocan con él quedan fuera del avance para siempre.
   */
  chocan: { ruta: string; frente: string; carpeta: string; base: string; archivos: string[] }[]
}

/** Lo que la ventana muestra de una copia (el selector, Git). */
export type CopiaVista = CopiaParalelo

/** Lo que se le dice a la IA de una copia (D-254 › 3). */
export function instruccionDeCopia(c: Copia): string {
  return (
    `Trabajas en una copia del proyecto para el frente ${c.frente} (\`docs/modulos/${c.frente}/\`), en paralelo con ` +
    'otras IA: sigue «En una copia en paralelo» del framework (no toques el `estado.md` general, las Q-n van al ' +
    '`estado.md` del frente y cada turno cierra con un commit). Los comentarios de la Revisión y las respuestas del ' +
    'usuario no son tuyos: los procesa la conversación de la carpeta del proyecto (no los toques aunque los veas). ' +
    INSTRUCCION_OTRA_IA
  )
}

/** El primer mensaje de la conversación del frente; Continuar manda lo mismo sin lo de las dependencias. */
export function mensajeDeCopia(c: Copia, nueva: boolean): string {
  const base = `En paralelo: sigue con el Próximo paso del frente ${c.frente} (\`docs/modulos/${c.frente}/estado.md\`).`
  return nueva ? `${base} ${LINEA_DEPENDENCIAS}` : base
}

export class Paralelo {
  private datos: DatosCopias | null = null
  private cargando: Promise<DatosCopias> | null = null
  /** Una sola cosa de git a la vez por proyecto. */
  private readonly filas = new Map<string, Promise<unknown>>()
  private reloj: ReturnType<typeof setInterval> | null = null
  private readonly ahora: () => number

  constructor(private readonly d: DependenciasParalelo) {
    this.ahora = d.ahora ?? Date.now
  }

  private async cargar(): Promise<DatosCopias> {
    if (this.datos) return this.datos
    this.cargando ??= leerArchivoCopias(this.d.datos).then((x) => (this.datos = x))
    return this.cargando
  }

  private async guardar(): Promise<void> {
    if (this.datos) await guardarCopias(this.d.datos, this.datos)
  }

  private enFila<T>(proyecto: string, f: () => Promise<T>): Promise<T> {
    const clave = proyecto.toLowerCase()
    const antes = this.filas.get(clave) ?? Promise.resolve()
    const p = antes.catch(() => {}).then(f)
    this.filas.set(
      clave,
      p.catch(() => {}),
    )
    return p
  }

  /** Carga `copias.json` (al abrir Iridium); después `deQuien` contesta sin esperar. */
  async iniciar(): Promise<void> {
    await this.cargar()
    void limpiarPapelera(this.d.datos, this.ahora()).catch((e: unknown) =>
      this.d.registrar?.(`En paralelo: no se pudo limpiar la papelera: ${String(e)}`),
    )
  }

  /** La carpeta de la papelera, con lo de todos los proyectos. */
  carpetaPapeleraEntera(): string {
    return papeleraEntera(this.d.datos)
  }

  /** La carpeta de la papelera de un proyecto. */
  carpetaPapelera(proyecto: string): string {
    return papeleraDe(this.d.datos, dirname(carpetaDeCopia(this.d.datos, proyecto, 'x')))
  }

  /** Lo que quedó en la papelera al cerrar copias de un proyecto, lo más nuevo primero (T-340). */
  async papelera(proyecto: string): Promise<(FichaPapelera & { carpeta: string })[]> {
    return (await enPapelera(this.carpetaPapelera(proyecto))).filter((f) => !f.antes)
  }

  /** De qué copia es una carpeta; null si no es una (o todavía no se cargó). */
  deQuien(ruta: string): Copia | null {
    return this.datos ? deQuien(this.datos, ruta) : null
  }

  /** Si la carpeta es una copia, su frente y lo que cambió desde que salió (para el control, Q-465); si no, null. */
  async loDeLaCopia(ruta: string): Promise<{ frente: string; base: string; cambiados: string[] } | null> {
    const c = this.deQuien(ruta)
    return c
      ? { frente: c.frente, base: c.base, cambiados: await cambiadosEnLaCopia(c).catch(() => []) }
      : null
  }

  /** Las copias abiertas de un proyecto. */
  async de(proyecto: string): Promise<Copia[]> {
    return (await this.cargar()).copias.filter((c) => mismaRuta(c.proyecto, proyecto))
  }

  /** Lo que la ventana muestra de las copias de un proyecto. */
  async vista(proyecto: string): Promise<CopiaVista[]> {
    return (await this.de(proyecto)).map((c) => ({
      frente: c.frente,
      nombre: c.frente,
      carpeta: c.carpeta,
      trabajando: this.d.trabajando(c.carpeta),
      falta: !existsSync(c.carpeta),
      base: c.base,
      juntado: c.juntado ?? null,
      choca: c.choca ?? null,
      desde: c.desde,
      // Lo pone el puente con el mapa del proyecto (PA-9).
      hecho: false,
      ...(c.porAvance ? { porAvance: true } : {}),
      ...(c.noCierra ? { noCierra: c.noCierra } : {}),
    }))
  }

  /** Si cada frente puede ir en paralelo y, si no, por qué (PA-6): lo suma el Mapa a cada frente. */
  async puede(
    proyecto: string,
    frentes: Parameters<typeof puedeIrEnParalelo>[1],
  ): Promise<Map<string, PuedeParalelo>> {
    const [todas, aLaVez, sucios] = await Promise.all([
      this.cargar(),
      this.d.aLaVez(),
      sinGuardar(proyecto).catch(() => null),
    ])
    const enParalelo = todas.copias.filter((c) => mismaRuta(c.proyecto, proyecto)).map((c) => c.frente)
    return new Map(
      frentes.map((f) => [
        f.clave,
        puedeIrEnParalelo(f.clave, frentes, enParalelo, todas.copias.length, aLaVez, sucios),
      ]),
    )
  }

  /** Empieza un frente en paralelo: la copia y el primer mensaje a su IA (PA-6). Tira con el motivo si no puede. */
  async empezar(
    proyecto: string,
    frente: string,
    frentes: Parameters<typeof puedeIrEnParalelo>[1],
  ): Promise<Copia> {
    const copia = await this.abrir(proyecto, frente, frentes, false)
    await this.d.mandar(copia.carpeta, mensajeDeCopia(copia, true), true)
    return copia
  }

  /**
   * La copia de un paso del avance solo (D-274 › 4): lo mismo que `empezar`, sin mandar nada (el avance arranca la
   * sesión con su paso) y marcada `porAvance`, para que se cierre sola. Tira con el motivo si no puede.
   */
  async abrirParaElAvance(
    proyecto: string,
    frente: string,
    frentes: Parameters<typeof puedeIrEnParalelo>[1],
  ): Promise<Copia> {
    return this.abrir(proyecto, frente, frentes, true)
  }

  private async abrir(
    proyecto: string,
    frente: string,
    frentes: Parameters<typeof puedeIrEnParalelo>[1],
    porAvance: boolean,
  ): Promise<Copia> {
    const copia = await this.enFila(proyecto, async () => {
      const puede = (await this.puede(proyecto, frentes)).get(frente)
      if (puede?.tipo === 'ya') throw new Error('Ese frente ya trabaja en paralelo')
      if (puede?.tipo === 'no') throw new Error(puede.motivo)
      const c: Copia = await crearCopia(this.d.datos, proyecto, frente, this.ahora())
      if (porAvance) c.porAvance = true
      const datos = await this.cargar()
      datos.copias.push(c)
      await this.guardar()
      this.d.registrar?.(
        `En paralelo: copia de ${frente} (${nombreSeguro(frente)}) en ${c.carpeta}${porAvance ? ', del avance solo' : ''}`,
      )
      return c
    })
    this.d.alCambio(proyecto)
    return copia
  }

  /**
   * Cierra la copia de un paso del avance (D-274 › 6): con su IA quieta, la junta y, si quedó todo juntado, la borra
   * (su conversación va a Anteriores). Si falta algo, la deja (ámbar, PA-9). true si la borró.
   */
  async cerrarDelAvance(carpeta: string): Promise<boolean> {
    const c = this.deQuien(carpeta)
    if (!c?.porAvance || this.d.trabajando(c.carpeta)) return false
    await this.juntarUna(c)
    // Sin carpeta (se borró a mano, o el corte se la llevó entera) se cierra igual si su rama está juntada: si no, se
    // quedaba en `copias.json` para siempre y sacaba del avance a su frente y a los que chocan con él.
    if (!this.deQuien(c.carpeta)) return false
    const falta = await faltaParaTerminar(c).catch((e: unknown) =>
      e instanceof Error ? e.message : String(e),
    )
    if (falta !== null) {
      this.d.registrar?.(`En paralelo: la copia de ${c.frente} del avance queda: ${falta}`)
      return false
    }
    try {
      await this.terminar(c.carpeta)
      return true
    } catch (e) {
      this.d.registrar?.(
        `En paralelo: no se pudo cerrar la copia de ${c.frente}: ${e instanceof Error ? e.message : String(e)}`,
      )
      // Lo que solo puede resolver el usuario se le dice en Git (T-340).
      if (e instanceof PapeleraLlena && c.noCierra !== e.message) {
        c.noCierra = e.message
        await this.guardar()
        this.d.alCambio(c.proyecto)
      }
      return false
    }
  }

  /** El usuario le escribió a la conversación de una copia del avance: la copia pasa a ser suya (D-274 › 6). */
  async delUsuario(carpeta: string): Promise<void> {
    const c = this.deQuien(carpeta)
    if (!c?.porAvance) return
    delete c.porAvance
    await this.guardar()
    this.d.registrar?.(`En paralelo: la copia de ${c.frente} pasa a ser tuya`)
    this.d.alCambio(c.proyecto)
  }

  /** El mensaje de Continuar en la conversación de una copia (el Próximo paso de su frente). */
  mensajeContinuar(ruta: string): string | null {
    const c = this.deQuien(ruta)
    return c ? mensajeDeCopia(c, false) : null
  }

  /**
   * Lo que se suma a la instrucción de la sesión de esa carpeta: en una copia, cómo trabajar ahí (D-254 › 3); en el
   * proyecto, que se ponga al día con lo juntado que el `estado.md` general todavía no cuenta (D-254 › 7). Null si nada.
   */
  async instruccion(ruta: string): Promise<string | null> {
    const c = this.deQuien(ruta)
    if (c) return instruccionDeCopia(c)
    const datos = await this.cargar()
    const abiertas = datos.copias.filter((x) => mismaRuta(x.proyecto, ruta))
    const juntados = [...datos.terminadas.filter((t) => mismaRuta(t.proyecto, ruta)), ...abiertas]
    // Con copias abiertas, otra IA puede estar corriendo sus pruebas a la vez (D-274 › 9).
    const otra = abiertas.length > 0 ? INSTRUCCION_OTRA_IA : null
    const papelera = await this.papelera(ruta).catch(() => [])
    if (!juntados.some((j) => j.juntado) && papelera.length === 0) return otra
    const ultimo = await (this.d.ultimoEstado ?? ultimoCambioDeEstado)(ruta).catch(() => null)
    const nuevas = sinContar(papelera, ultimo)
    await anotarDicha(nuevas, this.ahora()).catch(() => {})
    return (
      [instruccionPonerseAlDia(juntadosSinContar(juntados, ultimo)), instruccionPapelera(nuevas), otra]
        .filter(Boolean)
        .join(' ') || null
    )
  }

  /**
   * Lo que el avance solo deja afuera (D-254 › 10): los proyectos con la IA de una copia trabajando y, de cada proyecto
   * con copias, los frentes con copia o que chocan con una (`frentesDe` da los del mapa, con sus choques).
   */
  async fueraDelAvance(
    frentesDe: (
      proyecto: string,
    ) => Promise<readonly { clave: string; choques: readonly { clave: string }[] }[]>,
  ): Promise<FueraDelAvance> {
    const copias = (await this.cargar()).copias
    const trabajando = copias.filter((c) => this.d.trabajando(c.carpeta)).map((c) => c.proyecto)
    const porProyecto = new Map<string, { ruta: string; enParalelo: string[] }>()
    for (const c of copias) {
      const k = c.proyecto.toLowerCase()
      const p = porProyecto.get(k) ?? { ruta: c.proyecto, enParalelo: [] }
      p.enParalelo.push(c.frente)
      porProyecto.set(k, p)
    }
    const frentes = await Promise.all(
      [...porProyecto.values()].map(async (p) => ({
        ruta: p.ruta,
        carpetas: frentesFueraDelAvance(await frentesDe(p.ruta).catch(() => []), p.enParalelo),
      })),
    )
    const quietas = copias
      .filter((c) => !this.d.trabajando(c.carpeta))
      .map((c) => ({ ruta: c.proyecto, frente: c.frente, carpeta: c.carpeta }))
    const chocan = copias
      .filter((c) => c.porAvance && c.choca && !this.d.trabajando(c.carpeta))
      .map((c) => ({
        ruta: c.proyecto,
        frente: c.frente,
        carpeta: c.carpeta,
        base: c.base,
        archivos: c.choca?.archivos ?? [],
      }))
    return { trabajando: [...new Set(trabajando)], frentes, quietas, chocan }
  }

  /** Antes de cada turno de la IA de una copia: trae lo del proyecto (las respuestas, lo del chat del proyecto). */
  async antesDeTurno(ruta: string): Promise<void> {
    const c = this.deQuien(ruta)
    if (!c) return
    const r = await this.enFila(c.proyecto, () => traerALaCopia(c)).catch((e: unknown) => ({
      resultado: 'espera' as const,
      motivo: e instanceof Error ? e.message : String(e),
    }))
    await this.anotar(c, r, false)
  }

  /** Terminó un turno en esa carpeta: si es una copia, se junta; si es un proyecto, se junta lo que lo esperaba. */
  async alTerminarTurno(ruta: string): Promise<void> {
    const c = this.deQuien(ruta)
    const proyecto = c?.proyecto ?? ruta
    for (const x of await this.de(proyecto)) await this.juntarUna(x)
  }

  /**
   * Prueba juntar cada copia que no trabaja (la vuelta de cada minuto); las del avance quietas desde hace un rato,
   * además, se cierran si quedó todo juntado (lo que esperaba al chat del proyecto, o lo de antes de cerrar Iridium).
   */
  async vuelta(): Promise<void> {
    const ahora = this.ahora()
    for (const c of [...(await this.cargar()).copias]) {
      if (c.porAvance && ahora - c.desde >= CERRAR_QUIETA_MS) await this.cerrarDelAvance(c.carpeta)
      else await this.juntarUna(c)
    }
  }

  /** Prende la vuelta de cada `VUELTA_MS`. */
  vigilar(): void {
    if (this.reloj) return
    this.reloj = setInterval(() => void this.vuelta().catch(() => {}), VUELTA_MS)
    this.reloj.unref?.()
  }

  detener(): void {
    if (this.reloj) clearInterval(this.reloj)
    this.reloj = null
  }

  /** Junta una copia si las dos IA están quietas (PA-8: no interrumpe). */
  private async juntarUna(c: Copia): Promise<void> {
    if (this.d.trabajando(c.carpeta) || this.d.trabajando(c.proyecto) || !existsSync(c.carpeta)) return
    const r = await this.enFila(c.proyecto, () => juntar(c)).catch((e: unknown) => ({
      resultado: 'espera' as const,
      motivo: e instanceof Error ? e.message : String(e),
    }))
    await this.anotar(c, r, true)
  }

  /** Anota en `copias.json` lo que salió y avisa si cambió algo para la ventana. */
  private async anotar(c: Copia, r: Juntado, alProyecto: boolean): Promise<void> {
    const datos = await this.cargar()
    const x = datos.copias.find((y) => mismaRuta(y.carpeta, c.carpeta))
    if (!x) return
    let cambio = false
    if (r.resultado === 'choca') {
      const igual = x.choca && x.choca.archivos.join('|') === r.archivos.join('|')
      if (!igual) {
        x.choca = { cuando: this.ahora(), archivos: r.archivos }
        cambio = true
        this.d.registrar?.(`En paralelo: ${c.frente} no se pudo juntar (${r.archivos.join(', ')})`)
      }
    } else if (r.resultado === 'juntado' || r.resultado === 'al-dia') {
      if (x.choca) {
        delete x.choca
        cambio = true
      }
      if (r.resultado === 'juntado' && alProyecto) {
        x.juntado = { cuando: this.ahora(), commits: r.commits }
        if (r.hechos?.length) x.hechos = sumarHechos(x.hechos, r.hechos)
        cambio = true
        this.d.registrar?.(`En paralelo: se juntó ${c.frente} (${r.commits} commits)`)
        this.d.alJuntar?.(c.proyecto)
      }
    } else if (r.resultado === 'espera') {
      this.d.registrar?.(`En paralelo: ${c.frente} espera para juntar: ${r.motivo}`)
    }
    if (cambio) {
      await this.guardar()
      this.d.alCambio(c.proyecto)
    }
  }

  /** Lo que falta para terminar una copia; null si se puede. */
  async faltaParaTerminar(carpeta: string): Promise<string | null> {
    const c = this.deQuien(carpeta)
    if (!c) return 'Esa copia no existe'
    if (this.d.trabajando(c.carpeta)) return 'La IA del frente está trabajando'
    return faltaParaTerminar(c)
  }

  /**
   * Terminar en paralelo (PA-9): con la IA quieta y todo juntado, borra la copia y su rama; su conversación queda en
   * Anteriores del proyecto. Con `descartar`, también lo sin juntar (la ventana ya confirmó). Tira con lo que falta.
   */
  async terminar(carpeta: string, descartar = false): Promise<void> {
    const c = this.deQuien(carpeta)
    if (!c) throw new Error('Esa copia no existe')
    if (this.d.trabajando(c.carpeta))
      throw new Error('La IA del frente está trabajando: frénala o espera a que termine')
    await this.enFila(c.proyecto, async () => {
      // El proyecto solo avanza con su IA quieta; si trabaja, lo sin juntar lo dice `borrarCopia`.
      if (!descartar && !this.d.trabajando(c.proyecto)) {
        const r = await juntar(c).catch(() => null)
        if (r) await this.anotar(c, r, true)
      }
      const guardado = await borrarCopia(this.d.datos, c, descartar, { ahora: this.ahora() })
      if (guardado)
        this.d.registrar?.(
          `En paralelo: ${guardado.archivos} archivos ignorados de ${c.frente} fueron a la papelera (${guardado.id})`,
        )
      const datos = await this.cargar()
      // Lo juntado al terminar (o antes) sigue contando para el chat del proyecto y para Novedades.
      const x = datos.copias.find((y) => mismaRuta(y.carpeta, c.carpeta)) ?? c
      datos.copias = datos.copias.filter((y) => !mismaRuta(y.carpeta, c.carpeta))
      datos.terminadas.push({
        proyecto: c.proyecto,
        frente: c.frente,
        carpeta: c.carpeta,
        cuando: this.ahora(),
        ...(x.juntado ? { juntado: x.juntado } : {}),
        ...(x.hechos?.length ? { hechos: x.hechos } : {}),
      })
      await this.guardar()
    })
    this.d.registrar?.(`En paralelo: ${descartar ? 'descartada' : 'terminada'} la copia de ${c.frente}`)
    this.d.alTerminar?.(c.carpeta)
    this.d.alCambio(c.proyecto)
  }

  /** Las carpetas de las copias terminadas de un proyecto: sus conversaciones van en Anteriores (PA-9). */
  async terminadas(proyecto: string): Promise<{ frente: string; carpeta: string }[]> {
    return (await this.cargar()).terminadas
      .filter((t) => mismaRuta(t.proyecto, proyecto))
      .map((t) => ({ frente: t.frente, carpeta: t.carpeta }))
  }
}
