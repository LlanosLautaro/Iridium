# La app de escritorio se pone al día sola

**Resumen:** toda app de escritorio se usa instalada y se pone al día sola en la PC de su código; abierta, avisa «Versión nueva lista» y entra al cerrarla. Siempre, desde que hay algo para usar. App, herramienta, juego · escritorio.
**Clase:** receta
**Para:** app, herramienta, juego · escritorio (Electron)
**Se aplica:** siempre, a toda app de escritorio: desde que tiene algo para usar (hito 7) y al retomar una que todavía se arma o se instala a mano.
**Fuente:** propia, probada con una app de prueba armada e instalada de verdad (T-193, D-282; `tools/probar-actualizacion-en-esta-pc.ts` en el repo de Iridium)
**Revisada:** 2026-12-25

Toda app de escritorio de un proyecto se usa **instalada** y queda al día sola en la PC donde está su código, como Iridium: sin GitHub, sin internet y sin que el usuario corra nada. Se le cuenta por sus consecuencias:

- Con cada commit, Iridium arma la versión nueva escondida, sin IA y sin gastar uso.
- **Cerrada**, la instala en el momento.
- **Abierta**, la deja lista sin tocarla: la app muestra «Versión nueva lista · entra al cerrar» con **Reiniciar ahora**, y en la tarjeta de Iridium se ve «Versión nueva lista». Si no toca nada, entra la próxima vez que la cierre.
- Los datos del usuario no se tocan, y la app muestra su número de versión (en Acerca de o en Ajustes).
- Para que llegue también a otra PC, sobre esta va `recetas/actualizacion-sola.md` (publicar las versiones), solo si el usuario lo pide.

## Cómo funciona
El armado deja el instalador de la versión nueva y un `lista.json` (`{ "version": "1.4.27", "instalador": "Alfa-Setup-1.4.27.exe" }`) en la **carpeta de versiones**, `%LOCALAPPDATA%\<name>-versiones` (el `name` del `package.json`), sin tocar la app instalada en `%LOCALAPPDATA%\Programs\<name>`. Si la app está cerrada, el mismo armado corre el instalador. Si está abierta, la app ve el `lista.json` (al abrirse y cada 30 segundos), avisa, y al cerrarse corre el instalador escondido; **Reiniciar ahora** hace lo mismo y la vuelve a abrir. Al abrirse ya puesta, borra los instaladores que sobran.

## La receta
1. **El instalador, por usuario.** En la configuración de electron-builder (`electron-builder.yml`, o `build` en el `package.json`), NSIS sin pedir permisos y con el número en el nombre:
   ```yaml
   win:
     target: nsis
   nsis:
     oneClick: true
     perMachine: false
     runAfterFinish: false
     include: build/instalador.nsh
   artifactName: ${productName}-Setup-${version}.${ext}
   directories:
     output: dist
   ```
   Instala en `%LOCALAPPDATA%\Programs\<name>\<productName>.exe`, con su acceso en el escritorio y en Inicio, y queda en «Aplicaciones instaladas». Sin firma de código, Windows avisa la primera vez que se instala a mano; las actualizaciones no. `build/instalador.nsh` va tal cual (más abajo): sin él, si Windows no suelta un archivo de la versión de antes, el instalador escondido se queda esperando un cartel que nadie contesta. Con él, termina, la versión de antes queda entera y la nueva se prueba otra vez la próxima vez que se cierre la app.
