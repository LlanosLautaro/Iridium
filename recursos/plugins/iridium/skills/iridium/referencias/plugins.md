# Los plugins de un proyecto

Un plugin le suma a Iridium algo propio de un proyecto: una sección en la barra del proyecto con sus botones (correr las pruebas, abrir la página que se está armando, abrir un informe) y, si tiene código, un panel que muestra lo que importa de ese proyecto (cómo salieron las pruebas, las apps instaladas con un botón para desinstalarlas) y avisos. El panel se arma con las piezas de Iridium o, con su **vista propia**, con la pantalla que el plugin quiera (imágenes, íconos, tablas), con el diseño de Iridium ya cargado. Lo escribís vos cuando el usuario lo pide («haceme un botón que corra las pruebas»). Vive en el proyecto, en git: `.iridium/plugins/<carpeta>/`. También anda en una carpeta simple (sin el framework).

## Cómo se prende
- **Lo que escribís en esta PC se prende solo**: Iridium lo ve al instante, le suma su sección y avisa «Alfa sumó el plugin Pruebas», con **Apagar**.
- **Lo que llega por git desde otra PC espera** a que el usuario toque «Prender» en Ajustes › Este proyecto › Plugins, después de ver qué corre y qué puede tocar. Si después llega un cambio que pide más (un botón nuevo, otro comando, red, acceso completo), vuelve a esperar.
- Uno que el usuario apagó sigue apagado aunque lo cambies.
- Lo prendido es de cada PC: no se escribe en el proyecto.

## La carpeta
- `.iridium/plugins/<carpeta>/plugin.json`, la ficha. La carpeta va en minúsculas y guiones (`pruebas`, `vista-en-vivo`) y es su identidad: cambiarle el nombre es otro plugin (hay que prenderlo de nuevo).
- `plugin.js` al lado es su código (abajo, «El código»). Sin él, el plugin es su ficha y sus botones: su sección los lista como Scripts. Puede importar otros `.js` de su carpeta (`import { x } from './x.js'`), nada de afuera. Con vista propia, también usa los `.css` y las imágenes de su carpeta (`./icono.svg`).

## La ficha (contrato 1)

```json
{
  "contrato": 1,
  "nombre": "Pruebas",
  "descripcion": "Corre las pruebas y muestra cómo salieron",
  "icono": "check",
  "botones": [
    { "id": "correr", "texto": "Correr las pruebas", "comando": "pnpm test" },
    { "id": "informe", "texto": "Abrir el informe", "abrir": "coverage/index.html" }
  ]
}
```

- `contrato`: `1`. Obligatorio, como `nombre` (el de la sección, corto: hasta 60 letras).
- `descripcion`: una línea, qué hace (hasta 200 letras). Se lee en Ajustes y al pasar el mouse por su sección.
- `icono`: uno de los de Iridium, por su nombre: `enchufe` (el de siempre), `check`, `play`, `scripts`, `docs`, `archivos`, `archivo`, `carpeta`, `git`, `mapa`, `diseno`, `ideas`, `idea`, `reloj`, `nube`, `pc`, `estrella`, `busca`, `sync`, `bajar`, `robot`, `atomo`, `info`, `ficha`, `imagen`, `revision`, `compartir`, `apagar`, `eliminar`, `skills`, `biblioteca`, `proyectos`, `pendientes`.
- `botones` (hasta 10): cada uno con `id` (minúsculas y guiones, sin repetir), `texto` (lo que dice el botón) y **uno** de:
  - `comando`: una línea de `cmd`, como en `docs/scripts.md`, que corre en la carpeta del proyecto, en la consola de abajo de Iridium, con Detener.
  - `abrir`: un archivo o carpeta del proyecto (relativo, sin `..`), que se abre con su programa, o una dirección `http(s)://`, que se abre en el navegador.
  El primero es el principal: va también arriba, al lado del nombre.
