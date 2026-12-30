# Los scripts: `docs/scripts.md`

Lo que el usuario ejecuta a mano va acá, nunca en el chat. Cada script es un botón:

```markdown
# Scripts

## Abrir la app
La que está instalada, con los últimos cambios.
**Ejecutar:** `%LOCALAPPDATA%\Programs\alfa\Alfa.exe`
**Marca:** ejecutar · escritorio

## Actualizar la app
Arma la versión nueva. Si la app está abierta, entra cuando la cierres.
**Ejecutar:** `npm run actualizar`
**Marca:** armar · abierta

## Abrir en modo desarrollo
Abre la app con datos de prueba.
**Ejecutar:** `npm run dev`

## Instalar dependencias
Una vez, o cuando la IA lo pida.
**Ejecutar:** `npm install`
**Carpeta:** `app`

## Ver las capturas
**Abrir:** `docs/capturas`
```

- Un `##` por script con lo que hace en palabras del usuario, una línea de para qué sirve y **una** línea de acción: `**Ejecutar:**` (un comando, en la raíz o en la `**Carpeta:**` indicada; o un archivo del proyecto, `.exe`, `.msi`, `.bat`, `.lnk`…, que Windows abre) o `**Abrir:**` (una carpeta o un archivo para ver). La línea lleva solo el comando entre comillas invertidas, nada después: lo que haya que saber para correrlo («cerrá la app antes») va en la descripción; si no, Iridium no la lee y el control lo marca.
- **Lo que abre el proyecto lleva su marca**, una línea más, sin comillas: `**Marca:** ejecutar · escritorio` (un programa: `**Ejecutar:**` con su `.exe`), `ejecutar · página` (`**Abrir:**` con un `.html` o una dirección `https://`, que abre el navegador) o `ejecutar · consola` (`**Ejecutar:**` con un comando que se queda corriendo, como un bot o un servidor). Con ella, Iridium muestra **Ejecutar Alfa** en el menú de la tarjeta y en la barra del proyecto, y la descripción del script es lo que dice al pasar el mouse. **Toda app de escritorio se usa instalada y se pone al día sola** (D-282): seguí la receta de la biblioteca `recetas/actualizacion-en-esta-pc.md`. Su `ejecutar · escritorio` es la ruta del `.exe` instalado empezando por una variable de Windows (`%LOCALAPPDATA%\Programs\alfa\Alfa.exe`), nunca una ruta fija (la que empieza con la letra del disco), y el script que la arma lleva `**Marca:** armar · abierta` (`**Ejecutar:**` con un comando que no pregunta nada): Iridium la arma con cada commit aunque esté abierta, y la versión nueva entra al cerrarla, con «Versión nueva lista» en la tarjeta. `**Marca:** armar` sola es la de antes (reemplaza el `.exe`, así que Iridium arma solo con la app cerrada); el control marca `armar · abierta` sin la app instalada. La arma en una copia aparte del último commit, donde no está lo que git ignora: las dependencias (`node_modules`) las pone Iridium; lo demás que haga falta para armar (un programa que se baja, un APK armado aparte) va en ese mismo script, en `**Necesita:**`, con rutas desde la raíz entre comillas invertidas y separadas por ` · ` (`` **Necesita:** `app/recursos/ffmpeg` · `celular/apk` ``), nunca lo que el propio armado genera (`dist`, `target`). Si el usuario la usa en más de una PC y pide que se ponga al día en todas, sobre esa va `recetas/actualizacion-sola.md`. **Una app de Android llega al celular desde Iridium** (D-333): su script de armar deja el último APK con su `apk.json` en `.iridium/apk/` (`recetas/apk-al-celular.md`) y la app de Iridium del celular la ofrece en Apps. Una sola de cada una por proyecto. Se escriben una vez, cuando el proyecto ya tiene algo para usar (o al retomarlo), y se corrigen si cambia cómo se abre o cómo se arma.
- Lo más usado primero, no más de ocho. Las herramientas que usa solo la IA van en el `AGENTS.md`. Se corrige en la misma sesión en que algo cambia. Sin nada que ejecutar: «(Todavía no hay scripts: el proyecto no tiene código.)».
- En una `Q-n`, citá el script (`scripts.md` › Abrir en modo desarrollo) en vez de repetir el comando: Iridium lo muestra en la pregunta como un botón que lo corre. Solo vuelve botón lo que tiene su `##` acá: la ruta de un archivo suelto, no.
- **Dónde va el archivo:** si el script es más que un comando, en `scripts/`, en la raíz (o en la carpeta que el proyecto ya use para eso), y su `##` lo corre: `` **Ejecutar:** `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/limpiar.ps1` ``. Uno de uso frecuente queda acá; uno de una sola vez tiene su `##` mientras la `Q-n` que lo cita está abierta, y se saca al procesarla (el archivo queda).
- **Uno de administrador:** el botón corre sin ese permiso, así que lo pide el propio script. Empieza con esto, y el usuario solo toca el botón de la pregunta y acepta el cartel de Windows:
  ```powershell
  $yo = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
  if (-not $yo.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    try { $p = Start-Process powershell.exe -Verb RunAs -Wait -PassThru -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" }
    catch { Write-Host 'Sin el permiso de administrador no se hizo nada.'; exit 1 }
    exit $p.ExitCode
  }
  ```
  Lo que sigue corre en otra ventana, que se cierra al terminar, y desde otra carpeta: usá rutas desde `$PSScriptRoot` y dejá el resultado en un archivo al lado (`scripts/limpiar.log`, que git ignora), para leerlo al procesar la respuesta. La descripción del script y el `Contexto:` de la `Q-n` (de tipo tarea) avisan que Windows va a pedir permiso.
