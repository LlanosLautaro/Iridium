// T-187: el arranque de la app instalada con los datos y los proyectos reales. Abre el Iridium instalado, escondido,
// con una copia de la carpeta de datos (los ajustes, las conversaciones, la lista recordada, lo escrito) y la carpeta
// de proyectos de verdad, y graba el perfil del proceso principal (IRIDIUM_PERFIL). Dice cuándo se vio cada cosa,
// cuánto tardó cada pedido de la ventana, dónde se fue el procesador y cuán cargada estaba la PC mientras.
// No cambia los proyectos: en la copia de los datos van apagados el avance solo, el arranque, la actualización
// automática de las apps y la sincronización sola (solo trae de GitHub, no junta ni sube); sin las copias de En
// paralelo, sin publicar y sin buscar versiones nuevas. Claude Code se verifica de verdad, sin mandar nada
// (--motor-falso para no abrirlo). Al terminar cierra esa app a la fuerza: nunca queda corriendo desde la carpeta
// instalada (trabaría la actualización).
// Uso: node --experimental-strip-types tools/medir-instalada.ts [--exe <Iridium.exe>] [--datos <carpeta de datos>]
//        [--seg 50] [--motor-falso] [--inicio] [--nombre <carpeta de salida>]
// (--inicio: sin volver al proyecto que estaba abierto). Deja todo en tools/salida/instalada/<nombre>/.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { cpus, homedir, tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'

const args = process.argv.slice(2)
const opcion = (nombre: string) => {
  const i = args.indexOf(nombre)
  return i >= 0 ? args[i + 1] : undefined
}
const local = process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local')
const exe = opcion('--exe') ?? join(local, 'Programs', 'iridium', 'Iridium.exe')
if (!existsSync(exe)) throw new Error(`No está la app instalada: ${exe}`)
if (exe.split(sep).includes('release'))
  throw new Error('No con la app de release/: traba la actualización (docs/herramientas-ia.md).')
const datosReales =
  opcion('--datos') ??
  join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'), 'Centro de Desarrollo')
const seg = Number(opcion('--seg')) || 50
// Ver cada cosa y esperar el perfil, los mismos segundos cada uno; lo demás, minuto y medio.
conTope(2 * (1.5 + (2 * seg) / 60))
const salida = join(process.cwd(), 'tools', 'salida', 'instalada', opcion('--nombre') ?? 'ultima')
await rm(salida, { recursive: true, force: true })
await mkdir(salida, { recursive: true })
const perfil = join(salida, 'principal.cpuprofile')

// La copia de los datos: los .json sueltos, menos los que harían trabajar a la app sobre lo de verdad.
const FUERA = new Set(['codigo.json', 'copias.json', 'publicar.json', 'revision.json', 'celular.json'])
const datos = await mkdtemp(join(tmpdir(), 'iridium-instalada-datos-'))
for (const e of readdirSync(datosReales, { withFileTypes: true }))
  if (e.isFile() && e.name.endsWith('.json') && !FUERA.has(e.name) && !e.name.startsWith('celular'))
    await copyFile(join(datosReales, e.name), join(datos, e.name))
