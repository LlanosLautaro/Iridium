# Los entornos: terreno, naturaleza y lugares

**Resumen:** la página general de los lugares de cualquier juego: cómo se forma un terreno, qué crece dónde, por qué un edificio es como es, interiores, pueblos, desgaste, vestir un lugar en grande, mediano y chico, que cuente algo, lugares inventados, referencias de épocas, kits sin que se note la repetición, fondos en 2D y qué sale mal. Al inventar o producir un lugar, y cuando se ve falso, repetido o confuso. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al inventar o producir los lugares de cualquier juego (paisajes, bosques, pueblos, edificios, interiores, fondos en 2D), al vestirlos, y cuando se ven falsos, repetidos, confusos o no dicen nada.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. **Deducción:** marca lo que sacamos nosotros, sin fuente. Cómo se ve todo lo decide [Dirección de arte](juegos/direccion-de-arte.md); cómo se fabrica cada pieza, [Hacer el arte](juegos/hacer-el-arte.md); por dónde se camina, [Niveles y mapas](juegos/niveles.md).

## En corto
- **Primero el porqué del lugar:** dónde queda, qué clima, qué época, quién lo usa y qué le pasó. De ahí salen las piezas.
- **Primero lo grande** (formas, masas, color) y después el detalle.
- **No todo se llena:** el ojo necesita zonas tranquilas para encontrar lo importante.
- **Se repiten piezas, no escenas armadas.**
- **Creíble no es exacto:** se cambian medidas y distancias para que se juegue bien, a sabiendas.

