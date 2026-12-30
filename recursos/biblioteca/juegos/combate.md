# El combate y el conflicto en un juego

**Resumen:** la página general del combate y el conflicto en cualquier juego: qué hace interesante una pelea, sus piezas, aviso, golpe y recuperación, a distancia (armas, recarga), cuerpo a cuerpo, sigilo, turnos, magia, vehículos y muchas unidades, daño, armadura y azar, mezcla de enemigos, jefes, justicia, ritmo, equilibrio, violencia, conflicto sin violencia y cómo armar el primer encuentro. Antes del primer enemigo o arma, y cuando las peleas se sienten injustas o iguales. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir cómo se pelea o se compite en un juego de cualquier género, antes de armar el primer enemigo o arma, y cuando las peleas se sienten injustas, iguales o sin nada que decidir. También para un juego sin violencia.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan equipos de juegos, manuales y referencias. **Deducción:** marca lo que sacamos nosotros, sin fuente. Las reglas, el daño y la mezcla de enemigos se cuentan aquí; el lugar de la pelea, en [Niveles y mapas](juegos/niveles.md); lo que se siente al pegar y al recibir, en [La sensación de pegar y recibir](juegos/sensacion-de-pegar-y-recibir.md); lo que decide cada enemigo, en [La inteligencia artificial de los personajes](juegos/ia-de-personajes.md) y, peleando, en [La IA de combate](juegos/ia-de-combate.md).

## En corto
- **Conflicto** es querer algo y que alguien o algo lo impida respondiendo. Pelear es una de sus formas.
- Una pelea interesa cuando hay **algo que decidir**: leer al otro, arriesgar, y aprender de lo que salió mal.
- Toda acción tiene **aviso, golpe y recuperación**. Con esos tres tiempos se arma la dificultad.
- **Perder tiene que entenderse:** quién, desde dónde, con qué y qué se podía hacer.
- Se empieza por **un golpe o un arma y un enemigo**, en una sala vacía.

