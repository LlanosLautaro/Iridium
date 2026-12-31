# Diseño técnico del módulo: Plugins

**Fecha:** 2026-12-03 · **Decisiones:** D-256 (dónde corre y cómo dibuja), D-257 (la UX y este diseño), D-262 (Q-383 C y el acceso completo), D-268 (la vista propia), D-373 (la parte de fondo con Node)
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`. Base: `ux.md`, `investigacion.md` y S-11 (`spikes/S-11-plugins/`). Con la C de Q-383 (D-262): de dónde vino cada plugin decide si se prende solo («Encontrar y prender» › paso 3), y un plugin puede pedir acceso completo.

## Contrato con el núcleo

### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| La vigía (`infra/vigilancia.ts`, `core/vigilancia.ts`) | Ver que aparece, cambia o se borra `.iridium/plugins/` de un proyecto, y despertar a un plugin cuando cambia un archivo que mira |
| Las consolas (`infra/consolas.ts`, W-18) | Correr sus botones con Detener; al terminar, su resultado y las últimas líneas. Con acceso completo, también los comandos de su código (escondidos) |
| Git (`infra/git.ts`) | Saber de dónde vino un plugin: `git status` de su carpeta y el reflog de las ramas (D-262) |
| El cuadro de confirmación de la ventana | Las acciones peligrosas de una fila |
| `escribirAtomico` y los datos de Iridium (`infra/escritura.ts`, `carpeta-iridium.ts`) | Guardar lo prendido de esta PC y los datos de cada plugin |
| El registro (`infra/registro.ts`) | Cada falla, pedido rechazado y aviso de más |
| Los avisos de la ventana (W-4, `marco/Avisos.tsx`) | Plugin nuevo, pide más, se apagó solo y los que da un plugin |
| `citar` (D-196) | **Pedir arreglo** y **Pedir a la IA que lo ponga al día** |
| `zod` | El esquema de la ficha y de las piezas, el mismo en Iridium y en el control |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| `plugins(ruta)` → la lista con su estado, lo que piden y su último panel | Ajustes › Este proyecto, la barra del proyecto |
| `prenderPlugin(ruta, nombre, huella)`, `apagarPlugin(ruta, nombre)`, `quitarPlugin(ruta, nombre)` (Should) | Ajustes |
| `botonPlugin(ruta, nombre, boton)`, `accionPlugin(ruta, nombre, accion, fila)`, `reintentarPlugin(ruta, nombre)` | El panel |
| `verEnPlugin(ruta, nombre, que)` → si lo mostró, no sabe, no está, está apagado o falló | El botón de una cita, en el chat y en la Bandeja |
| `panelVisible(ruta, nombre, visible)` | El panel (despierta al plugin y lo deja dormir) |
| Evento `plugins-cambiaron(ruta)` y `panel-plugin(ruta, nombre, panel)` | La barra, Ajustes y el panel |
| Evento `aviso-plugin` | `Avisos.tsx` |
| `esquemaFicha`, `esquemaPiezas`, `CONTRATOS` (`compartido/plugins.ts`) | El control del framework (`app/control.ts`) |

### Para plugins
- **Versión del contrato:** `1`, la primera. Iridium sabe qué versiones sostiene (`CONTRATOS = [1]`); cuando salga la 2, la 1 se sostiene al menos hasta que salga la 3, y desde que sale la 2 el control avisa en cada proyecto que tenga plugins con la 1 («Pruebas usa la versión 1 del contrato de plugins: la sostiene hasta la 3»).
- **Lo que un plugin puede pedir:** leer (por defecto, todo el proyecto menos `.git/`), avisar, red (las direcciones de su ficha), sus botones y el acceso completo. Es la «huella» que se aprueba al prenderlo lo que llega por git (abajo).

## Estructura interna
| Pieza | Qué hace |
|---|---|
| `src/compartido/plugins.ts` | Reglas puras y tipos: el esquema de la ficha y de las piezas (contrato 1), la huella y si una huella pide más que otra (y qué), el estado de un plugin (nuevo, prendido, apagado, pide más, falló, otra versión), la cuenta de fallas, el tope de avisos, si una ruta pedida cae dentro de lo que puede leer |
| `src/main/infra/plugins.ts` | Leer `.iridium/plugins/*/plugin.json` de un proyecto; `plugins.json` (lo prendido de esta PC) y los datos de cada plugin, en los datos de Iridium |
| `src/main/plugins/` | **El anfitrión**, el único lugar que crea páginas de plugins (como `motor/` con el SDK): la sesión de cada uno, la página escondida, su puente, el tiempo por pedido, despertar, dormir y frenar. Nada fuera de esta carpeta toca un `webContents` de plugin |
| `src/main/plugins/pagina.html`, `src/preload/plugin.ts` | La página que carga `plugin.js` y el puente que le da `$` (solo eso: `contextBridge`, sin Node) |
| `src/main/app/plugins.ts` | Los casos de uso: encontrar, prender, apagar, quitar, correr un botón, atender cada pedido de `$` contra la ficha aprobada, contar fallas, avisar, citar el arreglo |
| `src/main/app/control.ts` | Suma las fichas de plugins a lo que revisa al terminar un turno |
| `src/renderer/marco/ajustes/PluginsProyecto.tsx` | El bloque de Ajustes › Este proyecto |
| `src/renderer/secciones/proyecto/PanelPlugin.tsx` | El panel: la cabecera con los botones y las piezas |
| `src/renderer/secciones/index.ts`, `estado.ts`, `VistaProyecto.tsx` | La barra suma una sección por plugin prendido (`plugin:<carpeta>`), después de Scripts |
| `recursos/plugins/iridium/skills/iridium/` | El framework: «Los plugins» en `SKILL.md` y `referencias/plugins.md` (la ficha, `$`, las piezas, un ejemplo), con su novedad (D-086, D-092) |

## Datos

### En el proyecto (en git)
`.iridium/plugins/<carpeta>/`, con `<carpeta>` en minúsculas y guiones (`pruebas`); es su identidad: cambiarle el nombre a la carpeta es otro plugin.

`plugin.json`, la ficha (contrato 1):
```json
{
  "contrato": 1,
  "nombre": "Pruebas",
  "descripcion": "Corre las pruebas y muestra cómo salieron",
  "icono": "check",
  "botones": [
    { "id": "correr", "texto": "Correr las pruebas", "comando": "pnpm test" },
    { "id": "informe", "texto": "Abrir el informe", "abrir": "coverage/index.html" }
  ],
  "avisa": true,
  "mira": ["src/**", "tests/**"],
  "lee": ["**"],
  "red": [],
  "acceso": "proyecto"
}
```
- `icono`: uno de los íconos de Iridium, por su nombre (si no existe, el control lo marca y se usa `enchufe`).
- `botones`: `comando` (una línea de `cmd`, como `scripts.md`, en la carpeta del proyecto) o `abrir` (un archivo o una carpeta del proyecto, o una dirección `http(s)`). Hasta 10.
- `mira`: los archivos que lo despiertan al cambiar (patrones dentro del proyecto). Sin `mira`, solo despierta con su panel o sus botones.
- `lee`: lo que puede leer; sin `lee`, todo el proyecto. `.git/` nunca.
- `red`: orígenes (`http://localhost:5173`); vacío, sin red.
- `acceso`: `proyecto` (o sin el campo) o `completo` (D-262): su código puede `correr` y `escribir`, y `leer` y `listar` en cualquier carpeta de la PC; `lee` deja de limitar.
- Con `plugin.js` al lado, tiene código; sin él, es un plugin de botones.

`plugin.js`, el código: un módulo que exporta una función que recibe `$`:
```js
export default function ($) {
  $.al('mostrar', async () => $.mostrar(await panel($)))
  $.al('boton', async (b) => { await $.guardar('ultima', resumen(b.salida)); $.mostrar(await panel($)) })
}
```
`$` (contrato 1): `leer(ruta)` y `listar(carpeta)` (dentro de `lee`, hasta 2 MB por archivo), `mostrar(piezas)`, `avisar(texto, estado?)` (si la ficha dice `avisa`), `guardar(clave, valor)` y `recuperar(clave)` (sus datos, hasta 1 MB en total), `al(evento, fn)` con `mostrar` (su panel se ve o hay que ponerlo al día), `boton` (`{ id, ok, codigo, salida }`, las últimas 200 líneas), `accion` (`{ accion, fila }`, la acción de una fila que tocaste) y `archivos` (las rutas que cambiaron de las que mira), y `proyecto` (su nombre y su carpeta). Sin acceso completo, nada más: ni procesos, ni escribir archivos (lo hacen sus botones, con tu clic), ni la conversación.

Con `"acceso": "completo"` (D-262), `$` suma `correr(comando, { shell: 'cmd' | 'powershell', carpeta? })` → `{ ok, codigo, salida }` (escondido, en la carpeta del proyecto si no dice otra; hasta 10 minutos y las últimas 2000 líneas; se frena si el plugin se apaga o se recarga) y `escribir(ruta, texto)`; y `leer` y `listar` aceptan cualquier ruta de la PC. Cada comando que corre queda en el registro de Iridium con el plugin que lo pidió.

Las piezas: un arreglo de `{ tipo, … }`: `titulo {texto}`, `texto {texto}`, `estado {estado: bien|falla|corriendo|sin-datos, texto}`, `numero {valor, texto, estado?}`, `lista {filas: [{id?, texto, detalle?, estado?, abrir?, acciones?: [{id, texto, peligro?}]}]}`, `boton {boton}` (un `id` de la ficha), `hace {fecha}`, `bloque {titulo?, piezas}` (hasta tres niveles). Hasta 500 piezas y 2000 letras por texto; las listas se cortan en 200 filas. Se dibujan como texto: no hay HTML ni color propio.

### En los datos de Iridium (de esta PC, no viajan)
- `plugins.json` (con `escribirAtomico`): `{ version: 1, proyectos: { [ruta]: { [carpeta]: { prendido, huella, pide, fallas, apagadoSolo?, avisado } } } }`. `pide` es lo aprobado (para mostrar solo lo nuevo si pide más); `avisado`, que el aviso de plugin nuevo ya salió en esta PC. Un proyecto que ya no está se limpia al leer.
- `plugins-datos/<huella de la ruta>/<carpeta>.json`: lo que guarda con `guardar` y su último panel (para mostrarlo al instante). Quitar el plugin lo borra.

## Procesos centrales

### Encontrar y prender
1. Al abrir un proyecto y cuando la vigía avisa un cambio en `.iridium/plugins/`, `app/plugins.ts` relee las fichas y las revisa con `esquemaFicha`. Una que no pasa queda «No carga» con el motivo.
2. Para cada ficha calcula la **huella**: un hash de lo que pide (contrato, botones con su comando o lo que abren, `avisa`, `lee`, `red`, `acceso`), no del código.
3. Ve **de dónde vino** (D-262), con `infra/git.ts` sobre la carpeta del plugin: en una carpeta sin git, o con archivos del plugin sin commitear, es **de acá**; si está todo commiteado, toma el último commit que tocó su carpeta y es de acá si figura en el reflog de alguna rama de esta PC como un commit hecho acá (`commit`, `commit (amend)`, `commit (merge)`, `cherry-pick`), o si entró por el avance rápido desde una rama `paralelo/…` (las copias de En paralelo comparten el repo, pero su rama se borra al terminar: en la base queda «merge paralelo/<frente>: Fast-forward»), y **de afuera** si llegó con `pull`, `fetch`, `clone` o `reset`. Si no se puede saber, de afuera. La regla pura (`origenPlugin`) vive en `compartido/plugins.ts` y recibe lo que leyó git.
4. Compara con `plugins.json`: sin entrada, **nuevo**: de acá, se prende solo (y el aviso de sumado, si `avisado` es falso); de afuera, apagado con el aviso de nuevo. Con la misma huella, como estaba. Con otra huella que **no pide más**, o de acá aunque pida más, se anota la nueva y sigue como estaba. De afuera y **pide más** (`pideMas` en `compartido`: un comando nuevo o distinto, otra dirección, `lee` más amplio, `avisa` que se prende, `acceso` que pasa a `completo`): queda apagado con «Pide más: …» y el aviso. Uno apagado a mano (`prendido: false` sin `apagadoSolo`) sigue apagado en cualquier caso.
5. **Prender** manda la huella que el usuario vio; si en el medio cambió, no prende y la fila se actualiza (nunca se aprueba algo distinto de lo que se mostró).
6. Se manda `plugins-cambiaron` y la barra y Ajustes se releen.

### Despertar, pedir y dormir
1. Un plugin con código se despierta cuando su panel se ve (`panelVisible`), cuando termina uno de sus botones o cuando cambia un archivo de `mira` (también con el proyecto cerrado, mientras Iridium está abierta).
2. El anfitrión crea su sesión (`session.fromPartition('plugin:<huella de la ruta>:<carpeta>')`, sin `persist:`, sin nada guardado), con `webRequest` que solo deja pasar el protocolo propio y los orígenes de `red`, permisos negados (`setPermissionRequestHandler`), sin `window.open` ni navegación. Sirve la página y `plugin.js` con un protocolo propio (`iridium-plugin://<carpeta>/`) que solo entrega esos dos archivos (y los `.js` de su carpeta que importe).
3. Abre una `BrowserWindow` escondida con `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false` y el preload de plugins. Hasta cuatro despiertos a la vez en toda Iridium: el quinto duerme al que lleva más tiempo quieto.
4. Le manda el evento que lo despertó. Cada pedido de `$` llega por `ipcMain.handle('plugin:pedir')`; el anfitrión mira de qué `webContents` viene (nunca confía en lo que dice el pedido) y `app/plugins.ts` lo revisa con la ficha **aprobada**: una ruta se resuelve con `realpath` y tiene que quedar dentro del proyecto y de `lee`, fuera de `.git/` (con acceso completo, cualquier ruta; `correr` y `escribir` solo con acceso completo). Lo que no pasa se rechaza, va al registro y el plugin recibe el error.
5. **El tiempo:** cada evento tiene 5 s para terminar, contando solo el tiempo del plugin: mientras espera un `correr` el reloj se para (D-262). Pasado, el anfitrión lo frena (`forcefullyCrashRenderer`, 6 ms en S-11) y cuenta una falla. Un error sin atrapar o una página que se cae también cuentan. Lo que sale bien deja la cuenta en cero.
6. `mostrar(piezas)` se revisa con `esquemaPiezas`; lo que pasa va a la ventana (`panel-plugin`) y se guarda como último panel. Una pieza mal formada se cambia por una de error que dice cuál; no cuenta como falla.
7. Sin pedidos ni panel a la vista por un minuto, se cierra la página (se duerme). Lo guardado sigue en sus datos.

### Un botón
1. La ventana pide `botonPlugin(ruta, carpeta, id)` (solo desde un clic: el plugin no puede tocar sus botones).
2. `app/plugins.ts` toma el botón de la ficha aprobada; si la del disco ya no coincide con la huella, no lo corre (el plugin quedó en «pide más»).
3. Un `comando` se abre en una consola (`infra/consolas.ts`) llamada «Pruebas › Correr las pruebas», en la carpeta del proyecto. Un `abrir` abre el archivo o la carpeta (dentro del proyecto) o la dirección, como Scripts.
4. Al terminar, el resultado (`ok`, el código de salida y las últimas 200 líneas) despierta al plugin con el evento `boton`.

### Una acción de una fila
1. La ventana pide `accionPlugin(ruta, carpeta, accion, fila)` solo desde un clic; si la acción dice `peligro`, antes abre el cuadro de confirmación de Iridium con el texto de la acción y de la fila.
2. `app/plugins.ts` revisa que la acción y la fila estén en el último panel que mostró ese plugin (el plugin no puede inventarse un clic) y lo despierta con el evento `accion`. La fila dice «<acción>…» hasta que el plugin muestra de nuevo.

### Fallas
- La cuenta es por plugin y por PC (`fallas` en `plugins.json`): cargar (`plugin.js` que tira al empezar), un evento que no termina en 5 s, un error sin atrapar. Con 3 seguidas se apaga solo (`apagadoSolo` con el motivo), se duerme, sale de la barra y avisa. No se reintenta solo.
- Un cambio en su carpeta (la IA lo arregló) borra `apagadoSolo` y la cuenta, y lo prende de nuevo si la huella no pide más.
- **Pedir arreglo** cita en la conversación del proyecto: el plugin, su carpeta, qué pasó, el error y que el detalle está en el registro de hoy.
- **Los avisos:** hasta 3 por minuto por plugin; los de más se cuentan en el registro.

### Recargar
Un cambio en la carpeta de un plugin despierto cierra su página y la abre de nuevo con el evento `mostrar` si el panel se ve (como los mods de Claude); sus datos siguen. Uno dormido no hace nada hasta que algo lo despierte.

### El control del framework
Al terminar un turno, `app/control.ts` revisa cada `.iridium/plugins/*/plugin.json` del proyecto con `esquemaFicha`: lo mal escrito, un ícono que no existe, dos botones con el mismo `id`, un `abrir` que sale del proyecto, un contrato que esta Iridium no sostiene o que va a dejar. Lo devuelve como el resto (D-092). El código no se revisa: si falla, lo dice el plugin al correr.

### La vista propia (D-268, PG-I3)
1. **La ficha:** `"vista": "propia"` (o `"piezas"`, lo de siempre si no está). No entra en la huella: no da acceso.
2. **La página:** la misma de siempre (`iridium-plugin://<carpeta>/__pagina.html`), que ahora enlaza `__iridium.css` (los tokens de `docs/diseno/tokens.css` y las piezas de `src/renderer/estilos/piezas.css`, tal cual, con un `body` que usa el fondo, la letra y el desplazamiento de Iridium) y sirve cualquier archivo de la carpeta del plugin (`.css`, `.svg`, `.png`…), no solo `.js`. La política de contenido suma `style-src` (el protocolo y en línea), `img-src` y `font-src` (el protocolo, `data:`, `blob:` y los orígenes de `red`).
3. **A la vista:** la sección pide `pluginVista(ruta, carpeta)`; el proceso principal prepara la sesión de ese plugin (la misma partición de siempre) y devuelve la partición y la dirección, anotadas como esperadas. La sección monta un `<webview>` con esas dos. En `will-attach-webview`, un `webview` con partición de plugin solo se acepta si estaba esperado y con esa dirección, y se le fuerzan el preload de plugins, `sandbox`, `contextIsolation`, sin Node; en `did-attach-webview`, sin ventanas ni navegación, WebRTC sin UDP, y el anfitrión lo **adopta** como la página de ese plugin: cierra la escondida (si había, sin contar falla) y le manda sus eventos a esta. Al desmontarse, se cierra como un plugin que se duerme. El tamaño de letra sigue el de Iridium (`setZoomFactor`).
4. **`$` en la vista propia:** `mostrar` se rechaza con un mensaje que lo explica; `confirmar({ texto, boton, peligro })` pasa por la ventana (el mismo cuadro de las acciones) y devuelve sí o no; `abrir(ruta)` abre un archivo del proyecto en Archivos, con la misma regla que `abrir` de una fila. `confirmar` y `abrir` también sirven con piezas.
5. **Las fallas:** las mismas. Si la página del `webview` se cae, cuenta como falla y la sección muestra la línea de error con Reintentar (que lo vuelve a montar).

