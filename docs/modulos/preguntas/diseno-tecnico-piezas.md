# Diseño técnico: la colección de piezas (T-401, D-457)

**Estado:** para aprobar (E-161, 2026-12-31). Qué trae y para qué: `definicion-piezas.md`. Lo medido se repite con `evidencia/E-161/prueba-3d/LEEME.md`.

## El recorrido
La IA escribe la ruta de un archivo en la pregunta → `core/citado.ts` reconoce qué es por su extensión y **de qué casilla u opción es** → la tarjeta pide la miniatura → un clic abre el visor común, que dibuja la imagen o el video, o abre la página aislada de una pieza con código.

Lo que cambia en la base: hoy `pendientes.ts` junta el contexto, las casillas y las opciones en una lista y pierde el origen. Pasa a devolver, por cada cosa, `de: { arriba | casilla n | opción X }`, su nombre, su ruta y su estado.

## Cómo la escribe la IA
**En una línea `Muestra:`, a propósito** (D-491, Q-609). Este diseño proponía reconocer la ruta escrita en el texto, sin formato nuevo; al construirlo elegiste que salga solo lo que la IA pone en una lista. Cada cosa lleva su nombre y su cita, separadas por ` · `, y la línea va debajo de lo que ilustra: el contexto, «Decide:», una casilla o una opción.

```markdown
- **Q-7 — ¿Qué pantalla lleva la lámpara de mesa?**
  Tipo: decisión
  Decide: con cuál de las tres sigue la lámpara.
  Contexto: salen de `research/lampara.md`.
  Opciones:
  A) Cónica (recomendada: gasta menos) — Alumbra solo la mesa
     Muestra: `modelos/conica.glb`
  B) Redonda — Alumbra todo el cuarto
     Muestra: `modelos/redonda.glb`
- **Q-8 — Prueba el aviso nuevo**
  Tipo: prueba
  Contexto: termina una copia.
  Muestra: `scripts.md` › Abrir en modo desarrollo
  - [ ] El aviso no sobresalta
    Muestra: Solo: `sonidos/campana.ogg` · Con música: `sonidos/campana-musica.ogg`
```

- **El nombre** es lo que va antes de los dos puntos. Sin él, el de la opción o la casilla; arriba, el del archivo.
- **Qué pieza la muestra** lo dice la cita (la extensión, el enlace): un modelo, un video o un sonido entran sin cambiar el formato, con un caso más en `core/muestra.ts` › `cosaDe`.
- **El texto no se toca:** lo que nombra queda como enlace. `Muestra: nada` si no hay nada que mirar.
- **Comparar no se escribe:** si dos o más opciones traen lo mismo, van en columnas. Con varias cosas por opción, la primera de una se compara con la primera de las otras.
- **Una pregunta de antes** no tiene la línea, o dice `Muestra: como antes`: se ve lo que cita, todo arriba, hasta que se conteste.
- **Dos partes** (`app/lo-que-se-muestra.ts`): una lee la pregunta y arma la lista; la tarjeta y el celular la muestran sin mirar el texto.
- Sin Iridium se lee igual: una opción y, debajo, su archivo.

**Cuándo hace falta una línea `Pieza:`.** Cuando los mismos archivos se pueden mirar de dos maneras o la pieza pide un dato que no es un archivo. La cita sola no dice eso. Ninguna de las cuatro primeras lo necesita, así que **no se construye ahora**; queda definida para la primera que la pida:

```markdown
  Pieza: antes-y-despues · antes `capturas/hoy.png` · después `capturas/nueva.png`
```

Es una línea sola, con el nombre de la pieza y cada dato con su nombre, separados por ` · `. Va en el contexto o debajo de su casilla u opción.

## De dónde sale la miniatura
Se usa la primera que haya:
1. una imagen con el mismo nombre al lado (`conica.png` junto a `conica.glb`), que deja la IA cuando importa el ángulo;
2. la que dibuja Iridium, una vez, y guarda en sus datos. Se rehace si el archivo cambia (ruta, tamaño y fecha).

