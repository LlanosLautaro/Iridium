// «Quiero probar» andando (T-472, AB-I4, `modulos/abrir/turno-usuario.md`): pedir la PC, darla cuando termina lo que corre,
// preguntar si sigue, soltarla y avisar. Las reglas, en `core/turno-usuario.ts`; acá se mira cada tanto y se hace. Lo que
// guarda va en `encargos.json`, junto con los turnos que frena: por eso sobrevive a cerrar Iridium.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  AVISOS_DEL_TURNO,
  type AvisoDelTurno,
  alguienEspera,
  type EnLaPc,
  type TurnoUsuarioVisto,
  textoDeLaPregunta,
} from '../../compartido/turno-usuario'
import type { DatosEncargos } from '../core/encargos'
import {
  abrioAlgo,
  alAbrirElTurno,
  anotarArmado,
  despertoLaPc,
  esperanLaPc,
  loQueCorre,
  mirarElTurno,
  type PasoDelTurno,
  PLAZOS_DEL_TURNO,
  type PlazosDelTurno,
  pedirLaPc,
  sigueProbando,
  soltarLaPc,
  sueleArmar,
  verElTurno,
} from '../core/turno-usuario'

/** Algo que arma Iridium por fuera de los encargos. `clave`: de qué es, para saber cuánto suele tardar. */
export interface Armado {
  clave: string
  que: string
  de: string
  desde: number
}

export interface BotonDeAviso {
  texto: string
  hacer: () => void
}

export interface DependenciasTurnoUsuario {
  /** La carpeta de datos de Iridium. */
  datos: string
  leer: () => Promise<DatosEncargos>
  cambiar: (f: (d: DatosEncargos) => DatosEncargos) => Promise<DatosEncargos>
  /** Una orden de los encargos se está lanzando y todavía no está anotada. */
  lanzando: () => boolean
  armados: () => readonly Armado[]
  /** Cuánto hace que nadie toca el teclado ni el mouse de la PC (ms). */
  sinTocar: () => number
  /** Un aviso de Windows; tocarlo abre Iridium con el panel a la vista. */
  avisar: (titulo: string, texto: string, botones: BotonDeAviso[]) => void
  alCambiar: (v: TurnoUsuarioVisto) => void
  /** La pidió: lo que dejó el motor abierto tiene que cerrarlo. */
  alPedir: () => void
  /** La soltó: lo que esperaba puede seguir. */
  alSoltar: () => void
  registrar: (texto: string) => void
  ahora?: () => number
  /** Cuándo arrancó la PC. */
  arranco?: () => number
  plazos?: PlazosDelTurno
  cadaMs?: number
}

const CADA_MS = 10_000
/** Cada cuánto se anota que Iridium sigue abierto: de ahí sale cuánto estuvo cerrado. */
const VISTO_MS = 5 * 60_000
/** Cuándo se apagó la PC. Aparte y escrito de una: al apagar, Windows no espera a que se guarde lo demás. */
const SE_APAGO = 'pc-apagada'

export class TurnoDelUsuario {
  private ultimo: DatosEncargos | null = null
  private mostrado = ''
  private aviso: AvisoDelTurno | null = null
  private fila: Promise<unknown> = Promise.resolve()
  private porMirar = false
  private reloj: ReturnType<typeof setInterval> | null = null
  private cerrado = false
  private armaban = new Map<string, number>()
  private readonly ahora: () => number
  private readonly plazos: PlazosDelTurno

  constructor(private readonly d: DependenciasTurnoUsuario) {
    this.ahora = d.ahora ?? Date.now
    this.plazos = d.plazos ?? PLAZOS_DEL_TURNO
  }

  /** La tiene o la espera: nada pesado empieza. Antes de leer lo guardado se contesta que sí, por las dudas. */
  get activo(): boolean {
    return this.ultimo === null || this.ultimo.usuario !== undefined
  }

  /** Los armados como los ve quien reparte los turnos, con lo que suelen tardar. */
  armados(): EnLaPc[] {
    return this.d.armados().map(({ clave, que, de, desde }) => {
      const suele = this.ultimo ? sueleArmar(this.ultimo, clave) : undefined
      return { que, de, clase: 'armado', desde, ...(suele === undefined ? {} : { suele }) }
    })
  }

