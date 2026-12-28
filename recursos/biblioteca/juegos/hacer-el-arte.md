# Hacer el arte: de la idea a la pieza que anda en el juego

**Resumen:** la página general de cómo se produce el arte de cualquier juego, en 2D y en 3D: el camino de una pieza hasta el juego, dibujo, pixel art, vectores, hojas y capas, modelar, rehacer la malla, texturas, niveles de detalle, choques, escala y formatos, límites con cifras, conseguirlo hecho, IA y derechos, programas, nombres y control de lo que entra. Antes de producir, encargar o pedir piezas, y cuando una pesa demasiado o se ve mal. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al producir o conseguir dibujos, sprites, modelos o texturas de cualquier juego, antes de encargarlos, comprarlos o pedírselos a una IA, y cuando una pieza se ve mal, pesa demasiado o no entra en el juego.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es documentación de motores y programas, textos de quienes hicieron juegos y licencias. **Deducción:** marca lo que sacamos nosotros, sin fuente. Cómo tiene que verse lo decide [Dirección de arte](juegos/direccion-de-arte.md); acá, cómo se hace la pieza.

## En corto
- **Una pieza no está hecha hasta que anda en el juego,** con la luz, la cámara y el tamaño reales.
- **Antes de pedirla se escribe la ficha:** para qué es, tamaño, cuánto puede pesar, formato y nombre.
- **2D y 3D no compiten en dificultad:** en 2D el costo crece con cada dibujo; en 3D, con cada paso técnico (**deducción**).
- **Los límites salen de la máquina y del género,** no de una cifra universal (› Los límites).
- **Comprar o bajar antes que hacer,** con la licencia anotada ([recursos gratis](juegos/arte.md)).
- **Lo que hace la IA es materia prima:** se revisa igual que lo demás.

