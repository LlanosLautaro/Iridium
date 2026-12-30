# El viento y la tormenta en un juego

**Resumen:** cómo se hacen el viento, el rayo y el trueno en un juego de cualquier género: la fuerza real del viento, ráfagas y reparo, qué se mueve y en qué orden, un solo viento para todo, cómo se oye y cuándo cambia las reglas; las etapas de una tormenta, el relámpago, el retraso del trueno (la cuenta real y lo que hacen juegos de verdad), el aviso, el peligro justo, 2D, celular y turnos, costo, destellos y quien no oye. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al hacer el viento o una tormenta eléctrica de un juego, y cuando las plantas se mueven siempre igual, el trueno suena pegado al destello sin que nadie lo haya decidido o el rayo mata sin aviso.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. «El equipo cuenta» lo dicen quienes hicieron el juego; «la prensa» o «la wiki», terceros; «en el código» es algo que leímos en el programa publicado; **deducción:** es nuestro. La materia de la que cuelga es [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md): ahí están la escala del viento y la cuenta del trueno. Cómo se ven las partículas, en [Efectos visuales](juegos/efectos-visuales.md); las capas de sonido, en [El sonido](juegos/sonido.md); el aviso de una tormenta y su miedo, en [Sonido, clima y peligro](juegos/sonido-y-tension.md).

## En corto
- **Un solo viento** mueve todo: dirección y fuerza, de donde leen plantas, ropa, humo, lluvia, agua y sonido.
- **No sopla parejo:** ráfagas, y menos fuerza detrás de algo.
- **El trueno llega unos 3 segundos tarde por cada kilómetro.** Muchos juegos lo acortan o no lo hacen esperar; se decide a propósito.
- **Una tormenta llega, pega y se va.** Prenderla y apagarla se nota.
- **Un rayo que daña avisa antes,** y dice dónde.
- **Ningún destello peligroso,** y lo que suena importante también se ve.

## Palabras
| Palabra | Qué es |
|---|---|
| Ráfaga (*gust*) | Un golpe de viento más fuerte que el de fondo, y corto |
| Reparo, o sotavento | El lado de un obstáculo donde no pega el viento |
| Relámpago y rayo | El relámpago es la luz; el rayo, la descarga. Acá «rayo» es también la que cae al suelo |
| Cuadro (*frame*) | Cada imagen que se muestra, decenas por segundo |
| Ruido (*noise*) | Números al azar que cambian de a poco, para que algo varíe sin saltos |

