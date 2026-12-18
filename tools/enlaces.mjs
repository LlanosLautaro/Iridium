// Los resúmenes del plugin «Enlaces» (T-283): la IA lee los enlaces que anotó el usuario y deja qué es cada uno, con
// etiquetas, en `.iridium/plugins/enlaces/resumenes.json` (gitignorado: son datos de quien usa Iridium, D-082). El plugin
// los muestra debajo de cada fila; el usuario no los edita.
//
//   node tools/enlaces.mjs pendientes        los enlaces sin resumen (JSON: url, nota, destino, visto)
//   node tools/enlaces.mjs todos             todos, con su resumen si lo tienen
//   node tools/enlaces.mjs poner <archivo>   suma o cambia resúmenes: { "<url>": { "resumen": "…", "etiquetas": ["…"] } }
//   node tools/enlaces.mjs clasificar <archivo>   propone el proyecto de cada uno: { "<url>": "<proyecto>" } ("" lo saca);
//                                             el plugin lo pone solo en los enlaces sin clasificar (lo del usuario manda)
//
// Los enlaces salen de lo guardado por el plugin en los datos de Iridium (`plugins-datos/<huella del proyecto>/enlaces.json`;
// con IRIDIUM_DATOS, de esa carpeta). Solo se lee: lo guardado por el plugin no se toca.
import { createHash } from 'node:crypto'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const proyecto = resolve(import.meta.dirname, '..')
const datos = process.env.IRIDIUM_DATOS ?? join(process.env.APPDATA ?? '', 'Centro de Desarrollo')
const huella = createHash('sha256').update(proyecto.toLowerCase()).digest('hex').slice(0, 16)
const guardado = join(datos, 'plugins-datos', huella, 'enlaces.json')
const archivo = join(proyecto, '.iridium', 'plugins', 'enlaces', 'resumenes.json')

/** La misma clave que `logica.js`: http/https, la barra del final y la mayúscula del dominio no cuentan. */
function clave(url) {
  try {
    const u = new URL(url)
    return `${u.host.toLowerCase()}${u.pathname.replace(/\/+$/, '')}${u.search}${u.hash}`
  } catch {
    return url.trim().replace(/\/+$/, '')
  }
}

async function leerJson(a, siFalta) {
  try {
    return JSON.parse(await readFile(a, 'utf8'))
  } catch (e) {
    if (e?.code === 'ENOENT') return siFalta
    throw e
  }
}

const [cual, arg] = process.argv.slice(2)
const resumenes = await leerJson(archivo, { version: 1, enlaces: {} })
const porClave = new Map(Object.entries(resumenes.enlaces).map(([u, v]) => [clave(u), v]))

if (cual === 'pendientes' || cual === 'todos') {
  const d = await leerJson(guardado, null)
  if (!d) {
    console.error(`No hay enlaces guardados en ${guardado}`)
    process.exit(1)
  }
  const lista = (d.guardado?.enlaces ?? []).map((e) => ({
    url: e.url,
    nota: e.nota,
    destino: e.destino,
    visto: e.visto,
    resumen: porClave.get(clave(e.url))?.resumen,
    etiquetas: porClave.get(clave(e.url))?.etiquetas,
    propuesto: porClave.get(clave(e.url))?.destino,
  }))
  const sale = cual === 'todos' ? lista : lista.filter((e) => !e.resumen)
  console.log(JSON.stringify(sale, null, 1))
  console.error(`${sale.length} de ${lista.length}`)
} else if (cual === 'poner' && arg) {
  const nuevos = JSON.parse(await readFile(resolve(arg), 'utf8'))
  const hoy = new Date().toISOString().slice(0, 10)
  let n = 0
  for (const [url, v] of Object.entries(nuevos)) {
    if (typeof v?.resumen !== 'string' || !v.resumen.trim()) throw new Error(`Sin resumen: ${url}`)
    // Si ya estaba con otra forma de la dirección, se reemplaza esa.
    for (const u of Object.keys(resumenes.enlaces)) if (clave(u) === clave(url)) delete resumenes.enlaces[u]
    const antes = porClave.get(clave(url))
    const destino = typeof v.destino === 'string' ? v.destino : antes?.destino
    resumenes.enlaces[url] = {
      resumen: v.resumen.trim(),
      etiquetas: Array.isArray(v.etiquetas) ? v.etiquetas : [],
      ...(destino ? { destino } : {}),
      fecha: hoy,
    }
    n++
  }
  await escribir()
  console.log(`${n} resúmenes puestos; ${Object.keys(resumenes.enlaces).length} en total`)
} else if (cual === 'clasificar' && arg) {
  const pedidos = JSON.parse(await readFile(resolve(arg), 'utf8'))
  let n = 0
  for (const [url, destino] of Object.entries(pedidos)) {
    const u = Object.keys(resumenes.enlaces).find((x) => clave(x) === clave(url))
    if (!u) throw new Error(`Sin resumen todavía (primero «poner»): ${url}`)
    if (typeof destino !== 'string') throw new Error(`El proyecto va como texto: ${url}`)
    if (destino.trim()) resumenes.enlaces[u].destino = destino.trim()
    else delete resumenes.enlaces[u].destino
    n++
  }
  await escribir()
  const cuenta = {}
  for (const v of Object.values(resumenes.enlaces))
    if (v.destino) cuenta[v.destino] = (cuenta[v.destino] ?? 0) + 1
  console.log(`${n} clasificados; con proyecto propuesto: ${JSON.stringify(cuenta)}`)
} else {
  console.error(
    'Uso: node tools/enlaces.mjs pendientes | todos | poner <archivo.json> | clasificar <archivo.json>',
  )
  process.exit(1)
}

async function escribir() {
  const tmp = `${archivo}.tmp`
  await writeFile(tmp, `${JSON.stringify(resumenes, null, 1)}\n`, 'utf8')
  await rename(tmp, archivo)
}