### La parte de fondo con Node (D-373, T-294)
Un plugin con acceso completo se parte en dos: su **pantalla** (`plugin.js`, el panel o la vista propia) sigue como está, encerrada y sin Node; su **parte de fondo** (`fondo.js`) corre en un proceso de Node aparte, con Node entero (`require`, `fs`, la red, módulos de `node_modules` de su carpeta). Las dos se hablan por mensajes que pasan por el anfitrión. Los plugins sin acceso completo no cambian.

1. **La ficha:** `"fondo": true`, solo con `"acceso": "completo"` y con `plugin.js` al lado (la parte de fondo no tiene pantalla propia: la de un plugin es siempre `plugin.js`). Entra en la huella y en `pideMas` («corre una parte de fondo con Node»), aunque el acceso completo ya deje correr comandos: es algo que queda corriendo sin un clic, y se ve en Ajustes y en el «Prender» de lo que llega por git. El control marca `fondo` sin acceso completo, sin `plugin.js` o sin `fondo.js` (o `fondo.mjs`).
2. **El proceso:** `utilityProcess.fork` de Electron, que S-11 midió con los fusibles de Iridium (arranca en 80–115 ms, unos 100 MB, `kill()` en 3 ms). No se usa el Node de la PC (puede no estar) ni `ELECTRON_RUN_AS_NODE` (el fusible lo apaga). Lo que corre no es `fondo.js` directo sino el **arranque de fondo** de Iridium (`src/main/plugins/fondo-arranque.ts`, una entrada más del armado de `main`), que carga `fondo.js` (`import()` con su ruta, así sirve CommonJS y módulos), le arma `$` sobre `process.parentPort` y le da su latido. Opciones: `cwd` la carpeta del proyecto, `serviceName` «Iridium · <plugin>» (así se ve en el Administrador de tareas), `stdio: 'pipe'` (lo que imprime va al registro de Iridium, las últimas 200 líneas por plugin) y el entorno de la PC sin las variables internas de Iridium (`ELECTRON_*`, `IRIDIUM_*`, las del motor), más `IRIDIUM_PLUGIN` (su carpeta) e `IRIDIUM_PROYECTO` (la ruta).
3. **`$` en la parte de fondo:** `fondo.js` exporta una función que recibe `$`, como `plugin.js`. Tiene `al('pedido', fn)` (lo que pide la pantalla; lo que devuelve `fn` es la respuesta), `pantalla(dato)` (le manda algo a la pantalla sin que lo pida: un progreso, un cambio que vio), `avisar`, `guardar` y `recuperar` (los mismos datos y topes que la pantalla), `proyecto` y `al('apagar', fn)` (para cerrar lo suyo antes de cortarse). Lo demás lo hace con Node.
4. **`$` en la pantalla:** suma `fondo(dato)` → la respuesta de su parte de fondo, y `al('fondo', fn)` para lo que manda con `pantalla`. Los mensajes van por el anfitrión, nunca de proceso a proceso: el anfitrión sabe quién habla con quién, los cuenta y los corta, y la pantalla sigue teniendo un solo camino afuera, `$`. Cada mensaje es un valor que se puede pasar a JSON, hasta 1 MB (lo de más se rechaza con un error que lo dice). Mientras la pantalla espera un `fondo(...)`, su reloj de 5 s se para, como con `correr`.
5. **Cuándo arranca y cuándo se corta:** vive con su pantalla. Arranca cuando el plugin se despierta (por su panel, un botón, un archivo de `mira`), a la par de la página, y se corta cuando la página se duerme, se recarga (un cambio en su carpeta reinicia las dos, con sus datos), se apaga o se quita el plugin, o se cierra Iridium. Cortar es: el evento `apagar`, 2 s de gracia y después `kill()`; en Windows, `taskkill /T /F` sobre su proceso, para que no queden sueltos los programas que lanzó. Lo que pidió la pantalla y no volvió termina con «su parte de fondo se cortó», sin contar falla. Un plugin con parte de fondo ocupa un solo lugar de los cuatro despiertos (son dos procesos: la cuenta de memoria se mide al construirlo). Mientras su parte de fondo espera algo suyo (un pedido de la pantalla sin contestar), el plugin no se duerme.
6. **Si se cuelga o se cae:**
   - **Cargar:** `fondo.js` tiene 10 s para terminar su función (Node con `require` tarda más que una página). Si tira un error o no termina, falla al cargar y la pantalla recibe ese error en su primer `fondo(...)`.
   - **Colgada:** el arranque manda un latido cada 2 s desde el mismo hilo del plugin; un bucle que no suelta lo frena. Sin latido por 10 s, el anfitrión lo corta (`kill()` y el árbol) y cuenta una falla. Además, cada `fondo(...)` tiene 30 s para contestar; pasado, falla ese pedido y cuenta.
   - **Caída:** si el proceso termina solo (un error sin atrapar, `process.exit`, se quedó sin memoria), cuenta una falla, con el código de salida y las últimas líneas que imprimió. No se reinicia solo: arranca de nuevo con lo próximo que lo necesite (Reintentar, un pedido de la pantalla).
   - Las fallas de la parte de fondo suman a la **misma cuenta** que las de la pantalla: a las tres seguidas el plugin se apaga solo, con su aviso, y **Pedir arreglo** dice cuál de las dos partes falló, el error y que el detalle (lo que imprimió) está en el registro de hoy.
