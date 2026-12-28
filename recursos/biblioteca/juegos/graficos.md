# Los gráficos y el rendimiento en un juego

**Resumen:** la página general de los gráficos y el rendimiento de cualquier juego, en 2D y 3D: cómo se dibuja un cuadro, procesador y placa de video, la matemática que hace falta, shaders, materiales y memoria, luz, sombra y trazado de rayos, estilos no realistas, transparencias, bordes dentados, escalado y cuadros inventados, HDR, arte técnico, cuadros por segundo, tirones, demora, medir, formas de aliviar, opciones y qué cambia en celular, consola, navegador y realidad virtual. Antes de producir arte pesado y cuando va lento, se traba o calienta. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir qué aspecto puede pagar un juego, antes de producir arte pesado o pedir efectos de luz, y cuando va lento, se traba, se ve dentado o borroso, o calienta el aparato.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio, salvo lo que se cuenta en [Un juego fluido](juegos/fluidez-y-guardado.md). **Deducción:** marca lo que sacamos nosotros, sin fuente. Cómo **conviene que se vea** el juego, en [Dirección de arte](juegos/direccion-de-arte.md) y [Luz, cámara e imagen](juegos/luz-y-camara.md); cómo se **producen** las piezas, en [Hacer el arte](juegos/hacer-el-arte.md). Acá, cómo la máquina las dibuja y cuánto cuesta.

## En corto
- **Un juego no muestra un video: fabrica una imagen nueva muchas veces por segundo.** Cada una es un **cuadro** (*frame*).
- **Cada cuadro tiene un presupuesto de tiempo** (a 60 por segundo, 16,7 milisegundos, o ms: milésimas). Todo lo que se ve se paga de ahí.
- **Hay dos obreros:** el procesador decide qué dibujar y la placa de video pinta. Frena uno de los dos, y el remedio cambia según cuál.
- **Primero se mide, después se toca.** Sin medir, se arregla lo que no frenaba.
- **Cada truco de imagen se paga** en tiempo, memoria, trabajo de quien lo arma o nitidez.

## Cómo se dibuja un cuadro, paso a paso
Un **motor** es el programa base con el que se arma un juego (Godot, Unity, Unreal). La **escena** es lo que hay en este instante: objetos, dónde están, la cámara y las luces. La **malla** de un objeto es su forma hecha de triángulos, con esquinas llamadas **vértices**; una **textura** es una imagen que se pega encima.

| Paso | Quién | Qué pasa |
|---|---|---|
| 1. Actualizar | Procesador (CPU) | El juego mueve personajes, calcula choques y reglas ([Programar un juego](juegos/programacion.md)) |
| 2. Elegir | CPU | Descarta lo que la cámara no puede ver y ordena el resto |
| 3. Encargar | CPU | Manda a la placa cada orden de dibujo (*draw call*: «dibujá esta malla con este material») |
| 4. Colocar vértices | Placa de video (GPU) | Calcula dónde cae cada esquina en la pantalla |
| 5. Rellenar (*rasterizar*) | GPU | Averigua qué puntos de la pantalla (**píxeles**) cubre cada triángulo |
| 6. Pintar | GPU | Calcula el color de cada uno, con texturas y luces; descarta lo tapado y mezcla lo transparente |
| 7. Retocar | GPU | Efectos sobre la imagen entera: brillo, color, suavizado de bordes |
| 8. Mostrar | GPU y pantalla | La pantalla lo enseña en su próximo turno |

