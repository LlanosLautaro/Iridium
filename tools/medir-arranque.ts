// T-187: en qué se va el arranque. Abre la app (la de `pnpm build`) escondida sobre una copia de la carpeta de
// proyectos, con los ajustes y las conversaciones de una carpeta de datos (se copian, con las rutas cambiadas a la
// copia; el avance solo, el arranque y la actualización automática, apagados), y graba el perfil del proceso principal
// (IRIDIUM_PERFIL). Dice cuándo se ve cada cosa, cuánto tardó cada pedido de la ventana y dónde se fue el procesador.
// No toca los proyectos reales ni gasta: motor falso, salvo con --motor-real (verifica Claude Code, sin mandar nada).
// Uso: node --experimental-strip-types tools/medir-arranque.ts <copia de proyectos> [--datos <carpeta de datos>]
//        [--de <carpeta de proyectos real, la de las rutas de esos datos>] [--seg 25] [--motor-real] [--inicio]
// (--inicio: sin volver al proyecto que estaba abierto). Deja todo en tools/salida/arranque/.
import { existsSync, readdirSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'

const args = process.argv.slice(2)
const opcion = (nombre: string) => {
  const i = args.indexOf(nombre)
  return i >= 0 ? args[i + 1] : undefined
}
const copia = args[0]
if (!copia || copia.startsWith('--')) throw new Error('Falta la copia de la carpeta de proyectos.')
const datosReales = opcion('--datos')
const de = opcion('--de')
const seg = Number(opcion('--seg')) || 25
// Lo más que espera son dos veces esos segundos: ver cada cosa y que la app deje el perfil.
conTope(2 * (1 + (2 * seg) / 60))
const salida = join('tools', 'salida', 'arranque')
await mkdir(salida, { recursive: true })
const perfil = join(process.cwd(), salida, 'principal.cpuprofile')
await rm(perfil, { force: true })
await rm(`${perfil}.canales.json`, { force: true })

const datos = await mkdtemp(join(tmpdir(), 'iridium-arranque-datos-'))
/** El texto de un archivo de datos con las rutas de la carpeta real cambiadas a las de la copia (como van en JSON). */
const conRutasDeLaCopia = (texto: string) => {
  if (!de) return texto
  const enJson = (r: string) => JSON.stringify(r).slice(1, -1)
  return texto.split(enJson(de)).join(enJson(copia))
}
const proyectos = readdirSync(copia, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
  .map((e) => join(copia, e.name))
let config: Record<string, unknown> = { version: 1 }
if (datosReales) {
  config = JSON.parse(conRutasDeLaCopia(await readFile(join(datosReales, 'config.json'), 'utf8')))
  for (const nombre of ['sesiones.json', 'lista-recordada.json', 'escritos.json', 'borradores.json']) {
    const origen = join(datosReales, nombre)
    if (existsSync(origen))
      await writeFile(join(datos, nombre), conRutasDeLaCopia(await readFile(origen, 'utf8')))
  }
}
// Nada que trabaje solo sobre la copia: ni el avance, ni el arranque, ni los armados.
delete config.avanceSolo
delete config.arranque
delete config.carpetaIridium
if (args.includes('--inicio')) config.abierto = null
await writeFile(
  join(datos, 'config.json'),
  JSON.stringify({ ...config, raiz: copia, actualizacionApagada: proyectos, abrirDeFondo: null }),
)

const env = {
  ...process.env,
  IRIDIUM_DATOS: datos,
  IRIDIUM_REVISION: 'no',
  IRIDIUM_OCULTA: '1',
  IRIDIUM_PERFIL: perfil,
  IRIDIUM_PERFIL_SEG: String(seg),
  ...(args.includes('--motor-real') ? {} : { IRIDIUM_MOTOR: 'falso' }),
} as Record<string, string>
delete env.ELECTRON_RUN_AS_NODE

const terminar = alTerminar(() => rm(datos, { recursive: true, force: true, maxRetries: 5 }).catch(() => {}))
try {
  enPaso('abrir Iridium y ver cada cosa')
  const t0 = Date.now()
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  const hitos: Record<string, number | null> = { ventana: Date.now() - t0 }
  const esperar = async (nombre: string, selector: string) => {
    hitos[nombre] = await win
      .waitForSelector(selector, { timeout: seg * 1000 })
      .then(() => Date.now() - t0)
      .catch(() => null)
  }
  // Lo que se ve a los 3 s de lanzar, para mirarlo.
  const foto = (async () => {
    await new Promise((r) => setTimeout(r, Math.max(0, 3000 - (Date.now() - t0))))
    await win.screenshot({ path: join(salida, 'a-los-3-s.png') }).catch(() => {})
  })()
  await Promise.all([
    foto,
    esperar('algo dibujado', '#raiz > *, #root > *, body > div > *'),
    esperar('pestañas o tarjetas (lo recordado)', '.grilla .tarjeta, .barra-proyectos .proy'),
    esperar('proyecto abierto', 'main.proyecto .zona-principal'),
    esperar('conversación del proyecto', 'main.proyecto .chat textarea'),
    esperar('sección del proyecto con algo', 'main.proyecto .seccion-vista:not([hidden]) > * > *'),
  ])
  console.log('Cuándo se vio (ms desde lanzar):')
  for (const [nombre, ms] of Object.entries(hitos))
    console.log(`  ${String(ms ?? '—').padStart(6)}  ${nombre}`)

  // Se espera a que la app deje el perfil.
  enPaso('esperar el perfil')
  const fin = Date.now() + (seg + 10) * 1000
  while (!existsSync(perfil) && Date.now() < fin) await new Promise((r) => setTimeout(r, 500))
  await new Promise((r) => setTimeout(r, 500))
} finally {
  await terminar()
}

// Los pedidos de la ventana: los que más tardaron y cuándo llegaron.
interface Pedido {
  canal: string
  a: number
  ms: number | null
}
const pedidos = JSON.parse(await readFile(`${perfil}.canales.json`, 'utf8').catch(() => '[]')) as Pedido[]
console.log(`\nPedidos de la ventana: ${pedidos.length}. Los 25 que más tardaron (llegó a · tardó · canal):`)
for (const p of [...pedidos].sort((a, b) => (b.ms ?? 1e9) - (a.ms ?? 1e9)).slice(0, 25))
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

// El perfil: el procesador por función (propio) y por segundo.
interface Nodo {
  id: number
  callFrame: { functionName: string; url: string; lineNumber: number }
  children?: number[]
}
const p = JSON.parse(await readFile(perfil, 'utf8')) as {
  nodes: Nodo[]
  samples: number[]
  timeDeltas: number[]
  startTime: number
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
console.log(`\nTotal por función de la app (con lo que llama):\n${tabla(total, 45)}`)
