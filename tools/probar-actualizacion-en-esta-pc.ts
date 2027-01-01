// T-193 (D-282): prueba de punta a punta de la receta «La app de escritorio se pone al día sola»
// (biblioteca › recetas/actualizacion-en-esta-pc.md), con instaladores de verdad. Arma una app de prueba con las dos
// piezas de la receta copiadas tal cual (solo cambian las dos líneas de «Lo propio del proyecto»), la instala con su
// script de armar, la abre, arma otra versión con la app abierta (no la toca, la app avisa), la cierra (entra la
// nueva, con los datos intactos) y prueba Reiniciar ahora (se pone y se abre sola). Al final desinstala y borra todo.
// La app de prueba lleva un nombre propio (no choca con nada instalado) y recibe órdenes por un archivo, como si se
// tocara su botón.
// Uso: node --experimental-strip-types tools/probar-actualizacion-en-esta-pc.ts
import { execFileSync, execSync, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { extractFile } from '@electron/asar'
import { alTerminar, anotarProceso, conTope, correr, enPaso } from './guion.ts'

conTope(25)
const NOMBRE = 'iridium-prueba-sola'
const PRODUCTO = 'IridiumPruebaSola'
const raiz = join(import.meta.dirname, '..')
const receta = await readFile(
  join(
    raiz,
    'recursos',
    'plugins',
    'iridium',
    'skills',
    'biblioteca',
    'recetas',
    'actualizacion-en-esta-pc.md',
  ),
  'utf8',
)
const locales = process.env.LOCALAPPDATA ?? ''
const instalada = join(locales, 'Programs', NOMBRE)
const exe = join(instalada, `${PRODUCTO}.exe`)
const versiones = join(locales, `${NOMBRE}-versiones`)
const datos = join(process.env.APPDATA ?? '', NOMBRE)
const registro = join(datos, 'prueba.log')
const orden = join(datos, 'orden.txt')
const trabajo = await mkdtemp(join(tmpdir(), 'iridium-sola-'))
const proyecto = join(trabajo, 'alfa')
const paso = (t: string) => {
  enPaso(t, { callado: true })
  console.log(`\n» ${t}`)
}
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const resultado: Record<string, unknown> = {}
let bien = false

async function hasta<T>(que: string, f: () => Promise<T | null | false>, ms = 120_000): Promise<T> {
  const fin = Date.now() + ms
  while (Date.now() < fin) {
    const r = await f()
    if (r) return r
    await esperar(1000)
  }
  throw new Error(`No pasó a tiempo: ${que}`)
}

/** El bloque de código de la receta que empieza con ese comentario. */
function pieza(primera: string): string {
  const m = new RegExp(`\`\`\`js\\n(// ${primera.replace('.', '\\.')}[\\s\\S]*?)\`\`\``).exec(receta)
  if (!m?.[1]) throw new Error(`La receta no trae ${primera}`)
  return m[1]
}

const versionInstalada = (): string | null => {
  try {
    return JSON.parse(extractFile(join(instalada, 'resources', 'app.asar'), 'package.json').toString('utf8'))
      .version
  } catch {
    return null
  }
}
const lineas = async () => (await readFile(registro, 'utf8').catch(() => '')).split(/\r?\n/)
const abiertaAhora = (): boolean => {
  try {
    execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', `[IO.File]::Open('${exe}','Open','ReadWrite').Close()`],
      {
        stdio: 'ignore',
      },
    )
    return false
  } catch {
    return existsSync(exe)
  }
}
const corriendo = () =>
  execSync(`tasklist /FI "IMAGENAME eq ${PRODUCTO}.exe" /NH`, { encoding: 'utf8' }).includes(PRODUCTO)

function commit(n: number) {
  execSync(`git commit --allow-empty -q -m "cambio ${n}"`, { cwd: proyecto })
}
async function actualizar(): Promise<string> {
  let salida = ''
  const r = await correr('npm run actualizar', [], {
    cwd: proyecto,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
    alSalir: (t) => {
      salida += t
    },
  })
  if (r !== 0) throw new Error(`npm run actualizar terminó con ${r}:\n${salida.slice(-2000)}`)
  return salida
    .split(/\r?\n/)
    .filter((l) => l.startsWith(PRODUCTO))
    .join(' | ')
}
async function abrir() {
  await rm(orden, { force: true })
  anotarProceso(spawn(exe, [], { detached: true, stdio: 'ignore' })).unref()
}