7. **Qué le cierra y qué no:** nada de la PC (es el acceso completo, D-262, riesgo aceptado). Sí le cierra Iridium: no tiene canales de la ventana ni del puente, solo `parentPort` con el anfitrión, que revisa cada mensaje con su esquema (`esquemaDesdeFondo` en `compartido/plugins.ts`) y nunca le manda nada que no sea de su plugin. Cada arranque, corte y falla queda en el registro con el plugin.
8. **Lo que no hace todavía:** una parte de fondo que siga corriendo con la pantalla dormida o con Iridium cerrada (un vigía, un servidor) no entra en esta construcción: alarga la memoria y el «qué está corriendo». Si un plugin de verdad lo pide, va como idea con su decisión.

**Piezas nuevas:** `src/main/plugins/fondo.ts` (abre el proceso, como `pagina.ts` la página: lo único que usa Electron), `src/main/plugins/fondo-arranque.ts` (lo que corre adentro), y en `anfitrion.ts` la parte de fondo de cada despierto con su latido, sus tiempos y su corte, con `abrirFondo` inyectado para probarlo sin Electron. En `compartido/plugins.ts`, `fondo` en la ficha, el pedido `{ que: 'fondo', dato }`, los mensajes entre el anfitrión y el arranque (`esquemaDesdeFondo`), el evento `fondo` y los tiempos (`TIEMPO_CARGA_FONDO_MS`, `LATIDO_FONDO_MS`, `TIEMPO_PEDIDO_FONDO_MS`). El preload de plugins no cambia: `fondo` es un pedido más.

