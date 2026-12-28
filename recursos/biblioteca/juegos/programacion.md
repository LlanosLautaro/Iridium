# Programar un juego: cómo funciona por dentro y qué se decide

**Resumen:** la página general de programar cualquier juego: el ciclo y el tiempo, la matemática y la física de base, choques, cómo se organiza el código y los datos, motores y lenguajes (también hacer sin motor), cargar y guardar sin romper partidas, herramientas y archivos pesados, encontrar errores, qué cambia en computadora, consola, celular, navegador y realidad virtual, y dónde ayuda y falla la IA. Al decidir con qué y cómo se arma, al sumar una plataforma y cuando algo falla por dentro. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir con qué y cómo se arma un juego, antes de construir en serio, al sumar una plataforma, y cuando algo falla por dentro (se comporta distinto en otra máquina, se atraviesan paredes, se rompen partidas).
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** esta página no midió nada; lo medido en un juego propio está en [Elegir el motor](juegos/motor.md) y [Fluidez y guardado](juegos/fluidez-y-guardado.md). Los temas salen del índice de [*Game Engine Architecture*](https://www.gameenginebook.com/toc.html) (Jason Gregory), del libro [*Game Programming Patterns*](https://github.com/munificent/game-programming-patterns) (Robert Nystrom; un **patrón** es una solución ya conocida a un problema que se repite), de [*3D Math Primer*](https://gamemath.com/book/) (Dunn y Parberry) y de dos materias: [Desarrollo de Videojuegos](https://www.upc.edu/grau/guiadocent/pdf/esp/804237/desarrollo-de-videojuegos.pdf) de la UPC y la de la [maestría en Informática de la UCM](https://web.fdi.ucm.es/UCMFiles/pdf/FICHAS_DOCENTES/2024/8817.pdf). **Deducción:** marca lo que sacamos nosotros, sin fuente.

## En corto
- **Un juego es un ciclo que no para:** leer lo que hace quien juega, avanzar el mundo un poquito, dibujar. Todo lo demás cuelga de ahí.
- **El mundo avanza a pasos de tiempo fijos;** si no, el juego se comporta distinto en cada máquina.
- **La forma del código se elige por lo que va a cambiar,** y se empieza simple.
- **Un motor se elige por lo que ahorra;** hacerlo propio casi nunca ahorra tiempo.
- **La plataforma se decide temprano:** cambia cómo se guarda, cómo se pausa, cuánto entra y cuántos cuadros hacen falta.
- **La IA escribe código que arranca, y muchas veces no hace lo que se pidió:** se comprueba jugando.

## Qué hace un juego en cada instante
**Ciclo del juego** (*game loop*): repetir sin parar, aunque nadie toque nada, tres cosas: leer los controles, avanzar el mundo y dibujar. Cada dibujo es un **cuadro** (*frame*); a 60 cuadros por segundo hay unos 16,7 milésimas para hacer todo. Su razón de ser, según Nystrom, es [separar el avance del tiempo del juego de la entrada y de la velocidad del procesador](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/game-loop.markdown): que no corra más rápido en una máquina mejor. Con un motor el ciclo ya viene hecho.

**El tiempo** se puede medir de dos maneras:

| Cómo avanza | Qué se gana | Qué le pasa a quien juega |
|---|---|---|
| **Lo que tardó el último cuadro** (paso variable) | Sencillo; se adapta a cualquier pantalla | La física da resultados distintos según la máquina; en un tirón, lo rápido [atraviesa paredes o los resortes explotan](https://gafferongames.com/post/fix_your_timestep/) |
| **Pasos fijos** (por ejemplo, 60 por segundo), tantos como hagan falta | El mundo se comporta igual en todas partes | Hay que suavizar el dibujo entre paso y paso |

El paso fijo es el que [recomiendan Glenn Fiedler](https://gafferongames.com/post/fix_your_timestep/) y Nystrom. Su trampa es la **espiral de la muerte**: si calcular un paso tarda más que el tiempo que representa, cada cuadro pide más pasos y el juego se hunde; se pone un tope y, en el peor caso, va en cámara lenta. El suavizado (**interpolación**) dibuja entre los dos últimos pasos: [Godot 4.8](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/physics_interpolation_introduction.html) calcula su física a 60 pasos por segundo; su suavizado viene apagado y, encendido, muestra las cosas un paso atrás. [Unity](https://docs.unity.com/en-us/engine/current/manual/scripting/managing-time-and-frame-rate/fixed-updates) también calcula su física a paso fijo y se pone al día cuando hay atraso.

**Qué pasa si se ata al cuadro:** en *Dark Souls II*, las armas [se gastaban mucho más rápido a 60 cuadros que a 30](https://www.pcgamesn.com/dark-souls-ii-scholar-of-the-first-sin/from-software-are-finally-fixing-a-dark-souls-2-bug-that-s-hit-pc-players-for-more-than-a-year), y el arreglo se anunció más de un año después.

## La matemática y la física de base
No hace falta que quien dirige las calcule; sí saber para qué está cada una.

| Qué | Para qué sirve en un juego |
|---|---|
| **Vectores** (una flecha: dirección y largo) | [Posición, velocidad, aceleración y fuerza](https://docs.godotengine.org/en/stable/tutorials/math/vector_math.html); apuntar de un punto a otro |
| **Producto escalar** (cuánto apuntan dos flechas hacia el mismo lado) | Saber si el enemigo te tiene [delante o a la espalda](https://docs.godotengine.org/en/stable/tutorials/math/vector_math.html), cuánto ilumina una luz |
| **Ángulos, matrices** (tablas de números que guardan un giro o un cambio de tamaño) **y rotaciones** | Girar, escalar y poner un objeto dentro de otro (un arma en una mano); en 3D se usan también [cuaterniones](https://gafferongames.com/post/fix_your_timestep/), una forma de guardar giros que se mezcla bien |
| **Cinemática y dinámica** (cómo se mueve algo y qué fuerzas lo empujan) | Saltos, caídas, choques, proyectiles; los capítulos 11 y 12 del [*3D Math Primer*](https://gamemath.com/book/) |
| **Azar con semilla** (números que parecen al azar y salen iguales con la misma semilla) | Repetir un mundo, una partida o un error: [la misma semilla da la misma serie](https://docs.godotengine.org/en/stable/tutorials/math/random_number_generation.html) |

La matemática de dibujar (proyectar, iluminar) es de [Los gráficos y el rendimiento](juegos/graficos.md).

**Los números pierden precisión lejos del centro.** Las posiciones se guardan con decimales limitados: lejos del punto cero del mundo las cosas pueden [temblar y fallar la física](https://docs.godotengine.org/en/stable/tutorials/physics/large_world_coordinates.html). La documentación de Godot 4.8 recomienda, en precisión normal, no pasar de unos 2.000 a 4.000 metros en primera persona y 4.000 a 8.000 en tercera. Las salidas cuestan (guardar las posiciones con el doble de cifras, o correr el mundo para que el jugador siga cerca del centro). [Unreal 5](https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-in-unreal-engine-5) suma ese modo de doble precisión, que su propia documentación de la 5.9 marca como «beta» (todavía en prueba). **Consecuencia:** el tamaño del [mundo](juegos/mundos.md) se decide con esto a la vista.

## Choques
**Detectar choques** (*collision detection*) es preguntar qué toca con qué. Comparar todo con todo crece muy rápido (con mil objetos son unas 500.000 preguntas), así que se hace en [dos vueltas](https://en.wikipedia.org/wiki/Collision_detection): una **gruesa**, que descarta los que están lejos, y una **fina** para los que quedan. Para preguntar rápido, cada cosa lleva una forma simple encima:

- **Caja derecha** (*AABB*): [la comprobación más rápida](https://developer.mozilla.org/en-US/docs/Games/Techniques/3D_collision_detection).
- **Esfera o cápsula:** girar no las cambia; una persona en una esfera da muchos falsos choques.
- **La forma exacta del modelo:** precisa y cara. Godot aconseja [formas simples en lo que se mueve](https://docs.godotengine.org/en/stable/tutorials/physics/collision_shapes_3d.html) y deja las formas exactas solo para lo quieto, como el nivel.

**Lo rápido se saltea la pared** (*tunneling*): entre un paso y el siguiente la bala está antes y después, nunca adentro. La comprobación normal de Unity [se pierde esos choques](https://docs.unity.com/en-us/engine/current/manual/physics-section/physics-overview/collision-section/collision-detection/discrete); la continua los ataja a cambio de [rendimiento](https://docs.unity.com/en-us/engine/current/manual/physics-section/physics-overview/collision-section/collision-detection/continuous). **Consecuencia (deducción):** se activa solo en balas y vehículos, y se prueba con lo más rápido contra lo más fino. Qué se siente al pegar es otro tema: [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md).

## Cómo se organiza el código y los datos
**Arquitectura** es cómo se reparte el trabajo para poder cambiarlo. Nystrom: [la arquitectura sirve para el cambio](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/architecture-performance-and-games.markdown), y prepararla para cambios que no llegan la vuelve dañina.

| Forma | Qué es | Conviene cuando | Cuidado |
|---|---|---|---|
| **Objetos y herencia** | Cada cosa es un tipo, y un tipo parte de otro | Pocas clases de cosas, parecidas | Al mezclar capacidades (enemigo que vuela y habla) las ramas se enredan |
| **Componentes** | Una cosa se arma sumando piezas: vida, movimiento, sonido | [Cosas variadas que comparten capacidades](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/component.markdown); muchos motores ya trabajan así (**deducción**) | Más piezas que conectar; no inventarlo sin problema |
| **ECS** (entidades, componentes y sistemas) | Las entidades no tienen código: son datos que [los sistemas procesan](https://docs.unity3d.com/Packages/com.unity.entities@1.4/manual/concepts-intro.html) | Miles de cosas a la vez, o simulaciones en red (*Overwatch* [lo usa](https://gamedeveloper.com/design/video-how-i-overwatch-s-i-gameplay-architecture-creates-variety)) | Un desarrollador aconseja no usar ECS «puro» [sin un motivo muy concreto](https://www.gamedeveloper.com/blogs/how-to-make-your-own-game-engine-and-why-) |
| **Máquina de estados** | Algo está en un estado a la vez (quieto, corriendo, saltando) y reglas de paso | Pocos estados claros; evita saltar mientras se está muerto | [A veces basta un «si»](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/state.markdown); para la IA de enemigos se queda corta |
| **Eventos** | Uno avisa «murió el jefe» y quien quiera escucha | Que la música o los logros no dependan de las reglas | Cuando algo no suena o no se cuenta, cuesta seguir quién avisó. Si los avisos esperan en una fila para atenderse después ([cola de eventos](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/event-queue.markdown)), no sirven para pedir una respuesta |

**Consecuencia (deducción):** una forma mal elegida no la ve quien juega; la paga el proyecto, en que cada cambio tarda más y rompe otra cosa. Cambiarla tarde es reescribir.

**Datos fuera del código:** enemigos, armas, precios y diálogos en archivos propios, para que ajustar el juego no pida tocar el programa y para no quedar atados a un motor ([Elegir el motor](juegos/motor.md) › No quedar atado). Las reglas, aparte del motor: [Fluidez y guardado](juegos/fluidez-y-guardado.md).

**Memoria y velocidad.** Crear y borrar cosas seguido traba: se crean al cargar y se reusan (*[reserva de objetos](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/object-pool.markdown)*, *object pool*). Ordenar los datos para que el procesador los lea más rápido solo vale [si ya se midió un problema](https://raw.githubusercontent.com/munificent/game-programming-patterns/master/book/data-locality.markdown): antes de eso es trabajo que quien juega no nota. Repartir el trabajo entre los núcleos del procesador (**paralelismo**) puede sacar tirones, a cambio de errores que aparecen solo a veces y cuestan mucho de encontrar (**deducción**).

## Qué es un motor y cuándo usar uno
Un **motor** (*engine*) es el programa base: dibuja, suena, calcula choques, lee controles y trae editor. Una **librería** o **marco** (*framework*) da piezas sueltas y el programa lo arma uno. **Hecho sin motor** suele querer decir eso: *Celeste* se hizo con marcos chicos y no con un motor (fuera de Windows corre sobre [FNA](https://noelberry.ca/posts/making_games_in_2025/)), y *Stardew Valley* se escribió [en C# sobre XNA y en 2021 pasó a MonoGame](https://en.wikipedia.org/wiki/Stardew_Valley), otro marco.

| Herramienta (dato de diciembre de 2026) | Lenguaje | Para qué | Costo y condiciones |
|---|---|---|---|
| **Godot 4.8** | GDScript, C# (no en web) y C++ | 2D y 3D | Gratis, [licencia libre](https://godotengine.org/license/); consolas [a través de terceros](https://godotengine.org/consoles/) |
| **Unreal 5.9** | C++ y [Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine) (programar uniendo cajas) | 3D, realismo | Ver [Elegir el motor](juegos/motor.md) |
| **Unity** | [C#](https://docs.unity.com/en-us/engine/current/manual/scripting) | 2D y 3D, móviles | [Personal gratis hasta 200.000 dólares](https://unity.com/products/pricing-updates) de ingresos o fondos; Pro desde 2.310 al año por persona, necesario para consolas |
| **GameMaker** | Propio | 2D | [Gratis para uso no comercial; vender pide hoy una licencia de 99,99 dólares](https://gamemaker.io/en/get); anunció que su nueva base para hacer correr los juegos (GMRT, todavía en prueba) [será gratis para vender desde enero de 2027](https://gamemaker.io/en/blog/gmrt-update); consolas, licencia Enterprise |
| **Defold** | Lua | 2D, livianos | [Gratis y sin regalías](https://defold.com/license/) (no se paga parte de lo que se vende) |
| **LÖVE 11.5** | Lua | 2D, marco | [Gratis](https://love2d.org/) |
| **Roblox** | [Luau](https://create.roblox.com/docs/luau) (parecido a Lua) | Juegos dentro de Roblox | Quien publica ahí queda dentro de Roblox (**deducción**) |

El lenguaje lo decide casi siempre el motor, así que cambiar de motor es reescribir el código (**deducción**). En el [navegador](https://developer.mozilla.org/en-US/docs/Games/Anatomy) se programa en JavaScript.

**Cuándo un motor hecho:** el juego entra en lo que ofrece, hay consolas o móviles en la mira, o no hay tiempo de construir herramientas. **Cuándo no:** el juego pide una técnica que ninguno hace, se quiere un flujo a medida o no depender de un tercero; también por aprender ([Tyler Glaiel](https://www.gamedeveloper.com/blogs/how-to-make-your-own-game-engine-and-why-)). Noel Berry, coautor de *Celeste*, trabaja así con [C# y la librería SDL3](https://noelberry.ca/posts/making_games_in_2025/) y arma sus editores, pero recomienda Godot o Unreal a quien necesita lo que traen. **Consecuencia:** el motor propio es código que se mantiene para siempre.

## Cargar, guardar y no romper partidas
- **Cargar** archivos de golpe congela el juego. Se carga [en segundo plano](https://docs.godotengine.org/en/stable/tutorials/io/background_loading.html), con una pantalla o un pasillo que tape. Los mundos grandes entran por trozos ([Mundos](juegos/mundos.md)).
- **Guardar** (*serialization*) es pasar el estado a datos. Cómo hacerlo sin romper partidas, con números medidos, está en [Fluidez y guardado](juegos/fluidez-y-guardado.md).
- **Actualizar** rompe partidas viejas si no hay **migraciones** (pasos que convierten una partida vieja). *Factorio* [recuerda por nombre cuáles se aplicaron](https://lua-api.factorio.com/latest/auxiliary/migrations.html) para no repetirlas; *Minecraft* tiene una librería propia para [convertir datos entre versiones](https://github.com/Mojang/DataFixerUpper).
- **El archivo que crece** también rompe: en *Skyrim* para PS3 había [cuelgues y lentitud con partidas de más de 6 MB](https://en.wikipedia.org/wiki/The_Elder_Scrolls_V:_Skyrim). **Deducción:** guardar solo lo que cambió y probar con una partida de muchas horas.

## Herramientas, versiones y archivos pesados
**Herramientas propias:** editores para que armar niveles no sea tocar código. Existen ya hechas ([Tiled, LDtk o TrenchBroom](https://noelberry.ca/posts/making_games_in_2025/)); Berry suele escribir las suyas porque necesita poco y puntual. Con un motor, el editor se extiende. Vale la pena cuando la misma cosa se va a hacer cientos de veces (**deducción**; en [Mundos](juegos/mundos.md) hay un caso de *Far Cry 2*).

**Control de versiones** (git, Perforce): guarda cada cambio para volver atrás. El problema de los juegos son los archivos **binarios** (modelos, texturas, sonidos), que no se pueden mezclar: [GitHub rechaza los de más de 100 MiB (unos 105 MB)](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) y pide **Git LFS** (guarda lo pesado aparte). Unreal con Perforce [bloquea el archivo](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-perforce-as-source-control-for-unreal-engine) para que no lo editen dos a la vez; Unity trae una herramienta para [mezclar escenas](https://docs.unity.com/en-us/engine/current/manual/get-started/project-configuration/version-control/smart-merge). **Consecuencia:** se decide antes de meter arte pesado; sacarlo después del historial es trabajoso (**deducción**).

## Encontrar errores y probar
- **Registro** (*log*): el juego anota lo que hace. **Depurador:** frena el programa para mirar adentro. **Perfilador** (*profiler*): dice en qué se va el tiempo ([Medir](juegos/fluidez-y-guardado.md)).
- **Fallos en manos ajenas:** *Factorio* [sube solo el informe de cada cierre inesperado](https://factorio.com/blog/post/fff-231) (se puede apagar); en dos días arreglaron unos 12 que nadie había reportado. Si se hace, se avisa y se respeta la privacidad (**deducción**).
- **Pruebas automáticas:** *Factorio* [escribe primero la prueba de cada error](https://factorio.com/blog/post/fff-366) antes de arreglarlo. Cómo armar un jugador automático: [Pruebas de un juego](juegos/pruebas-de-un-juego.md).
- **Que dé siempre lo mismo** (**determinismo**): con los mismos controles, el mismo resultado. Sirve para repetir errores y lo exige el juego en red de *Factorio*, que [manda solo los controles](https://factorio.com/blog/post/fff-188). Pide paso fijo y cuidado con los decimales. Lo demás de jugar en red es de otra materia.

## Qué cambia en cada plataforma
| Plataforma | Lo que obliga a decidir temprano |
|---|---|
| **Computadora** | Máquinas muy distintas: opciones de calidad y probar en una modesta (**deducción**). Mando y teclado |
| **Consola** | Pide ser desarrollador aprobado y licencias (Unity Pro; GameMaker Enterprise; Godot por terceros). La **certificación** es la revisión que hay que pasar para publicar; las reglas de [certificación](https://learn.microsoft.com/en-us/gaming/gdk/docs/store/policies/XR/XR001) de Xbox (versión de noviembre de 2026) piden no cerrarse y no perder avance al suspender y volver |
| **Celular** | El sistema [puede matar la app](https://developer.android.com/guide/components/activities/activity-lifecycle) al pasar a otra: guardar al salir. El calor [baja el rendimiento](https://developer.android.com/games/optimize/adpf/thermal). En Google Play la descarga de la parte principal de la app (el «módulo base») [no pasa de 500 MB](https://support.google.com/googleplay/android-developer/answer/9859372) (diciembre de 2026) |
| **Navegador** | Con la pestaña escondida [el ciclo se frena](https://developer.mozilla.org/en-US/docs/Games/Anatomy); el sonido pide [un clic antes](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices); lo guardado [puede borrarse](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) (Safari, tras siete días sin usar el sitio, con su protección antirrastreo) |
| **Realidad virtual** | Meta pide [al menos 60 cuadros dibujados y pantalla que se renueve 72 veces por segundo (72 Hz) o más](https://developers.meta.com/horizon/resources/vrc-quest-performance-1/) (actualizado el 11 de diciembre de 2026); el mareo manda el diseño ([El jugador](juegos/jugador.md)) |

Cuatro casos: *Monument Valley* se hizo en Unity para celular y [pasarlo a otras plataformas no fue muy difícil](https://en.wikipedia.org/wiki/Monument_Valley_(video_game)); *Beat Saber*, de realidad virtual, [también usa Unity](https://en.wikipedia.org/wiki/Beat_Saber); *Wordle* nació como [una página que corre en el navegador](https://en.wikipedia.org/wiki/Wordle); *Vampire Survivors* empezó con Phaser, un marco para juegos web, y [se pasó a Unity para que rindiera mejor](https://en.wikipedia.org/wiki/Vampire_Survivors).

**Deducción:** **portar** (llevar el juego a otra plataforma) es barato si desde el principio los controles, el guardado y la pausa están separados del resto, y caro si no. Cada mando y cada gesto es de la materia de [controles y sensación](juegos/controles-y-sensacion.md); lo que pide cada tienda, de la de publicar.

## Dónde ayuda la IA y dónde falla
Tres estudios de 2026 con tareas de juego, con [Godot](https://arxiv.org/html/2602.11103) (333 tareas), [Unity](https://arxiv.org/html/2610.35980) (77) y [construir juegos enteros en Godot](https://arxiv.org/html/2609.33678v2) (247); las cifras envejecen rápido:

- **Ayuda:** escribir código que **compila** (que se convierte sin errores en un programa que arranca; en el de Unity eso falló solo en un 2 % de las corridas); en el de construir juegos, arreglar fallos fue donde mejor le fue al mejor modelo (83 sobre 100).
- **Falla en lo que se ve y se ubica:** colocar o dimensionar mal en escenas 3D, elegir la imagen equivocada, colgar piezas en el lugar incorrecto. En el estudio de Godot, el mejor modelo resolvió poco más de la mitad de las tareas.
- **Falla en que la regla funcione:** en el de construir juegos, las mecánicas fueron de lo peor puntuado. Sus autores ponen de ejemplo un juego que [muestra bien los pinchos y deja atravesarlos sin daño](https://arxiv.org/html/2609.33678v2).
- **Qué ayuda:** herramientas que se conecten al motor. Que la IA mire capturas no está claro: en el estudio de Godot [subieron los aciertos](https://arxiv.org/html/2602.11103) (GPT-5.4, unos 11 puntos, a más costo) y en el de Unity las comparaciones limpias indican que [no es lo que más la frena](https://arxiv.org/html/2610.35980). Probaron modelos y tareas distintos.
- **Deducción:** pedir cambios chicos, decir antes cómo se va a probar, y que la IA corra el juego y mire el resultado.

## En qué orden se construye
Deducción, coherente con [el borrador jugable](juegos/borrador-jugable.md) y con el orden de la materia de la UPC (tiempos, entidades, mapas, guardado, caminos, física, pantallas, optimizar):
1. **Plataforma, motor y versiones** (una prueba corta con lo más caro: [Elegir el motor](juegos/motor.md)).
2. **Ciclo, tiempo y controles:** algo que se mueve y responde.
3. **Choques y física** de lo que se va a tocar.
4. **La vuelta entera del juego, fea,** con sus reglas en datos.
5. **Guardado con número de versión,** antes de que alguien tenga partidas que cuidar.
6. **Herramientas** para lo que se repetirá; después el contenido.
7. **Medir y arreglar** la fluidez en la máquina más modesta que importe.

La [IA de los personajes](juegos/ia-de-personajes.md) (búsqueda de caminos incluida), [la interfaz](juegos/interfaz.md), la animación y el sonido ([Sonido](juegos/sonido.md)) son sus propias materias.

## Qué sale mal
| Error | Caso | Cómo se evita (deducción) |
|---|---|---|
| Atar la lógica al cuadro | *Dark Souls II* (› Qué hace un juego) | Paso fijo y probar a 30 y a 144 |
| Plataforma dejada para el final | CD Projekt, sobre *Cyberpunk 2077* en PS4 y Xbox One: sus pruebas [no mostraron muchos de los fallos](https://www.cyberpunk.net/en/news/37298/patch-1-06) y «subestimaron la tarea» | Probar en el aparato más débil desde temprano |
| Motor que no fue pensado para ese juego | *Anthem* sobre Frostbite: mover sistemas costó tanto que [dejaron la supervivencia y la fabricación](https://en.wikipedia.org/wiki/Anthem_(video_game)) | La prueba corta con lo más propio del juego |
| Guardar sin versiones | › Cargar y guardar | Número de versión y partidas viejas en las pruebas |
| Generalizar antes de tiempo | Nystrom (› Arquitectura) | Hacer algo general recién cuando se repite |
| Creer que compila es que anda | Los estudios de IA | Jugar y mirar |

## En qué no están de acuerdo
- **¿Código «limpio» o código rápido?** El «limpio» es el que sigue reglas para que sea fácil de leer y cambiar. Robert C. Martin defiende que a la mayoría le [conviene ahorrar horas de programador antes que de máquina](https://github.com/unclebob/cmuratori-discussion/blob/main/cleancodeqa.md); Casey Muratori, que las formas que Martin propone vuelven lentos los programas y que [no ve dónde se ahorra ese tiempo](https://github.com/unclebob/cmuratori-discussion/blob/main/cleancodeqa-2.md). Coinciden en que el código se tiene que poder leer. No hablan solo de juegos; en uno importa porque cada cuadro tiene milésimas contadas.

## Lo que no se sabe
- Las materias y libros consultados no dicen cuándo conviene cada arquitectura con números; la tabla de formas es juicio de autores.
- De consolas solo se leyó lo público de Xbox: las reglas de PlayStation y Nintendo no son públicas y no las vimos.
- Del libro de Gregory y del *3D Math Primer* se vio el índice; la materia de la UCM es de una maestría, no de una carrera de grado.
- Los tres estudios de IA son nuevos, con sus propias pruebas de medición y modelos que cambian cada pocos meses.
- Sin investigar: motores propios de estudios grandes, juegos de mesa digitales, modificaciones hechas por quienes juegan (*mods*), armar las versiones para varias plataformas.

## Temas que faltan
- El ciclo y el tiempo a fondo: paso fijo, suavizado, pausa. Casos: cámara lenta; las armas de *Dark Souls II* a 60 cuadros.
- La matemática de juego: vectores, giros y azar. Casos: apuntar y saber si te ven; repetir un mundo con su semilla.
- Física y choques: qué motor de física usar y cómo ajustarlo. Casos: el salto; un vehículo; la bala que se saltea la pared.
- Arquitectura: componentes y ECS comparados en juegos reales. Casos: miles de unidades a la vez; las capacidades de un enemigo.
- Guardado y versiones: formatos y migraciones. Casos: guardado en la nube; la partida que crece, como en *Skyrim* para PS3.
- Herramientas y editores propios: cuándo pagan. Casos: un editor de niveles; uno de diálogos.
- Probar solo: jugadores automáticos, repeticiones, informes de fallos. Caso: las pruebas de *Factorio*.
- Llevar un juego a otra plataforma y lo que cuesta. Casos: a consola; al celular; del navegador a otro motor (*Vampire Survivors*).
- Programar en realidad virtual: cuadros, demora entre mover la cabeza y ver (latencia) y mareo, con medidas. Casos: un juego de ritmo como *Beat Saber*; moverse sin marear.
- Trabajar con IA en un juego: qué pedir y cómo comprobarlo (con [producción](juegos/produccion.md)). Casos: una mecánica que se ve bien y no anda; armar una escena en 3D.

## Dónde buscar más
- El libro de patrones de programación de juegos, gratis: https://github.com/munificent/game-programming-patterns
- Cómo avanzar el tiempo de la física: https://gafferongames.com/post/fix_your_timestep/
- Cómo se arma un juego sin motor, por Noel Berry: https://noelberry.ca/posts/making_games_in_2025/