- Para el código: `avisa` (`true` si da avisos), `mira` (los archivos que lo despiertan al cambiar, patrones como `src/**`), `lee` (lo que puede leer; sin el campo, todo el proyecto menos `.git/`), `red` (orígenes a los que sale su página, como `http://localhost:5173`) y `acceso` (`proyecto`, o `completo`: corre comandos y lee y escribe en toda la PC; pedilo solo si el usuario lo pidió o el plugin no sirve sin eso, como uno que muestre las apps instaladas) `vista` (`piezas`, lo de siempre, o `propia`: dibuja su propia pantalla, abajo), `portapapeles` (`true`: lee lo que el usuario copia, solo mientras su sección está en pantalla), `navegador` (`true`: abre direcciones web en el navegador del usuario) y `fondo` (`true`: una parte de fondo con Node, solo con `"acceso": "completo"`; abajo). Pedí solo lo que el plugin usa: al prenderlo, el usuario ve cada cosa.
- Nada más: un campo que Iridium no conoce hace que la ficha no cargue.

## El código (`plugin.js`)

Corre en una página escondida, encerrada: sin Node (`require`, `process`, `fs` no existen), sin internet salvo los orígenes de `red`, sin abrir ventanas. La página tiene su propio origen (`iridium-plugin://<carpeta>`): para leer lo que contesta un servidor de `red`, ese servidor tiene que permitir otros orígenes (CORS, `Access-Control-Allow-Origin`). WebRTC no sale, ni con `red`. Todo lo pide por `$`, y cada pedido Iridium lo revisa contra la ficha que el usuario aprobó. Es un módulo que exporta una función:

```js
async function panel($) {
  const u = await $.recuperar('ultima')
  if (!u) return [{ tipo: 'estado', estado: 'sin-datos', texto: 'Todavía no corrió' }]
  return [
    { tipo: 'estado', estado: u.fallan ? 'falla' : 'bien', texto: u.fallan ? `Fallan ${u.fallan}` : 'Pasaron todas' },
    { tipo: 'hace', fecha: u.cuando },
    { tipo: 'lista', filas: u.nombres.map((n) => ({ texto: n, estado: 'falla' })) },
  ]
}

export default function ($) {
  $.al('mostrar', async () => $.mostrar(await panel($)))
  $.al('boton', async (b) => {
    const fallan = (b.salida.match(/(\d+) failed/) ?? [])[1] ?? 0
    await $.guardar('ultima', { fallan: Number(fallan), nombres: [], cuando: Date.now() })
    if (Number(fallan) > 0) await $.avisar(`Fallan ${fallan} pruebas`, 'falla')
    await $.mostrar(await panel($))
  })
}
```

- **Cuándo corre:** se despierta con un evento y se duerme solo al minuto sin uso; lo guardado sigue. `$.al(evento, fn)`:
  - `mostrar`: su panel se ve o hay que ponerlo al día. Mostrá algo siempre (aunque sea «Todavía no corrió»). Si escuchás `ocultar`, también llega cada vez que la sección vuelve a verse: con `{ vuelve: true }` si la página siguió ahí, sin él si es una página nueva (se había dormido) o se vuelve desde otro proyecto o Inicio.
  - `ocultar`: su sección dejó de verse y la página sigue viva: frená lo que dibuja o mira seguido (abajo, «Con la sección oculta»). No despierta a uno dormido.
  - `boton`: terminó uno de sus botones `comando`: `{ id, ok, codigo, salida }` (las últimas 200 líneas, sin colores).
  - `accion`: el usuario tocó la acción de una fila: `{ accion, fila }` (los `id`).
  - `ver`: el usuario tocó algo tuyo que nombró la IA: `{ que }` (abajo, «Mostrar lo que nombra la IA»).
  - `archivos`: cambiaron archivos de los que mira (`mira`): `{ rutas }`.