## Qué es hacer un entorno
*Arte de entorno* (*environment art*) es, según [The Level Design Book](https://book.leveldesignbook.com/process/env-art), la decoración visual de un nivel o un mundo **conservando cómo funciona y se juega**: fabricar una biblioteca de piezas, texturas y objetos, y colocarlos sobre un diseño ya armado.

| Oficio | Pregunta que contesta | Dónde está |
|---|---|---|
| Diseño de niveles | ¿Por dónde se va, qué pasa y qué se aprende? | [Niveles y mapas](juegos/niveles.md) |
| Armado del mundo (*world design*) | ¿Qué lugares hay, cómo se unen y qué tamaño tiene? | [Mundos](juegos/mundos.md) |
| Entorno | ¿Qué es cada lugar y cómo se ve que lo es? | acá |

El mismo libro cuenta que antes del 2000 quien diseñaba el nivel solía hacer también el arte, y que hoy se separan, aunque en equipos chicos la misma persona hace las dos cosas. El entorno ocupa buena parte de la pantalla: [Riot dice que hasta el 90 %](https://www.riotgames.com/en/artedu/environment-art) (en sus juegos; una sola fuente), y comunica zonas de combate, puntos de interés y de quién es cada sitio.

**Con qué se cotejaron los temas:** dos manuales, [*3D Game Environments*](https://www.routledge.com/3D-Game-Environments-Create-Professional-3D-Game-Worlds/Ahearn/p/book/9781315687445) (Luke Ahearn, índice: ciudad, terreno, árboles, rocas, agua y cielo, interiores, texturas, optimización) y [The Level Design Book](https://book.leveldesignbook.com/process/env-art) (concepto, kits, objetos, legibilidad, materiales, vueltas de trabajo), y los cursos de [la Universidad de Utah](https://utah.instructure.com/courses/460189/assignments/syllabus) (planificación, piezas modulares, terreno, optimización), [Academy of Art](https://www.academyart.edu/courses/game-environment-production-1/) (interiores y exteriores, relato, objetos, modularidad, composición) y [LCAD](https://www.lcad.edu/course/ga308/) (relato, materiales, vestir, composición, escala, silueta). Texturas y materiales son de [Hacer el arte](juegos/hacer-el-arte.md); la luz, el cielo y el agua, de otras materias (cómo cambian solos: [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md)).

## Palabras que se usan
| Palabra | Qué es |
|---|---|
| Motor | El programa con el que se arma el juego (Godot y Unreal son dos) |
| Textura | La imagen que envuelve un modelo y le da aspecto de piedra, madera o tela |
| Polígono | Cada una de las caras planas con que se arma un modelo 3D |
| Choque (*collision*) | La forma invisible con la que tropiezan el personaje y las cosas |
| Baldosas (*tiles*) | Cuadrados de dibujo que se repiten para armar suelos y paredes |
| *Pixel art* | Dibujo hecho punto por punto, a la vista |
| Ruido (*noise*) | Números al azar suavizados que un programa usa para inventar un relieve |
| Planta | El dibujo de un edificio visto desde arriba, con sus cuartos |
| Calcomanía (*decal*) | Imagen que se pega sobre una superficie: una mancha, una grieta, un cartel |
| Vestir (*set dressing*) | Colocar objetos y detalles sobre un lugar ya armado |
| Pieza estrella (*hero prop*) | Una pieza única y llamativa que marca un sitio importante |
| Hito (*landmark*) | Algo que se ve de lejos y sirve para ubicarse |
| Kit modular (*modular kit*) | Juego de piezas que encajan en una rejilla, como bloques |
| Legibilidad (*readability*) | Que se entienda de un vistazo qué es cada cosa y por dónde se puede ir |
| Narrativa ambiental (*environmental storytelling*) | Que el lugar cuente qué pasó sin decirlo |
| Sucesión (*ecological succession*) | El orden en que la vegetación vuelve a ocupar un terreno |
| Estratos (*vegetation layers*) | Los pisos de un bosque: suelo, hierbas, arbustos, árboles bajos y copas |
| Arquitectura vernácula (*vernacular architecture*) | La casa tradicional de un lugar, hecha sin arquitectos con lo que había |
| Perspectiva aérea (*aerial perspective*) | Lo lejano se ve más pálido y con menos contraste |
| Paralaje (*parallax*) | Capas de fondo que se mueven a distinta velocidad y dan profundidad |

## El terreno
### Cómo se forma, lo que hay que saber
- **Montañas:** casi todas las cordilleras son [largas y angostas porque nacen donde se juntan placas o sobre puntos volcánicos](https://www.nps.gov/subjects/mountains/geology.htm) (las placas son los trozos en que está partida la corteza de la Tierra). Las jóvenes y altas suelen ser empinadas y gastarse rápido; las viejas, más bajas y suaves. Los glaciares dejan valles en U y crestas filosas (misma página).
- **Ríos:** la cuenca es la zona que junta agua en un río; al costado hay un llano que [se inunda y se rellena de sedimento](https://www.nps.gov/subjects/geology/fluvial-landforms.htm) (arena y barro que trae el agua). En una curva, el agua [come la orilla de afuera y deposita arena adentro](https://www.nps.gov/articles/meandering-stream.htm), y una curva cortada queda como laguna en forma de herradura.
- **Costas:** hay [costas altas, que el mar va cortando, y bajas, donde deposita](https://www.nps.gov/subjects/geology/coastal-landforms.htm) playas y cordones de arena. En cómo es cada costa pesan la fuerza de las olas, las mareas, la arena que llega, la pendiente del fondo y la historia geológica (misma página).
- **Suelos:** salen de [cinco cosas que actúan juntas](https://wiki.ubc.ca/LFS:SoilWeb/Soil_Classification/Factors_of_Soil_Formation): la roca o sedimento de partida, el clima, los seres vivos, la pendiente y orientación, y el tiempo. Un ejemplo: en un pastizal, los árboles se juntan en las hondonadas, donde queda humedad.
- **Cuevas y sumideros:** el [paisaje kárstico](https://www.nps.gov/subjects/caves/park-resources.htm) nace donde el agua disuelve piedra caliza y parecidas.

**Deducción:** con eso alcanza para preguntar lo básico de cada paisaje: ¿qué lo levantó, qué lo gasta, adónde va el agua y de qué es la piedra?

### Cómo se hace en un juego
| Camino | Conviene cuando | Cuidado |
|---|---|---|
| A mano (esculpir el terreno) | El área es chica o cada metro se juega | Lento de cambiar |
| Por reglas (un programa genera y gasta el relieve) | El área es grande | El ruido solo no parece un paisaje |
| Con alturas reales | El lugar existe | Trae partes aburridas y escala que no sirve |

La receta, los datos gratis de alturas, las pendientes que se pueden subir y la herramienta para medir están en [Generar un mundo](juegos/generar-mundos.md). **La escala** casi nunca es real: qué se achica y qué no, en [Generar un mundo](juegos/generar-mundos.md) › Cuánto se achica. En 2D de plataformas o en isométrico (visto en diagonal desde arriba, sin que lo lejano se achique) el terreno son baldosas y siluetas: rigen las mismas preguntas (**deducción**).

## La naturaleza
**Qué crece dónde** depende del agua, la temperatura, la luz, el suelo y lo que hizo la gente; las tablas de altura, orilla y ladera están en [Generar un mundo](juegos/generar-mundos.md) › El bosque.

- **Un bosque tiene pisos:** [suelo con musgo y raíces, hierbas, arbustos, árboles bajos y copas](https://en.wikipedia.org/wiki/Stratification_%28vegetation%29). La luz que dejan pasar las copas decide lo de abajo. Con solo troncos y pasto parece un parque (**deducción**).
- **Un bosque tiene historia:** [hay sucesión primaria, sobre roca o arena nuevas (líquenes, pastos, arbustos, árboles), y secundaria, después de un incendio o una tala](https://en.wikipedia.org/wiki/Ecological_succession).
- **Rocas:** la piedra de una zona es de un tipo y se repite su forma (**deducción**). Junto a piedra suelta grande van piedras chicas, y unas hundidas en la tierra pesan más que apoyadas (**deducción**).
- **Juntar de a grupos:** una roca, y copias más chicas, giradas y corridas alrededor; [igual con árboles](https://book.leveldesignbook.com/process/env-art) (el libro lo llama composición fractal, el mismo dibujo en grande y en chico). En bosques altos, no ponerle copa a todos los troncos y detallar la base (misma página).
- **Menos especies pueden verse mejor:** en *Ghost of Tsushima* (2020, Japón en 1274) el equipo cuenta que [limitar los tipos de vegetación por zona](https://blog.playstation.com/2020/07/09/crafting-the-world-of-tsushima/) hizo cada área más fresca y memorable; su directora de entornos puso como ejemplo de éxito [un campo de una sola hierba alta](https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html).
- **La densidad también es juego:** en *The Last of Us Part II* (2020) se probó muchas veces [cuánto pasto esconde al personaje sin que el juego deje de andar fluido](https://80.lv/articles/how-naughty-dog-created-the-immersive-world-of-the-last-of-us-part-ii).
- **Repartir por reglas** (cuánto según pendiente, distancia al agua y al camino, sin dos pegados) está en [Generar un mundo](juegos/generar-mundos.md) › El bosque.

## La arquitectura
Un edificio es como es por cuatro cosas. Antes de diseñarlo, contestarlas.

| Cosa | Qué decide | Ejemplo |
|---|---|---|
| **Clima** | Techo, paredes, patios, aberturas | Con lluvia, [techos empinados y aleros grandes; con calor seco, casas juntas y patios que dan sombra](https://repository.tudelft.nl/file/File_ed7af521-2f75-4e0d-b2c9-a4b0bccf9181) (un trabajo universitario sobre cuatro climas) |
| **Material disponible** | Grosor, altura, tamaño de las ventanas | En Islandia, [paredes de piedra y tepe (pan de tierra con pasto) de medio a tres metros](https://repository.tudelft.nl/file/File_ed7af521-2f75-4e0d-b2c9-a4b0bccf9181), y techos de tierra con pasto |
| **Uso y costumbre** | Distribución, privacidad | En las sociedades islámicas, [la privacidad pesa tanto como el clima](https://www.mdpi.com/2075-5309/13/1/162) |
| **Época** | Qué materiales y técnicas había, y por eso cuánto se parecen los edificios de un lugar a los de otro | Antes, lo que daba la zona; con la industria, [hormigón, ladrillo cocido, vidrio y acero casi en todas partes](https://www.mdpi.com/2075-5309/13/1/162) |

- **La época se nota en la mezcla:** la misma revisión cuenta que al extenderse las técnicas industriales [se fue perdiendo lo propio de cada zona](https://www.mdpi.com/2075-5309/13/1/162). **Deducción:** en un lugar antiguo, todo del material de al lado; en uno moderno, piezas iguales que en cualquier ciudad, y entre medio las dos cosas. Las calles y los lotes por época, en [Generar un mundo](juegos/generar-mundos.md) › Qué cambia con la época.
- **La idea es vieja:** el arquitecto romano Vitruvio (siglo I a. C.) escribió que [lo que sirve en Egipto sería impropio en España](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Vitruvius/6*.html): al norte, edificios cerrados hacia el lado cálido; al sur, abiertos al norte y al este.
- **La casa tradicional** usa [materiales de la zona, una planta adaptada al clima y al terreno, y técnicas heredadas](https://www.mdpi.com/2075-5309/13/1/162). Muros gruesos, sombra y aleros anchos en zonas de nieve o lluvia son ejemplos (misma fuente).
- **Se sostiene o no:** la piedra pesada pide apoyo. Una guía de arte de *Trine* (2,5D: se juega en un plano, con modelos 3D) avisa que [una roca enorme flotando sobre el jugador no se cree](https://wiki.frozenbyte.com/index.php/Level_Art:_Composition), y propone cambiarla por follaje.
- **Cómo mirar un edificio real:** Totten, que escribió un libro de arquitectura para niveles, cita a Hal Box: [preguntar para qué se hizo, mirar hacia arriba, ver cómo se sostiene y de qué está hecho](https://www.gamedeveloper.com/design/excerpts-from-an-architectural-approach-to-level-design).

## Los interiores
- **La distribución sale del uso y del sol.** Vitruvio ya [mandaba los dormitorios y bibliotecas al este y los graneros al norte o al este](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Vitruvius/6*.html) para que el grano no se calentara (Roma, hemisferio norte). Un pasillo que no lleva a nada y una cocina lejos de todo se notan (**deducción**).
- **La escala sale del cuerpo del jugador.** [The Level Design Book](https://book.leveldesignbook.com/process/blockout/metrics) distingue las medidas del personaje de las de construcción y da como puerta común en Estados Unidos 91 × 203 cm; en Unreal, 110 × 220 cm, y pasillo mínimo de 150 cm. Aconseja probarlo caminando, en una sala de prueba.
- **Se agranda a propósito:** en *Ghost of Tsushima* las puertas reales del siglo XIII eran bajas; [hicieron los interiores más grandes para pelear y explorar](https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html), cuidando que al entrar se sintieran chicos. Medidas de casas por piezas, en [Un mundo que cambia](juegos/mundo.md).
- **Los objetos dicen quién vive ahí.** Tres preguntas (**deducción**): qué hace esa persona todos los días, qué le importa y qué dejó a medias. Alguien del equipo de entorno de *The Last of Us Part II* cuenta que [conocer la vida de los personajes ayudó a definir sus espacios](https://80.lv/articles/how-naughty-dog-created-the-immersive-world-of-the-last-of-us-part-ii).

## Pueblos y ciudades
- **Tres capas:** el geógrafo M.R.G. Conzen separaba [el plano (calles, lotes, huella de los edificios), los edificios y el uso del suelo](https://en.wikipedia.org/wiki/Urban_morphology), y estudiaba cómo se apilan con los años. Para un juego (**deducción**): primero lo que había (río, camino viejo, campos), después calles y lotes, después casas, y que cada barrio sea de su momento.
- **Por qué está donde está** (agua, cruce, defensa, trabajo) y la forma según la época: [Generar un mundo](juegos/generar-mundos.md) › Dónde va un pueblo.
- **Distancias y calles para jugar:** en *Assassin's Creed Syndicate* (2015, Londres victoriana) se ubicaron bien los edificios famosos y el codo del río, pero [se acortaron las distancias](https://www.gamedeveloper.com/design/the-world-design-of-i-assassin-s-creed-syndicate-i-); al sumar carros hicieron calles con veredas, y la ciudad quedó más realista.

**Dos casos que no son 3D de acción:**
- **Celular:** *Monument Valley* (2014), acertijos en vista isométrica con arquitecturas imposibles, tomó su estilo de [estampas japonesas y escultura minimalista](https://en.wikipedia.org/wiki/Monument_Valley_%28video_game%29): el edificio entero es el juego.
- **Estrategia vista desde arriba:** en *Age of Empires IV* (2021) sus autores [quitaron detalle a las unidades](https://mobilesyrup.com/2021/04/10/age-of-empires-iv-relic-developer-interview/), usaron texturas pintadas para evitar ruido y mantuvieron edificios coloridos y cuidados, no ruinosos, porque la serie celebra la historia. También [hicieron reconocibles los edificios por techos y estandartes](https://windowscentral.com/age-empires-4-preview-event-interview): se buscan desde lejos como botones.

## El paso del tiempo y el desgaste
**Lo que envejece tiene causa.** Poner la suciedad (muchas veces con calcomanías) donde la pondría el uso, el agua o el sol, no pareja.

| Causa | Qué deja | Dónde |
|---|---|---|
| Lluvia y canaletas rotas | Manchas, humedad | Bajo el techo y los desagües: la [guía del Servicio de Parques de EE. UU. señala techos, canaletas y bajadas](https://www.nps.gov/orgs/1739/upload/preservation-brief-39-controlling-moisture.pdf) |
| Humedad que sube del suelo | Marca blanquecina de sales | En paredes, [a unos 30 a 90 cm del suelo](https://www.nps.gov/orgs/1739/upload/preservation-brief-39-controlling-moisture.pdf), si hay agua constante abajo |
| Uso | Brillo, pintura gastada | Picaportes, escalones, el paso entre puertas (**deducción**) |
| Años sin nadie | Plantas, techos hundidos | La tabla por años, en [Generar un mundo](juegos/generar-mundos.md) › El tiempo encima |

- **Cada parte cambia a su ritmo.** Stewart Brand (*How Buildings Learn*, 1994) las separa en [terreno, estructura (30 a 300 años), piel exterior (unos 20), instalaciones (7 a 15), distribución interior y cosas](https://en.wikipedia.org/wiki/Shearing_layers) (son edificios modernos). En un lugar viejo, una fachada nueva sobre muros antiguos y muebles de otra década se creen (**deducción**).
- **Contar con el desgaste:** quien hizo parte del arte de *Dishonored 2* (2016) marcó [en la pared el lugar donde hubo un cuadro](https://80.lv/articles/environment-storytelling-in-dishonored-2/) y avisa que demasiado detalle en un objeto se vuelve ruido.

## Vestir un lugar
### Antes
[El libro](https://book.leveldesignbook.com/process/env-art) pide saber tema (hora, clima, sitio), qué parte del juego hay que destacar, estilo, paleta (la lista corta de colores) y qué se hace primero. Y armar una **lista de piezas** con prioridad y tiempo.

### Grande, mediano y chico
1. **Grande:** la silueta del lugar, el hito, las masas de color. Ahí se decide si se reconoce.
2. **Mediano:** muebles, grupos, árboles, restos.
3. **Chico:** basura, grietas, hojas. Al final.

Don Carson, que diseñó parques de Disney, aconseja [guardar el adorno para lo que se quiere que se mire](https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry) y bajar el resto; una guía de *Trine* pide [zonas con mucho detalle y otras casi sin nada](https://wiki.frozenbyte.com/index.php/Level_Art:_Composition). Circula una proporción 70/20/10 (grande, mediano, chico): es una costumbre, no una medida (**deducción**).

### Composición y lectura
- **Contraste para lo que importa:** en *Uncharted 4* (2016), alguien del equipo de entorno explica que hay que [separar el piso de las paredes](https://www.gamedeveloper.com/design/-i-uncharted-4-i-artist-shares-tips-on-making-your-game-more-readable) y que todo borde del que colgarse llevaba una línea blanca.
- **Agrupar** objetos relacionados y **no saturar** texturas, para dejar margen a la luz ([el libro](https://book.leveldesignbook.com/process/env-art)). En su caso, *The Last of Us Part II* usó [hiedra para decir «este edificio está cerrado»](https://book.leveldesignbook.com/process/env-art) y despejarla en los abiertos.
- **Pieza estrella una sola vez** por mapa, donde pese (misma página). Las reglas de forma, color y composición: [Dirección de arte](juegos/direccion-de-arte.md) › Las bases visuales.
- **Contraste entre espacios:** un paso estrecho antes de uno grande lo hace parecer enorme, como al [entrar a una catedral](https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry).

## Que el lugar cuente algo
- **Dos preguntas primero:** según Carson, quien juega tiene que poder contestar pronto «¿dónde estoy?» y «¿qué soy acá?».
- **Escenas de causa y efecto:** [puertas reventadas, un auto chocado, restos de un incendio](https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry) dejan deducir qué pasó o avisan de un peligro.
- **Solo cuenta lo pasado:** para lo que ocurre ahora hace falta que algo se mueva o alguien actúe ([el libro](https://book.leveldesignbook.com/process/env-art/storytelling)).
- **Cómo planearlo** (**deducción**): escribir en una línea qué pasó; elegir tres señales que lo digan; mostrarlo a alguien sin explicar y preguntarle. Lo demás, en [Historia y narrativa](juegos/narrativa.md).

## Lugares inventados que se creen
- **Una regla grande del mundo** que guíe todo, y no romperla ([Carson](https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry)).
- **Algo conocido donde anclarse:** en un sitio muy extraño, una máquina o una sala reconocibles de vez en cuando (misma fuente).
- **Que se sostenga:** responder de qué viven, con qué construyen y por dónde entra el agua (**deducción**). *Trine* lo resume: [no hace falta ser realista, sí creíble dentro de ese mundo](https://wiki.frozenbyte.com/index.php/Level_Art:_Composition).

## Juntar referencias de lugares y épocas
- **Ir, o mirar mucho:** el equipo de *Syndicate* [leyó sobre la vida en Londres, usó fotos de época y caminó 64 km con cámara](https://www.gamedeveloper.com/design/the-world-design-of-i-assassin-s-creed-syndicate-i-).
- **Preguntar a alguien del lugar:** en *Tsushima*, la gente de Sony en Japón dijo que [las rocas no parecían de allá](https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html).
- **Fechar lo chico:** el equipo quiso poner manzanos en una aldea y descubrió que [en Japón no se cultivaban hasta el siglo XIX](https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html).
- **Cuando no queda nada:** de la Bagdad del siglo IX no hay restos; para *Assassin's Creed Mirage* (2023), [una historiadora ayudó con el arte y la arquitectura islámica de la época](https://www.gamedeveloper.com/design/assassin-s-creed-mirage-s-consulting-historian-explains-why-authenticity-is-so-crucial-for-games).
- **Sin mezclar culturas:** en una charla de 2018, el desarrollador Osama Dorias criticó que los juegos muestren Medio Oriente como [un revoltijo de estéticas de distintas zonas, arrasado por la guerra](https://www.gamedeveloper.com/design/assassin-s-creed-mirage-s-consulting-historian-explains-why-authenticity-is-so-crucial-for-games).
- **Anotar de dónde salió cada dato** y marcar lo que se inventa (**deducción**).

## Piezas que se combinan y repetir sin que se note
Un **kit modular** arma edificios e interiores; [sirve menos para formas orgánicas](https://book.leveldesignbook.com/process/env-art). En *Skyrim* (2011), [dos artistas hicieron 7 kits y ocho diseñadores armaron con ellos más de 400 interiores](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design). El problema es el **cansancio visual** (*art fatigue*): con cien horas de juego se ve la misma roca una y otra vez. Lo que hizo ese equipo y lo que se puede sumar:
- Evitar copiar y pegar escenas; **mezclar kits** entre sí y sumar pocas piezas únicas (misma fuente).
- Separar el kit del habitante: una cripta no tiene por qué tener siempre los mismos enemigos (misma fuente).
- [Variar texturas, que es barato](https://book.leveldesignbook.com/process/blockout/metrics/modular), y girar, escalar y tapar uniones con una roca o un cajón (**deducción** salvo lo de las texturas).
- Cómo armar un kit y sus medidas: [el libro](https://book.leveldesignbook.com/process/blockout/metrics/modular) y [Hacer el arte](juegos/hacer-el-arte.md) › Piezas que se combinan.

## Fondos y capas en 2D
| Capa | Qué lleva | Cómo se separa |
|---|---|---|
| Primer plano | Ramas, columnas que pasan por delante | Oscuro o desenfocado, poco (**deducción**) |
| Plano de juego | Suelo, plataformas, enemigos | El mayor contraste |
| Medio | Edificios, árboles cercanos | Menos contraste |
| Fondo | Montañas, cielo | Pálido, hacia el color del aire |

- **Perspectiva aérea:** con la distancia [bajan el contraste y el detalle, y el color se apaga y se acerca al del cielo](https://en.wikipedia.org/wiki/Aerial_perspective); la pintura china y la romana ya la usaban.
- **Paralaje:** cada capa se mueve a su velocidad; cómo se hace en [Godot](https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html).
- **Separar por técnica:** *Cuphead* (2017) pintó [todos los fondos en acuarela](https://www.cgmagonline.com/interviews/cuphead-artist-producer-maja-moldenhauer-studio-mdhr-interview) y a los personajes los entintó a mano (**deducción:** así se distinguen).
- **Choque y dibujo son cosas distintas:** en la guía de *Trine*, [solo lo jugable sigue la forma exacta](https://wiki.frozenbyte.com/index.php/Level_Art:_Composition); alrededor se puede hacer orgánico.

## Lo que cuesta en la máquina
En una frase: cada objeto distinto que se dibuja cuesta, y se ahorra con **instancias** (dibujar muchas copias de una vez), agrupando, y no dibujando lo tapado, que en interiores es fácil y en campo abierto difícil ([el libro](https://book.leveldesignbook.com/process/env-art/optimization)); se mide antes de recortar. Cifras, en [Hacer el arte](juegos/hacer-el-arte.md) › Los límites.

## Qué cambia según estilo, género y equipo
| Caso | Qué pesa |
|---|---|
| Realista | Referencias, materiales, desgaste; lo más caro |
| Estilizado o pocos polígonos | Silueta, color y pocas piezas bien elegidas |
| 2D y pixel art | Capas, contraste, baldosas |
| Disparos rápidos en línea | Legibilidad primero; poco detalle que confunda ([el libro](https://book.leveldesignbook.com/process/env-art)) |
| Exploración y relato | El detalle cuenta; hay tiempo para mirar |
| Objetos ocultos o salas de escape | El desorden es el juego (misma página) |
| Una persona | Un tipo de lugar, un kit, pocas piezas estrella, recursos hechos ([gratis](juegos/arte.md)) |
| Equipo | Guía de estilo, nombres y revisión por tandas |

Lo de esta tabla sin enlace es **deducción**.

## El orden de trabajo
1. **Ficha del lugar** (**deducción**): dónde, clima, época, quién, qué pasó, qué se hace ahí.
2. **Referencias** y concepto (dibujos o una captura pintada encima, *paintover*, como [describe el libro](https://book.leveldesignbook.com/process/env-art)).
3. **Maqueta con cajas** ya probada jugando ([Niveles y mapas](juegos/niveles.md)).
4. **Lista de piezas** y kit, con medidas.
5. **Un rincón terminado**, con luz y suelo, como muestra para comparar.
6. **Pasadas** (vueltas de trabajo sobre todo el nivel): lo grande en todo el nivel, después lo mediano, después lo chico. [No terminar cada pieza al 100 % de a una](https://book.leveldesignbook.com/process/env-art): a veces al 50 % ya alcanza en contexto.
7. **Luz** (tema aparte) y **medir si anda fluido**.

## Qué sale mal
| Falla | Caso | Qué hacer |
|---|---|---|
| Lugar que se ve copiado | El [cansancio visual de *Skyrim*](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design) | Mezclar kits, piezas únicas |
| El adorno tapa el juego | [Detalle que vuelve ilegible el nivel](https://book.leveldesignbook.com/process/env-art) | Zonas tranquilas, contraste |
| Arte y choque que no coinciden | La guía de *Trine* pide [no tocar el choque sin hablar con quien diseñó](https://wiki.frozenbyte.com/index.php/Level_Art:_Composition) | Acordarlo y probar caminando |
| Escenario que no deja lugar al punto importante | Un puzle de *Trine* se corrió para [dar lugar a una cabeza de estatua](https://wiki.frozenbyte.com/index.php/Level_Art:_Composition) | Que arte y diseño decidan juntos |
| Dato de otra época o zona | Los manzanos y las rocas de *Tsushima* (se cambiaron o no entraron) | Revisor del lugar |
| Mezcla de culturas | La que criticó Dorias, arriba | Investigar una zona y una época |
| Demasiado detalle en un objeto | El aviso sobre *Dishonored 2*, arriba | Ver el objeto en su sitio |

## Cómo se comprueba
Quien no dibuja puede pedirlo y mirarlo (**deducción** sobre lo anterior):
1. **Captura sin color y en chico:** ¿se distingue el camino y lo importante?
2. **Recorrido a ciegas:** alguien cuenta qué lugar es, quién vivió y qué pasó, sin ayuda.
3. **Caminar contra todo:** puertas, escaleras, objetos que traban.
4. **Buscar repetidos:** recorrer anotando cada pieza reconocida dos veces.
5. **Lista de anacronismos** contra las referencias.
6. **Números** de la máquina objetivo, en el peor rincón.
7. **Sala de muestrario:** [todas las piezas juntas en una escena](https://book.leveldesignbook.com/process/env-art) para comparar paleta, silueta y detalle.

## En qué no están de acuerdo
- **¿La casa tradicional es sobre todo una respuesta al clima?** Vitruvio pedía [ajustar la casa al clima](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Vitruvius/6*.html) y así se la suele presentar; una revisión de estudios responde que [muchas veces el clima pesó menos que las costumbres y la cultura](https://www.mdpi.com/2075-5309/13/1/162). Para un juego (**deducción**): no alcanza con el mapa del clima, hay que saber cómo vivían.
- **¿Cuánto carga el entorno con la historia?** Carson sostiene que en un ambiente temático [el espacio físico hace buena parte del trabajo de contarla](https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry); una crítica en Electron Dance sostiene, en cambio, que [solo sugiere, que hasta juegos hechos de eso necesitaron voces y textos, y que un mundo de audios y cadáveres es un atajo](https://www.electrondance.com/the-beautiful-dead/) para no simular personajes.

## Temas que faltan
- **Terreno:** montañas, valles, ríos, costas, suelos y rocas, con su forma y cómo se modelan. Casos: una sierra, un delta, un desierto, una cueva de caliza.
- **Naturaleza:** vegetación por clima, estratos, sucesión y pasto. Casos: un bosque templado, una selva, una estepa, un fondo submarino.
- **Interiores:** distribución, escala y objetos con dueño. Casos: una casa, una nave, un taller, un palacio.
- **Arquitectura por época y cultura:** materiales y estructura. Casos: una aldea medieval, una casa japonesa, una ciudad islámica, una ciudad soviética, un lugar andino.
- **Pueblos y ciudades:** planos, barrios y calles. Casos: un puerto, una ciudad moderna de juego.
- **Desgaste y abandono:** por causa y por años. Casos: una pared con humedad, una fábrica abandonada.
- **Vestir y componer:** grande, mediano, chico y puntos que atraen la mirada. Casos: un antes y después de una sala.
- **Narrativa ambiental:** escenas que se deducen. Casos: un refugio saqueado.
- **Lugares inventados:** ciencia ficción y fantasía creíbles. Casos: una estación espacial, una ciudad sobre árboles.
- **Kits modulares:** rejilla, uniones y variantes. Casos: un kit de casas y uno de cuevas.
- **Repartir por reglas:** vegetación, rocas y basura. Casos: un bosque generado, medido.
- **Fondos en 2D:** capas, paralaje y perspectiva. Casos: un bosque de plataformas, una ciudad de noche.
- **Referencias de lugares y épocas:** dónde buscarlas y cómo verificarlas. Casos: una época sin fotos.
- **Terreno y entorno en juegos vistos desde arriba o isométricos.** Casos: un juego de estrategia, uno de granja.

## Lo que no sabemos
No encontramos medidas publicadas de densidad de objetos por metro ni cuánto detalle tolera un jugador antes de perderse. La geología y la ecología son de nivel divulgativo (parques, universidades y enciclopedias); el dato de la zona islámica y los climas sale de una revisión y de un trabajo universitario. Los casos de juegos salen en general de lo que cuentan sus equipos. No se investigaron a fondo la arquitectura de África, de América antes de la conquista ni del sur de Asia.

## Dónde buscar más
- El capítulo de arte de entorno de The Level Design Book: https://book.leveldesignbook.com/process/env-art
- Las páginas de geología del Servicio de Parques de EE. UU.: https://www.nps.gov/subjects/geology/index.htm
- La charla de los kits de *Skyrim*: https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design
