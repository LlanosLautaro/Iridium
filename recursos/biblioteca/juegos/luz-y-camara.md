# Luz, cámara e imagen

**Resumen:** la página general de la luz, la cámara y la imagen de cualquier juego: qué hace la luz (ver, guiar, dar forma, emocionar, decir hora y lugar), sus bases, luz natural y de cada época, oscuridad jugable, niebla, exposición, color final y efectos, luz en 2D, puntos de vista con lo que gana y pierde cada uno, el lenguaje del cine, escenas, modo foto, mareo y destellos, y qué está estudiado sobre emociones e inmersión. Al iluminar, elegir la cámara o planear una escena, y cuando no se ve o marea. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al iluminar un lugar, elegir el punto de vista, planear una escena o retocar la imagen final de cualquier juego, y cuando no se ve, marea, confunde o no transmite nada.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. **Deducción:** marca lo que sacamos nosotros, sin fuente. Cómo se ve todo lo decide [Dirección de arte](juegos/direccion-de-arte.md); acá, qué hacen la luz y el encuadre. Cómo hace la máquina las cuentas de la luz es de [Los gráficos y el rendimiento](juegos/graficos.md).

## En corto
- **La luz primero tiene que dejar jugar** (ver, distinguir, saber por dónde ir) y después emocionar (**deducción**).
- **Se ilumina para una cámara.** Si quien juega la mueve, el recorrido del lugar es la herramienta para saber desde dónde se mirará.
- **Oscuro que se siente, no negro que tapa.**
- **Cada punto de vista gana una cosa y pierde otra:** elegirlo temprano, porque cambia controles, niveles y arte.
- **Que se puedan apagar** el temblor, el balanceo y el desenfoque, y que ningún destello sea peligroso.

## Qué hace cada una y con qué partes
**Luz** es lo que ilumina el mundo; **cámara**, desde dónde y cómo se lo mira; **imagen**, los retoques a todo el cuadro antes de mostrarlo. Se tocan: la misma lámpara de frente aplana y de costado marca el volumen.

