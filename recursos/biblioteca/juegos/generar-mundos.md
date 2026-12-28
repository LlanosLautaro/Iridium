# Generar un mundo: montañas, ríos, bosques y ciudades según la época

**Resumen:** que un paisaje se crea: en qué orden se genera, montañas gastadas por el agua, ríos que bajan y se juntan, bosques con manchas y claros, dónde nace un pueblo y qué cambia con la época (romana, medieval, del tren, del auto, soviética, abandonada), alturas reales gratis, qué trae Unreal 5 y qué cambia en Godot, y una herramienta (`juegos/generar-mundos/relieve.py`) que crea un relieve, lo mide, lo dibuja y traza caminos. Antes de hacer el terreno y al sumar ríos, bosques, caminos o pueblos. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** antes de hacer el terreno de un juego a cielo abierto, al sumar ríos, bosques, caminos o pueblos, al fijar la época en que pasa, y cuando el paisaje parece ruido, los ríos no van a ningún lado o los pueblos parecen tirados al azar.
**Fuente:** propia, una investigación (T-361), con el enlace de cada dato al lado, en nuestras palabras. La herramienta se probó con relieves de medidas conocidas. Nada de esto se probó dentro de un motor
**Revisada:** 2026-12-27

Es una parte de `juegos/mundos.md`, la página general.

Qué tiene que tener un mapa para que se juegue bien (ritmo, señas, bordes, combate) está en `juegos/mapas.md`: se lee antes. El mapa que cambia en cada partida, las casas por piezas y qué se encuentra, en `juegos/mundo.md`. De dónde salen árboles y rocas gratis, en `juegos/arte.md`. Esto es cómo se arma un paisaje que se cree.

## En corto
1. **Cada cosa sale de la anterior:** la tierra lleva el agua, el agua decide el bosque y el lugar de los pueblos, los pueblos piden caminos. Al revés se nota.
2. **El ruido solo no es un paisaje:** hace pozos sin salida. Hay que dejar que el agua lo gaste.
3. **Los ríos bajan siempre, se juntan y se ensanchan.** Es lo que cualquiera nota si está mal.
4. **Un bosque son manchas, bordes y claros,** no árboles repartidos parejo.
5. **La época se ve en tres cosas:** qué pendiente aguanta el camino, a cuánto queda el próximo pueblo y qué forma tiene la calle.
6. **Las casas van a tamaño real; lo que se achica es el vacío** entre ellas.
7. **Se genera la base y se corrige a mano lo que importa,** y lo tocado a mano se protege.

**Cuánto confiar en cada regla:** **[O]** documentación o texto oficial, leído · **[P]** un estudio, un artículo o una enciclopedia, leído · **[B]** solo el resumen del buscador, sin abrir la página · **[M]** medido con la herramienta de esta guía · **[C]** cuenta hecha para esta guía · **[D]** deducción, sin fuente: un punto de partida para probar.

## El orden
| Paso | Qué se hace | No se sigue hasta que |
|---|---|---|
| 1 | Una frase: qué región, qué clima, qué época y qué pasó ahí (› 1) | está en `juego.md`, y el usuario la eligió |
| 2 | Un boceto con las sierras, los llanos, el agua y lo que el juego necesita | sirve para jugar (`juegos/mapas.md` › 1) |
| 3 | El relieve, gastado por el agua (› 2) | no quedan pozos sin querer y se camina |
| 4 | Ríos y lagos (› 3) | cada río baja hasta un lago, el mar o el borde |
| 5 | Pueblos, y después los caminos que los unen (› 5 y 6) | cada pueblo dice por qué está ahí |
| 6 | Campos y bosque, en lo que queda (› 4) | se ven claros, bordes y edades |
| 7 | El paso del tiempo: lo viejo debajo de lo nuevo, lo abandonado (› 7) | cada lugar tiene al menos dos épocas |
| 8 | A mano: los lugares que se miran de cerca | protegido, y se puede generar otra vez sin perderlo |

El paso 6 va después de los pueblos porque la gente corta el bosque; en un lugar sin gente, va antes [D].