- **Cada evento tiene 5 segundos** (sin contar lo que espera un `$.correr`). Pasado, Iridium lo frena y el panel dice «No respondió en 5 s». Un error sin atrapar también cuenta. Con tres fallas seguidas se apaga solo y el usuario te pide el arreglo; al guardar el arreglo, Iridium lo vuelve a probar.
- **`$`** (todo devuelve una promesa):
  - `leer(ruta)` → el texto de un archivo del proyecto (relativo, dentro de `lee`, hasta 2 MB); `listar(carpeta)` → `[{ nombre, tipo: 'archivo' | 'carpeta' }]` (`''` es la de arriba).
  - `mostrar(piezas)`: dibuja su panel (abajo). Lo último que mostró se ve al instante la próxima vez.
  - `avisar(texto, estado?)`: un aviso de Iridium («Pruebas · Alfa: Fallan 2 pruebas»), solo con `"avisa": true`; hasta 3 por minuto.
  - `guardar(clave, valor)` y `recuperar(clave)`: sus datos (JSON, hasta 1 MB en total; `guardar(clave, null)` borra). Quedan en esta PC, con un respaldo por día de los últimos 14 en una carpeta aparte de Iridium (`respaldos-plugins`), que quitar el plugin no toca.
  - `confirmar({ texto, detalle?, boton?, peligro? })` → `true` o `false`: el cuadro de confirmación de Iridium («¿Desinstalar Gamma?», con el botón en rojo si `peligro`). Para lo que no tiene vuelta atrás, desde la vista propia; con piezas, mejor una acción con `peligro`.
  - `abrir(ruta)`: abre un archivo del proyecto (relativo) en Archivos de Iridium. Con `"navegador": true`, también una dirección `http(s)://`, que se abre en el navegador (queda en el registro de Iridium).
  - Solo con `"portapapeles": true`: `portapapeles()` → el texto copiado ahora (hasta 20 000 letras). Solo con su sección en pantalla: escondida (otra sección, otro proyecto, Inicio) da error, aunque su página siga viva. Para anotar lo que se copia, miralo cada medio segundo o un segundo con `setInterval` desde la vista propia, y tomá lo que ya estaba copiado al abrir (y al volver de un error) como punto de partida, no como algo nuevo.
  - `proyecto`: `{ nombre, carpeta, acceso, fondo }`.
  - Solo con `"fondo": true`: `fondo(dato)` → lo que contesta su parte de fondo (abajo); y `al('fondo', fn)` recibe lo que ella manda sola.
  - Solo con `"acceso": "completo"`: `correr(comando, { shell: 'cmd' | 'powershell', carpeta? })` → `{ ok, codigo, salida }` (escondido, hasta 10 minutos, las últimas 2000 líneas; por defecto `cmd` en la carpeta del proyecto) y `escribir(ruta, texto)`; y `leer` y `listar` aceptan cualquier ruta de la PC. Cada comando queda en el registro de Iridium.
- **Las piezas** de `mostrar` (sin `vista` o con `"vista": "piezas"`): un arreglo de `{ tipo, … }`, que Iridium dibuja con su diseño (sin HTML ni colores propios):
  - `{ tipo: 'titulo', texto }`, `{ tipo: 'texto', texto }`.
  - `{ tipo: 'estado', estado, texto }`, con `estado` `bien`, `falla`, `corriendo` o `sin-datos`.
  - `{ tipo: 'numero', valor, texto, estado? }`: una cuenta destacada («3 fallan»).
  - `{ tipo: 'lista', filas: [{ id?, texto, detalle?, estado?, abrir?, acciones? }] }`: `abrir` es un archivo del proyecto que se abre en Archivos; `acciones` (hasta 5), botones chicos a la derecha: `[{ id, texto, peligro? }]`, y la fila necesita su `id`. Con `peligro: true`, Iridium pide confirmación («¿Desinstalar Gamma?») antes de mandarte el evento `accion`; mientras lo hacés, la fila dice «Desinstalando…». Se cortan en 200 filas.
  - `{ tipo: 'boton', boton }`: uno de los botones de la ficha, por su `id`.
  - `{ tipo: 'hace', fecha }`: «hace 5 min» (milisegundos o una fecha ISO), al día solo.
  - `{ tipo: 'bloque', titulo?, piezas }`: agrupa, hasta tres niveles.
  Hasta 500 piezas y 2000 letras por texto. Una pieza mal formada se ve como «Pieza mal formada: …» en su lugar.
