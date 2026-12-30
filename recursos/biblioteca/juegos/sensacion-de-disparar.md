# La sensación de disparar

**Resumen:** cómo se logra que disparar se sienta bien en cualquier juego: cuánto dura cada parte de un tiro, retroceso (con dibujo o al azar), cadencias reales y de juegos, fogonazo, casquillos, sonido, mando, puntería y dispersión, retraso, armas pesadas o torpes, arco, láser y magia, 2D, celular, realidad virtual y terror, lo que contaron los equipos y un orden para ajustar un arma. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al hacer o ajustar un arma de cualquier tipo, y cuando disparar se siente flojo, igual en todas, incontrolable, lento o cansador.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. Cada dato dice de dónde sale: **oficial** (nota o guía de quien hace el juego o el aparato), **código** (leído en el programa publicado), **comunidad** (hecho por jugadores), **equipo** (lo contó quien trabajó en el juego), **prensa** o **deducción** (nuestra). Esta página es el lado de **quien dispara**; lo que le pasa a quien recibe el tiro es otro tema (la materia, en [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md)).

## En corto
- **El tiro tiene que salir ya** y sonar, verse y empujar en el mismo instante; lo demás (volver, humo, casquillo) viene después.
- **Retroceso de la vista y de la puntería son dos perillas:** una se ve, la otra cambia dónde pega.
- **La cadencia manda:** cuanto más rápido tira un arma, más corto y chico tiene que ser cada efecto.
- **El sonido pesa mucho** (el autor de *Nuclear Throne* lo pone primero).
- **Cada arma necesita un papel y un defecto;** si todas se sienten igual, no hay arma.
- **Sacudida, destellos y vibración se tienen que poder bajar.**

## Las palabras
| Palabra | Qué es |
|---|---|
| **Cadencia** | Cuántos tiros salen por minuto; 600 es uno cada 0,1 s |
| **Cuadro** | Cada imagen del juego; a 60 por segundo, 17 milisegundos (ms) |
| **Retroceso** | Lo que el tiro mueve: el arma, la cámara o la puntería |
| **Dispersión** (*spread*) | El cono dentro del que sale cada bala al azar |
| **Recuperación** | El tiempo hasta que el arma vuelve a estar lista o precisa |
| **Fogonazo** | El destello en la boca del arma |
| **Mira** y **retícula** | La cruz o punto en pantalla que dice hacia dónde va el tiro |
| **Balanceo** (*sway*) | El arma que se mece sola o se atrasa al girar |
| **Háptica** | Lo que se siente en la mano: vibración y gatillos con resistencia |

## Un tiro, paso a paso
Los tiempos de la columna «Para empezar» son **deducción**, para probar; los que miden un juego están más abajo. El mismo instante contado hasta el impacto, en un juego realista, está en [Impacto de balas y golpes](juegos/impacto-de-balas-y-golpes.md) › 1; la preparación, el golpe y la recuperación de cualquier ataque, en [Combate](juegos/combate.md).

| Parte | Qué pasa | Para empezar |
|---|---|---|
| **1. Apretar** | El juego lee el botón | Sin espera, salvo que el arma la tenga a propósito |
| **2. Arranque** | Percutor, cuerda, carga | 0 ms en armas comunes; 0,1 a 0,5 s en una pesada o cargada |
| **3. Sale** | Sonido, fogonazo, bala, empujón, vibración | Todo en el mismo cuadro |
| **4. Golpe de vuelta** | El arma va atrás y arriba | Sube en 1 a 3 cuadros |
| **5. Recuperación** | Arma y vista vuelven | 3 a 5 veces más lenta que la subida |
| **6. Lo que queda** | Casquillo, humo, cola del sonido | 0,3 a 2 s, sin tapar la mira |
| **7. Lista** | Se puede volver a tirar | Lo fija la cadencia; la puntería puede tardar más |

**Dos relojes distintos:** cuándo se puede **volver a tirar** y cuándo se vuelve a tirar **con precisión**. En *Valorant*, los fusiles tienen un «tiempo de recuperación» aparte de la cadencia: repetir antes acumula imprecisión ([oficial, parche 0.50](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-0-50/): el Vandal bajó de 0,4 a 0,375 s y el Phantom de 0,55 a 0,35).

