# Niveles y mapas: el lugar donde se juega

**Resumen:** la página general de los niveles y mapas de cualquier juego: qué es un nivel, el espacio y lo que provoca, recorridos, ritmo, orientarse y ayudar al que se pierde, enseñar con el lugar, el sitio de un encuentro, secretos y llaves, 2D y 3D, qué cambia por género y tamaño, el orden para un primer nivel, medidas, accesibilidad, qué sale mal y en qué no se ponen de acuerdo. Antes del primer nivel y cuando la gente se pierde o se aburre. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar a pensar los niveles o mapas de cualquier juego, antes de dibujar el primero, y cuando la gente se pierde, se aburre o no entiende qué hacer en un lugar.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan quienes hicieron esos juegos, un manual libre y cursos universitarios. **Deducción:** marca lo que sacamos nosotros, sin fuente. Los ejemplos pesan hacia juegos de Europa, Estados Unidos y Japón, y las medidas, hacia la acción en 3D.

## En corto
- **Un nivel es una porción de juego con uno o más objetivos, pensada para jugarse de una vez.** Diseñarlo es decidir por dónde se va, qué se encuentra y en qué orden.
- **El espacio dice cosas sin texto:** un pasillo encierra, una plaza expone, una altura manda.
- **Se prueba con cajas antes de vestirlo.** El arte temprano fija los errores.
- **Primero las medidas del que juega;** todo lo demás se mide con ellas.
- **Una idea nueva se enseña sola, se complica, se da vuelta y se remata.**
- **El plano no dice si funciona;** lo dice mirar jugar a alguien.
- El paso a paso de un mapa que se camina, con siete mapas famosos medidos, está en [Diseñar un mapa](juegos/mapas.md). Aquí está la materia entera.

