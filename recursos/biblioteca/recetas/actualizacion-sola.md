# Una app de escritorio que se actualiza sola en todas las PC

**Resumen:** sobre la anterior, la app se pone al día también en otras PC desde sus versiones publicadas; solo si el usuario la pide. App, herramienta · escritorio.
**Clase:** receta
**Para:** app, herramienta · escritorio (Electron, instalada)
**Se aplica:** solo cuando el usuario la pide (no llega como novedad).
**Fuente:** propia, probada de punta a punta en Iridium (D-207)
**Revisada:** 2026-12-07

Para una app de escritorio de Electron que el usuario usa **instalada** y en **más de una PC**. Va **sobre** `recetas/actualizacion-en-esta-pc.md`, que toda app de escritorio ya tiene: esa la pone al día en la PC del código; esta suma publicar las versiones para las otras. Es la receta que usa Iridium (probada de punta a punta) y se le cuenta por sus consecuencias, no por su código.

## Cómo queda
- **En la PC del código:** como en `recetas/actualizacion-en-esta-pc.md` (Iridium la arma con cada commit, aunque esté abierta, y entra al cerrarla); al terminar de armar, el mismo script la **publica** en GitHub.
- **En las otras PC:** no hace falta el código ni herramientas. La app, al abrirse, mira si hay una versión publicada más nueva, la baja sola (solo lo que cambió) y entra al cerrarla. Se instala a mano una sola vez.
- Los datos del usuario no se tocan al instalar, actualizar ni desinstalar.

## La receta
1. **Un número de versión que crece en cada armado.** La app solo instala un número mayor que el suyo. Lo simple: el tercer número cuenta los commits desde que cambió el del medio (`1.0.0` → `1.0.12`; lo calcula el script de armar y lo pone en el `version` del armado), y el del medio sube al cerrar algo grande. Una fecha y hora (`2026.1127.1530`) también sirve.
2. **El instalador, por usuario.** electron-builder con NSIS, sin pedir permisos de administrador (`nsis.oneClick: true`, `perMachine: false`): instala en `%LOCALAPPDATA%\Programs\<nombre>` con su acceso en el escritorio y el menú Inicio, y queda en «Aplicaciones instaladas». El nombre del instalador lleva el número (`artifactName: ${productName}-Setup-${version}.${ext}`): la app busca el `.blockmap` de la versión anterior por ese número para bajar solo lo que cambió. Sin firma de código, Windows avisa la primera vez que se instala a mano; las actualizaciones no.
3. **De dónde se actualiza.** `publish: { provider: github, owner: <dueño>, repo: <repo de las versiones> }` en la configuración de electron-builder: el instalador lleva adentro `resources/app-update.yml` con esa dirección.
4. **La pieza que se actualiza, en la app** (`electron-updater`, en el proceso principal):
   - Solo en la app instalada (`app.isPackaged`), nunca en desarrollo ni en las pruebas.
   - `autoDownload = true`, `autoInstallOnAppQuit = true`; mira unos segundos después de abrir y cada seis horas (`checkForUpdates`).
   - Al bajar una (`update-downloaded`), un aviso discreto, «Versión nueva lista · entra al cerrar», con **Reiniciar ahora** (`quitAndInstall(true, true)`).
   - Escucha `error` y lo anota en el registro de la app: sin red o sin versiones no molesta al usuario.
