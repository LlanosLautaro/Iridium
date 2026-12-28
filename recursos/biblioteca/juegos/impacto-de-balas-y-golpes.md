# Que un tiro o un golpe se sienta al pegar

**Resumen:** que un tiro o un golpe se sienta al pegar en un juego realista: qué pasa en cada instante, la bala contra cada material y contra una persona, recibir el tiro, cuchillo y hacha, qué es real y qué conviene exagerar, qué trae Unreal 5 y qué cambia en Godot, y un medidor (`juegos/impacto-de-balas-y-golpes/cuadros.py`) para que la IA mire un tiro cuadro por cuadro. Al hacer las armas y las reacciones, y cuando se sienten flojas. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al hacer las armas, los impactos y las reacciones de un juego realista en primera persona, donde un par de balas matan; y cuando los tiros o los golpes se sienten flojos, falsos o de juguete.
**Fuente:** propia, una investigación (T-371), con el enlace de cada dato al lado, en nuestras palabras. Nada de esto se probó dentro de un motor
**Revisada:** 2026-12-27

Cómo **suena** un golpe o un disparo está en `juegos/sonidos-realistas.md`, y cómo hacer justo un combate donde se muere rápido, en `juegos/sonido-y-tension.md` › Un combate justo donde se muere rápido. Cómo se sostiene, se apunta y se recarga el arma, en `juegos/manos-y-armas.md`. Esto es lo que se ve y lo que pasa en el cuerpo.

## En corto
1. **Lo que más pesa es cómo reacciona lo que recibe el tiro,** no el arma. Se empieza por ahí.
2. **Una bala no empuja a nadie.** La persona se dobla, tropieza o cae por la herida o el susto, nunca vuela hacia atrás.
3. **Todo en el mismo instante:** marca, polvo, reacción y sonido. Una demora sin motivo se siente como un juego roto.
4. **Cada material contesta distinto,** y siempre igual: así el jugador aprende qué lo cubre.
5. **El fogonazo y la cámara, cortos y chicos.** Lo exagerado cansa, marea y tapa si acertaste.
6. **Recibir un tiro tiene que decir tres cosas:** que te dieron, desde dónde y qué tan grave es.

**Cuánto confiar en cada regla:** **[O]** documentación oficial o estudio, leído · **[P]** alguien del oficio o un testimonio, leído · **[B]** solo el resumen del buscador, sin abrir la página · **[C]** cuenta hecha para esta guía · **[D]** deducción, sin fuente: un punto de partida para probar.

## El orden
1. **Una sala de tiro:** una pared de cada material, una persona quieta, una que camina y una que corre. Ahí se prueba todo; en el mapa no se puede comparar.
2. **Dónde pega, bien:** la forma que recibe los tiros tiene que seguir al cuerpo (› 3). Si falla, lo demás es ruido encima de un error.
3. **La reacción de la persona,** con tres zonas: cabeza, torso, pierna.
4. **Dos materiales,** madera y tierra. Después los otros, con el mismo armado.
5. **El arma:** retroceso, fogonazo, casquillo.
6. **Recibir el tiro.** Al final los golpes, que usan casi todo lo anterior.
7. En cada paso, mirarlo cuadro por cuadro (› 9) y dárselo al usuario para jugar.

Empezar por la reacción y no por los efectos es lo que cuenta quien diseñó las armas de The Last of Us Part II: la sensación del arma es «casi toda» reacción al impacto, y sumar efectos sobre una base floja esconde el problema [[P]](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf).

## 1. Qué pasa en cada instante
Los tiempos son para empezar a probar [D], salvo los que llevan su marca.

| Momento | Qué pasa | Para empezar |
|---|---|---|
| **0 ms** | sale el tiro: fogonazo, sonido, el arma empieza a retroceder | todo en el mismo cuadro |
| 0 a 35 ms | el fogonazo y su luz en las manos y la pared | 1 o 2 cuadros a 60 por segundo; nunca dos iguales seguidos |
| 0 a 80 ms | el arma va atrás y arriba; la cámara, mucho menos | sube de golpe |
| según la distancia | llega la bala | a 100 m, 0,14 s un fusil de 715 m/s y 0,28 s una pistola de 360 [C] |
| **el impacto** | marca, polvo y reacción, en el mismo cuadro | el sonido, según la distancia |
| 80 a 350 ms | el arma vuelve a su lugar, sin llegar del todo | más lento de lo que subió |
| 100 a 600 ms | cae el casquillo, queda un hilo de humo | el humo no tapa la mira |
| 1 a 10 s | el polvo se asienta, algo cae, la persona se queja o no | es lo que más convence y lo que más se olvida |

