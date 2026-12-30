# La inteligencia artificial de los personajes

**Resumen:** la página general de la inteligencia artificial de los personajes de cualquier juego (NPC, enemigos, compañeros, habitantes, animales, rivales): percibir, memoria, las técnicas para decidir (guion, estados, *behavior trees*, utilidad, planificar, reglas, turnos, aprendizaje automático, modelos de lenguaje), moverse y buscar camino, grupos, combate, sigilo, vida diaria, director, trampas, costo y qué pedir para ver lo que piensan. Antes del primer personaje que se mueve solo, y cuando se ven tontos, injustos o sin vida. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir cómo perciben, deciden y se mueven los personajes que no maneja el jugador (enemigos, compañeros, habitantes, animales, rivales), antes de programar el primero, y cuando se ven tontos, injustos o sin vida.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió para esta página en un juego propio. Es lo que cuentan equipos de juegos, manuales y referencias. **Deducción:** marca lo que sacamos nosotros, sin fuente. Quién es cada personaje está en [Personajes](juegos/personajes.md); las reglas y la mezcla de enemigos, en [Combate](juegos/combate.md); el lugar, en [Niveles y mapas](juegos/niveles.md); cómo se mueve el cuerpo, en [Animación](juegos/animacion.md); el código, en [Programar un juego](juegos/programacion.md).

## En corto
- La IA de un juego no busca ser inteligente: busca que la experiencia sea buena y que **el jugador crea** en el personaje.
- Todo personaje hace un ciclo: **percibe** (qué ve y oye), **decide** (qué hacer) y **actúa** (se mueve, habla, ataca).
- **Lo que no se ve, no existe.** Si piensa algo y no lo muestra, el jugador no se entera.
- Se empieza con lo más simple que alcance (un guion o unos pocos estados) y se sube solo si hace falta.
- Pedir desde el principio una pantalla que muestre qué sabe y qué quiere cada personaje.

## Qué es y qué no es
Los personajes que no maneja el jugador se llaman **NPC** (*non-player character*). Su «inteligencia artificial» (*game AI*) es el conjunto de reglas que los hace actuar. Kevin Dill, en el primer capítulo de [*Game AI Pro*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter01_What_is_Game_AI.pdf) (libros escritos por programadores de IA de juegos, gratis en línea), la separa así:

| | Qué busca |
|---|---|
| **IA de investigación** (la de las universidades) | Que un programa perciba y actúe para lograr lo mejor posible su objetivo |
| **IA de juegos** | Apoyar la experiencia que el juego quiere dar, con la apariencia de inteligencia |
| **Modelo de lenguaje** (como los asistentes que conversan) | Generar texto que parece de una persona; en un juego es una pieza posible, no todo el personaje |

Dill compara la IA de juegos con los dibujos animados: el coyote del Correcaminos no hace lo que más le conviene, y aun así le creemos. «Divertida» tampoco alcanza como meta: un juego puede querer miedo, poder o una historia. El equipo de *Halo* se puso tres: que se entienda, que responda a lo que haces y [que no sea previsible](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf).

## Divertida y entendible antes que lista
- **Lo peor es la estupidez evidente:** chocar contra una pared, trabarse o ignorar a quien dispara. En *Splinter Cell: Blacklist* lo dicen así: no ser tonto [no es ser listo, es ser siempre posible](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf). Dill avisa que hasta algo muy humano, como [cambiar de opinión](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter01_What_is_Game_AI.pdf), suele parecer una falla.
- **El jugador pone de su parte.** Steve Rabin cuenta que la gente [quiere creer y le atribuye intenciones](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter01_The_Illusion_of_Intelligence.pdf) a lo que se mueve como persona, mientras no vea un error grosero.
- **Más complejo no es más listo a los ojos de quien juega.** En una [prueba con un juego de estrategia por turnos](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter04_Player_Perception_of_AI_Opponents.pdf), los jugadores no supieron estimar qué rival era mejor: uno que elegía al azar quedó entre los calificados como más difíciles, y el 83 % no se dio cuenta de que era azar. El que parecía más difícil también parecía más real; los complejos ganaban más sin parecer más reales ni más divertidos. Es un solo estudio, con 12 estudiantes de diseño de juegos.
- **Previsible tiene valor:** en sigilo, el jugador planea porque sabe cómo va a responder el guardia (**deducción**).

## El ciclo: percibir, decidir, actuar
| Paso | Pregunta | Ejemplo |
|---|---|---|
| **Percibir** | ¿Qué sabe del mundo? | Vio una sombra, oyó un vidrio |
| **Decidir** | Con eso, ¿qué hace? | Ir a mirar, pedir ayuda, huir |
| **Actuar** | ¿Cómo se ve? | Camina, gira la cabeza, dice una frase |

Se repite todo el tiempo. **Deducción:** ante una falla, preguntar en cuál de los tres pasos está; desde afuera se parecen.

