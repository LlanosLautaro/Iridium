# Manos y armas en primera persona

**Resumen:** manos y armas en primera persona, paso a paso: brazos sueltos o cuerpo entero, dónde van en la pantalla, que no atraviesen paredes, el peso y el vaivén por capas, apuntar, recargar por etapas, las manos sin arma, qué trae Unreal 5 y qué cambia en Godot, y qué comprueba la IA sola. Antes de la primera arma u objeto en la mano, y cuando las manos flotan, se sienten pegadas o marean. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** antes de la primera arma u objeto en la mano de un juego en primera persona, al sumar apuntar, recargar o correr, y cuando las manos se ven pegadas, flotan, atraviesan paredes o marean.
**Fuente:** propia, una investigación (T-361), con el enlace de cada dato al lado, en nuestras palabras. Nada de esto se probó dentro de un motor
**Revisada:** 2026-12-27

Los huesos, la pose de reposo, quién manda (el arma o la mano) y cómo se guarda un agarre están en `juegos/esqueletos-y-animaciones.md`: se lee antes. El tiro, el retroceso en el tiempo y los golpes, en `juegos/impacto-de-balas-y-golpes.md`. Cómo suena, en `juegos/sonidos-realistas.md`. Esto es cómo se ven y se mueven las manos y lo que llevan.

## En corto
1. **Las manos son lo que más se mira y le hablan al jugador:** qué lleva, si está cargado, si está cansado o herido. Un movimiento que no dice nada sobra.
2. **Se arma una sola arma entera, fea, antes de la segunda:** sostener, apuntar, tirar, recargar, correr, guardar. Lo que falla en una falla en todas.
3. **El movimiento son capas que se suman:** una pose quieta, y encima el paso, el peso, la respiración y el tiro. No una animación para cada combinación.
4. **Al apuntar, la mira y la bala van al mismo lugar.** Se mide, no se mira.
5. **La recarga se parte en etapas,** y el juego recuerda en cuál quedó.
6. **La cámara casi no se mueve.** Se mueven las manos.
7. **Con un arma larga cerca de una pared, el arma se levanta o se baja.** Los trucos de dibujo solos no alcanzan.

**Cuánto confiar en cada regla:** **[O]** documentación oficial, leída · **[P]** alguien del oficio o un artículo, leído · **[B]** solo el resumen del buscador, sin abrir la página · **[C]** cuenta hecha para esta guía · **[D]** deducción, sin fuente: un punto de partida para probar.

## El orden
| Paso | Qué se hace | No se sigue hasta que |
|---|---|---|
| 1 | Decidir brazos sueltos o cuerpo entero, y qué va a llevar en las manos (› 1) | está anotado: cambiarlo es caro |
| 2 | Un arma de cajas y unos brazos, con el agarre y los puntos marcados | la mano toca el arma en todas las poses |
| 3 | Dónde va en la pantalla, y que no atraviese paredes (› 2 y 3) | se probó con el arma más larga del juego |
| 4 | Las capas: peso, paso, respiración (› 4) | se ve igual a 30 y a 144 cuadros |
| 5 | Apuntar (› 5) | la mira y la bala coinciden |
| 6 | Tirar, con el retroceso | vuelve sola a su lugar |
| 7 | Recargar por etapas (› 6) | se puede cortar en cualquiera y las balas cierran |
| 8 | Sacar, guardar, correr, y las manos sin arma (› 7) | ninguna acción deja las manos trabadas |
| 9 | La segunda arma, distinta a propósito (corta y larga) | se hizo cambiando datos, no código |
| 10 | Recién ahí, detalle: dedos, mangas, suciedad, variaciones | — |

