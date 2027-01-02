// T-473: actualizar Iridium no vuelve a crear su acceso directo en el escritorio. Con instaladores de verdad, pero de una
// app mínima, con otra identidad y sin tocar el escritorio del usuario: el nombre del acceso lleva la ruta hasta un
// «escritorio» de prueba en la temporal (la plantilla arma `$DESKTOP\<nombre>.lnk`). En orden:
//   1. instala de cero con `/S`: el acceso aparece;
//   2. se guarda el acceso en una carpeta y se actualiza con `tools/actualizar.ps1`, entero: entra la versión nueva y el
//      acceso no vuelve;
//   3. el control: el mismo instalador con `/S` solo, como lo corría antes, lo vuelve a crear.
// Al final desinstala y borra todo. Cerca de un minuto. Uso: node --experimental-strip-types tools/probar-acceso-directo.ts
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { actualizar, armarCaja, POWERSHELL } from '../tests/muestras/actualizar-en-caja.ts'
import { alTerminar, conTope, correr, enPaso } from './guion.ts'
import { armarInstalador } from './instalador.ts'

conTope(6)
const NOMBRE = 'iridium-prueba-acceso'
const WINDOWS = process.env.SystemRoot ?? 'C:\\Windows'
const LOCAL = process.env.LOCALAPPDATA ?? tmpdir()
// La ruta larga: en un nombre corto (LAUTAR~1) el instalador no reconoce su carpeta.
const trabajo = await mkdtemp(join(LOCAL, 'Temp', 'iridium-acceso-'))
const escritorio = join(trabajo, 'escritorio')
const guardados = join(escritorio, 'Mis programas')
const suelto = join(escritorio, 'Iridium.lnk')
const guardado = join(guardados, 'Iridium.lnk')
await mkdir(guardados, { recursive: true })

const escritorioReal = spawnSync(
  POWERSHELL,
  [
    '-NoProfile',
    '-Command',
    "[Console]::OutputEncoding=[Text.Encoding]::UTF8; [Environment]::GetFolderPath('Desktop')",
  ],
  { encoding: 'utf8', windowsHide: true },
).stdout.trim()
const hasta = relative(escritorioReal, join(escritorio, 'Iridium'))
if (!escritorioReal || !hasta.startsWith('..'))
  throw new Error(
    'No se puede armar el escritorio de prueba: está en otro disco o no se encontró el de Windows.',
  )
const antes = (await readdir(escritorioReal)).sort().join('|')

const fallas: string[] = []
function comprobar(que: string, bien: boolean, visto: unknown) {
  console.log(`  ${bien ? '✓' : '✕'} ${que} (${JSON.stringify(visto)})`)
  if (!bien) fallas.push(que)
}

/** Una app mínima: un programa de Windows con el nombre de Iridium y un archivo que dice su versión. */
async function armar(version: string): Promise<string> {
  const carpeta = join(trabajo, version)
  const app = join(carpeta, 'minima')
  await mkdir(join(app, 'resources'), { recursive: true })
  await copyFile(join(WINDOWS, 'System32/where.exe'), join(app, 'Iridium.exe'))
  await writeFile(join(app, 'version.txt'), version)
  const i = await armarInstalador({
    app,
    trabajo: carpeta,
    repo: 'prueba/iridium',
    commit: 'prueba',
    mensaje: version,
    nombre: NOMBRE,
    version,
    config: [
      `-c.appId=com.lautaro.${NOMBRE}`,
      `-c.nsis.shortcutName=${hasta}`,
      // El menú Inicio usaría el mismo nombre: sin él no se toca.
      '-c.nsis.createStartMenuShortcut=false',
      '-c.nsis.runAfterFinish=false',
    ],
  })
  return i.exe
}

const caja = await armarCaja(trabajo)
const version = () => readFile(join(caja.instalada, 'version.txt'), 'utf8').catch(() => 'no está')
const accesos = () => ({ suelto: existsSync(suelto), guardado: existsSync(guardado) })

const terminar = alTerminar(async () => {
  const desinstalar = join(caja.instalada, 'Uninstall Iridium.exe')
  if (existsSync(desinstalar))
    spawnSync(desinstalar, ['/S', `_?=${caja.instalada}`], { windowsHide: true, timeout: 60_000 })
  await rm(join(LOCAL, `${NOMBRE}-updater`), { recursive: true, force: true })
  await rm(trabajo, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 })
})
try {
  enPaso('arma los instaladores')
  // De a uno: electron-builder comparte su carpeta de herramientas.
  const a = await armar('1.0.1')
  const b = await armar('1.0.2')

  enPaso('instala de cero')
  const cero = await correr(a, ['/S', `/D=${caja.instalada}`])
  comprobar('se instaló la 1.0.1', cero === 0 && (await version()) === '1.0.1', [cero, await version()])
  comprobar('de cero, el acceso se crea', accesos().suelto, accesos())

  enPaso('guarda el acceso en una carpeta y actualiza con actualizar.ps1')
  await rename(suelto, guardado)
  const r = await actualizar(caja, trabajo, b)
  comprobar('entró la 1.0.2', r.codigo === 0 && (await version()) === '1.0.2', [r.codigo, await version()])
  if (r.codigo !== 0) console.log(r.dijo)
  comprobar('el acceso no volvió suelto', !accesos().suelto && accesos().guardado, accesos())

  enPaso('el control: el mismo instalador con /S solo')
  const c = await correr(b, ['/S'])
  comprobar('sin --updated, el acceso vuelve', c === 0 && accesos().suelto, [c, accesos()])
} finally {
  await terminar()
}
comprobar(
  'el escritorio del usuario quedó igual',
  (await readdir(escritorioReal)).sort().join('|') === antes,
  'mismos archivos',
)
console.log(fallas.length ? `\nFallaron ${fallas.length}: ${fallas.join(' · ')}` : '\nTodo bien.')
process.exitCode = fallas.length ? 1 : 0
