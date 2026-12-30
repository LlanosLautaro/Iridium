# Animar la cara y las expresiones en un videojuego

**Resumen:** cómo se anima una cara en cualquier juego: qué se mueve, mirada y parpadeo con sus medidas, boca y habla en varios idiomas, cómo se arma una expresión (huesos, formas esculpidas, FACS), a mano, con captura, desde la voz o con IA, pasar de un gesto a otro, caricatura, pixel art, retratos y personajes sin cara, cuánta cara según la distancia, muchos personajes con poco, y qué sale mal. Antes de decidir qué caras tendrá el juego, y cuando una se ve muerta. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** antes de decidir si los personajes tendrán cara y con cuánto detalle, al sumar diálogos hablados, retratos o doblaje, y cuando una cara se ve muerta, los ojos no miran o la boca no acompaña la voz.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. «El equipo cuenta» es algo dicho por quienes hicieron el juego; «la prensa cuenta», por un medio; «la empresa cuenta», por quien vende la herramienta; **deducción:** es nuestro, sin fuente. La materia de la que cuelga esta página es [La animación](juegos/animacion.md). Qué **comunica** una cara o un gesto es de [Los personajes](juegos/personajes.md); acá, cómo se mueve.

## En corto
- **Primero se decide cuánta cara hace falta:** de eso salen el costo y el método.
- **Los ojos antes que la boca** (deducción): a quién mira, cuándo parpadea, qué hacen cejas y párpados.
- **La boca se puede automatizar; la actuación se dirige.** Varios juegos grandes automatizan y después retocan; otros apuestan a capturar y no tocar.
- **Una cara sola no asegura que se entienda la emoción:** van con ella el cuerpo, la voz y lo que está pasando.
- **Sin cara también se puede:** máscara, casco, robot o silueta, si el cuerpo y la voz hacen el trabajo.
- **Dos palabras de toda la página:** un **cuadro** es cada una de las imágenes que se muestran, decenas por segundo; el ***rig*** es el conjunto de controles con que se mueve un personaje.

## Qué se mueve en una cara
| Parte | Qué hace | Si falta (deducción) |
|---|---|---|
| **Ojos** | Miran a algo, saltan de un punto a otro | El personaje no está ahí |
| **Párpados** | Parpadean, se abren o se aprietan | Mirada de muñeco |
| **Cejas y frente** | Marcan sorpresa, enojo, esfuerzo, y acentúan palabras | La cara habla solo de la boca para abajo |
| **Boca, mandíbula y lengua** | Forman los sonidos y buena parte del gesto | La voz parece de otro |
| **Cabeza y cuello** | Asienten, se inclinan, siguen la mirada | Un busto que habla |