**Pruebas:** reglas (Vitest) con un fondo falso: la ficha (`fondo` sin acceso completo, sin `plugin.js`), la huella que pide más, el reloj de la pantalla parado mientras espera, el latido que falta, el pedido de 30 s, la caída con su salida, el corte con gracia, las fallas sumadas a la misma cuenta, la recarga que reinicia las dos. Con la app abierta (Playwright), un plugin de ejemplo, «Sistema» (la memoria y el procesador de la PC con `node:os`, al día cada 5 s con `pantalla`), en un proyecto de prueba: arranca y muestra; un fondo con un bucle infinito se corta y su panel lo dice; uno que se cae se apaga a la tercera; uno que lanza un programa lo deja sin sueltos al dormirse; al cerrar Iridium no queda ningún proceso «Iridium · …»; y la pantalla de ese plugin sigue sin Node ni red.

### Comentar un elemento (D-387, T-300)
F8 (o **Comentar**, en la cabecera de todo plugin con código) prende el modo comentar de la Revisión sobre el plugin. El comentario va al proyecto del plugin con `**Plugin:** <carpeta>` y, si el plugin nombra lo señalado con `data-ref`, su `ref` en `**Elemento:**`.

1. **La vista propia:** la extensión no entra en su sesión, así que `main/plugins/comentar.ts` mete el mismo selector (`extension/js/inyectado.js`) en un mundo aislado de la página (`MUNDO_COMENTAR`), con un puente (`iridiumPuente`, `preload/plugin.ts`) que el código del plugin no ve. Lo atiende el proceso principal sin pasar por la red: la captura con `capturePage`, los borradores en memoria y guardar con `Revision.comentarioDePlugin`.
2. **El panel de piezas** lo dibuja Iridium: vale la extensión de siempre. La sección lleva `data-iridium-plugin` y `data-iridium-proyecto`; el selector los manda en el pedido y `Revision.comentario` les cree solo si vienen de esta misma Iridium (`carpeta`).
3. **La tecla:** en la vista propia, F8 la atiende el proceso principal antes que la página (`before-input-event`); una tecla inventada por el plugin no prende nada.
4. **Lo que no lleva:** archivo, línea ni componentes, porque los de React son de Iridium.

