# Animar agarres y armas en un videojuego

**Resumen:** cómo se animan las manos y lo que sostienen en cualquier juego: cómo es una mano, formas de agarrar, quién manda entre la mano y el objeto, que no flote ni atraviese, a mano, capturado o por reglas, primera y tercera persona, 2D y realidad virtual, sacar, apuntar, disparar y recargar un arma, armas blancas, arcos y herramientas, piezas sueltas, avisos al juego y al sonido y qué sale mal. Antes de decidir cómo se ven las manos, y cuando un agarre se ve falso o una acción no se puede cortar. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** antes de decidir si las manos se ven y cómo, al sumar el primer objeto que se agarra o la primera arma de cualquier tipo, y cuando un agarre se ve falso, una mano atraviesa algo o una acción deja trabado al jugador.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. «El equipo cuenta» es algo dicho por quienes hicieron el juego; «la prensa cuenta», por un medio; **deducción:** es nuestro, sin fuente. La materia de la que cuelga esta página es [La animación](juegos/animacion.md). Los pasos para armar manos y armas en primera persona con un motor, en [Manos y armas](juegos/manos-y-armas.md); huesos, piel y agarres guardados, en [Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md).

## En corto
- **Una mano tiene muchísimas posiciones posibles;** un juego elige unas pocas que se entiendan.
- **Primero se decide qué se ve:** manos y brazos, manos solas, solo el objeto o nada. De eso sale cuánto hay que animar.
- **El contacto es lo que se cree o no:** dedos donde toca el objeto, ni en el aire ni adentro.
- **Basta que se vea bien desde donde se mira.** Desde otro lado puede estar roto.
- **Un arma es una lista de acciones** (sacar, guardar, apuntar, disparar, recargar, revisar), y cada una tiene que poder cortarse de alguna manera.
- **El juego manda sobre las reglas; la animación avisa** el momento en que pasa cada cosa.
- **Dos palabras de toda la página:** un **cuadro** es cada una de las imágenes que se muestran, decenas por segundo; una **mezcla** es el paso gradual de una animación a otra, o dos a la vez.