## Qué es el conflicto
Chris Crawford, en [*The Art of Computer Game Design*](https://www.digitpress.com/library/books/book_art_of_computer_game_design.pdf) (un libro temprano), lo pone así: hay una meta y obstáculos. Si el obstáculo está quieto, es un rompecabezas o una prueba de habilidad; si **reacciona a propósito** a lo que haces, es conflicto de verdad. Sostiene que está en todos los juegos y que puede ser directo o indirecto, violento o no: la violencia se usa porque es la forma más obvia. Las definiciones de qué es un juego, en [Diseño de juegos](juegos/diseno-de-juegos.md).

Quién está enfrente cambia la promesa. Contra la máquina (PvE, *player versus environment*), [The Level Design Book](https://book.leveldesignbook.com/process/combat) dice que se promete una victoria que tarda pero llega; entre personas (PvP, *player versus player*), una oportunidad pareja de ganar.

## Qué hace interesante una pelea
| Qué | Cómo se ve | Ejemplo |
|---|---|---|
| **Decidir** | Dos opciones buenas que no se pueden tener a la vez | *Into the Breach* (táctica por turnos): [salvar una ciudad o ganar un premio](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-) |
| **Leer al otro** | Adivinar qué va a hacer y que él adivine lo tuyo | En los juegos de pelea se llama *yomi*. David Sirlin explica que [hace falta una respuesta a la respuesta, hasta tres pasos](https://www.sirlin.net/ptw-book/7-spies-of-the-mind), para que ninguna jugada sea siempre la buena |
| **Arriesgar** | Lo que más rinde es lo que más expone | Pegar fuerte con una recuperación larga |
| **Aprender** | La próxima vez se hace mejor, por uno mismo y no porque subieron los números | **Deducción** |

Si una sola opción gana siempre, la pelea es un trámite (**deducción**; qué es una jugada **dominante**, la que gana a todas las demás, en [Diseño de juegos](juegos/diseno-de-juegos.md)).

Un caso muy citado: de *Halo* se repite que bastan «30 segundos divertidos» que se repiten. Su diseñador, Jaime Griesemer, dice que [se lo usa al revés](https://www.engadget.com/2011-07-14-half-minute-halo-an-interview-with-jaime-griesemer.html): la idea era tomar esos 30 segundos y **cambiarles el contexto** (lugar, armas, vehículos, enemigos, mezclas) para que ninguno se repita.

## Las piezas de cualquier combate
| Pieza | Pregunta que contesta | Ejemplo |
|---|---|---|
| **Atacar** | Cómo cambio al otro | Golpe, disparo, carta, argumento |
| **Defender** | Cómo evito que me cambie | Bloquear, desviar, esquivar, cubrirse |
| **Moverse** | Dónde me pongo | Acercarse, rodear, huir |
| **Recursos** | Qué gasto y qué recupero | Vida, munición, **resistencia** (*stamina*, energía que se gasta al actuar), tiempo de espera entre usos (*cooldown*) |
| **Información** | Qué sé del otro y él de mí | Avisos, lo que el mapa esconde, la mano de cartas |
| **Tiempo** | Cuándo y cuánto tarda | Turnos o tiempo real, los tres tramos de abajo |
| **Espacio** | Alcance, altura, dónde hay refugio | La distancia a la que pega cada cosa |

## El tiempo de una acción
En los juegos de pelea se nombran [tres tramos](https://glossary.infil.net/) que sirven para cualquier acción. Se miden en **cuadros** (*frames*, cada imagen de la pantalla): a 60 por segundo, 60 cuadros son un segundo.

| Tramo | Inglés | Qué pasa | Para qué sirve |
|---|---|---|---|
| **Aviso** (preparación) | *startup*, *telegraph*, *tell* | Todavía no hace daño | El otro lo ve y responde |
| **Golpe** (activo) | *active* | Puede tocar | Instante claro, ni largo ni borroso |
| **Recuperación** | *recovery* | El cuerpo vuelve y no puede hacer otra cosa | La ventana para castigar, curarse, recargar o huir |

- **Lo del enemigo se avisa.** Mike Stout lo llama la [pregunta que el enemigo hace](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing): para contestarla hay que saber que viene. Sirven animación, sonido, efectos, una frase o la vibración. Cómo animarlo, en [Animación](juegos/animacion.md).
- **Cuánto aviso.** Una cuenta de partida de [GDKeys](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/): el tiempo en reaccionar (toma 0,25 segundos como regla práctica) más lo que tarda la respuesta del jugador en servir, más un margen que regula la dificultad. Es una regla de un solo autor: se prueba jugando.
- **Un ejemplo medido por ese autor** en *Hollow Knight* (acción en 2D): el aviso más corto de Hornet, un **jefe** (un enemigo grande y especial), es de 15 cuadros (medio segundo, a 30 por segundo), y después de ese ataque la recuperación, de 10 cuadros, es tan corta que casi no deja pegarle.
- **Ventaja de cuadros** (*frame advantage*): quién vuelve a moverse primero después de un golpe, [pegue o sea bloqueado](https://glossary.infil.net/). Quien queda antes libre manda.
- **Cancelar** (*cancel*): cortar la recuperación para pasar a otra acción. De ahí salen muchos **combos** (cadenas de golpes que no dejan responder). En *Street Fighter II* (1991) [fueron un accidente](https://en.wikipedia.org/wiki/Combo_(video_games)) que se dejó dentro.
- **Castigar** es pegar en la recuperación ajena. Una acción sin recuperación no deja castigar y se vuelve la única que se usa (**deducción**).

## Las clases de combate
| Clase | Lo que se decide | Ejemplo |
|---|---|---|
| A distancia | Dónde apuntar, cuándo asomarse, cuándo recargar | *Halo* |
| Cuerpo a cuerpo | Distancia, momento, defensa o ataque | *Street Fighter*, *Hollow Knight* |
| Sigilo | Si me ven, me oyen, me buscan | *Mark of the Ninja* |
| Por turnos y táctico | El mejor orden con lo que se sabe | *Into the Breach* |
| Magia y habilidades | Qué combinar y cuándo gastar | *Divinity: Original Sin 2* (rol) |
| Vehículos | Ángulo, velocidad, a quién perseguir | *Rocket League*, sin disparos |
| Muchas unidades | Qué producir y dónde poner cada grupo | *Clash Royale* (celular) |

### A distancia
Cómo se logra que el tiro se sienta, en [La sensación de disparar](juegos/sensacion-de-disparar.md).

| Concepto | Qué es | A decidir |
|---|---|---|
| **Papel de cada arma** | La situación en que es la mejor | Que ninguna gane en todas |
| **Cadencia** | Tiros por segundo | Daño sostenido contra golpe único |
| **Daño por segundo** (DPS) | Daño por tiro × tiros por segundo | Sirve para comparar, no dice cómo se siente |
| **Caída con la distancia** | El daño baja de lejos | En *Team Fortress 2* va de [150 % pegado al blanco a 50 % lejos](https://wiki.teamfortress.com/wiki/Damage), y algunas armas, como las de francotirador, no cambian |
| **Dispersión** (*spread*) | Cuánto se abre el tiro al azar | Azar contra control |
| **Retroceso** (*recoil*) | Cuánto se mueve la mira al disparar | Si sigue un dibujo que se aprende o es azar |
| **Puntería y ayudas** | Que el juego corrija un poco | Las ayudas que no se ven, en [Controles](juegos/controles-y-sensacion.md) |
| **Munición** | Cuánto se lleva y dónde se consigue | Escasa obliga a elegir; abundante, a moverse |

**La recarga es una decisión:** durante ella no se dispara. Obliga a elegir cuándo (a mitad de cargador o vacío), dónde (a cubierto) y si conviene cambiar de arma. Se puede volver juego: en *Gears of War* (disparos con coberturas) un segundo toque en el momento justo [da más daño y fallarlo traba el arma](https://en.wikipedia.org/wiki/Gears_of_War_(video_game)). O se puede quitar: el *DOOM* de 2016 [se planta contra la recarga, las coberturas y la vida que vuelve sola](https://gdcvault.com/play/1024940/Embracing-Push-Forward-Combat-in) para empujar a avanzar. Un cambio chico pesa: Bungie dedicó una charla a [pasar de 0,5 a 0,7 segundos la recarga, el tiempo entre tiro y tiro, del rifle de francotirador de *Halo 3*](https://www.gamedeveloper.com/design/video-how-changing-i-halo-3-i-s-sniper-rifle-fire-rate-by-0-2-seconds-changed-the-game). Cuánto tarda, en la realidad y en juegos, está en [Tiempos de recarga](juegos/tiempos-de-recarga.md); cómo se anima y se corta, en [Manos y armas](juegos/manos-y-armas.md); cómo se ve y se siente el impacto, en [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md). En realidad virtual la mano es la de quien juega: ver [Animación](juegos/animacion.md) › Las manos.

### Cuerpo a cuerpo
- **Alcance y distancia** (*spacing*): quedar donde tú llegas y el otro no. En los juegos de pelea la disputa por ese espacio se llama *footsies*.
- **Zonas que tocan y que reciben:** la *hitbox* es la forma invisible que hace daño y la *hurtbox*, la que [lo recibe](https://en.wikipedia.org/wiki/Hitbox). Si no coinciden con lo que se ve, parece trampa.
- **Bloquear** evita o reduce daño, pero deja quieto; lo rompe el **agarre** (*throw*). **Desviar** (*parry*) rechaza el golpe en el momento exacto y [premia con un contraataque, a cambio de riesgo](https://glossary.infil.net/). **Esquivar** (rodar, saltar): en juegos como *Dark Souls* la rodada tiene [cuadros en que no te pueden tocar](https://book.leveldesignbook.com/process/combat) (*invincibility frames*). **Aturdir** deja al otro sin actuar un rato.
- **Mezclar** (*mixup*): ataques que piden respuestas distintas, para que no sirva una sola.
- En realidad virtual el arma no pesa en la mano (**deducción**): el equipo de *Until You Fall* cuenta que trabajó para que [cada arma tuviera su peso](https://www.shacknews.com/article/110705/jesse-schell-on-making-until-you-falls-weapons-feel-tangible).

### Sigilo
Ganar es que no te detecten, o pegar sin que te vean. El sigilo como género [viene de fines de los años setenta](https://en.wikipedia.org/wiki/Stealth_game). Nels Anderson, diseñador de *Mark of the Ninja* (2D), cuenta [sus reglas](https://www.gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules): la luz o la oscuridad, sin medias tintas; antes de actuar se ve hasta dónde llega el ruido y el campo de visión; los guardias tienen tres estados de alerta que se reconocen; y puntos de guardado entre una pelea y otra, porque repetir la espera aburre. **Deducción:** la clave es que el jugador sepa qué sabe el enemigo.

### Por turnos y táctico
Como no hay prisa, lo que pesa es la información. *Into the Breach* muestra qué va a atacar cada enemigo y casi no usa azar: su equipo quería que [cada muerte se sintiera culpa tuya](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-), y avisa que un enemigo más puede pasar un combate de divertido a imposible. *XCOM* apuesta al azar (tiros con un porcentaje de acierto). *Fire Emblem* usa un [triángulo de armas](https://en.wikipedia.org/wiki/Fire_Emblem) donde cada una gana a otra, como piedra, papel y tijera.

### Magia y habilidades
Es atacar y defender con reglas inventadas, así que las reglas se muestran. Se limita con un recurso (energía, resistencia o **maná**, una reserva de magia) o con **espera entre usos**. Lo que la vuelve táctica son las combinaciones: en *Divinity: Original Sin 2* se puede hacer llover, dejar charcos y [bendecirlos para mejorar a quien los pisa](https://www.pcgamer.com/the-making-of-divinity-original-sin-2/), y el equipo cuenta que la máquina, al usar fuego sobre barriles de aceite, enseñaba las reglas solo con verla.

### Vehículos
Lo propio es la inercia: girar cuesta, y la posición se prepara antes. Puede haber zonas débiles y blindaje por ángulo (en tanques) o armas que caen del cielo (en carreras). En *Rocket League* el conflicto es [fútbol con autos a propulsión](https://en.wikipedia.org/wiki/Rocket_League), sin disparar a nadie.

### Muchas unidades
Se manda a grupos, así que se decide composición, posición y a quién atacar primero. Las [leyes de Lanchester](https://en.wikipedia.org/wiki/Lanchester%27s_laws) (1915–1916) son un modelo matemático muy simplificado: cuerpo a cuerpo, la fuerza crece como la cantidad; a distancia y con todos pudiendo apuntar a cualquiera, como la cantidad **al cuadrado**, así que un ejército el doble de grande vale cuatro veces (**deducción** de ese modelo). Por eso concentrar el fuego manda. Clash Royale sigue la regla de que [todo tiene una respuesta, y la respuesta otra](https://www.gamedeveloper.com/design/-i-clash-royale-i-s-card-balancing-guru-leans-less-on-metrics-more-on-design-intuition) (piedra, papel y tijera con más piezas), y que al subir de nivel daño y vida crecen lo mismo, para que los cruces no cambien.

## Las cuentas: daño, vida, armadura y azar
| Concepto | Cuenta o idea | A cuidar |
|---|---|---|
| **Puntos de vida** | Lo que se aguanta. El nombre *hit points* lo puso [Dave Arneson, de *Dungeons & Dragons*](https://en.wikipedia.org/wiki/Health_(game_terminology)) | Se muestra claro que se pierde |
| **Golpes para caer** | vida ÷ daño, redondeado hacia arriba: 100 ÷ 34 da 2,9, o sea 3 golpes (**deducción**) | Un punto de daño puede cambiar de 3 a 4 golpes |
| **Tiempo para matar** (*time to kill*) | (golpes − 1) ÷ golpes por segundo, si no se falla ninguno (**deducción**) | Corto pide avisos y refugio; largo, que no aburra |
| **Armadura** | Resta fija (daño − 5) o porcentaje (daño × 100 ÷ (100 + armadura)) (**deducción**) | La resta fija anula a las armas rápidas y débiles; con la fórmula de porcentaje, 100 de armadura parten el daño a la mitad |
| **Curarse** | Objetos, habilidad o vida que vuelve sola | [La que vuelve sola facilita el juego](https://en.wikipedia.org/wiki/Health_(game_terminology)) y cambia el ritmo |
| **Estados** (quemado, lento, aturdido) | Daño o efecto que dura | Se ve y se sabe cuánto queda |
| **Crítico** | A veces pega mucho más. Viene de los juegos de guerra de mesa del siglo XIX; en *Dragon Quest* (1986) era [1 de cada 64](https://en.wikipedia.org/wiki/Critical_hit) | Da emoción y también mata sin aviso |

**El azar engaña.** Jake Solomon, de *XCOM 2*, dice que la gente lee «85 %» como [«casi seguro, no debería fallar»](https://www.gamedeveloper.com/design/jake-solomon-explains-the-careful-use-of-randomness-in-i-xcom-2-i-); por eso en las dificultades bajas el juego corrige a favor de quien juega, y ese 85 % suele ser cerca de 95. Lo que se muestra y lo que pasa pueden no coincidir: se decide a propósito.

## La mezcla de enemigos
Mike Stout separa dos familias: las que se juegan **esquivando** (cada ataque importa y se avisa) y las de **desgaste** (el daño entra de a poco y se administra con curación y protecciones) ([artículo](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing)). Define cada enemigo con [vida, velocidad, daño y alcance](https://book.leveldesignbook.com/process/combat/enemy), y le das un papel:

| Papel | Cómo se comporta | Obliga a |
|---|---|---|
| **Soldado de base** | Cerca, fácil de atraer | Lo básico |
| **Grupo a distancia** | Dispara por turnos | Cubrirse, elegir a quién |
| **Jefe de grupo** | Aguanta y fortalece a otros | Priorizar |
| **Pesado** | Mucha vida, lento | Moverse |
| **Enjambre** | Muchos, rápidos y frágiles | Controlar el área |
| **Francotirador** | Lejos, lento y débil | Llegar hasta él |

- **Pocos tipos a la vez.** El mismo manual: uno enseña o descansa; dos se relacionan; tres ya es complejo; cinco o más es caos, y quien juega termina atendiendo a unos pocos.
- **Que cada enemigo cambie tu forma de jugar.** Un diseñador de *Dead Island 2* explica que se arma sobre una **mecánica** (una acción que el juego permite) ya conocida y [se le quita la táctica habitual](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems). El mismo artículo distingue enemigos que **invitan** a usar algo de los que **obligan** (solo así mueren), que necesitan decirlo claro.
- **Repartir los ataques.** En los juegos que analiza [ese artículo](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems) (*God of War 3*, *DmC*, *Bayonetta* y otros), al jugador le llega un ataque de algún enemigo cada dos o tres segundos en promedio, y no a la vez; los de cerca pelean y los de lejos hacen tiempo. Se suele lograr con [**turnos de ataque**](https://signalsandlight.substack.com/p/how-do-enemy-attacks-work-with-the) (*attack tokens* o *tickets*): una cantidad limitada de permisos para atacar.
- **La dificultad sube** con más enemigos, más a la vez, avisos más cortos, mezclas que se tapan una a otra y menos recursos, no solo con más vida (**deducción**). *Into the Breach* avisa que un enemigo más basta. Para probar un enemigo, The Level Design Book pide cambios grandes (de 100 de vida a 200, no a 115).

## Jefes
Un **jefe** es un enfrentamiento especial que cierra algo. Puede ser un enemigo que ya existe con otras reglas, o un rompecabezas. En *God of War* (2018), nueve jefas opcionales [comparten aspecto y movimientos, en otro orden y con otra condición](https://book.leveldesignbook.com/process/combat/encounter): reusar con variedad; las tres primeras enseñan a leer los avisos. En *Divinity: Original Sin 2* su diseñador de combate habla de poner una [«astilla en el costado»](https://www.pcgamer.com/the-making-of-divinity-original-sin-2/): la pelea es difícil por un enemigo en concreto, y al sacarlo se vuelve manejable. En *Dishonored* un jefe [se puede pelear o evitar en sigilo](https://book.leveldesignbook.com/process/combat/encounter). **Deducción:** fases que sumen una cosa por vez, un aviso claro en el cambio y un punto para reintentar cerca.

## Que sea justo
- **Avisa siempre.** Bart Vossen, que entrevistó a diseñadores de combate, dice que la justicia es la razón de fondo de los avisos, y que los ataques fuertes se avisan más.
- **Daño fuera de la vista.** Un ataque que no ves es lo más difícil de leer: un diseñador de *God of War* cuenta que [casi nunca atacan desde fuera de la pantalla](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems); en *Dead Island 2*, en primera persona, el golpe desde fuera del campo de visión quita menos.
- **Las soluciones son varias:** no dejarlos atacar; que les «cueste» más turnos de ataque; [flechas que avisan el origen](https://signalsandlight.substack.com/p/how-do-enemy-attacks-work-with-the); sonido; o, en un juego de miedo, usarlo a propósito.
- **Perder se entiende.** Se ve quién, con qué y qué se podía hacer. Cómo dar el aviso en un combate donde se muere rápido, en [Sonido y peligro justo](juegos/sonido-y-tension.md).
- **La máquina no debe aprovechar las reglas como nadie podría.** En *Original Sin 2* la máquina concentraba todo en un personaje, le rompía la armadura y lo inmovilizaba; era una táctica dominante y [se la tuvieron que recortar](https://www.pcgamer.com/the-making-of-divinity-original-sin-2/).

## Ritmo de un encuentro
Un **encuentro** (una pelea entera, de la llegada al final) es [una serie de desafíos que admite varias tácticas](https://book.leveldesignbook.com/process/combat/encounter): principio (¿te vieron?, ¿conoces el lugar?), medio (oleadas, giros, caminos) y final (cómo sabes que terminó). Halo anida un ciclo de [3 segundos dentro de uno de 30 y uno de 3 minutos](https://www.engadget.com/2011-07-14-half-minute-halo-an-interview-with-jaime-griesemer.html). Entre picos, **descanso**: un respiro para curarse, leer, mirar el lugar. Griesemer dice que *Halo* empuja cuanto tú empujas y cede si te refugias. Un director que sube y afloja la presión, como el de *Left 4 Dead*, está en [Diseño de juegos](juegos/diseno-de-juegos.md) › Dificultad.

## Equilibrio de armas y cómo se mide
La teoría (opciones viables, justicia, datos), en [Diseño de juegos](juegos/diseno-de-juegos.md) › Equilibrio. En combate se mira:
- **Cuánto se elige y cuánto gana** cada cosa: es lo que miran en *Clash Royale*, avisando que el [instinto sigue pesando](https://www.gamedeveloper.com/design/-i-clash-royale-i-s-card-balancing-guru-leans-less-on-metrics-more-on-design-intuition).
- **Por nivel de juego.** Riot separa cuatro grupos de jugadores en *League of Legends*: un campeón (cada personaje que se puede elegir) que rinde de más en [cualquiera se recorta; uno flojo en los cuatro se mejora](https://www.leagueoflegends.com/en-us/news/dev/dev-balance-framework-update/). Los números señalan el problema, no cómo arreglarlo.
- **Qué momento tiene cada cosa:** que cada arma o carta sea la mejor en algún caso (Clash Royale busca que cada carta se [sienta poderosa alguna vez](https://www.gamedeveloper.com/design/-i-clash-royale-i-s-card-balancing-guru-leans-less-on-metrics-more-on-design-intuition)).

## Contra la máquina o contra personas
| | Contra la máquina | Contra personas |
|---|---|---|
| Promesa | Ganar tarde o temprano | Oportunidad pareja |
| Justicia | Que no haga trampa que se note | Lados equivalentes, mapa que no favorezca |
| Lo que interesa | Aprender el patrón y cambiar de táctica | Leer a una persona que cambia |
| Ayudas | La máquina falla a propósito, avisa | Las mismas para todos, o se separan los grupos |

En red hay además retraso entre lo que uno ve y lo que el otro ya hizo: es de [Jugar con otros](juegos/multijugador.md).

## Violencia: qué representa y para quién
Preguntas antes de dibujar sangre: ¿qué se hace con el otro (matar, vencer, ahuyentar, convencer)?, ¿quién es?, ¿qué siente quien juega al hacerlo?, ¿qué edad y qué público? Las calificaciones de edad cambian con el realismo: PEGI (el sistema europeo) permite [violencia no realista en PEGI 7 y pide 16 o 18 cuando parece real](https://pegi.info/what-do-the-labels-mean). Sobre si la violencia en juegos vuelve violenta a la gente, ver › En qué no están de acuerdo. La ética, en [El estudio de los juegos](juegos/estudio-de-juegos.md). Alternativas: que el enemigo huya o se rinda, apagar máquinas en vez de matar, sangre opcional, o no pelear.

En *Undertale* (rol) se puede pelear o [salvar a los monstruos sin matarlos, y el final depende de lo que hiciste](https://en.wikipedia.org/wiki/Undertale).

## Conflicto sin violencia
Las piezas son las mismas: atacar es decir o hacer algo, y defender es responder.

| Conflicto | Juego | Qué lo hace interesante |
|---|---|---|
| **Debate** | *Phoenix Wright* (juicios) | [Interrogar al testigo y presentar la prueba que lo contradice](https://en.wikipedia.org/wiki/Phoenix_Wright:_Ace_Attorney): leer qué no cierra |
| **Insultos** | *The Secret of Monkey Island* (aventura) | Los duelos de espada [se pelean con insultos en lugar de estocadas](https://en.wikipedia.org/wiki/The_Secret_of_Monkey_Island): ganar es saber qué contestar (**deducción**) |
| **Escondida y travesura** | *Untitled Goose Game* | Un ganso roba cosas sin que lo vean; los personajes [ven poco y tienen estados claros](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-house-house-s-i-untitled-goose-game-i-) |
| **Deporte** | *Rocket League* | Posición y momento contra otros |
| **Carrera** | *Mario Kart* | Manejo más [objetos que se sacan de cajas y se tiran](https://en.wikipedia.org/wiki/Mario_Kart) |
| **Contra la naturaleza** | *Frostpunk* (ciudad en un invierno) | Mantener a la gente viva y con esperanza [ante el frío](https://en.wikipedia.org/wiki/Frostpunk) |

## Accesibilidad y dificultad
La dificultad en general, en [Diseño de juegos](juegos/diseno-de-juegos.md). Para el combate, [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) pide: velocidad del juego ajustable, varios niveles que se puedan cambiar jugando, ayudas como la puntería automática, sin botones que haya que mantener o golpear rápido. *The Last of Us Part II* (acción y sigilo) ofrece [cámara lenta al apuntar, ser invisible acostado, enemigos que no rodean, y sonidos y vibración que avisan los golpes cuerpo a cuerpo que vienen](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed). Todo aviso va por **dos sentidos**, no solo color.

## Qué cambia según el género, el aparato y el equipo (deducción)
| Caso | Lo que manda |
|---|---|
| Pelea | Cuadros contados, leer al rival |
| Disparos | Posición, papeles de armas, refugio |
| Rol | Números, estados, composición |
| Estrategia | Información, economía, muchas unidades |
| Narrativo o de granja y gestión | Peleas cortas o ninguna; el conflicto puede ser tiempo, dinero o clima |
| Celular | Una mano o dos, sesiones cortas, botones grandes; menos combos, ayuda al apuntar |
| Realidad virtual | El cuerpo como control; sin golpes que marean; armas con peso fingido |
| Mando frente a ratón | La puntería cambia: ver [Controles](juegos/controles-y-sensacion.md) |
| Una persona sola | Pocos enemigos que se combinan bien; lugares reusados |

## En qué orden se hace (un primer encuentro)
The Level Design Book recomienda [primero enemigos, después encuentros, coberturas y equilibrio del mapa](https://book.leveldesignbook.com/process/combat). El detalle de abajo es **deducción** sobre eso:

1. **Una frase:** qué tiene que sentir quien juega (acorralado, hábil, astuto) y qué decide.
2. **Una sala vacía** (una caja grande) y **un verbo**: un golpe o un arma, con sus tres tramos. Jugarlo hasta que guste solo.
3. **Un enemigo** con vida, velocidad, daño y alcance en «bajo / medio / alto», un ataque con aviso y un punto débil que se pueda aprovechar.
4. **Perder:** que se entienda. Aviso, sonido y reintento inmediato.
5. **Cinco personas** (o una, mirada sin ayudar): ¿vieron venir el golpe?, ¿qué hicieron?
6. **Segundo enemigo** con otro papel y ver qué pasa juntos; recién ahora, refugios y caminos ([lugar del encuentro](juegos/niveles.md)).
7. **Primer encuentro:** llegada (mirar el lugar), dos oleadas con un descanso, final claro. Tres tipos como máximo.
8. **Ajustar a saltos grandes** y anotar qué se cambió. Recién después, más armas y un jefe.

## Qué sale mal
| Falla | Caso | Cómo se evita (deducción) |
|---|---|---|
| Aviso que no se ve | En *Ninja Gaiden 2*, el único es el enemigo acercándose, difícil con muchos [según el artículo](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems) | Pose, sonido y brillo |
| Muertes desde fuera de la vista | Ver › Que sea justo | Turnos de ataque, flechas |
| La máquina abusa de las reglas | *Original Sin 2*, arriba | Recortar lo que hace la máquina |
| Azar que enoja | *XCOM*, arriba | Corregir a favor o mostrar el porqué |
| Todo se resuelve igual | En *Overwatch* un mismo trío de personajes resistentes y tres que curan [dominó la liga](https://www.engadget.com/2019-08-29-overwatch-league-viewers-meta-goats-role-lock.html) | Enemigos que rompen la táctica |
| Demasiados tipos a la vez | Juntar todos los monstruos de *Doom 2*, dice [The Level Design Book](https://book.leveldesignbook.com/process/combat/encounter), divierte un segundo | Pocos y claros |
| El primer enemigo pega antes de que se entienda | Lo que falló en [un borrador propio](juegos/sonido-y-tension.md) | Probar cada camino hacia una pelea |

## Cómo se comprueba
- **Mirar jugar sin ayudar** y preguntar al morir: ¿por qué perdiste? Si no saben, falló la información.
- **Grabar y ver cuadro por cuadro** los avisos y las ventanas.
- **Contar:** muertes por enemigo y por lugar, qué armas se usan, cuánto dura cada pelea, vida que queda al ganar.
- **La IA puede comprobar sola:** que todo ataque tenga aviso mayor que un mínimo, que nada mate a quien está fuera de la pantalla, que cada arma gane contra algo, peleas automáticas que terminan ([pruebas de un juego](juegos/pruebas-de-un-juego.md)). No dice si divierte.
- **Con los ojos cerrados y en mudo:** ¿se entiende el peligro por el otro canal?

## En qué no están de acuerdo
- **¿Cuánto azar?** *Into the Breach* quiso menos azar que el juego anterior de su equipo para que cada muerte fuera culpa propia. Solomon, de *XCOM 2*, defiende lo impredecible (de mapas, sucesos y tiros): [si le quitas lo peor, también le quitas lo mejor](https://www.gamedeveloper.com/design/jake-solomon-explains-the-careful-use-of-randomness-in-i-xcom-2-i-).
- **¿Flechas de aviso?** Para algunos son accesibilidad y quien sabe no las necesita; en peleas muy caóticas parecen necesarias, [y depende del juego](https://signalsandlight.substack.com/p/how-do-enemy-attacks-work-with-the).
- **¿La violencia en juegos hace violenta a la gente?** La Asociación Estadounidense de Psicología encontró un [vínculo pequeño y fiable con la agresión, pero no prueba suficiente con la violencia](https://en.wikipedia.org/wiki/Violence_and_video_games); en 2013 más de 230 académicos pidieron revisar su postura, y un estudio de Oxford (Przybylski, 2014) halló que subía la hostilidad la frustración y no el contenido violento (leído en el resumen de Wikipedia).

## Lo que no se sabe
- No se encontraron cifras comparables de avisos ni recuperaciones entre juegos: quedan como caso. Las de recarga están en [Tiempos de recarga](juegos/tiempos-de-recarga.md).
- De los manuales: de Adams, el índice; de Rogers, nada (el sitio rechazó la lectura); de las charlas en video (*DOOM*, *Halo*), sus anuncios.
- Persuasión y negociación como combate, y la mezcla de enemigos en juegos de celular, sin fuente primaria leída.
- Con una sola fuente: casi todo dato de un juego y la regla de reacción de GDKeys.
- Los ejemplos pesan hacia acción en computadora y consola; poco de gestión, granja y mesa.

## Temas que faltan
- **Tiempo de las acciones:** aviso, golpe y recuperación medidos en juegos de pelea y de acción. Casos: un golpe ligero y uno fuerte, el desvío, la esquiva.
- **Armas a distancia:** papeles, caída, dispersión y retroceso; casos: el arsenal de un juego, un patrón de retroceso.
- **Cuerpo a cuerpo:** combos, defensa, distancia; casos: un sistema de desvío, un agarre.
- **Sigilo:** vista, oído, alerta y búsqueda; casos: un guardia, una sala.
- **Por turnos y táctico:** orden de turnos, información, azar; casos: un tablero, una mano de cartas.
- **Magia y habilidades:** costo, espera, combinaciones; casos: elementos que se cruzan.
- **Vehículos:** manejo, armas, zonas débiles; casos: un tanque, una carrera.
- **Muchas unidades:** contras, economía, mapa; casos: una batalla en tiempo real.
- **Las cuentas del daño:** vida, armadura, estados y azar; casos: una hoja de cálculo de un arma.
- **Curarse y críticos:** objetos, vida que vuelve, golpes de suerte; casos: un botiquín, un crítico que mata.
- **Cadencia, puntería y munición:** ayudas al apuntar, escasez; casos: un apuntado asistido en mando, un juego de supervivencia.
- **Contra la máquina y contra personas:** justicia en cada uno; casos: un jefe frente a un duelo en red.
- **Jefes:** fases y enseñanza; casos: un jefe de 2D y uno de rol.
- **Encuentros:** mezcla y ritmo por género; casos: el primer encuentro de tres juegos.
- **Equilibrio:** datos, grupos de jugadores; casos: un parche con sus cifras.
- **Conflicto sin violencia:** debate, persuasión, deporte, carrera, naturaleza; casos: un juicio, una negociación con cartas, un duelo de insultos, un sigilo sin violencia, un partido, una carrera, sobrevivir a un invierno.
- **Combate por género:** pelea, disparos, rol, estrategia, granja y gestión; casos: un duelo de pelea, una pelea de rol, la plaga de una granja.
- **Combate según el equipo y el peso del relato:** una persona sola, un juego narrativo con pocas peleas; casos: reusar tres enemigos, la única pelea de una historia.
- **Combate por aparato:** celular, realidad virtual, mando y ratón; casos: apuntado asistido, golpes con peso, un botón en pantalla.

## De dónde sale la lista de conceptos
Se cotejó con los temas de [The Level Design Book, parte de combate](https://book.leveldesignbook.com/process/combat) (un manual), el índice de [*Fundamentals of Game Design*, de Ernest Adams](https://designersnotebook.com/Books/Fundamentals3e/fundamentals3e.htm) (manual general, sin capítulo de combate propio), el libro de Crawford y el temario de un curso de [diseño de sistemas de combate](https://www.inflearn.com/en/course/%EC%A0%84%ED%88%AC-%EC%8B%9C%EC%8A%A4%ED%85%9C-%EA%B8%B0%ED%9A%8D%EC%9D%98-%EC%A0%95%EC%84%9D-%EC%95%A1%EC%85%98-%EC%96%B4%EB%93%9C%EB%B2%A4?cid=339752) (tramos del ataque, zonas que tocan y reciben, **cancelar** y **guardar el botón apretado un poco antes** (*input buffer*), congelar un instante al impactar (*hitstop*), resistencia y espera, cámara de combate, enemigos legibles y fases de jefe). El impacto y la cámara se desarrollan en [Controles y sensación](juegos/controles-y-sensacion.md) y [Luz y cámara](juegos/luz-y-camara.md).

## Dónde buscar más
- El glosario de los juegos de pelea, con ejemplos: https://glossary.infil.net/
- La parte de combate de The Level Design Book: https://book.leveldesignbook.com/process/combat
- Sobre leer al rival: https://www.sirlin.net/ptw-book/7-spies-of-the-mind