## Palabras que se usan
| Palabra | Qué es |
|---|---|
| Pieza o recurso (*asset*) | Cada cosa que entra al juego: un dibujo, un modelo, una textura |
| *Sprite* | Imagen 2D que el juego mueve: un personaje, una moneda |
| Malla (*mesh*) | La superficie de un modelo 3D, hecha de caras |
| Polígono, triángulo, vértice | Cada cara; la máquina [dibuja triángulos](http://wiki.polycount.com/wiki/Polygon_Count), aunque se modele con cuadrados; vértice es cada esquina |
| Textura | Imagen que envuelve el modelo |
| Material | Cómo reacciona la superficie a la luz (mate, metal, brillo) |
| Motor | El programa con el que se arma el juego (Godot, Unity, Unreal) |
| Sombreador (*shader*) | Programita que decide cómo se pinta cada punto de una superficie (agua, brillo, contorno) |
| Arte técnico | El oficio que une arte y programación: que las piezas entren, se vean como se quiso y no pesen de más |

## El camino de una pieza
| Paso | Qué sale | Quién lo recibe |
|---|---|---|
| 1. Idea y ficha | Para qué sirve, qué tan cerca se ve, límites | Quien la dibuja o modela |
| 2. Concepto | Dibujos o referencias ([Dirección de arte](juegos/direccion-de-arte.md) › Cómo nace un estilo) | Quien dirige, que aprueba |
| 3. Borrador en el juego | Un bloque o un dibujo feo del tamaño justo | Diseño y niveles: se juega con él |
| 4. Producción | 2D: líneas, color, animación. 3D: modelo, superficie, texturas | Arte técnico |
| 5. Preparación | Formato, escala, punto de apoyo, nombre | Quien arma el juego |
| 6. Importación | La pieza dentro del motor, con sus ajustes | Animación, luz, programación |
| 7. Revisión en el juego | Visto bueno o devolución | Quien dirige |

Lo que [cuenta el programa de FIEA](https://fiea.ucf.edu/curriculum/art/curriculum-and-course-descriptions), una maestría de juegos, es el mismo recorrido en 3D: un bloque provisorio, esculpir en alta resolución, rehacer la malla, texturas y presentar la pieza dentro de un motor. En un equipo de una persona son los mismos pasos con la misma persona (**deducción**). El borrador se hace antes para no pulir lo que después sobra ([Un borrador jugable](juegos/borrador-jugable.md)).

## En 2D
Un manual de pixel art, [*Pixel Art for Game Developers*](https://www.routledge.com/Pixel-Art-for-Game-Developers/Silber/p/book/9781138413559) (Daniel Silber), ordena sus capítulos así: programa, líneas, color y paleta, luz y sombra, animación, baldosas (con las tramas, puntos alternados que simulan un color intermedio) y errores comunes. Sirve de esqueleto para cualquier 2D.

**Las bases de cualquier dibujo,** que se piden con estas palabras:
- **Línea:** el contorno y sus trazos; decide si la forma se reconoce ([Dirección de arte](juegos/direccion-de-arte.md) › Las bases visuales).
- **Color y paleta:** la paleta es la lista corta de colores permitidos; todas las piezas salen de ella.
- **Luz y sombra:** de dónde viene la luz, igual en todas las piezas, y cuántos tonos tiene cada color (**deducción**).

### Las técnicas y cuándo conviene cada una
| Técnica | Qué es | Conviene cuando | Qué pide |
|---|---|---|---|
| Dibujo y pintura (*raster*, de puntos) | Imagen hecha de puntos (píxeles) a un tamaño fijo | Trazo de autor, fondos pintados | Dibujar al tamaño en que se va a ver, o mayor |
| Pixel art | Pocos puntos y colores puestos a propósito | Lectura nítida, equipo chico | Una paleta y un tamaño de personaje fijos |
| Vectorial | Formas guardadas como cuentas, que [no dependen de la cantidad de puntos](https://inkscape.org/about/) | Varias resoluciones, interfaz | Ojo: Godot [convierte el SVG (el formato vectorial más común) en puntos al importarlo](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html) salvo que se le pida otra cosa, y admite solo parte del formato |
| Cuadro por cuadro | Un dibujo por cada instante | El movimiento es el atractivo | Redibujar todo ante cualquier cambio |
| Por huesos o recortes (*cutout*) | Partes sueltas que se mueven como un títere | Muchas animaciones, personajes con ropa cambiable | Dibujar por piezas. [Spine](https://esotericsoftware.com/spine-in-depth), que vende esa herramienta, dice que pide menos dibujos y permite mezclar movimientos |

**El costo del cuadro por cuadro, en un caso:** *Cuphead* (acción en 2D, 2017) animó [cerca de 50.000 cuadros contra 14.000 a 15.000 previstos](https://www.digitaltrends.com/gaming/cuphead-producer-interview/), a unos veinte minutos cada uno hasta quedar en el juego. Uno de sus creadores dice que [un ataque nuevo puede pasar de 30 cuadros](https://www.gamedeveloper.com/design/the-unique-development-constraints-of-i-cuphead-i-s-painstakingly-hand-drawn-art) y que mover una mano obliga a redibujar la acción.

**Un caso más simple:** *Hollow Knight* (2017) se hizo con [dibujo y animación a mano en Photoshop, guardado como PNG (imagen que no pierde calidad y admite transparencia)](https://unity.com/case-study/hollow-knight); uno de sus autores dice que [dibujar fue lo de menos y armar el juego lo largo](https://mcvuk.com/when-we-made-hollow-knight/), con más de 150 enemigos.

### Hojas, baldosas y capas
- **Hoja de cuadros** (*sprite sheet*) o **atlas:** muchos dibujos en una sola imagen. Unity lo explica por las **órdenes de dibujo** (*draw calls*, cada pedido que la máquina recibe para dibujar): [con un atlas, una sola](https://docs.unity3d.com/6000.0/Documentation/Manual/sprite/atlas/atlas-landing.html) para todo lo que trae.
- **Márgenes:** los dibujos pegados en una hoja se «sangran» al vecino; se deja un borde. Godot trae una opción que [arregla el borde de la transparencia](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html).
- **Baldosas** (*tiles*): cuadrados que se repiten para armar suelos y paredes. El motor las [junta en un juego de baldosas](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html) (*tileset*). Se dibujan para que los bordes encajen y la repetición no salte (**deducción**).
- **Fondos por capas** (*parallax*): capas que [se mueven a distinta velocidad](https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html) y dan profundidad. Cada capa es una imagen aparte, sin recortes visibles.

### Resolución y escala
- **Elegir una resolución base** y dibujar para ella. Godot propone [1920×1080 para juegos que no son pixel art](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html), y para pixel art, estirar solo por números enteros (2×, 3×), porque estirar 2,5 veces deforma los puntos (misma página).
- **Un solo tamaño de punto** en toda la pantalla: si un enemigo tiene puntos el doble de grandes, se nota como de otro juego. Unity pide a todos los sprites los [mismos puntos por unidad del mundo, sin el filtro que suaviza los bordes al agrandar y sin comprimir](https://docs.unity3d.com/Packages/com.unity.2d.pixel-perfect@2.1/manual/index.html).
- **Comprimir:** Godot recomienda [comprimir sin pérdida (la imagen queda idéntica) el 2D y el pixel art](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html); la compresión para la memoria de la placa de video (*VRAM*) ahorra esa memoria y deja manchas visibles.
- **Memoria (cuenta nuestra):** una hoja de 4096×4096 sin comprimir ocupa 64 MB; una de 2048, 16 MB. En móvil y web, Godot avisa que [más de 4096 puede fallar](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html) (documentación leída 2026-12).

## En 3D
Un manual de texturas, [*3D Game Textures*](https://www.routledge.com/3D-Game-Textures-Create-Professional-Game-Art-Using-Photoshop/Ahearn/p/book/9781138920064) (Luke Ahearn), trata: cómo dibuja la máquina, formatos, tamaños en potencias de dos (256, 512, 1.024…, las medidas habituales de una textura), sombreadores y materiales, mapas de normales y escenas de pocos y muchos polígonos. La maestría de FIEA suma, para arte técnico, escribir sombreadores. Cómo se dibuja un material por dentro es de gráficos.

### 1. Modelar
| Cómo | Qué es | Sirve para |
|---|---|---|
| Por cajas o caras (*box/poly modeling*) | Partir de una forma simple y agregar caras | Objetos, arquitectura, poco peso |
| Esculpir (*sculpt*) | Empujar la superficie como arcilla, con millones de caras | Criaturas, rostros, tela |
| Por reglas (*procedural*) | Un programa arma la forma con parámetros | Muchas variantes: rocas, edificios ([Generar un mundo](juegos/generar-mundos.md)) |
| Escanear (fotogrametría) | [Fotos o láser convertidos en modelo](https://www.realityscan.com/en-US); [Meshroom](https://alicevision.org/) es gratis | Cosas reales; hay que limpiarlas y aligerarlas |

### 2. Rehacer la malla
Lo esculpido o escaneado no se puede mover bien ni dibujar rápido: se rehace encima una malla liviana (**retopología**, *retopology*). El manual de Blender avisa que [muchas veces se hace a mano](https://docs.blender.org/manual/en/latest/modeling/meshes/retopology.html). La wiki de [polycount](http://wiki.polycount.com/wiki/Topology), de artistas de juegos, pide vértices y bordes donde el modelo dobla: cadera, hombros, boca, rodillas, codos y manos.

### 3. Desplegar la superficie
Para pintar un modelo se lo «abre» en plano como el patrón de una prenda: el **desplegado** (*UV*). Se marcan las costuras por donde cortar ([Blender](https://docs.blender.org/manual/en/latest/modeling/meshes/editing/uv.html)). La **densidad de puntos** (*texel density*) es cuántos puntos de textura caben por metro; conviene que sea [la misma en todo el mundo](https://www.beyondextent.com/deep-dives/deepdive-texeldensity), o una cosa se ve nítida y la de al lado, borrosa.

### 4. Hornear el detalle
**Hornear** (*baking*) es pasar el detalle del modelo pesado a una textura del liviano. El **mapa de normales** (*normal map*) guarda hacia dónde mira cada punto y hace creer relieve que no existe. Se proyecta desde una **jaula** (*cage*), una copia inflada de la malla liviana: [tiene que cubrir justo el modelo pesado; si se extiende de más, da problemas en rincones y piezas encimadas](https://marmoset.co/posts/toolbag-baking-tutorial/). Las costuras y los triángulos tienen que quedar iguales al exportar; la wiki de polycount recomienda [triangular antes de hornear](http://wiki.polycount.com/wiki/Polygon_Count).

### 5. Texturas y materiales
| Método | Qué es | Conviene |
|---|---|---|
| Físico (**PBR**, *physically based rendering*) | Cada material con valores medidos de color, metal y aspereza | Realismo o luz que cambia. Da [consistencia entre artistas y luces](https://marmoset.co/posts/physically-based-rendering-and-you-can-too/) |
| Pintado | La luz y el detalle se pintan a mano en la textura | Estilizado; luz fija |
| Plano | Colores sin textura o una paleta compartida | Pocos polígonos (**deducción**) |

El formato [glTF](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) usa el modelo metal y aspereza; la mayoría de los motores lo entienden (**deducción**).

### 6. Niveles de detalle, choques, escala y formatos
- **Niveles de detalle** (**LOD**): versiones con menos triángulos [para cuando está lejos](https://docs.unity3d.com/6000.0/Documentation/Manual/LevelOfDetail.html). Godot [las crea solo al importar](https://docs.godotengine.org/en/stable/tutorials/3d/mesh_lod.html).
- **Geometría virtual:** el sistema *Nanite* de Unreal 5 dibuja mallas enormes sin LOD a mano. Unreal dice que [igual hay que medir](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) cantidad de copias, triángulos y materiales, y no admite todo (por ejemplo, ni materiales que dejan ver a través ni las deformaciones por formas guardadas, o *morph*, como las de una cara).
- **Choque** (*collision*): una forma invisible y simple con la que se tropieza. Unreal la [reconoce por el nombre (`UCX_` más el del modelo)](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-static-mesh-pipeline-in-unreal-engine); Godot, por [terminaciones como `-col` o `-convcol`](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/node_type_customization.html).
- **Escala y ejes:** medidas reales y una sola convención. glTF usa [metros, con el eje Y hacia arriba y el frente del modelo hacia el eje Z](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html); otros programas usan otra, y el error típico es un modelo gigante o acostado ([Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md) › Escala, ejes y pose de reposo).
- **Punto de apoyo** (*pivot*): alrededor de qué gira y se apoya. En Unreal [queda donde está el origen al exportar](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-static-mesh-pipeline-in-unreal-engine); en una pared que encaja en una rejilla, en una esquina.
- **Formatos:** glTF (`.glb`) es el que [Godot recomienda](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html); FBX, un formato más antiguo de Autodesk, es el habitual de Unreal; OBJ, uno muy simple, guarda solo la forma y los materiales, sin movimiento (**deducción**).

## Qué pide cada cosa
| Pieza | En 2D | En 3D |
|---|---|---|
| Personaje | Silueta clara, las vistas que pida la cámara (de lado, cuatro u ocho direcciones) y sus animaciones | Malla que dobla bien y esqueleto ([Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md)); cara y manos si se ven de cerca |
| Pelo y ropa | Partes aparte si se mueven o se cambian | Pelo en tarjetas (láminas con mechones pintados) o en hebras, que Unreal ofrece [con un sistema propio](https://dev.epicgames.com/documentation/en-us/unreal-engine/hair-rendering-and-simulation-in-unreal-engine); ropa sobre el mismo esqueleto, o [simulada pintando cuánto se mueve](https://dev.epicgames.com/documentation/en-us/unreal-engine/clothing-tool-in-unreal-engine) |
| Objetos | Se distinguen del fondo; versiones usado, roto o brillando | Choque, punto de apoyo y detalle según cuán cerca pasen |
| Armas | Dibujadas dentro de cada cuadro del personaje o como parte aparte | En primera persona se ven enormes: piezas móviles separadas y puntos de agarre ([Manos y armas](juegos/manos-y-armas.md)) |
| Vehículos | Una vista por dirección, o una sola girada si se ve desde arriba | Ruedas aparte, cada una con su centro en el eje y [sus ajustes](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles-in-unreal-engine) (giro, freno, suspensión) |
| Lugares | Baldosas y capas de fondo | Piezas que encajan (› Piezas que se combinan) |

Lo de 2D de esta tabla es **deducción**; las reglas de cada motor para 3D, las de sus enlaces.

## Piezas que se combinan y variantes
- **Kits modulares:** pocas piezas que encajan en una rejilla (en 2D son las baldosas). Bethesda cuenta que en *Skyrim* (2011) [dos artistas hicieron los kits de las mazmorras](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design) que usaron ocho diseñadores, y que su riesgo es el **cansancio visual**: reconocer la misma roca mil veces. Contra eso: cruzar kits y sumar pocas piezas únicas.
- **Hoja de molduras** (*trim sheet*): una textura con franjas (borde, madera, metal) que [muchas piezas comparten](http://wiki.polycount.com/wiki/Modular_environments).
- **Variantes:** en 2D, cambiar la paleta o las partes de un personaje por recortes; en 3D, otro tinte, gorro o accesorio (**deducción**).
- **Las casas y lo que se encuentra en ellas:** [Un mundo que cambia](juegos/mundo.md) y [Los entornos](juegos/entornos.md).

## Los límites, con cifras y fecha
No hay un número bueno para todos. Sirven para tener el orden de magnitud:

| Cifra | De dónde | Fecha |
|---|---|---|
| 2D: pantalla de 256×240 puntos, hasta 64 *sprites* y 8 en una misma línea horizontal | [Consola NES, según una enciclopedia](https://en.wikipedia.org/wiki/Picture_Processing_Unit) | Consola de los años 80 |
| 2D: cerca de 50.000 cuadros dibujados para un juego entero | [*Cuphead*, computadora y Xbox](https://www.digitaltrends.com/gaming/cuphead-producer-interview/) | 2017 |
| 2D: imágenes de más de 4096×4096 pueden no verse en móvil y web | [Godot](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html) | Leída 2026-12 |
| Personaje principal de 532 polígonos; hasta 900 visibles a la vez | [*Crash Bandicoot*, PlayStation](https://en.wikipedia.org/wiki/Crash_Bandicoot_%28video_game%29) (una enciclopedia) | 1996 |
| Soldado de 360 triángulos con cientos en pantalla; la torre, unos 3.000 | Demo [*Armies* en la guía de Android](https://developer.android.com/games/optimize/geometry) | Leída 2026-12 |
| Hasta 30 MB de memoria por aspecto de personaje (uno completo ocupaba unos 20) | [*League of Legends*](https://technology.riotgames.com/news/elementalist-lux-10-skins-30-megabytes), computadora | 2016 |
| 25.000 vértices en una simple cuerda para tender ropa: un error | [*Cities: Skylines II*, según un análisis](https://www.pcgamer.com/a-tech-analysis-of-cities-skylines-2-proves-its-rendering-way-too-many-polygons-making-cyberpunk-2077-look-like-minecraft-in-comparison/) | 2023 |

Visor de realidad virtual Meta Quest, [recomendaciones de Meta](https://developers.meta.com/horizon/documentation/unity/unity-perf/) (leídas 2026-12; varían con lo que simule el juego):

| Modelo | Órdenes de dibujo por cuadro | Triángulos por cuadro |
|---|---|---|
| Quest 1 | 50 a 400 | 350.000 a 500.000 |
| Quest 2 y Pro | 80 a 600 | 750.000 a 1 millón |
| Quest 3 y 3S | 200 a 1.000 | 1,3 a 1,8 millones |

- **Qué pesa de verdad:** los vértices más que los triángulos; [las costuras y cambios de material los duplican](http://wiki.polycount.com/wiki/Polygon_Count).
- **Triángulos diminutos:** en móvil, [los que ocupan menos de unos 10 puntos de pantalla gastan sin verse](https://developer.android.com/games/optimize/geometry) (guía de Android, actualizada 2026-12).
- **Compartir textura** permite [juntar dibujos en una sola orden](https://developer.android.com/games/optimize/textures).
- **Cómo pedirlo:** en 3D, «triángulos, tamaño de textura y cuántos materiales por pieza»; en 2D, «alto en puntos del personaje, cuadros por animación, colores de la paleta y tamaño de la hoja»; en los dos, el aparato objetivo. Después se mide ([Fluidez y guardado](juegos/fluidez-y-guardado.md)).

## Conseguirlo hecho
| Camino | Qué gana | Qué mirar |
|---|---|---|
| Gratis CC0 (el autor renuncia a sus derechos) | Sin costo ni crédito ([Kenney](https://kenney.nl/support), [recursos gratis](juegos/arte.md)) | Parecerse a otros juegos |
| Gratis con condiciones | Más variedad | [CC BY](https://creativecommons.org/licenses/by/4.0/) pide nombrar al autor; [CC BY-NC](https://creativecommons.org/licenses/by-nc/4.0/) prohíbe el uso comercial (versión 4.0, leídas 2026-12) |
| Tienda | Calidad y estilo parejo si es una sola familia | La licencia. [Fab](https://www.fab.com/eula) (leída 2026-12) deja usarlo en el juego y prohíbe repartirlo suelto; la [de Unity](https://unity.com/legal/as-terms) (leída 2026-12) prohíbe usar sus recursos como entrada de una IA sin permiso |
| Encargo | A medida | Los derechos por escrito |

**Al encargar** (Estados Unidos, circular de la oficina de autor leída en 2026-12; otros países cambian): lo que hace un tercero solo es «obra por encargo» del que paga si [entra en nueve categorías y hay un acuerdo firmado](https://www.copyright.gov/circs/circ30.pdf); si no, se pide la **cesión** de derechos por escrito (**deducción**). El pedido lleva: ficha de la pieza, referencias, formatos, archivos editables, cuántas rondas de cambios, plazo, qué puede mostrar el artista y una prueba chica paga antes del encargo grande (**deducción**).

## Hacerlo con IA
Fechas de finales de 2026; esto cambia rápido.
- **Ayuda a:** explorar variantes, concepto, texturas de base, objetos quietos de fondo. **Deducción** sobre guías y herramientas.
- **Cuesta:** repetir el mismo personaje y estilo, hacer una hoja de cuadros pareja y puntos prolijos en pixel art ([relato de oficio](https://relishgames.com/journal/generative-ai-for-2d-game-art-tools-and-techniques/), una sola fuente).
- **En 3D sale una primera versión,** con muchas caras, que suele pedir retopología, desplegado y prueba en movimiento: lo dice [Tripo, que vende un generador](https://www.tripo3d.ai/blog/explore/best-use-cases-for-ai-3d-model-generators-in-games). Un fabricante no es juez imparcial.
- **En tu PC:** [ComfyUI](https://github.com/comfyanonymous/ComfyUI) corre modelos de imagen sin conexión. Para 3D, [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) tiene licencia MIT (deja usarlo y venderlo casi sin condiciones) pero pide una placa de video NVIDIA con 24 GB de memoria y se probó solo en Linux. La licencia de [Hunyuan3D 2.1](https://huggingface.co/tencent/Hunyuan3D-2.1/raw/main/LICENSE) **no vale en la Unión Europea, el Reino Unido ni Corea del Sur.** Cada modelo de imagen tiene la suya: se lee antes de publicar.
- **Derechos:** en Estados Unidos, [una obra hecha sola por una IA no se puede registrar](https://www.hklaw.com/en/insights/publications/2026/03/the-final-word-supreme-court-refuses-to-hear-case-on-ai-authorship) (la Corte Suprema no revisó el caso, marzo de 2026), y la oficina de autor concluyó que [escribir instrucciones no alcanza](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf). Cuánto aporte humano basta sigue abierto.
- **Tiendas:** Steam [pide declarar el contenido hecho con IA que llega al jugador](https://partner.steamgames.com/doc/gettingstarted/contentsurvey), y si se genera jugando, qué frenos tiene; itch.io pide [marcarlo con su etiqueta](https://itch.io/docs/creators/quality-guidelines). Las demás tiendas: ver cada una antes de publicar.

## Programas
Leídos en 2026-12; precios y licencias cambian. «PC» quiere decir que se instala y corre en tu computadora con Windows.

| Programa | Para qué | Costo y dónde corre |
|---|---|---|
| [Blender](https://docs.blender.org/manual/en/latest/getting_started/about/license.html) | Modelar, desplegar, hornear, animar | Libre (licencia GPL: gratis y con el código abierto), en la PC |
| [Krita](https://krita.org/en/) | Pintar y dibujar | Libre, en la PC |
| [GIMP](https://www.gimp.org/about/) | Retocar imágenes | Libre, en la PC |
| [Inkscape](https://inkscape.org/about/) | Vectorial | Libre, en la PC |
| [Aseprite](https://github.com/aseprite/aseprite) | Pixel art y animación | PC. De pago ([Steam](https://store.steampowered.com/app/431730/Aseprite/), US$ 10,99 de lista); su código se puede [compilar para uso propio](https://raw.githubusercontent.com/aseprite/aseprite/main/EULA.txt) |
| [Pixelorama](https://pixelorama.org/), [LibreSprite](https://libresprite.github.io/) | Pixel art | Libres, en la PC |
| [Tiled](https://www.mapeditor.org/) | Mapas de baldosas | Libre, en la PC |
| [Spine](https://esotericsoftware.com/spine-purchase) | 2D por huesos | PC. De pago; licencia empresarial desde US$ 500.000 de ingresos al año |
| [Material Maker](https://www.materialmaker.org/) | Texturas por reglas | Código abierto, en la PC |
| [ArmorPaint](https://armorpaint.org/) | Pintar sobre el modelo | PC: procesa en tu equipo, incluidas sus funciones de IA; ver su precio |
| Substance Painter, ZBrush, Photoshop | Los habituales en estudios | PC. De pago (**deducción:** no se revisaron sus páginas) |

## Nombres, carpetas y control de lo que entra
- **Un nombre que diga qué es.** Unreal propone [tipo, nombre, descripción y variante](https://dev.epicgames.com/documentation/en-us/unreal-engine/recommended-asset-naming-conventions-in-unreal-engine-projects); Godot, [minúsculas con guion bajo y lo ajeno en una carpeta aparte](https://docs.godotengine.org/en/stable/tutorials/best_practices/project_organization.html).
- **Guardar el original editable** (el dibujo con capas, el modelo alto) aparte de lo que carga el juego (**deducción**).
- **Archivos pesados:** si el proyecto se guarda en git (el historial de versiones), los modelos y texturas grandes van con [Git LFS](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage), un complemento que guarda el archivo aparte y deja en el historial solo una referencia.
- **Controlar solo:** Unreal tiene un [sistema de validación](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-validation-in-unreal-engine) con reglas propias; el [validador de glTF](https://github.com/KhronosGroup/glTF-Validator) informa problemas y datos del archivo. Una IA puede escribir un control que rechace tamaños, nombres y triángulos fuera de regla (**deducción**).
- **Procedencia:** lo que [recursos gratis](juegos/arte.md) pide anotar de cada descarga vale también para lo propio, lo encargado y lo hecho con IA.

## Qué cambia según el estilo y el equipo
| Caso | Qué se salta | Qué pesa más |
|---|---|---|
| Pocos polígonos, colores planos | Horneado y las texturas de relieve, metal y aspereza | Silueta y paleta |
| Realista | Nada | Escaneo, materiales físicos, LOD; es lo más caro ([Dirección de arte](juegos/direccion-de-arte.md) › Los estilos) |
| Pixel art | Todo lo de 3D | Un solo tamaño de punto y paleta |
| 3D pintado | Buena parte del horneado y los materiales medidos | La mano al pintar |
| 2D en 3D (dibujos en un mundo 3D) | Modelar personajes | Orden de capas y sombras |
| Una persona | Lo que no sostiene | Comprar por familias, pocas piezas, reutilizar |
| Estudio o encargos | Nada | Fichas, muestras y revisión |

## El orden de trabajo
1. Definir estilo ([Dirección de arte](juegos/direccion-de-arte.md)) y aparato objetivo.
2. Escribir las reglas: escala, tamaños, límites, nombres, formatos.
3. **Una pieza de cada tipo hasta el final** (un personaje, un objeto, un fondo), medida en el juego. Ahí se corrigen las reglas.
4. Conseguir o producir en tandas, del más visto al que menos.
5. Revisar cada tanda en el juego, junto a las demás.

## Qué sale mal
| Falla | Caso | Qué hacer |
|---|---|---|
| Piezas demasiado pesadas y sin niveles de detalle | *Cities: Skylines II* (2023): la empresa admitió que [los personajes no tenían LOD](https://techradar.com/gaming/pc-gaming/no-cities-skylines-2s-performance-issues-arent-because-of-the-citizens-teeth-developer-confirms) (y que los dientes no eran la causa) | Límites desde el principio y medir |
| Arte ajeno sin permiso | *Marathon* (prueba de 2025): un ex artista había [metido calcomanías de otra persona en una textura](https://www.gameinformer.com/2025/05/16/bungie-confirms-unauthorized-use-of-art-after-artist-claims-her-work-is-present) y el equipo no lo sabía | Procedencia anotada y revisar lo que entra |
| Rehacer arte viejo con IA sin revisar el carácter | *GTA: The Trilogy, Definitive Edition* (2021): [mejoraron más de 100.000 texturas con IA y retoque](https://en.wikipedia.org/wiki/Grand_Theft_Auto:_The_Trilogy_%E2%80%93_The_Definitive_Edition); la crítica cuestionó modelos y dirección de arte, y Rockstar pidió disculpas por los problemas técnicos | Comparar lado a lado con el original |
| Perder los originales | *Silent Hill HD Collection* (2012): [el código original no se había conservado](https://en.wikipedia.org/wiki/Silent_Hill_HD_Collection) y el equipo trabajó con uno incompleto | Guardar fuentes y editables |
| Cuadro por cuadro sin contar el costo | *Cuphead*, arriba | Contar piezas por dibujo antes |
| Densidad de puntos dispar | (deducción) | Fijar puntos por metro |
| Probar la pieza sola | (deducción) | Probarla en el juego |

## Cómo se comprueba una pieza
Quien no modela ni dibuja puede pedir esto y mirarlo:
1. **En el juego,** a la distancia real, con la luz del juego, junto a las demás.
2. **Tamaño:** al lado de una persona de referencia; una puerta mide lo que una puerta.
3. **Números:** pedir a la IA una lista de triángulos (o cuadros), tamaño de textura, materiales y peso del archivo de cada pieza, al lado de la ficha.
4. **Textura de damero:** una cuadrícula sobre el modelo; cuadros estirados o de distinto tamaño delatan un desplegado malo (**deducción**).
5. **Movimiento:** brazo arriba, codo cerrado, palma dada vuelta, para ver si la piel se rompe ([Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md) › Probar antes de seguir).
6. **De lejos y de cerca,** y girando: los saltos de LOD y las caras que faltan se ven ahí.
7. **2D:** sobre fondo claro y oscuro para hallar bordes sucios; animación en bucle.
8. **Choques:** caminar contra la pieza y disparar o tocar.
9. **Procedencia:** licencia anotada.

## En qué no están de acuerdo
- **¿Importa todavía contar polígonos?** *Nanite* promete [órdenes de magnitud más](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine); la misma página dice que los límites siguen y que hay que medir. Fuera de Unreal y en aparatos chicos, la cuenta sigue ([guía de Android](https://developer.android.com/games/optimize/geometry)).
- **¿Triángulos o cuadrados?** polycount: [triángulos valen en un modelo de juego](http://wiki.polycount.com/wiki/Topology) si cada borde tiene una razón, y cuadrados para esculpir o suavizar; otra página suya pide [conservar cuadrados mientras se pueda](http://wiki.polycount.com/wiki/Polygon_Count). Depende de la etapa.
- **¿Cuadro por cuadro o por huesos?** Spine sostiene que sus animaciones piden menos dibujos y memoria; quienes eligen el dibujo a mano, como en *Cuphead*, lo hacen por cómo se ve, al costo que se vio arriba (**deducción**: no miden lo mismo).

## Temas que faltan
- **2D a fondo:** dibujo, pixel art (tamaños, paletas, animación), vectorial y cuadro por cuadro. Casos: un personaje medido cuadro por cuadro.
- **2D por huesos o recortes:** cómo se parte y se anima. Casos: un personaje por recortes contra uno cuadro por cuadro.
- **Baldosas y fondos:** juegos de baldosas, baldosas que eligen solas su borde y capas. Casos: un juego de plataformas y uno visto desde arriba.
- **Producir en 2D y en 3D, por estilo:** pixel art, pintado, pocos polígonos, realista, dibujo en 3D. Casos: el mismo objeto en cada uno, con horas.
- **Modelado y retopología:** cajas, escultura y topología que se mueve. Casos: una cabeza y un brazo.
- **Desplegado, horneado y texturas:** densidad de puntos, mapas y errores. Casos: errores de horneado con su arreglo.
- **Materiales PBR y pintados:** cómo se arman y se prueban con luz distinta. Casos: un mismo objeto de día y de noche.
- **Personajes, pelo y ropa:** cara, manos, tarjetas y simulación. Casos: un personaje entero.
- **Objetos, armas y vehículos:** piezas, ejes y agarres. Casos: un arma en primera persona; un auto.
- **Niveles de detalle y medir el costo:** LOD, geometría virtual, memoria. Casos: un antes y después medido.
- **Conseguirlo hecho:** tiendas, encargos y contratos en otros países. Casos: un pedido a un artista.
- **IA para arte:** qué modelos corren en una PC, sus licencias y cómo se mantiene un personaje igual. Casos: una prueba medida por tipo de pieza.
- **Control automático de piezas:** reglas que rechazan lo que no cumple, en cada motor. Casos: un control de nombres y tamaños andando.
- **Piezas que se combinan:** kits, molduras y variantes. Casos: un kit de casas; un elenco con partes cambiables.
- **Importar:** choques, escala, ejes, punto de apoyo y formatos, motor por motor. Casos: el mismo modelo en tres motores.

## Lo que no sabemos
No encontramos cifras publicadas por un estudio sobre triángulos de un personaje de juegos recientes de consola o computadora, ni presupuestos de arte 2D comparables entre juegos. Los manuales se leyeron en sus índices. Sobre la IA pesan fuentes de quienes venden las herramientas. Los datos de *Crash Bandicoot*, *GTA* y *Silent Hill* salen de una enciclopedia; el de *Cities* sobre la cuerda, de un análisis ajeno. Las reglas de derechos son de Estados Unidos.

## Dónde buscar más
- La wiki de polycount, de artistas de juegos: http://wiki.polycount.com/wiki/Topology
- El manual de Blender: https://docs.blender.org/manual/en/latest/
- Importar 3D en Godot, con sus formatos: https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/index.html