2. **El número de versión crece en cada armado:** el tercer número es la cantidad de commits (`1.4.27`); el del medio sube a mano al cerrar algo grande. Lo pone el script de armar, no se escribe en el `package.json`.
3. **El script de armar**, `scripts/actualizar.mjs`, tal cual; solo se cambian las dos líneas de «Lo propio del proyecto». En el `package.json`, `"actualizar": "node scripts/actualizar.mjs"`.
4. **La pieza que se actualiza**, `actualizacion.mjs` en el proceso principal, tal cual (en un proyecto con TypeScript va como `.ts`, con los tipos de los parámetros). Se prende cuando la app está lista:
   ```js
   import { actualizarSola } from './actualizacion.mjs'
   const actualizacion = actualizarSola({
     nombre: 'alfa', // el name del package.json
     alHaberVersion: (version) => ventana.webContents.send('version-lista', version),
   })
   ipcMain.on('reiniciar-ahora', () => actualizacion.reiniciar())
   ```
   El aviso lo dibuja la ventana con las piezas de su design system: discreto, sin tapar el trabajo, con «Versión nueva lista · entra al cerrar» y el botón **Reiniciar ahora**. Si el aviso llega antes de que la ventana cargue, guardá la versión y mostralo al cargar. Solo corre en la app instalada (`app.isPackaged`): nunca en desarrollo ni en las pruebas.
5. **`docs/scripts.md`**: lo que abre la app es la instalada, con una variable de Windows, y el script de armar lleva la marca `armar · abierta`, que le dice a Iridium que la puede armar aunque la app esté abierta:
   ```markdown
   ## Abrir Alfa
   La que está instalada, con los últimos cambios.
   **Ejecutar:** `%LOCALAPPDATA%\Programs\alfa\Alfa.exe`
   **Marca:** ejecutar · escritorio

   ## Actualizar Alfa
   Arma la versión nueva. Si Alfa está abierta, entra cuando la cierres.
   **Ejecutar:** `npm run actualizar`
   **Marca:** armar · abierta
   ```
   Iridium la arma en una copia aparte del último commit, para no esperar a la IA. Ahí no está lo que git ignora: las dependencias las pone Iridium, y si el armado usa algo más (un programa que se baja, un APK armado aparte), ese script lleva además `` **Necesita:** `app/recursos/ffmpeg` · `celular/apk` ``. Si falla en la copia, se arma en la carpeta del proyecto cuando la IA termina, y la versión nueva llega más tarde; por qué falló queda en `armado-fallado.log`, en `%APPDATA%\Centro de Desarrollo\armados\<carpeta del proyecto>-…`.

   La primera vez, el usuario corre **Actualizar Alfa** (o espera al próximo commit) y la app queda instalada. Los scripts que instalaban o armaban a mano ya no hacen falta: se sacan.

### `build/instalador.nsh`
```nsis
; instalador.nsh — el instalador escondido (/S) no se queda esperando un cartel si un archivo de la versión de antes está
; en uso: se contesta solo y termina con 2 (receta de la biblioteca de Iridium, «La app de escritorio se pone al día sola»).
!macro revisarDesinstalado
  ${if} ${Errors}
    DetailPrint `Uninstall was not successful. Not able to launch uninstaller!`
  ${elseif} $R0 != 0
    MessageBox MB_OK|MB_ICONEXCLAMATION "$(uninstallFailed): $R0" /SD IDOK
    DetailPrint `Uninstall was not successful. Uninstaller error code: $R0.`
    SetErrorLevel 2
    Quit
  ${endif}
!macroend

!macro customUnInstallCheck
  !insertmacro revisarDesinstalado
!macroend

!macro customUnInstallCheckCurrentUser
  !insertmacro revisarDesinstalado
!macroend
```

