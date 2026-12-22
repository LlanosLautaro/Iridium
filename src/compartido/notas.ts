// El formato de una nota (nació con el bloc de notas de Ideas, D-112, D-126, que ID-I4 sacó; hoy es el de la nota de
// cada idea, D-130): cada párrafo, separado por una línea en blanco; una línea `## AAAA-MM-DD` es una fecha. Los
// enlaces son `[texto](url)` o la dirección suelta; las imágenes pegadas, `![](T-n/archivo.png)` en su propio párrafo.
// La vista previa de un enlace pegado (T-76) es una cita propia: `> [título](url)`, la descripción y la imagen del
// sitio guardada con la idea (`> ![](T-n/archivo.jpg)`), cada una en su renglón con `>`.
// Lo mismo lee y escribe la ventana y lo lee la IA.

export type Parte =
  | { tipo: 'texto'; texto: string }
  /** `texto` null: se escribió la dirección suelta. */
  | { tipo: 'enlace'; texto: string | null; url: string }

export type Bloque =
  | { tipo: 'fecha'; fecha: string }
  | { tipo: 'parrafo'; partes: Parte[] }
  /** Relativa a la carpeta Ideas, con `/`. */
  | { tipo: 'imagen'; ruta: string }
  /** La vista previa de un enlace (T-76): el título y la descripción del sitio y su imagen, guardada con la idea. */
  | { tipo: 'vista'; url: string; titulo: string; descripcion: string | null; imagen: string | null }

export type Vista = Extract<Bloque, { tipo: 'vista' }>

/** Lo que trae la vista previa de un enlace pegado (T-76), con la imagen como `data:` para la ventana. */
export type VistaDeEnlace =
  | { tipo: 'ok'; vista: Vista; imagenUrl: string | null }
  /** El sitio no dio nada que mostrar (o no respondió): queda la Etiqueta de enlace sola. */
  | { tipo: 'nada'; motivo: string }

export type ImagenPegada = { tipo: 'ok'; ruta: string; url: string } | { tipo: 'error'; mensaje: string }
/** Una imagen leída del portapapeles de Windows (Q-189); sin ninguna, los nombres de lo que trae. */
export type ImagenDelPortapapeles =
  | { tipo: 'imagen'; mime: string; base64: string }
  | { tipo: 'nada'; formatos: string[] }

