// T-443: cuánto tarda y qué falla en la suite entera de Vitest, sola y con pruebas cortas al lado todo el tiempo.
// Uso: node tools/medir-al-lado.mjs sola|al-lado|app-sola|app-al-lado […]. Con `app-`, la larga son pruebas que abren la app
// (antes, `pnpm build`). Va con `correr` y `sola: true`: sin nada más al lado.
// Cada vuelta suma un renglón a test-results/al-lado.jsonl.
import { spawn } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { cpus, freemem } from 'node:os'

const CORTAS = ['tests/pl-biblioteca.test.ts', 'tests/pa16-encargos']
const DE_LA_APP = ['i2-conversar', 'fs3-tablero', 'en-paralelo', 'or2-bandeja']
const TOPE_MS = 20 * 60_000
mkdirSync('test-results', { recursive: true })

const abiertos = new Set()
function vitest(nombre, filtro) {
  const json = `test-results/al-lado-${nombre}.json`
  rmSync(json, { force: true })
  const desde = Date.now()
  const p = spawn(
    process.execPath,
    ['node_modules/vitest/vitest.mjs', 'run', ...filtro, '--reporter=json', `--outputFile=${json}`],
    { stdio: 'ignore', windowsHide: true },
  )
  abiertos.add(p)
  const fin = new Promise((listo) => {
    p.on('exit', (codigo) => {
      abiertos.delete(p)
      const r = { codigo, segundos: Math.round((Date.now() - desde) / 1000), total: 0, fallas: [] }
      try {
        const j = JSON.parse(readFileSync(json, 'utf8'))
        r.total = j.numTotalTests
        r.fallas = j.testResults.flatMap((a) => {
          const malas = a.assertionResults.filter((x) => x.status === 'failed')
          return malas.length
            ? malas.map((x) => `${x.fullName}: ${(x.failureMessages[0] ?? '').split('\n')[0]}`)
            : a.status === 'failed'
              ? [`${a.name}: ${(a.message ?? '').split('\n')[0]}`]
              : []
        })
      } catch (e) {
        r.fallas = [`sin resultado: ${e.message}`]
      }
      listo(r)
    })
  })
  return { p, fin }
}

/** Las que abren la app, con Playwright. */
function playwright(filtro) {
  const json = 'test-results/al-lado-app.json'
  rmSync(json, { force: true })
  const desde = Date.now()
  const p = spawn(
    process.execPath,
    [
      'node_modules/@playwright/test/cli.js',
      'test',
      ...filtro,
      '--reporter=json',
      '--output=test-results/al-lado-app',
    ],
    { stdio: 'ignore', windowsHide: true, env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: json } },
  )
  abiertos.add(p)
  const fin = new Promise((listo) => {
    p.on('exit', (codigo) => {
      abiertos.delete(p)
      const r = { codigo, segundos: Math.round((Date.now() - desde) / 1000), total: 0, fallas: [] }
      const mirar = (s) => {
        for (const x of s.specs ?? []) {
          r.total++
          const error = x.tests[0]?.results.at(-1)?.error?.message ?? ''
          if (!x.ok) r.fallas.push(`${s.file} › ${x.title}: ${error.split('\n')[0]}`)
        }
        for (const x of s.suites ?? []) mirar(x)
      }
      try {
        for (const s of JSON.parse(readFileSync(json, 'utf8')).suites) mirar(s)
      } catch (e) {
        r.fallas = [`sin resultado: ${e.message}`]
      }
      listo(r)
    })
  })
  return { p, fin }
}

const uso = () =>
  cpus().reduce(
    (a, c) => {
      const t = Object.values(c.times).reduce((x, y) => x + y, 0)
      return [a[0] + t - c.times.idle, a[1] + t]
    },
    [0, 0],
  )

// Lo que otros corren sin pasar por `correr` (otra IA que prueba o arma la app) también carga la PC y no lo frena `sola`:
// se mira cada 15 s y queda anotado, para saber qué vueltas se pueden comparar.
function mirarAjenos() {
  const mirar = `while ($true) {
    $t = Get-CimInstance Win32_Process
    $padre = @{}; foreach ($p in $t) { $padre[[int]$p.ProcessId] = [int]$p.ParentProcessId }
    $n = 0
    foreach ($p in $t) {
      if ($p.CommandLine -notmatch 'vitest.mjs|playwright|electron-vite|probar.mjs|UnrealEditor|UnrealBuildTool' -or $p.ProcessId -eq $PID) { continue }
      $x = [int]$p.ProcessId; $i = 0
      while ($x -and $x -ne ${process.pid} -and $i++ -lt 20) { $x = $padre[$x] }
      if ($x -ne ${process.pid}) { $n++ }
    }
    [Console]::Out.WriteLine($n); Start-Sleep 15 }`
  const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', mirar], {
    stdio: ['ignore', 'pipe', 'ignore'],
    windowsHide: true,
  })
  abiertos.add(p)
  const veces = []
  p.stdout.on('data', (b) => veces.push(...String(b).trim().split(/\s+/).map(Number)))
  return () => {
    p.kill()
    abiertos.delete(p)
    return veces.length ? Math.round((100 * veces.filter((n) => n > 0).length) / veces.length) : null
  }
}

const tope = setTimeout(
  () => {
    for (const p of abiertos) p.kill()
    console.log('Se pasó del tope: cortado')
    process.exit(1)
  },
  TOPE_MS * Math.max(1, process.argv.length - 2),
)

for (const modo of process.argv.slice(2)) {
  console.log(`${new Date().toLocaleTimeString()} empieza: ${modo}`)
  const ajenos = mirarAjenos()
  const larga = modo.startsWith('app-') ? playwright(DE_LA_APP) : vitest('larga', [])
  let corre = true
  let libre = freemem()
  const antes = uso()
  const reloj = setInterval(() => {
    libre = Math.min(libre, freemem())
  }, 2000)
  const cortas = []
  const alLado = (async () => {
    for (let i = 0; modo.endsWith('al-lado') && corre; i++) {
      const filtro = CORTAS[i % CORTAS.length]
      const c = vitest('corta', [filtro])
      const r = await c.fin
      // La que quedó cuando la larga ya terminó no estuvo toda al lado, pero sus fallas cuentan igual.
      cortas.push({ filtro, ...r })
      console.log(`  corta ${filtro}: ${r.segundos} s, ${r.fallas.length} fallas`)
    }
  })()
  const r = await larga.fin
  corre = false
  clearInterval(reloj)
  const ahora = uso()
  const conAjenos = ajenos()
  await alLado
  const fila = {
    modo,
    cuando: new Date().toISOString(),
    larga: r,
    cortas,
    procesador: Math.round((100 * (ahora[0] - antes[0])) / (ahora[1] - antes[1])),
    conAjenos,
    libreMinimoGB: Math.round(libre / 1e8) / 10,
  }
  appendFileSync('test-results/al-lado.jsonl', `${JSON.stringify(fila)}\n`)
  console.log(
    `  larga: ${r.segundos} s, ${r.total} pruebas, ${r.fallas.length} fallas; procesador ${fila.procesador} %, memoria libre mínima ${fila.libreMinimoGB} GB; con otros corriendo por fuera, ${conAjenos} % del tiempo`,
  )
  for (const f of r.fallas) console.log(`    ${f}`)
}
clearTimeout(tope)