### Ocultarse y volver (T-356)
Las secciones de un proyecto quedan montadas y escondidas al cambiar de una a otra: la página de una vista propia sigue viva. Ir a Inicio o a otro proyecto la desmonta y la cierra.

1. **Quién lo sabe:** la ventana ya avisaba qué sección está en pantalla (`pluginALaVista`, T-283). `app/plugins.ts` manda `ocultar` cuando deja de estarlo y `mostrar` con `{ vuelve: true }` cuando vuelve.
2. **Uno cada vez:** si el aviso vale se decide al mandarlo, no al pedirlo, y se recuerda a quién se le dijo que estaba oculto. Con idas y vueltas rápidas, el último aviso es el de cómo quedó. Los avisos de la ventana se atienden de a uno y en orden. `ver` espera a los que ya llegaron, para que su `mostrar` no tape lo pedido. Si mientras estaba oculto se durmió o lo despertó otra cosa, al volver le llega el `mostrar` de siempre, sin `vuelve`, solo si escucha `ocultar` (la página contesta `no-sabe` cuando no).
3. **Un `mostrar` con la sección oculta** (cambió su código, o se volvió al proyecto por otra sección) lleva su `ocultar` detrás.
4. **Los de antes:** el arranque de la página pasa el `mostrar` de volver solo si el plugin escucha `ocultar`. Los demás no se redibujan ni pierden lo escrito.
5. `ocultar` no despierta a uno dormido ni lo mantiene despierto. Una página cerrada a medio cargar no cuenta como falla. Un error o una demora cuentan como falla, como en los otros eventos.
6. `backgroundThrottling` sigue en falso (T-283). Minimizar o tapar Iridium no es ocultarse.

