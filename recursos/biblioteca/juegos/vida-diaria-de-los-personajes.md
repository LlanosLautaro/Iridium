# La vida diaria de los personajes

**Resumen:** cómo se hace que la gente que no maneja nadie parezca vivir, en juegos de cualquier género: horarios, lugares, necesidades, objetos, relaciones, memoria y rumores; cómo reacciona al jugador, al clima, a la noche, a un robo y cómo vuelve a lo suyo; frases y charlas; las maneras de hacerlo comparadas, los que están lejos, cuántos hacen falta, pueblo, taberna, oficina, granja, multitud, colonia y campamento, modelos de lenguaje, fallas, pruebas y orden de trabajo. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al diseñar un lugar con gente (pueblo, taberna, oficina, ciudad, colonia, campamento), y cuando los habitantes parecen muñecos, se traban, hacen todos lo mismo a la vez o repiten la misma frase.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. Cada dato dice de dónde sale: **código** (leído en código publicado o en una reconstrucción hecha por aficionados, que puede no ser igual al original), **equipo** (lo contó quien hizo el juego), **oficial** (una nota de la empresa), **estudio** (un trabajo académico), **prensa** (una nota o análisis de otro), **comunidad** (una wiki de jugadores), **enciclopedia** (Wikipedia), **deducción** (nuestra). Cómo decide un personaje (estados, árboles, utilidad, planificar) está en [La IA de los personajes](juegos/ia-de-personajes.md); cómo pelea, en [La IA de combate](juegos/ia-de-combate.md); qué nota y cómo lo muestra, en [Qué nota un personaje](juegos/percibir-y-mostrar.md). Acá va lo que hace el resto del día.

## En corto
- **Se cree lo que se ve hacer,** no lo que el personaje «tiene dentro» (**deducción**).
- **Empezar por un horario** y sumar reacciones; las necesidades, solo si el juego trata de ellas (**deducción** sobre los casos de abajo).
- **Cada horario necesita un plan para cuando no se puede cumplir:** la cama ocupada, la puerta cerrada (**deducción**).
- **Variar la hora de cada uno,** o todos salen juntos (**equipo**, abajo).
- **Toda interrupción tiene que terminar** en una vuelta a lo suyo (**deducción**).
- **Pocos con historia y muchos de fondo,** con distinto gasto (**deducción**).