- **Una acción** (`peligro`) se hace en el evento `accion`, con `$.correr` si cambia algo de la PC; después, mostrá el panel de nuevo.

## La vista propia (`"vista": "propia"`)
Cuando las piezas no alcanzan (íconos o imágenes en una lista, una tabla, un gráfico, una grilla de tarjetas), el plugin dibuja su propia pantalla: su página (la misma donde corre `plugin.js`) se ve en su sección, debajo de la cabecera con sus botones, a todo el ancho y el alto, con su propio desplazamiento. Usá las piezas mientras alcancen: la vista propia es para lo que no.

- **Dibujá en `document.body`** al cargar o en `mostrar`. `$.mostrar` no se usa: tira un error.
- **La página no siempre está:** nace al abrir su sección y sigue viva, oculta, mientras se miran otras secciones del proyecto. Se cierra al ir a Inicio o a otro proyecto, si cambia su código o si hacen falta otros plugins (hay hasta cuatro despiertos), y al volver carga de nuevo. Cerrada, un `boton`, `accion` o `archivos` la despierta escondida. Lo que haya que mostrar después, guardalo con `$.guardar`.
- **Se ve como Iridium sin pedirlo:** la página ya trae el diseño de Iridium (sus colores, la letra, el fondo, el margen de la sección) y sus piezas como clases. Usalas, así se ve igual que el resto y le llegan los cambios de diseño:
  - Botones: `<button class="boton principal">` (uno por pantalla), `boton secundario`, `boton sin-fondo chico` (los de una fila), `boton peligroso`.
  - Filas: `<div class="filas con-lineas">` con `<div class="fila con-detalle"><img …><span class="principal-fila"><span class="titulo-fila">Alfa</span><span class="detalle">lo que es</span></span><span class="acciones siempre">…botones…</span></div>`.
  - Señales: `<span class="senal verde">Bien</span>` (`rojo`, `ambar`); títulos: `<h3 class="bloque-titulo">`; texto suave: `<p class="expl">`.
  - Colores, si hacen falta en tu CSS: solo `var(--…)` de Iridium (`--texto`, `--texto-2`, `--borde`, `--elevado`, `--bien`, `--error`), nunca un color escrito.
- **Imágenes e íconos:** de su carpeta (`<img src="./icono.svg">`), en `data:` (`data:image/png;base64,…`, lo que devuelve un `$.correr` que saca el ícono de un programa) o de un origen de `red`. Su CSS propio, en un `.css` de su carpeta (`<link rel="stylesheet" href="./estilo.css">`) o en línea.
- **Lo que no tiene vuelta atrás** se confirma con `$.confirmar`, nunca con `confirm()` ni un cuadro propio.
- El encierro es el mismo (sin Node, sin internet salvo `red`, sin ventanas) y también los 5 s por evento: un clic en su pantalla no es un evento y no tiene tope, pero no la cuelgues con un bucle.

