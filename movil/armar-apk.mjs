// Arma el APK de la app del celular (frente Android, `diseno-tecnico.md` › Armar el APK; D-297): las pantallas con
// Vite, las copia a Android (`cap sync`) y arma el APK firmado con Gradle. Usa el Java y el SDK de Android de
// `movil/.herramientas/` (fuera del repo) y la firma de `movil/.herramientas/firma/`, que crea la primera vez. Deja el
// APK en `movil/apk/Iridium.apk`.
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const aca = dirname(fileURLToPath(import.meta.url))
const herramientas = join(aca, '.herramientas')
const java = join(herramientas, 'jdk')
const sdk = join(herramientas, 'sdk')
for (const [que, donde] of [
  ['Java 21', java],
  ['el SDK de Android', sdk],
])
  if (!existsSync(donde)) throw new Error(`Falta ${que} en ${donde}`)

// Gradle también guarda lo suyo ahí, no en la carpeta del usuario.
const env = {
  ...process.env,
  JAVA_HOME: java,
  ANDROID_HOME: sdk,
  ANDROID_SDK_ROOT: sdk,
  GRADLE_USER_HOME: join(herramientas, 'gradle'),
}
env.PATH = `${join(java, 'bin')};${env.PATH ?? ''}`
// Los .exe van directo; `npx` y `gradlew.bat` piden la consola de Windows (y sus argumentos con espacios, comillas).
const correr = (programa, args, cwd = aca) =>
  execFileSync(programa, args, {
    cwd,
    env,
    stdio: 'inherit',
    shell: !programa.endsWith('.exe'),
    windowsHide: true,
  })

// La firma: una sola vez, con una clave al azar guardada al lado. Respaldala: sin ella no hay versiones nuevas.
const firma = join(herramientas, 'firma', 'iridium.jks')
const claveFirma = join(herramientas, 'firma', 'clave.txt')
if (!existsSync(firma)) {
  mkdirSync(dirname(firma), { recursive: true })
  const clave = randomBytes(18).toString('base64url')
  writeFileSync(claveFirma, clave)
  correr(join(java, 'bin', 'keytool.exe'), [
    '-genkeypair',
    '-keystore',
    firma,
    '-alias',
    'iridium',
    '-keyalg',
    'RSA',
    '-keysize',
    '4096',
    '-validity',
    '36500',
    '-storepass',
    clave,
    '-keypass',
    clave,
    '-dname',
    'CN=Iridium',
  ])
}
const clave = readFileSync(claveFirma, 'utf8').trim()

const { version } = JSON.parse(readFileSync(join(aca, 'package.json'), 'utf8'))
const [a = 0, b = 0, c = 0] = version.split('.').map(Number)
const codigo = a * 10000 + b * 100 + c

writeFileSync(join(aca, 'android', 'local.properties'), `sdk.dir=${sdk.replaceAll('\\', '/')}\n`)
correr('npx', ['vite', 'build'])
correr('npx', ['cap', 'sync', 'android'])
correr(
  '.\\gradlew.bat',
  [
    'assembleRelease',
    '--no-daemon',
    '-q',
    `-PiridiumFirma="${firma}"`,
    `-PiridiumFirmaClave=${clave}`,
    `-PiridiumVersionCode=${codigo}`,
    `-PiridiumVersionName=${version}`,
  ],
  join(aca, 'android'),
)

const salida = join(aca, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
mkdirSync(join(aca, 'apk'), { recursive: true })
copyFileSync(salida, join(aca, 'apk', 'Iridium.apk'))
console.log(`Listo: movil/apk/Iridium.apk (versión ${version})`)
