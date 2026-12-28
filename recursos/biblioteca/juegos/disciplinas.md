# Cómo se hace un videojuego: el mapa de las disciplinas

**Resumen:** el mapa de todas las disciplinas con las que se hace un videojuego: qué hace cada una, qué necesita de las otras y qué les da, cuándo entra, en qué orden aprenderlas, qué cambia entre una persona y un equipo, en qué no se ponen de acuerdo y por dónde empezar según lo que uno quiera hacer. Es la puerta de entrada a la parte Juegos. Al empezar de cero, al repartir el trabajo y para saber qué otra entrada leer. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar de cero con los juegos, al repartir el trabajo de uno y para saber qué otra entrada leer.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Sale de planes de carrera de España, Reino Unido, Argentina, Estados Unidos, Francia y Uruguay, del marco de la IGDA (la asociación internacional de quienes hacen juegos), de dos manuales vistos por su índice (Jesse Schell, *The Art of Game Design*, y Tracy Fullerton, *Game Design Workshop*) y de cómo se presentan algunos estudios y congresos. Las carreras: UPC (Politécnica de Cataluña) y UCM (Complutense de Madrid), Abertay (Escocia), UNPAZ (Universidad de José C. Paz, Argentina), DigiPen (Estados Unidos), ENJMIN (Francia) y UTU (Uruguay). **Deducción:** marca lo que sacamos nosotros, sin fuente.