### Ver lo que nombra la IA (D-434, D-446, T-369)
La IA cita algo de un plugin con un enlace, `[La mochila](plugin:modelos/mochila)`, y su captura en el mismo renglón. En el chat y en la Bandeja se ven la captura y un botón, «Ver La mochila en Modelos».

1. **La cita** la leen las reglas de `core/cita-plugin.ts`, las mismas en el chat, la Bandeja, el celular y el control. Lo que sigue a la carpeta (`que`, hasta 300 letras, sin saltos ni controles) es texto para el plugin: Iridium no lo interpreta.
2. **El botón** pide `verEnPlugin(ruta, carpeta, que)`. Con el plugin apagado o ausente, un aviso lo dice y no se cambia de sección; el apagado lleva a Ajustes.
3. **El evento `ver`** (`$.al('ver', ({ que }) => …)`) le llega al plugin con su sección a la vista, después de que termine el `mostrar` en marcha: si no, la lista que dibuja `mostrar` taparía lo elegido.
4. **Lo que contesta:** sin manejador, `no-sabe` (un plugin viejo: se abre como siempre, no cuenta como falla); si devuelve `false`, `no-esta`. Las dos se dicen en una línea en su sección, con **Entendido**. Un error o una demora cuentan como falla, igual que en los otros eventos.
5. **En el celular**, la captura sin el botón; la cita queda como su nombre.
6. **El control** marca en una pregunta la cita mal escrita, la de un plugin que no está, la de uno que no recibe `ver` y la que no lleva captura.

En la conversación de una copia en paralelo se abre el plugin del proyecto que está a la vista.

### Escribir en una carpeta acotada
**Propuesta (T-300), espera Q-552; sin construir.** Lo que ve el usuario, en `definicion.md` › Escribir en una carpeta del proyecto.

1. **La ficha:** `"escribe": ["docs/pizarra"]`, de 1 a 5 carpetas del proyecto, relativas y sin comodines (una carpeta se entiende al leerla en Ajustes; un patrón no). Habilita `$.escribir(ruta, texto)` ahí y en sus subcarpetas. Con acceso completo no hace falta: `escribir` sigue como está. Es optativo, así que sigue el contrato 1; una Iridium anterior no conoce el campo y no carga esa ficha (como pasó con `fondo`).
2. **Leer lo que escribe:** la carpeta de `escribe` se suma a `lee`, y así se ve en Ajustes.
3. **Carpetas que no se aceptan** (la ficha no carga y el control lo dice): la raíz; `docs`; las de Iridium dentro de `docs/` (`respuestas`, `revision`, `ideas`, `modulos`, `diseno`, `evidencia`), con lo que tengan adentro; y toda la que tenga un tramo que empiece con punto (`.git`, `.iridium`, `.claude`, `.github`). Un plugin que escribiera en `.iridium/plugins/` se cambiaría su propia ficha y, por ser de esta PC, se prendería solo con más permisos; en `docs/respuestas/` contestaría por el usuario.
4. **Archivos:** `.json`, `.md`, `.txt` y `.csv`, hasta 2 MB (lo que `$.leer` puede leer). Se rechazan `AGENTS.md`, `CLAUDE.md` y sus variantes en cualquier subcarpeta (son instrucciones para la IA), y los nombres que Windows interpreta de otro modo (con `:`, terminados en punto o espacio, `CON`, `NUL`). Sin mayúsculas ni minúsculas distintas.
5. **La ruta real:** el archivo puede no existir, así que se resuelve con `realpath` la carpeta existente más cercana, y tiene que quedar dentro del proyecto y de `escribe`; si el destino existe y es un enlace, se rechaza. Se revisa contra la ficha **aprobada**, antes de crear carpetas.
6. **Sin pisar a la IA:** Iridium recuerda la huella de cada archivo que el plugin leyó o escribió por última vez. Si al escribir el disco tiene otra cosa, o el archivo existe y el plugin nunca lo leyó, no escribe y el error lleva `codigo: 'cambio'`: el plugin vuelve a leer. Se mira justo antes de reemplazar el archivo; queda un instante sin cubrir, aceptado.
7. **Entero o nada:** con `escribirAtomico`, y los pedidos de un mismo archivo, de a uno. Mientras arrastras algo, el plugin guarda al soltarlo, no en cada movimiento (va en la guía); Iridium corta en 120 escrituras por minuto.
8. **Sin bucles:** un cambio hecho por el propio plugin no le llega como evento `archivos` (se compara la huella con la última que escribió); a otro plugin que mira esa carpeta, sí.
9. **El permiso:** `escribe` entra en `Pide`, en la huella (solo si está, para no cambiar la de los plugins ya prendidos) y en `pideMas` («escribir en docs/pizarra»). Con la A de Q-552 se prende como los demás (D-262). Con la B, `decidir` deja en «pide más» o «nuevo» también al de esta PC cuando suma una carpeta de `escribe`.
10. **Git:** lo escrito queda sin commit hasta el próximo commit de la IA. Al construir hay que probar qué pasa con En paralelo si una copia cambió ese mismo archivo.

