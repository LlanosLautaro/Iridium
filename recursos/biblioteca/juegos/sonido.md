# El sonido en un videojuego

**Resumen:** la página general del sonido en cualquier juego: qué hace (informar, dar peso, emocionar, situar), la teoría (dentro o fuera del mundo, escucha, silencio), qué pide cada familia (ambiente, clima, pasos, objetos, armas, interfaz, voces), de dónde salen y cómo se diseñan, cómo responde al juego, la mezcla, el orden de trabajo, qué sale mal y cómo se comprueba, también para quien no oye. Al empezar a pensar el sonido y antes de juntar sonidos. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar a pensar cómo suena un juego de cualquier género, antes de juntar sonidos, y para saber qué otra entrada leer.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan equipos de juegos, algunos estudiosos y guías oficiales. **Deducción:** marca lo que sacamos nosotros, sin fuente. La lista de temas se cotejó con los índices de dos manuales de Stevens y Raybould ([el tutorial](https://www.routledge.com/The-Game-Audio-Tutorial-A-Practical-Guide-to-Sound-and-Music-for-Interactive/Stevens-Raybould/p/book/9780240817262) y [el de implementación](https://www.routledge.com/products/9781315772783)), el de [*Sound*, de Michel Chion](https://muse.jhu.edu/book/69148) y el [curso Game Audio 101 de Berklee](https://online.berklee.edu/courses/game-audio-101). La música es otra materia: comparte la mezcla con todo lo demás y se desarrolla en [La música de un videojuego](juegos/musica.md).

## En corto
- **El sonido informa, da peso, emociona y sitúa.** Muchas veces hace varias cosas a la vez.
- **Lo que hay que saber para jugar, nunca solo por el oído:** hay gente que no oye, y gente que juega sin volumen.
- **Primero se decide qué tiene que entender el jugador;** el realismo viene después.
- **Un sonido que se repite idéntico delata al juego:** se varía.
- **Mezclar es decidir qué se calla.** El silencio también se diseña.
- **El sonido entra desde el principio,** no al final.

## Qué hace el sonido en un juego
La estudiosa Kristine Jørgensen lo resume como [apoyo al juego que da distintas clases de información](https://gamestudies.org/0802/articles/jorgensen): avisos de urgencia antes de que pase algo, noticias (buenas, malas o neutras) y respuestas a lo que hiciste (aceptado, rechazado). El reparto en cuatro trabajos es nuestro (**deducción**):

| Trabajo | Qué pregunta contesta | Ejemplo |
|---|---|---|
| **Informar** | ¿Qué pasa, dónde, qué hago? | En Ori and the Will of the Wisps un enemigo [suena 7 o 14 cuadros antes de atacar fuerte](https://asoundeffect.com/ori-will-of-the-wisps-sound/) |
| **Dar peso** | ¿Pasó de verdad? ¿Cuánto pesa? | Un golpe sin sonido se siente hueco; cómo se arma uno, en [Sonidos realistas](juegos/sonidos-realistas.md) |
| **Emocionar** | ¿Qué tengo que sentir? | En Alien: Isolation buscaban que el jugador [dudara todo el tiempo de lo que oye](https://mcvuk.com/development-news/how-alien-isolation-is-using-audio-to-manipulate-player-emotions) |
| **Situar** | ¿Dónde estoy? | Una máquina, un bosque o una taberna se reconocen sin mirar; ver [Cómo se hace el mundo](juegos/mundos.md) |

## La teoría
### ¿El sonido está dentro del mundo?
| Palabra | Qué es | Ejemplo |
|---|---|---|
| **Diegético** | Los personajes podrían oírlo: pertenece al mundo del juego | Pasos, una radio |
| **No diegético** | Solo lo oye quien juega | La música de fondo, el clic de un menú |
| **Transdiegético** (Jørgensen) | [Cruza la frontera](https://gamestudies.org/0802/articles/jorgensen): suena desde dentro y le habla a quien juega, o al revés | Un personaje que dice «no me alcanza el maná» |

Sander Huiberts y Richard van Tol proponen [el modelo IEZA](https://www.gamedeveloper.com/audio/ieza-a-framework-for-game-audio), que cruza esa pregunta con otra: ¿el sonido cuenta algo que **pasa** o cómo es el **lugar** ([resumen](https://en.wikipedia.org/wiki/IEZA_Framework))?

| | Cuenta lo que pasa | Cuenta el ambiente |
|---|---|---|
| **Dentro del mundo** | **Efecto:** un disparo, una puerta | **Zona:** el viento, el murmullo de un mercado |
| **Fuera del mundo** | **Interfaz:** el pitido de poca vida | **Afecto:** la música que marca el ánimo |

Sirve para hacer la lista de un juego: si una casilla está vacía, que sea a propósito (**deducción**).

### Cómo escuchamos
Michel Chion, que estudia el sonido en el cine, distingue [tres maneras de escuchar](https://junyuango.github.io/blog/listen-vibe-and-dance) (leídas en un resumen, no en su libro):

- **Causal:** ¿qué lo produjo? «Eso es vidrio».
- **Semántica:** ¿qué quiere decir? Una palabra, una alarma que ya aprendiste.
- **Reducida:** el sonido por sí mismo: agudo, áspero, largo. Es como escucha quien lo diseña (**deducción**).

Otras ideas suyas que pesan en un juego:

- **Valor añadido:** el sonido [cambia cómo se ve la imagen, y la imagen cómo se oye](https://electroacoustique.ca/en/econtact/19_2/basanta_synchresis/).
- **Síncresis:** lo que se ve y se oye [en el mismo instante se suelda en una sola cosa](https://electroacoustique.ca/en/econtact/19_2/basanta_synchresis/). Por eso un apio partido puede ser un hueso, si cae justo (**deducción**).
- **Acusmático:** un sonido [cuya causa no se ve](https://en.wikipedia.org/wiki/Acousmatic_sound). Un enemigo que solo se oye asusta más que uno a la vista (**deducción**).

En un juego, además, quien escucha es también quien provoca: cada acción suena y esa respuesta le dice si la hizo bien (**deducción**; Chion llama *ergoaudición* a oír lo que uno mismo produce).

### Lo que el oído puede y no puede
- **Ubicar:** el cerebro compara [cuándo llega a cada oído y con qué fuerza](https://en.wikipedia.org/wiki/Sound_localization). Con eso no distingue bien adelante de atrás; ayudan la forma de la oreja y mover la cabeza. Hay filtros que imitan cómo la oreja cambia el sonido (se buscan como *HRTF*) para ubicar con auriculares.
- **Enmascarar:** un sonido [tapa a otro](https://www.sfu.ca/sonic-studio-webdav/cmns/Handbook5/handbook/Mask.html), aun unas milésimas antes o después. Por eso sumar sonidos no suma información.
- **Cansarse:** tras mucho rato [aparecen cansancio o molestia](https://en.wikipedia.org/wiki/Listener_fatigue), aunque no es un diagnóstico clínico. El volumen en el aire se mide en decibeles, y la OMS calcula que [hasta 80 decibeles se puede escuchar 40 horas por semana](https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening), y con 90, solo 4. El juego no sabe a qué volumen está el aparato: no conviene que un susto dependa de ser brutalmente fuerte (**deducción**).

### El silencio
Lo callado hace grande a lo fuerte. El director de audio de Dead Space, Don Veca, buscaba [contraste entre muy fuerte y muy suave](https://gameinformer.com/b/features/archive/2009/12/11/feature-noises-in-the-dark-exploring-the-sounds-of-dead-space.aspx). Un silencio total suele sonar a falla: conviene dejar algo muy bajo (**deducción**). Cómo se logra, en [Sonidos realistas](juegos/sonidos-realistas.md).

## Las familias y qué pide cada una
Cada una es un tema aparte (› Temas que faltan).

| Familia | Qué pide | Cuidado con |
|---|---|---|
| **Ambiente** | Un fondo parejo y detalles sueltos encima, al azar. Dead Space armó uno que [movía sonidos chicos cambiando tono y volumen](https://gameinformer.com/b/features/archive/2009/12/11/feature-noises-in-the-dark-exploring-the-sounds-of-dead-space.aspx) para que no se repitiera | El bucle (un trozo que se repite sin fin) tan corto que se reconoce |
| **Clima** | Capas que crecen y se apagan, y distinta versión adentro y afuera ([ya explicado](juegos/sonido-y-tension.md)). Un **trueno** es aire calentado de golpe que se expande, y como el rayo mide kilómetros [el sonido llega desde partes cada vez más lejanas](https://www.weather.gov/safety/lightning-science-thunder): un chasquido seco dice que pasó cerca; un retumbo, que estaba a varios kilómetros; la demora entre luz y sonido y lo que hacen los juegos con ella, en [El viento y la tormenta](juegos/viento-y-tormenta.md) | Un solo trueno repetido |
| **Pasos y cuerpo** | Varias tomas por piso, ropa aparte, sincronía con el pie ([detalle](juegos/sonidos-realistas.md)). No siempre hace falta todo: en ibb & obb [los saltos no suenan y los pasos llevan el movimiento](https://gamedeveloper.com/audio/ibb-obb-sound-design-post-mortem) | Que canse lo que más se oye |
| **Objetos y puertas** | Distinguir lo que se puede usar y confirmar que se usó | Que todo suene igual de importante |
| **Armas y golpes** | Capas, distancia y la diferencia entre lo propio y lo ajeno ([detalle](juegos/sonidos-realistas.md)); lo que se ve y las reglas son de [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md) | Que en una ráfaga se ensucie |
| **Vehículos y máquinas** | Que el ruido del motor cambie con la velocidad y el esfuerzo, pasando de a poco de una grabación en bucle a otra (**deducción**) | Que se note el bucle |
| **Criaturas y efectos inventados** | Partir de algo real y deformarlo: Dead Space usó [hasta cinco o seis capas de animales por monstruo](https://gameinformer.com/b/features/archive/2009/12/11/feature-noises-in-the-dark-exploring-the-sounds-of-dead-space.aspx) | El monstruo que es un león a la vista |
| **Interfaz** | Corto, claro, del mismo «idioma» que el juego; distinto para aceptar, negar y avisar (**deducción**) | Sonar en cada movimiento del cursor |
| **Voces** | Guion cerrado antes de grabar, muchas variantes de las frases sueltas (en inglés *barks*, «¡granada!»), que se entienda con todo lo demás. Homeworld 3 quiso [humanizar la flota](https://pcgamer.com/homeworld-3-chatter-design-barks) con charla de pilotos en vez del clásico «sí, señor» | Oír la misma frase veinte veces |
| **Multitudes y comentaristas** | Capas de murmullo que responden a lo que pasa; en deportes, frases que se arman con piezas (**deducción**) | Comentar lo que no pasó |

Escribir los diálogos es de la materia de narrativa.

## De dónde salen y cómo se diseñan
| Camino | Qué es | Conviene cuando | Cuesta |
|---|---|---|---|
| **Grabar afuera** | Ir a buscar el sonido real | Un lugar o una máquina propios | Ruido, tiempo, permisos |
| **Hacer en estudio (*foley*)** | [Imitar sonidos cotidianos a mano](https://en.wikipedia.org/wiki/Foley_(filmmaking)): pasos, ropa, objetos | Lo que se oye de cerca | Un cuarto callado y paciencia |
| **Grabar voces** | Actores con guion y dirección | Hay personajes que hablan | Casting, sesiones, traducciones |
| **Sintetizar o por reglas** | Fabricarlo con un programa, [a veces en el momento según el juego](https://splice.com/blog/procedural-audio-video-games/) | Estilo retro, o sonidos que cambian sin parar; pesa poco en memoria | Menos variedad de timbres y más trabajo del procesador |
| **Bibliotecas** | Sonidos hechos, gratis o pagos | Casi siempre como base | Leer la licencia; suenan a otros juegos (**deducción**) |

Las fuentes gratis y sus licencias, en [Sonido y tensión](juegos/sonido-y-tension.md) y [Sonidos realistas](juegos/sonidos-realistas.md), no se repiten acá.

**Diseñar** es elegir, cortar, superponer y deformar hasta que diga lo que hace falta:

- **Con capas:** varios sonidos a la vez, cada uno con un trabajo ([cómo se arman](juegos/sonidos-realistas.md)).
- **Con fuentes raras:** para Inside grabaron [sonidos a través de un cráneo humano](https://www.mcvuk.com/heard-about-how-playdead-used-a-real-human-skull-for-insides-audio/) para que sonaran desde dentro del cuerpo.
- **Sin copiar lo de siempre:** ibb & obb evitó [el «sonido de videojuego»](https://gamedeveloper.com/audio/ibb-obb-sound-design-post-mortem) y buscó que todo pareciera hecho por objetos y fuerzas.
- **Con una guía escrita:** conviene un [documento de diseño de sonido](https://asoundeffect.com/game-audio-design-document/) con los pilares (qué tiene que transmitir), una muestra de cómo debería sonar y cada sistema con sus momentos.

## Cómo responde al juego
En una película el sonido está fijo; en un juego se arma mientras pasa. Se distingue el que [responde a lo que hace el jugador (interactivo) del que sigue lo que hace el mundo (adaptativo)](https://gamestudies.org/0802/articles/jorgensen), distinción que Jørgensen toma de Karen Collins.

| Recurso | Qué hace | Dónde seguir |
|---|---|---|
| **Variar** | Varias tomas al azar, sin repetir la última, y tono y volumen apenas distintos | [Sonidos realistas](juegos/sonidos-realistas.md) |
| **Capas y estados** | Sumar o sacar partes según lo que pasa: tensión, vida, velocidad | Temas que faltan |
| **Distancia** | Menos volumen y agudos, más eco cuanto más lejos | [Sonidos realistas](juegos/sonidos-realistas.md) |
| **Paredes y lugares** | Lo tapado pierde agudos; cada lugar tiene su eco (la *reverberación*). Un motor de juego, el programa que lo hace andar, puede [no calcular ecos solo por la forma del lugar](https://docs.unity.com/en-us/engine/current/manual/audio/overview): se le indica | [Sonidos realistas](juegos/sonidos-realistas.md) |
| **Movimiento** | El [efecto Doppler](https://en.wikipedia.org/wiki/Doppler_effect): un sonido que se acerca suena más agudo | — |
| **Prioridades** | Si no caben todos, suenan los que importan | › La mezcla |
| **El juego escucha** | El sonido puede mandar: en Inside el juego [se adapta a lo que suena](https://www.gamedeveloper.com/audio/video-designing-the-audio-for-i-inside-i-a-game-that-listens), no solo al revés | Temas que faltan |

En 2D vale lo mismo, más simple: alcanza con izquierda y derecha y el volumen según la distancia a la cámara (**deducción**).

**Con qué se arma:** el propio motor del juego o un programa aparte de sonido (**middleware**, como FMOD o Wwise). Un autor que defiende los segundos admite que [el motor alcanza para ciertos juegos](https://www.gamedeveloper.com/audio/audio-middleware-why-would-i-want-it-in-my-game-) y los ve superiores para diálogos y música que cambia (cómo se arma, en [La música que cambia](juegos/musica-que-cambia.md)).

## La mezcla
Mezclar es decidir qué se oye cuando suena todo junto.

- **Por grupos (canales):** efectos, ambiente, voces, música, cada uno con su volumen; en [Godot son los *buses*](https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html), y el que sale no debe pasar de 0 decibeles o distorsiona (es el tope del archivo digital, otra escala que la de los decibeles en el aire de la OMS, más arriba).
- **Bajar lo demás** cuando algo importante suena (en inglés, *ducking*).
- **Por importancia:** Overwatch mira [quién te apunta, te dispara o está cerca](https://www.pcgamer.com/how-overwatch-uses-sound-to-pinpoint-threats-you-cant-see/) y sube sus pasos, a costa de lo demás.
- **Volumen general, opciones y ventana que se mueve:** en [Sonidos realistas](juegos/sonidos-realistas.md).
- **El ambiente y la música suelen ir más bajos de lo que se cree** (**deducción**; lo vivió Hunt, según la misma guía).
- **La memoria y el procesador** también mandan: se comprime, se limita cuántos suenan a la vez y se cargan antes de usarlos (**deducción**; ver [Fluidez y guardado](juegos/fluidez-y-guardado.md)).

## En qué orden se hace
El audio conviene que entre [en la preproducción](https://www.asoundeffect.com/game-audio-pipeline/), cuando todavía se prueban ideas: dejado para el final, sale caro. Lo siguiente es **deducción**, sobre ese punto y el documento de diseño:

1. **Qué tiene que entender y sentir quien juega,** y qué no puede depender del oído.
2. **Los pilares y una muestra** de cómo debería sonar.
3. **La lista de sonidos** (qué evento, con cuántas variantes, quién lo dispara) y sus nombres de archivo.
4. **Sonidos provisorios en el juego** desde el primer [borrador jugable](juegos/borrador-jugable.md): el silencio oculta problemas.
5. **Conseguir o hacer** los definitivos, empezando por el que más se oye y el que más importa.
6. **Programar cómo responden:** variaciones, distancia, lugares, prioridades.
7. **Mezclar jugando,** con todo a la vez.
8. **Probar, pulir y archivar** las fuentes y las licencias.

## Qué cambia según el género (deducción)
| Género | Lo que manda |
|---|---|
| Plataformas | Respuesta inmediata y clara a saltar, caer y recoger; que no canse |
| Terror | El silencio, lo que no se ve, no repetirse |
| Estrategia | Avisos que se distingan entre sí cuando pasa todo a la vez; voces de unidades |
| Disparos y lucha | Saber de dónde viene y quién es; lo propio y lo ajeno distintos |
| Rompecabezas y móvil | Se juega mucho sin volumen: nada puede depender del sonido |
| Deportes y carreras | Motores, público y comentarista que responden |

## Qué sale mal
| Error | Cómo se evita (deducción) |
|---|---|
| Lo que se repite igual | Tomas, azar, capas; probar un minuto entero |
| Todo suena fuerte y nada se entiende | Lista de prioridades y bajar lo demás |
| Lo importante queda tapado | Probar el peor momento de la partida, no un sonido solo |
| Bonito pero no informa | Preguntar qué entendió alguien que jugó sin mirar |
| Realismo que no se lee | Exagerar lo que hay que oír |
| Sonidos de bibliotecas que no pegan entre sí | Emparejar volumen y ambiente; un estilo |
| La voz repetida que cansa | Variantes y esperas mínimas antes de repetir |
| Solo se puede jugar oyendo | › Cómo se comprueba |

Ejemplo: en Hunt las armas [sonaban más de película de cerca y lo deshicieron](juegos/sonidos-realistas.md) porque ya no se podía calcular la distancia.

## Cómo se comprueba
- **Jugar sin mirar:** el director de Overwatch pidió poder jugar [con el monitor casi apagado](https://www.pcgamer.com/how-overwatch-uses-sound-to-pinpoint-threats-you-cant-see/). Es la prueba de que el sonido informa.
- **Jugar sin sonido:** ¿se puede terminar? Las guías de Xbox piden que [lo que se oye y hace falta se exprese por otro medio](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) (imagen con dirección, vibración junto a otra señal).
- **Subtítulos y descripciones:** texto de [todo lo hablado y de los sonidos importantes que no se ven](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104), con quién habla y desde dónde, que se prendan antes de que suene nada.
- **Opciones:** [volúmenes separados, pasar todo a mono (lo mismo por los dos oídos) y sonido espacial (que se oiga de qué lado viene)](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105).
- **Para quien no ve:** un sonido distinto por cada cosa clave ([lista de pautas](https://gameaccessibilityguidelines.com/full-list/)). The Last of Us Part II suma [señales sonoras con su glosario](https://www.playstation.com/en-us/games/the-last-of-us-part-ii/accessibility/).
- **En aparatos distintos:** auriculares, parlante de notebook, teléfono, volumen muy bajo (**deducción**).
- **Lo que la IA puede comprobar sola:** que cada evento suene, que no se repita la toma, que no se pase del tope de sonidos, el volumen y los archivos rotos ([el medidor](juegos/sonidos-realistas.md), [pruebas de un juego](juegos/pruebas-de-un-juego.md)).
- **Lo que solo dice una persona que oye:** si emociona, si cansa, si se entiende.

## En qué no están de acuerdo
- **¿Realista o legible?** En Ori querían un ambiente [no demasiado literal](https://asoundeffect.com/ori-will-of-the-wisps-sound/); Overwatch sube los pasos enemigos aunque en la realidad no suenen más; ibb & obb buscaba que sonaran creíbles [como objetos físicos](https://gamedeveloper.com/audio/ibb-obb-sound-design-post-mortem).
- **¿Quién manda al mezclar, el volumen o la importancia?** En Battlefield: Bad Company [lo más fuerte fija la escala](juegos/sonidos-realistas.md); Overwatch descartó eso porque en su caso [lo más fuerte no era lo más útil](https://www.pcgamer.com/how-overwatch-uses-sound-to-pinpoint-threats-you-cant-see/).
- **¿Todo lo que se mueve tiene que sonar?** Lo habitual es que sí (**deducción**); en ibb & obb dejaron [los saltos sin sonido](https://gamedeveloper.com/audio/ibb-obb-sound-design-post-mortem) para no caer en lo de siempre.

## Lo que no se sabe
- No se leyeron los libros de Chion ni de Collins, solo sus índices o resúmenes; el manual de implementación, solo su índice.
- Los ejemplos pesan hacia juegos de computadora y consola de Europa y Norteamérica. Quedan casi sin investigar el móvil, la realidad virtual, los juegos de mesa digitales, los deportes y los de una persona sola.
- No se encontró una medida general de cuántas variantes hacen falta ni de cuántos sonidos a la vez: depende del juego.
- Con una sola fuente: los datos de cada juego.

## Temas que faltan
- **Teoría y escucha:** cómo se ubica un sonido, cómo se tapa, fatiga; casos: auriculares contra parlantes.
- **Ambiente:** cómo se arman lugares que no se repiten; casos: bosque, ciudad, interior, bajo el agua.
- **Clima:** cómo suena y cómo cambia con lo que pasa; casos: el trueno, la lluvia según el material, el viento.
- **Pasos y cuerpo:** pisos, ropa, respiración; casos: los pasos por piso y los de arriba y abajo.
- **Objetos y puertas:** qué dice cada uno; casos: recoger, abrir, romper.
- **Armas y golpes:** capas y distancia; casos: un disparo, un cuchillo, una explosión.
- **Vehículos y máquinas:** motores que responden; casos: el auto, el tren.
- **Criaturas y efectos inventados:** cómo se construye una voz que no existe; casos: el rugido de un monstruo, un hechizo.
- **Interfaz:** un idioma de sonidos de menú y avisos; casos: aceptar y negar, la alarma de poca vida.
- **Voces:** grabar, dirigir, variar, traducir, *barks*; casos: comentarista deportivo, multitudes.
- **Cómo responde:** variar, capas, estados, prioridades; casos: un sistema de importancia.
- **Espacio y distancia:** ecos, paredes, sonido espacial.
- **Mezcla y volumen:** grupos, bajar, medir.
- **Herramientas:** motor contra middleware; cómo se conecta.
- **Accesibilidad sonora:** subtítulos, señales visuales, jugar sin ver.
- **Trabajo en equipo:** encargar, nombrar, entregar y archivar.

## Dónde buscar más
- El modelo IEZA, de sus autores: https://www.gamedeveloper.com/audio/ieza-a-framework-for-game-audio
- Entrevistas largas a equipos de sonido de juegos: https://www.asoundeffect.com/
- Las pautas de accesibilidad de Xbox para juegos: https://learn.microsoft.com/en-us/gaming/accessibility/guidelines
