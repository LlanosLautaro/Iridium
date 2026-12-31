// T-455: cuánta memoria de JavaScript usa el proceso principal de Iridium con cinco frentes trabajando a la vez y
// documentos del tamaño de los de este repo, y si después la devuelve. Abre la app armada (`pnpm build`) escondida, con
// el motor falso, datos propios y un proyecto de prueba «Alfa»; no toca los de nadie. Para comparar con otra versión,
// `--app <otra carpeta con package.json y out/>`.
// Uso: node docs/evidencia/T-455/medir.mjs [--ms 5] [--seg 40] [--baja 20] [--app .] [--paso 400]
//   --ms: lo que tarda cada lectura de un documento, para imitar un disco ocupado (0: el disco como esté).
//   --seg: cuánto trabajan los cinco; --baja: cuánto se espera después; --paso: cada cuánto dice algo cada IA (ms).
//   --insistir <ms>: además, la ventana pide las copias cada tanto, como con IA que escriben sin frenarse.
//   --foto <archivo.heapsnapshot>: al final, todo lo que quedó en memoria, para ver quién lo tiene.
//   --volcado <carpeta>: si la app se cae, copia ahí su volcado.
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { _electron as electron } from '@playwright/test'

const args = process.argv.slice(2)
const de = (n, otro) => (args.includes(n) ? args[args.indexOf(n) + 1] : otro)
const ms = Number(de('--ms', 5))
const seg = Number(de('--seg', 40))
const baja = Number(de('--baja', 20))
const paso = Number(de('--paso', 400))
const carpetaApp = resolve(de('--app', '.'))
const esperar = (t) => new Promise((r) => setTimeout(r, t))
const di = (t) => console.log(`${(performance.now() / 1000).toFixed(0)} s: ${t}`)
const MB = (b) => Math.round(b / 1048576)

const base = await mkdtemp(join(tmpdir(), 't455-medir-'))
const alfa = join(base, 'PROYECTOS', 'Alfa')
const datos = join(base, 'datos')
const FRENTES = ['uno', 'dos', 'tres', 'cuatro', 'cinco']
const git = (...a) =>
  promisify(execFile)('git', ['-c', 'user.name=a', '-c', 'user.email=a@a', ...a], { cwd: alfa, windowsHide: true })
let app = null
let pid = 0
let cerrada = false
const limpiar = async () => {
  // Con sus procesos hijos: matar solo el que lanzó Playwright dejaba la app abierta.
  const suyo = pid || app?.process().pid
  if (suyo) await promisify(execFile)('taskkill', ['/PID', String(suyo), '/T', '/F']).catch(() => {})
  await esperar(500)
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
}
const tope = setTimeout(async () => {
  di('se cumplió el tope de tiempo')
  await limpiar()
  process.exit(1)
}, (seg + baja + 180) * 1000)

