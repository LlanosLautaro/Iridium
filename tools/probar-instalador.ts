// D-171 (CO-I10): prueba de punta a punta del instalador y de su actualizador, con instaladores de verdad. Arma la app
// con el código de ahora dos veces (la versión A y la B), arma sus instaladores con otro nombre interno (no choca con un
// Iridium instalado: otra carpeta, otra entrada en «Aplicaciones instaladas» y sin accesos directos), instala la A en
// una carpeta temporal y la abre con datos aparte y el motor falso, mirando las versiones en un servidor de prueba que
// sirve la B. Espera a que la baje, la cierra y mira que quedó la B. Después vuelve a la A y prueba Reiniciar ahora: la
// pone y la abre sola (el botón Actualizar de la barra de abajo). En la A y en la B puesta encima prueba la consola de
// adentro (T-116, la pieza nativa): un script corre en el panel y, al cerrar, no queda nada corriendo de la carpeta
// instalada. Al final desinstala y borra todo.
// Uso: node --experimental-strip-types tools/probar-instalador.ts [--sin-armar <carpeta con a/ y b/ de una vuelta anterior>]
import { execFileSync, spawnSync } from 'node:child_process'
import { createReadStream, existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { homedir, tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import type { Page } from '@playwright/test'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'
import { correr } from './guion.ts'
import { armarInstalador, type Instalador, versionDeApp } from './instalador.ts'

conTope(45)
const NOMBRE = 'iridium-prueba'
const A = '2026.101.1000'
const B = '2026.101.1100'
const raiz = join(import.meta.dirname, '..')
const opcion = (n: string) => {
  const i = process.argv.indexOf(n)
  return i > 0 ? (process.argv[i + 1] ?? null) : null
}
const previa = opcion('--sin-armar')
const trabajo = previa ?? (await mkdtemp(join(tmpdir(), 'iridium-instalador-')))
const instalada = join(trabajo, 'instalada')
const datos = join(trabajo, 'datos')
const cache = join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), `${NOMBRE}-updater`)
const ventanaLog = join(trabajo, 'ventana.log')
const paso = (t: string) => {
  enPaso(t, { callado: true })
  console.log(`\n» ${t}`)
}
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))
const resultado: Record<string, unknown> = {}
let bien = false

async function hasta<T>(que: string, f: () => Promise<T | null | false>, ms = 180_000): Promise<T> {
  const fin = Date.now() + ms
  while (Date.now() < fin) {
    const r = await f()
    if (r) return r
    await esperar(1000)
  }
  throw new Error(`No pasó a tiempo: ${que}`)
}

/** La app armada con el código de ahora y ese número (sin compilar de nuevo: lo hace `pnpm build` una vez). */
async function armarApp(version: string, salida: string) {
  const r = await correr(
    process.execPath,
    [
      join(raiz, 'node_modules', 'electron-builder', 'cli.js'),
      '--win',
      'dir',
      '--config',
      'electron-builder.yml',
      `-c.directories.output=${salida}`,
      `-c.extraMetadata.version=${version}`,
    ],
    { cwd: raiz, stdio: ['ignore', 'ignore', 'inherit'] },
  )
  if (r !== 0) throw new Error(`electron-builder terminó con ${r}`)
}

async function instalador(version: string): Promise<Instalador> {
  const carpeta = join(trabajo, version)
  const exe = join(carpeta, 'salida', `Iridium-Setup-${version}.exe`)
  if (existsSync(exe))
    return { version, exe, blockmap: `${exe}.blockmap`, latest: join(carpeta, 'salida', 'latest.yml') }
  await rm(carpeta, { recursive: true, force: true })
  await armarApp(version, join(carpeta, 'armada'))
  return armarInstalador({
    app: join(carpeta, 'armada', 'win-unpacked'),
    trabajo: carpeta,
    repo: 'prueba/iridium',
    commit: `prueba${version.slice(-4)}`,
    mensaje: `La versión ${version}`,
    nombre: NOMBRE,
    config: [
      '-c.appId=com.lautaro.iridium.prueba',
      '-c.nsis.createDesktopShortcut=false',
      '-c.nsis.createStartMenuShortcut=false',
      '-c.nsis.runAfterFinish=false',
    ],
  })
}

