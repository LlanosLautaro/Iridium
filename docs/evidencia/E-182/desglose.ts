// E-182: de dónde sale lo que queda por mensaje con 400 turnos, por función.
// Copia de E-163/medir.ts con la parte «conversacion» cambiada. Uso: … desglose.ts conversacion
// E-163: mide la app armada (`pnpm build`) con una carpeta de proyectos de muestra grande y el motor falso, escondida.
// Uso, desde la raíz del repo: node --experimental-strip-types docs/evidencia/E-163/medir.ts <parte> [salida.json]
// Partes: arranque · bandeja · secciones · conversacion · disco · memoria · principal (fotos del montón en E163_FOTOS). Cada una arma lo suyo en una temporal y tarda
// alrededor de un minuto (memoria, unos cuatro). Una por vez y sin otra prueba al lado: mide tiempos.
// Cuenta también, con lo que trae React para sus herramientas, cuántos componentes se redibujan, y cuántos pedidos
// cruzan entre la ventana y el proceso principal y cuánto pesan.
import { execFile } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import type { ElectronApplication, Page } from '@playwright/test'
import { alTerminar, conTope, electron } from '../../../tools/abiertas.ts'

conTope(20)

const parte = process.argv[2] ?? 'arranque'
const salida = process.argv[3]
const resultado: Record<string, unknown> = { parte, fecha: new Date().toISOString() }
const anotar = (k: string, v: unknown) => {
  resultado[k] = v
  console.log(k, JSON.stringify(v))
}
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const mediana = (l: number[]) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] ?? Number.NaN

// ── La carpeta de muestra: Alfa con todos los documentos de este repo, Beta con 80 preguntas y 38 más ──
const base = mkdtempSync(join(tmpdir(), 'iridium-e163-'))
const terminar = alTerminar(() => {
  try {
    rmSync(base, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 })
  } catch {
    console.error(`Quedó sin borrar: ${base}`)
  }
})
const raiz = join(base, 'PROYECTOS')
const datos = join(base, 'datos')
mkdirSync(datos, { recursive: true })
const git = (cwd: string, ...a: string[]) =>
  promisify(execFile)('git', ['-c', 'user.name=a', '-c', 'user.email=a@a', '-c', 'core.autocrlf=false', ...a], {
    cwd,
    windowsHide: true,
  })
const ficha = (n: number) =>
  JSON.stringify({ version: 1, descripcion: `Proyecto de muestra ${n}`, estado: 'en-desarrollo', etiquetas: [], icono: null, archivado: false, reemplazadoPor: null })
const PREGUNTAS = 80
const pregunta = (i: number) =>
  i % 3 === 0
    ? `- **Q-${i} — Prueba la vista ${i}**\n  Tipo: prueba · Frente: Galería\n  Contexto: con la versión nueva (\`05-arquitectura.md\` › Stack). Fíjate:\n  - [ ] Abre en menos de dos segundos\n  - [ ] Filtrar por etiqueta muestra solo esas\n  - [ ] Al volver, queda donde estaba`
    : `- **Q-${i} — ¿La vista ${i} muestra una lista o una grilla?**\n  Tipo: decisión\n  Decide: cómo se ven las fotos al abrir la vista ${i}, que es lo primero que se mira al entrar.\n  Contexto: la lista entra más; la grilla se ve mejor con fotos (\`05-arquitectura.md\` › Stack).\n  Opciones:\n  A) Lista (recomendada: entra más) — sigo con la UX; entran 20 por pantalla\n  B) Grilla — las fotos se ven mejor; entran 8`
const estadoCon = (nombre: string, n: number) =>
  readFileSync('tests/muestras/estado-gamma.md', 'utf8')
    .replace(/\r\n/g, '\n')
    .replace('**Proyecto:** Gamma', `**Proyecto:** ${nombre}`)
    .replace('- (ninguna bloqueante)', n ? Array.from({ length: n }, (_, i) => pregunta(i + 1)).join('\n') : '- (ninguna)')
const NOMBRES = ['Alfa', 'Beta', ...Array.from({ length: 38 }, (_, i) => `Muestra ${String(i + 1).padStart(2, '0')}`)]
const soloTexto = (r: string) =>
  statSync(r).isDirectory() ? !/[\\/](evidencia|biblioteca)$/.test(r) : /\.(md|html|css)$/.test(r)
