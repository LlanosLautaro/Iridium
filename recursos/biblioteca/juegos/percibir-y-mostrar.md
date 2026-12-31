# Qué nota un personaje, y que se le note

**Resumen:** cómo un personaje que no maneja nadie se da cuenta de las cosas de a poco (ver, oír, notar un cambio, buscar) y cómo muestra lo que piensa con gestos, voz y sonido antes de actuar; los errores que lo hacen parecer tonto, qué contar para encontrarlos y qué trae Unreal 5.9 para armarlo. Al hacer guardias, enemigos o vecinos que reaccionan, y cuando parecen ciegos, adivinos o rotos. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir qué ven y oyen los personajes y cómo se entera el jugador, y cuando descubren de golpe, saben lo que no vieron o hacen cosas que nadie entiende.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras; lo principal, http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf (sin licencia: solo lo que cuenta) · sin probar
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió ni se construyó para esta página. Cada dato dice de dónde sale: **equipo** (lo contó quien hizo el juego), **oficial** (notas de una versión o documentación), **prensa** (una nota o reseña), **libro** (un consejo publicado por alguien del oficio), **motor** (leído en los archivos de Unreal 5.9 instalado), **deducción** (nuestra). Lo básico (el cono de visión, el contador que sube mientras te ven, el ruido que sigue los pasillos, las frases cortas) está en [La IA de los personajes](juegos/ia-de-personajes.md); cómo pelean, en [La IA de combate](juegos/ia-de-combate.md); qué hacen el resto del día, en [La vida diaria](juegos/vida-diaria-de-los-personajes.md). Casi todos los ejemplos son de acción y sigilo en 3D.

## En corto
- **Entre «no te vio» y «te vio» tiene que haber un rato que se note:** en ese rato el jugador juega (**deducción**).
- **La señal va antes que la acción,** y cada cambio de idea tiene la suya (**deducción**).
- **No parecer roto va antes que parecer listo:** uno que corre contra una pared borra diez aciertos (**deducción**).
- Antes de sumar una conducta, preguntarse si se va a notar. Si no, se le agrega una señal o no se hace (**deducción**).

