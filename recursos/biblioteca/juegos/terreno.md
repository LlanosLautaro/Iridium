# Diseñar y hacer el terreno de un juego

**Resumen:** el suelo de cualquier juego, en 3D o en 2D: qué hace (guiar, esconder, frenar, mostrar, contar), cómo se decide antes de modelar, qué delata una montaña, un río, una costa, un desierto o una cueva falsos, pendientes y senderos reales al lado de los juegos, cuánto se achica un lugar, las maneras de hacerlo, pintar el suelo, cerrar bordes, el suelo que cambia y cómo se comprueba. Antes de dar forma al piso de un nivel o un mapa. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** antes de esculpir o dibujar el suelo de un juego de cualquier género, y cuando se ve falso, no se entiende por dónde pasar, hay paredes invisibles o el mapa queda enorme y vacío.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. En cada dato se ve de quién es: **real** (ciencia u organismo), **equipo** (lo contó quien hizo el juego), **código** (leído en el programa publicado), **documentación** (del motor o la tienda), **manual** (The Level Design Book) y **Deducción** (nuestro, sin fuente). Los lugares enteros están en [Los entornos](juegos/entornos.md); generar relieve, ríos y pueblos, en [Generar un mundo](juegos/generar-mundos.md); el recorrido, en [Niveles y mapas](juegos/niveles.md) y [Diseñar un mapa](juegos/mapas.md); qué le pide cada género, en [Los mapas según el género](juegos/mapas-por-genero.md).

## En corto
- **El suelo es diseño antes que paisaje:** decide qué se ve, por dónde se va y cuánto se tarda.
- **Primero las medidas del que juega** (qué sube, qué salta, cuán rápido va); después, la forma.
- **Cada forma necesita una causa:** qué la levantó, qué la gasta y adónde va el agua.
- **El mapa es más chico que el lugar, a propósito.**
- **Lo que no se puede pasar tiene que parecer que no se puede.**
- **Maqueta lisa y probada antes del detalle:** mover una montaña después cuesta mucho.

## Palabras que se usan
| Palabra | Qué es |
|---|---|
| Relieve | Las subidas y bajadas del suelo |
| Pendiente | Cuánto sube: 45° es un metro arriba por cada metro adelante (100 %) |
| Motor | El programa con que se arma el juego (Godot, Unity, Unreal) |
| Mapa de alturas (*heightmap*) | Imagen en grises: cada punto dice a qué altura está el suelo |
| Vóxel | Un cubito de espacio; el suelo hecho de vóxeles se puede cavar |
| Textura | La imagen que da al suelo aspecto de pasto, barro o piedra |
| Mezcla de capas (*splatting*) | Repartir varias texturas con un mapa que dice cuánto de cada una hay en cada lugar |
| Proyección triplanar (*triplanar mapping*) | Poner la textura desde tres lados, para que no se estire en las paredes |
| Calcomanía (*decal*) | Mancha o huella que se pega encima del suelo |
| Baldosa (*tile*) | Cuadrado de dibujo que se repite para armar un suelo en 2D |
| Maqueta (*blockout*) | El nivel hecho con formas lisas, para probar antes de vestirlo |