- **El retraso de la máquina cuenta.** En ese juego, a 30 cuadros por segundo, lo que se veía tenía hasta 0,1 segundos de atraso, y un tiro bien apuntado fallaba. Lo resolvieron mirando dónde apuntaba el jugador unos cuadros antes, solo si erraba por poco [[P]](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf). Errar por casi nada se siente peor que errar por mucho.
- **Bala con viaje o tiro instantáneo:** hasta unos 30 metros la diferencia es de 2 a 5 cuadros. Un juego de casas y bosque cerrado puede usar el instantáneo; con distancias largas, la bala que viaja [C].
- **La cámara y la puntería son dos cosas.** El retroceso mueve la puntería, y eso se aprende; la sacudida solo la vista. Mezcladas, el jugador siente que el juego le erra por él [D].
- **Que la bala salga de la vista y no del caño** es lo habitual en primera persona. Hay que comprobar además que el caño no esté contra una pared o un marco, o se tira a través de él [D].

## 2. La bala contra cada cosa
Los rasgos de los materiales frágiles salen del [vocabulario oficial de los peritos](https://www.nist.gov/document/2025-n-0003-standard-terminology-shootingregistry-version-21) [O]; las cantidades y los colores son [D].

| Material | Marca | Lo que salta | ¿La atraviesa? | Rebote |
|---|---|---|---|---|
| **Madera** | agujero chico y claro, astillado a lo largo de la veta; del otro lado, más grande y roto | astillas y un poco de polvo claro | tablas y puertas, sí; un tronco, no | solo muy de costado |
| **Chapa** | agujero con el borde hundido y la pintura saltada; si no pasa, abolladura con brillo | chispas pocas y cortas | la fina, sí | de costado, con un raspón largo |
| **Tierra** | hoyo chico que casi no se ve | **un chorro alto de tierra**: es lo que se ve de lejos | no | poco |
| **Barro o nieve** | hoyo hundido | terrones o polvo blanco, y cae rápido | no | poco |
| **Vidrio de ventana** | agujero, rajas que salen del centro y otras en círculo | trozos grandes, para los dos lados | sí | de costado |
| **Vidrio templado** (autos, puertas) | se deshace entero en pedacitos | una cortina que cae | sí | — |
| **Agua** | ninguna | una columna fina, más alta cuanto más de frente, y anillos | se frena enseguida | **sí, muy de costado** |
| **Piedra, ladrillo, hormigón** | cráter claro con el borde roto | polvo del color de la pared y esquirlas hacia el que tira | no (el ladrillo se gasta) | sí |
| **Yeso, pared liviana** | agujero limpio | polvo blanco que cuelga | sí, varias | poco |
| **Tela, hojas** | un agujero apenas | se sacude, caen hojas | sí, casi sin perder | no |

- **Sale más por donde salió la bala que por donde entró,** y del lado de entrada también salta algo hacia quien tira. En lo frágil, la salida es un cono más ancho [[O]](https://www.nist.gov/document/2025-n-0003-standard-terminology-shootingregistry-version-21). Ponerle el mismo agujero a los dos lados es el error más fácil de ver.
- **Las paredes livianas no cubren.** En una prueba con munición de fusil, las balas comunes pasaron dos placas de yeso y también dos tablas de pino de una pulgada [[P]](https://www.americanrifleman.org/content/the-ar-15-for-home-defense-penetration-tests).
- **Atravesar, con una regla simple.** Hunt: Showdown quita entre 10 y 20 % del daño por capa, las capas se multiplican y el metal cuenta como cuatro [[P]](https://devtrackers.gg/hunt-showdown/p/3123dacc-developer-update-wall-penetration-changes). Con un número por material («cuántas capas vale») alcanza.
- **Que se note si pasó.** En Battlefield V, el tiro que atraviesa hace saltar trozos del lado de quien se cubre; el que no, abolla o raja el lado de quien tira [[P]](https://mp1st.com/news/battlefield-5-bullet-penetration-explained-by-dice-and-why-its-important). Así se aprende sin un cartel.
- **El rebote pasa solo casi al ras.** En madera, yeso, chapa de auto y vidrio, la bala deja de rebotar y entra entre los 5 y los 9 grados [[O]](https://www.aafs.org/sites/default/files/media/documents/AAFS-2018-B99.pdf); en el agua, cerca de los 7 u 8 [[O]](https://www.aafs.org/sites/default/files/media/documents/AAFS-2012-A102.pdf). En una plancha de acero, a 15 grados todavía rebotaba entera [[O]](https://www.aafs.org/sites/default/files/media/documents/AAFS-2016-B165.pdf).
- **Sale más pegada a la superficie en lo duro y más levantada en lo blando** [[O]](https://www.aafs.org/sites/default/files/media/documents/AAFS-2012-A102.pdf). En un parabrisas entró a 5, 10 y 20 grados y salió a 3, 8 y 15 [[O]](https://www.aafs.org/sites/default/files/media/documents/AAFS-2017-B39.pdf). El rebote de espejo, como una bola de billar, es de película. Cada rebote le quita hasta un 35 % de la velocidad [[O]](https://en.wikipedia.org/wiki/Ricochet).
- **Las chispas, con cuentagotas:** en metal y piedra, y pocas. Chispas en la madera o la tierra es lo que más delata a un juego [D].
- **El polvo del color de lo que se rompe.** Un mismo humo gris para todo borra la diferencia entre materiales [D].
- **Variar:** de 3 a 5 marcas por material, giradas y con un poco más o menos de tamaño [D].

## 3. La bala contra una persona

### Lo que pasa de verdad
- **No hay empujón.** El impacto en el cuerpo no es mayor que el retroceso en quien tira [[O]](https://archive.org/details/fbi-handgun-wounding-factors-and-effectiveness). En una persona de 80 kilos, una bala de pistola que se queda adentro suma unos 4 centímetros por segundo; una de fusil, 7; un cartucho de escopeta con una sola bala, 17 [C]. Caminar es unos 140.
- **Casi nadie cae en el acto.** Solo un tiro al cerebro o a la parte alta de la columna apaga el cuerpo al instante; con el corazón destruido todavía quedan de 10 a 15 segundos de acción voluntaria [[O]](https://archive.org/details/fbi-handgun-wounding-factors-and-effectiveness).
- **Muchos caen por la cabeza, no por la herida:** miedo, sorpresa, la idea de cómo «hay que» caer. Y otros ni se enteran, y siguen [[O]](https://archive.org/details/fbi-handgun-wounding-factors-and-effectiveness). La reacción más común es ninguna, dice un cirujano especialista en estas heridas [[P]](https://my.eng.utah.edu/~carrell/pub/shot.html).
- **Lo que se ve es chico:** el efecto de cine es una carga que revienta la ropa, exagerada a propósito [[O]](https://en.wikipedia.org/wiki/Bullet_hit_squib). Un golpecito en la tela, algo de polvo y una mancha que crece en segundos es más creíble y más incómodo [D].

### Cómo llevarlo al juego
«Ninguna reacción» es cierto y en un juego parece que la bala no pegó. Hace falta un punto medio [D]: **siempre se ve algo, chico e inmediato, donde pegó; lo grande depende de la zona y de la suerte.**

| Dónde | En el momento | Después |
|---|---|---|
| **Cabeza** | se apaga y cae sobre su peso, sin volar | nada: el silencio |
| **Cuello, pecho** | se encoge, el paso se corta, una mano va a la herida | sigue unos segundos, cada vez peor; se sienta o cae |
| **Vientre** | se dobla hacia adelante | camina doblado, se cubre |
| **Brazo** | el brazo se va, puede soltar el arma | usa la otra mano, apunta peor |
| **Pierna** | la rodilla cede, tropieza | renguea, se arrastra, se apoya en la pared |
| **De refilón o detrás de algo** | un sobresalto | se cubre, cambia lo que iba a hacer |

- **Tres capas, sumadas** [D]:
  1. **Un sacudón chico con física,** en el hueso que recibió el tiro, en el mismo cuadro. Dura de 0,1 a 0,3 segundos y vuelve solo.
  2. **Una animación según la zona y de dónde vino,** con dos o tres versiones. Entra sin transición: con ella el golpe se siente flotando [[P]](https://gamedeveloper.com/programming/the-role-of-animations-in-hit-effects). La salida sí es lenta.
  3. **Lo que queda:** renguear, taparse, respirar mal, dejar rastro. Es lo que hace creer que era una persona.
- **La muerte: animación que termina en física.** Primero medio segundo de alguien que pierde fuerza, después el cuerpo suelto, con la velocidad que traía. Soltarlo de una parece un muñeco [D]. Quien corre, cae hacia donde corría.
- **El empujón, casi nada.** Se le da a ese hueso, no al cuerpo entero, y con el muñeco suelto el error es todavía más visible. Si hace falta para que se lea, que sea el doble o el triple de lo real, no cincuenta veces [D].
- **Que no siempre sea igual.** Lo que hizo famosas las reacciones de Rockstar es un sistema que las arma en el momento, y por eso ninguna se repite [[O]](https://en.wikipedia.org/wiki/Euphoria_(software)); en Red Dead Redemption 2 los heridos tienen más reacciones y el jinete puede quedar colgado del estribo [[P]](https://wccftech.com/rockstar-euphoria-evolved-rdr2/). Ese sistema dejó de venderse en 2017: hoy se imita sumando las tres capas.
- **La forma que recibe los tiros sigue al cuerpo.** Naughty Dog cambió la caja rígida del torso por varias cápsulas a lo largo de la columna, y partió el muslo en dos porque los tiros a la rodilla se perdían [[P]](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf).
- **El tiro en la pierna, una decisión de juego.** Ahí hace menos daño y frena al instante: abre la opción de escapar o acercarse.
- **Heridas y sangre, a elegir por el usuario** y con una opción para bajarlas. Es de lo primero que hay que preguntar: cambia el tono, la edad recomendada y el trabajo.

## 4. Recibir el tiro
- **Lo que cuentan quienes lo vivieron:** un golpe, como un puñetazo, muchas veces sin dolor; el ardor viene después, y a veces zumban los oídos o el tiempo parece ir lento [[P]](https://www.todayifoundout.com/index.php/2019/04/what-does-being-shot-actually-feel-like/) [[P]](https://my.eng.utah.edu/~carrell/pub/shot.html). Sirve de guion: **primero el golpe y la confusión, después el dolor.**

| Cuándo | Qué recibe el jugador [D] |
|---|---|
| 0 a 100 ms | un golpe seco y grave, la vista se va un poco hacia el lado contrario del tiro, vibra el mando |
| 0,1 a 1 s | los sonidos se apagan un instante, un quejido corto, se ve de qué lado vino |
| 1 a 5 s | respiración, manos que tiemblan, la mano que se mira o se aprieta |
| después | lo que dejó de andar: renguear, apuntar peor, sangrar hasta vendarse |

- **De dónde vino, por tres lados a la vez:** hacia dónde se fue la vista, el sonido del tiro ubicado en el espacio y una marca en el borde de la pantalla. Sin la marca es más realista y deja afuera a quien no oye bien: que se pueda prender [D].
- **Los que fallan también avisan:** el chasquido al pasar, la tierra que salta cerca, la astilla del marco. Con dos balas que matan, es lo único que le da tiempo a reaccionar.
- **Cuánto se mueve la puntería al recibir un tiro es una perilla de dificultad,** no un adorno. PUBG lo separa en dos: lo que corre la mira, que no vuelve solo, y lo que solo sacude la vista. Lo tuvieron muy fuerte, lo bajaron hasta que todas las armas se sentían iguales, y en 2025 probaban devolver las diferencias [[P]](https://pubg.com/en/news/8161). Para empezar: mucha vista, poca mira [D].
- **La pantalla roja y borrosa, poca.** Tapa lo que el jugador necesita para salvarse justo cuando lo necesita [D].
- **Lo que tiene que poder apagarse o bajarse:** la sacudida y el desenfoque [[O]](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) y la vibración, que nunca puede ser el único aviso [[O]](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/110).
- **Los destellos pueden hacer daño.** Más de unos tres por segundo en un quinto de la pantalla es el límite [[O]](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118). Un arma automática tira unos diez por segundo: su fogonazo tiene que ser chico, y su luz en una pieza a oscuras, suave.

## 5. Golpes: cuchillo y hacha
De esto hay menos escrito, y casi nada sobre juegos realistas: lo que no lleva enlace es [D].

- **Los tres tiempos se tienen que leer:** se prepara, pega, vuelve. En primera persona el arma levantada se sale de la vista y no se sabe en qué momento va [B]: que se vean el hombro, el codo o la hoja, y que se oiga el esfuerzo.
- **El arma se frena contra algo.** Es lo que da peso. Los juegos de acción congelan un instante al que pega y al que recibe: no es real, pero simula la resistencia [[P]](https://blog.playstation.com/?p=370399). Un estudio que comparó juegos muy y poco valorados encontró que los peores fallaban en esa pausa, en que el sonido llegara a tiempo o en la cámara [[O]](https://arxiv.org/abs/2208.06155). Un juego de pelea congela de 7 a 10 cuadros; **en uno realista, de 2 a 4 y solo el arma y el brazo**, nunca la cámara ni el mundo.
- **La mano no puede atravesar lo que golpea.** Al tocar, la animación se corta y pasa a otra: clavado, rebote o de largo.

| | Contra una persona | Contra madera |
|---|---|---|
| **Cuchillo** | rápido y callado; poca pausa. La ropa se engancha. El otro se encoge o agarra, y puede tardar en entender | se clava la punta o resbala: es un mal golpe, y tiene que notarse |
| **Hacha** | lenta y pesada; la pausa más larga. El cuerpo acompaña el golpe: acá sí hay empujón, porque pesa y la siguen empujando los brazos | se clava y **cuesta sacarla**: tirón corto, astillas, a favor de la veta entra más |

- **Dónde pega se decide con el recorrido de la hoja,** no con una línea al centro de la pantalla: varias posiciones entre un cuadro y el siguiente, o un golpe rápido pasa de largo.
- **La distancia engaña.** Quien hizo Zeno Clash cuenta que en primera persona golpes que erraban parecían dar [[P]](https://gamedeveloper.com/design/5-tips-for-first-person-face-punching). Una ayuda chica, un paso hacia el blanco cercano, lo arregla.
- **El enemigo avisa más.** En The Last of Us Part II alargaron el gesto previo de los golpes para que se pudieran esquivar [[P]](https://gamedeveloper.com/design/how-naughty-dog-defined-melee-attacks-and-behaviors-in-i-the-last-of-us-part-ii-i-).
- **La cámara, casi quieta.** El equipo de Avowed encontró que sacudirla en primera persona desorientaba, y sacudió los indicadores [B]. Un empujón corto hacia donde va el golpe alcanza.
- **Cansancio y errores:** el quinto hachazo seguido, más lento y más torcido, dice más del peso que cualquier efecto.

## 6. Realista, arcade o ayuda
Para decidirlo con el usuario, de a una fila. La columna del medio es lo que esta guía recomienda para un juego realista [D].

| | De verdad | Recomendado | Arcade |
|---|---|---|---|
| Empujón de la bala | nada | un sacudón en la zona | vuela hacia atrás |
| Reacción | muchas veces ninguna | siempre algo chico | siempre algo grande |
| Saber si acertaste | no siempre se sabe | ropa, sonido y postura | cruz en la mira y número |
| Muerte | segundos, salvo la cabeza | segundos, con el enemigo ya vencido | en el acto |
| Herido | sigue o se entrega | pelea peor, huye, pide | pelea igual hasta morir |
| Pausa al golpear | no existe | 2 a 4 cuadros | 7 a 10 o más |
| Chispas y polvo | poco | un poco más, para que se vea de lejos | en todo |
| Rebotes | impredecibles | se ven y se oyen; casi nunca hieren | nunca, o siempre |

- **Ayuda aunque no sea real:** que el impacto se vea a 100 metros, que la bala sea un poco más gruesa de lo que es, que el tiro errado por nada cuente, que el enemigo avise antes. Nadie las nota si están; todos, si faltan.
- **Un herido que sigue peleando diez segundos es real y puede parecer injusto.** Para que no lo parezca, se tiene que ver que está herido y tirar peor.

## 7. Unreal 5
Documentación de la 5.9.

| Para | Se usa | A tener en cuenta |
|---|---|---|
| Saber qué material es | **Physical Materials** con sus Surface Types, hasta 62 [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/physical-materials-user-guide-for-unreal-engine) | la forma simple y la detallada pueden dar materiales distintos: probar con las dos |
| El polvo y las astillas | **Niagara**, reusando los efectos (pooling) [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-and-best-practices-for-niagara) | cada emisor cuesta aunque tire poco: juntar; límites fijos y no calculados; un Effect Type con tope para todos los impactos |
| La marca | **Decals** [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/decal-materials-in-unreal-engine) | cuesta por la pantalla que ocupa y lo complejo del material: chicas, simples y con un máximo. **Sobre lo que no se mueve** [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/decal-actors-in-unreal-engine); en puertas y personas, probarlo aparte |
| El sacudón en el hueso | prender la física del hueso para abajo, subir su peso y volverlo a cero [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-driven-animation-in-unreal-engine) | **apagarla al terminar.** La malla no puede chocar con su propia cápsula, o sale despedida [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/applying-a-physical-animation-profile-in-unreal-engine) |
| Que la física siga a la animación | **Physical Animation Component**, con un perfil por zona | hay informes de que los tiros dejan de acertar en esos huesos: se evita moviendo la fuerza y no el peso [B]. Probar un segundo tiro en la misma pierna |
| Un control más fino | complemento **Physics Control** | no se pudo leer su guía: mirar si sigue como experimental |
| Vidrios y tablas que se rompen | **Chaos Destruction**, piezas cortadas de antes [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/destruction-overview) | solo lo que importa; lo demás, cambiar por una versión rota. Los trozos se tienen que ir |
| Sacudida y vibración | **Camera Shake** [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/camera-shakes-in-unreal-engine) y **Force Feedback** [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/force-feedback-in-unreal-engine) | Single Instance, para que una ráfaga no las sume |

**Una sola tabla de impactos:** material → marca, efecto, sonido, cuántas capas vale. Sumar un material es sumar una fila, y una prueba puede comprobar que no falte ninguna [D].

**Cuánto cuesta.** Epic no da un número que sirva para cualquier juego: se mide en la PC del usuario, con el peor caso (cuatro tirando a la vez, contra una pared cercana, que llena la pantalla de polvo). Lo que suele pesar, en este orden [D]: el polvo transparente cerca de la cámara, los trozos con física, los cuerpos sueltos a la vez y las marcas encimadas. La línea que busca dónde pegó es de lo más barato. Para empezar: 100 marcas, 3 o 4 cuerpos con física, y los trozos duran unos segundos.

## 8. Godot: qué cambia
- **Marcas:** `Decal`, con desvanecido por distancia; no anda en el modo Compatibility, y en Mobile entran 8 por malla [[O]](https://docs.godotengine.org/en/stable/classes/class_decal.html).
- **Sacudón y muñeco suelto:** `PhysicalBoneSimulator3D`, que puede soltar solo algunos huesos y tiene una influencia para mezclar con la animación [[O]](https://docs.godotengine.org/en/stable/tutorials/physics/ragdoll_system.html). Hay que sacar los huesos chicos, que cuestan y no se ven.
- **El material:** no viene una lista hecha como la de Unreal. Se anota en cada objeto (un grupo o un dato propio) y se lee en el choque [D].
- **Romper cosas:** sin un sistema propio; se cambia por una versión rota hecha de antes [D].

## 9. Cómo se prueba
La IA no siente el juego en movimiento, pero puede mirarlo quieto. El medidor está en `juegos/impacto-de-balas-y-golpes/cuadros.py`: se copia a las herramientas del proyecto y corre en la PC (Python, `numpy`, `pillow` e `imageio-ffmpeg`), con un video de hasta un minuto grabado a 60 cuadros o más.

| Orden | Qué dice |
|---|---|
| `tira VIDEO SALIDA.png` | una imagen con los cuadros de alrededor del tiro y sus milisegundos. Ahí se ve si la marca tarda, si el fogonazo tapa el blanco o si el cuerpo salta |
| `tiempos VIDEO` | cuándo cambia la imagen, cuándo arranca el sonido, cuánto se llevan y cuánto tarda en calmarse |
| `destellos VIDEO` | el segundo con más destellos grandes, y avisa si pasa de tres |

- **Cómo se comprobó:** con cuatro videos hechos a propósito, con tiempos y destellos conocidos; no con una partida de verdad. El de destellos es aproximado: no mira el rojo ni las tramas.
- Se graba en la sala de tiro, quieto: si el jugador camina, la imagen cambia igual.

**Lo que comprueba la IA sola,** en las pruebas del juego (`juegos/pruebas-de-un-juego.md`):
- cada material tiene su fila completa, y un tiro contra cada pared de la sala deja lo suyo;
- lo que tiene que atravesar, atraviesa, y con el daño que corresponde; lo que cubre, cubre;
- veinte tiros por zona del cuerpo: acierta la zona, con la persona quieta, corriendo y agachada, y **otra vez mientras reacciona**;
- ningún cuerpo se mueve más de medio metro por el impacto, ni atraviesa el piso, ni queda temblando;
- la física se apaga, las marcas y los trozos no pasan de su tope, y el juego no se traba en el peor caso;
- el tiro que recibe el jugador avisa el lado correcto desde ocho direcciones.

**Lo que solo dice el usuario jugando:** si pesa, si da miedo, si el arma impone, si le creyó a la persona, si marea, si cansa a la hora, si una muerte le pareció justa.

**Cómo preguntárselo:**
1. Dos o tres versiones en la sala, con una tecla para cambiar, y **una sola cosa distinta** por vez.
2. Preguntas que se contestan sin ser experto: «¿cuál pega más fuerte?», «¿supiste de dónde vino?», «¿le diste o no?».
3. Primero mirar qué hace: si tira de nuevo a alguien ya vencido, no se entendió que cayó.
4. Repetido y en una pelea de verdad. Lo que impresiona una vez puede molestar a la décima.

## 10. Qué copiar de cada juego
- **The Last of Us Part II:** la reacción antes que los efectos, zonas del cuerpo que siguen al cuerpo, el tiro en la pierna como opción.
- **Red Dead Redemption 2:** que ninguna caída sea igual, y que el herido siga siendo alguien.
- **Hunt: Showdown:** una regla de paredes que se puede aprender. Un error suyo la hizo inconsistente y hubo que explicarla en público.
- **Battlefield V:** que se vea de los dos lados si la bala pasó.
- **PUBG:** el tirón al recibir un tiro es equilibrio, y se prueba aparte antes de meterlo.

## Lo que no se encontró
- Tiempos publicados por un estudio para el retroceso, el fogonazo o la reacción: los de esta guía son para empezar a probar.
- Cómo hicieron Metro, STALKER 2, Tarkov o Kingdom Come sus impactos, contado por sus autores.
- Cómo se comporta un hacha en madera o en un cuerpo, en un juego, contado por quien lo hizo. De heridas de cuchillo no se encontró un estudio sobre cómo reacciona quien la recibe.
- Cuánto cuestan en milisegundos las marcas, el polvo y los cuerpos en Unreal 5.

## Dónde buscar más
- La charla de The Last of Us Part II sobre armas, con sus notas: https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf
- La física mezclada con la animación en Unreal: https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-driven-animation-in-unreal-engine
- Las animaciones en un golpe, paso a paso: https://gamedeveloper.com/programming/the-role-of-animations-in-hit-effects
