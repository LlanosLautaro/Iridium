// Lo que Iridium escribe en las ideas de un proyecto queda solo en git (T-435, D-474): suelto en `trabajo.md`, frenaba
// lo que juntan los encargos. Cada escritura se anota en los datos de Iridium antes de hacerla y se borra de ahí cuando
// está en un commit: si Iridium se cierra, o si otro descarta sus cambios y se lleva los de Iridium, se rehace. Se guarda
// enseguida; con la carpeta en uso, un merge sin terminar u otro programa usando git, después.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { cambiosEntre } from '../core/guardar-ideas'
import { mismaRuta } from '../infra/copias'
import { escribirAtomico, leerDatos } from '../infra/escritura'
import {
  borrarSobras,
  conOtroNumero,
  dondeEstaGit,
  type GuardadoIdeas,
  guardarIdeas,
  notasEnLaCarpeta,
  notasEscritas,
  type Pendiente,
  soloDeIridium,
} from '../infra/guardar-ideas'

/** Lo que espera después de escribir, para que la idea y su nota vayan juntas. */
export const GUARDAR_MS = 1_500
/** Una nota se guarda sola mientras se escribe: un commit cada tanto, no uno por pausa. */
export const GUARDAR_NOTA_MS = 30_000
/** Cada cuánto se vuelve a probar lo que no se pudo. */
export const REINTENTAR_MS = 60_000

/** Lo que un lugar de ideas le avisa a quien guarda (`LugarIdeas.registro`). */
export interface RegistroDeEscrituras {
  /** Empieza una escritura de varias partes: no se guarda por la mitad. Devuelve cómo terminarla. */
  empezar(): () => void
  /** Antes de escribir `trabajo.md`; a lo que devuelve se le dice si se escribió: si no, se desanota. */
  antes(antes: string, despues: string): Promise<(escrito: boolean) => Promise<void>>
  /** Después de escribir las notas de un `T-n` (relativas a su carpeta), o de borrarlas todas. */
  notas(codigo: string, archivos: readonly string[] | 'borrada'): Promise<void>
}

export interface DependenciasGuardado {
  /** Dónde se anota lo que falta guardar, fuera de los proyectos. */
  archivo: string
  /** Un encargo tiene la carpeta, la IA trabaja o se está armando: se guarda después. */
  ocupado(ruta: string): Promise<boolean>
  /** Lo de git de un proyecto, de a uno (con juntar y sincronizar). */
  enFila<T>(ruta: string, f: () => Promise<T>): Promise<T>
  /** Las ramas de donde salieron las copias abiertas: solo se guarda en ellas. */
  ramas(ruta: string): Promise<string[]>
  /** El `T-n` que sigue, para una idea cuyo número ya tomó otro trabajo. */
  numerar(ruta: string): Promise<string>
  registrar(texto: string): void
  /** Se hizo un commit. */
  alGuardar?(ruta: string): void
}

type Libro = Record<string, Record<string, Pendiente>>

function leerLibro(texto: string): Libro {
  const d = JSON.parse(texto) as unknown
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('no es un objeto')
  for (const p of Object.values(d))
    for (const x of Object.values(p as Record<string, Partial<Pendiente>>))
      if (!Array.isArray(x.cambios) || typeof x.notas !== 'object') throw new Error('no se entiende')
  return d as Libro
}

export class GuardadoDeIdeas {
  private libro: Libro = {}
  private readonly leido: Promise<void>
  private escritura: Promise<void> = Promise.resolve()
  private relojes = new Map<string, { reloj: ReturnType<typeof setTimeout>; hasta: number }>()
  /** Las escrituras de varias partes que no terminaron. */
  private abiertas = new Set<Promise<void>>()
  private motivos = new Map<string, string>()
  private cerrado = false

