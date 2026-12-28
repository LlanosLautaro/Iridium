# El diseño de juegos

**Resumen:** la página general del diseño de cualquier juego: qué es un juego, los marcos para pensarlo y sus críticas, reglas, decisiones, bucles y sistemas, progresión, dificultad, equilibrio y economía, qué cambia según el género, en qué orden se prueba y qué sale mal, con casos de juegos de verdad. Al inventar o revisar las reglas, y cuando algo anda pero aburre o se resuelve siempre igual. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al inventar o revisar las reglas de un juego de cualquier género, y cuando algo anda pero aburre, se rompe o se resuelve siempre igual.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Sale de textos de quienes diseñaron, académicos, índices de dos manuales (Tracy Fullerton, *Game Design Workshop*; Ernest Adams, *Fundamentals of Game Design*) y el programa de [Diseño de Videojuegos I de la UPC](https://www.upc.edu/content/grau/guiadocent/pdf/esp/804234/diseno-de-videojuegos-i.pdf) (Politécnica de Cataluña). **Deducción:** marca lo que sacamos nosotros, sin fuente. Las fuentes son casi todas en inglés y de Norteamérica y Europa.

## En corto
- **Diseñar un juego es decidir qué puede hacer quien juega, con qué reglas responde el juego y para qué.**
- **No se diseña la diversión directamente:** se diseñan reglas, y lo que pasa al jugarlas se descubre jugando.
- **Una decisión pesa** cuando hay más de una opción buena según la situación y se ve qué provocó.
- **Si hay una forma de ganar que sirve siempre,** la gente la va a encontrar y el resto del juego sobra.
- **Se prueba pronto, en feo, con gente de fuera,** y se corrige muchas veces.
- **Ningún marco es la verdad:** cada uno sirve para mirar una cosa.

## Qué es un juego
No hay una definición que todos acepten. Jesper Juul [comparó siete](https://jesperjuul.net/text/gameplayerworld/) y propuso la suya:

| Quién | En pocas palabras |
|---|---|
| Huizinga (1938), historiador | Jugar es una actividad libre, aparte de la vida común, con límites de tiempo y lugar y reglas fijas |
| Caillois (1958) | Libre, separada, incierta, improductiva, con reglas y de «hacer como si» |
| Suits (1978), filósofo | Lograr algo usando solo medios menos eficientes que permiten las reglas, aceptadas para que la actividad sea posible (meter la pelota sin usar las manos) |
| Salen y Zimmerman (2003) | Un sistema donde quienes juegan entran en un conflicto artificial, definido por reglas, con un resultado que se puede medir |
| Juul (2003) | Reglas; resultados distintos y medibles; unos valen más que otros; quien juega se esfuerza y le importa el resultado; las consecuencias en la vida real son opcionales |

El mismo Juul avisa que es el modelo **clásico**, con bordes borrosos (The Sims, los juegos de puro azar), y que [no dice cómo deben ser los juegos](https://jesperjuul.net/text/gameplayerworld/): los videojuegos ya se salen de él. **Deducción:** para trabajar no hace falta cerrar la discusión; sirve preguntar qué parte de la lista no tiene el tuyo y si fue a propósito.

## Qué es diseñarlo
Es inventar y ajustar esas reglas, objetivos y decisiones para que quien juega viva algo buscado (**deducción**). Tampoco aquí hay una sola mirada:
- **Diseñar de rebote:** se tocan las reglas, pero lo que se busca está [en lo que vive quien juega, que solo se logra indirectamente](https://gamedesignadvance.com/?p=2995) (Frank Lantz, sobre MDA).
- **Con quien juega en el centro:** Adams lo llama [diseño centrado en el jugador](https://designersnotebook.com/Books/Fundamentals3e/fundamentals3e.htm); Fullerton, [centrado en el juego vivido](https://www.routledge.com/link/link/p/book/9781032607016), fijando qué emoción se busca y probando.
- **Desde otro punto:** la UPC enseña enfoques centrados en el juego, el jugador, el relato, una licencia o [los datos](https://www.upc.edu/content/grau/guiadocent/pdf/esp/804234/diseno-de-videojuegos-i.pdf).

La asignatura de la UPC lo abre con [qué es un juego, qué es la diversión y qué es una decisión con sentido](https://www.upc.edu/content/grau/guiadocent/pdf/esp/804234/diseno-de-videojuegos-i.pdf). No es programar, dibujar ni escribir el guion, aunque toca a los tres: ver [las disciplinas](juegos/disciplinas.md).

## Las palabras que hay que tener
Entre paréntesis, en inglés, para buscar. Las explicaciones son nuestras (**deducción**).

| Concepto | Qué quiere decir |
|---|---|
| Mecánica, regla y objetivo (*mechanic, rule, goal*) | Lo que se puede hacer, lo que pasa al hacerlo y lo que se intenta lograr (lo pone el juego o quien juega) |
| Decisión con sentido (*meaningful choice*) | Elegir importa: se entiende qué se elige y cambia algo |
| Incertidumbre (*uncertainty*) | No saber cómo saldrá: por azar, por el rival o por la propia puntería |
| Información (*information*) | Qué se ve y qué se oculta: en el ajedrez, todo; en el póquer, las cartas ajenas no |
| Conflicto (*conflict*) | Lo que impide el objetivo: un rival, un reloj, un recurso escaso. Con otros, competir o cooperar |
| Bucle (*loop*) | Lo que se repite: hacer algo, ver qué pasó, volver a decidir |
| Sistema y emergencia (*system, emergence*) | Partes que se afectan; de ellas sale conducta que ninguna regla nombra |
| Realimentación (*feedback*) | El resultado de ahora cambia lo que puede pasar después |
| Progresión (*progression*) | Lo que se abre o crece con el tiempo: niveles, habilidades, saber |
| Dificultad y curva de aprendizaje (*difficulty, learning curve*) | Cuánto cuesta y cómo va subiendo |
| Equilibrio (*balance*) | Que ninguna opción sobre ni ninguna gane siempre |
| Economía (*internal economy*) | Lo que entra, se cambia y se gasta: vida, balas, oro, tiempo |
| Recompensa y ritmo (*reward, pacing*) | Lo que se recibe por lo hecho, y cómo se alternan tensión y calma |
| Prototipo, prueba e iteración (*prototype, playtest, iteration*) | Versión rápida, mirar jugar, corregir y repetir |
| Documento de diseño (*design document*) | Lo escrito para que el equipo, o uno mismo dentro de un mes, sepa qué se decidió |

Otras que aparecen en esas listas: la **accesibilidad**, que pueda jugar gente con distintas capacidades (se desarrolla con [la interfaz](juegos/interfaz.md)); la **plataforma**, el aparato donde se juega (computadora, consola, celular, realidad virtual o la mesa), que cambia qué reglas son cómodas; el **tema** y la presentación corta de la idea (*pitch*) con que arranca un juego; el **círculo mágico**, el espacio aparte donde valen las reglas del juego; el **rompecabezas**, que según Schell es [un juego con una estrategia que gana siempre](https://web.cs.wpi.edu/~rich/courses/imgd4000-d09/lectures/schell-GDC09.pdf) y hay que encontrar; la **teoría de juegos**, la rama matemática que estudia competir y cooperar; y los **elementos dramáticos**, lo que engancha además de las reglas: premisa, personajes, relato. Schell, además, dibuja **curvas de interés**, cómo sube y baja la atención.

## Los marcos para pensarlo
Un marco es una forma de ordenar lo que se mira. Ninguno reemplaza probar.

| Marco y quién | Qué propone | Qué se le critica |
|---|---|---|
| **MDA** (Hunicke, LeBlanc y Zubek) | Ver abajo | Ver abajo |
| **DDE** (Wolfgang Walk, 2015) | [Diseño, dinámicas y experiencia](https://www.gamedeveloper.com/design/from-mda-to-dde): cambia «mecánicas» por «diseño» (la idea, el código y todo lo que se ve y oye) y «estéticas» por «experiencia» | **Deducción:** gana detalle y pierde sencillez, que era la virtud de MDA |
| **Cuatro elementos** (Jesse Schell) | [Mecánicas, relato, estética y tecnología](https://web.cs.wpi.edu/~rich/courses/imgd4000-d09/lectures/schell-GDC09.pdf) | [No separa las dinámicas](https://www.firstpersonscholar.com/?p=2043): le cuesta explicar qué regla provoca una conducta, como repetir por repetir |
| **Elementos formales, dramáticos y de sistema** (Fullerton) | Un capítulo por cada grupo ([índice](https://www.routledge.com/link/link/p/book/9781032607016)): con qué se arma, qué engancha, cómo se comporta | **Deducción:** es una lista para aprender; no dice qué pesa más en tu juego |
| **Reglas, juego y cultura** (Salen y Zimmerman, *Rules of Play*) | [Tres miradas](https://en.wikipedia.org/wiki/Rules_of_Play); la meta es el juego con sentido, cuando lo que haces [se percibe y pesa en lo que sigue](https://en.wikipedia.org/wiki/Meaningful_play) | Una reseña dice que [repite tanto «con sentido»](https://gamestudies.org/0401/jarvinen/) que casi no estudia el juego sin sentido ni cómo arreglarlo |
| **Decisiones interesantes** (Sid Meier) | [«Los juegos son una serie de decisiones interesantes»](https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions) | El propio Meier admite, en esa charla, que [en juegos de ritmo o de rompecabezas no es la mejor forma de mirar](https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions) |
| **Teoría de la diversión** (Raph Koster) | [Divertirse es aprender](https://www.raphkoster.com/wp-content/uploads/2026/07/Theory-of-Fun-10-Years-Later.pdf): reconocer y dominar patrones | Una reseña la halló [corta de argumentos](https://grandtextauto.soe.ucsc.edu/?p=656) |
| **Flujo** (Csikszentmihalyi; Jenova Chen lo llevó a los juegos) | Absorberse cuando el desafío va a la par de la habilidad; Chen propone que [quien juega lo regule sin notarlo](https://jenovachen.info/abstract) | El concepto es [vago y se apoya en lo que la gente cuenta de sí misma](https://arxiv.org/pdf/2107.08268) |
| **Bucles y arcos** (Daniel Cook) | Lo que [se repite para dominarlo, frente a lo que se consume una vez](https://lostgarden.com/2012/04/30/loops-and-arcs/) (una escena) | **Deducción:** dibujarlos refleja lo que el autor cree que pasa, no lo que pasa |

### MDA, el más citado
[El texto original](https://users.cs.northwestern.edu/~hunicke/MDA.pdf) separa tres capas:
- **Mecánicas:** las piezas y reglas, lo que el diseñador toca.
- **Dinámicas:** cómo se comportan al jugar.
- **Estéticas:** las emociones que se buscan; no significa «gráficos». Nombra ocho, sin cerrar la lista: sensación, fantasía, relato, desafío, compañía, descubrimiento, expresión y pasatiempo.

El diseñador va de mecánicas a emociones; quien juega las vive al revés. Su ejemplo: en Monopoly, el que va ganando cobra cada vez más y los demás se desenganchan; se prueba a ayudar al rezagado o a apurar el final.

**Críticas:** Frank Lantz, que valora el marco, dice que [«mecánica» y «estética» confunden](https://gamedesignadvance.com/?p=2995) y que el texto usa «mecánica» con dos sentidos. Walk, que [no deja lugar al diseño del relato](https://www.gamedeveloper.com/design/from-mda-to-dde). Otro autor, que [supone que quien juega entra por la emoción y descubre las reglas después](https://www.gamedeveloper.com/design/revisiting-the-mda-framework), cosa que no pasa en un juego de mesa, donde primero se leen.

## Reglas, objetivos y decisiones
- **Las reglas dan las posibilidades y los límites.** Pocas pueden dar mucho juego (Go, ajedrez).
- **El objetivo dice hacia dónde;** conviene que haya uno a la vista a corto plazo aunque el largo sea libre.
- **Una decisión es interesante** cuando la mejor opción [cambia según la situación](https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/). Si una gana siempre, las otras son decorado.
- **Para que se pueda decidir hace falta saber algo.** Into the Breach muestra [qué van a atacar los enemigos](https://gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-) y el turno se vuelve pensar cómo impedirlo.
- **Lo que importa se ata a una regla.** En ese mismo juego, cuidar las ciudades no se consiguió con ambientación: cada edificio perdido quita [energía, que es la vida de la partida](https://gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-).
- **El azar** da sorpresa y deja ganar al más flojo; antes de decidir se siente como riesgo, después como injusticia (**deducción**).

## Bucles, sistemas y realimentación
Un bucle es: entiendo algo → actúo → el juego responde (también [por el oído](juegos/sonido.md)) → entiendo más. Cook dice que [hay varios, uno dentro de otro](https://lostgarden.com/2012/04/30/loops-and-arcs/). **Deducción:** en un juego de rol, golpear dura un segundo; el combate, un minuto; la misión, media hora. Lo que se suele llamar **bucle principal** es el que más se repite: si no gusta solo, el resto no lo salva.

Juul distingue juegos de **emergencia** (pocas reglas, muchas situaciones: ajedrez, SimCity) y de **progresión** (retos puestos en orden por el autor: una aventura con historia); [casi todos mezclan las dos](https://dl.digra.org/index.php/dl/article/download/593/593). Fuego, clima y física que se cruzan son [otro tema](juegos/mundos.md).

La **realimentación**, que LeBlanc llevó al diseño de juegos en 1999, tiene [dos formas](https://dl.digra.org/index.php/dl/article/download/593/593):

| Tipo | Qué hace | Ejemplo | Riesgo |
|---|---|---|---|
| Positiva | Agranda la ventaja; empuja al final | Monopoly; perder piezas en ajedrez | La partida queda decidida mucho antes de terminar |
| Negativa | La achica; mantiene la pelea | En Mario Kart, las armas fuertes afectan a los de adelante | La partida se alarga y ganar antes parece no servir |

## Progresión, dificultad, equilibrio y economía

### Progresión
Puede crecer el personaje (más fuerza), lo que puede hacer (habilidades), el contenido (zonas) o quien juega (saber). **Deducción:** cada habilidad nueva necesita un lugar donde aprenderla y otro donde combinarla; si solo suben los números, se siente igual con cifras más grandes. Cómo se reparte en el espacio es de [Niveles y mapas](juegos/niveles.md).

### Dificultad
| Camino | Cómo | Ejemplo |
|---|---|---|
| Una sola, pensada a fondo | Superarla es parte de lo que se busca | Miyazaki dice que bajarla en Elden Ring [rompería el juego](https://www.pcgamer.com/games/action/lowering-elden-rings-difficulty-would-attract-more-players-but-would-also-break-the-game-itself-says-director-hidetaka-miyazaki) |
| Opciones | Quien juega cambia reglas | El modo de ayuda de Celeste permite [bajar la velocidad o no morir](https://www.vice.com/en/article/celeste-difficulty-assist-mode); es opcional y antes se llamaba «trampa», nombre que cambiaron por juzgar |
| Que el juego se adapte | Sube o baja según cómo vas | En Left 4 Dead un «director» [junta enemigos hasta que los jugadores están muy exigidos y después afloja](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf), para crear picos y calmas |
| Que se regule jugando | El propio juego ofrece caminos más y menos duros | Lo que propone [Chen](https://jenovachen.info/abstract); las frutillas opcionales de Celeste |

### Equilibrio
David Sirlin, para juegos competitivos, separa dos cosas: que haya [muchas opciones viables](https://sirlin.net/articles/balancing-multiplayer-games-part-2-viable-options) y que sea [justo entre jugadores parejos aunque empiecen distinto](https://www.sirlin.net/articles/balancing-multiplayer-games-part-1-definitions) (razas, personajes). Lo peor, dice, es una jugada **dominante**: mejor que todas y sin respuesta.

En un juego de una persona no hace falta que todo valga igual. En Slay the Spire (cartas) quisieron que todo se pudiera usar y [midieron cuánto se elegía cada carta y cuánto aparecía en mazos ganadores](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder): poco elegida, casi no existe; demasiado ganadora, está de más fuerte. Un cambio que creían menor en una carta permitió ganar de un turno y lo corrigieron. Ellos mismos avisan que los números no dicen cómo se siente.

### Economía de adentro
Todo lo que se gana y se gasta. Tiene **fuentes** (de dónde sale) y **sumideros** (dónde desaparece). Si entra más de lo que sale, deja de valer. En Ultima Online la gente fabricaba de más para subir de habilidad, y [sobraba de todo y el oro se acumulaba sin dónde gastarlo](https://www.raphkoster.com/?p=16263), cuenta uno de sus diseñadores, Raph Koster. La economía entre jugadores es de [otra materia](juegos/multijugador.md), y cobrar dinero, de otra.

## Qué cambia según el género
Un género es un grupo de juegos con costumbres parecidas; Adams les dedica [un capítulo](https://designersnotebook.com/Books/Fundamentals3e/fundamentals3e.htm). La tabla es **deducción**, para orientar.

| Género | La decisión que pesa | Lo que más se cuida | Ejemplos |
|---|---|---|---|
| Plataformas | Cuándo y cómo saltar | Control preciso y reintento rápido | Super Mario Bros. (2D), Celeste |
| Rompecabezas | Dónde encaja cada cosa | Que se entienda la regla y que la solución no sea adivinar | Tetris, Portal (3D) |
| Disparos | Posición, arma, a quién primero | Ritmo y que se entienda quién te pegó | Doom, Left 4 Dead |
| Rol | En qué convertir tu personaje | Que no haya una sola forma de armarlo | Morrowind, Diablo III |
| Estrategia | Dónde poner recursos escasos | Economía y bandos justos | Civilization (turnos), StarCraft (tiempo real) |
| Lucha | Adivinar al rival | Que toda jugada tenga respuesta | Street Fighter |
| Carreras y deportes | Arriesgar o asegurar | La distancia entre primero y último | Mario Kart, fútbol |
| Simulación y vida | Qué cuidar o construir | Sistemas que respondan y objetivos propios | The Sims, SimCity |
| Cartas y por partidas (*roguelike*) | Qué sumar con lo que salió | Variedad sin combinaciones que lo ganen todo | Slay the Spire |
| Mesa, chico o grande | Según el juego | Que se pueda recordar y contar a mano | Ajedrez, Monopoly |

## En qué orden se diseña y se prueba
El centro es un ciclo: [hacer un prototipo, probarlo, analizar y refinar, y repetir](https://jayisgames.com/games/loop/iterativedesign.html) (Eric Zimmerman). Un orden para empezar (**deducción**, apoyada en el [programa de la UPC](https://www.upc.edu/content/grau/guiadocent/pdf/esp/804234/diseno-de-videojuegos-i.pdf) y los capítulos de [Fullerton](https://www.routledge.com/link/link/p/book/9781032607016)):

1. **Qué se quiere que viva** quien juega, en una frase, y para quién es (qué mueve a cada quien: [El jugador](juegos/jugador.md)).
2. **Varias ideas,** no la primera.
3. **El bucle principal en papel o en feo:** qué hago, qué pasa, por qué lo haría otra vez.
4. **Probarlo** con alguien y cambiar las reglas. La UPC hace prototipos de papel y al menos tres rondas sobre el elegido.
5. **Una versión digital entera y corta** ([borrador jugable](juegos/borrador-jugable.md)).
6. **Sumar sistemas y progresión** de a uno, probando cada vez.
7. **Equilibrar y graduar la dificultad,** con datos y mirando jugar.
8. **Escribir lo decidido** a medida que pasa; el documento largo antes de probar envejece solo.

## Qué sale mal
| Error | Caso | Cómo se evita (deducción) |
|---|---|---|
| Un atajo que se come el juego | En Diablo III, comprar en la casa de subastas [anulaba la gracia de matar monstruos para conseguir cosas](https://news.blizzard.com/en-us/article/10974978/diablo-iii-auction-house-update); la quitaron en 2014 | Preguntar qué parte del bucle salta cada sistema nuevo |
| Lo óptimo es aburrido | En Civilization III convenía plantar y talar bosques sin fin. Soren Johnson: [si pueden, los jugadores optimizan la diversión hasta sacarla](https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/) | Que la forma más rentable sea también la entretenida |
| Premiar repetir | En Morrowind se subía de habilidad [corriendo contra una pared](https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/) | Premiar lo que tiene riesgo o decisión |
| Una estrategia dominante | Muchas ciudades chicas en Civilization; en Civ IV lo frenaron [cobrando mantenimiento por ciudad](https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/) | Un costo que crezca con el abuso |
| Todos juegan igual | En Overwatch, tres personajes que aguantan golpes y tres que curan dominaron la liga; Blizzard [obligó a dos de cada tipo](https://www.engadget.com/2019-08-29-overwatch-league-viewers-meta-goats-role-lock.html) (dijo que no apuntaba solo a eso). Se ganó orden y se perdió libertad | Mirar qué se elige, no solo quién gana |
| Demasiados sistemas | Into the Breach tenía ciudades que construir y mejoras para investigar, encadenadas; [quitaron cerca del 60 %](https://www.pcgamer.com/au/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal/) | Cortar lo que no sirve al bucle |
| Economía sin sumideros | Ultima Online (arriba) | Contar cuánto entra y sale por hora |

**No toda trampa es mala:** el truco de vidas infinitas de Super Mario Bros. [se dejó a propósito](https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/). Y quitar un atajo puede enojar: cuando Civilization III impidió repetir el azar al recargar, parte de la gente lo sintió trampa y quedó como opción.

## Cómo se comprueba
- **Mirar jugar sin ayudar.** Valve recuerda que [importa lo que la gente hace, no lo que dice](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf), y que la presencia de quien observa puede torcerlo.
- **Pedir que piense en voz alta** ayuda a saber por qué, pero interrumpe y no es exacto.
- **Tratar cada idea como una apuesta:** escribir antes qué debería pasar («usarán el escudo al menos una vez por pelea») y mirar si pasó.
- **Contar:** muertes, tiempos, qué se elige. Los promedios esconden los extremos.
- **Lo que puede hacer la IA sola (deducción):** jugar muchas partidas automáticas y avisar de estrategias que siempre ganan, partidas que no terminan y recursos que se disparan ([pruebas de un juego](juegos/pruebas-de-un-juego.md)). No dice si dan ganas de otra.
- **Preguntas para el que mira (deducción):** ¿sabe qué intentar?, ¿entiende por qué perdió?, ¿prueba cosas distintas?, ¿quiere seguir?

## En qué no están de acuerdo
- **¿Qué es un juego?** Las definiciones de arriba dejan afuera cosas distintas.
- **¿Qué sostiene un juego?** MDA parte de la emoción buscada, el relato incluido; Cook propone [quitar rompecabezas, misiones y narración](https://lostgarden.com/2012/04/30/loops-and-arcs/) y ver si lo que queda se sostiene como juego, cosa que según Cook casi siempre pasa.
- **¿Datos o intuición?** Slay the Spire se apoyó en datos y avisa que no alcanzan; Sirlin dice que [ninguna cuenta resuelve el equilibrio competitivo](https://www.sirlin.net/articles/balancing-multiplayer-games-part-1-definitions).
- **¿Una dificultad o ayudas?** Miyazaki defiende una; Celeste da ayudas aunque Thorson reconoce que [«rompen» lo que afinó](https://www.vice.com/en/article/celeste-difficulty-assist-mode).
- **¿Que el juego se adapte a escondidas?** Sostiene el ritmo (Left 4 Dead); **deducción:** si se nota, ganar vale menos.
- **¿Divertirse es aprender?** Koster dice que sí; **deducción:** hay juegos que se repiten por calma, compañía o relato.

## Lo que no se sabe
- No hay prueba de que un marco produzca mejores juegos que otro: no se encontró quien lo midiera.
- El orden de trabajo, la tabla de géneros y varias críticas son deducción.
- De los manuales se vieron índices y resúmenes, no el texto. La definición de juego con sentido se tomó de Wikipedia.
- Caillois, Huizinga, Suits y Salen y Zimmerman se citan a través de Juul.
- Las críticas a DDE, a los elementos de Fullerton y a los bucles de Cook son nuestras: no se encontró una publicada.
- Con una sola fuente: el caso de Ultima Online (su diseñador), los de Civilization y Morrowind (una columna) y el recorte de Into the Breach (una nota).
- Quedaron casi sin ver juegos de celular, serios, educativos y de fuera de Occidente.

## Temas que faltan
- MDA y los demás marcos, a fondo: aplicar cada uno al mismo juego y comparar.
- Decisiones, azar e información: cuánto ocultar y cuánto dejar a la suerte; probabilidades; rompecabezas.
- Sistemas y emergencia: cómo se diseñan reglas que se combinan; diagramas de flujo de recursos (Machinations).
- Equilibrio: entre personajes o bandos, contra la máquina, con datos; casos con las cifras que cambiaron las actualizaciones.
- Economía de adentro: fuentes y sumideros, precios, premios que caen al azar al vencer (botín), inflación.
- Dificultad y curva de aprendizaje: cómo medirla, modos de ayuda, dificultad que se adapta.
- Progresión y recompensas: experiencia, habilidades que se abren en cadena, qué motiva y qué engancha de mala manera.
- Diseño por género: un tema por familia, con sus medidas.
- El documento de diseño: qué escribir, de qué tamaño, con ejemplos publicados.
- Juegos de mesa y prototipos de papel.

## Dónde buscar más
- El texto de MDA, corto y claro: https://users.cs.northwestern.edu/~hunicke/MDA.pdf
- La columna de Soren Johnson sobre cómo la gente rompe los juegos: https://www.designer-notes.com/game-developer-column-17-water-finds-a-crack/
- Las series de Sirlin sobre equilibrio: https://www.sirlin.net/articles/balancing-multiplayer-games-part-1-definitions