Cuatro armas leídas en el código (*DOOM* cuenta 35 pasos por segundo, [código](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/doomdef.h); los segundos son cuenta nuestra):

| Arma | Del botón al tiro | Entre tiros, botón apretado | Fuente |
|---|---|---|---|
| Pistola de *DOOM* (1993) | 4 pasos (0,11 s) | 14 pasos (0,40 s) | [estados](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/info.c) |
| Escopeta de *DOOM* | 3 pasos (0,09 s) | 37 pasos (1,06 s) | el mismo |
| Barrett de *Soldat* (2D) | 19 pasos de 60 (0,32 s) | 3,75 s | [configuración](https://github.com/opensoldat/base/blob/master/server/configs/weapons.ini) |
| Ametralladora giratoria de *Soldat* | 0,42 s | 0,05 s | la misma |

La pistola de *DOOM* además enciende el lugar con su fogonazo, y [solo el primer tiro de una serie es exacto](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/p_pspr.c); los siguientes se abren al azar.

## Retroceso
Hay **tres cosas** que pueden moverse, y conviene tener un número para cada una:
- **El arma en pantalla** (*visual recoil*): se ve, no cambia dónde pega.
- **La cámara:** se siente fuerte y marea.
- **La puntería:** cambia dónde va la bala siguiente; es la que se aprende.

En una [tesis de 2025 con 10 desarrolladores](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf) (**equipo**, sobre todo estudios chicos y disparos tácticos, sin especialistas en sonido), varios separan el retroceso de la vista del de la puntería para poder exagerar sin volver el arma inmanejable.

### Cómo se recupera
| Modelo | Qué pasa | Caso |
|---|---|---|
| **Vuelve solo** | La patada se deshace sola | *Half-Life*: la vista sube y baja sola; los tiros salen torcidos mientras dura ([código](https://github.com/ValveSoftware/halflife/blob/master/dlls/player.cpp)) |
| **Lo corrige quien juega** | La vista queda donde la dejó la patada | *SCP: 5K*: el arma dibujada vuelve, la cámara no; si volviera sola, quien ya compensó se pasaría ([tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf), **equipo**) |
| **Sin retroceso** | El peso se cuenta de otra forma | *The Signal From Tölva*: son robots; luz, balas que dejan estela y sonido ([**equipo**: Jim Rossignol](https://www.pcgamer.com/the-secret-to-the-signal-from-tlvas-punchy-combat)) |

En *Half-Life* el empujón se achica cada cuadro a razón de (10 + la mitad de lo que queda) grados por segundo ([código](https://github.com/ValveSoftware/halflife/blob/master/pm_shared/pm_shared.c)). Cuenta nuestra: una pistola de 2° vuelve en 0,19 s; una escopeta de 5°, en 0,45; una de 10°, en 0,81. Cuanto más grande, más rápido arranca la vuelta.

### Cuánto patea
| Arma | Patada por tiro | Vuelta | De dónde |
|---|---|---|---|
| Arma real | No encontramos grados medidos | — | — |
| *Half-Life*, pistola | 2° | 0,19 s | **código** ([efectos](https://github.com/ValveSoftware/halflife/blob/master/cl_dll/ev_hldm.cpp)); la vuelta, cuenta nuestra |
| *Half-Life*, escopeta de un caño | 5° | 0,45 s | lo mismo |
| *Half-Life*, revólver y dos caños | 10° | 0,81 s | lo mismo |
| *Counter-Strike* 1.6, AK quieto | 1° y crece con la serie, hasta 5,75° | — | reconstrucción, abajo |
| *Nuclear Throne* | La cámara retrocede 6 píxeles | Rápida, sin cifra | **equipo** ([Nijman](https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel)) |

### Con dibujo o al azar
| | Qué da | Qué cuesta |
|---|---|---|
| **Dibujo fijo** | Se aprende: es una destreza | Quien no lo aprende queda afuera |
| **Azar** | Cada ráfaga es distinta | No se puede dominar; errar parece injusto |
| **Mezcla** | Una tendencia clara con algo de azar | Hay que probar cuánto |

- *Counter-Strike* 1.6 (reconstrucción de aficionados, **no** el código de Valve): quieto, el AK patea 1° el primer tiro y después 1° más 0,175° por cada tiro de la serie, con tope acumulado de 5,75°; a los lados, tope de 1,75°, y en cada tiro hay 1 en 9 de cambiar de lado. Moviéndose o en el aire, más; agachado, menos ([arma](https://github.com/s1lentq/ReGameDLL_CS/blob/master/regamedll/dlls/wpn_shared/wpn_ak47.cpp), [patada](https://github.com/s1lentq/ReGameDLL_CS/blob/master/regamedll/dlls/weapons.cpp)).
- *Battlefield 6* redujo mucho el azar de dirección e intensidad en decenas de automáticas porque costaba aprenderlas, y dejó algo para que no gane una sola ([**oficial**, junio de 2026](https://www.ea.com/games/battlefield/battlefield-6/news/bf-combat-gunplay)).
- En la [tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf) hay desacuerdo: uno prefiere azar, con dibujos fijos solo en competición; otro, un dibujo fijo con algo de variación (**equipo**).

## Cadencia
Las armas reales son de enciclopedia (Wikipedia) y de un fabricante.

| Arma real | Tiros por minuto | Entre tiros | Fuente |
|---|---|---|---|
| AK-47 | 600 | 0,10 s | [Wikipedia](https://en.wikipedia.org/wiki/AK-47) |
| M16A4 | 800 | 0,075 s | [Wikipedia](https://en.wikipedia.org/wiki/M16_rifle) |
| Subfusil MP5 | 800 | 0,075 s | [Wikipedia](https://en.wikipedia.org/wiki/Heckler_%26_Koch_MP5) |
| Ametralladora MG 42 | 1200 (900 a 1500 según el cerrojo) | 0,05 s | [Wikipedia](https://en.wikipedia.org/wiki/MG_42) |
| Giratoria M134 | 2000 a 6000 | 0,01 a 0,03 s | [Wikipedia](https://en.wikipedia.org/wiki/M134_Minigun) |
| Pistola, a mano | Según quien tira | 0,12 a 0,15 s muy bueno; cerca de 0,25 con práctica; 0,4 al empezar | [Speer, fabricante de munición](https://www.speer.com/speer-stories/improving-split-times.html); una sola fuente |

| En un juego | Entre tiros | Tiros por minuto (cuenta) | Fuente (**código**) |
|---|---|---|---|
| *Half-Life*, MP5 | 0,1 s | 600 | [mp5.cpp](https://github.com/ValveSoftware/halflife/blob/master/dlls/mp5.cpp) |
| *Half-Life*, pistola: precisa / rápida | 0,3 / 0,2 s | 200 / 300 | [glock.cpp](https://github.com/ValveSoftware/halflife/blob/master/dlls/glock.cpp): la rápida abre diez veces más |
| *Half-Life*, revólver y ballesta | 0,75 s | 80 | [python.cpp](https://github.com/ValveSoftware/halflife/blob/master/dlls/python.cpp), [crossbow.cpp](https://github.com/ValveSoftware/halflife/blob/master/dlls/crossbow.cpp) |
| *Half-Life*, escopeta: un caño / dos | 0,75 / 1,5 s | 80 / 40 | [shotgun.cpp](https://github.com/ValveSoftware/halflife/blob/master/dlls/shotgun.cpp) |
| *Counter-Strike* 1.6, AK-47 (reconstrucción) | 0,0955 s | 628 | [wpn_ak47.cpp](https://github.com/s1lentq/ReGameDLL_CS/blob/master/regamedll/dlls/wpn_shared/wpn_ak47.cpp) |
| *Soldat*: MP5 / AK-74 / pistola / Desert Eagle | 0,1 / 0,18 / 0,17 / 0,4 s | 600 / 327 / 360 / 150 | [configuración](https://github.com/opensoldat/base/blob/master/server/configs/weapons.ini) |

- El AK de *Counter-Strike* tira casi como el real; el MP5 de *Half-Life* y *Soldat*, más lento que el real (**deducción**): menos ruido, cada tiro se distingue y el cargador dura.
- Los tiempos de recarga, en [su página](juegos/tiempos-de-recarga.md).

## Lo que se ve
| Recurso | Cómo se hace bien | Fuente |
|---|---|---|
| **Fogonazo** | Que no tape: inclinado hacia abajo ocupa menos pantalla | [tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf) (**equipo**); su forma y su duración, en [Efectos visuales](juegos/efectos-visuales.md) |
| **Que no se pierda** | A pocos cuadros por segundo un destello puede caer entre dos imágenes: dejar su centro unos cuadros más, apagándose | la misma |
| **Humo** | Que no quede atrás al avanzar ni tape: mezclar el que se queda en el mundo con el que sigue al arma | la misma |
| **Casquillos** | Expulsarlos hacia adelante para que duren en pantalla | la misma |
| **El arma** | Retrocede, gira y vuelve; la de *Nuclear Throne* apenas se corre y vuelve enseguida | [Nijman](https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel) |
| **La cámara** | Poco. Girarla (*roll*) mueve los bordes y deja quieto el centro | tesis |
| **La bala** | Grande y rápida, si no se busca realismo | Nijman, abajo |
| **El animado a la vuelta** | *Killing Floor 2* animó a muchos más cuadros que la pantalla para que se note cada patada en cámara lenta | [**equipo**: Bill Munk](https://pcgamer.com/killing-floor-2-how-tripwire-aims-to-design-gamings-most-realistic-guns) |

Cómo se anima la mano, en [Animar manos y armas](juegos/animar-manos-y-armas.md) y [Manos y armas](juegos/manos-y-armas.md).

**El tiro básico de *Nuclear Throne*** (disparos desde arriba, pixel art), según [su diseñador en 2013](https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel), en una pantalla de 320×240 a 30 cuadros: la bala sale a 16 píxeles por cuadro con hasta 4° de desvío; el casquillo, a 2 a 4; la cámara retrocede 6 píxeles; se suma 4 de sacudida, que se apaga rápido; el dibujo del arma se corre un poco; al pegar, el juego se congela 10 a 20 ms. Para él lo más importante es un sonido grave y con pegada.

## El sonido
Las capas y cómo grabarlas, en [Sonidos realistas](juegos/sonidos-realistas.md). Para la sensación:
- **Grave para el peso y mecánica para que sea un arma.** Sin graves suena flojo; el tono se varía tiro a tiro en todo menos en el grave ([tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf), **equipo**, una persona).
- **Que soltar se oiga:** en *Tölva* el final del disparo se corta al levantar el dedo ([**equipo**: Rossignol](https://www.pcgamer.com/the-secret-to-the-signal-from-tlvas-punchy-combat)).
- **Que cambie con la situación:** *Call of Duty: Modern Warfare* (2019) elige sonidos según el lugar, la postura y cuánto hace que se dispara ([**equipo**: Tim Stasica, sonido](https://www.asoundeffect.com/call-of-duty-modern-warfare-sound/)).

## En la mano
- **Vibración:** una señal corta por tiro; en automáticas, más suave y sin fundirse en un zumbido (**deducción**). Las reglas generales, en [Controles y sensación](juegos/controles-y-sensacion.md) › Vibración y gatillos.
- **Gatillo con resistencia** (mando de PlayStation 5): en *Returnal*, a medio recorrido se apunta, se siente un clic y a fondo sale el disparo alternativo; un pulso avisa cuando está listo ([**equipo**: Henri Markus, diseño, y Harvey Scott, sonido](https://blog.playstation.com/2021/05/13/how-housemarque-created-returnals-immersive-dualsense-controller-effects/)).
- **Reservar lo más fuerte** para las armas y amenazas mayores, así queda margen (el mismo equipo).

## Puntería y dispersión
| Qué abre el cono | Caso (**código**) |
|---|---|
| Tirar seguido | *DOOM*: el primero exacto, el resto no; el AK de *Counter-Strike* 1.6 se abre más con cada tiro |
| Moverse, saltar, agacharse | *Counter-Strike* 1.6 (reconstrucción) |
| Elegir más cadencia | *Half-Life*, pistola |
| Que te peguen | *Soldat*: el cursor se agranda un instante en algunas armas |

- **Mostrarlo:** la mira que se abre y se cierra dice lo mismo que el cono. Si el tiro sale del cono dibujado, el juego parece mentir (**deducción**).
- **La retícula tiene que ser de fiar:** «la retícula es reina», dice Derek Mattson en una [charla de Naughty Dog](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf) (**equipo**). En *The Last of Us Part II*, a 30 cuadros lo que se veía llegaba hasta 0,1 s tarde: si el tiro erra pero unos cuadros antes la mira pisaba un blanco, puede contarlo como acierto según cuánto lo pisaba; y un casi (91,84 % en su ejemplo) se redondea a seguro.
- **Ayuda al apuntar,** en [Controles y sensación](juegos/controles-y-sensacion.md).

## El retraso
Del botón al fogonazo suman el mando, el juego, el dibujo y la pantalla; cuánto se nota y cómo medirlo, en [Controles y sensación](juegos/controles-y-sensacion.md) › Del dedo a la pantalla. Propio del tiro:
- El sonido, el fogonazo y la patada responden **en la máquina de quien juega**, aunque el daño lo confirme un servidor ([Jugar con otros](juegos/multijugador.md)).
- En las pruebas de *Battlefield 6* bajaron el tiempo entre apretar y ver la bala ([**oficial**](https://www.ea.com/en-gb/games/battlefield/news/gunplay-and-movement-philosophy)).
- Un arranque a propósito (cargar, girar los cañones) tiene que **contestar al instante** con sonido o movimiento (**deducción**).

## Pesada, liviana, precisa o torpe
La tabla es **deducción** nuestra, apoyada en [la tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf) (peso: cuánto tarda en sacarse, en apuntar y en estar lista, y cuánto patea; balanceo: si el arma guía al girar parece de alguien experto, si va atrás, no).

| Se quiere | Arranque | Cadencia | Patada | Balanceo | Sonido |
|---|---|---|---|---|---|
| **Pesada** | Notorio | Baja | Grande, vuelve lento | Se atrasa y se pasa | Grave, cola larga |
| **Liviana** | Ninguno | Alta | Chica, vuelve ya | Casi nada | Seco y agudo |
| **Precisa** | Corto | Baja o media | Solo hacia arriba | Quieta | Nítido |
| **Torpe** | Irregular | Media | A los lados, con azar | Se mece solo | Con ruidos sueltos |

- **El peso se nota más en lo que rodea al tiro** (sacar, apuntar, volver) que en el tiro (**deducción**).
- **Dar a cada arma un defecto:** la escopeta automática de *Nuclear Throne* tira muy rápido pero con un perdigón menos que la común ([**equipo**](https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel)).
- **El arma cuenta quién la lleva:** en *Striden*, de gente común, las animaciones son menos prolijas y la patada y el balanceo mayores que en un juego de soldados de élite ([tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf), **equipo**).

## Armas que no son de fuego
| Arma | Lo que hace la sensación | Caso |
|---|---|---|
| **Arco** | Tensar, sostener y soltar: el tiempo apretado es la fuerza o la precisión | *The Pathless* (arquería veloz): [soltar antes baja la precisión](https://giantsquidstudios.com/Archery-in-The-Pathless-Timing-Not-Aiming), «acertar es tiempo, no puntería» (**equipo**: Matt Nava) |
| **Flecha en tercera persona** | La curva tiene que coincidir con la mira | *The Last of Us Part II*: sin gravedad los primeros cuadros y con un rastreo del choque algo más grueso ([**equipo**: Mattson](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf)) |
| **Láser o rayo** | No hay bala que esperar: el peso va en luz, zumbido continuo y lo que pasa donde toca | *Tölva*, un haz que barre; en la [tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf), un primer cuadro tan brillante que oscurece el resto |
| **Magia** | Preparación que anuncia, lanzamiento y resto en el aire | **Deducción**; sin fuente de un equipo |
| **Lanzar** (granada, lanza) | Se ve la mano tomar impulso y el arco de vuelo | **Deducción** |

Con proyectiles lentos, se ve el viaje: el peso está en la bala y no en la patada (**deducción**).

## Qué cambia según el juego
| Caso | Qué cambia | De dónde |
|---|---|---|
| **Primera persona** | Todo se juega en manos, arma y cámara; el fogonazo tapa | tesis; [Manos y armas](juegos/manos-y-armas.md) |
| **Tercera persona** | La cámara y el arma no están en el mismo sitio: la mira sale de la cámara, el tiro del personaje; puede haber algo en medio | [**equipo**: Mattson](https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf) |
| **2D y pixel art** | Se exagera con píxeles: bala grande, cámara corrida, un cuadro en blanco en el blanco | *Nuclear Throne*; [Nijman](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games) mostró 30 cambios chicos a un tiroteo soso, como sacudir al revés del tiro |
| **La patada como movimiento** | Disparar para frenar la caída o impulsarse | *Downwell* (2D), botas que disparan ([**equipo**: Ojiro Fumoto](https://www.thumbsticks.com/gdc-2016-ojiro-fumoto-on-polishing-downwells-gun-boots/)) |
| **Naves y desde arriba** | Chorros densos y rápidos, sin sacudir tanto que no se vean las balas enemigas (**deducción**); zonas de acierto generosas | [Guía de la comunidad de *shmups*](https://shmups.wiki/library/Boghog's_bullet_hell_shmup_101) (juegos de naves) |
| **Ritmo del arma** | Que aprender cada cadencia y recarga sea parte del juego | *Enter the Gungeon* sacó la recarga automática ([**equipo**: Dave Crooks](https://www.gamedeveloper.com/design/q-a-the-guns-and-dungeons-of-i-enter-the-gungeon-i-)) |
| **Celular** | Con los pulgares cuesta seguir y disparar: el disparo automático o asistido libera para lo demás | [artículo de diseño](https://www.gamedeveloper.com/game-platforms/ux-deep-dive-painful-reality-of-building-fps-experiences-on-mobile-part-1); blancos y tamaños en [Controles](juegos/controles-y-sensacion.md) |
| **Realidad virtual** | La mano es la de verdad: no se puede imponer la animación de recarga; a dos manos se apunta con la línea entre ambas, con tolerancia | [Ubisoft, *Space Junkies*](https://developers.meta.com/horizon/blog/part-4-vr-fps-design-with-ubisoft-game-director-sebastien-morin/) (**equipo**: Sébastien Morin); [Meta](https://developers.meta.com/vr/blog/be-generous-vr-design-tips-to-reduce-player-frustration/) (**oficial**) |
| **Teclado y ratón contra mando** | La misma patada se controla distinto | *Destiny 2* cambió mucho el retroceso en PC ([prensa, citando al equipo](https://www.pcgamesn.com/destiny-2/destiny-2-no-recoil-pc)) |
| **Miedo** | Disparar no tiene que dar seguridad | abajo |

**Cuando disparar da miedo** (deducción apoyada en dos casos): pocas balas, arma que no responde del todo, apuntar cuesta y el ruido atrae. En *Crow Country* hay que pararse a apuntar, no hay recarga automática (el «clic» en vacío asusta) y la mira se mece al azar, a propósito ([**equipo**: Adam Vian](https://gamedeveloper.com/design/designing-a-clunky-combat-system-on-purpose-in-crow-country)). En *Alien: Isolation* no hay armas pesadas: solo lo que se encuentra, y disparar con ruido complica ([**equipo**: Gary Napper](https://news.xbox.com/en-us/2014/10/07/games-aliens-isolation-interview/)). Torpe no es lo mismo que irresponsivo: el botón contesta igual (**deducción**).

## Juegos comparados
Resumen nuestro (**deducción**) de lo contado y leído arriba.

| Juego | Para que se sienta hace sobre todo | Y cede |
|---|---|---|
| *DOOM* (1993) | Fogonazo que alumbra, primer tiro exacto, ritmo corto | Sin retroceso que corregir |
| *Half-Life* | Patada de vista según el arma, casquillo, sonido que varía | El MP5 tira más lento que el real |
| *Counter-Strike* 1.6 | Retroceso y dispersión que castigan la ráfaga y el correr | Quien no lo aprende falla |
| *Nuclear Throne* | Sonido grave, bala enorme, sacudida, congelar al pegar | Realismo |
| *Returnal* | Gatillo y vibración como información | Solo en un mando que lo tenga |
| *The Last of Us Part II* | La reacción de quien recibe; perdonar el casi | Puntería estricta |
| *Tölva* | Luz, rayos, sonido y eco | Retroceso |
| *Crow Country* | Balanceo y quietud al apuntar | Comodidad |

Sobre *The Last of Us Part II*, Mattson sostiene que la sensación del arma es casi toda reacción al impacto, y que sin ella los efectos solo tapan el problema (**equipo**).

## Qué exagerar y qué no
| Exagerar | Con cuidado | No |
|---|---|---|
| Sonido grave y distinto por arma | Sacudida de cámara | Tapar el blanco con fogonazo o humo |
| Que la bala y el impacto se vean | Congelar el juego (en automáticas, casi nada) | Patada que no se pueda controlar |
| La diferencia entre armas | Retroceso de puntería | Demorar el tiro para que la animación luzca |

(**Deducción**.) Cuánto es demasiado, con estudios, en [Controles y sensación](juegos/controles-y-sensacion.md) › Exagerar. El retroceso visual fuerte de *Call of Duty: Modern Warfare 2* (2022) se criticó porque costaba apuntar; para *Modern Warfare 4* el equipo dice haberlo cuidado: armas potentes que no frustren ([prensa, citando a Joe Cecot](https://www.techradar.com/gaming/consoles-pc/modern-warfare-4-developer-breaks-down-the-most-advanced-weapon-simulation-in-call-of-duty-history-we-want-them-to-feel-like-real-weapons-but-they-shouldnt-feel-frustrating)).

## Que no moleste ni haga daño
- **Destellos:** riesgo si hay más de unos tres por segundo en cerca del 20 % de la pantalla o más; uno cuenta desde un cambio de 10 % de brillo, y los más suaves también pueden fallar si duran ([**oficial**, Xbox 118](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118)). Un fogonazo automático a oscuras es el caso típico (**deducción**): chico y suave, y se prueba.
- **Sacudida, balanceo y desenfoque:** evitarlos o dejar apagarlos; *Halo Infinite* deja graduar la sacudida de 0 a 100 % ([**oficial**, Xbox 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)). El mucho movimiento de cámara marea a algunos ([tesis](https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf)).
- **Ofrecer:** bajar fogonazo y luz, sacudida y vibración; que ningún aviso dependa de uno solo de ellos.
- **Cansa:** el mismo sonido repetido, graves constantes, gatillo duro en ráfagas largas (**deducción**).

## Un orden para ajustar un arma desde cero
**Deducción.** Una sala vacía, un blanco quieto y uno que se mueve; un número por cosa, en un archivo que se cambie jugando.
1. **El papel:** para qué distancia y qué defecto tiene.
2. **Que responda:** clic, tiro y un sonido provisorio en el mismo cuadro.
3. **Cadencia:** pistola 0,15 a 0,3 s; automática 0,08 a 0,15; escopeta 0,7 a 1; francotirador 1 a 4 (el Barrett de *Soldat*, 3,75).
4. **Puntería:** cono del primer tiro 0° a 1° (arma precisa), 3° a 6° (automática), 10° (escopeta); crece 0,3° a 0,5° por tiro y se cierra en 0,3 a 0,4 s. Los conos de 1°, 3°, 6° y 10° son de *Half-Life* y el tiempo se parece al de *Valorant*.
5. **Retroceso de puntería:** de partida 1° a 2° en pistola o automática, 5° en escopeta; decidir quién lo corrige.
6. **Sonido:** golpe grave, mecánica, cola; tres o cuatro variantes.
7. **Lo que se ve:** el arma va atrás y vuelve en unos 0,15 s; fogonazo de 1 o 2 cuadros; casquillo a un costado y adelante; la cámara al final, 0° a 1°.
8. **Mano:** vibración de 50 a 100 ms por tiro; en automáticas, la mitad.
9. **El blanco:** marca, reacción y aviso de acierto (sin esto, nada alcanza).
10. **Segunda arma** muy distinta, y compararlas.
11. **Opciones** para bajar destellos, sacudida y vibración.

## Qué sale mal
| Falla | Cómo se nota | Arreglo (**deducción**) |
|---|---|---|
| Animación más larga que la cadencia | El arma «se traba» o se corta | Animar al tiempo del juego |
| Fogonazo o humo sobre el blanco | No se sabe si pegó | Bajarlos, hacia abajo |
| Todas las armas igual | Se usa una | Cambiar arranque, cadencia y sonido, no solo el daño |
| La mira no dice la verdad | «Le di» | Que el cono dibujado sea el real |
| Cambia con los cuadros por segundo | El retroceso es distinto en otra máquina | Contar en tiempo, no en cuadros |
| Se prueba con el blanco quieto y sin sonido | Gusta solo en la sala | Probar en una pelea |

## Cómo se prueba
- **La IA sola:** que la cadencia sea la misma a 30, 60 y 144 cuadros; que la patada vuelva a cero; que veinte tiros caigan dentro del cono; que el fogonazo no pase de tres destellos grandes por segundo (el [medidor](juegos/impacto-de-balas-y-golpes.md) › 9 lo cuenta en un video); que las opciones apaguen.
- **Filmar** a 60 o más cuadros y contar desde el botón hasta el fogonazo.
- **Solo una persona jugando:** dos versiones con una sola cosa distinta y preguntar «¿cuál pega más?», «¿a cuál le apuntás mejor?», no «¿está bien?».
- Repetirlo media hora: lo que impresiona al principio puede cansar.

## En qué no están de acuerdo
- **Retroceso al azar o fijo** (tesis, arriba); *Battlefield* se movió hacia lo fijo.
- **Qué pesa más:** el sonido (Nijman) o la reacción del blanco (Naughty Dog).
- **Sacudir o deformar:** en la tesis, un efecto que deforma la imagen puede reemplazar a la sacudida; para uno es gusto, no una solución al mareo.
- **Realismo o comodidad:** ver *Call of Duty*, arriba.

## Lo que no se sabe
- No encontramos estudios que midan qué tiempos o grados «se sienten mejor»; los de partida son nuestros.
- Retroceso de armas reales en grados, y tiempos del arma dibujada publicados por estudios: no.
- Los valores de *Half-Life*, *DOOM* y *Soldat* son los de ese programa; *Counter-Strike* 1.6 es una reconstrucción y *Soldat* una continuación abierta.
- Magia y armas arrojadizas sin fuente de un equipo; celular casi sin datos propios del tiro; en realidad virtual, nada de cuánto patear.
- Las cadencias reales son de una sola fuente cada una.

## Temas que faltan
- **Pegar y recibir:** pausa al golpear, reacción del blanco, aviso de daño.
- **Retroceso por juego:** dibujos medidos. Casos: un fusil automático, en táctico y en acción.
- **Miras y retículas:** qué muestran y cuándo. Casos: mira que se abre, punto fijo, sin mira.
- **Arcos y armas de carga:** tiempos de tensado. Casos: un arco, un rayo cargado.
- **Disparar en realidad virtual y en celular:** medidas. Casos: una pistola a dos manos, disparo automático.
- **Magia y habilidades a distancia.** Casos: un hechizo cargado.

## Dónde buscar más
- La tesis sobre la sensación del arma, con 10 desarrolladores: https://www.diva-portal.org/smash/get/diva2:1971715/FULLTEXT01.pdf
- La charla de Naughty Dog sobre armas a distancia, con notas: https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Mattson_Derek_ASecondShot_Notes.pdf
- El tiro de *Nuclear Throne* número por número: https://www.rockpapershotgun.com/interview-jan-willem-nijman-on-nuclear-thrones-feel