**Recomendado: los dos, en ese orden.** Si solo la dejara la IA, un olvido sería un hueco. Si solo la dibujara Iridium, no se podría elegir el ángulo.

Se dibujan de a una, solo las de tarjetas a la vista, y esperan si el motor del juego está en uso. Medido: 0,4 s para un modelo de 16,7 MB, y la foto pesa 8 KB. De más de 60 MB no se dibujan solas: el control pide la imagen al lado. La de un video es un cuadro a un tercio; la onda de un sonido se calcula y se guarda igual.

## Cuando algo no se puede mostrar
| Qué pasa | Lo que ves | Lo que avisa el control |
|---|---|---|
| El archivo no está | Su nombre, la ruta y «No está en esta PC» | La ruta que falta, antes de anotar la pregunta |
| Está, pero git lo ignora | Se ve | En una copia: que lo entregue con el turno, o no llega al proyecto |
| Es muy pesado | Su foto si la hay, el peso y «Es demasiado para abrirla aquí» | El tope: 300 MB un modelo, 200 MB un video, 50 MB un sonido |
| Está dañado | «El archivo está dañado» | Nada: se ve al abrirlo |
| Es de un programa (`.blend`, `.fbx`, `.gltf` suelto) | Su nombre y la ruta | «Expórtalo a `.glb`» |
| La pieza no existe o es de una Biblioteca más nueva | Sus archivos sueltos, cada uno como si estuviera citado, y un renglón que lo dice | Las piezas que sí hay, por su nombre |
| Le falta un dato a la pieza | Lo mismo | Cuál falta, según su ficha |
| Iridium es vieja | El texto con la ruta; las imágenes, como hoy | — |
| La página de la pieza no contesta en 15 s, o se cae | Su foto y «No se pudo abrir» | — |

De otros: A2UI rechaza el componente que no conoce y el cliente anuncia qué catálogos entiende ([catálogos](https://a2ui.org/concepts/catalogs/)); OpenUI saca lo inválido y muestra el resto ([lenguaje](https://www.openui.com/docs/openui-lang)); json-render pide una descripción por componente para que la IA sepa cuándo usarlo ([catálogo](https://json-render.dev/docs/catalog)). Se toma de cada uno: el error le llega a la IA **antes** de que veas la pregunta, lo demás se muestra igual, y la ficha dice cuándo va. En json-render no se encontró qué pasa con uno desconocido.

## Las copias de los frentes
La pregunta se escribe en la copia, y los modelos suelen estar fuera de git.
- Se busca primero en la carpeta del proyecto y, si no está, en la copia del frente que escribió la pregunta, mientras exista.
- Al cerrar el encargo la copia se va: el archivo tiene que haber llegado con `entrega`. El control de la copia avisa del que git ignora y no está entregado.
- En otra PC que sincroniza por git, dice «No está en esta PC».

## Dónde corre cada cosa
| Camino | A favor | En contra |
|---|---|---|
| A) Todo en una página aislada, también un sonido | Una sola regla | Cada página es un proceso de 65 MB o más: diez sonidos, diez procesos |
| **B) Imagen, video y sonido los dibuja Iridium; lo que lleva código va aislado, y solo en grande (recomendado)** | La tarjeta no corre código de la Biblioteca y no pesa | Dos caminos, con la misma ficha |
| C) Todo dentro de Iridium | Lo más simple | Una pieza nueva pide otra versión de Iridium, y no se comparte |

Con B, la Biblioteca tiene la ficha y la muestra de las cuatro. En «Comparar», «Video» y «Sonido» la ficha dice `"dibuja": "iridium"`; en «Modelo 3D», `"dibuja": "pieza.js"`.

**El visor.** `EnVisor` (`src/renderer/ui/Visor.tsx`) suma dos tipos, `video` y `pieza`. El velo, el foco, las teclas, pasar y maximizar ya están. Se agregan la fila para elegir o marcar, «Todas juntas» y la barra del tiempo. Con un modelo, ← y → siguen pasando de uno a otro; Mayús con las flechas lo gira. Si dos cosas son de la misma casilla, «Todas juntas» la muestra una sola vez. Al abrirse toma el foco, también en el celular, y lo que queda detrás no se alcanza con el teclado. El enlace a un plugin, si la pregunta lo trae, va en el pie del visor.

