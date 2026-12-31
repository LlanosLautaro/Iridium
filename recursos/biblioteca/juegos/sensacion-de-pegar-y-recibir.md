# La sensación de pegar y de recibir

**Resumen:** cómo se logra que un golpe o un tiro se sienta al llegar, para quien lo da y para quien lo recibe, en cualquier juego: cuadros de preparación, contacto y vuelta, pausa al golpear con medidas, reacción de lo golpeado, cámara, sonido, vibración, márgenes de ayuda, avisar el daño, quitar el control, instantes sin daño, morir y volver, lo que contaron los equipos y un orden para ajustar un golpe. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al hacer o ajustar un golpe, un choque o un daño de cualquier género, y cuando pegar se siente flojo o de aire, todos los golpes parecen iguales, recibir confunde o enoja, o los efectos cansan.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. Cada dato dice de dónde sale: **oficial** (quien hace el juego o el aparato), **código** (leído en el programa publicado), **comunidad** (hecho por jugadores), **equipo** (lo contó quien trabajó en el juego), **estudio**, **prensa**, **otro estudio** (alguien del oficio que mira un juego en el que no trabajó), **deducción** (nuestra) o **cuenta nuestra** (un cálculo sobre el dato). El tiro visto desde el arma está en [La sensación de disparar](juegos/sensacion-de-disparar.md); la bala en un juego realista, en [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md).

## En corto
- **Lo que más dice que pegó es lo golpeado:** se frena, cambia de postura, se corre.
- **Una pausa corta** en el contacto da peso; más larga cuanto más fuerte.
- **Imagen, sonido y vibración en el mismo cuadro.**
- **Flojo, fuerte, bloqueado y errado** se tienen que distinguir sin leer números.
- **Recibir dice cuánto, desde dónde y qué tan grave,** y quita el control lo menos que se pueda.
- **Sacudida, destellos y vibración se pueden bajar.**

## Las palabras
| Palabra | Qué es |
|---|---|
| **Cuadro** | Cada imagen del juego; a 60 por segundo, 17 milisegundos (ms) |
| **Preparación, contacto y vuelta** | Los tres tramos de un golpe (*startup*, *active*, *recovery*) |
| **Pausa al golpear** (*hit stop*) | El juego congela un instante a quien pega y a quien recibe |
| **Tambaleo** (*hitstun*) | El tiempo en que el golpeado no puede hacer nada |
| **Retroceso** (*knockback*) | Cuánto lo empuja el golpe |
| **Instantes sin daño** (*invincibility frames*) | Un rato en que no pueden volver a pegarle |
| **Zona que pega y zona que recibe** (*hitbox*, *hurtbox*) | Las formas invisibles que se tocan |

## Qué pasa en un golpe
| Orden | Para quien pega | Para quien recibe |
|---|---|---|
| **1. Preparación** | El cuerpo toma impulso | La ve venir y puede contestar |
| **2. Contacto** | El arma se frena, suena, vibra | Cambia de pose, destella, suena |
| **3. Pausa** | Congelado un instante | Congelado, a veces temblando |
| **4. Consecuencia** | La vuelta: el cuerpo se recoge | Retroceso, tambaleo, caída o muerte |
| **5. Lo que queda** | Puede encadenar o queda expuesto | Marca, vida que falta, instantes sin daño |

El cuchillo y el hacha en un juego realista, y recibir un tiro paso a paso, están en [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md) › 4 y 5. Cuánto aviso dar y por qué, en [Combate](juegos/combate.md) › El tiempo de una acción.

