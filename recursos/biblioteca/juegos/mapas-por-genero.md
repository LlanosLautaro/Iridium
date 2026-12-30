# Los mapas según el género

**Resumen:** qué cambia al diseñar un nivel o un mapa según el género: plataformas, disparos, varios jugadores, sigilo, estrategia, rompecabezas, terror, carreras, rol, mundo abierto, granja y gestión y celular. Qué pide cada uno al espacio, medidas con su fuente, casos de equipos y el error común. Para elegir y arrancar. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar el nivel o el mapa de un juego cuando ya se sabe el género, o cuando se mezclan dos.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. Cada dato lleva su marca: **[oficial]** (norma, guía o documentación de quien manda), **[equipo]** (lo contó quien hizo el juego), **[medición]** (empresa que mide muchos juegos), **[código]** (leído en el programa publicado), **[comunidad]** (medido o resumido por aficionados o prensa), **[manual]** (The Level Design Book) y **Deducción** (nuestro, sin fuente). La materia entera está en [Niveles y mapas](juegos/niveles.md); el paso a paso de un mapa que se camina, en [Diseñar un mapa](juegos/mapas.md).

## En corto
- **Cada género le pide al espacio algo distinto:** primero hay que saber qué tiene que leer o hacer quien juega. **Deducción.**
- **Las medidas salen del movimiento propio** (salto, giro del auto, visión del guardia), no de otro juego. **Deducción.**
- **En casi todos los géneros nadie publicó distancias ni anchos.** Lo publicado está abajo, con su dueño; lo demás se mide probando.
- **Si mezclas dos géneros,** decide cuál manda en cada lugar. **Deducción.**

Palabras: **maqueta** es el nivel hecho con cajas, sin arte; **mirar jugar** es sentar a alguien que no lo conoce y callar; un **cuello** es un paso angosto obligado; una **arena**, una zona cerrada donde se pelea; el **flanco**, el costado por donde se rodea; un **bucle**, un recorrido que vuelve adonde empezó; un **punto de control**, donde se retoma al fallar; **rotar**, pasar de un objetivo a otro; **IA**, lo que mueve a los personajes que no maneja nadie.

## Los géneros comparados
Las columnas «Manda», «Forma típica» y «Error común» son **deducción** nuestra a partir de los casos de abajo.

| Género | Manda | Forma típica | Medida publicada | Error común |
|---|---|---|---|---|
| Plataformas | El salto | Salas en fila | 26 salas por nivel y 6 secretas (un juego) **[equipo]** | El borde del peligro no se ve |
| Disparos con niveles | Líneas de tiro | Cadena de arenas | 20 a 25 personajes en escena (un juego) **[equipo]** | Un solo camino con cobertura |
| Varios jugadores | Justicia | Rutas entre dos bandos | Casi nada oficial | Una ruta es la única buena |
| Sigilo e inmersivo | Ver antes de actuar | Varias entradas, bucles | Pantalla y media (2D, un juego) **[equipo]** | Fallar obliga a repetir la espera |
| Estrategia en tiempo real | Rutas entre bases | Mapa espejado con cuellos | 120 a 140 casillas de lado, 1 contra 1 **[comunidad]** | Un rincón que deja a uno intocable |
| Estrategia por turnos | Leer el tablero | Tablero chico | 8 × 8 casillas (un juego) **[equipo]** | Situaciones sin salida |
| Rompecabezas | Que la idea se vea | Salas o pantallas sueltas | 90 minutos de juego (un juego) **[comunidad]** | No saber qué se puede tocar |
| Terror | No saber del todo | Casa que se abre de a poco | Ninguna | Espacio vacío que ya no asusta |
| Carreras | Ver la curva que viene | Circuito cerrado | 12 m de ancho (pista real) **[oficial]** | Curvas que no dejan ver adónde ir |
| Rol y aventura | Volver y reconocer | Mazmorras, ciudad como base | La IA sube hasta 60° (un juego) **[equipo]** | Salas copiadas y pegadas |
| Mundo abierto y supervivencia | Por qué ir allí | Zonas con señas a la vista | Ninguna que sirva a otro juego | Depender del minimapa |
| Granja y gestión | Lugar para poner cosas | Terreno plano y ampliable | Cuatro recursos al empezar (un juego) **[equipo]** | Un comienzo que depende de la suerte |
| Celular y sesiones cortas | Caber en una pantalla y un rato | Niveles sueltos | 3,1 a 3,5 minutos por sesión (todos los géneros) **[medición]** | Nivel largo y muy difícil |