## Percibir
A fondo, con lo que muestra cada cambio de idea: [Qué nota un personaje](juegos/percibir-y-mostrar.md). La forma barata es que el programa le diga dónde está el jugador. La creíble es darle **sentidos con límites**:
- **Vista.** Se suele usar un **cono de visión** (un triángulo delante de los ojos) y se comprueba que nada tape. Un cono solo ve mal de cerca: en *The Last of Us* (acción y sigilo en 3D) [abrieron el ángulo de cerca y lo cerraron de lejos](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf). *Alien: Isolation* (terror) usa [cuatro conos](https://www.gamedeveloper.com/design/revisiting-the-ai-of-alien-isolation) y cuentan la luz y el humo.
- **Ver no es reconocer.** Un contador sube mientras te ve y baja cuando te pierde; en *The Last of Us* un enemigo corriente tarda [1 o 2 segundos](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf), menos en combate. En *Splinter Cell: Blacklist* ese contador [se dibuja en pantalla](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) y da tiempo a reaccionar.
- **Oído.** Cada ruido tiene un alcance. Que no atraviese paredes: en *Mark of the Ninja* (sigilo en 2D) el sonido [sigue los pasillos libres](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter32_How_to_Catch_a_Ninja_NPC_Awareness_in_a_2D_Stealth_Platformer.pdf). El mismo juego hace el olfato de los perros con una vista de muy corto alcance.
- **Por otro.** Un grito o un aviso pasa lo que uno sabe a los demás; se cree más si alguien tiene que gritarlo (**deducción**). En *The Last of Us*, si ninguno ve al jugador, [su posición no se actualiza](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf).
- **Cambios del lugar:** una puerta abierta o una luz apagada que [alguien nota y comenta](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf).
- **Tiempo de reacción humano.** Rabin propone como base [unos 0,2 segundos para responder a algo esperado y 0,4 si hay que distinguir amigo de enemigo](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter05_Agent_Reaction_Time_How_Fast_Should_An_AI_React.pdf), más si está distraído o se ve mal.

**Mostrar lo que sabe:** mira hacia donde cree que estás, lo dice («creo que se fue por el fondo»), cambia de postura o lleva un signo sobre la cabeza. El equipo de *Blacklist* concluyó que manda [lo que el jugador cree que el guardia pudo ver u oír](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf), aunque la simulación diga otra cosa: a los guardias fuera de pantalla y lejos les bajaron el oído.

## Memoria y olvido
- **Un recuerdo es poco:** qué, dónde, cuándo y cómo se supo. *The Last of Us* guarda [posición y hora de la última vez](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf). En *Halo* cada uno tiene [su propio conocimiento, sin trampa, y por eso se lo puede engañar](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf).
- **Intuición prestada:** dejar que sepa tu posición unos [2 o 3 segundos después de perderte](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter27_Looking_for_Trouble_Making_NPCs_Search_Realistically.pdf) parece natural y es barato.
- **Recordar al jugador entre encuentros:** en *Shadow of Mordor* los orcos [recuerdan lo que pasó entre ustedes](https://en.wikipedia.org/wiki/Middle-earth:_Shadow_of_Mordor) y vuelven a buscarte.
- **Olvidar también es diseño** (**deducción**): un guardia que al rato vuelve a su ronda deja seguir jugando; uno que no olvida castiga un solo error para siempre. Qué se olvida, cómo viaja una noticia y cómo se arregla un agravio, en [Historia y personajes con memoria](juegos/historia-y-personajes.md).

## Decidir: las técnicas
Se combinan: es común un árbol o unos estados arriba y números para elegir adentro. Cuanto más decide solo el personaje, [menos control tiene quien escribe la escena](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter01_What_is_Game_AI.pdf).

### Guion (*scripting*)
Alguien escribe lo que pasa: «al cruzar esta línea, el guardia corre a la alarma».
- **Conviene:** momentos únicos, escenas, jefes (los enemigos grandes que cierran un nivel). Dill pone a *World of Warcraft* como juego muy guionado a propósito.
- **Cuesta:** escribir cada caso a mano (**deducción**).
- **Falla:** usado de más queda [quebradizo, previsible y gastado](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter16_Plumbing_the_Forbidden_Depths_Scripting_and_AI.pdf); la trampa de la línea invisible es la crítica clásica.

### Máquina de estados (*state machine*)
El personaje está en **un estado** (patrullar, investigar, atacar) y pasa a otro cuando se cumple una condición. Con estados dentro de estados se llama **jerárquica**.
- **Conviene:** pocos comportamientos claros. Un [repaso del oficio](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter04_Behavior_Selection_Algorithms.pdf) (2013) la daba como la más usada: simple, barata y fácil de dibujar.
- **Cuesta:** casi nada de máquina.
- **Falla:** con 10, 20 o 30 estados, sumar uno se vuelve difícil y se rompe solo.
- **Casos:** los fantasmas de *Pac-Man* (2D) alternan [perseguir, dispersarse y huir](https://pacman.holenet.info/), cada uno con su forma de perseguir. Los enemigos humanos de *The Last of Us* usan [estados por prioridad](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) y, debajo, conductas chicas que se reutilizan (ir a un lugar, cubrirse, disparar parado).

### Árbol de comportamiento (*behavior tree*)
Una lista ordenada de cosas que podría hacer, unas dentro de otras; toma la primera que se puede, y una más urgente la interrumpe.
- **Conviene:** muchos comportamientos con prioridades claras; se suman ramas sin tocar el resto.
- **Cuesta:** se [recorre desde arriba cada vez](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter04_Behavior_Selection_Algorithms.pdf), y lo que necesita recordar pide cuidado.
- **Falla:** ir y venir entre dos conductas, como el que huye del combate y vuelve sin fin.
- **Casos:** con *Halo 2* (disparos) [se extendió el nombre](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter09_Overcoming_Pitfalls_in_Behavior_Tree_Design.pdf); el suyo tenía [unos 50 comportamientos](https://www.gamedeveloper.com/programming/gdc-2005-proceeding-handling-complexity-in-the-i-halo-2-i-ai): su autor dice que cuantos más, más sentido común parece tener, y más cuesta que se entienda y que ande rápido. El monstruo de *Alien: Isolation* tiene [más de 100 pasos y condiciones (nodos), con ramas cerradas que se abren con el tiempo](https://www.gamedeveloper.com/design/the-perfect-organism-the-ai-of-alien-isolation) y dan la impresión de que aprende.

### Por utilidad (*utility*)
Cada acción posible recibe **una nota** según la situación (hambre, distancia, balas) y gana la mejor, o se sortea entre las mejores.
- **Conviene:** muchas opciones sin una sola correcta: simulación, rol, estrategia. Con otros pesos, el mismo cuerpo tiene otro carácter (**deducción**).
- **Cuesta:** ajustar las notas es [más arte que ciencia](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter04_Behavior_Selection_Algorithms.pdf).
- **Falla:** es algo imprevisible; si una escena pide una acción justa, hay que forzarla.
- **Casos:** *The Sims* puntúa lo que [cada objeto ofrece según las necesidades](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter04_Behavior_Selection_Algorithms.pdf); *Mafia III* (mundo abierto) elige así [dónde pararse y a quién apuntar](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter16_Open-world_Enemy_AI_in_Mafia_III.pdf).

### Planificar hacia una meta (*planning*)
Se le dan **metas** y **acciones** (qué pide cada una y qué cambia), y el programa arma la cadena: buscar arma, cargarla, disparar. Se usan dos clases: **GOAP** (*goal-oriented action planning*: va de la meta hacia atrás) y **HTN** (*hierarchical task network*: parte una tarea grande en otras chicas).
- **Conviene:** muchos personajes distintos con las mismas piezas y lugares que permiten varios caminos.
- **Cuesta:** describir bien cada acción y ejecutar la búsqueda.
- **Falla:** puede armar planes válidos que [arruinan la escena que se quería](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter04_Behavior_Selection_Algorithms.pdf).
- **Casos:** *F.E.A.R.* (disparos) lo hizo famoso, con [soldados, asesinos y ratas que se portan distinto con las mismas metas](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf) y solo tres estados debajo: ir a un lugar, hacer un movimiento, usar un objeto. HTN se usó en [*Killzone 2* y *Transformers: Fall of Cybertron*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter04_Behavior_Selection_Algorithms.pdf). El equipo de *Project Highrise* (gestión de un edificio, 2D) probó un planificador y [lo cambió por horarios escritos](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter34_1000_NPCs_at_60_FPS.pdf): quería decidir cuándo pasaba cada cosa.

### Por reglas
Muchas reglas sueltas del tipo «si hay trigo y horno, hacer pan».
- **Conviene:** economías, construcción, charlas, gente que se cuenta cosas ([Talk of the Town](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter37_Simulating_Character_Knowledge_Phenomena_in_Talk_of_the_Town.pdf)).
- **Cuesta:** prever los casos especiales desde el principio.
- **Falla:** en *1849* (ciudad, tabletas y navegador) las reglas que actuaban cada tanto [no se entendían](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter08_Production_Rules_Implementation_in_1849.pdf); el equipo tuvo que disimularlo en pantalla.

### Buscar jugadas (turnos y tableros)
El programa imagina las jugadas y las respuestas. **Minimax** supone que el otro elige lo peor para ti; **Monte Carlo** (MCTS) juega muchas partidas de prueba y se queda con lo que mejor salió.
- **Conviene:** turnos, cartas, tableros, estrategia con pocas reglas claras.
- **Cuesta:** necesita una copia del juego que se pueda simular muy rápido; [en juegos comerciales cuesta separarla](https://gameaibook.org/book.pdf).
- **Falla:** puede jugar muy bien y no divertir; hay que ponerle errores (**deducción**).
- **Casos:** el ajedrez, con minimax; MCTS en [*Total War: Rome II*](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter25_Monte_Carlo_Tree_Search_and_Related_Algorithms_for_Games.pdf).

### Aprendizaje automático (al 2026-12-27)
El comportamiento sale de **entrenar** con ejemplos o a fuerza de intentos (**aprendizaje por refuerzo**: se premia lo que sale bien), no de reglas escritas.
- **Conviene:** manejar un auto, imitar a un jugador, probar el juego solo.
- **Cuesta:** datos o mucho entrenamiento, y definir bien qué se premia.
- **Falla:** se pierde [control sobre lo que hace](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter01_What_is_Game_AI.pdf). En 2013 Dill decía que muy pocos juegos lo usaban para lo central.
- **Casos:** los «Drivatar» de *Forza Motorsport* [aprenden de cómo manejan personas](https://gameaibook.org/book.pdf). *GT Sophy* [venció a cuatro de los mejores pilotos de *Gran Turismo*](https://www.cs.utexas.edu/~pstone/Papers/bib2html-links/nature22.pdf) y llegó [como evento a *Gran Turismo 7*](https://www.gran-turismo.com/us/gran-turismo-sophy/). *Creatures* (1996) criaba [mascotas con redes neuronales](https://en.wikipedia.org/wiki/Artificial_intelligence_in_video_games) (programas que aprenden ajustando muchas conexiones).

### Modelos de lenguaje (al 2026-12-27; cambia rápido)
Un programa que conversa y, a veces, elige la acción. **Primero mirar lo que corre en la PC de quien juega** (sin internet ni pago por frase).
- **En la PC:** *inZOI* estrenó en marzo de 2025 personajes «Smart Zoi», como función experimental, con un [modelo de 500 millones de parámetros (los números que aprendió) que pide una tarjeta de video GeForce RTX](https://www.nvidia.com/en-us/geforce/news/gfecnt/20253/nvidia-ace-naraka-bladepoint-inzoi-launch-this-month/). Para *PUBG*, Krafton anunció en octubre de 2025 [un compañero que entiende la voz y corre en la PC](https://press.krafton.com/KRAFTON-REVEALS-PLAYTEST-PLANS-FOR-PUBG-ALLY-BUILT-WITH-NVIDIA-ACE), a probar en 2026. NVIDIA, que vende las tarjetas, dice que su modelo de 2.000 millones [entra en 1,5 GB de la memoria de la tarjeta de video](https://www.nvidia.com/en-us/geforce/news/nvidia-ace-autonomous-ai-companions-pubg-naraka-bladepoint/).
- **En la nube:** un [repaso de 42 trabajos académicos](https://arxiv.org/html/2611.05427) (noviembre de 2026) recoge respuestas de 2,6 a 15 segundos con modelos grandes, y señala como trabas la demora, probarlo, el costo por jugador, las partidas entre varios, las calificaciones de edad y los idiomas.
- **Conviene:** charla libre como gracia central. **Cuesta:** una buena tarjeta de video en la PC de quien juega, o un pago por cada respuesta en la nube.
- **Falla:** inventa hechos, se sale del personaje y los jugadores lo empujan a propósito (**deducción** a partir de lo anterior). Que las reglas del juego sigan decidiendo lo que pasa y que haya una frase escrita si tarda o falla.

### Cómo elegir
Pocas conductas, **estados**; un momento único, **guion**; muchas con prioridades, **árbol**; pesar necesidades u opciones, **utilidad**; encadenar pasos en un lugar con muchas salidas, **planificador**; turnos, **buscar jugadas**; vivir un día, **horario**. Hay mezclas hechas, como el StateTree de Unreal ([Qué nota un personaje](juegos/percibir-y-mostrar.md) › Con qué se arma). **Deducción:** pedir siempre «lo más simple que dé esta conducta»; al jugar casi nadie distingue la técnica, así que pesa lo cómoda que sea de construir y corregir.

## Moverse
- **Buscar camino** (*pathfinding*): el algoritmo habitual es **A\*** («A estrella»), que [explora hacia la meta](https://www.redblobgames.com/pathfinding/a-star/introduction.html) el dibujo del mundo como puntos unidos. No sabe de puertas ni de saltos: eso se le agrega.
- **Cómo se dibuja por dónde andar:** una **cuadrícula** (casillas: simple, buena en 2D y si el mundo cambia, pesada en mundos grandes), **puntos de paso** unidos a mano, o una **malla para caminar** (*navmesh*: polígonos sobre el piso). La [comparación de Sturtevant](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter18_Choosing_a_Search_Space_Representation.pdf) ayuda a elegir; [Recast](https://github.com/recastnavigation/recastnavigation) genera mallas solo y es libre.
- **Girar y frenar como algo vivo:** las **conductas de dirección** de Craig Reynolds (perseguir, huir, llegar frenando, vagar, [esquivar](https://www.red3d.com/cwr/steer/gdc99/)).
- **No chocarse entre sí:** la familia de métodos llamada [RVO y ORCA](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter19_RVO_and_ORCA_How_They_Really_Work.pdf) es lo habitual; cada uno ajusta su velocidad mirando a los vecinos.
- **Saltar, trepar, escaleras:** se marcan **enlaces** entre zonas de la malla ([así en Godot](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationlinks.html)). En *Left 4 Dead* los infectados [buscan solos un borde y trepan](https://steamcdn-a.akamaihd.net/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf). En un plataformas 2D, el salto es parte del camino (**deducción**).
- **Tamaños distintos:** la malla se hace para un cuerpo de cierto ancho; para las máquinas alargadas de *Horizon Zero Dawn* [esquivaron con rectángulos y no con círculos](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter09_Obstacle_avoidance_for_robots_of_multiple_sizes_and_forms_in_Horizon_Zero_Dawn.pdf).
- **Que el pie no resbale** es de [Animación](juegos/animacion.md); probar con un cuerpo que choca, de [Mundo](juegos/mundo.md).

## Grupos
| Qué | Cómo se hace | Caso |
|---|---|---|
| **Manadas y bandadas** | Tres reglas por individuo: no amontonarse, ir hacia donde van los otros, no alejarse | [Los *boids* de Reynolds](https://www.red3d.com/cwr/boids/), usados en murciélagos y pingüinos de cine |
| **Multitudes** | Un **campo de flechas** en el suelo que todos siguen, en vez de un camino por cabeza | [*Supreme Commander 2*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter23_Crowd_Pathfinding_and_Steering_Using_Flow_Field_Tiles.pdf) (estrategia); [*Fieldrunners 2*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter24_Efficient_Crowd_Simulation_for_Mobile_Games.pdf) (celular, miles) |
| **Formaciones** | Un puesto por unidad y el giro del conjunto | [Cómo girar una formación](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter21_Techniques_for_Formation_Movement_Using_Steering_Circles.pdf) |
| **Turnarse para atacar** | Permisos limitados (**fichas**, *tokens*) | En *Kingdoms of Amalur* cada enemigo y cada ataque [cuestan cupo](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter28_Beyond_the_Kung-Fu_Circle_A_Flexible_System_for_Managing_NPC_Attacks.pdf); un trol ocupa más que un soldado |
| **Coordinarse** | Un jefe invisible reparte papeles (flanquear, disparar, investigar) | [*The Last of Us*](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf); [*Days Gone*](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter12_Squad_Coordination_in_Days_Gone.pdf) avanza o se repliega según la confianza del grupo |
| **Parecerlo** | Se reparten respuestas distintas al mismo ruido y hablan entre ellos | [*Mark of the Ninja*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter32_How_to_Catch_a_Ninja_NPC_Awareness_in_a_2D_Stealth_Platformer.pdf): uno ordena, otro va, el resto mira; no hay grupo que administrar |

## Combate
Las reglas y los papeles de enemigos están en [Combate](juegos/combate.md); cómo pelea, a fondo, en [La IA de combate](juegos/ia-de-combate.md). Lo que decide cada uno:
- **Cubrirse:** puntuar refugios y descartar los que obligan a [correr hacia el jugador para llegar](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf).
- **Flanquear:** que el camino encarezca el frente, y rodean solos (mismo capítulo).
- **Retirarse y dudar:** un enemigo que [a veces retrocede o mide al otro](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter01_The_Illusion_of_Intelligence.pdf) es mejor rival que el que embiste siempre.
- **Apuntar mal a propósito:** disparan cuando quieren, pero [solo el que tiene la ficha puede acertar](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter33_Using_Your_Combat_AI_Accuracy_to_Balance_Difficulty.pdf); los demás tiran cerca. Así el daño se controla.
- **Avisar:** animación, sonido y frase antes de actuar (los tiempos, en [Combate](juegos/combate.md)).
- **En 2D pesa igual:** a *Hotline Miami* (acción vista desde arriba) le criticaron enemigos que [a veces reaccionan al instante y a veces no hacen nada](https://en.wikipedia.org/wiki/Hotline_Miami).

## Sigilo
Tres niveles que se reconozcan: **sin saber**, **sospecha** y **alerta**, y después **búsqueda** y **calma**.
- Avisar que empieza a buscar (frase y gesto) para que se entienda [qué lo provocó](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter27_Looking_for_Trouble_Making_NPCs_Search_Realistically.pdf).
- Un ruido raro pide una búsqueda **cautelosa** (caminar, mirar y volver); un tiro o haberte visto, una **agresiva**.
- Se busca primero en el último lugar conocido, y que vaya uno solo deja separar a los guardias.
- *The Last of Us* reparte un [mapa de dónde podrías estar](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) que se ensancha con el tiempo y se limpia donde miran.
- Lo ya revisado no se vuelve a descubrir: [una luz rota no detiene a todo el que pasa](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter32_How_to_Catch_a_Ninja_NPC_Awareness_in_a_2D_Stealth_Platformer.pdf).

## Compañeros
La meta es que acompañen sin estorbar. Lo que hizo Naughty Dog con [Ellie, en *The Last of Us*](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter35_Ellie_Buddy_AI_in_The_Last_of_Us.pdf):
- Cerca del jugador, sin ponerse delante y sin encerrarse del otro lado de una puerta.
- Sin **teletransporte** (aparecer de golpe) para alcanzarlo, salvo para salvarlo en un forcejeo.
- Ayuda que se nota y es rara: tira un ladrillo o entrega balas, con una espera larga. En una prueba le daba munición cada minuto a un jugador trabado.
- No dispara mientras el jugador quiere pasar sin ser visto.
- Se escapa sola de casi todos los agarres: rescatarla seguido cansaba.

En *Left 4 Dead* los compañeros automáticos [saben tan poco como una persona y priorizan a los humanos](https://steamcdn-a.akamaihd.net/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf). En 2D, el zorro Tails de *Sonic the Hedgehog 2* (plataformas) acompaña con [una rutina que imita los movimientos de Sonic](https://en.wikipedia.org/wiki/Sonic_the_Hedgehog_2).

## Vida diaria
| Qué | Cómo | Caso |
|---|---|---|
| **Rutinas** | Bloques de horario: «a esta hora, ir ahí y hacer esto» | Sirve para [fondo con poco costo](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter36_Breathing_Life_into_Your_Background_Characters.pdf) (*The Sims Medieval*); ver veinte o treinta convence más que cinco |
| **Necesidades** | Hambre, sueño, compañía que suben y piden | [*The Sims*](https://en.wikipedia.org/wiki/The_Sims_(video_game)) |
| **Trabajo** | La rutina mueve la economía del juego | [*Project Highrise*](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter34_1000_NPCs_at_60_FPS.pdf): la gente almuerza y los locales cobran |
| **Lugares que dan vida** | El lugar reparte papeles: en un restaurante, cliente, mozo, amigo | [Zonas inteligentes](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter11_Smart_Zones_to_Create_the_Ambience_of_Life.pdf) |
| **Entre ellos** | Se saludan, se cuentan lo que vieron, recuerdan | [Talk of the Town](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter37_Simulating_Character_Knowledge_Phenomena_in_Talk_of_the_Town.pdf) |
| **Ante el jugador** | Lo miran, se apartan, comentan el arma en la mano | [Historia y personajes con memoria](juegos/historia-y-personajes.md) |

**Cuidado con soltarlos:** *Oblivion* (rol) les dio metas y libertad para cumplirlas (un hambriento sin plata podía robar); en juegos posteriores se recortó porque [terminaban matándose por los robos](https://en.wikipedia.org/wiki/The_Elder_Scrolls_IV:_Oblivion). A fondo: [La vida diaria de los personajes](juegos/vida-diaria-de-los-personajes.md).

## Animales
- **Con vida propia:** en *Rain World* (supervivencia en 2D) las criaturas [comen, pelean y buscan refugio aunque no las veas](https://gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i-). El equipo cuenta el precio: a veces arman situaciones imposibles, y la que se necesita no aparece.
- **Que aguanten lo que cambia:** en un zoológico que el jugador rearma (*World of Zoo*), el animal tiene que [corregir lo que hacía cuando le mueven el mundo](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter44_A_Control-Based_Architecture_for_Animal_Behavior.pdf).
- Para una presa o una mascota suele alcanzar con pocos estados y una distancia de susto (**deducción**).

## Rivales: carreras, deportes y estrategia
- **Carreras:** siguen una **línea ideal** que dibuja quien diseña la pista. La **goma elástica** (*rubber banding*) frena al que va muy adelante y ayuda al que quedó atrás; [hecha sin cuidado se siente trampa](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter42_A_Rubber-Banding_System_for_Gameplay_and_Race_Management.pdf).
- **Estrategia:** suele tener ventajas escondidas; los de *Civilization* [reciben condiciones mejores](https://gameaibook.org/book.pdf) porque jugar parejo es muy difícil.
- **Deportes y bots en línea** (jugadores falsos): compañeros y rivales con papeles de equipo, que tienen que acertar y saber como una persona (**deducción**; sin fuente propia leída).

## El director: regular la tensión
Un **director** no maneja a un personaje sino al ritmo. El de *Left 4 Dead* calcula la tensión de cada jugador y repite: [**subir**, **sostener** el pico 3 a 5 segundos, **bajar** y **descansar** 30 a 45 segundos](https://steamcdn-a.akamaihd.net/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf) o hasta que avancen. En *Alien: Isolation* el director [sabe dónde estás y le indica al monstruo hacia dónde ir, sin decirle el punto](https://www.gamedeveloper.com/design/revisiting-the-ai-of-alien-isolation); cuando la amenaza llega al máximo, lo manda lejos. La teoría de la dificultad, en [Diseño de juegos](juegos/diseno-de-juegos.md).

## Dificultad y trampas
**Trampa** es dar al personaje datos o poderes que el jugador no tendría. La regla de Dill: [solo si mejora la experiencia, sabiendo que descubrirla la arruina](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter01_What_is_Game_AI.pdf).

| Suele perdonarse | Suele enojar |
|---|---|
| Fallar a propósito el primer tiro | Acertar a través de paredes |
| Trampas a favor: en *Warcraft* (el primero) las oleadas paraban justo antes de vencerte | Enterarse de lo que nadie vio |
| Forzar que uno avance para que el ritmo no muera (*The Last of Us*, si te alejaste [más de 5 metros](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf)) | Verlo correr más de lo posible |

El cuadro es **deducción** salvo lo enlazado y el caso de *Warcraft*, del capítulo de Dill. Soren Johnson (*Civilization IV*) cuenta que mucha gente [cree que la máquina hace trampa aunque no la haga](https://www.gamedeveloper.com/game-platforms/analysis-game-ai-our-cheatin-hearts), porque juzgamos mal el azar. Para graduar: cambiar reacción, puntería, cuántos atacan a la vez y qué tácticas usan antes que la vida (**deducción**).

## Frases y gestos que hacen creer que piensa
- **Frases cortas** (*barks*): «¡granada!», «¡lo perdí!». Explican lo que hacen y por qué no hacen nada.
- **Mejor un diálogo que un grito suelto.** En *F.E.A.R.* uno preguntaba y otro contestaba; el equipo nunca programó pedir refuerzos, solo la frase, y [las reseñas creyeron que existía](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter02_Combat_Dialogue_in_FEAR_The_Illusion_of_Communication.pdf).
- **Que no se repitan:** *Blacklist* gasta primero las frases [específicas y después las genéricas](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) («¿eh?»).
- **La cabeza y el ritmo:** mirar a dos enemigos antes de elegir, moverse rápido si está nervioso, [una ceja levantada ante lo que no entiende](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter01_The_Illusion_of_Intelligence.pdf). Qué gesto y qué frase para cada idea, en [Qué nota un personaje](juegos/percibir-y-mostrar.md).

## Lo que cuesta en la máquina
- Lo caro suele ser **comprobar qué se ve** y **buscar caminos**, más que decidir (**deducción**). *The Last of Us* hacía [20 a 40 caminos por cuadro](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) (cada imagen en pantalla) y un análisis fino por vez, con turnos.
- **Repartir en el tiempo:** no todos piensan en el mismo cuadro, y decidir cada décima de segundo no se nota y cuesta mucho menos (**deducción**). **Los lejanos, más simples** (**nivel de detalle** de la IA): actualizar menos, mover sin esquivar o solo anotar dónde estarían. La distancia sola no basta: [importa cuánto lo recuerda el jugador](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter14_Phenomenal_AI_Level-of-Detail_Control_with_the_LOD_Trader.pdf).

## Qué cambia según el género, el aparato y el equipo (deducción salvo enlace)
| Caso | Lo que manda |
|---|---|
| Acción y disparos | Aviso, turnos, frases |
| Sigilo | Sentidos legibles y previsibles |
| Rol y mundo abierto | Rutinas, memoria, lejanos baratos |
| Estrategia y gestión | Muchas unidades, números, poco dibujo por cabeza |
| 2D | Cuadrícula; el salto y la línea de visión en un plano |
| 3D | Malla, alturas, coberturas |
| Celular | Poca máquina y batería: campos de flechas, horarios |
| Realidad virtual | El personaje queda a un brazo: mirada y distancia pesan. En *Half-Life: Alyx* quitaron a los [zombis y bichos rápidos porque asustaban demasiado](https://pcgamer.com/valve-made-half-life-alyx-less-scary-because-fast-zombies-in-vr-arent-fun) |
| Una persona sola | Estados, un solo enemigo bien hecho y frases |
| Equipo grande | Herramientas para que diseñadores ajusten sin programar |

## En qué orden se hace (deducción)
1. **Una frase:** qué tiene que creer y sentir quien juega sobre ese personaje.
2. **Qué puede hacer y decir** (sus animaciones y frases): de ahí sale lo que se puede mostrar.
3. Que **camine** bien por el lugar.
4. **Un** personaje con dos o tres estados y los sentidos dibujados en pantalla.
5. Mirar a alguien jugarlo. Arreglar lo que parezca tonto antes de sumar conductas.
6. Recién después, el segundo personaje, el grupo y el director.

## Ver lo que piensa cada uno
Pedir, desde el primer día: sobre cada personaje, su estado, su meta y su motivo; dibujados el cono, el ruido y el camino; tiempo lento y pausa; y un registro. Treyarch [graba la partida y la rebobina](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter06_Debugging_AI_with_Instant_In-Game_Scrubbing.pdf) para ver qué sabía cuando se equivocó. Muchas fallas [se repiten con solo dos personajes](http://www.gameaipro.com/GameAIProOnlineEdition2021/GameAIProOnlineEdition2021_Chapter01_Automated_AI_Testing_Simple_tests_will_save_you_time.pdf) en una sala de prueba, que además puede correr sola.

## Qué sale mal
| Falla | Caso | Cómo se evita (deducción) |
|---|---|---|
| Todos corren al mismo ruido | Los primeros guardias de [*Mark of the Ninja*](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter32_How_to_Catch_a_Ninja_NPC_Awareness_in_a_2D_Stealth_Platformer.pdf) | Repartir papeles |
| Mirar una pared | Sin cobertura, los de *Splinter Cell: Conviction* quedaban [mirando al jugador a través del muro](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) | Darles la puerta a vigilar |
| Ven de cerca mal o de lejos demasiado | *The Last of Us*, arriba | Probar la forma del cono |
| La libertad rompe el juego | *Oblivion* y *Rain World*, arriba | Límites y casos prohibidos |
| El compañero delata o estorba | El primer borrador de [Ellie](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter35_Ellie_Buddy_AI_in_The_Last_of_Us.pdf) | Que no dispare ni se cruce |
| Se traba, va y viene | El que huye y vuelve | Terminar lo que empezó |
| Nadie nota que es listo | La prueba por turnos, arriba | Mostrarlo |

## Cómo se comprueba
Quien no programa pide y mira así:
- **Mirar un minuto y decir qué quiere.** Si no acierta, falta señal.
- **Jugar contra él:** ¿se entendió por qué te vio, por qué te perdió y por qué moriste?
- **Intentar romperlo:** dar vueltas a una columna, encender y apagar una luz, pararse en una puerta, huir y volver.
- **Cinco personas distintas** sin ayuda, preguntando qué les pareció cada personaje.
- **La IA que programa puede comprobar sola:** que todos lleguen a donde tienen que llegar, que nadie sepa lo que no percibió, que ningún estado quede sin salida y que las peleas automáticas terminen ([pruebas de un juego](juegos/pruebas-de-un-juego.md)). No dice si parecen vivos.

## En qué no están de acuerdo
- **¿Se puede hacer trampa?** Dill: sí, si mejora la experiencia. El equipo de Ellie la evitó aunque [nadie lo notara](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter35_Ellie_Buddy_AI_in_The_Last_of_Us.pdf), porque alejaba de crear un personaje vivo. El mismo juego sí la usa en sus enemigos. No se encontraron más discusiones con las dos posturas escritas; lo que sigue son decisiones que dependen del juego.
- **¿Libertad o control?** *Rain World* quiso criaturas que viven para sí; *Project Highrise* cambió un planificador por horarios para mandar.
- **¿Cuánto se nota una IA compleja?** En la prueba por turnos los jugadores no la distinguieron bien; en *F.E.A.R.* el equipo dice que [lo que se notó fue la coordinación dicha en voz alta](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter02_Combat_Dialogue_in_FEAR_The_Illusion_of_Communication.pdf), más que el planificador.

## Lo que no se sabe
- Cuánto se usa hoy cada técnica: no se encontraron cifras; «la más usada» es de 2013 y de un solo repaso.
- Sin fuente leída: la IA de equipos deportivos, bots en línea y *RimWorld* o *Dwarf Fortress*.
- Pocos casos de realidad virtual y celular, y ninguno medido de animales en juegos grandes.
- Casi todo dato de un juego tiene una sola fuente, casi siempre del propio equipo. De *Pac-Man*, *Oblivion* y *Shadow of Mordor* se leyó una referencia, no a sus autores.
- Cuántos usan de verdad modelos de lenguaje y cuánto gustan: sin datos.

## Temas que faltan
- **Percepción con medidas:** lo que ya está, en [Qué nota un personaje](juegos/percibir-y-mostrar.md); casos: un guardia, un perro.
- **Cada técnica a fondo:** estados, árboles, utilidad, planificadores, reglas, guion; casos: el mismo enemigo hecho de tres maneras.
- **Buscar jugadas:** turnos, cartas, tableros; casos: un rival de cartas que se equivoca bien.
- **Moverse:** mallas, caminos, esquivar, saltar, trepar, volar, tamaños; casos: un plataformas 2D, una criatura gigante.
- **Grupos y multitudes:** manadas, formaciones, turnos, papeles; casos: una horda, una escuadra, una calle llena.
- **Sigilo:** sospecha, búsqueda y calma; casos: una ronda, una búsqueda en una casa.
- **Compañeros:** seguir, ayudar, hablar; casos: una escolta, una mascota.
- **Vida diaria:** rutinas, necesidades, trabajo, memoria, reacciones; casos: un pueblo, una taberna, un edificio de oficinas.
- **Animales:** presas, depredadores, mascotas; casos: un ciervo, un lobo en manada.
- **Rivales:** carreras, deportes, estrategia; casos: goma elástica con cifras, un equipo de fútbol.
- **Director:** ritmo y tensión; casos: oleadas, un perseguidor único.
- **Aprendizaje automático:** imitar y entrenar; casos: un piloto, un probador automático.
- **Personajes con modelos de lenguaje:** en la PC, límites y seguridad; casos: un vendedor que conversa.
- **Rendimiento y herramientas:** repartir, lejanos, ver lo que piensan; casos: mil habitantes.

## De dónde sale la lista de conceptos
Se cotejó con los capítulos de [*AI for Games*, de Ian Millington](https://www.routledge.com/AI-for-Games-Third-Edition/Millington/p/book/9781351053303) (movimiento, caminos, decisiones, táctica, aprendizaje, tableros, ejecución, percepción del mundo, herramientas), el libro libre [*Artificial Intelligence and Games*, de Yannakakis y Togelius](https://gameaibook.org/book.pdf), y el programa de la materia [Inteligencia Artificial para Videojuegos de la Universidad Complutense](https://web.fdi.ucm.es/UCMFiles/pdf/FICHAS_DOCENTES/2023/8161.pdf) (percepción, dirección, manadas, navegación, estados, árboles, reglas, utilidad, táctica y coordinación). No se desarrollan aquí los **mapas de influencia** (valores sobre el terreno para ver dónde hay peligro, van con táctica), las **pizarras** (*blackboard*: una memoria común) ni generar contenido con IA, que es de otras materias.

## Dónde buscar más
- Los libros *Game AI Pro*, gratis por capítulo: http://www.gameaipro.com/
- El libro de Yannakakis y Togelius: https://gameaibook.org/book.pdf
- Buscar caminos, explicado con dibujos que se mueven: https://www.redblobgames.com/pathfinding/a-star/introduction.html
