// El teléfono emulado: un Android de verdad en esta PC, sin ventana ni sonido, para que las pruebas y el evaluador usen
// la app del celular instalada desde su APK (el gesto Atrás, la cámara, los permisos, el navegador, el cifrado nativo),
// lo que un navegador del tamaño de un teléfono no tiene. Todo vive en `%LOCALAPPDATA%\IridiumEmulador`, fuera del repo.
// Desde el teléfono, esta PC es 10.0.2.2 y llega como 127.0.0.1: anda con la red falsa, sin abrir nada hacia la Wi-Fi.
//   node --experimental-strip-types tools/telefono.ts preparar | prender | instalar [apk] | captura <png> | apagar
import { execFile, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { cp, mkdir, writeFile } from 'node:fs/promises'
import { connect } from 'node:net'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { soltarUso, tomarUso, usar } from './telefono-uso.ts'

const correr = promisify(execFile)
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** Quién lo usa: esta carpeta. El teléfono es uno solo para todos los proyectos de la PC (T-323). */
const yo = repo.toLowerCase()
const base = join(process.env.LOCALAPPDATA ?? '', 'IridiumEmulador')
const sdk = join(base, 'sdk')
const IMAGEN = 'system-images/android-36/google_apis/x86_64'
export const PAQUETE = 'ar.iridium.movil'
/** La PC vista desde el teléfono. */
export const PC = '10.0.2.2'
/** Un adb aparte del de costumbre (5037): no se cruza con un celular enchufado. */
export const PUERTO_ADB = 5038
const PUERTO = 5580
export const SERIE = `emulator-${PUERTO}`

const env = {
  ...process.env,
  ANDROID_AVD_HOME: join(base, 'avd'),
  ANDROID_SDK_ROOT: sdk,
  ANDROID_HOME: sdk,
  ANDROID_ADB_SERVER_PORT: String(PUERTO_ADB),
}
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Un comando de adb en el teléfono; devuelve lo que dijo. */
export async function adb(...args: string[]): Promise<string> {
  usar(base, yo)
  const { stdout } = await correr(join(sdk, 'platform-tools', 'adb.exe'), ['-s', SERIE, ...args], {
    env,
    windowsHide: true,
    timeout: 60_000,
    maxBuffer: 64 * 1024 * 1024,
  })
  return stdout.trim()
}

/** La pantalla entera del teléfono, con lo que sea que esté adelante (la cámara, el navegador, un permiso). */
export async function captura(archivo: string): Promise<void> {
  usar(base, yo)
  const { stdout } = await correr(
    join(sdk, 'platform-tools', 'adb.exe'),
    ['-s', SERIE, 'exec-out', 'screencap', '-p'],
    { env, windowsHide: true, timeout: 60_000, encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 },
  )
  await mkdir(dirname(resolve(archivo)), { recursive: true })
  await writeFile(archivo, stdout)
}

/** El gesto Atrás de Android: el dedo desde el borde izquierdo hacia adentro. */
export const gestoAtras = () => adb('shell', 'input', 'swipe', '2', '1200', '600', '1200', '120')

/** Qué app está adelante (`paquete/actividad`). */
export async function adelante(): Promise<string> {
  const t = await adb('shell', 'dumpsys activity activities | grep -m1 topResumedActivity || true')
  return /\s([\w.]+\/[\w.$]+)/.exec(t)?.[1] ?? ''
}

/** Toca lo que diga `patron` en cualquier app (texto, descripción o id), aunque no sea la de Iridium. */
export async function tocar(patron: RegExp, hasta = 15_000): Promise<void> {
  const fin = Date.now() + hasta
  while (Date.now() < fin) {
    const xml = await adb('exec-out', 'uiautomator', 'dump', '/dev/tty').catch(() => '')
    for (const nodo of xml.match(/<node [^>]*>/g) ?? []) {
      const dice = ['text', 'content-desc', 'resource-id'].map(
        (a) => new RegExp(` ${a}="([^"]*)"`).exec(nodo)?.[1],
      )
      const m = /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(nodo)
      if (!m || !dice.some((d) => d && patron.test(d))) continue
      const [x1, y1, x2, y2] = m.slice(1).map(Number) as [number, number, number, number]
      await adb('shell', 'input', 'tap', String((x1 + x2) >> 1), String((y1 + y2) >> 1))
      return
    }
    await esperar(400)
  }
  throw new Error(`En el teléfono no apareció ${patron}`)
}

export async function prendido(): Promise<boolean> {
  return (await adb('shell', 'getprop', 'sys.boot_completed').catch(() => '')) === '1'
}

/** Si hay un teléfono andando, de quien sea y también a medio prender. */
const vivo = () =>
  new Promise<boolean>((r) => {
    const s = connect(PUERTO, '127.0.0.1', () => {
      s.destroy()
      r(true)
    })
    s.on('error', () => r(false))
  })

/** Baja lo que falte (unos 2,4 GB la primera vez) y arma el teléfono. */
export async function preparar(): Promise<void> {
  const herramientas = join(repo, 'movil', '.herramientas', 'sdk')
  if (!existsSync(join(sdk, IMAGEN, 'system.img')) || !existsSync(join(sdk, 'emulator', 'emulator.exe'))) {
    await cp(join(herramientas, 'licenses'), join(sdk, 'licenses'), { recursive: true })
    execFileSync(
      join(herramientas, 'cmdline-tools', 'latest', 'bin', 'android.exe'),
      ['--no-metrics', `--sdk=${sdk}`, 'sdk', 'install', 'emulator', 'platform-tools', IMAGEN],
      { stdio: 'inherit', windowsHide: true },
    )
  }
  const avd = join(base, 'avd', 'iridium.avd')
  if (existsSync(join(avd, 'config.ini'))) return
  await mkdir(avd, { recursive: true })
  await writeFile(
    join(base, 'avd', 'iridium.ini'),
    `avd.ini.encoding=UTF-8\npath=${avd}\ntarget=android-36\n`,
  )
  const ajustes = {
    AvdId: 'iridium',
    'PlayStore.enabled': 'false',
    'abi.type': 'x86_64',
    'avd.ini.displayname': 'iridium',
    'avd.ini.encoding': 'UTF-8',
    'disk.dataPartition.size': '4G',
    'hw.audioInput': 'no',
    'hw.camera.back': 'virtualscene',
    'hw.camera.front': 'emulated',
    'hw.cpu.arch': 'x86_64',
    'hw.cpu.ncore': '4',
    'hw.gpu.enabled': 'yes',
    'hw.keyboard': 'yes',
    'hw.lcd.density': '420',
    // Sin botones físicos: con ellos Android apaga los gestos.
    'hw.mainKeys': 'no',
    'hw.lcd.height': '2400',
    'hw.lcd.width': '1080',
    'hw.ramSize': '3072',
    'image.sysdir.1': `${IMAGEN}/`,
    'tag.id': 'google_apis',
    target: 'android-36',
  }
  await writeFile(
    join(avd, 'config.ini'),
    `${Object.entries(ajustes)
      .map(([k, v]) => `${k}=${v}`)
      .join('\n')}\n`,
  )
}

/**
 * Lanza un programa de consola que sigue vivo al terminar este, sin que se vea. `spawn` con `detached` no sirve: en
 * Windows lo deja sin consola (y `windowsHide` no cuenta), así que el Android que abre `emulator.exe` pedía una propia,
 * a la vista y encima de lo que hacía el usuario (T-328). `Start-Process` le da una escondida, que comparten los dos.
 */
async function lanzarEscondido(exe: string, args: string[]): Promise<void> {
  await correr(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      `Start-Process -FilePath $env:IRIDIUM_LANZAR -ArgumentList '${args.join(' ')}' -WindowStyle Hidden`,
    ],
    { env: { ...env, IRIDIUM_LANZAR: exe }, windowsHide: true, timeout: 60_000 },
  )
}