**El contrato de una pieza.** `export default function (pieza) { … }`, con `pieza.datos` (los archivos, por número), `pieza.al('estado', …)` y `pieza.estado({ gira, sube, cerca, tiempo })`. Dibuja y nada más: elegir, marcar y anotar son de Iridium y quedan fuera de su página.

## Una pieza en la Biblioteca
```
piezas/modelo.md            para qué sirve, cuándo va y cuándo no, cómo se cita
piezas/modelo/pieza.json    la ficha
piezas/modelo/pieza.js      el código, en un solo archivo, con su biblioteca 3D adentro
piezas/modelo/muestra.glb   la muestra, que se ve viva en Biblioteca
```
```json
{ "contrato": 1, "version": 1, "nombre": "Modelo 3D", "dibuja": "pieza.js",
  "cuando": "Hay que ver un objeto desde varios lados",
  "extensiones": [".glb"], "hasta": 4, "topeMB": 300,
  "datos": [{ "nombre": "modelo", "tipo": "archivo", "falta": "error" }],
  "usa": ["agrandar", "elegir", "encuadre", "tiempo"] }
```

- **Sumar una:** se hace en el proyecto de Iridium, como las herramientas `.py` (D-440). Otro proyecto la pide con `pedir_a_iridium`.
- **Probarla:** una prueba automática abre su muestra en la página aislada y mira que dibuje, que no deje errores, que se suelte al cerrar y que la pieza maliciosa de `jaula.cjs` siga sin salir. Después entra a tu Biblioteca como **«Por probar»**: se ve en su sección y ninguna pregunta la usa hasta que tocas **Usar**.
- **Versionar:** los datos de una pieza solo se agregan, nunca cambian de sentido. Si tiene que cambiar, es otra pieza con otro nombre. `contrato` dice qué Iridium la entiende; si es mayor que la que hay, se trata como una que no existe.
- **Publicar:** con el mismo clic, **en un paquete aparte, `piezas.zip`, con su ficha y sus huellas.** Tiene que ser aparte: las Iridium de hoy rechazan la Biblioteca entera si trae un archivo que no conocen (`leerFicha` y `abrirPublicada`), y dejarían de recibir las guías. Acepta `.md`, `.json`, `.js`, `.glb`, `.webp`, `.png`, `.ogg` y `.mp4`, solo dentro de `piezas/<nombre>/`, hasta 5 MB por pieza y 50 MB en total. Publicar muestra qué código cambió.
- `biblioteca_guardar` sigue rechazando todo lo que no sea `.md` y `.css`.
- Iridium viene con la última colección publicada: anda sin red desde el primer día.

| Quién puede sumar código | A favor | En contra |
|---|---|---|
| **A) Solo desde Iridium, y con tu «Usar» (recomendado)** | Nada con código entra sin que lo veas andar | Otro proyecto tiene que pedirla |
| B) Cualquier IA la deja «Por probar» | Más rápido | Más piezas parecidas, y más código para mirar |
| C) Cualquier IA, directo | Nada que hacer | Lo copiado de una página correría en todos tus proyectos |

## Seguridad: una pieza maliciosa
Se supone que el código de una pieza puede ser malo, aunque venga firmado por la huella. La defensa no es revisarlo: es que no pueda hacer nada.

**Qué recibe.** Una página propia, con el sandbox de Chromium, sin Node, con su sesión en memoria. Su protocolo, `iridium-pieza://`, entrega cinco cosas: la página, el arranque, los estilos, su `pieza.js` y `datos/0`, `datos/1`…, que son **los archivos que nombra esa pregunta y ninguno más**. No hay forma de pedir una ruta: no existe `leer(ruta)`, como sí tiene un plugin. Iridium resuelve cada archivo antes de abrir la página: dentro del proyecto o de la copia, sin salir por un enlace, con una extensión de la ficha y bajo el tope.