const MAIN = `import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { app, BrowserWindow, ipcMain } from 'electron'
import { actualizarSola } from './actualizacion.mjs'

const datos = app.getPath('userData')
mkdirSync(datos, { recursive: true })
const anotar = (t) => appendFileSync(join(datos, 'prueba.log'), t + '\\n')
const guardados = join(datos, 'datos.txt')
if (!existsSync(guardados)) writeFileSync(guardados, 'lo que guardó el usuario')
app.whenReady().then(() => {
  anotar('abierta ' + app.getVersion() + ' datos=' + readFileSync(guardados, 'utf8'))
  const ventana = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: true, contextIsolation: false } })
  ventana.loadFile('index.html')
  const actualizacion = actualizarSola({
    nombre: '${NOMBRE}',
    alHaberVersion: (v) => {
      anotar('lista ' + v)
      ventana.webContents.send('version-lista', v)
    },
    registrar: anotar,
  })
  ipcMain.on('reiniciar-ahora', () => actualizacion.reiniciar())
  // La prueba toca los botones por un archivo.
  setInterval(() => {
    const p = join(datos, 'orden.txt')
    if (!existsSync(p)) return
    const o = readFileSync(p, 'utf8').trim()
    rmSync(p, { force: true })
    if (o === 'reiniciar') actualizacion.reiniciar()
    if (o === 'cerrar') app.quit()
  }, 300)
})
app.on('window-all-closed', () => app.quit())
`
const HTML = `<!doctype html><meta charset="utf-8"><div id="aviso" hidden>Versión nueva lista · entra al cerrar
<button id="reiniciar">Reiniciar ahora</button></div><script>
const { ipcRenderer } = require('electron')
ipcRenderer.on('version-lista', () => { document.getElementById('aviso').hidden = false })
document.getElementById('reiniciar').onclick = () => ipcRenderer.send('reiniciar-ahora')
</script>`
const BUILDER = `appId: com.iridium.prueba.sola
productName: ${PRODUCTO}
electronDist: ${JSON.stringify(join(raiz, 'node_modules', 'electron', 'dist'))}
files: [main.mjs, actualizacion.mjs, index.html, package.json]
win:
  target: nsis
nsis:
  oneClick: true
  perMachine: false
  runAfterFinish: false
  createDesktopShortcut: false
  createStartMenuShortcut: false
artifactName: \${productName}-Setup-\${version}.\${ext}
directories:
  output: dist
`

async function limpiar() {
  // Por su ruta, la de la app de prueba: la que se abre sola al reiniciar no es hija de este guion.
  if (corriendo())
    execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        `Get-CimInstance Win32_Process | ? { $_.ExecutablePath -eq '${exe}' } | % { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`,
      ],
      { stdio: 'ignore', timeout: 60_000 },
    )
  const desinstalar = join(instalada, `Uninstall ${PRODUCTO}.exe`)
  if (existsSync(desinstalar)) {
    execFileSync(desinstalar, ['/S'], { stdio: 'ignore', timeout: 60_000 })
    await hasta('que se desinstale', async () => !existsSync(exe), 60_000).catch(() => {})
  }
  for (const c of [versiones, datos, instalada, `${locales}\\${NOMBRE}-updater`])
    await rm(c, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
}

