# Fuego, humo y explosiones en un juego

**Resumen:** cómo se ven el fuego, el humo y las explosiones en un juego de cualquier género: color, parpadeo, tamaño y luz del fuego, humo que sube, se encierra o tapa la vista, qué pasa en cada instante de una explosión y el retraso del sonido, lo real y lo de juegos con números leídos en su código, dibujo cuadro por cuadro, partículas, simulación y volumen, 2D, desde arriba, celular y realidad virtual, costo, destellos, errores y cómo armar una explosión desde cero. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al hacer una fogata, un incendio, una columna o una granada de humo, o una explosión, y cuando el fuego parece una calcomanía, la explosión no pesa, el humo deja ver a unos sí y a otros no, o no se entiende hasta dónde daña.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-30

**Qué está probado:** nada se midió en un juego propio. **Oficial:** un organismo, una norma o las notas del estudio. **Estudio:** una medición publicada. **Enciclopedia** o **prensa:** terceros. **El equipo cuenta:** quienes hicieron el juego. **En el código:** leído en el programa publicado. **Deducción:** es nuestro. Lo general de los efectos (forma, color, tiempo, lectura, familias) está en [Efectos visuales](juegos/efectos-visuales.md); las reglas del fuego, en [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md). Esto trata de cómo se ven, no de cómo se fabrica nada.

## En corto
- **El fuego no es una imagen naranja:** se mueve, cambia de color con la altura, ilumina lo de al lado y deja humo (**deducción**).
- **Más grande, más lento:** una llama ancha late menos veces por segundo (estudio).
- **El humo cuenta una historia:** su color, fuerza y dirección dicen qué pasa (**deducción**).
- **La explosión de cine es combustible ardiendo;** una granada real es sobre todo humo, polvo y metal (prensa).
- **En los juegos revisados, dura de medio segundo a tres** (en el código). Más corta que el humo que deja (**deducción**).
- **Lo que daña se muestra,** y nada destella de forma peligrosa (**deducción**).

## Palabras
| Palabra | Qué es |
|---|---|
| Sprite | Una imagen plana que el juego pone en la escena |
| Hoja de cuadros (*flipbook*) | Una imagen con los dibujos de una animación, que se pasan en orden |
| Partículas | Muchas piezas chicas con vida, velocidad y color propios |
| Simulación horneada | La física se calcula antes y se guarda como imágenes |
| Emisor | El punto o la zona que lanza partículas |
| Cartel | Una imagen plana que gira para mirar siempre a la cámara |
| Vista isométrica | Desde arriba y en diagonal, sin que lo lejano se achique |
| Volumen | Humo que ocupa lugar en tres dimensiones, no una foto de frente |
| Onda expansiva | El frente de aire comprimido que sale de una detonación |
| Hollín | Carbón en polvo fino que no llegó a quemarse |