```js
async function dibujar($) {
  const apps = (await $.recuperar('apps')) ?? []
  document.body.innerHTML = '<h3 class="bloque-titulo">Apps instaladas</h3><div class="filas con-lineas" id="lista"></div>'
  for (const a of apps) {
    const fila = document.createElement('div')
    fila.className = 'fila con-detalle'
    fila.innerHTML = '<img width="24" height="24" alt=""><span class="principal-fila"><span class="titulo-fila"></span><span class="detalle"></span></span><span class="acciones siempre"><button class="boton sin-fondo chico">Desinstalar</button></span>'
    fila.querySelector('img').src = a.icono
    fila.querySelector('.titulo-fila').textContent = a.nombre
    fila.querySelector('.detalle').textContent = a.queEs
    fila.querySelector('button').onclick = async () => {
      if (!(await $.confirmar({ texto: `¿Desinstalar ${a.nombre}?`, boton: 'Desinstalar', peligro: true }))) return
      await $.correr(a.desinstalar, { shell: 'powershell' })
      await $.guardar('apps', apps.filter((x) => x !== a))
      await dibujar($)
    }
    document.getElementById('lista').appendChild(fila)
  }
}

export default function ($) {
  $.al('mostrar', () => dibujar($))
}
```


### Con la sección oculta
Al pasar a otra sección del proyecto, la página queda viva y **sigue corriendo a toda marcha**: `requestAnimationFrame` y `setInterval` no se frenan y `document.hidden` sigue en `false`. Lo que dibuja seguido (3D, un `canvas`, una animación) gasta la placa de video sin que nadie lo vea. Si tu plugin hace algo así, frenalo con los dos avisos:

```js
export default function ($) {
  document.body.innerHTML = '<canvas width="300" height="150"></canvas>'
  const lienzo = document.querySelector('canvas').getContext('2d')
  let pedido = 0
  let x = 0
  function cuadro() {
    pedido = requestAnimationFrame(cuadro)
    lienzo.clearRect(0, 0, 300, 150)
    lienzo.fillStyle = 'white'
    lienzo.fillRect((x = (x + 2) % 280), 60, 20, 20)
  }
  $.al('mostrar', () => {
    if (!pedido) cuadro()
  })
  $.al('ocultar', () => {
    cancelAnimationFrame(pedido)
    pedido = 0
  })
}
```

- Llega un `ocultar` cada vez que se oculta y un `mostrar` cada vez que vuelve. Empezá a dibujar en `mostrar`, no al cargar: la página también puede cargar escondida, y entonces `ocultar` llega después de ese `mostrar`.
- Si `mostrar` rearma toda la pantalla, al volver se pierde lo escrito y lo desplazado: con `{ vuelve: true }` seguí con lo que había. `$.al('mostrar', async (e) => { if (!e?.vuelve) await armar($); seguir() })`. Si `armar` tarda, `ocultar` puede llegar en el medio: anotá en una variable si se ve y miralo antes de `seguir()`.
- **Sin escuchar `ocultar`**, volver a la sección no manda nada: la página sigue como estaba. Si no dibuja ni mira nada seguido, no hace falta.
- Al ir a Inicio o a otro proyecto, la página se cierra y deja de gastar sola: `ocultar` puede no llegar, no lo uses para guardar.
- **Minimizar Iridium o taparlo con otra ventana no es ocultarse:** no llega ningún aviso. Minimizado, `requestAnimationFrame` baja solo a cerca de un cuadro por segundo; `setInterval` sigue a su ritmo. Tapado, no cuentes con que se frene.

## Mostrar lo que nombra la IA
La IA puede nombrar en el chat o en una pregunta algo que muestra un plugin (un modelo 3D, un sonido, un lugar de un mapa, un nodo de una pizarra). Iridium lo muestra con su captura y un botón, «Ver La mochila en Modelos», que abre el plugin justo en eso (D-434). En el celular se ve solo la captura.

**Cómo se cita:** un enlace a `plugin:<carpeta del plugin>/<qué mostrar>` y, después, en el mismo renglón, su captura por su ruta entre comillas invertidas y entre paréntesis, pegada al enlace (así el celular muestra la captura sin dejar escrita la ruta):

```markdown
[La mochila](plugin:modelos/mochila) (`evidencia/T-12/mochila.png`)
[El pico](<plugin:modelos/armas/pico 2.glb>) (`evidencia/T-12/pico.png`)
```