  iniciar(): Promise<void> {
    return this.enFila(async () => {
      const apagada = this.seApagoEn(await this.d.leer())
      await this.hacer((d) => alAbrirElTurno(d, this.ahora(), apagada, this.plazos))
      this.reloj = setInterval(() => void this.mirar(), this.d.cadaMs ?? CADA_MS)
      this.reloj.unref?.()
      await this.pasada()
    })
  }

  cerrar(): void {
    this.cerrado = true
    if (this.reloj) clearInterval(this.reloj)
  }

  async ver(): Promise<TurnoUsuarioVisto> {
    await this.mirar()
    return this.vista(this.ultimo ?? (await this.d.leer()))
  }

  // ── Lo que toca el usuario ─────────────────────────────────────────────────────────────────────────────────────

  pedir(): Promise<void> {
    return this.enFila(async () => {
      this.aviso = null
      if (this.ultimo?.usuario) return
      await this.cambiar((d) => pedirLaPc(d, this.ahora()))
      this.d.registrar('Quiero probar: pidió la PC')
      this.d.alPedir()
      await this.pasada(true)
    })
  }

  /** Soltar la PC o dejar de esperarla. */
  soltar(): Promise<void> {
    return this.enFila(async () => {
      this.aviso = null
      if (!this.ultimo?.usuario) return this.mostrar()
      await this.cambiar((d) => soltarLaPc(d, this.ahora()))
      this.d.registrar('Quiero probar: soltó la PC')
      this.mostrar()
      this.d.alSoltar()
    })
  }

  sigo(): Promise<void> {
    return this.enFila(async () => {
      if (!this.ultimo?.usuario?.toma) return
      await this.cambiar((d) => sigueProbando(d, this.ahora(), this.plazos))
      this.mostrar()
    })
  }

  /** Cerró el aviso. */
  visto(): Promise<void> {
    return this.enFila(async () => {
      this.aviso = null
      this.mostrar()
    })
  }

  /** Abrió un script o su proyecto desde Iridium. */
  abrio(): Promise<void> {
    return this.enFila(async () => {
      if (!this.ultimo?.usuario?.toma) return
      await this.cambiar((d) => abrioAlgo(d, this.ahora()))
      this.mostrar()
    })
  }

  // ── Lo que le pasa a la PC ─────────────────────────────────────────────────────────────────────────────────────

  desperto(ms: number): Promise<void> {
    return this.enFila(() =>
      this.hacer((d) => despertoLaPc(d, ms, alguienEspera(esperanLaPc(d)), this.ahora())),
    )
  }

  /** Windows se apaga o cierra la sesión: no hay tiempo para nada más que dejar la hora. */
  seApaga(): void {
    try {
      writeFileSync(join(this.d.datos, SE_APAGO), `${this.ahora()}`)
    } catch {}
  }

  /** Cuándo se apagó la PC desde la última vez que se vio el turno; null si no se apagó. */
  private seApagoEn(d: DatosEncargos): number | null {
    const archivo = join(this.d.datos, SE_APAGO)
    let dicho: number | null = null
    try {
      dicho = Number(readFileSync(archivo, 'utf8')) || null
      rmSync(archivo, { force: true })
    } catch {}
    if (dicho !== null || !d.usuario) return dicho
    // Un corte de luz no avisa: si la PC arrancó después, se apagó en el medio.
    return (this.d.arranco?.() ?? 0) > d.usuario.visto ? d.usuario.visto : null
  }

  // ── Mirar y hacer ──────────────────────────────────────────────────────────────────────────────────────────────

  /** Muchas veces seguidas son una. */
  mirar(): Promise<void> {
    if (this.porMirar) return this.fila as Promise<void>
    this.porMirar = true
    return this.enFila(async () => {
      this.porMirar = false
      await this.pasada()
    })
  }

