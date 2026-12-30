# Controles y sensación de juego

**Resumen:** la página general de cómo se maneja cualquier juego y qué se siente al hacerlo: qué es la sensación de juego y quién la discute, cuánto retraso se nota, movimiento y ayudas que no se ven, cuánto exagerar, la cámara que sigue, vibración, cada aparato (mando, teclado, táctil, realidad virtual, volante), cambiar controles, qué cambia según el género y cómo se mide. Al decidir los controles y cuando responder se siente lento, resbaloso o sin peso. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir cómo se maneja un juego y con qué aparatos, al hacer que algo se mueva y responda, y cuando se siente lento, resbaloso, flojo, pegajoso o injusto.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Para armar la lista de temas se miraron el libro *Game Feel* de Steve Swink (su primer capítulo y su [esquema](https://en.wikipedia.org/wiki/Game_feel)), el capítulo de interfaz de [*The Art of Game Design*](https://wiki.iis.uj.edu.pl/_media/courses:games:book_of_lenses_ch_15_interface.pdf) de Jesse Schell y el [curso de Georgia Tech](https://omscs.gatech.edu/sites/default/files/documents/2023/Syllabi-CS%206457%202022-2.pdf), que da «sensación de juego», «mandos» y «control del personaje con animación», y recomienda a Swink y a Fullerton. **Deducción:** marca lo que sacamos nosotros, sin fuente.

## En corto
- **La sensación nace del ida y vuelta:** uno manda, el juego contesta, uno corrige. Sin eso, ningún efecto la salva.
- **Primero que responda pronto y parejo;** después, que se mueva bien; al final, que se vea y se sienta.
- **Perdonar un poco no se nota** y hace que el control parezca entender la intención.
- **Exagerar ayuda hasta un punto;** más allá tapa y marea.
- **Cada aparato pide su propio diseño,** no el mismo botón en otro lado.
- **Poder cambiar los controles y apagar lo que sacude** es parte del control, no un extra.

## Qué es
**Sensación de juego** (*game feel*) es lo que se siente al manejar algo en un juego. No hay una definición aceptada por todos.

| Quién | Qué dice |
|---|---|
| **Steve Swink** (su libro, 2008) | «Control en tiempo real de objetos virtuales en un espacio simulado, con las interacciones realzadas por el pulido» ([capítulo 1](https://puccjogos.github.io/balanceamento-2017-1s/materiais/GameFeel_Chap1.pdf)). Tres piezas: **control en tiempo real**, **espacio simulado** (choques y física) y **pulido** (*polish*: animación, sonido, partículas y sacudidas que no cambian las reglas) |
| **Martin Pichlmair y Mads Johansen** (revisión de más de 200 fuentes) | La de Swink es precisa pero estrecha; proponen [lo que se siente en la interacción en tiempo real](https://arxiv.org/pdf/2011.09201), y la parten en tres tareas: **ajustar** la física, **amplificar** los hechos (*juice*) y **ayudar** a quien juega a hacer lo que quiso (*streamlining*) |
| **Doug Wilson** | Según esa revisión, separa la sensación de control de Swink de [cualquier sensación que un juego comunica](https://arxiv.org/pdf/2011.09201) |
| **Tim Rogers** | La llama [**fricción**](https://arxiv.org/pdf/2011.09201): empujar contra los límites del sistema |

- **Los límites de Swink se discuten.** Con su definición, [*Civilization 4* o *StarCraft* quedan afuera](https://puccjogos.github.io/balanceamento-2017-1s/materiais/GameFeel_Chap1.pdf): tienen pulido, pero no se maneja nada en tiempo real dentro del espacio. Él aclara que no es un juicio de calidad.
- **Sus seis áreas** sirven de lista: [entrada, respuesta, contexto, pulido, metáfora y reglas](https://en.wikipedia.org/wiki/Game_feel) (con qué se manda, qué contesta, en qué espacio, con qué adorno, qué representa y con qué reglas).
- **Las cinco experiencias de una buena sensación,** según Swink: el gusto de mandar, el de aprender una destreza, sentir que se alargan los sentidos, que se es otro y que se toca un mundo con su propia física ([citado por la revisión](https://arxiv.org/pdf/2011.09201)).
- **La meta de una interfaz,** para Schell, es que [quien juega sienta que manda](https://wiki.iis.uj.edu.pl/_media/courses:games:book_of_lenses_ch_15_interface.pdf). Separa la **entrada física** (mando, teclado), la **salida** (pantalla, sonido), la **interfaz virtual** (menús, la figura que se maneja) y la **transparencia**: que la interfaz se olvide.
- **Correspondencia** (*mapping*) es qué produce cada cosa que se toca: empujar la palanca hace correr. Un **modo** la cambia (el mismo botón, al apuntar, hace otra cosa); da variedad y [confunde si no se avisa](https://wiki.iis.uj.edu.pl/_media/courses:games:book_of_lenses_ch_15_interface.pdf) (Schell).
- No toda buena sensación es agradable: un juego puede [buscar a propósito momentos que se sientan mal](https://arxiv.org/pdf/2011.09201).

## Del dedo a la pantalla
**Cuadro** (*frame*) es cada una de las imágenes que el juego dibuja; a 60 por segundo, cada una dura casi 17 milisegundos (ms), y muchas medidas se cuentan en cuadros. **Retraso** (*latency*, o *input lag*) es el tiempo entre que se aprieta y se ve algo. Es la suma de [varias etapas](https://www.nvidia.com/en-us/geforce/news/reflex-low-latency-platform/): el aparato que manda, el juego que calcula, el dibujo de la imagen y la pantalla que la muestra. El televisor también cuenta.

**Cuánto se nota** depende de la tarea y del aparato:

| Qué se midió | Resultado |
|---|---|
| Tocar y arrastrar con el dedo en una pantalla táctil | En promedio se nota pasados unos [69 ms al tocar y 11 ms al arrastrar](https://inkandswitch.com/slow-software/) (resumen de un estudio de Deber y otros) |
| Ocho jugadores de competición apuntando con ratón | [30 ms de diferencia cambian cuánto tardan](https://research.nvidia.com/sites/default/files/pubs/2019-11_Latency-of-30/FPS_Tasks_sa2019_AuthorVersion.pdf) en acertar |
| Órdenes en *Age of Empires*, estrategia en red | [250 ms ni se notaban; entre 250 y 500 se jugaba muy bien](https://web.cs.wpi.edu/%7Eclaypool/courses/4513-B03/papers/games/aoe.pdf); un retraso que variaba molestaba más que uno fijo de 500 |
| Un juego de ejercicio con cámara, 37 personas | [Aguanta cientos de milisegundos](https://web.cs.wpi.edu/~claypool/papers/spaz-22/paper-preprint.pdf); el quiebre, cerca de 400 |

- **Parejo antes que rápido:** lo que se vuelve costumbre se aguanta; lo que salta, no (*Age of Empires*, arriba).
- **Medir es filmar:** el mando y la pantalla juntos, a 60 cuadros por segundo, y [contar cuadros](https://www.gamedeveloper.com/design/measuring-responsiveness-in-video-games). Así Mick West midió en 2008: los juegos de consola a 60 cuadros respondían en 3 o 4 sesentavos de segundo (50 a 67 ms) y los de 30, en 6 a 18; *GTA IV*, en 10 (166 ms).
- **Los juegos de ritmo lo dejan corregir:** *Rock Band* trae una [calibración](https://www.harmonixmusic.com/blog/how-to-calibrate) que junta lo que se oye, lo que se ve y lo que se toca.
- Los **cuadros por segundo** y cada cuánto se recalcula la física cambian cuán vivo se siente; el ciclo del juego es de [programar un juego](juegos/programacion.md).

## Movimiento
### Acelerar, frenar y pesar
Los números de base son **velocidad, aceleración, roce y frenado**, más la fuerza del salto y el roce en el aire ([resumen](https://arxiv.org/pdf/2011.09201)). **Deducción:** arrancar y frenar despacio da peso y también resbalones; hacerlo de golpe da precisión y quita cuerpo.

- **La gravedad de un juego no es la del mundo** (9,8 m/s²). Con un personaje supuesto de un metro, *Super Meat Boy* usa 41 y *Super Mario Bros.* 91 ([citado por Pichlmair y Johansen](https://arxiv.org/pdf/2011.09201)): más fuerte para que se controle.
- **Velocidad tope de caída:** vuelve [predecible la bajada](https://arxiv.org/pdf/2011.09201) y ayuda a caer donde se quiere.
- **El salto se diseña desde lo que se quiere:** altura y distancia, y de ahí salen los números; con altura según [cuánto se aprieta](https://gdcvault.com/play/1023148/Math-for-Game-Programmers-Building) (Kyle Pittman).

### Las ayudas que no se ven
Se ensanchan los márgenes de tiempo o de lugar a favor de quien juega. La autora principal de *Celeste* (juego de plataformas) cuenta diez, y que con ellas [el juego «quiere que ganes»](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) aunque sea difícil; aclara que no cree haber inventado ninguna.

| Ayuda | Qué hace | Medida publicada |
|---|---|---|
| **Tiempo coyote** (*coyote time*) | Deja saltar un instante después de salirse del borde | *Celeste*: [0,1 s](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs) (en su código publicado) |
| **Guardar el botón** (*input buffering*) | Un salto apretado un poco antes de tocar el suelo sale al tocarlo | [1 o 2 cuadros en *Mario*; 0,23 s en *Braid*](https://arxiv.org/pdf/2011.09201) |
| **Salto con pausa arriba** | Menos gravedad en la punta, para apuntar la caída | *Celeste*: [la mitad](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) |
| **Corregir la esquina** | Si la cabeza roza un borde, lo corre a un lado | *Celeste*: [hasta 4 píxeles](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs) (código) |
| **Saltar desde la pared sin tocarla** | | *Celeste*: [a 2 píxeles](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html), de una imagen de 320×180 |
| **Daño con demora** | La forma que mata se activa un poco después | *Disc Room*: [hasta 50 ms](https://arxiv.org/pdf/2011.09201) |

**Apuntado asistido** (*aim assist*), sobre todo con palanca:
- **Frenar la mira** al pasar sobre un blanco y que lo siga un poco; en *Halo 5* la [llaman magnetismo o fricción](https://www.halopedia.org/Aim_assist).
- **Torcer el tiro** un poco hacia el blanco (*bullet magnetism*) y **saltar** al blanco cuando se inclina la palanca hacia él (en los *Halo Spartan* de mando y táctil), [misma fuente](https://www.halopedia.org/Aim_assist).
- Insomniac contó en una [charla sobre *Resistance 3*](https://gdcvault.com/play/1017942/Techniques-for-Building-Aim-Assist) que se ajusta junto con la aceleración de cámara, la zona muerta y las misiones.
- **Deducción:** jugando contra otros, la ayuda es de equilibrio: se prueba y se dice.

### Responder contra animar bien
Una animación realista pide tiempo para mostrar fuerza e intención, y el control pide respuesta ya. Es el problema que Avalanche contó para [*Just Cause 3*](https://gamedeveloper.com/design/video-realizing-responsive-high-fidelity-character-movement-in-i-just-cause-3-i-).

- **La respuesta se puede dar sin terminar el gesto:** hay quien sostiene que [la anticipación](https://gamedeveloper.com/design/anticipation-in-games) (el personaje que toma impulso) ya se siente como control, con *Shadow of the Colossus* de ejemplo.
- **Cambiar cuándo pasa la cosa,** no solo cómo se ve: en *Inversus*, al sumar el tiro cargado, hasta el tiro común tuvo que esperar a que se soltara el botón y se sentía tarde. Hicieron que [apretar ya bloquee y soltar dispare](https://www.gamedeveloper.com/design/reducing-perceived-attack-delay-in-inversus), y que el proyectil salga de donde se estaba al apretar (solo en el sentido cruzado al tiro): del todo si se suelta antes de 0,11 s, nada desde los 0,19 s. Quedó «mucho más cerca», no igual.
- **Deducción:** primero decidir qué acciones se pueden cortar y cuáles comprometen; que comprometer sea una regla a la vista, no un descuido.
- Los principios de animación y las manos con un arma son de otra materia: [la animación en un videojuego](juegos/animacion.md) y [manos y armas](juegos/manos-y-armas.md).

## Exagerar (*juice*)
Es dar mucha más respuesta que la que la mecánica pide, para que se sienta que importó ([Pichlmair y Johansen](https://arxiv.org/pdf/2011.09201)).

| Recurso | Qué hace |
|---|---|
| **Congelar un instante** (*hit stop*) | Frena a quienes chocan; en *Super Smash Bros.* [más cuanto más daño](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/), y menos cuando hay varios, porque un tercero puede aprovecharlo |
| **Sacudir la cámara** | Marca un hecho grande: [una explosión o recibir daño](https://arxiv.org/pdf/2011.09201) |
| **Cámara lenta** | Deja ver lo que pasa demasiado rápido |
| **Destellos, partículas, rebotes de tamaño** | Señalan qué cambió ([efectos visuales](juegos/efectos-visuales.md)) |

- **Juntos y a tiempo:** la imagen, el sonido y la vibración deben caer en el mismo momento ([misma revisión](https://arxiv.org/pdf/2011.09201)). Un [análisis de comentarios de jugadores](https://arxiv.org/pdf/2208.06155) sobre juegos de acción de PC halló que la pausa al golpear, el sonido acorde y el manejo de la cámara separan a los que más y menos gustan por el golpe (es una relación, no un experimento).
- **Cuánto es demasiado:** un estudio amplio halló que [el nivel medio y el alto rendían más que ninguno y que el extremo](https://arxiv.org/pdf/2011.09201) (Kao, citado por la revisión). Otro posterior, con 1699 personas, halló que amplificar [bajaba la motivación en vez de subirla](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d), quizá porque estorbaba la sensación de mandar; atar la respuesta al acierto, en cambio, subía todo.
- **Charlas que la defienden:** *Juice it or lose it* (Jonasson y Purho, 2012) y *The art of screenshake*, donde Nijman muestra [30 cambios chicos](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games) a un juego soso, como sacudir la pantalla al revés del disparo. **En contra:** Folmer Kelly sostiene que [el pulido sin contexto quita inmersión](https://gamedeveloper.com/design/video-indies-resist-the-urge-to-juice-it-or-lose-it-).
- Demasiado juice [esconde qué importa en las reglas](https://arxiv.org/pdf/2011.09201), salvo que sea la estética buscada.
- **Deducción:** primero lo que informa (qué pasó, dónde, cuánto), después lo que adorna.

## La cámara que responde al control
El encuadre y las escenas son de [luz y cámara](juegos/luz-y-camara.md); acá, cómo sigue a quien se maneja. Itay Keren reunió los [recursos de las cámaras en 2D](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers):

| Recurso | Qué hace | Ejemplo |
|---|---|---|
| **Ventana** | La cámara no se mueve mientras el personaje está dentro de un marco | *Rastan Saga*, *Fez* |
| **Pegada** | Lo mantiene siempre en el mismo punto | *Rally-X*, *Terraria* |
| **Enganche a la plataforma** | Sube cuando aterriza, no en cada salto | *Super Mario World* |
| **Seguimiento suave** (*lerp*) | Alcanza de a poco | *Donkey Kong Country* |
| **Mirar hacia adelante** | Deja más pantalla hacia donde se va | *Defender* |

- Una cámara [se nota cuando falla](https://gamedeveloper.com/design/video-50-common-game-camera-mistakes----and-how-to-fix-them) (John Nesky, cámara de *Journey*).
- Sacudidas, balanceo y desenfoque [deben poder apagarse](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), y el ángulo de visión, ajustarse. El mareo, en [el jugador](juegos/jugador.md).

## Vibración y gatillos
- **Sirve para señales breves y claras,** no para información compleja, y [se olvida pronto](https://developers.meta.com/horizon/design/haptics-best-practices/).
- **Con causa y a la vez** que la imagen y el sonido, con pausas, y [sin abusar](https://developers.meta.com/horizon/design/haptics-best-practices/).
- **Apagable y graduable,** y como refuerzo de otros avisos ([Apple](https://developer.apple.com/design/human-interface-guidelines/playing-haptics.md), [Meta](https://developers.meta.com/horizon/design/haptics-best-practices/)).
- **Gatillos con resistencia** (mando de PlayStation 5): en *Returnal*, [a medio recorrido se apunta fino y a fondo se dispara de otra forma](https://blog.playstation.com/?p=349009).

## Cada manera de mandar
| Con qué | Qué da | Qué pide |
|---|---|---|
| **Mando** (palancas) | Movimiento graduado | **Zona muerta** (el centro que se ignora porque la palanca no vuelve exacta) y **curva** (cuánto rinde cada grado). La zona redonda, con el resto del recorrido estirado para que empiece desde cero, evita [saltos](https://www.gamedeveloper.com/disciplines/doing-thumbstick-dead-zones-right); los valores usuales son 0,1 a 0,2 y cada mando es distinto: [probar en varios](https://gamedeveloper.com/design/interpreting-analog-sticks-in-inversus) |
| **Teclado y ratón** | Puntería y muchos botones | Teclas cerca, una sola para lo frecuente y [reasignables](https://developer.apple.com/design/human-interface-guidelines/game-controls.md); sensibilidad ajustable |
| **Táctil** | Tocar la cosa misma | Controles de [44×44 puntos (28 los secundarios)](https://developer.apple.com/design/human-interface-guidelines/game-controls.md), la palanca donde caiga el pulgar, respuesta visible y sonora. Quien diseñó juegos para celular pide [dejar tocar las cosas y evitar la cruceta flotante](https://www.gamedeveloper.com/game-platforms/designing-better-controls-for-the-touchscreen-experience) |
| **Movimiento y giroscopio** (el sensor que nota cuánto se gira el aparato) | Apuntar moviendo el aparato | Tratarlo [como un ratón en el aire](https://gamedeveloper.com/design/the-absolute-basics-of-good-gyro-controls), con botón para apagarlo, calibración a mano y sin filtros que alisen o alteren el gesto por la fuerza (Jibb Smart) |
| **Realidad virtual** (mandos o manos) | Agarrar y señalar | Con manos, las acciones van [de a una y son más lentas](https://developers.meta.com/horizon/design/hands-best-practices/); no obligar a tener los brazos altos. Para moverse sin marear, [velocidades reales (caminar, 1,4 m/s), giros en pasos y bordes oscurecidos](https://developers.meta.com/horizon/design/locomotion-comfort-usability), y jugar sentado |
| **Volante** | Giro fino y **fuerza de vuelta** (*force feedback*: un motor empuja el volante) | El mismo ángulo de giro que en el juego, fuerza pareja, pedales separados y **suavizado** (que alisa los movimientos bruscos a cambio de algo de demora) regulable ([BeamNG](https://www.beamng.com/game/support/portal/hardware/controllers/steering-wheel-setup/)) |
| **Otros:** alfombras de baile, guitarras, mandos adaptados | Un cuerpo o una necesidad | Que lo físico sea [propio del juego](https://wiki.iis.uj.edu.pl/_media/courses:games:book_of_lenses_ch_15_interface.pdf); el [mando adaptativo de Xbox](https://en.wikipedia.org/wiki/Xbox_Adaptive_Controller) permite sumar botones propios |

## Cambiar controles y accesibilidad
- **Reasignar todo,** dentro del juego, también palancas y sus ejes; no exigir [apretar mucho tiempo, muchas veces seguidas ni dos botones a la vez](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107), o dar otra forma (en *Gears 5*, mantener o tocar varias veces). La sensibilidad, al menos 50 % más y menos.
- **Ofrecer:** velocidad del juego, vibración apagable, controles grandes, y [más de un aparato](https://gameaccessibilityguidelines.com/full-list/).
- **Probar en el celular:** la misma guía de Xbox sugiere blancos de 15 mm en teléfono y 24 en tableta.
- **Que la opción exista desde el principio** (**deducción**): separar «saltar» de «tal botón» sale barato al empezar.

## Según el género
| Género | Qué pesa (**deducción** salvo el enlace) |
|---|---|
| Plataformas | Salto, margen de perdón, cámara |
| Lucha | Retraso mínimo y ventanas de tiempo que se aprenden |
| Disparos y acción | Apuntado, sensibilidad, asistencia |
| Carreras | Curva de giro, fuerza de vuelta, ayudas de manejo |
| Ritmo | Calibración |
| Estrategia | Que la orden se vea aceptada al instante aunque la unidad tarde; [el retraso parejo se tolera](https://web.cs.wpi.edu/%7Eclaypool/courses/4513-B03/papers/games/aoe.pdf) |
| Cartas, rompecabezas | Sin control continuo, la sensación sale del pulido: Swink deja a [*Bejeweled*](https://puccjogos.github.io/balanceamento-2017-1s/materiais/GameFeel_Chap1.pdf) fuera de su definición (no hay control en tiempo real), aunque sus efectos dan peso y presencia a las fichas |
| Aventura gráfica y narrativa | Que se sepa qué se puede tocar y que el clic conteste |

## En qué orden se ajusta
**Deducción**, apoyada en las tres tareas de Pichlmair y Johansen:
1. **Elegir el aparato** principal y los demás.
2. **Que responda:** sin demora de más y parejo, con figuras sin arte.
3. **Ajustar el movimiento:** velocidad, frenado, salto, cámara. Números que se cambien jugando.
4. **Ayudar:** márgenes, asistencia, guardar el botón.
5. **Amplificar:** primero lo que informa, después el adorno.
6. **Opciones:** reasignar, sensibilidad, apagar sacudidas y vibración.
7. **Probar con otras personas** y otros aparatos, también pasados 15, 30 y 60 minutos, como pide [Mark Hamilton](https://www.gamedeveloper.com/game-platforms/designing-better-controls-for-the-touchscreen-experience).

## Qué sale mal
| Error | Caso | Cómo se evita (deducción) |
|---|---|---|
| Responder tarde | *Red Dead Redemption 2*: un diseñador midió [11 cuadros, contra 1 a 6 en otros cuatro juegos](https://gamingbolt.com/?p=372357) | Medir antes de culpar al jugador |
| Responder irregular | *Heavenly Sword*: [de 7 a 18 sesentavos](https://www.gamedeveloper.com/design/measuring-responsiveness-in-video-games) según el momento | Que el juego avance siempre a intervalos iguales y sin tirones |
| Que el retraso salte en red | *Age of Empires*: [peor que un retraso largo y parejo](https://web.cs.wpi.edu/%7Eclaypool/courses/4513-B03/papers/games/aoe.pdf) | Fijarlo |
| Que actúe al soltar | [*Inversus*](https://www.gamedeveloper.com/design/reducing-perceived-attack-delay-in-inversus) | Hacer algo ya al apretar |
| Obligar a un aparato | *Skyward Sword*: al rehacerlo, su productor puso como condiciones que el movimiento [se sintiera bien y que se pudiera jugar sin él](https://nintendoeverything.com/aonuma-on-what-changed-to-make-zelda-skyward-sword-hd-possible/) | Dar otra forma |
| Meter filtros que no se apagan | Giroscopio con [alisado que no se puede apagar](https://gamedeveloper.com/design/the-absolute-basics-of-good-gyro-controls) | Opcionales |
| Exagerar de más | El nivel extremo del estudio de arriba | Probar con menos |

## Cómo se comprueba
- **Retraso:** filmar mando y pantalla y contar cuadros (arriba); en PC hay [herramientas que lo parten por etapas](https://www.nvidia.com/en-us/geforce/news/reflex-low-latency-platform/).
- **La IA sola** puede comprobar que las ayudas funcionan en sus márgenes, que el movimiento es igual a 30 y a 144 cuadros y que todo se reasigna. Ver [pruebas de un juego](juegos/pruebas-de-un-juego.md).
- **Solo lo dice una persona jugando:** si pesa, si obedece, si marea. **Deducción:** dos versiones con una sola cosa distinta y preguntar «¿cuál obedece más?».
- No hay [una forma estándar de medir la sensación](https://en.wikipedia.org/wiki/Game_feel).

## En qué no están de acuerdo
- **¿Qué es la sensación?** Lo estrecho de Swink contra lo amplio de Pichlmair, Johansen y Wilson.
- **¿Cuánto exagerar?** Las charlas de Vlambeer y Jonasson contra Folmer Kelly; y los dos estudios en los que participa Kao dicen que depende de cómo se haga.
- **¿Respuesta o peso?** Cortar la animación para obedecer, o mantenerla para que el cuerpo pese: cada juego elige (**deducción**).
- **¿La ayuda es trampa?** En un juego a solas casi nadie la discute; contra otros, sí (**deducción**).

## Lo que no se sabe
- Los límites de tiempo que propone Swink (movimiento, respuesta y continuidad) están en capítulos que no se leyeron; no se citan cifras suyas.
- Casi todo sale de pocas fuentes cada vez: el caso de *Inversus* y cada fila de la tabla de retrasos, de una sola; las ayudas de *Celeste*, de su propia autora.
- No se encontró un estudio leído sobre cuánto ayuda el apuntado asistido ni sobre cuánto retraso aguanta cada género medido de la misma forma.
- No se encontraron fuentes sobre la sensación en juegos de cartas y aventuras gráficas contada por sus autores.
- No se encontraron márgenes de coyote ni de otras ayudas publicados por la mayoría de los juegos; los de *Celeste* salen de su código.
- Del libro de Swink se leyó el primer capítulo y del de Fullerton, nada.

## Temas que faltan
- Disparar: retroceso, fogonazo y ritmo de un arma, con tiempos de varios juegos (cuadran con [impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md) y con [los tiempos de recarga](juegos/tiempos-de-recarga.md), que ya están).
- Pegar: pausa al golpear, cuadros de preparación y de vuelta, ventanas, en lucha, acción y plataformas.
- Recibir: cómo se avisa el daño y cuánto control se quita, con casos.
- Saltar y correr: curvas, márgenes de perdón y medidas por juego.
- Apuntado asistido: tipos, medidas por juego y juego contra otros.
- Retraso: cuánto aguanta cada género y cómo medirlo y bajarlo.
- Mandos: zonas muertas, curvas y gatillos, con valores de juegos.
- Teclado y ratón: sensibilidad, aceleración y atajos.
- Táctil: esquemas de control por género en celular.
- Movimiento y realidad virtual: formas de moverse y de agarrar, con medidas.
- Volantes, palancas de vuelo, alfombras y mandos adaptados.
- Vibración: cómo se diseña una señal y bibliotecas de patrones.
- Vehículos, vuelo y natación: cómo se sienten.
- Sensación en juegos sin control continuo: cartas, estrategia, menús y aventuras.

## Dónde buscar más
- La revisión de Pichlmair y Johansen, con su lista de recursos: https://arxiv.org/pdf/2011.09201
- Las ayudas de un juego de plataformas por quien lo hizo: https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html
- Controles para todas las capacidades: https://gameaccessibilityguidelines.com/full-list/
