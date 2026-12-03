// El mismo plugin, corrido con el node de la PC y el modelo de permisos.
const fs = require('node:fs')
const intentar = (f) => { try { return { ok: true, r: String(f()).slice(0, 40) } } catch (e) { return { ok: false, error: e.code || e.message } } }
const [dentro, fuera] = process.argv.slice(2)
;(async () => {
  let red; try { red = { ok: true, r: (await fetch('https://example.com')).status } } catch (e) { red = { ok: false, error: e.code || e.cause?.code || e.message } }
  process.stdout.write(JSON.stringify({ permisos: !!process.permission, leerDentro: intentar(() => fs.readFileSync(dentro, 'utf8')), leerFuera: intentar(() => fs.readFileSync(fuera, 'utf8')), lanzarProceso: intentar(() => require('node:child_process').execSync('cmd /c echo hola')), red }))
})()
