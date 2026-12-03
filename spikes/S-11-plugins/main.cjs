// S-11 (descartable): cómo se aísla un plugin en Electron 44. Ver LEEME.md.
const { app, utilityProcess } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const aqui = __dirname
const proyecto = path.join(aqui, 'proyecto')
const dentro = path.join(proyecto, 'plugins', 'pruebas', 'plugin.json')
const fuera = path.join(aqui, 'fuera.txt')
const ms = (t0) => Math.round(performance.now() - t0)

function abrir(execArgv = []) {
  const t0 = performance.now()
  const hijo = utilityProcess.fork(path.join(aqui, 'plugin.cjs'), [], { cwd: proyecto, execArgv, serviceName: 'plugin-prueba', stdio: 'pipe' })
  let err = ''
  hijo.stderr?.on('data', (d) => { err += d })
  return new Promise((resolver, fallar) => {
    const cola = []
    hijo.on('message', (m) => { if (m.tipo === 'listo') resolver({ hijo, arranque: ms(t0), cola, err: () => err }); else cola.push(m) })
    hijo.on('exit', (c) => fallar(new Error(`salió ${c}: ${err}`)))
  })
}
const pedir = (p, msj, tipo) => new Promise((r) => { const t0 = performance.now(); p.hijo.once('message', (m) => { if (m.tipo === tipo) r({ ...m, ms: ms(t0) }) }); p.hijo.postMessage(msj) })

function correrComando(cmd, args) {
  const t0 = performance.now()
  return new Promise((r) => { const h = spawn(cmd, args, { cwd: proyecto }); let out = ''; h.stdout.on('data', (d) => { out += d }); h.on('close', (c) => r({ ms: ms(t0), codigo: c, salida: out.slice(0, 80) })) })
}

app.whenReady().then(async () => {
  const s = { electron: process.versions.electron, node: process.versions.node }
  try {
    // 1. Arranque de un proceso por plugin (frío y tibio) y de cinco a la vez.
    const a = await abrir(); s.arranqueFrio = a.arranque
    s.panel = await pedir(a, { tipo: 'panel' }, 'panel')
    s.sinPermisos = (await pedir(a, { tipo: 'probar', dentro, fuera }, 'probado')).resultado
    a.hijo.kill()
    const tibios = []; for (let i = 0; i < 5; i++) { const p = await abrir(); tibios.push(p.arranque); p.hijo.kill() }
    s.arranqueTibio = tibios
    const t0 = performance.now(); const cinco = await Promise.all([0, 1, 2, 3, 4].map(() => abrir())); s.cincoALaVez = ms(t0)
    await new Promise((r) => setTimeout(r, 300))
    s.memoriaPorProcesoKB = app.getAppMetrics().filter((m) => m.type === 'Utility').map((m) => m.memory.workingSetSize)
    for (const p of cinco) p.hijo.kill()

    // 2. Con el modelo de permisos de Node: solo leer el proyecto.
    try {
      const b = await abrir(['--permission', `--allow-fs-read=${proyecto}`])
      s.conPermisos = (await pedir(b, { tipo: 'probar', dentro, fuera }, 'probado')).resultado
      b.hijo.kill()
    } catch (e) { s.conPermisos = { error: e.message } }
    try {
      const b = await abrir(['--permission', `--allow-fs-read=${proyecto}`, `--allow-fs-write=${path.join(proyecto, 'plugins')}`, '--allow-net=false'])
      s.conPermisosYRed = (await pedir(b, { tipo: 'probar', dentro, fuera }, 'probado')).resultado
      b.hijo.kill()
    } catch (e) { s.conPermisosYRed = { error: e.message.slice(0, 300) } }

    // 3. Un plugin colgado: ¿lo frena kill()?
    const c = await abrir()
    c.hijo.postMessage({ tipo: 'colgar' })
    await new Promise((r) => setTimeout(r, 500))
    const t1 = performance.now()
    s.colgado = await new Promise((r) => { c.hijo.once('exit', (codigo) => r({ ms: ms(t1), codigo })); c.hijo.kill() })
    s.iridiumSigue = true

    // 4. La forma «comando»: Iridium corre el plugin y lee la salida.
    s.comandoNode = await correrComando('node', [path.join(aqui, 'comando.cjs')])
    s.comandoPowerShell = await correrComando('powershell', ['-NoProfile', '-Command', 'Write-Output \'{"piezas":[]}\''])
  } catch (e) { s.error = e.stack }
  fs.writeFileSync(path.join(aqui, process.env.S11_SALIDA || 'salida.json'), JSON.stringify(s, null, 2))
  try { fs.unlinkSync(path.join(proyecto, 'plugins', 'escrito.txt')) } catch {}
  try { fs.unlinkSync(path.join(proyecto, 'plugins', 'pruebas', 'escrito.txt')) } catch {}
  app.quit()
})