for (const [i, n] of NOMBRES.entries()) {
  const dir = join(raiz, n)
  mkdirSync(join(dir, 'docs'), { recursive: true })
  if (n === 'Alfa') cpSync('docs', join(dir, 'docs'), { recursive: true, filter: soloTexto })
  else {
    cpSync('docs/05-arquitectura.md', join(dir, 'docs', '05-arquitectura.md'))
    writeFileSync(join(dir, 'docs', 'decisiones.md'), readFileSync('docs/decisiones.md', 'utf8').slice(0, 60_000))
    writeFileSync(join(dir, 'docs', 'estado.md'), estadoCon(n, n === 'Beta' ? PREGUNTAS : i % 4))
  }
  writeFileSync(join(dir, '.proyecto.json'), ficha(i))
}
for (let i = 0; i < NOMBRES.length; i += 8)
  await Promise.all(
    NOMBRES.slice(i, i + 8).map(async (n) => {
      await git(join(raiz, n), 'init', '-q')
      await git(join(raiz, n), 'add', '-A')
      await git(join(raiz, n), 'commit', '-q', '-m', 'muestra')
    }),
  )
writeFileSync(
  join(datos, 'config.json'),
  JSON.stringify({ version: 1, raiz, actualizacionApagada: NOMBRES.map((n) => join(raiz, n)) }),
)
anotar('proyectos', NOMBRES.length)

const env = {
  ...process.env,
  IRIDIUM_DATOS: datos,
  IRIDIUM_CLAUDE: join(base, '.claude'),
  IRIDIUM_MOTOR: 'falso',
  IRIDIUM_FALSO_PASO_MS: '2',
  IRIDIUM_REVISION: 'no',
  IRIDIUM_OCULTA: '1',
  IRIDIUM_NAVEGADOR: 'falso',
  IRIDIUM_ACTUALIZAR_SOLO: 'no',
  IRIDIUM_PADRE: String(process.pid),
} as Record<string, string>
delete env.ELECTRON_RUN_AS_NODE

async function abrir(): Promise<{ app: ElectronApplication; win: Page; ventana: number; grilla: number }> {
  const t0 = performance.now()
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.waitForSelector('#raiz > *, #root > *')
  const ventana = Math.round(performance.now() - t0)
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.waitForSelector('.grilla:not(.carga) .tarjeta', { timeout: 60_000 })
  return { app, win, ventana, grilla: Math.round(performance.now() - t0) }
}

// ── Contadores: los pedidos de la ventana (y lo que pesan), lo que manda el principal y lo que redibuja React ──
async function contarPedidos(app: ElectronApplication): Promise<void> {
  await app.evaluate(({ ipcMain, BrowserWindow }) => {
    const g = globalThis as unknown as { __c: { pedidos: Record<string, number[]>; avisos: Record<string, number[]> } }
    g.__c = { pedidos: {}, avisos: {} }
    const peso = (x: unknown) => {
      try {
        return JSON.stringify(x)?.length ?? 0
      } catch {
        return 0
      }
    }
    const sumar = (d: Record<string, number[]>, k: string, b: number, ms: number) => {
      const v = d[k] ?? [0, 0, 0]
      d[k] = [(v[0] ?? 0) + 1, (v[1] ?? 0) + b, (v[2] ?? 0) + ms]
    }
    const mapa = (ipcMain as unknown as { _invokeHandlers: Map<string, (...a: unknown[]) => unknown> })._invokeHandlers
    for (const [canal, f] of mapa)
      mapa.set(canal, async (...a) => {
        const t = performance.now()
        const r = await f(...a)
        sumar(g.__c.pedidos, canal, peso(r), performance.now() - t)
        return r
      })
    const wc = BrowserWindow.getAllWindows()[0]?.webContents
    if (wc) {
      const antes = wc.send.bind(wc)
      wc.send = (canal: string, ...a: unknown[]) => {
        sumar(g.__c.avisos, canal, peso(a), 0)
        return antes(canal, ...a)
      }
    }
  })
}
type Cuenta = { pedidos: Record<string, number[]>; avisos: Record<string, number[]> }
const pedidos = (app: ElectronApplication) =>
  app.evaluate(() => {
    const g = globalThis as unknown as { __c: Cuenta }
    const r = g.__c
    g.__c = { pedidos: {}, avisos: {} }
    return r
  })
