// Se carga antes que la app (`electron -r`): hace que cada lectura de un documento tarde lo que con un disco ocupado
// (T455_MS por lectura, de a cuatro a la vez, como las hace Node) y cuenta cuántas lecturas de `docs/respuestas/`
// enteras están en curso. Con T455_MS=0 solo cuenta.
const fs = require('node:fs/promises')
const { syncBuiltinESMExports } = require('node:module')
const v8 = require('node:v8')

const ms = Number(process.env.T455_MS) || 0
const cuenta = { pasadas: 0, lecturas: 0, esperando: 0, esperandoMax: 0 }
let libres = 4
const fila = []
const turno = () => (libres > 0 ? (libres--, null) : new Promise((r) => fila.push(r)))
const soltar = () => {
  const sigue = fila.shift()
  if (sigue) sigue()
  else libres++
}
const leer = fs.readFile
fs.readFile = async (ruta, ...resto) => {
  if (typeof ruta !== 'string' || !ruta.endsWith('.md')) return leer(ruta, ...resto)
  cuenta.lecturas++
  cuenta.esperando++
  cuenta.esperandoMax = Math.max(cuenta.esperandoMax, cuenta.esperando)
  await turno()
  try {
    if (ms > 0) await new Promise((r) => setTimeout(r, ms))
    return await leer(ruta, ...resto)
  } finally {
    soltar()
    cuenta.esperando--
  }
}
const listar = fs.readdir
fs.readdir = (ruta, ...resto) => {
  if (/[\\/]docs[\\/]respuestas$/.test(String(ruta))) cuenta.pasadas++
  return listar(ruta, ...resto)
}
syncBuiltinESMExports()

const muestras = []
const desde = Date.now()
setInterval(() => {
  const m = v8.getHeapStatistics()
  const grandes = v8.getHeapSpaceStatistics().find((e) => e.space_name === 'large_object_space')
  muestras.push([Date.now() - desde, m.used_heap_size, grandes.space_used_size, m.total_heap_size, cuenta.esperando])
}, 100).unref()
/** Lo que queda en uso de verdad: limpia toda la basura y vuelve a medir. */
const vivo = () => {
  v8.setFlagsFromString('--expose-gc')
  const gc = require('node:vm').runInNewContext('gc')
  gc()
  gc()
  return v8.getHeapStatistics().used_heap_size
}
globalThis.__t455 = { muestras, cuenta, vivo, limite: v8.getHeapStatistics().heap_size_limit }