## Cada género

### Plataformas
- **Pide:** que la distancia se lea antes de saltar. Shovel Knight: Specter of Torment busca que lo difícil sea [saltar el pozo y no adivinar dónde está el borde](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-2-5) **[equipo]**, con margen libre a la entrada y salida de cada pantalla y junto a los puntos de control.
- **Forma, ritmo y guía:** ese juego avanza por salas, y el ritmo alterna salas que exigen con otras que dejan respirar (**deducción**); en el cambio de sala el personaje camina solo un momento, y el equipo lo usa para [adelantar lo que viene](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-2-5) **[equipo]**. Cómo presenta una idea nueva está en [Niveles y mapas](juegos/niveles.md) › Enseñar con el lugar.
- **Medidas:** cada nivel tiene [unas 26 salas normales y 6 secretas](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-1-5), contadas a partir de Mega Man (25) para que duren parecido **[equipo]**. En *Celeste* el código publicado da [carrera máxima de 90 unidades por segundo](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs), salto que se puede sostener 0,2 s y 0,1 s de gracia para saltar después de dejar el borde **[código]**: mide las tuyas igual.
- **Qué contó un equipo:** al hacer que un personaje nuevo rompiera los bloques al saltar de ellos, [cada pasarela de tierra se volvió peligrosa](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-1-5), y enemigos pensados para un nivel pasaron a otro donde andaban mejor **[equipo]**. El mismo equipo dice que [cerca del 90 % de disponer un nivel es acomodar espacios](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-2-5) **[equipo]**.
- **Error y comprobación** (**deducción**): salto que no llega o no se ve. Recorrer cada sala con el movimiento más torpe y mirar dónde mueren los que no lo conocen.