## El viento de verdad
**Qué se mueve primero.** La escala de Beaufort, que mide la fuerza por lo que se ve ([la tabla](juegos/naturaleza-y-sistemas.md)), da el orden en tierra, [según el servicio meteorológico de EE. UU.](https://www.weather.gov/mfl/beaufort): el humo se inclina; se siente en la cara y las hojas susurran; se abre una bandera liviana; vuelan polvo y papeles; se hamacan árboles chicos y aparecen olitas en los lagos; se mueven ramas grandes, silban los cables y cuesta usar el paraguas; se mueven árboles enteros y cuesta caminar; se quiebran ramitas. **Deducción:** ese es el orden para un juego: primero lo liviano (humo, pasto, hojas, pelo), después telas y agua, y los troncos al final.

**Ráfagas.** El servicio de EE. UU. llama ráfaga a un [salto rápido de unos 18 km/h o más](https://forecast.weather.gov/glossary.php?word=gust) entre picos y calmas (una sola fuente).

**Reparo detrás de una barrera.** Las medidas que hay son de cortinas de árboles, y se cuentan en veces la altura de la barrera. Una [guía universitaria de Nebraska](https://nfs.unl.edu/how-windbreaks-work) da menos viento desde 2 a 5 alturas antes de la cortina hasta 30 alturas detrás: con árboles de 9 m, unos 270 m. Una barrera muy cerrada frena más cerca pero deja remolinos detrás; una con huecos protege más lejos y menos. **Deducción:** detrás de una casa, poco viento pegado a la pared y remolinos (hojas que giran); detrás de una fila de árboles, una franja larga y suave.

**Cerro y altura.** Sobre una loma suave el aire [se acelera al pasar por la cima](https://research.engineering.ucdavis.edu/wind/wp-content/uploads/sites/17/2014/03/lubitz-2007.pdf); cerca del suelo, plantas y edificios [lo frenan](https://www.hko.gov.hk/en/education/weather/meteorology-basics/00449-the-higher-the-place-the-stronger-the-wind.html). **Deducción:** en la cima más, al pie del lado protegido menos.

## El viento en el juego
| Qué se mueve | Cómo se suele hacer | Ejemplo |
|---|---|---|
| Pasto | Cada brizna se inclina; las ráfagas se ven cruzar el campo | *Ghost of Tsushima*, el equipo cuenta: la fuerza [cambia de un lugar a otro con ruido que varía en el tiempo](https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-), y en los campos se ven pasar |
| Árboles | Un balanceo de tronco, otro de ramas y un temblor de hojas | En *Tsushima*, [tronco y ramas se mueven por separado, y encima un temblor en las hojas](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/); *Crysis* separa [el doblado de toda la planta y el detalle de las hojas](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis) |
| Ropa, sogas, banderas | Puntos unidos que el viento empuja ([cómo](juegos/naturaleza-y-sistemas.md)) | *Tsushima*: [telas y sogas usan el mismo viento](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| Humo, chispas, hojas sueltas | Partículas (puntos sueltos) que reciben el viento | En *Tsushima* [el humo de una fogata o de una bomba sale hacia donde sopla](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/), y suman remolinos cuando arrecia |
| Lluvia y agua | La lluvia se inclina; el agua riza y levanta olas | **Deducción:** la lluvia vertical con viento fuerte delata dos sistemas sueltos |

### Que todo obedezca al mismo viento
- **Una sola fuente:** dirección, fuerza de fondo y ráfaga, que cada cosa lee y traduce a su modo. Si la lluvia cae para un lado y el humo sube para otro, se nota (**deducción**).
- **Creíble antes que exacto** ([simular o fingir](juegos/naturaleza-y-sistemas.md)). El equipo de *Tsushima* cuenta que [no calcula el aire como un fluido](https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-): casi todo es una sola dirección con ruido. Para remolinos y explosiones suma «vórtices», bolitas de viento invisibles que empujan partículas; y para que las hojas no se metan en una montaña, mira el terreno adelante y las levanta.
- **O un cálculo entero.** *God of War* (2018) usó una [simulación del aire en tres dimensiones](https://gdcvault.com/play/1025972/Wind-Simulation-in-God-of). Su artista técnico contó los objetivos: que [el jugador vea que sus golpes mueven el aire, hacia dónde sopla y que no sopla igual en todos lados](https://80.lv/articles/santa-monica-studio-showed-how-interactive-wind-and-vegetation-were-made-for-god-of-war), buscando lo creíble y no lo real.
- **Fuentes puestas a mano:** en *Crysis* el diseñador [pone vientos en un punto, en una zona o atados a algo, como un helicóptero](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis).
- **Reparo barato** (**deducción**): zonas marcadas donde la fuerza baja, adentro de casas y detrás de paredes grandes; no hace falta calcular el aire.

## Cómo se oye
- **Capas, no una grabación.** El equipo de *Hunt: Showdown* arma su tormenta con [viento grave que envuelve, ráfagas violentas, árboles que gimen, maleza que roza, truenos lejanos y aullidos por puertas y ventanas](https://huntshowdown.com/news/behind-the-storm-technical-design-of-thundershower-in-hunt-showdown), y cuida que nada de eso tape a los enemigos (la receta por capas, en [Sonido, clima y peligro](juegos/sonido-y-tension.md)).
- **El silbido sale de lo delgado.** Al pasar por un cable, el aire hace un tono que sube con la velocidad: [más o menos 0,2 × velocidad ÷ grosor](https://en.wikipedia.org/wiki/Aeolian_sound). Con 15 m/s en un cable de 5 mm, unos 600 ciclos por segundo, un tono medio (cuenta nuestra).
- **Deducción:** lo que se ve y lo que se oye suben con la misma ráfaga; adentro, el viento baja y quedan lo que golpea y lo que silba.

## Cuando el viento cambia las reglas
La columna «Cómo se muestra» es **deducción**.

| Qué toca | Cómo se muestra | Ejemplo |
|---|---|---|
| **Puntería** | Una flecha o barra con la fuerza, antes de tirar | Los [juegos de artillería](https://en.wikipedia.org/wiki/Artillery_game), casi siempre por turnos y en 2D, ya contaban el viento en 1980; en *Golf Clash* (celular), según su ayuda, [pesa más cuanto más alto y más tiempo vuela la pelota](https://playdemic.helpshift.com/hc/en/6-golf-clash/faq/1094-why-does-the-wind-affect-shots-differently) |
| **Vela** | Las velas, la espuma, la bandera | *Sea of Thieves*, una prueba de la prensa: la dirección del viento [pesa mucho en la velocidad sin castigar](https://windowscentral.com/sailing-high-seas-sea-thieves) |
| **Vuelo** | Corrientes visibles | En *AER*, un prototipo [solo avanzaba con ráfagas repartidas y no era divertido](https://gamedeveloper.com/design/how-i-aer-s-i-fantastic-flying-was-built-off-of-cubism-and-minimalism); se cambió para que el jugador se impulse solo |
| **Fuego** | El avance de las llamas | [*Far Cry 2*](juegos/naturaleza-y-sistemas.md) |
| **Olor** | La dirección en pantalla o el polvo que se suelta | *theHunter: Call of the Wild*, cuenta quien hizo la conducta de sus animales: si uno anda [con el viento llevando su olor hacia el animal, este huye antes de que lo vea](https://www.gamedeveloper.com/design/thehunter-call-of-the-wild---designing-believable-simulated-animal-ai) |
| **Eventos** | Criaturas y objetos propios del día ventoso | *Terraria* (2D): un «día ventoso» [empieza con viento de 32 km/h y termina recién al bajar de 26](https://terraria.wiki.gg/wiki/Windy_Day) (wiki) |

El margen entre empezar y terminar de *Terraria* evita que el evento parpadee cuando el viento ronda el límite (**deducción**). Si el viento decide algo, se ve antes de decidir y no cambia a mitad de un tiro (**deducción**).

## La tormenta de verdad
- **Etapas:** la nube crece, madura y se deshace. La unidad básica, la **celda** (una nube de tormenta), [dura unos 30 minutos](https://www.noaa.gov/jetstream/thunderstorms/life-cycle-of-thunderstorm); el servicio de avistadores de EE. UU. dice [30 a 60](https://www.weather.gov/spotterguide/life). Varias pueden encadenarse.
- **Lo que anuncia la llegada:** ya al crecer [puede haber relámpagos sin lluvia](https://www.nssl.noaa.gov/education/svrwx101/thunderstorms/); al madurar, el aire frío que baja se abre por el suelo como un **frente de ráfagas**, y llegan la lluvia fuerte y muchos rayos.
- **El rayo:** la mayoría queda en las nubes, unas [5 a 10 veces más que los que tocan el suelo](https://www.nssl.noaa.gov/education/svrwx101/lightning/types/). Uno a tierra dura [menos de medio segundo](https://www.weather.gov/mlb/what_is_lightning), y puede ser [una sola descarga o hasta veinte por el mismo camino](https://www.nssl.noaa.gov/education/svrwx101/lightning/types/): por eso parpadea.
- **Cada cuánto:** el servicio de Melbourne (Florida) llama ocasional a [1 a 3 rayos a tierra por minuto, frecuente a 4 a 11 y casi continuo a 12 o más](https://www.weather.gov/mlb/lightning_threat). Son grados de peligro, no un promedio.
- **Cae lejos de la nube:** uno [llegó probablemente desde unos 16 km](https://www.nssl.noaa.gov/education/svrwx101/lightning/faq/), con cielo despejado encima.

## El trueno
El rayo calienta el aire de golpe, y ese aire al abrirse [es el trueno](https://www.nssl.noaa.gov/education/svrwx101/lightning/). La luz llega al instante; el sonido va a [unos 343 m/s a 20 °C y 331 a 0 °C](https://en.wikipedia.org/wiki/Speed_of_sound).

| Rayo a | A 20 °C (1000 m ÷ 343 = 2,92 s por km) | A 0 °C (3,02 s por km) |
|---|---|---|
| 300 m | 0,9 s | 0,9 s |
| 1 km | 2,9 s | 3,0 s |
| 5 km | 14,6 s | 15,1 s |
| 16 km | 47 s | 48 s |

**Con una sola fuente** en esta página: los grados de rayos por minuto, las veinte descargas, las 5 a 10 veces y los 16 km del rayo lejano.

**Hasta dónde se oye:** el servicio de EE. UU. dice [unos 16 km](https://www.weather.gov/safety/lightning-science-thunder); su laboratorio de tormentas, [hasta 40](https://www.nssl.noaa.gov/education/svrwx101/lightning/). No coinciden: depende del aire y del ruido. **De cerca a lejos:** muy cerca, algo que [se rasga y un chasquido seco](https://www.nssl.noaa.gov/education/svrwx101/lightning/); los agudos se pierden antes, y lo lejano queda en un retumbo grave que puede pasar de [30 segundos](https://en.wikipedia.org/wiki/Thunder), porque el rayo mide kilómetros y sus partes llegan en distinto momento.

## La realidad al lado de los juegos
| | La realidad | Lo que se ve en juegos |
|---|---|---|
| Espera del trueno | Unos 3 s por km | Ninguna, una corta al azar o casi la real, pero con rayos que caen cerca (abajo) |
| Cada cuánto, en tormenta | De 1 a 12 o más rayos a tierra por minuto (grados de peligro de una sola oficina) | De uno cada 35 a 69 s hasta unos 10 por minuto |
| Destello | Menos de medio segundo, con parpadeo | Se apaga en unos 0,25 s (*Morrowind*, [comentario del código](https://github.com/OpenMW/openmw/blob/master/apps/openmw/mwworld/weather.cpp)) o en 1 s (*SuperTuxKart*, [código](https://github.com/supertuxkart/stk-code/blob/master/src/graphics/weather.hpp)) |
| Duración de la tormenta | Unos 30 a 60 minutos por celda | *Minecraft*: los truenos quedan activados [3 a 13 minutos](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Storm) (wiki) |
| Hasta dónde se oye | 16 a 40 km, según la fuente | De lo que se dibuja (*S.T.A.L.K.E.R.*) a todo el mapa o casi (*Minecraft*) |

## Qué hacen los juegos con la espera
| Juego | Destello y trueno | Cada cuánto | De dónde sale |
|---|---|---|---|
| Motor de *S.T.A.L.K.E.R.*, en su versión comunitaria OpenXRay | Espera = distancia ÷ 300 (3,3 s por km); el rayo se sortea dentro de la distancia que se dibuja | Un período con ±30 % de azar; a veces un segundo destello enseguida | [En el código](https://github.com/OpenXRay/xray-16/blob/dev/src/xrEngine/thunderbolt.cpp) |
| *RollerCoaster Tycoon 2* (2D visto en diagonal desde arriba), en OpenRCT2 | No mira distancia: entre 1,1 y 2,6 s al azar | Unos 10 truenos por minuto a velocidad normal; cerca de 1 de cada 4 suena sin destello | [En el código](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/world/Weather.cpp); las cuentas son nuestras |
| *Morrowind* (rol 3D), en OpenMW | Juntos. La «distancia» son 4 sonidos y 4 brillos: más brillante, más cerca | Unos 10 por minuto con la frecuencia puesta en 1, según un comentario del código | [En el código](https://github.com/OpenMW/openmw/blob/master/apps/openmw/mwworld/weather.cpp) |
| *SuperTuxKart* (carreras, de código abierto) | Juntos, un solo sonido | Cada 35 a 69 s | [En el código](https://github.com/supertuxkart/stk-code/blob/master/src/graphics/weather.cpp) |
| *Minecraft* | Juntos, y se oye al instante hasta [160.000 bloques](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Weather) | Unos [2,4 rayos por minuto](https://wiki.ronlab.site/content/minecraftwiki_en_all_maxi_2025-11/Storm) en la zona activa alrededor de un jugador, de promedio | La wiki |
| *Ultra Dynamic Weather*, un complemento de clima que se compra para el motor Unreal | De fábrica, una espera muy corta; se puede [subir a la real](https://udswebsite.pages.dev/Documentation/V9/9-3.html) | Se ajusta | Su manual |

Las versiones abiertas copian el comportamiento del original, pero no prueban que el original haga lo mismo cuadro por cuadro. No encontramos que ningún equipo haya explicado **por qué** acorta o quita la espera. **Deducción:**

| Camino | Conviene cuando | Riesgo |
|---|---|---|
| **Real** (distancia ÷ 340) | Juego realista, o contar segundos sirve para algo: saber si la tormenta se acerca | A 5 km nadie relaciona el trueno con su destello |
| **Acortada** (la mitad, o con un tope) | Se quiere la sensación de distancia sin perder la unión | La cuenta de segundos deja de ser cierta |
| **Sin espera** | Estilo de dibujo, partidas cortas, el trueno como señal | De cerca y de lejos se sienten iguales si no cambia el sonido |

En los tres, la distancia sorteada tiene que elegir además el sonido y el brillo, como hace *Morrowind*, y también el volumen (**deducción**).

## Cómo llega y cómo se va
- **Avisar por etapas** (**deducción**): cielo que se oscurece de un lado y destellos mudos; después ráfagas y truenos lejanos; después lluvia y rayos cerca. Al irse, al revés y más lento; el suelo queda mojado.
- **Sirve un aviso barato:** *Ultra Dynamic Weather* tiene, aparte del rayo con trueno, [destellos escondidos en las nubes](https://udswebsite.pages.dev/Documentation/V9/9-3.html).
- **Que no parpadee el estado:** el margen de *Terraria* también vale para la tormenta, que [empieza con 32 km/h de viento y la mitad de lluvia y termina recién al bajar de 26 o de 40 %](https://terraria.wiki.gg/wiki/Thunderstorm).

## El peligro, que sea justo
- **Avisar dónde y cuándo.** *Terraria* junta electricidad sobre el bloque [4 segundos antes de que caiga](https://terraria.wiki.gg/wiki/Thunderstorm), y si algo pasa cerca, se le acumula encima; también daña a quien está en el agua cercana.
- **Por turnos, marcar la casilla.** En *Into the Breach*, según una guía, [las casillas donde caerá la descarga se marcan en amarillo](https://www.gamepressure.com/into-the-breach/combat/z1aa78), y matan al que esté ahí. Lo del terreno [pasa antes de que ataquen los enemigos](https://www.pcgamer.com/into-the-breach-tips/) (prensa): el que queda parado ahí no llega a atacar.
- **Darle una regla que se aprenda:** metal que atrae ([*Zelda*](juegos/naturaleza-y-sistemas.md)), lo alto, el agua.
- **Sin control, cuidado:** Guerrilla [sacó los rayos al azar de *Horizon*](juegos/naturaleza-y-sistemas.md) por injustos.
- **En la realidad** quien oye el trueno [ya está al alcance](https://www.weather.gov/safety/lightning-safety); en un juego, decidir desde qué distancia hay peligro y que se oiga distinto (**deducción**).

## Si no es realista, en 2D, en celular o por turnos
**Deducción**, salvo lo que lleva enlace.

| Caso | Qué cambia |
|---|---|
| **Dibujo o caricatura** | Rayo dibujado en zigzag y trueno junto: nadie reclama. El viento se exagera en capas, ropa y hojas |
| **2D de lado** | El viento es un número con signo; se ve en plantas, lluvia inclinada y partículas; la distancia del rayo es la capa de fondo donde cae |
| **Desde arriba** | El rayo es la casilla y su aviso; el viento, la dirección del humo y la lluvia |
| **Celular** | Muchas veces sin volumen: todo aviso se ve. Pocas partículas; el destello se nota aun en pantalla chica |
| **Por turnos** | La espera se cuenta en turnos; el viento puede cambiar entre turnos y mostrarse antes de elegir |
| **Equipo de una persona** | Un viento de un solo número, tres capas de sonido y el destello con trueno por distancia rinden antes que cualquier simulación |

## Lo que cuesta
- **Plantas** (**deducción** lo de «lo común»): lo común es calcular el movimiento en la placa de video, punto por punto; *Crysis* usa [ondas triangulares, más baratas que las curvas suaves](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis), y suma las fuentes de viento una vez por planta, no por punto.
- **Partículas que leen remolinos:** *Tsushima* [recorre la lista entera y aguanta hasta cientos](https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-).
- **Simular el aire** es lo más caro de hacer y de afinar: solo si el jugador va a jugar con eso.
- **Rayo** (**deducción**): el destello es casi gratis; una luz que además haga sombras, lo caro. El trueno cuesta memoria de sonidos.

## Mareo, destellos y quien no oye
- **Destellos:** como mucho [unos 3 por segundo](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) en una parte grande de la pantalla; el detalle y el porqué, en [Efectos visuales](juegos/efectos-visuales.md). **Deducción:** un rayo que parpadea puede pasarse.
- **Una opción para apagarlos:** la tienen *LEGO Star Wars: The Skywalker Saga* ([rayos y luces estroboscópicas](https://legogamessupport.wbgames.com/hc/en-us/articles/5203935759507-LEGO-Star-Wars-The-Skywalker-Saga-Accessibility-Options)), *Disney Dreamlight Valley* (sin destellos, [la tormenta se ve como lluvia común](https://press-start.com.au/news/playstation/2022/11/02/disney-dreamlight-valleys-latest-update-backtracks-on-an-annoying-feature), prensa) y OpenRCT2 ([en su código](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/world/Weather.cpp)).
- **Mareo:** que las [sacudidas y balanceos de cámara se puedan apagar](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117). **Deducción:** el viento mueve las cosas, no la cámara.
- **Quien no oye:** lo que informa algo va [por más de un sentido](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) y los sonidos importantes [con texto y de qué lado vienen](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104). *Minecraft* (edición Bedrock) sumó [subtítulos de sonidos con dirección](https://www.minecraft.net/en-us/article/closed-captions-for-bedrock-edition).
- **Quien se sobresalta:** volumen del clima aparte y tope al chasquido cercano (**deducción**).

## Qué sale mal
| Falla | Remedio (deducción) |
|---|---|
| Todo se balancea en sincronía, como un reloj | Desfasar cada planta y sumar ráfagas |
| Lluvia, humo y banderas apuntan distinto | Una sola fuente de viento |
| Viento igual dentro de la casa | Zonas de reparo |
| El mismo trueno siempre | Varias tomas por distancia y el tono un poco distinto |
| Destello parejo sin origen | Que una zona del cielo encienda primero y la luz venga de ese lado |
| La tormenta tapa lo que hay que oír | Bajar el ambiente cuando importa |
| Se prende y se apaga como una luz | Etapas con velocidades distintas |
| Rayo que mata sin aviso | Aviso en el lugar y tiempo para salir |

## Cómo se comprueba
- **Un panel** que fije la fuerza y dirección del viento, la etapa de la tormenta y un rayo a una distancia dada.
- **Cronómetro:** del destello al trueno, contra la cuenta elegida.
- **Video cuadro por cuadro:** contar destellos en cada segundo.
- **Con los ojos cerrados:** ¿se sabe si es afuera o adentro, si se acerca o se va? **Sin volumen:** ¿se entiende que hay peligro y dónde?
- **Con personas:** «¿de dónde sopla?», «¿por qué te pegó ese rayo?». Si no saben, no llegó.

## Lo que no se sabe
- No encontramos a un equipo que cuente con números cuánto acorta la espera del trueno ni por qué: los datos son de código publicado y de un manual.
- No se pudo leer la charla de *God of War* (solo su presentación y el resumen de la prensa) ni la de *Tsushima* (la nota que la cuenta).
- Poco de celular y nada de realidad virtual. No encontramos quién mida cuánto marean un viento o una tormenta.
- Con una sola fuente: casi todos los datos de cada juego, la definición de ráfaga y el reparo.

## Temas que faltan
- **Lluvia y nieve:** acumular, mojar, secar; casos: llover bajo techo, huellas.
- **Niebla:** cuánto tapa y a quién; casos: un frente que llega.
- **Mar con temporal:** olas, barco y rayos sobre el agua; casos: un velero, un bote.
- **Plantas al viento:** casos: un campo de pasto, un árbol caído por una ráfaga.
- **Puntería y vuelo con viento:** casos: un tiro largo, un planeador.
- **El rayo que se ve:** ramas, luz sobre el mundo y sombras; casos: un rayo en 2D, uno en 3D.

## Dónde buscar más
- El viento de *Tsushima*, por su programador (charla): https://gdcvault.com/play/1027350/Blowing-from-the-West-Simulating
- Plantas al viento en *Crysis*, con el método: https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis
- Rayos y tormentas, del laboratorio de EE. UU.: https://www.nssl.noaa.gov/education/svrwx101/lightning/
