// La papelera de Diseño en los datos de Iridium (T-260; `modulos/diseno/diseno-tecnico.md` › La papelera):
// `papelera-diseno/` con cada archivo sacado de `docs/diseno/` (`<id>.html`, `<id>.css`) y `indice.json`, que dice de
// qué proyecto es, de dónde salió y cuándo entró. Al mes se borra solo. Se puede perder: es una red, no el original.
import { randomBytes } from 'node:crypto'
import { copyFile, mkdir, readFile, rename, rm, unlink } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { z } from 'zod'
import type { EnPapelera } from '../../../compartido/diseno'
import { descripcionDireccion } from '../../core/diseno/direcciones'
import { descripcionDe, tituloDe } from '../../core/diseno/maquetas'
import {
  conDescripcion,
  diasQueQuedan,
  dondeVuelve,
  nombreEnPapelera,
  queEs,
  venceEl,
  vencido,
} from '../../core/diseno/papelera'
import { reubicar } from '../../core/diseno/versiones'
import { escribirAtomico, leerDatos } from '../escritura'
import { carpetaDiseno, listarDiseno } from './archivos'

const Guardada = z.object({
  id: z.string().regex(/^[a-z0-9]+$/),
  proyecto: z.string(),
  tipo: z.enum(['maqueta', 'version', 'direccion']),
  /** De dónde salió, relativo a `docs/diseno/`. */
  archivo: z.string(),
  nombre: z.string(),
  frase: z.string().nullable(),
  /** Cuándo entró, en ms. */
  fecha: z.number(),
  /** Si entró sola por no abrirse en 30 días (D-353), no por un botón. */
  sola: z.boolean().optional(),
})
type Guardada = z.infer<typeof Guardada>

const Indice = z.object({ version: z.literal(1), entradas: z.array(z.unknown()) })

/** Mueve un archivo; entre discos distintos, lo copia y borra el de origen. */
async function mover(desde: string, hacia: string): Promise<void> {
  await mkdir(dirname(hacia), { recursive: true })
  try {
    await rename(desde, hacia)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EXDEV') throw e
    await copyFile(desde, hacia)
    await unlink(desde)
  }
}

const extension = (archivo: string) => /\.[^./]+$/.exec(archivo)?.[0]?.toLowerCase() ?? ''

export class PapeleraDiseno {
  private entradas: Guardada[] | null = null
  private cola: Promise<unknown> = Promise.resolve()

  constructor(
    private readonly carpeta: string,
    private readonly ahora: () => number = Date.now,
  ) {}

  private get indice(): string {
    return join(this.carpeta, 'indice.json')
  }

  private guardado(g: Pick<Guardada, 'id' | 'archivo'>): string {
    return join(this.carpeta, `${g.id}${extension(g.archivo)}`)
  }

  private async todas(): Promise<Guardada[]> {
    if (this.entradas) return this.entradas
    const datos = await leerDatos(this.indice, (t) => Indice.parse(JSON.parse(t)))
    // Una entrada que no se entiende se deja de lado; las demás siguen.
    this.entradas = (datos?.entradas ?? []).flatMap((e) => {
      const g = Guardada.safeParse(e)
      return g.success ? [g.data] : []
    })
    return this.entradas
  }

  private async escribir(): Promise<void> {
    await mkdir(this.carpeta, { recursive: true })
    await escribirAtomico(
      this.indice,
      `${JSON.stringify({ version: 1, entradas: this.entradas ?? [] }, null, 2)}\n`,
    )
  }

  /** De a una operación por vez: dos que escriben el índice a la vez se pisarían. */
  private enCola<T>(hacer: () => Promise<T>): Promise<T> {
    const r = this.cola.catch(() => {}).then(hacer)
    this.cola = r
    return r
  }

