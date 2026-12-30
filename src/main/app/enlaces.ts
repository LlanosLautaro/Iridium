// Enlaces (frente Enlaces, D-379; `modulos/enlaces/diseno-tecnico.md` › Estructura interna): tiene la lista en memoria y
// es lo único que escribe `enlaces.json` de la carpeta Ideas. Anota lo copiado (solo cuando la sección lo pide, D-365),
// cambia la ficha y los estados, guarda un momento después del último cambio (y antes de cerrar), se entera si otro
// cambió el archivo (otra PC que sincroniza la carpeta) y muda los enlaces del plugin «Enlaces» y los `Idea: enlace` de
// Ideas (EN-13). Ideas pega y muestra los suyos desde acá (EN-8).
import { createHash } from 'node:crypto'
import { readFile, rename, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { z } from 'zod'
import {
  type ArchivoEnlaces,
  type CambioEnlace,
  type ClaseEtiqueta,
  direccionesDe,
  type EstadoEnlace,
  enHistorial,
  LARGO_NOTA,
  LARGO_RESUMEN,
  type ListaEnlaces,
  type ProyectoDeEnlace,
  type ProyectoElegible,
  queFue,
  type ResultadoAnotar,
  sinResumen,
  tituloDe,
} from '../../compartido/enlaces'
import type { EnlacesDeIdeas, ResultadoAnotarIdea } from '../../compartido/ideas'
import * as reglas from '../core/enlaces'
import { type FuenteIdeas, type FuentePlugin, mudarIdeas, mudarPlugin } from '../core/enlaces-mudanza'
import { escribirAtomico } from '../infra/escritura'

export const ARCHIVO_ENLACES = 'enlaces.json'

/** Las herramientas del conector que leen y escriben Enlaces (EN-I2). */
export type HerramientaEnlaces = 'enlaces_buscar' | 'enlace_ficha' | 'enlace_marcar'

const Buscar = z.object({
  texto: z.string().max(300).optional(),
  etiqueta: z.string().max(60).optional(),
  historial: z.boolean().optional(),
  sinResumen: z.boolean().optional(),
})
const Ficha = z.object({
  url: z.string().min(1).max(4000),
  resumen: z.string().max(LARGO_RESUMEN).optional(),
  tipo: z.string().max(60).optional(),
  temas: z.array(z.string().max(60)).max(8).optional(),
  proyecto: z.string().max(200).optional(),
  noLeido: z.string().max(300).optional(),
})
const Marcar = z.object({
  url: z.string().min(1).max(4000),
  estado: z.enum(['visto', 'en-uso', 'absorbido']),
  fue: z.string().max(300).optional(),
})

/** Lo que pasó al pedirle el título a un sitio; `respondio: false`, no contestó nadie (el sitio, o no hay internet). */
export interface TituloDeSitio {
  respondio: boolean
  titulo: string | null
}

/** A cuántos sitios se les pide el título a la vez (T-313). */
export const TITULOS_A_LA_VEZ = 3

export type ProyectoParaEnlaces = ProyectoElegible & { otroNombre?: string }

export interface DepsEnlaces {
  /** La carpeta Ideas (D-083), o null si no se conoce o no está. */
  carpeta: () => Promise<string | null>
  /** Los proyectos de la grilla (sin las carpetas de Iridium). */
  proyectos: () => Promise<ProyectoParaEnlaces[]>
  /** Lo guardado del plugin «Enlaces» en cada proyecto que lo tiene (para la mudanza). */
  fuentesPlugin: () => Promise<FuentePlugin[]>
  /** Los `Idea: enlace` de todos los lugares de ideas o, con `solo`, de ese (la carpeta del proyecto; null, las sueltas). */
  fuentesIdeas?: (solo?: string | null) => Promise<FuenteIdeas[]>
  /** Pasa a `hecho` los que ya están guardados en Enlaces. */
  cerrarIdeas?: (fuente: FuenteIdeas, codigos: string[]) => Promise<void>
  /** El título del sitio (la vista previa). */
  titulo?: (url: string) => Promise<TituloDeSitio>
  /** Si hay internet: se mira solo cuando un sitio no contesta, para no darlo por pedido sin conexión. */
  hayInternet?: () => Promise<boolean>
  /** Cada cuánto se muestran y se guardan los títulos que van llegando (ms): juntos, la lista se redibuja menos. */
  tanda?: number
  /** La lista cambió: la sección (y «Para revisar» de Ideas) se redibuja. */
  alCambiar: () => void
  registrar: (texto: string) => void
  ahora?: () => number
  /** Cuánto se espera después del último cambio para guardar (ms). */
  espera?: number
  /** Si no se pudo guardar, cuándo se vuelve a intentar (ms). */
  reintento?: number
}

export class Enlaces {
  private a: ArchivoEnlaces | null = null
  private ruta: string | null = null
  private error: string | null = null
  private sinGuardar = false
  private temporizador: NodeJS.Timeout | null = null
  private guardando: Promise<void> = Promise.resolve()
  /** La fecha de modificación de lo último que se leyó o escribió: si cambia, lo cambió otro. */
  private fechaDisco = 0
  private borrados = new Set<string>()
  private cargando: Promise<void> | null = null
  private mudando: Promise<void> | null = null
  /** Lo último copiado que se miró (D-365: solo mientras la sección lo pide). */
  private ultimoCopiado: string | null = null
  /** A quiénes se les está pidiendo el título: el enlace → su sitio (T-313). */
  private readonly pidiendo = new Map<string, string>()
  /** Lo que contestaron y todavía no pasó a la lista. */
  private readonly llegados = new Map<string, string | null>()
  private tandaDeTitulos: NodeJS.Timeout | null = null
  /** Cuántas veces se abrió la sección, y en cuál no había internet: en esa no se pide más. */
  private apertura = 0
  private sinInternetEn = -1

  constructor(private readonly d: DepsEnlaces) {}

  private ahora(): number {
    return this.d.ahora?.() ?? Date.now()
  }

  /** Carga la primera vez (o si antes no estaba la carpeta) y, después, vuelve a leer si otro cambió el archivo. */
  private async leido(): Promise<ArchivoEnlaces> {
    if (!this.a || (!this.ruta && !this.a.enlaces.length)) {
      this.cargando ??= this.cargar().finally(() => {
        this.cargando = null
      })
      await this.cargando
    } else await this.mirarDisco()
    return this.a ?? reglas.archivoVacio()
  }

  /** Lo leído y con la mudanza hecha (EN-13), que corre una vez: al abrir Enlaces o Ideas, no al arrancar. */
  private async asegurar(): Promise<ArchivoEnlaces> {
    await this.leido()
    if (this.ruta) {
      this.mudando ??= this.mudar().then(() => this.mudarDeIdeas())
      await this.mudando
    }
    return this.a ?? reglas.archivoVacio()
  }

  private async cargar(): Promise<void> {
    const carpeta = await this.d.carpeta()
    if (!carpeta) {
      this.a = reglas.archivoVacio()
      this.error = 'No está la carpeta Ideas: los enlaces no se pueden guardar.'
      return
    }
    this.ruta = join(carpeta, ARCHIVO_ENLACES)
    this.error = null
    let texto: string | null = null
    try {
      texto = await readFile(this.ruta, 'utf8')
      this.fechaDisco = (await stat(this.ruta)).mtimeMs
    } catch {
      texto = null
    }
    if (texto === null) this.a = reglas.archivoVacio()
    else {
      const l = reglas.leerEnlaces(texto)
      if (l.tipo === 'ok') {
        this.a = l.archivo
        if (l.saltados)
          this.d.registrar(`Enlaces: ${l.saltados} enlaces rotos en ${ARCHIVO_ENLACES}, saltados`)
      } else {
        // No se pisa: se aparta con la fecha y se empieza vacío, sin volver a mudar (diseño técnico › Datos).
        const dia = reglas.fechaDe(this.ahora()).slice(0, 10)
        const apartado = join(carpeta, `enlaces.roto-${dia}.json`)
        await rename(this.ruta, apartado).catch(() => {})
        this.a = reglas.archivoVacio()
        this.a.mudanza.plugin = dia
        this.a.mudanza.avisoVisto = true
        this.error = `${ARCHIVO_ENLACES} estaba dañado (${l.motivo}): quedó aparte como enlaces.roto-${dia}.json y la lista empezó vacía.`
        this.d.registrar(`Enlaces: ${this.error}`)
        this.programar()
      }
    }
  }

  /** La mudanza del plugin (EN-13), una sola vez. */
  private async mudar(): Promise<void> {
    if (!this.a || this.a.mudanza.plugin) return
    let fuentes: FuentePlugin[] = []
    try {
      fuentes = await this.d.fuentesPlugin()
    } catch (e) {
      this.d.registrar(`Enlaces: no se pudo leer lo del plugin para la mudanza: ${String(e)}`)
      return
    }
    const r = mudarPlugin(this.a, fuentes, await this.d.proyectos().catch(() => []), this.ahora())
    this.a = r.archivo
    // Sin nada que mudar no hay aviso que mostrar.
    if (r.llegaron === 0) this.a.mudanza.avisoVisto = true
    else this.d.registrar(`Enlaces: llegaron ${r.llegaron} enlaces del plugin`)
    this.programar()
  }

  /**
   * La mudanza de los `Idea: enlace` (EN-13, D-380): se guardan en Enlaces y recién después se cierran en su
   * `trabajo.md`; si algo falla en el medio, siguen abiertos y se cierran la próxima vez.
   */
  private async mudarDeIdeas(solo?: string | null): Promise<void> {
    if (!this.a || !this.ruta || !this.d.fuentesIdeas) return
    try {
      const fuentes = await this.d.fuentesIdeas(solo)
      const r = mudarIdeas(this.a, fuentes, this.ahora())
      if (r.archivo !== this.a) {
        this.cambio(r.archivo)
        this.d.registrar(`Enlaces: llegaron ${r.llegaron} enlaces de Ideas`)
      }
      if (!r.cerrar.length) return
      await this.guardarYa()
      if (this.sinGuardar) return
      for (const { fuente, codigos } of r.cerrar) await this.d.cerrarIdeas?.(fuente, codigos)
    } catch (e) {
      this.d.registrar(`Enlaces: no se pudo terminar la mudanza de Ideas: ${String(e)}`)
    }
  }

  private async mirarDisco(): Promise<void> {
    if (!this.ruta || !this.a) return
    let fecha: number
    try {
      fecha = (await stat(this.ruta)).mtimeMs
    } catch {
      return
    }
    if (fecha === this.fechaDisco) return
    try {
      const l = reglas.leerEnlaces(await readFile(this.ruta, 'utf8'))
      if (l.tipo !== 'ok') return
      this.a = this.sinGuardar ? reglas.juntar(this.a, l.archivo, this.borrados) : l.archivo
      this.fechaDisco = fecha
    } catch {
      // Se está escribiendo: se mira la próxima vez.
    }
  }

  /** Guarda un momento después del último cambio. */
  private programar(): void {
    this.sinGuardar = true
    if (this.temporizador) clearTimeout(this.temporizador)
    this.temporizador = setTimeout(() => void this.guardarYa(), this.d.espera ?? 400)
  }

  /** Guarda ya lo que haya sin guardar (al cerrar Iridium, o antes de que otro lea). */
  guardarYa(): Promise<void> {
    this.volcarTitulos()
    if (this.temporizador) clearTimeout(this.temporizador)
    this.temporizador = null
    this.guardando = this.guardando.then(async () => {
      if (!this.sinGuardar || !this.a || !this.ruta) return
      const a = this.a
      try {
        await this.mirarDisco()
        const escrito = this.a ?? a
        await escribirAtomico(this.ruta, reglas.escribirEnlaces(escrito))
        this.fechaDisco = (await stat(this.ruta)).mtimeMs
        // Lo que cambió mientras se escribía sigue sin guardar: lo toma el próximo guardado, ya programado.
        if (this.a === escrito) {
          this.sinGuardar = false
          this.borrados.clear()
        }
        if (this.error?.startsWith('No se pudo guardar')) {
          this.error = null
          this.d.alCambiar()
        }
      } catch (e) {
        const antes = this.error
        this.error = `No se pudo guardar la lista de enlaces (${(e as NodeJS.ErrnoException).code ?? String(e)}): lo cambiado sigue acá y se guarda cuando se pueda.`
        if (this.error !== antes) {
          this.d.registrar(`Enlaces: ${this.error}`)
          this.d.alCambiar()
        }
        // Se vuelve a intentar solo, sin esperar otro cambio; no retiene a Iridium al cerrar.
        if (!this.temporizador) {
          this.temporizador = setTimeout(() => void this.guardarYa(), this.d.reintento ?? 5000)
          this.temporizador.unref()
        }
      }
    })
    return this.guardando
  }

  private cambio(nuevo: ArchivoEnlaces): void {
    if (nuevo === this.a) return
    this.a = nuevo
    this.programar()
    this.d.alCambiar()
  }

  /** El archivo al día y los proyectos, con los que cambiaron de carpeta ya emparejados. */
  private async alDia(): Promise<{ actual: ArchivoEnlaces; proyectos: ProyectoParaEnlaces[] }> {
    await this.asegurar()
    const proyectos = await this.d.proyectos().catch(() => [] as ProyectoParaEnlaces[])
    const e = reglas.emparejar(this.a ?? reglas.archivoVacio(), proyectos)
    if (e.cambio) this.cambio(e.archivo)
    return { actual: this.a ?? e.archivo, proyectos }
  }

  /**
   * Cuántos por ver tiene cada proyecto, para su tarjeta (EN-16). Solo lee: ni muda ni guarda, porque se pide al abrir
   * Iridium.
   */
  async porVer(): Promise<{ carpeta: string; n: number }[]> {
    const proyectos = await this.d.proyectos().catch(() => [] as ProyectoParaEnlaces[])
    const { archivo } = reglas.emparejar(await this.leido(), proyectos)
    const cuentas = new Map(proyectos.map((p) => [p.carpeta, 0]))
    for (const e of archivo.enlaces) {
      if (e.estado !== 'por-ver') continue
      for (const c of new Set(e.proyectos.map((p) => p.carpeta))) {
        const n = cuentas.get(c)
        if (n !== undefined) cuentas.set(c, n + 1)
      }
    }
    return [...cuentas].filter(([, n]) => n > 0).map(([carpeta, n]) => ({ carpeta, n }))
  }

  /** Renombra una etiqueta en todos los enlaces, o la junta con otra (EN-15); null si no cambió nada. */
  async renombrarEtiqueta(
    clase: ClaseEtiqueta,
    vieja: string,
    escrito: string,
  ): Promise<{ nombre: string; junta: boolean; enlaces: number } | null> {
    const r = reglas.renombrarEtiqueta(await this.asegurar(), clase, vieja, escrito, this.ahora())
    if (!r) return null
    const { archivo, ...hecho } = r
    this.cambio(archivo)
    return hecho
  }

  /** Los enlaces que ve Ideas (EN-8): los de ese proyecto o, con null, los que no tienen proyecto. */
  async deIdeas(carpeta: string | null): Promise<EnlacesDeIdeas> {
    await this.asegurar()
    // Uno que llegó después (una copia de otra PC, la IA) también se muda: Ideas ya no lo muestra.
    await this.mudarDeIdeas(carpeta)
    const { actual } = await this.alDia()
    return {
      carpeta,
      lista: actual.enlaces.filter((e) =>
        carpeta === null ? !e.proyectos.length : e.proyectos.some((p) => p.carpeta === carpeta),
      ),
      error: this.error,
    }
  }

  /** Un enlace pegado en Ideas (EN-8), con lo escrito además de la dirección como su nota. */
  async anotarDeIdeas(
    url: string,
    descripcion: string,
    carpeta: string | null,
  ): Promise<ResultadoAnotarIdea> {
    const dir = direccionesDe(url)[0]
    if (!dir) return { tipo: 'error', mensaje: 'esa dirección no se entiende' }
    const { actual, proyectos } = await this.alDia()
    if (!this.ruta) return { tipo: 'error', mensaje: this.error ?? 'no está la carpeta Ideas' }
    const p = carpeta === null ? null : proyectos.find((x) => x.carpeta === carpeta)
    if (carpeta !== null && !p) return { tipo: 'error', mensaje: 'ese proyecto ya no está' }
    const proyecto = p ? { carpeta: p.carpeta, nombre: p.nombre } : undefined
    const r = reglas.anotarDeIdeas(actual, dir, descripcion, this.ahora(), proyecto)
    if (!r)
      return {
        tipo: 'error',
        mensaje: `lo escrito no entra en la nota del enlace (hasta ${LARGO_NOTA} letras): anótalo como una idea`,
      }
    this.cambio(r.archivo)
    if (r.resultado.tipo === 'nuevo') void this.buscarTitulo(r.resultado.enlace.id, dir)
    return { tipo: 'enlace', resultado: r.resultado }
  }

  async lista(): Promise<ListaEnlaces> {
    const { actual, proyectos } = await this.alDia()
    const m = actual.mudanza
    this.apertura++
    this.completarTitulos()
    return {
      enlaces: actual.enlaces,
      vocabulario: actual.vocabulario,
      proyectos: proyectos
        .map(({ carpeta, nombre }) => ({ carpeta, nombre }))
        .sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')),
      mudanza:
        m.plugin && !m.avisoVisto && m.cuentas.plugin + m.cuentas.ideas > 0
          ? {
              plugin: m.cuentas.plugin,
              ideas: m.cuentas.ideas,
              tipos: new Set(actual.enlaces.map((x) => x.tipo).filter(Boolean)).size,
              temas: new Set(actual.enlaces.flatMap((x) => x.temas)).size,
              etiquetas: m.etiquetas,
            }
          : null,
      error: this.error,
    }
  }

  async anotar(url: string, proyecto?: ProyectoDeEnlace): Promise<ResultadoAnotar> {
    const dir = direccionesDe(url)[0]
    if (!dir) return { tipo: 'no-es' }
    const a = await this.asegurar()
    const r = reglas.anotar(a, dir, this.ahora(), proyecto)
    this.cambio(r.archivo)
    if (r.resultado.tipo === 'nuevo') void this.buscarTitulo(r.resultado.enlace.id, dir)
    return r.resultado
  }

  /**
   * Lo copiado (EN-1, EN-10), que la sección manda mientras está a la vista. La primera vez (al prender o al volver a la
   * sección) solo se recuerda: lo que ya estaba copiado no se anota. Devuelve lo que pasó con cada dirección nueva.
   */
  async mirarCopiado(texto: string, primera: boolean): Promise<ResultadoAnotar[]> {
    const t = texto.slice(0, 20_000)
    if (primera || this.ultimoCopiado === null) {
      this.ultimoCopiado = t
      return []
    }
    if (t === this.ultimoCopiado) return []
    this.ultimoCopiado = t
    const r: ResultadoAnotar[] = []
    for (const url of direccionesDe(t).slice(0, 20)) r.push(await this.anotar(url))
    return r
  }

  /** El título de uno recién anotado: se muestra apenas llega. */
  private async buscarTitulo(id: string, url: string): Promise<void> {
    await this.pedirTitulo(id, url)
    this.volcarTitulos()
  }

  /**
   * Le pide el título a un sitio (T-313). Queda como pedido lo haya dado o no, salvo que no haya internet: ahí no se
   * anota nada y se vuelve a pedir otra vez que se abra la sección. Si no contestó nadie pero hay internet, se prueba una
   * vez más: la conexión pudo volver mientras se esperaba.
   */
  private async pedirTitulo(id: string, url: string): Promise<void> {
    const { titulo, hayInternet } = this.d
    if (!titulo || this.pidiendo.has(id)) return
    const { apertura } = this
    const pedir = () => titulo(url).catch((): TituloDeSitio => ({ respondio: false, titulo: null }))
    const hay = async () => (hayInternet ? hayInternet().catch(() => false) : true)
    this.pidiendo.set(id, reglas.sitioParaPedir(url))
    try {
      let r = await pedir()
      let cuenta = r.respondio || (await hay())
      if (cuenta && !r.respondio) {
        r = await pedir()
        cuenta = r.respondio || (await hay())
      }
      if (cuenta) this.llegados.set(id, r.titulo)
      // Uno de una apertura anterior no frena a la de ahora: la conexión pudo volver.
      else this.sinInternetEn = Math.max(this.sinInternetEn, apertura)
    } finally {
      this.pidiendo.delete(id)
    }
  }

  /**
   * Los que llegaron sin título (T-313): al abrir la sección se les pide de a pocos y a un mismo sitio, de a uno. Los que
   * faltan salen siempre de la lista de ahora, así que si se cierra a la mitad sigue por donde iba.
   */
  private completarTitulos(): void {
    if (!this.d.titulo || !this.a || !this.ruta) return
    while (this.pidiendo.size < TITULOS_A_LA_VEZ && this.sinInternetEn !== this.apertura) {
      const ocupados = new Set(this.pidiendo.values())
      const e = reglas
        .sinPedirTitulo(this.a)
        .find(
          (x) =>
            !this.pidiendo.has(x.id) &&
            !this.llegados.has(x.id) &&
            !ocupados.has(reglas.sitioParaPedir(x.url)),
        )
      if (!e) break
      void this.pedirTitulo(e.id, e.url).then(() => {
        this.tandaDeTitulos ??= setTimeout(() => this.volcarTitulos(), this.d.tanda ?? 1000)
        this.completarTitulos()
      })
    }
  }

  /** Pasa a la lista, de una vez, los títulos que llegaron. */
  private volcarTitulos(): void {
    if (this.tandaDeTitulos) clearTimeout(this.tandaDeTitulos)
    this.tandaDeTitulos = null
    if (!this.a || !this.llegados.size) return
    let a = this.a
    for (const [id, titulo] of this.llegados) a = reglas.anotarTituloPedido(a, id, titulo, this.ahora())
    this.llegados.clear()
    this.cambio(a)
  }

  async cambiar(id: string, c: CambioEnlace): Promise<void> {
    this.cambio(reglas.cambiar(await this.asegurar(), id, c, this.ahora()))
  }

  async estado(id: string, hacia: EstadoEnlace, texto?: string | null): Promise<void> {
    this.cambio(reglas.cambiarEstado(await this.asegurar(), id, hacia, this.ahora(), texto))
  }

  /** Abrir (o Abrir el siguiente): la dirección a abrir; uno por ver pasa a visto. */
  async abrir(id: string): Promise<string | null> {
    const a = await this.asegurar()
    const e = a.enlaces.find((x) => x.id === id)
    if (!e) return null
    this.cambio(reglas.marcarAbierto(a, id, this.ahora()))
    return e.url
  }

  async borrar(id: string): Promise<void> {
    this.borrados.add(id)
    this.cambio(reglas.borrar(await this.asegurar(), id))
  }

  /** Lo que pide la IA por el conector (EN-7, EN-9): lo que vuelve es lo que se le dice. */
  async paraIa(
    herramienta: HerramientaEnlaces,
    args: Record<string, unknown>,
    alcance: reglas.AlcanceIa,
  ): Promise<{ ok: boolean; texto: string }> {
    const mal = (e: z.ZodError) => ({
      ok: false,
      texto: `No se hizo nada: ${e.issues.map((i) => `${i.path.join('.') || 'los datos'}: ${i.message}`).join('; ')}.`,
    })
    const a = await this.asegurar()
    const inicio = alcance.tipo === 'inicio'
    if (herramienta === 'enlaces_buscar') {
      const p = Buscar.safeParse(args)
      if (!p.success) return mal(p.error)
      if (p.data.sinResumen && !inicio)
        return { ok: false, texto: 'sinResumen es solo para la conversación del inicio de Iridium.' }
      const r = reglas.buscarParaIa(a, p.data, alcance)
      const muestra = r.slice(0, reglas.MAXIMO_ENLACES_IA)
      const de = inicio ? '' : ' para este proyecto'
      const conFiltro = !!(p.data.texto?.trim() || p.data.etiqueta?.trim() || p.data.sinResumen)
      const l = r.length
        ? [
            `${r.length === 1 ? '1 enlace' : `${r.length} enlaces`}${de}${r.length > muestra.length ? `; van los ${muestra.length} más nuevos` : ''}:`,
            ...muestra.map((e) => reglas.fichaParaIa(e, alcance)),
          ]
        : [conFiltro ? `No hay enlaces${de} así.` : `No hay enlaces${de}.`]
      if (p.data.sinResumen && r.length) {
        const proyectos = await this.d.proyectos().catch(() => [] as ProyectoParaEnlaces[])
        l.push(
          '',
          `Tipos que ya hay: ${a.vocabulario.tipos.join(', ')}.`,
          `Temas que ya hay: ${a.vocabulario.temas.join(', ') || '(ninguno)'}. Uno nuevo, solo si ninguno sirve.`,
          `Proyectos: ${proyectos.map((x) => x.nombre).join(', ') || '(ninguno)'}.`,
        )
      }
      return { ok: true, texto: l.join('\n') }
    }
    const p = herramienta === 'enlace_ficha' ? Ficha.safeParse(args) : Marcar.safeParse(args)
    if (!p.success) return mal(p.error)
    const e = reglas.enlaceParaIa(a, p.data.url, alcance)
    if (!e)
      return {
        ok: false,
        texto: `No hay un enlace${inicio ? '' : ' de este proyecto'} con esa dirección: míralos con enlaces_buscar.`,
      }
    const nombre = `«${tituloDe(e)}»`
    if ('estado' in p.data) {
      const { estado, fue } = p.data
      if (enHistorial(e))
        return {
          ok: false,
          texto: `${nombre} está en el historial (${queFue(e)}): solo el usuario lo vuelve a mirar.`,
        }
      if (e.estado === estado) {
        if (estado !== 'en-uso' || !fue?.trim()) return { ok: true, texto: `${nombre} ya estaba así.` }
        this.cambio(reglas.anotarUso(a, e.id, fue, this.ahora()))
        return { ok: true, texto: `${nombre} ya estaba en uso: quedó anotado dónde.` }
      }
      this.cambio(reglas.cambiarEstado(a, e.id, estado, this.ahora(), fue))
      return { ok: true, texto: `${nombre} pasó a ${estado === 'en-uso' ? 'en uso' : estado}.` }
    }
    const { url: _, ...ficha } = p.data
    if (!inicio && ficha.proyecto)
      return {
        ok: false,
        texto: 'No se hizo nada: el proyecto se propone solo desde la conversación del inicio de Iridium.',
      }
    const proyectos = ficha.proyecto ? await this.d.proyectos().catch(() => []) : []
    // Mientras se leían los proyectos pudo cambiar algo: se aplica sobre lo de ahora.
    const r = reglas.aplicarFicha(this.a ?? a, e.id, ficha, proyectos, this.ahora())
    this.cambio(r.archivo)
    const quedan = (this.a ?? a).enlaces.filter(sinResumen).length
    return {
      ok: r.puesto.length > 0,
      texto: [
        r.puesto.length ? `${nombre}: se guardó ${r.puesto.join(', ')}.` : `${nombre}: no se guardó nada.`,
        r.no.length ? `No se cambió ${r.no.join('; ')}.` : null,
        inicio && r.puesto.length ? `Quedan ${quedan} sin resumen.` : null,
      ]
        .filter(Boolean)
        .join(' '),
    }
  }

  async avisoVisto(): Promise<void> {
    const a = await this.asegurar()
    if (a.mudanza.avisoVisto) return
    this.cambio({ ...a, mudanza: { ...a.mudanza, avisoVisto: true } })
  }
}

/** La carpeta de los datos de un plugin, como la arma `DatosDePlugins` (`infra/plugins.ts`). */
export function huellaDeProyecto(ruta: string): string {
  return createHash('sha256').update(ruta.toLowerCase()).digest('hex').slice(0, 16)
}

/**
 * Lo del plugin «Enlaces» en cada proyecto que lo tiene (diseño técnico › La mudanza, paso 1): su lista guardada en los
 * datos de Iridium y los resúmenes de su carpeta. No toca nada. En el proyecto Iridium el plugin ya se borró (T-297): sirve para una copia que todavía lo tenga.
 */
export async function fuentesDelPlugin(
  rutas: readonly string[],
  carpetaDatos: string,
): Promise<FuentePlugin[]> {
  const r: FuentePlugin[] = []
  for (const ruta of rutas) {
    const plugin = join(ruta, '.iridium', 'plugins', 'enlaces')
    try {
      await stat(join(plugin, 'plugin.json'))
    } catch {
      continue
    }
    let datos: unknown = null
    try {
      datos = JSON.parse(await readFile(join(carpetaDatos, huellaDeProyecto(ruta), 'enlaces.json'), 'utf8'))
    } catch {
      continue
    }
    const resumenes = await readFile(join(plugin, 'resumenes.json'), 'utf8').catch(() => null)
    r.push({ datos, resumenes })
  }
  return r
}