**Lo que se descartó:** confirmar cada escritura (mover diez nodos serían diez cuadros); usar `$.guardar` y que la IA lo pida (queda en los datos de esta PC y no viaja con el proyecto); patrones como `docs/pizarra/**`, que proponía el pedido (dicen lo mismo y se leen peor).

**Qué toca:** `compartido/plugins.ts` (la ficha, `Pide`, la huella, `pideMas`, `puedeEscribir`), `app/plugins.ts` (el pedido `escribir` y `archivosCambiaron`), Ajustes › Plugins, el control y, en el mismo cambio, `referencias/plugins.md` con su novedad (D-086, D-092). De los documentos generales, `05-arquitectura.md` › Seguridad.

**Pruebas:** reglas para cada carpeta y archivo que no se acepta, la ruta que sale con `..` o por un enlace, el archivo que cambió en el medio, el que nunca se leyó, la huella y lo que pide de más. Con la app abierta, un plugin de muestra que mueve algo, lo guarda y lo muestra igual al volver; la IA (un cambio de afuera) edita el archivo a la vez y no se pierde; e intentos de escribir afuera, en `.iridium/` y en `docs/respuestas/`, rechazados.

### Que responda con Iridium ocupada (T-303)
La rueda, los clics y cada pedido de `$` pasan por el proceso principal: lo que lo ocupa los hace esperar. Por eso `git` se lanza desde un hilo (`infra/programas-aparte.ts`), las tarjetas y el control corren en otro (`main/hilo-proyectos.ts`, que se pide por `infra/hilo-proyectos.ts`) y el índice de documentos relee solo el que cambió. Nada de esto toca la página del plugin ni sus permisos. Se mide con `tools/medir-plugin.ts`.

## Seguridad
Sigue P2: los plugins los escribe la IA del usuario en sus proyectos y carpetas (D-249). Con la C de Q-383 y el acceso completo (D-262), el anfitrión ya no cierra el acceso de todos: cuida que un plugin roto no tumbe Iridium y que lo que llega de otra PC no corra sin verlo. Cada promesa, con lo que la cumple:

| Promesa | Cómo se cumple |
|---|---|
| Lo que llega por git desde otra PC no corre sin tu «Prender» | «De dónde vino» (paso 3); solo despierta un plugin prendido en esta PC con la huella aprobada; lo de afuera que pide más queda apagado |
| Uno sin acceso completo no ve nada fuera de su proyecto | Sandbox de Chromium sin Node ni `file://` (S-11); solo lee por `$`, y el proceso principal resuelve cada ruta con `realpath` dentro del proyecto y de `lee`, nunca `.git/`; no tiene `correr` ni `escribir` |
| Uno con acceso completo dice lo que puede | La ficha lo declara, se ve en Ajustes y en el «Prender» de lo que llega por git, y cada comando que corre queda en el registro |
| Ni los datos de Iridium ni la conversación por Iridium | Su sesión es aparte (sin cookies ni almacenamiento compartidos) y su puente solo tiene `$`; el anfitrión ignora los pedidos de su `webContents` a los canales de la ventana. Con acceso completo, un comando podría leer archivos de Iridium: riesgo aceptado (D-262) |
| La red de su página, solo si su ficha lo dice | `webRequest` de su sesión deja pasar solo los orígenes de `red` (los comandos de uno con acceso completo no pasan por ahí); WebRTC, que no pasa por `webRequest`, va sin UDP y por un proxy que no existe, salvo `red` (D-267, `pg-calidad.spec.ts`) |
| Una acción no se hace sin tu clic | `accionPlugin` sale solo de un clic sobre una fila que el plugin mostró; las peligrosas, con confirmación |
| No tumba Iridium | Cada plugin en su página (también la del `webview` de la vista propia, que corre en su propio proceso, D-268); el tiempo por evento lo frena; las piezas se revisan y se dibujan como texto (React, sin HTML); sus comandos tienen tope de tiempo y de salida |
| Un comentario va siempre al proyecto del plugin, y solo lo deja el usuario | El plugin y su proyecto salen del `webContents` que lo manda, no de lo que dice; el puente vive en un mundo aislado y el modo comentar no se prende desde la página (D-387) |
| Una cita de la IA no corre nada ni da más permisos | Lo nombrado viaja como texto en el evento `ver`; se escapa al dibujarlo, y si el plugin lo usa de ruta pasa por los mismos límites de `$.leer` (D-446) |
| No inunda | Tope de avisos, de tamaño de lo que lee, guarda y muestra |
| Su parte de fondo no tumba Iridium ni queda suelta | Corre en su propio proceso (`utilityProcess`), sin canales de la ventana; se corta con su pantalla, con el árbol de lo que lanzó; un latido que falta o una caída la cortan y cuentan falla (D-373, › La parte de fondo con Node) |