try {
  // Los documentos de este repo (sus `estado.md` y sus respuestas), con cinco frentes que trabajan en paralelo.
  await cp('docs', join(alfa, 'docs'), {
    recursive: true,
    filter: async (r) => (await stat(r)).isDirectory() ? !/[\\/](evidencia|biblioteca)$/.test(r) : r.endsWith('.md'),
  })
  const ficha = { version: 1, descripcion: 'Un proyecto', estado: 'en-desarrollo', etiquetas: [], icono: null }
  await writeFile(join(alfa, '.proyecto.json'), JSON.stringify({ ...ficha, archivado: false, reemplazadoPor: null }))
  for (const f of FRENTES) {
    await mkdir(join(alfa, 'docs', 'modulos', f), { recursive: true })
    await writeFile(
      join(alfa, 'docs', 'modulos', f, 'estado.md'),
      `# Estado del módulo: ${f}\n\n**Toca:** \`src/${f}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n`,
    )
  }
  await git('init', '-q', '-b', 'dev')
  await git('config', 'user.name', 'a')
  await git('config', 'user.email', 'a@a')
  await git('add', '-A')
  await git('commit', '-qm', 'primero')
  await mkdir(datos)
  const copias = []
  for (const f of FRENTES) {
    const carpeta = join(datos, 'copias', 'alfa', f)
    await git('worktree', 'add', '-q', '-b', `paralelo/${f}`, carpeta, 'HEAD')
    copias.push({ proyecto: alfa, frente: f, carpeta, rama: `paralelo/${f}`, base: 'dev', desde: Date.now() })
  }
  await writeFile(join(datos, 'copias.json'), JSON.stringify({ version: 1, copias, terminadas: [] }))
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz: join(base, 'PROYECTOS'), actualizacionApagada: [alfa] }),
  )
  di('el proyecto y sus cinco copias, armados')

  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: String(paso),
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PADRE: String(process.pid),
    T455_MS: String(ms),
  }
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({
    args: ['-r', resolve('docs/evidencia/T-455/disco-ocupado.cjs'), carpetaApp],
    env,
  })
  app.on('close', () => {
    cerrada = true
  })
  // Lo último que dice V8 si se queda sin memoria.
  app.process().stderr?.on('data', (d) => {
    const x = String(d)
    if (/OOM|out of memory|Scavenge|Mark-Compact|FATAL/i.test(x)) di(`V8: ${x.trim().slice(0, 900)}`)
  })
  pid = await app.evaluate(() => process.pid)
  const leer = () => app.evaluate(() => globalThis.__t455)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click({ timeout: 90_000 })
  await win.getByRole('tab', { name: /^cinco/i }).first().waitFor({ timeout: 90_000 })
  // Lo que lee al abrir termina antes de medir.
  for (let i = 0, quietas = 0; i < 60 && quietas < 4; i++) {
    await esperar(500)
    quietas = (await leer()).muestras.at(-1)[4] === 0 ? quietas + 1 : 0
  }
  const antes = await leer()
  const reposo = antes.muestras.at(-1)
  di(`abierta; límite de V8 ${MB(antes.limite)} MB; en reposo ${MB(reposo[1])} MB`)

  // Los cinco hablan sin parar: cada uno, un turno largo detrás de otro.
  const carpetas = copias.map((c) => c.carpeta)
  await win.evaluate((cs) => {
    const x = (window.__t455 = { avisos: 0, reloj: 0 })
    const mandar = () => {
      for (const c of cs)
        void window.iridium.seguir(c, { texto: 'subagente, evaluador, en vivo y hook' }).catch(() => {})
    }
    window.iridium.alCambiarParalelo(() => x.avisos++)
    x.reloj = setInterval(mandar, 5000)
    mandar()
  }, carpetas)
  // Las IA de prueba se frenan cuando Iridium se atrasa; las de verdad siguen escribiendo, y con cada renglón la ventana
  // vuelve a pedir las copias.
  const insistir = Number(de('--insistir', 0))
  if (insistir)
    await win.evaluate(
      ([ruta, cada]) => {
        window.__t455.pedidos = setInterval(() => void window.iridium.paralelo(ruta).catch(() => {}), cada)
      },
      [alfa, insistir],
    )
  const inicio = antes.muestras.length
  for (let s = 0; s < seg && !cerrada; s += 5) {
    await esperar(5000)
    const r = await leer().catch(() => null)
    const u = r?.muestras.at(-1)
    if (u) di(`JavaScript ${MB(u[1])} MB (objetos grandes ${MB(u[2])}), ${u[4]} lecturas esperando`)
  }
  if (cerrada) throw new Error('la app se cerró sola')
  const fin = await leer()
  const ventana = await win.evaluate(() => {
    clearInterval(window.__t455.reloj)
    clearInterval(window.__t455.pedidos)
    return window.__t455
  })
  const detenidas = fin.muestras.length
  for (const c of carpetas) await win.evaluate((r) => window.iridium.detener(r).catch(() => {}), c)
  await esperar(baja * 1000)
  const todo = await leer()
  const vivo = await app.evaluate(() => globalThis.__t455.vivo())
  if (args.includes('--foto')) {
    const foto = resolve(de('--foto'))
    await app.evaluate((_, a) => process.getBuiltinModule('node:v8').writeHeapSnapshot(a), foto)
  }
  const trabajo = todo.muestras.slice(inicio)
  const max = (i, l) => Math.max(...l.map((m) => m[i]))
  const ultimas = todo.muestras.slice(-30)
  const r = {
    app: args.includes('--app') ? 'la de antes' : 'esta copia',
    msPorLectura: ms,
    avisosParalelo: ventana.avisos,
    pasadasPorRespuestas: todo.cuenta.pasadas - antes.cuenta.pasadas,
    documentosLeidos: todo.cuenta.lecturas - antes.cuenta.lecturas,
    lecturasEsperandoMax: max(4, trabajo),
    reposoMB: MB(reposo[1]),
    picoJavaScriptMB: MB(max(1, trabajo)),
    picoObjetosGrandesMB: MB(max(2, trabajo)),
    picoReservadoMB: MB(max(3, trabajo)),
    alFrenarMB: MB(todo.muestras[detenidas - 1][1]),
    finalMB: MB(Math.min(...ultimas.map((m) => m[1]))),
    finalSinBasuraMB: MB(vivo),
    lecturasEsperandoAlFinal: todo.muestras.at(-1)[4],
  }
  console.log(JSON.stringify(r, null, 1))
} catch (e) {
  di(cerrada ? 'LA APP SE CERRÓ SOLA' : 'falló')
  // El volcado que deja al caerse, para leer su motivo; no va al repo.
  if (cerrada && args.includes('--volcado')) {
    await esperar(15_000)
    for (const v of (await readdir(datos, { recursive: true })).filter((r) => r.endsWith('.dmp')))
      await cp(join(datos, v), join(resolve(de('--volcado')), basename(v)))
  }
  console.error(e)
  process.exitCode = 1
} finally {
  clearTimeout(tope)
  await limpiar()
  process.exit()
}
