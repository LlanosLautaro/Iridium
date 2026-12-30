# La música que cambia con lo que pasa

**Resumen:** cómo se arma la música que responde al juego en cualquier género: cuándo alcanza una pista fija, qué la hace cambiar y cuántos estados usar, capas, trozos, transiciones, golpes y azar, cuánto tarda cada cambio en juegos leídos en su código, cuánto esperar antes de volver a la calma, qué pedirle a quien compone, el silencio, los diálogos, los casos, cuánta memoria ocupa y un orden para armarla desde cero. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al decidir si la música de un juego tiene que reaccionar, al armar ese sistema o pedirle las piezas a quien compone, y cuando la música cambia a cada rato, se corta, avisa de más o cansa.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. Cada dato dice de dónde sale: **oficial** (quien hace el motor o el aparato), **código** (leído en el programa publicado, o reconstruido por aficionados si se dice), **equipo** (lo contó quien trabajó en el juego), **oficio** (consejo de alguien del oficio), **otro estudio** (alguien que habla de un juego ajeno), **prensa** (una nota que lo cuenta), **deducción** (nuestra) o **cuenta nuestra** (un cálculo). Para qué está la música, cómo pedirla y cómo conseguirla: [La música de un videojuego](juegos/musica.md).

## En corto
- **Una pista fija alcanza** si lo que pasa no cambia mucho mientras suena (**deducción**).
- **Pocos estados:** empezar con dos o tres que se noten jugando (**deducción**).
- **La técnica sale de cuánta prisa hay:** capas para subir y bajar seguido; trozos para cambiar de tema (**deducción**).
- **Entrar rápido y salir lento:** un juego de mundo abierto apaga la calma en 1 segundo al empezar un combate, y apaga el combate en 2 ([Veloren](https://gitlab.com/veloren/veloren/-/blob/master/assets/voxygen/audio/music_transition_manifest.ron), **código**).
- **El silencio es un estado más,** y se programa (**deducción** sobre los juegos de abajo).
- **Se prueba entrando y saliendo muchas veces,** no una (**deducción**).

## Cuándo conviene
A esta música se la llama **adaptativa** o interactiva.

| Si el juego… | Alcanza con | Conviene que cambie |
|---|---|---|
| Tiene escenas cortas y de un solo ánimo | Una pieza en bucle (que se repite sin costura) | No |
| Pasa de la calma al peligro muchas veces | Dos piezas con fundido (una baja mientras sube otra) | Sí, con dos estados |
| Se queda mucho rato en el mismo lugar | Varias piezas y silencios entre ellas | Azar y capas |
| Tiene un momento que sube de a poco (jefe, acertijo) | — | Capas o partes por fase |

Toda la tabla es **deducción**. Cambiar cuesta: más música, más pruebas y más formas de fallar.

## Las palabras
| Palabra | Qué es |
|---|---|
| **Estado** | Una situación del juego que la música distingue: calma, combate |
| **Pulso** y **compás** | Cada golpe que seguís con el pie, y el grupo de golpes (casi siempre 4) |
| **Tempo** (BPM) | Golpes por minuto |
| **Capa** (*stem*) | Un grupo de instrumentos en su propio archivo |
| **Golpe musical** (*stinger*) | Una exclamación corta encima de lo que suena |
| **Cola** | La resonancia que sigue sonando después de la última nota |
| **Frase** | Un tramo que se siente completo, como una oración; suele durar 4 u 8 compases |
| **Motor** / **programa de audio** | Con lo que se arma el juego (Godot, Unity, Unreal) / un añadido solo de sonido (FMOD, Wwise) |

## Qué la hace cambiar
| Señal | Ejemplo | De dónde |
|---|---|---|
| **Enemigos cerca** | *Ocarina of Time* (Zelda, 1998): en los lugares cuya música lo permite, entra a menos de 500 unidades del juego y suena a pleno a menos de 150 | **código** reconstruido ([general.c](https://github.com/zeldaret/oot/blob/main/src/audio/game/general.c), [z_actor.c](https://github.com/zeldaret/oot/blob/main/src/code/z_actor.c)) |
| **Cuánto peligro suman** | *Veloren* (rol de mundo abierto): cada enemigo a menos de 25 unidades suma según su vida máxima; con 4 puntos hay combate | **código** ([music.rs](https://gitlab.com/veloren/veloren/-/blob/master/voxygen/src/audio/music.rs)) |
| **Alguien peleando cerca** | *OpenMW* (motor libre de *Morrowind*, rol): suena la lista de batalla mientras algún personaje cercano está en combate | **código** ([music.lua](https://github.com/OpenMW/openmw/blob/master/files/data-mw/scripts/omw/music/music.lua)) |
| **Lugar** | *Super Mario 64*: sube y baja instrumentos según la zona, la habitación o la altura | **código** reconstruido ([external.c](https://github.com/n64decomp/sm64/blob/master/src/audio/external.c)) |
| **Quieto o caminando** | El campo de *Ocarina of Time* pasa a una versión distinta cuando Link se para | **código** reconstruido (general.c, arriba) |
| **Vida de tu base** | *Mindustry* (defensa de torres): con el núcleo (la base) bajo 85 % elige piezas oscuras | **código** ([SoundControl.java](https://github.com/Anuken/Mindustry/blob/master/core/src/mindustry/audio/SoundControl.java)) |
| **Avance** | *Creaks* (acertijos): la pieza pasa de sección al resolver cada etapa | **equipo** ([su compositor](https://blog.playstation.com/2020/07/22/composing-the-self-generating-soundtrack-for-creaks/)) |
| **Carrera por terminar** | *SuperTuxKart*: al empezar el líder la última vuelta, versión rápida | **código** ([linear_world.cpp](https://github.com/supertuxkart/stk-code/blob/master/src/modes/linear_world.cpp)) |
| **Día y noche** | *Temtem* (criaturas, combate por turnos): anunció versiones nocturnas para la mayoría de sus ciudades y rutas | **equipo** ([diario de su música](https://gamedeveloper.com/audio/inside-the-process-of-creating-the-score-for-temtem-adaptive-music-)) |
| **Decisiones** | *Red Dead Redemption 2* mezcla pistas según lo que hace el protagonista | **equipo** ([director de música](https://www.hollywoodreporter.com/news/red-dead-redemption-2-official-score-launches-digital-platforms-1230363)) |

**Cómo elegir pocos estados (deducción):**
1. Anotar qué hace quien juega en diez minutos.
2. Quedarse con los momentos en que **debería sentirse distinto** sin mirar la pantalla.
3. Juntar los que pedirían la misma música.
4. Poner orden de mando para cuando dos valen a la vez: muerte, jefe, combate, alerta, lugar, calma. *OpenMW* lo hace con un número de prioridad por lista: batalla gana a exploración (**código**).
5. Sumar un estado solo si al probar falta.

*Untitled Goose Game* (comedia de sigilo) usa tres: silencio si el ganso pasea, piano suave si trama algo y piano movido si lo persiguen (**prensa**, [con palabras de su compositor](https://www.gamedeveloper.com/audio/getting-goosey-with-debussy-creating-an-adaptive-score-for-i-untitled-goose-game-i-)).

## Las maneras comparadas
| Manera | Cómo funciona | Conviene cuando (**deducción**) | Cuidado (**deducción**) | Un ejemplo (de dónde) |
|---|---|---|---|---|
| **Capas** (remezcla vertical) | Varios archivos [suenan a la vez y sincronizados](https://docs.godotengine.org/en/stable/classes/class_audiostreamsynchronized.html) (**oficial**, Godot: hasta 32) y se sube o baja cada uno | La intensidad va y viene seguido | Todas tienen que sonar bien en cualquier combinación | *FixFox* (aventura en píxel): cada parte arreglada suma instrumentos (**equipo**, [su compositor](https://www.gamedeveloper.com/game-platforms/7-ways-in-which-i-used-adaptive-music-to-make-fixfox-more-fun)) |
| **Trozos encadenados** (resecuenciado horizontal) | Al cambiar el estado sigue otro trozo | El cambio pide otra melodía u otro ritmo | La demora hasta el próximo corte | *Spyder* (sigilo y acertijos): más de 30 trozos por nivel, en orden al azar (**equipo**, [Winifred Phillips](https://www.gamedeveloper.com/audio/horizontal-resequencing-and-dynamic-transitions-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-)) |
| **Transiciones escritas** | Un trozo puente entre dos partes; [Godot lo pone como «relleno»](https://docs.godotengine.org/en/stable/classes/class_audiostreaminteractive.html) (**oficial**) | Un salto directo suena a tijera | Uno por cada par que lo pida | *Temtem*: cada punto de entrada trae su mini introducción (**equipo**) |
| **Golpes sueltos** | Una exclamación encima, sin parar nada | Marcar un instante | Seguidos, cansan | *SuperTuxKart*: un aviso de última vuelta encima de la pista, que baja a la mitad (**código**, [linear_world.cpp](https://github.com/supertuxkart/stk-code/blob/master/src/modes/linear_world.cpp)) |
| **Variar al azar** | El programa elige qué pieza o frase sigue, y cuánto callar | Se repite mucho | Que no salga dos veces seguidas la misma | *Creaks*: una capa nueva cada 40 segundos, entre tres alturas, silencio y un adorno (**equipo**) |
| **Generar por reglas** | El programa arma la música con piezas chicas (notas, acordes, golpes) | La música es parte del juego | Lo más difícil de dirigir y probar | En una pieza de *Creaks*, 15 acordes en orden al azar, con patrones y melodías (**equipo**) |

Se combinan: *Red Dead Redemption 2* suma capas y pasa entre ellas (**equipo**); *Mindustry* solo elige la pieza siguiente y le alcanza (**código**).

**Azar sin repetir.** *OpenMW* baraja la lista y la recorre entera antes de volver a barajar (**código**). *Shattered Pixel Dungeon* (mazmorra por turnos, en celular y PC) hace sonar en cada vuelta las tres piezas de su primer tramo, y algunas repiten con una chance de 25 o 50 % ([SewerLevel.java](https://github.com/00-Evan/shattered-pixel-dungeon/blob/master/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/levels/SewerLevel.java), **código**).

## Pasar de una a otra
| Cuándo salta | Cómo se oye | Para qué (**deducción**) |
|---|---|---|
| **Ya** | Corte o fundido corto | Susto, muerte, pausa |
| **Próximo pulso** | Casi inmediato, en ritmo | Golpes musicales |
| **Próximo compás** | Ordenado | Entrar en combate |
| **Final de la pieza o frase** | No se nota | Volver a la calma, cambiar de lugar |
| **Fundido cruzado** | Las dos a la vez un momento | Piezas sin ritmo marcado |
| **Con cola** | La anterior resuena mientras arranca la otra | Piano, cuerdas, ambientes |

Godot trae [ya, próximo pulso, próximo compás y al final](https://docs.godotengine.org/en/stable/classes/class_audiostreaminteractive.html), con fundidos medidos en pulsos (**oficial**). La frase se marca a mano.

Cuánto se espera, en 4 por 4 (**cuenta nuestra:** 60 ÷ BPM por pulso):

| Tempo | Un pulso | Un compás | Ocho compases |
|---|---|---|---|
| 60 (lento) | 1 s | 4 s | 32 s |
| 120 (vivo) | 0,5 s | 2 s | 16 s |
| 160 (acción) | 0,4 s | 1,5 s | 12 s |

Esperar el compás en una pieza lenta puede llegar tarde: ahí, golpe suelto ya y cambio después (**deducción**).

**El reloj.** Pedir «sonar ahora» desde el juego no es puntual: Unreal calcula [hasta 43 milisegundos de demora](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-quartz-in-unreal-engine) con su ejemplo de memoria de audio, y 56 en el peor caso, y ofrece Quartz para agendar en pulsos (**oficial**). En Unity se [agenda con 100 a 200 milisegundos de anticipación](https://docs.unity3d.com/ScriptReference/AudioSource.PlayScheduled.html) sobre el reloj de audio (**oficial**).

**Volver a la calma** (**deducción**, salvo lo marcado):
- No volver apenas cae el último enemigo: si la música se calma antes de que quien juega sepa que está a salvo, la tensión [se va de forma rara](https://www.gamasutra.com/audio/composer-interview-gdc-showcase-game-music-q-a) (**oficio**: lo planteó un participante en una charla de la compositora Winifred Phillips).
- Phillips propone tres remedios: que combate y calma compartan motivos (ideas musicales cortas que se reconocen) e instrumentos, que la de calma sea bastante neutra y que haya una transición escrita, como un golpe corto al entrar en combate (**oficio**).
- Poner una **espera mínima** entre cambios y una **salida más larga** que la entrada.
- La misma idea, fuera del combate: en el campo de *Ocarina of Time*, si Link venía caminando más de 1 segundo, tiene que estar quieto 1,5 segundos para que cambie (**código** reconstruido; 30 y 20 cuadros a 20 por segundo, **cuenta nuestra**).

## Juegos comparados
| Juego (género) | Qué cambia | Cuánto tarda el cambio | Qué espera antes de cambiar o volver | De dónde |
|---|---|---|---|---|
| *Ocarina of Time* (acción y aventura) | El volumen de la música de enemigo, según la distancia; la principal baja lo mismo | Rampa de 10 pasos del motor de audio, sin convertir a segundos | Nada por tiempo: manda la distancia | **código** reconstruido (general.c) |
| *Super Mario 64* (plataformas 3D) | Qué instrumentos suenan de la misma pieza, según dónde estás | Rampas de 10, 100 o 200 pasos del motor de audio, sin convertir | Nada: manda la posición | **código** reconstruido (external.c) |
| *OpenMW* (rol) | Lista de exploración o de batalla | La que sale se funde en 1 s ([valor por defecto](https://github.com/OpenMW/openmw/blob/master/files/lua_api/openmw/ambient.lua)) | El guion no pone ninguna espera | **código** (music.lua) |
| *Veloren* (rol de mundo abierto) | Pieza de exploración o de combate | La que sale: 1 s hacia combate, 2 s hacia la calma ¹ | 5 s entre un cambio y el siguiente | **código** ([manifiesto](https://gitlab.com/veloren/veloren/-/blob/master/assets/voxygen/audio/music_transition_manifest.ron), music.rs) |
| *SuperTuxKart* (carreras) | Versión normal o rápida de la pista, en las que la tienen | Fundido cruzado de 1,5 s | No vuelve: dura hasta el final | **código** ([music_information.cpp](https://github.com/supertuxkart/stk-code/blob/master/src/audio/music_information.cpp)) |
| *Shattered Pixel Dungeon* (por turnos) | Silencio al llegar al piso del primer jefe, su pieza al cerrarse la sala | Al vencerlo, se apaga en 5 s | Espera a que empiece la pelea | **código** ([SewerBossLevel.java](https://github.com/00-Evan/shattered-pixel-dungeon/blob/master/core/src/main/java/com/shatteredpixel/shatteredpixeldungeon/levels/SewerBossLevel.java)) |
| *Mindustry* (defensa de torres) | Grupo de piezas: ambiente, oscuras o de jefe | Espera a que termine la que suena: las que elige solo no la cortan | Al menos 3 min entre una elegida al azar y la siguiente; tras una oleada, 8 a 15 s (sin jefe, suena el 46 % de las veces) | **código** (SoundControl.java) |

Los datos son de la versión leída el 2026-12-30. ¹ El archivo de tiempos de *Veloren* declara además entradas de 0,5 y 5 s, pero en [el código que las aplica](https://gitlab.com/veloren/veloren/-/blob/master/voxygen/src/audio/mod.rs) la entrada parece leerse de otra fila: no la damos. Casi ninguno espera un tiempo antes de volver a la calma.

## Los casos
| Caso | Qué hacer (**deducción**) | Lo que hicieron otros (de dónde) |
|---|---|---|
| **Explorar y combatir** | Dos estados con motivos en común; entrar rápido, salir lento | *Ocarina of Time*, *OpenMW* y *Veloren*, arriba (**código**) |
| **Jefe por fases** | Una parte por fase y otra para el final | *Ori and the Will of the Wisps*, jefe araña: entrada, fase 1, persecución de unos 40 s y una versión más esperanzada con el tema del héroe ([Gareth Coker](https://gamedeveloper.com/audio/behind-the-music-crafting-the-score-for-ori-and-the-will-of-the-wisps---part-1), **equipo**) |
| **Sigilo** | Escalones: tranquilo, sospecha, alerta, búsqueda | *Metal Gear Solid 2* solía empezar por la música de alerta y le quitaba capas y velocidad para los estados bajos (**prensa**, [con palabras de Norihiko Hibino](https://gamasutra.com/audio/creating-the-iconic-soundtrack-for-metal-gear-solid-2-sons-of-liberty)) |
| **Terror** | Mucho silencio; capas por cercanía; el combate aparte | *Alien: Isolation*: al escabullirte se suman capas cuanto más cerca de morir; al explorar, mucho silencio y notas sueltas ([The Flight](https://www.denofgeek.com/games/the-flight-interview-alien-isolation-composing-for-video-games/), **equipo**). En *Dead Space*, puntos fijos del mapa subían la tensión al acercarte (**otro estudio**, [en una nota](https://www.pcgamer.com/the-audio-of-alien-isolation/)) |
| **Mundo abierto** | Piezas por región, silencios entre ellas y capas para lo que pasa | *Veloren* calla 2 a 3 minutos en un pueblo, 2 a 4 en el campo, 20 a 40 s en cuevas y 10 a 20 en mazmorras (**código**; ajustable). Coker prefirió piezas fijas de 3 a 5 minutos, con variantes por zona, antes que capas mezcladas en el momento (**equipo**) |
| **Menú y pausa** | Seguir con la misma pieza apagada (menos volumen o sin agudos) | *FixFox*: tres versiones de la canción a la vez; cada submenú deja oír una (**equipo**). En Unity se hace con [fotos de la mezcla](https://docs.unity3d.com/Manual/AudioMixerSpecifics.html) a las que se pasa (**oficial**) |
| **Rompecabezas** | Una capa por paso resuelto, sin ritmo que apure | *GNOG* suma una capa en cada paso (**equipo**, [sus autores](https://blog.playstation.com/?p=190708)). *Creaks* guarda el ritmo casi solo para festejar el nivel (**equipo**) |
| **Granja y juegos tranquilos** | Cambiar por hora, estación y lugar, sin estados de urgencia | No encontramos un equipo de granja que lo cuente. Lo más cercano: las versiones de noche de *Temtem* (**equipo**) |
| **Carreras** | Un solo cambio claro cerca del final | *SuperTuxKart*, arriba (**código**) |
| **Por turnos** | No depende de reflejos: cambiar por fase o por peligro | El compositor de *Into the Breach* probó música quieta y el equipo la descartó: quedó [más enérgica](https://www.pcgamer.com/how-i-made-into-the-breachs-soundtrack/) (**equipo**) |
| **Ritmo** | La música manda: el juego sigue su reloj, no al revés | Ver [La música](juegos/musica.md) › Juegos de ritmo |

## Qué pedirle a quien compone
| Pedir | Por qué |
|---|---|
| **Un mismo tempo y tono** para lo que se mezcla (el tono es el juego de notas) | El primer *Red Dead Redemption* tenía cinco pistas, todas obligadas a eso; el segundo usó 11 sin esa obligación, con más trabajo para que no se notara (**equipo**) |
| **Largos iguales en compases,** y la cola aparte o incluida | En *Goose Game* los trozos duran distinto en segundos, por su resonancia, y lo mismo en compases (**prensa**) |
| **Capas en archivos separados,** y cuáles suenan juntas | Sin eso no hay remezcla (**deducción**) |
| **Puntos de corte** marcados (cada cuántos compases se puede salir) | De ahí sale la demora de la tabla de tempos (**deducción**) |
| **Versiones por intensidad** de una misma pieza | *Goose Game* tiene dos de cada preludio de Debussy: suave y normal (**prensa**) |
| **Temas que se puedan superponer,** compuestos juntos | *FixFox* suena dos temas de bandos a la vez y se escribieron a la par (**equipo**) |
| **Entradas, puentes y finales** | Para no cortar a tijera (**deducción**) |

Entregar además tempo, compás y tono anotados, y archivos sin comprimir (**deducción**; formatos en [La música](juegos/musica.md)).

## El silencio
- *Untitled Goose Game* lo usa como estado de reposo (**prensa**); *Alien: Isolation*, al explorar (**equipo**).
- *Shattered Pixel Dungeon* calla antes del jefe (**código**): la pieza que entra después pesa más (**deducción**).
- Programarlo: cuánto dura, con un mínimo y un máximo, y qué puede romperlo (**deducción**).
- Sin música tiene que quedar ambiente, o parece roto ([El sonido](juegos/sonido.md); **deducción**).

## Diálogos y efectos
- **Bajar la música sola cuando alguien habla** (*ducking*): Godot lo hace con [un compresor que escucha el canal de voces](https://docs.godotengine.org/en/stable/classes/class_audioeffectcompressor.html) (**oficial**).
- *SuperTuxKart* la baja a la mitad mientras suena el aviso de última vuelta (**código**, linear_world.cpp).
- *Ori* casi no usa percusión al explorar: sus efectos ya son percusivos y hacen de batería (**equipo**). Coker sostiene que los efectos a veces avisan el combate mejor que la música.
- En *Alien: Isolation*, con el bicho cerca, lo que [retrocede es el ambiente](https://www.pcgamer.com/the-audio-of-alien-isolation/) (**prensa**).
- Lo que la música avisa, también por otro canal ([La música](juegos/musica.md) › Accesibilidad).

## Chicos, celular y realidad virtual (deducción, salvo lo marcado)
- **2D y juegos chicos:** la misma lógica. *FixFox* muestra que en píxel la música cuenta lo que el dibujo no alcanza, como que vas montado en una máquina (**equipo**).
- **Celular:** menos capas y archivos más livianos; que el juego se entienda sin sonido; al volver de una llamada, seguir donde iba.
- **Realidad virtual:** la música en estéreo común [queda pegada a la cabeza](https://developers.meta.com/horizon/design/immersive_sound/); Meta aconseja mezclarla en un formato que gire (*ambisonics*) o cuidar cómo pesa sobre los sonidos del lugar (**oficial**).

## Una persona sola (deducción)
| Con qué música | Qué se puede hacer |
|---|---|
| **Piezas enteras** compradas o gratis | Dos estados con fundido, silencios, azar sin repetir, bajar al hablar |
| **Paquetes con capas** o con versiones de intensidad | Capas; revisar que tempo y tono coincidan |
| **Dos piezas sin relación** | Nada de superponerlas: fundido corto o un silencio en medio |
| **Propia** | Todo, al precio del tiempo |

Antes de comprar: que la licencia deje cortar, hacer bucles y mezclar capas (ver [La música](juegos/musica.md) › Conseguirla).

## Cuánta memoria ocupa
- Sin comprimir, en estéreo de calidad de disco, un minuto son unos **10 MB** (**cuenta nuestra**). Cuatro capas de 2 minutos: unos 85 MB; dos estados así, el doble.
- En Unity, descomprimir al cargar un Vorbis (el formato de los `.ogg`) [usa unas diez veces más memoria](https://docs.unity3d.com/Manual/class-AudioClip.html) que dejarlo comprimido, y no lo aconseja para archivos grandes. Leer de a poco del disco (*streaming*) pide unos 200 KB fijos por archivo más lo que va leyendo (**oficial**). Para la música, eso último (**deducción**).
- Cada capa que suena es otro archivo que se lee y decodifica, aunque esté en volumen cero (**deducción**): en aparatos flojos, probarlo.

## Armarla desde cero (deducción)
1. Jugar el [borrador jugable](juegos/borrador-jugable.md) sin música y anotar dónde falta.
2. Elegir **dos estados**: calma y peligro.
3. Conseguir dos piezas, o una con dos capas. En las primeras pruebas sirve música prestada que no se publica.
4. Elegir la señal: «hay un enemigo que me vio, a menos de tanta distancia».
5. Entrar con fundido de medio a un segundo; salir con uno de dos a cinco.
6. Exigir **unos segundos sin peligro** antes de salir y una espera mínima entre cambios (5 s, como *Veloren*, es un punto de partida).
7. Sumar muerte y jefe; después, un golpe musical.
8. Mostrar en pantalla, solo al probar, qué estado manda y por qué.
9. Recién ahí pedir la música definitiva, con la tabla de arriba.

## Qué sale mal y cómo saber si anda
| Falla | Señal al jugar | Arreglo (**deducción**) |
|---|---|---|
| Cambia a cada rato | Entra y sale en el borde de la distancia | Distancia de salida mayor que la de entrada; espera mínima |
| Avisa de más | La música delata a un enemigo que no se ve | Entrar cuando él te detecta, o más suave |
| Corta | Se oye la tijera | Cortar en compás, cola, puente |
| Vuelve a la calma antes de tiempo | Alivio con el peligro cerca | Esperar; calma neutra |
| Cansa al reintentar | La misma entrada en cada muerte | Variar o no reiniciar; el compositor de *Creaks* lo resolvió con azar (**equipo**) |
| No se apaga | Música de combate sin enemigos | Que cada estado tenga cómo salir, también al morir o cambiar de nivel |

Para probar (**deducción**): entrar y salir de peligro diez veces seguidas; morir en medio de una transición; pausar; dos estados a la vez; dejar el juego quieto media hora; y que alguien juegue sin saber qué la dispara y lo cuente. La IA puede comprobar que cada señal dispare su estado; si emociona lo dice una persona.

## En qué no están de acuerdo
- **¿Se tiene que notar el cambio?** En *Red Dead Redemption 2* querían que no se entendiera qué lo disparaba (**equipo**). En una canción de un nivel de *Sackboy*, el avance por las partes de la canción premia al jugador, que las va descubriendo (**equipo**, [Phillips](https://www.gamedeveloper.com/audio/horizontal-resequencing-and-dynamic-transitions-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-)). Son metas distintas.
- **¿Capas al vuelo o piezas fijas?** *Red Dead* mezcla 11 pistas; Coker prefirió piezas cerradas, donde controla todo el desarrollo (**equipo**).
- **¿Todo combate lleva música de combate?** Coker la reserva para los obligatorios (**equipo**); *Veloren* la pone por enemigos cerca (**código**).

## Lo que no se sabe
- Ningún equipo publicó cuántos segundos esperar para volver a la calma, ni midió cuál funciona mejor.
- No se pudo leer la documentación de Wwise ni la de FMOD (el sitio rechaza o no carga sin navegador): sus reglas de transición no están acá.
- Los juegos leídos en su código son libres o reconstruidos: faltan superproducciones actuales medidas.
- Nada de un equipo de celular ni de realidad virtual que cuente su sistema; casi nada de granja, deportes o pelea.
- Casi cada dato de un juego tiene una sola fuente.

## Temas que faltan
- **Componer para que se pueda cortar:** capas, puentes y colas, escuchados; caso: una pieza en tres intensidades.
- **Los programas de audio:** FMOD, Wwise y lo del motor; caso: el mismo sistema en cada uno.
- **Música generada:** reglas, azar y límites; caso: un generador chico.
- **Diegética que cambia:** radios y músicos del mundo; caso: la taberna que se oye distinta al entrar.

## Dónde buscar más
- La serie de Winifred Phillips sobre capas, trozos y transiciones: https://www.gamedeveloper.com/audio/horizontal-resequencing-and-dynamic-transitions-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-
- Las transiciones que trae un motor libre: https://docs.godotengine.org/en/stable/classes/class_audiostreaminteractive.html
