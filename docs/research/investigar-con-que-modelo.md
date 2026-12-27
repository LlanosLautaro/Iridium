# Con qué modelo conviene investigar (2026-12-27, T-376)

Dos IA investigaron lo mismo («cómo se hacen los mundos de los videojuegos, en general») con el mismo pedido y el mismo método (`referencias/investigar.md`): **A es Sonnet y B es Haiku**. Un evaluador aparte las comparó sin saber cuál era cuál. Es una sola comparación, de un solo tema.

| | Sonnet (A) | Haiku (B) |
|---|---|---|
| Ocho citas al azar: dice eso / a medias / no lo dice | 8 / 0 / 0 | 4 / 3 / 1 |
| Tokens y tiempo | 242 mil en 8 min | 126 mil en 5 min |
| Páginas leídas (según cada una) | 41 | 12 |

El evaluador gastó 102 mil tokens en 4 min. Quedó la de Sonnet, con sus errores corregidos, como `juegos/mundos.md` de la biblioteca. Lo que sigue es su informe, tal cual.

---

# Comparación de las dos investigaciones sobre mundos de videojuegos (2026-12-27)

Método: ocho citas de cada una sacadas con un sorteo (`shuf`) entre las que llevan enlace o número, y abiertas una por una. Aparte del sorteo se comprobaron otras, que no entran en la cuenta. Con WebFetch se leyó un extracto; donde había duda se miró el texto de la página bajada.

## 1. ¿La fuente existe y dice eso?

| | Dice eso | A medias | No lo dice | No abre |
|---|---|---|---|---|
| **A** | 8 | 0 | 0 | 0 |
| **B** | 4 | 3 | 1 | 0 |

El sorteo es chico y a A le tocaron dos citas de la misma nota (Wired): la cuenta orienta, no mide.

### A
| Línea | Afirmación | Qué dice la fuente | Resultado |
|---|---|---|---|
| 63 | Un mundo grande se carga por trozos (Unreal) | «load and unload those cells based on distance from a streaming source» | Dice eso |
| 63 | New Vegas: ciudades tras una puerta con carga, por las consolas | «entering a gate and sitting through a loading screen»; «to keep the game functioning on consoles» | Dice eso |
| 76 | Tres carriles: League of Legends | «Example: League of Legends, DOTA…» | Dice eso |
| 121 | Halo 3: daban vueltas; saltos sin regreso | «People were lost»; «jump down a steep ledge… people can't go backward». WebFetch no abre Wired; la página bajada sí | Dice eso |
| 126 | Las muertes se cargaban hacia una base y cambiaron el terreno | «skewing toward the base on the left… designers tweaked the terrain» | Dice eso |
| 132 | Starfield: planetas aburridos a propósito, la Luna | Título, y en el cuerpo Ashley Cheng: «there was nothing there. They certainly weren't bored» | Dice eso |
| 134 | González: diseñar la historia en detalle antes de producir | «in great detail well before actual production starts» | Dice eso |
| 135 | Luban: el mapa sale de las misiones | «Develop the topology of the map according to the missions» | Dice eso |

Fuera del sorteo, bien: río Colorado, Zelda (torres, triángulos, mapas de calor, Kioto y el terreno de prueba), Horizon («failure», gestos iguales, 2,5 años, contexto demasiado pronto), STALKER, Ultima Online, Far Cry 2, Skyrim (10 de 90), The Witcher 3 (cofres, luz y pasto), Dead Cells, Spelunky, avena, Valve los viernes, Dragon Age, regla de los 30 segundos.
Fuera del sorteo, mal: líneas 42 y 110 (abajo).

### B
| Línea | Afirmación | Qué dice la fuente | Resultado |
|---|---|---|---|
| 47 | Un horizonte bien diseñado ahorra ayudas [8] | «designing the player's horizon can eliminate the need for many of those tools» | Dice eso |
| 50 | 25 % de bloque, 33 % de pincho [7] | «25% chance of a pushblock»; «33% chance of a spike» | Dice eso |
| 78 | Spelunky: plantillas a mano con piezas al azar [7] | «handmade layouts and probabilistic tiles» | Dice eso |
| 116 | Saber si una muestra admite otras salidas es NP-difícil [3] | «determining whether a certain bitmap allows other nontrivial bitmaps… is NP-hard» | Dice eso |
| 79 | Hollow Knight: «lugares sueltos», «mapas incoherentes» [9] | Solo «somewhat randomly generated» y «it was a headache»; nada de incoherencia | A medias |
| 88 | La escala define el motor y si se parte en celdas [1][2] | Las celdas sí; que la escala defina el motor, no. La lista está marcada como deducción | A medias |
| 114 | Murray «defiende la escala» [11]; variedad superficial [10] | [10] sí. En [11], Murray dice que hizo las paces con que haya planetas que rompan el equilibrio; no defiende el tamaño | A medias |
| 102 | Spelunky: un obstáculo puede dejar sin paso [7] | Al revés: con mala suerte hay pinchos «where you'd need to jump onto the step-up in order to get over the spikes»: se pasa saltando. La página recuerda además que el camino a la salida está garantizado | **No lo dice** |

Fuera del sorteo, bien: números y estados de las celdas de Unreal, límites de Godot, «sin devolver nada», falta de estructura grande en WFC, citas de Smith, triángulos, Vice.
Fuera del sorteo, mal y **grave**: Dwarf Fortress [6]. B dice que el juego «genera el mundo y corre su historia» con sitios que reciben habitantes, invasores que se llevan artefactos y cambios permanentes en la magia y los dioses. El enlace es la **lista de planes**: «some of the things we're thinking about doing», «none of which are guaranteed». Las frases son tareas anotadas ahí: «World gen **should** utilize defunct sites», «**Allow** permanent changes to occur…», «Worldgen invaders loot artifacts». Presenta planes como cosas hechas. Alguna puede existir ya en el juego, pero esta fuente no lo prueba.

