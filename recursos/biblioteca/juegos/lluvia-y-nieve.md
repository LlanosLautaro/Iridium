# La lluvia y la nieve en un juego

**Resumen:** cómo se hacen la lluvia y la nieve en un juego de cualquier género: cuánto cae de verdad y cómo se ve, cómo se dibuja y qué la delata, mojar y secar con sus tiempos, que no llueva bajo techo, cómo suena, tipos de nieve, acumular, derretir y dejar huellas, ventisca, qué cambian en las reglas y en el humor, 2D, celular, realidad virtual y turnos, costo, qué sale mal y cómo se comprueba. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al hacer la lluvia o la nieve de un juego, y cuando parecen varillas, llueve bajo techo, el suelo sigue seco, la nieve es una capa de pintura o el clima no cambia nada.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. «Oficial» es un servicio o glosario meteorológico; «el equipo cuenta», quienes hicieron el juego; «la prensa» o «la wiki», terceros; «en el código», leído en el programa publicado; **deducción:** es nuestro. La materia es [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md). El viento, el rayo y el trueno: [El viento y la tormenta](juegos/viento-y-tormenta.md). Las partículas: [Efectos visuales](juegos/efectos-visuales.md). Reflejos y *shaders*: [Gráficos](juegos/graficos.md). Cómo el clima cambia un lugar: [Entornos](juegos/entornos.md).

## En corto
- **La lluvia se ve sobre todo por lo que hace** (lo observó el equipo de *Remember Me*): salpicaduras, brillo y halos; con lluvia suave la gota casi no se ve.
- **Secar es lento:** la ropa de un maniquí tardó horas (estudio); un juego de código abierto parte de media hora de juego (código). Acortarlo es una elección (**deducción**).
- **Bajo techo no llueve** (**deducción**): ni gotas, ni salpicaduras, ni suelo mojado.
- **La nieve tapa lo que mira al cielo** y guarda el rastro de quien pasó (**deducción**).
- **Si no cambia ninguna decisión es decorado,** y está bien si se decide así (**deducción**).

## Palabras
| Palabra | Qué es |
|---|---|
| Precipitación | Todo lo que cae del cielo: lluvia, llovizna, nieve |
| Partícula | Un punto suelto con posición y velocidad: una gota, un copo |
| Capa (de lluvia) | Una imagen con muchas rayas que se desliza delante de la cámara |
| Calcomanía (*decal*) | Una imagen pegada sobre una superficie: un charco |
| Granitos de hielo y graupel | Copos a medio derretir y vueltos a helar; bolitas blandas de nieve escarchada |
| Ventisca (*blizzard*) | Viento fuerte con nieve que casi no deja ver |