const terminar = alTerminar(() =>
  rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(() => {}),
)
const config = JSON.parse(await readFile(join(datos, 'config.json'), 'utf8')) as Record<string, unknown>
const raiz = String(config.raiz)
const proyectos = readdirSync(raiz, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
  .map((e) => join(raiz, e.name))
delete config.avanceSolo
delete config.arranque
if (args.includes('--inicio')) config.abierto = null
await writeFile(
  join(datos, 'config.json'),
  JSON.stringify({
    ...config,
    actualizacionApagada: proyectos,
    sincroniaApagada: proyectos,
    abrirDeFondo: null,
  }),
)

const env = {
  ...process.env,
  IRIDIUM_DATOS: datos,
  IRIDIUM_REVISION: 'no',
  IRIDIUM_OCULTA: '1',
  IRIDIUM_PUBLICAR: 'no',
  // Una dirección donde no hay nadie: esta copia nunca baja ni pone una versión nueva.
  IRIDIUM_ACTUALIZAR_DESDE: 'http://127.0.0.1:9',
  IRIDIUM_PERFIL: perfil,
  IRIDIUM_PERFIL_SEG: String(seg),
  ...(args.includes('--motor-falso') ? { IRIDIUM_MOTOR: 'falso' } : {}),
} as Record<string, string>
delete env.ELECTRON_RUN_AS_NODE

// La carga de la PC mientras se mide: el procesador ocupado, segundo a segundo (con otras IA trabajando, sube).
const tiempos = () => {
  let ocupado = 0
  let total = 0
  for (const c of cpus()) {
    const t = c.times
    ocupado += t.user + t.sys
    total += t.user + t.sys + t.idle + t.irq
  }
  return { ocupado, total }
}
const carga: number[] = []
let antes = tiempos()
const midiendo = setInterval(() => {
  const ahora = tiempos()
  carga.push(Math.round((100 * (ahora.ocupado - antes.ocupado)) / Math.max(1, ahora.total - antes.total)))
  antes = ahora
}, 1000)
const corriendo = (nombre: string) => {
  try {
    return execFileSync('tasklist', ['/FI', `IMAGENAME eq ${nombre}`, '/FO', 'CSV', '/NH'], {
      encoding: 'utf8',
    })
      .split('\n')
      .filter((l) => l.toLowerCase().includes(nombre.toLowerCase())).length
  } catch {
    return 0
  }
}
console.log(
  `La PC al empezar: ${cpus().length} núcleos; corriendo: claude.exe ×${corriendo('claude.exe')}, node.exe ×${corriendo('node.exe')}, git.exe ×${corriendo('git.exe')}, Iridium.exe ×${corriendo('Iridium.exe')}`,
)

// Quién gasta el procesador: los segundos de procesador de cada programa, antes de lanzar, a los 15 s y al final.
const usoPorPrograma = (): Map<string, number> => {
  const m = new Map<string, number>()
  try {
    const texto = execFileSync(
      'powershell',
      ['-NoProfile', '-Command', 'Get-Process | ForEach-Object { $_.Name + "|" + $_.Id + "|" + $_.CPU }'],
      { encoding: 'utf8' },
    )
    for (const l of texto.split('\n')) {
      const [nombre, id, cpu] = l.trim().split('|')
      if (nombre && id) m.set(`${nombre}|${id}`, Number((cpu ?? '0').replace(',', '.')) || 0)
    }
  } catch {
    // Sin la cuenta por programa.
  }
  return m
}
/** Lo que gastó cada programa entre dos cuentas (los procesos nuevos cuentan enteros; los que ya cerraron, no). */
const gastado = (antes: Map<string, number>, despues: Map<string, number>, s: number): string => {
  const porNombre = new Map<string, number>()
  for (const [clave, cpu] of despues) {
    const nombre = clave.split('|')[0] ?? ''
    porNombre.set(nombre, (porNombre.get(nombre) ?? 0) + cpu - (antes.get(clave) ?? 0))
  }
  return [...porNombre]
    .filter(([, v]) => v >= 0.5)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 10)
    .map(([n, v]) => `${n} ${v.toFixed(1)} s (${Math.round((100 * v) / s / cpus().length)} %)`)
    .join(', ')
}
// Cómo estaba la PC antes de lanzar: 6 s sin el Iridium de la medición.
enPaso('mirar la PC antes de lanzar')
const usoAntes = usoPorPrograma()
await new Promise((r) => setTimeout(r, 6000))
const usoAlLanzar = usoPorPrograma()
console.log(
  `Antes de lanzar, 6 s: procesador de la PC ${carga.join(' ')} %; lo gastaron: ${gastado(usoAntes, usoAlLanzar, 6)}`,
)
carga.length = 0
let usoALos15: Map<string, number> | null = null
setTimeout(() => {
  usoALos15 = usoPorPrograma()
}, 15_000).unref()
let usoAlFinal = new Map<string, number>()
let segTotal = 1