**Qué importa más.** No hallamos un estudio que ponga todas las partes en orden. Lo que sí hay:
- **Ojos.** Quien armó el sistema de personajes de *Half-Life 2* [empezó por ellos, y el equipo cuenta que sin eso no lograban que un personaje pareciera mirarte](https://www.pcgamer.com/meet-the-minds-behind-half-life-2/4).
- **La parte de arriba.** En un estudio con 129 estudiantes, [una cara animada que no movía cejas ni párpados al hablar resultó más inquietante](https://vbn.aau.dk/ws/files/63140615/Facial_expression_of_emotion_and_perception.pdf), sobre todo al mostrar miedo, tristeza, asco o sorpresa; con enojo y alegría la diferencia fue menor o no se notó (Tinwell y otros; participaron solo hombres).
- **La boca pide más piezas,** que no es lo mismo que importar más: para un *rig* de huesos, Speech Graphics, que vende animación desde la voz, da como regla [al menos 12 a 16 huesos solo en los labios, y unos 100 en toda la cara](https://80.lv/articles/animating-speech-mastering-facial-rigging-guidelines-for-game-developers) para que se mueva bien.

## La mirada y el parpadeo
Al mirar alrededor el ojo no se desliza: [pega saltos (**sacadas**) dos o tres veces por segundo](https://en.wikipedia.org/wiki/Saccade).

| Medida de una persona | Valor | De dónde sale |
|---|---|---|
| Tamaño de un salto | Entre 1° y 45°; cerca de los 30° [empieza a girar la cabeza](https://par.nsf.gov/servlets/purl/10062931) | Repaso académico (Duchowski) |
| Cuánto dura | Unas 2,2 milésimas de segundo por grado, más 21 ([hay otras fórmulas parecidas](https://par.nsf.gov/servlets/purl/10062931)): 43 para un salto de 10°, unos 3 cuadros a 60 por segundo (cuenta nuestra) | El mismo |
| Parpadeos por minuto | [17 en reposo, 26 conversando, 4,5 leyendo](https://pubmed.ncbi.nlm.nih.gov/9399231/) | 150 personas grabadas en video |
| Parpadeos mirando al frente | [Unos 14](https://pmc.ncbi.nlm.nih.gov/articles/PMC3156585) | Cifra de Doughty (2001), citada en otro estudio |

**Para un juego (deducción):**
- Un personaje que conversa parpadea más que uno concentrado; a intervalos desparejos, nunca como un reloj.
- El salto es casi instantáneo: si el ojo se desliza despacio, parece drogado o dormido.
- Primero van los ojos; si lo que miran está muy de costado, los sigue la cabeza.

**Cómo lo resolvieron:**
- En *The Last of Us Part II* el animador cuenta que [un diseñador pone el objetivo de la mirada y, encima, van saltitos animados a mano](https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/): juntos parecen atención y pensamiento.
- En *Half-Life 2* los ojos [apuntan y enfocan según a qué distancia estás](https://www.pcgamer.com/meet-the-minds-behind-half-life-2/4), para que no miren a través tuyo. Un desarrollador que consultó a quien los hizo explicó, según la prensa, que [no son bolas que giran sino superficies casi planas pintadas por el programa que dibuja](https://www.gamesradar.com/valve-dev-explains-why-half-life-2s-eyes-were-and-maybe-still-are-the-best-in-the-biz/), con el iris bien colocado.
- **Mirar fijo cansa:** el mismo equipo cuenta que, con alguien que te acompaña mucho rato, [hay que bajar la intensidad](https://www.pcgamer.com/meet-the-minds-behind-half-life-2/4).
- **La mirada puede ser una pista:** en *The Wind Waker*, cuando Link se queda quieto [los ojos buscan de un lado a otro y señalan cosas](https://iwataasks.nintendo.com/interviews/wiiu/wind-waker/0/2).

## La boca y el habla
- **Fonema** es cada sonido del idioma; **visema**, la forma visible de la boca. [Varios sonidos comparten forma](https://www.dgp.toronto.edu/~elf/JALISIG16.pdf): p, b y m se ven igual.
- **Coarticulación:** la boca se prepara para el sonido que viene y arrastra el anterior. Si cada sonido llega a su forma completa, parece un títere.
- **Hay reglas que no se rompen:** con p, b y m [los labios se cierran; con f y v, el labio de abajo toca los dientes](https://www.dgp.toronto.edu/~elf/JALISIG16.pdf). La lengua casi no se ve.
- **Mandíbula y labios son dos perillas:** se puede hablar gritando con la mandíbula, o articulando con los labios casi sin abrirla. El sistema JALI [mueve las dos por separado y las saca del volumen y el tono de la voz](https://www.dgp.toronto.edu/~elf/JALISIG16.pdf).

| Cuánto | Cómo es | Alcanza para (deducción) |
|---|---|---|
| Nada | Boca quieta, o el personaje no la tiene | Texto sin voz, cámara lejos |
| Abre y cierra | Según el volumen | Caricatura, personajes chicos |
| Por vocales | Una forma por vocal, mezcladas | Dibujo estilo animé con voz |
| Visemas con reglas | Formas por sonido, en orden y encadenadas | 3D con diálogos |
| Capturada | La boca de quien actuó | Escenas principales, en su idioma |

*Emberstoria*, de celular y en dibujo 2D, contó en una nota pagada que [pasó de abrir la boca según el volumen a formarla según la vocal](https://automaton-media.com/en/interviews/square-enixs-emberstoria-switched-to-elaborate-lip-syncing-technology-only-6-months-before-launch-achieving-a-level-of-realism-rarely-seen-in-mobile-games/), con la herramienta calculando en vivo: cambiar o doblar una frase no obliga a animarla de nuevo. La usó primero en sus personajes principales.

### Varios idiomas
La boca animada para un idioma no sirve para otro, y las frases no duran lo mismo.
- *Hogwarts Legacy*: en las escenas capturadas en inglés, [reemplazaron en los otros idiomas solo la zona de la boca](https://www.speech-graphics.com/client-projects/hogwarts-legacy).
- *The Witcher 3*: [la línea de tiempo de cada diálogo se estira o encoge según el idioma](https://pcgamer.com/most-of-the-witcher-3s-dialogue-scenes-was-animated-by-an-algorithm).

**Deducción:** la decisión se toma antes de grabar. Guardar aparte la boca, la emoción y el cuerpo permite cambiar un idioma sin tocar lo demás.

## Cómo se arma una expresión
| Sistema | Cómo es | A favor y en contra |
|---|---|---|
| **Dibujos que se cambian** (o **texturas**: las imágenes pegadas sobre el modelo) | Juegos de ojos, cejas y bocas que se combinan | Barato y muy legible; no hay intermedios |
| **Huesos** | Puntos ocultos que arrastran la piel (**malla**, la superficie del modelo) | Livianos y sirven para varios personajes; finezas difíciles |
| **Formas esculpidas** (*blendshapes*) | Copias de la cara ya deformada, que se mezclan con la neutra | Control exacto de cada gesto; ocupan memoria y hay que esculpir muchas |
| **Mixto** | Huesos para la mandíbula y el grueso; formas para labios, párpados y arreglos | Lo más común en caras detalladas (deducción) |

Las ventajas y contras de la tabla son deducción. Speech Graphics cuenta que [muchos personajes combinan huesos, formas y controles](https://80.lv/articles/animating-speech-mastering-facial-rigging-guidelines-for-game-developers), y pide además que cada parte se pueda mover sin arrastrar a las otras, que no queden zonas muertas y que las posturas lleguen al extremo: si no, el personaje actúa siempre a media voz.

**FACS** (*Facial Action Coding System*, de Ekman y Friesen) parte la cara en **unidades de acción**: un número por cada movimiento de músculo visible. Sirve de vocabulario común entre quien esculpe, quien anima y la herramienta. Una variante para emociones [propone estas combinaciones](https://en.wikipedia.org/wiki/Facial_Action_Coding_System) (traducción nuestra de cada unidad):

| Emoción | Unidades | En palabras |
|---|---|---|
| Alegría | 6 + 12 | Suben las mejillas y las comisuras |
| Tristeza | 1 + 4 + 15 | Sube el centro de las cejas, se juntan, bajan las comisuras |
| Sorpresa | 1 + 2 + 5 + 26 | Cejas arriba, ojos abiertos, cae la mandíbula |
| Miedo | 1 + 2 + 4 + 5 + 7 + 20 + 26 | Cejas arriba y juntas, ojos muy abiertos y tensos, labios estirados |
| Enojo | 4 + 5 + 7 + 23 | Cejas abajo, mirada dura, labios apretados |
| Asco | 9 + 15 + 17 | Nariz arrugada, comisuras abajo, mentón arriba |
| Desprecio | 12 y 14, de un solo lado | Media sonrisa torcida |

**Qué no se puede prometer:** que alguien lea esa emoción solo por la cara. Las combinaciones son un punto de partida; la discusión sobre si las caras son universales, y el **valle inquietante** (lo casi humano que da rechazo), están en [Personajes](juegos/personajes.md).

## A mano, capturado, desde la voz o con IA
| Método | Qué es | Cuesta | Conviene (deducción) |
|---|---|---|---|
| **A mano** | Se ponen las poses una por una | Tiempo de animador por cada gesto | Caricatura, momentos únicos, criaturas |
| **Captura** | Se filma a quien actúa y se pasa al modelo | Actores, equipo y limpieza; un estudio por idioma | Escenas principales realistas |
| **Desde la voz** | Un programa saca boca y gestos del audio y, a veces, del guion | Licencia, preparar el *rig* y revisar | Miles de líneas, doblajes, contenido que cambia |
| **IA aprendida** | Un modelo entrenado con ejemplos genera el movimiento | Probar y corregir; el resultado varía | Primera pasada, voz en vivo |
| **Generador con biblioteca** | Arma la escena con gestos ya hechos | Construir la biblioteca y la herramienta | Muchos diálogos parecidos |

No encontramos precios publicados de las herramientas comerciales ni horas por minuto de diálogo comparables entre métodos.

- **Captura con cabeza entera:** según la empresa que vende el sistema, *L.A. Noire* filmó las caras [con 32 cámaras, a hasta 30 imágenes por segundo](https://spectrum.ieee.org/amazing-new-motion-capture-tech-makes-games-look-like-films). El jefe del estudio cuenta que [el resultado entra al juego sin retoque y la cabeza se une al esqueleto](https://gamedeveloper.com/console/interview-making-faces-with-team-bondi-s-mcnamara-i-l-a-noire-i-). Deducción: cara y cuerpo salen de tomas distintas, y eso puede notarse.
- **Captura con poco equipo:** para *Hellblade*, Ninja Theory, que [al decidir hacerlo tenía 13 personas](https://www.engadget.com/2017-08-08-ninja-theory-hellblade-motion-capture-demo-video.html), armó su estudio de captura en una sala de reuniones y puso la cara completa en una sola protagonista. Para una demostración en vivo, con socios especializados en el *rig* y el seguimiento, [una cámara sujeta a la cabeza de la actriz movía al personaje](https://www.fxguide.com/?p=185219).
- **Desde la voz:** la empresa de *SGX* cuenta que [funciona con cualquier idioma y saca también parpadeos, cabeza y gestos](https://80.lv/articles/a-deep-dive-into-speech-graphics-facial-animation-solutions); su versión en vivo responde con 50 milésimas de segundo de demora y ahorra guardar la animación.
- **IA:** NVIDIA [liberó Audio2Face, que saca boca y emoción del audio](https://developer.nvidia.com/blog/nvidia-open-sources-audio2face-animation-model) y puede correr en la propia PC o en la nube. Que sea libre no dice cuánto retoque pide en un personaje propio.

## Juegos comparados
«Sin cifra» quiere decir que no la hallamos en lo leído. Los que no muestran cara están más abajo, en «Sin cara».

| Juego | Método | Cuánto | Quién lo cuenta |
|---|---|---|---|
| *The Last of Us Part II* | Poses a mano por emoción, con transiciones | [Unas 15.000 poses, 25 personajes](https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/) | Su animador |
| *L.A. Noire* | Captura de la cara con 32 cámaras | [Puede procesar hasta 20 minutos de animación por día](https://spectrum.ieee.org/amazing-new-motion-capture-tech-makes-games-look-like-films) | La empresa que vende el sistema |
| *Hellblade* | Captura, una protagonista con cara completa | [13 personas al decidir hacerlo](https://www.engadget.com/2017-08-08-ninja-theory-hellblade-motion-capture-demo-video.html) | La prensa |
| *The Witcher 3* | Biblioteca, generador y retoque a mano | [2400 animaciones, 1463 charlas](https://pcgamer.com/most-of-the-witcher-3s-dialogue-scenes-was-animated-by-an-algorithm) | La prensa y el equipo |
| *Cyberpunk 2077* | Automático (*JALI*), retocable | [Diez idiomas](https://80.lv/articles/cyberpunk-2077-uses-jali-to-automate-facial-animation) | La prensa, con el jefe de animación |
| *Hogwarts Legacy* | Desde la voz (*SGX*) | [Más de 50.000 frases por idioma, 8 idiomas](https://www.speech-graphics.com/client-projects/hogwarts-legacy) | El estudio, en la página del proveedor |
| *Half-Life 2* | Ojos que apuntan y enfocan | Sin cifra | [Su equipo](https://www.pcgamer.com/meet-the-minds-behind-half-life-2/4) |
| *The Wind Waker* | Formas de ojos y boca que se cambian | Sin cifra | [Su equipo](https://iwataasks.nintendo.com/interviews/wiiu/wind-waker/0/2) |
| *Project SEKAI* (celular, 2D) | Ilustración movible | [Hasta tres personajes a la vez, de unos 10.000 polígonos (pedacitos planos) cada uno](https://automaton-media.com/en/interviews/the-secret-behind-project-sekai-colorful-stage-feat-hatsune-mikus-super-expressive-animations-we-asked-the-devs-how-live2d-makes-it-happen/) | Su equipo, nota pagada |
| *Emberstoria* (celular, 2D) | Boca por vocales, calculada en vivo | [Solo los personajes principales, por ahora](https://automaton-media.com/en/interviews/square-enixs-emberstoria-switched-to-elaborate-lip-syncing-technology-only-6-months-before-launch-achieving-a-level-of-realism-rarely-seen-in-mobile-games/) | Su equipo, nota pagada |
| *Ikenfell* (2D, dibujo punto por punto) | Retratos dibujados | Unas pocas expresiones por personaje principal | [Su equipo](https://gamedeveloper.com/design/the-art-visual-language-of-ikenfell) |

## Pasar de una expresión a otra
Una cara hace varias cosas a la vez. Se ordenan en **capas**, de lo que dura a lo que pasa (deducción):

1. **Estado de fondo:** cansado, asustado. Dura una escena.
2. **Emoción del momento:** cambia con la frase.
3. **Habla:** la boca, que manda sobre su zona mientras suena.
4. **Mirada y parpadeo:** siempre andando, encima de todo.
5. **Cuerpo y respiración:** tienen que decir lo mismo.

- **El caso medido:** *The Last of Us Part II* partió de siete emociones y llegó a [entre 15 y 20 grupos, con unas 40 poses cada uno y unas 15.000 en total](https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/) para 25 personajes principales. El guion marca la emoción por línea, hay transiciones suaves, una respiración en seis intensidades que abre la boca según lo cerca que esté un enemigo, y una versión «agotada» de las caras de pelea de un personaje.
- **Que no se olvide lo que pasó:** el animador da como ejemplo que, al terminar una escena de duelo, [el personaje sigue destrozado cuando vuelves a jugar](https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/).
- **Voz y cuerpo a la vez:** *Hogwarts Legacy* usó [la altura, la intensidad y las pausas de la voz para disparar gestos del cuerpo](https://www.speech-graphics.com/client-projects/hogwarts-legacy) y para entrar y salir del habla sin perder la emoción.

## Estilos: realista, dibujo, retratos y sin cara
- **Realista:** cuanto más parecida a una persona, más se nota lo que falta (deducción). La voz también cuenta: en un estudio con 48 personas, [una cara humana con voz artificial, o un robot con voz humana, resultaron más inquietantes](https://pmc.ncbi.nlm.nih.gov/articles/PMC3485769) que cuando coincidían.
- **Caricatura:** el equipo de *The Wind Waker* cuenta que con ese estilo [podían hacer cualquier gesto sin que chocara, y que agrandaron los ojos y sumaron formas de ojos y boca](https://iwataasks.nintendo.com/interviews/wiiu/wind-waker/0/2).
- **Ilustración 2D movible:** el dibujo se corta en partes que se deforman. *Project SEKAI*, de celular, contó en una nota pagada que [ojos, boca y cejas tienen controles separados que se combinan](https://automaton-media.com/en/interviews/the-secret-behind-project-sekai-colorful-stage-feat-hatsune-mikus-super-expressive-animations-we-asked-the-devs-how-live2d-makes-it-happen/), incluso para muchas clases de sonrisa.
- **Pixel art** (dibujo hecho punto por punto, con los puntos a la vista): el equipo de *Ikenfell*, un juego chico, cuenta que [les sacaron los ojos a las figuras porque a ese tamaño se veían todos iguales, y la cara pasó a retratos](https://gamedeveloper.com/design/the-art-visual-language-of-ikenfell). Los bocetaron en lápiz; con simetría exacta se veían raros.
- **Retratos de diálogo:** el mismo equipo cuenta que la cara entra antes que el texto, así primero se ve el gesto, y que las frases cortas dejan cambiarlo dentro de una misma charla.

### Sin cara
| Juego | Qué hicieron | Por qué, según ellos |
|---|---|---|
| *Moss* (realidad virtual) | Quien juega es una [máscara que muestra hacia dónde mira](https://developers.meta.com/horizon/blog/developer-perspective-creating-compelling-characters-w-corinne-scrivens-of-polyarc) | No tenían tiempo para una cara humana convincente |
| *Job Simulator* (realidad virtual) | Robots simples | [Sin animación facial se ahorra y se esquiva el valle inquietante](https://developers.meta.com/horizon/blog/owlchemy-labs-case-study-lessons-learned-from-job-to-vacation/) |
| *Tacoma* | Hologramas sin rasgos | La animadora principal dice que [animar caras lleva muchísimo y cuesta que no den repelús](https://news.digipen.edu/alumni/animation-grad-noel-clark-brings-emotional-depth-faceless-holograms-tacoma); todo se lee en el cuerpo y las voces |

**Deducción:** con casco o máscara, el trabajo pasa a la inclinación de la cabeza, los hombros, las manos, el tiempo de reacción y la voz. No es gratis: es animar bien el cuerpo.

## Cuánta cara según la distancia
| Se ve | Hace falta (deducción) |
|---|---|
| Primer plano | Todo: ojos, párpados, labios, finezas de piel |
| Conversación a media distancia | Mirada, parpadeo, cejas, boca con pocas formas |
| Persona entera en pantalla | Hacia dónde apunta la cabeza; a lo sumo, boca abre y cierra |
| Lejos o multitud | Nada en la cara |

Los juegos 3D cambian el modelo por uno más liviano al alejarse (**nivel de detalle**, *LOD*). En la guía de Epic para sus personajes realistas, la cara baja de [713 huesos en el nivel más cercano a 26 en el más lejano, y las formas esculpidas (669) solo existen en el más cercano](https://dev.epicgames.com/documentation/en-us/metahuman/platform-support-and-lod-specifications-for-metahumans). Es la guía de un **motor** (el programa con que se arma el juego), no una norma.

En realidad virtual quien juega puede acercar la cabeza: la distancia no la decide el juego. En una pantalla de celular, una cara a media distancia mide pocos puntos (deducción): se compensa con retratos o primeros planos.

## Muchos personajes con poca plata
Salvo lo de *The Witcher 3*, los consejos son deducción.
- **Una biblioteca de piezas.** *The Witcher 3* armó sus diálogos con [2400 animaciones reutilizables y un generador que da la primera pasada](https://pcgamer.com/most-of-the-witcher-3s-dialogue-scenes-was-animated-by-an-algorithm); el núcleo eran 14 personas. El responsable aclaró que [las 1463 charlas se retocaron a mano](https://pcgamer.com/most-of-the-witcher-3s-dialogue-scenes-was-animated-by-an-algorithm) y que en muchas no se usó el generador.
- **El mismo *rig* para todos,** así una expresión hecha una vez sirve a cien caras.
- **Controles que se combinan** (cuánto se abre el ojo, cuánto sube la ceja) en vez de dibujos sueltos.
- **Gastar donde se mira:** protagonistas a fondo; vendedores con parpadeo, mirada y boca automática; multitud sin cara.

Para un equipo de una persona (deducción): retratos con cuatro a seis expresiones, o una cara de ojos y boca que se cambian, con parpadeo y mirada hechos por el programa.

## En qué orden se hace (deducción)
1. Decidir la distancia de cámara, el estilo y si habrá voz e idiomas.
2. Listar las emociones y situaciones que el juego necesita, no todas las posibles.
3. Armar un personaje de prueba con sus controles y probar las posturas extremas.
4. Probar una charla entera dentro del juego, en el dispositivo más chico, antes de hacer el resto.
5. Poner lo automático: parpadeo, mirada, boca.
6. Actuar y retocar las escenas que importan.
7. Recorrer los idiomas y las distancias.

## Qué sale mal
| Lo que se ve | Causa probable (deducción) | Salida |
|---|---|---|
| Cara muerta al escuchar | Solo se animó a quien habla | Parpadeo, mirada y reacciones de quien oye |
| Ojos que atraviesan | No apuntan ni enfocan a quien miran | Mirada con objetivo y distancia |
| Mirada fija de maniquí | Sin saltos ni desvíos | Sacadas y mirar a otro lado cada tanto |
| Solo se mueve la boca | Se automatizó el habla y nada más | Cejas, párpados y cabeza con la frase |
| Boca de títere | Cada sonido llega a su forma completa | Coarticulación |
| Sonríe en un entierro | La emoción se marcó línea por línea sin estado de fondo | La capa de fondo |
| Anda en la PC del autor y mal en el celular | No se probó ahí | Probar en el aparato: *Project SEKAI* contó que, al actualizar su herramienta, [el parpadeo salía bien en el programa donde se arma y mal en el teléfono](https://automaton-media.com/en/interviews/the-secret-behind-project-sekai-colorful-stage-feat-hatsune-mikus-super-expressive-animations-we-asked-the-devs-how-live2d-makes-it-happen/) |

## Cómo se comprueba (deducción)
- **Sin sonido:** mostrar la escena muda y preguntar qué siente cada uno.
- **Sin escena:** mostrar la expresión sola y ver con qué la confunden.
- **Con todo:** la misma, con cuerpo, voz y situación. Si solo ahí se entiende, está bien: así se va a ver.
- **A la distancia real** y en la pantalla más chica.
- **Mirada:** preguntar «¿a quién está mirando?».
- **Con gente que habla el idioma** de cada doblaje: la boca mal puesta la ven ellos.
- **Con gente que no hizo el juego:** quien animó ya sabe qué quiso decir.

## En qué no están de acuerdo
- **Si lo capturado se retoca.** En *L.A. Noire* se cuenta como virtud que nadie reinterprete al actor; los autores de JALI señalan como defecto que [la captura queda atada a quien actuó y es difícil de refinar](https://www.dgp.toronto.edu/~elf/JALISIG16.pdf).
- **Cuánto puede un generador.** La prensa contó que un algoritmo había animado casi todos los diálogos de *The Witcher 3*; el equipo [respondió que fue solo una base](https://pcgamer.com/most-of-the-witcher-3s-dialogue-scenes-was-animated-by-an-algorithm).

## Lo que no se sabe
- Precios de herramientas y horas de trabajo por minuto de diálogo, por método.
- Cuánto dura un parpadeo en juegos, o qué valores usa cada uno: no hallamos fuentes.
- Qué parte de la cara pesa más, medido todo junto.
- Cuánta gente nota un doblaje con la boca mal, por idioma.
- Personajes con casco de juegos grandes contados por quienes los animaron: no hallamos una fuente abierta.
- Retratos de diálogo con cifras (cuántas expresiones por personaje): no las hallamos.

## Temas que faltan
- **Doblaje y boca por idioma:** casos: español, japonés, idiomas inventados.
- **Mirada en conversación:** casos: cuánto mirar al que juega, grupos, realidad virtual.
- **Una escena medida:** casos: cuadro por cuadro de una charla en varios juegos.
- **Retratos y bocas en 2D:** casos: cuántas expresiones, pixel art, ilustración movible.
- **Captura de cara casera:** casos: con teléfono, limpieza, comparar herramientas.
- **Animales, criaturas y robots:** casos: orejas, visores, pantallas como cara.
- **Seguir la cara de quien juega:** casos: avatares en línea, permiso y privacidad.

## Dónde buscar más
- El artículo del sistema JALI, con las reglas de la boca: https://www.dgp.toronto.edu/~elf/JALISIG16.pdf
- La cara de *The Last of Us Part II*, contada por su animador: https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/
- El pixel art y los retratos de *Ikenfell*: https://gamedeveloper.com/design/the-art-visual-language-of-ikenfell
