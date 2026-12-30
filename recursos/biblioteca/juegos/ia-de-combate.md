# La inteligencia artificial de combate

**Resumen:** cómo pelean los personajes que no maneja el jugador, en cualquier juego: parecer listo y a la vez justo, elegir a quién atacar y desde dónde, cubrirse, flanquear, retirarse, turnarse para atacar, fallar a propósito, avisar, turnos, muchas unidades, compañeros, jefes, dificultad y un cuadro de juegos con sus datos. Antes de programar el primer enemigo que ataca, y cuando pelea tonto o injusto. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir cómo ataca, se defiende y se coordina un enemigo, un compañero o un rival, y cuando las peleas se ven tontas, injustas o todos vienen juntos.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-29

**Qué está probado:** nada se midió en un juego propio. Los datos son de equipos que contaron cómo lo hicieron; lo que sale de la prensa o de aficionados se dice. **Deducción:** marca lo que sacamos nosotros. Con qué técnica decide un personaje está en [La IA de los personajes](juegos/ia-de-personajes.md); qué nota y cómo lo muestra, en [Qué nota un personaje](juegos/percibir-y-mostrar.md); las reglas, el daño y la mezcla de enemigos, en [Combate](juegos/combate.md); el lugar de la pelea, en [Niveles y mapas](juegos/niveles.md).

## En corto
- El enemigo no busca ganar: busca que **el jugador tenga una buena pelea**.
- Parece listo lo que **se nota**: lo que dice, mira y hace, y que aguante lo suficiente para hacerlo.
- Parece justo lo que **avisa**, deja responder y no golpea desde donde no se ve.
- Se reparte: **pocos atacan a la vez** y los demás siguen haciendo algo.
- La puntería y la agresividad se gradúan aparte de la vida y del daño.

## Listo y a la vez justo
Lo contó Bungie sobre *Halo* (disparos, 2001): en sus pruebas, con [25 a 35 personas que no habían jugado](https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=19), enemigos más duros parecieron más inteligentes.

| Prueba de *Halo* | Enemigos débiles | Enemigos duros (más vida y más daño) |
|---|---|---|
| Les pareció demasiado fácil | 36 % | 0 % |
| Les pareció la IA muy inteligente | 8 % | 43 % |
| Algo inteligente | 72 % | 57 % |
| Nada inteligente | 20 % | 0 % |

Se cambiaron dos cosas a la vez y es un solo equipo ([sus diapositivas](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf) y [notas](https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=16)). La misma charla avisa que lo sutil no existe: nadie notaba que los *grunts* (soldados chicos) [huían al morir su jefe](https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=19) hasta que lo hicieron siempre, gritando y con los brazos en alto; aun así, calculan que menos de un tercio de los jugadores relacionó una cosa con la otra.

| Para que parezca listo | Para que parezca justo |
|---|---|
| Que diga y muestre qué va a hacer | Que avise antes de pegar |
| Que dure lo suficiente para hacer algo | Que no acierte todos los tiros |
| Que use el lugar (cubrirse, rodear) | Que no ataque desde fuera de la pantalla |
| Que reaccione a lo que hace el jugador | Que sepa solo lo que pudo ver u oír |

(El cuadro es **deducción** que junta lo que sigue.)

## A quién atacar y desde dónde
Lo habitual es **puntuar**: a cada objetivo y a cada puesto se le dan notas y gana el mejor. Un **puesto** es un punto donde pararse o agacharse. Moverse es [lo que más se ve de la IA, sobre todo en un juego de disparos](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter26_Tactical_Position_Selection.pdf), escribe Matthew Jack: conviene que se mueva bien antes de que apunte bien (**deducción**).

*Halo* pesaba [línea de tiro, distancia, cobertura cerca, amigos y enemigos](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf). *The Last of Us* juntaba [las 20 coberturas más cercanas que dan la espalda a la amenaza](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf), descartaba aquellas desde donde no se podía tirar y puntuaba el resto según lo que cada uno estaba haciendo: tenía 17 maneras de puntuar.

En *Mafia III* (mundo abierto, 2016) el equipo [puntuaba puestos y objetivos con el mismo sistema](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter16_Open-world_Enemy_AI_in_Mafia_III.pdf): distancia, línea de tiro (si desde ahí puede dispararle), cuánto protege, cuánto cuesta llegar. Multiplicaban las notas, así una sola en cero descarta el puesto. Un tirador corriente miraba hasta unos 300 puestos en niveles complejos, y las comprobaciones caras solo se hacían a los mejores. El que ya iba hacia un puesto se detenía si su nota caía a la mitad: cambiar de destino en marcha se veía errático.

