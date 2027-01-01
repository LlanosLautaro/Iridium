// T-457: cuántas veces por minuto la ventana le pide a Iridium «Ahora», las copias y los chats terminados, con cinco IA
// de mentira escribiendo a la vez y Frentes abierto al lado de la conversación; y cuánto tarda en verse un cambio de
// verdad. Abre la app armada (`pnpm build`) escondida, con el motor falso, datos propios y un proyecto de prueba «Alfa»
// que trabaja por encargos. No pide la PC quieta: los pedidos se dan también por renglón escrito, así una vuelta lenta
// no parece una mejora, y los tiempos se comparan alternando las dos versiones en la misma corrida, por sus medianas.
// Uso: node --experimental-strip-types docs/evidencia/T-457/medir.mjs [--app otra] [--vueltas 3] [--seg 10] [--paso 400]
//   --app: la versión de antes, para alternar con esta copia (una carpeta con package.json y out/), fuera de
//     test-results: Playwright la vacía. Sin ella se mide solo esta copia.
//   --vueltas: cuántas de cada versión. --seg: cuánto se cuentan los pedidos (0: solo los tiempos).
//   --paso: cada cuánto escribe cada IA (ms).
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { cpus, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { electron } from '../../../tools/abiertas.ts'
import { alTerminar, cerrarAbiertas, conTope } from '../../../tools/guion.ts'

const args = process.argv.slice(2)
const de = (n, otro) => (args.includes(n) ? args[args.indexOf(n) + 1] : otro)
const seg = Number(de('--seg', 10))
const vueltas = Number(de('--vueltas', 3))
const otra = de('--app', null)
const esperar = (t) => new Promise((r) => setTimeout(r, t))
const di = (t) => console.log(`${(performance.now() / 1000).toFixed(0)} s: ${t}`)
const FRENTES = ['uno', 'dos', 'tres', 'cuatro', 'cinco']
const medio = (l) => [...l].sort((a, b) => a - b)[l.length >> 1]
/** Qué parte de la PC estuvo ocupada entre dos lecturas: dice con cuánta carga al lado se midió. */
const reloj = () => cpus().reduce((t, c) => [t[0] + c.times.idle, t[1] + Object.values(c.times).reduce((a, b) => a + b)], [0, 0])
const ocupada = (a, b) => Math.round(100 - ((b[0] - a[0]) * 100) / (b[1] - a[1]))

async function medirUna(donde, cual, vuelta) {
  const base = await mkdtemp(join(tmpdir(), 't457-medir-'))
  bases.push(base)
  const alfa = join(base, 'PROYECTOS', 'Alfa')
  const datos = join(base, 'datos')
  const git = (...a) => promisify(execFile)('git', a, { cwd: alfa, windowsHide: true })
  const alEmpezar = reloj()
  const ficha = { version: 1, descripcion: 'Un proyecto', estado: 'en-desarrollo', etiquetas: [], icono: null }
  const archivos = {
    '.proyecto.json': JSON.stringify({ ...ficha, archivado: false, reemplazadoPor: null }),
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/trabajo.md': '# Trabajo\n',
    'docs/estado.md': `# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${FRENTES.map((f) => `| ${f} (\`modulos/${f}/estado.md\`) | sección | 7. Construcción | en curso |`).join('\n')}\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n`,
  }
  for (const f of FRENTES)
    archivos[`docs/modulos/${f}/estado.md`] =
      `# Estado del módulo: ${f}\n\n**Toca:** \`src/${f}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n`
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa, ruta, '..'), { recursive: true })
    await writeFile(join(alfa, ruta), texto)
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
    JSON.stringify({
      version: 1,
      raiz: join(base, 'PROYECTOS'),
      actualizacionApagada: [alfa],
      porEncargos: [{ ruta: alfa, avance: false }],
    }),
  )
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: de('--paso', '400'),
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PADRE: String(process.pid),
  }
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: [resolve(donde)], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click({ timeout: 60_000 })
  await win.getByRole('tab', { name: /^cinco/i }).first().waitFor({ timeout: 60_000 })
  await win.getByRole('button', { name: 'Frentes', exact: true }).first().click()
  await win.locator('.tarjeta-frente').first().waitFor({ timeout: 30_000 })
  // Cada pedido de la ventana y cada aviso de Iridium, por su canal, contados en el proceso principal.
  await app.evaluate(({ ipcMain, BrowserWindow }) => {
    const x = (globalThis.__t457 = { pedidos: {}, avisos: {}, renglones: 0 })
    const sumar = (en, canal) => {
      en[canal] = (en[canal] ?? 0) + 1
    }
    for (const [canal, f] of ipcMain._invokeHandlers)
      ipcMain._invokeHandlers.set(canal, (...a) => {
        sumar(x.pedidos, canal)
        return f(...a)
      })
    const w = BrowserWindow.getAllWindows()[0].webContents
    const enviar = w.send.bind(w)
    w.send = (canal, ...a) => {
      sumar(x.avisos, canal)
      // Un renglón: un aviso de la conversación que trae algo escrito.
      if (canal === 'conversacion:cambio' && a[0]?.entradas?.length) x.renglones++
      enviar(canal, ...a)
    }
  })
  const leer = () => app.evaluate(() => structuredClone(globalThis.__t457))
  const resta = (a, b) =>
    Object.fromEntries(Object.entries(a).flatMap(([k, v]) => (v - (b[k] ?? 0) ? [[k, v - (b[k] ?? 0)]] : [])))
  await esperar(3000)
  await win.evaluate((cs) => {
    const mandar = () => {
      for (const c of cs)
        void window.iridium.seguir(c, { texto: 'subagente, evaluador, en vivo y hook' }).catch(() => {})
    }
    window.__t457 = setInterval(mandar, 5000)
    mandar()
  }, copias.map((c) => c.carpeta))
  await esperar(4000)
  di(`vuelta ${vuelta}, ${cual}: las cinco escriben`)
  const antes = await leer()
  await esperar(seg * 1000)
  const fin = await leer()
  const porMinuto = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round((v * 60) / seg)]))
  // Cuánto tarda en verse un cambio de verdad, con las cinco escribiendo: un encargo con otro título y la cola frenada.
  const usar = async (args) => {
    const c = await app.evaluate((_e, r) => globalThis.conexionIridium(r), alfa)
    const r = await fetch(c.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        authorization: `Bearer ${c.llave}`,
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'encargo', arguments: args } }),
    })
    return JSON.stringify(await r.json())
  }
  const dejado = await usar({
    ...{ frente: 'uno', titulo: 'Titulo 0', lograr: 'Que ande', comprobar: 'Abrirlo' },
    ...{ cambia: ['src/uno'], tamano: 'chico', como: 'mano' },
  })
  const id = /E-\d+/.exec(dejado)?.[0]
  if (!id) throw new Error(dejado)
  await win.locator('.tarjeta-frente', { hasText: 'Ahora' }).click()
  await win.getByText('Titulo 0').first().waitFor({ timeout: 15_000 })
  const tarda = { titulo: [], frenar: [] }
  for (let n = 1; n <= 8; n++) {
    await esperar(600)
    let t = performance.now()
    await Promise.all([
      usar({ accion: 'cambiar', id, titulo: `Titulo ${n}` }),
      win.waitForFunction((x) => document.body.innerText.includes(x), `Titulo ${n}`, { timeout: 40_000 }),
    ])
    tarda.titulo.push(Math.round(performance.now() - t))
    await esperar(600)
    t = performance.now()
    await win.getByRole('button', { name: n % 2 ? 'Frenar todo' : 'Reanudar la cola' }).click()
    await win.getByRole('button', { name: n % 2 ? 'Reanudar la cola' : 'Frenar todo' }).waitFor({ timeout: 40_000 })
    tarda.frenar.push(Math.round(performance.now() - t))
  }
  await win.screenshot({ path: resolve(`test-results/t457-${cual}.png`) })
  await cerrarAbiertas()
  const renglones = fin.renglones - antes.renglones
  const pedidos = resta(fin.pedidos, antes.pedidos)
  const r = {
    ...{ cual, vuelta, pcOcupada: `${ocupada(alEmpezar, reloj())} %`, segundos: seg, renglones },
    pedidosPorMinuto: seg ? porMinuto(pedidos) : {},
    pedidosCada100Renglones: Object.fromEntries(
      Object.entries(pedidos).map(([k, v]) => [k, Math.round((v * 1000) / (renglones || 1)) / 10]),
    ),
    avisosPorMinuto: seg ? porMinuto(resta(fin.avisos, antes.avisos)) : {},
    milisegundosHastaVerse: tarda,
  }
  console.log(JSON.stringify(r))
  return r
}