/** Un servidor como las versiones de GitHub: `latest.yml`, los instaladores y sus `.blockmap`, con rangos. */
async function servidor(sirve: Instalador, viejos: Instalador[]) {
  const archivos = new Map<string, string>([
    ['latest.yml', sirve.latest],
    [basename(sirve.exe), sirve.exe],
    [basename(sirve.blockmap), sirve.blockmap],
    ...viejos.map((v) => [basename(v.blockmap), v.blockmap] as [string, string]),
  ])
  const pedidos: { archivo: string; bytes: number }[] = []
  const s = createServer(async (req, res) => {
    const nombre = decodeURIComponent((req.url ?? '/').split('?')[0]?.slice(1) ?? '')
    const archivo = archivos.get(nombre)
    if (!archivo) {
      res.writeHead(404).end()
      return
    }
    const tam = (await stat(archivo)).size
    const rango = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range ?? '')
    const [desde, hastaB] = rango ? [Number(rango[1]), Number(rango[2])] : [0, tam - 1]
    pedidos.push({ archivo: nombre, bytes: hastaB - desde + 1 })
    res.writeHead(rango ? 206 : 200, {
      'Content-Length': hastaB - desde + 1,
      'Accept-Ranges': 'bytes',
      ...(rango ? { 'Content-Range': `bytes ${desde}-${hastaB}/${tam}` } : {}),
    })
    createReadStream(archivo, { start: desde, end: hastaB }).pipe(res)
  })
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', r))
  return { url: `http://127.0.0.1:${(s.address() as AddressInfo).port}/`, pedidos, cerrar: () => s.close() }
}

async function instalar(i: Instalador) {
  // NSIS: /S sin preguntas, /D la carpeta (último y sin comillas).
  const r = await correr(i.exe, ['/S', `/D=${instalada}`], { stdio: 'inherit' })
  if (r !== 0) throw new Error(`El instalador ${i.version} terminó con ${r}`)
}

async function registro(): Promise<string> {
  const carpeta = join(datos, 'registros')
  if (!existsSync(carpeta)) return ''
  const { readdir } = await import('node:fs/promises')
  const textos = await Promise.all((await readdir(carpeta)).map((a) => readFile(join(carpeta, a), 'utf8')))
  return textos.join('\n')
}

/** La versión instalada; null si no hay o si el instalador la está reemplazando (falta un archivo a mitad de camino). */
const versionInstalada = () => {
  try {
    return existsSync(join(instalada, 'Iridium.exe')) ? versionDeApp(instalada) : null
  } catch {
    return null
  }
}

/** Un proyecto con un script, para probar la consola de adentro (T-116). */
async function proyectoDePrueba() {
  const raizProyectos = join(trabajo, 'proyectos')
  const alfa = join(raizProyectos, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(
    join(alfa, '.proyecto.json'),
    JSON.stringify({ version: 1, estado: 'en-desarrollo', etiquetas: [], icono: null, archivado: false }),
  )
  await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado del proyecto\n\n## Próximo paso\nSeguir.\n')
  // `%OS%` lo cambia cmd al correr: si aparece «consola-Windows_NT», el comando corrió adentro.
  await writeFile(
    join(alfa, 'docs', 'scripts.md'),
    '# Scripts\n\n## Saludar\n**Ejecutar:** `echo consola-%OS%`\n',
  )
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz: raizProyectos }))
}

/** La consola de adentro en la copia instalada: Ejecutar de Scripts corre en el panel (T-116). */
async function probarConsola(win: Page): Promise<boolean> {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Scripts' })
    .click()
  await win.getByRole('button', { name: 'Ejecutar «Saludar»' }).click()
  await win
    .locator('.pantalla-consola .xterm-rows')
    .filter({ hasText: 'consola-Windows_NT' })
    .waitFor({ timeout: 30_000 })
  // Hasta que termine (✓): con una consola corriendo, cerrar pregunta (I-10).
  await win.locator('.consola-pestana .termino').waitFor({ timeout: 30_000 })
  return true
}

