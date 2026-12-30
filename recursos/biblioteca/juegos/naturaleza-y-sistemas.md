# El clima, la física y los sistemas que se cruzan

**Resumen:** la página general del clima, la física y los sistemas que se cruzan en cualquier juego: día y noche, estaciones, viento, lluvia, nieve, niebla, tormenta y trueno, agua, fuego, física, ecología, simular o fingir, cuánto dura un día, pasar de un clima a otro, azar, guardado, rendimiento, accesibilidad y qué sale mal. Al pensar el clima o una regla que corre sola. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al pensar el día y la noche, el clima, el viento, el agua, el fuego, la física o la naturaleza de un juego de cualquier género, y cuando el clima es puro decorado, el cambio se nota de golpe o las reglas que se combinan rompen la partida.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. **Deducción:** marca lo que sacamos nosotros, sin fuente. Acá está cómo se **comportan** las cosas; cómo se ven, en [Efectos visuales](juegos/efectos-visuales.md); cómo suenan, en [El sonido](juegos/sonido.md); la luz de cada hora, en [Luz, cámara e imagen](juegos/luz-y-camara.md); el terreno y las plantas, en [Los entornos](juegos/entornos.md).

## En corto
- **Un sistema que corre solo** es una regla que sigue actuando aunque nadie la toque: se hace de noche, llueve, el fuego avanza.
- **Primero para qué:** ambientar, cambiar cómo se juega, sorprender o contar. Si no hace nada de eso, sobra.
- **Se simula solo lo que el jugador puede notar y usar;** lo demás se finge o se pone a mano.
- **La realidad es la referencia, no la meta:** se cambia a sabiendas lo que aburre o parece injusto.
- **Lo grande sale de reglas chicas que se cruzan,** y por eso hay que ponerles límites.

## Qué es un sistema que corre solo
Un **sistema** es un grupo de reglas y datos que se actualiza paso a paso; **simular** es calcular qué pasaría según esas reglas. Cuando varias se combinan aparecen situaciones que nadie escribió: es la **emergencia** (*emergence*), que [El diseño de juegos](juegos/diseno-de-juegos.md) explica con los bucles (lo que se repite) y la realimentación (cuando el resultado de algo vuelve a influir en lo que lo produjo).