/**
 * Prende el teléfono y espera a que esté listo; false si esta carpeta ya lo tenía prendido, y falla si lo está usando
 * otro proyecto. Arranca siempre de cero (cerca de un minuto; la
 * primera vez, dos): volver de una foto guardada tarda 10 segundos, pero a veces deja trabados los relojes de Android y
 * la app no se instala.
 */
export async function prender(): Promise<boolean> {
  await tomarUso(base, yo, vivo, cortar)
  if (await prendido()) return false
  await preparar()
  await lanzarEscondido(join(sdk, 'emulator', 'emulator.exe'), [
    '-avd',
    'iridium',
    '-port',
    String(PUERTO),
    '-no-window',
    '-no-audio',
    '-no-boot-anim',
    '-no-metrics',
    '-gpu',
    'swiftshader_indirect',
    '-no-snapshot',
  ])
  const fin = Date.now() + 240_000
  while (!(await prendido())) {
    if (Date.now() > fin) throw new Error('El teléfono no terminó de arrancar en 4 minutos')
    await esperar(1000)
  }
  // Con la navegación por gestos y sin animaciones que hagan esperar.
  await adb('root').catch(() => '')
  await adb('wait-for-device')
  await adb('shell', 'cmd', 'overlay', 'enable', 'com.android.internal.systemui.navbar.gestural')
  for (const a of ['window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'])
    await adb('shell', 'settings', 'put', 'global', a, '0')
  // El cartel «System UI isn't responding» del emulador, recién prendido, tapaba la app y se comía los toques.
  await adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
  await adb('shell', 'settings', 'put', 'system', 'screen_off_timeout', '2147483647')
  // Chrome sin su bienvenida, que en un teléfono recién armado se queda con la pantalla al abrir un enlace.
  await adb('shell', "echo '_ --disable-fre --no-first-run' > /data/local/tmp/chrome-command-line")
  await adb('shell', 'am', 'set-debug-app', '--persistent', 'com.android.chrome')
  return true
}

