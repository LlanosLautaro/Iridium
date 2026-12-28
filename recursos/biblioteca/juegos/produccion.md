# Producir y probar un juego

**Resumen:** la página general de producir y probar cualquier juego: etapas y qué hay que tener para pasar, hallar la diversión, alcance y recortes, estimar, organizarse, equipos, una persona sola o con varias IA, documentos, versiones, trabajo de más, cancelar, probar con gente, datos y privacidad, control de calidad, riesgos, casos y el plan de un juego chico. Al planear, antes de mostrarlo a alguien y cuando se atrasa o crece. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al planear un juego de cualquier género, al decidir qué entra y qué se deja afuera, antes de mostrarlo a alguien y cuando se atrasa, crece o no convence.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan equipos, encuestas, estudios sobre programas en general y documentación de quienes publican. **Deducción:** marca lo nuestro, sin fuente. La lista de temas se cotejó con los índices de [*Game Design Workshop*, de Fullerton](https://www.routledge.com/Game-Design-Workshop-A-Playcentric-Approach-to-Creating-Innovative-Games-Fifth-Edition/Fullerton/p/book/9781032607016), [*Agile Game Development*, de Clinton Keith](https://www.pearson.com/store/en-us/p/agile-game-development-build-play-repeat/P200000000362/9780136527817), [*The Game Production Toolbox*, de Heather Chandler](https://www.routledge.com/The-Game-Production-Toolbox/Chandler/p/book/9781138341708), el [ciclo de producción de Unity Learn](https://learn.unity.com/tutorial/the-games-production-cycle) y la carrera de [Abertay en diseño y producción](https://www.abertay.ac.uk/study-apply/how-to-apply/terms-and-conditions/terms-and-conditions-2025-entry/ba-with-honours-in-game-design-and-production-terms-and-conditions/).

## En corto
- **Producir es hacer que el juego llegue a existir:** decidir en qué orden se hace, con quién, en cuánto tiempo y qué queda afuera.
- **Primero se averigua si divierte,** con versiones feas y baratas; recién después se hace en cantidad.
- **Las estimaciones fallan hacia el optimismo.** Se mide lo ya hecho y se deja margen.
- **Recortar es parte del trabajo,** no un fracaso.
- **Probar que ande y probar que guste son dos cosas.** Las dos hacen falta.
- **Mirar sin ayudar** enseña más que preguntar si les gustó.

## Qué es producir y qué hace quien produce
Quien produce (*producer*) no diseña ni programa por oficio: cuida que las partes lleguen a tiempo y encajen. El manual de Chandler reparte eso en [prototipo, requisitos, armar el equipo, hacer el juego y entregarlo](https://www.routledge.com/The-Game-Production-Toolbox/Chandler/p/book/9781138341708), con calendario, presupuesto, contrataciones, trabajo encargado afuera, pruebas y clasificación por edades. En un equipo de una persona, ese puesto sigue existiendo: es la hora de la semana en que se mira el plan (**deducción**). Financiar, tiendas, difusión y precio son de [Publicar y sostener un juego](juegos/publicar.md). Qué hace cada disciplina, en [el mapa](juegos/disciplinas.md).

## Las palabras
| Palabra | Qué quiere decir |
|---|---|
| Alcance (*scope*) | Todo lo que el juego va a tener |
| Hito (*milestone*) | Una fecha con algo concreto que mostrar |
| Versión armada (*build*) | El juego empaquetado, como lo recibe quien juega |
| Iterar | Hacer, probar con gente, corregir y repetir |
| Prueba de juego (*playtest*) | Mirar jugar a otros |
| Control de calidad (QA) | Buscar y seguir los errores |

## Las etapas y qué hay que tener para pasar
No hay un modelo único: [Unity propone cuatro](https://learn.unity.com/tutorial/the-games-production-cycle) (preproducción, producción, posproducción y operación) y avisa que los nombres se pisan según el equipo y el aparato. Alfa, beta y candidata no tienen definición común: fijala por escrito. En la tabla, lo marcado (Filament) viene de [los criterios de salida de Filament Games](https://www.filamentgames.com/blog/alpha-beta-gold-commitment-high-quality-game-development), un estudio de juegos educativos: lo que se cumple al terminar su alfa y su beta. Lo demás y **quién lo discute** son **deducción**.

| Etapa | Para qué | Tiene que estar para pasar | Quién lo discute |
|---|---|---|---|
| **Idea** | Saber qué juego es | Una frase de qué se hace y qué se siente, público, aparato y el riesgo mayor | Quien dirige y quien lo paga |
| **Preproducción** | Averiguar si divierte y cómo se fabrica | Prototipos probados, una porción que convence, el modo de producir cada tipo de pieza y un alcance estimado | Diseño, arte, código y quien paga |
| **Producción** | Fabricar el resto | Se juega de punta a punta, aunque falten piezas | Quien produce, con quien prueba |
| **Alfa** | Que ande y se entienda | Para pasar a beta (Filament): casi todas las funciones; alguien nuevo juega casi sin ayuda y quiere seguir; suenan los efectos clave y corre en el aparato principal | Diseño y control de calidad |
| **Beta** | Completar y pulir | Para pasar a candidata (Filament): todo el contenido, sin piezas provisorias, la mayoría juega sin ayuda y los cuadros por segundo son los buscados | Control de calidad puede frenar |
| **Candidata** | La versión que saldría si pasa todo | Sin errores que corten la partida o borren el avance; aprobada por la tienda o el fabricante; instalada y jugada desde cero | Quien publica |
| **Lanzamiento y después** | Arreglar, responder, sumar | Plan de parches y cuándo se deja de tocar | Quien dirige |

La candidata pasa además por revisiones ajenas: Steam [corre el juego y mira que coincida con su página](https://partner.steamgames.com/doc/store/review_process), y aconseja mandar la página al menos 7 días hábiles antes de quererla visible; las consolas tienen reglas propias, abajo en › Control de calidad.

## Encontrar la diversión
- **Prototipo en papel:** fichas y dados para probar reglas en una tarde. **Prototipo jugable:** solo lo que se quiere aprender, con código descartable. Fullerton separa [los prototipos, los digitales y las pruebas](https://www.routledge.com/Game-Design-Workshop-A-Playcentric-Approach-to-Creating-Innovative-Games-Fifth-Edition/Fullerton/p/book/9781032607016) en capítulos aparte.
- **Borrador con cajas** (*greybox*): el lugar sin arte, para ver recorrido y tamaño. Ver [el borrador que se juega entero](juegos/borrador-jugable.md) y [Niveles](juegos/niveles.md).
- **Porción terminada** (*vertical slice*): un trozo chico con todo (reglas, arte, sonido) casi final. [No tiene una definición única](https://www.gamedeveloper.com/game-platforms/what-you-should-take-out-of-pre-production). En el «Método» de Mark Cerny, la primera versión jugable son [dos niveles de calidad publicable, y recién ahí se aprueba el proyecto](https://www.slideshare.net/holtt/cerny-method).
- **Cuánto dura:** la preproducción [conviene que tenga plazo fijo](https://www.gamedeveloper.com/game-platforms/what-you-should-take-out-of-pre-production), o se prototipa para siempre.
- **Cuándo tirar uno** (**deducción**): contestó su pregunta; después de dos o tres vueltas nadie quiere volver a jugarlo; o solo divierte a quien lo hizo. Los [dos autores de *Into the Breach*](https://pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal) contaron que tiraron seis meses de trabajo tres o cuatro veces y que estuvieron muy cerca de abandonar.
- **Probar ideas sueltas tiene un límite:** un juego puede tener buenas partes y no ser un juego; ver [el caso de Horizon en Mundos](juegos/mundos.md).

## Alcance
**Cómo se calcula** (**deducción**): contar piezas (niveles, enemigos, pantallas, diálogos), hacer **una** de cada clase hasta el final, medir lo que llevó y multiplicar; sumar aparte lo que no es una pieza (menús, guardado, pruebas, traducción, publicar) y margen.

**Por qué crece:** aparecen ideas buenas, algo no divierte y se agrega otra cosa, lo que parecía fácil no lo era. En [200 *postmortems* (relatos de los equipos al terminar), de 1997 a 2019](https://arxiv.org/pdf/2009.02440), los problemas de planificación venían sobre todo de estimar con optimismo: tareas que parecían rápidas y el tiempo de hacer modelos y música. El 45 % de los 927 problemas era de gestión y el 46 %, de producción.

**Cómo recortar sin romper** (**deducción**, salvo los casos):
- Ordenar en tres grupos: sin esto no es el juego; lo mejora; sobra. Se corta desde abajo.
- Cortar **entero** un sistema o un modo antes que dejar todo a medias.
- Recortar temprano: en *Stranglehold*, un juego grande de disparos, quitar los vehículos a los dos años permitió terminar, y quien lo cuenta cree que [un año antes habría dejado más pulido](https://www.gamedeveloper.com/business/what-went-wrong-learning-from-past-postmortems).
- Antes de empezar, escribir **qué se deja afuera**: modo de varios, segundo idioma, segundo aparato, editor. Sumar un aparato o jugar con otros a último momento sale caro ([Jugar con otros](juegos/multijugador.md)).

## Estimar tiempo y dinero
- **Cuánto fallan.** En programas en general (no solo juegos), una [revisión de encuestas de 2003](https://static.aminer.org/pdf/PDF/000/435/238/a_review_of_surveys_on_software_effort_estimation.pdf) halló que entre el 60 y el 80 % de los proyectos se pasa de esfuerzo o de plazo, y en promedio entre 30 y 40 %. En juegos, en [155 *postmortems*](https://thomas-zimmermann.com/publications/files/washburn-icse-2016.pdf) (2016), el calendario figuraba entre lo que salió mal en el 25 %.
- **Por qué** (falacia de planificación): en un estudio de 1994, [37 estudiantes calcularon 34 días para su tesis y tardaron 55,5](https://en.wikipedia.org/wiki/Planning_fallacy). El remedio propuesto es mirar cuánto llevaron trabajos parecidos ya terminados.
- **No confíes en que afinar es automático.** El «cono de incertidumbre» (los cálculos se ajustan al avanzar) [tiene una base discutida](https://leanpub.com/read/leprechauns/leanpub-auto-chapter-2-the-cone-of-uncertainty): Laurent Bossavit cuenta que datos publicados por Todd Little en 2006 lo contradecían.
- **Dinero** (**deducción**): meses × personas × costo de cada una, más lo que se compra o encarga, equipo, programas, tienda y un colchón para meses de atraso. Trabajando a solas, el costo es tu tiempo: cuánto podés sostener sin ingresos.

## Cómo organizarse
| Forma | Qué es | Conviene cuando | Falla cuando |
|---|---|---|---|
| Por etapas en fila | Se define todo y se ejecuta | Contenido conocido (una continuación, o pasarlo a otro aparato) | No se sabe aún qué divierte |
| Ágil (*Scrum*: tandas cortas) | Cada tanda entrega algo jugable y se replanea | Hay que descubrir el juego | Se vuelve reuniones sin juego |
| Tablero (*Kanban*) | Columnas y un tope de cosas en curso | Arreglos, operación, una persona | Nadie mira la fecha final |
| Por hitos | Fechas con entregas | Hay quien paga o una muestra | Se arma la demostración y no el juego |

Los usos de la tabla son **deducción**. Keith, defensor de lo ágil, dedica capítulos a [Scrum, Kanban, los mitos de Scrum y a que no hay mejores prácticas](https://www.pearson.com/store/en-us/p/agile-game-development-build-play-repeat/P200000000362/9780136527817). Cuál gana no está medido: en una [encuesta a varios cientos de desarrolladores (2014)](https://gamedeveloper.com/business/the-game-outcomes-project-part-3-game-development-factors), la forma de producción, el tamaño del equipo y la duración no se relacionaron de manera clara con el resultado; sí cuidar el riesgo de cambios grandes de diseño y compartir una visión.

## Los equipos
- **Papeles:** dirección, producción, diseño, niveles, programación, arte (concepto, 2D, 3D, técnico), animación, efectos, sonido y música, interfaz, escritura y control de calidad. Unity [describe varios de arte, diseño, sonido, programación y control de calidad](https://learn.unity.com/tutorial/the-games-production-cycle). En equipos chicos cada persona lleva varios.
- **Cuántos son.** No encontramos un dato firme de cuánta gente pide cada tamaño de juego. Ejemplos: *Stardew Valley* (2016), una; *Hollow Knight* (2017), [cuatro en lo central](https://mcvuk.com/when-we-made-hollow-knight/); *Titan* (cancelado en 2013), 140; *Red Dead Redemption 2* (2018), [unas 1.600](https://en.wikipedia.org/wiki/Development_of_Red_Dead_Redemption_2) según Wikipedia. Orientación (**deducción**): un juego de semanas suele ser de una o dos personas y los de mayor presupuesto, de cientos o miles; en el medio varía mucho, y hay juegos de años hechos por una a cuatro personas, como los de arriba.
- **Contratar afuera** (*outsourcing*): voces, música, arte, traducción, pasarlo a otro aparato. Sirve con piezas bien descritas y un ejemplo aprobado; pide tiempo para revisar (**deducción**). Antes, por escrito: quién es el dueño de lo entregado.
- **A distancia** (**deducción**): una versión armada a la que todos lleguen, tareas escritas, decisiones anotadas y una hora común. No encontramos un estudio firme sobre rendimiento a distancia en juegos.

### Dirigir al equipo
Producir también es liderar: decir hacia dónde se va, repartir quién decide qué, hablar de los problemas a tiempo y cuidar el ánimo. Fullerton, Keith y Chandler le dan capítulos. En la [encuesta de 2014](https://gamedeveloper.com/business/the-game-outcomes-project-part-2-building-effective-teams), el equipo se miró con modelos que piden una meta que motive, papeles claros, poca rotación y poder avisar errores sin miedo (seguridad psicológica). **Deducción:** con dos personas ya hace falta acordar quién tiene la última palabra.

### Una persona sola
Eric Barone hizo *Stardew Valley*, un juego de granja, como [diseñador, programador, artista, escritor y compositor](https://gamedeveloper.com/design/road-to-the-igf-concernedape-s-i-stardew-valley-i-): al menos 4 años y medio, 8 horas o más por día y días libres solo si no había otra. Es un éxito excepcional, no un plan a copiar. **Deducción:** el alcance lo fija lo que menos sabés hacer; usar arte y sonido conseguidos; y buscar a alguien de afuera que juegue, porque no hay quién te contradiga.

### Una persona que dirige a varias IA (a diciembre de 2026)
- **Qué se mide.** En [METR, 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 16 programadores expertos tardaron un 19 % **más** con IA en sus propios proyectos, creyendo haber ido 20 % más rápido. En [febrero de 2026](https://metr.org/blog/2026-02-24-uplift-update/) METR dijo que hoy probablemente aceleran, pero que sus datos nuevos son una señal poco fiable. No son juegos.
- **Qué se cuenta.** En la [encuesta de la GDC de noviembre de 2026](https://gdconf.com/state-of-the-game-industry-november-2026/), el 40 % usaba IA generativa en su trabajo y el 55 % creía que daña a la industria. Un autor narra [229 horas de agentes (IA que hacen tareas solas) armando un juego, todavía sin publicar](https://medium.com/@nurettinc/229-hours-of-ai-agents-building-a-steam-game-3b8decd52227) (un solo relato): las pruebas automáticas daban bien mientras en pantalla las piezas se atravesaban; lo vio otro agente que miraba el juego andando, y se arregló grabando la jugada exacta para repetirla.
- **Qué cambia** (**deducción**): se produce más rápido de lo que se puede revisar, así que el cuello es mirar y decidir. Pedir piezas chicas con cómo se comprueban, que revise una IA que no las hizo, versiones guardadas, y jugarlo vos y otras personas. Si divierte no está probado que una IA lo pueda juzgar.

## Documentos: cuáles sirven
| Documento | Sirve para | Riesgo |
|---|---|---|
| Una hoja por idea o sistema | Que se lea y se discuta | Queda corta para reglas finas |
| Lista de pilares (tres o cuatro frases) | Decidir qué entra | Frases que aprueban todo |
| Lista de tareas y de errores | El día a día | Se llena y nadie la ordena |
| Guía de arte y de nombres | Que las piezas encajen | Se desactualiza |
| Documento de diseño largo (GDD) | Consultar lo acordado | Puede quedar sin leer ni actualizar (**deducción**) |

Stone Librande propuso el [diseño en una sola página](https://gdcvault.com/play/1012785/One-Page) porque la mayoría no pasa de la primera. En la encuesta de 2014, [tener un documento de diseño detallado se relacionó muy poco con el resultado](https://gamedeveloper.com/business/the-game-outcomes-project-part-3-game-development-factors), salvo en cumplir plazos.

## Versiones, copias, armado y nombres
- **Control de versiones** (un historial del proyecto que deja volver atrás): desde el primer día. Con archivos pesados que no se pueden mezclar, se usan [bloqueos, como los de Git LFS](https://github.com/git-lfs/git-lfs/wiki/File-Locking), para que dos no editen el mismo.
- **Una copia en otro lugar,** y probar que se puede recuperar (**deducción**).
- **Armar el juego solo:** que cada cambio genere una versión y la compruebe (hay [recetas listas para Unity](https://game.ci/docs/github/getting-started)). Una [prueba de humo](https://en.wikipedia.org/wiki/Smoke_testing_(software)) mira en minutos si arranca y anda lo básico.
- **Carpetas y nombres** acordados antes de la producción: [son parte del modo de fabricar](https://www.gamedeveloper.com/game-platforms/what-you-should-take-out-of-pre-production), y rehacerlo a mitad cuesta más.

## El trabajo de más (*crunch*)
Es trabajar mucho más de lo normal durante semanas o meses, a veces obligado.

| Qué se sabe | Fuente y año |
|---|---|
| 8 % decía tener horas extra obligatorias; de ellos, 69 % sin pago. El 44 % de quienes desarrollan promediaba más de 40 h por semana | [GDC, 2026](https://gdconf.com/state-of-the-game-industry-november-2026/) |
| 28 % de los empleados decía sufrirlo; en esos períodos, 59 % trabajaba más de 50 h | [IGDA, 777 respuestas, 2023](https://gamedevreports.substack.com/p/igda-developer-satisfaction-survey) (un resumen) |
| Más *crunch*, peores resultados del juego (plazos, ganancia, críticas), el voluntario hacía menos daño, pero más horas seguían dando peores resultados | [Game Outcomes Project, 2014](https://www.gamedeveloper.com/business/the-game-outcomes-project-part-4-crunch-makes-games-worse) |
| Desde 49 horas semanales cada hora rinde menos; el total deja de subir hacia las 63 | [Pencavel, 2014, sobre obreros de municiones de la Primera Guerra](https://docs.iza.org/dp8129.pdf) |
| 55 horas o más: 35 % más riesgo de derrame cerebral y 17 % más de morir del corazón que con 35 a 40 | [OMS y OIT, 2021](https://www.who.int/news/item/17-05-2021-long-working-hours-increasing-deaths-from-heart-disease-and-stroke-who-ilo) |

Las encuestas preguntan a quienes quieren contestar y la relación no prueba la causa (un proyecto que va mal también empuja a trabajar más). El antídoto es recortar o mover la fecha (**deducción**).

## Cancelar un juego
Cancelar a tiempo ahorra meses. **Señales** (**deducción**): tras varios prototipos nadie quiere jugarlo, el alcance no entra ni recortado, falta una pieza técnica sin reemplazo, o ya no hay quién lo sostenga. Se deja escrito qué se aprendió y qué se reutiliza. Casos abajo: *Titan* y *Clash Mini*.

## Probar con gente
**Para qué:** ver si entienden, si pueden y si quieren seguir. **Cuándo:** desde el primer prototipo y después de cada cambio grande.

**Con cuántos.** La regla de los 5 (Nielsen) dice que cinco encuentran el 85 % de los problemas, [suponiendo que cada uno aparece en cerca de 3 de cada 10 personas](https://www.nngroup.com/articles/5-test-users-qual-quant/), y propone probar, arreglar y volver a probar. Para medir (cuánto tardan, cuántos pasan) hacen falta [más de 30](https://www.nngroup.com/articles/5-test-users-qual-quant/). Y ojo: en un [experimento con 60 personas](https://pubmed.ncbi.nlm.nih.gov/14587545/) (Faulkner, 2003) algunos grupos de 5 encontraron el 99 % y otros solo el 55 %; con 10, el peor grupo llegó a 80 %. El método [RITE](https://en.wikipedia.org/wiki/RITE_method) arregla apenas un problema es claro, a veces tras una sola persona.

**A quién:** gente parecida a tu público que no haya visto el juego. Amigos y familia sirven para encontrar trabas, poco para saber si gusta (**deducción**).

**Cómo mirar sin ayudar** ([consejos de PlaytestCloud](https://start.playtestcloud.com/blog/moderate-your-first-playtest), una empresa de pruebas):
- Avisar que se prueba el juego, no a la persona.
- Preguntar antes a qué juega y cuánto.
- No nombrar cosas que no descubrió: preguntar por qué no mejoró la armadura del caballo ya le cuenta que se puede.
- Preguntar en las pausas, con preguntas neutras: «¿qué está pasando?».
- Pensar en voz alta ayuda, pero en juegos intensos se olvidan de hablar.
- **Deducción:** si pide ayuda, «¿qué harías si no estuviera?»; solo destrabar cuando ya no se aprende nada.

**Qué preguntar al final:** qué entendió que había que hacer, el momento en que se perdió, qué haría ahora, qué contaría a un amigo. Evitar «¿te divertiste?»; Schell Games tiene [una lista de preguntas](https://schellgames.com/blog/the-definitive-guide-to-playtest-questions-for-video-game-playtesters).

**Qué no creer** (**deducción**): el elogio de quien te quiere; la solución que propone (anotá el problema); lo que dice que haría; una sola sesión. Lo que hizo pesa más que lo que dijo.

Para repartir una versión de prueba, Steam tiene [Playtest](https://partner.steamgames.com/doc/features/playtest), aparte de las reseñas y la lista de deseados.

## Investigar a quienes juegan
Es un oficio propio, la investigación de usuarios de juegos (Abertay la cursa junto al control de calidad; Steve Bromley tiene [un libro sobre cómo correr pruebas](https://gamesuserresearch.com/book/)). Además de mirar jugar hay otros métodos; la tabla es **deducción**:

| Método | Contesta | Cuidado |
|---|---|---|
| Entrevista | Por qué, en sus palabras | Pocos, y quieren agradar |
| Encuesta | Cuántos opinan algo | La forma de preguntar inclina |
| Diario | Qué pasa en semanas | Se abandona |
| Prueba de uso | Dónde se traban | No dice si vuelven |
| Comparar dos versiones (*A/B*) | Cuál mueve un número | Pide mucha gente y una sola diferencia |

En Microsoft (no en juegos), [un tercio de las ideas probadas mejoró el número, un tercio no cambió nada y un tercio lo empeoró](https://ai.stanford.edu/%7Eronnyk/2009-06-28KDDTutorialT4part1.pdf). El mismo material pide probar antes dos versiones iguales para ver que la medición no miente, y avisa que los primeros días engañan: lo nuevo puede mover el número solo por ser nuevo, para bien o para mal.

La psicología detrás, en [El jugador](juegos/jugador.md); el oficio de la experiencia de usuario, en [Interfaz](juegos/interfaz.md).

## Los datos del juego y la privacidad
Registrar qué pasa (dónde mueren, qué eligen, dónde abandonan) muestra **qué** hacen, no **por qué**. *Slay the Spire*, con dos personas, [armó un servidor de datos desde el prototipo](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder): con qué frecuencia se elegía cada carta, cuáles había en las partidas ganadas y cuánto daño recibían; decidían mirando patrones, no con una fórmula. Ver [Diseño de juegos](juegos/diseno-de-juegos.md).

- **Juntar solo lo que hace falta** y para un fin dicho: es la [minimización de datos del reglamento europeo](https://gdpr-info.eu/art-5-gdpr/).
- **Menores:** en Estados Unidos la ley COPPA trata como dato personal un [identificador que sigue a alguien](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312) y pide permiso de los padres para juntar datos de menores de 13, con excepciones. Cada país tiene lo suyo.
- **Deducción:** avisar qué se junta, permitir apagarlo, no guardar nombres si no sirven, borrar lo viejo.

## Control de calidad
**Que ande** y **que guste** son preguntas distintas: un juego sin errores puede aburrir y uno divertido puede borrar la partida.

| Tipo de prueba | Mira |
|---|---|
| Humo | Que arranque y anda lo básico |
| Funcional | Que cada cosa haga lo que debe |
| Volver a probar (*regresión*) | Que un arreglo no rompió otra cosa |
| Resistencia | Horas seguidas, muchas cosas a la vez |
| Compatibilidad | Aparatos, pantallas, mandos |
| Idiomas | Textos que no entran o faltan |
| Certificación | Lo que exige la consola o la tienda |

**Cómo se escribe un error** (según la [guía de Mozilla](https://developer.mozilla.org/en-US/docs/Mozilla/QA/Bug_writing_guidelines), de navegadores): un título que lo identifique, **pasos para repetirlo** (lo más importante), qué pasó, qué se esperaba, con qué frecuencia; separar lo visto de lo supuesto. Sumá versión y aparato.

**Gravedad** es cuánto daña; **prioridad**, cuándo se arregla (**deducción** de uso común; Mozilla define la gravedad por [su efecto en quien usa](https://firefox-source-docs.mozilla.org/bug-mgmt/guides/severity.html)). Un cierre es grave siempre; un error de ortografía en el título es poco grave y urgente.

**Automáticas:** reglas, guardado y un jugador que recorre solo; ver [el jugador automático](juegos/pruebas-de-un-juego.md). Los errores del código, en [Programar](juegos/programacion.md). No juzgan si se ve bien o si gusta.

**Qué se perdona al lanzar** (**deducción**): detalles visuales raros y errores que casi nadie ve, anotados. No se perdona: cierres, partidas perdidas, no poder avanzar ni entender qué hacer. Las consolas son estrictas: entre las [fallas más comunes de Xbox](https://learn.microsoft.com/gaming/gdk/docs/store/policies/console/console-topfailingtestcases) están cierres y cuelgues al arrancar, al jugar, al invitar o al volver de la suspensión.

## Riesgos
Una lista corta, revisada cada tanto (**deducción**): qué puede salir mal, cuán probable, cuánto duele, qué se hace y cuándo se decide. Se ataca primero lo que, si falla, mata el juego (la diversión, la red, el aparato).

| Riesgo | Prueba temprana |
|---|---|
| No divierte | Prototipo con gente |
| No corre en el aparato | Probar en el real desde el comienzo |
| El contenido no se llega a fabricar | Hacer una pieza de punta a punta y medir |
| Depende de una sola persona | Anotar cómo se hace |
| Cambia una herramienta o una tienda | Fijar versiones; leer las reglas |

## Qué cambia según el género, el aparato y el equipo (deducción)
| Caso | Cambia |
|---|---|
| Relato largo | El contenido se consume una vez: lo caro es fabricarlo |
| Partidas cortas o *roguelike* (se vuelve a empezar al morir) | Sistemas y equilibrio: datos y muchas pruebas |
| Gestión y granja | Las pruebas tienen que durar horas o días: diarios |
| Con otros | Red desde el principio y pruebas con varios a la vez |
| Celular | Sesiones cortas; probar en aparatos baratos; lanzamientos de prueba en pocos países |
| Realidad virtual | Probar puesto y temprano: mareo y manos |
| Consola | Certificación y sus plazos |
| Solo / equipo / grande | De un tablero a hitos, gente dedicada a coordinar y a probar |

## El orden para un juego chico (deducción)
1. Una hoja: qué se hace, qué se siente, para quién, en qué aparato, qué queda afuera y cuánto tiempo hay (ponelo en semanas).
2. El riesgo mayor, en papel o código descartable, en una o dos semanas.
3. **Primera prueba con gente:** cinco personas de a una, 20 a 30 minutos cada una; sin explicar; anotar dónde se traban, qué hacen y si piden seguir; tres preguntas al final (qué había que hacer, dónde te perdiste, qué harías ahora). Arreglar lo que se repite y lo que corta la partida, y probar con otras cinco.
4. Una porción terminada; medir cuánto llevó y rehacer el plan.
5. Producir por tandas de una o dos semanas, cada una con una versión que se juega.
6. Alfa (casi todo está, jugable de punta a punta), beta (todo el contenido), arreglar, candidata, instalar de cero y publicar.
7. Parches y, escrito, cuándo se cierra.

Para un plan de 12 semanas: 2 de idea y prototipo, 2 de porción, 5 de producción, 2 de pulir y probar, 1 de margen y publicar.

## Casos contados por sus equipos
| Juego, año y tamaño | Qué pasó | Lección (**deducción**) |
|---|---|---|
| *Into the Breach* (2018), dos autores (estrategia 2D por turnos) | Cortaron cerca del [60 % de lo planeado](https://pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal) (ciudades, árbol de mejoras) y fue el momento en que se destrabó | Recortar puede ser el hallazgo |
| *Slay the Spire* (acceso anticipado en 2017), dos a tiempo completo (cartas) | [Datos de cada partida desde el prototipo](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder) para equilibrar lo que no podían probar a mano | Un equipo chico mide lo que no puede mirar |
| *Stardew Valley* (2016), una persona (granja) | [Más de 4 años](https://gamedeveloper.com/design/road-to-the-igf-concernedape-s-i-stardew-valley-i-) | Solo, el plazo se estira |
| *Neon Climber* (relato de 2020), cuatro (celular, correr hacia arriba) | [2,5 años en ratos libres](https://gamedeveloper.com/production/neon-climber-postmortem-casual-game-diy) y fracaso comercial: las pruebas mostraron que deslizarse no se entendía y lo cortaron; probaron tarde en teléfonos reales y anduvo lento | Probar en el aparato desde el principio |
| *Half-Life: Alyx* (2020), estudio grande (realidad virtual) | Había [una o dos horas hasta la primera arma](https://pcgamer.com/how-fidgeting-playtesters-convinced-valve-to-drastically-shorten-half-life-alyxs-intro); en las pruebas la gente se inquietaba y acortaron las escenas | Lo que aguantan en pantalla no vale en otro aparato |
| *Titan* (cancelado en 2013), 140 personas | Según [Mike Morhaime, de Blizzard](https://en.wikipedia.org/wiki/Titan_(cancelled_Blizzard_Entertainment_video_game)), no controlaron el alcance; 40 siguieron y, con seis semanas para una idea nueva, empezó *Overwatch* | Cancelar puede dejar algo |
| *Clash Mini* (cancelado en 2024, celular) | [Cancelado tras más de dos años en lanzamiento de prueba](https://mobilegamer.biz/supercell-kills-clash-mini-though-itll-live-on-within-clash-royale/) en algunos países | El lanzamiento de prueba también sirve para decir no |

## Qué sale mal
- **Producir antes de saber si divierte** (arte caro que se tira).
- **No controlar el alcance** (*Titan*, arriba) o **probar tarde en el aparato** (*Neon Climber*).
- **La demostración se come el juego:** pulida para mostrar y sin modo de fabricar el resto.
- **Estimar el caso feliz** y no dejar margen.
- **Sumar gente y alcance a la vez.**
- **Probar solo al final,** cuando ya no hay tiempo de cambiar.
- **Probar con quienes lo hacen** y creer que se entiende.
- **Tapar el atraso con horas** en vez de recortar.

## Cómo se comprueba que va bien (deducción)
- Hay una versión que se juega de punta a punta **hoy**, no «casi».
- El alcance restante baja cada semana; si sube, se recorta.
- Lo estimado y lo que llevó se comparan y el plan se corrige.
- En cada prueba con gente se traban menos en lo mismo, y alguien pide seguir.
- Los errores graves abiertos bajan; los que reaparecen son pocos.
- Nadie trabaja de noche como plan.

## En qué no están de acuerdo
- **La porción terminada.** Para Cerny, una primera versión jugable muy terminada es [la condición para aprobar](https://www.slideshare.net/holtt/cerny-method) (igualarlas es **deducción**). Ron Gilbert la llama [de las peores ideas de la industria](https://grumpygamer.com/vertical_slice): hacer un trozo terminado antes del resto no es como se arman los juegos. Otro autor responde que él entiende por eso [llevar una función hasta saber cuánto vale](https://gamedeveloper.com/design/why-we-should-stop-saying-vertical-slices-): parte del desacuerdo es de palabras.
- **Cuántos para probar:** cinco por vuelta (Nielsen) o más (Faulkner, en › Probar con gente).
- **Método:** defensores de lo ágil contra quienes no ven diferencia medida (arriba).
- ***Crunch:*** algunos dirigentes lo creyeron [el precio de la calidad](https://www.gamedeveloper.com/business/the-game-outcomes-project-part-4-crunch-makes-games-worse); ese trabajo sostiene lo contrario.

## Lo que no se sabe
- No encontramos cuánto se pasan los juegos de plazo ni de presupuesto con cifras; lo de estimaciones es de programas en general.
- Poco sobre trabajo a distancia, costos por tamaño de equipo y cuántos prototipos se descartan.
- Lo de dirigir IA es reciente, con poco medido y ningún estudio sobre juegos.
- De los libros se vieron índices y presentaciones, no el texto. Casi todo es de Norteamérica y Europa.

## Temas que faltan
- **Prototipos:** en papel y jugables, qué pregunta cada uno; casos: un prototipo de cartas, uno de salto.
- **Estimar, planear y presupuestar:** piezas, ritmo de trabajo, dinero, margen; casos: un calendario real contra el plan.
- **Recortar el alcance:** órdenes de corte; casos: un juego de disparos sin vehículos.
- **Ágil, tableros e hitos:** por tamaño; casos: un tablero de una persona.
- **Equipos y papeles:** encargar afuera, a distancia; casos: encargar música.
- **Trabajar con varias IA:** pedir, revisar y medir; casos: una mecánica que se ve bien y no anda.
- **Documentos:** una hoja, pilares; casos: una hoja por sistema.
- **Versiones y armado:** archivos grandes, armado automático; casos: dos personas y una escena.
- **Pruebas con gente:** guiones, reclutar, sesiones a distancia; casos: un tutorial con 5 personas.
- **Probar emociones:** cuestionarios y señales del cuerpo; casos: medir tensión en un juego de miedo.
- **Probar la interfaz:** tareas y cronómetro; casos: un menú de inventario.
- **Datos y comparación A/B:** qué medir, privacidad; casos: en qué paso abandona la gente un juego de celular.
- **Control de calidad:** planes, seguimiento, certificación; casos: un envío a consola.
- **Cancelar y aprender:** *postmortem* propio; casos: un juego cerrado en prueba.
- **Trabajo de más:** cómo se evita; casos: un proyecto que movió la fecha.
- **Investigar a quienes juegan:** entrevistas, encuestas, diarios; casos: un diario de dos semanas en un juego de granja.
- **Dirigir un equipo:** liderar, comunicar, resolver choques; casos: un desacuerdo de diseño.
- **Trabajar a solas:** ritmo, ánimo, quién te contradice; casos: un juego de cuatro años.
- **Riesgos:** lista y pruebas tempranas; casos: un aparato que no aguanta.
- **Lanzamiento y después:** candidata, parches, cuándo dejar; casos: un juego cerrado tras salir.

## Dónde buscar más
- Qué sacar de la preproducción: https://www.gamedeveloper.com/game-platforms/what-you-should-take-out-of-pre-production
- Errores repetidos en *postmortems*: https://www.gamedeveloper.com/business/what-went-wrong-learning-from-past-postmortems
- Correr una prueba con gente: https://start.playtestcloud.com/blog/moderate-your-first-playtest