  private async pasada(recienPide = false): Promise<void> {
    this.ultimo = await this.d.leer()
    await this.contarArmados()
    const u = this.ultimo.usuario
    await this.hacer(
      (d) =>
        mirarElTurno(
          d,
          {
            corre: this.d.lanzando() || loQueCorre(d, this.armados(), this.ahora()).length > 0,
            espera: alguienEspera(esperanLaPc(d)),
            sinTocar: this.d.sinTocar(),
            ahora: this.ahora(),
          },
          this.plazos,
        ),
      recienPide,
    )
    if (u && this.ultimo.usuario && this.ahora() - u.visto >= VISTO_MS)
      await this.cambiar((d) => (d.usuario ? { ...d, usuario: { ...d.usuario, visto: this.ahora() } } : d))
  }

  /** Los que terminaron desde la mirada anterior: cuánto tardaron, para poder decirlo la próxima vez. */
  private async contarArmados(): Promise<void> {
    const ahora = new Map(this.d.armados().map((a) => [a.clave, a.desde]))
    const terminaron = [...this.armaban].filter(([clave, desde]) => ahora.get(clave) !== desde)
    this.armaban = ahora
    if (terminaron.length)
      await this.cambiar((d) =>
        terminaron.reduce((n, [clave, desde]) => anotarArmado(n, clave, this.ahora() - desde), d),
      )
  }

  /** Aplica una regla y hace lo que dice. Sin cambios no escribe: cada escritura vuelve a mirar. */
  private async hacer(
    regla: (d: DatosEncargos) => { datos: DatosEncargos; paso: PasoDelTurno },
    recienPide = false,
  ): Promise<void> {
    this.ultimo = await this.d.leer()
    let paso: PasoDelTurno = null
    if (regla(this.ultimo).datos !== this.ultimo)
      await this.cambiar((d) => {
        const r = regla(d)
        paso = r.paso
        return r.datos
      })
    this.contar(paso, recienPide)
    this.mostrar()
    if (paso === 'se-solto' || paso === 'se-retiro') this.d.alSoltar()
  }

  private contar(paso: PasoDelTurno, recienPide: boolean): void {
    if (!paso) return
    this.d.registrar(`Quiero probar: ${paso}`)
    // Estaba libre: la tuvo en el momento, no hay nada que avisar.
    if (paso === 'te-toca' && recienPide) return
    const soltar = { texto: 'Soltar la PC', hacer: () => void this.soltar() }
    if (paso === 'pregunta') {
      this.aviso = null
      const v = this.vista(this.ultimo as DatosEncargos)
      this.d.avisar('¿Sigues probando?', textoDeLaPregunta(v, this.ahora()), [
        { texto: 'Sigo probando', hacer: () => void this.sigo() },
        soltar,
      ])
      return
    }
    this.aviso = paso
    const { titulo, texto } = AVISOS_DEL_TURNO[paso]
    this.d.avisar(titulo, texto, paso === 'te-toca' ? [soltar] : [])
  }

  private async cambiar(f: (d: DatosEncargos) => DatosEncargos): Promise<void> {
    this.ultimo = await this.d.cambiar(f)
  }

  private vista(d: DatosEncargos): TurnoUsuarioVisto {
    return {
      ...verElTurno(d, this.armados(), esperanLaPc(d), this.ahora(), this.plazos),
      ...(this.aviso ? { aviso: this.aviso } : {}),
    }
  }

  /** A la ventana, solo si cambió algo (T-457). */
  private mostrar(): void {
    if (!this.ultimo || this.cerrado) return
    const v = this.vista(this.ultimo)
    const texto = JSON.stringify(v)
    if (texto === this.mostrado) return
    this.mostrado = texto
    this.d.alCambiar(v)
  }

  /** De a uno: pedirla, mirar y soltarla no se cruzan. Si algo falla, lo que sigue anda igual. */
  private enFila(f: () => Promise<void>): Promise<void> {
    const r = this.fila.then(() => (this.cerrado ? undefined : f()))
    this.fila = r.catch((e: unknown) =>
      this.d.registrar(`Quiero probar: ${e instanceof Error ? e.message : String(e)}`),
    )
    return this.fila as Promise<void>
  }
}
