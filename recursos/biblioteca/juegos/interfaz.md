# La interfaz de un juego: saber y mandar

**Resumen:** la página general de la interfaz de cualquier juego: qué es la experiencia de usuario, las cuatro clases según estén o no en el mundo, qué mostrar y qué esconder, jerarquía y respuesta, tamaños de letra y botones por aparato, íconos, menús y lista de pantallas, mochila, mando, ratón, dedo y mirada, tutoriales, subtítulos, estilos con ejemplos, accesibilidad del juego entero y patrones oscuros. Al planear pantallas, elegir su estilo o cuando no se entiende o no se lee. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al planear las pantallas de cualquier juego, al elegir su estilo, al enseñar a jugar y cuando alguien no entiende, no encuentra o no puede leer.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que publican guías oficiales, equipos, autores y estudios. **Deducción:** marca lo que sacamos nosotros, sin fuente.

## En corto
- **La interfaz es por donde el juego informa y quien juega manda.** La experiencia de usuario es cómo le resulta todo eso.
- **Antes de dibujar, qué tiene que saber quien juega en cada momento.** Lo demás sobra o espera.
- **Cada acción contesta enseguida,** y nada importante depende de un solo sentido ni de un solo color.
- **El tamaño de la letra depende de la distancia** (sillón, escritorio, mano, visor): hay mínimos publicados (› Letra y botones).
- **Esconder la información en el mundo no es mejor por sí solo** (› En qué no están de acuerdo).
- **Se prueba en el aparato de verdad,** con gente que no lo conoce.