enPaso('abrir Iridium y ver cada cosa')
const t0 = Date.now()
// --sin-instalar: la de `pnpm build` de este repo (para probar un cambio antes de que llegue a la instalada).
const app = await electron.launch(
  args.includes('--sin-instalar')
    ? { args: ['.'], env, timeout: 120_000 }
    : { executablePath: exe, env, timeout: 120_000 },
)
const pid = app.process().pid
const cerrarALaFuerza = () => {
  if (!pid) return
  try {
    execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
  } catch {
    // Ya no estaba.
  }
}
process.on('exit', cerrarALaFuerza)
try {
  const win = await app.firstWindow({ timeout: 120_000 })
  const hitos: Record<string, number | null> = { ventana: Date.now() - t0 }
  const esperar = async (nombre: string, selector: string) => {
    hitos[nombre] = await win
      .waitForSelector(selector, { timeout: seg * 1000 })
      .then(() => Date.now() - t0)
      .catch(() => null)
  }
  const fotos = (async () => {
    for (const s of [3, 8, 15, 30]) {
      await new Promise((r) => setTimeout(r, Math.max(0, s * 1000 - (Date.now() - t0))))
      await win.screenshot({ path: join(salida, `a-los-${s}-s.png`) }).catch(() => {})
    }
  })()
  await Promise.all([
    fotos,
    esperar('algo dibujado', '#raiz > *, #root > *, body > div > *'),
    esperar('pestañas o tarjetas (lo recordado)', '.grilla .tarjeta, .barra-proyectos .proy'),
    esperar('proyecto abierto', 'main.proyecto .zona-principal'),
    esperar('el cuadro para escribirle a la IA', 'main.proyecto .chat textarea'),
    esperar('la conversación con sus mensajes', 'main.proyecto .chat .hilo .turno'),
    esperar('sección del proyecto con algo', 'main.proyecto .seccion-vista:not([hidden]) > * > *'),
    esperar('preguntas de la Bandeja', '.preguntas > *'),
  ])
  console.log('\nCuándo se vio (ms desde lanzar):')
  for (const [nombre, ms] of Object.entries(hitos))
    console.log(`  ${String(ms ?? '—').padStart(6)}  ${nombre}`)

  // Se espera a que la app deje el perfil.
  enPaso('esperar el perfil')
  const fin = Date.now() + (seg + 15) * 1000
  while (!existsSync(perfil) && Date.now() < fin) await new Promise((r) => setTimeout(r, 500))
  await new Promise((r) => setTimeout(r, 500))
  // El registro de esa app: sus líneas «Arranque:» y lo que haya fallado.
  const registros = join(datos, 'registros')
  for (const e of existsSync(registros) ? readdirSync(registros) : [])
    if (e.endsWith('.log') && !e.startsWith('ventanita'))
      await copyFile(join(registros, e), join(salida, 'registro.log')).catch(() => {})
} finally {
  clearInterval(midiendo)
  usoAlFinal = usoPorPrograma()
  segTotal = Math.max(1, Math.round((Date.now() - t0) / 1000))
  await terminar()
  cerrarALaFuerza()
}

console.log(`\nProcesador de toda la PC, por segundo desde lanzar (%): ${carga.join(' ')}`)
if (usoALos15) console.log(`Los primeros 15 s lo gastaron: ${gastado(usoAlLanzar, usoALos15, 15)}`)
console.log(`Toda la medición (${segTotal} s) lo gastaron: ${gastado(usoAlLanzar, usoAlFinal, segTotal)}`)
const registro = await readFile(join(salida, 'registro.log'), 'utf8').catch(() => '')
console.log('\nEl registro de esa app:')
console.log(
  registro
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => `  ${l.slice(0, 260)}`)
    .join('\n'),
)

// Los pedidos de la ventana: los que más tardaron y cuándo llegaron.
interface Pedido {
  canal: string
  a: number
  ms: number | null
}
const pedidos = JSON.parse(await readFile(`${perfil}.canales.json`, 'utf8').catch(() => '[]')) as Pedido[]
console.log(`\nPedidos de la ventana: ${pedidos.length}. Los 40 que más tardaron (llegó a · tardó · canal):`)
for (const p of [...pedidos].sort((a, b) => (b.ms ?? 1e9) - (a.ms ?? 1e9)).slice(0, 40))
  console.log(`  ${String(p.a).padStart(6)} · ${String(p.ms ?? 'sin contestar').padStart(6)} · ${p.canal}`)
const porCanal = new Map<string, number>()
for (const p of pedidos) porCanal.set(p.canal, (porCanal.get(p.canal) ?? 0) + 1)
console.log(
  `Los más repetidos: ${[...porCanal]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([c, n]) => `${c} ×${n}`)
    .join(', ')}`,
)

