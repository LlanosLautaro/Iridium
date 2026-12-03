// S-11, tercera ronda: NODE_OPTIONS con --permission en el proceso aparte, dejando leer solo el proyecto y el plugin.
const { app, utilityProcess } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const aqui = __dirname
const proyecto = path.join(aqui, 'proyecto')
const dentro = path.join(proyecto, 'plugins', 'pruebas', 'plugin.json')
const fuera = path.join(aqui, 'fuera.txt')
app.whenReady().then(async () => {
  const t0 = performance.now()
  const r = await new Promise((r) => {
    const h = utilityProcess.fork(path.join(aqui, 'plugin.cjs'), [], { cwd: proyecto, env: { ...process.env, NODE_OPTIONS: `--permission --allow-fs-read=${proyecto} --allow-fs-read=${path.join(aqui, 'plugin.cjs')}` }, stdio: 'pipe' })
    let err = ''; h.stderr.on('data', (d) => { err += d })
    h.on('message', (m) => { if (m.tipo === 'listo') h.postMessage({ tipo: 'probar', dentro, fuera }); if (m.tipo === 'probado') { r({ ms: Math.round(performance.now() - t0), ...m.resultado }); h.kill() } })
    h.on('exit', (c) => r({ salio: c, err: err.slice(0, 300) }))
  })
  fs.writeFileSync(path.join(aqui, process.env.S11_SALIDA || 'salida-3.json'), JSON.stringify(r, null, 2))
  app.quit()
})
