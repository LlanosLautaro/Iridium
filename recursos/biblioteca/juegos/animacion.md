# La animación en un videojuego

**Resumen:** la página general de la animación de cualquier juego: qué cambia frente al cine, los principios clásicos, el tiempo de una acción, peso, 2D y 3D, captura, a mano y por reglas, cuerpo, manos, armas, cara y expresiones, ropa, animales y objetos, cómo se mezclan y avisan al juego, lo que cuesta y qué sale mal. Antes de producir o comprar movimientos, y cuando algo se ve tieso, resbala o responde tarde. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar a pensar cómo se mueve lo que hay en un juego de cualquier género, antes de producir o comprar movimientos, y cuando algo se ve tieso, resbala o tarda en responder.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan equipos de juegos, manuales, documentación de motores (los programas con los que se arman los juegos) y algunos estudios. **Deducción:** marca lo que sacamos nosotros, sin fuente. La lista de temas se cotejó con los índices de [*Game Anim*, de Jonathan Cooper](https://www.routledge.com/Game-Anim-Video-Game-Animation-Explained/Cooper/p/book/9780367707651), [*The Animator's Survival Kit*, de Richard Williams](https://en.wikipedia.org/wiki/The_Animator%27s_Survival_Kit), el capítulo de animación de [*Game Engine Architecture*, de Jason Gregory](https://www.gameenginebook.com/toc.html), y el [módulo de personajes y animación de la Universidad de Surrey](https://catalogue.surrey.ac.uk/2027-8/module/DMA1020).

## En corto
- **Animar es dar movimiento que se entienda:** qué es algo, cuánto pesa, qué está haciendo y qué va a hacer.
- **En un juego manda quien juega:** puede interrumpir, girar la cámara y repetir un movimiento mil veces.
- **Muchos movimientos cortos que se combinan bien** valen más que uno hermoso que no se puede cortar.
- **Responder y pesar tiran para lados contrarios.** Se decide juego por juego.
- **La animación avisa al juego** en qué cuadro pasa cada cosa; la regla la guarda el juego.
- **Se prueba jugando,** no mirando el movimiento suelto.

## Qué hace, y qué cambia frente al cine
Un **cuadro** (*frame*) es cada imagen que se muestra; los juegos suelen dibujar 30 o 60 por segundo (**deducción**: es lo habitual, cada uno fija el suyo). Un **fotograma clave** (*keyframe*) es una [pose que marca dónde empieza o termina un cambio](https://en.wikipedia.org/wiki/Key_frame); el programa o el dibujante rellena el medio (**interpolar**). Un **clip** es un movimiento guardado: un paso, un golpe. Un **ciclo** es un clip que se repite sin que se note el empalme.

| En una película | En un juego |
|---|---|
| El tiempo lo fija quien la hace | Quien juega aprieta un botón en cualquier momento |
| Una sola cámara, elegida | La cámara suele moverse: el movimiento tiene que leerse desde muchos ángulos |
| Cada toma se ve una vez | El mismo paso se ve miles de veces |
| Solo tiene que verse bien | Además tiene que informar y obedecer |

## Los principios clásicos
Los escribieron dos animadores de Disney, Frank Thomas y Ollie Johnston, en [*The Illusion of Life*, de 1981](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation), juntando lo que se hacía allí desde los años treinta. Cooper [los repasa para juegos](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games); la columna del juego es resumen suyo salvo donde dice deducción.

| Principio (inglés) | Qué es | En un juego |
|---|---|---|
| **Aplastar y estirar** (*squash and stretch*) | Deformar para mostrar velocidad y golpe | Muchos **motores** evitan agrandar huesos; la idea queda en las poses |
| **Anticipación** (*anticipation*) | El gesto previo: agacharse antes de saltar | Se discute: ver abajo |
| **Puesta en escena** (*staging*) | Que la idea se vea sin confusión | Directa solo en escenas filmadas; jugando, la reparten diseño de niveles y luz |
| **De corrido o por poses** (*straight ahead / pose to pose*) | Dibujar cuadro tras cuadro, o primero las poses grandes | Conviene por poses: se cambia mucho |
| **Arrastre y acciones encimadas** (*follow-through, overlapping*) | No todo arranca ni frena a la vez | Pelo y tela se pueden calcular solos |
| **Arranque y frenada suaves** (*slow in, slow out*) | Acelerar y desacelerar | El arranque lento pelea con la respuesta: el peso se puede poner al final |
| **Arcos** (*arcs*) | Las partes viajan en curvas | Limpiar capturas es en buena parte arreglar arcos |
| **Acción secundaria** (*secondary action*) | Un detalle que acompaña: la cara de esfuerzo | Se suma como **capa**: un movimiento encima de otro, sin reemplazarlo |
| **Atractivo** (*appeal*) | Que dé gusto mirarlo, también al villano | Siluetas claras |
| **Tiempo** (*timing*) | Cuántos cuadros dura: da peso y fuerza | Es también regla del juego (**deducción**) |
| **Exageración** (*exaggeration*) | Más que la realidad, que copiada se ve floja | Ayuda a que se entienda (con la cámara lejos, más); con medida pareja en todo el juego |
| **Dibujo sólido** (*solid drawing*) | Volumen y equilibrio creíbles | Se reinterpreta como entender cómo se mueve un cuerpo |

Los que más cambian son la anticipación, la puesta en escena y el arranque suave (**deducción** sobre ese repaso).

## El tiempo de una acción
En los juegos de pelea se nombran tres tramos que sirven para cualquier acción:

| Tramo | Inglés | Qué pasa | Si es largo |
|---|---|---|---|
| **Preparación** | *startup*, anticipación | Todavía [no puede pegar, y te pueden ganar de mano](https://dashfight.com/news/fighting-games-essentials-frame-data-3156) | Se lee y pesa; responde tarde |
| **Activo** (el golpe) | *active* | El instante en que toca | Es más fácil acertar |
| **Vuelta** | *recovery* | El cuerpo vuelve; no se puede hacer otra cosa | Fallar cuesta caro |

- **La tuya, corta; la del enemigo, larga.** En los personajes que ataca la computadora la anticipación larga [es el aviso para esquivar](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games), y los golpes más dañinos suelen avisar más.
- **Medidas de un juego:** en *Ori and the Will of the Wisps* el sonido de muchos ataques de un jefe, el Hornbug, [entra siete cuadros antes, o catorce](https://asoundeffect.com/ori-will-of-the-wisps-sound/): el aviso es de imagen y sonido juntos.
- **Devolver el control antes del final:** la vuelta puede verse entera si no se toca nada y [cortarse desde un cuadro marcado](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games) si se pide otra cosa.
- Cuánto retraso se nota, en [Controles y sensación](juegos/controles-y-sensacion.md).

## Peso y equilibrio
- El **centro de masa** es el punto donde se equilibra un cuerpo. Si queda fuera de los pies sin que el personaje se esté cayendo o impulsando, se ve falso (**deducción**).
- **El peso se cuenta con tiempo:** lo pesado tarda en arrancar y en frenar. Una espada que sale al instante parece liviana; [se le devuelve peso en la vuelta](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games).
- También con lo demás: la cadera que baja al pisar, el brazo que contrapesa, el polvo, el sonido (**deducción**).

## En 2D
| Camino | Qué es | Gana | Cuesta | Ejemplo |
|---|---|---|---|---|
| **Cuadro por cuadro** | Cada pose es un dibujo | Libertad total de forma | Cambiar algo es redibujar | *Cuphead*, a mano: [anima a 24 por segundo y el juego corre a 60](https://en.wikipedia.org/wiki/Cuphead); un enemigo flor [pasó los 100 cuadros](https://gamedeveloper.com/design/the-unique-development-constraints-of-i-cuphead-i-s-painstakingly-hand-drawn-art) |
| **Por piezas** (*cutout*, esqueleto 2D) | Partes del dibujo colgadas de huesos | [Menos memoria y dibujos, y se pueden mezclar](https://esotericsoftware.com/spine-in-depth) (lo dice Spine, que vende la herramienta) | Puede parecer un títere (**deducción**) | Herramientas como Spine |
| **Calcado** (*rotoscoping*) | Dibujar sobre un video | Naturalidad | Atado a lo filmado | *Prince of Persia* (1989): el autor [filmó a su hermano; el ciclo de caminar usó 12 cuadros](https://en.wikipedia.org/wiki/Prince_of_Persia_(1989_video_game)) |
| **3D pasado a 2D** | Animar un modelo y sacarle fotos | Rehacer es barato y se reusa | Armar la cadena de pasos (del modelo a los dibujos) | *Dead Cells*: [modelos simples dibujados muy chicos](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-), de unos 50 puntos de alto, con pocas poses clave |

## En 3D
- **Esqueleto** (*skeleton*, *rig*): huesos encadenados; mover el muslo arrastra la pierna. La **piel** es la **malla** de afuera (la superficie hecha de triángulos), y cada punto [sigue a uno o más huesos con un peso](https://en.wikipedia.org/wiki/Skeletal_animation) (*skinning*). Qué huesos hacen falta y qué es caro cambiar, en [Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md).
- **Controles para animar** (*animation rig*): manijas que quien anima mueve en lugar de tocar hueso por hueso.
- **Cinemática directa** (FK): se gira hombro, codo y muñeca, y la mano cae donde cae. **Inversa** (IK): [se dice dónde va la mano y se calculan las articulaciones](https://en.wikipedia.org/wiki/Inverse_kinematics). Directa para arcos libres; inversa para pies en el piso y manos en un objeto (**deducción**).
- **Formas de reemplazo** (*blendshapes* o *morph targets*): versiones de la malla que se mezclan, muy usadas en caras.
- **Entre el archivo y la pantalla:** los clips se comprimen para que ocupen menos, se mezclan, se retocan después (*post-processing*) y obedecen **restricciones** (*constraints*), como un arma atada a la mano; el manual de Gregory [dedica un apartado a cada cosa](https://www.gameenginebook.com/toc.html).
- **Estilo dibujado en 3D:** *Guilty Gear Xrd* rehízo [un juego de pelea 2D con modelos 3D](https://www.gamedeveloper.com/art/see-i-guilty-gear-xrd-i-s-striking-2d-3d-art-deconstructed-at-gdc-2015) y mostró las [poses clave sin calcular pasos intermedios](https://game.watch.impress.co.jp/docs/news/20150307_691725.html), para que parezca dibujo animado.

## De dónde sale el movimiento
| Fuente | Conviene cuando | Cuidado con |
|---|---|---|
| **A mano** | Estilo marcado, criaturas, poses exactas | Lento; depende de quien anima |
| **Captura de movimiento** (*motion capture*) profesional: actores con marcas y cámaras | Personas realistas, mucha cantidad | [Caro para equipos chicos](https://en.wikipedia.org/wiki/Motion_capture); hay que limpiarla, recortarla y exagerarla |
| **Captura de cara** | Actuación realista. *L.A. Noire* usó [32 cámaras alrededor de la cara](https://en.wikipedia.org/wiki/L.A._Noire) | Equipo, peso de los datos |
| **Casera, desde video y con IA** | Bocetos, presupuesto chico | En una [comparación de herramientas gratis](https://koreascience.kr/article/JAKO202435143231641.pdf), varias hacían patinar los pies y ninguna igualaba del todo al sistema con marcas. Electronic Arts [ya la prueba fuera del estudio](https://www.ea.com/news/ea-markerless-motion-capture) |
| **Por reglas** (*procedural*) | Muchas patas, colas, terreno irregular, pocos recursos | Cuesta controlar el resultado |
| **Física** (simular) | Caídas, golpes, telas | Se vuelve blanda o exagerada |
| **Comprada o gratis** | Movimientos comunes | Que todo el juego se mueva parecido; la licencia. Dónde, en [El arte con recursos gratis](juegos/arte.md) |

Pasar un movimiento de un esqueleto a otro se llama *retargeting*: [cómo se hace](juegos/esqueletos-y-animaciones.md).

**Reglas con pocas poses:** David Rosen (*Overgrowth*) mostró cómo lograr movimiento fluido [con muy pocas poses clave y técnicas simples](https://www.gamedeveloper.com/design/video-an-indie-approach-to-procedural-animation). En *Rain World* las extremidades del protagonista [se mueven por código según lo que hace el jugador](https://unity.com/blog/exploring-procedural-design-rain-world).

## El cuerpo
| Movimiento | Qué pide |
|---|---|
| **Quieto** (*idle*) | Respirar y cambiar el peso; que esperando no parezca estatua |
| **Caminar** | Un ciclo con contacto del pie, peso que baja, paso y subida |
| **Correr** | [En algún momento los dos pies están en el aire](https://en.wikipedia.org/wiki/Running) |
| **Arrancar, frenar, girar** | Clips aparte o mezclas; es donde más se nota el patinaje |
| **Saltar y caer** | Impulso, aire, aterrizaje, y devolver el control pronto |
| **Trepar** | Que manos y pies lleguen a bordes de distinta altura |

El **patinaje de pies** (*foot sliding*) es el pie apoyado que se desliza: el cuerpo avanza a una velocidad y las piernas animan otra (**deducción**). Se corrige igualando velocidades y con IK.

## Las manos
- **Agarrar:** los que estudian la mano llegaron a [33 maneras de agarrar, ordenadas en 17 grupos](https://www.csc.kth.se/grasp/taxonomyGRASP.pdf). Para un juego, pocas poses bien elegidas: puño cerrado en un mango, pinza, mano que sostiene desde abajo (**deducción**).
- **Objetos:** la palma y los dedos tienen que tocar de verdad; se guarda un agarre por objeto (**deducción**).
- **Armas:** se anima el arma y las manos juntas, y los cambios de mano del cargador se sincronizan. En primera persona las animaciones [suelen ser otras que las que ven los demás](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6), y los tiempos de recargar y de apuntar cuentan el peso del arma. El detalle está en [Manos y armas](juegos/manos-y-armas.md).
- **En realidad virtual** la mano es la de quien juega. Valve, en *Half-Life: Alyx*, contó [una balanza entre seguir cada dedo y poner una animación](https://uploadvr.com/importance-believable-vr-hands-presence/): bajo presión la gente solo quiere meter el cargador. Y una puerta se abre con acercar la mano y cerrar el puño.
- **Gestos:** señalar, saludar, contar. Qué comunican, en [Personajes](juegos/personajes.md).

## La cara
- **Ojos:** al mirar alrededor [se salta de punto en punto dos o tres veces por segundo](https://en.wikipedia.org/wiki/Saccade) (**sacadas**). *The Last of Us Part II* [animó esos saltitos sobre la mirada que apunta a algo](https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/) para que parezca que la persona piensa.
- **Parpadeo:** un estudio [cita unas 14 veces por minuto](https://pmc.ncbi.nlm.nih.gov/articles/PMC3156585) mirando al frente. Un personaje que no parpadea inquieta (**deducción**).
- **Boca y habla** (*lip sync*): cada forma visible de la boca es un **visema**. Se hace a mano, con captura o automático. *Cyberpunk 2077* usó [JALI, un programa que anima la boca y los gestos de forma automática, en diez idiomas](https://www.windowscentral.com/cyberpunk-2077-uses-advanced-ai-its-lip-sync-performances-localized-10-languages); según su jefe de animación, [capturar la cara de todos los personajes que no maneja el jugador era imposible, entre otras cosas por logística](https://80.lv/articles/cyberpunk-2077-uses-jali-to-automate-facial-animation).
- **Sistema para describir expresiones:** el [**FACS**](https://en.wikipedia.org/wiki/Facial_Action_Coding_System) (Ekman y Friesen, 1978, sobre el trabajo del anatomista Hjortsjö; revisado en 2002) parte la cara en **unidades de acción**, movimientos de músculos que se combinan. Así se arman muchas caras con formas de reemplazo. Ejemplo: la sonrisa que además achica los ojos (de Duchenne) frente a la de solo la boca.
- **Expresiones por emoción:** en *The Last of Us Part II* el animador partió de [siete emociones que dio por universales, llegó a entre 15 y 20 grupos de emoción y unas 15.000 poses esculpidas](https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/), con seis animaciones de respiración aparte.
- **No hace falta realismo:** una cara de dos puntos y una raya comunica si los cambios son claros (**deducción**). El **valle inquietante** (lo casi humano que da rechazo), en [Personajes](juegos/personajes.md).

## Ropa, pelo y lo que cuelga
Se animan a mano, con huesos extra que se balancean como resortes, o con [simulación de tela](https://docs.unity3d.com/Manual/class-Cloth.html). En 2D, con cuadros dibujados. El riesgo es que atraviesen el cuerpo; se evita probando las poses extremas (**deducción**).

## Animales, máquinas y objetos
- **Animales:** otro esqueleto y otro orden de patas; se estudian con video real (Williams les dedica un capítulo).
- **Máquinas que viven:** en *Horizon Zero Dawn* una máquina cargadora partió de [cangrejos violinistas y camarones pistola](https://blog.playstation.com/2016/10/19/building-the-towering-machines-of-horizon-zero-dawn/).
- **Criaturas imposibles:** *Rain World* tiene [más de 100 criaturas, casi cada una con su propio código de cuerpo y movimiento](https://unity.com/blog/exploring-procedural-design-rain-world).
- **Objetos:** puertas, cofres, palancas, plantas. Un rebote o una sacudida dicen «se puede usar» (**deducción**). Las partículas son de [efectos visuales](juegos/efectos-visuales.md).

## Cómo se mezclan y se eligen en el juego
| Recurso | Qué es |
|---|---|
| **Máquina de estados** (*state machine*) | [Estados como quieto, correr o saltar, y las reglas para pasar de uno a otro](https://dev.epicgames.com/documentation/en-us/unreal-engine/state-machines-in-unreal-engine) |
| **Transición** | Fundir un clip en otro en un rato corto, a menudo décimas de segundo (**deducción**) |
| **Mezcla continua** (*blend tree*, *blend space*) | [Combinar clips parecidos según un número](https://docs.unity3d.com/Manual/class-BlendTree.html), como la velocidad; los pies tienen que apoyar a la vez |
| **Capas y partes del cuerpo** | [Las piernas corren mientras los brazos disparan](https://esotericsoftware.com/spine-in-depth); además, algo como respirar o apuntar puede agregarse encima del movimiento de base |
| **Elegir el más parecido** (*motion matching*) | En cada momento [se busca en mucha captura el trozo que mejor sigue lo que se pide](https://www.ubisoft.com/en-us/studio/laforge/news/6xXL85Q3bF2vEj76xmnmIu/introducing-learned-motion-matching). Ubisoft lo presentó con [*For Honor*](https://www.gameanim.com/2016/05/03/motion-matching-ubisofts-honor/); pide mucha memoria, y luego probó reemplazar la búsqueda por una red entrenada (un programa que aprende de ejemplos) |
| **Quién mueve a quién** | O el código mueve al personaje y la animación acompaña, o [el movimiento grabado lo arrastra](https://dev.epicgames.com/documentation/en-us/unreal-engine/root-motion-in-unreal-engine) (*root motion*) |
| **Ajustar al lugar** | IK para pies y manos; **deformar el clip** (*motion warping*) para que [la mano caiga en ese borde](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine) |

Daniel Holden, programador de animación, explica el dilema de [quién mueve a quién](https://theorangeduck.com/page/code-vs-data-driven-displacement): mandado por el código responde, mandado por la animación no patina; hay caminos intermedios. En 2D vale igual, con menos mezcla si va cuadro por cuadro (**deducción**).

## Dos personajes a la vez
- **Animación de a dos** (*paired*, sincronizada): un agarre o un remate donde [los dos siguen un mismo clip](https://critpoints.net/2020/03/24/what-the-fuck-is-paired-animation/). Se ve preciso, pero acomoda de golpe a los personajes, suele volverlos intocables y, para golpear a varios a la vez, pide un clip aparte.
- La otra: cada uno hace lo suyo, decide el choque y se ajusta con IK. Ese mismo artículo cita al equipo de *Assassin's Creed Origins*, que pasó a golpes libres donde importa la distancia.

## Muñeco de trapo
El **muñeco de trapo** (*ragdoll*) es [el cuerpo convertido en piezas rígidas unidas, que la física hace caer](https://en.wikipedia.org/wiki/Ragdoll_physics). Distinto cada vez, pero flojo como un trapo. Variantes: empezar con un clip y soltar al final (*Halo 2*, *Call of Duty 4*), o el **activo**, que intenta mantener una pose mientras la física lo empuja y cuesta más.

## Avisar al juego
Una animación lleva **marcas** (*notifies*, *events*) en cuadros precisos: aquí suena el paso, aquí pega la espada, aquí entra la bala. Ejemplo: [los avisos de Unreal, un motor,](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine). Si el movimiento se corta, la marca no llega: lo que importa lo recuerda el juego (**deducción**). El sonido, en [El sonido en un juego](juegos/sonido.md).

## Qué cambia según el estilo, el género y el equipo (deducción)
| Caso | Lo que manda |
|---|---|
| Pelea y acción | Cuadros contados, avisos, siluetas |
| Plataformas | Respuesta al instante; la animación sigue a la física |
| Aventura realista | Captura, transiciones, pies y manos que tocan |
| Estrategia | Leerse chico y de lejos; muchas unidades, pocos clips |
| Narrativo | Cara, mirada y manos |
| Caricatura o *pixel art* (dibujo hecho punto por punto, a la vista) | Exagerar, pocas poses fuertes |
| Una persona sola | Elegir un estilo que se pueda terminar; reusar; reglas y piezas |
| Equipo grande | Captura, animadores por área, herramientas propias |

## Lo que cuesta
Cuesta por **cantidad** (cada acción, por cada personaje, arma y postura), por **cambios** y por **memoria**. Ejemplos medidos: en *Cuphead* un ataque nuevo de un enemigo [podía ser más de 30 cuadros dibujados, más el trabajo de ponerlo](https://gamedeveloper.com/design/the-unique-development-constraints-of-i-cuphead-i-s-painstakingly-hand-drawn-art); las 15.000 poses esculpidas de arriba. Antes de prometer diez personajes, se multiplica (**deducción**).

## En qué orden se hace
Cooper le dedica capítulos a la preproducción, la parte técnica, el juego, las escenas y la cara, la captura, el equipo y el pulido. El orden de abajo es **deducción** sobre eso:

1. **Qué tiene que sentirse** y en qué estilo; referencias en video.
2. **Lista de movimientos** con nombre, duración, si se puede cortar y sus marcas.
3. **Esqueleto o tamaño de los dibujos,** y el camino hasta el juego probado con un solo personaje.
4. **Bloqueo** (*blocking*): poses clave, sin detalle, metidas ya en el juego. Para escenas, antes un **guion gráfico** (*storyboard*) o su versión filmada en borrador.
5. **Tiempos y mezclas** jugando: quieto, caminar, correr, saltar, la acción principal.
6. **Detalle:** arcos, arrastre, cara, manos.
7. **Pulir y medir:** memoria, pies, atravesados.

## Qué sale mal
| Falla | Cómo se evita (deducción) |
|---|---|
| Se siente lento | Preparación corta y control devuelto antes |
| Parece que flota | Peso, frenada, sonido; velocidad igual a la de las piernas |
| Pies que patinan, manos en el aire | IK y velocidades igualadas |
| Saltos entre clips | Poses de unión y transiciones |
| Todos se mueven igual | Variantes y quietos distintos |
| Caras muertas o raras | Mirada, parpadeo, probar escena por escena |
| No se ve qué va a hacer el enemigo | Silueta y anticipación |

**Casos:** *Mass Effect: Andromeda* (2017) recibió [burlas por sus caras antes de salir, y varias reseñas señalaron las fallas](https://en.wikipedia.org/wiki/Mass_Effect:_Andromeda). En *Just Cause 3*, obedecer al instante y mostrar el impulso del cuerpo chocaban, y el equipo [tuvo que repartir entre las dos cosas](https://gamedeveloper.com/design/video-realizing-responsive-high-fidelity-character-movement-in-i-just-cause-3-i-).

## Cómo se comprueba
- **Jugarlo,** cortando cada acción en la mitad.
- **Cámara lenta y cuadro por cuadro,** y desde todos los ángulos que el juego permita.
- **Silueta en negro:** ¿se entiende la acción? Un creador de juegos de pelea dice que es [lo más importante](https://gamedeveloper.com/design/why-one-developer-says-fighting-game-devs-need-to-think-about-silhouettes).
- **Alguien que no lo hizo** dice qué vio y cuándo esquivaría.
- **Accesibilidad:** que [no sea imprescindible una puntería de tiempo sin alternativa, ni haya parpadeos](https://gameaccessibilityguidelines.com/full-list/); poder [apagar sacudones y vaivén de cámara](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117).
- **La IA puede comprobar sola:** que existan los clips y las marcas, que no haya saltos grandes de pose, cuánto se desliza el pie, cuánta memoria ocupan.

## En qué no están de acuerdo
- **Cuánta anticipación.** Quienes diseñan suelen pedir la menor posible y quienes animan, más cuadros ([Cooper](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)).
- **¿Se puede leer una emoción en la cara?** Juegos como *The Last of Us Part II* parten de caras «universales»; [Lisa Feldman Barrett y colegas revisaron la evidencia](https://www.psychologicalscience.org/publications/emotional-expressions-reconsidered-challenges-to-inferring-emotion-from-human-facial-movements.html) y concluyen que los movimientos de la cara no indican una emoción de forma fiable en todo contexto, persona y cultura. En el mismo número, otro grupo (Cowen y otros) propone un mapa más amplio de emociones. **Deducción:** en un juego esas caras sirven como convención si el contexto acompaña.
- **Quién mueve al personaje, el código o la animación.** Holden cuenta que es [un tema en el que muchos tienen opiniones fuertes](https://theorangeduck.com/page/code-vs-data-driven-displacement): lo primero responde mejor, lo segundo patina menos.
- **De a dos o libre:** ver › Dos personajes a la vez.

## Lo que no se sabe
- No se leyeron los libros enteros: de Cooper, el capítulo de principios y el índice; de Williams y Gregory, sus índices.
- Las charlas de GDC (el congreso anual de quienes hacen juegos) citadas están en video y no se vieron: se leyeron sus anuncios o resúmenes.
- No apareció una medida comparable de tiempos de recarga o de ataques entre juegos; quedan como caso.
- Con una sola fuente: casi todos los datos de cada juego y el parpadeo.
- Los ejemplos pesan hacia computadora y consola; casi no hay móvil.

## Temas que faltan
- **Principios aplicados:** cuáles y cuánto por género; casos: un salto, un golpe.
- **Tiempo de las acciones:** cómo se reparte y se ajusta; casos: cuadros de un golpe en varios juegos de pelea y de acción.
- **Animación 2D:** cuadro por cuadro, por piezas, calcado y 3D pasado a 2D; casos: un personaje medido cuadro por cuadro, un video calcado, un modelo convertido en dibujos.
- **Animar a mano:** poses, curvas y tiempos; casos: un golpe de estilo caricatura.
- **Controles para animar y piel:** armar un *rig*; casos: un hombro que se deforma.
- **Captura de movimiento:** profesional, casera y con video e IA; casos: limpiar un paso, comparar herramientas.
- **Por reglas y física:** casos: patas que buscan el piso, muñeco activo.
- **Locomoción:** quieto, caminar, correr, arrancar, frenar, girar, saltar, trepar; casos: la espera sin parecer estatua, el patinaje, el aterrizaje.
- **Manos:** agarres, dedos y objetos; casos: agarrar en realidad virtual, una puerta, una palanca.
- **Armas:** animar un arma y sus manos; casos: recargas, sacar y guardar; tiempos de recarga medidos en juegos y en la realidad, que comparte con [combate](juegos/combate.md).
- **Cara:** ojos, parpadeo, boca y habla; casos: doblaje en varios idiomas, mirada.
- **Expresiones:** qué se arma y con qué sistema (con personajes); casos: cara realista, caricatura, sin cara.
- **Ropa y pelo:** casos: capa, falda, cola.
- **Criaturas y máquinas:** casos: un cuadrúpedo, muchas patas, algo sin forma.
- **Objetos:** casos: cofre, ascensor, planta.
- **Mezclar y elegir:** estados, transiciones, mezcla continua, capas, buscar el más parecido, quién mueve a quién y ajustar al lugar; casos: un personaje que corre y apunta, caminar a trotar, apoyar la mano en un borde.
- **Dos personajes:** casos: agarre, remate, abrazo, montar.
- **Escenas filmadas:** actuación y guion gráfico; casos: una charla, una escena sin control.
- **Pasos de trabajo:** nombrar, exportar, comprimir, probar; casos: traer un movimiento comprado.

## Dónde buscar más
- El repaso de los doce principios para juegos: https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games
- El blog de Daniel Holden sobre animación y código: https://theorangeduck.com/
- El sitio de Jonathan Cooper: https://www.gameanim.com/