const FECHA = /^##\s+(\d{4}-\d{2}-\d{2})\s*$/
const IMAGEN = /^!\[[^\]]*\]\(<?([^)\s>]+)>?\)$/
// La primera línea de una vista previa: `> [título](url)` sola.
const VISTA = /^>\s?\[([^\]\n]+)\]\(<?(https?:\/\/[^)\s>]+)>?\)\s*$/
// Un enlace `[texto](url)` o una dirección suelta (sin el punto o la coma que la cierran).
const ENLACE = /\[([^\]\n]+)\]\(<?(https?:\/\/[^)\s>]+)>?\)|<?(https?:\/\/[^\s<>]*[^\s<>.,;:!?)'"»])>?/g

export function partesDe(texto: string): Parte[] {
  const partes: Parte[] = []
  let desde = 0
  for (const m of texto.matchAll(ENLACE)) {
    const i = m.index ?? 0
    if (i > desde) partes.push({ tipo: 'texto', texto: texto.slice(desde, i) })
    partes.push(
      m[2]
        ? { tipo: 'enlace', texto: m[1] ?? null, url: m[2] }
        : { tipo: 'enlace', texto: null, url: m[3] ?? '' },
    )
    desde = i + m[0].length
  }
  if (desde < texto.length) partes.push({ tipo: 'texto', texto: texto.slice(desde) })
  return partes
}

/** Un pedazo de un renglón con su formato (T-312). `abre` y `cierra` son las marcas, tal como están escritas. */
export type Tramo =
  | { tipo: 'texto'; texto: string }
  | {
      tipo: 'negrita' | 'cursiva' | 'codigo' | 'encabezado'
      abre: string
      cierra: string
      adentro: Tramo[]
    }

const ENCABEZADO = /^(#{1,6}[ \t]+)(\S.*)$/
const MARCAS =
  /(`+)(?!`)([^\n]+?)(?<!`)\1(?!`)|\*\*(?=[^\s*])([^\n]*?[^\s*])\*\*(?!\*)|(?<![\p{L}\p{N}*])\*(?=[^\s*])([^*\n]*[^\s*]|[^\s*])\*(?![\p{L}\p{N}*])/gu

/**
 * El formato de un renglón: la negrita, la cursiva, el código y los títulos con `#`. Juntando `abre`, lo de adentro y
 * `cierra` sale el renglón tal cual, así mostrarlo no cambia lo escrito.
 */
export function tramosDe(renglon: string): Tramo[] {
  const titulo = ENCABEZADO.exec(renglon)
  if (titulo?.[1] && titulo[2])
    return [{ tipo: 'encabezado', abre: titulo[1], cierra: '', adentro: tramosDe(titulo[2]) }]
  const tramos: Tramo[] = []
  let desde = 0
  for (const m of renglon.matchAll(MARCAS)) {
    if (m.index > desde) tramos.push({ tipo: 'texto', texto: renglon.slice(desde, m.index) })
    if (m[1] && m[2])
      tramos.push({ tipo: 'codigo', abre: m[1], cierra: m[1], adentro: [{ tipo: 'texto', texto: m[2] }] })
    else if (m[3]) tramos.push({ tipo: 'negrita', abre: '**', cierra: '**', adentro: tramosDe(m[3]) })
    else if (m[4]) tramos.push({ tipo: 'cursiva', abre: '*', cierra: '*', adentro: tramosDe(m[4]) })
    desde = m.index + m[0].length
  }
  if (desde < renglon.length) tramos.push({ tipo: 'texto', texto: renglon.slice(desde) })
  return tramos
}

/** El renglón sin sus marcas, como se lee. */
export function sinMarcas(renglon: string): string {
  const leer = (t: Tramo): string => (t.tipo === 'texto' ? t.texto : t.adentro.map(leer).join(''))
  return tramosDe(renglon).map(leer).join('')
}

/** Lee `notas.md`: las fechas, los párrafos (las líneas seguidas, unidas con un salto) y las imágenes. */
export function leerNotas(texto: string): Bloque[] {
  const bloques: Bloque[] = []
  let parrafo: string[] = []
  let vista: Vista | null = null
  const cerrar = () => {
    if (parrafo.length) bloques.push({ tipo: 'parrafo', partes: partesDe(parrafo.join('\n')) })
    parrafo = []
    vista = null
  }
  for (const linea of texto.replace(/\r\n?/g, '\n').split('\n')) {
    const fecha = FECHA.exec(linea)
    const imagen = IMAGEN.exec(linea.trim())
    const cita = /^>\s?(.*)$/.exec(linea.trim())
    const empieza = parrafo.length === 0 ? VISTA.exec(linea.trim()) : null
    if (empieza?.[1] && empieza[2]) {
      cerrar()
      vista = { tipo: 'vista', url: empieza[2], titulo: empieza[1].trim(), descripcion: null, imagen: null }
      bloques.push(vista)
    } else if (vista && cita) {
      const resto = (cita[1] ?? '').trim()
      const suya = IMAGEN.exec(resto)
      if (suya?.[1]) vista.imagen = suya[1]
      else if (resto)
        vista.descripcion = (vista.descripcion ? `${vista.descripcion} ${resto}` : resto).replace(
          /^\\!\[/,
          '![',
        )
    } else if (fecha?.[1]) {
      cerrar()
      bloques.push({ tipo: 'fecha', fecha: fecha[1] })
    } else if (imagen?.[1]) {
      cerrar()
      bloques.push({ tipo: 'imagen', ruta: imagen[1] })
    } else if (linea.trim() === '') cerrar()
    else {
      vista = null
      parrafo.push(linea)
    }
  }
  cerrar()
  return bloques
}

const textoDe = (partes: readonly Parte[]) =>
  partes
    .map((p) =>
      p.tipo === 'texto' ? p.texto : p.texto && p.texto !== p.url ? `[${p.texto}](${p.url})` : p.url,
    )
    .join('')

/** Un renglón de la vista previa: sin saltos ni espacios de más. */
const renglon = (t: string) => t.replace(/\s+/g, ' ').trim()

function textoDeVista(v: Vista): string {
  // Los corchetes del título cerrarían el enlace antes de tiempo.
  const titulo = renglon(v.titulo).replace(/\[/g, '(').replace(/\]/g, ')') || v.url
  const lineas = [`> [${titulo}](${v.url})`]
  const descripcion = v.descripcion ? renglon(v.descripcion) : ''
  // Una descripción que empieza como una imagen se leería como la imagen: va con `\` adelante.
  if (descripcion) lineas.push(`> ${descripcion.replace(/^!\[/, '\\![')}`)
  if (v.imagen) lineas.push(`> ![](${v.imagen})`)
  return lineas.join('\n')
}

/**
 * Escribe la hoja: sin párrafos vacíos ni fechas que se quedaron sin nada (el «Hoy» que se ofrece y no se usó), y
 * sin las líneas en blanco de más dentro de un párrafo.
 */
export function escribirNotas(bloques: readonly Bloque[]): string {
  const salida: string[] = []
  let fecha: string | null = null
  for (const b of bloques) {
    if (b.tipo === 'fecha') {
      fecha = `## ${b.fecha}`
      continue
    }
    const texto =
      b.tipo === 'imagen'
        ? `![](${b.ruta})`
        : b.tipo === 'vista'
          ? textoDeVista(b)
          : textoDe(b.partes)
              .split('\n')
              .map((l) => l.replace(/\s+$/, ''))
              .filter((l) => l.trim() !== '')
              .join('\n')
    if (texto.trim() === '') continue
    if (fecha) {
      salida.push(fecha)
      fecha = null
    }
    salida.push(texto)
  }
  return salida.length ? `${salida.join('\n\n')}\n` : ''
}

/** AAAA-MM-DD de ese día, en la hora de la PC. */
export function diaDe(d: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

/** «Hoy», «Ayer» o la fecha tal cual. */
export function nombreDelDia(fecha: string, hoy: Date): string {
  if (fecha === diaDe(hoy)) return 'Hoy'
  const ayer = new Date(hoy)
  ayer.setDate(hoy.getDate() - 1)
  return fecha === diaDe(ayer) ? 'Ayer' : fecha
}

/** Lo que se ve de un enlace: su texto o, de una dirección suelta, el último tramo; y el sitio. */
export function verEnlace(p: { texto: string | null; url: string }): {
  nombre: string
  sitio: string | null
} {
  let sitio: string | null = null
  let tramo: string | null = null
  try {
    const u = new URL(p.url)
    sitio = u.hostname.replace(/^www\./, '')
    tramo = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() ?? '') || null
  } catch {
    // Una dirección que no se entiende se muestra entera.
  }
  const nombre = p.texto && p.texto !== p.url ? p.texto : (tramo ?? sitio ?? p.url)
  return { nombre, sitio: sitio && sitio !== nombre ? sitio : null }
}

/** Una sola dirección de internet, sin nada más (al pegar). */
export function esDireccion(texto: string): boolean {
  return /^https?:\/\/\S+$/i.test(texto.trim())
}