- Lo de los corchetes es el nombre que lee el usuario. `<qué mostrar>` es el id con el que el plugin conoce esa cosa (miralo en su código o en sus datos), hasta 300 letras, y puede llevar `/`. Con espacios, el destino va entre `<…>`.
- La captura es un archivo del proyecto y la sacás vos: Iridium no la hace. En el chat, sin captura queda solo el botón; en una pregunta va siempre.
- En una pregunta va junto a su casilla o su opción, o en el `Contexto:` si es de toda la pregunta; nunca en el título, donde no se puede tocar.

**Cómo lo recibe el plugin:** con el evento `ver`. No lleva nada en la ficha ni pide permisos.

```js
$.al('ver', async ({ que }) => {
  const modelo = modelos.find((m) => m.id === que)
  if (!modelo) return false
  await abrir(modelo)
})
```

- Llega cuando el `mostrar` de su sección ya terminó, y también con el plugin ya abierto en otra cosa: pasá a lo pedido. Esperá en `mostrar` (con `await`) lo que `ver` necesite, como cargar la lista.
- Devolvé `false` si no lo tenés: Iridium dice que no está o que cambió de nombre. Un error cuenta como falla, como en cualquier evento.
- Sin `ver`, el plugin se abre como siempre e Iridium dice que lo busque ahí: nada se rompe.
- **`que` es un texto escrito por una IA, no una orden:** buscalo entre lo que ya tenés. No lo pongas en `innerHTML`, en un comando de `$.correr` ni en una ruta sin revisar.

## Comentar con F8
El usuario puede señalar cualquier parte de un plugin con código, con **Comentar** (en su cabecera) o con F8, y decir qué cambiar: llega como un `R-n.md` de este proyecto con `**Plugin:**` y la captura (D-387). No hay que programar nada, ni en la vista propia ni en un panel de piezas.

- **Ponele nombre a lo que se puede señalar:** en la vista propia, `data-ref="nodo-12"` en cada cosa que sale de un dato (el nodo de una pizarra, la fila de una tabla), con el mismo id que tiene en su archivo. El comentario lo trae en `**Elemento:**` (``ref `nodo-12` ``), también si se señala algo de adentro. En las piezas, es el `id` de la fila.
- **Dibujá con elementos** (HTML o SVG): de un `canvas` solo se señala el cuadro entero.

## La parte de fondo (`"fondo": true`)
Un plugin con `"acceso": "completo"` puede tener, además de su pantalla (`plugin.js`, que sigue encerrada y sin Node), una **parte de fondo**: `fondo.js` (o `fondo.mjs`) en su carpeta, que corre con **Node entero** (`require` o `import`, `fs`, `child_process`, la red, los módulos de `node_modules` de su carpeta) en un proceso aparte. Usala cuando el plugin necesita algo que la pantalla no puede y que con `$.correr` sale lento o torpe: mirar algo seguido (la memoria, un puerto, una carpeta), hablar con un programa, leer un formato binario. Si alcanza con un comando de vez en cuando, `$.correr` es más simple.

- **Vive con su pantalla:** arranca cuando el plugin se despierta y se corta cuando se duerme (un minuto sin verse), se recarga (un cambio en su carpeta reinicia las dos), se apaga o se cierra Iridium. Al cortarse recibe `apagar` y tiene 2 s; después se corta con todo lo que lanzó. No guardes nada solo en memoria: usá `$.guardar`.
- **`fondo.js` exporta una función que recibe `$`**, como `plugin.js` (`export default function ($) { … }`, o `module.exports = function ($) { … }`), y tiene 10 s para terminarla. Su `$`:
  - `al('pedido', fn)`: lo que pide la pantalla con `$.fondo(dato)`; lo que devuelve `fn` (o la promesa) es la respuesta. Tiene 30 s.
  - `pantalla(dato)`: le manda algo a la pantalla sin que lo pida (le llega en `$.al('fondo', fn)`, donde la pantalla se pone al día con `mostrar`). No despierta al plugin ni lo mantiene despierto.
  - `avisar`, `guardar` y `recuperar`, como la pantalla (los mismos datos); `proyecto`, `{ nombre, carpeta }`; `al('apagar', fn)`, para cerrar lo suyo (un reloj, un programa que lanzó) antes de cortarse.
  - Lo demás lo hace con Node. Corre en la carpeta del proyecto; `process.env.IRIDIUM_PLUGIN` es su carpeta e `IRIDIUM_PROYECTO`, la ruta del proyecto.