## Qué hace creer que alguien vive, y qué lo delata
| Lo hace creer (**deducción** salvo enlace) | Lo delata (**deducción** salvo enlace) |
|---|---|
| Ir a un sitio por un motivo que se entiende: a la fragua, a comer | Caminar al azar o repetir un solo gesto: el herrero que martilla todo el juego ([**equipo**](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter36_Breathing_Life_into_Your_Background_Characters.pdf), David «Rez» Graham) |
| Usar cosas suyas: su cama, su puesto | Dos en la misma silla, o usar la cama ajena |
| Notar lo que pasa: mira, saluda, se aparta, comenta | Seguir igual ante un grito o un arma en la mano |
| Acordarse de algo | Saludar como a un desconocido a quien acaba de robarle |
| Mostrar en vez de decir: el campesino que cosecha y carga el carro ([**oficial**](https://news.ubisoft.com/en-us/article/1fBJdvSr4f7pMNH3EQ8Z2Y/assassins-creed-origins-building-living-worlds-through-artificial-intelligence), *Assassin's Creed Origins*) | Decir «tengo trabajo» parado sin hacer nada |

El líder de IA de *Kingdom Come: Deliverance* resumía, antes de salir el juego, que [si no se percibe la IA, es buena](https://www.pcgames.de/Kingdom-Come-Deliverance-Spiel-16151/Specials/Kingdom-Come-Deliverance-Interview-Special-Teil-5-Kuenstlich-intelligenter-Ehebruch-und-denkende-Tueren-1156484/): se nota cuando hace un disparate (**equipo**). Un diseñador de *Skyrim* sostiene lo mismo desde el otro lado: lo raro del sistema de *Oblivion* [es lo que hizo que se notara](https://frvr.com/blog/news/elder-scrolls-designer-explains-that-radiant-ai-is-an-enormous-investment-for-bethesda-but-every-improvement-actually-makes-it-less-noticeable-to-players/), y el de *Skyrim*, más suave, pasa más inadvertido (**equipo**, Bruce Nesmith, contado por la prensa).

## Las partes de un día

### Horarios
Un **horario** es una lista de tramos: «a esta hora, ir ahí y hacer esto».
- **Pocos tramos alcanzan.** *Ultima VII* (rol en 2D visto desde arriba, 1992) parte el día en [ocho tramos de tres horas](https://github.com/exult/exult/blob/master/gamewin.cc), y cada persona tiene [como mucho ocho cambios](https://www.wiki.ultimacodex.com/wiki/Ultima_VII_internal_formats_%E2%80%93_SCHEDULE.DAT), cada uno con un tipo y un lugar (**código** y **comunidad**). Entre los tipos: dormir, comer en la posada, atender la tienda, labrar, forjar, coser, servir mesas, predicar, patrullar, juegos de chicos.
- **Horarios que miran lo que pasó.** En la reconstrucción de *Majora's Mask*, cada horario es un guion chico que pregunta [la hora y qué hizo ya el jugador](https://github.com/zeldaret/mm/blob/main/src/code/z_schedule.c) antes de elegir dónde estar (**código**).
- **Plantillas.** Un horario de «guardia» que se copia y se cambia solo en lo distinto ahorra escribir el mismo sueño cien veces ([**equipo**](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter36_Breathing_Life_into_Your_Background_Characters.pdf), lo propone Graham).
- **Desparramar la hora.** Si todos cenan a las 18, todos van juntos. Graham propone sortear cada cambio alrededor de la hora fijada; en *The Sims Medieval* dejaban terminar lo que se estaba haciendo antes de ir a lo siguiente (**equipo**).

### Necesidades
Una **necesidad** es un número que baja solo (hambre, sueño, baño, compañía) y que pide hacer algo. Se **puntúa** cada opción y se elige la mejor (la «utilidad» de la página madre).
- Sirve si **el jugador las administra o las puede leer:** un parque, un hospital, una colonia (**deducción**).
- Si nadie las ve, un horario da lo mismo con menos fallas (**deducción**). *STALKER* quería hambre y sueño y [los dejó afuera](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-): sus lugares reparten tareas como «dormir», que no es lo mismo, cuenta su programador (**equipo**).
- **Necesidad no es solo cuerpo:** el juego de colonia *RimWorld* suma [recreación, belleza, comodidad y estar afuera](https://rimworldwiki.com/wiki/Needs) a comida y descanso (**comunidad**).

### Objetos y lugares que dicen qué se puede hacer
En vez de enseñarle a cada persona qué es una heladera, **el objeto lo anuncia** (*smart object*, objeto inteligente).
- En *The Sims* cada objeto [anuncia qué necesidades satisface](https://qrg.northwestern.edu/papers/Files/Programming_Objects_in_The_Sims.pdf), y el anuncio puede pesar menos con la distancia; el personaje elige lo que más lo mejora ([**equipo**](https://qrg.northwestern.edu/papers/Files/Programming_Objects_in_The_Sims.pdf), notas de curso de Will Wright y Kenneth Forbus). Sumar un objeto suma conducta sin tocar a la gente.
- En *Kingdom Come* hasta la puerta [contesta si está abierta o bloqueada y qué animación hacer](https://www.pcgames.de/Kingdom-Come-Deliverance-Spiel-16151/Specials/Kingdom-Come-Deliverance-Interview-Special-Teil-5-Kuenstlich-intelligenter-Ehebruch-und-denkende-Tueren-1156484/), y lo que se hace en la taberna se decide al llegar, según lo que hay (**equipo**).
- **Dueños:** «ir a dormir» busca *su* cama; el mismo horario sirve para todos (**equipo**, Graham).
- **Zonas:** un lugar puede repartir papeles a quien entra (cliente, mozo, amigo que te hace señas) y ordenar la escena ([**estudio**](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter11_Smart_Zones_to_Create_the_Ambience_of_Life.pdf), Sevin, Chopinaud y Mars).
- Las casas, sus puertas y sus caminos se arman en [Mundo](juegos/mundo.md).

## Relaciones, memoria y rumores
Lo básico (pocos recuerdos, saber solo lo que se vio o se contó, que lo chico se olvide) está en [Historia y personajes con memoria](juegos/historia-y-personajes.md). Lo que agregan los juegos simulados:
- **Tope de recuerdos.** En *Dwarf Fortress* (colonia de enanos) cada uno tiene [ocho de corto plazo y ocho de largo](https://dwarffortresswiki.org/index.php/Memory_%28thought%29); lo nuevo pisa al más débil, y uno que dura un año puede pasar al largo plazo (**comunidad**).
- **Opinión como suma.** En *RimWorld* cada nivel de belleza [suma o resta 20 puntos de opinión, hasta 40](https://rimworldwiki.com/wiki/Social) (**comunidad**): se puede explicar por qué dos se llevan mal.
- **Que se contagie.** En *Watch Dogs: Legion*, si ayudás a alguien, [sus parientes te quieren más](https://news.ubisoft.com/en-us/article/4po3S9Pwp1YcgBmGPmQxAh/watch-dogs-legion-the-tools-that-built-london) (**oficial**).
- **Recordar mal.** El prototipo *Talk of the Town* simula más de un siglo de un pueblo antes de empezar, hasta unas 300 a 500 personas, que [ven, cuentan, confunden y olvidan](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter37_Simulating_Character_Knowledge_Phenomena_in_Talk_of_the_Town.pdf) según lo llamativo de cada cosa (**equipo**; su parte jugable estaba sin terminar).
- **Una noticia necesita un testigo.** En *STALKER* las novedades de lo que pasaba lejos [se generaban solo si algún personaje podía ver el hecho o sus consecuencias](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-) (**equipo**).
- **La fama llega antes que uno.** En *Metro Exodus*, otro grupo del mismo bando puede [saber ya cómo trataste al anterior](https://wccftech.com/lets-talk-metro-exodus-interview-with-the-developer/), y se nota en lo que dicen (**prensa**: lo contó en una entrevista Huw Beynon, de la editora).
- **Un rumor es** un dato, quién lo sabe y de quién lo oyó; viaja cuando dos se cruzan. Contar en voz alta deja que el jugador lo oiga (**deducción**).

## Reaccionar y volver a lo suyo
| Qué pasa | Qué hacen | De dónde sale |
|---|---|---|
| **El jugador pasa** | Saludar mirándolo, una vez. *Morrowind*, en su reimplementación OpenMW: cada [0,25 segundos](https://gitlab.com/OpenMW/openmw/-/blob/master/apps/openmw/mwmechanics/actors.cpp) revisa distancia, línea de vista y si lo notó; saluda a la segunda vez que sí, lo mira mientras dura y no repite hasta que se aleja bastante | **código** |
| **Saca un arma** | El que lo ve saca la suya, avisa o huye, según lo que tenga escrito (*Kingdom Come*, antes de salir) | **prensa** (PC Games) |
| **Anochece** | En *Ultima VII* [prenden y apagan faroles y abren y cierran postigos](https://github.com/exult/exult/blob/master/schedule.cc), con su frase | **código** |
| **Llueve o nieva** | En *OpenRCT2* (parque de diversiones) los visitantes con lluvia [no rechazan un paraguas por caro](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/entity/Guest.cpp), y caminan con él abierto; en *Terraria* (2D), en la ventisca [se quedan en casa como de noche](https://terraria.wiki.gg/wiki/Blizzard) | **código**; **comunidad** |
| **Un robo** | En *Skyrim*, solo si hay testigo: avisa a la guardia y queda una multa en esa comarca; [los chicos van a contarle a un adulto](https://en.uesp.net/wiki/Skyrim:Crime); entrando donde no se debe hay un aviso y, a los 30 segundos, multa | **comunidad** |
| **Le falta una herramienta** | El herrero de *Kingdom Come* podía ir a denunciar el robo, antes de salir | **prensa** (PC Games) |
| **Una pelea o un disparo** | La multitud de *Hitman* reacciona por [zonas alrededor del hecho](https://gamedeveloper.com/design/the-ai-of-hitman-2016-): mirar, apartarse, asustarse, tirarse al piso; huyen hacia salidas ya calculadas | **prensa** |

**Volver.** La regla de Graham: un ataque [tira el horario por la ventana y, pasada la amenaza, se retoma](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter36_Breathing_Life_into_Your_Background_Characters.pdf) (**equipo**). Para que no se note el corte (**deducción**): volver al tramo de **la hora actual**, no al que se dejó; recoger lo soltado; comentar un rato; y recordar solo lo grave. Qué se hace cuando ya no hay a dónde volver (se quemó la casa) se escribe antes. La lluvia en sí, en [Lluvia y nieve](juegos/lluvia-y-nieve.md); el clima como sistema, en [Clima y sistemas](juegos/naturaleza-y-sistemas.md).

## Las charlas y las frases que se repiten
- **Cada frase con sus condiciones,** la más específica primero y una general de respaldo (**deducción** sobre lo que cuentan [Historia y personajes](juegos/historia-y-personajes.md)). Cómo se usan en combate, en [La IA de los personajes](juegos/ia-de-personajes.md); cómo se escribe un diálogo, en [Historia y narrativa](juegos/narrativa.md).
- **La frase que todos oyen se gasta.** El guardia de *Skyrim* de la flecha en la rodilla la dice a quien el juego marcó como aventurero. El equipo esperaba que se oyera [de vez en cuando, si acaso](https://www.gamesradar.com/skyrim-dev-explains-that-an-arrow-to-the-knee-was-never-supposed-to-be-a-meme/), pero casi todos limpian una mazmorra antes de llegar a esa ciudad, que queda cerca del inicio (**equipo**, Mark Lampert). **Contar cuántas veces oye cada frase un jugador normal,** no cuántas hay escritas (**deducción**).
- **Entre ellos:** dos que se hablan, con turnos y miradas, valen más que dos monólogos (**deducción**); que valga la pena escuchar a escondidas: en *Metro Exodus* así [se descubren lugares](https://gameinformer.com/feature/2019/01/25/metro-exodus-cover-story-leaving-the-rails) (**prensa**).
- **Cortar y retomar.** En *Splinter Cell: Blacklist* cada charla tenía escrita [una frase para interrumpirse y otra para volver](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) («debe haber sido la tele, ¿qué me decías?»), y seguía desde el principio del tramo cortado, no de cero (**equipo**).
- **Lo que un compañero repite cansa aunque sea importante.** En las pruebas anticipadas de *Baldur's Gate 3*, dos compañeros [hablaban demasiado de sus ex](https://www.techradar.com/gaming/consoles-pc/baldurs-gate-3s-wyll-and-gale-talked-too-much-about-their-exes-in-early-access-so-larian-made-changes), sobre todo en las escenas románticas, y Larian lo cambió (**equipo**, por la prensa).
- Caras y gestos: [La cara](juegos/animar-la-cara.md). Voz y carácter: [Personajes](juegos/personajes.md).

## Las maneras de hacerlo, comparadas
| Manera | Qué decide quien escribe (**deducción**) | Lo que se ve (**deducción**) | Cuesta (**deducción**) | Conviene (**deducción**) | Falla típica (**deducción**) |
|---|---|---|---|---|---|
| **Guion fijo** (una animación o ruta que se repite) | Todo | Decorado | Muy poco | Fondo que se mira de paso | Se gasta al mirarlo |
| **Horario** | A qué hora, dónde, qué | Una rutina entendible | Poco | Pueblo, sigilo, taberna | Todos a la vez; no sabe qué hacer si no puede |
| **Necesidades con puntajes** | Qué necesita y qué ofrece cada cosa | Cada día distinto | Medio: ajustar números | Vida simulada, administración | Elige raro; cuesta explicarlo |
| **Reglas** («si llueve y está afuera, entra») | Casos sueltos | Reacciones | Poco al principio | Sumadas a un horario | Reglas que se pisan |
| **Planificar** (encadena pasos hacia una meta) | Metas y acciones | Arma caminos propios | Alto | Muchas salidas posibles | Planes que rompen la escena |
| **Director** (reparte a la gente y los sucesos) | Qué tiene que ver el jugador | Algo pasa justo donde está | Medio | Multitudes, escenas | Se nota que es para uno |

Se mezclan: **horario arriba, puntajes dentro de cada tramo y reglas que interrumpen.** *The Sims Medieval* hizo las dos primeras; las interrupciones, Graham las recomienda (**equipo**). El equipo de *Project Highrise* (gestión de un edificio en 2D) probó planificar y [se quedó con horarios escritos](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter34_1000_NPCs_at_60_FPS.pdf), como cuenta la página madre. *Hitman* usa rutinas previsibles porque [el jugador planea con ellas](https://gamedeveloper.com/design/the-ai-of-hitman-2016-), y elige si una distracción se nota ya o un poco después: ni 20 minutos de espera ni una carrera instantánea que se sienta forzada (**prensa**).

## Los que están lejos, y cuando el jugador no está
Tres salidas (**deducción** sobre los casos):
1. **No existe hasta que se mira:** se sortea al aparecer. Barato; si vuelve y no está, se nota.
2. **Se calcula al volver:** se guarda poco (dónde, qué hora, qué le pasó) y se lee el horario.
3. **Sigue viviendo, más simple.**

- *Origins* (**oficial**) tiene tres estados: cerca (menos de 80 metros), completo en cada cuadro (cada imagen en pantalla); más lejos, visible sin detalle, cada dos cuadros a la vista y una vez por segundo si no; fuera de vista, solo datos que se actualizan [cada 5 a 15 segundos](https://news.ubisoft.com/en-us/article/1fBJdvSr4f7pMNH3EQ8Z2Y/assassins-creed-origins-building-living-worlds-through-artificial-intelligence).
- *STALKER* (**equipo**): detalle completo en un radio [de unos 150 metros](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-), que varía por zona; el resto, sin animaciones y con peleas resueltas por fórmula.
- *STALKER 2* salió con esto fallando: la gente [desaparecía al alejarse y casi solo nacía cerca del jugador](https://www.windowscentral.com/gaming/stalker-2-devs-explain-why-a-life-is-broken-pledge-to-patch-it) (**prensa**). El estudio explicó que el sistema pide un área mucho más grande y más memoria, y que lo recortó para que el juego anduviera fluido (**equipo**, por la prensa). La versión 1.4 anunció [gente que sigue viviendo aunque no la veas](https://playday.one/2025/05/15/stalker-2-patch-notes-1-4/) y que, después de pelear, mira alrededor, revisa los cuerpos y cura a los heridos (**oficial**, sin comprobar). **Deducción:** la vida lejana se decide y se mide al principio; con poca gente se puede tener a todos siempre, con mucha es lo primero que se recorta.
- *Ultima VII* (**código**): a quien tiene que ir de un sitio fuera de pantalla a otro fuera de pantalla [se lo mueve de golpe](https://github.com/exult/exult/blob/master/schedule.cc).
- *Kingdom Come* (**prensa**, PC Games, antes de salir): si el jugador adelanta horas, se calcula la lógica y se saltean las animaciones.

**La regla (deducción):** lo que el jugador puede comprobar (dónde vive, si sigue vivo, qué perdió) se guarda; el resto se puede inventar de nuevo. Los habitantes de un mundo entero, en [Mundos](juegos/mundos.md).

## Cuántos hacen falta
- **Para que un lugar parezca habitado:** Graham estima que cuatro o cinco caminando no convencen de que es una ciudad, y [veinte o treinta quizás sí](http://www.gameaipro.com/GameAIPro/GameAIPro_Chapter36_Breathing_Life_into_Your_Background_Characters.pdf) (**equipo**; es su opinión, no una medición). No hallamos un estudio que lo mida, ni una cifra para un pueblo o una taberna.
- **Cuántos importan:** los que el jugador puede nombrar o necesitar. El resto se ve como gente (**deducción**). *Origins* lo dice así: no hay misión propia para cada uno, y miles cuentan su vida sin hablar (**oficial**).

## Juegos comparados
**Leídos en su código:**

| Juego (marca) | Cuántos personajes (según su marca) | Horarios o estados (según su marca) | Cada cuánto decide o se actualiza (según su marca) |
|---|---|---|---|
| *Ultima VII*, 2D (**código**, **comunidad**) | La tabla de horarios tiene [256 lugares](https://www.wiki.ultimacodex.com/wiki/Ultima_VII_internal_formats_%E2%80%93_SCHEDULE.DAT) | 8 tramos de 3 h; hasta 8 cambios por persona | Al cambiar la hora del juego, y al terminar cada acción |
| *OpenRCT2*, parque (**código**) | No hallado | Sin horario: necesidades | 40 pasos por segundo; cada visitante repasa lo suyo [cada 128 pasos (3,2 s)](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/entity/Peep.cpp), elige y piensa cada 512 (12,8 s) y anota hambre, sed o cansancio cada 1.024 (25,6 s); guarda 5 pensamientos |
| *CorsixTH*, hospital (**código**) | No hallado | Sin horario: necesidades y humor | La sed y el humor se repasan [una vez por día del juego](https://github.com/CorsixTH/CorsixTH/blob/master/CorsixTH/Lua/entities/humanoids/patient.lua) |

**No leídos en código:** lo que publicó la empresa, contó el equipo o analizó la prensa, sin medir.

| Juego (marca) | Cuántos personajes (según su marca) | Horarios o estados (según su marca) | Cada cuánto decide o se actualiza (según su marca) |
|---|---|---|---|
| *Assassin's Creed Origins* (**oficial**) | «Miles» | Metas propias según la hora | Cuadro, cuadro por medio, 1 s o 5–15 s según distancia |
| *Hitman* 2016 (**prensa**) | [Más de 1.000 de multitud y más de 300 con conducta completa](https://gamedeveloper.com/design/the-ai-of-hitman-2016-) | La multitud: quieto, caminando o esperando paso | Los lejanos, menos seguido |
| *Watch Dogs: Legion* (**oficial**) | Todos los de la ciudad: «millones» | Un horario generado para cada uno | No publicado |
| *Project Highrise*, 2D (**equipo**) | Meta: hasta 1.000 a 60 imágenes por segundo | Guiones de rutina por hora | Cuando se le vacía la cola de acciones, [elige de nuevo](http://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter34_1000_NPCs_at_60_FPS.pdf) |

No hallamos ningún juego que publique cuántos horarios distintos escribió.

## Los casos
| Lugar | Qué mirar primero (**deducción** salvo enlace) | Un detalle de un juego real |
|---|---|---|
| **Pueblo** | Que cada casa tenga dueño y cada oficio, un puesto; de noche, casi nadie | En *Ultima VII* quien va a dormir busca la cama libre más cercana y, si no hay, [duerme en el piso](https://github.com/exult/exult/blob/master/schedule.cc) (**código**) |
| **Taberna** | Sillas contadas; alguien que sirve; entrar y salir escalonados | El mismo juego: el cliente primero se sienta y, si no puede, [lo reintenta unos segundos después](https://github.com/exult/exult/blob/master/schedule.cc) (**código**) |
| **Oficina** | Llegar, escritorio, almuerzo, irse; charlas junto a la cafetera | *CorsixTH* (hospital, reconstrucción de *Theme Hospital*): el empleado va a la sala de descanso cuando su cansancio pasa el [límite que fija el jugador](https://github.com/CorsixTH/CorsixTH/blob/master/CorsixTH/Lua/entities/humanoids/staff.lua), y su humor mira sueldo, plantas y sillones (**código**) |
| **Granja** | Que el día y la estación cambien la tarea; los animales también tienen rutina | *Ultima VII* tiene tipos aparte para labrar y para pastar (**código**). La wiki de *Stardew Valley* rechazó la lectura |
| **Ciudad con multitud** | Dos niveles: muchos baratos y algunos completos que se cambian cuando hace falta | En *Hitman*, cualquiera de la multitud puede [pasar a la conducta completa](https://gamedeveloper.com/design/the-ai-of-hitman-2016-) si la situación lo pide (**prensa**) |
| **Colonia** | El jugador tiene que poder leer por qué alguien está mal y arreglarlo | *RimWorld*: necesidades, humor y opiniones visibles (**comunidad**) |
| **Puesto de guardia** | Que hagan algo mientras no pasa nada, y que se corte si pasa | En un adelanto de *Metro: Last Light*, los guardias sin nada que hacer [se ejercitan, cuidan el fuego, duermen, cantan y hablan de trabajo](https://www.pcgamer.com/uk/metro-last-light-preview-we-venture-deep-into-4a-games-gloomy-muscovite-shooter/) (**prensa**) |
| **Campamento de compañeros** | Pocos y con nombre; lo nuevo para contar después de cada salida; poder irse sin oír todo | El ajuste de *Baldur's Gate 3* de arriba (**equipo**, por la prensa) |

## Qué cambia en cada tipo de juego (deducción salvo enlace)
- **2D de costado:** un camino de ida y vuelta; «entrar» puede ser desaparecer en una puerta.
- **Desde arriba:** se ve todo el pueblo a la vez, así que el que se traba o falta se nota más.
- **Por turnos:** la rutina avanza por turno o por día, sin animar trayectos; se puede explicar en texto.
- **Celular:** partidas cortas: que en un minuto se vea algo cambiar; calcular al volver en vez de simular con la aplicación cerrada.
- **Realidad virtual:** el personaje está al lado tuyo. En *Beast Pets* (mascotas dragón) dejan [un par de pies de distancia (unos 60 cm)](https://developers.meta.com/horizon/blog/developer-perspective-lessons-learned-from-building-a-dragon-friendly-vr-sandbox) salvo que las llames, y como varias mirando a la vez resultaba intenso, les dieron distracciones (**equipo**, Vivian Tan).

## Cuánto cuesta, y qué puede una persona sola
El gasto de máquina suele estar en caminar y ver, no en mirar un horario (**deducción**; cifras en la página madre). El gasto de trabajo está en **animaciones, lugares y frases** (**deducción**).

Una persona sola puede (**deducción**): 5 a 8 habitantes, 3 o 4 tramos al día, 3 o 4 sitios, 2 reacciones (saludo y susto) y unas pocas frases con condiciones. Con eso se evalúa antes de sumar. Comprar o generar más gente sin darle un sitio no la hace vivir.

## Modelos de lenguaje
Primero, lo que corre en la PC de quien juega (juegos que ya lo probaron, en la [página madre](juegos/ia-de-personajes.md)). Para la vida diaria (**deducción**): **sirven** para variar cómo se dice algo que las reglas ya decidieron, o para escribir por adelantado montones de frases que después revisás; **no** para decidir el horario ni para guardar quién sabe qué.
- En un trabajo de 2025, personajes con modelos chicos en una placa RTX 2070 Super contestaban en [unos 0,8 a 1,9 segundos](https://arxiv.org/abs/2511.10277); uno de 1,9 s acertó un 55 % en datos del personaje, y uno más grande (Mistral 7B) acertó casi todo pero tardó 5,49 s; lo juzgó otro modelo y no gente (**estudio**).
- En «Generative Agents», 25 habitantes manejados por un modelo en la nube [vivieron dos días de juego](https://arxiv.org/abs/2304.03442): costó miles de dólares y varios días de cálculo, a veces adornaron lo que sabían y algunos entraron a tiendas ya cerradas (**estudio**, 2023).

## Qué contaron los equipos y qué recortaron
| Juego | Qué pasó | Marca |
|---|---|---|
| *Shenmue* | Todos los de un barrio iban a desayunar al mismo local a la misma hora y [no podían salir](https://www.engadget.com/2014/03/21/shenmue-development-bugs-included-cats-walking-like-people-and-e/): la zona quedaba vacía. Lo arreglaron agrandando la puerta automática y poniendo un tope de ocupantes; muchos llegaban tarde al trabajo | **equipo** (Yu Suzuki), por la prensa |
| *STALKER* | Quedaron fuera hambre, sueño, los encargos dados por comerciantes y las balas limitadas; ver a un personaje cruzar de zona y comerciar [no llegó al juego final](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-) | **equipo** |
| *Metro Exodus* | La IA de los juegos anteriores [no servía con un jugador que va por donde quiere](https://www.pcgamer.com/metro-exodus-takes-the-series-above-ground-for-a-year-long-journey-through-post-apocalypse-russia); sumaron un sistema que marca dónde puede haber animales y enemigos | **equipo**, por la prensa |
| *Kingdom Come* | El camino a caballo se hizo para [los únicos dos personajes con caballo](https://gamesradar.com/games/rpg/kingdom-come-deliverance-had-to-add-complex-pathfinding-for-just-2-npcs-that-owned-horses-if-you-want-to-do-this-feature-you-have-to-support-it): «si querés la función, hay que sostenerla» | **equipo**, por la prensa |
| *Skyrim* | Si muere un personaje de un encargo, [un pariente puede tomar su lugar](https://frvr.com/blog/news/elder-scrolls-designer-explains-that-radiant-ai-is-an-enormous-investment-for-bethesda-but-every-improvement-actually-makes-it-less-noticeable-to-players/) | **equipo** (Nesmith), por la prensa |
| *Oblivion* | Lo que se recortó de su libertad, en la [página madre](juegos/ia-de-personajes.md) | **enciclopedia** (la que cita esa página) |

## Qué sale mal
| Falla | Cómo se ve (**deducción** salvo marca) | Cómo se evita (**deducción**) |
|---|---|---|
| **Todos a la vez** | Fila en la puerta, calles vacías (*Shenmue*, **equipo**) | Sortear la hora y poner tope de ocupantes |
| **Puertas** | Cerrada, trabada, dos a la vez. OpenMW recorta los puntos de paseo tras una puerta cerrada y su código anota que [falta recuperarlos al abrirla](https://gitlab.com/OpenMW/openmw/-/blob/master/apps/openmw/mwmechanics/aiwander.cpp) (**código**) | Que la puerta avise su estado; un plan si no se pasa; probar con dos en el mismo marco |
| **La misma frase** | El guardia de la rodilla | Condiciones, descartar lo ya dicho y callar |
| **Romper una misión** | El que da el encargo murió, se fue o no aparece | Lugar de encuentro garantizado; que no muera y caiga inconsciente, como [los «esenciales» de *Oblivion*](https://en.uesp.net/wiki/Oblivion:Essential_NPCs) (**comunidad**), o un reemplazo |
| **Cama o silla ocupada** | Dos encimados o alguien esperando para siempre | Reservar antes de ir; si falla, otra cosa |
| **No vuelve** | Queda asustado o perdido tras la pelea | Todo estado de emergencia vence |
| **Nadie nota la vida** | El jugador pasa sin ver nada | Poner lo que cambia en su camino |

## Cómo se comprueba
Quien no programa pide y mira (**deducción**):
- **Seguir a uno todo un día** con el tiempo acelerado: ¿se entiende qué hace?
- **Volver al mismo sitio a tres horas distintas:** ¿cambió algo?
- **Romperle el día:** robarle la silla, cerrarle la puerta, sacar un arma, llover, matar a su vecino. ¿Qué hace y cuándo vuelve?
- **Dejar correr muchos días solos** y leer un parte: quién no llegó, quién quedó trabado, quién no durmió, qué frase sonó más. Lo hace la IA que programa sin mirar la pantalla ([pruebas de un juego](juegos/pruebas-de-un-juego.md)).
- **Una pantalla de depuración** con su tramo, su meta, lo que recuerda y por qué eligió. En *Kingdom Come* los probadores tenían que [seguir de cerca a dónde iba cada uno, qué hacía y qué quería hacer](https://www.pcgames.de/Kingdom-Come-Deliverance-Spiel-16151/Specials/Kingdom-Come-Deliverance-Interview-Special-Teil-5-Kuenstlich-intelligenter-Ehebruch-und-denkende-Tueren-1156484/) (**equipo**).
- **Alguien que no conoce el juego** dice qué hace cada uno. Que parezca vivo no lo comprueba ninguna prueba automática.

## En qué orden darle vida a un lugar (deducción)
Ejemplo inventado, una taberna de puerto:
1. **Qué tiene que creer el jugador:** «acá viene gente después de trabajar».
2. **Los sitios:** barra, seis sillas, puerta, una cocina, una casa para cada uno.
3. **La gente:** tabernero, cocinera, tres pescadores, un borracho. Nombre y una frase de quién es cada uno ([Personajes](juegos/personajes.md)).
4. **Que caminen** de la casa a su sitio y se sienten sin trabarse.
5. **El horario,** con 3 tramos y la hora sorteada.
6. **Los planes de repuesto:** silla ocupada, puerta cerrada.
7. **Dos reacciones:** mirar al que entra; asustarse de un golpe y volver.
8. **Frases con condiciones** y dos charlas entre ellos.
9. **Un recuerdo:** si rompés algo, el tabernero no te sirve.
10. **Mirar un día entero** con alguien, y recién entonces sumar gente, necesidades o rumores.

## Lo que no se sabe
- Cuánta gente hace falta para que un sitio parezca habitado: solo una opinión.
- Cuántos horarios escriben los juegos grandes y cada cuánto decide la mayoría.
- Si el jugador nota la diferencia entre necesidades simuladas y horarios: no hallamos una comparación.
- Casi nada sobre granjas, celular o juegos por turnos contado por quien los hizo. Las wikis de *Stardew Valley* y fandom no se dejaron leer.
- Casi todo dato de un juego tiene una sola fuente, y lo de antes de salir (*Kingdom Come*) pudo cambiar.

## Temas que faltan
- **Horarios a fondo:** plantillas, herramientas para escribirlos; casos: un pueblo de 30, una posada.
- **Necesidades y puntajes:** curvas, ajuste; casos: un parque, un hospital.
- **Rumores y reputación:** cómo viajan y se desmienten; casos: un pueblo chico.
- **Multitudes de ciudad:** aparecer y desaparecer sin que se note; casos: un mercado.
- **Charlas entre personajes:** turnos, interrupciones; casos: un campamento.

## Dónde buscar más
- Los libros *Game AI Pro*, gratis por capítulo: http://www.gameaipro.com/
- El código de las rutinas de *Ultima VII*, en Exult: https://github.com/exult/exult/blob/master/schedule.cc