/** Instala la app desde cero (sin lo guardado de antes) y la abre. */
export async function instalar(apk = join(repo, 'movil', 'apk', 'Iridium.apk')): Promise<void> {
  await adb('uninstall', PAQUETE).catch(() => '')
  await adb('install', '-r', apk)
  await abrir()
}

export const abrir = () => adb('shell', 'am', 'start', '-n', `${PAQUETE}/.MainActivity`)

/** Cierra el teléfono y espera a que no quede nada suyo: uno a medio cerrar no deja prender el siguiente. */
async function cortar(): Promise<void> {
  const exe = join(sdk, 'platform-tools', 'adb.exe')
  const o = { env, windowsHide: true, timeout: 5_000 }
  await correr(exe, ['-s', SERIE, 'emu', 'kill'], o).catch(() => '')
  for (let i = 0; i < 20 && (await vivo()); i++) await esperar(500)
  await correr(exe, ['kill-server'], o).catch(() => '')
  // Solo lo que corre desde su carpeta; a los 10 segundos, por las malas.
  const orden = `$d = $env:IRIDIUM_SDK + '\\'; for ($i = 0; $i -lt 40; $i++) { $p = @(Get-CimInstance Win32_Process -Property ProcessId, ExecutablePath | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($d, 'OrdinalIgnoreCase') }); if (!$p) { exit }; if ($i -ge 20) { $p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } }; Start-Sleep -Milliseconds 500 }`
  await correr('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', orden], {
    env: { ...env, IRIDIUM_SDK: sdk },
    windowsHide: true,
    timeout: 90_000,
  })
}

/** Lo apaga si es de esta carpeta; si lo está usando otro proyecto, falla y no lo toca. */
export async function apagar(): Promise<void> {
  usar(base, yo)
  if (!existsSync(join(base, 'uso.json')) && (await vivo())) await tomarUso(base, yo, vivo, cortar)
  await cortar()
  soltarUso(base, yo)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [accion, dato] = process.argv.slice(2)
  const desde = Date.now()
  if (accion === 'preparar') {
    await tomarUso(base, yo, vivo, cortar)
    await preparar()
    if (!(await vivo())) soltarUso(base, yo)
  } else if (accion === 'prender') console.log((await prender()) ? 'Prendido' : 'Ya estaba prendido')
  else if (accion === 'instalar') await instalar(dato)
  else if (accion === 'captura' && dato) await captura(dato)
  else if (accion === 'apagar') await apagar()
  else throw new Error('preparar | prender | instalar [apk] | captura <png> | apagar')
  console.log(`${Math.round((Date.now() - desde) / 1000)} s`)
}