## 1. De qué región hablamos
**Copiar una región de verdad ahorra la mitad de las decisiones** [D]. Kingdom Come partió de datos de satélite de Bohemia, con ríos y cerros donde están [[P]](https://news.xbox.com/en-us/2018/02/12/kingdom-come-deliverance-welcome-to-bohemia/). Después sacaron «las partes aburridas» y acercaron los pueblos para llenar 16 km² [[P]](https://www.adventurecorner.de/articles/8334/interview-mit-warhorse-studios-zu-kingdom-come-deliverance-englische-version).

- **Buscar diez fotos y un mapa del lugar** antes de generar nada, y escribir qué se repite: la forma de los cerros, el color de la tierra, qué árbol manda, de qué son los techos [D].
- **En Ghost Recon Wildlands**, con 11 ambientes, nada quedó al azar: cada río y cada montaña están por algo [[P]](https://80.lv/articles/procedural-technology-in-ghost-recon-wildlands/).

### Alturas reales, gratis
| De dónde | Qué da | Qué pide |
|---|---|---|
| **Copernicus GLO-30** | casi todo el mundo, un punto cada 30 m | deja copiar, modificar y distribuir, gratis; hay que poner el aviso de autoría y el de responsabilidad que trae [[O]](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf) |
| **USGS, The National Map** | Estados Unidos | dominio público; piden que se los nombre [[O]](https://www.usgs.gov/faqs/what-are-terms-uselicensing-map-services-and-data-national-map) |

- **Con un punto cada 30 m faltan** zanjas, barrancos y orillas: se agregan [D].
- **Copernicus mide la superficie** y no el suelo [[O]](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf): los bosques y las ciudades salen como lomas. Se eligen zonas peladas o se suavizan [D].

## 2. El relieve
**El ruido calcula cada punto sin mirar a los demás:** no puede hacer un río que baje de la cima al mar [[P]](https://www.redblobgames.com/maps/terrain-from-noise/). En seis relieves de puro ruido de 4 km de lado salieron de 42 a 86 pozos sin salida, entre el 10 y el 18 % del mapa. Tres gastados por el agua: ninguno [M].

**La receta** [[P]](https://www.cs.purdue.edu/homes/bbenes/papers/Cordonier16CGF.pdf): se dibuja dónde sube la tierra; el agua gasta más donde junta más y donde hay más pendiente (la raíz del área que junta, por la pendiente); se repite hasta que casi no cambia. Los valles salen solos, ramificados. Es la orden `crear` de la herramienta (› 8).

1. **Lo grande primero:** dónde hay sierra, dónde llano, para dónde baja todo. Pocas zonas altas y mucho bajo [D].
2. **El agua,** con la receta.
3. **Lo suelto se cae.** La arena seca aguanta 34 grados; el granito, de 35 a 40; la tierra, de 30 a 45 [[P]](https://en.wikipedia.org/wiki/Angle_of_repose). Lo más empinado es roca a la vista, y al pie junta piedras [D].
4. **El detalle fino al final** y chico: vuelve a hacer pozos. Se mide otra vez [D].

**Que se note el tipo de lugar** [D]:
| | Cómo se reconoce |
|---|---|
| Sierra joven | crestas filosas, valles en V, ríos rectos y rápidos |
| Sierra vieja | lomas redondas, valles anchos |
| Glaciar | valles en U con paredes, lagos largos |
| Llano de río | casi plano, el río da vueltas, barrancas bajas, lagunas en curva |
| Costa | acantilado donde la sierra toca el mar; playa y barra donde llega un río |

**Que se pueda jugar:**
- **La pendiente que se sube a pie es de 45 grados** si nadie la cambia, en Unreal [[O]](https://dev.epicgames.com/documentation/unreal-engine/walkable-slope-in-unreal-engine) y en Godot [[O]](https://docs.godotengine.org/en/stable/classes/class_characterbody3d.html). En la vida, una ladera de 35 ya se trepa con las manos: bajarlo queda más creíble [D].
- **Los pueblos piden llano.** Si la herramienta dice que hay menos del 5 %, no va a entrar ninguno sin aplanar a mano [D].
- **Siempre en 16 bits.** Con 400 m de altura son escalones de 6 mm; con 8 bits, de un metro y medio, y se ven terrazas [C].

## 3. Ríos, lagos y costa
- **Bajan, siempre.** Los arroyos se juntan y casi todo termina en el mar; si alrededor todo es más alto, se hace un lago [[O]](https://www.usgs.gov/special-topic/water-science-school/science/rivers-streams-and-creeks).
- **Se juntan; separarse es la excepción** [D]: pasa en deltas y en ríos trenzados o con muchas vueltas [[P]](https://en.wikipedia.org/wiki/River_bifurcation). Un lago tiene muchas entradas y una salida, por el borde más bajo [D].
- **Pocos ríos grandes y muchos arroyos.** En una red generada con reglas de hidrología, más de tres de cada cuatro tramos eran de los más chicos [[P]](https://www.cs.purdue.edu/homes/bbenes/papers/Genevaux13ToG.pdf). Un mapa con un solo río gordo y nada más se ve pelado.
- **El ancho crece con la raíz del agua que lleva** [[B]](https://www.usgs.gov/publications/hydraulic-geometry-stream-channels-and-some-physiographic-implications): con cuatro veces más tierra detrás, el doble de ancho [C]. Se ensancha **después** de cada unión, no de a poco en cualquier lado.
- **Las vueltas miden entre 7 y 12 veces el ancho** [[B]](https://pubs.usgs.gov/publication/pp282B). Un río de 10 m gira cada 70 a 120. En la sierra casi no da vueltas; en el llano, muchas [D].
- **La orilla de afuera de la curva es alta y honda; la de adentro, playa** [D]. Es barato y da vida a cualquier río.
- **La cascada necesita un motivo:** un escalón de roca dura o un valle lateral colgado [D].
- **Para el juego:** un río hondo separa y un vado junta. Dónde se cruza es una decisión del mapa (`juegos/mapas.md` › Los patrones que se repiten), y suele ser donde nace un pueblo (› 5).

## 4. El bosque
**Dónde crece qué.** En Far Cry 5 las especies compiten por el suelo: pasto en las lomas expuestas, pinos en los valles, y bosque más cerrado en la ladera norte, donde queda más humedad [[P]](https://blog.playstation.com/2018/03/22/the-procedural-world-generation-of-far-cry-5/). En el hemisferio sur, la ladera húmeda es la sur.

| Se mira | Qué cambia |
|---|---|
| **Altura** | arriba hay un límite sin árboles: unos 2200 m en los Alpes suizos, 650 en el norte de Suecia [[P]](https://en.wikipedia.org/wiki/Tree_line). Antes de cortarse, los árboles se achican [D] |
| **Agua cerca** | alisos, fresnos, sauces y olmos en la orilla, en Europa central [[P]](https://en.wikipedia.org/wiki/Riparian_zone) |
| **Sol** | la ladera a la sombra, más húmeda y cerrada |
| **Pendiente** | desde unos 35 grados, matas y roca [D] |
| **Gente** | cerca del pueblo no queda leña en el piso ni árbol viejo [D] |

**Cómo se reparte:**
1. **Manchas primero, árboles después.** Horizon Zero Dawn pinta mapas de cuánta vegetación va en cada lugar y separa los árboles del borde de los de adentro; camino, agua y objetos ya puestos la apartan [[O]](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf).
2. **De lo grande a lo chico:** en The Witcher 3, los árboles grandes, los chicos, y al final helechos y pasto [[P]](https://80.lv/articles/world-building-of-witcher-3).
3. **Al azar, pero ninguno pegado a otro:** se sortea y se descarta el que cae demasiado cerca [[P]](https://en.wikipedia.org/wiki/Supersampling#Poisson_disk). Sin grilla, y todo un poco imperfecto [[P]](https://80.lv/articles/world-building-of-witcher-3).
4. **El borde es lo más tupido:** ahí llega la luz. Matas afuera, ramas hasta el piso; adentro, troncos pelados y se camina mejor [D].
5. **Cortarlo** con claros, desniveles o agua [[P]](https://80.lv/articles/world-building-of-witcher-3).

**Qué cuenta la edad del bosque:**
| | Cómo se ve |
|---|---|
| **Viejo** | árboles enormes y muertos en pie, varias alturas de copa, claros, troncos caídos, piso con pozos y montículos [[P]](https://en.wikipedia.org/wiki/Old-growth_forest) |
| **Plantado** | una sola especie y edad, en hileras [D] |
| **Trabajado, de antes** | troncos cortados al ras que rebrotan en varas, cada 7 a 25 años según la especie, con algún árbol grande suelto [[P]](https://en.wikipedia.org/wiki/Coppicing) |
| **Que vuelve** | pinos y abedules jóvenes sobre lo que era campo. En la zona de Chernóbil el bosque pasó del 41 al 59 % entre 1986 y 2020 [[B]](https://pure.iiasa.ac.at/id/eprint/17351/1/forests-12-01024.pdf) |

**Que se vea lejos y se pueda pelear:** un bosque parejo tapa todo y pierde al jugador. Se controla a cuántos metros se ve parado y agachado, y se abren claros donde no se ve nada [D].

## 5. Dónde va un pueblo, y por qué
Nadie funda un pueblo en cualquier lado. **Cada uno lleva su motivo escrito**, y el lugar lo muestra [[B]](https://savemyexams.com/igcse/geography/cie/20/revision-notes/1-population-and-settlement/1-5-settlements-and-service-provision/1-5-2-factors-for-site-growth-and-function-of-settlements):

| Motivo | Dónde queda | Qué se ve en el centro [D] |
|---|---|---|
| Agua | al pie del cerro, en las vertientes | la fuente, el lavadero |
| Cruce | en el vado o el puente más bajo del río | el puente, la posada |
| Lugar seco | una loma en medio del bañado | casas apretadas arriba, nada abajo |
| Defensa | una curva del río, un cerro con vista | el castillo o la torre |
| Cruce de caminos | donde se juntan los valles | la plaza del mercado |
| Trabajo | la mina, el puerto, la estación | lo que le dio trabajo |

**Para generarlo:** se le da un puntaje a cada punto (llano, agua cerca pero sin inundarse, cruce, reparo del viento) y se pone el mejor; el siguiente, lejos del anterior según la época (› 6). La ladera al sol gana, y es la contraria a la del bosque cerrado [D].

**La ciudad grande está donde se juntan varios motivos.** Alrededor, aldeas y campos: una ciudad sola en la nada no come [D].

## 6. Qué cambia con la época
| Época | El próximo pueblo | La forma | Caminos |
|---|---|---|---|
| **Romana** | paradas cada 25 a 30 km [[P]](https://en.wikipedia.org/wiki/Roman_roads) | cuadrícula con dos calles principales; todavía se nota en ciudades como Turín [[P]](https://en.wikipedia.org/wiki/City_block) | rectos, de unos 3,5 m; hasta 10 o 12 % de pendiente, dato que la enciclopedia da sin fuente [[P]](https://en.wikipedia.org/wiki/Roman_roads) |
| **Medieval europea** | mercados: un jurista inglés del siglo XIII pedía 6⅔ millas entre ellos, unos 11 km: un tercio de un día de viaje; no está claro que se cumpliera [[B]](https://www.cambridge.org/core/journals/legal-studies/article/markets-and-the-common-law/35EF471AF8D76D15347ADD043243EEC6). Aldeas en el medio | calles que siguen el terreno; lotes angostos y muy largos, la casa adelante. En Burford, 7,5 m por 110 a 140 [[B]](https://ihr-archive.github.io/vch-explore/items/reconstructing-medieval-towns.html) | huellas de barro por donde menos cuesta [D] |
| **Colonial española** | — | plaza, doce calles rectas que salen de ella y cuadrícula; en lugar alto y sano, con agua y leña cerca y lejos de bañados [[P]](https://en.wikipedia.org/wiki/Laws_of_the_Indies) | — |
| **Del tren** (desde 1850, llanuras de Norteamérica) | uno cada 16 km, lo que rinde un carro de trigo en el día | una T: la vía arriba, la calle principal que sale de la estación; silo, maderera, y el banco como único edificio de ladrillo [[P]](https://plainshumanities.unl.edu/encyclopedia/doc/egp.ct.050.html) | la vía casi plana: 1 en 660 en una línea inglesa famosa [[P]](https://en.wikipedia.org/wiki/Grade_(slope)). Corta y rellena antes que subir [D] |
| **Del tranvía** (1890 a 1920) | barrio pegado a la ciudad | calles rectas, lotes de 9 a 12 m de frente, a 5 o 10 minutos a pie de la línea [[P]](https://en.wikipedia.org/wiki/Streetcar_suburb) | adoquín y cables [D] |
| **Del auto** (desde 1950) | no importa: todo a un rato de auto [D] | calles curvas y cortadas, sin cuadrícula [[P]](https://transportgeography.org/contents/chapter8/transportation-urban-form/street-network-types/); garajes, playas, galpones en la ruta [D] | en las autopistas de Estados Unidos, hasta 6 % en montaña [[P]](https://en.wikipedia.org/wiki/Grade_(slope)) |
| **Soviética** | barrios de 10 a 60 hectáreas entre avenidas | bloques de pisos entre verde; servicios a menos de 500 m, entradas cada 300 o menos [[P]](https://en.wikipedia.org/wiki/Microdistrict) | avenidas anchas afuera, sendas adentro [D] |

- **La época es también la región.** Antes de aplicar una fila a otro país, buscar un mapa viejo de un pueblo de ese lugar [D].
- **Los campos también tienen época:** en Inglaterra, parcelas de una décima de hectárea en la prehistoria; cercos vivos en la Edad Media y muchos más en los siglos XVIII y XIX; más de la mitad desapareció desde 1950 [[P]](https://en.wikipedia.org/wiki/Hedgerow). Un campo enorme sin cercos es moderno [D].
- **Lo que delata un error de época** es lo chico: el alambrado, el poste de luz, el asfalto, el pino en hilera, el techo de chapa [D].

### Los caminos
**Se calcula el más barato, no el más corto.** Cuestan la pendiente, las curvas, el agua y el bosque; demasiada pendiente o agua muy honda, imposible [[P]](https://perso.liris.cnrs.fr/eric.galin/Articles/2010-roads.pdf).

**El mismo relieve, dos viajes de unos 4 km, con 250 m entre lo más bajo y lo más alto** [M]:
| Pendiente máxima | Largo contra la línea recta | Se parece a |
|---|---|---|
| 3 % | no hay camino sin obras | tren |
| 6 % | un 44 a 47 % más | autopista |
| 8 % | un 24 a 37 % más | ruta |
| 12 % | un 15 a 19 % más | calzada romana |
| 20 % | un 8 % más | sendero de mulas |

Con solo cambiar ese número, el mismo valle tiene un camino de otra época.

1. **Primero los que unen lo grande,** después los medianos y al final los chicos, que aprovechan los que ya están; dos que corren pegados se juntan en uno [[P]](https://www.cs.purdue.edu/homes/bbenes/papers/Galin11CGF.pdf).
2. **El terreno se corta y se rellena** debajo del camino. Uno apoyado encima flota de un lado [D].
3. **Los puentes, donde el río es angosto y las orillas firmes** [D].
4. **Los viejos no se borran:** la huella vieja queda al lado de la ruta nueva [D].

### El pueblo por dentro
Camino, calles, manzanas, lotes, casas: en ese orden. Una manera conocida corta la manzana por sus lados largos hasta el tamaño del lote y descarta el que no da a la calle [[P]](https://phiresky.github.io/procedural-cities/presentation.html).
- **El tamaño del lote es la época.** Los números están en la tabla de arriba.
- **Más apretado en el centro, más suelto en la orilla,** y la última casa mira al campo, no a una pared invisible [D].
- **Un generador conocido de 2001 daba ciudades que parecían todas centro de Manhattan,** porque no distinguía para qué era cada edificio [[B]](https://history.siggraph.org/?p=116923). Decidir el uso de cada lote antes que su casa.
- **Lo que importa, a mano, y el pueblo alrededor:** en Ghost Recon Wildlands el lugar del jefe se armó a mano y el pueblo se generó en torno a él [[P]](https://80.lv/articles/procedural-technology-in-ghost-recon-wildlands/).

### Cuánto se achica
Con distancias reales, 11 km son más de dos horas a pie [C]. Se achica **el vacío**, no las casas, las puertas ni las calles [D]:
- cuánto se tarda entre lugares se decide primero en minutos (`juegos/mapas.md` › Densidad de lugares);
- una loma o una curva entre dos pueblos los aleja más que un kilómetro de llano;
- los campos y el bosque de cada pueblo se ven, aunque sean un décimo de lo real.

## 7. El tiempo encima
Un lugar con una sola época parece un decorado [D].
- **Capas:** el puente de piedra que quedó angosto, la vía sin tren, la iglesia vieja con el supermercado al lado. Los bordes de los lotes casi no cambian en siglos [[B]](https://ihr-archive.github.io/vch-explore/items/reconstructing-medieval-towns.html): la calle torcida sobrevive a sus casas.
- **Lo abandonado, por años** [D]:

| Años | Qué se ve |
|---|---|
| 1 | pasto alto, hojas, vidrios sucios, canaletas tapadas |
| 5 | matas en el camino, techos con goteras, arbolitos en el campo |
| 20 | árboles en el patio y en las grietas, techos de madera hundidos, el campo es un bosque joven |
| 50 | paredes sueltas entre árboles, la calle se adivina por la hilera |

- **Lo que cayó primero** es lo que no se mantiene: techos y canaletas antes que paredes, caminos de tierra antes que asfalto [D].
- **La naturaleza vuelve desde el borde y desde el agua,** no pareja [D].

## 8. La herramienta: que la IA mida y mire
Está en `juegos/generar-mundos/relieve.py`: se copia a las herramientas del proyecto y corre en la PC (Python, `numpy` y `pillow`). Lee un PNG de grises de 16 bits o un `.r16` cuadrado, los mismos que toman los motores.

| Orden | Qué hace |
|---|---|
| `crear SALIDA.png` | un relieve de partida con valles que desaguan. De 505 puntos de lado, menos de medio minuto. `--solo-ruido`, para comparar |
| `medir ALTURAS` | pendientes, cuánto llano hay, cuánto se camina de corrido, los pozos sin salida y si las alturas vienen en escalones |
| `mirar ALTURAS SALIDA.png` | una imagen con luz de costado: los ríos en celeste, el agua estancada en azul, lo que no se sube en rojo |
| `camino ALTURAS SALIDA.png --de X,Y --a X,Y` | el camino más barato sin pasar una `--pendiente` |

- **`--celda` y `--alto` mandan:** los metros por punto y entre lo más bajo y lo más alto. Mal puestos, todas las pendientes mienten.
- **Lo que no hace:** `crear` da una base, no un paisaje terminado: no hace lagos, glaciares ni costa. `camino` no cava ni pone puentes, no castiga las curvas (en lo empinado hace zigzags chicos que hay que suavizar) y su largo sale hasta un 12 % de más, porque avanza de punto en punto [M].
- **Un pozo puede ser un lago a propósito.** Que cada uno de los que marca tenga su motivo.

## 9. Generar sin perder lo hecho a mano
- **La misma semilla da siempre lo mismo,** y cambiar un rincón no mueve el resto: es lo que pedían en Horizon [[O]](https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf). Una semilla por zona y por capa, no una para todo [D].
- **Lo hecho a mano y lo generado se llevan mal:** se traba lo generado antes de tocarlo, o se marca una zona a mano y se genera alrededor [[P]](https://80.lv/articles/procedural-technology-in-ghost-recon-wildlands/).
- **Una herramienta por tarea** [[P]](https://80.lv/articles/procedural-technology-in-ghost-recon-wildlands/): ríos, caminos, bosque, cada una se corre sola, en el orden de arriba.
- **Los mapas de apoyo se guardan:** pendiente, agua que junta, distancia al río y al camino. Los usan el bosque, el color del suelo y el sonido [D].

## 10. Unreal 5 y Godot
**Unreal** (documentación de la 5.9):
| Para | Se usa | A tener en cuenta |
|---|---|---|
| El terreno | **Landscape**, con PNG o r16 de 16 bits | medidas recomendadas: 505, 1009, 2017, 4033 u 8129 puntos de lado. La escala Z es la altura total en centímetros por 1/512 [[O]](https://dev.epicgames.com/documentation/unreal-engine/landscape-technical-guide-in-unreal-engine): 400 m son 78,125 [C] |
| Ríos y lagos | plugin **Water**: el río es una curva que cava el terreno, con ancho y hondura en cada punto [[O]](https://dev.epicgames.com/documentation/unreal-engine/water-body-actors-in-unreal-engine) | pide **Enable Edit Layers** en el terreno. Nada impide dibujarlo cuesta arriba: se mide [D] |
| Bosque, rocas, cercos | **PCG**: puntos sobre el terreno, filtrados y con semilla [[O]](https://dev.epicgames.com/documentation/unreal-engine/procedural-content-generation-overview-for-unreal-engine) | listo para producción desde la 5.7 [[B]](https://forums.unrealengine.com/t/unreal-engine-5-7-released/2673913). En un mapa grande, generar por partes [[O]](https://dev.epicgames.com/documentation/unreal-engine/using-pcg-generation-modes-in-unreal-engine) |

**Godot:** no trae terreno propio.
- **Terrain3D 1.1** (gratis, para Godot 4.5 en adelante [[O]](https://github.com/TokisanGames/Terrain3D/releases)) toma `exr` o `r16`; el PNG de Godot es de 8 bits y sale en terrazas [[O]](https://terrain3d.readthedocs.io/en/latest/docs/import_export.html). El `.r16` no guarda ni la altura ni la medida: anotarlas.
- **Los árboles que reparte no chocan** [[O]](https://terrain3d.readthedocs.io/en/stable/docs/instancer.html): sirve para pasto y matas; a los troncos cercanos hay que ponerles su choque aparte.
- **Caminos, pueblos y reglas de bosque** son código propio [D].

**Programas de terreno, opcionales y en la PC:** Gaea es gratis hasta 1K; de ahí, 99 dólares una vez [[O]](https://quadspinner.com/order). World Machine es gratis solo para uso no comercial [[O]](https://www.world-machine.com/). Antes de comprar, probar con `crear` y las herramientas del motor.

## 11. Cómo se prueba
**Lo que comprueba la IA sola,** cada vez que se genera:
- **agua:** `medir` no da pozos sin motivo, y cada punto de un río queda más bajo que el anterior;
- **pies:** de la salida se llega a cada lugar, con un cuerpo que choca (`juegos/mundo.md` › Que la gente camine);
- **caminos:** ninguno pasa la pendiente de su época, ni entra al agua sin puente;
- **casas:** ninguna flota ni queda enterrada: se compara el piso con el suelo en las cuatro esquinas;
- **árboles:** ninguno en el camino, el agua o una casa;
- **la misma semilla, dos veces, da lo mismo;** y con cien semillas distintas, ninguna falla lo de arriba.

**Lo que la IA mira en imágenes:** `mirar` del relieve entero; una captura desde arriba con cada capa; y diez desde los ojos del jugador, al amanecer, que marca las formas. Se busca: líneas rectas donde no van, árboles en grilla, la misma roca repetida, ríos que mueren, caminos que trepan de frente.

**Lo que solo dice el usuario:** si el lugar se cree, si da ganas de ir a ver, si la época se siente. Se le muestran dos o tres relieves distintos con `mirar` y elige, antes de plantar un árbol. Después, una pregunta sin pistas: «¿en qué país y en qué año estás?».

## Los errores que salen caros
| Error | Cuándo se descubre | Cuándo se evitaba |
|---|---|---|
| Ruido como relieve final | al poner el primer río | paso 3 |
| Poner los pueblos y después buscar el agua | cuando el río cruza la plaza | paso 4 |
| El bosque antes que los caminos | al talar a mano | paso 6 |
| Tocar a mano sin proteger | la próxima vez que se genera | paso 8 |
| Cambiar la escala con el mapa lleno | cuando todo queda a media hora | paso 2 |
| Mezclar épocas sin querer | cuando alguien lo nota jugando | paso 1 |

## Lo que no se encontró
- En qué orden corre Far Cry 5 sus herramientas, ni sus reglas por pendiente o humedad: la charla está en video y no se vio.
- Cómo hicieron STALKER 2, Metro o DayZ su terreno, contado por sus autores: no se llegó a buscar a fondo.
- Cuántos habitantes, casas y campos tenía una aldea: la página más citada no abrió.
- Épocas fuera de Europa, Norteamérica y la Unión Soviética, salvo las leyes españolas: Asia, África y el mundo islámico quedan sin investigar.
- Cuánto cuesta en milisegundos un bosque hecho con PCG o con Terrain3D: se mide en el proyecto.
- Los años de abandono de la tabla son deducción: una foto del lugar real vale más.

## Dónde buscar más
- Mapas, ruido y ríos explicados con ejemplos que se mueven: https://www.redblobgames.com/maps/terrain-from-noise/
- Cómo reparte Horizon Zero Dawn su vegetación (240 MB): https://www.guerrilla-games.com/media/News/Files/GDC2017_VanMuijden_GPUBasedProceduralPlacementInHorizonZeroDawn.pdf
- Las herramientas de Ghost Recon Wildlands: https://80.lv/articles/procedural-technology-in-ghost-recon-wildlands/