  constructor(
    private readonly d: DependenciasGuardado,
    private readonly ms = { guardar: GUARDAR_MS, nota: GUARDAR_NOTA_MS, reintentar: REINTENTAR_MS },
  ) {
    this.leido = leerDatos(d.archivo, leerLibro).then(async (x) => {
      this.libro = x ?? {}
      await this.completarNotas()
      for (const ruta of Object.keys(this.libro)) this.programar(ruta, this.ms.guardar)
    })
  }

  /** Iridium se cerró entre escribir la nota de una idea nueva y anotarla acá: va con su idea. */
  private async completarNotas(): Promise<void> {
    for (const [ruta, suyos] of Object.entries(this.libro))
      for (const [codigo, p] of Object.entries(suyos))
        if (!Object.keys(p.notas).length && p.cambios.some((c) => c.antes === null))
          p.notas = await notasEnLaCarpeta(ruta, codigo)
            .then((xs) => notasEscritas(ruta, codigo, xs))
            .catch(() => ({}))
  }

  /** Lo que lleva un lugar de ideas de ese proyecto. */
  registro(pedida: string): RegistroDeEscrituras {
    return {
      empezar: () => this.empezar(),
      antes: async (antes, despues) => {
        await this.leido
        const cambios = cambiosEntre(antes, despues)
        const donde = cambios.length ? await dondeEstaGit(pedida) : null
        if (!donde) return async () => {}
        // Entre anotarlo y escribirlo no se guarda: parecería que otro lo descartó, y se escribiría dos veces.
        const listo = this.empezar()
        const ruta = this.conocida(pedida)
        const nuevos = cambios.map((c) => ({ ...c, ...donde }))
        for (const c of nuevos) this.de(ruta, c.codigo).cambios.push(c)
        await this.escribir()
        this.programar(ruta, this.ms.guardar)
        return async (escrito) => {
          if (!escrito) {
            for (const c of nuevos) {
              const p = this.libro[ruta]?.[c.codigo]
              if (p) p.cambios = p.cambios.filter((x) => x !== c)
            }
            await this.escribir()
          }
          listo()
        }
      },
      notas: async (codigo, archivos) => {
        await this.leido
        const ruta = this.conocida(pedida)
        const previas = this.libro[ruta]?.[codigo]?.notas ?? {}
        const notas = await notasEscritas(pedida, codigo, archivos, previas).catch((e: unknown) => {
          this.d.registrar(`Guardar ideas: ${ruta} — no se pudo anotar la nota de ${codigo}: ${motivo(e)}`)
          return previas
        })
        if (!Object.keys(notas).length && !this.libro[ruta]?.[codigo]) return
        this.de(ruta, codigo).notas = notas
        await this.escribir()
        this.programar(ruta, this.ms.nota)
      },
    }
  }

  private empezar(): () => void {
    let listo = () => {}
    const p = new Promise<void>((r) => {
      listo = r
    })
    this.abiertas.add(p)
    return () => {
      this.abiertas.delete(p)
      listo()
    }
  }

  /** Los `T-n` de ese proyecto que faltan guardar. */
  async pendientes(pedida: string): Promise<string[]> {
    await this.leido
    return Object.keys(this.libro[this.conocida(pedida)] ?? {})
  }

  /** Terminó un turno o se soltó la carpeta: lo que esperaba se prueba enseguida. */
  reintentar(pedida: string): void {
    const ruta = this.conocida(pedida)
    if (this.libro[ruta]) this.programar(ruta, this.ms.guardar)
  }

  /** Guarda lo de un proyecto si está libre (lo que hace el reloj). */
  async ahora(pedida: string): Promise<void> {
    await this.leido
    const ruta = this.conocida(pedida)
    this.quitarReloj(ruta)
    if (this.cerrado || !this.libro[ruta]) return
    if (await this.d.ocupado(ruta)) return this.programar(ruta, this.ms.reintentar)
    await this.d.enFila(ruta, () => this.guardar(ruta))
  }