### Disparos con niveles
- **Pide:** dónde taparse y por dónde rodear (**deducción**). El manual aconseja [más cobertura de la justa contra la máquina y menos entre personas](https://book.leveldesignbook.com/process/combat/balance.md), y advierte que un solo camino con cobertura se siente mecánico **[manual]**.
- **Forma, ritmo y guía:** **Deducción:** cadena de arenas unidas por pasillos, con un descanso entre ellas; guían la puerta iluminada y los enemigos que llegan. El lugar de una pelea y sus entradas: [Niveles y mapas](juegos/niveles.md) › El lugar de un encuentro.
- **Medidas:** *Halo* (2001) se diseñó con [20 a 25 personajes en escena y 2 a 4 vehículos](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf) a la vez, con la pelea pensada en ciclos de 30 segundos y el propósito del lugar en tramos de 3 minutos **[equipo]**. No publicaron distancias.
- **Qué contó un equipo:** para la campaña de *Titanfall 2* (2016), cada diseñador armaba en [unos días un prototipo suelto, sin arte: hicieron entre 100 y 200](https://gamedeveloper.com/design/understanding-i-titanfall-2-i-s-action-block-level-prototyping-process), y después [juntaron los buenos en niveles; un rompecabezas de grúas terminó siendo un tramo de una misión](https://www.gamesradar.com/the-making-of-titanfall-2-how-building-blocks-buddy-robots-and-half-life-led-to-one-of-the-freshest-fps-in-years/) **[equipo]**. En *Halo*, con enemigos más duros, los que [vieron bien la dificultad pasaron de 52 % a 92 %](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf) **[equipo]**. Valve, con *Half-Life 2*, armaba [15 minutos de juego en bruto, los probaba y con eso ordenaba la semana](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf) **[equipo]**.
- **Error y comprobación** (**deducción**): un solo camino con cobertura, o arenas iguales y sin flanco. Jugar cada una de tres maneras (de frente, rodeando y quieto en el mejor puesto).

### Mapas para varios jugadores
- **Pide:** que ambos bandos tengan una oportunidad. Lo más simple es la [simetría; lo asimétrico cuesta mucho más](https://book.leveldesignbook.com/process/combat/balance.md) **[manual]**. Un diseñador de *Overwatch* dice que los mapas de control [necesitan simetría, los de escolta un camino principal](https://overwatch.blizzard.com/en-us/news/23609156/next-stop-kanezaka/), y en ambos el viaje desde la base al objetivo tiene que estar bien medido (*feel just right*) **[equipo]**, sin dar cifra.
- **Forma, ritmo y guía:** **Deducción:** dos o tres rutas con un punto donde chocar; el ritmo lo marca la ronda; cada ruta con nombre propio y una seña distinta, para poder avisar por voz. Red y justicia en línea: [Jugar con otros](juegos/multijugador.md).
- **Medidas:** no encontramos cifra oficial de cuánto tarda rotar entre puntos; lo que circula es de guías de aficionados y no lo ponemos.
- **Qué contó un equipo:** el autor de *Dust II* (2001) cuenta que copió la [forma del mapa anterior, un ocho con brazos](https://www.johnsto.co.uk/design/making-dust2), puso un lugar para pelear de cerca y otro para tiros largos, y los arcos hacen de cuello y cortan líneas de tiro; sumó flechas a las bases por consejo de otro estudio, y abrió un hueco para que la segunda se recorriera mejor **[equipo]**. En *Fracture* de *Valorant*, la primera versión dejaba a los defensores [una sola vuelta por su base y los atacantes los encerraban](https://playvalorant.com/en-us/news/dev/controlled-ruptures-making-valorant-s-fracture/): agregaron otra más segura **[equipo]**. En *High Ground* de *Halo 3*, la [altura de la torre del francotirador se fijó para que se llegara con la plataforma de salto](https://www.pcgamer.com/uk/what-made-halo-3s-high-ground-a-great-map-according-to-the-people-who-made-it) **[equipo]**.
- **Error y comprobación** (**deducción**): una ruta o un puesto que siempre gana. Contar muertes y victorias por lado y por ruta, y cambiar de bando entre rondas.

### Sigilo y simulación inmersiva
(*Simulación inmersiva:* juegos con muchas maneras de resolver, como *Dishonored*.)
- **Pide:** ver al guardia, planear y poder huir. *Mark of the Ninja* (2012, de lado) hace la [luz y la sombra de todo o nada](https://gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules) y dibuja el campo de visión del guardia y el aro que hará un ruido antes de hacerlo **[equipo]**.
- **Forma, ritmo y guía:** **Deducción:** varias entradas, escondites y bucles; se alterna mirar desde un lugar seguro y actuar; guían las luces, las sombras y un puesto alto desde donde ver. Las rutas que se ven entre sí de *Dishonored 2*: [Niveles y mapas](juegos/niveles.md) › Qué cambia según el género.
- **Medidas:** el mismo equipo pone el espacio de un encuentro en 2D en [la pantalla más media o tres cuartos en cada dirección](https://gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules); más grande, la gente se pierde. Es una observación suya, sin estudio **[equipo]**.
- **Qué contó un equipo:** los niveles abiertos en 2D les salieron muy mal y los cambiaron por espacios chicos; y pusieron [un punto de guardado entre cada encuentro](https://gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules), porque quien pierde minutos repite lo seguro y no prueba **[equipo]**. *Deathloop* tiene cuatro zonas que [cambian con la hora y dan 16 variantes](https://www.gamesradar.com/how-deathloops-murder-puzzle-turns-4-levels-into-16-using-secrets-you-might-not-even-find/) **[equipo]** (contado a la revista Edge).
- **Error y comprobación** (**deducción**): fallar obliga a repetir la espera. Probar qué pasa al ser visto en cada sala: ¿hay salida y vuelta a la calma?

### Estrategia en tiempo real
- **Pide:** rutas entre bases, cuellos y lugares para expandirse (**deducción**). En *StarCraft II*, Blizzard pide además que [con dos pilones (un edificio chico) no se pueda dejar un cañón de defensa donde los obreros no lleguen](https://news.blizzard.com/en-gb/article/20521249/mastering-mapmaking-part-two) **[oficial]**; sus otros consejos están en [Niveles y mapas](juegos/niveles.md).
- **Forma, ritmo y guía:** **Deducción:** mapa espejado, la primera expansión cerca y fácil de defender, las demás en disputa; el ritmo va de construir a chocar; guían el minimapa y los acantilados.
- **Medidas:** una guía de la comunidad da, para *StarCraft II*, [casillas de lado: 120 a 140 para 1 contra 1, 140 a 160 para 2 contra 2 y 160 a 190 para 4 contra 4](https://code.tutsplus.com/starcraft-ii-level-design-introduction-and-melee-maps--gamedev-3304t) **[comunidad]**.
- **Qué contó un equipo:** en una versión de un mapa, los soldados de tierra no alcanzaban a una nave que atacaba a los obreros; [sumaron terreno para que siempre se la pudiera correr](https://news.blizzard.com/en-gb/article/20521249/mastering-mapmaking-part-two) **[oficial]**.
- **Error y comprobación** (**deducción**): un rincón injusto. Recorrer cada base probando cada unidad especial, y cronometrar de base a base.

### Estrategia por turnos
- **Pide:** que el tablero se lea entero y la jugada del rival se anticipe (**deducción**). *Into the Breach* (2018) [muestra lo que harán los enemigos](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-) **[equipo]**.
- **Forma, ritmo y guía:** tablero chico y peleas cortas (**deducción**, por *Into the Breach*), con pocos tipos de terreno y cada uno con un efecto visible.
- **Medidas:** [8 × 8 casillas](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-); con ese tamaño les salía más barato hacer 100 mapas a mano que un generador **[equipo]**.
- **Qué contó un equipo:** prohibieron [dos edificios en diagonal o en L](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-), porque un enemigo metido en el rincón dejaba sin respuesta; y avisan que [un enemigo de más pasa una pelea de divertida a imposible](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-) **[equipo]**.
- **Error y comprobación** (**deducción**): situaciones sin salida. Para cada comienzo, comprobar que exista al menos una salida.

### Rompecabezas
- **Pide:** ver qué se puede usar y aprender la regla sin texto (**deducción**). *The Witness* (2016) [no tiene tutorial ni pistas](https://blog.playstation.com/2015/09/21/the-witness-inside-one-of-2016s-most-important-games-2/); su autor tomó como ejemplo a evitar la sala con botones que no se sabe qué hacen **[equipo]**.
- **Forma, ritmo y guía:** **Deducción:** una sala, una idea; la siguiente la combina; el jugador puede dejar una y volver; guían lo que resalta del fondo y lo que responde al tocarlo.
- **Medidas:** *The Witness* tiene [más de 600 rompecabezas](https://blog.playstation.com/2015/09/21/the-witness-inside-one-of-2016s-most-important-games-2/) **[comunidad]** (quien firma la nota), y su autor estima ahí unas 100 horas para todo **[equipo]**. *Monument Valley* (2014) [se completa en unos 90 minutos](https://www.pocketgamer.biz/feature/58906/stairway-to-heaven-the-making-of-monument-valley/) **[comunidad]** (la nota).
- **Qué contó un equipo:** en *Monument Valley* tres diseñadores se pasaban cada nivel y, ante la duda, elegían lo más elegante, [a veces bajando la dificultad o quitando el rompecabezas](https://www.pocketgamer.biz/feature/58906/stairway-to-heaven-the-making-of-monument-valley/) **[equipo]**. Los probadores de *Portal*: [Niveles y mapas](juegos/niveles.md) › Enseñar con el lugar.
- **Error y comprobación** (**deducción**): no saber qué se puede tocar, y resolver al azar o por un atajo. Pedir al que prueba que diga qué cree que hay que hacer antes de tocar.

### Terror
- **Pide:** vista cortada, sonido y poco alivio ([Diseñar un mapa](juegos/mapas.md)). La tensión en el lugar: [Sonido y tensión](juegos/sonido-y-tension.md); el guardado que se usa como amenaza y los tiempos de pico y alivio: [Diseñar un mapa](juegos/mapas.md).
- **Forma, ritmo y guía:** la mansión de *Resident Evil* (1996) es un laberinto que [se vuelve contra quien juega con pasillos estrechos, trampas y cámaras fijas](https://www.gamesradar.com/hostile-architecture-resident-evils-spencer-mansion-wants-to-kill-you) **[comunidad]** (análisis de prensa). El ritmo alterna pasillos tensos con un cuarto de respiro, y guían las puertas cerradas y el mapa que se completa (**deducción**).
- **Medidas:** no encontramos ninguna publicada.
- **Qué contó un equipo:** el director de *Amnesia* cuenta que [no conviene detallar temprano porque todo cambia](https://www.gamedeveloper.com/design/four-ways-to-design-for-horror-from-i-amnesia-i-dev-frictional-games), que en su juego siguiente, *Soma*, planifican cada nivel en una hoja (luz, ánimo, cuántos enemigos), que las pruebas de ajenos dicen poco del miedo y lo juegan ellos de noche, y que tiraron partes grandes muy tarde **[equipo]**.
- **Error y comprobación** (**deducción**): espacio vacío que ya no asusta. Jugarlo entero de una sentada y marcar dónde ya no pasa nada.

### Carreras
- **Pide:** ver a tiempo la curva y tener dónde pasar (**deducción**). La norma real de circuitos (FIA) pide, para una pista permanente nueva, [ancho de al menos 12 m, con los cambios de ancho lo más suaves posible; la zona de largada de al menos 15 m de ancho hasta salir de la primera curva, y de preferencia 250 m de distancia entre la largada y esa curva](https://www.fia.com/file/51951/download) **[oficial]** (seguridad de autos reales, no de juegos).
- **Forma, ritmo y guía:** circuito cerrado (**deducción**), con curvas y rectas que se alternan (**deducción**); la misma norma recomienda [no pasar de 7 km y limita las rectas a 2 km](https://www.fia.com/file/51951/download) **[oficial]**. **Deducción:** guían los bordes, el color del piso y una seña antes de cada curva. Las cifras de carriles de un analista: [Niveles y mapas](juegos/niveles.md).
- **Qué contó un equipo:** en *Mario Kart World*, con muchas curvas [se perdía de vista adónde se iba](https://www.nintendo.com/en-gb/News/2025/May/Ask-the-Developer-Vol-18-Mario-Kart-World-Chapter-2-2832717.html) y con rectas largas aburría: sumaron trucos (rieles, paredes) para darle algo que hacer a la recta; dicen que con hora y clima fijos es más fácil dibujar un camino claro, y al hacerlos cambiar tuvieron que revisar cada variante **[equipo]**.
- **Error y comprobación** (**deducción**): una curva ciega o un atajo que rompe la carrera. Vueltas cronometradas de varios jugadores y mapa de dónde se salen.

### Rol y aventura: mazmorras y ciudades
(*Mazmorra:* un lugar cerrado con su recorrido propio.)
- **Pide, forma, ritmo y guía:** que se quiera volver y se reconozca cada sitio; la ciudad o el campamento como base y lugares cerrados que salen de ella; se alterna salida y regreso, y guían las señas y el objetivo a la vista. **Deducción.**
- **Medidas:** en *Skyrim* (2011) [la IA sube hasta 60°, aunque se ve mejor entre 30° y 45°](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design) **[equipo]**; sus medidas de puerta y paso están en [Diseñar un mapa](juegos/mapas.md). En *Like a Dragon* (2020), la ciudad de Ijincho es [3 a 4 veces la de Kamurocho, sin contar mazmorras](https://www.siliconera.com/2019/09/07/yakuza-like-a-dragons-ijincho-will-be-3-4-times-the-size-of-kamurocho/) **[equipo]** (entrevista a la revista Famitsu).
- **Qué contó un equipo:** en el juego anterior a *Skyrim*, Bethesda [pegaba salas ya armadas y muchos jugadores las notaron repetidas; desde entonces arma con piezas chicas](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design) **[equipo]** (cuántas personas y piezas: [Los entornos](juegos/entornos.md)). Nintendo achicó las mazmorras de *Breath of the Wild* porque [vio que la gracia estaba en llegar a ellas](https://nintendoeverything.com/aonuma-on-how-nintendo-approached-making-dungeons-in-zelda-breath-of-the-wild/), y sin brújula porque el objetivo se ve **[equipo]**. En la serie *Like a Dragon*, los edificios japoneses con muchos locales hacen que [al cruzar una pared o subir una escalera cambie la escena](https://80.lv/articles/like-a-dragon-devs-on-the-effective-reuse-of-kamuroch-map-assets): una ciudad chica da mucho **[equipo]**.
- **Error y comprobación** (**deducción**): salas copiadas y pegadas. Pedir que alguien vuelva a un sitio sin mapa; si no sabe, falta una seña.

### Mundo abierto y supervivencia
- **Pide:** un motivo para ir y algo visible que guíe. Cómo se reparte un mundo: [Mundos](juegos/mundos.md); señas, densidad y siete mapas medidos: [Diseñar un mapa](juegos/mapas.md); la forma del suelo: [El terreno](juegos/terreno.md).
- **Forma, ritmo y guía:** zonas con peligro creciente desde el inicio; el ritmo es salir y volver (**deducción**). Cómo guía *Ghost of Tsushima* sin minimapa está en [Mundos](juegos/mundos.md).
- **Medidas:** no encontramos una distancia publicada entre un lugar y el siguiente que valga para otro juego; las de densidad están en [Diseñar un mapa](juegos/mapas.md).
- **Qué contó un equipo:** en *Ghost of Tsushima*, el viento que hoy guía nació como idea de estilo en el primer mes y, años después, al probarlo como guía, [en una semana andaba](https://www.androidcentral.com/ghost-tsushima-creative-director-interview) **[equipo]**.
- **Error y comprobación** (**deducción**): mucho terreno sin motivo, o no saber ir sin mirar el minimapa. Caminar cada ruta con reloj y anotar el hueco más largo sin nada nuevo.

### Granja y gestión
- **Pide:** espacio para poner cosas, que crezca, y distancias que no cansen al repetirlas cada día. **Deducción.**
- **Forma, ritmo y guía:** un terreno propio y un pueblo o zonas de recursos alrededor; el ritmo lo pone el ciclo del juego (día, turno, cadena de producción), más que el recorrido; guían los caminos entre la casa, lo propio y el pueblo. **Deducción.** *Stardew Valley* la hizo [una sola persona en al menos cuatro años y medio](https://gamedeveloper.com/design/road-to-the-igf-concernedape-s-i-stardew-valley-i-) **[equipo]**.
- **Medidas:** en *Factorio* el comienzo tiene [solo hierro, cobre, carbón y piedra, en manchas juntas de cantidad previsible, y siempre agua; petróleo y uranio quedan fuera](https://www.factorio.com/blog/post/fff-258) **[equipo]**.
- **Qué contó un equipo:** ese comienzo cambió porque había quien [regeneraba el mapa hasta que saliera bueno](https://www.factorio.com/blog/post/fff-258) **[equipo]**. En la isla que se administra dentro de *Like a Dragon: Infinite Wealth*, lo más difícil fue [dejar el suelo bastante plano para poner muebles sin que dejara de parecer una isla](https://automaton-media.com/en/interviews/exclusive-like-a-dragon-series-artists-talk-about-their-passion-for-designing-hostess-clubs-and-movie-billboards-players-wish-were-real/), y la agrandaron para que entraran más objetos **[equipo]**.
- **Error y comprobación** (**deducción**): un comienzo que depende de la suerte. Generar muchos comienzos y revisar que todos alcancen para el primer paso.

### Celular y sesiones cortas
- **Pide:** caber en la pantalla y en un rato libre (**deducción**). En 2025 la [sesión mediana de un juego de celular duró 3,1 a 3,5 minutos](https://investgame.net/wp-content/uploads/2026/01/2026-01-27-2026-mobile-pc-benchmarks_compressed.pdf) (todos los géneros) **[medición]** (GameAnalytics).
- **Forma, ritmo y guía:** niveles sueltos de una pantalla, con entrada y salida claras; se alterna uno difícil con uno liviano, y guía la propia pantalla, con lo que se toca a la vista (**deducción**). Lo que se toca mide al menos [48 dp, unos 9 mm](https://support.google.com/accessibility/android/answer/7101858) **[oficial]** (un *dp* es la unidad de Android que no cambia con la densidad de la pantalla).
- **Qué contó un equipo:** King (*Candy Crush*) halló que [cuanto más largo un nivel, menos probable que sea divertido, y que uno muy difícil tiene que ser muy corto](https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/); miden aparte la diversión (cuánto aguanta antes de abandonar) y la dificultad, y arreglan los niveles menos divertidos **[equipo]**. Su nivel 65, muy difícil, fue el que más ganó y el que más gente perdió. *Monument Valley*: solo [la mitad de quienes empezaron lo terminó](https://techcrunch.com/2015/01/15/monument-valley-team-reveals-the-cost-and-reward-of-making-a-hit-ios-game) pese a ser corto **[equipo]**.
- **Error y comprobación** (**deducción**): un nivel largo y muy difícil, que no entra en el rato. Medir cuánto tarda alguien nuevo y cuántos intentos necesita.

## Mapas concretos medidos
| Juego (año) | Dato | De dónde sale |
|---|---|---|
| *Specter of Torment* (2017) | 26 salas y 6 secretas por nivel | **[equipo]** (blog de Yacht Club) |
| *Celeste* (2018) | Correr 90 unidades/s; salto sostenido 0,2 s | **[código]** (`Player.cs` publicado) |
| *Halo* (2001) | 20 a 25 personajes en escena | **[equipo]** (diapositivas de Bungie) |
| *Mark of the Ninja* (2012) | Encuentro: pantalla + 0,5 a 0,75 | **[equipo]** (Klei, en Game Developer) |
| *Deathloop* (2021) | 4 zonas, 16 variantes | **[equipo]** (Arkane a Edge, vía GamesRadar) |
| *StarCraft II* (2010) | 1 contra 1: 120 a 140 casillas de lado | **[comunidad]** (guía en Tuts+) |
| *Into the Breach* (2018) | Tablero de 8 × 8 | **[equipo]** (Subset, en Game Developer) |
| *The Witness* (2016) | Más de 600 rompecabezas | **[comunidad]** (nota del blog de PlayStation) |
| *Monument Valley* (2014) | Se completa en unos 90 minutos | **[comunidad]** (nota de PocketGamer.biz) |
| *Skyrim* (2011) | La IA sube pendientes de hasta 60° | **[equipo]** (charla de Bethesda) |
| *Like a Dragon* (2020) | La ciudad, 3 a 4 veces la anterior | **[equipo]** (Famitsu, vía Siliconera) |

## Lo que comparten todos
- **Primero las medidas de quien juega,** y con ellas todo lo demás ([manual](https://book.leveldesignbook.com/process/blockout/metrics.md)) **[manual]**.
- **Maqueta y mirar jugar antes del arte** ([Niveles y mapas](juegos/niveles.md) › En qué orden se hace).
- **Fallar tiene que costar poco y enseñar algo.** **Deducción,** apoyada en *Ninja* y *Candy Crush*.
- **El espacio muestra antes de pedir:** el salto, el guardia, la jugada del enemigo. **Deducción.**

## Cuando se mezclan dos géneros
*Into the Breach* es estrategia y su equipo dice que [se siente como un rompecabezas](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-) al no haber azar **[equipo]**. **Deducción:** en cada lugar manda un género. Hay un ejemplo de supervivencia con disparos en [Diseñar un mapa](juegos/mapas.md). Si dos piden cosas opuestas (el plataformas, ver el borde; el terror, no ver), decide en cuál de los dos puede perder el jugador en ese lugar y protege ese.

## En 2D: de lado y desde arriba
| | De lado | Desde arriba o en diagonal |
|---|---|---|
| Lo que manda | La altura: pozos, paredes, techos | El dibujo del piso: caminos y muros |
| Se guía con | Qué entra en pantalla y la forma del suelo | Señas, colores, luz |
| Riesgo | Saltos a ciegas fuera de pantalla | Que todo se vea igual |

**Deducción** toda la tabla; el equipo de *Mark of the Ninja* cree que en 2D [no se arma en la cabeza un espacio tan grande como en 3D](https://gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules) **[equipo]**.

## Una persona sola
**Deducción:**
- Elige un género de espacios chicos y repetibles (salas, tableros, pantallas): se prueban en minutos.
- Pocas piezas que combinan bien rinden más que muchas únicas (el caso de *Skyrim*).
- A mano antes que un generador mientras sean cerca de cien tableros chicos o menos (la cuenta de *Into the Breach*).
- Que alguien ajeno lo juegue: es lo que una persona sola no puede hacerse a sí misma.

## Para empezar tu mapa
1. **Escribe en una frase** qué hace y qué siente quien juega.
2. **Di cuál es el género** y lee su sección: qué pide, qué medida hay y su error.
3. **Mide el movimiento propio** en un cuarto de prueba (salto, carrera, visión, giro).
4. **Dibuja tres o cuatro opciones** de forma y elige una.
5. **Arma en cajas un solo trozo** (una sala, una arena, un tablero, una curva) y juégalo.
6. **Que lo juegue otra persona** sin explicarle nada; anota dónde se traba.
7. **Corrige, y recién después** repite el trozo y vístelo. **Deducción** todo el orden.

## Lo que no se sabe
- No encontramos publicadas distancias, anchos ni tiempos entre lugares para casi ningún género: las de plataformas, sigilo y estrategia son de un juego cada una y no son reglas.
- Sin equipo que cuente medidas: terror, granja (salvo el comienzo), rol en ciudades (salvo cuánto creció una) y mapas para varios jugadores.
- La guía de tamaños de *StarCraft II* es de aficionados y vieja; el análisis de *Resident Evil*, de prensa.
- De varios casos hay una sola fuente. No se vieron charlas en video.

## Temas que faltan
Cada género a fondo, con casos:
- **Plataformas:** saltos, ritmo y secretos; casos: *Celeste*, *Super Mario*, *Hollow Knight*.
- **Disparos con niveles:** encuentros en cadena; casos: *Half-Life 2*, *Halo*, *DOOM* (1993).
- **Varios jugadores:** carriles, aparición y equilibrio; casos: *Dust II*, *Summoner's Rift*, arenas de *Quake III*.
- **Sigilo y simulación inmersiva:** rutas y guardias; casos: *Dishonored 2*, *Hitman*, *Thief*.
- **Estrategia en tiempo real:** bases y cuellos; casos: mapas de *StarCraft II*, *Age of Empires II*.
- **Estrategia por turnos:** tableros que se leen; casos: *Into the Breach*, *XCOM*.
- **Rompecabezas:** orden de las salas; casos: *Portal*, *The Witness*.
- **Terror:** la casa que se abre; casos: *Resident Evil*, *Alien: Isolation*.
- **Carreras:** trazado y atajos; casos: *Mario Kart*, *Gran Turismo*.
- **Rol y aventura:** mazmorras y ciudades; casos: santuarios de *Zelda*, *Skyrim*, Kamurocho.
- **Mundo abierto y supervivencia:** recursos y riesgo; casos: *Breath of the Wild*, *The Long Dark*.
- **Granja y gestión:** crecer el terreno; casos: *Stardew Valley*, *Factorio*, *Two Point Hospital*.
- **Celular:** niveles cortos y su curva; casos: *Candy Crush*, *Monument Valley*.
- **Otros géneros** que esta página no cubre: pelea, deportes, ritmo, *roguelikes* (salas que se arman al azar).

## Dónde buscar más
- El manual libre de diseño de niveles: https://book.leveldesignbook.com/
- El autor de *Dust II* cuenta cómo lo hizo: https://www.johnsto.co.uk/design/making-dust2
- La charla de Bethesda sobre armar con piezas: https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design