## En corto
- **Un videojuego junta oficios distintos:** pensar las reglas, contar, dibujar, sonar, programar, organizar, probar y hacerlo llegar a la gente.
- **No hay una división oficial.** La IGDA propone nueve temas centrales y avisa que [se puede ordenar de otras maneras](https://web.archive.org/web/20101231013823/http://wiki.igda.org/images/e/ee/Igda2008cf.pdf).
- **Disciplina no es persona:** una sola puede hacer varias, y en un equipo grande una se parte en muchos puestos.
- **Casi todo necesita de casi todo.** Lo que se cambia tarde en reglas o en el espacio obliga a rehacer arte y sonido (**deducción**).
- **Para empezar, terminar algo chico** enseña más que dominar una sola cosa (**deducción**; ver › Por dónde empezar).

## Qué es una disciplina y de qué está hecho un juego
Una **disciplina** es un saber con sus métodos (el sonido, la programación). Un **rol** o puesto es lo que hace una persona en un equipo (diseñador de niveles, sonidista).

Jesse Schell, en *The Art of Game Design*, dice que todo juego tiene [cuatro elementos](https://web.cs.wpi.edu/~rich/courses/imgd4000-d09/lectures/schell-GDC09.pdf) (la **tétrada**): **mecánicas** (las reglas y lo que se puede hacer), **historia**, **estética** (lo que se ve, se oye y se siente) y **tecnología** (con qué está hecho, sea código o cartón). La IGDA lo mira por [tres lados](https://web.archive.org/web/20101231013823/http://wiki.igda.org/images/e/ee/Igda2008cf.pdf): **diseñar** el juego, **desarrollarlo** (construirlo, con técnica y arte) y **estudiarlo** como obra cultural.

**Cómo se tocan (deducción):**

```
            qué se quiere que viva quien juega
                          |
 reglas y espacios  <-->  relato y personajes
         |                      |
 programación  <-->  imagen y sonido
         |                      |
   producción y pruebas sostienen todo --> publicar y sostener
```

## Las palabras que hay que tener
Los temas salen de los índices de [Fullerton](https://www.routledge.com/link/link/p/book/9781032607016) y [Schell](https://web.cs.wpi.edu/~rich/courses/imgd4000-d09/lectures/schell-GDC09.pdf) y del [plan de la UPC](https://www.upc.edu/grau/es/346/grado-en-diseno-y-desarrollo-de-videojuegos.pdf); las explicaciones son nuestras (**deducción**). Entre paréntesis, en inglés, para buscar.

| Palabra | Qué quiere decir |
|---|---|
| Mecánica (*mechanic*) | Lo que se puede hacer y cómo responde el juego: saltar, comprar, apostar |
| Elementos formales (*formal elements*) | Lo que hace que algo sea un juego: quiénes juegan, objetivo, reglas, recursos, límites, resultado |
| Elementos dramáticos (*dramatic elements*) | Lo que engancha: el desafío, el relato, los personajes |
| Conflicto (*conflict*) | Lo que impide llegar al objetivo de una: un rival, un reloj, un recurso que no alcanza |
| Sistema y su dinámica (*system dynamics*) | Partes que se afectan entre sí; lo que pasa al juntarlas puede no estar escrito en ninguna regla |
| Experiencia del jugador (*player experience*; en los equipos, UX, de *user experience*) | Lo que siente y entiende quien juega, que es lo que se busca; las reglas son el medio |
| Equilibrio (*balance*) | Que ninguna opción sobre y que no sea ni imposible ni regalado |
| Prototipo (*prototype*) | Una versión fea y rápida para probar una idea |
| Iterar (*iteration*) | Repetir: hacer, probar con gente, corregir |
| Prueba de juego (*playtesting*) | Mirar jugar a otros para saber qué entienden y qué disfrutan |
| Documento de diseño (*design document*) | Lo escrito sobre el juego para que el equipo se ponga de acuerdo; puede ser una hoja |
| Accesibilidad (*accessibility*) | Que pueda jugar gente con distintas capacidades |
| Motor (*engine*) | El programa base que ya dibuja, suena y calcula choques, sobre el que se arma el juego (Unity, Unreal, Godot) |

## El mapa
En cada tabla, **Necesita** es lo que le llega de otras, **Entrega** lo que les da, y **Entra** cuándo suele empezar a pesar: *idea*, *preproducción* (se planea y se hacen prototipos), *producción* (se construye), *final* (se pule y se prueba) o *después* (ya publicado). Las tres columnas son **deducción**: orientan, no son una norma.

### Pensar el juego
| Disciplina y qué hace | Necesita | Entrega | Entra |
|---|---|---|---|
| **Diseño de juegos:** inventa reglas, objetivos y decisiones; documenta y ajusta ([El diseño de juegos](juegos/diseno-de-juegos.md)) | Saber para quién es; que programación las haga jugables; pruebas | Lo que todos construyen | Idea |
| **Sistemas y equilibrio:** progresión, dificultad, economía del juego | Reglas andando y datos de partidas | Números que programación carga y pruebas revisa | Preproducción |
| **Combate y conflicto:** cómo se pelea o se compite, con o sin violencia ([El combate y el conflicto](juegos/combate.md)) | Reglas, niveles y la IA de enemigos | Encuentros para animar, sonar y probar | Preproducción |
| **Niveles y mapas:** el espacio donde se juega ([Niveles y mapas](juegos/niveles.md), [Diseñar un mapa](juegos/mapas.md)) | Movimiento y reglas fijos; piezas de arte | Planos y una maqueta jugable hecha con cajas, para entornos, luz y sonido | Preproducción |
| **Mundos:** la estructura que une los lugares ([Cómo se hace el mundo](juegos/mundos.md), [Un mundo que cambia](juegos/mundo.md), [Generar un mundo](juegos/generar-mundos.md)) | Diseño, niveles, relato y técnica | El marco de tamaño y recorrido | Preproducción |
| **Historia y narrativa:** el relato, las misiones y los diálogos ([Historia y narrativa](juegos/narrativa.md), [Historia y personajes](juegos/historia-y-personajes.md)) | Saber qué puede hacer el jugador | Guion, tono y ficción para arte, sonido y niveles | Idea |
| **Personajes:** quiénes son, qué quieren y cómo actúan ([Personajes](juegos/personajes.md), [Historia y personajes](juegos/historia-y-personajes.md)) | Relato y dirección de arte | Fichas para modelar, animar, grabar y programar | Preproducción |
| **El jugador y la experiencia (psicología, UX):** emociones, atención, aprendizaje, investigar a quienes juegan ([El jugador](juegos/jugador.md)) | Gente que pruebe | Qué confunde, aburre o emociona | Idea, y todo el tiempo |

### Que se vea
| Disciplina y qué hace | Necesita | Entrega | Entra |
|---|---|---|---|
| **Dirección de arte:** el estilo y que todo parezca el mismo juego ([Dirección de arte](juegos/direccion-de-arte.md)) | La idea, el relato y lo que la máquina aguanta | Guía de estilo y referencias | Idea |
| **Arte conceptual:** bocetos de lo que se va a hacer | Dirección y personajes | Dibujos para quien produce | Preproducción |
| **Arte 2D** (dibujo, pixel art, fotografía de referencia) y **3D** (modelar, texturas, materiales, escaneo con fotos) ([Hacer el arte](juegos/hacer-el-arte.md), [El arte con recursos gratis](juegos/arte.md)) | Concepto y límites técnicos | Personajes, objetos y piezas | Producción |
| **Diseño gráfico y tipografía:** letras, íconos, carteles, logotipo ([IGDA](https://web.archive.org/web/20101231013823/http://wiki.igda.org/images/e/ee/Igda2008cf.pdf), UPC) | El estilo | Lo que se lee en la interfaz y en la tienda | Preproducción |
| **Entornos:** terreno, arquitectura y vestir los lugares ([Los entornos](juegos/entornos.md)) | Plano de niveles y piezas | Lugares que se reconocen | Producción |
| **Animación:** cuerpo, manos, cara ([La animación en un videojuego](juegos/animacion.md), [Esqueletos y animaciones](juegos/esqueletos-y-animaciones.md), [Manos y armas](juegos/manos-y-armas.md)) | Modelos con esqueleto; que programación las dispare | Movimientos que responden y se leen | Producción |
| **Luz y cámara:** iluminar, encuadrar, escenas ([Luz, cámara e imagen](juegos/luz-y-camara.md)) | Espacio armado y estilo | Lo que guía la mirada y el clima de cada lugar | Producción |
| **Efectos visuales:** humo, fuego, fogonazos, magia ([Los efectos visuales](juegos/efectos-visuales.md), [Impactos](juegos/impacto-de-balas-y-golpes.md)) | Saber qué pasó en el juego | Señales que se entienden | Producción |
| **Arte técnico:** el puente entre arte y programación: herramientas, *shaders* (programas que dibujan superficies), rendimiento ([Gráficos y rendimiento](juegos/graficos.md)) | Arte y motor | Que las piezas entren y anden ([puesto de Unity](https://learn.unity.com/tutorial/the-games-production-cycle)) | Preproducción |
| **[Interfaz](juegos/interfaz.md) (UI):** menús, información en pantalla, mapa y accesibilidad (que más gente pueda jugar) | Reglas y estilo | Cómo el jugador sabe y manda | Preproducción |

### Que se oiga
| Disciplina y qué hace | Necesita | Entrega | Entra |
|---|---|---|---|
| **Diseño de sonido:** efectos, ambiente, mezcla y su conexión al juego ([El sonido en un juego](juegos/sonido.md), [Sonido y tensión](juegos/sonido-y-tension.md), [Sonidos realistas](juegos/sonidos-realistas.md)) | Animaciones y eventos del código | Aviso, peso y lugar | Producción (conviene antes) |
| **Música:** temas, y música que cambia con lo que pasa ([La música de un videojuego](juegos/musica.md)) | El tono y los momentos del diseño | Emoción y ritmo | Preproducción |
| **Voces y actuación:** grabar diálogos y movimientos de actores | Guion cerrado | Audio y gestos para animación | Producción |

### Que funcione
| Disciplina y qué hace | Necesita | Entrega | Entra |
|---|---|---|---|
| **Bases:** matemáticas, física e informática (algoritmos, datos, sistemas operativos), lo que sostiene mover, chocar y dibujar (lo cursan UPC, UCM y [DigiPen](https://redmond-digipen-catalog.cleancatalog.io/computer-science/bachelor-of-science/computer-science-and-game-design)) | — | Cálculos para todo lo de abajo | Antes de programar en serio |
| **Programación del juego:** las reglas en código, controles, guardado ([Programar un juego](juegos/programacion.md), [Elegir el motor](juegos/motor.md), [Fluidez y guardado](juegos/fluidez-y-guardado.md)) | Diseño claro | El juego que anda | Preproducción |
| **Controles y sensación:** que responder dé gusto ([Controles y sensación](juegos/controles-y-sensacion.md), [Manos y armas](juegos/manos-y-armas.md)) | Código, animación y sonido juntos | La mano del jugador | Preproducción |
| **Motores y herramientas:** elegir o construir el programa base y los editores | Saber qué juego es | Editores para que otros produzcan | Preproducción |
| **[IA de personajes](juegos/ia-de-personajes.md):** percibir, decidir y moverse; a veces con aprendizaje automático (programas que aprenden de ejemplos; [UCM](https://www.ucm.es/estudios/2025-26/grado-videojuegos2019-estudios-estructura) lo cursa) | Reglas y niveles | Enemigos y habitantes que se comportan | Producción |
| **[Gráficos](juegos/graficos.md):** dibujar cada cuadro y que sea rápido | Dirección de arte | La imagen dentro del presupuesto de la máquina | Preproducción |
| **Física y sistemas:** choques, clima, fuego, simulación ([Clima, física y sistemas](juegos/naturaleza-y-sistemas.md)) | Diseño que diga qué importa | Un mundo que reacciona | Producción |
| **[Redes y multijugador](juegos/multijugador.md):** jugar con otros, servidores, retraso, trampas | Reglas pensadas para varios desde el principio | Partidas compartidas | Preproducción |
| **Datos:** guardar y leer lo que pasa en las partidas (analítica) | Que el juego anote lo que pasa en cada partida | Dónde se traba o abandona la gente | Final y después |
| **Plataformas:** consola, móvil, realidad virtual o aumentada | Equipos y reglas de cada tienda | Versiones que andan en cada una | Preproducción |

### Que se haga y llegue
| Disciplina y qué hace | Necesita | Entrega | Entra |
|---|---|---|---|
| **Producción:** plan, plazos, alcance, equipo, comunicación ([Producir y probar un juego](juegos/produccion.md), [Un borrador jugable](juegos/borrador-jugable.md)) | Estimaciones de todos | Orden y prioridades | Idea |
| **Pruebas y calidad (QA):** buscar errores y probar con gente ([Producir y probar un juego](juegos/produccion.md), [Un jugador automático](juegos/pruebas-de-un-juego.md)) | Versiones que se puedan jugar | Fallos y dudas, a quien toque | Preproducción y sobre todo al final |
| **Negocio y finanzas:** cómo funciona la industria, modelo de cobro, presupuesto, presentar la idea y tratar con editoras (las empresas que financian y venden) ([Publicar y sostener un juego](juegos/publicar.md)) | Alcance y público | Con qué y para qué se paga | Idea |
| **Marketing y distribución:** tiendas, página, difusión ([Publicar y sostener un juego](juegos/publicar.md)) | Capturas, mensaje y fecha | Gente que llega al juego | Antes de terminar |
| **Legal:** derechos, contratos, edades ([Publicar y sostener un juego](juegos/publicar.md)) | Lista de lo que se usa y de quién es | Que se pueda publicar | Idea y final |
| **Localización:** traducir y adaptar ([Publicar y sostener un juego](juegos/publicar.md)) | Textos separados del código | El juego en otros idiomas | Final |
| **Comunidad y soporte:** atender a quienes juegan, actualizar | Un juego publicado | Pedidos y fallos de la calle | Después |

### Mirar los juegos
| Disciplina y qué hace | Necesita | Entrega | Entra |
|---|---|---|---|
| **Historia, géneros y crítica:** qué se hizo antes y cómo se analiza ([El estudio de los juegos](juegos/estudio-de-juegos.md)) | Jugar mucho y de todo | Referencias y vocabulario común | Idea |
| **Juegos y sociedad:** cultura, representación, ética ([la misma entrada](juegos/estudio-de-juegos.md)) | Historia y psicología | Preguntas sobre a quién afecta y cómo | Idea |
| **Juegos serios y gamificación:** juegos para enseñar, curar o entrenar, y usar recursos de juego fuera de ellos ([la misma entrada](juegos/estudio-de-juegos.md)) | Un experto en el tema de afuera | Otro fin para los mismos oficios | Idea |
| **Narrativa transmedia y medios audiovisuales:** cine, y contar entre juego, serie o cómic ([Historia y narrativa](juegos/narrativa.md)) | Relato y derechos | Lenguaje de cámara y otros soportes | Idea |

Abajo de todo hay bases que las carreras piden y no son de juegos: dibujo ([UCM](https://www.ucm.es/estudios/2025-26/grado-videojuegos2019-estudios-estructura)), escritura ([DigiPen](https://redmond-digipen-catalog.cleancatalog.io/computer-science/bachelor-of-science/computer-science-and-game-design)), inglés, ética, liderazgo y cómo investigar ([UNPAZ](https://www.unpaz.edu.ar/sites/default/files/inline-files/2022-07-20%20Planesdeestudioa4Lic%20Videojuegos.pdf)).

## En qué momento entra cada cosa
No hay un modelo único de etapas; Unity propone [cuatro](https://learn.unity.com/tutorial/the-games-production-cycle): **preproducción** (ideas, prototipos y documento de diseño), **producción**, **postproducción** (probar, ajustar y pulir) y **operación** (parches y novedades ya publicado, pesado en los juegos que viven como servicio). Fullerton dedica capítulos aparte a [equipos y etapas](https://www.routledge.com/link/link/p/book/9781032607016).

Los dos manuales dan capítulos a hacer versiones de prueba o repetirlas, probar y equilibrar ([Fullerton](https://www.routledge.com/link/link/p/book/9781032607016), [Schell](https://web.cs.wpi.edu/~rich/courses/imgd4000-d09/lectures/schell-GDC09.pdf)).

No todas duran lo mismo: el audio, los diálogos y la captura de movimiento suelen ocupar [períodos cortos](https://en.wikipedia.org/wiki/Video_game_development), y las pruebas acompañan todo y pesan más cerca del final.

Dentro de una disciplina también hay orden. Para un nivel, [The Level Design Book](https://book.leveldesignbook.com/process/overview) pone preproducción, combate (si lo hay), plano, una maqueta jugable hecha con cajas, lo que pasa, luz, arte del entorno y publicar, y avisa que vestir antes de tiempo sale caro.

## Una persona, un equipo chico o uno grande
| | Qué cambia | Ejemplo |
|---|---|---|
| Una persona | Hace o consigue de todo; el alcance lo fija lo que menos sabe (**deducción**) | Eric Barone hizo *Stardew Valley* como [diseñador, programador, artista, escritor y compositor](https://gamedeveloper.com/design/road-to-the-igf-concernedape-s-i-stardew-valley-i-) durante más de cuatro años |
| Equipo chico | Cada uno lleva varias disciplinas y algunos puestos no existen | *Hollow Knight*: [cuatro personas](https://mcvuk.com/when-we-made-hollow-knight/) en lo central, con dibujos extra de pasantes |
| Equipo grande | Puestos especializados y gente que coordina | Creative Assembly tiene [un equipo de arte técnico](https://www.mcvuk.com/creative-assemblys-jodie-azhar-on-how-technical-artists-influence-every-part-of-a-games-visuals-and-how-to-become-one/) para *Total War*; en estudios chicos ese puesto puede no existir |

En los equipos en general, de tres a cien personas o más, abundan los artistas, después programadores, diseñadores y sonido, y es común [encargar afuera](https://en.wikipedia.org/wiki/Video_game_development) partes como voces o música (una sola fuente). Un **perfil en T** es saber un poco de todo y mucho de una cosa (**deducción:** sirve para hablar con quien sabe otra cosa).

## En qué no se ponen de acuerdo
- **¿Cuánto de todo y cuánto de una?** La IGDA recoge la queja de la industria de que hay egresados que [saben un poco de cada cosa y nada a fondo](https://web.archive.org/web/20101231013823/http://wiki.igda.org/images/e/ee/Igda2008cf.pdf), y no fija una lista que todos deban aprender. La tecnicatura de [UTU](https://eduterciaria.utu.edu.uy/wp-content/uploads/2026/02/tecnicatura-en-diseno-de-videojuegos-plan-de-estudios.pdf), en Uruguay, apunta a un perfil versátil.
- **¿El relato es disciplina propia?** La [IGDA](https://web.archive.org/web/20101231013823/http://wiki.igda.org/images/e/ee/Igda2008cf.pdf) y el congreso [GDC](https://gdconf.com/program/) le dan lugar aparte; la maestría francesa ENJMIN tiene [seis especialidades](https://enjmin.cnam.fr/formations/master-audiovisuel-medias-interactifs-numeriques-jeux/presentation/) (sonido, imagen, UX, diseño, gestión y programación) y ninguna de relato.
- **¿Narrativa y guion son lo mismo?** En una [nota de Ubisoft](https://news.ubisoft.com/en-gb/article/7m412GLSbfkaT0YheRYLVG), alguien de dirección narrativa dice que diez diseñadores narrativos dan diez respuestas, y quien dirige un estudio chico, que no necesitan separar narrativa, diseño y guion.
- **¿Dónde va la interfaz?** La IGDA la pone dentro del diseño de juegos; ENJMIN le da especialidad a la experiencia de usuario; la GDC la suma al diseño.
- **¿Quién prueba?** La IGDA pone la parte técnica de las pruebas en programación; la GDC pone el control de calidad en producción; [Abertay](https://www.abertay.ac.uk/study-apply/how-to-apply/terms-and-conditions/terms-and-conditions-2025-entry/ba-with-honours-in-game-design-and-production-terms-and-conditions/) lo une a la investigación de usuarios.
- **¿El arte técnico es arte o programación?** Quienes lo hacen suelen venir de [una u otra carrera](https://www.mcvuk.com/creative-assemblys-jodie-azhar-on-how-technical-artists-influence-every-part-of-a-games-visuals-and-how-to-become-one/).
- **¿Por dónde arranca la carrera?** [UPC](https://www.upc.edu/grau/es/346/grado-en-diseno-y-desarrollo-de-videojuegos.pdf) pone en primer año programación, matemáticas, física, diseño, modelado y narrativa; [UCM](https://www.ucm.es/estudios/2025-26/grado-videojuegos2019-estudios-estructura), sobre todo programación, matemáticas, dibujo y diseño; [UNPAZ](https://www.unpaz.edu.ar/sites/default/files/inline-files/2022-07-20%20Planesdeestudioa4Lic%20Videojuegos.pdf), primero cultura, literatura, medios y comunicación.

## En qué orden aprenderlas
No encontramos un orden respaldado por todos. Proponemos (**deducción**), para quien no sabe nada:

1. **Jugar mirando cómo está hecho,** y algo de historia y géneros.
2. **Diseño de juegos** en papel: reglas, probarlas con alguien.
3. **Programación básica** en un motor, lo suficiente para mover algo.
4. **Un juego diminuto terminado,** con arte y sonido prestados. Derek Yu (*Spelunky*) sostiene que, para quien quiere vender juegos propios, [aprender a terminarlos](https://gamedeveloper.com/design/-i-spelunky-i-designer-want-to-be-an-indie-then-learn-how-to-finish-games-reliably) es el paso más difícil.
5. **Niveles, arte y sonido,** con uno como fuerte.
6. **Producción, pruebas con gente y publicar.**
7. **Lo especializado** (redes, gráficos, IA, captura de actores) cuando un juego lo pida.

## Por dónde empezar según lo que quieras hacer (deducción)
| Quieres | Empieza por | Después |
|---|---|---|
| Hacer un juego propio, a solas | Diseño, programación básica y un juego diminuto | Arte y sonido lo justo, publicar |
| Inventar juegos | Diseño de juegos, en papel | Niveles, sistemas, el jugador, algo de código |
| Programar juegos | Programación y matemáticas | Motores, física, IA, gráficos o redes |
| Dibujar o modelar | Dibujo, color y composición | Un estilo, 2D o 3D, animación, arte técnico |
| Contar historias | Escritura y análisis de juegos | Narrativa, personajes, niveles |
| Hacer sonido o música | Grabar, editar o componer | Cómo se conecta al juego; música que cambia |
| Organizar equipos o vender | Producción y negocio | Pruebas, marketing, legal |
| Un juego para enseñar o entrenar | Juegos serios y alguien que sepa el tema | Diseño y pruebas con el público real |

## Qué sale mal (deducción)
- **Creer que la idea basta:** sin quien la construya y la pruebe, no hay juego.
- **Dejar el sonido, las pruebas o la traducción para el final:** salen caros de sumar.
- **Vestir antes de saber si se juega** (ver el orden de los niveles, arriba).
- **Planear como un equipo grande siendo uno solo.**

## Cómo se comprueba que el mapa está completo (deducción)
Antes de arrancar un juego, pasa fila por fila y anota quién hace cada disciplina, si se consigue hecha o si no se necesita. Una fila sin respuesta es un problema que va a aparecer tarde.

## Lo que no se sabe
- No encontramos una fuente que diga, disciplina por disciplina, qué necesita, qué entrega y cuándo entra: esas columnas son nuestras.
- El marco de la IGDA es de 2008 y no se encontró uno más nuevo publicado; dice de sí mismo que no está completo.
- De los manuales se vieron índices y resúmenes de capítulos, no el texto.
- Las carreras y estudios miran sobre todo a Europa y Norteamérica y a equipos con computadora; no se revisaron planes de Asia, África ni Brasil.

## Temas que faltan

## Dónde buscar más
- El marco de la IGDA, con los temas de cada área: https://web.archive.org/web/20101231013823/http://wiki.igda.org/images/e/ee/Igda2008cf.pdf
- Las áreas del congreso GDC: https://gdconf.com/program/
- Los puestos de un equipo y las etapas, para principiantes: https://learn.unity.com/tutorial/the-games-production-cycle
