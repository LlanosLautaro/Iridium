// T-303: cuán fluido va un plugin con vista propia mientras Iridium está ocupada. Abre la app (la de `pnpm build`)
// escondida, con el motor falso y una carpeta de proyectos propia: «Alfa», con todos los documentos de este repo y un
// tablero con zoom y arrastre, y tres proyectos más, con los principales. Mientras se escribe en los cuatro como si
// trabajaran varias IA, le manda la rueda y pedidos de `$` al tablero y dice cuánto tardan en llegar y en contestarse,
// cuánto se traba el proceso principal y qué función lo ocupa. No toca los proyectos ni los plugins de nadie.
// La rueda sale con un horario fijo: si el proceso principal está trabado, la espera cuenta, como con la de verdad
// (Windows se la da a ese mismo hilo).
// Uso: node --experimental-strip-types tools/medir-plugin.ts [--veces 3] [--seg 15] [--sin-carga] [--perfil]
//        [--app <otra carpeta con package.json y out/>, para comparar con una versión guardada]
//        [--exe <Iridium.exe>, para medir la app empaquetada]
// Deja todo en tools/salida/plugin/. No correrla con otra prueba a la vez: se mide el tiempo.
import { execFile } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'

const args = process.argv.slice(2)
const numero = (nombre: string, otro: number) => {
  const i = args.indexOf(nombre)
  return (i >= 0 && Number(args[i + 1])) || otro
}
const veces = numero('--veces', 3)
const seg = numero('--seg', 15)
// Preparar, abrir y cerrar, un par de minutos; cada vez, sus segundos y unos pocos más.
conTope(2 * (2 + (veces * (seg + 5)) / 60))
const apps = args.includes('--app') ? String(args[args.indexOf('--app') + 1]) : '.'
const exe = args.includes('--exe') ? args[args.indexOf('--exe') + 1] : undefined
if (exe?.split(/[\\/]/).includes('release'))
  throw new Error('No con la app de release/: traba la actualización (docs/herramientas-ia.md).')
const conCarga = !args.includes('--sin-carga')
const salida = join('tools', 'salida', 'plugin')
mkdirSync(salida, { recursive: true })

const TABLERO = `
let z = 1, x = 0, y = 0
export default function ($) {
  document.body.innerHTML = '<div id="mesa" style="position:absolute;inset:0;overflow:hidden"><div id="plano" style="transform-origin:0 0"></div></div>'
  const plano = document.getElementById('plano')
  for (let i = 0; i < 400; i++) {
    const n = document.createElement('div')
    n.textContent = 'Nodo ' + i
    n.style.cssText = 'position:absolute;width:90px;height:40px;border:1px solid var(--borde-fuerte);left:' + (i % 20) * 110 + 'px;top:' + Math.floor(i / 20) * 60 + 'px'
    plano.appendChild(n)
  }
  const poner = () => { plano.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')' }
  const m = window.__m = { rueda: [], suma: 0, pedidos: [], medir: false }
  addEventListener('wheel', (e) => {
    m.suma += Math.abs(e.deltaY)
    if (m.medir) m.rueda.push([Date.now(), m.suma])
    z = 1 + (m.suma % 100) / 100
    poner()
  })
  addEventListener('mousemove', (e) => { if (e.buttons) { x += e.movementX; y += e.movementY; poner() } })
  setInterval(() => {
    if (!m.medir) return
    const a = performance.now()
    $.recuperar('vista').then(() => m.pedidos.push(performance.now() - a))
  }, 50)
  $.al('mostrar', () => {})
}
`
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
/** Cuánto lleva la herramienta, para saber en qué se va su tiempo. */
const paso = (que: string) => {
  enPaso(`después de «${que}»`, { callado: true })
  console.error(`  ${(performance.now() / 1000).toFixed(0)} s: ${que}`)
}
const PROYECTOS = ['Alfa', 'Beta', 'Gamma', 'Delta']

const base = await mkdtemp(join(tmpdir(), 'iridium-medir-plugin-'))
let carga: NodeJS.Timeout | null = null
const terminar = alTerminar(() => {
  if (carga) clearInterval(carga)
})
const raiz = join(base, 'PROYECTOS')
const git = (cwd: string, ...a: string[]) =>
  promisify(execFile)('git', ['-c', 'user.name=a', '-c', 'user.email=a@a', ...a], { cwd, windowsHide: true })
