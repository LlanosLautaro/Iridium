# Cómo se hace el mundo de un videojuego

**Resumen:** la página general de los mundos de cualquier juego: qué partes tienen y cómo se arrastran entre sí, qué estructuras hay (niveles en fila, centro con ramas, mundo abierto, arena, generado…), a mano o generado, en qué orden se hacen, qué sale mal, cómo se comprueba y en qué no se ponen de acuerdo, con enlaces a lo que desarrolla cada parte. Al empezar a pensar el mundo, antes de elegir su estructura y su tamaño. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar a pensar el mundo de un juego de cualquier género, antes de elegir su estructura y su tamaño, y para saber qué otra entrada leer.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan quienes hicieron esos juegos, sus charlas y algunos manuales. **Deducción:** marca lo que sacamos nosotros, sin fuente. Los ejemplos y las fuentes pesan hacia juegos grandes en 3D de Japón, Europa y Norteamérica.

## En corto
- **Un mundo de juego es el lugar donde se juega, más lo que hay en él y las reglas con que responde.** Puede ser un tablero, veinte niveles en fila o una isla entera.
- **Primero se decide qué hace el jugador;** el tamaño y la forma salen de eso.
- **La estructura decide quién elige el camino:** el diseñador o el jugador.
- **Se prueba en feo y en chico antes de vestirlo,** porque el arte vuelve caro cambiar.
- **Lo que el jugador no percibe no existe para él,** por más que la máquina lo calcule.
- **Más grande no es mejor por sí solo.** Cada lugar tiene que dar algo que hacer, ver o entender.