### Cuadros medidos
| Golpe | Preparación | Contacto | Vuelta | De dónde |
|---|---|---|---|---|
| Puño flojo de Ryu, *Street Fighter 6* (lucha, 60 cuadros por segundo) | 3 | 3 (del 4 al 6) | 7 | **oficial** ([tabla de Capcom](https://www.streetfighter.com/6/character/ryu/frame) del 2026-12-30; cambia con los parches) |
| Puño medio | 5 | 4 | 11 (2 más si erra) | la misma |
| Puño fuerte | 9 | 5 | 18 (1 más si lo bloquean) | la misma |
| Patada fuerte | 11 | 4 | 20 | la misma |
| Espadazo de Link a una mano, *Ocarina of Time* (1998, acción en tercera persona, 20 por segundo) | 1 | Del cuadro 1 al 4 | Otra animación, sin medir | **código** reconstruido ([z_player.c](https://github.com/zeldaret/oot/blob/main/src/overlays/actors/ovl_player_actor/z_player.c)) |
| Remate a dos manos de Link | 1 | Del 1 al 7 | Igual | el mismo |
| Ataque corto de Hornet, jefe de *Hollow Knight* (plataformas, contado a 30) | 15 | 10 | 10 | **comunidad** ([análisis de GDKeys](https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/)) |
| Puñetazo de *DOOM* (1993), primera persona, 35 pasos por segundo | 4 (0,11 s) | Un instante | 18; apretado, uno cada 17 (0,49 s) | **código** ([estados](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/info.c)); cuenta nuestra |
| Barreta de *Half-Life*, primera persona | 0 | Al apretar; la marca, 0,2 s después | 0,25 s si pega, **0,5 s si erra** | **código** ([crowbar.cpp](https://github.com/ValveSoftware/halflife/blob/master/dlls/crowbar.cpp)) |

- Los números sin unidad son cuadros de cada juego. La preparación de *Street Fighter 6* es cuenta nuestra: los cuadros antes del primero que toca.
- **Lo que enseña la tabla:** en *Street Fighter 6*, más fuerte es más lento en preparar y volver; errar puede costar más (la barreta, el puño medio).
- El que juega en *Hollow Knight* pega casi sin preparación ni vuelta, según el mismo análisis: un héroe de plataformas suele ir mucho más rápido que un jefe (**deducción**).

## La pausa al golpear
El que la diseña en *Super Smash Bros.*, Masahiro Sakurai, la explica así ([su columna, traducida](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/), **equipo**):
- Los dos se congelan **el mismo tiempo**, más cuanto más daño, con un **tope**.
- Un ataque eléctrico pausa más; un proyectil, menos; la punta de la espada de Marth, más que el resto del filo.
- Durante la pausa **tiembla el golpeado** (de lado si está en el suelo, en vertical si está en el aire), fuerte al principio y cada vez menos; quien pega, apenas.
- El golpeado pasa en cuatro cuadros a una pose de dolor, y quien pega sigue avanzando muy despacio.
- **No la alarga más** porque con cuatro peleando un tercero la aprovecha. En juegos de multitudes casi no se usa: todo estaría detenido.

| Juego | Pausa | De dónde |
|---|---|---|
| *Smash*, golpe de 15 % de daño: *Melee* / *Brawl* / *Ultimate* | 8 / 10 / 15 cuadros | **comunidad** ([SSBWiki](https://www.ssbwiki.com/Hitlag)) |
| *Smash*, tope: *Melee* / desde *Brawl* | 20 / 30 cuadros | la misma |
| *Guilty Gear Xrd*: golpe flojo / fuerte | 7 / cerca de 10 cuadros | **estudio** ([Lin y otros](https://arxiv.org/pdf/2208.06155)) |
| *Guilty Gear Strive*, un derrumbe especial | 16 cuadros | **comunidad** ([Dustloop](https://www.dustloop.com/w/GGST/Damage)) |
| *Dead Cells* (2D), golpe crítico | 1 cuadro y unas décimas en cámara lenta | **equipo** ([Sébastien Bénard](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive)) |
| *Nuclear Throne* (desde arriba), al pegar un tiro | 10 a 20 ms | **equipo** ([Nijman, en 2013](https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel)) |

- **Las cifras de dos juegos no se comparan solas:** cambian el daño, la cámara y cuántos golpes por segundo hay.
- En *God of War* (2018), al pegar, el blanco salta a la pose del golpe y los dos quedan en ese primer cuadro un instante; no es real, pero subraya el contacto y simula resistencia ([un diseñador de Naughty Dog](https://blog.playstation.com/?p=370399), **otro estudio**).
- **Para empezar** (**deducción**, a 60 cuadros): golpe flojo 3 a 5; fuerte 8 a 12; remate 12 a 20; en ráfagas y multitudes, casi nada. Son para juegos que exageran: en uno realista, [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md) › 5 recomienda 2 a 4 y solo en el arma y el brazo.

## Cómo reacciona lo golpeado
| Reacción | Cómo se hace bien | Caso |
|---|---|---|
| **Nada** | Solo para lo que aguanta: se tiene que ver que no le hizo | En *Avowed*, contra un enemigo muy superior se siente como pegarle a un poste fijo ([**equipo**](https://pcgamer.com/games/rpg/if-youve-been-worried-about-avowed-not-looking-punchy-enough-obsidians-combat-designer-has-a-hitstop-animation-superpower-that-might-reassure-you), Obsidian) |
| **Sobresalto** | Corto, sin cortar lo que hacía, sumado a su animación | [Animaciones que se suman](https://gamedeveloper.com/programming/the-role-of-animations-in-hit-effects) (**equipo** de *Epic of Kings*) |
| **Tambaleo** | Corta lo que hacía; entra sin transición | El mismo artículo (**equipo**) |
| **Retroceso** | Según el golpe y el peso | *DOOM*: empuje igual a daño ÷ masa; un monstruo de masa 1000 se corre la décima parte que uno de 100 ([**código**](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/p_inter.c)) |
| **Caída o vuelo** | Exagerado si el juego no es realista | *God of War* deja poses imposibles, volteretas y golpes en el aire (**otro estudio**, el mismo diseñador) |
| **Muerte** | Distinta de un tambaleo, y que no estorbe la mira | [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md) › 3 |

- **No siempre reaccionan:** en *DOOM* cada monstruo tiene una probabilidad de sobresaltarse: el zombi 200 de 256 (78 %), el ciberdemonio, un jefe, 20 de 256 (8 %). El sobresalto del zombi dura 6 pasos (0,17 s), el del diablillo, 4 ([**código**](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/info.c)). Así los grandes no quedan trabados por tiros.
- **Deducción:** una reacción que se repite idéntica deja de leerse; tres versiones y la dirección del golpe alcanzan.

## Cámara, vibración, efecto y sonido
**Qué pesa más.** Un [estudio](https://arxiv.org/pdf/2208.06155) que ordenó juegos de acción por lo que escribían sus jugadores y comparó los ocho mejores con los ocho peores halló que separan **la pausa, que el sonido vaya junto a la imagen y el manejo de la cámara** (es una relación, no un experimento, y de juegos de PC). Sumado a lo que dicen dos equipos sobre la reacción del blanco y el sonido, el orden para trabajar es (**deducción**): reacción y pausa, sonido, cámara, efecto, vibración.

| Canal | Qué hacer | Fuente |
|---|---|---|
| **Sonido** | Que cambie según acierte, roce o erre, y según el material; varias versiones | La barreta de *Half-Life* tiene sonidos distintos para carne y para el mundo, y otro para el aire ([**código**](https://github.com/ValveSoftware/halflife/blob/master/dlls/crowbar.cpp)); capas en [Sonidos realistas](juegos/sonidos-realistas.md) |
| **Cámara** | Lejos y con muchos enemigos, poca sacudida y más sonido y animación | *God of War* la aleja y la sacude mucho menos, para que se lea el combate (**otro estudio**, [el diseñador de arriba](https://blog.playstation.com/?p=370399)) |
| **Efecto** | Sale del punto de contacto, dura poco y no tapa la pose | [Efectos visuales](juegos/efectos-visuales.md) |
| **Vibración** | Corta, a la vez, más fuerte cuanto más pesa lo que choca | Apple separa golpe leve, medio y pesado [según el peso de lo que choca](https://developer.apple.com/design/human-interface-guidelines/playing-haptics.md) (**oficial**) |

## Flojo, fuerte, bloqueado y errado
| | Se ve | Se oye | Se siente (pausa y mando) | Después |
|---|---|---|---|---|
| **Flojo** | Sobresalto, marca chica | Seco | Muy corta | Se puede seguir pegando |
| **Fuerte** | Pose grande, se corre o cae | Grave, con cola | Larga, vibración fuerte | El blanco queda afuera un rato |
| **Bloqueado** | Chispa o escudo, sin pose de dolor | Metálico o sordo, inconfundible | Corta, distinta | Quien bloquea se corre un poco |
| **Errado** | Estela en el aire, el cuerpo se pasa | Solo el silbido | Ninguna | Vuelta más lenta |

La tabla es **deducción**; la apoyan los cuadros de arriba y que los juegos de pelea tengan su [pausa propia para el bloqueo](https://glossary.infil.net/?t=Blockstop) (*blockstop*) (**comunidad**).

## Los márgenes de ayuda
- **Zonas generosas:** la que pega, un poco más grande que el dibujo; la que te pueden pegar, un poco más chica (**deducción**). Que no se note la diferencia: en *Wulverblade* (peleas en 2D) los enemigos anchos tienen zona más ancha porque, si no, «parecía que le daba y no» ([**equipo**](https://gamedeveloper.com/design/designing-great-hitboxes-for-a-2d-beat--em-up-with-swords-and-shields)).
- **Girar o acercarse solo:** en *DOOM*, si el puñetazo toca, la vista gira hacia el golpeado ([**código**](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/p_pspr.c)); *Avowed* sigue un poco al enemigo para alinear, sin quitar destreza ([**equipo**](https://pcgamer.com/games/rpg/if-youve-been-worried-about-avowed-not-looking-punchy-enough-obsidians-combat-designer-has-a-hitstop-animation-superpower-that-might-reassure-you)).
- **En realidad virtual,** agarrar y recargar con tolerancia (lo mismo vale para golpear, **deducción**): [la guía de Meta](https://developers.meta.com/horizon/blog/be-generous-vr-design-tips-to-reduce-player-frustration/) pide adivinar la intención (**oficial**).
- Los márgenes de salto y de botón, en [Controles y sensación](juegos/controles-y-sensacion.md) › Las ayudas que no se ven.

## Qué cambia con el arma
| Arma | Lo que la distingue |
|---|---|
| **Manos** | Rápidas, pausa chica, sonido de carne; la primera persona pide ver codo y hombro |
| **Filo** | Poca resistencia al cortar; el sonido agudo y el rastro cuentan el recorrido |
| **Peso** (maza, martillo, hacha) | Preparación larga, pausa y vuelta largas, grave |
| **Lanzada o proyectil** | Menos pausa (quien tira está lejos); manda la confirmación |
| **Motosierra o fuego** | Daño continuo: temblor sostenido y no golpes. La motosierra de *DOOM* no empuja al blanco, así no se le escapa ([**código**](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/p_inter.c)), y arrastra la vista hacia él ([**código**](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/p_pspr.c)) |

La tabla, **deducción** salvo el caso. Cómo se anima cada una, en [Animar manos y armas](juegos/animar-manos-y-armas.md).

## El impacto de lejos
Quien tira no toca nada: la confirmación hace de contacto. Las marcas y la reacción, en [disparar](juegos/sensacion-de-disparar.md) y [la bala contra una persona](juegos/impacto-de-balas-y-golpes.md).
- **Un sonido propio para «le di»,** que se oiga sobre todo lo demás. El de *Overwatch* es una botella de cerveza abriéndose, al revés ([**equipo**, el libro del juego citado por PC Gamer](https://www.pcgamer.com/overwatchs-hit-sound-effect-is-apparently-powered-by-beer/)).
- ***Quake III*** toca uno al acertar y otro distinto si fue a un compañero ([**código**](https://github.com/id-Software/Quake-III-Arena/blob/master/code/cgame/cg_playerstate.c)).
- **Por sonido y vibración** para quien no ve: *The Last of Us Part II* los ofrece al acertar un tiro ([**oficial**](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed)).

## Recibir
### Decir cuánto, desde dónde y qué tan grave
| Pregunta | Recurso | Caso (**código**) |
|---|---|---|
| **Cuánto** | Destello o tinte que crece con el daño | *DOOM*: rojo según el daño acumulado, tope 100, que baja 1 por paso (de 100, casi 3 s) |
| **Desde dónde** | La cara del personaje, una marca en pantalla o la vista empujada | *DOOM* gira la cara de la barra hacia el atacante 1 s; *Half-Life* dibuja una marca del lado del golpe, alrededor del centro de la pantalla, que se apaga en unos 0,3 s ([health.cpp](https://github.com/ValveSoftware/halflife/blob/master/cl_dll/health.cpp)) |
| **Qué tan grave** | El mismo aviso, más fuerte cuanta menos vida queda | *Quake III*: la vista se sacude hacia el lado del golpe en 0,1 s y vuelve en 0,4 ([cg_local.h](https://github.com/id-Software/Quake-III-Arena/blob/master/code/cgame/cg_local.h)); la sacudida crece al bajar la vida y deja de crecer en 40 ([cg_playerstate.c](https://github.com/id-Software/Quake-III-Arena/blob/master/code/cgame/cg_playerstate.c)) |

Los valores de *DOOM* salen de [st_stuff.c](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/st_stuff.c) y [p_user.c](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/p_user.c). Los 0,3 s de *Half-Life* son cuenta nuestra.
- **El aviso no puede ser solo un color:** dos canales a la vez ([**oficial**, Xbox 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)). La pantalla roja que se queda tapa justo cuando hay que escapar (**deducción**).

### Cuánto control se quita
| Juego | Qué quita | Cuánto |
|---|---|---|
| *Quake III* | El empujón no se puede frenar contra el suelo | El doble del daño en ms, entre 50 y 200 ([g_combat.c](https://github.com/id-Software/Quake-III-Arena/blob/master/code/game/g_combat.c)) |
| *DOOM*, quien juega | Nada: solo empuja | — |
| *Sonic* (1991) | Sale despedido sin control hasta tocar el suelo | Lo que dure el vuelo ([reconstrucción](https://github.com/sonicretro/s1disasm/blob/master/_incObj/01%20Sonic.asm)) |
| *SuperTuxKart* (carreras), una explosión | El auto vuela y no se maneja | 1,5 s; la mitad si no fue directa ([configuración](https://github.com/supertuxkart/stk-code/blob/master/data/kart_characteristics.xml) y [programa](https://github.com/supertuxkart/stk-code/blob/master/src/karts/explosion_animation.cpp)) |
| *The Last of Us* (acción) | Cada balazo recibido mueve el cuerpo entero, y no se maneja mientras tanto. Lo que más afectó a los jugadores [fue perder el control](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf), no el daño (**equipo**) | «Unos momentos»: no lo publica |
| *Creed: Rise to Glory* (boxeo, realidad virtual) | Tras un golpe duro, los brazos del personaje responden peor | No lo publica ([**equipo**, Survios](https://www.tomshardware.com/news/survios-vr-phantom-melee-technology,36678.html)) |

**Deducción:** quitar control es el castigo más caro. Que se vea venir, que dure menos que la paciencia (bajo 0,5 s para un golpe común) y que no se pueda encadenar hasta morir.

### Los instantes sin daño
| Juego | Cuánto | De dónde |
|---|---|---|
| *Super Mario Bros.* (1985), al achicarse | 8 pasos de 21 cuadros: 168, unos 2,8 s | **código** reconstruido ([desensamblado](https://gist.github.com/1wErt3r/4048722)); cuenta nuestra |
| *Sonic* (1991), después de tocar el suelo | 120 cuadros, 2 s, parpadeando | **código** reconstruido, el de arriba |
| *SuperTuxKart*, tras una explosión | 7 s contados desde la explosión | **código** ([configuración](https://github.com/supertuxkart/stk-code/blob/master/data/kart_characteristics.xml)) |
| *DOOM* y *Quake III* | No hay después de un golpe común | **código**, enlazados arriba |

- **Sirven** donde un enemigo se queda encima o el daño es por contacto; en disparos, donde cada bala cuenta, no se usan.
- **Se tienen que ver** (parpadeo): si no, quien ataca cree que falló el juego (**deducción**).
- **Esquivar** puede dar los suyos, como la rodada de *Dark Souls* ([Combate](juegos/combate.md)).

### Morir y volver
- ***Super Meat Boy*** (plataformas): su autor lo cuenta: morir y reaparecer es [casi instantáneo](https://www.gamedeveloper.com/game-platforms/-i-super-meat-boy-i-s-mcmillen-explains-why-so-hard-), los niveles son chicos y la repetición de todos los intentos juntos hace de premio (**equipo**, Edmund McMillen).
- ***Quake III*** (en línea): 1,7 s como mínimo ([**código**](https://github.com/id-Software/Quake-III-Arena/blob/master/code/game/g_combat.c)) y después espera que se apriete disparar ([g_active.c](https://github.com/id-Software/Quake-III-Arena/blob/master/code/game/g_active.c)); de fábrica, a los 20 s revive solo ([g_main.c](https://github.com/id-Software/Quake-III-Arena/blob/master/code/game/g_main.c)).
- **Deducción:** cuanto más se muere, más corto. Antes de volver, que se entienda qué mató.

## En cada manera de jugar
| Caso | Qué cambia |
|---|---|
| **2D y pixel art** | La pose de dolor se dibuja y entra de un cuadro (Sakurai); silueta blanca, el dibujo corrido unos píxeles (**deducción**) |
| **Caricatura** | Aplastar y estirar, estrellas, pausas largas: exagerar no miente (**deducción**; [animación](juegos/animacion.md)) |
| **Celular** | La pantalla es chica y el dedo tapa: avisos grandes (**deducción**); la vibración, clara, no un zumbido ([Android](https://developer.android.com/develop/ui/views/haptics/haptics-principles), **oficial**) |
| **Realidad virtual** | Nada frena la mano. *Creed* usa dos cuerpos: uno sigue la mano real y el visible se queda donde pegó ([**equipo**](https://www.tomshardware.com/news/survios-vr-phantom-melee-technology,36678.html)). Lo demás, vibración, sonido y rebote; la cámara no se sacude nunca (**deducción**) |
| **Por turnos** | No hay prisa: la cámara, el tiempo lento y la pose pueden durar. *Clair Obscur* usa cámara, zoom y sacudida, y destaca el golpe del enemigo para invitar a desviar ([**equipo**](https://mobilesyrup.com/2025/11/27/clair-obscur-expedition-33-devs-combat-hard-juicy/)) |

## Sin violencia
| Qué se hace | Qué da el contacto | Caso |
|---|---|---|
| **Encajar o apoyar una pieza** | Sonido del objeto sobre esa superficie, corto | *Unpacking*: más de 14 000 sonidos; el de levantar es seco porque la animación dura un cuadro, y uno lento parecía demora ([**equipo**: Jeff van Dyck](https://www.gamedeveloper.com/marketing/auditory-tales-from-the-making-of-zen-puzzler-unpacking)) |
| **Patear una pelota** | Que salga como se esperaba | *Rematch*: que cada toque se sienta bien, sin que la pelota vaya tan lejos que no se pueda defender ([**equipo**: Sloclap](https://www.pcgamer.com/games/sports/rematch-devs-talk-balls-specifically-how-to-balance-the-balls-feel-with-function-its-the-basic-brick-of-the-game-its-like-an-atomic-component)) |
| **El último acierto** | Festejo enorme, una sola vez por nivel | *Peggle*: la *Oda a la alegría* y el arcoíris eran provisorios; se quedaron porque sin ese momento el juego era apenas agradable ([**equipo**](https://www.pcgamer.com/the-making-of-peggle/2/)) |
| **Chocar o romper** | Lo roto salta en la dirección del golpe, cada material con su sonido | **Deducción** |

Sirve la misma cadena: contacto, pausa, reacción, sonido.

## Lo que contaron y qué cambiaron
| Juego | Qué pasó | Qué hicieron |
|---|---|---|
| *Monster Hunter Wilds* | En *World* hubo quejas, sobre todo fuera de Japón, de pausa demasiado fuerte y la bajaron; en la prueba abierta de *Wilds* la extrañaron | La subieron de nuevo ([**equipo**: Yuya Tokuda](https://www.pcgamer.com/games/rpg/monster-hunter-wilds-game-director-says-the-betas-missing-hitstop-has-already-been-tweaked-thanks-to-very-positive-feedback-from-hitstop-hungry-veteran-hunters)) |
| *The Last of Us Part II* | En los anteriores el aviso enemigo era corto y el golpe casi siempre entraba | Avisos más largos y claros, y esquivar ([**equipo**](https://gamedeveloper.com/design/how-naughty-dog-defined-melee-attacks-and-behaviors-in-i-the-last-of-us-part-ii-i-)) |
| *Clair Obscur* | Las series de seis golpes a desviar frustraban en las pruebas | Animaciones más fáciles de leer; menos daño a la que cuesta leer ([**equipo**](https://mobilesyrup.com/2025/11/27/clair-obscur-expedition-33-devs-combat-hard-juicy/)) |
| *Dead Cells* | Querían peso en cada arma | Tomaron la receta de los juegos de pelea y retocaron las animaciones cuadro por cuadro ([**equipo**](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive)) |
| *Into the Breach* (táctica por turnos) | Otros no entendían quién iba a dañar qué | Claridad por encima de ideas vistosas ([**equipo**](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)) |

## Juegos comparados
Resumen nuestro (**deducción**) de lo de arriba.

| Juego | Para que se sienta hace sobre todo | Y cede |
|---|---|---|
| *Smash* | Pausa según el daño, temblor y pose | Alargar más, por las peleas de a cuatro |
| *Street Fighter 6* | Cuadros fijos que se aprenden; errar o ser bloqueado cuesta | Margen para equivocarse |
| *God of War* (2018) | Pausa, sonido enorme, reacciones desmedidas | Sacudida y realismo |
| *DOOM* (1993) | Empujón por masa, sobresalto por azar, tinte rojo | Pausa |
| *Dead Cells* | Pausa mínima y cámara lenta en lo crítico | Realismo |
| *Unpacking* | Un sonido propio por objeto y lugar | Animación (dura un cuadro) |
| *Sonic* | Un empujón claro y 2 s de gracia | Control mientras dura el vuelo |

## Qué exagerar, qué cansa y qué hace daño
- **Exagerar:** la pose del golpeado, el grave del remate, la diferencia entre flojo y fuerte.
- **Cansa:** la misma pausa larga en cada golpe de una ráfaga, el mismo sonido, la vibración continua.
- **Marea:** la sacudida y la cámara que se mueve sola: evitarlas o dejar apagarlas ([**oficial**, Xbox 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)).
- **Destellos:** pueden provocar convulsiones; el límite con sus números está en [disparar](juegos/sensacion-de-disparar.md) › Que no moleste ni haga daño. El destello blanco del golpeado en una ráfaga es el caso típico (**deducción**).
- **Ofrecer:** bajar sacudida, destellos, sangre y vibración. *The Last of Us Part II* gradúa la sacudida de 1 a 10 y apaga el parpadeo de los indicadores ([**oficial**](https://blog.playstation.com/2020/06/09/the-last-of-us-part-ii-accessibility-features-detailed)).

## Un orden para ajustar un golpe desde cero
**Deducción.** Una sala vacía, un muñeco que aguanta y un número por cosa que se cambie jugando.
1. **Qué tiene que sentirse:** rápido, pesado, preciso.
2. **Cuánto dura cada tramo,** a 60 cuadros y con figuras sin arte. Flojo: preparar 3 a 5, tocar 2 a 4, volver 7 a 12. Fuerte: preparar 10 a 20, tocar 3 a 5, volver 18 a 30.
3. **Zonas** que pegan y reciben, a la vista mientras se prueba.
4. **La reacción:** pose distinta en el mismo cuadro, y retroceso según peso.
5. **Pausa:** 4 cuadros al flojo, 10 al fuerte; mover de a 2.
6. **Sonido:** contacto, cuerpo y grave; uno para el aire y otro para el bloqueo.
7. **Errar y bloquear,** antes de adornar.
8. **Efecto, cámara y vibración,** en ese orden y poco.
9. **Recibirlo uno mismo:** dirección, gravedad, control quitado (hasta 0,3 s al empezar) e instantes sin daño (1 a 2 s en plataformas).
10. **Segundo golpe** muy distinto y un enemigo que contesta.
11. **Opciones** para bajar lo que molesta.

## Qué sale mal
| Falla | Cómo se nota | Arreglo (**deducción**) |
|---|---|---|
| Sonido o reacción tarde | «Pega de aire» | Todo en el cuadro del contacto |
| Sin reacción | «No le hice nada» | Sobresalto siempre, aunque no se trabe |
| Pausa en todo | Lento, pegajoso | Según fuerza; nada en multitudes |
| Zonas que no coinciden con el dibujo | «No me tocó» | Mostrarlas y achicar la que recibe |
| Golpes en cadena contra quien juega | Muere sin poder moverse | Instantes sin daño o límite de tambaleo |
| Aviso que no dice de dónde | Gira a ciegas | Marca, sonido ubicado |
| Contar en cuadros | Cambia con la máquina | Contar en tiempo |

## Cómo se prueba
- **La IA sola:** que cada golpe dure lo mismo a 30, 60 y 144 cuadros; que errar, bloquear y acertar usen sonidos distintos; que los instantes sin daño midan lo dicho; que el destello no pase el límite; que las opciones apaguen.
- **Grabar a 60 cuadros** y contar: botón, contacto, sonido ([el medidor](juegos/impacto-de-balas-y-golpes.md) › 9).
- **Una persona jugando:** dos versiones con una sola cosa distinta: «¿cuál pega más?», «¿de dónde te pegaron?», «¿por qué moriste?». Repetir a la media hora.

## En qué no están de acuerdo
- **Cuánta pausa:** la franquicia de *Monster Hunter* la bajó y la subió según quién se quejaba; Sakurai la querría más larga y se frena.
- **Sacudir la cámara:** sí cerca y contra uno (*The Last of Us Part II* la usa, con cámara pegada), poco de lejos (*God of War*), según [un diseñador de Naughty Dog](https://blog.playstation.com/?p=370399).
- **Qué pesa más:** el sonido ([el autor de *Nuclear Throne*](https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel)), la reacción del blanco ([Naughty Dog](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf), sobre armas de fuego) o pausa, sonido y cámara (el estudio).
- **Realismo:** ningún cuerpo se congela al recibir un golpe; casi todos estos juegos lo hacen igual.

## Lo que no se sabe
- Capcom no publica la pausa de *Street Fighter 6* en su tabla; casi ningún equipo publica instantes sin daño ni cuánto control quita.
- Las cifras de *Smash* y *Guilty Gear* son de la comunidad o de un estudio; *Mario* y *Sonic* son reconstrucciones.
- Sin fuente de un equipo sobre la sensación en celular, en juegos por turnos clásicos ni al romper cosas.
- Ningún estudio publicó cuadros de golpes de un juego de plataformas: la fila es el análisis de un diseñador. La de acción en tercera persona es un código reconstruido.
- Los números para empezar son nuestros y no se probaron.

## Temas que faltan
- **Cuadros por golpe en juegos de acción:** medidas de varios. Casos: una serie de golpes encadenados (*combo*), un remate.
- **Esquivar y desviar:** ventanas medidas. Casos: rodar, el desvío justo.
- **Pegar en realidad virtual:** peso, rebote y armas. Casos: una espada, un puño.
- **Marcas de daño y números flotantes:** cuándo ayudan. Casos: un indicador de dirección, cifras sobre el enemigo.
- **Muerte y regreso:** puntos de guardado y repeticiones. Casos: un jefe, una partida en línea.
- **Contacto sin violencia:** pelota, choques, encajes. Casos: un tiro al arco, una pieza.

## Dónde buscar más
- La columna de Sakurai sobre la pausa: https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/
- El estudio de qué separa a los juegos que se sienten al pegar: https://arxiv.org/pdf/2208.06155
- El glosario de los juegos de pelea: https://glossary.infil.net/