/** Abre la copia instalada mirando el servidor, con datos nuevos y el proyecto de prueba. */
async function abrirInstalada(url: string) {
  await rm(datos, { recursive: true, force: true })
  await mkdir(datos, { recursive: true })
  await proyectoDePrueba()
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    // Sin reiniciar solo al rato sin uso (T-67): la prueba decide cuándo.
    IRIDIUM_ACTUALIZAR_SOLO: 'no',
    IRIDIUM_ACTUALIZAR_DESDE: url,
    // Lo que muestra la ventanita «Actualizando Iridium…» al cerrar (T-128).
    IRIDIUM_VENTANA_REGISTRO: ventanaLog,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ executablePath: join(instalada, 'Iridium.exe'), env })
  const win = await app.firstWindow()
  return { app, win }
}

/** Abre la copia instalada mirando el servidor; espera a que baje la versión nueva. */
async function abrirYBajar(url: string, version: string) {
  const { app, win } = await abrirInstalada(url)
  await hasta(`que baje la ${version}`, async () =>
    (await registro()).includes(`bajada la versión ${version}`),
  )
  // La ventana muestra el aviso de siempre.
  await win.getByRole('button', { name: 'Actualizar' }).waitFor({ timeout: 15_000 })
  return { app, win }
}

/**
 * Cuántas veces arrancó esa versión según el registro de Iridium de la PC (el de hoy). La que abre el instalador no
 * recibe los datos aparte de la prueba (el instalador no le pasa el entorno): usa los de la PC y, con un Iridium
 * abierto, se cierra enseguida (una sola ventana), pero deja su «Arranca» en ese registro.
 */
async function arranquesEnLaPc(version: string): Promise<number> {
  const f = new Date()
  const dos = (n: number) => String(n).padStart(2, '0')
  const dia = `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}.log`
  const ruta = join(process.env.APPDATA ?? '', 'Centro de Desarrollo', 'registros', dia)
  const texto = await readFile(ruta, 'utf8').catch(() => '')
  return texto.split('\n').filter((l) => l.includes(`Arranca Iridium ${version}`)).length
}

/** Lo que mostró la ventanita, sin la hora, cuando se cerró (T-128); falla si no se cierra a tiempo. */
async function ventanaCerrada(): Promise<string[]> {
  const lineas = async () =>
    (await readFile(ventanaLog, 'utf8').catch(() => ''))
      .replace(/^﻿/, '')
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => l.replace(/^\S+\s+/, ''))
  await hasta('que la ventanita se cierre', async () => (await lineas()).includes('cierra'), 120_000)
  const vistas = await lineas()
  await rm(ventanaLog, { force: true })
  return vistas
}

const procesosDesde = (carpeta: string) =>
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `(Get-CimInstance Win32_Process | ? { $_.Path -and $_.Path.StartsWith('${carpeta}', 'CurrentCultureIgnoreCase') }).Count`,
    ],
    { encoding: 'utf8', timeout: 60_000 },
  ).trim()

