// La hoja que se escribe libre (el bloc de Ideas, D-112, y la nota de una idea abierta, ID-2): un `contenteditable` que
// React no toca por dentro. Se arma desde los bloques de `compartido/notas.ts` y, en cada cambio, se lee de vuelta.
// Pegar una dirección la vuelve una Etiqueta de enlace (PZ-14), pegar una imagen la guarda quien la usa, y el texto con
// formato se pega como texto.
import type { ClipboardEvent } from 'react'
import {
  type Bloque,
  esDireccion,
  type Parte,
  type Tramo,
  tramosDe,
  type Vista,
  verEnlace,
} from '../../compartido/notas'
import { TIPOS_IMAGEN } from '../../compartido/visor'

export function nodoEnlace(p: { texto: string | null; url: string }, icono: Element | null): HTMLElement {
  const a = document.createElement('a')
  const { nombre, sitio } = verEnlace(p)
  a.className = 'nota-enlace'
  a.href = p.url
  a.title = p.url
  a.contentEditable = 'false'
  a.dataset.url = p.url
  if (p.texto) a.dataset.texto = p.texto
  if (icono) a.append(icono.cloneNode(true))
  a.append(nombre)
  if (sitio) {
    const s = document.createElement('span')
    s.className = 'sitio'
    s.textContent = sitio
    a.append(s)
  }
  return a
}

const ETIQUETA = { negrita: 'strong', cursiva: 'em', codigo: 'code', encabezado: 'strong' } as const

/** Un tramo con su formato (T-312). Sus marcas quedan escritas en `.marca`: se ven solo en el párrafo del cursor. */
function nodoTramo(t: Tramo): Node {
  if (t.tipo === 'texto') return document.createTextNode(t.texto)
  const e = document.createElement(ETIQUETA[t.tipo])
  const marca = (texto: string) => {
    const s = document.createElement('span')
    s.className = 'marca'
    s.textContent = texto
    return s
  }
  e.append(marca(t.abre), ...t.adentro.map(nodoTramo))
  if (t.cierra) e.append(marca(t.cierra))
  return e
}

export function nodoParrafo(partes: readonly Parte[], icono: Element | null): HTMLElement {
  const p = document.createElement('p')
  for (const parte of partes) {
    if (parte.tipo === 'enlace') p.append(nodoEnlace(parte, icono))
    else
      parte.texto.split('\n').forEach((linea, i) => {
        if (i > 0) p.append(document.createElement('br'))
        p.append(...tramosDe(linea).map(nodoTramo))
      })
  }
  // Un párrafo vacío necesita algo para que se pueda poner el cursor.
  if (!p.textContent && !p.querySelector('a')) p.append(document.createElement('br'))
  return p
}

export function nodoImagen(ruta: string, url: string | undefined): HTMLElement {
  const p = document.createElement('p')
  p.className = url ? 'nota-imagen' : 'nota-imagen falta'
  p.contentEditable = 'false'
  p.dataset.ruta = ruta
  if (url) {
    const img = document.createElement('img')
    img.src = url
    img.alt = 'Imagen pegada'
    p.append(img)
  } else p.textContent = `No se encuentra la imagen ${ruta}`
  return p
}

/**
 * La vista previa de un enlace (PZ-17, T-76): la imagen del sitio, su título, su descripción y el sitio. Guarda lo que
 * es en `data-vista` para leerla de vuelta tal cual.
 */
export function nodoVista(v: Vista, url: string | undefined, x: Element | null = null): HTMLElement {
  const caja = document.createElement('div')
  caja.className = 'nota-vista'
  caja.contentEditable = 'false'
  caja.title = v.url
  caja.dataset.vista = JSON.stringify(v)
  if (v.imagen && url) {
    const img = document.createElement('img')
    img.src = url
    img.alt = ''
    caja.append(img)
  }
  const texto = document.createElement('div')
  texto.className = 'vista-texto'
  const titulo = document.createElement('span')
  titulo.className = 'vista-titulo'
  titulo.textContent = v.titulo
  texto.append(titulo)
  if (v.descripcion) {
    const d = document.createElement('span')
    d.className = 'vista-descripcion'
    d.textContent = v.descripcion
    texto.append(d)
  }
  const sitio = document.createElement('span')
  sitio.className = 'vista-sitio'
  sitio.textContent = verEnlace({ texto: null, url: v.url }).sitio ?? v.url
  texto.append(sitio)
  caja.append(texto)
  // La ✕ la saca de la nota (al pasar el mouse, como la de una Ficha).
  const quitar = document.createElement('button')
  quitar.type = 'button'
  quitar.className = 'quitar'
  quitar.title = 'Sacar la vista previa'
  quitar.setAttribute('aria-label', 'Sacar la vista previa')
  if (x) quitar.append(x.cloneNode(true))
  caja.append(quitar)
  return caja
}

