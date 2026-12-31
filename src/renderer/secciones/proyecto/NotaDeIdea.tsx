// La nota de una idea abierta (ID-2, ID-I3): la hoja del bloc (`ui/hoja.ts`) con el título en el primer párrafo y la
// nota debajo. Pegar una dirección la vuelve una Etiqueta de enlace (PZ-14), pegar o soltar una imagen la guarda en
// `docs/ideas/T-n/` y el texto con formato se pega como texto. Si el pegado no trae la imagen a la ventana, se busca en
// el portapapeles de Windows; sin ninguna, se dice qué trae (Q-189). Se pinta una vez al abrir; cada cambio sube como el
// texto que guarda Iridium (el título en la primera línea), y quien la usa lo guarda un momento después.
// Enter guarda y cierra la idea (`alListo`, sin cambiar su estado); Ctrl+Enter o Shift+Enter bajan de renglón (T-83, R-90).
// Un enlace pegado solo trae debajo, cuando llega, la vista previa del sitio (PZ-17, T-76): Iridium baja la página y
// guarda su imagen con la idea; si el sitio no da nada, queda la etiqueta sola, sin aviso.
// Se lee con su formato (T-312): la negrita, la cursiva, el código y los títulos con `#`; las marcas se ven solo en el
// párrafo donde está el cursor. Si la nota empieza repitiendo el título, ese renglón no se muestra y se guarda igual.
import {
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import { bloquesDeIdea, conRepetido, escritoDeIdea, separarRepetido } from '../../../compartido/ideas'
import { esDireccion } from '../../../compartido/notas'
import {
  abrirEnlace,
  base64De,
  bloqueDelCursor,
  bloquesDe,
  cursorAlFinal,
  enlaceTocado,
  imagenesDe,
  imagenesDelPegado,
  marcarActivos,
  nodoImagen,
  nodoParrafo,
  nodoVista,
  pegarTexto,
} from '../../ui/hoja'
import { Icono } from '../../ui/Icono'
import { useVisor } from '../../ui/Visor'

interface Props {
  ruta: string
  codigo: string
  titulo: string
  /** La nota como está en el disco (sin el título). */
  nota: string
  /** Sus imágenes, por ruta (`T-n/archivo`), como `data:`. */
  imagenes: Record<string, string>
  alCambiar: (escrito: string) => void
  alFallo: (mensaje: string) => void
  /** Enter: guardar lo escrito y cerrar la idea. */
  alListo: () => void
}

export function NotaDeIdea({ ruta, codigo, titulo, nota, imagenes, alCambiar, alFallo, alListo }: Props) {
  const editor = useRef<HTMLDivElement>(null)
  const [visor, ver] = useVisor()
  const molde = useRef<HTMLSpanElement>(null)
  const inicial = useRef({ titulo, nota, imagenes })
  /** El renglón de la nota que repite el título: no se muestra, pero sigue en el archivo. */
  const repetido = useRef('')

  // Se pinta al abrir, con el cursor al final del título; después la hoja es del usuario (React no la toca).
  useLayoutEffect(() => {
    const h = editor.current
    if (!h) return
    const { titulo: t, nota: n, imagenes: im } = inicial.current
    const icono = molde.current?.firstElementChild ?? null
    const partida = separarRepetido(t, n)
    repetido.current = partida.repetido
    h.replaceChildren(
      ...bloquesDeIdea(t, partida.resto).map((b) =>
        b.tipo === 'imagen'
          ? nodoImagen(b.ruta, im[b.ruta])
          : b.tipo === 'vista'
            ? nodoVista(b, b.imagen ? im[b.imagen] : undefined, molde.current?.children[1] ?? null)
            : nodoParrafo(b.tipo === 'parrafo' ? b.partes : [], icono),
      ),
    )
    // Si termina en una imagen o una vista previa, un párrafo vacío debajo para poder seguir escribiendo ahí (T-76);
    // vacío, no se guarda.
    if (h.lastElementChild instanceof HTMLElement && h.lastElementChild.contentEditable === 'false')
      h.append(nodoParrafo([], null))
    h.focus()
    if (h.firstChild) cursorAlFinal(h.firstChild)
  }, [])

  useEffect(() => {
    const alMover = () => {
      const h = editor.current
      if (h && document.activeElement === h) marcarActivos(h, molde.current?.firstElementChild ?? null)
    }
    alMover()
    document.addEventListener('selectionchange', alMover)
    return () => document.removeEventListener('selectionchange', alMover)
  }, [])

  const avisar = () => {
    if (editor.current) alCambiar(conRepetido(escritoDeIdea(bloquesDe(editor.current)), repetido.current))
  }

  const pegarImagenes = async (archivos: { mime: string; base64: () => Promise<string> }[]) => {
    const h = editor.current
    if (!h) return
    let despues = bloqueDelCursor(h)
    for (const a of archivos) {
      const r = await a
        .base64()
        .then((b) => window.iridium.pegarImagenIdea(ruta, codigo, a.mime, b))
        .catch((e: unknown) => ({
          tipo: 'error' as const,
          mensaje: e instanceof Error ? e.message : String(e),
        }))
      if (r.tipo === 'error') {
        alFallo(r.mensaje)
        continue
      }
      const nodo = nodoImagen(r.ruta, r.url)
      if (despues) despues.after(nodo)
      else h.append(nodo)
      despues = nodo
    }
    // Debajo de la imagen, un párrafo para seguir escribiendo.
    const sigue = nodoParrafo([], null)
    if (despues) despues.after(sigue)
    else h.append(sigue)
    cursorAlFinal(sigue)
    avisar()
  }

  // La vista previa llega después de pegar: va debajo del párrafo del enlace, si el enlace sigue ahí y no la tiene.
  const traerVista = async (url: string) => {
    const r = await window.iridium.vistaDeEnlaceIdea(ruta, codigo, url).catch(() => null)
    const h = editor.current
    if (r?.tipo !== 'ok' || !h?.isConnected) return
    const enlaces = [...h.querySelectorAll<HTMLElement>('a[data-url]')].filter((a) => a.dataset.url === url)
    let bloque: Node | null = enlaces.at(-1) ?? null
    while (bloque && bloque.parentNode !== h) bloque = bloque.parentNode
    if (!(bloque instanceof HTMLElement)) return
    const siguiente = bloque.nextElementSibling
    if (
      siguiente instanceof HTMLElement &&
      siguiente.dataset.vista &&
      JSON.parse(siguiente.dataset.vista).url === url
    )
      return
    const tarjeta = nodoVista(r.vista, r.imagenUrl ?? undefined, molde.current?.children[1] ?? null)
    // Si el cursor sigue al final del párrafo del enlace (no se escribió nada después), pasa a un párrafo nuevo debajo
    // de la tarjeta, como con una imagen: así lo que se escriba no queda entre el enlace y su tarjeta.
    const sel = getSelection()
    const r0 = sel?.rangeCount ? sel.getRangeAt(0) : null
    let alFinal = false
    if (r0?.collapsed && bloque.contains(r0.startContainer)) {
      const resto = document.createRange()
      resto.setStart(r0.startContainer, r0.startOffset)
      resto.setEndAfter(bloque.lastChild ?? bloque)
      alFinal = resto.toString().trim() === ''
    }
    bloque.after(tarjeta)
    if (alFinal) {
      const sigue = nodoParrafo([], null)
      tarjeta.after(sigue)
      cursorAlFinal(sigue)
    }
    avisar()
  }

  const deArchivos = (archivos: File[]) => archivos.map((a) => ({ mime: a.type, base64: () => base64De(a) }))

  // Lo que la ventana no ve (Q-189): la imagen, del portapapeles de Windows; sin ninguna, qué trae.
  const pegarDelPortapapeles = async () => {
    const r = await window.iridium.imagenDelPortapapeles().catch((e: unknown) => ({
      tipo: 'fallo' as const,
      mensaje: e instanceof Error ? e.message : String(e),
    }))
    if (r.tipo === 'imagen') return pegarImagenes([{ mime: r.mime, base64: async () => r.base64 }])
    if (r.tipo === 'fallo') return alFallo(r.mensaje)
    alFallo(
      r.formatos.length
        ? `Lo copiado no trae una imagen que Iridium pueda pegar (trae: ${r.formatos.join(', ')}).`
        : 'El portapapeles está vacío.',
    )
  }

  const alPegar = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault()
    const archivos = imagenesDelPegado(e.clipboardData)
    if (archivos.length) return void pegarImagenes(deArchivos(archivos))
    const pegado = e.clipboardData.getData('text/plain').trim()
    if (pegarTexto(e, molde.current?.firstElementChild ?? null)) {
      avisar()
      if (esDireccion(pegado)) void traerVista(pegado)
      return
    }
    void pegarDelPortapapeles()
  }

  const alSoltar = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.files.length) return
    e.preventDefault()
    const archivos = imagenesDe(e.dataTransfer.files)
    if (archivos.length) void pegarImagenes(deArchivos(archivos))
  }

  // Enter guarda y cierra; con Ctrl o Shift, un párrafo nuevo (el mismo que hacía Enter). Mientras se compone una letra
  // (los acentos de un teclado internacional), Enter es del compositor.
  const alTecla = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.altKey || e.metaKey) return
    e.preventDefault()
    if (e.ctrlKey || e.shiftKey) document.execCommand('insertParagraph')
    else alListo()
  }

  // Apretar un enlace no mueve el cursor (la hoja se correría bajo el mouse); un clic lo abre en el navegador.
  const alApretar = (e: MouseEvent<HTMLDivElement>) => {
    if (enlaceTocado(e.target) || (e.target as HTMLElement).closest('.nota-vista')) e.preventDefault()
  }
  const alTocar = (e: MouseEvent<HTMLDivElement>) => {
    // Un clic en una imagen la abre grande en el visor, también mientras se escribe la idea (R-122).
    const img = (e.target as HTMLElement).closest('.nota-imagen img')
    if (img instanceof HTMLImageElement) {
      e.preventDefault()
      const todas = [...e.currentTarget.querySelectorAll<HTMLImageElement>('.nota-imagen img')]
      ver(
        todas.map((x) => ({ tipo: 'foto', nombre: 'Imagen de la idea', src: x.src })),
        todas.indexOf(img),
        // El foco es de la hoja, que se sigue escribiendo: el cursor queda al lado de la última que se miró.
        (ultima) => {
          const cual = todas[ultima]
          if (!cual?.isConnected) return
          getSelection()?.collapse(cual.closest('.nota-imagen'), 0)
          cual.scrollIntoView({ block: 'nearest' })
        },
      )
      return
    }
    // Un clic en una vista previa abre su enlace (PZ-17); su ✕ la saca de la nota.
    const vista = (e.target as HTMLElement).closest<HTMLElement>('.nota-vista')
    if (vista) {
      e.preventDefault()
      if ((e.target as HTMLElement).closest('.quitar')) {
        vista.remove()
        avisar()
        return
      }
      if (/^https?:\/\//i.test(vista.title)) window.open(vista.title)
      return
    }
    const a = enlaceTocado(e.target)
    if (!a) return
    e.preventDefault()
    abrirEnlace(a)
  }

  return (
    <>
      <span hidden ref={molde}>
        <Icono nombre="abrir" />
        <Icono nombre="x" />
      </span>
      {/* biome-ignore lint/a11y/useSemanticElements: una nota con enlaces e imágenes no entra en un textarea; el clic solo abre los enlaces de adentro. */}
      <div
        ref={editor}
        className="texto-doc idp-nota"
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        role="textbox"
        aria-multiline="true"
        aria-label={`Idea ${titulo}: la primera línea es el título`}
        tabIndex={0}
        onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')}
        onBlur={(e) => marcarActivos(e.currentTarget, molde.current?.firstElementChild ?? null, true)}
        onInput={avisar}
        onKeyDown={alTecla}
        onPaste={alPegar}
        onDrop={alSoltar}
        onMouseDown={alApretar}
        onClick={alTocar}
      />
      {visor}
    </>
  )
}
