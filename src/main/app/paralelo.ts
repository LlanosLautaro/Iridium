// En paralelo, parte 3 (T-157, D-254 › 2, 3, 5, 8 y 9): los frentes que trabajan en una copia del proyecto mientras
// el usuario sigue con el chat del proyecto. Empezar (la copia y el primer mensaje), saber de qué proyecto es una
// carpeta, juntar al terminar cada turno (y cada minuto lo que quedó esperando), traer lo del proyecto antes de cada
// turno de la copia, terminar y descartar. Lo de git está en `infra/copias.ts`; esto decide cuándo.
import { existsSync } from 'node:fs'
import type { CopiaParalelo } from '../../compartido/puente'
import {
  type Copia,
  type DatosCopias,
  nombreSeguro,
  type PuedeParalelo,
  puedeIrEnParalelo,
} from '../core/paralelo'
import {
  borrarCopia,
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
} from '../infra/copias'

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
}

/** Lo que la ventana muestra de una copia (el selector, Git). */
export type CopiaVista = CopiaParalelo

/** Lo que se le dice a la IA de una copia (D-254 › 3). */
export function instruccionDeCopia(c: Copia): string {
  return (
    `Trabajás en una copia del proyecto para el frente ${c.frente} (\`docs/modulos/${c.frente}/\`), en paralelo con ` +
    'otras IA: seguí «En una copia en paralelo» del framework (no toques el `estado.md` general, las Q-n van al ' +
    '`estado.md` del frente y cada turno cierra con un commit).'
  )
}

/** El primer mensaje de la conversación del frente; Continuar manda lo mismo sin lo de las dependencias. */
export function mensajeDeCopia(c: Copia, nueva: boolean): string {
  const base = `En paralelo: seguí con el Próximo paso del frente ${c.frente} (\`docs/modulos/${c.frente}/estado.md\`).`
  return nueva
    ? `${base} Es una copia nueva: si el proyecto usa dependencias, instalalas primero (\`scripts.md\`).`
    : base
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
  }

  /** De qué copia es una carpeta; null si no es una (o todavía no se cargó). */
  deQuien(ruta: string): Copia | null {
    return this.datos ? deQuien(this.datos, ruta) : null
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
    const copia = await this.enFila(proyecto, async () => {
      const puede = (await this.puede(proyecto, frentes)).get(frente)
      if (puede?.tipo === 'ya') throw new Error('Ese frente ya trabaja en paralelo')
      if (puede?.tipo === 'no') throw new Error(puede.motivo)
      const c = await crearCopia(this.d.datos, proyecto, frente, this.ahora())
      const datos = await this.cargar()
      datos.copias.push(c)
      await this.guardar()
      this.d.registrar?.(`En paralelo: copia de ${frente} (${nombreSeguro(frente)}) en ${c.carpeta}`)
      return c
    })
    this.d.alCambio(proyecto)
    await this.d.mandar(copia.carpeta, mensajeDeCopia(copia, true), true)
    return copia
  }

  /** El mensaje de Continuar en la conversación de una copia (el Próximo paso de su frente). */
  mensajeContinuar(ruta: string): string | null {
    const c = this.deQuien(ruta)
    return c ? mensajeDeCopia(c, false) : null
  }

  /** Lo que se suma a la instrucción de la sesión de esa carpeta; null si no es una copia. */
  instruccion(ruta: string): string | null {
    const c = this.deQuien(ruta)
    return c ? instruccionDeCopia(c) : null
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

  /** Prueba juntar cada copia que no trabaja (la vuelta de cada minuto). */
  async vuelta(): Promise<void> {
    for (const c of [...(await this.cargar()).copias]) await this.juntarUna(c)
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
      throw new Error('La IA del frente está trabajando: frenala o esperá a que termine')
    await this.enFila(c.proyecto, async () => {
      // El proyecto solo avanza con su IA quieta; si trabaja, lo sin juntar lo dice `borrarCopia`.
      if (!descartar && !this.d.trabajando(c.proyecto)) await juntar(c).catch(() => null)
      await borrarCopia(c, descartar)
      const datos = await this.cargar()
      datos.copias = datos.copias.filter((y) => !mismaRuta(y.carpeta, c.carpeta))
      datos.terminadas.push({
        proyecto: c.proyecto,
        frente: c.frente,
        carpeta: c.carpeta,
        cuando: this.ahora(),
      })
      await this.guardar()
    })
    this.d.registrar?.(`En paralelo: ${descartar ? 'descartada' : 'terminada'} la copia de ${c.frente}`)
    this.d.alCambio(c.proyecto)
  }

  /** Las carpetas de las copias terminadas de un proyecto: sus conversaciones van en Anteriores (PA-9). */
  async terminadas(proyecto: string): Promise<{ frente: string; carpeta: string }[]> {
    return (await this.cargar()).terminadas
      .filter((t) => mismaRuta(t.proyecto, proyecto))
      .map((t) => ({ frente: t.frente, carpeta: t.carpeta }))
  }
}