## 1. Brazos sueltos o cuerpo entero
| | Brazos sueltos en la cámara | Un solo cuerpo, con la cámara en la cabeza |
|---|---|---|
| Lo bueno | animar los brazos es fácil y siempre se ven | todo es una sola animación: caer, trepar, mirarse los pies |
| Lo malo | sincronizar los brazos con el resto del cuerpo, por ejemplo al caer de un salto [[P]](https://www.gamedeveloper.com/programming/true-first-person-camera-in-unreal-engine-4) | la cabeza animada marea si no se la calma con cuidado [[P]](https://www.gamedeveloper.com/programming/true-first-person-camera-in-unreal-engine-4) |
| Conviene | casi siempre, y más si hay muchas armas [D] | si trepar, caer y el propio cuerpo son parte del juego [D] |

- **Camino del medio:** brazos sueltos, las piernas aparte, y la sombra de un cuerpo entero que no usa las animaciones de los brazos [[P]](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6). La sombra delata si no lleva la misma arma [D].
- **Lo que ven los demás es otra cosa.** Un movimiento que se ve bien desde afuera no suele servir desde los ojos [B]. En un juego para varios son dos trabajos: sumarlo al decidirlo.

## 2. Dónde van en la pantalla
- **Todo tiene que pasar delante de la cámara,** aunque nadie recargue delante de su cara. Lo cuenta un animador de Battlefield 3 y Medal of Honor: se rompe la realidad a propósito, nunca por descuido [[P]](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6).
- **Los brazos son actores en un escenario:** que se entienda lo que hacen tapando lo menos posible [[P]](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6). El centro queda libre: ahí mira el jugador [D].
- **Todas las armas, con la misma composición:** abajo a la derecha, el caño hacia el centro. En Medal of Honor usaron una misma guía de pantalla para todas [[P]](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6).
- **El ángulo de los brazos, aparte del ángulo del mundo.** Un proveedor de animaciones propone de 70 a 75 grados para los brazos con 90 a 100 para el mundo [[P]](https://mocaponline.com/blogs/mocap-news/first-person-animation-guide). Así, si el jugador abre su vista, el arma no se estira. Con 75 en lugar de 90 se ve un 30 % más grande; con 60, un 73 % [C].
- **Se revisa en pantalla ancha y en 16:9,** y mirando todo arriba y todo abajo: ahí aparecen el corte del brazo y el hombro vacío [D].
- **Las mangas y los guantes ayudan:** tapan la muñeca, que es lo que peor se deforma, y dicen quién es el personaje. Que no tapen el arma: se mira con la luz del juego [D].

## 3. Que no atraviese las paredes
Son dos arreglos, y con armas largas hace falta el segundo. El ángulo propio de los brazos, solo, no lo resuelve.

1. **Achicarlos hacia la cámara.** Se ven igual y entran en el espacio del jugador. **Tiene un límite:** si se achica mucho, lo más cercano al ojo se corta. Con un corte cercano de 10 cm y escala 0,5 desaparece lo que esté a menos de 20 cm [C]. Quien atiende eso en Unreal sugirió cerca de 0,5 para un fusil; con uno de francotirador otros cuentan que no hay un valor que sirva [[P]](https://forums.unrealengine.com/t/first-person-rendering-feature-clipping-issues/2500287).
2. **Que el arma reaccione.** Se mide la distancia al frente y el arma se levanta, se baja o se pega al cuerpo [D]:
   - se mide con algo del grueso del arma y no con una línea, o el marco de una puerta no cuenta;
   - empieza antes de tocar y vuelve más lento de lo que fue, o tiembla en el borde;
   - **levantada no se puede tirar,** y tiene que verse claro que no se puede. Un arma corta entra donde una larga no: es una razón para llevarla;
   - si está apuntando, primero sale de apuntar.

**La bala sale de la vista y el caño puede estar contra el marco:** se comprueban los dos (`juegos/impacto-de-balas-y-golpes.md` › 1).

## 4. Las capas del movimiento
De abajo para arriba. Cada una se prende y se apaga sola, para poder probarla.

| Capa | Qué dice | Para empezar [D] |
|---|---|---|
| **Pose quieta** | qué arma es y cómo se sostiene | un cuadro, no una animación |
| **Respiración** | está vivo; cansado, más rápido | de 12 a 18 por minuto en calma [[P]](https://mocaponline.com/blogs/mocap-news/first-person-animation-guide) |
| **Paso** | camina, corre, está agachado | atado a la distancia recorrida y no al reloj: si no, las manos caminan solas |
| **Peso al girar** | cuánto pesa el arma | se atrasa, se pasa un poco y se asienta |
| **Peso al frenar, saltar y caer** | que el cuerpo tiene masa | un solo empujón hacia abajo al caer |
| **Pared** | no hay lugar | › 3 |
| **Tiro** | la fuerza | se suma encima de todo |
| **Acción** (recargar, vendarse) | lo que está haciendo | baja las demás, no las apaga |

- **Sumar capas es lo habitual:** Halo 2 tenía un archivo para el paso y otro, de diez cuadros, con el arma y los brazos corridos hacia cada lado, que se sumaba al moverse [[O]](https://learn.microsoft.com/en-us/halo-master-chief-collection/h2/art/animation/animationsfpanims).
- **El peso está en cuánto tarda en acomodarse.** En Arma 3, al mover el arma la mira se corre hacia ese lado y tarda un momento en volver: poco con un arma corta, más con una larga, y más todavía con cansancio o heridas [[O]](https://dev.arma3.com/post/oprep-weapon-inertia). Es la forma más barata de que dos armas se sientan distintas.
- **El error que nadie ve hasta cambiar de PC:** seguir a la mano «un 10 % por cuadro» depende de los cuadros por segundo. A la décima de segundo falta el 73 % del camino a 30 cuadros, el 53 % a 60 y el 22 % a 144 [C]. Se arregla con una cuenta que dice cuánto tarda en llegar a la mitad [[P]](https://theorangeduck.com/page/spring-roll-call); para lo que se pasa y vuelve, un resorte con esa misma cuenta.
- **Poner un tope a cada capa.** Un giro brusco del ratón no puede sacar el arma de la pantalla [D].
- **No todo igual de parejo.** El vaivén de péndulo perfecto parece un metrónomo: que el pie derecho y el izquierdo no sean iguales [D].

**La cámara:**
- **Es un signo de puntuación:** un toque al calzar el cargador, un giro leve con un retroceso fuerte. Si se mueve al apuntar, molesta para acertar; los movimientos que estorban se guardan para cuando igual no se puede apuntar, como recargar, golpear o correr [[P]](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6).
- **El vaivén del arma y el de la cabeza marean a mucha gente.** La guía de Xbox pide evitarlos si no son centrales, o dejar bajarlos o apagarlos, y que se pueda elegir el ángulo de visión [[O]](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117). Son dos perillas separadas: cabeza y arma.

## 5. Apuntar
- **Se mueve el arma hasta el ojo, no el ojo hasta el arma.** Cada arma lleva marcados dos puntos, la mira de atrás y la de adelante, y una cuenta pone esa línea en el centro. Cambiar una mira es cambiar un punto, no rehacer la animación [D].
- **Un grado de error son 87 cm a 50 metros;** una décima, 9 [C]. Se mide: se dispara a una pared a 10, 50 y 100 metros y se compara con el centro de la mira.
- **Apuntar es un número de 0 a 1, no un interruptor.** Así se puede cortar a la mitad y volver sin saltos. Para empezar, de 8 a 15 cuadros un arma liviana y hasta 25 una pesada; el vaivén baja entre la mitad y el 80 % [[P]](https://mocaponline.com/blogs/mocap-news/first-person-animation-guide). El artículo no dice a cuántos por segundo; a 60 son de 0,13 a 0,4 segundos.
- **El vaivén que queda mueve la mira y la bala juntas.** Si se mueve la mira y la bala sigue al centro, el jugador aprende a no creerle [D].
- **El movimiento entra en curva,** con un gesto chico de la culata que se apoya al final. En línea recta parece un menú que se desliza [D].
- **Lo que hay cerca del ojo se corta o tapa.** Con miras metálicas, el arma un poco más lejos que en la realidad; se desenfoca apenas, y con opción de apagarlo [D].
- **Que se pueda tirar mientras sube el arma,** con peor puntería. Esperar a que termine se siente como un botón que no anduvo [D].

## 6. Recargar
**Dice cuánto pesa y quién la usa.** Los tiempos de recargar, apuntar y cambiar de arma son lo que cuenta el peso; alguien entrenado lo hace de corrido y alguien que no, torpe [[P]](https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6). De verdad, un cambio apurado baja de los tres segundos [[P]](https://en.wikipedia.org/wiki/Speed_reload).

### Por etapas
| Etapa | Qué se ve | Qué cambia en el juego | Si se corta acá |
|---|---|---|---|
| 1. Bajar o girar el arma | se ve por dónde entra | nada | vuelve como estaba |
| 2. Sacar el cargador | la mano lo toma y sale | **el arma queda solo con la bala de adentro, si la había** | queda sin cargador, y se ve |
| 3. Traer el nuevo | sale de la ropa, con su ruido | la mano lo tiene | se guarda |
| 4. Calzarlo | entra, frena y hace clic | **recién acá suma las balas** | ya está cargada |
| 5. Accionar el cerrojo | solo si estaba vacía | pasa una bala adelante | falta accionarlo: al volver, se hace solo eso |
| 6. Volver a sostener | la mano vuelve a su lugar | nada | se puede tirar desde el principio de esta etapa |

- **La cuenta cambia en el cuadro en que se ve,** no al empezar ni al terminar. Antes regala balas; después, la recarga se siente lenta y cortarla enoja [B].
- **Que recuerde en qué etapa quedó.** Insurgency: Sandstorm parte la recarga: con el cargador afuera se puede cambiar de arma, retomar después o usar la bala que quedó [[P]](https://pcgamesn.com/insurgency-sandstorm/insurgency-sandstorm-reloading).
- **Dos recargas como mínimo:** con balas y vacía [[P]](https://mocaponline.com/blogs/mocap-news/first-person-animation-guide). La vacía suma accionar el arma, porque no queda bala adelante [[P]](https://en.wikipedia.org/wiki/Speed_reload). Una tercera, a elegir con el usuario: tirar el cargador, más rápido, o guardarlo, más lento y sin perder balas [[P]](https://en.wikipedia.org/wiki/Tactical_reload).
- **De a una** (escopeta de tubo, cerrojo sin peine, revólver): entrada, una vuelta que se repite por bala, y salida [B]. Cada vuelta suma una y ahí se puede cortar y tirar. Dos o tres vueltas distintas, o parece un disco rayado [D].
- **Con cerrojo o palanca, cada tiro es una recarga chica.** No perder la mira al accionarlo, o el jugador se pierde lo que pasó [D].

### Que se crea
- **El arma manda y las manos la siguen,** animada primero sin los brazos. Un animador que lo hizo así cuenta el resto: ensayar con una de juguete, al menos cinco poses antes de los detalles, el cargador que entra apretando despacio y de golpe cede, el arma que se asienta como una pelota que rebota cada vez menos, y nada de sacudidas [[P]](https://80.lv/articles/002mrs-004adk-studying-realistic-fps-animation-in-maya-toolbag).
- **El contacto se mira de cerca.** Un dedo que atraviesa el cargador se nota enseguida en primera persona [[P]](https://forums.unrealengine.com/t/question-about-best-practices-for-reload-animations-on-weapons/2833388).
- **El dedo no está en el gatillo** si no va a tirar: es un detalle barato que da oficio [D].
- **La mano libre también cuenta.** Mientras una trabaja, la otra sostiene el peso: el arma cae un poco cuando se suelta una [D].
- **El cargador que se va tiene que ser el que se ve:** vacío, vacío; con balas, con balas. Y nunca dos a la vez, uno puesto y otro en la mano, al cambiar de dueño [D].

## 7. Las manos cuando no tiran
- **Correr:** el arma baja o cruza el pecho. Al frenar, vuelve en menos de lo que tarda el jugador en querer tirar [D].
- **Sacar y guardar:** guardar puede ser más corto que sacar. Si el jugador cambia de idea en el medio, se corta [D].
- **Lo que normalmente es un número, en la mano.** 4A Games cuenta que en Metro pasaron la información a objetos del mundo, como el reloj o las balas que se ven en el cargador [[P]](https://www.escapistmagazine.com/4a-games-talks-future-of-metro-series-importance-of-immersive-design/). Mirar el cargador, el mapa, la linterna, vendarse: cada una dura, se puede cortar y deja vulnerable. Con opción de texto para quien no llega a leerlo [D].
- **Tocar el mundo:** una puerta, una perilla, una escalera. La mano llega a **la perilla de verdad** con el ajuste de la mano (`juegos/esqueletos-y-animaciones.md` › 10); si está a más de un brazo, el jugador se acerca o la mano no aparece. Una mano que gira en el aire es peor que ninguna [D].
- **Frío, miedo, herida y cansancio** se cuentan con el temblor, el agarre y la respiración, con la misma animación de siempre más una capa. Que no roben el control más de lo que se entiende [D].
- **Manos vacías, un estado como cualquier otro:** abajo, casi fuera de la vista [D].

### Lo que hace falta por arma
El juego de Halo 2, como lista de control: quieto, al menos uno; paso; corrimientos; tiro; recarga; sacar; guardar; golpe; granada [[O]](https://learn.microsoft.com/en-us/halo-master-chief-collection/h2/art/animation/animationsfpanims). Para uno realista se suman recarga vacía, mirar el cargador y accionar el cerrojo; el arma contra la pared, apuntar y el peso salen de cuentas, no de animaciones [D]. **Antes de prometer doce armas, multiplicar:** Road to Vostok tiene más de 120 archivos de animación de armas [[P]](https://80.lv/articles/blender-made-weapon-animations-that-look-incredibly-lifelike).

**Una hoja de datos por arma** [D]: largo, peso, puntos (palmas, mira de atrás y de adelante, boca, vaina), poses, tiempos, tipo de recarga, cuánto tarda en asentarse. Sumar un arma es sumar una hoja, y una prueba puede comprobar que no le falte nada.

## 8. Realista, justo o cómodo
Para decidirlo con el usuario, de a una fila. La del medio es lo que esta guía recomienda para un juego realista [D].

| | De verdad | Recomendado | Arcade |
|---|---|---|---|
| Recarga | unos tres segundos con práctica, y se falla | tiempos creíbles, siempre sale bien | uno o dos segundos |
| Balas que quedan en el cargador | se guardan contadas | se guardan contadas | vuelven solas a la bolsa |
| Saber cuántas quedan | no se sabe | se mira el cargador | número en pantalla |
| Vaivén al apuntar | mucho, cansado más | se nota y se controla | nada |
| Arma larga adentro | estorba | se levanta | da igual |
| Trabas | pueden pasar | solo con el arma descuidada, y avisando antes | nunca |
| Cortar una acción | cuesta | por etapas | siempre, al instante |

## 9. Unreal 5
Documentación de la 5.9.

| Para | Se usa | A tener en cuenta |
|---|---|---|
| Ángulo propio y no atravesar | **First Person Rendering:** en la cámara, First Person Field of View y First Person Scale; en brazos y arma, First Person Primitive Type en First Person [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering) | achicar solo lo necesario para que entren en el jugador. No sirve para pelo de hebras |
| La sombra y el reflejo propios | un cuerpo marcado como **World Space Representation**: su dueño no lo ve [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering) | los brazos solos no dan sombra al mundo. Pide sombras virtuales o por rayos, **Allow Static Lighting** apagado, y no anda en el modo Forward ni en celular |
| La sombra del arma sobre la mano | `r.FirstPerson.SelfShadow 1` [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering) | solo con lo que está en pantalla; muchas luces encimadas cuestan |
| Las etapas de la recarga | **Animation Montage** con secciones, que se saltean o repiten desde el código [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-montage-in-unreal-engine) | brazos y arma, con el mismo largo y arrancados juntos [D] |
| El cuadro en que entran las balas | **Notify** en **Branching Point**: el otro modo, Queued, es más barato y menos exacto [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) | el estado lo guarda el juego, no la animación: cortada, su aviso no llega [D] |
| La mano sobre el arma o la perilla | **Two Bone IK**, con su punto para el codo [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-two-bone-ik-in-unreal-engine) | estirar el brazo, apagado: se ve de goma [D]. Va después de las capas, o la mano se despega |

- **El arma, con su propio hueso y no colgada de una mano:** un paquete comercial la mueve así, y resuelve la mira con dos modos, uno que la alinea y otro que respeta la animación, para apuntar mientras se recarga [[P]](https://kinemation.gitbook.io/fps-animation-pack-unreal/animations/character).
- **Una luz pegada al arma** no se corre con el ángulo propio de los brazos: puede quedar corrida [B]. Mirar la linterna y el fogonazo.

## 10. Godot: qué cambia
- **Ángulo propio y no atravesar** van en el material: `use_fov_override` con `fov_override`, y `use_z_clip_scale` con `z_clip_scale`. Con escalas bajas se rompen las sombras de contacto (SSAO) y los reflejos de pantalla (SSR): dejarla cerca de 1 [[O]](https://docs.godotengine.org/en/4.8/classes/class_basematerial3d.html). Por eso acá el arma que se levanta pesa todavía más [D]. Van en **todos** los materiales de brazos y arma: el que falta queda corrido.
- **La mano que llega:** `TwoBoneIK3D`, que pide un punto para el codo [[O]](https://docs.godotengine.org/en/stable/classes/class_twoboneik3d.html).
- **Sombra propia:** un cuerpo aparte que solo da sombra (`Shadows Only`) [D].

## 11. Cómo se prueba
**La sala de manos,** con el arma más corta y la más larga: una pared, un marco de puerta, un techo bajo, una perilla, blancos a 10, 50 y 100 metros, y una tecla que apaga cada capa.

**Lo que comprueba la IA sola,** en las pruebas del juego (`juegos/pruebas-de-un-juego.md`):
- **mira y bala:** el centro de la mira y el impacto coinciden en las tres distancias, quieto y con vaivén;
- **contacto:** la palma y su punto del arma no se separan más de medio centímetro, en todos los cuadros de cada animación;
- **codos:** ningún brazo estirado al máximo ni doblado para el otro lado;
- **balas:** se corta la recarga en cada etapa, con cada arma, y las balas del arma más las de la bolsa siempre suman lo mismo;
- **nada trabado:** mil acciones al azar (recargar, cambiar, correr, golpear, abrir) y al final las manos vuelven a su lugar y se puede tirar;
- **mismos segundos a 30, 60 y 144 cuadros,** en apuntar, asentarse y recargar;
- **paredes:** con cada arma contra la pared, el marco y el techo, el caño no pasa al otro lado y no se tira a través.

**Lo que la IA mira en imágenes:** una captura de cada pose con vista de 70, 90 y 110 grados, en 16:9 y ancha, mirando arriba y abajo; y la recarga en una tira de cuadros con `juegos/impacto-de-balas-y-golpes/cuadros.py` (la orden `tira`, con `--en` y `--despues` para que entre toda). Se busca: dedos adentro del metal, manos en el aire, saltos entre dos cuadros, brazo cortado, el centro tapado.

**Lo que solo dice el usuario jugando:** si pesa, si responde, si marea, si la recarga aburre a la vigésima, si las manos parecen suyas. Con dos versiones y una sola cosa distinta: «¿cuál pesa más?», «¿cuál te obedece?», «¿cuántas balas te quedan?». Y al menos media hora seguida: el mareo no aparece en un minuto [D].

## Los errores que salen caros
| Error | Cuándo se descubre | Cuándo se evitaba |
|---|---|---|
| Hacer cinco armas antes de terminar una | al arreglar lo mismo cinco veces | paso 2 |
| Una animación por combinación, en lugar de capas | al sumar «caminar mientras apunta recargando» | paso 4 |
| Suavizar por cuadro y no por tiempo | en la PC de otro | paso 4 |
| La mira animada a mano | al cambiar la primera mira | paso 5 |
| Las balas atadas al final de la animación | cuando alguien corta la recarga | paso 7 |
| Probar las paredes solo con la pistola | con el primer fusil | paso 3 |
| Mover la cabeza para dar vida | cuando el usuario se marea | paso 4 |

## Lo que no se encontró
- Los números de un estudio para el peso, el vaivén o los tiempos de apuntar: los que hay son de un proveedor de animaciones y de esta guía.
- Cómo hicieron Metro, Tarkov, Hunt: Showdown o Ready or Not el arma contra la pared, contado por sus autores.
- Las charlas de animadores de Overwatch y de Medal of Honor están en video y no se vieron: de la segunda se leyó el resumen que publicó otro estudio.
- Una solución oficial en Unreal para un arma muy larga pegada a una pared.

## Dónde buscar más
- El resumen de la charla sobre animar en primera persona: https://www.wolfire.com/blog/2013/04/GDC13-Summary-Animation-Bootcamp-Part-5-6
- Brazos y armas en Unreal: https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering
- Movimientos que no dependen de los cuadros por segundo: https://theorangeduck.com/page/spring-roll-call