5. **Publicar** (un script del proyecto, p. ej. `npm run publicar`): crea en GitHub la versión `v<número>` y le sube el instalador, su `.blockmap` y `latest.yml`. Antes de subir nada, **el repaso de privacidad** (abajo): si frena, no publica. Usa la sesión de GitHub de git (`git credential fill`): **nunca una clave escrita en el repo ni en la app**. Si esa versión ya está publicada, no hace nada; borra las viejas y deja las últimas 5 (cada una pesa lo que el instalador). Sin red, lo dice y termina sin error: el próximo armado la publica.
   - **El repaso de privacidad** (D-304): lo que sale en GitHub lo puede bajar cualquiera, así que antes de crear la versión el script corre `iridium-repaso` sobre el instalador que va a subir, con el texto de la versión si lleva uno. Lo deja Iridium en su carpeta de herramientas (en el PATH de todo lo que corre Iridium, con su 7-Zip): abre el instalador sin instalarlo y busca la carpeta de proyectos, la del usuario, el correo de git, los nombres de los otros proyectos y claves. Lo que escribió el proyecto frena; lo de las dependencias solo avisa. Dice qué y dónde, nunca lo encontrado. Sale con `0` (sigue; los avisos se muestran), `1` (frena) o `2` (no pudo repasar: Iridium nunca se abrió en esta PC, o el instalador no es de electron-builder). Con `1` o `2` el script **no publica y termina con error**, con lo que dijo el repaso a la vista: la app de esta PC ya quedó al día, y el próximo armado, con el arreglo commiteado, publica. Desde el script (Node):
     ```js
     const repaso = process.env.PATH.split(path.delimiter)
       .map((d) => path.join(d, 'repaso', 'iridium-repaso.mjs')).find((f) => fs.existsSync(f))
     if (!repaso) throw new Error('No está el repaso de privacidad de Iridium: armá la app desde Iridium.')
     const r = spawnSync(process.execPath, [repaso, instalador, '--notas', notas], { stdio: 'inherit' })
     if (r.status !== 0) throw new Error('No se publica: mirá arriba lo que encontró el repaso.')
     ```
6. **El armado la encadena** después de `scripts/actualizar.mjs` (la receta de esta PC): `"actualizar": "node scripts/actualizar.mjs && npm run publicar"`, con la marca `armar · abierta`. Como publicar no falla por la red, un armado sin conexión igual queda listo en esta PC.
7. **Las dos piezas conviven.** En la PC del código manda la de esta PC; electron-updater se prende solo donde no hay carpeta de versiones (`if (!existsSync(carpetaDeVersiones(nombre))) autoUpdater.checkForUpdates()`), así la misma versión no se pone dos veces.

## Si el repositorio es privado
electron-updater no puede leer las versiones de un repositorio privado sin una clave, y una clave dentro de la app viaja en el instalador: cualquiera que lo tenga puede sacarla. Es una decisión del usuario (una `Q-n` en ese proyecto), con estas opciones:
- **Un repositorio público solo para las versiones** (`<app>-versiones`, sin código; recomendada): el código sigue privado y `publish` apunta a ese. Lo publicado (el instalador) sí lo puede bajar cualquiera que encuentre el repositorio.
- **Hacer público el repositorio del código**, si no tiene nada que proteger (es lo que hace Iridium).
- **Bajar las versiones a mano en las otras PC**, como antes.

## Cómo se prueba
- El repaso, sin publicar: `iridium-repaso dist\<nombre>-Setup-<número>.exe` en una terminal de Iridium sobre el último instalador; tiene que decir «El repaso no encontró nada que frene». Si frena, se arregla en el código antes del próximo armado.
- Con instaladores de verdad, sin la otra PC: armar dos versiones con distinto número, instalar la primera, servir la segunda con un servidor local (`setFeedURL({ provider: 'generic', url })`, prendido solo por una variable de las pruebas) y ver que la baja y entra al cerrar con los datos intactos. Iridium lo hace así en su repo (`tools/probar-instalador.ts`).
- Con el usuario: un commit en la PC del código y, en la otra, abrir la app, cerrarla y volver a abrirla: tiene que ser la versión nueva (que la app muestre su número, en Acerca de o en Ajustes, ayuda a mirarlo). Va como `Q-n` de prueba.

## Dónde buscar más
- electron-updater, la parte de Electron que baja e instala las versiones: https://www.electron.build/auto-update
- Cómo arma el instalador electron-builder (NSIS en Windows): https://www.electron.build/nsis