/** Resumido: cuántos, KB y los cinco que más pesan. */
function corto(c: Cuenta) {
  const uno = (d: Record<string, number[]>) => ({
    n: Object.values(d).reduce((s, v) => s + (v[0] ?? 0), 0),
    kb: Math.round(Object.values(d).reduce((s, v) => s + (v[1] ?? 0), 0) / 1024),
    mas: Object.entries(d)
      .sort((a, b) => (b[1][1] ?? 0) - (a[1][1] ?? 0))
      .slice(0, 5)
      .map(([k, v]) => `${k} ×${v[0]} ${Math.round((v[1] ?? 0) / 1024)} KB ${Math.round(v[2] ?? 0)} ms`),
  })
  return { pedidos: uno(c.pedidos), avisos: uno(c.avisos) }
}

/** Con el gancho de React: cada dibujo suma los componentes que volvieron a correr. Hace más lenta la ventana. */
async function contarDibujos(win: Page): Promise<void> {
  await win.addInitScript(() => {
    type Fibra = { alternate: Fibra | null; child: Fibra | null; sibling: Fibra | null; flags: number; type: unknown }
    const w = window as unknown as { __d: { veces: number; n: Record<string, number> }; __REACT_DEVTOOLS_GLOBAL_HOOK__: unknown }
    w.__d = { veces: 0, n: {} }
    const nombre = (t: unknown): string | null => {
      if (typeof t === 'function') return t.name || 'anónimo'
      const m = t as { type?: unknown } | null
      return m && typeof m === 'object' && typeof m.type === 'function' ? nombre(m.type) : null
    }
    const mirar = (f: Fibra | null) => {
      for (let x = f; x; x = x.sibling) {
        const n = nombre(x.type)
        if (n && (!x.alternate || x.flags & 1)) w.__d.n[n] = (w.__d.n[n] ?? 0) + 1
        if (!x.alternate || x.child !== x.alternate.child) mirar(x.child)
      }
    }
    w.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true,
      renderers: new Map(),
      inject: () => 1,
      checkDCE: () => {},
      onScheduleFiberRoot: () => {},
      onPostCommitFiberRoot: () => {},
      onCommitFiberUnmount: () => {},
      onCommitFiberRoot: (_: number, r: { current: Fibra }) => {
        w.__d.veces++
        if (r.current.child !== r.current.alternate?.child) mirar(r.current.child)
      },
    }
  })
  await win.reload()
  // Al recargar, Iridium vuelve al proyecto que estaba abierto (D-060): de ahí, al inicio.
  await win.locator('#raiz > *').first().waitFor()
  await esperar(2500)
  await inicio(win)
}
const dibujos = (win: Page) =>
  win.evaluate(() => {
    const w = window as unknown as { __d: { veces: number; n: Record<string, number> } }
    const d = w.__d
    w.__d = { veces: 0, n: {} }
    const total = Object.values(d.n).reduce((a, b) => a + b, 0)
    return {
      veces: d.veces,
      componentes: total,
      mas: Object.entries(d.n)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([k, v]) => `${k} ${v}`),
    }
  })

/** Espera sin quedarse con el elemento: `waitForSelector` devuelve una referencia que retiene el DOM y parece una fuga. */
const ver = (win: Page, s: string) => win.locator(s).first().waitFor({ timeout: 60_000 })
const inicio = async (win: Page) => {
  await win.keyboard.press('Control+1')
  await ver(win, '.grilla .tarjeta')
}
const entrar = async (win: Page, n: string) => {
  await inicio(win)
  await win.locator('.tarjeta', { hasText: n }).first().click()
  await ver(win, '.trabajo.proyecto')
}
const boton = (win: Page, s: string) =>
  win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', { name: s, exact: false }).first()
/** Desde que se toca hasta que la ventana queda sin cambios en su contenido 150 ms (se descuentan). */
const hastaQuieta = (win: Page, f: () => Promise<unknown>) =>
  win
    .evaluate(() => {
      const w = window as unknown as { __q: Promise<number> }
      const t0 = performance.now()
      w.__q = new Promise((listo) => {
        let ultimo = t0
        const v = new MutationObserver(() => {
          ultimo = performance.now()
        })
        v.observe(document.body, { childList: true, subtree: true, characterData: true })
        const r = setInterval(() => {
          if (performance.now() - ultimo < 150 || ultimo === t0) {
            if (performance.now() - t0 < (ultimo === t0 ? 800 : 8000)) return
          }
          clearInterval(r)
          v.disconnect()
          listo(Math.round(ultimo - t0))
        }, 20)
      })
    })
    .then(f)
    .then(() => win.evaluate(() => (window as unknown as { __q: Promise<number> }).__q))