### `scripts/actualizar.mjs`
```js
// actualizar.mjs — arma la versión nueva de la app y la deja lista (receta de la biblioteca de Iridium, «La app de
// escritorio se pone al día sola»). Lo corre Iridium (la marca `armar · abierta` de docs/scripts.md) o el usuario.
// Con la app cerrada, la instala; abierta, la deja lista y la app la pone al cerrarse.
import { execFileSync, execSync } from 'node:child_process'
import { closeSync, copyFileSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// ---- Lo propio del proyecto ----
const PRODUCTO = 'Alfa' // el productName: el nombre del .exe instalado
const COMPILAR = 'npm run build' // lo que deja el código listo para empaquetar; '' si no hace falta
// --------------------------------

const raiz = join(import.meta.dirname, '..')
const nombre = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).name
const base = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).version.split('.').slice(0, 2).join('.')
const commits = execSync('git rev-list --count HEAD', { cwd: raiz, encoding: 'utf8' }).trim()
const version = `${base}.${commits}`
const locales = process.env.LOCALAPPDATA
const versiones = join(locales, `${nombre}-versiones`)
const instalada = join(locales, 'Programs', nombre, `${PRODUCTO}.exe`)
const correr = (comando) => execSync(comando, { cwd: raiz, stdio: 'inherit' })

console.log(`Arma ${PRODUCTO} ${version}`)
if (COMPILAR) correr(COMPILAR)
correr(`npx --no-install electron-builder --win nsis --publish never -c.extraMetadata.version=${version}`)
const archivo = `${PRODUCTO}-Setup-${version}.exe`
const instalador = join(raiz, 'dist', archivo)

// Los instaladores viejos sobran (cada uno pesa lo que la app).
const borrarMenos = (carpeta, queda) => {
  for (const f of readdirSync(carpeta))
    if (f !== queda && /-Setup-.*\.exe(\.blockmap)?$/i.test(f)) rmSync(join(carpeta, f), { force: true })
}
borrarMenos(join(raiz, 'dist'), archivo)

// La versión nueva, lista, sin tocar la instalada. lista.json se escribe al final y de una vez.
mkdirSync(versiones, { recursive: true })
copyFileSync(instalador, join(versiones, archivo))
writeFileSync(join(versiones, 'lista.json.tmp'), JSON.stringify({ version, instalador: archivo }))
renameSync(join(versiones, 'lista.json.tmp'), join(versiones, 'lista.json'))
try {
  borrarMenos(versiones, archivo)
} catch {} // la que está poniendo la app al cerrarse; se borra la próxima vez

// Abierta (Windows tiene su .exe trabado): entra al cerrarla. Cerrada o sin instalar: se instala ahora.
let abierta = false
try {
  closeSync(openSync(instalada, 'r+'))
} catch (e) {
  abierta = e.code === 'EBUSY'
}
if (abierta) console.log(`${PRODUCTO} está abierta: la ${version} entra cuando la cierres.`)
else {
  execFileSync(join(versiones, archivo), ['/S'], { stdio: 'inherit' })
  console.log(`${PRODUCTO} ${version} instalada.`)
}
```