const terminar = alTerminar(async () => {
  paso('Limpiar')
  await limpiar()
  await rm(trabajo, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
})
try {
  await limpiar()
  paso('La app de prueba, con las piezas de la receta tal cual')
  await mkdir(join(proyecto, 'scripts'), { recursive: true })
  await writeFile(
    join(proyecto, 'package.json'),
    JSON.stringify(
      {
        name: NOMBRE,
        version: '1.0.0',
        main: 'main.mjs',
        type: 'module',
        scripts: { actualizar: 'node scripts/actualizar.mjs' },
        devDependencies: { electron: '44.11.6', 'electron-builder': '26.18.0' },
      },
      null,
      2,
    ),
  )
  const script = pieza('actualizar.mjs')
    .replace(/^const PRODUCTO = .*$/m, `const PRODUCTO = '${PRODUCTO}'`)
    .replace(/^const COMPILAR = .*$/m, `const COMPILAR = ''`)
  await writeFile(join(proyecto, 'scripts', 'actualizar.mjs'), script)
  await writeFile(join(proyecto, 'actualizacion.mjs'), pieza('actualizacion.mjs'))
  await writeFile(join(proyecto, 'main.mjs'), MAIN)
  await writeFile(join(proyecto, 'index.html'), HTML)
  await writeFile(join(proyecto, 'electron-builder.yml'), BUILDER)
  await writeFile(join(proyecto, '.gitignore'), 'node_modules\ndist\n')
  await symlink(join(raiz, 'node_modules'), join(proyecto, 'node_modules'), 'junction')
  execSync(
    'git init -q && git add -A && git -c user.name=Prueba -c user.email=prueba@ejemplo.invalid commit -q -m inicio',
    {
      cwd: proyecto,
    },
  )
  execSync('git config user.name Prueba && git config user.email prueba@ejemplo.invalid', { cwd: proyecto })

  paso('Cerrada (sin instalar): el armado la instala')
  resultado.primera = await actualizar()
  resultado.instalada1 = versionInstalada()
  if (resultado.instalada1 !== '1.0.1') throw new Error(`Instalada: ${resultado.instalada1}`)

  paso('Abierta: armar otra versión no la toca y la app avisa')
  await abrir()
  await hasta('que abra', async () => (await lineas()).some((l) => l.startsWith('abierta 1.0.1')))
  resultado.abiertaParaIridium = abiertaAhora()
  commit(2)
  resultado.segunda = await actualizar()
  resultado.instaladaConLaAppAbierta = versionInstalada()
  if (resultado.instaladaConLaAppAbierta !== '1.0.1') throw new Error('Tocó la instalada con la app abierta')
  await hasta('el aviso de la 1.0.2', async () => (await lineas()).includes('lista 1.0.2'), 60_000)
  resultado.avisoAbierta = 'lista 1.0.2'

  paso('Al cerrarla entra la nueva, con los datos intactos')
  await writeFile(orden, 'cerrar')
  await hasta('que se cierre', async () => !corriendo(), 30_000)
  resultado.instaladaAlCerrar = await hasta(
    'que entre la 1.0.2',
    async () => versionInstalada() === '1.0.2' && !corriendo() && '1.0.2',
    120_000,
  )
  await abrir()
  resultado.reabierta = await hasta('que abra la 1.0.2', async () =>
    (await lineas()).find((l) => l.startsWith('abierta 1.0.2')),
  )

  paso('Reiniciar ahora: se pone y se abre sola')
  commit(3)
  resultado.tercera = await actualizar()
  await hasta('el aviso de la 1.0.3', async () => (await lineas()).includes('lista 1.0.3'), 60_000)
  await writeFile(orden, 'reiniciar')
  resultado.reiniciada = await hasta(
    'que vuelva a abrir con la 1.0.3',
    async () => (await lineas()).find((l) => l.startsWith('abierta 1.0.3')),
    180_000,
  )
  await esperar(3000)
  resultado.instaladoresQueQuedan = existsSync(versiones)
    ? execSync(`dir /b "${versiones}"`, { encoding: 'utf8' }).trim().split(/\r?\n/)
    : []
  await writeFile(orden, 'cerrar')
  await hasta('que se cierre', async () => !corriendo(), 30_000)
  resultado.registro = (await lineas()).filter(Boolean)
  bien = [resultado.reabierta, resultado.reiniciada].every((l) =>
    String(l).endsWith('datos=lo que guardó el usuario'),
  )
} catch (e) {
  resultado.error = e instanceof Error ? e.message : String(e)
  resultado.registro = (await lineas()).filter(Boolean)
} finally {
  await terminar()
  console.log(JSON.stringify(resultado, null, 2))
  console.log(bien ? '\nBIEN' : '\nMAL')
  process.exit(bien ? 0 : 1)
}