| La luz sirve para | Cómo (deducción salvo el enlace) |
|---|---|
| Que se vea | Separar personajes, suelo y peligros del fondo |
| Guiar | Costumbre del oficio, no algo medido: [lo iluminado llama](https://book.leveldesignbook.com/process/lighting), así que salidas y camino llevan más luz que lo secundario |
| Dar forma | Luz y sombra muestran volumen, distancia y [siluetas](https://book.leveldesignbook.com/process/lighting) |
| Emocionar | Color, contraste y lo que se esconde (ver › Emociones e inmersión) |
| Decir hora, lugar y época | La posición del sol, el color del cielo, qué lámpara hay |

**Con qué se cotejaron los temas:** el capítulo de luz de [The Level Design Book](https://book.leveldesignbook.com/process/lighting), los índices de [*Digital Lighting & Rendering*](https://3drender.com/light/) (Jeremy Birn) y [*Real-Time Cameras*](https://www.routledge.com/Real-Time-Cameras-A-Guide-for-Game-Designers-and-Developers/Haigh-Hutchinson/p/book/9780123116345) (Mark Haigh-Hutchinson) y el [curso de iluminación de la Universidad de Texas en Dallas](https://dox.utdallas.edu/syl150564).

## Palabras que se usan
| Palabra | Qué es |
|---|---|
| Principal, relleno y contorno (*key, fill, rim*) | La luz que manda, la que aclara las sombras y la que dibuja el borde de una figura |
| Contraste (*contrast*) | Cuánta diferencia hay entre lo claro y lo oscuro, o entre dos colores |
| Temperatura de color (*color temperature*) | Si una luz tira a naranja o a azul; se mide en kelvin (K) |
| Luz motivada (*motivated light*) | La que parece salir de algo visible: una ventana, una fogata |
| Exposición (*exposure*) | Cuánta luz «entra» en la imagen: si sale quemada, justa u oscura |
| Corrección de color (*color grading*) | Retocar el color de todo el cuadro |
| Tabla de color (*LUT*) | Una [lista que cambia cada color por otro](https://en.wikipedia.org/wiki/3D_lookup_table) para aplicar ese retoque |
| Resplandor (*bloom*) | El halo alrededor de lo muy brillante |
| Profundidad de campo (*depth of field*) | La franja que se ve nítida; lo demás, borroso |
| Campo de visión (*field of view*, FOV) | Cuánto abarca la cámara, en grados |
| Encuadre (*framing*) | Qué queda dentro de la pantalla y dónde |
| Escena o cinemática (*cutscene*) | Un tramo que se mira más de lo que se juega |

## Las bases de la luz
Cinco cosas se pueden cambiar en cualquier luz.

| Cosa | Qué cambia | Ejemplo |
|---|---|---|
| **Dirección** | De frente aplana; de costado marca relieve; desde atrás recorta la silueta; desde abajo se ve raro (**deducción**) | Una cara iluminada desde abajo junto a una linterna |
| **Dureza** | Luz [dura, sombra de borde marcado; suave, borde difuso](https://en.wikipedia.org/wiki/Hard_and_soft_light). Depende sobre todo del tamaño de la fuente, la distancia y lo que la difumina | Sol de mediodía contra cielo nublado (**deducción**) |
| **Intensidad** | Cuánto ilumina y hasta dónde; una fuente chica [pierde fuerza rápido al alejarse](https://en.wikipedia.org/wiki/Hard_and_soft_light) | Una vela contra un reflector |
| **Color y temperatura** | Vela y atardecer, unos [1850 K; bombita común, 2400 a 2700 K; luz de día, 5500 a 6500 K](https://en.wikipedia.org/wiki/Color_temperature) | En arte [«cálido» es el naranja y «frío» el azul, al revés que en física](https://en.wikipedia.org/wiki/Color_temperature) |
| **Contraste** | Cuánto separa lo importante del resto | Un foco sobre la puerta en un pasillo apagado |

**Cuatro tipos de luz** traen [casi todos los motores](https://book.leveldesignbook.com/process/lighting) (el *motor* es el programa con el que se arma el juego): **ambiente** (un mínimo parejo en todo), **direccional** (desde un lado, como el sol), **puntual** (para todos lados, como una bombita) y **de foco** (un cono, como una linterna).

**Luz que rebota y rincones.** En la realidad la luz pega en una pared y vuelve a iluminar (*iluminación global*), y los rincones quedan más oscuros (*oclusión ambiental*). Los juegos lo calculan o lo fingen: *Inside* [pintó ambas cosas a mano](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html). Sin eso las cosas parecen flotar (**deducción**).

**Las sombras** son parte del dibujo: dan forma y apoyan las cosas en el suelo (**deducción**); en 3D cuestan, y se puede [apagar la sombra de una luz para ahorrar](https://book.leveldesignbook.com/process/lighting).

**Tres puntos.** Principal, relleno y contorno vienen del [cine, el teatro y la fotografía](https://book.leveldesignbook.com/process/lighting/three-point). El mismo libro avisa su límite: cada luz cumple su papel según dónde esté la cámara; si quien juega la gira, el contorno pasa a ser principal. Sirve mucho en escenas con cámara propia. Para recorrer un lugar, propone [pensar en el espacio](https://book.leveldesignbook.com/process/lighting/d6-lighting) (lo llama *D6*, por las seis caras de un dado): un punto que llama, dos luces que enmarcan una entrada, una pared bañada que marca un borde.

**Luz motivada y luces que no se ven.** En un juego se puede poner luz sin nada que la explique, y conviene que parezca motivada: en un ejemplo, una fogata y una ventana que se ven [esconden once luces o más](https://book.leveldesignbook.com/process/lighting).

### De dónde vienen
- **Pintura:** el [claroscuro](https://en.wikipedia.org/wiki/Chiaroscuro), luz fuerte contra oscuridad, desde el Renacimiento y sobre todo en el Barroco (Caravaggio, Rembrandt).
- **Teatro:** [Adolphe Appia](https://en.wikipedia.org/wiki/Adolphe_Appia) sostuvo que la sombra es tan necesaria como la luz; [Stanley McCandless](https://en.wikipedia.org/wiki/Stanley_McCandless) publicó en 1932 un método por zonas, controlando intensidad, color y reparto. El gas [llegó a los escenarios a comienzos del siglo XIX](https://en.wikipedia.org/wiki/Gas_lighting).
- **Cine y fotografía:** de ahí vienen los tres puntos, los planos y la exposición (el manual de Birn dedica capítulos a la exposición y a la composición).

## Luz natural y artificial
### Según la hora, el clima y la latitud
| Momento | Cómo es |
|---|---|
| Poco después de salir o antes de ponerse el sol | [Unos 2000 K; en la «hora dorada», unos 3500 K](https://en.wikipedia.org/wiki/Golden_hour_(photography)), más suave y con sombras menos oscuras |
| Mediodía | [Unos 5500 K](https://en.wikipedia.org/wiki/Golden_hour_(photography)); sombras cortas y duras (**deducción**) |
| «Hora azul», sol apenas bajo el horizonte | [Azulada y sin sombras marcadas](https://en.wikipedia.org/wiki/Golden_hour_(photography)) |
| Nublado | Todo el cielo es una fuente enorme: luz suave (**deducción** de la regla del tamaño) |
| Noche con luna | La luz de la luna es blanca, pero [en cine y juegos se pinta azulada](https://book.leveldesignbook.com/process/lighting/darkness) |

La latitud (cuán lejos del ecuador) cambia [cuánto duran esas franjas](https://en.wikipedia.org/wiki/Golden_hour_(photography)), igual que la estación. Más allá del círculo polar hay [días sin noche en verano](https://en.wikipedia.org/wiki/Midnight_sun): en Tromsø, Noruega, de fines de mayo a mediados de julio. Cómo se mueven el día, las nubes y las estaciones es de clima y sistemas, otra materia.

### Según la época
| Época | Qué alumbra (una luz vieja no desaparece: convive con la nueva) |
|---|---|
| Antigüedad y Edad Media | Fuego, velas, [lámparas de aceite](https://en.wikipedia.org/wiki/Street_light): en Roma ya alumbraban la entrada de casas; muchas ciudades medievales eran oscuras de noche |
| Siglo XIX | Gas: [Murdoch ilumina su casa en 1792 y en París las avenidas tienen gas desde 1829](https://en.wikipedia.org/wiki/Street_light) |
| Fines del XIX en adelante | Electricidad: [primero el arco en la calle](https://en.wikipedia.org/wiki/Street_light), después bombita, tubo fluorescente y LED |

Robert Yang, diseñador de niveles, insiste: [el fuego no desapareció, cambió lo que significa](https://www.blog.radiator.debacle.us/2018/03/gdc-2018-how-to-light-level-slides-and.html); en tiempos de Shakespeare era luz para trabajar y hoy es adorno para una ocasión.

## Oscuridad que se pueda jugar
- **Regla del oficio:** [que se sienta oscuro sin serlo](https://book.leveldesignbook.com/process/lighting/darkness) (se la llama «oscuridad de Hollywood»). La noche de *Overwatch 2* es bastante clara: parece noche por el contraste y los brillos.
- **Cómo:** relleno tenue y azulado, contorno para las siluetas, y no oscurecer las texturas (las imágenes que visten cada superficie): [la oscuridad la hacen las luces](https://book.leveldesignbook.com/process/lighting/darkness).
- **La excepción:** con linterna u horror, [se puede llegar al negro a propósito](https://book.leveldesignbook.com/process/lighting/darkness). En *Silent Hill* (1999) apagar la linterna deja todo más oscuro y [hace más difícil que los monstruos te encuentren](https://en.wikipedia.org/wiki/Silent_Hill_(video_game)): la luz es una decisión.
- **Comprobarlo en pantallas malas:** ajuste de brillo al empezar, mostrando una figura que casi no se ve (**deducción:** es costumbre).

## Niebla y aire
La niebla separa planos y da distancia: lo lejano se ve pálido ([Los entornos](juegos/entornos.md) › Fondos y capas en 2D). También **esconde**: *Silent Hill* usó [niebla y oscuridad para tapar los límites de la consola](https://en.wikipedia.org/wiki/Silent_Hill_(video_game)) y de ahí salió buena parte de su misterio. Rayos visibles, humo y polvo hacen que la luz se vea en el aire; cómo se arman es de [efectos](juegos/impacto-de-balas-y-golpes.md) y [gráficos](juegos/graficos.md).

## Exposición y el ojo que se acostumbra
El ojo tarda [unos 5 minutos en acostumbrarse de la oscuridad a la luz y 20 a 30 de la luz a la oscuridad](https://en.wikipedia.org/wiki/Adaptation_(eye)). Los juegos lo imitan en segundos con [exposición automática](https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine): al salir de una cueva todo quema y se corrige; se puede fijar a mano. **Deducción:** automática para lugares con saltos de luz; fija en juegos de precisión o en 2D, donde un cambio de brillo parece un error.

El rango de brillos del mundo no entra en la pantalla; el **mapeo de tonos** (*tone mapping*) [lo comprime](https://docs.godotengine.org/en/stable/tutorials/3d/environment_and_post_processing.html) y cambia cómo se ven los colores claros.

## Color final y efectos de imagen
Para qué sirve cada uno y cuándo molesta es **deducción** donde no hay enlace.

| Efecto | Para qué | Cuándo molesta |
|---|---|---|
| Corrección y tabla de color | Unificar el juego, marcar un lugar o un estado | Borra diferencias que hacían falta (**deducción**) |
| Resplandor | Que una luz se sienta intensa | Se [abusó de él entre 2005 y principios de 2010](https://en.wikipedia.org/wiki/Bloom_(shader_effect)) (*Oblivion*, *Twilight Princess*) |
| Profundidad de campo | [Llevar la mirada a una distancia](https://dev.epicgames.com/documentation/en-us/unreal-engine/post-process-effects-in-unreal-engine), aire de foto o cine | Tapa lo que quien juega quiere mirar (**deducción**) |
| Desenfoque de movimiento | Disimular saltos entre una imagen y la siguiente, sensación de velocidad | Marea; [ofrecer apagarlo](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) |
| Aberración cromática (bordes de color), grano (ruido de película), viñeta (esquinas oscuras) | Parecer una lente o una película (la aberración [separa los colores en los bordes](https://dev.epicgames.com/documentation/en-us/unreal-engine/post-process-effects-in-unreal-engine)) | En *Assassin's Creed Mirage* hubo [quejas porque la aberración no se podía apagar](https://www.ggrecon.com/articles/assassins-creed-mirage-players-irritated-by-chromatic-aberration-settings/) (nota de prensa) |

**El color también informa.** *Mirror's Edge* (2008) usa [ciudad blanca casi sin verde para que resalte la guía en rojo, y apaga los colores cuando te hieren](https://en.wikipedia.org/wiki/Mirror%27s_Edge). Pero [alrededor del 8 al 10 % de los hombres confunde rojo y verde](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-colour-alone/): sumar forma, sonido o texto.

**Armar la imagen por capas** (*compositing*): en imágenes calculadas de antemano, como una escena en video, se calculan por separado sombras, brillos o fondos y [se juntan al final](https://3drender.com/light/), para retocar cada parte sin rehacer todo.

## Luz en 2D
- **Pintada:** la sombra y el brillo van en el dibujo; barata y controlada, no cambia (**deducción**).
- **En vivo:** un motor como Godot ofrece [oscurecer la escena y sumar luces puntuales, de sol y objetos que hacen sombra](https://docs.godotengine.org/en/stable/tutorials/2d/2d_lights_and_shadows.html); con un mapa de relieve (una imagen que le dice hacia dónde mira cada punto) un dibujo plano responde a la luz.
- **Truco sobre truco:** *Inside* (2016), que se ve de costado, iluminó con [manchas de luz y sombra puestas a mano](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html); sirvió porque se sabía dónde estaría la cámara.

## La cámara: desde dónde se mira
| Punto de vista | Qué da | Qué quita | Juego |
|---|---|---|---|
| **Primera persona** | Se ve como el personaje; apuntar es más fácil; no hace falta animar el cuerpo entero | [Cuesta juzgar distancias](https://www.gamedeveloper.com/design/the-curse-of-the-camera) y saltos, no se ve atrás, [marea a algunos](https://en.wikipedia.org/wiki/First-person_(video_games)) | *Half-Life* |
| **Tercera persona, libre** | Se ve el cuerpo y el alrededor | Paredes que tapan; hay que [manejar o automatizar la cámara](https://en.wikipedia.org/wiki/First-person_(video_games)); difícil de hacer bien | *Super Mario 64* |
| **De costado (2D)** | [Saltos y tiros en arco se calculan bien](https://www.gamedeveloper.com/design/the-curse-of-the-camera) | [No hay profundidad](https://www.gamedeveloper.com/design/the-curse-of-the-camera) | *Super Mario World*, *Celeste* |
| **Desde arriba** | Ver el tablero entero y planear | Poca cara y poca altura (**deducción**) | *Into the Breach*, *Hotline Miami* |
| **Isométrica** (en diagonal, sin que lo lejano se achique) | [Manejar muchas unidades a la vez](https://en.wikipedia.org/wiki/Isometric_video_game_graphics), dibujo fácil de reusar | [La altura se juzga mal](https://www.gamedeveloper.com/design/the-curse-of-the-camera); las paredes tapan | *Diablo*, *Monument Valley* |
| **Fija, por cuartos** | El autor elige cada cuadro y su luz; fondos muy detallados | Cambios de cámara que desorientan y controles raros (**deducción**) | *Resident Evil* (1996): [ángulos fijos y fondos dibujados de antemano](https://en.wikipedia.org/wiki/Resident_Evil_(1996_video_game)) |

**La historia enseña que mover la cámara se diseña.** *Super Mario 64* (1996) [empezó su producción por la cámara](https://en.wikipedia.org/wiki/Super_Mario_64), su sistema libre se volvió modelo y aun así [se lo criticó](https://en.wikipedia.org/wiki/Super_Mario_64) por trabarse y atravesar objetos.

### Campo de visión
Ancho muestra más y [deforma los bordes](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117); estrecho acerca y encierra (**deducción**). [Conviene dejar ajustarlo](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117): depende de la distancia a la pantalla (en un sofá es menor que a una mesa, **deducción**) y el valor bueno para marearse menos no es igual para todos.

### Encuadre y composición
- **Qué tiene que verse:** el personaje, a dónde va y de dónde viene el peligro. Componer (ordenar lo que entra: dividir el cuadro en tres franjas, seguir líneas, dejar espacio libre): [Dirección de arte](juegos/direccion-de-arte.md).
- **Mirar hacia adelante:** en 2D, correr la cámara en la dirección en que se avanza; los [recursos de Itay Keren](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers) para seguir sin sacudir están en [Controles y sensación](juegos/controles-y-sensacion.md) › La cámara que responde al control.
- **No chocar:** en 3D, un brazo que [acorta la distancia si hay algo en medio](https://docs.godotengine.org/en/stable/tutorials/3d/spring_arm.html) es lo mínimo. John Nesky, de la cámara de *Journey*, aconseja además [sondear los costados para esquivar antes y respetar siempre hacia dónde quiere mirar quien juega](https://matellion.blogspot.de/2016/08/50-common-game-camera-mistakes-and-how.html) (apuntes de su [charla](https://www.gamedeveloper.com/design/video-50-common-game-camera-mistakes----and-how-to-fix-them)). Y que una cámara fija, si alcanza, es buena.

## El lenguaje del cine
| Qué | Opciones | Lo que la costumbre le atribuye (**deducción**, no medido) |
|---|---|---|
| **Planos** (cuánto entra) | [General, entero, americano (de las rodillas), medio, primer plano, detalle](https://en.wikipedia.org/wiki/Shot_(filmmaking)) | El general sitúa; el primer plano acerca a la emoción |
| **Ángulos** | A la altura, desde arriba (picado), desde abajo (contrapicado) | Abajo agranda, arriba empequeñece |
| **Movimientos** | Girar (panorámica), desplazarse (*travelling*), acercar con lente (*zoom*) | Acercarse despacio sube la tensión |
| **Montaje** (cómo se pegan las tomas) | Corte, fundido (una imagen se desvanece en otra), sin cortes | El corte salta tiempo y lugar |
| **Eje** | La [regla de los 180°](https://en.wikipedia.org/wiki/180-degree_rule): no cruzar la línea entre dos que se miran | Cruzarla los cambia de lado y desorienta |

**Cuando quien mira también mueve la cámara** (**deducción**): el plano lo elige quien juega, así que el autor compone con el **lugar** (un marco de puerta, un mirador), la luz y el sonido; mueve la cámara solo, poco y avisando; y no le quita el control justo cuando hay peligro.

## Escenas
| Forma | Gana | Pierde | Caso |
|---|---|---|---|
| Con cortes y cámara propia | Planos elegidos, tiempo comprimido | Corta el juego | La mayoría de las cinemáticas |
| Sin salir de la mirada | Sensación de estar ahí (lo que notaron en *Half-Life*) | Quien juega puede mirar para otro lado | *Half-Life* cuenta [casi todo con escenas mientras conservas el control](https://en.wikipedia.org/wiki/Half-Life_(video_game)); querían cortes y cambiaron por falta de tiempo, y notaron que daba inmersión |
| Un solo plano continuo | Sin saltos; su guionista dice que [da intimidad](https://escapistmagazine.com/god-of-war-ragnarok-one-take-shot-oner-camera-impressive-harmful-pointless) | Todo se actúa y se prepara junto | *God of War* (2018): el director de fotografía cuenta cómo [usaba frío para el mundo del padre, cálido para el de la madre y el paso de una lente de ángulo amplio (abarca mucho) a una cerrada (abarca poco y acerca)](https://blog.playstation.com/2018/09/28/the-art-of-the-scene-cinematic-challenges-in-god-of-war/) sin cortar |

- **Que se puedan saltar y que el texto espere.** Una guía de accesibilidad pide [poder saltar lo que no sea la mecánica central](https://gameaccessibilityguidelines.com/full-list/); Microsoft pone de ejemplo [avanzar las escenas habladas a mano](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/116). Y poder pausar (**deducción**).
- **Quién manda:** si una escena no deja actuar, que sea corta; si deja mirar, no esconder lo importante fuera de la vista (**deducción**). Cuándo conviene contar con escena: [Historia y narrativa](juegos/narrativa.md).

## Modo foto
Congela el juego y deja mover la cámara y ajustar luz, lente y filtros. Da más dueño a quien juega y sirve de difusión; en 2D [vale si hay herramientas, no solo capturar](https://gamedeveloper.com/design/deep-dive-how-custom-tools-made-the-2d-photo-mode-of-a-highland-song-sing): inkle lo hizo en *A Highland Song* porque su mundo son capas apiladas en profundidad. Muestra defectos que la cámara normal no ve (**deducción**).

## Mareo, destellos y accesibilidad
- **Mareo:** la vista dice «me muevo» y el oído interno, que no; por eso [apagar o regular el temblor, el balanceo y el desenfoque](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) y, si se puede, elegir primera o tercera persona. En realidad virtual, además, [no mover la cámara sin que la mueva la cabeza ni acelerar](https://gameaccessibilityguidelines.com/avoid-vr-simulation-sickness-triggers/). Más en [El jugador](juegos/jugador.md) y [Controles](juegos/controles-y-sensacion.md).
- **Destellos:** pueden provocar convulsiones. Evitar [más de tres por segundo que ocupen más o menos un 20 % de la pantalla](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) (otra guía dice [25 %, y ninguna secuencia de destellos de más de 5 segundos](https://gameaccessibilityguidelines.com/avoid-flickering-images-and-repetitive-patterns/)); con rojo intenso, [hace falta menos para que sea peligroso](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118).
- **Brillo y contraste:** ofrecer [ajustar el contraste](https://gameaccessibilityguidelines.com/full-list/); nunca decir algo solo con el color.

## Emociones e inmersión: qué está estudiado
| Se dice que… | Qué hay | Cuánto pesa |
|---|---|---|
| La luz cálida cae mejor | En un experimento en un [laberinto hecho con el motor de *Half-Life 2*](https://gamestudies.org/0701/articles/elnasr_niedenthal_knez_almeida_zupko), con luz rojiza [jugaron mejor, más rápido y más a gusto que con azulada](https://pubmed.ncbi.nlm.nih.gov/18422403/) (Knez y Niedenthal, 2008) | Un estudio, un escenario; no prueba que lo frío sea «triste» |
| La primera persona mete más | En *Skyrim*, [más inmersión en primera persona, también en quienes prefieren la tercera](https://www-users.york.ac.uk/~pc530/pubs/Denisova_CHI2015.pdf) (40 personas) | En realidad virtual, otro estudio [no halló diferencia en la sensación de estar en el lugar](https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2017.00033/full); vio más precisión en primera y más percepción del espacio en tercera. Miden cosas distintas |
| El contrapicado hace poderoso al que se filma | Un estudio de confianza halló [el más creíble a la altura de los ojos; subir o bajar la cámara lo empeoró](https://experimental.psychologie.uni-mainz.de/files/2024/06/2018BaranowskiHecht_Camera_Angle.pdf) | No midió «poder»: la regla es sobre todo costumbre |
| El montaje cambia lo que sentimos de una cara | **Efecto Kuleshov**: una cara neutra [parece triste o contenta según lo que se muestra al lado](https://en.wikipedia.org/wiki/Kuleshov_effect) | Un estudio de 1992 no lo halló; dos posteriores (2006 y 2016), sí |
| Pasar de contrastes suaves a fuertes sube la tensión, y al revés la afloja | [Patrones sacados de mirar películas](https://gamestudies.org/0701/articles/elnasr_niedenthal_knez_almeida_zupko), probados en un prototipo de modo informal | Hipótesis útil, no dato |
| Sombras, niebla, ángulos raros dan miedo; luz pareja y cálida, calma | Costumbre del cine y los juegos | **Deducción:** funciona por aprendida; no confiarle todo |

Qué es la inmersión y qué otra cosa provoca emoción: [El jugador](juegos/jugador.md).

## Qué cambia según el género y el estilo
| Caso | Qué pesa |
|---|---|
| Disparos y competitivo | Que se entienda de un vistazo antes que el clima; efectos apagables |
| Terror | Lo que no se ve; la linterna como decisión |
| Aventura y relato | Hora y color para contar; escenas |
| Plataformas 2D | Cámara que anticipa; capas con contraste |
| Estrategia y rol desde arriba | Ver todo sin ruido |
| Caricatura, *pixel art* (dibujo punto por punto) o tinta | La luz puede ser de color plano y sin física; la regla es que se lea |
| Celular | Pantalla chica bajo el sol: más contraste y menos efectos |

Todo lo de la tabla es **deducción**.

## El orden de trabajo
1. **Punto de vista y sus límites,** probado en una maqueta de cajas ([Niveles](juegos/niveles.md)).
2. **Referencias** de luz y color por lugar y hora.
3. Iluminar en **cuatro pasadas**: [luz general, caminos, encuentros, detalle y clima](https://book.leveldesignbook.com/process/lighting). Temprano, porque la luz decide si se entiende lo que se ve. El [autor de la charla](https://www.blog.radiator.debacle.us/2018/03/gdc-2018-how-to-light-level-slides-and.html) suma revisar colores de las superficies antes de afinar.
4. **Escenas y cámaras especiales.**
5. **Color final y efectos,** con sus ajustes para apagarlos.
6. **Probar** en otras pantallas y con gente.

## Qué sale mal
| Falla | Caso | Qué hacer |
|---|---|---|
| Un personaje casi no se ve por cómo está iluminado | En *Skyrim*, Robert Yang cita [a una mujer negra mal iluminada al lado de una blanca bien iluminada](https://www.blog.radiator.debacle.us/2018/03/gdc-2018-how-to-light-level-slides-and.html) (según un artículo de Cole y DePass) | Probar con todos los tonos de piel |
| Sombras negras tras calcular la luz | [Texturas demasiado oscuras](https://book.leveldesignbook.com/process/lighting) | Aclarar las superficies |
| Cámara que se traba o atraviesa | Críticas a *Super Mario 64* | Sondear obstáculos; dejar girar |
| Efectos que no se pueden apagar | *Mirage*, arriba | Un ajuste por cada uno |
| Truco que no sirve a la historia | Una crítica sostiene que [el plano continuo de *God of War Ragnarök* no lo pedía el relato](https://escapistmagazine.com/god-of-war-ragnarok-one-take-shot-oner-camera-impressive-harmful-pointless) | Preguntar qué se pierde sin él |
| Luz que solo sirve desde un lado | Tres puntos con cámara libre | Iluminar según el recorrido |

## Cómo se comprueba
Quien no programa puede pedirlo y mirarlo (**deducción**):
1. **Captura sin color y en chico:** ¿se ven personaje, camino y peligro?
2. **Recorrido a ciegas:** alguien juega sin ayuda y se anota dónde se pierde y qué mira.
3. **Pasarla a tres pantallas** (buena, mala, al sol) y con filtro de daltonismo.
4. **Ver la cámara en el peor lugar:** pasillo angosto, esquina, escalera.
5. **Contar destellos** en explosiones y menús.
6. **Preguntar qué sintieron** después de una escena, sin decir lo que se buscaba.

## En qué no están de acuerdo
- **¿Qué hacer cuando una pared tapa al personaje?** Godot enseña a [acercar la cámara](https://docs.godotengine.org/en/stable/tutorials/3d/spring_arm.html), y los [apuntes de Nesky](https://matellion.blogspot.de/2016/08/50-common-game-camera-mistakes-and-how.html) lo usan para lo que tapa desde atrás. El autor del juego *Vortex Green* lo llama [un mal hábito que distrae y puede acercar demasiado](https://www.gamedeveloper.com/design/the-curse-of-the-camera): prefiere mantener la distancia y dibujar la silueta de lo tapado.
- **¿El plano sin cortes mejora la historia?** El guionista de *God of War*, Matt Sophos, dice que mantenía todo íntimo; la [crítica de Ragnarök](https://escapistmagazine.com/god-of-war-ragnarok-one-take-shot-oner-camera-impressive-harmful-pointless) responde que, si todo es íntimo, nada lo es.

## Temas que faltan
- **Luz para guiar:** cómo, cuánto y cuándo se nota. Casos: un pasillo, la guía roja de *Mirror's Edge*.
- **Oscuridad y terror:** linterna, visibilidad y ajuste de brillo. Casos: *Alien: Isolation*, *Amnesia*.
- **Luz natural y ciclo de día:** por hora, clima y latitud (con [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md)). Casos: un atardecer, una noche polar.
- **Luz artificial por época:** fuego, gas, eléctrica, neón. Casos: una aldea con velas, una calle de gas.
- **Niebla y luz en el aire.** Casos: *Silent Hill*, rayos en un bosque.
- **Exposición y color final:** tablas de color y mapeo de tonos. Casos: tres aspectos distintos de una misma escena.
- **Efectos de imagen:** cuáles, cuánto y cuándo apagarlos. Casos: desenfoque y aberración medidos.
- **Luz en 2D y *pixel art*.** Casos: *Inside*, *Hollow Knight*, relieve sobre píxeles.
- **Primera persona.** Casos: campo de visión de varios juegos, manos en pantalla.
- **Tercera persona y colisiones de cámara.** Casos: un interior chico.
- **Cámaras 2D** (de costado y desde arriba). Casos: *Celeste*, *Super Mario World*.
- **Isométrica y fija.** Casos: *Diablo*, *Resident Evil*.
- **Cámara en realidad virtual** (con controles). Casos: moverse a pie, ir en un vehículo.
- **Planos y movimientos en juegos:** conversaciones y combates. Casos: una charla de rol.
- **Escenas:** cuándo, cuánto duran, saltarlas; con un solo plano. Casos: *Half-Life*, *God of War*.
- **Modo foto.** Casos: uno en 3D y *A Highland Song*.
- **Luz y emoción:** qué está medido y qué es costumbre. Casos: una misma sala en cálido y en frío.
- **Sombras:** qué dan, cuáles hacer y cuánto cuestan (con [gráficos](juegos/graficos.md)). Casos: sombra bajo los pies, una linterna.
- **Ángulos, montaje y eje:** cuándo sirven en una escena. Casos: una conversación entre dos.
- **Destellos, color y contraste:** cómo se revisan y qué ajustes ofrecer. Casos: una explosión, un menú, un filtro de daltonismo.
- **Luz y cámara en el celular y en competitivo:** pantalla chica, sol y legibilidad. Casos: un juego de celular, un duelo en línea.
- **Iluminar personajes:** caras, pieles y ojos. Casos: el de *Skyrim*.
- **Comodidad:** mareo con medidas (con [El jugador](juegos/jugador.md)). Casos: campo de visión y balanceo en un juego en primera persona.

## Lo que no sabemos
No hallamos medidas publicadas de cuánta luz o contraste necesita algo para que se note, ni valores de campo de visión de juegos reales verificados. Los efectos sobre las emociones salen de pocos estudios y chicos. Los índices de los manuales se miraron, no sus textos. Se investigó sobre todo material en inglés y de juegos de computadora y consola; del celular hay poco. De la charla de Nesky se leyeron apuntes de terceros.

## Dónde buscar más
- El capítulo de luz de The Level Design Book: https://book.leveldesignbook.com/process/lighting
- Las cámaras de juegos en 2D, de Itay Keren: https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers
- Guía de Microsoft sobre movimiento y distracciones: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117