await Promise.all(
  PROYECTOS.map(async (p) => {
    const todo = p === 'Alfa'
    await cp('docs', join(raiz, p, 'docs'), {
      recursive: true,
      filter: (r) =>
        statSync(r).isDirectory()
          ? todo || !/[\\/](evidencia|revision|respuestas|research|biblioteca)$/.test(r)
          : r.endsWith('.md'),
    })
    writeFileSync(join(raiz, p, '.proyecto.json'), ficha)
    await git(join(raiz, p), 'init', '-q')
    await git(join(raiz, p), 'commit', '-q', '--allow-empty', '-m', 'a')
  }),
)
const plugin = join(raiz, 'Alfa', '.iridium', 'plugins', 'tablero')
mkdirSync(plugin, { recursive: true })
writeFileSync(join(plugin, 'plugin.json'), '{"contrato":1,"nombre":"Tablero","vista":"propia"}')
writeFileSync(join(plugin, 'plugin.js'), TABLERO)

paso('los proyectos, armados')

const resumir = (l: number[]) => {
  const s = [...l].sort((a, b) => a - b)
  const en = (q: number) => Math.round(s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? Number.NaN)
  return { cuantos: s.length, mediana: en(0.5), p95: en(0.95), peor: en(1) }
}

interface Nodo {
  id: number
  callFrame: { functionName: string; url: string; lineNumber: number }
  children?: number[]
}
interface Perfil {
  nodes: Nodo[]
  samples: number[]
  timeDeltas: number[]
}
/** En qué se fue el proceso principal: cada función de la app con lo que llama. */
function repartir(p: Perfil): string[] {
  const nodos = new Map(p.nodes.map((n) => [n.id, n]))
  const padre = new Map<number, number>()
  for (const n of p.nodes) for (const h of n.children ?? []) padre.set(h, n.id)
  const total = new Map<string, number>()
  p.samples.forEach((s, i) => {
    const vistas = new Set<string>()
    for (let id: number | undefined = s; id !== undefined; id = padre.get(id)) {
      const c = nodos.get(id)?.callFrame
      if (!c || c.functionName === '(root)' || c.functionName === '(idle)') continue
      vistas.add(`${c.functionName || '(anónima)'} ${c.url.replace(/^.*[\\/]/, '')}:${c.lineNumber + 1}`)
    }
    for (const v of vistas) total.set(v, (total.get(v) ?? 0) + (p.timeDeltas[i] ?? 0) / 1000)
  })
  return [...total]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 45)
    .map(([k, v]) => `  ${String(Math.round(v)).padStart(6)} ms  ${k}`)
}

