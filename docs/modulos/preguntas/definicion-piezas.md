# Definición: la colección de piezas para las preguntas (T-401, D-457)

**Estado:** para aprobar (E-161, 2026-12-31). Cómo funciona por dentro: `diseno-tecnico-piezas.md`.
**Maquetas, para tocarlas:** `diseno/pantallas/pregunta-prueba-a-mano.html`, `pregunta-modelos.html`, `pregunta-sonidos-videos.html`, `pregunta-piezas-fallas.html` y `movil-pregunta-piezas.html`.

## En pocas palabras
Una pregunta trae a la vista lo que hace falta para contestarla. La IA pone el archivo en una línea `Muestra:` debajo de la casilla o la opción que lo usa (D-491), e Iridium lo muestra ahí con una pieza ya hecha. Un clic sobre eso mismo lo abre en grande. La IA no programa nada por pregunta.

## Las reglas
1. **Menos botones y más ver.** Lo que se mira está en la tarjeta, en chico. Lo que se toca es la miniatura, no un botón al lado.
2. **Un botón es solo para correr un programa:** un script o el juego. Reproducir y la barra del tiempo son parte de un sonido o un video, no abren nada.
3. **Cada cosa, junto a su casilla o su opción,** con su nombre a la vista. Lo que sirve para toda la pregunta va arriba.
4. **En una prueba o una tarea, las instrucciones a la vista.** En una decisión, el contexto de hasta tres renglones también se ve: un botón para abrir un renglón sobra. Uno más largo sigue plegado, porque arriba ya está «Qué se decide».
5. **Un solo visor en grande,** el común (T-402). Ahí se marca lo mismo que en la tarjeta.
6. **Marcar llena la respuesta y nunca la envía** (D-196).
7. **Lo que no se puede mostrar lo dice en su lugar,** con el nombre y qué pasa. Nunca queda un hueco.

## La primera colección
| Pieza | En la tarjeta | En grande | Va |
|---|---|---|---|
| **Modelo 3D** (`.glb`) | Una foto quieta con la seña «3D» | Se gira arrastrando y se acerca con la rueda. Si trae una animación, se suma la barra del tiempo | primero |
| **Video** (`.mp4`, `.webm`) | Un cuadro del video y cuánto dura | Se reproduce, con la barra del tiempo y la velocidad lenta | primero |
| **Sonido** (`.ogg`, `.mp3`, `.wav`) | Su onda: tocarla lo reproduce ahí mismo | No hace falta | primero |
| **Comparar** | Si dos o más opciones traen lo mismo, van en columnas | «Todas juntas»: el mismo giro o el mismo momento en todas | primero |
| Imagen y maqueta | Como hoy, ahora junto a lo suyo y con su nombre | Como hoy | ya están |

**La prueba por pasos no es una pieza.** Es la tarjeta misma con sus instrucciones, su botón y cada cosa junto a su casilla. Fue el pedido más común (22 de 86 preguntas nombraban un script).

**Las que esperan,** cada una hasta que una pregunta real la pida:
- **Gráfico o tabla con datos:** ninguna de las 86 preguntas lo necesitó. Una tabla corta ya se lee en un documento citado.
- **Antes y después** (dos imágenes encimadas con una cortina): hoy alcanza con verlas juntas. Es la primera candidata.
- **Medir sobre un modelo, marcar un punto en un mapa, votar varias:** no apareció ninguna.

## Las funciones que se repiten
Se hacen una sola vez, en Iridium y alrededor de la pieza. Una pieza nueva las recibe hechas.

| Función | Qué hace | Quién la usa |
|---|---|---|
| Agrandar | Un clic, o Enter, lo abre en el visor; Esc vuelve a la miniatura | todas menos el sonido |
| Elegir | Marca la opción, desde la tarjeta o desde el visor | las que van en una opción |
| Marcar | Lo mismo con una casilla | las que van en una casilla |
| Anotar | La nota de esa casilla, o la general | todas, en la tarjeta |
| El mismo momento | Un solo tiempo para lo que se compara. Al pasar de un sonido a otro sigue donde estaba | video, sonido, modelo con animación |
| El mismo encuadre | Un solo giro y una sola distancia para todos | modelo, imagen |

**Votar** (ordenar o puntuar varias) espera: ninguna pregunta real lo pidió, y «Elegir» con la nota resuelve las de mezclar.

## Con preguntas reales
Del historial de Iridium, con su código. Las de otra app van descriptas (D-082).

| La pregunta | Tipo | Se contesta con | ¿Sin salir de la tarjeta? |
|---|---|---|---|
| Otra app: qué tono de piel lleva el personaje, entre tres | decisión | Tres modelos en columnas y «Todas juntas» | Sí. Antes había que buscar tres nombres en un plugin |
| Otra app: qué truenos usar, de lejos y de cerca, entre tres versiones | decisión | Tres sonidos, cada uno «De lejos» y «De cerca» | Sí. La mezcla, con su opción y la nota. El rato de tormenta para escucharlos de corrido, solo si la IA lo deja como un sonido más |
| Otra app: cuál de tres guantes, con la recarga en video | decisión | Una foto por opción. El video de la recarga, arriba | Sí |
| Otra app: si se ven bien agarradas tres herramientas | prueba | Un modelo por casilla, con su animación | Sí |
| Otra app: si convencen los movimientos elegidos para la gente, en cinco videos | prueba | Un video por casilla | Sí. Antes se abrían desde Scripts |
| Otra app: con cuál de tres letras se escribe | decisión | Una imagen por opción, en vez de una lámina con las tres | Sí |
| Otra app: caminar con tres maneras y decir cuál | prueba | Las instrucciones, el botón que abre la demo y las casillas | **No.** Hay que jugarla: el botón está a mano |
| Q-584, las pestañas del chat como en la maqueta | decisión | La maqueta, como hoy | Sí |
| Q-547, los estilos y los movimientos vivos de la Biblioteca | prueba | Las casillas; el catálogo se mira en su sección | **No.** Se prueba la app misma |
| Q-437, la app del celular por la Wi-Fi de tu casa | prueba | Las instrucciones y las casillas | **No.** Es con tu celular |
| Q-468, cómo muestra una pregunta lo que cita | decisión | Una maqueta por opción | Sí |
| Otra app: para quién es el juego | consulta | Nada que mirar: se contesta escribiendo | Sí, como hoy |

**Lo que no resuelve ninguna pieza:** jugar, usar otra app o el celular. Ahí la tarjeta pone las instrucciones, el botón si es un programa de esta PC, y cómo se tiene que ver.

## En el chat y en el celular
- **Chat:** un script nombrado lleva su botón. Un modelo nombrado en el chat sigue como hoy (D-434).
- **Celular:** las mismas miniaturas, una debajo de la otra. Al tocarla se abre a pantalla entera. Un modelo se gira con el dedo, de costado: son 24 fotos que saca la PC, así el celular no corre nada del proyecto (D-359). Los videos y los sonidos se bajan de la PC.
- **Un script en el celular:** su nombre y «Esto se hace en la PC».

## Fuera de alcance
Que la IA arme una pieza para una sola pregunta. Editar algo en una pieza. Abrir formatos de un programa (`.blend`, `.fbx`): la IA los exporta a `.glb`.

## Cómo se sabe que anda
- En la siguiente tanda de preguntas de un proyecto con modelos o sonidos, ninguna te manda a buscar algo que la tarjeta podía mostrar.
- Agregar una pieza a la colección no cambia la tarjeta ni el visor.