## Qué es y qué partes tiene
En la industria, diseñar niveles es planear y construir los espacios; diseñar el mundo es lo mismo a escala de barrios y regiones, pensando en la circulación y en orientarse, más parecido a urbanismo que a arquitectura ([The Level Design Book](https://book.leveldesignbook.com/introduction)). Las partes de esta tabla son nuestra forma de ordenarlo (**deducción**); no hay una lista oficial.

| Parte | Qué pregunta contesta | Con qué se toca |
|---|---|---|
| Espacio y escala | ¿Cuánto mide y cuánto se tarda? | Con el movimiento: un coche achica el mapa |
| Estructura | ¿Cómo se conectan las partes y en qué orden? | Con el relato y la dificultad |
| Recorrido | ¿Cómo sabe el jugador adónde ir? | Con el relieve, la luz y el arte |
| Lugares | ¿Por qué ir a cada uno? | Con los sistemas: qué se gana o se arriesga |
| Habitantes | ¿Quién vive ahí y qué hace cuando no miras? | Con las reglas y el relato |
| Reglas y sistemas | ¿Cómo responde el mundo? | Con todo: el fuego quema el pasto que te escondía |
| Relato en el espacio | ¿Qué pasó aquí? | Con los lugares y el aspecto |
| Aspecto y sonido | ¿Cómo se reconoce cada zona? | Con orientarse |
| Tiempo y cambio | ¿Qué es distinto al volver? | Con el guardado |
| Límites | ¿Dónde termina y por qué? | Con la estructura |
| La máquina por debajo | ¿Qué parte está en memoria? ¿Qué se guarda? | Con la escala y la velocidad |

**Cómo se arrastran (deducción):** lo que hace el jugador fija su velocidad; la velocidad, las distancias; las distancias, cuántos lugares hacen falta; los lugares, cuánto contenido hay que producir. Cambiar lo primero obliga a rehacer lo demás.

### Espacio y escala
El mundo casi nunca va a tamaño real. En Fallout: New Vegas importaron datos de satélite y los achicaron, y el río Colorado quedó [tan angosto que se cruzaba de un salto](https://gamedeveloper.com/design/mountains-to-molerathills-squeezing-the-mojave-desert-into-i-fallout-new-vegas-i-): hubo que ensancharlo a mano. Nintendo fijó el tamaño de Zelda: Breath of the Wild [comparando con Kioto](https://www.famitsu.com/news/201708/31140870.html), la ciudad que su director conocía, y lo comprobó con un terreno de ese tamaño antes de construir. Las medidas del cuerpo, las puertas y las coberturas: [Diseñar un mapa](juegos/mapas.md).

### Recorrido
El jugador se orienta con lo que ve. En Ghost of Tsushima quitaron el minimapa y guían con el viento, humo y animales ([así lo cuentan](https://www.espn.com/esports/story/_/id/29524519/how-made-world-ghost-tsushima)), y con [señales altas](https://www.gamedeveloper.com/design/a-taxonomy-of-weenies-the-landmarks-that-define-i-ghost-of-tsushima-i-); hasta talaron árboles para que se vieran. Nintendo usa montañas triangulares: se rodean o se suben, y [van destapando lo que hay detrás](https://www.famitsu.com/news/201708/31140870.html). Más: [Diseñar un mapa](juegos/mapas.md).

### Lugares
Lo que atrae es lo que sirve. En las primeras pruebas de Breath of the Wild casi todos seguían los caminos; lo resolvieron poniendo cosas [visibles y valiosas](https://gist.github.com/idbrii/e39fe96279aa1670319bfa521d907399) que tiran en distintas direcciones. Casas, botín y variación: [Un mundo que cambia](juegos/mundo.md).

### Habitantes
Pueden ser decorado, rutina o simulación. En STALKER los personajes lejanos [siguen viviendo con un comportamiento muy simplificado](https://www.gamedeveloper.com/game-platforms/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-) y los cercanos, con todo el detalle. Guerrilla llamó [«un fracaso»](https://www.gamedeveloper.com/marketing/adding-texture-to-the-people-and-places-of-horizon-forbidden-west) a la gente de Horizon Zero Dawn: parecía colocada ahí, con los mismos gestos en todas las tribus. En la secuela dieron a cada una sus propios gestos. Motivos, memoria y charlas: [Historia y personajes](juegos/historia-y-personajes.md).

### Reglas y sistemas
Son lo que el mundo hace solo cuando algo lo toca (cómo se diseñan reglas y sistemas: [El diseño de juegos](juegos/diseno-de-juegos.md); clima, física, fuego y cómo se cruzan: [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md)). En Breath of the Wild, además de la física, Nintendo hizo un [«motor de química»](https://www.famitsu.com/news/201703/02128158.html) con tres reglas: elementos como el fuego y el agua cambian los materiales y se cambian entre sí, pero un material no cambia a otro. El riesgo: en Ultima Online había una ecología completa que, según su creador, nadie notó, y [la quitaron](https://gamedeveloper.com/design/the-simulation-dream). El diseñador de RimWorld propone simular solo lo que alimenta historias que el jugador pueda ver.

### Relato en el espacio
Henry Jenkins describe [cuatro maneras](https://electronicbookreview.com/essay/game-design-as-narrative-architecture/) en que un lugar cuenta: **evoca** algo conocido, es el **escenario** donde actúas los hechos, tiene la historia **escondida** para reconstruirla, o da piezas para que **surjan** historias propias (The Sims). Para inventar un lugar bastan tres preguntas: [quién lo hizo, quién vive ahora y qué puede cambiar el jugador](https://book.leveldesignbook.com/process/preproduction/worldbuilding), y cómo se entera. El mismo manual aconseja no escribir de más antes de saber qué juego es. Cómo se hace: [Historia y personajes](juegos/historia-y-personajes.md).

### Aspecto y sonido
Además de gustar, separan zonas y dicen dónde estás. Sucker Punch eligió [pocos elementos icónicos y los repitió](https://www.espn.com/esports/story/_/id/29524519/how-made-world-ghost-tsushima) en lugar de acumular detalle. Ver [El arte con recursos gratis](juegos/arte.md), [El sonido en un juego](juegos/sonido.md) y [Sonido, clima y peligro](juegos/sonido-y-tension.md).

### Tiempo y cambio
Puede no haber tiempo, avanzar con la historia, ser un ciclo o seguir el reloj real. En Outer Wilds el sistema solar se repite en bucle y cambia [estés o no](https://www.gamedeveloper.com/design/live-die-repeat-how-i-outer-wilds-i-piques-curiosity-in-an-ambivalent-solar-system); lo único que conservas es lo que sabes. Animal Crossing va con el [reloj real](https://www.gamedeveloper.com/design/why-nintendo-s-new-i-animal-crossing-i-features-allow-instant-change-in-the-real-time-game), y por eso tiene que ofrecer algo a quien juega de madrugada. **Deducción:** cada cosa que el mundo recuerda se guarda, se prueba y puede romper una partida ([Fluidez y guardado](juegos/fluidez-y-guardado.md)).

### La máquina por debajo
Un mundo grande no entra entero en memoria: se carga por trozos alrededor del jugador ([cómo lo hace Unreal](https://dev.epicgames.com/documentation/unreal-engine/world-partition-in-unreal-engine)). En New Vegas algunas ciudades quedaron [detrás de una puerta con pantalla de carga](https://gamedeveloper.com/design/mountains-to-molerathills-squeezing-the-mojave-desert-into-i-fallout-new-vegas-i-) para que anduviera en consolas.

## Qué estructuras hay
Se mezclan: un mundo abierto con mazmorras lineales adentro es lo normal. «Cuándo conviene» y «qué cuesta» son **deducción**.

| Estructura | Cómo es | Conviene cuando | Qué cuesta | Ejemplo |
|---|---|---|---|---|
| Niveles en fila | Uno tras otro, con principio y fin | Importan el ritmo, la enseñanza y las escenas | Cada espacio se usa una vez | Campaña de [Halo 3](https://www.wired.com/2007/08/ff-halo-2) |
| Lineal que vuelve | Un camino que termina cerca de donde empezó | Quieres control sin que se sienta un pasillo | Poco margen para elegir | [Mazmorras de Skyrim](https://book.leveldesignbook.com/process/layout/typology) |
| Centro con ramas | Una base y zonas que salen de ella | Hay que elegir sin perderse | Se cruza el centro muchas veces | [BioShock](https://book.leveldesignbook.com/process/layout/typology) |
| Mundo con llaves | Un solo mapa; habilidades o saber abren caminos | Volver con algo nuevo es el placer | Fácil trabarse o perderse | [Hollow Knight](https://gamedeveloper.com/design/how-the-i-hollow-knight-i-devs-mapped-out-their-metroidvania-) |
| Varias zonas abiertas | Mapas grandes separados | Quieres variedad y controlar el orden | Se notan los cortes | [Dragon Age: Inquisition](https://wccftech.com/dragon-age-boss-inquisition-world-hollow/) |
| Mundo abierto | Un espacio continuo | Explorar y decidir adónde ir es el juego | Llenarlo, guiar y contar una historia | [Breath of the Wild](https://www.famitsu.com/news/201708/31140870.html) |
| Arena | Un espacio chico que se juega muchas veces | El interés está en los otros jugadores o enemigos | Equilibrarlo | [Tres carriles](https://book.leveldesignbook.com/process/layout/typology): League of Legends |
| Nuevo en cada partida | Se arma con reglas | Se juega muchas veces y perder reinicia | Construir y vigilar el generador | [Spelunky](https://tinysubversions.com/spelunkyGen/), [Dead Cells](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/) |
| Tablero generado | Mapa de casillas | Estrategia: explorar y competir en igualdad | Equilibrio contra variedad | [Civilization VII](https://2k.com/games/civilization/civ-vii/game-guide/gameplay/map-generation/) |

**Llaves y cerraduras** sirven para todas: algo frena y otra cosa lo habilita, sea un objeto, una habilidad o una contraseña. Dibujar solo [qué hace falta para qué](https://www.boristhebrave.com/2021/02/27/lock-and-key-dungeons), sin el plano, muestra si el juego es en el fondo una sola fila aunque parezca un laberinto. En un mundo abierto se abre por habilidades, por historia o por zonas, casi siempre [mezclando](https://www.gamedeveloper.com/design/open-world-level-design-the-full-vision-part-2-5-); el consultor Pascal Luban aconseja que cada freno tenga un motivo dentro del mundo, como necesitar abrigo para aguantar el frío.

## A mano o generado
| Camino | Se gana | Se pierde |
|---|---|---|
| Todo a mano | Intención en cada rincón | Tiempo; se agota al jugarlo |
| Mixto | Forma cuidada y variedad | Hay que hacer las piezas y la herramienta |
| Casi todo generado | Mucha extensión o partidas distintas | Riesgo de que todo parezca igual |

- **Lo mixto, con ejemplo:** en Dead Cells el mapa de niveles y las salas [están hechos a mano](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/); un plano por zona dice qué salas van y el programa elige cuáles y pone enemigos. Probaron generarlo todo y les salió caótico.
- **Spelunky** reparte cada nivel en 16 salas y primero traza [un camino que siempre llega a la salida](https://tinysubversions.com/spelunkyGen/); el resto se rellena después.
- **El problema de la avena:** diez mil platos pueden ser todos distintos y verse iguales; es la imagen de Kate Compton, [contada aquí](https://ar5iv.labs.arxiv.org/html/2305.02131). Contar variantes no dice nada: hay que ver si se distinguen.
- Detalle: [Un mundo que cambia](juegos/mundo.md) y [Generar un mundo](juegos/generar-mundos.md).

## En qué orden se hace
No hay un orden único. El de [The Level Design Book](https://book.leveldesignbook.com/process/overview) para un nivel es: planear, combate si lo hay, plano, modelo en cajas jugable, lo que pasa, luz, arte y publicar, volviendo atrás cuando las pruebas lo piden. Para un mundo entero proponemos (**deducción**, a partir de las fuentes de abajo):

1. **Qué hace y siente el jugador,** en una frase.
2. **Cómo se mueve y qué mide,** porque de ahí salen las distancias.
3. **Estructura y tamaño,** con lo que de verdad se puede producir.
4. **Una vuelta completa en chico,** fea ([un borrador jugable](juegos/borrador-jugable.md)).
5. **El mundo entero en bruto:** plano, relieve, lugares y caminos.
6. **Las herramientas y las piezas** para llenarlo.
7. **Llenar, por pasadas,** probando cada una.
8. **Arte, sonido y pulido,** cuando la forma ya no cambia.

Lo que enseñan los equipos:
- **Probar ideas sueltas primero tiene límite.** Guerrilla estuvo unos dos años y medio en concepto de Horizon; tenía buenos prototipos sin un juego claro, y aprendió que [armar la vuelta completa muestra lo que el juego no es](https://www.slideshare.net/slideshow/horizon-zero-dawn-game-design-postmortem/96375015).
- **Las herramientas son parte del mundo.** En Far Cry 2 un diseñador y un artista armaban [un kilómetro cuadrado en cuatro horas](https://www.gamedeveloper.com/game-platforms/in-depth-behind-the-scenes-of-i-far-cry-2-i-), y podían tirarlo.
- **Con piezas que encajan, pocos hacen mucho.** En Skyrim, unas [diez personas de noventa](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design) hacían las mazmorras; las piezas se prueban en gris y se completa una antes de hacer las demás.
- **Tirar a tiempo.** Insomniac descartó [dos ciudades enteras](https://game.watch.impress.co.jp/docs/news/691144.html) antes de la de Sunset Overdrive: la primera, porque buscaban una acción más novedosa; la segunda, porque los recorridos obligados dejaban edificios muertos para moverse, que era lo divertido.

## Qué sale mal
| Error | Caso | Cómo se evita (deducción) |
|---|---|---|
| Grande y hueco | El director de Dragon Age: Inquisition lo vio [«un poco vacío»](https://wccftech.com/dragon-age-boss-inquisition-world-hollow/), partido entre zonas abiertas y escenas de historia | Contar cuánto se puede producir antes de fijar el tamaño |
| Relleno de último momento | En The Witcher 3 llenaron el mapa tarde; un diseñador llama [terribles](https://80.lv/articles/the-witcher-3-quest-designer-smuggler-s-caches-around-skellige-are-terrible) a unos 50 cofres marcados en el mar de Skellige | Si un punto del mapa no dice nada, sacarlo |
| Guiar de más | Las torres encadenadas de Breath of the Wild [se sentían un camino único](https://www.famitsu.com/news/201708/31140870.html) | Varias cosas que llamen a la vez |
| Gente de decorado | Horizon Zero Dawn (› Habitantes) | Pocos gestos propios y que miren lo que tienen al lado |
| Simular lo que no se ve | La ecología de Ultima Online | Preguntar qué va a notar el jugador |
| Repetición a la vista | En Skyrim cuentan el [cansancio de ver las mismas piezas](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design), sobre todo objetos chicos | Mezclar juegos de piezas y variar el detalle |
| Perderse sin querer | En un nivel de Halo 3 los probadores [daban vueltas](https://www.wired.com/2007/08/ff-halo-2); pusieron saltos sin regreso | Mirar dónde está la gente a la media hora |
| Basura que nadie ve | En The Witcher 3 un filtro halló [una luz de 4 km y 105.000 matas en 32 m²](https://80.lv/articles/how-big-data-saved-the-open-world-of-world-of-witcher-3) | Un control automático de los contenidos |

## Cómo se comprueba
- **Mirar jugar a alguien de fuera,** desde atrás, sin explicar; conviene hacerlo [pronto y seguido](https://book.leveldesignbook.com/process/blockout/playtesting). En Valve los diseñadores de niveles prueban cada viernes.
- **Mapas de calor:** por dónde se camina y dónde se muere. Nintendo comparó [antes y después](https://www.famitsu.com/news/201708/31140870.html); Bungie vio que en un mapa de Halo 3 las muertes [se cargaban hacia una base](https://www.wired.com/2007/08/ff-halo-2) y cambió el terreno.
- **Una regla de ritmo, para medir:** en Ghost of Tsushima, que [algo llame la atención cada 30 segundos o menos](https://www.gamedeveloper.com/design/a-taxonomy-of-weenies-the-landmarks-that-define-i-ghost-of-tsushima-i-). Es la regla de ese juego, contada por una sola fuente.
- **Lo que puede comprobar la IA sola:** que se llega a todo y se vuelve, que nada flota ni queda encerrado, que la misma semilla da lo mismo ([Un mundo que cambia](juegos/mundo.md), [Pruebas de un juego](juegos/pruebas-de-un-juego.md)).
- **Lo que solo dice el usuario:** si dan ganas de ir, si se entiende y si se cree.

## En qué no están de acuerdo
- **¿Vacío o lleno?** Bethesda defendió que muchos planetas de Starfield son aburridos a propósito: [en la Luna no había nada](https://pcgamer.com/bethesda-says-most-of-starfields-1000-planets-are-dull-on-purpose-because-when-the-astronauts-went-to-the-moon-there-was-nothing-there-but-they-certainly-werent-bored) y los astronautas no se aburrieron, dijo Ashley Cheng, de la dirección del estudio. Tsushima busca que siempre haya algo llamando.
- **¿Marcas en el mapa o que el mundo guíe?** Tsushima quitó el minimapa. **Deducción:** quitar las marcas exige que el mundo esté construido para verse; no es solo apagar la interfaz.
- **¿Historia primero o después?** El guionista John González pide [diseñarla en detalle antes de producir](https://www.theringer.com/2022/03/30/video-games/john-gonzalez-open-world-games-elden-ring-horizon-forbidden-west). En Guerrilla, donde él trabajó, el diseño avisa que [poner el contexto demasiado pronto](https://www.slideshare.net/slideshow/horizon-zero-dawn-game-design-postmortem/96375015) puede matar buenas ideas.
- **¿Plan o intuición?** Hollow Knight partió de [la idea del mundo, sin calcular el recorrido](https://gamedeveloper.com/design/how-the-i-hollow-knight-i-devs-mapped-out-their-metroidvania-). Luban pide que la forma del mapa [salga de las misiones](https://www.gamedeveloper.com/design/open-world-level-design-the-full-vision-part-2-5-), y no al revés.
- **¿Simular mucho o fingir?** STALKER mantiene vivos a los lejanos; el autor de RimWorld prefiere lo mínimo que el jugador perciba.

## Lo que no se sabe
- No se encontró una fuente que compare estructuras y diga cuándo conviene cada una: la tabla es deducción.
- No hay un orden oficial para un mundo entero, ni cifras generales de tamaño, densidad o costo.
- Quedaron casi sin investigar: juegos en 2D, carreras, deportes, rompecabezas, móviles y mundos en línea donde muchos conviven (persistencia, economía, sociedad).
- Con una sola fuente: el de Ultima Online, de una cita dentro de un artículo; la regla de los 30 segundos, de una crónica de una charla.
- Las charlas en video no se vieron: se leyeron diapositivas y crónicas.

## Temas que faltan
- Las estructuras de mundo, comparadas con juegos medidos.
- Habitantes y vida simulada: rutinas, ecologías, facciones.
- Las historias que salen solas de los sistemas que se cruzan.
- El tiempo y la persistencia: ciclos, estaciones, qué recuerda el mundo.
- Herramientas y producción de un mundo: piezas, carga por trozos, trabajo en equipo.
- Mundos en línea compartidos.
- Mundos de juegos en 2D y de tablero.

## Dónde buscar más
- El manual de diseño de niveles, gratis: https://book.leveldesignbook.com/
- Cómo se arman los mundos abiertos, por Pascal Luban: https://www.gamedeveloper.com/design/open-world-level-design-the-full-vision-part-2-5-
- El relato a través del espacio, de Henry Jenkins: https://electronicbookreview.com/essay/game-design-as-narrative-architecture/
