// En paralelo, parte 3 (T-157, D-254 › 2, 3, 5, 8 y 9): los frentes que trabajan en una copia del proyecto mientras
// el usuario sigue con el chat del proyecto. Empezar (la copia y el primer mensaje), saber de qué proyecto es una
// carpeta, juntar al terminar cada turno (y cada minuto lo que quedó esperando), traer lo del proyecto antes de cada
// turno de la copia, terminar y descartar. Lo de git está en `infra/copias.ts`; esto decide cuándo.
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { CopiaParalelo } from '../../compartido/puente'
import { comoSoltarFreno, type Freno, textoDeFreno, yaEsFreno } from '../core/frenos'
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
  aMedioBorrar,
  apartarRama,
  borrarCopia,
  cambiadosEnLaCopia,
  carpetaDeCopia,
  commitDe,
  crearCopia,
  deQuien,
  faltaParaTerminar,
  faltaProbar,
  guardarCopias,
  guardarLoSuelto,
  type Juntado,
  juntar,
  leerArchivoCopias,
  mergeAMedias,
  mismaRuta,
  queFrena,
  sinGuardar,
  sinJuntarDe,
  traerALaCopia,
  ultimoCambioDeEstado,
} from '../infra/copias'
import { carpetaFramework } from '../infra/novedades-framework'
import { normalizarRuta } from '../infra/numeros'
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
  /** Si un encargo tiene la carpeta de ese proyecto (T-339, D-414): no se junta nada en ella. Sin esto, nunca. */
  tomada?: (proyecto: string) => boolean
  /** Le manda un mensaje a la conversación de esa carpeta, como Continuar. */
  mandar: (ruta: string, texto: string, nueva: boolean) => Promise<void>
  /** «A la vez» de Ajustes › Capacidades (D-254 › 8). */
  aLaVez: () => Promise<number>
  /** Cambió algo de las copias de ese proyecto (para la ventana). */
  alCambio: (proyecto: string) => void
  /** Guarda en git lo que Iridium escribió en las ideas del proyecto (T-435), ya en su fila. Devuelve si hizo un commit. */
  guardarLoEscrito?: (proyecto: string) => Promise<boolean>
  /** De esos archivos sin guardar del proyecto, los que no son solo lo que escribió Iridium. */
  sinLoEscrito?: (proyecto: string, archivos: string[]) => Promise<string[]>
  /** Se juntó algo con el proyecto: sube solo como siempre (D-222). */
  alJuntar?: (proyecto: string) => void
  registrar?: (texto: string) => void
  ahora?: () => number
  /** Cuándo cambió por última vez el `estado.md` general en un commit (ms); por defecto, lo dice git. */
  ultimoEstado?: (proyecto: string) => Promise<number | null>
  /** Se borró una copia (a mano o sola, D-274 › 6): la conversación de esa carpeta se olvida. */
  alTerminar?: (carpeta: string) => void
  /** Cuánto entra en la papelera, en bytes. Solo pruebas. */
  topePapelera?: number
}

/**
 * Una copia del avance quieta se cierra en la vuelta recién pasado este tiempo desde que se abrió (D-274 › 6): así no se
 * cierra entre que se crea y su IA empieza; lo normal es que la cierre el avance solo apenas termina el paso.
 */
export const CERRAR_QUIETA_MS = 5 * 60_000

/** Lo que se suma a la instrucción con otra IA trabajando en el mismo proyecto (D-274 › 9). */
export const INSTRUCCION_OTRA_IA =
  'Otra IA trabaja en paralelo en este proyecto: si una prueba falla por tiempo, vuelve a correr solo esa antes de buscar el error.'

const LA_LLEVA_UN_ENCARGO =
  'La lleva un encargo: se cierra sola al terminar. Para dejarla, pídele al chat del proyecto que lo cancele.'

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
  chocan: CopiaPorJuntar[]
}

export interface CopiaPorJuntar {
  ruta: string
  frente: string
  carpeta: string
  base: string
  archivos: string[]
  /** Los códigos que la unión dejaría repetidos (T-385). */
  repetidos?: string[]
  /** No choca: ya tiene lo nuevo del proyecto y falta probarlos juntos (D-415), desde cuándo. */
  probar?: number
}

/** Lo que la ventana muestra de una copia (el selector, Git). */
export type CopiaVista = CopiaParalelo

