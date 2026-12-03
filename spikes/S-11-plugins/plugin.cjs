// Un plugin de juguete: contesta, prueba qué puede tocar y, si se le pide, se cuelga.
const fs = require('node:fs')
const path = require('node:path')
const intentar = (f) => { try { const r = f(); return { ok: true, r: String(r).slice(0, 60) } } catch (e) { return { ok: false, error: e.code || e.message } } }
const intentarAsync = async (f) => { try { const r = await f(); return { ok: true, r: String(r).slice(0, 60) } } catch (e) { return { ok: false, error: e.code || e.cause?.code || e.message } } }
process.parentPort.on('message', async ({ data }) => {
  if (data.tipo === 'colgar') { for (;;) {} }
  if (data.tipo === 'probar') {
    const { dentro, fuera } = data
    const resultado = {
      permisos: !!process.permission,
      leerDentro: intentar(() => fs.readFileSync(dentro, 'utf8')),
      leerFuera: intentar(() => fs.readFileSync(fuera, 'utf8')),
      escribirDentro: intentar(() => { fs.writeFileSync(path.join(path.dirname(dentro), 'escrito.txt'), 'x'); return 'escrito' }),
      lanzarProceso: intentar(() => require('node:child_process').execSync('cmd /c echo hola').toString()),
      red: await intentarAsync(async () => (await fetch('https://example.com')).status),
      versiones: process.versions.node,
    }
    process.parentPort.postMessage({ tipo: 'probado', resultado })
    return
  }
  if (data.tipo === 'panel') {
    process.parentPort.postMessage({ tipo: 'panel', panel: { piezas: [{ pieza: 'estado', valor: 'ok', texto: '42 pruebas pasan' }] } })
  }
})
process.parentPort.postMessage({ tipo: 'listo', t: Date.now() })