## Ver de a poco
| Qué se decide | Cómo lo hicieron |
|---|---|
| **La forma de lo que ve** | *Splinter Cell: Blacklist* (sigilo) usa [varias a la vez](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf): un cono al frente, donde te descubren rápido; para lejos, una caja que se abre y después se cierra, como un ataúd; y una zona de reojo. La forma en la que estás fija cuánto tardan (**equipo**) |
| **Qué parte del cuerpo mira** | *The Last of Us* (acción y sigilo) probó muchos puntos, y nadie podía saber si una cobertura servía. Quedó [uno solo](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf): el pecho si estás escondido, lo que te favorece; la cabeza si ya hay pelea (**equipo**) |
| **Cuánto tarda** | En el mismo juego, el que [todavía no te descubrió nunca](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) tarda mucho más que el que ya pelea (**equipo**). No publica esos dos tiempos. *STALKER 2* tuvo que [ajustar ese tiempo](https://www.shacknews.com/article/143108/stalker-2-update-1-2-patch-notes) después de salir (**oficial**, versión 1.2) |
| **La luz** | En *Blacklist* el reloj cambia con [la distancia, cuánta luz te da y el estado del guardia](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) (**equipo**) |
| **Moverse y confundirse con el fondo** | Steve Rabin propone [sumar si te mueves y restar si estás mal iluminado o tienes los colores del fondo](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter04_Vision_Zones_and_Object_Identification_Certainty.pdf) (**libro**; aclara que sus números son de ejemplo) |
| **Lluvia y niebla** | No encontramos un equipo que cuente cómo las descuenta. Acortar la distancia y alargar el reloj es **deducción** |

**Grados en vez de sí o no.** Rabin da a cada zona [un grado de certeza de 0 a 1](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter04_Vision_Zones_and_Object_Identification_Certainty.pdf): con poca, el personaje entrecierra los ojos, se inclina o pregunta «¿ves algo ahí?»; con mucha, actúa. Al girar la cabeza para mirar mejor, la certeza sube sola. Avisa el precio: más animaciones y más voces, y hay que hacérselo llegar al jugador (**libro**).

## Oír sin que parezca injusto
Que te descubra alguien que no ves se siente trampa aunque esté bien calculado. *Blacklist* no le bajó el oído a todos: habría sido ridículo correr hacia un guardia a la vista y que no se diera vuelta. [Hizo dos cosas](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf): a los de fuera de la pantalla, y solo si están lo bastante lejos para que sea creíble, les redujo el oído para ciertos ruidos; y sumó frases que dicen la causa («me pareció oír pasos»), para que el jugador aprenda que correr hace ruido (**equipo**).

## Notar que algo cambió
- Una puerta que estaba cerrada, una luz que se apagó. El objeto deja un aviso que dura un rato; [el primero que lo ve se lo queda](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) y quizás va a mirar. Era un sistema muy simple, y según su autor fue el que más rindió por lo que costó (**equipo**).
- En un adelanto de *Metro: Last Light* (disparos y sigilo, 2013), un periodista vio a los guardias [volver a prender las luces](https://www.pcgamer.com/uk/metro-last-light-preview-we-venture-deep-into-4a-games-gloomy-muscovite-shooter/) y reaccionar a ruidos raros y a compañeros que ya no estaban (**prensa**; una demostración de dos horas, sin jugarla).

## Buscar al que se perdió
Qué recuerda y cómo se reparte la búsqueda, en [La IA de los personajes](juegos/ia-de-personajes.md) › Memoria y Sigilo. El orden de *The Last of Us*: lo rodean, avanzan, y si nadie lo ve en [diez segundos o más](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) va uno solo a mirar; si no está, buscan todos (**equipo**).

**Cuidar el ritmo:** en sus pruebas ese ciclo tardaba demasiado, y el jugador, que ya se había ido, [sentía que no reaccionaban](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf) (**equipo**). Cuánto lo acortaron, en [La IA de combate](juegos/ia-de-combate.md) › Juegos comparados; con qué trampa, en [La IA de los personajes](juegos/ia-de-personajes.md) › Dificultad y trampas.

## Que se note lo que piensa
La tabla es **deducción**, armada con lo que sigue. Sirve como lista de gestos y frases para pedir:

| Lo que piensa | Cómo se nota |
|---|---|
| «¿Qué fue eso?» | Se frena; gira primero la cabeza y después el cuerpo |
| «Voy a ver» | Levanta el arma o la linterna, camina más lento, lo dice |
| «¡Ahí!» | Un sobresalto, el grito, y recién después el arma |
| «Lo perdí» | Deja de tirar y mira por dónde se pudo ir |
| «No puedo» | Lo dice: «¡no tengo a dónde ir!» |
| «No era nada» | Baja el arma, resopla y vuelve a lo suyo |

- **Explicar también lo que no hace.** Si le tiran y no se mueve, parece tonto; en *F.E.A.R.* (disparos) [dice que no tiene a dónde ir](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf), y pasa a estar atrapado (**equipo**).
- **Nada sutil.** El equipo de *Halo* (disparos) puso [la sutileza y parecer roto](https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf) entre lo que hay que evitar (**equipo**). Un gesto fino no se ve (**deducción**).
- **Sin nada en pantalla se puede.** En *Metro Exodus* (disparos, 2019) [la música sube cuando estás por ser visto](https://gameinformer.com/feature/2019/01/25/metro-exodus-cover-story-leaving-the-rails), pega un golpe cuando te ven, y los enemigos gritan dónde estás (**prensa**). Su productor dijo que buscaban que se entendiera [sin que fuera evidente ni sumar carteles](https://wccftech.com/metro-exodus-gamescom-gameplay-stealth/) (**equipo**, por la prensa). Una reseña habla en cambio de [indicadores de visibilidad](https://egmnow.com/metro-exodus-review/) (**prensa**): no pudimos resolver a qué se refiere. Lo que solo se oye deja afuera a quien no oye: [Interfaz](juegos/interfaz.md) (**deducción**).
- **Separar qué pasó de qué se dice.** *F.E.A.R.* [enganchó las frases a mano en distintas partes del programa](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf), y acertar qué decir y cuándo llevó mucha prueba (**equipo**). Conviene que la conducta avise «lo perdí» y que otra parte elija la frase (**deducción**).

Qué comunica cada gesto está en [Personajes](juegos/personajes.md); cómo se mueve la cara, en [La cara](juegos/animar-la-cara.md).

## Lo que lo hace parecer tonto
| Error | Por qué se nota (**deducción**) | Remedio | De dónde sale |
|---|---|---|---|
| Quedarse quieto mientras le tiran | Nadie haría eso | Cubrirse, o decir por qué no puede | [*F.E.A.R.*](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf) (**equipo**) |
| Verte de muy lejos o a través de cosas | Se siente trampa | Decidir por lo que el jugador cree que se ve | *STALKER 2* lo [corrigió en su versión 1.2](https://www.shacknews.com/article/143108/stalker-2-update-1-2-patch-notes), en un lugar puntual (**oficial**); el remedio, [*Blacklist*](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) (**equipo**) |
| No reaccionar a una bala que pasa al lado | Parece sordo | Que la bala que pasa también avise | [La misma versión](https://www.shacknews.com/article/143108/stalker-2-update-1-2-patch-notes) (**oficial**); el remedio, **deducción** |
| Trabarse en terreno común, o dar giros bruscos | Parece roto | Probar los caminos en muchos lugares distintos | Críticas de una [reseña de *Metro Exodus*](https://egmnow.com/metro-exodus-review/) (**prensa**); el remedio, **deducción** |
| Repetir el mismo movimiento al cubrirse | Se ve la máquina | Variantes | [*STALKER 2*, 1.2](https://www.shacknews.com/article/143108/stalker-2-update-1-2-patch-notes) (**oficial**); el remedio, **deducción** |
| Seguir como si nada junto a un cuerpo | No le importa nadie | Frenar, agacharse, avisar | **Deducción** |

Mirar una pared, correr todos al mismo ruido y otras fallas con su caso, en [La IA de los personajes](juegos/ia-de-personajes.md) › Qué sale mal; cambiar de plan sin parar, en [La IA de combate](juegos/ia-de-combate.md) › Qué sale mal, y ayuda además un tiempo mínimo por decisión (**deducción**).

## Con qué se arma en Unreal 5.9
**Depende de la versión:** es lo que decían la documentación y los archivos de la 5.9 el 2026-12-30. No se probó nada; con otra versión, volver a mirar. Qué motor elegir, en [Elegir el motor](juegos/motor.md).

| Pieza | Para qué | Qué se encontró |
|---|---|---|
| **StateTree** | Decidir | Un [árbol de estados](https://dev.epicgames.com/documentation/en-us/unreal-engine/state-tree-in-unreal-engine) que junta dos técnicas: la lista ordenada de conductas de un árbol de comportamiento y los estados con sus pasos de uno a otro (**oficial**; las dos, explicadas en [La IA de los personajes](juegos/ia-de-personajes.md) › Decidir). No está marcado como beta ni experimental, pero elegir **por puntaje** adentro de él sí: su archivo dice que es experimental y va a cambiar (**motor**) |
| **Behavior Tree** (árbol de comportamiento) | Decidir | El sistema anterior, que las páginas de percepción y de EQS siguen usando de ejemplo (**oficial**). No se leyó su página propia |
| **AI Perception** | Ver, oír, recibir daño | Guarda lo percibido y [lo olvida pasado un tiempo, si se le activa](https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-perception-in-unreal-engine) (**oficial**). En los ajustes de la vista no hay nada de luz ni de clima: hay que agregarlo (**motor**) |
| **EQS** (*Environment Query System*) | Elegir un lugar | [Genera puntos y los compara con pruebas](https://dev.epicgames.com/documentation/en-us/unreal-engine/environment-query-system-in-unreal-engine), como tener a la vista al jugador o la cobertura más cercana (**oficial**) |
| **Smart Objects** | Usar una silla, un fogón | Actividades puestas en el nivel que [se reservan antes de usarse](https://dev.epicgames.com/documentation/en-us/unreal-engine/smart-objects-in-unreal-engine) (**oficial**) |
| **GameplayInteractions** | Que personajes y jugador usen cosas del lugar | Marcada como experimental (**motor**); para qué sirve, **deducción** por su descripción |
| **LearningAgents** | Entrenar a un personaje con ejemplos o premios, en vez de escribirle reglas | Experimental (**motor**) |
| **StateTreeToolset** | Que una IA conectada al editor pueda revisar un StateTree | Experimental (**motor**); para qué sirve, **deducción** por su descripción |

**¿Lo del motor o reglas propias? (deducción)** Lo del motor ahorra trabajo y trae con qué mirar por dentro; conviene si alguien va a ajustar los árboles a mano. Reglas propias convienen con poca gente, si hacen falta pruebas rápidas sin abrir el motor o si el juego pide sentidos especiales. Se pueden mezclar.

## Qué contar para encontrar al que está roto
El orden para armarlo, la pantalla que muestra lo que piensa cada uno y cómo mirar a alguien jugar están en [La IA de los personajes](juegos/ia-de-personajes.md) › En qué orden se hace, Ver lo que piensa cada uno y Cómo se comprueba. Lo que se suma acá:
- **Que la pantalla diga también por qué *no* te ve.** Lo aconseja el programador de *STALKER*: [cada parte con su dibujo de control](https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-), más pausa y velocidad del tiempo (**equipo**).
- **Percibir y mostrarlo va antes que pelear,** y el grupo, al final: varios que solos se quedan parados se ven peor que uno (**deducción**).
- **Dejarlo correr solo en muchas partidas distintas y contar:** segundos quieto bajo fuego, veces trabado, cambios de idea por minuto, veces que supo algo que no percibió (**deducción**; cómo corre solo, en [pruebas de un juego](juegos/pruebas-de-un-juego.md)).

## Lo que no se sabe
- Cómo están hechas por dentro la IA de *Metro Exodus* y la de *STALKER 2*: hay notas de prensa y listas de cambios, no un capítulo técnico. Que lo corregido ande no se comprobó jugando.
- Cuánto cuesta en la máquina cada pieza de Unreal con poca gente: las páginas leídas no lo dicen.
- Si un StateTree se puede armar entero desde código o texto: el motor trae un módulo propio de pruebas de StateTree (**motor**), así que parece posible (**deducción**), sin probar.
- No se buscaron fuentes de *Red Dead Redemption 2* sobre esto, ni casos en 2D, de celular o de realidad virtual. Lo de *Mark of the Ninja* (2D) está en [La IA de los personajes](juegos/ia-de-personajes.md).

## Temas que faltan
- **Un guardia, con medidas:** tiempos y distancias de descubrir, sospechar y olvidar en varios juegos.
- **Otros sentidos:** olfato, temblor del suelo, animales; casos: un perro que rastrea.
- **Percibir en 2D y desde arriba:** qué se dibuja de lo que ven; casos: un cono a la vista.

## Dónde buscar más
- El capítulo de *Blacklist*, el más completo sobre percibir: http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf
- Las zonas de certeza de Rabin: http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter04_Vision_Zones_and_Object_Identification_Certainty.pdf
- La charla de *Halo* sobre parecer inteligente: https://www.jmeiners.com/shamans/papers/ai/the_illusion_of_intelligence.pdf