### `actualizacion.mjs`
```js
// actualizacion.mjs — la app se pone al día sola en esta PC (receta de la biblioteca de Iridium, «La app de escritorio
// se pone al día sola»). Va en el proceso principal. Mira la carpeta de versiones que deja `scripts/actualizar.mjs`,
// avisa cuando hay una versión más nueva y la pone al cerrar (o con Reiniciar ahora).
import { spawn } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'

const CADA_MS = 30_000

/** La carpeta donde el armado deja la versión nueva: `%LOCALAPPDATA%\<name>-versiones`. */
export function carpetaDeVersiones(nombre) {
  return join(process.env.LOCALAPPDATA ?? app.getPath('appData'), `${nombre}-versiones`)
}

/** Si la versión `a` es más nueva que `b` (`1.4.10` es más nueva que `1.4.9`). */
export function esMasNueva(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d !== 0) return d > 0
  }
  return false
}

/** La versión que dejó el armado y su instalador, o null. */
function leerLista(carpeta) {
  try {
    const l = JSON.parse(readFileSync(join(carpeta, 'lista.json'), 'utf8'))
    const instalador = join(carpeta, String(l.instalador))
    return typeof l.version === 'string' && existsSync(instalador) ? { version: l.version, instalador } : null
  } catch {
    return null
  }
}

/**
 * Prende la actualización sola. `nombre`: el name del package.json. `alHaberVersion(version)`: muestra el aviso «Versión
 * nueva lista · entra al cerrar» con Reiniciar ahora. Devuelve `reiniciar()`, para ese botón.
 */
export function actualizarSola({ nombre, alHaberVersion, registrar = console.log }) {
  if (!app.isPackaged) return { reiniciar() {} }
  const carpeta = carpetaDeVersiones(nombre)
  const nueva = () => {
    const l = leerLista(carpeta)
    return l && esMasNueva(l.version, app.getVersion()) ? l : null
  }
  // Ya está puesta: los instaladores que quedaron sobran (el que todavía corre, se borra la próxima vez).
  if (!nueva())
    for (const f of existsSync(carpeta) ? readdirSync(carpeta) : [])
      if (/\.exe$/i.test(f))
        try {
          rmSync(join(carpeta, f), { force: true })
        } catch {}
  let avisada = null
  const mirar = () => {
    const l = nueva()
    if (l && l.version !== avisada) {
      avisada = l.version
      registrar(`Actualización: la ${l.version} está lista`)
      alHaberVersion(l.version)
    }
  }
  mirar()
  const reloj = setInterval(mirar, CADA_MS)
  let poniendo = false
  const poner = (abrirDespues) => {
    const l = nueva()
    if (!l || poniendo) return false
    poniendo = true
    registrar(`Actualización: pone la ${l.version}${abrirDespues ? ' y la abre' : ''}`)
    const args = ['--updated', '/S', ...(abrirDespues ? ['--force-run'] : [])]
    spawn(l.instalador, args, { detached: true, stdio: 'ignore', windowsHide: true }).unref()
    return true
  }
  app.on('will-quit', () => {
    clearInterval(reloj)
    poner(false)
  })
  return {
    reiniciar() {
      if (poner(true)) app.quit()
    },
  }
}
```

## Si ya se actualizaba de otra forma
- **Se armaba en la carpeta del proyecto** (`dist/win-unpacked/…`) con `**Marca:** armar`: pasa a instalada con los pasos de arriba. Los datos quedan donde estaban (Electron los guarda por el nombre de la app, no por dónde está el `.exe`).
- **Ya se usaba instalada** con un `armar` que arma el instalador y lo corre (`… && instalador\Alfa-instalador.exe /S`): el script de armar pasa a ser `scripts/actualizar.mjs` y la marca, `armar · abierta`.
- **Ya publica sus versiones** (`recetas/actualizacion-sola.md`): las dos conviven. En la PC del código manda esta; electron-updater se prende solo donde no hay carpeta de versiones (`if (!existsSync(carpetaDeVersiones(nombre))) autoUpdater.checkForUpdates()`), y el script de publicar va después de `scripts/actualizar.mjs`.

## Cómo se prueba
- **Lo que hace la IA**, con instaladores de verdad: armar la app (`npm run actualizar`) con la app cerrada y ver que queda instalada con su número; abrirla, hacer un commit, armar de nuevo y ver que el instalado no cambió, que la app avisa y que, al cerrarla, al abrirla de nuevo tiene la versión nueva con sus datos. Después **Reiniciar ahora**: se cierra, se pone y se abre sola. Iridium lo prueba así con una app de prueba (`tools/probar-actualizacion-en-esta-pc.ts` en su repo).
- **Con el usuario** (una `Q-n` de prueba): con la app abierta, un cambio chico de la IA; en un rato, el aviso en la app y «Versión nueva lista» en su tarjeta de Iridium; Reiniciar ahora y ver el cambio; y otra vez cerrándola en lugar de reiniciar.

## Dónde buscar más
- Cómo arma el instalador electron-builder (NSIS en Windows): https://www.electron.build/nsis
- El ciclo de vida de la app en Electron (`will-quit`, `app.quit`): https://www.electronjs.org/docs/latest/api/app