const corridas: unknown[] = []
{
  const datos = join(base, 'datos')
  mkdirSync(datos)
  // Sin armarlos: su `scripts.md` es el de este repo, y la app correría su comando de armar.
  const actualizacionApagada = PROYECTOS.map((p) => join(raiz, p))
  writeFileSync(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, actualizacionApagada }))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PADRE: String(process.pid),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch(exe ? { executablePath: exe, args: [], env } : { args: [apps], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click({ timeout: 60_000 })
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Tablero' })
      .click({ timeout: 60_000 })
    const enTablero = (js: string) =>
      app.evaluate(async ({ webContents }, codigo) => {
        const w = webContents
          .getAllWebContents()
          .find((x) => x.getURL().startsWith('iridium-plugin://tablero/'))
        return w && !w.isLoading() ? w.executeJavaScript(codigo, true) : null
      }, js)
    const fin = Date.now() + 30_000
    while (!(await enTablero('!!window.__m').catch(() => false))) {
      if (Date.now() > fin) throw new Error('el tablero no cargó')
      await new Promise((r) => setTimeout(r, 200))
    }
    await new Promise((r) => setTimeout(r, 2500))

    paso('el tablero, abierto')
    let n = 0
    const originales = new Map<string, string>()
    for (let vez = 1; vez <= veces; vez++) {
      if (conCarga)
        carga = setInterval(() => {
          const p = PROYECTOS[n % PROYECTOS.length] as string
          const ruta = join(
            raiz,
            p,
            'docs',
            n % 8 < 4 ? 'estado.md' : join('modulos', 'plugins', 'estado.md'),
          )
          const antes = originales.get(ruta) ?? readFileSync(ruta, 'utf8')
          originales.set(ruta, antes)
          void writeFile(ruta, `${antes}\nLínea ${n++}.\n`)
        }, 750)
      const r = await app.evaluate(async ({ webContents }, ms) => {
        const w = webContents
          .getAllWebContents()
          .find((x) => x.getURL().startsWith('iridium-plugin://tablero/'))
        if (!w) throw new Error('sin tablero')
        const { Session } = process.getBuiltinModule('node:inspector')
        const s = new Session()
        s.connect()
        s.post('Profiler.enable')
        s.post('Profiler.start')
        // Prender el perfil traba unos 200 ms por su cuenta: se mide después.
        await new Promise((ok) => setTimeout(ok, 300))
        await w.executeJavaScript(
          'void Object.assign(window.__m, { rueda: [], suma: 0, pedidos: [], medir: true })',
        )
        const cpu = process.cpuUsage()
        const planeadas: number[] = []
        const trabas: number[] = []
        const t0 = Date.now()
        let antes = performance.now()
        await new Promise<void>((listo) => {
          const reloj = setInterval(() => {
            const ya = performance.now()
            trabas.push(ya - antes - 10)
            antes = ya
            // Lo que Windows habría entregado hasta ahora, con la hora en que tocaba.
            while (t0 + planeadas.length * 50 <= Date.now()) {
              planeadas.push(t0 + planeadas.length * 50)
              w.sendInputEvent({
                type: 'mouseWheel',
                x: 300,
                y: 300,
                deltaX: 0,
                deltaY: 10,
                hasPreciseScrollingDeltas: true,
              })
            }
            if (Date.now() - t0 < ms) return
            clearInterval(reloj)
            listo()
          }, 10)
        })
        const uso = process.cpuUsage(cpu)
        // Apagar el perfil también traba: antes se deja de medir y se espera lo que esté en camino.
        await new Promise((ok) => setTimeout(ok, 150))
        await w.executeJavaScript('void (window.__m.medir = false)')
        await new Promise((ok) => setTimeout(ok, 100))
        const perfil = await new Promise<unknown>((ok) => s.post('Profiler.stop', (_e, x) => ok(x?.profile)))
        s.disconnect()
        return { planeadas, trabas, perfil, cpu: (uso.user + uso.system) / 10 / ms }
      }, seg * 1000)
      await new Promise((x) => setTimeout(x, 500))
      if (carga) clearInterval(carga)
      const m = (await enTablero('window.__m')) as {
        rueda: [number, number][]
        suma: number
        pedidos: number[]
      }
      // Chromium junta las vueltas de rueda de un mismo cuadro: la suma dice cuáles ya habían llegado.
      const vuelta = m.suma / r.planeadas.length
      const rueda = r.planeadas.map(
        (t, k) => (m.rueda.find(([, s]) => s >= (k + 0.99) * vuelta)?.[0] ?? Number.NaN) - t,
      )
      const largas = r.trabas.filter((t) => t >= 50)
      const corrida = {
        vez,
        rueda: resumir(rueda),
        pedidos: resumir(m.pedidos),
        trabas: {
          peor: Math.round(Math.max(...r.trabas)),
          de50: largas.length,
          de100: r.trabas.filter((t) => t >= 100).length,
          suman: Math.round(largas.reduce((a, b) => a + b, 0)),
        },
        procesador: Math.round(r.cpu),
      }
      corridas.push(corrida)
      enPaso(`después de la vez ${vez}`, { callado: true })
      console.log(JSON.stringify(corrida))
      writeFileSync(join(salida, `principal-${vez}.cpuprofile`), JSON.stringify(r.perfil))
      if (args.includes('--perfil') && vez === 1) console.log(repartir(r.perfil as Perfil).join('\n'))
      await win.screenshot({ path: join(salida, `tablero-${vez}.png`) })
    }
    for (const [ruta, texto] of originales) await writeFile(ruta, texto)
  } finally {
    if (carga) clearInterval(carga)
    await terminar()
  }
}
writeFileSync(join(salida, 'ultima.json'), JSON.stringify(corridas, null, 2))
paso('la app, cerrada')
// Si un hilo aparte se cayó, la app siguió leyendo en el proceso principal y lo anotó.
const registros = join(base, 'datos', 'registros')
const caidas = readdirSync(registros)
  .flatMap((n) => readFileSync(join(registros, n), 'utf8').split('\n'))
  .filter((l) => l.includes('el hilo aparte se cayó'))
console.log(`Hilos caídos: ${caidas.length}${caidas.length ? `\n${caidas.join('\n')}` : ''}`)
await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
paso('listo')