**Qué puede devolver.** Solo números y sí o no: listo, falló, el giro, el momento. Iridium comprueba cada uno. **No puede devolver texto** ni elegir una opción, así que no puede meter lo que leyó en tu respuesta, que después va a git.

| Cómo intentaría salir | Qué lo corta | Probado |
|---|---|---|
| Leer un archivo de la PC (`file://`) | No es su protocolo; `connect-src` | sí: sin las barreras lo leyó |
| Pedir otro dato, o `datos/../..` | Solo números de la lista | en parte: la página de prueba no entregaba ninguno; se repite con la de verdad |
| `fetch`, imagen, estilo, precarga, marco, beacon, websocket | La política de la página y el filtro de red de su sesión | sí |
| Mandar un formulario o navegar a otra dirección | `form-action 'none'`, `will-navigate` | el formulario, sí; navegar, falta el caso de control |
| Abrir una ventana | `setWindowOpenHandler` la niega | sí |
| Node | Sandbox: su página no lo tiene | sí |
| Portapapeles, cámara | Permisos negados | **falta:** el portapapeles tampoco se pudo leer sin las barreras, porque la ventana no tenía el foco |
| WebRTC, que no pasa por el filtro de red | Sin UDP directo y con un proxy que no existe | **no se pudo:** tampoco salió sin las barreras |
| Preguntar un nombre de internet (DNS) con el dato adentro | El proxy cerrado y la precarga de DNS apagada | **falta** |
| Un modelo armado para romper el lector | El sandbox: se cae su página, no Iridium | falta |
| Gastar la PC | Vive solo mientras el visor está abierto; se corta si no contesta | falta |

La prueba (`jaula.cjs`) corrió el mismo código con las barreras y sin ellas: sin ellas, leyó un archivo de la PC, ocho salidas llegaron a un servidor de prueba en esta misma PC y pudo abrir una ventana; con ellas, nada de eso. **La iteración que construye la página no se cierra sin los casos que faltan.** Si DNS o WebRTC salieran, la pieza no se publica hasta cortarlo.

Se reutiliza lo de `src/main/plugins/pagina.ts` que cierra la sesión, sacado a un lugar común. No se amplía `maqueta://`.

**Video y sonido** los dibuja Iridium con un protocolo propio que también entrega por número, no por ruta, y **por partes**: el de las imágenes lee el archivo entero y corta en 20 MB.

## Peso y memoria
Medido el 2026-12-31 con Electron 44.11.6 (el de Iridium), un Ryzen 7 5700, una RX 6700 XT y 32 GB, con modelos reales de un proyecto, una vez cada uno y con el disco ya caliente. El tiempo va desde el clic, con la página por crear, hasta el primer cuadro terminado por la placa. La memoria es la suma de los procesos (bytes privados): antes, abierto y 1,5 s después de cerrar.

| Modelo | Triángulos | Hasta verlo | Un cuadro al girar | Memoria: antes → abierto → cerrado |
|---|---|---|---|---|
| 1,9 MB | 28 mil | 0,6 s | 2,5 ms | 227 → 287 → 244 MB |
| 4 MB | 113 mil | 0,6 s | 2,3 ms | 244 → 312 → 265 MB |
| 16,7 MB | 378 mil | 0,6 s | 2,3 ms | 265 → 349 → 265 MB |
| 59,3 MB | 2,1 millones | 1,0 s | 5,1 ms | 265 → 607 → 397 MB |
| 267,5 MB | 4,2 millones | 2,1 s | 5,6 ms | 228 → 1568 → 535 MB |
| Tres (2,9 + 4 + 16,7) en una página | 530 mil | 1,0 s | 4,8 ms | 230 → 377 → 274 MB |
| Los mismos en tres páginas | 530 mil | 1,1 s | 3,5 ms cada una | 274 → 615 → 363 MB |

