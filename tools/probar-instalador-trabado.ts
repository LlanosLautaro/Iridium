// T-275: el instalador escondido (/S) no se queda esperando un cartel cuando Windows no suelta un archivo de la versión
// de antes. Con instaladores de verdad, pero de una app mínima (no los minutos de `probar-instalador.ts`) y con otra
// identidad: otra carpeta, otra entrada en «Aplicaciones instaladas» y sin accesos directos. Dos casos a la vez:
//   - sin el arreglo (`build/instalador.nsh`), queda el cartel esperando: la prueba reproduce la falla;
//   - con el arreglo y la ventanita: el primer intento termina con 2 y deja entera la versión de antes; cuando el
//     archivo se suelta, el reintento de la ventanita pone la nueva.
// Al final desinstala y borra todo. Uso: node --experimental-strip-types tools/probar-instalador-trabado.ts
import { type ChildProcess, spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { lanzarVentana } from '../src/main/infra/ventana-actualizando.ts'
import { alTerminar, anotarProceso, conTope, enPaso } from './guion.ts'
import { armarInstalador } from './instalador.ts'

conTope(12)
const raiz = join(import.meta.dirname, '..')
const LOCAL = process.env.LOCALAPPDATA ?? tmpdir()
// La ruta larga: en un nombre corto (LAUTAR~1) el instalador no reconoce su carpeta.
const trabajo = await mkdtemp(join(LOCAL, 'Temp', 'iridium-trabado-'))
const POWERSHELL = join(
  process.env.SystemRoot ?? 'C:\\Windows',
  'System32/WindowsPowerShell/v1.0/powershell.exe',
)
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const desde = Date.now()
const paso = (t: string) => {
  enPaso(`después de «${t}»`, { callado: true })
  console.log(`${((Date.now() - desde) / 1000).toFixed(0).padStart(3)} s  ${t}`)
}
const fallas: string[] = []
function comprobar(que: string, bien: boolean, visto: unknown) {
  paso(`${bien ? 'bien ' : 'FALLA'} ${que} (${JSON.stringify(visto)})`)
  if (!bien) fallas.push(que)
}

/** Cada caso es otra app para Windows: así van a la vez sin pisarse. */
interface Caso {
  nombre: string
  arreglo: boolean
  instalada: string
}
const caso = (id: string, arreglo: boolean): Caso => ({
  nombre: `iridium-prueba-${id}`,
  arreglo,
  instalada: join(trabajo, id, 'instalada'),
})

/** Una app mínima: un programa de Windows con el nombre de Iridium y un archivo que dice su versión. */
async function armar(c: Caso, version: string): Promise<string> {
  const carpeta = join(trabajo, c.nombre, version)
  const app = join(carpeta, 'minima')
  await mkdir(join(app, 'resources'), { recursive: true })
  // `where.exe`: chico y termina enseguida si algo lo abre.
  await copyFile(
    join(process.env.SystemRoot ?? 'C:\\Windows', 'System32/where.exe'),
    join(app, 'Iridium.exe'),
  )
  await writeFile(join(app, 'version.txt'), version)
  await writeFile(join(app, 'en-uso.txt'), version)
  const vacio = join(trabajo, 'vacio.nsh')
  await writeFile(vacio, '; sin el arreglo\n')
  const i = await armarInstalador({
    app,
    trabajo: carpeta,
    repo: 'prueba/iridium',
    commit: 'prueba',
    mensaje: version,
    nombre: c.nombre,
    version,
    config: [
      `-c.appId=com.lautaro.${c.nombre}`,
      '-c.nsis.createDesktopShortcut=false',
      '-c.nsis.createStartMenuShortcut=false',
      '-c.nsis.runAfterFinish=false',
      ...(c.arreglo ? [] : [`-c.nsis.include=${vacio}`]),
    ],
  })
  return i.exe
}

/** Un programa de afuera con un archivo de la app abierto sin compartir, como lo dejaría un antivirus. */
async function trabar(c: Caso): Promise<ChildProcess> {
  const p = spawn(
    POWERSHELL,
    [
      '-NoProfile',
      '-Command',
      `$f=[IO.File]::Open('${join(c.instalada, 'en-uso.txt')}','Open','Read','None'); 'ok'; Start-Sleep 300`,
    ],
    { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true },
  )
  anotarProceso(p)
  await new Promise((r) => p.stdout?.once('data', r))
  return p
}
async function soltar(p: ChildProcess) {
  const salio = new Promise((r) => p.once('exit', r))
  p.kill()
  await salio
}

const lanzar = (exe: string, args: string[] = []) =>
  anotarProceso(spawn(exe, ['--updated', '/S', ...args], { stdio: 'ignore', windowsHide: true }))

/** Corre el instalador escondido; `null` si a los `ms` sigue sin terminar (y lo corta). */
async function correr(exe: string, ms: number, args: string[] = []): Promise<number | null> {
  const p = lanzar(exe, args)
  const codigo = new Promise<number | null>((r) => p.once('exit', (c) => r(c)))
  const r = await Promise.race([codigo, esperar(ms).then(() => 'sigue' as const)])
  if (r !== 'sigue') return r
  p.kill()
  await codigo
  return null
}
const version = (c: Caso) => readFile(join(c.instalada, 'version.txt'), 'utf8').catch(() => 'no está')

async function instalarLaPrimera(c: Caso, exe: string) {
  const r = await correr(exe, 60_000, [`/D=${c.instalada}`])
  if (r !== 0 || (await version(c)) !== '1.0.1')
    throw new Error(`${c.nombre}: la 1.0.1 no se instaló (${r}).`)
}

/** El título de la ventana a la vista de un proceso; vacío si no tiene o si ya terminó. */
const cartelDe = (pid: number) =>
  new Promise<string>((listo) => {
    const p = spawn(
      POWERSHELL,
      ['-NoProfile', '-Command', `(Get-Process -Id ${pid} -ErrorAction SilentlyContinue).MainWindowTitle`],
      { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true },
    )
    let t = ''
    p.stdout.on('data', (d) => {
      t += d
    })
    p.once('exit', () => listo(t.trim()))
  })

async function sinArreglo(c: Caso, a: string, b: string) {
  await instalarLaPrimera(c, a)
  const traba = await trabar(c)
  const p = lanzar(b)
  const salio = new Promise((r) => p.once('exit', r))
  try {
    let cartel = ''
    const fin = Date.now() + 100_000
    while (!cartel && p.exitCode === null && Date.now() < fin) {
      await esperar(1500)
      cartel = await cartelDe(p.pid ?? 0)
    }
    await esperar(5000)
    comprobar('sin el arreglo, queda el cartel esperando', !!cartel && p.exitCode === null, {
      cartel,
      termino: p.exitCode,
    })
  } finally {
    if (p.exitCode === null) {
      p.kill()
      await salio
    }
    await soltar(traba)
  }
}

async function conArreglo(c: Caso, a: string, b: string) {
  await instalarLaPrimera(c, a)
  // El instalador, donde lo deja electron-updater.
  const pendiente = join(trabajo, 'actualizador')
  const setup = join(pendiente, 'pending', 'Iridium-Setup-1.0.2.exe')
  await mkdir(join(pendiente, 'pending'), { recursive: true })
  await copyFile(b, setup)
  const registro = join(trabajo, 'ventana.log')
  const leer = async () => (await readFile(registro, 'utf8').catch(() => '')).split(/\r?\n/).filter(Boolean)
  const hasta = async (que: RegExp, ms: number) => {
    const fin = Date.now() + ms
    while (Date.now() < fin && !(await leer()).some((l) => que.test(l))) await esperar(100)
  }
  const traba = await trabar(c)
  let primero: number | null = null
  try {
    const cerrandose = spawn(POWERSHELL, ['-NoProfile', '-Command', 'Start-Sleep 1'], { windowsHide: true })
    await lanzarVentana(
      { script: join(raiz, 'tools', 'ventana-actualizando.ps1'), afuera: true, registro },
      {
        temporal: trabajo,
        carpeta: c.instalada,
        abrir: false,
        version: '1.0.2',
        instalada: { iridium: cerrandose.pid ?? 0, pendiente },
      },
    )
    await hasta(/ {2}poniendo \|/, 30_000)
    primero = await correr(setup, 100_000)
    const queda = { version: await version(c), exe: existsSync(join(c.instalada, 'Iridium.exe')) }
    comprobar('con el arreglo, el instalador termina solo con 2', primero === 2, primero)
    comprobar('la versión de antes queda entera', queda.version === '1.0.1' && queda.exe, queda)
  } finally {
    await soltar(traba)
  }
  await hasta(/ {2}cierra$/, 60_000)
  const vistas = await leer()
  comprobar(
    'la ventanita reintenta',
    vistas.some((l) => l.includes('reintenta: ')),
    vistas,
  )
  comprobar('y la versión nueva entra', (await version(c)) === '1.0.2', await version(c))
}

const casos = [caso('trabado', true), caso('trabado-sin', false)] as const
const terminar = alTerminar(async () => {
  for (const c of casos) {
    const desinstalar = join(c.instalada, 'Uninstall Iridium.exe')
    if (existsSync(desinstalar))
      spawnSync(desinstalar, ['/S', `_?=${c.instalada}`], { windowsHide: true, timeout: 60_000 })
    await rm(join(LOCAL, `${c.nombre}-updater`), { recursive: true, force: true })
  }
  await rm(trabajo, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 })
})
try {
  // De a uno: electron-builder comparte su carpeta de herramientas.
  const exes: [string, string][] = []
  for (const c of casos) exes.push([await armar(c, '1.0.1'), await armar(c, '1.0.2')])
  paso('armados los instaladores')
  const [con, sin] = exes as [[string, string], [string, string]]
  // Los dos terminan antes de limpiar, aunque uno falle.
  const r = await Promise.allSettled([conArreglo(casos[0], ...con), sinArreglo(casos[1], ...sin)])
  for (const x of r) if (x.status === 'rejected') comprobar(String(x.reason), false, null)
} finally {
  await terminar()
}
console.log(fallas.length ? `\nFallaron ${fallas.length}: ${fallas.join(' · ')}` : '\nTodo bien.')
process.exitCode = fallas.length ? 1 : 0
