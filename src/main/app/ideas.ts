// Las ideas de un proyecto: con framework viejo (R-8), las secciones de la guía; con framework, la sección Ideas
// (frente Ideas, D-130): cada idea es un `T-n` de `docs/trabajo.md` y la nota del usuario va en `docs/ideas/T-n.md`.
// Las sueltas del inicio (ID-I4) van igual en `sueltas.md` de la carpeta Ideas, con sus notas en `sueltas/`.
import { cp, mkdir, readdir, readFile, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import {
  type DeQuienIdea,
  type EstadoDesdeIdeas,
  type IdeasDeProyecto,
  type IdeasProyecto,
  type IdeaVista,
  type NotaIdea,
  partesDeEnlace,
  type ResultadoIdea,
} from '../../compartido/ideas'
import { diaDe, escribirNotas, type ImagenPegada, leerNotas, type Vista } from '../../compartido/notas'
import { TIPOS_IMAGEN } from '../../compartido/visor'
import { tieneFramework } from '../core/control'
import {
  agregarIdea,
  cambiarCuerpo,
  cambiarEstado,
  cambiarTitulo,
  type IdeaNueva,
  ideasDe,
  leerAnotado,
  limpiarTitulo,
  nombreDeEnlace,
  notaConOtroCodigo,
  quitarIdea,
} from '../core/ideas'
import { SECCIONES_IDEAS, seccionDeIdeas } from '../core/ideas-proyecto'
import { leerTrabajo } from '../core/trabajo'
import { partirLineas } from '../core/visor/lineas'
import { leerSiExiste } from '../infra/documentos'
import { escribirAtomico, leerDatos } from '../infra/escritura'
import { cambiarConCuidado } from '../infra/trabajo'
import { esImagenEn, guardarImagenPegada, imagenesDe } from './notas'
import { type DocumentosProyecto, motivo } from './visor'

/** Las ideas sueltas de un proyecto (R-8): las secciones de la guía, pintadas como en Docs. Solo lee. */
export function ideasDelProyecto(d: DocumentosProyecto): IdeasProyecto {
  const secciones = SECCIONES_IDEAS.flatMap(({ documento, prefijo }) => {
    const texto = d.texto(documento)
    const s = texto === null ? null : seccionDeIdeas(texto, prefijo)
    if (!s) return []
    return [
      {
        documento,
        titulo: s.titulo,
        ancla: d.anclaDeTitulo(documento, s.titulo),
        html: d.html(s.cuerpo, documento),
        cantidad: s.cantidad,
      },
    ]
  })
  return { secciones }
}

// La sección Ideas: lee del disco cada vez (no del caché de Docs, que se pone al día con la vigilancia: después de
// anotar, la lista se relee enseguida). Las ideas de un proyecto están en su `docs/trabajo.md` y sus notas en
// `docs/ideas/`; las sueltas del inicio, en `sueltas.md` de la carpeta Ideas y sus notas en `sueltas/`, con el mismo
// formato (`modulos/ideas/diseno-tecnico.md` › Ideas sueltas).

/** Dónde viven unas ideas: la carpeta, el archivo con los `T-n` y la carpeta de las notas, relativos a ella. */
export interface LugarIdeas {
  carpeta: string
  archivo: string
  notas: string
  /** El título de un archivo nuevo. */
  encabezado: string
  /** Si hay que mirar que siga el framework (las sueltas no: son de Iridium). */
  framework: boolean
  /**
   * El número de una idea nueva, de Iridium (D-254): el mismo que da `iridium-numero` a las IA. Sin él, o si falla,
   * el más alto del archivo + 1.
   */
  numerar?: () => Promise<string>
}

/** Como `TRABAJO` de `./trabajo` (que importa este archivo). */
const ARCHIVO_TRABAJO = 'docs/trabajo.md'
const README = 'docs/README.md'
export const CARPETA_NOTAS_IDEAS = 'docs/ideas'
export const ARCHIVO_SUELTAS = 'sueltas.md'
export const CARPETA_NOTAS_SUELTAS = 'sueltas'

export function lugarDeProyecto(carpeta: string): LugarIdeas {
  return {
    carpeta,
    archivo: ARCHIVO_TRABAJO,
    notas: CARPETA_NOTAS_IDEAS,
    encabezado: '# Trabajo',
    framework: true,
  }
}

export function lugarDeSueltas(carpeta: string): LugarIdeas {
  return {
    carpeta,
    archivo: ARCHIVO_SUELTAS,
    notas: CARPETA_NOTAS_SUELTAS,
    encabezado: '# Ideas sueltas',
    framework: false,
  }
}

/** El número que da Iridium para una idea nueva; null si ese lugar no lo pide o falló (vale el del archivo). */
async function numeroDado(l: LugarIdeas): Promise<string | null> {
  if (!l.numerar) return null
  try {
    const c = await l.numerar()
    return /^T-\d+$/.test(c) ? c : null
  } catch {
    return null
  }
}

/** Una carpeta sola es un proyecto. */
const lugarDe = (l: string | LugarIdeas): LugarIdeas => (typeof l === 'string' ? lugarDeProyecto(l) : l)

/** La carpeta de las notas, en el disco. */
const notasEn = (l: LugarIdeas) => join(l.carpeta, ...l.notas.split('/'))

const rutaNota = (l: LugarIdeas, codigo: string) => join(notasEn(l), `${codigo}.md`)

/** El nombre del archivo de las ideas, para los mensajes. */
const nombreArchivo = (l: LugarIdeas) => l.archivo.split('/').pop() ?? l.archivo

/** null si se puede escribir; si no, por qué no (un proyecto sin el framework no tiene `trabajo.md`). */
async function sinFramework(l: LugarIdeas): Promise<string | null> {
  if (!l.framework) return null
  return tieneFramework((await leerSiExiste(l.carpeta, README))?.texto ?? null)
    ? null
    : 'este proyecto no sigue el framework: no tiene trabajo.md'
}

export async function ideasDeProyecto(
  lugar: string | LugarIdeas,
  quienPidio?: NombresDePedidos,
): Promise<IdeasDeProyecto> {
  const l = lugarDe(lugar)
  try {
    if (await sinFramework(l)) return { tipo: 'sin-framework' }
    const texto = (await leerSiExiste(l.carpeta, l.archivo))?.texto ?? ''
    const nombres = await readdir(notasEn(l)).catch(() => [] as string[])
    const conNota = new Set(nombres.flatMap((n) => /^(T-\d+)\.md$/.exec(n)?.[1] ?? []))
    const ideas = ideasDe(leerTrabajo(texto).items, conNota)
    // Un pedido en el proyecto de Iridium (D-378) no lleva `De:`: el nombre del que pidió está en esta PC.
    const sinNombre = ideas.filter((i) => i.de === 'pedido' && !i.pedidoDe)
    const deEsta = quienPidio && sinNombre.length > 0 ? await quienPidio.de(l.carpeta) : {}
    for (const i of sinNombre) {
      const nombre = deEsta[i.codigo]
      if (nombre) i.pedidoDe = nombre
    }
    // Un enlace con su vista previa (T-215): la tarjeta va en su nota, con la imagen guardada con él.
    for (const i of ideas)
      if (i.de === 'enlace' && conNota.has(i.codigo)) {
        const v = await vistaGuardada(l, i.codigo)
        if (v) i.vista = v
      }
    return { tipo: 'ok', ideas }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/** La vista previa guardada en la nota de un enlace (T-215), con la imagen como `data:`; null si no tiene. */
async function vistaGuardada(l: LugarIdeas, codigo: string): Promise<IdeaVista['vista'] | null> {
  const texto = (await leerSiExiste(l.carpeta, `${l.notas}/${codigo}.md`).catch(() => null))?.texto ?? ''
  const v = leerNotas(texto).find((b): b is Vista => b.tipo === 'vista')
  if (!v) return null
  const imagenes = v.imagen ? await imagenesDe(notasEn(l), texto, (r) => esImagenEn(codigo, r)) : {}
  return { titulo: v.titulo, descripcion: v.descripcion, imagen: (v.imagen && imagenes[v.imagen]) || null }
}

/**
 * La dirección de un enlace para revisar que todavía no tiene vista previa (T-215); null si es una idea, si no está o
 * si ya tiene nota (la vista previa se trae una vez, al anotarlo).
 */
export async function enlaceSinVista(lugar: string | LugarIdeas, codigo: string): Promise<string | null> {
  const l = lugarDe(lugar)
  if (await sinFramework(l)) return null
  const i = buscarIdea(l, (await leerSiExiste(l.carpeta, l.archivo))?.texto ?? '', codigo)
  if (typeof i === 'string' || i.de !== 'enlace' || !i.enlace) return null
  const nota = await readFile(rutaNota(l, codigo), 'utf8').catch(() => null)
  return nota === null ? i.enlace : null
}

/** Guarda la vista previa de un enlace para revisar en su nota (T-215): `docs/ideas/T-n.md`, con el formato de T-76. */
export async function guardarVistaDeEnlace(
  lugar: string | LugarIdeas,
  codigo: string,
  vista: Vista,
): Promise<ResultadoIdea> {
  const l = lugarDe(lugar)
  try {
    const i = buscarIdea(l, (await leerSiExiste(l.carpeta, l.archivo))?.texto ?? '', codigo)
    if (typeof i === 'string') return { tipo: 'error', mensaje: i }
    if (i.de !== 'enlace') return { tipo: 'error', mensaje: `${codigo} no es un enlace para revisar` }
    await escribirNota(l, codigo, escribirNotas([vista]))
    return { tipo: 'ok', codigo }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/** La idea de ese código en el texto, o por qué no está. */
function buscarIdea(l: LugarIdeas, texto: string, codigo: string): IdeaVista | string {
  return (
    ideasDe(leerTrabajo(texto).items).find((x) => x.codigo === codigo) ??
    `${codigo} ya no está entre las ideas de ${nombreArchivo(l)}`
  )
}

/** Escribe la nota (solo el cuerpo); vacía, la borra: sin nota no hay archivo. */
async function escribirNota(l: LugarIdeas, codigo: string, cuerpo: string): Promise<void> {
  const destino = rutaNota(l, codigo)
  if (!cuerpo.trim()) {
    await rm(destino, { force: true })
    return
  }
  await mkdir(dirname(destino), { recursive: true })
  await escribirAtomico(destino, `${cuerpo.trim()}\n`)
}

/** Una imagen pegada en el campo de arriba, antes de anotar (R-87). */
export interface ImagenAlAnotar {
  mime: string
  base64: string
}

/** El título de una idea que es solo imágenes, sin nada escrito (R-87). */
export const TITULO_SOLO_IMAGEN = 'Imagen pegada'

/**
 * Anotar (ID-1, ID-4) lo escrito en el campo de arriba. Una idea va al archivo con `Idea: usuario` y, si tiene más
 * líneas, su nota; un enlace solo, con `Idea: enlace`, su dirección y lo demás como descripción. Las imágenes pegadas
 * en el campo (R-87) van al final de la nota; sin nada escrito, la idea se llama «Imagen pegada». Un enlace no lleva
 * imágenes: se dice antes de anotar nada.
 */
export async function anotarIdea(
  lugar: string | LugarIdeas,
  escrito: string,
  hoy = new Date(),
  imagenes: readonly ImagenAlAnotar[] = [],
): Promise<ResultadoIdea> {
  const l = lugarDe(lugar)
  const a = leerAnotado(escrito) ?? (imagenes.length ? leerAnotado(TITULO_SOLO_IMAGEN) : null)
  if (!a) return { tipo: 'error', mensaje: 'no hay nada escrito' }
  if (a.tipo === 'idea' && !a.titulo) return { tipo: 'error', mensaje: 'la idea necesita un título' }
  if (a.tipo === 'enlace' && imagenes.length)
    return {
      tipo: 'error',
      mensaje: 'un enlace no lleva imágenes: anota el enlace solo y la imagen en una idea',
    }
  const mala = imagenes.find((i) => !TIPOS_IMAGEN[i.mime])
  if (mala)
    return {
      tipo: 'error',
      mensaje: `por ahora solo se pueden pegar imágenes (llegó ${mala.mime || 'algo sin tipo'})`,
    }
  const fecha = diaDe(hoy)
  const nueva: IdeaNueva =
    a.tipo === 'enlace'
      ? { titulo: nombreDeEnlace(a.url).nombre, de: 'enlace', fecha, enlace: a.url, texto: a.descripcion }
      : { titulo: a.titulo, de: 'usuario', fecha }
  try {
    const sin = await sinFramework(l)
    if (sin) return { tipo: 'error', mensaje: sin }
    const dado = await numeroDado(l)
    const r = await cambiarConCuidado(l.carpeta, l.archivo, (texto) => {
      const { texto: nuevo, codigo } = agregarIdea(texto, nueva, l.encabezado, dado)
      return { texto: nuevo, dato: codigo }
    })
    if (r.tipo === 'error') return r
    if (a.tipo !== 'idea') return { tipo: 'ok', codigo: r.dato }
    // Las imágenes, en su carpeta; las que no se pudieron guardar se dicen, con la idea ya anotada.
    const rutas: string[] = []
    const fallas: string[] = []
    for (const i of imagenes) {
      const g = await guardarImagenPegada(notasEn(l), r.dato, i.mime, i.base64, hoy)
      if (g.tipo === 'ok') rutas.push(g.ruta)
      else fallas.push(g.mensaje)
    }
    const nota = [a.nota, ...rutas.map((ruta) => escribirNotas([{ tipo: 'imagen', ruta }]).trim())]
      .filter(Boolean)
      .join('\n\n')
    if (nota) await escribirNota(l, r.dato, nota)
    if (fallas.length)
      return { tipo: 'error', mensaje: `se anotó «${a.titulo}», pero sin una imagen: ${fallas.join('; ')}` }
    return { tipo: 'ok', codigo: r.dato }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/** Aprobar, rechazar o volver a sin evaluar (ID-3), y marcar revisado un enlace. */
export async function cambiarEstadoIdea(
  lugar: string | LugarIdeas,
  codigo: string,
  estado: EstadoDesdeIdeas,
): Promise<ResultadoIdea> {
  const l = lugarDe(lugar)
  try {
    const sin = await sinFramework(l)
    if (sin) return { tipo: 'error', mensaje: sin }
    const r = await cambiarConCuidado(l.carpeta, l.archivo, (texto) => {
      const i = buscarIdea(l, texto, codigo)
      if (typeof i === 'string') return { error: i }
      if (estado === 'hecho' && i.de !== 'enlace')
        return { error: 'desde Ideas solo se marca revisado un enlace' }
      const nuevo = cambiarEstado(texto, codigo, estado)
      return nuevo === null
        ? { error: `${codigo} ya no está en ${nombreArchivo(l)}` }
        : { texto: nuevo, dato: codigo }
    })
    return r.tipo === 'ok' ? { tipo: 'ok', codigo } : r
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/** La nota de una idea, sin el título (ID-2); '' si no tiene. Con sus imágenes, las de `<notas>/T-n/`. */
export async function leerNotaIdea(lugar: string | LugarIdeas, codigo: string): Promise<NotaIdea> {
  const l = lugarDe(lugar)
  try {
    const texto = ((await leerSiExiste(l.carpeta, `${l.notas}/${codigo}.md`))?.texto ?? '').trimEnd()
    const imagenes = await imagenesDe(notasEn(l), texto, (r) => esImagenEn(codigo, r))
    return { tipo: 'ok', texto, imagenes }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/** Una imagen pegada en una idea abierta (ID-2): `<notas>/T-n/AAAA-MM-DD-n.<ext>`, sin pisar ninguna. */
export async function pegarImagenIdea(
  lugar: string | LugarIdeas,
  codigo: string,
  mime: string,
  base64: string,
  hoy = new Date(),
  /** De quién puede ser: desde la ventana, solo del usuario; la vista previa de un enlace (T-215) suma los enlaces. */
  acepta: readonly DeQuienIdea[] = ['usuario'],
): Promise<ImagenPegada> {
  const l = lugarDe(lugar)
  try {
    const sin = await sinFramework(l)
    if (sin) return { tipo: 'error', mensaje: sin }
    const i = buscarIdea(l, (await leerSiExiste(l.carpeta, l.archivo))?.texto ?? '', codigo)
    if (typeof i === 'string') return { tipo: 'error', mensaje: i }
    if (!acepta.includes(i.de))
      return { tipo: 'error', mensaje: 'solo las ideas del usuario se escriben desde Ideas' }
    return await guardarImagenPegada(notasEn(l), codigo, mime, base64, hoy)
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/**
 * Borrar (ID-8) una idea del usuario o un enlace: primero sale del archivo, después su nota y sus imágenes. Las de la
 * IA no se borran desde Ideas (se rechazan).
 */
export async function borrarIdea(lugar: string | LugarIdeas, codigo: string): Promise<ResultadoIdea> {
  const l = lugarDe(lugar)
  try {
    const sin = await sinFramework(l)
    if (sin) return { tipo: 'error', mensaje: sin }
    const r = await cambiarConCuidado(l.carpeta, l.archivo, (texto) => {
      const i = buscarIdea(l, texto, codigo)
      if (typeof i === 'string') return { error: i }
      if (i.de === 'IA') return { error: 'las ideas de la IA no se borran: se rechazan' }
      const nuevo = quitarIdea(texto, codigo)
      return nuevo === null
        ? { error: `${codigo} ya no está en ${nombreArchivo(l)}` }
        : { texto: nuevo, dato: codigo }
    })
    if (r.tipo === 'error') return r
    await rm(rutaNota(l, codigo), { force: true })
    await rm(join(notasEn(l), codigo), { recursive: true, force: true })
    return { tipo: 'ok', codigo }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/**
 * Guarda lo escrito en una idea abierta (ID-2): la primera línea es el título (si cambió, se cambia en el archivo) y
 * el resto, la nota. Solo las ideas del usuario se escriben desde Ideas; las de la IA, hablando con ella (ID-5).
 */
export async function guardarIdea(
  lugar: string | LugarIdeas,
  codigo: string,
  escrito: string,
): Promise<ResultadoIdea> {
  const l = lugarDe(lugar)
  const [primera = '', ...resto] = partirLineas(escrito)
  const titulo = limpiarTitulo(primera)
  if (!titulo) return { tipo: 'error', mensaje: 'la idea necesita un título en la primera línea' }
  try {
    const sin = await sinFramework(l)
    if (sin) return { tipo: 'error', mensaje: sin }
    const r = await cambiarConCuidado(l.carpeta, l.archivo, (texto) => {
      const i = buscarIdea(l, texto, codigo)
      if (typeof i === 'string') return { error: i }
      if (i.de !== 'usuario') return { error: 'solo las ideas del usuario se escriben desde Ideas' }
      if (i.titulo === titulo) return { texto, dato: codigo }
      const nuevo = cambiarTitulo(texto, codigo, titulo)
      return nuevo === null
        ? { error: `${codigo} ya no está en ${nombreArchivo(l)}` }
        : { texto: nuevo, dato: codigo }
    })
    if (r.tipo === 'error') return r
    await escribirNota(l, codigo, resto.join('\n'))
    return { tipo: 'ok', codigo }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/**
 * Editar un enlace para revisar (T-219): su título en el archivo y lo que se escribió sobre él, debajo de la línea de
 * datos. Lo que sumó la IA («Evaluada el …» y lo que sigue) queda como estaba, y la vista previa (su nota) no se toca.
 */
export async function editarEnlace(
  lugar: string | LugarIdeas,
  codigo: string,
  titulo: string,
  descripcion: string,
): Promise<ResultadoIdea> {
  const l = lugarDe(lugar)
  const limpio = limpiarTitulo(titulo)
  if (!limpio) return { tipo: 'error', mensaje: 'el enlace necesita un título' }
  try {
    const sin = await sinFramework(l)
    if (sin) return { tipo: 'error', mensaje: sin }
    const r = await cambiarConCuidado(l.carpeta, l.archivo, (texto) => {
      const i = buscarIdea(l, texto, codigo)
      if (typeof i === 'string') return { error: i }
      if (i.de !== 'enlace') return { error: `${codigo} no es un enlace para revisar` }
      const { deLaIa } = partesDeEnlace(i.texto)
      const cuerpo = [descripcion.trim(), deLaIa].filter(Boolean).join('\n\n')
      const conTitulo = i.titulo === limpio ? texto : cambiarTitulo(texto, codigo, limpio)
      const nuevo = conTitulo === null ? null : cambiarCuerpo(conTitulo, codigo, cuerpo)
      return nuevo === null
        ? { error: `${codigo} ya no está en ${nombreArchivo(l)}` }
        : { texto: nuevo, dato: codigo }
    })
    return r.tipo === 'ok' ? { tipo: 'ok', codigo } : r
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

/**
 * Mover a un proyecto (ID-7, `diseno-tecnico.md` › Ideas sueltas): (1) agrega la idea en el proyecto, sin evaluar y
 * con el número que le toque allá; (2) copia la nota y las imágenes a su carpeta de notas, con el número nuevo en las
 * rutas; (3) recién entonces la saca de donde estaba, con su nota y sus imágenes. Si algo falla después de (1), la idea
 * queda en los dos lados, nunca en ninguno. Devuelve el código nuevo, el del proyecto.
 */
export async function moverIdea(
  desde: string | LugarIdeas,
  codigo: string,
  hacia: string | LugarIdeas,
): Promise<ResultadoIdea> {
  const de = lugarDe(desde)
  const a = lugarDe(hacia)
  try {
    const sin = await sinFramework(a)
    if (sin) return { tipo: 'error', mensaje: sin }
    const i = buscarIdea(de, (await leerSiExiste(de.carpeta, de.archivo))?.texto ?? '', codigo)
    if (typeof i === 'string') return { tipo: 'error', mensaje: i }
    if (i.de === 'IA') return { tipo: 'error', mensaje: 'las ideas de la IA no se mueven desde Ideas' }
    const nueva: IdeaNueva = {
      titulo: i.titulo,
      de: i.de,
      fecha: i.fecha ?? diaDe(new Date()),
      ...(i.enlace ? { enlace: i.enlace } : {}),
      texto: i.texto,
    }
    const dado = await numeroDado(a)
    const r = await cambiarConCuidado(a.carpeta, a.archivo, (texto) => {
      const { texto: nuevo, codigo: nuevoCodigo } = agregarIdea(texto, nueva, a.encabezado, dado)
      return { texto: nuevo, dato: nuevoCodigo }
    })
    if (r.tipo === 'error') return r
    const enDosLados = (e: unknown): ResultadoIdea => ({
      tipo: 'error',
      mensaje: `quedó en los dos lados (allá es ${r.dato}): ${motivo(e)}`,
    })
    const imagenes = join(notasEn(de), codigo)
    try {
      const nota = await readFile(rutaNota(de, codigo), 'utf8').catch(() => null)
      if (nota !== null) await escribirNota(a, r.dato, notaConOtroCodigo(nota, codigo, r.dato))
      if (
        await readdir(imagenes).then(
          () => true,
          () => false,
        )
      )
        await cp(imagenes, join(notasEn(a), r.dato), { recursive: true, force: false, errorOnExist: true })
    } catch (e) {
      return enDosLados(e)
    }
    const quitada = await cambiarConCuidado(de.carpeta, de.archivo, (texto) => {
      const nuevo = quitarIdea(texto, codigo)
      return { texto: nuevo ?? texto, dato: null }
    })
    if (quitada.tipo === 'error') return enDosLados(quitada.mensaje)
    await rm(rutaNota(de, codigo), { force: true })
    await rm(imagenes, { recursive: true, force: true })
    return { tipo: 'ok', codigo: r.dato }
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}

// Los pedidos a Iridium (D-374, D-378): la IA de otro proyecto le deja a Iridium un pedido de cambio con la
// herramienta `pedir_a_iridium` del conector. Va como un `T-n` `nueva` con `Idea: pedido` al `trabajo.md` del proyecto
// de Iridium, si está en esta PC, sin `De:` (el nombre va en `pedidos.json` de sus datos, D-082); si no, a las ideas
// sueltas (`sueltas.md` de la carpeta Ideas) con `De:` el proyecto que lo pide. En Ideas se ve «Pedido de …».

/**
 * El nombre del proyecto que pidió cada pedido del proyecto de Iridium (D-378): va en los datos de Iridium de esta PC
 * (`pedidos.json`), nunca en el repo (D-082). La clave es la carpeta del proyecto donde quedó el pedido y su código.
 */
export interface NombresDePedidos {
  /** Los de esa carpeta: código → nombre. */
  de(carpeta: string): Promise<Record<string, string>>
  anotar(carpeta: string, codigo: string, nombre: string): Promise<void>
}

const claveCarpeta = (carpeta: string) =>
  resolve(carpeta)
    .replace(/[\\/]+$/, '')
    .toLowerCase()

export function nombresDePedidos(archivo: string): NombresDePedidos {
  const leer = async () =>
    (await leerDatos(archivo, (t) => {
      const d = JSON.parse(t) as unknown
      if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('no es un objeto')
      return d as Record<string, Record<string, string>>
    })) ?? {}
  let cola: Promise<unknown> = Promise.resolve()
  return {
    async de(carpeta) {
      const d = (await leer())[claveCarpeta(carpeta)]
      return d && typeof d === 'object' ? d : {}
    },
    anotar(carpeta, codigo, nombre) {
      const hecho = cola.then(async () => {
        const d = await leer()
        const clave = claveCarpeta(carpeta)
        d[clave] = { ...(d[clave] ?? {}), [codigo]: nombre }
        await mkdir(dirname(archivo), { recursive: true })
        await escribirAtomico(archivo, `${JSON.stringify(d, null, 2)}\n`)
      })
      cola = hecho.catch(() => {})
      return hecho
    },
  }
}

/** Lo que pide la IA de otro proyecto. */
export interface PedidoAIridium {
  titulo: string
  /** Por qué le hace falta, qué tendría que cambiar y dónde se notó. */
  texto: string
  /** El nombre visible del proyecto que lo pide. */
  de: string
}

/** Más que esto no es un título (como el de una idea del usuario, D-203). */
export const LARGO_TITULO_PEDIDO = 80

/** Anota un pedido en las ideas sueltas; el código, o por qué no se pudo. */
export async function anotarPedido(
  lugar: LugarIdeas,
  pedido: PedidoAIridium,
  hoy = new Date(),
): Promise<ResultadoIdea> {
  const titulo = limpiarTitulo(pedido.titulo)
  if (!titulo) return { tipo: 'error', mensaje: 'el pedido necesita un título' }
  if ([...titulo].length > LARGO_TITULO_PEDIDO)
    return {
      tipo: 'error',
      mensaje: `el título tiene más de ${LARGO_TITULO_PEDIDO} letras: ponle uno corto y lo demás en el texto`,
    }
  if (!pedido.texto.trim())
    return { tipo: 'error', mensaje: 'el pedido necesita su texto: qué le falta a Iridium y por qué' }
  const nueva: IdeaNueva = {
    titulo,
    de: 'pedido',
    fecha: diaDe(hoy),
    pedidoDe: pedido.de,
    texto: pedido.texto,
  }
  try {
    const dado = await numeroDado(lugar)
    const r = await cambiarConCuidado(lugar.carpeta, lugar.archivo, (texto) => {
      const { texto: nuevo, codigo } = agregarIdea(texto, nueva, lugar.encabezado, dado)
      return { texto: nuevo, dato: codigo }
    })
    return r.tipo === 'ok' ? { tipo: 'ok', codigo: r.dato } : r
  } catch (e) {
    return { tipo: 'error', mensaje: motivo(e) }
  }
}