/** Por tecla: de que se aprieta a que la ventana se pinta. */
async function escribir(win: Page, campo: ReturnType<Page['locator']>, texto: string) {
  await campo.click()
  await win.evaluate(() => {
    const w = window as unknown as { __t: number[]; __oye?: boolean }
    w.__t = []
    if (w.__oye) return
    w.__oye = true
    document.addEventListener(
      'keydown',
      (e) => {
        const t = e.timeStamp
        requestAnimationFrame(() => setTimeout(() => w.__t.push(performance.now() - t)))
      },
      true,
    )
  })
  await campo.pressSequentially(texto, { delay: 40 })
  await esperar(300)
  const t = await win.evaluate(() => (window as unknown as { __t: number[] }).__t)
  return { mediana: Math.round(mediana(t)), peor: Math.round(Math.max(...t)) }
}
const memoria = async (app: ElectronApplication, win: Page) => {
  // Por proceso, lo privado (lo que de verdad ocupa cada uno), y el montón del principal después de juntar su basura.
  const { mb, porProceso, principalMB } = await app.evaluate(async ({ app }) => {
    const v8 = process.getBuiltinModule('node:v8')
    v8.setFlagsFromString('--expose-gc')
    process.getBuiltinModule('node:vm').runInNewContext('gc')()
    const l = app.getAppMetrics()
    const porProceso: Record<string, number> = {}
    for (const m of l) porProceso[m.type] = (porProceso[m.type] ?? 0) + Math.round((m.memory?.privateBytes ?? 0) / 1024)
    return {
      mb: Math.round(l.reduce((s, m) => s + (m.memory?.workingSetSize ?? 0), 0) / 1024),
      porProceso,
      principalMB: Math.round(process.memoryUsage().heapUsed / 1048576),
    }
  })
  const cdp = await win.context().newCDPSession(win)
  await cdp.send('HeapProfiler.collectGarbage')
  await cdp.send('Performance.enable')
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
  await cdp.detach()
  return { mb, porProceso, principalMB, ventanaMB: Math.round((m.JSHeapUsedSize ?? 0) / 1048576), nodos: m.Nodes, oyentes: m.JSEventListeners }
}