// Lo que el proceso principal esperó sin gastar procesador (si la app medida ya lo anota).
interface Espera {
  que: string
  dato: string
  a: number
  ms: number | null
}
const esperas = JSON.parse(await readFile(`${perfil}.esperas.json`, 'utf8').catch(() => 'null')) as {
  programas: Espera[]
  disco: Espera[]
  discoPorSegundo: number[]
  filaPorSegundo: number[]
} | null
if (!esperas) console.log('\nEsta versión de la app todavía no anota lo que espera (disco y programas).')
else {
  const fila = (a: number[]) => Array.from(a, (x) => Math.round(x ?? 0)).join(' ')
  const renglon = (e: Espera) =>
    `  ${String(e.a).padStart(6)} · ${String(e.ms ?? 'sin terminar').padStart(6)} · ${e.que} ${e.dato}`
  console.log(
    `\nLa fila del disco, lo más que tardó una consulta mínima en cada segundo (ms): ${fila(esperas.filaPorSegundo)}`,
  )
  console.log(`Operaciones del disco que empezaron en cada segundo: ${fila(esperas.discoPorSegundo)}`)
  console.log(`\nProgramas que lanzó: ${esperas.programas.length} (empezó a · duró · cuál), por orden:`)
  for (const e of esperas.programas.slice(0, 150)) console.log(renglon(e))
  const porSeg: number[] = []
  for (const e of esperas.programas)
    for (let s = Math.floor(e.a / 1000); s <= Math.floor((e.a + (e.ms ?? seg * 1000)) / 1000) && s < seg; s++)
      porSeg[s] = (porSeg[s] ?? 0) + 1
  console.log(`Programas corriendo a la vez en cada segundo: ${fila(porSeg)}`)
  console.log(
    `\nLecturas y escrituras del disco de 100 ms o más: ${esperas.disco.length}. Las 40 más largas:`,
  )
  for (const e of [...esperas.disco].sort((x, y) => (y.ms ?? 0) - (x.ms ?? 0)).slice(0, 40))
    console.log(renglon(e))
}

// El perfil: el procesador por función (propio) y por segundo.
interface Nodo {
  id: number
  callFrame: { functionName: string; url: string; lineNumber: number }
  children?: number[]
}
if (!existsSync(perfil)) {
  console.log('\nLa app no dejó el perfil del proceso principal.')
  process.exit(1)
}
const p = JSON.parse(await readFile(perfil, 'utf8')) as {
  nodes: Nodo[]
  samples: number[]
  timeDeltas: number[]
}
const nodos = new Map(p.nodes.map((n) => [n.id, n]))
const padre = new Map<number, number>()
for (const n of p.nodes) for (const h of n.children ?? []) padre.set(h, n.id)
const nombreDe = (n: Nodo) =>
  `${n.callFrame.functionName || '(anónima)'} ${n.callFrame.url.replace(/^.*[\\/](out|node_modules)[\\/]/, '$1/')}:${n.callFrame.lineNumber + 1}`
const propio = new Map<string, number>()
const total = new Map<string, number>()
const porSegundo: number[] = []
let t = 0
let ocupado = 0
for (let i = 0; i < p.samples.length; i++) {
  const dt = (p.timeDeltas[i] ?? 0) / 1000
  t += dt
  const n = nodos.get(p.samples[i] ?? -1)
  if (!n) continue
  const nombre = n.callFrame.functionName
  if (nombre === '(idle)' || nombre === '(program)') continue
  ocupado += dt
  const s = Math.floor(t / 1000)
  porSegundo[s] = (porSegundo[s] ?? 0) + dt
  propio.set(nombreDe(n), (propio.get(nombreDe(n)) ?? 0) + dt)
  // El total de cada función de la app en la pila (una vez por muestra).
  const vistas = new Set<string>()
  for (let id: number | undefined = n.id; id !== undefined; id = padre.get(id)) {
    const m = nodos.get(id)
    if (!m?.callFrame.url.includes('out')) continue
    const clave = nombreDe(m)
    if (vistas.has(clave)) continue
    vistas.add(clave)
    total.set(clave, (total.get(clave) ?? 0) + dt)
  }
}
console.log(`\nProceso principal: ${Math.round(ocupado)} ms ocupado de ${Math.round(t)} ms grabados.`)
console.log(`Ocupado por segundo (ms): ${Array.from(porSegundo, (x) => Math.round(x ?? 0)).join(' ')}`)
const tabla = (m: Map<string, number>, n: number) =>
  [...m]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k, v]) => `  ${String(Math.round(v)).padStart(6)} ms  ${k}`)
    .join('\n')
console.log(`\nPropio (dónde se queda):\n${tabla(propio, 30)}`)
console.log(`\nTotal por función de la app (con lo que llama):\n${tabla(total, 60)}`)