## El fuego
### Cómo es
- **Partes** (una vela; enciclopedia): junto a la mecha, cera sin quemar; en el medio, amarillo, donde [se forma hollín](https://en.wikipedia.org/wiki/Flame); y en la base puede verse [azul](https://en.wikipedia.org/wiki/Flame).
- **Color por calor** (enciclopedia): en una llama que junta el aire mientras arde, lo [más frío es rojo y pasa a naranja, amarillo y blanco](https://en.wikipedia.org/wiki/Flame) al calentarse. En un incendio se ve blanco junto al combustible, naranja arriba y rojizo en lo más alto.
- **Color por aire** (enciclopedia): el amarillo es [hollín al rojo; con aire de sobra no hay hollín y la llama es azul](https://en.wikipedia.org/wiki/Flame), como en una hornalla. En una casa con poco oxígeno, [llamas rojas, de 600 a 850 °C, con mucho humo](https://en.wikipedia.org/wiki/Flame).
- **Color por lo que hay dentro:** ciertas sustancias tiñen la llama (el sodio, de amarillo; [misma página](https://en.wikipedia.org/wiki/Flame)). En fantasía, un color raro dice que algo raro arde (**deducción**).
- **Sin gravedad** la llama es [una bola, y tiende al azul](https://en.wikipedia.org/wiki/Flame) (enciclopedia): sirve para un juego en el espacio.

### Cómo parpadea
Las llamas que suben por su propio calor **laten**: el frente se infla, se corta y sube. Un [estudio](https://arxiv.org/pdf/1803.10400) recoge que las veces por segundo son cerca de **1,5 dividido por la raíz del ancho en metros** de lo que arde. Cuentas con esa fórmula (**deducción**; no vale para cualquier llama):

| Ancho de la base | Latidos por segundo |
|---|---|
| 10 cm (una antorcha) | unos 5 |
| 1 m (una fogata grande) | 1,5 |
| 5 m (un auto ardiendo) | menos de 1 |

**Consejo** (**deducción**): un incendio con el ritmo de una vela parece de juguete. Sumar temblor chico y rápido encima del latido lento.

### Tamaños
| Fuego | Dato |
|---|---|
| Una vela | [42 mm de llama y unos 77 W de potencia](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=101159) (estudio del NIST, el instituto de normas de EE. UU.; vela de 21 mm) |
| Diez velas juntas | [Diez veces la potencia, con la misma temperatura, de 500 a 1400 °C](https://www.nist.gov/el/fire-research-division-73300/firegov-fire-service/fire-dynamics) (oficial): más grande no es más caliente |
| Un cuarto entero | De una llama chica a que [todo prenda casi a la vez puede pasar en 3 a 5 minutos](https://en.wikipedia.org/wiki/Flashover) (enciclopedia) |
| Un incendio de campo | El frente avanza [hasta 10,8 km/h en bosque y 22 en pastizal](https://en.wikipedia.org/wiki/Wildfire) (enciclopedia) |

No encontramos medidas publicadas que sirvan aquí de cuánto mide la llama de una antorcha, una fogata o un incendio. Para la escala, compararla con lo que tiene al lado: una puerta, una persona, un árbol (**deducción**).

### Qué ilumina
- Una vela da [cerca de 1 candela](https://en.wikipedia.org/wiki/Candela) (enciclopedia), la unidad de intensidad de luz. A doble distancia llega un cuarto (**deducción**, por la ley del cuadrado).
- Su luz se ve como la de un cuerpo a [unos 1850 K; la de un fósforo, 1700](https://en.wikipedia.org/wiki/Color_temperature) (enciclopedia). Es la *temperatura de color*, un nombre para el tono (cuanto menor, más naranja), no la temperatura de la llama.
- **En el juego** (**deducción**): una luz naranja junto al fuego, que tiembla con la llama, alcanza el piso y las caras cercanas y proyecta sombras que se mueven. De día casi no se nota; de noche manda ([Luz, cámara e imagen](juegos/luz-y-camara.md)).

### Qué lo delata
Todo **deducción**: la misma vuelta de animación visible y sincronizada entre varios fuegos; luz fija o ninguna; llama que no se inclina con el viento; borde recto donde el cartel corta el suelo ([partículas suaves](juegos/efectos-visuales.md)); leña y piso intactos; ningún sonido.

### Cómo avanza y cómo se apaga, en lo que se ve
Las reglas (combustible, viento, pendiente, lluvia) están en [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md). En pantalla (**deducción** salvo enlace):
- **Frente, lo quemado y lo que falta:** llama alta adelante, brasas y negro atrás, para saber por dónde pasar.
- **Brasas que saltan** y prenden [focos sueltos adelante](https://en.wikipedia.org/wiki/Wildfire) (enciclopedia): avisan a dónde va.
- **Humo inclinado** con el mismo viento que la llama.
- **Apagarse:** con agua, [vapor blanco limpio que se disuelve rápido](https://www.fireengineering.com/firefighter-training/the-art-of-reading-smoke-understanding-the-color/) (revista de bomberos); después, brasas, humo fino y marca negra.
- **El viento también apaga:** en *Ghost of Tsushima* un espadazo o una voltereta [apagan las velas de un duelo y dejan un hilo de humo](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) (el equipo cuenta).

## El humo
### De qué color
No hay acuerdo ni entre bomberos, y conviene saberlo antes de fijar un código:

| Postura | Qué dice |
|---|---|
| [El color dice cuánto se calentó, no qué arde](https://www.fireengineering.com/firefighter-training/the-art-of-reading-smoke-understanding-the-color/) (revista de bomberos) | Negro: muy calentado o ardiendo mal. Gris: parte del negro quedó filtrado en el camino. Blanco limpio que se va rápido: vapor |
| [El color da pistas del material](https://www.fireengineering.com/firefighter-training/training-bulletin-reading-smoke/) (la misma revista, otro autor) | Blanco al empezar; marrón, madera; gris, plástico o pintura; negro, derivados del petróleo o fuego avanzado |

En juegos, el equipo de *Just Cause 4* separa por lo que estalla: la [nafta deja humo oscuro, revuelto, lento y que dura; el propano arde rápido y brillante](https://www.pcgamer.com/how-great-game-explosions-are-made/) (el equipo cuenta). **Consejo** (**deducción**): elegir pocos colores, que cada uno signifique algo y sostenerlo.

### Cómo sube y se va (deducción salvo enlace)
- Sale caliente, **sube rápido y denso** junto al fuego; al alejarse **se ensancha, frena, aclara** y toma la dirección del viento.
- Sin viento sube casi derecho; cuánto se inclina según la fuerza, en [El viento y la tormenta](juegos/viento-y-tormenta.md).
- Un solo viento para humo, fuego y chispas los hace creíbles; el caso de *Ghost of Tsushima* está en [Efectos visuales](juegos/efectos-visuales.md).

### En un cuarto cerrado
El humo caliente [sube, se extiende por el techo y la capa crece hacia abajo](https://en.wikipedia.org/wiki/Flashover); su calor puede prender de golpe todo lo de abajo, entre **500 y 600 °C** (el *flashover*, enciclopedia). Abrir una puerta a un fuego sin aire [puede avivarlo de golpe](https://www.nist.gov/el/fire-research-division-73300/firegov-fire-service/fire-dynamics) (oficial).
**En el juego** (**deducción**): aire limpio abajo y techo oscuro que baja es un reloj que se entiende sin texto, y da sentido a agacharse.

### El humo que tapa a propósito
- *Counter-Strike 2* cambió la nube fija por [humo con volumen que llena el lugar, pasa por puertas y escaleras, y que balas y granadas empujan un momento](https://80.lv/articles/valve-unveils-counter-strike-2/) (prensa, sobre el anuncio de Valve).
- En *Valorant*, el humo de un personaje (Omen) puesto dentro de una pared ahora cae al suelo: dejaba armar humos «de un solo lado», donde uno ve y el otro no, que el estudio quiere [solo en lugares intencionales y entendibles](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-6-0/) (oficial).
- **Para que sea justo** (**deducción**): el mismo tamaño, forma y momento para todos; lo decide la regla, no el dibujo; en calidad baja se quita detalle pero no tapado; ni el brillo ni una opción gráfica dejan ver a través; se prueba desde los dos lados.

## Las explosiones
### Qué pasa en cada instante
Dos cosas distintas se llaman igual. Un explosivo potente **detona**: un [frente de presión más rápido que el sonido y después un tirón hacia adentro](https://en.wikipedia.org/wiki/Blast_wave). La pólvora y los combustibles **arden muy rápido** sin ese frente ([misma página](https://en.wikipedia.org/wiki/Blast_wave); enciclopedia).

| Fase | Qué se ve (**deducción**) | En la realidad | En el juego (**deducción**) |
|---|---|---|---|
| Aviso | La mecha, un pitido, la pieza que se hincha | Granada M67: [4 a 5 s](https://en.wikipedia.org/wiki/M67_grenade) (enciclopedia) | 0,3 a 3 s |
| Destello | Un punto muy claro que ilumina alrededor | Sin dato | 1 a 3 cuadros |
| Bola | Crece de golpe y después despacio | Sin dato | 0,1 a 0,5 s |
| Onda y polvo | Un anillo que sale por el suelo y levanta polvo | El frente de presión pasa en [unos pocos milésimos de segundo](https://en.wikipedia.org/wiki/Blast_wave) (enciclopedia) | 0,2 a 0,6 s |
| Restos y chispas | Salen en arco y caen | Sin dato | 0,5 a 2 s |
| Humo y marca | Sube, se abre; queda una mancha | Sin dato | segundos; la marca, más |

«Sin dato»: no encontramos una medición publicada. Los tiempos del juego son un punto de partida nuestro.

### Cine contra realidad
- Una granada de verdad es, a la vista, [una bocanada de humo con metal a alta velocidad](https://www.wearethemighty.com/gear-tech/grenades-movies-real-life-difference); el cine usa [nafta, gasoil o aceite según el color y el humo que quiere](https://www.wearethemighty.com/gear-tech/grenades-movies-real-life-difference) (prensa).
- El de *Just Cause 4* reconoce que [aun con estética realista exageran, como el cine](https://www.pcgamer.com/how-great-game-explosions-are-made/) (el equipo cuenta).
- **Deducción:** la bola de fuego se lee mejor y muestra un alcance. Con un juego serio, polvo, restos y un golpe seco pueden pesar más que el fuego.

### El sonido llega tarde
El sonido va a unos [343 m/s a 20 °C](https://en.wikipedia.org/wiki/Speed_of_sound) (enciclopedia). Cuentas (**deducción**): a 100 m, 0,3 s; a 340 m, 1 s; a 1 km, casi 3 s. *PUBG* lo hace con los disparos: [a 340 m se ve el fogonazo y el tiro se oye un segundo después](https://www.pcgamer.com/how-gunshot-sounds-work-in-playerunknowns-battlegrounds/) (el equipo cuenta). En mapas chicos no se nota; en grandes dice la distancia (**deducción**). Cómo suena, en [Sonidos realistas](juegos/sonidos-realistas.md).

### Lo real al lado de los juegos
| Qué | La realidad | Los juegos |
|---|---|---|
| **Espera antes de estallar** | Granada M67: [4 a 5 s de retardo](https://en.wikipedia.org/wiki/M67_grenade) (enciclopedia) | *Quake III*: la granada lanzada estalla a los [2,5 s](https://github.com/id-Software/Quake-III-Arena/blob/master/code/game/g_missile.c) (en el código) |
| **Hasta dónde hace daño** | M67: [mata a 5 m, hiere a 15 y algún fragmento llega a 230](https://en.wikipedia.org/wiki/M67_grenade) (enciclopedia) | *Half-Life*: el radio es [2,5 veces el daño](https://github.com/ValveSoftware/halflife/blob/master/dlls/combat.cpp), baja con la distancia y solo alcanza lo que está a la vista (en el código) |
| **Cuánto se ve la explosión** | Granada: una bocanada de humo, [sin bola grande](https://www.wearethemighty.com/gear-tech/grenades-movies-real-life-difference) (prensa); sin tiempo publicado | *Quake III*: [0,6 s la granada y 1 s el cohete](https://github.com/id-Software/Quake-III-Arena/blob/master/code/cgame/cg_weapons.c) (en el código) |
| **Luz** | Sin cifra publicada que hayamos encontrado; con detonación, poca bola de fuego (**deducción**) | *Quake III*: en el cohete, luz naranja de [300 unidades, plena la primera mitad y apagándose en la segunda](https://github.com/id-Software/Quake-III-Arena/blob/master/code/cgame/cg_localents.c) (en el código) |
| **Ritmo del fuego** | Cerca de [1,5 latidos por segundo en 1 m de ancho](https://arxiv.org/pdf/1803.10400) (estudio) | *DOOM*: las llamas de un monstruo [cambian de dibujo cada 2 pasos, unas 17 veces por segundo (un cambio de dibujo no es un latido)](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/info.c) (en el código) |
| **Sonido a distancia** | A 340 m, [cerca de 1 s](https://en.wikipedia.org/wiki/Speed_of_sound) (enciclopedia; cuenta nuestra) | *PUBG*: [1 s a 340 m en los disparos](https://www.pcgamer.com/how-gunshot-sounds-work-in-playerunknowns-battlegrounds/) (el equipo cuenta) |

Las unidades de cada juego no son metros.

### Tamaños
| Tamaño | Cómo se distingue (**deducción**) |
|---|---|
| **Granada** | Seca y baja: destello, polvo y restos; humo que se va pronto |
| **Barril** | Bola de combustible que sube, humo negro, fuego que queda en el piso |
| **Edificio** | Más lenta: varios estallidos seguidos, derrumbe y una nube de polvo que tapa |

*Larian* cuenta que en lugar de una explosión enorme usó [varias chicas en secuencia para superficies grandes](https://www.pcgamer.com/how-great-game-explosions-are-made/). No encontramos medidas reales de un barril ni de un edificio que sirvan aquí.

## Juegos comparados
| Juego | Vista | Cómo lo hace | Dato |
|---|---|---|---|
| *DOOM* (1993) | Primera persona, dibujos planos | Pocos dibujos cambiados en orden | El cohete, [3 dibujos en unos 0,5 s; el barril, 5 en 1 s, y daña recién a los 0,43](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/info.c) (en el código; [35 pasos por segundo](https://github.com/id-Software/DOOM/blob/master/linuxdoom-1.10/doomdef.h)) |
| *Quake III* | Primera persona 3D | Sprite o modelo, luz y marca | Cada copia [gira al azar y arranca hasta 0,06 s corrida](https://github.com/id-Software/Quake-III-Arena/blob/master/code/cgame/cg_effects.c) (en el código) |
| *Half-Life* | Primera persona 3D | Bola de sprites a 15 cuadros por segundo | El [humo entra 0,3 s después y saltan de 0 a 3 chispas](https://github.com/ValveSoftware/halflife/blob/master/dlls/ggrenade.cpp) (en el código) |
| *OpenRCT2* (parque de atracciones, rehecho libre) | Desde arriba, isométrica | Nube y llamarada al estrellarse un vagón | [La nube vive 36 pasos (0,9 s) y la llamarada 124 (3,1 s)](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/entity/Particle.cpp), a [40 por segundo](https://github.com/OpenRCT2/OpenRCT2/blob/develop/src/openrct2/Game.h) (en el código) |
| *Brigador Killers* | Isométrica, sprites | Efectos calculados antes y dibujados como sprites | Lo roto pierde contraste; [los objetos que explotan van en rojo vivo y las luces grandes duran poco](https://80.lv/articles/how-brigador-killers-makes-blowing-up-buildings-part-of-the-strategy) (el equipo cuenta) |
| *Halo 3* | Primera persona 3D | Capas: fuego, luz, humo, chispas y restos | Con 300 chispas, [si chocan el 2 % alcanza](https://www.gamedeveloper.com/game-platforms/gamefest-how-i-halo-3-i-s-lots-and-lots-of-sparks-got-made) (el equipo cuenta) |
| *Far Cry 2* | Mundo abierto | Fuego que se propaga, con partículas | [No se ve como el real porque tantas partículas no entraban](https://gamedeveloper.com/game-platforms/interview-how-i-far-cry-2-i-s-fire-fuels-spreads) (el equipo cuenta) |
| *Divinity: Original Sin II* | Táctico por turnos | Emisores y superficies que reaccionan | [Tres variantes por explosión; aceite y fuego dan otra](https://www.pcgamer.com/how-great-game-explosions-are-made/) (el equipo cuenta) |

## Maneras de hacerlos
| Manera | Conviene (**deducción**) | Cuesta (**deducción** salvo enlace) |
|---|---|---|
| **Cuadro por cuadro** | Pixel art, caricatura, pocas explosiones con carácter | Cada variante es otro dibujo |
| **Hoja de cuadros** (filmada o simulada) | Fuego y humo ricos a poco cálculo | Memoria. Lo filmado [no se puede retocar y tironea en cámara lenta](https://80.lv/articles/the-secrets-of-vfx-production-for-doom/) (*DOOM* de 2016, el equipo cuenta) |
| **Partículas** | Chispas, restos, polvo, variar cada vez | Muchas transparencias encimadas |
| **Sprites con luz desde seis lados** | Humo que responde a las luces del lugar | Sigue siendo [plano; para fondo, vapor y explosiones](https://unity.com/blog/engine-platform/realistic-smoke-with-6-way-lighting-in-vfx-graph) (oficial de Unity) |
| **Simulación en vivo o volumen** | Humo que rodea obstáculos o decide quién ve | Lo más caro; [en vivo es posible con la placa de video](https://developer.nvidia.com/gpugems/gpugems3/part-v-physics-simulation/chapter-30-real-time-simulation-and-rendering-3d-fluids) (artículo de NVIDIA) |

- **Se mezclan:** una explosión son [emisores separados de fuego, humo, restos, chispas y onda](https://80.lv/articles/the-secrets-of-vfx-production-for-doom/) (*DOOM* de 2016, el equipo cuenta).
- **Lo animado con lo calculado:** en *Just Cause 4* primero prueban [el tiempo y el movimiento con puntos sueltos, y después suman fuego y humo](https://www.pcgamer.com/how-great-game-explosions-are-made/) (el equipo cuenta).

## Según el caso (deducción salvo enlace)
| Caso | Lo que cambia |
|---|---|
| **Pixel art** | Pocos dibujos, formas redondas que se rompen en pedazos, del blanco al rojo oscuro y gris; sin transparencia suave |
| **Caricatura** | Nubes con contorno, anticipo exagerado, poco realismo en los restos |
| **2D con restos** | Restos dibujados dentro de la imagen gastan memoria en aire; [sueltos como partículas, no](https://gamedeveloper.com/art/animating-2d-sprites) (un estudio chico) |
| **Desde arriba** | La onda y la marca dicen el área mejor que la altura; el humo no tapa las unidades |
| **Estrategia** | Muchas a la vez: versión corta y chica para las de fondo, y solo una luz o ninguna |
| **Celular** | Pocas partículas grandes, sin humo que cubra la pantalla; ver [el costo](juegos/efectos-visuales.md) |
| **Realidad virtual** | Los carteles planos [se ven chatos, más si son grandes y lentos, y giran con la cabeza; *Apex Construct* usó figuras en 3D](https://80.lv/articles/apex-construct-vfx-ui-and-animation-in-vr) (el equipo cuenta). El humo pegado a la cara marea: mantenerlo lejos |

## El peligro y el área de daño (deducción salvo enlace)
- El borde de la bola o de la onda coincide con la regla; si el daño cae con la distancia, el centro se ve más fuerte ([el caso en Efectos](juegos/efectos-visuales.md)).
- Antes de estallar, un aviso que se vea y se oiga; para una granada ajena, un indicador en pantalla.
- El fuego que quema tiene el borde claro en el piso; el decorativo no se le parece.
- El humo de fondo nunca tiene el aspecto del humo que hace daño.
- **Ritmo:** golpe rápido, salida larga y apagada; dos explosiones seguidas no se ven iguales.

## Cuánto cuesta y qué baja primero
La sobrepintura y las palancas generales están en [Efectos visuales](juegos/efectos-visuales.md). En fuego y humo, en este orden (**deducción** salvo enlace):
1. **Humo que se queda:** en *Halo 3* [se sacaron nubes persistentes a mano](https://www.gamedeveloper.com/game-platforms/gamefest-how-i-halo-3-i-s-lots-and-lots-of-sparks-got-made) (el equipo cuenta).
2. **Luces y sombras** de explosiones lejanas.
3. **Choques** de chispas y restos.
4. **Lo que no mira nadie:** *Just Cause 4* [prioriza las explosiones y resta a cascadas y ráfagas](https://www.pcgamer.com/how-great-game-explosions-are-made/).
5. **Cantidad** de capas. Nunca el aviso, el borde del daño ni el humo que tapa.

## Destellos y mareo
- Tope de Xbox, y de la [norma web WCAG](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html): [no más de unos 3 destellos por segundo](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) en una parte grande de la pantalla (oficial; el detalle en [Efectos](juegos/efectos-visuales.md)). Cuidado con varias explosiones seguidas y con el rojo.
- **Deducción:** opciones para bajar el destello, la sacudida y el velo de pantalla; la sacudida, menor cuanto más lejos; en realidad virtual no mover la cámara.

## Una explosión desde cero (deducción)
Ejemplo para un barril; los tiempos son un punto de partida, no una medida.
1. **Escribir la regla:** radio de daño, demora, qué empuja y qué se rompe.
2. **Círculo de prueba** en el juego con ese radio.
3. **Aviso:** 0,5 s en que el barril brilla y silba.
4. **Destello:** un círculo casi blanco que llena la mitad del radio durante 2 cuadros, más una luz naranja.
5. **Bola:** amarilla y naranja, llega a dos tercios del radio en 0,15 s y sigue creciendo despacio hasta tocar el borde a los 0,4 s, sin pasarlo.
6. **Onda:** anillo de polvo por el suelo, del centro al borde en 0,3 s.
7. **Restos:** 6 a 15 piezas en arco, distintas cada vez, que caen en 1 s.
8. **Humo:** oscuro, entra a los 0,2 s, sube, se abre y se borra en 2 a 4 s.
9. **Marca** quemada en el piso.
10. **Sonido** en el instante del destello (o con demora si está lejos), y sacudida corta.
11. **Variar:** girar y correr unos centésimos cada copia.
12. **Ver diez juntas,** medir y recortar.

## Qué sale mal y cómo se comprueba (deducción)
| Falla | Cómo se ve | Prueba |
|---|---|---|
| Daña fuera de lo dibujado | Quejas de «no me tocó» | Dibujar el radio de la regla encima |
| Explosión blanda | Todo crece parejo y se apaga parejo | Ver cuadro por cuadro: ¿hay golpe? |
| Todas iguales | Se reconoce el dibujo repetido | Tres juntas |
| Fuego de calcomanía | No ilumina ni se mueve con el viento | Verlo de noche y con viento |
| Humo que tapa distinto | Unos ven, otros no | Dos jugadores, calidad alta y baja, lados opuestos |
| Humo plano | Gira con la cámara o corta la pared | Rodearlo y meterse dentro |
| Se traba | Baja la velocidad en cadena de barriles | Medir el peor caso en el aparato más débil |
| Tapa lo importante | No se ve al enemigo | Alguien que no lo hizo dice qué vio |

La IA puede revisar sola que el radio dibujado sea el de la regla, que ningún efecto quede vivo y cuántas partículas hay.

## Lo que no se sabe
- Sin tiempos medidos de cada fase de una explosión real ni de fuego de barril o edificio.
- Los tiempos de juegos salen del código publicado, casi todos de disparos de los años noventa; de juegos actuales no hay cifras.
- Lo de *Counter-Strike 2* se leyó en prensa. No encontramos un equipo de celular ni de granja que cuente cómo hace estos efectos.
- La fórmula del latido es de laboratorio; que se note en un juego no está estudiado.

## Temas que faltan
- **Incendios grandes:** bosque, ciudad, cielo y ceniza. Casos: un frente en un mapa abierto, una casa que arde.
- **Humo táctico:** reglas, red y justicia. Casos: una granada de humo en un juego competitivo.
- **Explosiones en pixel art:** casos: una en 8 cuadros.
- **Derrumbes y polvo:** casos: un edificio que cae.
- **Fuego mágico y de fantasía:** colores y reglas. Casos: un hechizo de fuego.

## Dónde buscar más
- Cómo se desarrolla un incendio en un cuarto: https://www.nist.gov/el/fire-research-division-73300/firegov-fire-service/fire-dynamics
- Cómo hacen explosiones tres estudios: https://www.pcgamer.com/how-great-game-explosions-are-made/
- Efectos de *DOOM* (2016): https://80.lv/articles/the-secrets-of-vfx-production-for-doom/