function vistaDe(n: HTMLElement): Vista | null {
  try {
    const v = JSON.parse(n.dataset.vista ?? '') as Partial<Vista>
    if (typeof v.url !== 'string' || typeof v.titulo !== 'string') return null
    return {
      tipo: 'vista',
      url: v.url,
      titulo: v.titulo,
      descripcion: typeof v.descripcion === 'string' ? v.descripcion : null,
      imagen: typeof v.imagen === 'string' ? v.imagen : null,
    }
  } catch {
    return null
  }
}

/** Las partes de un párrafo de la página: el texto, los saltos y los enlaces (lo demás, como su texto). */
function partesDeNodo(nodo: Node, partes: Parte[]): void {
  for (const n of nodo.childNodes) {
    if (n.nodeType === Node.TEXT_NODE)
      partes.push({ tipo: 'texto', texto: (n.textContent ?? '').replace(/ /g, ' ') })
    else if (n instanceof HTMLBRElement) partes.push({ tipo: 'texto', texto: '\n' })
    else if (n instanceof HTMLElement && n.dataset.url)
      partes.push({ tipo: 'enlace', texto: n.dataset.texto ?? null, url: n.dataset.url })
    else if (n instanceof HTMLElement && /^(P|DIV)$/.test(n.tagName)) {
      partes.push({ tipo: 'texto', texto: '\n' })
      partesDeNodo(n, partes)
    } else partesDeNodo(n, partes)
  }
}

export function bloquesDe(hoja: HTMLElement): Bloque[] {
  const bloques: Bloque[] = []
  for (const n of hoja.childNodes) {
    if (n instanceof HTMLElement && n.dataset.fecha) bloques.push({ tipo: 'fecha', fecha: n.dataset.fecha })
    else if (n instanceof HTMLElement && n.dataset.ruta)
      bloques.push({ tipo: 'imagen', ruta: n.dataset.ruta })
    else if (n instanceof HTMLElement && n.dataset.vista) {
      const v = vistaDe(n)
      if (v) bloques.push(v)
    } else {
      const partes: Parte[] = []
      if (n.nodeType === Node.TEXT_NODE) partes.push({ tipo: 'texto', texto: n.textContent ?? '' })
      else partesDeNodo(n, partes)
      bloques.push({ tipo: 'parrafo', partes })
    }
  }
  return bloques
}

/** Dónde está el cursor adentro de un párrafo, en letras; null si no está ahí. */
function letrasHastaElCursor(p: HTMLElement): number | null {
  const sel = getSelection()
  if (!sel?.rangeCount || !sel.isCollapsed || !p.contains(sel.anchorNode)) return null
  const r = document.createRange()
  r.selectNodeContents(p)
  r.setEnd(sel.getRangeAt(0).startContainer, sel.getRangeAt(0).startOffset)
  return r.toString().length
}

function cursorEnLetra(p: HTMLElement, letras: number): void {
  const textos = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
  let quedan = letras
  for (let n = textos.nextNode(); n; n = textos.nextNode()) {
    const largo = n.textContent?.length ?? 0
    if (quedan <= largo) {
      getSelection()?.collapse(n, quedan)
      return
    }
    quedan -= largo
  }
}

/**
 * Vuelve a dar formato a un párrafo que se escribió (T-312): lo que se tecleó al lado de una marca quedó adentro de
 * ella y se escondería al salir. Si el formato ya es el que corresponde, no lo toca (deshacer sigue andando).
 */
function reformar(p: HTMLElement, icono: Element | null): void {
  if (p.tagName !== 'P' || p.contentEditable === 'false') return
  const partes: Parte[] = []
  partesDeNodo(p, partes)
  // Las marcas y lo de adentro están en nodos distintos: se juntan para leer el renglón entero.
  const juntas: Parte[] = []
  for (const parte of partes) {
    const ultima = juntas.at(-1)
    if (parte.tipo === 'texto' && ultima?.tipo === 'texto')
      juntas[juntas.length - 1] = { tipo: 'texto', texto: ultima.texto + parte.texto }
    else juntas.push(parte)
  }
  const nuevo = nodoParrafo(juntas, icono)
  if (!p.querySelector('.marca') && !nuevo.querySelector('.marca')) return
  const forma = (e: HTMLElement) => e.innerHTML.replace(/&nbsp;/g, ' ')
  if (forma(nuevo) === forma(p)) return
  // Con el foco en otro lado no se toca la selección: ponerla en la hoja le devolvería el foco.
  const cursor = p.parentElement === document.activeElement ? letrasHastaElCursor(p) : null
  p.replaceChildren(...nuevo.childNodes)
  if (cursor !== null) cursorEnLetra(p, cursor)
}

