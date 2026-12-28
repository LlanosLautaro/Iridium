# Sonidos que suenan de verdad: capas, espacio, mezcla y cómo elegirlos

**Resumen:** que un disparo, un paso, un golpe o una puerta suenen de verdad: sus capas, no repetirse, el eco de cada lugar, las paredes y la distancia, la mezcla, qué trae Unreal 5 y qué cambia en Godot, paquetes gratis revisados por dentro, y un medidor (`juegos/sonidos-realistas/medir.py`) que encuentra sonidos rotos y arma la página para que el usuario elija de oído. Al hacer los sonidos y cuando suenan falsos o repetidos. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al hacer o cambiar los sonidos de un juego en primera persona (disparos, pasos, golpes, puertas, ropa), cuando suenan falsos o repetidos, y al decidir cómo suenan los lugares y la mezcla.
**Fuente:** propia, una investigación (T-370), con el enlace de cada dato al lado, en nuestras palabras; los paquetes gratis, bajados y medidos. Nadie juzgó de oído el resultado
**Revisada:** 2026-12-27

El clima, el peligro que avisa y el cuerpo del jugador están en `juegos/sonido-y-tension.md`; esto es cómo se logra que cada sonido convenza. Lo que se ve al pegar un tiro o un golpe, en `juegos/impacto-de-balas-y-golpes.md`.

## En corto
1. **Un sonido creíble son varios juntos:** el golpe, el peso, la pieza que se mueve y el lugar. Si falta uno se nota, aunque no se sepa cuál.
2. **El lugar va aparte del sonido.** El mismo disparo suena distinto en un bosque y en un cuarto; si el eco viene pegado, queda mal en todos los demás lugares.
3. **Nunca dos veces la misma toma seguida.** Es lo primero que delata a un juego.
4. **La distancia no es solo bajar el volumen:** se pierden los agudos, llega más eco que golpe y llega tarde.
5. **La mezcla decide qué se calla.** Si todo suena fuerte, nada suena fuerte.
6. **La IA mide y el usuario elige.** Se mide lo que se puede medir y se le dan dos o tres muestras al mismo volumen, en una página para tocar.

**Cuánto confiar en cada regla:** **[O]** documentación oficial, leída · **[P]** alguien del oficio, leído · **[M]** medido para esta guía · **[B]** solo el resumen del buscador, sin abrir la página · **[D]** deducción de esta guía, sin fuente: un punto de partida para probar.

## El orden
1. Elegir **un** sonido que se oiga todo el tiempo (los pasos) y **uno** que importe (el disparo o el golpe). Con esos dos se aprende el resto.
2. Juntar tomas y medirlas (› Medir sin oír). Descartar las rotas antes de armar nada.
3. Armar las capas y dos o tres versiones. Que el usuario elija de oído.
4. Meter la elegida en el juego, con sus variaciones, y recién ahí el espacio: adentro, afuera, lejos, detrás de una pared.
5. Mezclar con todo sonando a la vez, no de a uno.
6. Grabar una partida, medirla y que el usuario la escuche con sus auriculares.