## Qué hace el terreno
| Trabajo | Cómo lo hace | Ejemplo |
|---|---|---|
| **Guiar** | Un valle, una cresta o un sendero llevan sin carteles | Los senderos [siguen la forma del terreno y esquivan lo que cuesta](https://book.leveldesignbook.com/process/blockout/massing/landscape) (manual) |
| **Esconder** | Una loma tapa lo que hay detrás y deja descubrirlo | En *Breath of the Wild* (2017), las formas de triángulo (equipo, abajo) |
| **Frenar** | Pared, agua o pendiente que no se sube | En *StarCraft II*, desde abajo de una rampa no se puede atacar lo de arriba [sin tener vista](https://news.blizzard.com/en-us/article/4546768/game-guide-map-elements) (guía oficial) |
| **Mostrar** | Un mirador o un claro enseñan la meta | En *A Short Hike* (2019), de una sola persona, el juego es [subir a la cima de una montaña](https://blog.playstation.com/2021/08/05/crafting-a-tiny-open-world-a-look-behind-the-scenes-at-the-creation-of-a-short-hike/) (equipo) |
| **Contar** | El suelo muestra quién pasó, qué cayó, qué se abandonó | Un camino de piedra cuidada dice que alguien lo mantiene; uno blando se desdibuja ([manual](https://book.leveldesignbook.com/process/blockout/massing/landscape)) |

**El caso de *Breath of the Wild*,** según [una traducción hecha por un aficionado de las notas de prensa sobre la charla de Nintendo](https://gist.github.com/idbrii/e39fe96279aa1670319bfa521d907399) (CEDEC 2017, un congreso japonés): los triángulos (lomas, montañas) dan a elegir entre pasar por arriba o rodear, y tapan la vista para dar curiosidad. En tres tamaños: los grandes sirven de referencia a lo lejos, los medianos tapan y los chicos marcan el ritmo. Los rectángulos esconden del todo. **Deducción:** sirve igual en un juego chico: una loma que no deja ver el final vale más que diez detalles.

## Decidirlo antes de modelar
El [manual de diseño de niveles](https://book.leveldesignbook.com/process/blockout/massing/landscape) avisa que casi no hay teoría sobre diseñar paisajes y propone: dibujo del plano con etiquetas, maqueta, medir, y recién al final el detalle. Antes de la maqueta, contestar (**deducción**):

1. **¿Qué se hace sobre este suelo?** Caminar, pelear, correr en auto, sembrar, construir.
2. **¿Qué sube, salta, trepa o nada el personaje?** El manual pide [fijar esas medidas temprano](https://book.leveldesignbook.com/process/blockout/massing/landscape): con las herramientas de terreno cuesta agrandar, achicar o mudar partes después.
3. **¿Cuánto se tarda de punta a punta?** En minutos, no en kilómetros.
4. **¿Qué se ve desde el principio?** La meta, una referencia.
5. **¿Por qué existe esta forma?** Río, glaciar, volcán, mina, viento.

**Un truco de escala** (equipo): el director de *Breath of the Wild* puso sobre el prototipo un mapa de Kioto, su ciudad, [para que todos compartieran una idea de las distancias](https://www.gamesradar.com/breath-of-the-wild-map-started-life-as-a-scale-version-of-kyoto) (lo recoge la prensa de un video, no de una entrevista directa). **Deducción:** calcar un barrio conocido sobre el plano sirve a cualquiera.

## Las formas reales y lo que las delata
Cómo se forma cada una está en [Los entornos](juegos/entornos.md) › El terreno; acá va cómo se reconoce en un juego. La columna de lo falso es **deducción**.

| Forma | La seña que la hace creíble | Qué la delata como falsa |
|---|---|---|
| **Cordillera** | Es [una hilera larga y angosta](https://www.nps.gov/subjects/mountains/geology.htm) | Un anillo de picos iguales, o montañas sueltas en cualquier lado |
| **Valle** | El de glaciar tiene [paredes empinadas y fondo plano, en U](https://www.nps.gov/subjects/mountains/geology.htm) | Todos los valles iguales, o en U donde nunca hubo hielo |
| **Río** | A su lado hay un [llano que se inunda](https://www.nps.gov/subjects/geology/fluvial-landforms.htm) | Corre cuesta arriba o no tiene orillas. Las reglas: [Generar un mundo](juegos/generar-mundos.md) |
| **Costa** | Cambia con [las olas, las mareas, la arena y el fondo](https://www.nps.gov/subjects/geology/coastal-landforms.htm) | La misma playa en toda la isla |
| **Desierto de arena** | Las dunas suben suaves del lado del viento y caen del otro [hasta 34°](https://www.nps.gov/slbe/learn/nature/sand-dune-geology.htm) | Lomos simétricos, paredes de arena casi verticales |
| **Desierto de piedra** | [Mesetas de cima plana con un lado empinado, abanicos de piedras donde sale un arroyo de la montaña, y lagos secos muy llanos](https://www.nps.gov/subjects/geology/arid-landforms.htm) | Arena en todas partes, mesetas sin pie de escombros |
| **Cueva** | Las más comunes las [disuelve el agua en la roca](https://www.nps.gov/subjects/caves/park-resources.htm); hay también tubos de lava y huecos entre piedras caídas | Galerías de piso liso y techo redondo sin motivo |
| **Roca suelta** | Se apila hasta un [ángulo máximo](https://en.wikipedia.org/wiki/Angle_of_repose): arena seca unos 34°, grava partida unos 45° | Montones más empinados, una roca apoyada sobre el pasto sin hundirse |
| **Suelo** | Cambia con la roca, el agua y la pendiente ([Los entornos](juegos/entornos.md)); en el desierto puede ser [una costra de piedritas apretadas](https://www.nps.gov/subjects/geology/arid-landforms.htm) | El mismo color de tierra en la cima, el llano y la orilla |

**Lluvia y sombra de lluvia:** la ladera que recibe el viento húmedo se moja y la de atrás [queda seca](https://book.leveldesignbook.com/process/blockout/massing/landscape) (manual). **Deducción:** dos laderas pintadas distinto cuentan de dónde viene el viento.

**¿Cuánto mide un cerro?** No hay respuesta oficial: el servicio geológico de EE. UU. dice que [no hay definiciones oficiales de colina, montaña ni pico](https://www.usgs.gov/faqs/what-difference-between-mountain-hill-and-peak-lake-and-pond-or-river-and-creek). Un ejemplo real: la isla de Tsushima llega a [649 m en el monte Yatate](https://en.wikipedia.org/wiki/Tsushima_Island); cuánto miden sus montañas en *Ghost of Tsushima* no está publicado, y en general las alturas de los juegos no se publican. **Deducción:** importa más cuánto tarda en subirse y qué se ve desde arriba.

## Lo real al lado de los juegos
| Qué | En la realidad | En juegos | De dónde sale |
|---|---|---|---|
| **Pendiente que se camina** | Sendero accesible en silla de ruedas: hasta 5 % sin límite de largo; hasta 12 % (7°) [solo 3 m seguidos](https://www.access-board.gov/files/aba/guides/outdoor-guide.pdf) | El motor Source (*Half-Life 2*) deja pararse hasta [45,6°](https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/game/shared/gamemovement.cpp) (102 %); Unreal y Godot, 45° de fábrica ([Generar un mundo](juegos/generar-mundos.md)) | Norma de EE. UU.; código; documentación |
| **Camino de montaña** | El que menos cansa sube [entre 20 y 30 %](https://doi.org/10.1152/japplphysiol.01177.2001) (11 a 17°), medido con diez corredores en cinta | Sin cifra publicada | Estudio de laboratorio |
| **Subir en zigzag** | Según un modelo, pasados unos [14° conviene zigzaguear](https://pmc.ncbi.nlm.nih.gov/articles/PMC6762191/) en vez de ir derecho; la gente, probada, elige más derecho que lo ideal | Se sube derecho (**deducción**) | Dos estudios, uno de ellos teórico |
| **Escalón** | Escalera común en EE. UU.: [18 cm de alto](https://book.leveldesignbook.com/process/blockout/metrics) | Source sube sin saltar [18 unidades](https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/game/shared/movevars_shared.cpp): unos 46 cm si cada una es una pulgada | Manual; código |
| **Ancho de sendero** | Accesible: [91 cm libres como mínimo](https://www.access-board.gov/files/aba/guides/outdoor-guide.pdf) | El cuerpo en Unreal mide [60 cm de ancho](https://book.leveldesignbook.com/process/blockout/metrics); con cámara atrás conviene 2 a 3 m (**deducción**) | Norma; manual |
| **Altura de un cerro** | Sin definición oficial; en Tsushima, hasta 649 m | No publicada | Arriba |
| **Duna o montón suelto** | 34° la arena seca | Si se camina hasta 45°, el jugador trepa paredes de arena que no existen (**deducción**) | NPS; código |
| **Velocidad en ladera** | Una fórmula clásica da [5 km/h en llano y 6 en bajada suave](https://en.wikipedia.org/wiki/Tobler%27s_hiking_function) | Muchos juegos corren igual subiendo que bajando (**deducción**) | Enciclopedia |
| **Trepar** | De caminar a escalar hay [cinco clases](https://en.wikipedia.org/wiki/Yosemite_Decimal_System): sendero, ayudarse con las manos, trepada, escalada simple con cuerda a menudo, y escalada técnica | Un botón trepa casi todo, o nada (**deducción**) | Enciclopedia |

**Cómo leerlo:** el juego sube escalones y laderas mucho más fuertes que una persona, y está bien. **Deducción:** se nota falso cuando el dibujo promete otra cosa: un sendero a 40° que parece de paseo.

## La escala: cuánto se achica
Caminando a 5 km/h, 10 km son dos horas. Por eso casi nadie copia a tamaño real. Qué se achica y qué no: [Generar un mundo](juegos/generar-mundos.md) › Cuánto se achica.

| Juego | Tamaño del mapa | De dónde sale el dato |
|---|---|---|
| *Far Cry 5* (2018) | 100 km² | [Resumen de la charla del equipo](https://gdcvault.com/play/1025557/Procedural-World-Generation-of-Far) en el congreso GDC |
| *Enshrouded* (2024) | De 8 × 8 km a 10 × 10 km | [El equipo, en preguntas del público](https://enshrouded.com/de-DE/news/enshrouded-world-design-team-reddit-ama-recap): habían amontonado demasiado cerca del borde |
| *Kingdom Come: Deliverance* (2018) | 16 km² | [Entrevista al estudio](https://www.adventurecorner.de/articles/8334/interview-mit-warhorse-studios-zu-kingdom-come-deliverance-englische-version): sacaron «partes aburridas» y acercaron aldeas |
| *American Truck Simulator* | Escala 1:35, después 1:20 (75 % más de ruta fuera de las ciudades) | [El estudio](https://blog.scssoft.com/2016/06/the-rescale.html) (2016): la misma que su *Euro Truck Simulator 2* |
| *Ghost of Tsushima* (2020) | No publicado; la isla real mide [unos 709 km²](https://en.wikipedia.org/wiki/Tsushima_Island) | Según la prensa que habló con el equipo, [no copia la isla ladrillo por ladrillo](https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html) |

- **Se puede agrandar sin agrandar:** en *Ghost of Yōtei* (2025) el mapa mide [más o menos como el de *Tsushima*](https://automaton-media.com/en/news/ghost-of-yoteis-map-is-about-the-same-size-as-ghost-of-tsushimas-the-devs-didnt-want-to-compromise-on-density-for-a-larger-map/) y el equipo puso llanuras y cordilleras de fondo para que parezca mayor.
- **Las montañas estorban:** en *Tsushima*, llenar de montañas una isla montañosa [habría trabado el paso](https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html), y un llano de una sola hierba les salió memorable.
- **Cifras de comunidad:** circulan áreas medidas por jugadores de muchos juegos; no están acá porque no se pueden comprobar.

## Maneras de hacerlo
Amplía el cuadro corto de [Los entornos](juegos/entornos.md). Cuándo conviene y el cuidado son **deducción** salvo donde hay enlace.

| Manera | Conviene cuando | Cuidado | Quién |
|---|---|---|---|
| **A mano** (esculpir) | Área chica, o cada metro se juega | Lento de cambiar | *Enshrouded* parte de [un modelo base esculpido y después coloca a mano](https://enshrouded.com/de-DE/news/enshrouded-world-design-team-reddit-ama-recap) lo importante; lo menor lo sortea de una lista |
| **Curvas editables** (líneas que levantan lomas, cavan valles o aplanan) | Se va a cambiar mucho; equipo chico | Hay que tener o hacer la herramienta | *Alba* (2020, [según su artista de entornos, citada por el manual](https://book.leveldesignbook.com/process/blockout/massing/landscape)) |
| **Alturas reales** (satélite) | El lugar existe | Trae partes aburridas; hay que recortar | *Kingdom Come* |
| **Generado y retocado** | Área grande | Lo retocado a mano se pierde al volver a generar si no se protege | *Ghost Recon Wildlands*, [con 11 ecosistemas](https://80.lv/articles/landscape-and-material-pipeline-of-ghost-recon-wildlands/) |
| **Por piezas** (rocas y acantilados que se encastran) | Interiores, cuevas, estilo de pocos polígonos (las caras planas con que se arma un modelo) | Repetición | [Los entornos](juegos/entornos.md) › Piezas que se combinan |
| **Bloques o vóxeles** | El jugador cava o construye | Cuesta máquina; el aspecto es de bloques o redondeado | *Minecraft*, *Enshrouded* |
| **Baldosas en 2D** | Vista de lado o desde arriba | Cortes visibles entre baldosas | Casi todo el 2D |

- **Los dos caminos a la vez:** ningún equipo de estos genera y entrega; todos corrigen a mano (**deducción** sobre los casos).
- **Cómo generar** (pasos, herramienta para medir, datos gratis de alturas y el orden agua, pueblos, bosque): [Generar un mundo](juegos/generar-mundos.md).
- **El motor:** el mapa de alturas no permite cuevas ni salientes (una sola altura por punto); se suman piezas sueltas o vóxeles (**deducción**).

## Pintar el suelo y unir roca, pasto y camino
- **Reglas primero, pincel después.** En *Alba*: [arena solo en lo bajo; tierra encima y en lo muy plano; pasto en casi todo; roca donde es demasiado empinado](https://book.leveldesignbook.com/process/blockout/massing/landscape), y manchas pegadas a mano para senderos. Usaba cuatro capas (tierra, arcilla, pasto y arena) con proyección triplanar.
- **Más datos, mejor reparto:** *Ghost Recon Wildlands* pintó según [pendiente, altura, por dónde corre el agua, dónde se deposita y cuán curvo es el terreno](https://80.lv/articles/landscape-and-material-pipeline-of-ghost-recon-wildlands/), con cuatro texturas mezcladas al azar para que no se repitan, charcos cuando llueve y piedras que no caen sobre caminos ni campamentos.
- **Que se note quién está arriba:** mezclar dos texturas transparentando una sobre otra se ve falso. Con un dato de altura por textura, [la arena cae en las grietas y las piedras asoman limpias](https://www.gamedeveloper.com/programming/advanced-terrain-texture-splatting) (A. Mishkinis, una técnica, no una medida).
- **Las paredes estiran la textura:** la [proyección triplanar](https://catlikecoding.com/unity/tutorials/advanced-rendering/triplanar-mapping/) la aplica desde tres lados y lo evita; cuesta más.
- **Roca, pasto, camino** (**deducción**): el borde nunca es una línea recta; piedras chicas al pie de la grande, pasto que invade el sendero, tierra pisada en el medio y pasto alto a los costados.
- **No repetir materiales con otro sentido:** el manual pide [no usar la textura de un acantilado como suelo](https://book.leveldesignbook.com/process/blockout/massing/landscape): el jugador aprende qué es cada cosa.
- **Cerca y lejos** son dos trabajos: *Wildlands* hizo texturas distintas para el primer plano y para el horizonte, cuidando que coincidan.

## Por dónde se pasa y cómo se cierra un borde
**Leer el paso:** contraste entre suelo y pared y el mismo color o material para lo mismo (**deducción**), y ningún declive que [parezca trepable y no lo sea](https://book.leveldesignbook.com/process/blockout/massing/landscape) (el manual lo pone entre lo que hay que buscar al probar). La pintura en las paredes, en [Niveles y mapas](juegos/niveles.md) › En qué no están de acuerdo.

El cuadro es **deducción** salvo la fila de la pared invisible.

| Borde | Cómo se cierra sin pared invisible | Cuidado |
|---|---|---|
| Acantilado o ladera muy empinada | Caída o pared que claramente no se sube | Que ninguna grieta deje treparla |
| Mar, río ancho, lava | Se ve el otro lado pero no se llega | Si el personaje nada, hace falta corriente u otro motivo |
| Vegetación cerrada, escombros | Se ve densa a la altura del pecho | Un hueco que parece paso y no lo es, frustra |
| Peligro (frío, enemigos, cansancio) | Se puede ir, pero mata o devuelve | Avisar antes; no de golpe |
| Niebla o nube | El mundo se desvanece | Se siente truco si no tiene motivo |
| Pared invisible | Último recurso | La Wikipedia en inglés dice que las del todo invisibles [se citan como errores de diseño y se prefieren barreras visibles](https://en.wikipedia.org/wiki/Invisible_wall); también nombra los peligros como reemplazo |

**Los enemigos también leen el suelo.** En *Death Stranding* (2019), que se juega sobre todo caminando por piedras, el programador de la IA contó que los ladrones [rodean las rocas porque se les pone un «costo» alto, suben escalones hasta la rodilla y pueden tropezar](https://www.gamedeveloper.com/programming/in-i-death-stranding-i-navigating-the-world-was-harder-for-npcs-than-players) como el jugador. **Deducción:** probar el terreno también con quien no es el jugador.

## El suelo que cambia
Sin enlace, **deducción**.

| Cambio | Cómo se hace | Qué cuesta o limita |
|---|---|---|
| **Huellas en nieve o barro** | En *Batman: Arkham Origins* (2013) una cámara a la altura de los tobillos [mira desde abajo qué toca la nieve y lo anota en un mapa de alturas](https://www.slideshare.net/colinbb/gdc2014-deformable-snow-rendering-in-batman-arkham-origins), que se rellena de a poco | Solo donde está el jugador o se ve; el dibujo cambia, el piso que se pisa no (**deducción**) |
| **Cavar y construir** | Vóxeles o bloques | *Enshrouded* [hizo su propio motor, sobre todo para su mundo de vóxeles](https://mein-mmo.de/en/enshrouded-dcp-interview-antony-christoulakis,1475032), y el mundo es hecho a mano, no generado |
| **Senderos que se forman** | Se anota por dónde se pasa y se pinta tierra (**deducción**) | Decidir si quedan al guardar |
| **Cráteres y derrumbes** | Piezas preparadas que se cambian, o vóxeles | Que no cierre un paso obligatorio |

**Deducción:** preguntar primero si el cambio **se juega** (cambia por dónde se pasa) o **solo se ve**: lo primero pide guardar, avisar a la IA y probar mucho más.

## Qué cambia según el juego
| Caso | El suelo es… | Lo propio |
|---|---|---|
| **2D de lado** | Baldosas y pendientes | Las rampas complican el choque: [*Mega Man X* no permite que una rampa se corte a mitad de una baldosa](http://higherorderfun.com/blog/2012/05/20/the-guide-to-implementing-2d-platformers/) (guía que aclara que parte se dedujo del juego, no de su código) |
| **2D desde arriba o isométrico** (en diagonal) | Capas de baldosas | La altura se lee en pocos píxeles: bordes, sombra y escaleras claras (**deducción**). Godot [elige la baldosa de unión por las vecinas](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html) (documentación) |
| **Estrategia** | Un tablero que da ventajas | Altura, rampas y pasos estrechos son reglas ([*StarCraft II*](https://news.blizzard.com/en-us/article/4546768/game-guide-map-elements)); tienen que verse de un vistazo |
| **Granja y construcción** | Una cuadrícula que el jugador cambia | Terreno llano, bordes claros y saber qué casilla se toca (**deducción**); no encontramos un equipo que lo cuente |
| **Carreras** | El trazado | Algunos [escanean con láser la pista real, con sus grietas y ondulaciones](https://www.iracing.com/?p=8476) (lo dice *iRacing* de sí mismo, una publicidad) |
| **Celular** | Poco terreno y simple | En Unity, subir el *Pixel Error* [simplifica el relieve y lo aligera](https://docs.unity3d.com/Manual/terrain-OtherSettings.html) (documentación) |
| **Realidad virtual** | El piso mueve el estómago | Meta pide [llano; evitar rampas y escaleras, y si hay que subir, rampa suave antes que escalones](https://developers.meta.com/horizon/design/locomotion-virtual-environments/) |

## Juegos comparados por cómo hicieron el suelo
La última columna es **deducción**.

| Juego | Cómo | Qué enseña |
|---|---|---|
| *Breath of the Wild* | Lomas en tres tamaños que tapan y muestran | Diseñar la vista |
| *Kingdom Come* | Satélite de Bohemia, recortado | Lo real se edita |
| *Ghost Recon Wildlands* | Generado por reglas, en París [nunca más de 15 artistas de niveles](https://80.lv/articles/procedural-technology-in-ghost-recon-wildlands/) (hubo equipos en otras ciudades) | Bloquear lo generado antes de tocarlo |
| *Far Cry 5* | Herramientas que arman [agua dulce, acantilados y vegetación](https://blog.playstation.com/2018/03/22/the-procedural-world-generation-of-far-cry-5/), con ajuste a mano en los lugares chicos | Todo sale de la montaña y el agua |
| *Enshrouded* | Vóxeles, base esculpida y lugares a mano | Cavar obliga a otra técnica |
| *Alba* | Curvas y pintura por reglas, estudio chico | Se puede sin satélite ni ejército |
| *A Short Hike* | Una sola montaña, hecho por una persona salvo la música | Un buen suelo chico alcanza |
| *American Truck Simulator* | Territorio real a escala 1:20 | La escala se puede cambiar, pero cuesta meses |

## Lo que cuesta y qué puede una persona sola
- **Generar biomas solos** (zonas que se visten por reglas) es [cosa de equipos y proyectos grandes](https://book.leveldesignbook.com/process/blockout/massing/landscape), según el manual.
- **Para una persona** (**deducción**): un mapa de minutos, mapa de alturas o baldosas, cuatro texturas como máximo, rocas de una misma familia repetidas y giradas, y los bordes resueltos con una sola idea (isla, valle).
- **El rendimiento:** se mide en la máquina destino; cómo, en [Gráficos y rendimiento](juegos/graficos.md).

## En qué orden se hace
Propuesta nuestra (**deducción**) con los pasos del manual donde se nombra.

1. **Ficha:** qué se hace encima, medidas del personaje, minutos de punta a punta, causa de cada forma.
2. **Plano** a mano: llano, altura, agua, meta, bordes.
3. **Maqueta lisa**, con el manual: [subir y bajar masas, suavizar, y primero lo grande](https://book.leveldesignbook.com/process/blockout/massing/landscape); para una pendiente, escalones que después se alisan. Sin pinceles de erosión todavía: no diseñan el nivel.
4. **Caminar y medir** cada recorrido.
5. **Cambiar** sin miedo, y repetir 3 y 4.
6. **Agua y caminos**, después pintar por reglas y colocar rocas.
7. **A mano** lo que se mira de cerca, protegido del generador.
8. **Probar** con alguien que no lo conoce.

## Qué sale mal
**Deducción** salvo donde se cita.

| Falla | Cómo se nota | Qué hacer |
|---|---|---|
| Ruido (números al azar suavizados) sin causa | Lomas iguales, pozos sin salida | Dejar que el agua lo gaste ([Generar un mundo](juegos/generar-mundos.md)) |
| Ladera que engaña | Se intenta trepar y resbala, o se trepa lo que no iba | Un ángulo y un color por cada cosa |
| Jugador atrapado | Grietas entre rocas, pozos | Buscarlos a propósito (el manual lo pide) |
| Mapa enorme y vacío | Minutos sin nada | Achicar el vacío |
| Textura que se repite o se estira | Se ve el patrón desde lejos, paredes rayadas | Mezclar, variar, triplanar |
| Pared invisible | El jugador choca contra el aire | Barrera visible |
| Se pierde lo hecho a mano | Volver a generar lo borra | Protegerlo antes |

## Cómo se comprueba
Sin saber dibujar, pedirle a la IA y mirar (**deducción** sobre lo anterior):
1. **Captura sin textura:** ¿se entiende dónde está lo alto y por dónde se va?
2. **Mapa de pendientes** pintado en rojo sobre lo que no se sube ([Generar un mundo](juegos/generar-mundos.md) tiene la herramienta).
3. **Recorrido a ciegas:** alguien camina sin ayuda y dice adónde quería ir.
4. **Contra el borde:** recorrer todo el perímetro intentando salir.
5. **Cronómetro** de cada trayecto.
6. **Vista desde los ojos del jugador,** no solo desde arriba.

## En qué no están de acuerdo
- **¿Maqueta lisa primero?** El manual la pide; el equipo de *Firewatch* la descartó porque [caminar dos minutos por una maqueta gris habría sido aburridísimo](https://www.pcgamesn.com/firewatch/there-was-a-lot-of-copy-pasting-jane-ng-talks-creating-firewatchs-wyoming-wilderness) y armó antes una porción terminada (un paseo en 3D, donde mirar es el juego).
- **¿El camino ideal es el que se usa?** El modelo de energía dice que zigzaguear desde 14°; el estudio con personas encontró que [eligen más derecho](https://pmc.ncbi.nlm.nih.gov/articles/PMC6762191/). **Deducción:** un sendero de juego puede ser más directo que el ideal.

## Temas que faltan
- **Formas concretas,** con referencias y cómo se esculpen. Casos: una sierra, un delta, un desierto de dunas, una cueva de caliza, un volcán, un fiordo.
- **Fondo submarino y nieve.** Casos: un arrecife, un glaciar transitable.
- **Pintado y materiales del suelo** a fondo. Casos: un sendero sobre roca y pasto.
- **Baldosas y pendientes en 2D.** Casos: un juego de plataformas y uno de granja.
- **Terreno de estrategia y carreras.** Casos: un mapa con tres alturas, un circuito.
- **Suelo que se cava y se construye.** Casos: vóxeles, bloques.
- **Huellas y deformación.** Casos: nieve, barro.

## Lo que no sabemos
No encontramos cifras publicadas de altura de montañas ni de ancho de senderos en juegos, ni un equipo de granja o de celular que cuente cómo hizo el suelo. Lo de *Breath of the Wild* llega por traducciones y prensa; los senderos accesibles son una norma, no lo que camina una persona sana; los casos de equipos grandes pesan más que los chicos. El porcentaje de camino que menos cansa sale de corredores en cinta.

## Dónde buscar más
- El capítulo de paisaje del manual: https://book.leveldesignbook.com/process/blockout/massing/landscape
- Geología para mirar formas reales: https://www.nps.gov/subjects/geology/index.htm
- Las capas de *Ghost Recon Wildlands*: https://80.lv/articles/landscape-and-material-pipeline-of-ghost-recon-wildlands/
