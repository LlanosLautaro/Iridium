# Las pruebas no ocupan la pantalla del usuario

**Resumen:** mientras corren las pruebas no aparece ninguna ventana ni consola, no se roba el foco ni suena nada. Todos los proyectos · escritorio, página.
**Clase:** receta
**Para:** todos · escritorio (Electron), página, consola (no le toca)
**Se aplica:** al armar las pruebas de un proyecto, al retomar uno que ya las tiene, y con la novedad del framework.
**Fuente:** propia, probada en Iridium y en una app de muestra (D-072, S-9)
**Revisada:** 2026-12-23

Mientras corren las pruebas, el usuario sigue usando la PC: no aparece ninguna ventana ni consola, no pierde el foco ni oye nada. Las capturas de las pruebas salen igual que antes. Es la receta de Iridium (probada también en una app de muestra que no es Iridium) y se le cuenta al usuario por eso, no por su código.

## Página (Playwright con el navegador)
Playwright ya abre el navegador sin ventana si no se le pide otra cosa. No pongas `headless: false` ni `--headed` en la configuración ni en el script de las pruebas; para mirarlas una vez, `--headed` a mano. Si la prueba levanta un servidor (`webServer`), que corra sin abrir el navegador del usuario (nada de `open` ni `BROWSER`).

## Escritorio (Electron)
Electron no tiene un modo sin ventana: la ventana tiene que existir para que la prueba la use y saque capturas. Se abre donde no se ve, con una variable de la app que **solo prenden las pruebas** (`<APP>_OCULTA`, con el nombre de la app). Fuera de las pruebas, la app no cambia.

1. **La configuración de Playwright la prende**, y deja mirarlas con `=0`:
   ```ts
   // playwright.config.ts, antes de defineConfig
   process.env.ALFA_OCULTA ??= '1'
   ```
   Las herramientas que abren la app para sacar capturas la prenden igual.
2. **En el proceso principal**, antes de `app.whenReady()`: Chromium deja de dibujar una ventana que cree tapada, y fuera de la pantalla la daría por tapada.
   ```ts
   const oculta = process.env.ALFA_OCULTA === '1'
   if (oculta) app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion')
   ```
3. **La ventana**: fuera de la pantalla, sin botón en la barra de tareas, sin pausa en segundo plano, muda, y se muestra sin activarse (así no roba el foco).
   ```ts
   const v = new BrowserWindow({
     show: false,
     ...(oculta ? { x: -20_000, y: -20_000, skipTaskbar: true } : {}),
     webPreferences: { backgroundThrottling: !oculta /* , lo que ya tenía */ },
   })
   if (oculta) v.webContents.setAudioMuted(true)
   v.once('ready-to-show', () => (oculta ? v.showInactive() : v.show()))
   ```
   Cada ventana que abra la app (un aviso, una ventanita de progreso) va igual. Si la app usaba `show: true`, pasa a `show: false` con el `ready-to-show`.
4. **Las consolas y los programas que abre la app** (un script, un ayudante), escondidos y sin quedarse abiertos:
   ```ts
   spawn('cmd.exe', ['/d', '/s', oculta ? '/c' : '/k', comando], { windowsHide: oculta })
   ```
5. **Lo que la app recuerda de su ventana** (el lugar, el tamaño, maximizada): con la variable no lo lee ni lo guarda. Si lo leyera, la abriría maximizada a la vista; si lo guardara, la próxima vez el usuario la abriría fuera de la pantalla.
   ```ts
   const como = oculta ? null : leerVentanaGuardada()
   v.on('close', () => { if (!oculta) guardarVentana(v) })
   ```
6. **Lo que trae la ventana al frente** (`focus()`, `maximize()`, `flashFrame()`, `app.focus()`, un aviso de Windows con `Notification`, un sonido): con la variable no se llama. Tampoco lo que corre solo en la app instalada (actualizar, publicar), que en las pruebas no va.
7. **Lo que no se puede esconder** (abrir el navegador, VS Code, el explorador) no se hace en las pruebas: una variable de las pruebas lo cambia por algo que la prueba puede mirar.

8. **Un programa que tiene que seguir vivo al terminar el comando** (un emulador, un servidor): no con `detached: true`. En Windows eso lo deja sin consola y `windowsHide` no cuenta: si a su vez abre otro programa de consola, Windows le da una nueva, a la vista. Se lanza con PowerShell, que le da una escondida: `Start-Process -FilePath … -ArgumentList … -WindowStyle Hidden`, llamado con `windowsHide: true`.

Si las pruebas no son de Playwright, lo mismo: la variable la prende su herramienta.

## Juego (Godot, Unreal)
La ventana escondida, el sonido apagado y un jugador automático: `juegos/pruebas-de-un-juego.md`.

## Consola
Una herramienta de consola no abre ventanas: no le toca. Si abre algo (un navegador, un archivo), va como el punto 7 de Escritorio.

## Cómo se prueba
- La IA corre las pruebas enteras y mira que pasen igual que antes, con las capturas iguales (no en blanco).
- Con el usuario, una `Q-n` de prueba con casillas: con las pruebas corriendo (la IA las larga o le dice qué script usar), seguir usando la PC: que no aparezca ninguna ventana ni consola, que no pierda el foco de lo que está escribiendo y que no suene nada.

## Dónde buscar más
- Playwright con Electron: https://playwright.dev/docs/api/class-electron
- Las opciones de la ventana de Electron (`show`, `skipTaskbar`, `focusable`): https://www.electronjs.org/docs/latest/api/browser-window