try {
  if (parte === 'arranque') {
    const ventana: number[] = []
    const grilla: number[] = []
    for (let i = 0; i < 6; i++) {
      const a = await abrir()
      ventana.push(a.ventana)
      grilla.push(a.grilla)
      await esperar(500)
      await a.app.close()
    }
    anotar('ventanaMs', { veces: ventana, mediana: mediana(ventana.slice(1)) })
    anotar('grillaMs', { veces: grilla, mediana: mediana(grilla.slice(1)) })
    const reg = readFileSync(join(datos, 'registros', `${new Date().toLocaleDateString('sv')}.log`), 'utf8')
    anotar('registro', reg.split('\n').filter((l) => /Arranque:/.test(l)).map((l) => l.trim()))
  } else {
    const { app, win } = await abrir()
    await esperar(3000)
    if (parte !== 'principal') await contarPedidos(app)
    if (parte === 'bandeja') {
      const veces: number[] = []
      for (let i = 0; i < 4; i++) {
        await inicio(win)
        veces.push(
          await hastaQuieta(win, async () => {
            await win.locator('.tarjeta', { hasText: 'Beta' }).first().click()
            await ver(win, '.preguntas')
          }),
        )
      }
      anotar('abrirMs', veces)
      anotar('nodos', await win.evaluate(() => document.querySelectorAll('.pendientes *').length))
      const nota = win.locator('.campo-otro').first()
      anotar('escribirMs', await escribir(win, nota, 'una respuesta escrita con ochenta preguntas'))
      await contarDibujos(win)
      await entrar(win, 'Beta')
      await ver(win, '.preguntas')
      await esperar(1500)
      await dibujos(win)
      await pedidos(app)
      await win.locator('.campo-otro').first().click()
      await win.keyboard.type('abcdefghij', { delay: 60 })
      await esperar(900)
      anotar('diezLetras', { dibujos: await dibujos(win), ...corto(await pedidos(app)) })
      // Otro proyecto cambia en el disco: ¿se relee esta Bandeja?
      for (let i = 0; i < 5; i++) {
        writeFileSync(join(raiz, 'Muestra 05', 'docs', 'estado.md'), estadoCon('Muestra 05', (i % 3) + 1))
        await esperar(2200)
      }
      anotar('otroProyectoCambia5', { dibujos: await dibujos(win), ...corto(await pedidos(app)) })
    } else if (parte === 'secciones') {
      await entrar(win, 'Alfa')
      await esperar(2500)
      const secciones = ['Frentes', 'Docs', 'Archivos', 'Git', 'Diseño', 'Ideas', 'Bandeja']
      for (const vuelta of ['primera', 'segunda', 'tercera']) {
        const r: Record<string, unknown> = {}
        for (const s of secciones) {
          if (!(await boton(win, s).count())) {
            r[s] = 'no está'
            continue
          }
          await pedidos(app)
          const ms = await hastaQuieta(win, () => boton(win, s).click())
          await esperar(300)
          r[s] = { ms, ...corto(await pedidos(app)).pedidos }
        }
        anotar(vuelta, r)
      }
    } else if (parte === 'conversacion') {
      await entrar(win, 'Muestra 01')
      const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
      const mandar = async (i: number) => {
        await campo.fill(`Mensaje ${i}: ${'texto de relleno '.repeat(i % 7 === 0 ? 40 : 3)}`)
        await campo.press('Enter')
        // Mira solo los últimos turnos y cada 50 ms: releer el hilo entero en cada cuadro cargaría la ventana por su cuenta.
        const listo = () =>
          win.evaluate((n) => {
            const t = document.querySelector('.hilo')?.getElementsByClassName('turno')
            const alguno = [1, 2, 3, 4].some((k) => t?.[t.length - k]?.textContent?.includes(`Mensaje ${n}:`))
            return alguno && !document.querySelector('.barra-proyectos .proy.elegido')?.textContent?.includes('Trabajando')
          }, i)
        const t0 = performance.now()
        while (!(await listo())) {
          if (performance.now() - t0 > 30_000) throw new Error(`el mensaje ${i} no terminó`)
          await esperar(50)
        }
      }
      // En qué funciones se va el tiempo de la ventana, con pocos turnos y con muchos.
      const cdp = await win.context().newCDPSession(win)
      await cdp.send('Profiler.enable')
      await cdp.send('Performance.enable')
      const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
      let i = 0
      for (const hasta of [10, 200]) {
        while (i < hasta) await mandar(++i)
        await esperar(500)
        const a = await m()
        await cdp.send('Profiler.start')
        for (let k = 0; k < 10; k++) await mandar(++i)
        const { profile } = await cdp.send('Profiler.stop')
        const b = await m()
        const nodos = new Map(profile.nodes.map((n) => [n.id, n]))
        const padre = new Map<number, number>()
        for (const n of profile.nodes) for (const h of n.children ?? []) padre.set(h, n.id)
        const propio: Record<string, number> = {}
        const total: Record<string, number> = {}
        profile.samples?.forEach((id, k) => {
          const ms = (profile.timeDeltas?.[k] ?? 0) / 10_000
          const nombre = (x: number) => {
            const f = nodos.get(x)?.callFrame
            return f ? `${f.functionName || 'anónima'}:${f.lineNumber + 1}` : '?'
          }
          propio[nombre(id)] = (propio[nombre(id)] ?? 0) + ms
          const vistas = new Set<string>()
          for (let x: number | undefined = id; x !== undefined; x = padre.get(x)) vistas.add(nombre(x))
          for (const v of vistas) total[v] = (total[v] ?? 0) + ms
        })
        const mas = (d: Record<string, number>, n: number) =>
          Object.entries(d).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => `${k} ${v.toFixed(1)}`)
        anotar(`con${hasta}`, {
          porMensajeMs: Math.round(((b.TaskDuration ?? 0) - (a.TaskDuration ?? 0)) * 100),
          scriptMs: Math.round(((b.ScriptDuration ?? 0) - (a.ScriptDuration ?? 0)) * 100),
          propio: mas(propio, 22),
          total: mas(total, 45),
        })
      }
    } else if (parte === 'disco') {
      await contarDibujos(win)
      await entrar(win, 'Alfa')
      for (const s of ['Frentes', 'Docs', 'Archivos', 'Git', 'Ideas', 'Diseño', 'Bandeja']) {
        if (await boton(win, s).count()) await boton(win, s).click()
        await esperar(900)
      }
      await esperar(2500)
      await dibujos(win)
      await pedidos(app)
      await esperar(15_000)
      anotar('quieta15s', { dibujos: await dibujos(win), ...corto(await pedidos(app)) })
      const doc = join(raiz, 'Alfa', 'docs', '10-operacion.md')
      const t = readFileSync(doc, 'utf8')
      for (let i = 0; i < 5; i++) {
        writeFileSync(doc, `${t}\nLínea ${i}.\n`)
        await esperar(2500)
      }
      anotar('esteCambia5', { dibujos: await dibujos(win), ...corto(await pedidos(app)) })
      const otro = join(raiz, 'Muestra 05', 'docs', 'estado.md')
      for (let i = 0; i < 5; i++) {
        writeFileSync(otro, estadoCon('Muestra 05', (i % 3) + 1))
        await esperar(2500)
      }
      anotar('otroCambia5', { dibujos: await dibujos(win), ...corto(await pedidos(app)) })
    } else if (parte === 'memoria') {
      const VUELTAS = Number(process.env.E163_VUELTAS ?? 450)
      const serie: unknown[] = [await memoria(app, win)]
      const lista = ['Alfa', 'Beta', 'Muestra 01', 'Muestra 02', 'Muestra 03']
      const secciones = ['Frentes', 'Docs', 'Archivos', 'Git', 'Bandeja']
      for (let i = 0; i < VUELTAS; i++) {
        await entrar(win, lista[i % lista.length] as string)
        await boton(win, secciones[Math.floor(i / lista.length) % secciones.length] as string).click()
        await esperar(90)
        if (i % (VUELTAS / 6) === VUELTAS / 6 - 1) serie.push(await memoria(app, win))
      }
      anotar('vueltas', VUELTAS)
      anotar('serie', serie)
      const [a, b] = [serie[2], serie.at(-1)] as { nodos: number }[]
      if (process.env.E163_MONTON && a && b && b.nodos > a.nodos * 1.4) {
        const cdp = await win.context().newCDPSession(win)
        const partes: string[] = []
        cdp.on('HeapProfiler.addHeapSnapshotChunk', (e: { chunk: string }) => partes.push(e.chunk))
        await cdp.send('HeapProfiler.takeHeapSnapshot')
        writeFileSync(process.env.E163_MONTON, partes.join(''))
      }
    } else if (parte === 'principal') {
      // Sin los contadores: dos fotos del montón del proceso principal, para comparar qué se fue juntando.
      const foto = (n: string) =>
        app.evaluate((_, archivo) => {
          process.getBuiltinModule('node:v8').writeHeapSnapshot(archivo)
          return Math.round(process.memoryUsage().heapUsed / 1048576)
        }, join(process.env.E163_FOTOS ?? tmpdir(), n))
      const lista = ['Alfa', 'Beta', 'Muestra 01', 'Muestra 02', 'Muestra 03']
      const secciones = ['Frentes', 'Docs', 'Archivos', 'Git', 'Bandeja']
      for (let i = 0; i < 125; i++) {
        await entrar(win, lista[i % lista.length] as string)
        await boton(win, secciones[Math.floor(i / lista.length) % secciones.length] as string).click()
        await esperar(90)
        if (i === 24) anotar('a25', await foto('principal-1.heapsnapshot'))
      }
      anotar('a125', await foto('principal-2.heapsnapshot'))
      await esperar(20_000)
      anotar('a125yQuieta', await foto('principal-3.heapsnapshot'))
    }
    await app.close()
  }
} catch (e) {
  resultado.error = String((e as Error).stack ?? e)
  console.error(resultado.error)
  process.exitCode = 1
} finally {
  await terminar()
  if (salida) writeFileSync(salida, `${JSON.stringify(resultado, null, 1)}\n`)
}