*XCOM: Enemy Unknown* (táctica por turnos, 2012) puntúa cada acción y cada casilla, según la [crónica de prensa de una charla del estudio](https://www.pcgamer.com/gdc-2013-the-ai-tricks-behind-xcom-assassins-creed-3-and-warframe/): distancia, si **flanquea** (ataca de costado, donde el otro no está protegido), la **cobertura** (algo sólido tras lo que protegerse), no amontonarse (por las granadas) y cuántos enemigos quedan a la vista, donde lo mejor es uno solo.

**Elegir al más débil no siempre conviene.** El equipo de *Divinity: Original Sin 2* (rol por turnos) cuidó que sus enemigos [no se ensañaran con el personaje más débil](https://www.gamedeveloper.com/design/designing-drama-into-the-turn-based-combat-of-i-divinity-original-sin-2-i-): para la máquina tiene sentido, pero al jugador le gusta ver crecer el peligro, no perder un personaje sin poder responder.

## Cubrirse, flanquear, retirarse y pedir ayuda
La base (puntuar refugios, encarecer el frente para que rodeen) está en [la materia](juegos/ia-de-personajes.md). Encima de eso:

- **Cubrirse sin parecer un blanco de feria.** En *F.E.A.R.* (disparos, 2005) los soldados [no dejan la cobertura salvo que los amenacen y haya otra](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf), disparan a ciegas si les pegan, y uno dispara para sujetar al jugador mientras otros se mueven. El autor lo compara con un juego anterior donde asomaban y se escondían al azar. *STALKER 2* tuvo que corregirlo después de salir: su versión 1.4 anunció que [usan los árboles, intentan cubrirse antes de tirar y no corren hacia adelante sin necesidad](https://playday.one/2025/05/15/stalker-2-patch-notes-1-4/) (lo dice la lista de cambios; no se comprobó jugando).
- **Flanquear** puede salir solo. El mismo equipo dice que [no programó maniobras complejas](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf): al ir cada uno a la cobertura libre más cercana al jugador, a veces llegan por los dos lados y parece una pinza. Las órdenes de grupo eran cuatro y simples: cubrirse, avanzar de cobertura en cobertura, avanzar en fila y buscar de a dos. Cada uno podía no cumplirla si tenía algo más urgente, como huir.
- **Que el jugador pueda ver el flanqueo.** *Days Gone* (mundo abierto, 2019) traza un [**frente**](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter12_Squad_Coordination_in_Days_Gone.pdf): una línea que separa los bandos, con un carril por soldado. Cuando alguien flanquea, el otro grupo lo deja un rato antes de reaccionar, porque buscan una pelea que se vea bien y no la más eficaz. Y quien rodea deja una salida por detrás.
- **Retirarse.** En el mismo juego cada uno calcula su **confianza** (cuánto cree que su bando gana), en cinco niveles, con las fuerzas y las bajas de cada lado. Con poca, el grupo retrocede por tandas: la mitad se mueve y la otra cubre. Si el jugador carga, la confianza baja; si se queda quieto, sube y lo presionan. Así quien toma la iniciativa se ve premiado. El pánico [se contagia](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter12_Squad_Coordination_in_Days_Gone.pdf) y suele romper al grupo entero.
- **Quebrarse y rendirse.** En *Halo*, al llegar a su [punto de quiebre](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf) huyen, se enfurecen, se retiran o se defienden. En *Metro Exodus*, cuando quedan unos pocos, [dejan de tirar y se rinden](https://www.psu.com/news/metro-exodus-gameplay-6-new-things-discovered-first-5-hours/), según la prensa.
- **Cuidar un lugar.** *Days Gone* deja marcar una [zona a defender](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter12_Squad_Coordination_in_Days_Gone.pdf): afuera de ella la confianza baja con el tiempo, hasta que vuelven solos. Salvo en la atadura más fuerte, no hay una línea invisible que los frene de golpe, y no te persiguen para siempre.
- **Pedir ayuda.** A veces no hace falta que lleguen refuerzos: basta con que el enemigo los pida en voz alta (el caso, en [la materia](juegos/ia-de-personajes.md)). En *Shadow of the Tomb Raider*, en difícil, los enemigos te ven enseguida y [piden apoyo por radio](https://gamedaily.biz/?p=2241).

## Repartirse el ataque
Sin un reparto, todos disparan a la vez y el jugador cae sin entender. Las formas publicadas:

| Forma | Cómo es | Quién lo cuenta |
|---|---|---|
| **Fichas** (*tokens*) | Permisos contados: solo quien tiene uno ejecuta la acción, y la suelta al terminar | [Sergio Ocio, *Game AI Pro 3*](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter33_Using_Your_Combat_AI_Accuracy_to_Balance_Difficulty.pdf), que avisa que con una sola para disparar, los demás parecen esperar turno |
| **Cupo con peso** | El de [la materia](juegos/ia-de-personajes.md), con números: en su ejemplo, capacidad 12, un soldado cuesta 4 y un trol 8. Los de afuera rodean y esperan | [*Kingdoms of Amalur*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter28_Beyond_the_Kung-Fu_Circle_A_Flexible_System_for_Managing_NPC_Attacks.pdf) (rol de acción, 2012) |
| **Papeles** | Un coordinador reparte: uno flanquea, otro investiga, y siempre al menos uno dispara al que se ve | [*The Last of Us*](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) (acción, 2013) |
| **Dos anillos** | Unos pocos cerca atacan; los lejos amagan, se burlan o tiran de lejos | [Artículo sobre cuerpo a cuerpo](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems) con diseñadores (*DmC* y otros) |
| **Por clase de ataque** | Se ataca a la vez, pero nunca dos de la misma zona | *Aztez* (pelea en 2D), en el mismo artículo |
| **Por turnos** | Nunca dos ataques directos a personajes distintos en la misma animación | [*Gears Tactics*](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter03_Gearing_the_Tactics_Genre_Simultaneous_AI_Actions_in_Gears_Tactics.pdf) |

Los enemigos que esperan no se quedan parados: si no, se ve el truco. Cada cuánto conviene que llegue un golpe está en [Combate](juegos/combate.md).

## Apuntar, fallar y avisar
Disparar bien es fácil: basta apuntar a la cabeza. Lo difícil es [acertar de forma creíble y controlada](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter16_Open-world_Enemy_AI_in_Mafia_III.pdf).

- **Tardar antes del primer tiro.** El capítulo de *Mafia III* da el ejemplo de un francotirador que podría disparar en medio segundo, pero no lo hace antes de dos, para dar tiempo a esquivar. Tampoco dispara si tiene un aliado delante.
- **Fallar con horario.** En el [sistema de Ocio](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter33_Using_Your_Combat_AI_Accuracy_to_Balance_Difficulty.pdf) (el de la ficha, en [la materia](juegos/ia-de-personajes.md)) la espera entre aciertos parte de un valor y se multiplica: en su ejemplo, escondido tras cobertura a 30 metros, 2 segundos; corriendo hacia el enemigo a 10 metros, menos de 0,2.
- **Que el fallo se vea y suene:** balas al borde de la cobertura, chispas, balas que dejan estela cerca de la cara. Un tiro al aire no asusta a nadie.
- **Avisar** (**telegrafiar**: una señal antes del golpe). Animación, sonido, efecto, voz o vibración; [más fuerte el ataque, más claro el aviso](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems). En *DmC* eran pose, destello, sonido y una segunda preparación. Cuánto debe durar, en [Combate](juegos/combate.md).
- **Desde dónde no se ve:** qué hacer con los golpes de fuera de la pantalla, en [Combate](juegos/combate.md).

## Según la clase de combate
| Clase | Lo que decide la IA | Lo que suele fallar (**deducción**) | Caso |
|---|---|---|---|
| **A distancia** | Puesto, cuándo asomarse y recargar, cuándo moverse | Amontonarse, puntería perfecta | *Mafia III*: cada tipo tiene una táctica con puesto, objetivo, qué hacer a cubierto y cuándo recargar |
| **Cuerpo a cuerpo** | Acercarse, turnarse, bloquear, contraatacar | Esperar en fila, tapar la vista | *Ninja Gaiden 2*: si te cubres, intentan agarrarte |
| **Por turnos** | El orden de las acciones de todo el turno | Turnos lentos o que no se siguen | *Gears Tactics* |
| **Muchas unidades** | Si atacar o retirarse, a quién y con qué | Atacar en tandas chicas | Un programa que juega solo a *StarCraft* |

**Por turnos** hay tiempo, pero el jugador mira cada decisión. En *Gears Tactics* [planean el turno entero](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter03_Gearing_the_Tactics_Genre_Simultaneous_AI_Actions_in_Gears_Tactics.pdf), simulando cada acción en una copia de la partida que no se muestra, y luego juntan las que pueden verse a la vez: en casos extremos el turno enemigo fue 4,5 veces más rápido. Mover a todos juntos sin más hacía perder información. Mostrar la intención antes (como *Into the Breach*) está en [Combate](juegos/combate.md).

Un rival por turnos puede ser muy simple. En *Pokémon Esmeralda* (rol, Game Boy Advance), según [el código reconstruido por aficionados](https://github.com/pret/pokeemerald/blob/master/src/data/trainers.h), de 854 rivales registrados, 640 tienen marcado solo evitar jugadas malas (por ejemplo, un ataque que no le afecta); 199 además buscan rematar y 15 no tienen ninguna marca. El recuento es nuestro sobre ese archivo, no lo publicó el estudio.

**Muchas unidades:** antes de atacar hay que **estimar quién gana**. Se puede probar la pelea por dentro (caro) o usar una fórmula según cuántos son y cuánto pega cada uno (el modelo de Lanchester, en [Combate](juegos/combate.md)). Un número de la fórmula dice cuánto pesa ser muchos: 1 si pelean de uno en uno, 2 si todos pueden pegar a todos. En sus pruebas con *StarCraft: Brood War*, [un equipo halló cerca de 1,56](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter25_Combat_Outcome_Prediction_for_Real-Time_Strategy_Games.pdf), y lo usó un **bot** (un programa que juega solo) para decidir si atacar o retirarse.

**Celular y realidad virtual.** En *Battle of the Bulge* (estrategia por turnos, iOS), el autor buscó que el rival [jugara con personalidad más que perfecto](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter23_Personality_Reinforced_Search_for_Mobile_Strategy_Games.pdf), con poca máquina. En *Half-Life: Alyx* (realidad virtual) Valve cuenta que, como moverse y recargar con el cuerpo lleva más, los soldados [viven más y necesitan hacer cosas más interesantes](https://uploadvr.com/valve-interview-half-life-alyx/) en ese tiempo; cambiaron su IA y su vida.

## Compañeros que pelean al lado
Lo básico (no estorbar, no delatar) está en [la materia](juegos/ia-de-personajes.md). En combate, lo que hizo Naughty Dog con [Ellie](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter35_Ellie_Buddy_AI_in_The_Last_of_Us.pdf):
- Al darle un arma era una máquina de matar. No bajaron su daño: **si el jugador no ve el tiro, no hace daño**; sí cuando hace rato que no la ven disparar o el jugador corre peligro.
- Lo de no disparar y soltarse sola de los agarres está en [la materia](juegos/ia-de-personajes.md). Además, después de soltarse queda 15 a 30 segundos sin que la vuelvan a elegir.
- Avisa de enemigos que el jugador no vio. Si avisaba de uno que ya no estaba a la vista, parecía tonta.

En *Mafia III* los cuatro aliados de apoyo [comparten lo que ven](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter16_Open-world_Enemy_AI_in_Mafia_III.pdf) y se reparten los puestos para no amontonarse.

## Jefes
Qué es un jefe y casos, en [Combate](juegos/combate.md). Para su IA:
- Un enemigo común tiene que [funcionar en cualquier sitio; un jefe, en uno solo](https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems), lo cuenta un diseñador de *God of War*: se puede contar con la forma y el tamaño de su sala.
- En *Psychonauts 2* (plataformas, 2021) armaron los jefes con [maniobras reutilizables](https://www.gamedeveloper.com/marketing/using-a-modular-system-of-maneuvers-to-design-i-psychonauts-2-i-s-boss-fights-in-a-hurry) de aviso, ataque y recuperación, con algo de azar dentro de límites, porque había poco tiempo.
- Mike Stout propone [ocho momentos](https://www.gamedeveloper.com/design/boss-battle-design-and-structure) para juegos de acción y aventura: anticipación (enseñar lo que hará falta), presentación, ataques básicos, escalada, punto medio, clímax, remate y victoria. Lo nuevo que haya que aprender, sin peligro.

## La dificultad
| Qué se gradúa | Ejemplo publicado |
|---|---|
| Puntería, ritmo de tiro, demora al cambiar de blanco, anticipar el movimiento | [*Halo 3*](https://learn.microsoft.com/en-us/halo-master-chief-collection/h3/ai/difficultylevels), en la documentación de sus herramientas |
| Vida y daño | El mismo: también cambia vida, escudo y daño |
| Cuántos y dónde, qué órdenes se activan | El mismo: escuadras (grupos chicos que actúan juntos) y tareas se prenden según el nivel |
| Cuántos atacan y con qué | *Kingdoms of Amalur* sube el cupo, sin tocar los costos |
| Ventana para desviar, daño y agresividad, por separado | [*Star Wars Jedi: Fallen Order*](https://www.pcgamer.com/uk/star-wars-is-for-everyone-how-fallen-order-adds-difficulty-options-to-dark-souls-inspired-combat): su equipo no toca la vida de los enemigos |
| Dificultad por parte del juego (combate, recorrido, acertijos) | [*Shadow of the Tomb Raider*](https://gamedaily.biz/?p=2241): no cambia cuánto aguanta la protagonista |
| Rivales falsos según la habilidad | [*Fortnite*](https://web.archive.org/web/2019/https://www.epicgames.com/fortnite/en-US/news/fortnite-matchmaking-update-battle-royale) anunció en 2019 **bots** (jugadores manejados por la máquina) que aparecen menos al mejorar |

En celular, la prensa informó que *PUBG Mobile* [empezaba con muchos bots fáciles](https://mobilesyrup.com/2018/03/22/pubg-mobile-bots/) y los quitaba al ganar; no es una fuente del estudio.

**Deducción:** pedir la dificultad como una tabla de estos números, en un archivo que se cambie sin tocar el programa.

## Juegos comparados, con sus datos
| Juego | Género | Dato publicado por quien lo hizo (salvo aclaración) |
|---|---|---|
| *Halo* (2001) | Disparos | 43 % llamó muy inteligente a la IA de los duros y 8 % a la de los débiles |
| *F.E.A.R.* (2005) | Disparos | [Escuadras de 4 o 5](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter02_Combat_Dialogue_in_FEAR_The_Illusion_of_Communication.pdf); lo que destacaron las reseñas fue la coordinación entre ellos |
| *The Last of Us* (2013) | Acción y sigilo | El ciclo hasta empezar a buscarte bajó de [casi 2 minutos a unos 30 segundos](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) |
| *XCOM* (2012) | Táctica por turnos | [Unos 17 juegos de comportamiento](https://www.pcgamer.com/gdc-2013-the-ai-tricks-behind-xcom-assassins-creed-3-and-warframe/) entre sus alienígenas (contado en una charla, por la prensa) |
| *Mafia III* (2016) | Mundo abierto | [18 tipos base y 120 variantes](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter16_Open-world_Enemy_AI_in_Mafia_III.pdf) de enemigo |
| *Days Gone* (2019) | Mundo abierto | 5 niveles de confianza |
| *Gears Tactics* (2020) | Táctica por turnos | Turno enemigo hasta 4,5 veces más rápido |
| *Pokémon Esmeralda* (2004) | Rol por turnos | 640 de 854 rivales solo evitan jugadas malas (recuento nuestro) |

Las cifras no se pueden comparar entre sí: cada una mide otra cosa. No se hallaron medidas parejas de precisión, tiempos de ataque o turnos de ataque entre juegos.

## En qué orden se hace (deducción)
1. **Una frase:** qué tiene que sentir quien juega frente a ese enemigo.
2. **Un ataque** con su aviso, contra un blanco quieto.
3. **Dónde pararse:** dos o tres notas (ve, protege, distancia), dibujadas en pantalla.
4. **Dos enemigos:** el reparto de quién ataca.
5. **Lo que dicen y muestran** cuando cambian de plan.
6. Recién ahora, flanquear, retirarse, compañeros y jefes.
7. La dificultad, como números sueltos, al final y probada en cada nivel.

## Qué sale mal
| Falla | Caso | Arreglo que contaron |
|---|---|---|
| Lo inteligente no se nota | La huida en *Halo* | Exagerarlo y repetirlo (y ni así lo ve la mayoría) |
| El compañero gana solo | Ellie | Daño solo cuando se ve |
| El turno enemigo aburre o marea | *Gears Tactics* | Planear y agrupar lo que se ve junto |
| Cambian de plan sin parar | El frente de *Days Gone* | Moverlo solo si el cambio es grande |
| Usan siempre la misma cobertura y son un blanco fácil | Ninguno: es **deducción** | Restarle nota a la que ya usó (**deducción**) |
| Van y vienen de puesto | *Mafia III* | Si el puesto se arruina en el camino, detenerse y disparar |

## Cómo se comprueba
- **Mirar jugar sin ayudar** (cómo, en [Combate](juegos/combate.md)). Bungie dejaba que los diseñadores [miraran a 30 personas trabarse](https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=19) y después preguntaba con una encuesta.
- **Grabar.** La mitad de las decisiones de *The Last of Us* salió de [ver videos de gente jugando](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf).
- **Ver las notas:** en *Mafia III* dibujaban una esfera por puesto, verde, gris o roja, con la cuenta escrita.
- **Que quede registro** de cada decisión y del azar usado, para repetir la falla, como hizo *Gears Tactics*.
- **La IA que programa puede comprobar sola** (**deducción**): que nunca ataquen más de los permitidos, que ningún aviso dure menos que el mínimo, que nadie dispare sin haber visto, que el compañero no entre en la línea de tiro, y peleas automáticas que terminen. No dice si divierte.

## En qué no están de acuerdo
- **¿Aguantar más es parecer listo?** *Halo* halló que sí. El equipo de *The Last of Us* [evitó enemigos que aguantan mucho](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf), porque rompía la creencia de pelear contra personas; prefirió que cada tiro fuera peligroso.
- **¿Atacar de a uno o a la vez?** El artículo de cuerpo a cuerpo halla que en la mayoría no atacan a la vez; en *Aztez* sí, y el jugador tiene defensas para sacarle provecho.
- **¿Que salga solo o escrito a mano?** En *F.E.A.R.* los diseñadores [arman el espacio y no escriben de antemano qué hace cada uno](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf). El equipo de *Uncharted 4* probó calcular solo las posiciones fuertes y la búsqueda, [no dio resultados parejos](https://gangles.ca/2019/04/15/combat-design-uncharted-4/) y volvió a mezclar con lo escrito a mano. El programador de *STALKER* quería [pasar de imitar el trabajo en equipo a hacerlo de verdad](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-), aunque fueran pocas acciones.

## Lo que no se sabe
- Casi cada dato es de un solo equipo y sobre su propio juego; no hay comparaciones independientes.
- De celular casi no hay detalle de cómo pelea la IA; lo de *PUBG Mobile* es de la prensa.
- Sin fuente leída: la IA de juegos de pelea (uno contra uno), deportes, simuladores de combate ni juegos de acción con partidas generadas al azar.
- De las charlas en video solo se leyeron sus diapositivas, notas o resúmenes.
- Qué hacen *Into the Breach* o *Slay the Spire* por dentro para elegir no se buscó a fondo.

## Temas que faltan
- **Un tirador:** puestos, asomarse, puntería por dificultad y arsenal, con medidas.
- **Un enemigo con espada:** distancia, bloqueo, cadenas de golpes, turnos con varios.
- **Un jefe:** fases, elegir el próximo ataque y enseñar antes; casos de 2D y 3D.
- **Elegir la jugada por turnos:** notas, mirar adelante y equivocarse bien; casos: una carta, un tablero.
- **Muchas unidades:** mandar un ejército, contras y retirada.
- **Compañeros de equipo:** órdenes del jugador y reglas que él escribe.
- **Rivales que imitan personas:** pelea, disparos en línea y bots que no se noten.

## Dónde buscar más
- *Game AI Pro*, gratis por capítulo: http://www.gameaipro.com/
- La charla de *Halo*, con sus notas: https://halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=1
- El artículo de cuerpo a cuerpo: https://www.gamedeveloper.com/design/enemy-design-and-enemy-ai-for-melee-combat-systems

## De dónde sale la lista de conceptos
De los capítulos de combate de [*Game AI Pro*](http://www.gameaipro.com/) (coordinación, posiciones, puntería, compañeros), la [parte de combate de The Level Design Book](https://book.leveldesignbook.com/process/combat) y las dos páginas de arriba. No se cotejó con un programa de una carrera: ninguno detalla solo este tema (**deducción**).