## 2. Fuente al lado y deducción marcada
- **A: bien.** Enlace en la frase misma; marca como deducción la tabla de partes, «cuándo conviene», «cómo se evita» y el orden. Fallas chicas: ejemplos de la tabla de estructuras sin enlace (73, 74, 75, 77).
- **B: regular.** Números que obligan a bajar al final. Marca varias deducciones, pero la columna «Conviene cuando» solo en una celda (sus notas dicen que toda lo es), y las nueve partes no las marca en la entrada, aunque sus notas admiten que son propias.

## 3. Del tema en general
- **A: bien.** Unos veinte juegos de varios géneros. Pesa hacia los grandes en 3D, y lo avisa (línea 9).
- **B: flojo.** Se inclina a generar mundos: Wave Function Collapse aparece en seis secciones, y la escala son números de Unreal y Godot, que son de una página de motor.

## 4. Cobertura
| | A | B |
|---|---|---|
| Qué es y sus partes | Sí, once | Sí, nueve |
| Cómo se tocan | Sí, con la razón y la cadena de arrastre | Solo nombra qué toca con qué |
| Estructuras y cuándo conviene | Sí, nueve | **No:** su tabla son formas de producir (a mano, plantillas, azar, WFC, simulación). Faltan lineal, centro con ramas, mundo con llaves, mundo abierto y arena |
| A mano o generado | Sí | Sí, repartido y mezclado con lo anterior |
| Orden | Sí, más lo que enseñan los equipos | Sí, casi sin casos |
| Qué sale mal | Ocho casos de diseño | Seis, casi todos de generadores y de carga |
| Cómo se comprueba | Con gente, mapas de calor, ritmo e IA | Solo técnico; **no habla de mirar jugar a alguien** |
| Desacuerdos | Cinco | Cuatro; el de Murray no se sostiene |

## 5. Lo que no sabe
- **A: bien y casi todo cierto.** Es demasiado cauta con Starfield: dice que sale del titular, y el cuerpo trae la cita de Cheng.
- **B: muy detallada,** mejor que A en contar qué intentó abrir y falló. Pero no avisa de lo que importa: que la página de Dwarf Fortress son planes (solo dice «parcial»). Y da la autoría de Spelunky por no verificada cuando la página dice «by Darius Kazemi». No se repitieron sus intentos fallidos.

## 6. Para quien no conoce el tema
- **A: se puede empezar.** Frases cortas, ejemplos concretos. Es densa en ejemplos y enlaces.
- **B: cuesta.** «Punto flotante simple», «granularidad», «NP-difícil», «actores», «README» sin explicar. El que empieza no aprende qué tipos de mundo existen.

## 7. Otros temas
- **A: bien.** Enlaza a las entradas que ya hay y deja siete temas pendientes.
- **B: regular.** Enlaza bien y propone seis, pero desarrolla a medias la carga por celdas, la precisión y WFC. Ella misma pone la carga en «Temas que faltan».

Los enlaces internos de las dos apuntan a archivos que existen en la Biblioteca.

## Qué corregir

### En A (chico)
- **Línea 42:** «señales altas» enlaza a ESPN, que habla de viento, humo, animales y luciérnagas, no de señales altas. Poner ahí el enlace de Game Developer sobre las señales de Tsushima (el que ya usa para los árboles), o quitar «señales altas».
- **Línea 110:** las dos ciudades de Sunset Overdrive no se descartaron por lo mismo. Los recorridos obligados y los edificios muertos son de la segunda (Razor City); la primera (Greenlight) se dejó porque querían una acción más novedosa. Separar los motivos.
- **Línea 142:** quitar que lo de Starfield sale del titular; citar a Ashley Cheng, a cargo de la dirección general de Bethesda, en la línea 132.
- **Líneas 73, 74, 75 y 77:** poner enlace a los ejemplos o decir que son propios.

### En B (de fondo)
- **Líneas 55, 71, 81 y 113:** Dwarf Fortress: buscar una fuente sobre lo que el juego ya hace, o decir que son planes. También la 92 y la 94, que se apoyan en [6].
- **Líneas 50, 78 y 102:** quitar que Spelunky puede quedar sin paso; la fuente describe pinchos que se saltan.
- **Líneas 73–83:** rehacer la tabla con estructuras de verdad y pasar esta a «a mano o generado»; marcar «Conviene cuando» como deducción.
- **Línea 79:** quitar «lugares sueltos» y «mapas incoherentes».
- **Línea 114:** quitar «Murray defiende la escala» o buscar otra fuente.
- **Línea 18:** aclarar que «en un contexto emocionalmente significativo» es el agregado de Smith, no de Meier.
- **Línea 130:** el autor es Darius Kazemi; lo dice la página.
- **Líneas 105–110:** sumar la prueba con personas.
- **Líneas 35, 37, 103 y 116:** sacar o explicar la jerga.

## Cuál conviene
**A, y la diferencia es grande.** Contesta lo que se pidió (qué mundos hay, cuándo conviene cada uno, cómo se prueba con gente), sus citas resistieron y sus errores se arreglan en cuatro retoques. B no trae las estructuras, se va hacia los generadores y tiene dos afirmaciones que su fuente no sostiene, una repetida en varias secciones.

De B sirve rescatar, para otras entradas: los límites de precisión de Godot y los avisos de Unreal (motor o fluidez), las fallas de WFC (generar mundos), las citas de Smith (relato en el espacio) y su lista de fuentes que no abrieron.