  /**
   * Guarda lo de un proyecto sin mirar si está en uso: lo llama quien ya tiene la fila, al juntar una copia o al soltar
   * la carpeta de un encargo. Devuelve si hizo un commit.
   */
  async guardar(pedida: string): Promise<boolean> {
    await this.leido
    while (this.abiertas.size) await Promise.all([...this.abiertas])
    const ruta = this.conocida(pedida)
    if (this.cerrado) return false
    await this.limpiar(ruta)
    const suyos = this.libro[ruta]
    if (!suyos) return false
    // Una foto: lo que se escriba mientras tanto queda para la próxima.
    const foto: Record<string, Pendiente> = Object.fromEntries(
      Object.entries(suyos).map(([c, p]) => [c, { cambios: [...p.cambios], notas: { ...p.notas } }]),
    )
    let r: GuardadoIdeas
    try {
      r = await guardarIdeas(ruta, foto, await this.d.ramas(ruta))
    } catch (e) {
      r = { resultado: 'esperar', motivo: motivo(e) }
    }
    if (r.resultado !== 'esperar') await this.sacar(ruta, foto, r.esperan ?? [])
    // Con su número nuevo entran enseguida, en otro commit.
    const renumeradas = await this.renumerar(ruta, r.chocan ?? [])
    if (this.libro[ruta]) this.programar(ruta, this.ms.reintentar)
    else this.quitarReloj(ruta)
    const falta =
      r.motivo ?? (r.esperan?.length ? `${r.esperan.join(', ')}: lo escribió otro y no lo guardó` : '')
    if (r.resultado === 'guardado')
      this.d.registrar(`Guardar ideas: ${ruta} — «${r.mensaje}» guardado en git`)
    // En cada intento se anotaría lo mismo: solo si cambió.
    if (falta && this.motivos.get(ruta) !== falta)
      this.d.registrar(`Guardar ideas: ${ruta} — se vuelve a probar: ${falta}`)
    this.motivos.set(ruta, falta)
    if (r.resultado === 'guardado') this.d.alGuardar?.(ruta)
    return (renumeradas && (await this.guardar(ruta))) || r.resultado === 'guardado'
  }

  /** Borra lo que dejó el número de antes: está anotado, así que un corte en el medio no lo deja suelto. */
  private async limpiar(ruta: string): Promise<void> {
    for (const [codigo, p] of Object.entries(this.libro[ruta] ?? {})) {
      if (!p.sobran) continue
      try {
        await borrarSobras(ruta, p.sobran)
        delete p.sobran
        await this.escribir()
      } catch (e) {
        this.d.registrar(`Guardar ideas: ${ruta} — queda algo del número de antes de ${codigo}: ${motivo(e)}`)
      }
    }
  }

  /** Les da otro número a las ideas cuyo número es ahora de otro trabajo. */
  private async renumerar(ruta: string, chocan: readonly string[]): Promise<boolean> {
    let alguna = false
    for (const codigo of chocan)
      try {
        const nuevo = await this.d.numerar(ruta)
        const p = this.libro[ruta]?.[codigo]
        if (!p) continue
        const { notas } = p
        const pendiente = await conOtroNumero(ruta, p, codigo, nuevo)
        // Alguien la cambió mientras tanto: la próxima vez, con todo.
        const cambio = p.notas !== notas || p.cambios.length !== pendiente.cambios.length
        if (cambio || this.libro[ruta]?.[codigo] !== p) continue
        delete this.libro[ruta][codigo]
        this.libro[ruta][nuevo] = pendiente
        await this.escribir()
        this.d.registrar(`Guardar ideas: ${ruta} — ${codigo} ya es de otro trabajo: la idea pasa a ${nuevo}`)
        alguna = true
      } catch (e) {
        this.d.registrar(`Guardar ideas: ${ruta} — ${codigo} sigue sin otro número: ${motivo(e)}`)
      }
    return alguna
  }