const bases = []
conTope((vueltas * (otra ? 2 : 1) * (seg + 200)) / 60)
const terminar = alTerminar(() =>
  Promise.all(
    bases.map((b) => rm(b, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})),
  ),
)
try {
  const todas = []
  for (let n = 1; n <= vueltas; n++) {
    if (otra) todas.push(await medirUna(otra, 'antes', n))
    todas.push(await medirUna('.', 'ahora', n))
  }
  const juntos = (cual, que) => todas.filter((r) => r.cual === cual).flatMap((r) => r.milisegundosHastaVerse[que])
  const resumen = (cual) => ({
    medianasPorVuelta: todas
      .filter((r) => r.cual === cual)
      .map((r) => [medio(r.milisegundosHastaVerse.titulo), medio(r.milisegundosHastaVerse.frenar)]),
    tituloDeUnEncargo: medio(juntos(cual, 'titulo')),
    frenarYReanudar: medio(juntos(cual, 'frenar')),
  })
  console.log('Medianas de lo que tarda en verse un cambio (ms; por vuelta: título, frenar):')
  if (otra) console.log('antes', JSON.stringify(resumen('antes')))
  console.log('ahora', JSON.stringify(resumen('ahora')))
} catch (e) {
  di('falló')
  console.error(e)
  process.exitCode = 1
} finally {
  await terminar()
  process.exit()
}