/**
 * Marca los párrafos donde está el cursor (`.activo`: ahí se ven las marcas del formato, para poder cambiarlas) y pone
 * al día el formato de los que se dejaron. Con `salir`, los deja a todos.
 */
export function marcarActivos(hoja: HTMLElement, icono: Element | null, salir = false): void {
  const sel = getSelection()
  const r = !salir && sel?.rangeCount ? sel.getRangeAt(0) : null
  for (const p of [...hoja.children]) {
    if (!(p instanceof HTMLElement)) continue
    if (r?.intersectsNode(p)) p.classList.add('activo')
    else if (p.classList.contains('activo')) {
      p.classList.remove('activo')
      reformar(p, icono)
    }
  }
}

/** El hijo directo de la hoja donde está el cursor (o el último, si el cursor no está adentro). */
export function bloqueDelCursor(hoja: HTMLElement): ChildNode | null {
  const sel = getSelection()
  let n: Node | null = sel?.rangeCount ? sel.getRangeAt(0).startContainer : null
  if (!n || !hoja.contains(n)) return hoja.lastChild
  while (n && n.parentNode !== hoja) n = n.parentNode
  return (n as ChildNode | null) ?? hoja.lastChild
}

export function cursorAlFinal(nodo: Node): void {
  const r = document.createRange()
  r.selectNodeContents(nodo)
  r.collapse(false)
  const sel = getSelection()
  sel?.removeAllRanges()
  sel?.addRange(r)
}

export function base64De(archivo: File): Promise<string> {
  return new Promise((listo, falla) => {
    const lector = new FileReader()
    lector.onload = () => listo(String(lector.result).replace(/^data:[^,]*,/, ''))
    lector.onerror = () => falla(lector.error)
    lector.readAsDataURL(archivo)
  })
}

/** Las imágenes de lo que se pega o se suelta (solo las que se pueden guardar). */
export const imagenesDe = (archivos: FileList | null) =>
  [...(archivos ?? [])].filter((a) => TIPOS_IMAGEN[a.type])

/** Las imágenes de lo que se pega: las de sus archivos o, si no trae ninguno, las de sus partes (Q-189). */
export function imagenesDelPegado(datos: DataTransfer): File[] {
  const archivos = imagenesDe(datos.files)
  if (archivos.length) return archivos
  return [...datos.items]
    .filter((i) => i.kind === 'file' && TIPOS_IMAGEN[i.type])
    .map((i) => i.getAsFile())
    .filter((a): a is File => a !== null)
}

/**
 * Pega en la hoja lo que no es una imagen: una dirección sola, como Etiqueta de enlace; lo demás, solo su texto (sin el
 * formato de donde vino), cada línea un párrafo. Devuelve si pegó algo. Las imágenes las pega quien usa la hoja.
 */
export function pegarTexto(e: ClipboardEvent<HTMLElement>, icono: Element | null): boolean {
  const html = e.clipboardData.getData('text/html')
  // Sin los renglones vacíos de los extremos (Windows los suma alrededor de lo copiado con formato).
  const texto = (
    e.clipboardData.getData('text/plain') ||
    (html ? (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '') : '')
  ).replace(/^(?:[ \t]*\r?\n)+|(?:\r?\n[ \t]*)+$/g, '')
  if (!texto) return false
  if (esDireccion(texto)) {
    const sel = getSelection()
    if (!sel?.rangeCount) return false
    const r = sel.getRangeAt(0)
    r.deleteContents()
    const a = nodoEnlace({ texto: null, url: texto.trim() }, icono)
    const espacio = document.createTextNode(' ')
    r.insertNode(espacio)
    r.insertNode(a)
    r.setStartAfter(espacio)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
  } else
    texto.split(/\r?\n/).forEach((linea, i) => {
      if (i > 0) document.execCommand('insertParagraph')
      if (linea) document.execCommand('insertText', false, linea)
    })
  return true
}

/** Un enlace de la hoja se abre en el navegador; no se edita (para cambiarlo, se borra y se pega otro). */
export function enlaceTocado(destino: EventTarget): HTMLElement | null {
  return (destino as HTMLElement).closest<HTMLElement>('a[data-url]')
}

export function abrirEnlace(a: HTMLElement): void {
  if (a.dataset.url && /^https?:\/\//i.test(a.dataset.url)) window.open(a.dataset.url)
}