## La lluvia de verdad
**Cuánta cae** (oficial, [glosario de la sociedad meteorológica de EE. UU.](https://glossary.ametsoc.org/wiki/Rain); milímetros de agua por hora):

| Clase | mm por hora |
|---|---|
| Ligera | hasta 2,5 |
| Moderada | de 2,6 a 7,6 |
| Fuerte | más de 7,6 |

La **llovizna** tiene gotas de menos de 0,5 mm, muchísimas, y quita mucha más visión que una lluvia ligera (mismo glosario).

- **Velocidad:** una gota de llovizna de 0,5 mm llega a unos [2 m/s y una de 5 mm a unos 9](https://en.wikipedia.org/wiki/Rain) (enciclopedia); el equipo de *Remember Me* usa [de 3 m/s (1 mm) a 9 (más de 4 mm)](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/).
- **Forma:** no es una lágrima. Las chicas son [esféricas; las grandes se aplastan como un pan de hamburguesa y las muy grandes se rompen](https://www.usgs.gov/special-topics/water-science-school/science/are-raindrops-shaped-teardrops) (oficial). La raya que se ve es el [desenfoque de movimiento del ojo o la cámara](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/).
- **Qué se ve** (observaciones del equipo): con lluvia suave las gotas [casi no se ven, salvo contra una luz, y sí las salpicaduras](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/); con lluvia fuerte aparece una bruma, las luces hacen un halo y algunos objetos quedan con una neblina encima.
- **De lejos** (**deducción**): no se distinguen gotas; se ve una cortina gris que borra el fondo y baja desde una nube.
- **Cómo empieza y termina:** la lluvia de nubes de tormenta [cae en chaparrones que cambian rápido de fuerza y duran poco; la de un cielo cubierto es más pareja](https://en.wikipedia.org/wiki/Rain) (enciclopedia). OpenMW hace entrar la lluvia nueva recién cuando el cambio de clima pasó un umbral ([sin umbral puesto, la mitad](https://github.com/OpenMW/openmw/blob/master/apps/openmw/mwworld/weather.cpp); en el código). Al parar siguen [goteando techos y árboles](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/).

## Cómo se dibuja la lluvia
| Parte | Cómo se suele hacer | Fuente del ejemplo |
|---|---|---|
| **Capas lejanas** | Imágenes con rayas en un cono o cilindro alrededor de la cámara | *Remember Me* (equipo): [cuatro capas](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/), las lejanas con gotas más chicas |
| **Gotas cercanas** | Partículas; más lluvia es más partículas y más costo | Mismo artículo; *Abandon Ship* (equipo): [láminas a lo lejos y partículas pegadas a la cámara](https://www.pcgamer.com/how-developers-make-perfect-rain-in-games/) |
| **Salpicaduras** | Un efecto aparte que aparece donde pega el agua, cerca de la cámara; no hace falta que coincida con una gota | *Remember Me*, mismo artículo |
| **Anillos** | Solo donde hay agua juntada | *Remember Me* ([observaciones](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/)) |
| **Gotas en la lente o el arma** | Gotas y regueros sobre lo que está muy cerca | *Remember Me* pone [más gotas al mirar arriba y ninguna bajo techo](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/); *Far Cry 6* (equipo) anima [regueros en caras verticales y gotas en las horizontales de armas y vehículos](https://toronto.ubisoft.com/gdc-2022-ubisoft-toronto-far-cry-6/) |

- **Inclinada con el viento,** y con el mismo viento que mueve lo demás (**deducción**; ver [El viento](juegos/viento-y-tormenta.md)).
- **Que no sea pareja:** en *Remember Me* las capas lejanas llevan [manchas que cambian de a poco para que no se repita](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/).
- **Gotas en pantalla** (**deducción**): solo si hay algo que las junte (un visor, un parabrisas, una cámara dentro del relato), y que se puedan apagar.

**Qué la delata** (**deducción**): rayas como varillas, iguales y a la misma distancia; la lluvia pegada a la cámara cuando se mira arriba o abajo; salpicaduras en el aire; suelo seco; charcos con anillos cuando ya paró; personajes y armas que no cambian.

## Mojar y secar
**Qué le pasa a una superficie** (observaciones del equipo de [*Remember Me*](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/)):
- Se ve **más oscura y brilla más**; el metal y el plástico no se oscurecen.
- El agua **llena primero huecos y grietas**; un charco puede durar mucho con el resto seco.
- Las **paredes casi no se mojan;** un árbol queda seco del lado protegido.
- Al secarse **el brillo se va antes** que el tono oscuro, y no todo seca parejo.

**Cómo se hace.** Un número de «cuán mojado» y otro de «cuánta agua hay en los huecos», separados de cuánto llueve: suben con la lluvia (más rápido si es fuerte) y bajan solos después ([método de *Remember Me*](https://seblagarde.wordpress.com/2013/01/03/water-drop-2b-dynamic-rain-and-its-effects/)). En *Far Cry 6* los charcos son [calcomanías que crecen desde el centro](https://ubisoft.com/en-us/company/how-we-make-games/technology/articles/simulating-tropical-weather-in-far-cry-6), con anillos de lluvia y de viento, y lo que se mueve [se moja y se seca de a poco](https://toronto.ubisoft.com/gdc-2022-ubisoft-toronto-far-cry-6/) (equipo). Cuánto tarda, no lo publican.

**Ropa y piel.** En un estudio del ejército de EE. UU. con un maniquí que calienta como un cuerpo, a 10 °C y aire casi quieto, un conjunto empapado tardó [unos 218 minutos en secarse si era de algodón, 216 si era sintético y 104 si era de lana](https://store.astm.org/stp162420190082.html). El juego por turnos *Cataclysm: DDA* parte de [30 minutos de juego para pasar de empapado a seco](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/character_body.cpp) (en el código), y lo cambia con la temperatura, la humedad, la ropa y el pelaje. En *The Long Dark* (oficial del equipo) la ropa mojada [abriga menos, pesa más y, empapada, se congela; se seca cerca del fuego o bajo techo](https://thelongdark.com/?p=1191).

- **Barro** (**deducción**): aparece donde hay tierra, después de un rato de lluvia, y dura más que ella. Deformarlo, en [El terreno](juegos/terreno.md).
- **Tiempos para un juego** (**deducción**): mojarse en segundos o pocos minutos; secarse varias veces más lento, que se note al salir del agua o volver a un lugar. En un recorrido que no vuelve atrás, el secado casi no se ve.
- No encontramos una medida seria de cuánto tardan en secarse un charco, el barro o un pavimento, ni de cuánto tarda algo en empaparse bajo la lluvia.

## Que no llueva bajo techo
| Manera | Cómo | Quién la usa |
|---|---|---|
| **Foto desde arriba** | Un mapa de qué es lo primero que toca la lluvia; lo de abajo queda seco | *Remember Me*: [256 × 256 puntos para 20 × 20 m](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/); *Far Cry 6* con los [objetos quietos](https://toronto.ubisoft.com/gdc-2022-ubisoft-toronto-far-cry-6/) |
| **Rayo hacia el cielo** | Se pregunta si hay algo encima | *Far Cry 6* con personajes, armas y vehículos (misma fuente) |
| **Pintado a mano** | El artista marca qué queda seco | [*Remember Me*, por rendimiento](https://seblagarde.wordpress.com/2013/01/03/water-drop-2b-dynamic-rain-and-its-effects/) |
| **Por casilla** | La casilla tiene techo o no | *Cataclysm: DDA*: [las paredes no tapan, solo techos y pisos de arriba](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/weather.cpp) (en el código) |

El vidrio tiene que frenar la lluvia aunque se vea a través ([*Remember Me*](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/)). OpenMW, versión abierta del motor de *Morrowind*, trae [evitar que la lluvia atraviese techos como opción apagada de fábrica, marcada experimental](https://github.com/OpenMW/openmw/blob/master/docs/source/reference/modding/settings/shaders.rst), porque pide dibujar una pasada más.

## Cómo suena
- **Según dónde pega.** El equipo de *Hunt: Showdown* cuenta que una grabación de lluvia real [cansa y queda atada a su lugar](https://huntshowdown.com/news/behind-the-storm-technical-design-of-thundershower-in-hunt-showdown). Tira líneas desde arriba alrededor del jugador y donde tocan pone un sonido de goteo según el material (madera, metal, piedra, hojas), sobre un fondo suave que une todo.
- **Desde adentro:** ahí mismo, los interiores [ganan sonido y ambiente, con agua que se cuela por grietas](https://huntshowdown.com/news/behind-the-storm-technical-design-of-thundershower-in-hunt-showdown), y los pasos pasan a chapotear.
- **Sobre el agua** (oficial): bajo la superficie, hasta una lluvia muy suave es [muy ruidosa, por las burbujitas agudas que atrapan las gotas chicas, de 0,8 a 1,2 mm](https://science.nasa.gov/earth/earth-observatory/listening-to-raindrops/); sirve para un juego de buceo.
- **Deducción:** afuera un rumor ancho; bajo chapa, golpes fuertes; tras una ventana, apagado; al parar, gotas sueltas. Grabar e imitar, en [Sonidos realistas](juegos/sonidos-realistas.md). Las capas, en [El sonido](juegos/sonido.md) y [Sonido, clima y peligro](juegos/sonido-y-tension.md).

## La nieve de verdad
**Cuándo nieva** (oficial): lo normal es que [el aire no pase de 0 °C en todo el camino](https://www.weather.gov/ama/WinterPrecipTypes), con excepciones cerca de 0 °C que dan nieve húmeda; si atraviesa una capa tibia llega como granitos de hielo o como lluvia que se hiela al tocar. Las nevadas grandes suelen darse [con -9 °C o más cerca de 0](https://nsidc.org/learn/parts-cryosphere/snow/science-snow), porque el aire más templado lleva más agua.

| Tipo | Cómo es ([centro de nieve y hielo de EE. UU.](https://nsidc.org/learn/parts-cryosphere/snow/science-snow)) |
|---|---|
| Copos | La mayoría mide menos de 1,3 cm; con casi 0 °C y poco viento llegan a unos 5 |
| Nieve polvo | Nueva, seca y suelta |
| Graupel | Bolitas opacas de 2 a 5 mm |
| Costra | Capa dura sobre nieve blanda, hecha por sol, lluvia o viento |
| Nieve vieja | Granos que ya no muestran el copo |

- **Cae despacio:** los copos apelmazados, [de 0,4 a 1,2 m/s](https://acp.copernicus.org/articles/25/16729/2025/) (estudio que cita medidas anteriores), contra hasta 9 de la lluvia. **Deducción:** por eso flota, gira y cambia de rumbo con cada ráfaga.
- **Cuánto se junta** (oficial): las bandas angostas de nieve que salen de los Grandes Lagos dejan [5 a 8 cm por hora o más](https://www.weather.gov/safety/winter-lake-effect-snow), de lo más intenso; para una nevada corriente no tenemos cifra. El agua que trae varía mucho: [25 cm de nieve nueva pueden tener apenas 0,25 cm](https://nsidc.org/learn/parts-cryosphere/snow/science-snow), y la nieve nueva es [90 a 95 % aire](https://nsidc.org/learn/parts-cryosphere/snow/why-snow-matters).
- **Dónde:** el viento la rompe, la apelmaza y la amontona en bancos y cornisas ([NSIDC](https://nsidc.org/learn/parts-cryosphere/snow/science-snow)). En pendientes de más de 50° [se desprende seguido en aludes chicos](https://avalanche.org/avalanche-encyclopedia/terrain/slope-characteristics/slope-angle/).
- **Cómo se va:** un estudio da [de 3 a 5 mm de agua derretida por día y por cada grado sobre 0](https://egusphere.copernicus.org/preprints/2025/egusphere-2025-1214/) donde la nieve es profunda (estudio; en otros climas varía mucho más). La nieve sucia [se va antes, porque absorbe más sol](https://nsidc.org/learn/parts-cryosphere/snow/why-snow-matters).

## Cubrir, pisar y dejar huellas
**Cubrir un lugar** (**deducción**): blanco en lo que mira hacia arriba; nada bajo techos, menos bajo árboles; poco en paredes; más contra los obstáculos a sotavento; se rompe el borde donde pasa gente. Si todo tiene la misma capa, parece pintura. Que no entierre lo que hay que ver: *Slime Rancher 2* (equipo) pone [zonas invisibles que mantienen la nieve baja sobre nidos, huertas y adornos](https://www.gamedeveloper.com/design/slime-rancher-2-snow-particle-effects).

**Huellas y surcos.**
- *Slime Rancher 2* (equipo): una [vista desde arriba anota por dónde pasan jugador y criaturas](https://www.gamedeveloper.com/design/slime-rancher-2-snow-particle-effects), y una malla de nieve encima del suelo baja ahí y sube en los bordes. Solo cerca del jugador y con menos detalle a lo lejos.
- *God of War Ragnarök* (equipo): [nieve profunda que se hunde de verdad en la forma del terreno](https://80.lv/articles/santa-monica-s-senior-programmer-on-how-god-of-war-ragnar-k-s-snow-system-was-made); los objetos que caen llevan las mismas formas simples que los personajes y la tallan. No hace que las cosas se apoyen sobre la nieve.
- El método de *Batman: Arkham Origins*, en [El terreno](juegos/terreno.md).

**Pisar y hundirse** (**deducción**): el hundimiento se lee en las piernas, la velocidad y el sonido antes que en la huella. Si frena, que se vea dónde está honda. El crujido es [más fuerte cuanto más frío; cerca de 0 °C casi no suena](https://nsidc.org/learn/parts-cryosphere/snow/science-snow).

## Luz, silencio y ventisca
- **Brillo:** la nieve limpia [devuelve del 80 al 90 % del sol](https://nsidc.org/learn/parts-cryosphere/snow/why-snow-matters); la honda puede verse [azulada](https://nsidc.org/learn/parts-cryosphere/snow/science-snow). **Deducción:** de noche alumbra, de día obliga a bajar la exposición ([Luz y cámara](juegos/luz-y-camara.md)) y los personajes necesitan contraste.
- **Blanco total** (*whiteout*, oficial): con suelo nevado y cielo cubierto [desaparecen sombras y horizonte y se pierde la distancia](https://glossary.ametsoc.org/wiki/Whiteout); solo se ven cosas oscuras y cercanas.
- **Silencio:** la nieve nueva y esponjosa [absorbe el sonido; si se derrite y se hiela, lo refleja y se oye más lejos](https://nsidc.org/learn/parts-cryosphere/snow/science-snow).
- **Cuán fuerte nieva** se clasifica [por lo que se ve](https://glossary.ametsoc.org/wiki/Snow): ligera con 1 km o más, moderada de 500 m a 1 km, fuerte con menos de 500 m.
- **Ventisca:** el servicio de EE. UU. pide [viento de 56 km/h o más con nieve que deje ver menos de 400 m, tres horas o más](https://glossary.ametsoc.org/wiki/Blizzard).
- **Frío** (oficial): con -18 °C y viento de 24 km/h [se siente como -28 y la piel expuesta puede congelarse en 30 minutos](https://www.weather.gov/safety/cold-wind-chill-chart).

## La realidad al lado de los juegos
| Qué | La realidad | Un juego | De dónde sale lo del juego |
|---|---|---|---|
| Velocidad de la gota | [2 a 9 m/s](https://en.wikipedia.org/wiki/Rain) (enciclopedia) | *Remember Me*: [3 a 9 m/s](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/) | Equipo |
| Secar la ropa | [104 a 353 min según tela y método](https://store.astm.org/stp162420190082.html) (maniquí, estudio) | *Cataclysm: DDA*: [base de 30 min de juego](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/character_body.cpp) | Código |
| Cuánto se junta de nieve | [5 a 8 cm por hora o más](https://www.weather.gov/safety/winter-lake-effect-snow) en una nevada intensa (oficial) | *Minecraft* (Java): [una sola capa de fábrica, ampliable hasta un bloque entero (8 capas)](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Snow) | Wiki |
| Derretirse | [3 a 5 mm de agua por día y grado](https://egusphere.copernicus.org/preprints/2025/egusphere-2025-1214/) (estudio, nieve profunda) | *Minecraft* (Java): [con luz de bloques de 12 o más, todas las capas de golpe](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Snow) | Wiki |
| Ver con nieve | [Nevada fuerte: menos de 500 m](https://glossary.ametsoc.org/wiki/Snow) (oficial) | *Cataclysm: DDA* multiplica el [castigo a la vista por 1,3 con nevada (1,1 con lluvia, 1,7 con niebla)](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/data/json/weather_type.json) | Código |

Las versiones abiertas copian al original, pero no prueban que haga lo mismo.

## Lo que cambian en las reglas
| Regla | Ejemplo | Cómo se avisa (**deducción**) |
|---|---|---|
| **Resbalar y frenar** | Pista mojada en [*Gran Turismo 7*](juegos/naturaleza-y-sistemas.md) (la prensa) | Suelo que brilla, sonido y la primera patinada suave |
| **Ver menos** | El castigo a la vista de *Cataclysm: DDA* (código; cuadro de arriba); en *Hunt*, [niebla con la tormenta](https://huntshowdown.com/news/behind-the-storm-technical-design-of-thundershower-in-hunt-showdown) (equipo) | La cortina se ve venir y borra primero lo lejano |
| **Oír menos** | En *Hunt* (equipo) la lluvia [tapa los pasos](https://huntshowdown.com/news/behind-the-storm-technical-design-of-thundershower-in-hunt-showdown); *Cataclysm: DDA* [resta 4 al oído con lluvia y 8 con tormenta](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/data/json/weather_type.json) (código; número interno); en *Hunt*, a la vez, los pasos chapotean y delatan | Que el jugador note que él tampoco oye |
| **Borrar rastros** | *Cataclysm: DDA* (código): la lluvia [hace desvanecer antes el olor y lo que queda en el suelo, más cuanto más fuerte](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/weather.cpp) | Huellas que se llenan a la vista |
| **Fuego** | *Minecraft* (wiki): la lluvia [apaga fuegos y flechas encendidas; la nieve no apaga a quien arde](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Weather) | Vapor y siseo |
| **Frío** | Ropa mojada en *The Long Dark* (equipo; arriba) | Tiritar, vaho, un medidor |
| **Cultivos y agua** | *Minecraft* (wiki): [riega la tierra arada y llena calderos](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Weather); *Cataclysm: DDA* (código) [llena embudos que juntan agua](https://github.com/CleverRaven/Cataclysm-DDA/blob/master/src/weather.cpp) | Que se vea la tierra oscura y el recipiente lleno |
| **Gente y enemigos que se refugian** | OpenRCT2 (código): con lluvia los visitantes [abren paraguas, no compran helados ni globos y prefieren juegos con algo de techo](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/entity/Guest.cpp); en *Minecraft* (wiki) el enderman, una criatura que pelea si la provocan y a la que el agua daña, [se teletransporta hasta un lugar seco](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Weather) | Ver a otros correr avisa antes que un texto |
| **Por turnos** | *Pokémon*: la lluvia que se invoca dura [5 turnos (8 con un objeto), sube 50 % los ataques de agua y baja 50 % los de fuego](https://bulbapedia.bulbagarden.net/wiki/Rain) (wiki) | Un mensaje: el ataque de fuego «se apagó» |

**Deducción:** antes de que decida algo, se anuncia: cielo, un pronóstico o un personaje ([Clima, física y sistemas](juegos/naturaleza-y-sistemas.md)). Una primera vez sin castigo enseña la regla.

## El humor y las estaciones
- **No es siempre tristeza.** El equipo de *Slime Rancher 2* diseñó [seis climas, de una lluvia serena a tormentas](https://www.gamedeveloper.com/programming/the-art-and-science-of-creating-weather-in-slime-rancher-2), para que el mismo lugar provoque otra cosa.
- **Lluvia que acompaña:** el compositor de *Against the Storm* (ciudades en un bosque donde llueve siempre) cuenta que quiso [la lluvia en todas partes, distinta por región y estación, detenida al pausar y más rápida al acelerar](https://www.gameshub.com/news/features/against-the-storm-and-its-compelling-continuous-rain-2637206/).
- **Clima que juzga:** según el director de *Ghost of Tsushima*, citado por la prensa, [cuanto más se juega a traición más tormentas hay](https://www.gamepressure.com/newsroom/dishonorable-acts-in-ghost-of-tsushima-make-the-weather-worse/z02167).
- **Lluvia como peligro del relato:** en *Death Stranding* [envejece lo que toca](https://hypebeast.com/2019/12/hideo-kojima-yoji-shinkawa-death-stranding-scenes-and-elements-breakdown) (lo explica Kojima).
- **Estaciones** (**deducción**): el mismo mapa con nieve es otro mapa: cambia por dónde se pasa (agua helada), qué crece, cuánto tarda secarse y qué se oye. El calendario, en la materia.

## Si no es realista, en 2D, desde arriba, celular, realidad virtual
**Deducción,** salvo lo que lleva enlace.

| Caso | Qué cambia |
|---|---|
| **Caricatura** | Pocas gotas grandes y dibujadas, salpicadura en corona, charco como forma plana. Nadie pide que seque despacio |
| **2D y pixel art** | Rayas o puntos en dos o tres capas a distinta velocidad; la nieve oscila al caer. *Airships* (equipo): cada gota es [una raya gris que vuelve arriba al salir](https://www.pcgamer.com/how-developers-make-perfect-rain-in-games/). En *Temporality* (equipo) la lluvia [sube cuando el jugador retrocede en el tiempo](https://www.pcgamer.com/how-developers-make-perfect-rain-in-games/) |
| **Desde arriba o isométrico** | La gota importa menos que el charco, el paraguas y el color del suelo; los techos se resuelven por casilla |
| **Celular** | Pantalla chica: menos partículas y más grandes; muchas veces sin volumen, así que lo que avisa se ve. *Alto's Adventure* (la prensa) [sumó climas a un descenso sin fin](https://www.imore.com/the-evolution-altos-odyssey-q-and-a) |
| **Realidad virtual** | La lluvia plana pegada a la cara se nota: gotas con profundidad y nada en la lente sin motivo. Un estudio citado en una tesis halló una [tendencia a más sensación de estar ahí con niebla, nieve y lluvia](https://projekter.aau.dk/projekter/files/198234689/Nielsen_2014_Redirected_Rotation_Affected_by_Particle_Based_Weather_Conditions.pdf) |
| **Por turnos** | El clima es un estado con duración en turnos y efectos escritos |

## Lo que cuesta, y si es una persona sola
- *Remember Me* en PlayStation 3 (equipo): [capas de lluvia 1,69 ms, foto desde arriba 0,32, salpicaduras fuertes 0,33](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/) y gotas en la lente 0,32. Ese juego iba a 30 cuadros por segundo, con 33 ms por cuadro; a 60 hay 16,7 (cuenta nuestra). Las capas cuestan lo mismo con poca o mucha lluvia; las partículas, no.
- En *God of War Ragnarök* la nieve [tenía que rendir en PS4 y crecer en PS5](https://80.lv/articles/santa-monica-s-senior-programmer-on-how-god-of-war-ragnar-k-s-snow-system-was-made), y el equipo buscó que activarla fuera casi marcar una casilla (equipo).
- **Deducción:** lo que encarece es la transparencia encimada, los reflejos y la nieve con relieve. Una persona sola: dos capas de gotas, salpicaduras en el suelo, un oscurecido con brillo, dos sonidos (adentro y afuera) y una zona seca bajo techo. Huellas como calcomanías antes que deformar.

## Varios juegos comparados
| Juego | Qué hace con el agua o la nieve | Cambia reglas | Fuente |
|---|---|---|---|
| *Remember Me* (ciudad, tercera persona) | Capas, salpicaduras, charcos, gotas en lente | No lo cuentan | Equipo |
| *Far Cry 6* (mundo abierto) | Cada cosa tiene estado mojado; charcos que crecen | No lo cuentan | Equipo |
| *Hunt: Showdown* (disparos) | Sonido por material, niebla | Sí: oído y vista | Equipo |
| *Cataclysm: DDA* (turnos, desde arriba) | Mojado por parte del cuerpo, olor que se borra | Sí, muchas | Código |
| *RollerCoaster Tycoon 2* (gestión) | Cielo que oscurece, paraguas | Sí: la conducta del público | Código |
| *Minecraft* (bloques) | Nieve en capas, riego, fuego | Sí | Wiki |
| *Slime Rancher 2* (color, primera persona) | Charcos, nieve con surcos | Sí: al superponer climas cambian conductas | Equipo |

## Qué sale mal y cómo se comprueba
**Deducción,** salvo lo citado.

| Falla | Cómo se comprueba | Remedio |
|---|---|---|
| Llueve o se moja bajo techo | Pararse bajo cada alero, puente, cueva y vidrio | Foto desde arriba o zonas secas |
| Varillas | Video mirando al cielo, a una luz y al piso | Más cortas, más tenues, capas |
| Nada se moja | Sacarle las gotas: ¿se sigue viendo que llueve? | Brillo, charcos, ropa, sonido |
| Todo se seca de golpe al parar | Cronometrar de la última gota al suelo seco | Dos velocidades y goteo |
| Sonido de ruido parejo | Con los ojos cerrados en chapa, madera, hojas y adentro | Capas por material |
| La nieve parece pintura | Mirar paredes, debajo de árboles y bordes | Depositar según orientación y reparo |
| Huellas que desaparecen al girar | Alejarse, volver y mirar | Decidir cuánto se guardan y hasta dónde |
| No se ve al enemigo | Personajes y peligros sobre lo blanco y bajo el aguacero | Contorno, color, menos densidad donde importa |
| Cambia de golpe | Forzar cada paso de un clima a otro | Etapas; cielo antes que gotas |
| Molesta o marea | Jugar una hora | Opciones para bajar gotas, lente y sacudidas |

En *Slime Rancher 2* el equipo [hizo una herramienta para encender varios climas a la vez](https://www.gamedeveloper.com/programming/the-art-and-science-of-creating-weather-in-slime-rancher-2) y ver que no se volviera ilegible ni lento.

## En qué orden se hace
**Deducción:**
1. Decidir qué decisión cambia el clima, o que es decorado.
2. Un estado común: cuánto cae, cuán mojado, cuánta nieve, con un panel para forzarlos.
3. Cielo, luz y sonido; recién después las gotas o los copos.
4. Lo seco bajo techo.
5. Suelo mojado y charcos, o cobertura de nieve.
6. Personajes, objetos y huellas.
7. La regla y su aviso.
8. Medir en la máquina más floja y sumar opciones.

## Lo que no se sabe
- No encontramos cuánto tardan en mojarse y secarse las cosas en juegos comerciales grandes, ni un equipo que explique por qué eligió sus tiempos.
- Sin fuente seria: el secado de charcos, barro, pavimento y piel; cuánto se tarda en mojarse; cuántos centímetros junta una nevada corriente.
- Poco de celular y realidad virtual; de granja solo lo de *Minecraft*; de pixel art, lo que cuentan dos autores a la prensa.
- Con una sola fuente: casi cada dato de un juego, el secado de la ropa y la nieve en pendientes.
- De *Tsushima* se leyó una nota que resume la entrevista, no la entrevista.

## Temas que faltan
- **Lo mojado a fondo:** materiales, charcos y reflejos; casos: una calle de noche, ropa y piel.
- **Cortinas y gotas:** casos: un aguacero en 3D, lluvia en pixel art, un parabrisas.
- **Nieve que se junta:** casos: nevar en una montaña, un pueblo que amanece blanco, el deshielo.
- **Huellas y surcos:** casos: rastrear a alguien, una rueda en barro.
- **Ventisca:** casos: perderse, buscar refugio.
- **El sonido de la lluvia:** casos: bajo chapa, dentro de un auto, en una carpa.
- **Lo que el clima cambia en las reglas:** casos: un puzzle de fuego bajo la lluvia, una granja con heladas.

## Dónde buscar más
- La serie sobre lluvia de *Remember Me*: https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/
- La ciencia de la nieve: https://nsidc.org/learn/parts-cryosphere/snow/science-snow
- La nieve de *God of War Ragnarök*: https://80.lv/articles/santa-monica-s-senior-programmer-on-how-god-of-war-ragnar-k-s-snow-system-was-made
