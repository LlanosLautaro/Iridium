// Arma el APK de la app del celular (frente Android, `diseno-tecnico.md` › Armar el APK; D-297): las pantallas con
// Vite, las copia a Android (`cap sync`) y arma el APK firmado con Gradle. Usa el Java y el SDK de Android de
// `movil/.herramientas/` (fuera del repo) y la firma de `movil/.herramientas/firma/`, que crea la primera vez. Deja el
// APK en `movil/apk/Iridium.apk` y lo publica para el celular (AN-I4): una copia con su versión y su huella en
// `celular-app/` de los datos de Iridium, de donde la PC se la da a la app instalada cuando pregunta si hay una nueva.
// Y otra en `.iridium/apk/` del proyecto, para hacerla pública desde la Tienda (T-257).
import { execFileSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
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
// Desde la consola de Windows se llama `Path`: con las dos, valdría solo la nueva y `npx` no aparece.
delete env.Path
env.PATH = `${join(java, 'bin')};${process.env.PATH ?? ''}`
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

// Publicarlo para el celular (AN-I4, `diseno-tecnico.md` › La app se pone al día). Primero el APK con su versión en el
// nombre y después `version.json`, cada uno con un nombre temporal y renombrado: la PC nunca da uno a medio copiar.
// Con IRIDIUM_DATOS (las pruebas), en esa carpeta.
const datos = process.env.IRIDIUM_DATOS ?? join(process.env.APPDATA ?? '', 'Centro de Desarrollo')
const publicada = join(datos, 'celular-app')
mkdirSync(publicada, { recursive: true })
const contenido = readFileSync(salida)
const archivo = `Iridium-${version}.apk`
writeFileSync(join(publicada, `${archivo}.tmp`), contenido)
renameSync(join(publicada, `${archivo}.tmp`), join(publicada, archivo))
const datosVersion = {
  version,
  codigo,
  bytes: contenido.length,
  sha256: createHash('sha256').update(contenido).digest('hex'),
  archivo,
}
writeFileSync(join(publicada, 'version.json.tmp'), `${JSON.stringify(datosVersion, null, 2)}\n`)
renameSync(join(publicada, 'version.json.tmp'), join(publicada, 'version.json'))
for (const viejo of readdirSync(publicada))
  if (/^Iridium-.*\.apk(\.tmp)?$/.test(viejo) && viejo !== archivo)
    rmSync(join(publicada, viejo), { force: true })
console.log(`Publicada para el celular: la app ${version} se ofrece sola la próxima vez que la abras.`)

// Para la Tienda (T-257, D-338; biblioteca › recetas/apk-al-celular.md): el mismo APK en `.iridium/apk/` del proyecto,
// con su `apk.json`, que es donde la Tienda lee la app de Android de un proyecto para Hacerla pública. El APK primero y
// `apk.json` al final, cada uno renombrado; los viejos se borran. Fuera de git (`.gitignore`).
const paraTienda = join(aca, '..', '.iridium', 'apk')
mkdirSync(paraTienda, { recursive: true })
writeFileSync(join(paraTienda, `${archivo}.parcial`), contenido)
renameSync(join(paraTienda, `${archivo}.parcial`), join(paraTienda, archivo))
const fichaApk = { paquete: 'ar.iridium.movil', version, codigo, archivo }
writeFileSync(join(paraTienda, 'apk.json.parcial'), `${JSON.stringify(fichaApk, null, 2)}\n`)
renameSync(join(paraTienda, 'apk.json.parcial'), join(paraTienda, 'apk.json'))
for (const viejo of readdirSync(paraTienda))
  if (/\.apk(\.parcial)?$/.test(viejo) && viejo !== archivo) rmSync(join(paraTienda, viejo), { force: true })
console.log(`Lista para la Tienda: .iridium/apk/${archivo}`)