## 1. Las capas
Un disparo se parte en golpe inicial, cuerpo, mecanismo y cola, y a veces un refuerzo grave [[P]](https://www.liortega.com/post/first-person-shooter-gun-sound-design). Lo demás se puede pensar igual [D]:

| Sonido | Golpe (lo que corta) | Cuerpo (el peso) | Lo que se mueve | El lugar |
|---|---|---|---|---|
| **Disparo** | el chasquido, muy corto | el estampido grave | cerrojo, casquillo, el arma en las manos | la cola: bosque, cuarto, campo |
| **Paso** | el talón | la suela contra el piso | piedritas, hojas, la tabla que cede | poco eco, más en un cuarto vacío |
| **Golpe** | el contacto | lo que recibe: madera, chapa, cuerpo | astillas, lo que cae después | el del lugar |
| **Puerta** | el pestillo | la hoja contra el marco | bisagra, picaporte flojo | el cuarto que se abre |
| **Ropa y equipo** | casi nada | el roce de la tela | correas, metal, mochila | ninguno: está pegado al oído |

- **Cuando suena débil, falta una capa o dos se pelean.** Sin golpe queda apagado; sin cuerpo, de juguete; sin mecanismo, un «bum» cualquiera [[P]](https://violetrecording.com/how-to-design-weapon-sounds/).
- **Mover una capa unos milisegundos cambia el tamaño que se siente.** El mecanismo puede ir un instante antes del tiro, y la cola entra de a poco para dejarle lugar al golpe [[P]](https://www.liortega.com/post/first-person-shooter-gun-sound-design).
- **El refuerzo grave, corto.** Si dura, en una ráfaga se junta un tiro con otro y ensucia todo [[P]](https://violetrecording.com/how-to-design-weapon-sounds/).
- **En los pasos manda el piso, y la ropa va por separado.** Así la misma ropa sirve para todos los pisos y se nota cuando el jugador corre, se agacha o carga peso [D].
- **Un paso se dispara cuando el pie toca,** desde la animación, no con un reloj. Si el juego mezcla varias animaciones a la vez eso se complica: a Naughty Dog lo obligó a rehacer su sistema [[P]](https://asoundeffect.com/the-last-of-us-part-ii-sound/).
- **El arma propia, con todas las capas; la ajena, con menos:** alcanza con cerca y lejos. Se entiende mejor de dónde viene y deja lugar a la propia [[P]](https://splice.com/blog/design-weapon-sound-video-games/).

**Qué es un disparo real:** el estallido dura menos de 3 milésimas; lo demás es el lugar que contesta. Si la bala va más rápido que el sonido, quien está adelante oye primero su chasquido y después el tiro; quien está detrás del arma, no [[O]](https://nios.montana.edu/rmaher/publications/maher_ieeesafe_0407_109-113.pdf). En una biblioteca grabada al aire libre, muchos tiros bajan 20 dB en unos 30 milésimas y tardan entre medio segundo y más de tres en apagarse del todo [M].

## 2. Que no se repita
- **Entre tres y cinco tomas distintas** alcanzan para engañar al oído en una caminata, y conviene grabar diez [[P]](https://www.izotope.com/en/learn/how-to-record-foley-at-home). The Last of Us Part II usó entre 8 y 15 por movimiento y piso [[P]](https://asoundeffect.com/the-last-of-us-part-ii-sound/). Para empezar: 5 por piso, y más en el que más se pisa [D].
- **Al azar, pero nunca la misma dos veces seguidas.** Los dos motores ya lo traen (› Unreal 5 y › Godot).
- **Variar un poco el tono y el volumen:** un semitono y 2 dB para cada lado como mucho; más, y parece otra persona u otra arma [D].
- **Variar las capas por separado** rinde más que sumar tomas: con 4 golpes, 4 cuerpos y 4 mecanismos salen 64 pasos distintos [D].
- **Las tomas de un grupo, parejas entre sí.** Una más fuerte o más aguda se reconoce cada vez que vuelve: se saca.
- **Lo que suena siempre, sin una marca que se reconozca.** Un pájaro o un crujido en un viento de 20 segundos se nota a la tercera vuelta: esos van sueltos, al azar, encima de un fondo liso [D].

## 3. El espacio
**La cola depende de dónde está el jugador** [D para los tiempos; que cambie según el lugar, [[P]](https://splice.com/blog/design-weapon-sound-video-games/)]:

| Lugar | Cómo contesta | Para empezar |
|---|---|---|
| Cuarto chico con muebles | rápido y apagado | 0,3 a 0,5 s |
| Casa vacía, galpón | se nota el hueco, con brillo | 0,8 a 2 s |
| Sótano, túnel | largo y grave | 1,5 a 3 s |
| Bosque | difuso, sin un eco claro; los troncos lo reparten | 1 a 2 s, sin agudos |
| Campo con cerros | casi seco, y un eco suelto que vuelve tarde | el eco, según la distancia |

- **El eco de un cerro tarda ida y vuelta:** a 340 metros vuelve a los dos segundos. Hunt: Showdown tiene un sistema solo para eso, y solo en disparos y explosiones [[P]](https://devtrackers.gg/hunt-showdown/p/58a1f340-dev-insight-audio-design-recap-what-s-new-in-update-2-4).
- **El sonido anda a unos 343 metros por segundo:** un tiro a 100 metros llega 0,3 segundos después del fogonazo, y a 300, casi uno. Se ve primero y se oye después; es barato de hacer y convence mucho [D].
- **Lejos:** menos golpe, menos agudos, más cola. Se hace con dos grabaciones, una de cerca y una de lejos, que se cruzan según la distancia [[P]](https://violetrecording.com/how-to-design-weapon-sounds/).
- **Una pared tapa según de qué es.** Hunt tira una línea entre el sonido y el oído, mira qué hay en el medio y filtra según el material: la piedra más que la madera o la tela [[P]](https://devtrackers.gg/hunt-showdown/p/58a1f340-dev-insight-audio-design-recap-what-s-new-in-update-2-4). Primero se van los agudos; bajar solo el volumen suena a lejos, no a detrás [D].
- **El error de tirar una sola línea:** al pasar un poste, el sonido se corta y vuelve. Se arregla con un cambio gradual (un cuarto de segundo) y sacando de la cuenta lo angosto [D]. Y una puerta abierta al costado no se tiene en cuenta: el sonido no «dobla» solo.
- **Adentro y afuera son dos mundos,** con un cruce corto al pasar la puerta. Lo de adentro pierde el viento pero gana lo chico: la madera, la gota, la propia ropa.
- **Arriba y abajo se confunden.** Hunt hace distintos los pasos: de arriba, cercanos y graves; de abajo, huecos y secos [[P]](https://devtrackers.gg/hunt-showdown/p/58a1f340-dev-insight-audio-design-recap-what-s-new-in-update-2-4).

## 4. La mezcla
- **Primero la lista de lo que importa,** acordada con el usuario: el peligro, lo que el jugador hace, la gente que habla, el ambiente, la música. Cuando algo de arriba suena, lo de abajo baja.
- **La idea que más rinde: una ventana que se mueve.** En Battlefield: Bad Company cada sonido lleva anotado cuán fuerte es de verdad. Al sonar uno muy fuerte la ventana sube, y lo que queda por debajo no se toca. El tiro parece enorme porque todo lo demás desaparece un instante, no porque suene más fuerte, y de paso hay menos sonidos que procesar [[P]](https://www.slideshare.net/slideshow/adaptive-mixing-in-frostbite/3128152).
- **El silencio es parte del volumen.** En Hunt lo fuerte se destaca porque hay lugar entre lo callado y lo fuerte, y no oír nada da más tensión que un tiroteo [[P]](https://blog.playstation.com/?p=221483).
- **Volumen general:** en consola se usa unos −24 LUFS, con 2 de margen, y −18 en portátiles [[O]](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2434-2018-PDF-E.pdf); el pico, hasta −1 dB [B]. Se mide sobre un rato largo de partida normal, no sobre un tiroteo [D]. (LUFS es el volumen como lo percibe el oído: más cerca de cero, más fuerte.)
- **Dejar aire.** Un sonido ya aplastado contra el tope no tiene adónde crecer cuando suenan tres juntos [[P]](https://violetrecording.com/how-to-design-weapon-sounds/). Los sueltos se guardan con el pico por debajo de −3 dB, y al final de todo va un limitador [D].
- **El ambiente se baja más de lo que parece.** Hunt tuvo que bajar dos veces sus sonidos de ambiente porque tapaban lo importante [[P]](https://devtrackers.gg/hunt-showdown/p/58a1f340-dev-insight-audio-design-recap-what-s-new-in-update-2-4).
- **En las opciones:** un volumen para cada cosa (efectos, ambiente, voces, música) y pasar todo a mono, para quien oye de un solo lado [[O]](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105). Suma una opción de «noche», con menos distancia entre lo callado y lo fuerte [D].
- **Un tiro no puede lastimar.** El oído del jugador es de verdad: el realismo se logra bajando lo demás.

## 5. Unreal 5
Lo que ya trae (documentación de la 5.9):

| Para | Se usa | A tener en cuenta |
|---|---|---|
| Capas y variaciones | **MetaSounds**: un armado por tipo de sonido, y cada arma o piso como una variante que lo hereda [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/metasounds-the-next-generation-sound-sources-in-unreal-engine) | se corrige uno y cambian todos |
| Distancia, agudos que se pierden, cuánto eco | **Sound Attenuation** [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/sound-attenuation-in-unreal-engine) | la caída de fábrica es pareja; para lo puntual conviene la logarítmica o la natural |
| Paredes | **Enable Occlusion**, ahí mismo: tira una línea, filtra agudos y baja volumen | es sí o no, igual para todo material; el tiempo de cambio se ajusta. Por material hay que programarlo o usar un complemento |
| Adentro y afuera | **Audio Gameplay Volumes**: eco, filtro y volumen por zona [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-gameplay-volumes-overview) | figura como beta; los Audio Volumes de antes siguen |
| El eco de un lugar real | **Convolution Reverb**, con una grabación del lugar [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/convolution-reverb-in-unreal-engine) | cuesta más cuanto más larga: una o dos a la vez, nunca una por sonido [D] |
| Bajar lo demás | **Submixes** y **Audio Modulation** | la ventana de la sección 4 no viene hecha: se imita |
| Que no suenen cien a la vez | **Sound Concurrency** [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/sound-concurrency-reference-guide) | un límite por grupo (pasos, casquillos), y al llegar se corta el más lejano o el menos importante |
| Ver qué pasa | **Audio Insights**, con medidor de volumen [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-insights-in-unreal-engine), y la orden `au.3dVisualize.Enabled 1` [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-console-commands-in-unreal-engine) | sirve a una IA: dice qué suena, dónde y cuán tapado |

- **Qué le cuesta a la PC:** lo más caro es cuántos sonidos se leen y procesan a la vez, y por eso hay un tope; la línea para las paredes, según Epic, casi nada [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-engine-overview-in-unreal-engine). Todo esto es trabajo del procesador, no de la placa de video. Epic no da números: se mide en la PC del usuario, con el peor tiroteo.
- **Eco calculado con la forma real del lugar:** Steam Audio, gratis. Calcular rebotes en vivo exige mucho al procesador; se puede dejar calculado de antes para lo que no se mueve [[O]](https://valvesoftware.github.io/steam-audio/doc/unreal/guide.html). Es para después de tener lo simple andando.
- Los sonidos con posición, en **mono**: los de 4 canales o más no se ubican en el espacio [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-engine-overview-in-unreal-engine), y uno estéreo ya trae su propio lugar grabado.

## 6. Godot: qué cambia
- **Variaciones:** `AudioStreamRandomizer`, con tono y volumen al azar; de fábrica evita repetir la última [[O]](https://docs.godotengine.org/en/stable/classes/class_audiostreamrandomizer.html).
- **Distancia:** `AudioStreamPlayer3D` ya filtra los agudos de lo lejano [[O]](https://docs.godotengine.org/en/stable/classes/class_audiostreamplayer3d.html).
- **Lugares:** un `Area3D` por cuarto manda el sonido a un canal con su eco [[O]](https://docs.godotengine.org/en/stable/tutorials/audio/audio_streams.html).
- **Paredes: no viene.** Se tira la línea con un `RayCast3D` y se mueve el filtro del sonido. Hay complementos libres que suman paredes, eco y demora: [SpatialAudio3D](https://www.godotengine.org/asset-library/asset/3444) y [Nexus Resonance](https://godotengine.org/asset-library/asset/4831), con Steam Audio (se leyó su ficha, no se probaron). El más nombrado, godot-steam-audio, quedó archivado el 2026-10-07: no empezar con ese [[P]](https://github.com/stechyo/godot-steam-audio).
- **Mezcla:** canales con compresor, que pueden bajar unos cuando suena otro [[O]](https://docs.godotengine.org/en/stable/tutorials/audio/audio_effects.html).

## 7. Sonidos gratis, revisados por dentro
Bajados y medidos el 2026-12-27 con el medidor de esta guía. **Todos CC0:** se pueden publicar y vender sin nombrar a nadie.

| Paquete | Qué trae de verdad | Qué hay que hacerle |
|---|---|---|
| [Free Firearm Sound Library](https://opengameart.org/content/the-free-firearm-sound-library) (194 MB) | 56 grabaciones de 22 carpetas de armas reales, a 96 kHz, de cerca y a media distancia, desde adelante | **Cada archivo trae varios tiros** y arranca entre 0,2 y 3,6 s tarde: hay que separarlos. En los 56 la onda está aplastada arriba. Sin tomas de adentro, de lejos ni del mecanismo |
| [Pasos de Fantozzi](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) | 12: arena y piedra, 3 por pie | Fuertes y parejos; 10 no llegan a callarse antes del final: ruido de fondo o cola corta |
| [Pasos en nieve y grava](https://opengameart.org/content/42-snow-and-gravel-footsteps) | 42 tomas de nieve sobre grava y con hielo | 17 dB entre la más fuerte y la más baja: emparejar |
| [Pasos en varios pisos](https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud) | 8: madera, piedra, hojas, grava y barro | Una a tres por piso: no alcanza. Muy bajos, y tres empiezan tarde |
| [Pasos de tela, cuero y metal](https://opengameart.org/content/footsteps-leather-cloth-armor) | 12, 4 de cada uno | Muy bajos (−48 a −40 LUFS); casi todos con el final cortado |
| [Puertas de qubodup](https://opengameart.org/content/door-open-door-close-set) | 18: 8 abren, 10 cierran | 12 dB entre una y otra; cuatro empiezan tarde |

- **Entre dos paquetes de pasos hay unos 30 dB de diferencia.** Puestos juntos sin emparejar, uno no se oye y el otro aturde.
- **Más, sin revisar por dentro:** [Sonniss](https://sonniss.com/gdc-bundle-license/), lo más profesional, con 7,47 GB en 2026 y sin nombrar al autor [[P]](https://rekkerd.org/sonniss-releases-gdc-2026-game-audio-bundle/) (el detalle de su licencia, en `juegos/sonido-y-tension.md`); los de [Kenney](https://www.kenney.nl/assets/impact-sounds), CC0, de golpes, y otro de rol con pasos y ropa.
- **Ecos de lugares reales:** los de [Voxengo](https://www.voxengo.com/impulses) se pueden usar en algo comercial [[O]](https://www.voxengo.com/impulses). La licencia de EchoThief habla de trabajos derivados y no nombra lo comercial: preguntarle al autor antes.
- Freesound: solo con el filtro CC0. «Noncommercial» no sirve si el juego se vende [[O]](https://freesound.org/help/faq/).

**Qué conviene grabar en casa** (un celular alcanza para empezar): la ropa y las correas, las puertas y cajones, lo que se agarra y se deja, los pasos sobre lo que haya. Son sonidos cercanos y chicos, que las bibliotecas traen poco y que se oyen todo el tiempo [D].
- Un cuarto con tela y sin eco [B], la heladera desenchufada, el micrófono lo más cerca posible [[P]](https://www.izotope.com/en/learn/how-to-record-foley-at-home).
- En WAV si se puede, sin reducción de ruido automática, y diez veces cada cosa. Diez segundos de silencio al principio sirven para saber cuánto ruido hay [D].
- Nieve: una bota sobre harina. Huesos: apio partido. Un cuerpo: una fruta golpeada, con el tono más bajo [[P]](https://www.izotope.com/en/learn/how-to-record-foley-at-home).
- Los disparos, no: una biblioteca siempre va a ser mejor y más segura.

## 8. Cómo lo hicieron otros
- **Hunt: Showdown.** Todo lo que se oye tiene una causa en el mundo, y un tiro se oye en todo el mapa [[P]](https://blog.playstation.com/?p=221483). Buscaron que las armas sonaran más grandes que en la realidad. En una actualización las hicieron más de película de cerca y después lo deshicieron, porque ya no se podía calcular la distancia [[P]](https://devtrackers.gg/hunt-showdown/p/58a1f340-dev-insight-audio-design-recap-what-s-new-in-update-2-4). **Para copiar:** si el sonido informa, entenderlo le gana a que impresione.
- **The Last of Us Part II.** 40 pisos, un solo par de botas grabado (las zapatillas salen de las botas, con filtros), el vidrio que suena según cuánto se pisa y la mochila que se mueve con el cuerpo [[P]](https://asoundeffect.com/the-last-of-us-part-ii-sound/). **Para copiar:** pocas grabaciones buenas y mucho detalle en cuándo suenan.
- **Metro.** De Exodus no se encontró una fuente que cuente cómo se hizo su sonido. De Metro 2039, el siguiente, su productor cuenta que rehicieron el sistema para tener más variedad de pasos según el piso, plantas que suenan al tocarlas y el equipo y el traje al moverse [[P]](https://techradar.com/gaming/the-entire-audio-system-has-been-rebuilt-metro-2039-executive-producer-says-sound-has-been-reimagined-in-a-way-to-really-support-thick-dense-atmosphere). **Para copiar:** el propio cuerpo es lo que más se oye.
- **STALKER 2.** Tampoco hay una fuente del estudio con el detalle. Está hecho en Unreal 5 con Wwise, un programa de sonido aparte, y no con lo que trae el motor [B].

## 9. Medir sin oír
La IA no oye, pero puede encontrar lo roto antes de molestar al usuario. El medidor está en `juegos/sonidos-realistas/medir.py`: se copia a las herramientas del proyecto y corre en la PC (Python, `numpy` e `imageio-ffmpeg`).

| Orden | Qué dice |
|---|---|
| `medir CARPETA` | de cada sonido, el volumen percibido y el pico; y avisa si está recortado, empieza tarde, termina cortado, tiene ruido de fondo, le faltan agudos o trae varios golpes. Dice cuánto se llevan entre sí y si dos son la misma toma |
| `pagina elegir.html A B C` | una página para tocar cada opción, **todas al mismo volumen**: si no, gana la más fuerte. Una opción puede ser una carpeta de tomas, y suenan seguidas y mezcladas, como al caminar |
| `mezcla partida.wav` | el volumen de una partida grabada, el pico y cuánto hay entre lo callado y lo fuerte |

- **Los avisos son para ir a mirar.** Un paso trae talón y punta; un portazo, pestillo y hoja; un viento no tiene agudos, y está bien.
- **Cómo se comprobó:** con sonidos hechos a propósito con cada defecto, y con los paquetes de arriba. El volumen, contra un tono de valor conocido. Reconoce la misma toma corrida o más baja; con el tono cambiado, no.
- **Lo que no puede decir:** si convence, si da miedo, si cansa, si el arma se siente pesada. Tampoco si dos capas se pelean.

**Cómo pedirle al usuario que elija:**
1. Dos o tres opciones, distintas de verdad, y una sola pregunta («¿cuál pesa más?», no «¿te gustan?»). La página va en un script de `scripts.md` con `**Abrir:**`, y la `Q-n` lo cita.
2. Primero solas y después **en el juego**: un sonido que solo es enorme puede perderse o molestar con todo lo demás.
3. Lo que se repite, repetido: un paso solo no dice nada, un minuto caminando sí.
4. Anotar lo que eligió y por qué, con sus palabras. La próxima vez se empieza por ahí.

**En las pruebas automáticas:** que cada piso tenga sus tomas y suene el que se pisa (en Hunt, un piso mal puesto dejaba jugadores que no se oían), que no se repita la misma dos veces seguidas, que adentro cambie el eco, que una pared filtre y que no se pase del tope de sonidos a la vez.

## Lo que no se encontró
- Cuánto dura de verdad el eco de un disparo en un bosque: los tiempos de la sección 3 son para empezar a probar.
- Cuánto cuesta el sonido de Unreal en milisegundos.
- Cómo se hizo el sonido de Metro Exodus y el de STALKER 2, contado por sus autores.

## Dónde buscar más
- El sonido en Unreal, desde el principio: https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-audio-in-unreal-engine
- Entrevistas largas a equipos de sonido de juegos: https://www.asoundeffect.com/
- El sonido en Godot: https://docs.godotengine.org/en/stable/tutorials/audio/index.html