El recorrido de vértices a píxeles es la **tubería gráfica** (*graphics pipeline*) y sus etapas están descritas en [LearnOpenGL](https://learnopengl.com/Getting-started/Hello-Triangle). El programador le habla a la placa a través de una **interfaz gráfica** (*API*: Direct3D, Vulkan, Metal, OpenGL, WebGL), que el motor suele esconder. La placa sirve para esto porque tiene [miles de unidades de cálculo chicas (núcleos) que trabajan a la vez](https://learnopengl.com/Getting-started/Hello-Triangle): una pantalla de 2880 × 1800 a 60 cuadros pide [más de 311 millones de cálculos de píxel por segundo](https://thebookofshaders.com/01/). El procesador es rápido en tareas en fila, y preparar miles de órdenes sueltas lo ahoga: por eso se agrupan.

**Dos formas de ordenar la luz** (lo elige el programador, y cambia lo que sale barato). En la **directa** (*forward*) cada objeto se pinta con las luces que lo tocan: simple, buena con transparencias, cara con muchas luces. En la **diferida** (*deferred*) primero se anota qué hay en cada píxel y después se ilumina una sola vez: aguanta [cientos de luces, a cambio de memoria, y no resuelve las transparencias ni el suavizado clásico de bordes](https://learnopengl.com/Advanced-Lighting/Deferred-Shading).

## La matemática, por lo que permite
No hace falta hacer las cuentas para pedir bien, pero sí saber qué nombran ([con dibujos](https://learnopengl.com/Getting-started/Transformations)).

| Concepto | Qué es | Qué permite |
|---|---|---|
| **Coordenadas** | Números que ubican un punto (x, y; en 3D, también z) | Poner cada cosa en su lugar |
| **Espacios** | El mismo punto medido desde el objeto, desde el mundo, desde la cámara o en la pantalla ([la cadena](https://learnopengl.com/Getting-started/Coordinate-Systems)) | Modelar una silla una vez y ponerla en mil sitios |
| **Vector** | Una dirección con un largo | Saber hacia dónde mira una superficie (su **normal**) y cuánta luz recibe |
| **Matriz** | Una tabla de números que mueve, gira y agranda puntos | Encadenar todos esos cambios en una sola operación |
| **Proyección** | Pasar de 3D a la pantalla plana | **Perspectiva** (lo lejano se ve chico) u **ortográfica** (no se achica: estrategia, 2D) |
| **Color** | Mezcla de rojo, verde y azul, más **alfa** (cuánto tapa) | Teñir, mezclar, iluminar |

**Una trampa de color:** las imágenes y pantallas guardan el brillo en una escala curva (**gamma**, o sRGB) que acompaña al ojo, y la luz se suma bien solo en escala recta (**lineal**). Mezclar las dos deja [luces quemadas y medios tonos falsos](https://learnopengl.com/Advanced-Lighting/Gamma-Correction). Los motores lo manejan si cada textura está marcada como color o como dato.

## El 2D tiene su propio camino
Un juego 2D suele usar la misma placa: cada **sprite** (imagen de un personaje u objeto) es un rectángulo de dos triángulos con su textura.

- **Capas:** se dibuja de atrás hacia adelante; las de fondo, moviéndose más lento, dan profundidad (*parallax*, [Los entornos](juegos/entornos.md)).
- **Mosaicos** (*tiles*): el suelo se arma repitiendo cuadraditos de una misma hoja.
- **Hojas y atlas:** muchas imágenes en una sola textura, para que la placa dibuje muchas en una sola orden (**agrupar**, *batching*): en *Factorio* (fábricas), sin atlas eran [miles de órdenes en vez de cientos](https://factorio.com/blog/post/fff-264).
- **Pixel art que no se deforma:** tres cosas. Agrandar tomando el píxel más cercano (*nearest*), no promediando vecinos, [que lo emborrona](https://learnopengl.com/Getting-started/Textures); agrandar por [números enteros (2×, 3×), porque 2,5× deja píxeles desparejos](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html); y guardar sin la [compresión pensada para 3D, que lo mancha](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html). Las barras negras o ver más escenario absorben las pantallas de otra forma.
- **Qué lo frena (deducción):** a menudo la **sobrepintada** (*overdraw*): pintar muchas veces el mismo píxel con humo, sombras y adornos semitransparentes encimados. En *Factorio* una falla [seguía dibujando partículas de humo ya invisibles](https://factorio.com/blog/post/fff-281); al sacarlas se dibujó un 15 % menos de partículas, y menos píxeles todavía.
- **Un caso chico:** *Celeste* (plataformas en pixel art, 320 × 180) tenía que repartir muchas luces sin cambiar de textura a cada rato; las [metió todas en una sola textura grande](https://www.noelberry.ca/posts/celeste_lighting), y las luces pasaron a ser de lo más rápido del juego.
- **Luz en 2D:** se pintan mapas de dirección de la superficie junto al sprite, o se la fija en el dibujo ([Luz, cámara e imagen](juegos/luz-y-camara.md)).

## Los shaders: programitas que pintan
Un **shader** es un programa corto que corre en la placa, a la vez, [una vez por cada vértice o píxel](https://thebookofshaders.com/01/). El de vértices mueve esquinas; el de píxeles (*fragment*) decide colores.

Se le puede pedir: que el pasto se mueva con el viento, que el agua ondule, contornos, disolver un enemigo, teñir un equipo, simular lluvia sobre el vidrio. No se le puede pedir que «sepa» lo que pasa en otro píxel salvo que se le dé una imagen ya hecha, ni que sea gratis: cuanto más calcula y más texturas lee, [más cuesta, sobre todo en celular](https://docs.godotengine.org/en/stable/tutorials/performance/gpu_optimization.html). Algunos motores ofrecen armarlos con cajas unidas (**grafo de nodos**), sin escribir código.

## Materiales y texturas
Un **material** dice cómo responde una superficie a la luz. El enfoque **PBR** (basado en la física) usa medidas que se comportan bien [bajo cualquier iluminación](https://learnopengl.com/PBR/Theory): cuanto más **rugosa**, más borroso y débil el brillo; una superficie no devuelve más luz de la que recibe; y el **metal** solo refleja: no tiene el color **difuso** (el que se reparte para todos lados) de la madera o el plástico. No es la realidad: es una aproximación.

| Mapa (textura que dice algo de la superficie) | Qué dice |
|---|---|
| **Color base** (*albedo*) | El color sin sombras pintadas |
| **Normales** | Relieve fingido: hacia dónde mira cada punto, sin más triángulos |
| **Rugosidad** | Mate o espejado |
| **Metálico** | Si es metal |
| **Oclusión** | Rincones que reciben menos luz |
| **Emisión** | Lo que brilla solo |

**Cuánta memoria ocupa** (la de la placa, o **VRAM**). Cuenta nuestra: una textura de 2048 × 2048 sin comprimir, a 4 bytes por punto, son 16 MB; con sus **mipmaps** (copias cada vez más chicas, para lo lejano, que [suman un 33 % y evitan el parpadeo](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)) unos 21. Comprimida en un formato que la placa lee directo, [4 u 8 bits por punto en vez de 32](https://factorio.com/blog/post/fff-281): 2 a 4 MB sin mipmaps. Cuánto se achica depende del formato; Godot calcula [de 4 a 6 veces en memoria en general, con pérdida visible](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html); por eso se evita en 2D chico. Un personaje con cinco mapas de ese tamaño pesa decenas de MB, y cien distintos no entran en un celular (deducción).

## La luz y la sombra calculadas
La luz **directa** va de la lámpara a la cosa; la **indirecta** rebota en paredes y tiñe lo cercano. Calcularla toda, como en el cine, sería [seguir cada rayo de luz por la escena](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm) (**trazado de rayos**, *ray tracing*; la versión con muchos rebotes, **trazado de caminos**, *path tracing*). En un juego se atajan cosas ([comparación de Godot](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/introduction_to_global_illumination.html)):

| Técnica | Qué da | Qué cuesta | Cuándo conviene |
|---|---|---|---|
| **Luz pintada en la textura** | El ambiente ya resuelto, casi gratis | No cambia; trabajo de arte | 2D, modelos simples (pocos triángulos, *low poly*), celular modesto |
| **Horneada** (*lightmaps*: calculada antes y guardada) | Rebotes suaves y lindos, barata al jugar | Horas de cálculo, espacio en disco; si algo se mueve, no sirve sola | Escenarios fijos |
| **Sombras en tiempo real** (*shadow maps*: la luz «fotografía» qué ve) | Sombras que se mueven | Se redibuja la escena por cada luz; [bordes dentados y manchas](https://learnopengl.com/Advanced-Lighting/Shadows/Shadow-Mapping) | Sol, linterna y lo que importe |
| **Rebotes en tiempo real** (varias técnicas sin o con rayos) | El día que cambia o una puerta que se abre | Mucho tiempo de placa; **fugas** (luz que atraviesa paredes finas) | Mundos que cambian o generados |
| **Trazado de rayos por hardware** (con circuitos de la placa hechos para eso) | Reflejos, sombras y rebotes más fieles | Pide placa capaz; el precio sube con cada rebote | Cuando el equipo gana tiempo de producción y su público tiene la placa |

**Los reflejos** ([cómo se combinan](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/reflection_probes.html)):

| Reflejo | Qué da | Qué cuesta | Cuándo |
|---|---|---|---|
| **Sonda** (foto del entorno tomada antes) | Un reflejo creíble de la sala | Poco; en su modo barato no muestra lo que se mueve | Como base en cada sala (deducción) |
| **En pantalla** (*screen space*) | Refleja detalles que se mueven | Más; falla con lo que está fuera de la imagen | Pisos y charcos, con la sonda de respaldo |
| **Dibujar la escena otra vez** | Un espejo exacto | Casi otra escena entera | Un espejo o agua quieta que importa (deducción) |
| **Rayos** | Refleja también lo que no está en pantalla | Placa capaz y mucho tiempo | Cuando el reflejo es parte del aspecto (deducción) |

**Lo que se gana con rayos puede ser tiempo de gente.** En *Doom: The Dark Ages* (2025), que los exige, id Software cuenta que sin ellos [habrían necesitado años más](https://www.videogamer.com/news/doom-the-dark-ages-wouldve-taken-longer-to-make-by-a-magnitude-of-years-without-ray-tracing): sin hornear, mover una lámpara se ve al instante y no se guardan los mapas. El precio: quien no tiene una placa con rayos no puede jugarlo. **Lumen**, el sistema de luz en tiempo real de Unreal, según su documentación consultada en diciembre de 2026, está [pensado para las consolas nuevas](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine) y usa rayos por hardware si los hay. En Godot, en una medición propia, los rebotes en tiempo real costaron [2,3 a 3,4 ms por cuadro en un bosque](juegos/fluidez-y-guardado.md).

## Estilos que no son realistas
La **representación no fotorrealista** (*NPR*) cambia la regla de pintar: **sombreado plano** o por escalones (*cel shading*, como dibujo animado), contornos, trazo de pincel, pixel art sobre 3D. No es automáticamente más barata: *Guilty Gear Xrd* (pelea) [rehízo un clásico 2D en 3D conservando su aspecto](https://gamedeveloper.com/art/see-i-guilty-gear-xrd-i-s-striking-2d-3d-art-deconstructed-at-gdc-2015), y eso pidió investigar arte y programación a la vez. Sin brillos ni sombras finas pide menos de la placa; a cambio, exige arte a medida (deducción). Qué estilo elegir: [Dirección de arte](juegos/direccion-de-arte.md).

## Transparencias, y por qué cuestan
Lo opaco tapa: la placa puede descartar lo que queda detrás. Lo semitransparente **no**: se pinta encima de lo anterior [mezclando colores](https://learnopengl.com/Advanced-OpenGL/Blending), en orden de lejos a cerca, y cada capa paga otra vez el mismo píxel. Humo, vidrio, agua, follaje y menús encimados se vuelven caros cuando llenan la pantalla; además, la luz diferida no los resuelve. Alivios:

| Alivio | Qué da | Qué cuesta | Cuándo |
|---|---|---|---|
| **Recorte** (*alfa de corte*: cada punto es todo o nada) | Tapa como lo opaco | Bordes dentados | Hojas, rejas, pelo |
| **Menos capas y más chicas** | Menos píxeles repetidos | Efectos menos densos | Humo y menús |
| **Dibujarlas a menor resolución** | Cada capa paga menos | Se ve más blando | Humo, niebla: cosas sin detalle |

## Bordes dentados y cómo se suavizan
Una diagonal hecha de cuadraditos parece escalera (**aliasing**); cuando además se mueve, hormiguea. Las soluciones ([comparadas por Godot](https://docs.godotengine.org/en/stable/tutorials/3d/3d_antialiasing.html)):

| Técnica | Qué da | Qué cuesta |
|---|---|---|
| **Supermuestreo** (dibujar más grande y achicar) | La mejor imagen, también en transparencias | Carísimo |
| **MSAA** (mira varios puntos de cada píxel, solo en los bordes) | Bordes limpios sin desenfoque | Medio a alto; no arregla brillos ni recortes |
| **FXAA / SMAA** (retoque sobre la imagen hecha) | Barato | Algo borroso; no arregla el hormigueo de brillos |
| **TAA** (acumula cuadros anteriores) | Lo más eficaz contra el hormigueo de brillos | Algo borroso, más al mover, y estelas (*ghosting*) |

## Dibujar chico y agrandar, y cuadros inventados (diciembre de 2026)
**Escalado:** pintar menos píxeles y reconstruir la imagen. Al 50 % por lado son [la cuarta parte de puntos](https://docs.godotengine.org/en/stable/tutorials/3d/resolution_scaling.html). Los simples estiran; los **temporales** usan cuadros previos y el movimiento; los de **redes neuronales** (programas que aprendieron de millones de imágenes) adivinan el detalle: **DLSS** (NVIDIA; la [versión 4.5 se anunció en enero de 2026](https://www.nvidia.com/en-us/geforce/news/dlss-4-5-dynamic-multi-frame-gen-6x-2nd-gen-transformer-super-res/)), **FSR** (AMD; desde fines de 2025 agrupado como [«Redstone»](https://www.amd.com/en/products/graphics/technologies/fidelityfx/super-resolution.html)) y **PSSR** (Sony, PS5 Pro, [mejorado en 2026](https://twistedvoxel.com/digital-foundry-analysis-finds-major-leap-in-pssr-2-closing-gap-with-dlss-4-5-and-fsr-4/)).

**Cuadros inventados** (*frame generation*): la placa fabrica imágenes intermedias entre las que el juego sí calculó; NVIDIA anuncia [hasta cinco por cada una real](https://www.nvidia.com/en-us/geforce/news/dlss-4-5-dynamic-multi-frame-gen-6x-2nd-gen-transformer-super-res/). Se ve más fluido, pero el juego responde al ritmo de los cuadros reales y [suma algo de demora](https://gamersnexus.net/gpus/fake-frames-tested-dlss-40-mfg-4x-nvidias-misleading-review-guide): sirve para pasar de fluido a muy fluido, no para rescatar un juego lento. Tampoco sirve generar más cuadros de los que la pantalla muestra por segundo (su **frecuencia**, en hercios: veces por segundo).

**Resolución dinámica:** bajarla sola cuando el cuadro viene pesado, y subirla después. Valve la usaba, junto con otros ajustes, para [sostener el ritmo en realidad virtual](https://www.slideshare.net/slideshow/alexvlachosadvancedvrrenderingperformancegdc2016/59820360).

## Color, brillo y pantallas HDR
El juego calcula luces mucho más fuertes de lo que la pantalla puede mostrar, y después las **mapea** (*tone mapping*) al rango que hay, con la **exposición** como en una cámara ([HDR](https://learnopengl.com/Advanced-Lighting/HDR)). Una pantalla común (**SDR**) cubre [una distancia entre lo más oscuro y lo más claro de unas mil veces; las mejores **HDR** (alto rango), de más de un millón](https://learn.microsoft.com/en-us/windows/win32/direct3darticles/high-dynamic-range), además de colores más amplios. Para que sirva hay que calibrarla: ofrecer un ajuste de brillo y un control de cuánto brilla el blanco, y probar en una pantalla común que nada se pierda (deducción).

## El arte técnico como oficio
El **artista técnico** (*technical artist*) media entre arte y programación: hace que lo que el artista quiere entre en el presupuesto. Escribe shaders y materiales, arma **herramientas** (importar, revisar tamaños, generar niveles de detalle), mantiene el camino de las piezas hasta el juego, ayuda con los esqueletos (los huesos internos que mueven un personaje) y efectos, mide. Jason Hayes, de Volition, cuenta que [cada empresa define el puesto a su modo](https://www.gamedeveloper.com/programming/the-code-art-divide-how-technical-artists-bridge-the-gap) y da un caso: en *Saints Row* (mundo abierto) de noche las luces por píxel hundían los cuadros; propuso dejarlas cerca del jugador y fingir las lejanas, conservando el aspecto. En un equipo de uno, ese oficio es del mismo que hace todo (deducción).

## El rendimiento
**Cuadros por segundo** (*FPS*) y **milisegundos por cuadro** son la misma cosa al revés; conviene contar en ms porque se suman.

| Meta | Presupuesto por cuadro | Dónde se ve |
|---|---|---|
| 30 | 33,3 ms | Consola priorizando imagen, celular que ahorra |
| 40 (en pantalla de 120) | 25 ms | *Ratchet & Clank: Rift Apart* [lo sumó a su modo de imagen](https://www.engadget.com/ratchet-clank-rift-apart-performance-boost-120-hz-40-fps-184409958.html) |
| 60 | 16,7 ms | El objetivo corriente |
| 72 / 90 | 13,9 / 11,1 ms | Realidad virtual |
| 120 | 8,3 ms | Juegos competitivos, pantallas rápidas |

**Repartir el presupuesto:** CPU y GPU trabajan en paralelo, así que el cuadro tarda lo que tarde el **más lento**; dentro de cada uno se asigna un tope (reglas, sombras, efectos, retoques) y se deja margen para el sistema (deducción).

**Parejo gana a promedio.** Un promedio alto con saltos se siente peor que uno más bajo parejo; y un juego a 30 en una pantalla de 60 mal sincronizado puede [alternar cuadros de 49, 16 y 33 ms](https://developer.android.com/games/sdk/frame-pacing). Se mira el peor tramo y el 1 % más lento ([cómo](juegos/fluidez-y-guardado.md)).

**Tirones** (*stutter*, *hitches*) y sus causas:
- **Compilar un shader por primera vez:** la placa lo traduce a su idioma recién cuando lo necesita, [y eso puede trabar en la primera partida](https://docs.godotengine.org/en/stable/tutorials/performance/pipeline_compilations.html). Se arregla preparándolos al cargar ([en Unreal, *PSO precaching*](https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine)). En consola molesta menos porque todas las máquinas son iguales (deducción).
- **Cargar del disco o de la memoria** algo en medio de la acción.
- **Limpiar memoria** (*garbage collection*) o crear y borrar objetos a cada rato.
- **Un cálculo grande puntual** (buscar un camino largo, guardar).
- **Calor:** el aparato baja su velocidad y el juego va a saltos (abajo, en cada aparato).

**Demora entre apretar y ver** (*input latency*): se suman leer el control, los pasos de arriba, la cola de cuadros hacia la placa y la pantalla. Más cuadros suele ayudar; en juegos competitivos hay herramientas que [acortan la cola (NVIDIA Reflex)](https://www.nvidia.com/en-us/geforce/news/reflex-low-latency-platform/). Cuánto se nota: [Controles y sensación](juegos/controles-y-sensacion.md).

## Medir antes de tocar
1. **Fijar la meta y el aparato** más flojo al que se apunta.
2. **Repetir un recorrido pesado** igual cada vez, sin sincronía vertical (*V-Sync*: esperar el turno de la pantalla) para ver el margen.
3. **Saber quién frena** con el **perfilador** (herramienta que dice en qué se va el tiempo; los motores lo traen, y hay externos como NVIDIA Nsight, PIX o Xcode). Unreal llama a eso [limitado por CPU o por GPU, y también lista memoria y disco](https://dev.epicgames.com/documentation/en-us/unreal-engine/introduction-to-performance-profiling-and-configuration-in-unreal-engine).
4. **Prueba casera:** achicar mucho la ventana. Si sube mucho, [frenaba el pintado de píxeles](https://docs.godotengine.org/en/stable/tutorials/performance/gpu_optimization.html); si no cambia, mirar otra cosa (deducción: procesador u órdenes de dibujo).
5. **Apagar de a una cosa** (sombras, humo, personajes) y medir otra vez.
6. **Cambiar lo que más pesa,** medir, seguir. El consejo clásico de no optimizar antes de tiempo [no quita que el diseño importa desde el principio](https://docs.godotengine.org/en/stable/tutorials/performance/general_optimization.html).

## Las formas de aliviar

| Forma | Qué da | Qué cuesta | Cuándo |
|---|---|---|---|
| **Niveles de detalle** (*LOD*: versión simple de lejos) | Menos triángulos | Producirlas; el cambio puede notarse | Casi siempre en 3D ([a veces automáticos](https://docs.godotengine.org/en/stable/tutorials/3d/mesh_lod.html)) |
| **No dibujar lo que no se ve** (fuera de cámara, o tapado: *occlusion culling*) | Mucho en interiores | Preparación y algo de procesador; [en campo abierto rinde poco](https://docs.godotengine.org/en/stable/tutorials/3d/occlusion_culling.html) | Casas, ciudades |
| **Juntar dibujos** (*batching*, atlas, menos materiales) | Alivia el procesador | Lo unido se dibuja entero aunque [se vea un pedazo](https://docs.godotengine.org/en/stable/tutorials/performance/gpu_optimization.html) | Muchas cosas chicas |
| **Repetir copias** (*instancing*) | Miles de [pasto o soldados en una orden](https://docs.godotengine.org/en/stable/tutorials/performance/using_multimesh.html) | Se dibujan todas o ninguna por grupo | Vegetación, multitudes |
| **Texturas más chicas y comprimidas** | Memoria, carga y disco | Nitidez | Lo lejano o poco visto |
| **Sombras y luces baratas** | Mucho tiempo de placa | Menos fidelidad | Lo lejano sin sombra, la cercana con la versión simple |
| **Bajar resolución y escalar** | Lo más directo si frena la placa | Nitidez | Ajuste que puede elegir quien juega |
| **Repartir en el tiempo** (actualizar lo lejano cada varios cuadros) | Aplana picos | Respuestas más lentas a lo lejos | Personajes, sombras, IA |
| **Geometría virtual** (*Nanite* de Unreal: dibuja el detalle que cabe en la pantalla) | Permite mallas enormes sin LOD a mano | Exige su motor y [sus límites; igual hay que medir](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) | 3D con mucho detalle |

## Memoria, carga y tamaño del juego
La **RAM** y la VRAM son el espacio de trabajo; si se llenan, hay tirones o cierres. El **disco** y la **carga** se alivian con compresión y trayendo cosas a medida que hacen falta (**streaming**). Lo que pesa casi siempre son texturas, audio y video (deducción). Un caso: *Helldivers 2* (disparos cooperativo) en PC ocupaba unos 154 GB porque [duplicaba datos para cargar rápido en discos viejos](https://www.techpowerup.com/343590/helldivers-2-devs-highlight-much-improved-23-gb-pc-installation-size-assisted-by-nixxes); quitando las copias quedó cerca de 23 GB (diciembre de 2025, en prueba opcional entonces).

## Opciones gráficas y accesibilidad
- **Para jugar mejor:** calidad por partes (sombras, efectos, distancia), resolución y escalado, límite de cuadros, modo «imagen» o «fluidez», ventana y pantalla completa, y un ajuste automático que se pueda apagar.
- **De comodidad y accesibilidad:** apagar o regular el [temblor y balanceo de cámara y el desenfoque de movimiento](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), campo de visión, brillo y contraste, y [evitar destellos (más de tres por segundo en una parte grande de la pantalla)](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118). No van escondidas entre las de rendimiento; se guardan y funcionan desde el primer arranque (deducción).

## Qué cambia en cada aparato
| Aparato | Lo propio |
|---|---|
| **Computadora** | Muchas placas distintas: opciones, detección y prueba en una floja |
| **Consola** | Todas las máquinas iguales: se ajusta a fondo; exige cumplir lo que pide el fabricante |
| **Celular** | Placa que dibuja por **mosaicos** de pantalla y sufre [con muchísima geometría en poco lugar](https://docs.godotengine.org/en/stable/tutorials/performance/gpu_optimization.html); batería y **calor**: al calentarse [baja su velocidad](https://developer.android.com/games/optimize/adpf) |
| **Navegador** | Sin saber la memoria de video; [presupuestar y ofrecer calidad](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices); descarga que la gente no espera |
| **Realidad virtual** | Dos imágenes y un ritmo que no perdona (marea). En Meta Quest, a diciembre de 2026, piden [una pantalla a 72 hercios (refrescos por segundo) o más y al menos 60 cuadros dibujados](https://developers.meta.com/horizon/resources/vrc-quest-performance-1/) (30 o 36 con cuadros reconstruidos a la mitad) |

**Caso de celular.** En *Ares: Rise of Guardians* (rol en línea con mucha gente), el calor hacía subir y bajar los cuadros en un ciclo; ajustando la calidad según la temperatura, [la estabilidad pasó de 75 % a 96 % y la primera frenada se atrasó de 16 a 22 minutos](https://developer.android.com/stories/games/kakaogames-adaptability). En *Game of Thrones: Kingsroad*, de Netmarble, [bajar la resolución fue lo que más alivió; sombras y texturas, poco](https://developer.android.com/stories/games/netmarble-got-adpf): no vale generalizar, hay que medir cada juego.

## Según el género y el equipo (deducción)
| Juego | Suele frenar | Mirar primero |
|---|---|---|
| Granja, puzle, cartas en celular | Calor, sobrepintada de efectos y menús | 30 cuadros estables y ahorro |
| Gestión, ciudades, estrategia | El procesador por cantidad de unidades, y sus órdenes de dibujo | Juntar, repetir, repartir en el tiempo |
| Disparos, pelea, carreras | Demora y picos | 60 o más, parejos, antes que detalle |
| Aventura o mundo abierto 3D | Memoria, carga, sombras, vegetación | Niveles de detalle y streaming |
| 2D y pixel art | Casi nunca, salvo efectos encimados | Escalado entero y atlas |

**Una persona sola:** un motor con sus ajustes por defecto, un estilo barato de sostener, medir pronto en el aparato más flojo. **Equipo grande:** topes por disciplina y un artista técnico que los cuida.

## Cómo pedirle esto a una IA o a un programador
No hace falta saber de gráficos; sí dar datos y pedir pruebas:
- «Va a saltos al entrar al pueblo, en mi PC (placa y procesador). Meta: 60 cuadros. **Medí antes de cambiar nada** y decime si frena el procesador o la placa, con los ms de cada parte.»
- «Hacé un recorrido de prueba que se repita solo y guardá antes y después, con el peor cuadro y el 1 % más lento.»
- «Explicame qué se ve distinto con cada cambio, con dos fotos, y cuál es opcional en el menú.»
- «Si algo se arregla bajando calidad, mostrame cuánto baja y dejame decidir.»

## El orden de trabajo (deducción)
1. Decidir aparato, meta de cuadros y estilo antes de producir arte.
2. Un **prototipo** (versión de prueba) feo con la cantidad real de cosas en pantalla, medido.
3. **Presupuestos** escritos: triángulos, texturas, luces, ms por sistema.
4. Producir con las piezas que cumplan ([Hacer el arte](juegos/hacer-el-arte.md)).
5. Medir seguido; una prueba automática que avise si empeora.
6. Opciones de calidad y accesibilidad, probadas en la máquina floja.
7. Una pasada final en cada aparato, caliente y con partida larga.

## Qué sale mal
| Falla | Caso | Antídoto |
|---|---|---|
| Geometría que no se ve y se dibuja igual | *Cities: Skylines II* (ciudades, 2023): personas con [dientes modelados sin versión simple y sin descarte de lo tapado](https://blog.paavo.me/cities-skylines-2-performance/); el estudio sumó [niveles de detalle en un parche](https://techraptor.net/gaming/news/cities-skylines-2-patch-now-available-adds-character-lods-to-improve-performance-and) | Presupuestos y LOD antes de entrar al juego |
| Partículas invisibles que se pintan | El humo de *Factorio* | Mirar la sobrepintada |
| Calor | *Ares*, *Kingsroad* | Ajustar calidad sola |
| Luces por píxel por todos lados | *Saints Row* de noche | Cerca de verdad, lejos fingido |
| Copias para cargar rápido | *Helldivers 2* | Medir si la copia hace falta |
| Compilar al jugar | Cualquiera que no prepare shaders | Prepararlos al cargar |
| Confiar en promedio o en tu máquina | Deducción | El peor cuadro, en la floja |

## Cómo se comprueba
- **Número y recorrido fijos:** ms de CPU y de GPU, peor cuadro, memoria, tamaño y tiempo de carga, en cada aparato.
- **Partida larga** y aparato caliente.
- **Primera vez** (borrando los shaders que la máquina guardó) para atrapar tirones.
- **Fotos comparadas** antes y después, en la misma posición, para ver que no se perdió nada.
- **Gente:** ¿lo lee, marea, siente demora?

## En qué no están de acuerdo
- **Cuadros inventados.** El fabricante los presenta como [rendimiento](https://www.nvidia.com/en-us/geforce/news/dlss-4-5-dynamic-multi-frame-gen-6x-2nd-gen-transformer-super-res/); Gamers Nexus sostiene que [valen como suavizado y no son comparables con cuadros dibujados](https://gamersnexus.net/gpus/fake-frames-tested-dlss-40-mfg-4x-nvidias-misleading-review-guide).
- **¿30 cuadros alcanzan en computadora?** Los de *Cities: Skylines II* dijeron que esa era su meta; el programador que la analizó [no lo cree y sostiene que su aspecto no lo justifica](https://blog.paavo.me/cities-skylines-2-performance/).

## Temas que faltan
- **La tubería gráfica:** las etapas a fondo, profundidad y recortes. Casos: por qué algo «parpadea».
- **Shaders:** escribirlos y armarlos con nodos. Casos: agua, contorno, disolver, lluvia en el vidrio.
- **Materiales y texturas:** PBR a fondo, mapas, compresión y memoria. Casos: piel, metal, tela.
- **Luz calculada:** horneado, sombras, rebotes, reflejos y rayos, comparados. Casos: interior de noche, bosque.
- **2D y pixel art:** resolución base, atlas, capas, luz 2D. Casos: un juego de plataformas en celular.
- **Estilos no realistas:** cel shading, contornos, pintado. Casos: un 3D que parece dibujo.
- **Bordes, escalado y cuadros inventados:** técnicas, fechas y qué ofrecer en el menú. Casos: una reja lejana que hormiguea, un modo «fluidez» en consola.
- **La matemática de dibujar:** vectores, matrices, proyección y color. Casos: una cámara ortográfica, una mira que proyecta al mundo.
- **Transparencias y sobrepintada:** orden, recortes y costo. Casos: humo en pantalla, follaje.
- **Demora:** de dónde sale y cómo se mide. Casos: un juego de pelea, un celular.
- **Opciones gráficas y de accesibilidad:** qué ofrecer y detectar. Casos: un primer arranque, un temblor de cámara.
- **Computadora y consola:** placas distintas, modos y requisitos del fabricante. Casos: una portátil floja.
- **Color y HDR:** tono, calibración, pantallas. Casos: un menú de brillo.
- **Medir:** perfiladores, el peor 1 %, pruebas automáticas. Casos: un tirón que solo pasa una vez.
- **Aliviar:** LOD, descarte, juntar, repetir, memoria y carga. Casos: miles de unidades, una ciudad.
- **Celular, navegador y realidad virtual:** calor, mosaicos, ritmo. Casos: un juego de granja, un visor.
- **Arte técnico:** herramientas, presupuestos y revisión de piezas. Casos: un importador que avisa.

## Lo que no sabemos
No encontramos medidas comparables de cuánto cuesta cada técnica: cambian con el juego, el motor y la placa. Lo de la luz sale sobre todo de la documentación de Godot y de Unreal. Los casos de realidad virtual, granja y gestión son pocos; no hallamos un caso de rendimiento publicado de un juego de granja. Lo de 2026 sobre escalado cambiará; las cifras de fabricantes son suyas. No pudimos abrir el artículo de Epic sobre tirones de shaders. Lo de PSSR sale de un resumen de prensa; la cifra de *Helldivers 2*, de una nota que reproduce el aviso del estudio; lo de *Cities II*, del análisis de un programador ajeno al estudio.

**Con qué se cotejaron los temas:** el índice de [*Real-Time Rendering*](https://www.routledge.com/Real-Time-Rendering-Fourth-Edition/Akenine-Moller-Haines-Hoffman/p/book/9781138627000) (Akenine-Möller y otros), el de [*Fundamentals of Computer Graphics*](https://www.routledge.com/Fundamentals-of-Computer-Graphics/Marschner-Shirley/p/book/9780367505035) (Marschner y Shirley) y los programas de [gráficos interactivos de Utah](https://graphics.cs.utah.edu/courses/cs6610/spring2024/) y de [programación de GPU para videojuegos de Georgia Tech](https://ece.gatech.edu/courses/ece4795). Quedan sin desarrollar, para sus temas: curvas y superficies, volúmenes, choques y pruebas de intersección.

## Dónde buscar más
- *LearnOpenGL*, gratis: https://learnopengl.com/
- *Physically Based Rendering*, gratis en línea: https://pbr-book.org/
- Rendimiento en Godot: https://docs.godotengine.org/en/stable/tutorials/performance/index.html