## Qué es, y qué es la experiencia de usuario
La **interfaz** (*user interface*, UI) es lo que se ve y se toca para saber y mandar: menús, barras, mapa, íconos, botones. La **experiencia de usuario** (*user experience*, UX) es más amplia: según quienes popularizaron el nombre, [abarca todo el trato de una persona con un producto](https://www.nngroup.com/articles/definition-user-experience/) y no hay que confundirla con la interfaz; una interfaz perfecta no salva un contenido que no está. Como oficio en juegos, el libro de Celia Hodent [la divide en que se pueda usar y que enganche](https://www.routledge.com/The-Gamers-Brain-How-Neuroscience-and-UX-Can-Impact-Video-Game-Design/Hodent/p/book/9780367638184) (*usability* y *engage-ability*) y suma la investigación con jugadores y la ética. Quien hace UX pregunta si se entiende; quien hace UI dibuja y arma las pantallas; en un equipo chico es la misma persona (**deducción**).

Los conceptos de esta página salen de ese índice, del [capítulo de interfaz de Jesse Schell](https://wiki.iis.uj.edu.pl/_media/courses:games:book_of_lenses_ch_15_interface.pdf) (canales de información, respuesta, jugosidad, transparencia), de un [curso de UI y UX para juegos](https://www.lcad.edu/course/ga330/) (bocetos, prototipos, guía de estilo, menús, información en pantalla) y de las guías de accesibilidad de Xbox.

## Las cuatro clases de interfaz
Dos preguntas: ¿está **en la historia** (el personaje la ve)? ¿está **en el espacio** del mundo? En cine, lo primero se llama *diegético*. Los cruces con nombre vienen de [una tesis de Erik Fagerholt y Magnus Lorentzon](https://publications.lib.chalmers.se/records/fulltext/111921.pdf) (2009, hecha con el estudio DICE sobre juegos de disparos); las cuatro palabras que se usan hoy se [difundieron en esta forma](https://www.gamedeveloper.com/design/game-ui-discoveries-what-players-want). La tesis distingue además otras, como las pistas del mundo que hay que interpretar (un arma que humea porque se rompe).

| Clase | Qué es | Ejemplo | Conviene cuando | Qué cuesta |
|---|---|---|---|---|
| Fuera del mundo (*non-diegetic*) | Encima de la imagen, solo la ve quien juega | La vida y la munición, fijas en la pantalla de *Team Fortress 2* | Hay que leer rápido y con precisión; competir, estrategia | Poco; tapa imagen y recuerda que es un juego |
| Dentro del mundo (*diegetic*) | Existe en la ficción y el personaje la ve | El reloj y el mapa en la mano de *Far Cry 2*; la vida en el traje de *Dead Space* | La ficción lo explica y se busca estar ahí | Mucho: modelar, animar y que se lea desde cualquier ángulo |
| Espacial (*spatial*) | Flota en el mundo pero el personaje no la ve | Los contornos de compañeros en *Left 4 Dead* | Hay que señalar *dónde* | Medio; muchas marcas juntas ensucian |
| Meta (del griego «más allá»; nada que ver con la empresa) | Es de la ficción pero se dibuja sobre la pantalla | Sangre en los bordes al recibir daño | Contar el estado del cuerpo sin números | Poco; imprecisa: no dice cuánto |

**Las críticas.** La primera: **no son casillas, sino un continuo.** Kristine Jørgensen pone en un extremo lo superpuesto a la imagen y en el otro lo integrado en el mundo, con mucho en el medio, y dice que sus propios pares [hay que entenderlos como grados, no como opuestos](https://gamestudies.org/1501/articles/backe) (lo cuenta una reseña). La segunda: la ficción no lo decide todo. En la tesis molestó que una pantalla dentro de *Dead Space* nombrara botones del mando, porque mezcla ficción y reglas; y en *The Sims 2* (simulador de vida visto desde arriba) la mayoría de los jugadores que Jørgensen observó [entendía los paneles como información solo para quien juega](https://www.gamedeveloper.com/design/the-user-interface-continuum-a-study-of-player-preference). **Deducción:** las cuatro casillas salieron de juegos de disparos en primera persona y encajan peor en estrategia o cartas, donde no hay un personaje que mire. Casi todos los juegos mezclan clases.

## Qué necesita saber quien juega, y qué sobra
Haz la lista por momento (explorar, pelear, comprar) y marca cada dato:

| Pregunta | Si la respuesta es… |
|---|---|
| ¿Cambia lo que voy a hacer ahora? | Sí: a la vista |
| ¿Cambia pocas veces o solo importa a veces? | Aparece cuando hace falta y se va |
| ¿Se puede ver o oír en el mundo? | Quizá no necesita cartel (pero sí una opción para quien no lo percibe) |
| ¿Solo importa al planear? | A un menú |
| ¿No cambia ninguna decisión? | Fuera |

*Into the Breach* (estrategia por turnos) muestra lo que va a hacer cada enemigo antes de que lo haga, y sus autores [cortaban armas que no sabían explicar en pantalla](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-): «sacrificaríamos ideas buenas por claridad». En *World of Warcraft* (rol en línea), que deja agregar paneles hechos por otros, muchos [suman más información de la que trae](https://www.gamedeveloper.com/design/game-ui-discoveries-what-players-want): quien compite pide datos.

## Las bases
| Concepto | Qué pide |
|---|---|
| Jerarquía (*hierarchy*) | Que se note qué mirar primero: tamaño, contraste, posición |
| Alineación y retícula (*grid*) | Las cosas apoyadas en líneas comunes: se recorre sin buscar (**deducción**) |
| Indicio de uso (*affordance*) | Que lo que se puede tocar lo parezca ([lista](https://gameaccessibilityguidelines.com/full-list/)) |
| Interfaz física y virtual (*physical*, *virtual interface*) | La **física** es lo que se toca y lo que muestra o suena (mando, pantalla); la **virtual**, la capa que hay en medio: menús para elegir y marcadores que informan (Schell) |
| Correspondencia (*mapping*) | Qué produce cada entrada en el mundo y cada cambio del mundo en la pantalla (Schell) |
| Modos (*interface modes*) | El mismo botón o pantalla hace otra cosa según el estado (a pie o en un vehículo, explorando o peleando). Schell pide usar pocos y que se note en cuál se está |
| Agrupar (*grouping*) | Lo que va junto, junto y con la misma forma (el ojo lo ve como un grupo; [Dirección de arte](juegos/direccion-de-arte.md)) |
| Contraste | Cuánto se diferencian dos cosas; separar texto del fondo, también sobre un paisaje que cambia |
| Consistencia | El mismo botón confirma siempre; lo mismo se llama igual; [volver y aceptar en el mismo lugar](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) |
| Respuesta (*feedback*) | Toda acción contesta: en unos [0,1 s se siente inmediata, hasta 1 s se sigue el hilo, pasados 10 s hay que mostrar avance](https://www.nngroup.com/articles/response-times-3-important-limits/) (medido en computadoras, no en juegos) |
| Carga mental (*cognitive load*) | No gastar en la pantalla la cabeza que pide el juego ([El jugador](juegos/jugador.md)) |
| Revelación por partes (*progressive disclosure*) | Lo poco usado, [un paso más adentro](https://www.nngroup.com/articles/progressive-disclosure/) |
| Canales (*channels*) | Qué dato va por dónde: número, barra, color, sonido, vibración (Schell) |
| Transparencia (*transparency*) | Que la interfaz se olvide porque obedece como se espera |
| Errores | Confirmar solo lo que no se deshace (vender, borrar partida) y dejar volver |

Las [diez reglas de usabilidad de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/) (mostrar el estado, hablar como la persona, reconocer antes que recordar…) sirven de repaso; se pensaron para programas, y **deducción:** un juego puede romperlas a propósito cuando la dificultad es el juego (un mapa que hay que dibujar a mano).

**Las leyes, con su medida.**
- **Fitts:** cuanto más lejos y más chico un botón, más se tarda. Con ratón, los [bordes de la pantalla son blancos que no se pasan de largo](https://www.nngroup.com/articles/fitts-law/); con el dedo, no.
- **Hick:** más opciones, más tardanza en elegir. Se usa para recortar menús, pero [es una lectura incompleta](https://www.smashingmagazine.com/2012/02/redefining-hicks-law/); **deducción:** con opciones ordenadas y conocidas pesa poco.
- Valen como sospecha para probar, no como regla para diseñar (**deducción**).

## Letra, íconos y color
### Letra y botones
Los mínimos de una guía son el piso al arrancar; deja agrandarlos.

| Aparato y distancia | Letra mínima | Botón o blanco | Fuente |
|---|---|---|---|
| Consola, desde el sillón (en una pantalla de 1080 puntos de alto) | 26 puntos de pantalla | — | [Guía 101 de Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) (archivada; la vigente está en docs.xbox.com) |
| Computadora y realidad virtual, 1080 | 18 puntos | — | La misma |
| Celular | 18 puntos a 100 por pulgada, y proporcional | — | La misma |
| iPhone y iPad (puntos de Apple, *pt*) | 11 (lo normal, 17) | 44×44 (mínimo 28×28) | [Apple, juegos](https://developer.apple.com/design/human-interface-guidelines/designing-for-games) |
| Apple TV, sillón | 23 (normal 29) | 66×66 (mínimo 56×56) | La misma |
| Android | — | 48×48 *dp* (unos 9 mm), separados 8 | [Google](https://support.google.com/accessibility/android/answer/7101858) |
| Portátil Steam Deck, a 30 cm | 9 puntos de alto en 1280×800 | — | [Valve](https://partner.steamgames.com/doc/steamdeck/compat) |
| Visor de Meta | 14 *px*; cómodo, 18 | 48×48 *dp*; 60×60 los principales; con la mirada, 3 grados del campo de visión | [Letra](https://developers.meta.com/horizon/design/styles_typography/), [manos](https://developers.meta.com/horizon/design/styles_inputs_hit_targets/), [mirada](https://developers.meta.com/horizon/design/eyes-best-practices/) |

La imagen está hecha de puntos (*píxeles*); «1080» quiere decir 1080 puntos de alto. *pt*, *dp* y *px* son las medidas de cada fabricante, que se ajustan solas según lo apretados que estén los puntos en la pantalla. La letra de Xbox se mide de la punta más alta a la más baja. Un televisor puede recortar los bordes: Microsoft deja libre [una franja arriba, abajo y a los lados](https://learn.microsoft.com/en-us/windows/apps/design/devices/designing-for-tv); un teléfono tiene esquinas y cámara que tapan (*zona segura*, *safe area*).

**No es teórico.** *Mass Effect 2* salió con letra [ilegible en televisores viejos](https://www.tomsguide.com/us/BioWare-Mass-Effect-PC-Xbox,news-5754.html) y el estudio dijo que no podía arreglarlo.

### Familias, idiomas e íconos
- **Familias:** **con remates** (*serif*, los piecitos de las letras de un libro), **sin remates** (*sans serif*, la de un cartel), **de ancho fijo** (*monospace*, para cifras que no bailan) y **de adorno** (*display*, para títulos cortos). **Deducción:** dos alcanzan.
- **Letra:** una sin remates como opción aunque el juego use una decorativa, con todos los signos de cada idioma; renglones de no más de 80 signos (40 en chino, japonés o coreano) y 1,5 de *interlineado*, el aire entre renglones ([Xbox 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)).
- **Idiomas largos:** del inglés a otros idiomas europeos el texto crece, y [los textos cortos crecen más](https://www.w3.org/International/articles/article-text-size) (una palabra puede triplicarse). No pongas texto en una caja justa ni dibujado dentro de la imagen.
- **Otros alfabetos:** el árabe y el hebreo van de derecha a izquierda y la interfaz [se espeja](https://docs.godotengine.org/en/stable/tutorials/i18n/internationalizing_games.html). La **pseudolocalización** (reemplazar el texto por uno falso más largo y con acentos) descubre los problemas antes de traducir (misma fuente).
- **Íconos:** [casi ninguno se entiende solo](https://www.nngroup.com/articles/icon-usability/) (casa, lupa, impresora y poco más); ponles nombre visible. Los de los botones del mando cambian según el aparato que se esté usando (Valve).
- **Color:** nunca solo (*daltonismo*: [Xbox 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)); contraste (cuántas veces más luz tiene el tono claro que el oscuro; 1 a 1 es invisible y 21 a 1, negro sobre blanco) de [4,5 a 1 en texto y 3 a 1 en lo grande, y un modo de alto contraste de 7 a 1](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102). Más en [Dirección de arte](juegos/direccion-de-arte.md).

## La información en pantalla
La pantalla de datos sobre la partida se llama *HUD* (*heads-up display*).

| Dato | Cómo suele mostrarse | Cuándo esconderlo |
|---|---|---|
| Vida | Barra, corazones, color en los bordes, el traje del personaje | Llena y sin peligro |
| Munición y habilidades | Número junto al arma o abajo | Fuera de combate |
| Objetivos | Texto corto, marca en el mundo | Ya entendido; que se pueda volver a ver |
| Mapa y minimapa | Esquina, o sacar un mapa | Si el mundo guía solo ([Mundos](juegos/mundos.md): *Ghost of Tsushima*) |
| Marcadores (*waypoints*) | Flecha o ícono en el espacio | Lo ya visitado |
| Avisos | Arriba o al costado, de a uno, con cola | Nunca encima de la acción |
| Números de daño y puntos | Salen del golpe | Que se puedan apagar (**deducción**) |

**Esconder:** por situación (aparece al pelear), por pedido (mantener un botón) o apagable del todo. Con poca pantalla: **deducción:** lo que se mira en plena acción, cerca del centro; lo de consultar, en los bordes. Los avisos usan un canal que no tape, y el mismo dato de peligro va por vista y sonido ([Sonido](juegos/sonido.md)).

## Los menús y la lista de pantallas
Para hacer la lista de un juego, recorre estas filas y quita las que no existen. Cada una contesta una pregunta.

| Pantalla | Qué contesta | Cuidado |
|---|---|---|
| Pantalla de juego (el HUD) | ¿Qué pasa ahora? | La tabla de arriba |
| Arranque y accesibilidad | ¿Puedo leer y oír esto? | Xbox pide [ofrecer las opciones al primer arranque](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) o que ya vengan activadas |
| Principal | ¿Sigo o empiezo? | [Jugar sin atravesar varios menús](https://gameaccessibilityguidelines.com/full-list/); «Continuar» primero |
| Elegir modo, nivel y dificultad | ¿A qué juego ahora? | Decir qué cambia cada opción; poder volver |
| Elegir o crear personaje | ¿Quién soy? | Valores por defecto para empezar rápido; poder cambiar después o avisar que no |
| Ayuda y controles | ¿Cómo se hacía? | A mano desde la pausa; con los botones del aparato en uso |
| Créditos | ¿Quién lo hizo? | Poder saltar y volver |
| Carga | ¿Sigue andando? | Mostrar avance; consejos legibles |
| Pausa | ¿Qué hago sin perder nada? | Que pause (en un juego solo); llevar a opciones y controles |
| Opciones | ¿Cómo lo adapto? | Por grupos (imagen, sonido, controles, idioma, accesibilidad) con ejemplo al cambiar; que se guarden |
| Guardar y cargar | ¿Qué partida es cuál? | Aviso al autoguardar; miniatura, lugar y fecha; guardado a mano además ([lista](https://gameaccessibilityguidelines.com/full-list/)) |
| Mochila (*inventory*) | ¿Qué llevo y qué tiro? | Ver abajo |
| Mejoras y habilidades | ¿En qué gasto? | Mostrar antes y después; poder deshacer o probar |
| Árbol de habilidades (*skill tree*) | ¿Hacia dónde crezco? | Ramas y requisitos visibles; no mostrar todo de golpe si abruma (**deducción**) |
| Mapa | ¿Dónde estoy, qué falta? | Poder marcar; si se acerca y aleja, una lista de lugares además (Xbox 112) |
| Tienda | ¿Cuánto cuesta y qué me llevo? | Precio real claro y confirmación (› Trucos) |
| Diálogos y registro | ¿Qué me dijeron? | Poder releer |
| Derrota, victoria, resultados | ¿Qué pasó y qué sigue? | Volver rápido a intentar |
| Errores y avisos del sistema | ¿Qué falló y cómo sigo? | Decirlo en palabras |
| Salas y compañeros (en línea) | ¿Con quién juego? | Que se pueda avisar sin voz (› Accesibilidad) |

**La mochila es diseño.** En *Resident Evil 4* (acción y terror) el maletín es una cuadrícula donde acomodar es, según una columna de prensa, [parte de la tensión](https://bloody-disgusting.com/video-games/3658221/resident-evil-4-perfected-inventory-system-resident-evil-25/); en una lista sin límite la tensión no existe (**deducción**). Cuántas cosas caben es una [regla del juego](juegos/diseno-de-juegos.md); la pantalla solo la hace manejable: filtrar, ordenar, comparar.

**Elegir en círculo.** Un menú en rueda (*radial menu*) deja todas las opciones a la misma distancia; en un estudio con el mando de Wii [fue más rápido y preferido que el de lista](https://www.eecs.ucf.edu/~jjl/pubs/chertoff.pdf), pero [cuesta más aprenderlo](https://www.nngroup.com/articles/expandable-menus/) y **deducción:** admite pocas opciones.

## Moverse por la interfaz
| Con | Qué cambia | Ejemplo |
|---|---|---|
| Mando (*gamepad*) | Hay un **foco** (*focus*), lo elegido, que [siempre tiene que verse](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/113) y moverse en orden previsible; la lista da la vuelta | *Destiny* (disparos) usa en cambio un [cursor libre que se frena sobre los objetos](https://mein-mmo.de/en/destiny-von-klebrigen-ui-elementen,89554) |
| Ratón y teclado | Precisión, pasar por encima, atajos; todo manejable también solo con teclas | — |
| Dedo | Sin «pasar por encima»; blancos grandes; los botones principales al alcance del pulgar; Epic aconseja [no más de 5 o 6 controles a la vista](https://dev.epicgames.com/documentation/fortnite/designing-for-mobile-in-fortnite) | Celular |
| Mirada | Sin clic: mirar no debe activar (el *toque de Midas*); confirmar con un gesto y [poca reacción al mirar](https://developers.meta.com/horizon/design/eyes-best-practices/) | Visor |
| Manos | Blancos más grandes que con mando (Meta) | Visor |

Los controles del juego en sí son de [Controles y sensación](juegos/controles-y-sensacion.md). El cartel de «pulsa tal botón» sigue al aparato que se está usando.

## Enseñar con la pantalla
Cómo se aprende, en [El jugador](juegos/jugador.md); enseñar con el espacio, en [Niveles](juegos/niveles.md). Los consejos de George Fan, autor de *Plants vs. Zombies* (defensa por torres), [sirven de lista](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan): meter la enseñanza en la partida sin llamarla tutorial; que haga antes que leer; repartir las reglas nuevas a lo largo del juego; con hacerlo una vez suele bastar; **no más de unas ocho palabras** a la vista; mensajes que no interrumpan; mostrar el consejo solo al que se equivoca; no llenar de mensajes; dibujar lo que cada cosa hace; apoyarse en lo que la persona ya sabe.

Súmale: que se pueda **repetir** la explicación y ver los controles y el objetivo cuando se quiera, avanzar el texto al propio ritmo y practicar sin castigo ([lista](https://gameaccessibilityguidelines.com/full-list/)). Un tutorial no siempre ayuda: rinde más en juegos raros ([El jugador](juegos/jugador.md) › *Foldit*).

## Diálogos y subtítulos
Escribirlos es de la [narrativa](juegos/narrativa.md). En la pantalla, según la [guía 104 de Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104): subtítulos para todo lo hablado, activados o activables antes de que suene nada; el nombre de quien habla; hasta 40 signos por renglón y dos renglones; fondo sólido, más o menos transparente a gusto; tamaño ajustable; y **rótulos de sonidos** (*captions*) importantes, con su dirección. Ubisoft encontró que en *Assassin's Creed Origins* [el 60 % de los jugadores activó los subtítulos](https://news.ubisoft.com/en-us/article/1etr8zW1Vo6XCeh0UM5KJO/how-ubisoft-is-putting-the-spotlight-on-accessibility) (70 % en computadora): no son solo para quien no oye.

## Animación y sonido de la interfaz
Un movimiento dice que algo cambió, de dónde viene o que se puede tocar. En aplicaciones se aconseja [de 100 a 500 milésimas de segundo (ms); una respuesta simple, unas 100](https://www.nngroup.com/articles/animation-duration/); **deducción:** en un juego los premios pueden durar más si no bloquean. Schell llama **jugosidad** (*juiciness*) a que cada gesto reciba mucha respuesta. Poder apagar lo que [parpadea, se desplaza solo o sacude](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117). Sonidos distintos para aceptar, negar y avisar ([Sonido](juegos/sonido.md)); los [principios de animación](juegos/animacion.md) y los [efectos](juegos/efectos-visuales.md) valen igual.

## Estilos, con un juego de cada uno
El estilo de la interfaz sale de la [dirección de arte](juegos/direccion-de-arte.md) del juego. El costo es **deducción** salvo donde hay enlace.

| Estilo | Ejemplo | Conviene cuando | Qué cuesta |
|---|---|---|---|
| Mínimo (casi sin nada) | *Ghost of Tsushima* quitó el minimapa; *Pokémon GO* (celular) [sacrifica casi todo el adorno](https://sourcegaming.info/2016/11/24/the-aims-of-ui-sakurais-famitsu-column-vol-515/) para un público amplio | Lo que importa se ve en el mundo, o el público es nuevo | Dibujar poco; mucho en que el mundo y el sonido informen |
| Dentro del mundo | *Dead Space* (terror en 3D): [vida, mochila y armas como parte del traje](https://gamedeveloper.com/design/video-designing-i-dead-space-i-s-immersive-user-interface); *Half-Life: Alyx* (realidad virtual): [la vida en el dorso del guante](https://www.pcgamesn.com/half-life-alyx/vr-design) (observado en video) | La ficción lo justifica | Alto. En *Dead Space* el mapa holográfico [no alcanzó para guiar](https://www.gamedeveloper.com/design/game-ui-discoveries-what-players-want) y sumaron una línea en el suelo |
| Técnico o de ciencia ficción | *Metroid Prime*: el panel es [el visor del casco](https://www.gamedeveloper.com/design/the-user-interface-continuum-a-study-of-player-preference); *Crysis*, el del traje | Primera persona y trajes o máquinas | Medio; las líneas finas y el brillo se leen mal en pantalla chica |
| Ilustrado (dibujado, como un objeto) | *Hearthstone* (cartas, computadora y celular): [una caja de juego de madera](https://hearthstone.wiki.gg/wiki/Design_and_development_of_Hearthstone), tras descartar un primer diseño de pergamino liso, sin relieve (lo cuenta una wiki de fans sobre la charla del equipo) | El juego quiere sentirse un objeto querido; se toca con el dedo | Alto: cada pantalla es dibujo y animación |
| De época | *Pentiment* (aventura, siglo XVI): [seis tipos de letra hechos a mano](https://pcgamer.com/how-pentiments-hand-crafted-fonts-give-pen-and-ink-a-voice), según la clase social del que habla, y un modo de lectura fácil | El tiempo o el lugar son el tema | Muy alto en letra: cada signo se trazó a mano para que el texto se escriba a la vista |
| Retro | *Shovel Knight* (plataformas 2D): imita las consolas de los años 80, de pocos colores y puntos grandes (*8 bits*), y [rompe sus límites donde molestaban](https://www.yachtclubgames.com/blog/breaking-the-nes/): dejó que el personaje pase por encima de la barra, como entonces, y lo cambió donde quedaba raro | El juego es homenaje; pantalla chica | Bajo por pieza; decidir qué límites respetar |
| Recargado y llamativo | *Persona 5* (rol): rojo, negro y blanco, y menús que se mueven. Cada pantalla tiene su diseño, y su director dice que es [«realmente molesto» de hacer](https://pcgamer.com/games/rpg/persona-series-director-says-atluss-flashy-menus-are-actually-really-annoying-to-design) | La pantalla es parte del carácter y hay pocas | Muy alto. Sakurai, creador de *Super Smash Bros.*, lo admira y avisa que [a veces cuesta encontrar lo que se busca](https://sourcegaming.info/2016/11/24/the-aims-of-ui-sakurais-famitsu-column-vol-515/) |

## Accesibilidad del juego entero
Que más gente pueda jugar, no solo que lea los menús. Guías publicadas: las [de Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/guidelines) (cubren texto, contraste, color, subtítulos, navegación, movimiento y más) y la lista abierta [*Game Accessibility Guidelines*](https://gameaccessibilityguidelines.com/full-list/), por niveles. En celular y televisor, además, valen las indicaciones de Apple y de Google (tabla de letra y botones).

| Para | Ofrecer |
|---|---|
| **Ver** | Letra grande y ajustable, alto contraste, nada solo por color, lector de pantalla, sonidos que avisan lo que se ve |
| **Oír** | Subtítulos y rótulos de sonido, volumen separado (efectos, voz, música), avisos visuales, chat de texto |
| **Moverse** | Cambiar controles, mantener en vez de repetir y viceversa, ayudas de puntería, velocidad del juego, todo manejable con un solo tipo de entrada |
| **Entender** | Lenguaje simple, recordatorios, repetir instrucciones, práctica sin castigo, dificultad que se cambia en cualquier momento |

*The Last of Us Part II* (acción en 3D) trae [ajustes agrupados en tres paquetes](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed) (ver, oír, moverse), además de narrador y alto contraste (un *paquete* activa de una vez las opciones de un tipo de necesidad). *Apex Legends* (disparos en equipo) puso [señales que se marcan con un botón](https://gamedeveloper.com/design/respawn-played-with-muted-mics-to-get-i-apex-legends-i-smart-comms-system-just-right) y el equipo las afinó jugando un mes sin micrófono: sirve a quien no habla ni oye y a quien no quiere hablar. La lista pide incluir a gente con discapacidad en las pruebas.

## Trucos que manipulan: dónde está el límite
Un **patrón oscuro** (*dark pattern*) es diseño que sirve a quien hace el juego contra quien lo juega (definiciones y casos en [El jugador](juegos/jugador.md)). En la pantalla: botón de comprar donde suele estar el de seguir; varias monedas que ocultan el precio; cuenta regresiva falsa; salir escondido; premio que se pierde si no vuelves.

- **Caso:** Estados Unidos obligó a Epic a devolver [245 millones de dólares](https://www.ftc.gov/news-events/news/press-releases/2023/03/ftc-finalizes-order-requiring-fortnite-maker-epic-games-pay-245-million-tricking-users-making) (2023): en *Fortnite*, botones confusos hacían comprar con un solo toque. Desde entonces no puede cobrar sin consentimiento claro.
- **Europa:** las autoridades de consumo publicaron en 2025 [principios sobre monedas virtuales](https://commission.europa.eu/news-and-media/news/european-commission-hosts-stakeholders-talks-application-cpc-networks-key-principles-games-virtual-2025-06-03_en): precio claro, no obligar a comprar moneda, respetar el arrepentimiento y cuidar a los chicos. Son la posición de las autoridades, no una ley nueva.
- **El límite (deducción):** ¿la persona elegiría lo mismo si entendiera todo con calma? Lo que exige cada tienda, en [Publicar y sostener un juego](juegos/publicar.md).

## Género, aparato y equipo
| Caso | Qué pesa |
|---|---|
| Disparos y lucha | Poco y en el borde de la vista; leer de un vistazo, en una fracción de segundo |
| Estrategia y gestión (también granja, como *Stardew Valley*) | Mucha información: filtros, resúmenes, paneles que se ordenan |
| Rol | Mochila, mejoras, comparar equipo |
| Rompecabezas y juegos de ratos cortos en el celular | Casi nada en pantalla; botones grandes; se enseña jugando |
| Computadora | Ratón, ventanas y pantallas anchas; dejar mover o agrandar paneles |
| Consola | Sillón: letra grande, foco, margen de televisor |
| Celular | Pulgares, vertical u horizontal, esquinas y cámara, sol y una mano |
| Realidad virtual | Nada pegado a la cabeza: Meta pide [evitar paneles pegados a los movimientos de la cabeza](https://developers.meta.com/horizon/design/mr-design-guideline/) (cansan, en modo con la habitación visible); mejor en objetos o en el mundo |
| Una persona o equipo chico | Pocas pantallas, piezas repetidas (el mismo botón en todas), una letra, pocos colores fijos |

## El orden de trabajo
1. **Lista de lo que hace falta:** datos por momento y pantallas (arriba).
2. **Mapa de pantallas** (*screen flow*): cómo se pasa de una a otra y cómo se vuelve.
3. **Bocetos** (*wireframes*): cajas sin arte.
4. **Prototipo** (*prototype*): en papel o en una versión que responde a los toques; Epic aconseja [probar la base antes del arte](https://dev.epicgames.com/documentation/fortnite/designing-for-mobile-in-fortnite).
5. **Prueba** con gente que no sabe nada (cómo se hace, en [Producir y probar un juego](juegos/produccion.md)).
6. **Guía de estilo:** letra, colores, botones, estados (normal, elegido, pulsado, apagado), sonidos.
7. **Arte final y animación,** y volver a probar con el texto traducido y en el aparato.

## Qué sale mal
| Falla | Caso | Qué hacer |
|---|---|---|
| Letra ilegible a la distancia real | *Mass Effect 2* en televisores viejos; *The Outer Worlds* salió con letra chica y [sumó un control de tamaño en una actualización](https://www.videogamer.com/the-outer-worlds-patch-will-make-its-not-so-tiny-text-into-not-tiny-at-all-text) | Probar desde el sillón y en el aparato; opción desde el primer día |
| Botones que confunden y cobran | *Fortnite* | Confirmar y mantener los lugares |
| Todo dentro del mundo sin que guíe | El mapa de *Dead Space* | Tener plan B |
| Estilo que tapa la función | Riesgo que Sakurai ve en *Persona 5* | Medir cuánto se tarda en encontrar algo |
| Tutorial de párrafos | (deducción) | Las reglas de Fan |
| Menú que no se puede usar con mando o teclado | (deducción) | Recorrerlo sin ratón |
| Texto traducido que se sale | (deducción) | Pseudolocalizar |
| Todo a la vista siempre | (deducción) | La tabla de qué sobra |

## Cómo se comprueba
- **De un vistazo:** mostrar una captura unos segundos y preguntar qué vio primero y qué puede hacer.
- **Distancia y aparato:** en el televisor, el teléfono al sol, el visor; no solo en el monitor.
- **Medidas:** contraste calculado, altura de la letra en una captura (Xbox explica cómo en su guía 101), filtro de daltonismo, escala de grises.
- **Sin un sentido o una mano:** sin sonido; solo teclado; solo mando; una mano.
- **Idiomas:** pseudolocalizado y uno de derecha a izquierda.
- **Con gente:** dar una tarea («equipa esto», «¿cuánta vida te queda?»), mirar dónde se traba, sin ayudar.
- La IA puede contar tocar-hasta-llegar, medir contraste y tamaños y sacar capturas de cada estado; si gusta, lo decide quien dirige.

## En qué no están de acuerdo
- **¿La información en pantalla saca del juego?** Greg Wilson sostuvo en 2006 que el panel clásico impide meterse; Luca Breda, que sin interfaz falta información y que el panel no daña la conexión con el mundo, la ayuda (las dos posturas, [contadas por Jørgensen](https://www.gamedeveloper.com/design/the-user-interface-continuum-a-study-of-player-preference)). Ella, con 22 sesiones, halló que la mayoría la acepta de una forma u otra si da lo necesario a tiempo. Un estudio con *Battlefield 3* (disparos) vio que [sin panel los expertos se metieron más](https://eprints.whiterose.ac.uk/id/eprint/130581/1/chip0179_iacovidesA.pdf) y los novatos no; fueron 24 personas, el resultado quedó en el límite y los autores piden cautela.
- **¿Es mala una interfaz que cuesta usar?** [Las reglas de usabilidad](https://www.nngroup.com/articles/ten-usability-heuristics/) buscan que no cueste. Sakurai contesta que [cada interfaz tiene su fin](https://sourcegaming.info/2016/11/24/the-aims-of-ui-sakurais-famitsu-column-vol-515/): expandir el mundo, dar carácter o facilitar.
- **¿Hace falta tutorial?** Fan lo cree decisivo para quien no juega mucho; el estudio de *Foldit* solo halló efecto claro en el juego más raro.

## Temas que faltan
- **Catálogo de estilos de interfaz con juegos comparados:** qué reglas tiene cada uno y cuánto cuesta. Casos: mínimo, dentro del mundo, ilustrado, técnico, de época, retro, recargado, plano (formas lisas, sin relieve ni sombra), por género.
- **La información en pantalla:** qué y cuándo. Casos: la vida, la munición, el mapa, los números de daño, comparar capturas de varios juegos.
- **Menús y navegación:** mapas de pantallas y foco. Casos: menú de pausa, opciones, rueda de armas.
- **Mochila, tienda, mejoras y árbol de habilidades.** Casos: cuadrícula contra lista, árboles grandes.
- **Tipografía e íconos para juegos:** elegir familias, medir tamaños, idiomas. Casos: letras de juegos con tamaños medidos.
- **Enseñar a jugar:** el primer cuarto de hora. Casos: *Plants vs. Zombies*, juegos de celular.
- **Accesibilidad a fondo,** por sentido y por género. Casos: paquetes de opciones, narrador, rótulos de sonido.
- **Subtítulos.** Casos: estilos de varios juegos.
- **Interfaz en celular y en realidad virtual.** Casos: controles táctiles, paneles en el visor.
- **Ética de la tienda:** con [Publicar y sostener un juego](juegos/publicar.md). Casos: la compra con un toque de *Fortnite*, las monedas virtuales.
- **Animación y sonido de la interfaz:** tiempos, respuesta y jugosidad. Casos: el sonido de un menú, un premio al subir de nivel.
- **Probar la interfaz:** con [producción y pruebas](juegos/produccion.md). Casos: *Apex Legends* sin micrófono, buscar un objeto en un menú con cronómetro.

## Lo que no sabemos
No hallamos estudios con muchos jugadores que comparen estilos de interfaz; el de inmersión es chico y de un solo juego. Varios ejemplos (*Resident Evil 4*, *Hearthstone*, *Alyx*) vienen de prensa o de fans y no del equipo. Las charlas de *Dead Space*, *Destiny* e *Into the Breach* se conocen por resúmenes. No encontramos tamaños mínimos publicados de PlayStation ni de Nintendo. Las leyes de Fitts y Hick no se midieron aquí en juegos.

## Dónde buscar más
- Xbox, guías de accesibilidad: https://learn.microsoft.com/en-us/gaming/accessibility/guidelines
- Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/full-list/
- Celia Hodent, *The Gamer's Brain*: https://www.routledge.com/The-Gamers-Brain-How-Neuroscience-and-UX-Can-Impact-Video-Game-Design/Hodent/p/book/9780367638184