  /** De esos archivos sin guardar, los que solo tienen lo de Iridium: no son de quien tiene la carpeta. */
  async sinLosDeIridium(pedida: string, archivos: string[]): Promise<string[]> {
    await this.leido
    const suyos = this.libro[this.conocida(pedida)]
    if (!suyos || !archivos.length) return archivos
    const de = new Set(await soloDeIridium(pedida, suyos))
    return archivos.filter((a) => !de.has(a))
  }

  /** Al cerrar Iridium: prueba lo que falta; lo que no se pueda queda anotado para la próxima. */
  async guardarTodo(): Promise<void> {
    await this.leido
    await Promise.all(Object.keys(this.libro).map((r) => this.ahora(r)))
    await this.escritura
  }

  cerrar(): void {
    this.cerrado = true
    for (const r of this.relojes.values()) clearTimeout(r.reloj)
    this.relojes.clear()
  }

  /** Saca del libro lo que ya está en git; lo que se escribió después de la foto sigue. */
  private async sacar(
    ruta: string,
    foto: Record<string, Pendiente>,
    esperan: readonly string[],
  ): Promise<void> {
    for (const [codigo, p] of Object.entries(foto)) {
      const hoy = this.libro[ruta]?.[codigo]
      if (!hoy || esperan.includes(codigo)) continue
      hoy.cambios = hoy.cambios.filter((c) => !p.cambios.includes(c))
      for (const [archivo, n] of Object.entries(p.notas))
        if (hoy.notas[archivo] === n) delete hoy.notas[archivo]
    }
    await this.escribir()
  }

  private de(ruta: string, codigo: string): Pendiente {
    const suyos = this.libro[ruta] ?? {}
    this.libro[ruta] = suyos
    const p = suyos[codigo] ?? { cambios: [], notas: {} }
    suyos[codigo] = p
    return p
  }

  /** La ruta como ya se la conoce, aunque llegue escrita de otra forma. */
  private conocida(ruta: string): string {
    return Object.keys(this.libro).find((r) => mismaRuta(r, ruta)) ?? ruta
  }

  private escribir(): Promise<void> {
    for (const [ruta, suyos] of Object.entries(this.libro)) {
      for (const [codigo, p] of Object.entries(suyos))
        if (!p.cambios.length && !Object.keys(p.notas).length && !p.sobran) delete suyos[codigo]
      if (!Object.keys(suyos).length) delete this.libro[ruta]
    }
    const texto = `${JSON.stringify(this.libro, null, 2)}\n`
    this.escritura = this.escritura
      .then(async () => {
        await mkdir(dirname(this.d.archivo), { recursive: true })
        await escribirAtomico(this.d.archivo, texto)
      })
      // Sin poder anotarlo, la idea se escribe igual: se pierde solo la red de seguridad.
      .catch((e: unknown) => this.d.registrar(`Guardar ideas: no se pudo anotar lo que falta: ${motivo(e)}`))
    return this.escritura
  }

  /** Prueba en `ms`, o antes si ya estaba por probar. */
  private programar(ruta: string, ms: number): void {
    if (this.cerrado) return
    const hasta = Date.now() + ms
    const antes = this.relojes.get(ruta)
    if (antes && antes.hasta <= hasta) return
    this.quitarReloj(ruta)
    const reloj = setTimeout(() => {
      this.relojes.delete(ruta)
      void this.ahora(ruta).catch((e: unknown) => this.d.registrar(`Guardar ideas: ${ruta} — ${motivo(e)}`))
    }, ms)
    this.relojes.set(ruta, { reloj, hasta })
  }

  private quitarReloj(ruta: string): void {
    const r = this.relojes.get(ruta)
    if (r) clearTimeout(r.reloj)
    this.relojes.delete(ruta)
  }
}

const motivo = (e: unknown) => (e instanceof Error ? e.message : String(e))
