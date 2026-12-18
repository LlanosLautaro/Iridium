// «Enlaces», lo que no dibuja (T-283): sacar las direcciones de lo que se copió, sumarlas a la lista sin repetir,
// contarlas y filtrarlas. Sin `$` ni la página, para poder probarlo solo (tests/plugin-enlaces.test.ts).

/** Una dirección web dentro de un texto: hasta un espacio, comillas o «<>». */
const DIRECCION = /https?:\/\/[^\s<>"'`]+/gi

/** Lo que suele quedar pegado al final de una dirección dentro de una frase. */
function limpiar(url) {
  let u = url.replace(/[.,;:!?»”’]+$/u, '')
  // Un paréntesis de cierre que no abrió la dirección es de la frase: «(ver https://a.org/x)».
  while (u.endsWith(')') && (u.match(/\(/g) ?? []).length < (u.match(/\)/g) ?? []).length) u = u.slice(0, -1)
  return u
}

/** Las direcciones de un texto copiado, sin repetir y en el orden en que aparecen. */
export function direccionesDe(texto) {
  if (typeof texto !== 'string' || !texto) return []
  const vistas = new Set()
  const r = []
  for (const m of texto.matchAll(DIRECCION)) {
    const u = limpiar(m[0])
    try {
      new URL(u)
    } catch {
      continue
    }
    const k = clave(u)
    if (vistas.has(k)) continue
    vistas.add(k)
    r.push(u)
  }
  return r
}

/** Dos direcciones son la misma si solo cambia http/https, la barra del final o la mayúscula del dominio. */
export function clave(url) {
  try {
    const u = new URL(url)
    u.hash = u.hash === '#' ? '' : u.hash
    return `${u.host.toLowerCase()}${u.pathname.replace(/\/+$/, '')}${u.search}${u.hash}`
  } catch {
    return url.trim().replace(/\/+$/, '')
  }
}

/**
 * Suma las direcciones nuevas al principio de la lista (la más nueva arriba). Devuelve la lista nueva, las que entraron
 * y las que ya estaban.
 */
export function sumar(lista, urls, ahora = Date.now()) {
  const claves = new Set(lista.map((e) => clave(e.url)))
  const nuevas = []
  const repetidas = []
  for (const url of urls) {
    const k = clave(url)
    if (claves.has(k)) {
      repetidas.push(url)
      continue
    }
    claves.add(k)
    nuevas.push({
      id: `${ahora.toString(36)}-${nuevas.length}-${Math.random().toString(36).slice(2, 7)}`,
      url,
      cuando: ahora,
      visto: false,
      destino: '',
      nota: '',
    })
  }
  return { lista: [...nuevas.reverse(), ...lista], nuevas, repetidas }
}

/** Cómo se lee una dirección: el sitio sin «www.» y lo que sigue, sin la «/» del final. */
export function partes(url) {
  try {
    const u = new URL(url)
    const sitio = u.hostname.replace(/^www\./, '')
    let resto = decodeURIComponent(u.pathname).replace(/\/+$/, '')
    if (u.search) resto += u.search
    return { sitio, resto: resto === '' ? '' : resto }
  } catch {
    return { sitio: url, resto: '' }
  }
}

/** El filtro de estado (`todos`, `por-ver`, `vistos`) y el de destino (`*` todos, `''` sin clasificar, o un nombre). */
export function filtrar(lista, estado, destino) {
  return lista.filter(
    (e) =>
      (estado === 'todos' || (estado === 'por-ver' ? !e.visto : e.visto)) &&
      (destino === '*' || e.destino === destino),
  )
}

/** Cuántos hay de cada destino, con «sin clasificar» primero y los demás por nombre. */
export function destinosConCuenta(lista, destinos) {
  const cuenta = new Map([['', 0]])
  for (const d of destinos) cuenta.set(d, 0)
  for (const e of lista) cuenta.set(e.destino, (cuenta.get(e.destino) ?? 0) + 1)
  const nombres = [...cuenta.keys()].filter((d) => d !== '').sort((a, b) => a.localeCompare(b, 'es'))
  return [['', cuenta.get('')], ...nombres.map((d) => [d, cuenta.get(d)])]
}

/** «hace 5 min», «hace 2 h», «ayer», o la fecha. */
export function hace(cuando, ahora = Date.now()) {
  const s = Math.max(0, Math.round((ahora - cuando) / 1000))
  if (s < 60) return 'recién'
  const m = Math.round(s / 60)
  if (m < 60) return `hace ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  if (d === 1) return 'ayer'
  if (d < 7) return `hace ${d} días`
  return new Date(cuando).toLocaleDateString('es', { day: 'numeric', month: 'short' })
}

/**
 * Los resúmenes que deja la IA (`resumenes.json` al lado del plugin, `tools/enlaces.mjs`): qué es y qué ofrece cada
 * enlace, con etiquetas para encontrarlo después. El plugin solo los muestra; el usuario no los edita.
 * Devuelve un Map de `clave(url)` → `{ resumen, etiquetas, destino? }` (`destino`: el proyecto que propone la IA);
 * con un texto roto o de otra forma, vacío.
 */
export function resumenesDe(texto) {
  const r = new Map()
  let j
  try {
    j = JSON.parse(texto)
  } catch {
    return r
  }
  const enlaces = j && typeof j === 'object' && j.enlaces && typeof j.enlaces === 'object' ? j.enlaces : {}
  for (const [url, v] of Object.entries(enlaces)) {
    if (!v || typeof v !== 'object' || typeof v.resumen !== 'string' || !v.resumen.trim()) continue
    const etiquetas = Array.isArray(v.etiquetas)
      ? v.etiquetas.filter((e) => typeof e === 'string' && e.trim())
      : []
    const destino = typeof v.destino === 'string' ? v.destino.trim() : ''
    r.set(clave(url), { resumen: v.resumen.trim(), etiquetas, ...(destino ? { destino } : {}) })
  }
  return r
}

/**
 * El proyecto que la IA propone para cada enlace (`destino` en `resumenes.json`) se pone solo en los que no tienen
 * ninguno: lo que eligió el usuario manda. Cada propuesta se pone una vez (queda en `sugerido`): si el usuario la saca,
 * no vuelve; si la IA propone otro proyecto, sí. Devuelve la lista nueva y cuántos cambiaron.
 */
export function aplicarDestinos(lista, resumenes) {
  let cambiados = 0
  const nueva = lista.map((e) => {
    const d = resumenes.get(clave(e.url))?.destino
    if (!d || e.destino || e.sugerido === d) return e
    cambiados++
    return { ...e, destino: d, sugerido: d }
  })
  return { lista: nueva, cambiados }
}

/** Cuántos colores tienen los chips de etiqueta (`.etiqueta-enlace.tono-0` … `tono-7` en `estilo.css`). */
export const TONOS = 8

/**
 * El color de una etiqueta: un número de 0 a TONOS-1 que sale de su texto, así la misma etiqueta tiene siempre el mismo
 * color en todas las filas (sin importar mayúsculas ni espacios de más).
 */
export function tonoDe(etiqueta) {
  let h = 0
  for (const c of etiqueta.trim().toLowerCase()) h = (h * 31 + c.codePointAt(0)) >>> 0
  return h % TONOS
}