const terminar = alTerminar(async () => {
  paso('Cerrando y desinstalando…')
  // Si algo falló, qué quedó corriendo: de la carpeta instalada y los instaladores.
  if (!bien)
    console.log(
      execFileSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-Command',
          `Get-CimInstance Win32_Process | ? { $_.Path -and ($_.Path.StartsWith('${instalada}', 'CurrentCultureIgnoreCase') -or $_.Name -like '*Setup*') } | % { "$($_.ProcessId) $($_.Name) $($_.CommandLine)" }`,
        ],
        { encoding: 'utf8', timeout: 60_000 },
      ),
    )
  // Solo lo de la carpeta temporal de esta prueba: también la que abrió el instalador, que no es hija de este guion.
  spawnSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Get-CimInstance Win32_Process | ? { $_.Path -and $_.Path.StartsWith('${instalada}', 'CurrentCultureIgnoreCase') } | % { Stop-Process -Id $_.ProcessId -Force }`,
    ],
    { timeout: 60_000 },
  )
  const desinstalar = join(instalada, 'Uninstall Iridium.exe')
  if (existsSync(desinstalar)) spawnSync(desinstalar, ['/S'], { stdio: 'inherit', timeout: 60_000 })
  await esperar(3000)
  await rm(cache, { recursive: true, force: true }).catch((e) =>
    console.log(`No se pudo borrar ${cache}: ${e}`),
  )
  console.log('\nResultado:', JSON.stringify(resultado, null, 2))
  // Si algo falló, lo armado queda para volver a probar sin armar (--sin-armar).
  if (bien && !previa) await rm(trabajo, { recursive: true, force: true }).catch(() => {})
  else console.log(`Lo armado quedó en ${trabajo}`)
})
try {
  if (!previa) {
    paso('Compilando el código de ahora (pnpm build)…')
    const r = await correr('pnpm build', [], {
      cwd: raiz,
      stdio: ['ignore', 'ignore', 'inherit'],
      shell: true,
    })
    if (r !== 0) throw new Error(`pnpm build terminó con ${r}`)
  }
  paso(`Armando la app y el instalador de la ${A} y de la ${B}…`)
  const ia = await instalador(A)
  const ib = await instalador(B)
  const mb = async (f: string) => Math.round((await stat(f)).size / 1024 / 1024)
  resultado.instaladorMB = await mb(ib.exe)

  paso(`Instalando la ${A} en ${instalada}…`)
  await rm(instalada, { recursive: true, force: true })
  await rm(cache, { recursive: true, force: true })
  await instalar(ia)
  resultado.instalada = versionInstalada()
  resultado.copiaDelInstalador = existsSync(join(cache, 'installer.exe'))
  if (resultado.instalada !== A) throw new Error(`Se instaló ${resultado.instalada}, no la ${A}.`)

  paso('1) La abre, baja la versión nueva y la pone al cerrar…')
  const s1 = await servidor(ib, [ia])
  const { app, win } = await abrirYBajar(s1.url, B)
  resultado.consolaA = await probarConsola(win)
  const bajado = s1.pedidos.filter((p) => p.archivo === basename(ib.exe)).reduce((t, p) => t + p.bytes, 0)
  resultado.bajadoMB = +(bajado / 1024 / 1024).toFixed(1)
  resultado.diferencial = s1.pedidos.some((p) => p.archivo === basename(ia.blockmap))
  await app.evaluate(({ app }) => app.quit())
  await hasta('que se ponga la B', async () => versionInstalada() === B)
  await hasta('que el instalador termine', async () => procesosDesde(instalada) === '0', 60_000)
  resultado.alCerrar = versionInstalada()
  resultado.ventanaAlCerrar = await ventanaCerrada()
  if (!(resultado.ventanaAlCerrar as string[]).some((l) => l.startsWith('lista')))
    throw new Error('La ventanita no terminó en «Lista» al cerrar.')

  paso('1b) La B, puesta encima: la consola de adentro sigue andando y al cerrar no deja nada…')
  const b = await abrirInstalada(s1.url)
  resultado.consolaB = await probarConsola(b.win)
  await b.app.evaluate(({ app }) => app.quit())
  await hasta('que la B cierre sin dejar nada', async () => procesosDesde(instalada) === '0', 60_000)
  resultado.consolaSinRestos = true
  s1.cerrar()

  paso(`2) Reiniciar ahora: vuelve a la ${A}, baja la ${B}, la pone y la abre sola…`)
  await instalar(ia)
  if (versionInstalada() !== A) throw new Error('No volvió a la A.')
  const s2 = await servidor(ib, [ia])
  const segunda = await abrirYBajar(s2.url, B)
  const antes = await arranquesEnLaPc(B)
  await segunda.win.getByRole('button', { name: 'Actualizar' }).click()
  await hasta('que se ponga la B', async () => versionInstalada() === B)
  resultado.reiniciarAhora = versionInstalada()
  // Se abre sola: un Iridium corriendo desde la carpeta instalada o, con un Iridium abierto en la PC, su «Arranca».
  resultado.seAbrioSola = await hasta(
    'que se abra sola',
    async () => procesosDesde(instalada) !== '0' || (await arranquesEnLaPc(B)) > antes,
    60_000,
  )
  // Con un Iridium abierto en la PC, la que abre el instalador se cierra sin ventana: la ventanita puede quedarse en
  // «Abriendo Iridium» hasta su tope (un minuto).
  resultado.ventanaReiniciar = await ventanaCerrada()
  if (!(resultado.ventanaReiniciar as string[]).some((l) => l.startsWith('abri')))
    throw new Error('La ventanita no llegó a «Abriendo Iridium» con Reiniciar ahora.')
  s2.cerrar()
  bien = true
} finally {
  await terminar()
}