/** Lo que se suma en la copia de un encargo (D-414): el detalle está en el mensaje con que empezó. */
export const INSTRUCCION_ENCARGO =
  'Trabajas por encargos: haz solo el que dice tu primer mensaje. La carpeta del proyecto no se toca sin pedirla antes ' +
  'con la herramienta `turno` del conector de Iridium; el motor del juego y las pruebas pesadas se corren con `correr`; ' +
  'y al terminar se cierra con `encargo_cerrar`.'

/**
 * La guía corta de un encargo, que es parte del framework: con ella no carga el framework entero (T-365, D-423). Null si
 * esta versión no la trae.
 */
export function instruccionDeGuia(framework: string | null): string {
  if (!framework) return ''
  const guia = join(framework, 'referencias', 'encargo.md')
  if (!existsSync(guia)) return ''
  return (
    `Para el método y los formatos, lee \`${guia}\` antes de empezar: es la parte del framework que te toca. No cargues la ` +
    'skill `iridium`, aunque lo diga el `AGENTS.md` del proyecto: trae el framework entero, que es para el chat del ' +
    'proyecto. '
  )
}

/** Lo que se le dice a la IA de una copia (D-254 › 3). */
export function instruccionDeCopia(c: Copia, framework: string | null = null): string {
  return (
    `Trabajas en una copia del proyecto para el frente ${c.frente} (\`docs/modulos/${c.frente}/\`), en paralelo con ` +
    'otras IA: sigue «En una copia en paralelo» del framework, `referencias/en-paralelo.md` (no toques el ' +
    '`estado.md` general, las Q-n van al ' +
    '`estado.md` del frente y cada turno cierra con un commit). Los comentarios de la Revisión y las respuestas del ' +
    'usuario no son tuyos: los procesa la conversación de la carpeta del proyecto (no los toques aunque los veas). ' +
    (c.encargo ? `${INSTRUCCION_ENCARGO} ${instruccionDeGuia(framework)}` : '') +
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
  /** Cuándo se probó juntar por última vez cada copia frenada, por su carpeta (E-185). Al reabrir, ninguna. */
  private readonly probadas = new Map<string, number>()
  /** Las que la ventana ya muestra frenadas. */
  private readonly mostradas = new Set<string>()
  /** Los proyectos con algo de sus copias andando (abrir, juntar, borrar), y cuántas cosas. */
  private readonly enCurso = new Map<string, { proyecto: string; cuantos: number }>()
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

  /** Los proyectos con una copia que se está abriendo o juntando: cortarlo la dejaría a medias (T-430). */
  aMitad(): string[] {
    return [...this.enCurso.values()].map((x) => x.proyecto)
  }

  private enFila<T>(proyecto: string, f: () => Promise<T>): Promise<T> {
    const clave = normalizarRuta(this.deQuien(proyecto)?.proyecto ?? proyecto)
    const antes = this.filas.get(clave) ?? Promise.resolve()
    this.enCurso.set(clave, { proyecto, cuantos: (this.enCurso.get(clave)?.cuantos ?? 0) + 1 })
    const p = antes
      .catch(() => {})
      .then(f)
      .finally(() => {
        const cuantos = (this.enCurso.get(clave)?.cuantos ?? 1) - 1
        if (cuantos > 0) this.enCurso.set(clave, { proyecto, cuantos })
        else this.enCurso.delete(clave)
      })
    this.filas.set(
      clave,
      p.catch(() => {}),
    )
    return p
  }

  /** Algo de git en un proyecto (guardar, sincronizar), sin cruzarse con un juntado. */
  sinCruzarse<T>(proyecto: string, f: () => Promise<T>): Promise<T> {
    return this.enFila(proyecto, f)
  }

  /** Junta la copia, con lo que Iridium escribió en el proyecto ya guardado. Va en la fila del proyecto. */
  private juntarGuardando(c: Copia): Promise<Juntado> {
    return juntar(c, async () => (await this.d.guardarLoEscrito?.(c.proyecto).catch(() => false)) ?? false)
  }

  /** Los archivos sin guardar del proyecto que no son de Iridium, con lo suyo ya guardado si se pudo (T-435). */
  async sinGuardarDeOtros(proyecto: string): Promise<string[]> {
    if (this.d.guardarLoEscrito)
      await this.enFila(proyecto, async () => this.d.guardarLoEscrito?.(proyecto)).catch(() => {})
    const sucios = (await sinGuardar(proyecto)) ?? []
    return (await this.d.sinLoEscrito?.(proyecto, sucios).catch(() => sucios)) ?? sucios
  }

  /** Las ramas de donde salieron las copias abiertas de un proyecto. */
  async bases(proyecto: string): Promise<string[]> {
    return [...new Set((await this.de(proyecto)).map((c) => c.base))]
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
      ...(c.probar ? { probar: true } : {}),
      ...(c.freno && yaEsFreno(c.freno, this.ahora())
        ? { frenada: `${textoDeFreno({ ...c, ...c.freno })}. ${comoSoltarFreno(c.freno.tipo)}` }
        : {}),
      ...(c.encargo ? { deEncargo: true } : {}),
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
    // Con una IA en la carpeta, lo que está sin guardar es lo que ella hace ahora: se junta cuando lo guarde (D-415).
    const enCurso = sucios !== null && this.d.trabajando(proyecto)
    const enParalelo = todas.copias.filter((c) => mismaRuta(c.proyecto, proyecto)).map((c) => c.frente)
    // La copia quieta de un encargo no ocupa lugar (D-414): puede esperar un turno mucho rato.
    const ocupan = todas.copias.filter((c) => !c.encargo || this.d.trabajando(c.carpeta)).length
    return new Map(
      frentes.map((f) => [
        f.clave,
        puedeIrEnParalelo(f.clave, frentes, enParalelo, ocupan, aLaVez, enCurso ? [] : sucios),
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
    if (c.probar) return false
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
      await this.anotarNoCierra(c, e)
      return false
    }
  }

  /** Lo que solo puede resolver el usuario se le dice en Git (T-340). */
  private async anotarNoCierra(c: Copia, e: unknown): Promise<void> {
    if (!(e instanceof PapeleraLlena) || c.noCierra === e.message) return
    c.noCierra = e.message
    await this.guardar()
    this.d.alCambio(c.proyecto)
  }

  /** El usuario le escribió a la conversación de una copia del avance: la copia pasa a ser suya (D-274 › 6). */
  async delUsuario(carpeta: string): Promise<void> {
    const c = this.deQuien(carpeta)
    if (!c?.porAvance) return
    delete c.porAvance
    delete c.probar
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
    if (c) return instruccionDeCopia(c, carpetaFramework())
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
      .filter((c) => !c.encargo && !this.d.trabajando(c.carpeta))
      .map((c) => ({ ruta: c.proyecto, frente: c.frente, carpeta: c.carpeta }))
    const chocan = copias
      .filter((c) => c.porAvance && (c.choca || c.probar) && !this.d.trabajando(c.carpeta))
      .map((c) => ({
        ruta: c.proyecto,
        frente: c.frente,
        carpeta: c.carpeta,
        base: c.base,
        archivos: (c.choca ?? c.probar)?.archivos ?? [],
        ...(c.choca?.repetidos ? { repetidos: c.choca.repetidos } : {}),
        ...(c.probar && !c.choca ? { probar: c.probar.cuando } : {}),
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
    // La de un encargo la junta solo quien lleva los encargos, con su turno (D-414).
    if (c.encargo || this.d.tomada?.(c.proyecto)) return
    if (this.d.trabajando(c.carpeta) || this.d.trabajando(c.proyecto) || !existsSync(c.carpeta)) return
    const r = await this.enFila(c.proyecto, async () =>
      c.porAvance && (await this.esperaPrueba(c)) ? null : this.juntarGuardando(c),
    ).catch((e: unknown) => ({
      resultado: 'espera' as const,
      motivo: e instanceof Error ? e.message : String(e),
    }))
    if (r) await this.anotar(c, r, true)
    // Espera que su IA pruebe lo nuevo: no es un freno.
    else await this.sinFreno(c)
  }

  // ── Los frenos (E-185) ─────────────────────────────────────────────────────────────────────────────────────────

  /** No se pudo juntar: queda anotado desde cuándo y por qué. Sin nada que juntar, no frena nada. */
  async anotarFreno(c: Copia, motivo: string): Promise<void> {
    const f = (await queFrena(c).catch(() => null)) ?? { tipo: 'git' as const, motivo, archivos: [] }
    if (f.tipo === 'rama' && !c.encargo && (await sinJuntarDe(c)) === 0) return this.sinFreno(c)
    const x = this.deQuien(c.carpeta)
    if (!x) return
    this.probadas.set(x.carpeta, this.ahora())
    const freno = { desde: x.freno?.desde ?? this.ahora(), ...f }
    if (JSON.stringify(freno) === JSON.stringify(x.freno)) return
    x.freno = freno
    await this.guardar()
  }

  /** Ya no lo frena eso: se juntó, se resolvió o espera otra cosa. */
  async sinFreno(c: Copia): Promise<void> {
    this.probadas.delete(c.carpeta)
    const mostrada = this.mostradas.delete(c.carpeta)
    const x = this.deQuien(c.carpeta)
    if (!x?.freno) return
    delete x.freno
    await this.guardar()
    if (mostrada) this.d.alCambio(c.proyecto)
  }

  /**
   * Las copias frenadas hace más de `FRENO_MS`, y las que se acaban de resolver (`resueltas`), que ya pueden probar. Lo
   * que se puede mirar (los archivos, la rama) se mira de nuevo; de lo demás, `probada` dice cuándo falló por última vez.
   */
  async frenos(): Promise<{ siguen: (Freno & { probada: number })[]; resueltas: Copia[] }> {
    const siguen: (Freno & { probada: number })[] = []
    const resueltas: Copia[] = []
    for (const c of [...(await this.cargar()).copias]) {
      if (!c.freno) continue
      if (!existsSync(c.carpeta)) {
        await this.sinFreno(c)
        continue
      }
      if (c.freno.tipo !== 'git') {
        // Si git no contesta, se sigue con lo que se sabía.
        const f = await queFrena(c).catch(() => undefined)
        if (f === null) {
          resueltas.push(c)
          await this.sinFreno(c)
          continue
        }
        if (f) c.freno = { desde: c.freno.desde, ...f }
      }
      if (!yaEsFreno(c.freno, this.ahora())) continue
      siguen.push({
        ...c.freno,
        proyecto: c.proyecto,
        frente: c.frente,
        carpeta: c.carpeta,
        ...(c.encargo ? { encargo: c.encargo } : {}),
        probada: this.probadas.get(c.carpeta) ?? 0,
      })
      if (this.mostradas.has(c.carpeta)) continue
      this.mostradas.add(c.carpeta)
      this.d.alCambio(c.proyecto)
    }
    return { siguen, resueltas }
  }

  /**
   * Si una copia del avance solo todavía no entra porque falta probarla junto con lo nuevo del proyecto (D-415): nadie
   * la mira al juntarla. La primera vez trae lo del proyecto a la copia y lo deja pedido.
   */
  private async esperaPrueba(c: Copia): Promise<boolean> {
    if (c.probar) {
      if ((await commitDe(c.carpeta)) === c.probar.desde) return true
      delete c.probar
      await this.guardar()
      this.d.alCambio(c.proyecto)
    }
    const archivos = await faltaProbar(c)
    if (!archivos.length) return false
    // Si choca o no se puede ahora, lo dice `juntar`.
    if ((await traerALaCopia(c)).resultado !== 'juntado') return false
    const desde = await commitDe(c.carpeta)
    if (!desde) return false
    c.probar = { cuando: this.ahora(), desde, archivos }
    delete c.choca
    await this.guardar()
    this.d.registrar?.(`En paralelo: ${c.frente} se prueba con lo nuevo del proyecto antes de juntarse`)
    this.d.alCambio(c.proyecto)
    return true
  }

  /**
   * Lo que un encargo tiene que volver a probar antes de entrar (D-415), ya traído a su copia; vacío si nada. `choca`:
   * no se pudo traer solo, lo une el frente. `repetidos`: la unión los dejaría así, en esos `documentos` (T-385).
   */
  async traerParaProbar(
    c: Copia,
  ): Promise<{ archivos: string[]; choca: boolean; repetidos: string[]; documentos: string[] }> {
    const r = await this.enFila(c.proyecto, async () => {
      const archivos = await faltaProbar(c)
      return { archivos, trajo: archivos.length ? await traerALaCopia(c) : null }
    })
    const repetidos = (r.trajo?.resultado === 'choca' && r.trajo.repetidos) || []
    return {
      archivos: r.archivos,
      choca: r.trajo !== null && r.trajo.resultado !== 'juntado',
      repetidos,
      documentos: repetidos.length && r.trajo?.resultado === 'choca' ? r.trajo.archivos : [],
    }
  }

  /** Anota en `copias.json` lo que salió y avisa si cambió algo para la ventana. */
  private async anotar(c: Copia, r: Juntado, alProyecto: boolean): Promise<void> {
    const datos = await this.cargar()
    const x = datos.copias.find((y) => mismaRuta(y.carpeta, c.carpeta))
    if (!x) return
    let cambio = false
    if (r.resultado === 'choca') {
      const cual = (y: { archivos: string[]; repetidos?: string[] }) =>
        [...y.archivos, ...(y.repetidos ?? [])].join('|')
      const igual = x.choca && cual(x.choca) === cual(r)
      if (!igual) {
        x.choca = {
          cuando: this.ahora(),
          archivos: r.archivos,
          ...(r.repetidos ? { repetidos: r.repetidos } : {}),
        }
        cambio = true
        this.d.registrar?.(
          `En paralelo: ${c.frente} no se pudo juntar (${r.archivos.join(', ')}${r.repetidos ? `: repetidos ${r.repetidos.join(', ')}` : ''})`,
        )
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
    // Antes de un turno (`alProyecto` false) no se junta nada: que su copia tenga algo suelto es normal.
    if (alProyecto) await (r.resultado === 'espera' ? this.anotarFreno(c, r.motivo) : this.sinFreno(c))
    if (cambio) {
      await this.guardar()
      this.d.alCambio(c.proyecto)
    }
  }

  /** Lo que falta para terminar una copia; null si se puede. */
  async faltaParaTerminar(carpeta: string): Promise<string | null> {
    const c = this.deQuien(carpeta)
    if (!c) return 'Esa copia no existe'
    if (c.encargo) return LA_LLEVA_UN_ENCARGO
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
    if (c.encargo) throw new Error(LA_LLEVA_UN_ENCARGO)
    if (this.d.trabajando(c.carpeta))
      throw new Error('La IA del frente está trabajando: frénala o espera a que termine')
    await this.enFila(c.proyecto, async () => {
      // El proyecto solo avanza con su IA quieta; si trabaja, lo sin juntar lo dice `borrarCopia`.
      if (!descartar && !this.d.trabajando(c.proyecto) && !this.d.tomada?.(c.proyecto)) {
        const r = await this.juntarGuardando(c).catch(() => null)
        if (r) await this.anotar(c, r, true)
      }
      await this.borrar(c, descartar)
    })
    this.d.registrar?.(`En paralelo: ${descartar ? 'descartada' : 'terminada'} la copia de ${c.frente}`)
    this.d.alTerminar?.(c.carpeta)
    this.d.alCambio(c.proyecto)
  }

  /** Borra la copia (lo ignorado, a la papelera) y la anota como terminada. Va en la fila del proyecto. */
  private async borrar(c: Copia, descartar: boolean): Promise<void> {
    const guardado = await borrarCopia(this.d.datos, c, descartar, {
      ahora: this.ahora(),
      ...(this.d.topePapelera === undefined ? {} : { tope: this.d.topePapelera }),
    })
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
  }

  // ── Los encargos (T-339, D-414): lo que usa `app/encargos.ts`, que decide cuándo ───────────────────────────────

  /** La copia para un encargo: la que ya tiene su frente, si era de otro encargo, o una nueva. */
  async abrirParaEncargo(
    proyecto: string,
    frente: string,
    encargo: string,
  ): Promise<{ copia: Copia; nueva: boolean }> {
    const r = await this.enFila(proyecto, async () => {
      const datos = await this.cargar()
      const suya = datos.copias.find(
        (c) => mismaRuta(c.proyecto, proyecto) && nombreSeguro(c.frente) === nombreSeguro(frente),
      )
      if (suya && !suya.encargo) throw new Error('Su frente ya trabaja en una copia abierta por otro lado')
      if (suya && (!existsSync(suya.carpeta) || aMedioBorrar(suya.carpeta))) {
        // La borraron a mano o quedó a medio borrar: lo que tenía en git sigue en su rama y no se pierde.
        await apartarRama(suya, `${suya.encargo}-${this.ahora()}`)
        await this.borrar(suya, true)
      } else if (suya) {
        suya.encargo = encargo
        delete suya.noCierra
        await this.guardar()
        return { copia: suya, nueva: false }
      }
      const copia: Copia = { ...(await crearCopia(this.d.datos, proyecto, frente, this.ahora())), encargo }
      datos.copias.push(copia)
      await this.guardar()
      return { copia, nueva: true }
    })
    this.d.registrar?.(
      `Encargos: ${encargo} en la copia ${r.nueva ? 'nueva ' : ''}de ${frente} (${r.copia.carpeta})`,
    )
    this.d.alCambio(proyecto)
    return r
  }

  /** Junta la copia de un encargo, que ya tiene la carpeta del proyecto. */
  async juntarDeEncargo(c: Copia): Promise<Juntado> {
    const r = await this.enFila(c.proyecto, () => this.juntarGuardando(c))
    await this.anotar(c, r, true)
    return r
  }

  /** Si la copia está entera: ni borrada a mano ni a medio borrar por un corte. */
  copiaSana(carpeta: string): boolean {
    return existsSync(carpeta) && !aMedioBorrar(carpeta)
  }

  /**
   * Lo que tiene la copia y el proyecto no: los archivos sin guardar en git y cuántos commits. `aMedias`: tiene un merge
   * sin terminar, que no se puede guardar ni juntar como está.
   */
  async pendienteDeEncargo(c: Copia): Promise<{ sucios: string[]; commits: number; aMedias: boolean }> {
    const commits = await sinJuntarDe(c)
    if (!this.copiaSana(c.carpeta)) return { sucios: [], commits, aMedias: false }
    const sucios = await sinGuardar(c.carpeta)
    if (sucios === null) throw new Error('git no reconoce la copia')
    return { sucios, commits, aMedias: await mergeAMedias(c.carpeta) }
  }

  /** Guarda en git lo suelto de la copia de un encargo cancelado. */
  async guardarSueltoDeEncargo(c: Copia, mensaje: string): Promise<void> {
    await this.enFila(c.proyecto, () => guardarLoSuelto(c, mensaje))
  }

  /** Cierra la copia de un encargo ya junto. Tira con lo que falta, sin borrarla. */
  async cerrarDeEncargo(c: Copia): Promise<void> {
    await this.enFila(c.proyecto, () => this.borrarDeEncargo(c, false))
    this.d.alTerminar?.(c.carpeta)
    this.d.alCambio(c.proyecto)
  }

  private async borrarDeEncargo(c: Copia, descartar: boolean): Promise<void> {
    try {
      await this.borrar(c, descartar)
    } catch (e) {
      await this.anotarNoCierra(c, e)
      throw e
    }
  }

  /** Cierra la copia de un encargo cancelado: lo hecho queda en otra rama, que devuelve. */
  async apartarDeEncargo(c: Copia, encargo: string): Promise<string | null> {
    const rama = await this.enFila(c.proyecto, async () => {
      if (this.copiaSana(c.carpeta))
        await guardarLoSuelto(c, `Sin terminar: ${encargo}, apartado al cancelarlo`)
      const r = await apartarRama(c, encargo)
      await this.borrarDeEncargo(c, true)
      return r
    })
    this.d.registrar?.(
      `Encargos: ${encargo} apartado${rama ? ` en la rama ${rama}` : ', sin nada que guardar'}`,
    )
    this.d.alTerminar?.(c.carpeta)
    this.d.alCambio(c.proyecto)
    return rama
  }

  /**
   * La última copia terminada de cada frente que no tiene otra abierta: su conversación queda en su pestaña del chat hasta
   * que el usuario la cierra (PA-23), también si la cerró un encargo o el avance solo.
   */
  async ultimasTerminadas(proyecto: string): Promise<{ frente: string; carpeta: string; cuando: number }[]> {
    const datos = await this.cargar()
    const abiertos = new Set(
      datos.copias.filter((c) => mismaRuta(c.proyecto, proyecto)).map((c) => nombreSeguro(c.frente)),
    )
    const porFrente = new Map<string, { frente: string; carpeta: string; cuando: number }>()
    for (const t of datos.terminadas) {
      const clave = nombreSeguro(t.frente)
      if (!mismaRuta(t.proyecto, proyecto) || abiertos.has(clave)) continue
      if (t.cuando >= (porFrente.get(clave)?.cuando ?? 0))
        porFrente.set(clave, { frente: t.frente, carpeta: t.carpeta, cuando: t.cuando })
    }
    return [...porFrente.values()]
  }

  /** Las carpetas de las copias terminadas de un proyecto: sus conversaciones van en Anteriores (PA-9). */
  async terminadas(proyecto: string): Promise<{ frente: string; carpeta: string }[]> {
    return (await this.cargar()).terminadas
      .filter((t) => mismaRuta(t.proyecto, proyecto))
      .map((t) => ({ frente: t.frente, carpeta: t.carpeta }))
  }
}