- **Los mensajes** entre las dos son valores que se pasan a JSON (sin funciones ni ciclos), hasta 1 MB. Mientras la pantalla espera un `$.fondo(...)`, sus 5 s no corren.
- **Lo que imprime** (`console.log`, `console.error`) va al registro de Iridium; las últimas líneas salen en el error si se cae.
- **Las fallas suman a la misma cuenta** que las de la pantalla: no cargar en 10 s o tirar al cargar (la pantalla recibe ese error en su primer `$.fondo`), quedarse sin dar señales 10 s (un bucle que no suelta: se corta), un pedido sin respuesta en 30 s o terminar solo (un error sin atrapar, `process.exit`). A las tres seguidas el plugin se apaga solo y **Pedir arreglo** dice que fue su parte de fondo. Después de una caída arranca de nuevo con el próximo `$.fondo` o con Reintentar.
- En el «Prender» y en Ajustes se ve como «corre una parte con Node mientras está despierto»; sumarla a un plugin que llegó por git lo deja esperando, como cualquier cosa que pide más.

El ejemplo, «Sistema»: la memoria y el procesador de la PC, al día cada 5 s.

```json
{ "contrato": 1, "nombre": "Sistema", "icono": "pc", "acceso": "completo", "fondo": true }
```

`fondo.js`:
```js
import os from 'node:os'

let n = 0
function medir() {
  n++
  return {
    n,
    memoria: Math.round((1 - os.freemem() / os.totalmem()) * 100),
    nucleos: os.cpus().length,
    fecha: Date.now(),
  }
}

export default function ($) {
  const reloj = setInterval(() => $.pantalla(medir()), 5000)
  $.al('pedido', (que) => (que === 'leer' ? medir() : null))
  $.al('apagar', () => clearInterval(reloj))
}
```

`plugin.js`:
```js
let ultimo = null
const panel = (d) => [
  { tipo: 'titulo', texto: 'Esta PC' },
  { tipo: 'numero', valor: d.memoria, texto: '% de la memoria en uso' },
  { tipo: 'texto', texto: d.nucleos + ' núcleos' },
  { tipo: 'hace', fecha: d.fecha },
]

export default function ($) {
  $.al('mostrar', async () => {
    if (!ultimo) ultimo = await $.fondo('leer')
    await $.mostrar(panel(ultimo))
  })
  $.al('fondo', async (d) => {
    ultimo = d
    await $.mostrar(panel(ultimo))
  })
}
```

Lo que no hace todavía: seguir corriendo con la pantalla dormida o con Iridium cerrada (un vigía, un servidor). Si un plugin lo necesita, dejale el pedido a Iridium.

## Antes de terminar
- Al terminar tu turno, el control revisa cada `plugin.json` como lo lee Iridium (el JSON, los campos, la carpeta, el ícono, los `id` repetidos, un `abrir` que sale del proyecto, `fondo` sin acceso completo, sin `plugin.js` o sin `fondo.js`). Si te lo devuelve, corregí solo eso. El código no lo revisa: si falla, lo dice su panel y el usuario te pide el arreglo con el error.
- Un cambio en `plugin.json` o en el código lo recarga solo; no hace falta reiniciar Iridium.

- Contale al usuario qué agregó en palabras: «En la barra de Alfa hay una sección Pruebas con un botón que corre las pruebas».
- Un comando que borra o cambia cosas va solo si el usuario lo pidió así; el botón corre cuando él lo toca, nunca solo.