## Qué es, y qué no
[The Level Design Book](https://book.leveldesignbook.com/introduction), un manual libre, define un nivel como el espacio donde pasa el juego, y el diseño de niveles (*level design*) como planear y construir esos espacios, aunque avisa que habla sobre todo de disparos en primera y tercera persona. La [Universidad Complutense](https://www.fdi.ucm.es/profesor/fpeinado/courses/gamedesign/gamedesign_levels_es.pdf) lo define como una porción del juego con objetivos claros, para jugarse en una sesión. «Mapa» suele sonar a espacio libre y «nivel» a recorrido guiado, pero el manual las usa como sinónimos.

| No es lo mismo | Qué decide | Dónde sigue |
|---|---|---|
| Diseño de niveles | Qué hace el jugador en este lugar y en qué orden | Esta página |
| Diseño de mundo | Cómo se conectan barrios y regiones, a escala de urbanismo | [Mundos](juegos/mundos.md) |
| Arte del entorno | Cómo se ve: modelos, texturas, desgaste | Se hace después, sobre lo ya probado |
| Diseño de juego | Las reglas que todos los niveles usan | [El diseño de juegos](juegos/diseno-de-juegos.md) |

En muchos equipos una sola persona hace varias. El manual distingue el sentido industrial (sin el arte) del amplio (todo lo que hay en el lugar), y el jugador vive el amplio.

## El espacio y lo que provoca
El vocabulario viene de la arquitectura. Christopher Totten, que escribe sobre ese cruce, [describe tres tamaños](https://gamedeveloper.com/design/designing-better-levels-through-human-survival-instincts) (lo que provoca y para qué sirve es, en parte, **deducción**):

| Espacio | Qué es | Qué suele provocar | Sirve para |
|---|---|---|---|
| Estrecho (*narrow*) | Apretado, casi sin poder moverse | Encierro, vulnerabilidad | Terror, emboscada, frenar |
| Íntimo (*intimate*) | Ni apretado ni enorme, justo para lo que puedes hacer | Control | Enseñar, descansar |
| Panorama (*prospect*) | Amplio y abierto, se te ve | Exposición | Mostrar la meta, pelear, asombrar |

Totten agrega que lo íntimo **crece con las habilidades**: con un salto más largo, el mismo cuarto queda cómodo.

**Refugio y vista** (*prospect-refuge*) es una teoría de [Jay Appleton](https://en.wikipedia.org/wiki/Jay_Appleton): buscamos dos cosas, ver lejos (oportunidad) y estar a salvo (refugio). Un artículo sobre [*Metal Gear Solid V*](https://gamedeveloper.com/design/prospect-and-refuge) (sigilo en 3D) la aplica: lo abierto deja que te sigan con la vista; el refugio, mirar y planear desde adentro. El manual, en cambio, sostiene que [sirve poco para diseñar niveles](https://book.leveldesignbook.com/process/blockout/massing/prospect-refuge): en un juego, lo seguro depende de las reglas más que de la forma del lugar (› En qué no están de acuerdo).

**Alto y bajo.** La altura muestra el tamaño y la dirección ([Totten](https://gamedeveloper.com/design/excerpts-from-an-architectural-approach-to-level-design)). El manual aconseja [moderación](https://book.leveldesignbook.com/process/layout/flow/verticality): una caída sin vuelta obliga a seguir, en un mismo punto casi nunca hay más de tres pisos, y los disparos con mando evitan grandes desniveles porque apuntar hacia arriba cuesta. En 2D la altura es la mitad del juego: el hueco, la pared y el techo son las reglas del salto ([Controles y sensación](juegos/controles-y-sensacion.md)).

**La escala se mide contra el cuerpo del jugador.** El manual aconseja, al armar con cajas, [paredes de 1,5 a 2 veces la figura y pasillos del doble de su ancho](https://book.leveldesignbook.com/process/blockout). Las cifras de partida están en › Medidas.

## El recorrido
El **camino principal** (*critical path*) es [por donde se espera que vaya quien quiere terminar](https://book.leveldesignbook.com/process/layout/criticalpath); el resto es opcional. Borrar en el plano todo lo opcional muestra cuánto se hace de verdad. La **circulación** son [los pasillos, escaleras y calles que unen lugares](https://book.leveldesignbook.com/process/layout/flow/circulation), y la **fluidez** (*flow*, no confundir con el estado de concentración que ve [El jugador](juegos/jugador.md)) es [cómo se siente moverse por ellos](https://book.leveldesignbook.com/process/layout/flow). No hay una buena para todo: un juego rápido la quiere sin tropiezos; uno de terror, con trabas.

| Forma | Cómo es | Conviene cuando | Riesgo |
|---|---|---|---|
| Lineal | Un solo camino | Importan el ritmo, la enseñanza y las escenas | Se siente un pasillo |
| Ramificado | Se abre en opciones que se vuelven a juntar | Varias maneras de resolver | Que todas den lo mismo |
| Central (*hub*) | Una base con brazos, como BioShock | Elegir sin perderse | Volver se vuelve trámite |
| En bucle | Termina donde empezó, o se cruza consigo | Sigilo, mazmorras, atajos | Repetir sin algo nuevo |
| Carriles (*lanes*) | Dos puntas unidas por una a tres rutas | Varios jugadores | Una ruta es la única buena |
| Abierto | Se va donde se quiere | Explorar es el juego | Vacío y sin rumbo |

El manual cataloga estas formas como [tipologías](https://book.leveldesignbook.com/process/layout/typology) (también la **arena**, una zona cerrada donde se pelea, redonda y con algo que tape en el medio) y advierte que es fácil quedar atrapado en ellas. Cuáles sirven al mundo entero, en [Mundos](juegos/mundos.md). Hay quien traza el camino primero y quien lo pone después: en *GoldenEye 007* (disparos en 3D) los niveles [se hicieron antes que los objetivos](https://book.leveldesignbook.com/process/layout/criticalpath), y salieron poco lineales.

## Ritmo e intensidad
El **ritmo** (*pacing*) es [el orden y la cadencia de lo que pasa](https://book.leveldesignbook.com/process/preproduction/pacing), y un **momento** (*beat*) es un trozo pequeño que se puede mover. El manual mira cinco cosas: alcance, jerarquía, causa, información e intensidad. Para dibujarlo, una lista de momentos, un diagrama de flujo o una curva de intensidad de 0 a 10; Valve usó cuatro tipos de momento (explorar, pelear, escena y rompecabezas) en *Half-Life 2: Episode Two* y *Left 4 Dead*. Se puede **apilar momentos**: construir muchos sueltos y después ordenarlos, como *Portal* (rompecabezas en 3D). Una **escena grande** (*set piece*) es cara, y si admite tres finales cuesta como tres. En plataformas en 2D, el estudio de *Specter of Torment* lo llama [subir y bajar en ciclos](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-2-5).

La duración y el descanso, con los tiempos de *Left 4 Dead*: [Diseñar un mapa](juegos/mapas.md).

## Orientarse
**Orientarse** (*wayfinding*) es [saber dónde estás y cómo llegar](https://book.leveldesignbook.com/process/blockout/wayfinding). Las cinco cosas con que se arma un mapa mental (caminos, bordes, barrios, cruces y señas), de Kevin Lynch, están en [Diseñar un mapa](juegos/mapas.md).

| Ayuda | Cómo guía | Cuidado |
|---|---|---|
| Hacia dónde mira el jugador al entrar | Lo primero que ve es lo que hace | Si se gira, se pierde |
| Seña grande (*landmark*) | Siempre se sabe hacia dónde queda | Que se vea desde donde importa |
| Luz, color y contraste | El ojo va a lo distinto | El color solo no alcanza para todos |
| Migas de pan (monedas, objetos) | Muestran el paso siguiente | Se vuelven rutina |
| Movimiento y sonido | Llaman aunque no mires | Compiten entre sí |
| Caminos y líneas (un sendero, una cañería, el piso) | El ojo y los pies los siguen | No está probado que las líneas guíen (› En qué no están de acuerdo) |
| Carteles y mapa | Informan directo | Obligan a leer y a parar |

[Unity resume casi las mismas](https://unity.com/blog/level-design-basics) y dice que las migas de pan son de las más confiables, y que no se mira hacia arriba si nada lo pide. El manual ordena las ayudas por cuánto aseguran, con porcentajes que él mismo llama estimaciones sin ciencia: el sonido o un detalle raro, poco; luz, carteles y la composición (cómo se ordenan las formas en lo que se ve), a medias; una escena, un marcador en pantalla o una pared, casi seguro. Valve encuadra con el marco de una puerta la torre a la que hay que ir en *Half-Life 2*, y lanza pájaros hacia arriba para que se mire.

**Con quien se pierde:** las guías de accesibilidad piden que [se pueda saber el objetivo en cualquier momento](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109), con un recordatorio [a pedido o cuando lleva rato sin avanzar](https://gameaccessibilityguidelines.com/indicate-allow-reminder-of-current-objectives-during-gameplay/), o un camino marcado que se pueda atenuar, como en *Fable III* (rol en 3D). **Deducción:** ayuda por capas: primero el lugar; si no basta, una pista; la flecha, a pedido.

## Enseñar con el lugar
Koichi Hayashida, director de *Super Mario 3D Land*, cuenta [cuatro pasos](https://www.gamedeveloper.com/design/the-secret-to-i-mario-i-level-design), los del *kishōtenketsu* (estructura japonesa que [Historia y narrativa](juegos/narrativa.md) explica):

1. **Presentar** la idea donde equivocarse no cuesta.
2. **Desarrollar:** la misma, un poco más difícil.
3. **Dar la vuelta:** un giro que obliga a pensarla distinto.
4. **Rematar:** demostrar que se domina.

Dice que en ese juego fue mucho más riguroso con dar a cada nivel una sola idea central. El manual describe un patrón parecido de tres pasos, [enseñar, probar y torcer](https://book.leveldesignbook.com/process/preproduction/pacing). **Deducción:** combinar viene después, juntando dos ideas que ya se dominan. Casos:

- *Super Mario Bros.* 1-1 (plataformas 2D) se hizo para [enseñar jugando](https://en.wikipedia.org/wiki/World_1-1): el primer enemigo se esquiva saltando (y si te mata, pierdes poco) y algunos pozos tienen piso.
- *Specter of Torment* presenta un enemigo nuevo [dormido y sobre suelo plano](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-2-5), y procura que ninguna idea [aparezca una sola vez ni se estire de más](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-1-5).
- En *Monument Valley* (rompecabezas para celular, con bloques en perspectiva) [solo agregaban un nivel si tenía algo nuevo que decir](https://gamedeveloper.com/design/designing-the-surprise-mobile-game-hit-i-monument-valley-i-), y cada uno debía verse como una pieza de diseño gráfico.
- En los [comentarios de *Portal*](https://theportalwiki.com/wiki/Portal_developer_commentary), los probadores no miraban arriba (pusieron los portales sobre pistones), y una sala metía demasiados conceptos a la vez (agregaron dos cámaras de práctica).

**Deducción:** si hace falta un cartel, el lugar falló o la idea es demasiado rara. Cómo se aprende: [El jugador](juegos/jugador.md).

## El lugar de un encuentro
Aquí solo el lugar (una **cobertura** es cualquier cosa que tapa del tiro o de la vista; un **jefe**, un enemigo grande y especial); la mezcla de enemigos y sus reglas son [del combate](juegos/combate.md), y lo que decide cada uno, [de la IA de los personajes](juegos/ia-de-personajes.md). Un **encuentro** es [una serie de desafíos que admite varias tácticas](https://book.leveldesignbook.com/process/combat/encounter). El manual da tres maneras de dejar que el jugador se prepare: enemigos que no saben que está; un comienzo vacío donde lo sorprenden (con riesgo de muertes repetidas); o un mirador con entrada sin regreso, la más justa. Algunas reglas:

- **Cobertura:** con moderación, porque [tapa lo que hay que ver](https://book.leveldesignbook.com/process/combat/cover); una guía de Epic para *Gears of War* prefiere la baja. Hay lugares mejor sin ninguna, como el de una pelea con un jefe.
- **Entradas:** en *Halo 4* (disparos, varios jugadores) la práctica es [tres entradas a toda zona que se pueda defender y ningún callejón sin salida](https://www.gamedeveloper.com/design/deathmatch-map-design-the-architecture-of-flow).
- **Alturas:** quien está arriba ve más y suele mandar. En *Batman: Arkham Asylum* (acción en 3D) [dominar los puntos altos](https://gamedeveloper.com/design/designing-better-levels-through-human-survival-instincts) hace sentir al jugador más fuerte que sus enemigos. **Deducción:** dale al otro lado una manera de llegar o de taparse.
- **Salidas:** **deducción:** la entrada y la salida se deciden juntas. Una caída sin regreso compromete a pelear; poder irse y volver invita a probar tácticas. Números oficiales de cuántas salidas o a qué altura no hay; lo que se sabe está en [Diseñar un mapa](juegos/mapas.md).

## Lo que el lugar compone, contesta y cuenta
- **Composición:** [el orden visual del nivel](https://book.leveldesignbook.com/process/blockout/massing/composition): qué pesa más y qué se ve desde cada punto. El manual pone primero las masas en el espacio, que se miran desde cualquier lado, y después lo que entra en la pantalla desde un punto (el **encuadre**).
- **Dar respuesta** (*feedback*): que el lugar conteste a lo que haces, con una puerta que se mueve, un sonido o una luz que cambia. **Deducción:** sin eso no se sabe si algo sirvió ([Controles y sensación](juegos/controles-y-sensacion.md)).
- **Contar con el lugar:** lo que pasó se lee en lo que quedó. Cómo, en [Mundos](juegos/mundos.md) y [Historia y narrativa](juegos/narrativa.md). La inmersión es de [El jugador](juegos/jugador.md); los premios que se esconden, de [El diseño de juegos](juegos/diseno-de-juegos.md).

## Secretos, atajos, llaves y puertas
Una **puerta lógica** (*gate*) es [cualquier cosa que frena el paso](https://book.leveldesignbook.com/process/layout/typology/gates): un muro, un salto que todavía no puedes, un enemigo. La de llave exige algo concreto. El manual aconseja **mostrar la cerradura antes que la llave** y recordarla al conseguirla. Los *metroidvania* (mapas que se abren con habilidades) viven de esto; cómo dibujar qué necesita qué, en [Mundos](juegos/mundos.md).

- **Atajos:** un camino que se abre desde el otro lado y devuelve a un lugar conocido ([Diseñar un mapa](juegos/mapas.md)).
- **Secretos:** en *Specter of Torment* salen en [otra dirección que el camino principal, cuestan más y suelen estar detrás de paredes que se rompen](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-5-of-5), siempre con la misma señal visual.

## Interior y exterior, 2D y 3D
**Deducción,** salvo lo que lleve enlace:

| | Interior | Exterior |
|---|---|---|
| Se arma con | Cuartos, puertas, piezas que encajan | Relieve, caminos, señas |
| Controla la vista | Paredes | Lomas, árboles, niebla, distancia |
| Riesgo | Todos los pasillos iguales | Perderse o no encontrar nada |

En **2D** el jugador ve casi todo a la vez: se guía con qué entra en la pantalla y con la forma del suelo. En **3D** no ve lo que tiene atrás: hacen falta señas y sonido, y el encuadre y la cámara son otra materia, la de luz y cámara, sin página todavía. El **motor** es el programa con que se arma el juego (Unity, Unreal, Godot). Un juego visto desde arriba o isométrico (dibujado en diagonal) está en el medio. La Complutense separa además mapas [en una línea, planos, con plantas y en 3D completo](https://www.fdi.ucm.es/profesor/fpeinado/courses/gamedesign/gamedesign_levels_es.pdf).

La forma del suelo al aire libre (pendientes, bordes sin pared invisible, cómo se hace): [Diseñar y hacer el terreno](juegos/terreno.md).

## A mano, por piezas o generado
| Camino | Se gana | Se paga |
|---|---|---|
| A mano | Cada rincón tiene intención | Tiempo |
| Por piezas (*modular kit*) | Muchos lugares con pocas personas | Se notan las repeticiones |
| Generado por reglas | Partidas distintas o gran extensión | Hay que asegurar que se pueda terminar |

Ejemplos medidos (*Skyrim*, *Dead Cells*, *Spelunky*) en [Mundos](juegos/mundos.md); armar por piezas y repartir lo que se encuentra, en [Un mundo que cambia](juegos/mundo.md).

## Qué cambia según el género
| Género | Lo que manda | Regla y de dónde sale |
|---|---|---|
| Plataformas (2D) | La distancia del salto | En *Specter of Torment* el personaje salta 5 casillas (baldosas), pero el nivel rara vez pide [más de 3 o 4](https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-5-of-5): si no se puede, no debe parecer que sí |
| Disparos (3D) | Líneas de tiro y cobertura | Varias entradas y sin callejones (*Halo 4*) |
| Sigilo | Mirar, planear, escapar | Un diseñador de *Hitman 2* pide [bucles para moverse](https://gamedeveloper.com/design/from-pen-and-paper-to-blockouts-how-level-designers-craft-iconic-stealthy-encounters); otro, de *Assassin's Creed Syndicate*, que se pueda resolver a escondidas o a la fuerza |
| Simulación inmersiva (muchas maneras de resolver) | Rutas que se ven entre sí | En la mansión mecánica de *Dishonored 2* evitaron [pasadizos largos](https://www.gamedeveloper.com/design/level-design-deep-dive-i-dishonored-2-s-i-clockwork-mansion) y conectaron a la vista los de servicio con las salas grandes, para no perder a nadie |
| Rompecabezas | Que se vea qué hay para usar | En las primeras salas de *Portal* suele haber una sola solución, para enseñar, y después se abren; con un vidrio [taparon un atajo que hallaron los probadores](https://theportalwiki.com/wiki/Portal_developer_commentary) |
| Terror | No saber del todo | El director de *Amnesia* dice que [la imaginación se agota rápido](https://www.gamedeveloper.com/design/four-ways-to-design-for-horror-from-i-amnesia-i-dev-frictional-games) si no pasa nada |
| Estrategia por turnos | Que se lea todo el tablero | *Into the Breach* (tablero chico) [muestra de antemano lo que hará cada unidad](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) |
| Estrategia en tiempo real | Igualdad y rutas entre bases | Blizzard pide, para *StarCraft II*, que [se pueda pasar por detrás de los recursos](https://news.blizzard.com/en-us/article/20521249/mastering-mapmaking-part-two) y probar los obstáculos para unidades voladoras |
| Carreras | Curvas, rectas y ancho | Luke McMillan, al analizar *Initial D* y *Maximum Tune* ([carreras de salón](https://gamedeveloper.com/design/a-rational-approach-to-racing-game-track-design)), propone carriles de 1,6 autos de ancho, banquinas de 0,5 a 0,75 autos, y rectas que marquen dónde empieza cada curva |
| Varios jugadores | Equilibrio y choques a tiempo | De una a tres rutas; en *Counter-Strike* se rota entre ellas ([circulación](https://book.leveldesignbook.com/process/layout/flow/circulation)) |

## Qué cambia según el tamaño
**Deducción:** la pregunta cambia con la escala.

| Tamaño | La pregunta | Lo que más pesa |
|---|---|---|
| Una sala o pantalla | ¿Se entiende de un vistazo? | Una sola idea, legible |
| Un nivel (minutos) | ¿Sube y baja bien? | Ritmo y camino principal |
| Un nivel grande (media hora o más) | ¿Sé dónde estoy? | Señas, atajos, puntos de guardado |
| Una zona abierta | ¿Por qué ir allí? | Densidad y destinos ([Mundos](juegos/mundos.md)) |
| Un mapa que se juega cientos de veces | ¿Sigue siendo justo y variado? | Equilibrio y datos |

Steve Lee, que trabajó en *Dishonored 2*, avisa que [los espacios muy grandes dan mucho más trabajo](https://80.lv/articles/8-common-problems-with-level-layouts-explained-by-dishinored-2-level-designer) y aconseja inclinarse por los chicos.

## En qué orden se hace (un primer nivel)
El manual propone [preparar, diseñar el combate si lo hay, plano, maqueta, lo que pasa, luz, arte y publicar](https://book.leveldesignbook.com/process/overview), volviendo atrás cuando haga falta. Para un primer nivel pequeño:

1. **Una frase:** qué hace el jugador y qué aprende o siente.
2. **Las medidas** del personaje y su movimiento (› Medidas).
3. **Ideas rápidas:** al menos cinco dibujos chiquitos de la idea central y tres de burbujas (lugares y conexiones), como sugiere el [manual](https://book.leveldesignbook.com/process/layout).
4. **Plano:** camino principal, entradas, salidas, dónde empieza y termina. Los ángulos rectos facilitan.
5. **Maqueta con cajas** (*blockout* o *graybox*): jugable, fea, a tamaño real. Borrar ahí es barato.
6. **Probar** con alguien que no lo conoce (› Cómo se comprueba).
7. **Cambiar y volver a probar.**
8. **Vestir** cuando la forma ya no cambia, y mirar que se sigue entendiendo.

Un dibujo [no dice si funciona](https://book.leveldesignbook.com/process/layout), y muchos diseñadores no dibujan: es una herramienta, no una obligación.

## Medidas y de dónde salen
Se fijan según el motor y el personaje, antes de construir (› 2D y 3D explica qué es un motor). Son [de referencia del manual](https://book.leveldesignbook.com/process/blockout/metrics), no una ley (y no copian la realidad):

| Base | Jugador (ancho × alto) | Puerta | Pasillo mínimo |
|---|---|---|---|
| Unity | 1 × 1,8 m | 1,25 × 2,5 m | 2 m |
| Quake, Half-Life, motor Source | 32 × 72 pulgadas | 56 × 112 pulgadas | 64 pulgadas |

Las de Unreal están en [Diseñar un mapa](juegos/mapas.md). Para escaleras el manual recomienda 30 a 35 grados y un descanso cada 12 a 16 escalones. En el mapa *Castle* de *Dirty Bomb* (disparos en equipo) del punto de aparición al objetivo hay [8 a 12 segundos](https://book.leveldesignbook.com/process/blockout). En 2D la medida es la casilla y el salto (› Género). **Lo que se mide en tu juego manda:** corre, salta y agáchate en un cuarto de prueba.

## Accesibilidad del espacio
De la [lista de guías de accesibilidad](https://gameaccessibilityguidelines.com/full-list/), lo que toca al lugar:

- Que ningún dato importante dependa solo del color.
- Que el tiempo preciso no sea obligatorio: alternativa, pausa o salto de la parte.
- Poder saltarse lo que no es lo central (un rompecabezas, un sigilo).
- Recordar el objetivo; en nivel avanzado, orientarse por puntos cardinales o con un mapa de sonido.

## Qué sale mal
| Error | Caso | Cómo se evita |
|---|---|---|
| Repetir lugares | *Dragon Age II* (rol, 3D) tuvo 16 meses y [una sola ciudad para reusar piezas, y se criticó](https://en.wikipedia.org/wiki/Dragon_Age_II) | Fijar tamaño según lo que se puede producir |
| Gran entrada y después se apaga | Miyazaki sobre Anor Londo (*Dark Souls*): el impacto de llegar [no duró todo el nivel](https://gameinformer.com/b/features/archive/2015/09/11/creating-worlds-hidetaka-miyazaki-s-favorite-zones.aspx) | Guardar algo para después |
| Enseñar todo junto | La sala de *Portal* con demasiados conceptos | Una idea por vez |
| Esperar que miren arriba | Los probadores de *Portal* | Llamar la mirada |
| Demasiado grande, plano, abierto, vacío, simétrico, lineal, parecido o genérico | Los [ocho problemas de Steve Lee](https://80.lv/articles/8-common-problems-with-level-layouts-explained-by-dishinored-2-level-designer) | Achicar, desnivelar, partir, llenar, romper la simetría, dar contraste y opciones |
| Zonas que la unidad atraviesa o donde se encierra | Blizzard en *StarCraft II*: un búnker puesto de modo que no se puede atacar al soldado de atrás, unidades que atraviesan adornos y voladoras trabadas en obstáculos | Probar cada rincón |
| Vestir antes de tiempo | [Rehacer sale caro](https://book.leveldesignbook.com/process/overview) | Cajas primero |

## Cómo se comprueba
- **Mirar jugar sin explicar.** El manual separa probarlo uno mismo, pedir crítica a un colega y la [prueba a ciegas (con alguien que nunca vio el nivel ni sabe nada de él)](https://book.leveldesignbook.com/process/blockout/playtesting). Avisa que a quien no hace juegos le cuesta probar cajas y puede hacer falta vestir un poco.
- **Pasos:** preparar qué se quiere saber, explicar lo justo, mirar y registrar, preguntar después, analizar.
- **Varias fuentes:** Valve junta [mirar, que la persona piense en voz alta, preguntar, contar muertes y tiempos y encuestar](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf). Ver manda sobre lo que dicen; quien mira puede sesgar.
- **Mapas de calor** (*heatmaps*: dónde se camina y se muere, pintado sobre el plano); Valve muestra uno de muertes de *Team Fortress 2*. Dicen dónde pasa, no por qué.
- **La IA puede sola:** que se llega a todo y se vuelve, que nadie queda encerrado ([Pruebas de un juego](juegos/pruebas-de-un-juego.md)). Si gusta, lo dice una persona.

## En qué no están de acuerdo
- **¿Refugio y vista?** Un artículo lo usa para explicar *Metal Gear Solid V*; el manual lo pone en duda y cita un repaso de 34 estudios según el cual [la vista se confirma y el refugio no](https://book.leveldesignbook.com/process/blockout/massing/prospect-refuge).
- **¿Las líneas guían el ojo?** [Unity las recomienda](https://unity.com/blog/level-design-basics); el manual sostiene que [no funcionan](https://book.leveldesignbook.com/process/blockout/massing/composition) (cita pruebas con seguimiento de la mirada sin nombrar el estudio, y reconoce que su postura no es la habitual). También llama [pseudociencia](https://book.leveldesignbook.com/process/env-art/psychology) a que cada forma o color diga siempre lo mismo.
- **¿Pintura amarilla?** Las marcas vistosas donde trepar o ir [tienen defensores y detractores](https://en.wikipedia.org/wiki/Yellow_paint_debate): unos, por accesibles; otros, porque deciden por ti. El director de *Control Resonant* [las evita](https://www.gamedeveloper.com/design/control-resonant-director-lays-out-case-for-avoiding-excessive-yellow-paint-).
- **¿Más alturas es mejor?** La costumbre dice que sí; el manual pide moderación.
- **¿Primero maqueta?** Es lo común; el equipo de *Firewatch* [la saltó por una porción ya vestida](https://book.leveldesignbook.com/process/blockout).

## Lo que no se sabe
- No encontramos pruebas con jugadores de cuánto rinde cada ayuda para orientarse.
- Las medidas son de motores y juegos concretos: casi no hay cifras generales.
- Con una sola fuente: el ancho de carriles de carreras, las tres entradas de *Halo 4* y la mayoría de lo de plataformas (un solo estudio).
- No se vieron charlas en video, ni se consultó el libro de Totten ni el de Kremers más allá de sus índices y un artículo.

## Temas que faltan
**Por género** (cada uno con sus casos):
- Plataformas: saltos, ritmo y secretos; casos: *Celeste*, *Mario*, *Hollow Knight*.
- Disparos con niveles: encuentros en cadena; casos: *Half-Life 2*, *Halo*.
- Mapas para varios jugadores: carriles, equilibrio y aparición; casos: *Dust II*, arenas, mapas de estrategia.
- Sigilo y simulación inmersiva: rutas y guardias; casos: *Dishonored*, *Hitman*.
- Estrategia por turnos: tableros que se leen enteros; casos: *Into the Breach*.
- Rompecabezas: el orden de las salas; casos: *Portal*, *The Witness*.
- Terror: tensión en el lugar; casos: *Alien: Isolation*.
- Carreras: trazado; casos: circuitos de *Mario Kart*.
- Rol y aventura: mazmorras y ciudades; casos: los santuarios de *Zelda*.
- Niveles en 2D vistos de lado y desde arriba: la pantalla y la cámara; casos: *Hollow Knight*, el primer *Zelda*, *Hotline Miami*.
- Celular y sesiones cortas; casos: *Monument Valley*, juegos casuales de niveles.

**Por tamaño:**
- La sala o pantalla: qué entra y cómo se lee; casos: las cámaras de *Portal*, los tableros de *Into the Breach*.
- El nivel: ritmo de punta a punta; casos: la curva de *Super Mario Bros.* 1-1 y de una misión de *Left 4 Dead*, medidas.
- El nivel grande: orientarse y guardar; casos: la mansión de *Dishonored 2*, *The Silent Cartographer* de *Halo*.
- La zona abierta: densidad y destinos; casos: tiempos entre lugares en *Breath of the Wild* y *The Witcher 3*.
- El mapa de partidas repetidas: cómo se ajusta con datos; casos: *Dust II*, *Summoner's Rift*.

**Aparte:** refugio y vista con evidencia; la altura; luz para guiar (con [la dirección de arte](juegos/direccion-de-arte.md) y [la cámara](juegos/luz-y-camara.md)); niveles generados por reglas; las herramientas (editores de niveles); la historia del oficio.

## De dónde sale la lista de conceptos
Del índice de [The Level Design Book](https://book.leveldesignbook.com/sitemap.md) y del libro de Kremers ([índice](https://www.routledge.com/Level-Design-Concept-Theory-and-Practice/Kremers/p/book/9781568813387)), y los temarios de la [UPC](https://www.citm.upc.edu/templates/new/files/guia_docent-804267_esp.pdf), la [Universidad Europea](https://universidadeuropea.com/myfiles/pr/PAON001103.pdf), la [UTU de Uruguay](https://planeamientoeducativo.utu.edu.uy/sites/planeamientoeducativo.utu.edu.uy/files/2026-08/Game_Design_III.pdf) y la [Complutense](https://www.fdi.ucm.es/profesor/fpeinado/courses/gamedesign/gamedesign_levels_es.pdf). Se repiten: recorrido y flujo, ritmo, orientarse, maqueta, medidas, composición, puzles y encuentros, pruebas, y enseñar, dar respuesta y contar con el lugar.

## Dónde buscar más
- El manual libre, por pasos: https://book.leveldesignbook.com/
- Los comentarios de los desarrolladores de *Portal*: https://theportalwiki.com/wiki/Portal_developer_commentary
- El arreglo de problemas de plano, por Steve Lee: https://80.lv/articles/8-common-problems-with-level-layouts-explained-by-dishinored-2-level-designer