## La mano por dentro
Una mano tiene [27 huesos](https://en.wikipedia.org/wiki/Hand): los de la muñeca, los de la palma y los de los dedos. Quitando las articulaciones de la base de la palma, quedan [15, con más de 20 formas independientes de moverse](https://www.eng.yale.edu/grablab/pubs/Feix_THMS2016.pdf) (**grados de libertad**: cada una es un número que alguien o algo tiene que decidir). Por eso animar dedos a mano es lento.

| Movimiento | Qué es | Se nota en |
|---|---|---|
| **Doblar y estirar** (*flexion*, *extension*) | Los dedos se cierran hacia la palma o se abren | El puño, el gatillo |
| **Separar y juntar** (*abduction*, *adduction*) | Los dedos se abren en abanico | Apoyar la palma abierta |
| **Oponer** (*opposition*) | La yema del pulgar mira a la de otro dedo | Toda pinza. John y Prudence Napier, pioneros del estudio de la mano, lo definen así; para lograrlo el pulgar [gira desde su base](https://en.wikipedia.org/wiki/Thumb) |
| **Muñeca y antebrazo** | La mano se inclina; el antebrazo la da vuelta | Casi cualquier agarre |

**Deducción:** la mano no se anima sola. El codo y el hombro dicen de dónde viene, y un antebrazo que no gira se nota ([cómo se arman esos huesos](juegos/esqueletos-y-animaciones.md)).

## Las formas de agarrar
Napier separó en 1956 el agarre **de fuerza** (la mano envuelve: un martillo) del **de precisión** (con las puntas: una aguja), [como lo recoge esta revisión](https://www.eng.yale.edu/grablab/pubs/Feix_THMS2016.pdf). Una clasificación posterior reunió las anteriores en [33 agarres de una mano, quietos](https://www.eng.yale.edu/grablab/pubs/Feix_THMS2016.pdf), y conservó una clase intermedia que otros habían sumado. También mira **contra qué aprieta** la mano:

| Se aprieta con | Ejemplo (deducción) |
|---|---|
| Yema contra yema | Una aguja, una moneda |
| La palma contra los dedos | El mango de una espada |
| El costado de un dedo contra el pulgar | Una tarjeta, una llave en la cerradura |

Esa lista deja fuera las dos manos a la vez, el objeto que se mueve dentro de los dedos y la mano plana que sostiene una bandeja: un juego los necesita igual.

**Deducción:** para empezar alcanzan unas pocas poses (puño en un mango, pinza, mano abierta, sostener desde abajo, apretar un botón) y una pose propia para los objetos que se miran de cerca. Meta aconseja para realidad virtual que la pose se adapte al [tamaño y al «peso virtual»](https://developers.meta.com/horizon/design/grab_bp/) del objeto, y que no se dé por hecho que todos los dedos se cierran siempre.

## Los dedos y el objeto: quién manda
| Manda | Cómo es | Conviene cuando (deducción) |
|---|---|---|
| **El objeto** | El objeto dice dónde y cómo se lo toma; la mano va | Muchos objetos y pocas manos |
| **La mano** | El objeto se pega a la mano y la sigue | Personajes de cuerpo entero, objetos parecidos entre sí |
| **La física** | Dedos y objeto se empujan; nada queda clavado | El objeto tiene que pesar y chocar |
| **Nadie: se esconde** | La mano desaparece o el juego hace el gesto | La mano estorba o nunca quedaría bien |

- **Con física, pero con poses dibujadas.** El equipo de *Boneworks* contó que usa [poses de mano preparadas de antemano que dejan girar un poco al objeto](https://uploadvr.com/boneworks-feels-like-the-first-next-generation-vr-game/): el agarre no es rígido y cede si una fuerza de afuera gana.
- **Esconder la mano.** Owlchemy Labs, de *Job Simulator*, la hace desaparecer mientras se sostiene algo, y [el objeto pasa a sentirse como la mano](https://owlchemylabs.com/tomatopresence) («presencia de tomate», por el primer objeto de su demostración).
- **El objeto con animación propia.** En *God of War* (2018), contó un diseñador, el hacha vuelve en curva y girando, y [recién en el último segundo se acomoda para entrar en la mano](https://www.gamedeveloper.com/design/recalling-the-leviathan-axe): acomodarla durante todo el vuelo se veía desordenado.
- Para un arma en primera persona, la elección y sus costos están en [Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md).

## Que no floten ni atraviesen
| Problema | Salida | Ejemplo |
|---|---|---|
| La mano queda en el aire o adentro | **Cinemática inversa** (IK): se dice dónde va la mano y se calcula el brazo | En [Manos y armas](juegos/manos-y-armas.md) |
| Cada objeto tiene otra forma | Una pose guardada por objeto | [Poses de agarre](https://developers.meta.com/horizon/design/grab_bp/) para que la mano coincida con la forma |
| Solo se mira desde un lugar | Hacer trampa fuera de la vista | *Overwatch*, según la prensa que cubrió la charla: visto desde afuera, [una mano de Reinhardt atraviesa la otra y el brazo de Winston nunca toca el piso](https://www.invenglobal.com/articles/1187/how-overwatchs-first-person-animation-breathed-life-into-heroes) |
| No se sabe dónde está el brazo del jugador | No dibujarlo | *Half-Life: Alyx*: [brazos invisibles que solo sirven para la física](https://www.gameinformer.com/interview/2020/03/23/valve-talks-half-life-alyx-and-why-arms-dont-work-in-vr), porque no lograban que quedaran bien en todas las personas |
| La pared, el marco, la pantalla | Levantar o achicar el arma | [Manos y armas](juegos/manos-y-armas.md) › 3 |

## A mano, capturado o por reglas
| De dónde sale | Sirve para | Ejemplo |
|---|---|---|
| **A mano, pose por pose** | Exagerar y marcar el ritmo | *Call of Duty: Modern Warfare* (2019): según la prensa, recargas y apuntado casi o del todo sin **captura de movimiento** (grabar a una persona), [hechos a mano](https://gamesradar.com/call-of-duty-modern-warfare-animation-director-details-the-reboots-slick-gun-animations), con libertad para el ritmo |
| **Dibujado cuadro por cuadro** | Estilo marcado en 2D | *Metal Slug*: su artista cuenta que un programador le pedía [dejar de dibujar animaciones largas porque el juego se ponía lento](https://automaton-media.com/en/news/metal-slug-artist-akio-says-his-elaborate-pixel-animations-made-his-programmers-want-to-rip-their-hair-out-but-it-was-so-worth-it/) |
| **Fotografiado** | Objetos con volumen sin modelar en 3D | *Doom* (1993), según Wikipedia: las armas eran [juguetes, y el brazo que las sostiene, el de Kevin Cloud](https://en.wikipedia.org/wiki/Development_of_Doom), uno de sus artistas |
| **3D pasado a 2D** | Cambiar rápido | *Dead Cells*: [3D dibujado como píxeles](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive) (› Armas blancas) |
| **Por reglas** (*procedural*: el programa lo calcula) | Lo que depende de dónde y cuándo | El hacha de *God of War* [se sacude por código 0,1 segundos](https://www.gamedeveloper.com/design/recalling-the-leviathan-axe) antes de salir de donde quedó clavada |
| **Capturado del jugador** | Realidad virtual: la mano es la suya | *Half-Life: Alyx* (abajo) |

**Deducción:** la captura de movimiento da brazos creíbles pero pide retoque en los dedos; lo general, en [La animación](juegos/animacion.md) › De dónde sale el movimiento.

## Según cómo se mira
| Vista | Qué manda | Ejemplo |
|---|---|---|
| **Primera persona** | Las manos ocupan la pantalla: cuentan quién es uno sin tapar el blanco | *Overwatch* (abajo) |
| **Tercera persona** | El cuerpo entero, con las manos ocupadas o libres | *GTA 6*: su director de animación contó que hicieron [tres versiones de cada interacción con un objeto](https://www.pcgamer.com/games/grand-theft-auto/grand-theft-auto-6-took-so-long-to-make-partly-because-of-all-the-different-ways-jason-and-lucia-can-hold-stuff-it-was-a-massive-pain/) (dos manos libres, solo la derecha, solo la izquierda) y que así la lógica del juego quedó más simple |
| **2D** | La silueta. La mano puede ser un par de píxeles, o flotar sin brazo | *Rayman*: manos, pies y cabeza sueltos. Al pasarlo a 3D, su director de animación dijo que [no tener hombros ni codos obliga a buscar otra forma de actuar](https://www.creativebloq.com/features/rayman-has-no-knees-elbows-or-shoulders-so-ubisofts-animators-had-to-get-creative) |
| **Realidad virtual** | La mano es la del jugador: no se puede mover sola sin que moleste | *Alyx* mezcla [dedos seguidos y animación puesta](https://uploadvr.com/importance-believable-vr-hands-presence/) (contado en [La animación](juegos/animacion.md) › Las manos) |

- **Cambiar de arma sin redibujar, en 2D por piezas:** el programa Spine deja [usar las mismas animaciones con otros dibujos colgados](https://esotericsoftware.com/spine-skins).
- **Sin armas, con una mano torpe a propósito:** en *Surgeon Simulator* el ratón mueve la mano y [cinco teclas cierran los dedos](https://gamedeveloper.com/business/the-blissfully-awkward-controls-of-i-surgeon-simulator-2013-i-); el equipo probó controles más comunes y no le parecían bien. En PlayStation 4 los juntaron en [dos botones y la inclinación del mando](https://blog.playstation.com/2014/06/10/surgeon-simulator-coming-to-ps4/).
- **Seguir las manos sin mandos** falla cuando una [tapa a la otra o sale de la vista de las cámaras](https://developers.meta.com/horizon/design/hands-limitations-mitigations/): hay que decidir qué pasa con lo que se sostenía.

## Un arma y sus manos
Qué tiene que lograr cada acción y qué decidir es **deducción**, salvo lo que lleva enlace.

| Acción | Qué tiene que lograr | Qué decidir |
|---|---|---|
| **Sacar** | Que se sepa qué arma es | Cuánto tarda en poder usarse |
| **Guardar** | Dejar las manos libres | Si se corta al cambiar de idea |
| **Quieta** | Que se vea viva | Variantes. El director de animación de *Modern Warfare* llama [«quieto activo»](https://blog.activision.com/call-of-duty/2019-07/Modern-Warfare-Initial-Intel-Detailing-Advancements-in-Animation-and-Authenticity) a movimientos cortos de músculo en lugar de un balanceo |
| **Apuntar** | Que la mira y el tiro coincidan | Si se puede recargar apuntando: ese juego lo sumó y [necesitó animaciones nuevas](https://gamesradar.com/call-of-duty-modern-warfare-animation-director-details-the-reboots-slick-gun-animations) |
| **Disparar** | Fuerza | En *Halo 2* la de primera persona [comparte el tiempo con la de tercera](https://learn.microsoft.com/en-us/halo-master-chief-collection/h2/art/animation/animationsfpanims) |
| **Recargar** | Que se entienda qué falta | Con bala o vacía (suelen ser dos animaciones) y qué pasa si se corta |
| **Revisar** (mirar el arma) | Carácter, información | Que ceda enseguida ante cualquier orden (deducción) |

**Lo que cuesta.** Un animador de *Call of Duty* contó que [el 75 % o más del tiempo de animar un arma se iba en las recargas](https://www.pcgamer.com/informative-infinity-ward-animator-talks-fps-design-animations), y que antes de animar el arma pasa por quien la modela y quien le pone huesos. En *Halo 2* la lista base de un arma son unos [quince archivos](https://learn.microsoft.com/en-us/halo-master-chief-collection/h2/art/animation/animationsfpanims), con dos recargas (llena y vacía; la documentación anota que la vacía reusa la animación de la llena).

### Qué compone una recarga y por qué se cambia
El tiempo es la suma de lo que se ve (bajar el arma, sacar, traer, poner, accionar el cerrojo si quedó vacía, volver a sostener) y (**deducción**) lo importante no es la suma sino **en qué momento cuentan las balas** y **desde cuándo se puede hacer otra cosa**. Las etapas, en [Manos y armas](juegos/manos-y-armas.md) › 6; los segundos, en [Tiempos de recarga](juegos/tiempos-de-recarga.md). Por qué se alejan de la realidad:

| Motivo | Caso |
|---|---|
| Que no tape la vista | En *Overwatch*, Soldier: 76 [pasó a recargar con la otra mano](https://www.invenglobal.com/articles/1187/how-overwatchs-first-person-animation-breathed-life-into-heroes) porque la primera versión le tapaba la pantalla (prensa) |
| Que diga quién es | En el mismo juego, D.Va gira la pistola y tira el cargador; Roadhog mete un puñado de chatarra en el arma |
| Lucirse sin frenar | En *Modern Warfare*, contó su director de animación, la jefatura pedía [la recarga más rápida posible y él defendió el adorno](https://gamesradar.com/call-of-duty-modern-warfare-animation-director-details-the-reboots-slick-gun-animations) |
| Que no sea aburrida | El animador de *Call of Duty* prefiere no hacer lo táctico al pie de la letra porque [queda plano](https://www.pcgamer.com/informative-infinity-ward-animator-talks-fps-design-animations) |
| Que sea tensión | *Enter the Gungeon* (2D, desde arriba) probó la recarga automática y [volvió a la manual](https://www.gamedeveloper.com/design/q-a-the-guns-and-dungeons-of-i-enter-the-gungeon-i-); la recarga con un segundo toque a tiempo la dejó como objeto opcional |
| Que se haga con las manos | En *Alyx* recargar es un gesto y el equipo dijo que [costó muchas pruebas; bajo presión es otra cosa](https://www.gameinformer.com/interview/2020/03/23/valve-talks-half-life-alyx-and-why-arms-dont-work-in-vr) |
| Que sea el juego | *Receiver* pide una tecla por paso: llenar el cargador, meterlo, correr la corredera y quitar el seguro. Una nota de prensa calculó [unos 30 segundos](https://www.vice.com/en/article/video-game-guns-get-everything-wrong-038) para empezar |

### Cortar una acción a la mitad
- **Decidirlo al diseñarla,** no después ([Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md) › 9): desde qué cuadro se puede y adónde vuelven las manos.
- *Halo 2* trae, para los dos primeros golpes de una cadena de tres, [un regreso rápido aparte por si se interrumpe](https://learn.microsoft.com/en-us/halo-master-chief-collection/h2/art/animation/animationsfpanims).
- En *God of War* la primera versión de llamar el hacha [dejaba quieto al jugador](https://www.gamedeveloper.com/design/recalling-the-leviathan-axe); la pasaron a una animación **aditiva** (que se suma encima de la que ya corre) para poder moverse, cubrirse o esquivar.
- **Deducción:** cada corte posible es un caso a probar: balas, objeto en la mano y pose.

## Armas blancas, arcos y herramientas
**Cuerpo a cuerpo.** Todo golpe tiene preparación, golpe y vuelta ([sus tiempos](juegos/animacion.md) › El tiempo de una acción).
- El peso se ajusta en cuadros. En *Dead Cells*, contó su equipo, agregar [un cuadro o dos, unas 0,2 segundos](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive), hace sentir pesada un arma, y con 3D dibujado como píxeles probar el cambio lleva de media hora a una hora en lugar de tres o cuatro días de redibujar.
- El golpe se refuerza con lo que no es la mano: en ese juego, un golpe crítico [congela la imagen un cuadro y después va en cámara lenta](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive). Más en [Controles y sensación](juegos/controles-y-sensacion.md).
- Dónde se pone el arma puede ser la orden misma: en *For Honor*, cuenta Ubisoft, [se elige con la palanca derecha el lado donde se la sostiene](https://www.ubisoft.com/en-us/game/for-honor/news-updates/3i9GE9e7XGWHqKQH2wUtZc/for-honor-the-art-of-battle).
- **Deducción:** qué toca el filo lo decide el juego siguiendo el recorrido del arma entre cuadros, no mirando un solo cuadro: un golpe rápido puede saltarse a la víctima. Reglas y daño, en [Combate](juegos/combate.md).

**Arcos.** **Deducción:** tensar dura lo que quiera el jugador: se arma en tres partes (entrar, sostener repitiendo, soltar), y la cuerda y la flecha se mueven aparte, atadas a los dedos hasta el cuadro en que salen. Un caso contado por sus autores: en *Horizon Call of the Mountain*, de realidad virtual, [la vibración cuenta la tensión y el arco se hizo con todos sus mecanismos porque se ve de cerca](https://blog.playstation.com/?p=375472).

**Herramientas y objetos.** Un pico, una linterna o un vaso piden lo mismo que un arma: sacar, usar, guardar y un punto de contacto. *Alyx* reserva la otra mano para [linterna, herramienta o los guantes que atraen objetos](https://uploadvr.com/valve-interview-half-life-alyx/) y el arma principal se usa con una. Y una mano ocupada cambia cómo se hace todo lo demás: en *GTA 6* se abre una puerta [con la cadera si se llevan bebidas](https://www.pcgamer.com/games/grand-theft-auto/grand-theft-auto-6-took-so-long-to-make-partly-because-of-all-the-different-ways-jason-and-lucia-can-hold-stuff-it-was-a-massive-pain/).

## Las partes que se mueven solas
El arma no es un bloque: corredera, cerrojo, tambor, vainas, correa, cadena, cuerda del arco, un llavero.
- *Uncharted 4* mostró [correas de armas animadas](https://www.psu.com/news/25369/Uncharted-4-features-animated-gun-straps-and-jaw-dropping-IK-tech) (prensa, sobre lo que publicó el equipo).
- **Deducción:** lo que tiene un recorrido fijo (la corredera) se anima con el tiro; lo que cuelga se calcula como un péndulo; las vainas son [efectos](juegos/efectos-visuales.md). El arma con sus piezas necesita huesos o partes sueltas ([cómo](juegos/esqueletos-y-animaciones.md)).

## Cómo avisa al juego y al sonido
- En los motores, la animación lleva **marcas** en cuadros precisos (*notifies* en [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine)): aquí sale la vaina, aquí entra el cargador, aquí suena. También hay marcas que duran un tramo, útiles para decir «desde aquí se puede cortar» (deducción).
- **Deducción:** **el juego guarda el estado** (balas, qué hay en la mano); si la animación se corta, la marca no llega.
- **El sonido pegado a la cosa que se mueve:** el hacha de *God of War* [se oye acercarse y su sonido sigue la velocidad del giro](https://www.gamedeveloper.com/design/recalling-the-leviathan-axe), y la vibración es distinta al llamarla, en el vuelo y al agarrarla. Qué hace sonar un arma, en [El sonido](juegos/sonido.md).

## En qué orden se hace (deducción)
1. **Qué se ve y desde dónde** (manos, brazos, solo el objeto). Cambiarlo tarde es rehacer.
2. **Lista de acciones** de cada objeto, con cuáles se cortan y qué marcas llevan.
3. **Poses quietas** del agarre, miradas desde la cámara del juego.
4. **Los tiempos en borrador,** sin dedos, metidos en el juego y jugados.
5. **Contacto y dedos,** y las piezas que se mueven.
6. **Sonido, vibración y efectos,** enganchados a las marcas.
7. **La segunda arma, bien distinta,** para ver qué se repite.

## Qué sale mal
| Falla | Cómo se evita (deducción) |
|---|---|
| Dedos adentro del objeto o en el aire | Pose por objeto; mirar de cerca y los cuadros intermedios de una mezcla |
| El agarre salta al cambiar de animación | Un punto de contacto igual en todas, o IK al final |
| Las manos tapan lo que hay que ver | Probar en la pantalla real, con el arma más grande |
| El objeto pasa de una mano a otra en el aire | Cambiar de dueño cuando las dos posiciones coinciden ([cómo](juegos/esqueletos-y-animaciones.md)) |
| Balas que aparecen o se pierden al cortar | La cuenta cambia en una marca, y el juego la guarda |
| Las manos quedan trabadas | Toda acción tiene una salida hacia la pose quieta |
| En realidad virtual, la mano no hace lo que hace la mía | No moverla sola; esconderla si no se puede |
| En 2D, el arma girada se ve rota | Dibujar algunos ángulos o girar a más resolución |

## Cómo se comprueba
Es **deducción**, salvo lo que lleva enlace.

- **Jugar cortando cada acción** en cada tramo, con cada arma y objeto.
- **Cámara lenta y desde afuera,** aunque el jugador nunca lo vea: así se sabe qué es trampa y qué es error.
- **Alguien de fuera:** ¿qué está haciendo la mano?, ¿cuánto pesa?, ¿ya puedes disparar?
- **Automático:** comparar, cuadro por cuadro, dónde queda cada articulación antes y después de un cambio, para cada combinación de mezclas e IK; Creative Assembly describió [pruebas así para su sistema de animación](https://diglib.eg.org/bitstreams/cab00a91-2823-4dab-b7dd-e1022e9d2ddb/download) para no depender solo de mirar. Que existan las marcas y que las balas siempre cierren también se prueba solo.
- **En las dos manos y con una:** *Alyx* sumó un [modo para jugar con una mano](https://uploadvr.com/valve-interview-half-life-alyx/).

## En qué no están de acuerdo
- **Brazos sí o no en realidad virtual.** Valve [no los dibuja](https://www.gameinformer.com/interview/2020/03/23/valve-talks-half-life-alyx-and-why-arms-dont-work-in-vr) porque, dicen, al jugar no se nota y mal puestos sí; el equipo de *Boneworks* apuesta al [cuerpo entero con física](https://gamedeveloper.com/design/how-classical-game-mechanics-and-physics-converge-in-vr-hit-i-boneworks-i-).
- **Cuánto adorno en una recarga.** Dentro de un mismo equipo, velocidad contra lucimiento (› Qué compone una recarga).
- **¿Ver la mano al agarrar?** *Job Simulator* la esconde; *Boneworks* la muestra y la ajusta. **Deducción:** depende de si el juego trata de manipular cosas o de lo que se hace con ellas.

## Lo que no se sabe
- No se vio en video ninguna charla: la de *Overwatch* se conoce por su [descripción](https://www.gdcvault.com/play/1024319/) (pregunta si se puede recargar un revólver en 45 cuadros) y por la prensa.
- No apareció quién publicara tiempos de golpes comparables entre juegos; los de recarga, reunidos de varias fuentes, están en [Tiempos de recarga](juegos/tiempos-de-recarga.md).
- Casi no apareció nada de celular, ni de cómo anima manos un equipo de 2D con armas; de arcos, poco contado por quien los hizo.
- Con una sola fuente: casi todos los datos de cada juego.

## Temas que faltan
- **Interactuar con el lugar:** casos: una puerta, una palanca, una escalera.
- **Agarrar en realidad virtual:** casos: a distancia, con dos manos, sin mandos.
- **Golpes cuerpo a cuerpo:** casos: cuadros de una espada en varios juegos, el recorrido que hace daño.
- **Arcos y armas que se cargan:** casos: tensar, sostener, soltar.
- **Armas en 2D:** casos: girar un dibujo, cambiar de arma sin redibujar.
- **Manos ocupadas:** casos: llevar dos cosas, pasar un objeto a otra persona.

## Dónde buscar más
- Los agarres de la mano, ordenados y comparados: https://www.eng.yale.edu/grablab/pubs/Feix_THMS2016.pdf
- Cómo se construyó el hacha de *God of War*, por uno de sus diseñadores: https://www.gamedeveloper.com/design/recalling-the-leviathan-axe
- Las manos en realidad virtual, según quienes hicieron *Alyx*: https://uploadvr.com/importance-believable-vr-hands-presence/