| Para qué está | Cómo se nota | Ejemplo |
|---|---|---|
| **Ambientar** | El lugar parece vivo | *Ghost of Tsushima*: [pasto, árboles, telas y cuerdas se mueven con el mismo viento](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| **Cambiar cómo se juega** | Conviene hacer otra cosa | *Zelda: Breath of the Wild*: en la tormenta [el metal atrae los rayos](https://en.wikipedia.org/wiki/The_Legend_of_Zelda:_Breath_of_the_Wild), y se puede tirar un arma a un enemigo para que le caiga; en *Rain World*, hay que [llegar a un refugio antes de una lluvia mortal](https://en.wikipedia.org/wiki/Rain_World) |
| **Sorprender** | Pasa algo que no estaba previsto | *Far Cry 2*: un fuego chico [termina en un desastre](https://gamedeveloper.com/game-platforms/interview-how-i-far-cry-2-i-s-fire-fuels-spreads) |
| **Contar** | Marca el paso del tiempo o el ánimo | Las estaciones de *Stardew Valley*, que [cambian qué se cultiva](https://en.wikipedia.org/wiki/Stardew_Valley) |

## Palabras que se usan
| Palabra | Qué es |
|---|---|
| Motor de física (*physics engine*) | La parte del programa que calcula caídas, choques y empujes |
| Cuerpo rígido (*rigid body*) | Un objeto que se mueve y gira sin deformarse: una caja |
| Cuerpo blando (*soft body*) | Algo que se deforma: tela, gelatina |
| Restricción (*constraint*) | Una condición que el cálculo respeta: «estos dos puntos están siempre a 10 cm» |
| Muñeco de trapo (*ragdoll*) | Un cuerpo que cae suelto, por física, en vez de con una animación |
| Partícula (*particle*) | Un punto suelto con posición y velocidad: una gota, una chispa |
| Autómata celular (*cellular automaton*) | Una grilla donde cada casilla cambia según sus vecinas |
| Semilla (*seed*) | El número de partida de un azar: con la misma, sale lo mismo |
| Determinista | Que con los mismos datos da siempre el mismo resultado |

## Simular, fingir o poner a mano
| Camino | Qué es | Conviene cuando | Cuesta |
|---|---|---|---|
| **Simular** | La regla se calcula y el resultado puede ser cualquiera | El jugador actúa sobre eso y decide con ello | Probar combinaciones y gastar máquina |
| **Fingir** | Se ve y suena como si pasara, sin calcularlo | Solo se mira o se oye | Casi nada, hasta que alguien lo toca y no responde |
| **A mano** (guion) | El autor dice cuándo pasa | Sirve al relato o a una escena que tiene que salir | Trabajo por cada vez; no sorprende |

Sucker Punch [priorizó cantidad sobre exactitud](https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-) en su viento: no calcula el aire como fluido, casi es una flecha que varía con azar suave. Lévesque, programador de *Far Cry 2*, lo resume así: no querían [un juego de simular fuego, sino un juego con fuego que se propaga](https://gamedeveloper.com/game-platforms/interview-how-i-far-cry-2-i-s-fire-fuels-spreads).

## Cada fenómeno: qué se calcula y qué se finge
**Deducción** como reparto habitual; el ejemplo es de cómo lo hizo un juego.

| Fenómeno | Se suele simular | Se suele fingir | Ejemplo |
|---|---|---|---|
| Día y noche | La hora y lo que depende de ella | El recorrido exacto del sol | *Minecraft*: un [día entero en 20 minutos](https://minecraft.wiki/w/Daylight_cycle) |
| Estaciones | El calendario | El clima de cada una | *Stardew Valley*: [el clima cambia de un día a otro y según la estación](https://www.thegamer.com/stardew-valley-types-weather-effects/) |
| Temperatura | Un número por lugar, hora y abrigo | El calor del aire | *Red Dead Redemption 2*: [frío y calor gastan al personaje mal vestido](https://en.wikipedia.org/wiki/Red_Dead_Redemption_2) |
| Nubes | Cuánto tapan y cuándo llueve | Su forma y su física | *Horizon Zero Dawn* [dibuja nubes con volumen](https://www.guerrilla-games.com/read/nubis-authoring-real-time-volumetric-cloudscapes-with-the-decima-engine) |
| Viento | Dirección y fuerza | El aire entre edificios | *Ghost of Tsushima*, arriba |
| Lluvia | Si llueve y qué moja | Las gotas lejanas | *Minecraft*: la lluvia [apaga fuegos y flechas encendidas](https://minecraft.wiki/w/Weather) |
| Nieve | Dónde se junta, si importa | El copo | *Minecraft* (edición Bedrock) la junta en capas ([misma página](https://minecraft.wiki/w/Weather)) |
| Niebla | Cuánto se ve, también para los enemigos | El vapor | *Horizon Zero Dawn*: el clima [es más que nada efectos y ambiente; al juego le quita, por ejemplo, visión](https://www.gamesradar.com/horizon-zero-dawns-weather-system-nearly-had-random-lightning-strikes-but-it-just-felt-unfair) |
| Tormenta y rayo | Dónde cae, si daña | El canal del rayo | *Minecraft*: [el rayo cae al azar y prende lo que arde](https://minecraft.wiki/w/Weather) |
| Agua | Nivel y si flota o ahoga | La ola y el chorro | *Sea of Thieves*: [lo que inunda el aguacero sigue después](https://www.pcgamer.com/uk/sea-of-thieves-teases-its-terrifying-and-mesmerizing-storm-system) (adelanto previo a la salida) |
| Fuego | Qué arde y hacia dónde | La llama y el humo | *Far Cry 2*, abajo |

## El cielo y el aire: lo que hay que saber de la realidad
### Día, noche y estaciones
- **Las estaciones vienen de la inclinación del eje de la Tierra,** [no de la distancia al Sol](https://spaceplace.nasa.gov/seasons/en/): los dos hemisferios van al revés.
- **La duración del día depende de la latitud** (cuán lejos del ecuador se está) y de la estación: en el ecuador son [siempre unas 12 horas; lejos de él, más en verano y menos en invierno](https://en.wikipedia.org/wiki/Daytime). Los extremos del círculo polar, en [Luz, cámara e imagen](juegos/luz-y-camara.md).
- **La noche no cae de golpe:** el crepúsculo tiene etapas según cuánto bajó el Sol bajo el horizonte: [civil (hasta 6°), náutico (12°) y astronómico (18°)](https://gml.noaa.gov/grad/solcalc/glossary.html).
- **La Luna** hace las mareas (abajo) y alumbra según su fase. **Deducción:** si la noche se juega, la fase es una manera barata de que no todas sean iguales.
- **Temperatura:** en el aire libre baja [unos 6,5 °C por cada 1000 m de altura](https://en.wikipedia.org/wiki/Lapse_rate) como promedio de referencia; el día concreto puede ser otra cosa. Sirve para decidir dónde nieva en una montaña.

### Viento
La fuerza se cuenta con la **escala de Beaufort**, que la describe [por lo que se ve](https://weather.metoffice.gov.uk/guides/coast-and-sea/beaufort-scale), de 0 a 12. Es la mejor guía para animar ([velocidades del Met Office](https://weather.metoffice.gov.uk/guides/coast-and-sea/beaufort-scale), pasadas a km/h; [señales en tierra](https://www.weather.gov/mfl/beaufort)):

| Grado | km/h (aprox.) | Qué se ve |
|---|---|---|
| 0, calma | menos de 2 | El humo sube derecho |
| 2, flojito | 7 a 11 | Se siente en la cara; susurran las hojas |
| 4, moderado | 20 a 30 | Vuelan polvo y papeles; se mueven ramas chicas |
| 6, fuerte | 41 a 50 | Se mueven ramas grandes; cuesta usar el paraguas |
| 8, temporal | 63 a 74 | Se rompen ramitas; cuesta caminar |
| 10, temporal fuerte | 89 a 102 | Árboles arrancados y daños; raro tierra adentro |
| 12, huracán | 118 o más | Destrucción y visibilidad muy mala |

- **No sopla parejo:** una **ráfaga** (*gust*) es un [salto rápido de unos 18 km/h o más](https://forecast.weather.gov/glossary.php?word=gust) entre picos y calmas.
- **Cerca del suelo es más flojo,** porque [edificios y plantas lo frenan](https://www.hko.gov.hk/en/education/weather/meteorology-basics/00449-the-higher-the-place-the-stronger-the-wind.html); se mide a 10 m. No siempre: en una tormenta las ráfagas abajo pueden ser mayores (misma página).
- **Deducción:** una sola dirección y fuerza para todo el juego, con ráfagas que recorren el mapa y reparo detrás de las paredes, alcanza para casi todos.
- **A fondo** (qué se mueve y en qué orden, reparo, cómo se oye, cuándo cambia las reglas): [El viento y la tormenta](juegos/viento-y-tormenta.md).

### Lluvia, nieve y niebla
- **Para que llegue nieve al suelo** lo normal es que [el aire no pase de 0 °C en todo el camino](https://www.weather.gov/ama/WinterPrecipTypes), con excepciones; si hay una capa tibia se vuelve aguanieve, o lluvia que se congela al tocar.
- **Lo mojado sigue mojado:** al parar, los charcos [duran más que el resto y no todo seca igual](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/); las paredes casi no se mojan.
- **Niebla** es, para el Met Office, [una nube al ras del suelo que deja ver menos de 1000 m](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/fog) (densa, menos de 100). Las hay de noche despejada y sin viento, de valle y de aire húmedo sobre algo frío: ponerla ahí la hace creíble.
- **A fondo** la lluvia y la nieve (dibujar, mojar, secar, huellas, reglas): [La lluvia y la nieve](juegos/lluvia-y-nieve.md).

### Tormenta y trueno
- **El trueno llega tarde** porque la luz se ve al instante y el sonido tarda [unos 3 segundos por kilómetro](https://www.noaa.gov/jetstream/learning-lesson-determining-distance-to-thunderstorm) (5 por milla). Es una aproximación: la velocidad del sonido cambia con la temperatura (misma página).
- **Se oye hasta unos 16 km** ([10 millas](https://www.weather.gov/safety/lightning-science-thunder)). Cómo cambia su sonido con la distancia, en [El sonido](juegos/sonido.md).

| Rayo a | El trueno llega en |
|---|---|
| 300 m | 1 segundo |
| 1 km | 3 segundos |
| 5 km | 15 segundos |
| 10 km | 30 segundos |

- **En el juego:** se sortea la distancia del rayo y de ella salen la demora y qué sonido toca (**deducción**). Acortar la espera puede evitar que luz y trueno parezcan cosas sueltas; lo que hacen juegos de verdad con ella, el rayo, el aviso y el peligro, en [El viento y la tormenta](juegos/viento-y-tormenta.md).

### Agua
- **Flota lo que pesa menos que el agua que desplaza** (el [principio de Arquímedes](https://en.wikipedia.org/wiki/Buoyancy)). Un juego suele fingirlo con unos puntos de apoyo que empujan hacia arriba (**deducción**).
- **Las mareas** las mueve sobre todo la Luna, y el Sol [con más o menos la mitad de fuerza](https://oceanservice.noaa.gov/education/tutorial_tides/tides02_cause.html). **Las olas** suelen venir [del viento sobre el agua y llevan energía, no el agua misma](https://oceanservice.noaa.gov/facts/wavesinocean.html).
- **Una riada pega mucho:** [15 cm de agua rápida tiran a un adulto y 30 cm se llevan casi cualquier auto](https://www.weather.gov/safety/flood-turn-around-dont-drown). Los juegos suelen dejar cruzar con el agua a la cintura (**deducción**).
- **Ríos y relieve** (por dónde bajan, cómo se juntan): [Generar un mundo](juegos/generar-mundos.md).

### Fuego
- **Arde si hay calor, oxígeno y combustible;** cómo avanza depende del [combustible, el tiempo y el relieve](https://www.nps.gov/articles/wildland-fire-behavior.htm): la humedad es lo que más pesa, el viento lo empuja y le da aire, y sube más rápido por una pendiente que baja.
- **Se apaga** quitando uno de los tres: mojar, ahogar o dejar una franja sin nada que arda. Cómo se ven la llama, el humo y una explosión: [Fuego, humo y explosiones](juegos/fuego-humo-y-explosiones.md).
- **En un juego:** *Far Cry 2* usa [viento, pendiente, humedad y lluvia reciente](https://gamedeveloper.com/game-platforms/interview-how-i-far-cry-2-i-s-fire-fuels-spreads), y le puso un tope porque sin él un disparo quemaba kilómetros y la máquina se arrastraba.

## Cuánto dura en el juego
| Juego | Día completo | Clima |
|---|---|---|
| *Minecraft* | [20 minutos](https://minecraft.wiki/w/Daylight_cycle) | En la edición Java, [lluvia de 10 a 20 minutos, con pausas de 10 minutos a 2 horas y media](https://minecraft.wiki/w/Weather) |
| *Stardew Valley* | [14,3 minutos de día jugable](https://www.ginx.tv/en/day-how-long), de 6 a 2 | Cambia por día; el pronóstico [sale en la tele](https://www.thegamer.com/stardew-valley-types-weather-effects/) |
| *Red Dead Redemption 2* | [48 minutos](https://www.powerpyx.com/how-long-is-1-day-in-red-dead-redemption-2/), con la noche más rápida (una guía de jugadores) | — |
| *Animal Crossing* | El [reloj real](https://www.gamedeveloper.com/design/why-nintendo-s-new-i-animal-crossing-i-features-allow-instant-change-in-the-real-time-game) | — |
| *Gran Turismo 7* | Algunas pistas [no tienen las 24 horas ni lluvia](https://racinggames.gg/news/kazunori-yamauchi-confirms-not-every-track-in-gt7-has-dynamic-weather/) | La pista se seca y los charcos tardan más |

**Deducción:** el largo sale del bucle del juego (lo que el jugador repite una y otra vez): que en una sesión típica se vea al menos un cambio, y que dé tiempo a reaccionar. Un reloj real obliga a dar algo que hacer a cualquier hora.

## Pasar de un clima a otro sin que se note
**Deducción**, salvo lo citado:
- **El clima es una lista de estados** (despejado, nublado, lluvia, tormenta) y el cambio se hace moviendo sus valores de a poco: nubes, luz, viento, sonido y charcos, cada uno a su ritmo.
- **Orden creíble:** primero nubes y viento, después las gotas; al final para la lluvia y el suelo sigue mojado.
- **El siguiente estado se sortea según el actual** (una *cadena de Márkov*): en un juego de mesa, [con buen tiempo sigue bueno 5 de cada 6 turnos y con malo sigue malo 4 de 6](https://gametek.substack.com/p/markov-chains-for-the-game-designer): el tiempo dura, sin cambiar a cada rato.
- **Avisar** lo que cambia decisiones: viento, cielo y truenos antes de la tormenta, un pronóstico en el menú o en el mundo.
- **Guerrilla** contó que [animar y hacer transiciones de nubes](https://www.guerrilla-games.com/read/nubis-authoring-real-time-volumetric-cloudscapes-with-the-decima-engine) fue parte de lo que faltaba para pasar su prototipo a producción.

## Qué toca el clima
| Toca | Cómo | Ejemplo |
|---|---|---|
| Ver | Niebla, lluvia, noche | *Gran Turismo 7* y *Horizon Zero Dawn*, arriba |
| Oír | La lluvia tapa pasos | [Sonido, clima y peligro](juegos/sonido-y-tension.md) |
| Moverse | Barro, hielo, asfalto mojado | *Gran Turismo 7*: [charcos, línea seca y temperatura de la pista cambian el agarre](https://racinggames.gg/news/kazunori-yamauchi-confirms-not-every-track-in-gt7-has-dynamic-weather/) |
| Pelear | Rayos, menos alcance o visión | *Advance Wars* (estrategia 2D por turnos): [el clima cambia visión y movimiento, y un comandante hace nevar para frenar al rival](https://en.wikipedia.org/wiki/Advance_Wars) |
| Personajes | Se refugian, cambian su rutina | *Stardew Valley*: [la lluvia cambia horarios](https://www.thegamer.com/stardew-valley-types-weather-effects/); en *The Witcher* los aldeanos [corren a cubierto](https://techradar.com/news/gaming/we-should-all-be-glad-that-video-games-are-mastering-the-art-of-rain-1302933) |
| Cultivos | Riego, heladas, rayos | *Stardew*: la lluvia riega afuera y no el invernadero ([misma guía](https://www.thegamer.com/stardew-valley-types-weather-effects/)) |
| Ánimo y relato | El mismo lugar se siente otro | [El jugador](juegos/jugador.md) |

## La física
Un motor de física calcula **fuerzas** (la gravedad, un empujón), la velocidad que dan, los **choques** y las restricciones: es el recorrido de manuales como [el de Millington](https://www.routledge.com/Game-Physics-Engine-Development-How-to-Build-a-Robust-Commercial-Grade-Physics-Engine-for-your-Game/Millington/p/book/9780123819765) (partículas, resortes, cuerpos rígidos, detectar y resolver choques).

Todo se apoya en **vectores** (flechas con dirección y largo: una velocidad, una fuerza), en la **integración** (avanzar posición y velocidad de a un paso de tiempo) y, en 3D, en los **cuaterniones** (una forma de guardar giros). Los vectores y los giros, en [Programar un juego](juegos/programacion.md). El **paso fijo** hace avanzar la física siempre el mismo intervalo; con paso variable, avanza lo que haya tardado cada cuadro.

| Pieza | Qué se hace | Cuidado |
|---|---|---|
| Caer y saltar | Se ajusta la gravedad a lo que se siente bien, no a la real | [Controles y sensación](juegos/controles-y-sensacion.md) |
| Chocar y empujar | Formas simples en vez del modelo exacto | Temblores, cosas trabadas o que atraviesan paredes |
| Romper | Edificios que se derrumban | *Red Faction: Guerrilla* rompe [estructuras, pero no el terreno](https://en.wikipedia.org/wiki/Red_Faction:_Guerrilla) |
| Cuerdas y telas | Puntos unidos por distancias fijas que se corrigen varias veces | La técnica de [Jakobsen para *Hitman*](https://edelkas.github.io/n/files/bib/jakobsen.pdf): rápida y estable a cambio de exactitud |
| Vehículos | Desde «pegado al piso» hasta rueda por rueda | Cuanto más real, más difícil de manejar (**deducción**) |
| Fluidos y granos | Grilla o partículas | *Noita*: cada punto es un material con reglas simples, un [autómata celular](https://80.lv/articles/noita-a-game-based-on-falling-sand-simulation/) |

**Por qué a propósito no es la real:** la real castiga y aburre. *Celeste* [deja saltar un instante después del borde](https://blizzardwatch.com/2020/03/13/celeste-developer-game-feel/); Guerrilla probó rayos que caían al azar y [los sacó porque parecían injustos](https://www.gamesradar.com/horizon-zero-dawns-weather-system-nearly-had-random-lightning-strikes-but-it-just-felt-unfair); Nintendo dice que la gente [confía en las reglas si reconoce el fenómeno real, y sobre eso se miente con habilidad](https://www.famitsu.com/news/201703/02128158.html).

## Ecología: plantas, presas y depredadores
- **Crecer:** casi siempre etapas por tiempo, riego y estación. Dónde crece cada cosa, en [Los entornos](juegos/entornos.md) y [Generar un mundo](juegos/generar-mundos.md).
- **Comer y ser comido:** el modelo más conocido, de [Lotka y Volterra](https://en.wikipedia.org/wiki/Lotka%E2%80%93Volterra_equations), muestra que presas y depredadores **oscilan**, pero supone cosas que casi nunca se cumplen (comida sin fin para la presa).
- **El equilibrio se rompe,** sobre todo con un jugador dentro: en *Ultima Online* los animales tenían [necesidades de comida y refugio](https://www.raphkoster.com/2006/06/03/uos-resource-system/), y según Richard Garriott los jugadores [mataban todo tan rápido que nadie llegó a ver la ecología, y la quitaron](https://gamedeveloper.com/design/the-simulation-dream).
- **Vida creíble sin guion:** en *Rain World* (2D) las criaturas [andan por su cuenta todo el tiempo, no esperan al jugador](https://en.wikipedia.org/wiki/Rain_World); al limitarles por dónde ir, [se volvía un plataformas común](https://gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i-). Cómo decide cada animal: [IA de los personajes](juegos/ia-de-personajes.md).

Las **economías y pueblos que siguen solos** son el mismo problema con bienes y gente; las reglas de la economía, en [El diseño de juegos](juegos/diseno-de-juegos.md).

## Sistemas que se cruzan
Nintendo lo llamó [«motor de química»](https://www.famitsu.com/news/201703/02128158.html), con tres reglas: los elementos (fuego, agua) cambian el estado de los materiales (madera, piedra, personajes); los elementos se cambian entre sí; los materiales no se cambian entre sí. Pocas reglas, muchas combinaciones.

**Tabla de qué afecta a qué** (**deducción**; la de cada juego es su documento de diseño). Se lee de fila a columna:

| ↓ afecta a → | Fuego | Agua | Plantas | Personajes | Ver y oír |
|---|---|---|---|---|---|
| **Viento** | lo empuja y aviva | olas | las agita | frena | arrastra humo |
| **Lluvia** | lo apaga | sube el nivel | riega | refugio, frío | tapa |
| **Fuego** | se contagia | hierve | las quema | huyen, daño | alumbra, humo |
| **Frío** | — | congela | frena crecer | abrigo | vaho |
| **Rayo** | enciende | electriza | parte | daña | destello, trueno |

**Casos:**
1. **Fuego, viento, pendiente e IA** (*Far Cry 2*): los jugadores levantaban una pared de fuego contra los enemigos y [quedaban rodeados si el viento estaba en contra](https://gamedeveloper.com/game-platforms/interview-how-i-far-cry-2-i-s-fire-fuels-spreads); los enemigos huyen y se olvidan del jugador.
2. **Líquidos, fuego y vapor** (*Noita*): el fuego [corre por el aceite, se frena en el agua y la vuelve vapor](https://80.lv/articles/noita-a-game-based-on-falling-sand-simulation/).
3. **Agua y electricidad** (*Divinity*, rol por turnos): según PC Gamer, sus peleas sacan mucho de [combinar elementos, como el agua electrizada](https://www.pcgamer.com/games/rpg/larian-design-lead-on-divinity-combat-the-big-thing-that-is-coming-back-is-the-elemental-interactions/); para el siguiente juego, Larian quiere marcar de qué está hecho cada objeto.
4. **Tabernas, pisadas y limpieza** (*Dwarf Fortress*): los gatos pisaban la bebida derramada, se lamían y [se emborrachaban](https://www.pcgamer.com/how-cats-get-drunk-in-dwarf-fortress-and-why-its-creators-havent-figured-out-time-travel-yet/). Tres reglas razonables y una cifra mal: recibían la dosis de una jarra entera.

**Cómo evitar que rompan el juego** (**deducción**, salvo los topes de *Far Cry 2*): tope a lo que se contagia (distancia, duración, cantidad); que todo se apague solo; proteger lo que la historia necesita (nadie imprescindible muere quemado); una sola tabla de reacciones, no reglas sueltas por objeto; y un jugador automático que pruebe combinaciones ([Pruebas de un juego](juegos/pruebas-de-un-juego.md)).

## Que se entienda
Tynan Sylvester, autor de *RimWorld*, sostiene que [lo que no llega a la cabeza del jugador no vale nada](https://gamedeveloper.com/design/the-simulation-dream), y que conviene simular lo mínimo que sostenga las historias que uno quiere. **Deducción:** cada efecto se anuncia (el pasto se inclina antes de que el fuego llegue), se ve su causa y, si hace falta, lo dice un texto, un ícono o un personaje.

## El azar y cómo se controla
- **Ruido suave** (números al azar que cambian de a poco, sin saltos) para lo que varía (ráfagas) y **sorteo por estados** para lo que cambia (el clima).
- **Con semilla** se repite una partida para buscar un error, pero la física con decimales [no da lo mismo entre máquinas o compilados (versiones armadas del programa) sin trabajo extra](https://gafferongames.com/post/floating_point_determinism/); con paso variable, tampoco [entre cuadros por segundo](https://gafferongames.com/post/fix_your_timestep/).
- **Cercas al azar** (**deducción**): mínimo y máximo entre tormentas, nunca una en el tutorial o en una escena clave, y que el azar no decida solo un daño grande.

## Guardar y volver
**Deducción:**
- Se guarda lo que no se puede volver a calcular: la hora, el estado del clima y su reloj, la semilla, y **lo que el jugador cambió** (lo quemado, lo roto, lo plantado).
- Lo demás se reconstruye. Cómo versionar el guardado: [Fluidez y guardado](juegos/fluidez-y-guardado.md).
- **Al volver** tras horas o días se calcula el resultado, no cada paso: la cosecha creció tantas etapas. Con reloj real, cuidar al que cambia la hora de su aparato.

## Lo que cuesta y lo que pasa lejos
- **Lo caro:** muchos objetos con física, partículas, fuego que se extiende. *Noita* divide el mundo en bloques y [calcula solo donde algo se mueve](https://80.lv/articles/noita-a-game-based-on-falling-sand-simulation/).
- **Detalle según la distancia** (*simulation level of detail*): cerca, todo; lejos, cuentas resumidas. En *STALKER* los personajes [lejos (unos 150 m, según el nivel) actúan de forma muy simple](https://www.gamedeveloper.com/game-platforms/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-): sin animaciones ni sonidos.
- **Objetos dormidos:** lo quieto no se calcula hasta que algo lo toca (**deducción**, así lo hacen los motores comunes).

## Accesibilidad y comodidad
- **Relámpagos:** [no más de unos tres destellos por segundo en una parte grande de la pantalla](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118), y opción de suavizarlos.
- **Ruido repentino:** evitar [sobresaltos que la regla no necesita](https://gameaccessibilityguidelines.com/avoid-any-sudden-unexpected-movement-or-events/); volumen del clima aparte.
- **Sacudidas de cámara, desenfoques y efectos de pantalla completa:** que [se puedan apagar o bajar](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117).
- **Poca visión:** con niebla u oscuridad, lo importante también se oye o se marca (**deducción**).

## En 2D y en 3D, realistas o no
**Deducción:** en 2D el viento es un número hacia los lados, la física es barata de leer y el clima, capas sobre la pantalla. En 3D cuestan más el reparo (llueve bajo techo), el agua y las nubes. Un estilo de dibujo puede mentir más: en un juego de caricatura nadie pide que el trueno tarde; en uno realista se nota.

## Qué cambia según el género, el aparato y el equipo
**Deducción** (salvo los ejemplos ya citados):

| Caso | Qué pesa |
|---|---|
| Supervivencia | El clima es el enemigo: temperatura, abrigo, refugio |
| Granja y vida | Estaciones y lluvia mueven la rutina |
| Carreras y deportes | Agarre, viento sobre la pelota o el auto |
| Estrategia y gestión | Pocas reglas claras, con pronóstico |
| Acción y aventura | Ambientar y abrir maneras de resolver |
| Acertijos | La física tiene que ser exacta consigo misma |
| Celular | Pocas partículas, partidas cortas, ciclo breve o reloj real |
| Realidad virtual | Nada que mueva la cámara; lo cercano convence más |
| Una persona sola | Un solo sistema que cambie el juego vale más que cinco de adorno |

## El orden de trabajo
**Deducción:**
1. Escribir qué decisión del jugador cambia cada sistema; el que no cambia ninguna se finge.
2. Elegir la escala de tiempo y el calendario.
3. Un estado y un efecto, en feo y con números a la vista.
4. La transición y el aviso.
5. El segundo sistema y su cruce en la tabla, con sus topes.
6. Guardado y lo que pasa lejos.
7. El aspecto y el sonido, y las opciones de accesibilidad.
8. Jugar horas seguidas y medir en la máquina más floja.

## Qué sale mal
| Falla | Caso | Antídoto |
|---|---|---|
| Sistema caro que nadie nota | La ecología de *Ultima Online* | Preguntar qué va a notar |
| Azar que castiga sin aviso | Los rayos descartados de *Horizon* | Avisar, o sacarlo |
| Contagio sin tope | El incendio de prueba de *Far Cry 2* | Límite de extensión |
| Cifra mal que se propaga | Los gatos de *Dwarf Fortress* | Probar cada cruce con cuerpos de distinto tamaño |
| Jugadores que arrasan | *Ultima Online* | Reponer, limitar o aceptar la escasez |
| Física que cambia con la máquina | Con paso variable, [resortes que explotan o cosas que atraviesan paredes](https://gafferongames.com/post/fix_your_timestep/) | Paso fijo |

## Cómo se comprueba
- **Un panel para forzar** hora, estación y clima, y ver cada cambio entero.
- **Cronometrar** el trueno contra la distancia y la transición contra un reloj.
- **Jugador automático** que corre muchos días y anota: poblaciones que se extinguen, fuegos que no paran, cosas que atraviesan el piso.
- **La misma semilla dos veces** tiene que dar lo mismo donde se prometió.
- **Con personas:** preguntar qué creen que pasó y por qué; si no lo saben, el sistema no llegó.

## En qué no están de acuerdo
- **¿El azar que hace daño sin que el jugador lo controle?** Mathijs de Jonge, de Guerrilla, [sacó los rayos al azar de *Horizon* porque parecían injustos](https://www.gamesradar.com/horizon-zero-dawns-weather-system-nearly-had-random-lightning-strikes-but-it-just-felt-unfair): no había control y de golpe había mucho daño. Lévesque sostiene que, con el fuego de *Far Cry 2*, [la falta de control puede ser buena](https://gamedeveloper.com/game-platforms/interview-how-i-far-cry-2-i-s-fire-fuels-spreads), aunque el jugador quede rodeado por su propio incendio. **Deducción:** pesa que el fuego lo empieza el jugador y el rayo no.

## Temas que faltan
- **Niebla y nubes:** formación, visión de jugadores y enemigos. Casos: un valle al amanecer.
- **Día, noche y estaciones:** escala de tiempo, sol, luna, calendario y eventos. Casos: un juego de granja, una noche polar, un reloj real en el celular.
- **Temperatura y cuerpo:** frío, calor, abrigo y refugio. Casos: una ventisca.
- **Agua:** flotar, nadar, corrientes, mareas, inundar. Casos: un bote, una riada, una represa.
- **Fuego:** propagación y apagado. Casos: un incendio de bosque, una casa.
- **Fluidos y granos:** grilla o partículas, qué fluye y qué se apila. Casos: arena que cae, aceite que se prende.
- **El clima sobre la partida:** rutinas de los personajes, cultivos y pelea. Casos: aldeanos que se refugian, una helada en una granja, una nevada en un juego por turnos.
- **Física de objetos:** choques, apilar, empujar, muñeco de trapo. Casos: una caja que se traba.
- **Destrucción:** qué se rompe y cómo queda. Casos: una pared, un edificio.
- **Cuerdas, telas y vehículos:** cómo se calculan y se ajustan. Casos: una capa, un puente colgante, un auto de arcade y uno de simulación.
- **Ecología:** crecer, comer, reproducirse, equilibrio. Casos: ciervos y lobos, un pez que se agota.
- **Reacciones entre materiales:** la tabla, sus topes y sus pruebas. Casos: agua y electricidad.
- **Simulación de lejos y ponerse al día:** resumir y reconstruir. Casos: volver una semana después.

## Lo que no sabemos
No encontramos cuántos segundos duran sus transiciones de clima, ni datos publicados de duración del día para muchos juegos grandes. Lo de *Minecraft* sale de su wiki; la duración del día de *Stardew Valley* y *Red Dead Redemption 2* y los efectos del clima en *Stardew*, de guías (GINX, PowerPyx, TheGamer); varios ejemplos (*Zelda*, *Rain World*, *Red Dead*, *Stardew*, *Advance Wars*, *Red Faction*) y datos (día según la latitud, temperatura según la altura, Lotka y Volterra, Arquímedes), de Wikipedia; lo de *Sea of Thieves*, de un adelanto. El reparto de qué se simula y qué se finge es nuestro. Casi no encontramos casos de celular ni de realidad virtual.

**Con qué se cotejaron los temas:** el libro de Millington, [*The Nature of Code*](https://natureofcode.com/introduction/) de Daniel Shiffman (azar, fuerzas, partículas, agentes, autómatas celulares; pensado como curso de 14 semanas), el índice de [*Game Engine Architecture*](https://www.gameenginebook.com/toc.html) de Jason Gregory (choques y cuerpos rígidos) y el curso de [simulación física de la Universidad de Utah](https://graphics.cs.utah.edu/courses/cs6660/) (cuerpos blandos, rígidos y fluidos).

## Dónde buscar más
- Meteorología básica del servicio de EE. UU.: https://www.noaa.gov/jetstream
- *The Nature of Code*, gratis en línea: https://natureofcode.com/
- El artículo de Jakobsen sobre telas y cuerpos: https://edelkas.github.io/n/files/bib/jakobsen.pdf