  /**
   * Saca un archivo de `docs/diseno/` (relativo a esa carpeta) y lo guarda en la papelera. Lo que no es una maqueta,
   * una versión ni una dirección no se acepta.
   */
  mandar(proyecto: string, archivo: string, opciones: { sola?: boolean } = {}): Promise<void> {
    return this.enCola(async () => {
      const tipo = queEs(archivo)
      if (!tipo) throw new Error(`${archivo} no es algo que vaya a la papelera de Diseño`)
      const origen = join(carpetaDiseno(proyecto), ...archivo.split('/'))
      const texto = await readFile(origen, 'utf8')
      const g: Guardada = {
        id: `${this.ahora().toString(36)}${randomBytes(3).toString('hex')}`,
        proyecto,
        tipo,
        archivo,
        nombre: nombreEnPapelera(tipo, archivo, tipo === 'direccion' ? null : tituloDe(texto)),
        frase: tipo === 'direccion' ? descripcionDireccion(texto) : descripcionDe(texto),
        fecha: this.ahora(),
        ...(opciones.sola ? { sola: true } : {}),
      }
      await mover(origen, this.guardado(g))
      const todas = await this.todas()
      todas.push(g)
      await this.escribir()
    })
  }

  /** Lo que hay en la papelera de un proyecto, lo más nuevo primero. Antes, borra lo que ya cumplió su mes. */
  async de(proyecto: string): Promise<EnPapelera[]> {
    await this.vaciarVencidas()
    const ahora = this.ahora()
    return (await this.todas())
      .filter((g) => g.proyecto === proyecto)
      .sort((a, b) => b.fecha - a.fecha)
      .map((g) => ({
        id: g.id,
        tipo: g.tipo,
        archivo: g.archivo,
        nombre: g.nombre,
        frase: g.frase,
        fecha: new Date(g.fecha).toISOString(),
        seBorraEl: new Date(venceEl(g.fecha)).toISOString(),
        dias: diasQueQuedan(g.fecha, ahora),
        ...(g.sola ? { sola: true } : {}),
      }))
  }

  /**
   * Vuelve a poner en `docs/diseno/` algo de la papelera: en su lugar o, si está ocupado, donde dice `dondeVuelve`. Una
   * maqueta de antes que vuelve como versión lleva sus enlaces reescritos y su frase. Devuelve dónde quedó.
   */
  recuperar(proyecto: string, id: string): Promise<string> {
    return this.enCola(async () => {
      const todas = await this.todas()
      const g = todas.find((e) => e.id === id && e.proyecto === proyecto)
      if (!g) throw new Error('Eso ya no está en la papelera')
      const lista = await listarDiseno(proyecto)
      if (!lista) throw new Error('El proyecto ya no tiene docs/diseno/')
      const vuelta = dondeVuelve(g.tipo, g.archivo, new Set(lista))
      if (!vuelta.ok) throw new Error(vuelta.motivo)
      const destino = join(carpetaDiseno(proyecto), ...vuelta.destino.split('/'))
      if (vuelta.comoVersion) {
        const html = await readFile(this.guardado(g), 'utf8')
        const dia = new Date(g.fecha).toISOString().slice(0, 10)
        await mkdir(dirname(destino), { recursive: true })
        await escribirAtomico(
          destino,
          conDescripcion(
            reubicar(html, g.archivo, vuelta.destino),
            `La de antes, recuperada de la papelera (${dia})`,
          ),
        )
        await rm(this.guardado(g), { force: true })
      } else await mover(this.guardado(g), destino)
      this.entradas = todas.filter((e) => e !== g)
      await this.escribir()
      return vuelta.destino
    })
  }

  /** Borra para siempre lo que cumplió su mes (de todos los proyectos). Devuelve cuántos borró. */
  vaciarVencidas(): Promise<number> {
    return this.enCola(async () => {
      const todas = await this.todas()
      const ahora = this.ahora()
      const viejas = todas.filter((g) => vencido(g.fecha, ahora))
      if (viejas.length === 0) return 0
      for (const g of viejas) await rm(this.guardado(g), { force: true })
      this.entradas = todas.filter((g) => !viejas.includes(g))
      await this.escribir()
      return viejas.length
    })
  }
}