Riesgos aceptados: el sandbox protege de un error, no de alguien que busca una falla de Chromium (D-256); un plugin con acceso completo puede lo mismo que la IA en tu PC, y uno escrito acá corre sin aprobación (D-262). Si algún día hay plugins de otros, se vuelve a medir el perfil.

## Pruebas
- **Lógica del módulo** (Vitest, `tests/plugins.test.ts`): la ficha (válida, sin campos, con un ícono que no existe, contrato 2), las piezas (cada tipo, anidadas de más, una mal formada), la huella y `pideMas` (lo mismo, menos, un comando nuevo, red nueva, `lee` más amplio), el estado de cada caso, la cuenta de fallas y el apagado solo, el tope de avisos, las rutas (`..`, absolutas, un enlace que sale del proyecto, `.git/`), `origenPlugin` (sin git, sin commitear, commit local, de un `pull`, de un `clone`, de una copia de En paralelo, sin saber) y lo que se prende solo en cada caso, y las acciones (una que no está en el último panel se rechaza).
- **Disco** (carpetas temporales): un repo de git con un plugin commiteado acá y otro traído con `pull` de un clon; encontrar las fichas, `plugins.json` (prender, pide más, limpiar un proyecto que no está), los datos de un plugin y su tope.
- **E2E** (`pnpm e2e`, Electron de verdad con un proyecto de prueba): prender «Pruebas» desde Ajustes y ver su sección; el botón corre en la consola y el panel cambia; un plugin que se cuelga dice «No respondió» y a las tres se apaga; un plugin que intenta `require`, leer `C:\`, leer `..\`, salir a internet o abrir una ventana no lo logra (lo mismo que S-11, ahora dentro de Iridium); cambiar el comando de un botón en un plugin traído por git lo deja en «pide más», y en uno escrito acá sigue prendido; un plugin con acceso completo corre `powershell` y lista una carpeta fuera del proyecto, y uno sin él no puede; una acción peligrosa pide confirmación; un plugin en una carpeta simple aparece en su barra.
- **Que no rompa el resto:** un proyecto sin `.iridium/plugins/` se ve igual (la barra, Ajustes); la sección elegida de un plugin que se apaga vuelve a la Bandeja; las pruebas de la barra y de Ajustes de siempre siguen pasando; el control de estilos revisa `PanelPlugin.tsx` como cualquier sección.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `05-arquitectura.md` › Componentes y Puntos de extensión: el anfitrión de plugins (`main/plugins/`) y el sistema | Un componente nuevo con su frontera, como `motor/` | D-257 |
| `05-arquitectura.md` › Seguridad: «Un plugin solo ve su proyecto» | El código que corre ya no es solo de Iridium | D-257 |
| `SeccionProyecto` acepta `plugin:<carpeta>` | La barra con secciones que vienen del proyecto (también en una carpeta simple) | D-257, D-262 |
| La IA de una carpeta simple recibe la guía de plugins | Hoy la carpeta simple no sigue el framework; para escribir un plugin le hace falta `referencias/plugins.md` | D-262 |
| El framework: «Los plugins» y `referencias/plugins.md`, con su control | La IA los escribe y el control los revisa en el mismo cambio (D-086, D-092) | D-257 |
| `05-arquitectura.md` › Componentes, Seguridad y Puntos de extensión: la parte de fondo con Node | Un plugin con acceso completo corre un proceso de Node aparte | D-373 |
| El framework: `referencias/plugins.md` › La parte de fondo, con el control de `fondo` y su novedad | La IA la escribe y el control la revisa en el mismo cambio que el anfitrión (D-086, D-092) | D-373 |
| `electron.vite.config.ts`: el arranque de fondo como otra entrada de `main` | Lo que corre el proceso aparte tiene que estar armado | D-373 |

## Iteraciones
- **PG-I1 — Plugins de botones** (grande): la ficha y su control, el framework que enseña a escribirlos, `plugins.json` con la huella, de dónde vino cada plugin (se prende solo lo de acá), Ajustes › Este proyecto › Plugins con Prender y Apagar, los avisos de sumado, de nuevo y de pide más, y la sección con los botones de un plugin sin código. Sin código de plugins todavía: ya sirve y prueba todo lo que se aprueba.
- **PG-I2 — El código y el primer plugin** (grande): el anfitrión con el sandbox, `$` con el acceso completo, las piezas con las acciones por fila, los plugins en carpetas simples (con la guía para su IA), despertar y dormir, las fallas con el apagado solo y Pedir arreglo, la recarga, los avisos de un plugin y «Pruebas» como ejemplo, con las pruebas de seguridad.
- **PG-I4 — La parte de fondo con Node** (grande, D-373; hecha, D-375): `fondo` en la ficha con su huella y su control, el arranque de fondo y `fondo.ts`, los mensajes entre la pantalla y el fondo, el latido, los tiempos, el corte con el árbol, las fallas en la misma cuenta, `referencias/plugins.md` › La parte de fondo con su novedad, y «Sistema» como ejemplo, con las pruebas.