- **¿La suelta?** La de la página, toda y enseguida: su proceso se cierra. Lo que queda es del proceso de la placa y del principal, que la devuelven después. Abriendo y cerrando 24 veces el de 16,7 MB no se acumula: 283 MB al empezar y 225 MB diez segundos después de la última. Soltando el modelo antes de cerrar, el pico entre vueltas fue de 289 MB; sin hacerlo, de 409. Se construye con lo primero.
- **Tres a la vez:** en una sola página, que es como las dibuja «Todas juntas». Tres páginas suman unos 190 MB más y no ganan nada.
- La memoria de video se midió con el contador de Windows, que atrasa cerca de un segundo: sirve como orden de tamaño (72 MB el de 16,7; 233 MB el de 267,5) y no más.
- **No se midió:** una PC sin placa aparte, el primer arranque con el disco frío, la memoria con Iridium y un motor de juego abiertos, ni cuándo se devuelve lo que quedaba del de 267,5 MB (307 MB de más, 1,5 s después de cerrar).

**De ahí salen los topes:**
- Con muchas preguntas abiertas, la tarjeta solo tiene fotos. Un video se carga al reproducirlo; suena uno por vez.
- Una sola página de pieza en toda la app, la del visor. Se crea al abrir y se destruye al cerrar.
- 300 MB por modelo y 300 MB sumados en «Todas juntas». Si pasan, se ven de a uno.

## El celular
| Un modelo en el celular | A favor | En contra |
|---|---|---|
| A) Una foto quieta | Ya anda con lo de las maquetas | No se puede ver de atrás |
| **B) 24 fotos alrededor, que saca la PC (recomendado)** | Se gira con el dedo; el celular no corre nada del proyecto (D-359) | Solo de costado; se bajan al tocarlo |
| C) El modelo de verdad | Igual que en la PC | Baja decenas de MB y corre código en el celular |

Se piden al tocar la miniatura, no antes. Cuánto pesan y tardan las 24 se mide al construirlo; el tope es 2 MB. Un video o un sonido se baja entero hasta 20 MB; más pesado, «Es grande: míralo en la PC». Una app del celular vieja muestra la foto y la ruta.

## Lo que cambia al aprobarse
- **D-044 y D-325:** en una prueba o una tarea, el contexto va a la vista; si pasa de ocho renglones, con «Mostrar todo». En una decisión, a la vista si entra en tres renglones; si es más largo, plegado como hoy.
- **D-332 y D-424:** siguen. Se suman las extensiones, la cosa va junto a lo suyo y el tope pasa a ser por lugar: hasta 4 por casilla u opción.
- **D-434 y D-446:** dentro de una pregunta, un modelo se cita por su ruta. El enlace al plugin queda para lo que no es un modelo, un video ni un sonido, y para el chat.
- **D-440:** la Biblioteca suma código de piezas, en su paquete y con «Usar».
- **D-359:** se extiende a las 24 fotos.
- **D-370:** los archivos de una entrada suman los de una pieza.

El framework (`formatos/preguntas.md`), el lector, el control, `anotar_pregunta`, la Bandeja y el celular cambian juntos en cada tanda (D-086), con su novedad. Un proyecto cuyo plugin de modelos use un formato propio tiene que exportar a `.glb` lo que quiera mostrar en una pregunta.

## En qué orden
| | Qué queda andando | Depende de |
|---|---|---|
| PR-I10 | Cada cosa junto a su casilla u opción, con su nombre; las instrucciones a la vista; el script en el chat y en el celular; y solo lo que dice `Muestra:` (D-491). Con imágenes y maquetas, que ya se muestran | tu aprobación (Q-596) |
| PR-I11 | Sonido y video en la tarjeta y en el visor, con lectura por partes | PR-I10 |
| PR-I12 | Comparar: columnas, «Todas juntas», el mismo momento y encuadre, elegir desde el visor | PR-I11 |
| PR-I13 | La página aislada y sus pruebas, con los casos que faltan | tu aprobación |
| PR-I14 | Modelo 3D: la foto, abrirlo, girarlo y soltarlo | PR-I12 y PR-I13 |
| PR-I15 | La colección en la Biblioteca: ficha, muestra viva, «Por probar» y `piezas.zip` | PR-I14 |
| PR-I16 | El celular: videos, sonidos y las 24 fotos | PR-I14 |
