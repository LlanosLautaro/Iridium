# Moverse en primera persona: balanceo, posturas y asomarse

**Resumen:** cómo camina, corre, salta, se agacha, se tira al suelo y se asoma un personaje visto desde sus ojos: cuánto mover la vista y cuánto las manos y por qué se regulan por separado, qué marea y qué opciones dar, alturas y tiempos de juegos con código público, qué se puede hacer con el arma en cada postura, aliento, carga, teclas y cómo se prueba. Al armar o ajustar el movimiento y cuando alguien se marea. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al armar o ajustar cómo se mueve un personaje en primera persona, al sumar saltar, cuerpo a tierra o asomarse, y cuando alguien se marea.
**Fuente:** una investigación con el enlace de cada dato al lado; la principal, el código de Enemy Territory (https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c). Páginas y códigos de afuera, sin licencia para copiar: solo sus datos, en nuestras palabras · sin probar
**Revisada:** 2026-12-31

El arma tiene su guía: las capas de su vaivén, su peso al girar, las paredes, apuntar y recargar están en [Manos y armas](juegos/manos-y-armas.md). Pasar un cerco o trepar, en [Pasar obstáculos](juegos/pasar-obstaculos.md). La sensación de control en general, en [Controles y sensación](juegos/controles-y-sensacion.md).

> **Los valores de balanceo de esta página son estimados.** En lo que se leyó, ningún juego actual publica los suyos, y estos no se probaron dentro de un motor. Sirven para empezar a ajustar, no para copiar y cerrar. Las alturas y los tiempos de juegos sí salen de su código, pero son juegos de 2004 y antes.

**Cuánto confiar:** con enlace, leído ahí · **[D]** deducido o cuenta hecha acá · **[E]** estimado, un punto de partida para probar. Una marca en el título de una columna vale para toda la columna.

## En corto
1. **Hay dos balanceos distintos:** el de la vista (se mueve toda la imagen) y el de las manos con lo que llevan (la imagen queda quieta). Se arman y se regulan por separado.
2. **Lo que más se ve son las manos,** porque están cerca del ojo [D]. Un centímetro ahí se nota mucho más que varios de la vista.
3. **Para que se sienta peso no hace falta mover más la vista** [D]: lo dan el arma que llega después, la pisada justa, arrancar y frenar de a poco y la bajada al aterrizar.
4. **La vista que se mueve marea a algunas personas.** Se deja bajar de a poco hasta cero, aparte de las manos.
5. **Cada postura cambia tres cosas** [D]: cuánto te ven, qué tan firme apuntas y cuánto tardas en salir de ahí.
6. **Asomarse** es correr la cabeza a un costado e inclinar un poco la imagen. Contra una pared, se asoma menos.

## 1. El balanceo
### Dos movimientos, dos perillas
| | Qué se mueve | Qué afecta [D] |
|---|---|---|
| **Vista** | la cámara: sube, baja, va de costado, se inclina | toda la pantalla; la puntería, si gira |
| **Manos y arma** | solo lo que se lleva, delante de una vista quieta | la parte de abajo de la pantalla |

- **Se puede tener peso solo con las manos.** En Half-Life 2 el balanceo al andar corre y gira el modelo del arma, y esa función no toca la mirada ([código](https://raw.githubusercontent.com/ValveSoftware/source-sdk-2013/master/src/game/shared/hl2/basehlcombatweapon_shared.cpp)).
- **El camino contrario también existe:** Doom 3 trae valores aparte para mover la vista al caminar, correr y agacharse ([código](https://raw.githubusercontent.com/id-Software/DOOM-3/master/neo/game/gamesys/SysCvar.cpp): `pm_walkbob`, `pm_runbob`, `pm_crouchbob`).

### Por qué las manos pesan tanto [D]
Con una vista de 107° de ancho en una pantalla de 1920 puntos:

| Qué se mueve 1 cm | A qué distancia | Puntos que se corre [D] |
|---|---|---|
| El arma | 31 cm del ojo | unos 23 |
| La vista, mirando una pared | 3 m | unos 2 |
| La vista, mirando lejos | 20 m | menos de 1 |

Correr la cámara mueve mucho lo cercano y casi nada lo lejano. **Girarla o inclinarla mueve todo:** medio grado de inclinación son unos 8 puntos en los bordes [D]. Por eso, entre dos maneras de andar que difieren en uno o dos centímetros de vista, es normal no notar diferencia [D].

### Cómo se separan
1. **Un solo reloj del paso,** que avanza con los metros caminados; de él salen vista, manos y pisada [D].
2. **La vista primero.** Las manos cuelgan de la cámara y suman su propio movimiento encima [D].
3. **Tres intensidades independientes,** de 0 a 100: vista, manos y sacudidas (tiros, golpes) [D].
4. **Manos y vista, al mismo ritmo.** Que el balanceo del arma y el del paso no coincidan está entre lo que suele caer mal ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/avoid-or-provide-option-to-disable-any-difference-between-controller-movement-and-camera-movement/)). Un atraso chico y constante del arma no es eso [D].

### Qué da peso sin mover la vista
Lo del arma (que se atrase al girar, que respire) está en [Manos y armas](juegos/manos-y-armas.md) › 4. Lo del cuerpo [D]:
- **La pisada, justo en el punto más bajo de la vista,** el roce del equipo y un último pie al frenar.
- **Arrancar y frenar de a poco,** y una bajada corta de la vista al aterrizar.
- **El peso de la mochila en la inercia y en el sonido,** no solo en la velocidad.

### Qué marea y qué se le deja cambiar
- **La guía de Xbox** pide poder apagar el balanceo, y lo que pide para la cabeza y el arma está en [Manos y armas](juegos/manos-y-armas.md) › 4. Un ejemplo de cómo darlo: *Elder Scrolls Online* regula el balanceo de la vista con una barra ([XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117); la página avisa que ya no se actualiza).
- **Otra guía** suma la inclinación de la cámara y todo cambio de mirada que el jugador no pidió, y dice que cuantas más de esas cosas haya, más probable es que caiga mal ([Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/avoid-or-provide-option-to-disable-any-difference-between-controller-movement-and-camera-movement/)).
- Por qué se marea la gente, en [El jugador](juegos/jugador.md).

**Las opciones que conviene dar** [D]:

| Opción | Cómo |
|---|---|
| Balanceo de la vista | 0 a 100 |
| Balanceo de las manos | 0 a 100, aparte |
| Sacudidas | 0 a 100 |
| Inclinar la imagen al asomarse | sí o no |
| Campo de visión (cuánto se ve a lo ancho) | ajustable |
| Desenfoque | apagado de entrada |
| Correr, agacharse, tirarse, asomarse | mantener la tecla o alternar |

*S.T.A.L.K.E.R. 2* deja elegir mantener, alternar o las dos para correr, agacharse, inclinarse y apuntar; su página lo cuenta en la parte del mando ([soporte](https://support.stalker2.com/hc/en-us/articles/28010152001169-Customizing-Controls)).

### Valores para empezar
**Todo este cuadro es [E]:** ni medido en un juego ni probado en un motor. De punta a punta, salvo la inclinación.

| Postura | Vista: alto / costado [E] | Inclinación a cada lado [E] | Manos: costado / abajo [E] | Nota [D] |
|---|---|---|---|---|
| Quieto | 0 (respiración, 0,2 cm) | 0 | solo respiración | |
| Caminando | 2 a 3 / 2 cm | 0,3° | 1,2 / 1,2 cm | las manos llevan el paso |
| Corriendo | 4 a 5 / 3 cm | 0,5° | 2,5 / 2 cm, con el arma baja o cruzada | ahí no se apunta: se puede mover más |
| Agachado | 1,5 / 2 cm | 0,3° | 0,8 / 0,8 cm | paso corto y lento |
| Arrastrándose | 1 / 2 cm | 0,5° | 1,5 cm, alternando de lado | va por empujes, no por pasos |

- **Es menos que una cabeza de verdad,** que sube y baja unos 4 cm caminando lento (0,8 m/s) y unos 10 rápido (2 m/s), y va unos 5 de lado a lado entre 1,4 y 1,8 m/s ([estudio](https://vislab.isr.tecnico.ulisboa.pt/wp-content/uploads/2016/09/falotico2016ar.pdf), página 2). El ojo lo compensa; la pantalla, no [D].
- **El ritmo también cambia con la postura.** Doom 3 y Enemy Territory hacen avanzar el ciclo más rápido agachado que caminando (0,5 contra 0,3 en sus unidades), y Enemy Territory más lento cuerpo a tierra, 0,2 ([Doom 3](https://raw.githubusercontent.com/id-Software/DOOM-3/master/neo/game/gamesys/SysCvar.cpp), [Enemy Territory](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c)). Es ritmo, no tamaño.

## 2. Saltar, agacharse, cuerpo a tierra
### Alturas de los ojos
De código público. Se copia la proporción contra estar de pie [D]; las unidades de cada motor no son metros.

| Juego | De pie | Agachado | Cuerpo a tierra |
|---|---|---|---|
| Half-Life 2 ([código](https://raw.githubusercontent.com/ValveSoftware/source-sdk-2013/master/src/game/shared/gamerules.cpp)) | 64 | 28 (44 % [D]); el cuerpo pasa de 72 a 36 | no tiene ahí |
| Enemy Territory ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_public.h): 40, 16 y −8 desde el centro; los pies, 24 más abajo [D]) | 64 [D] | 40 (62 %) [D] | 16 (25 %) [D] |
| Doom 3 ([código](https://raw.githubusercontent.com/id-Software/DOOM-3/master/neo/game/gamesys/SysCvar.cpp)) | 68 | 32 (47 % [D]) | no tiene ahí |

**Para empezar** [E], con ojos a 1,62 m de pie: agachado, 1,00 m (cuerpo de 1,15); cuerpo a tierra, 0,40 m (cuerpo de 0,55 de alto y unos 1,7 de largo).

### Saltar
| Qué | En los juegos | Para empezar [E] |
|---|---|---|
| Altura | Half-Life 2, unas 21 unidades ([código](https://raw.githubusercontent.com/ValveSoftware/source-sdk-2013/master/src/game/shared/gamemovement.cpp)); Doom 3, unas 48 ([código](https://raw.githubusercontent.com/id-Software/DOOM-3/master/neo/game/gamesys/SysCvar.cpp)). Contra la altura de sus ojos, de 0,5 a 1,1 m [D] | 0,40 m los pies; son unos 0,57 s en el aire [D] |
| Repetirlo | Enemy Territory espera 0,85 s entre saltos, y cada uno gasta un octavo del aliento [D] ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c), [tope](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_public.h)). Squad hizo más bajo y más corto cada salto seguido, hasta el cuarto ([PCGamesN](https://www.pcgamesn.com/squad/squad-update-extends-maps-nerfs-bunnyhopping)) | 0,6 s de espera al aterrizar; gasta 10 % |
| Tirado | Enemy Territory no deja saltar (el mismo código) | la tecla de saltar te levanta |

### Tiempos y velocidades
| Cambio o postura | De dónde se parte | Para empezar [E] |
|---|---|---|
| Caminar / correr | una persona elige caminar entre [1,10 y 1,65 m/s](https://en.wikipedia.org/wiki/Preferred_walking_speed) | 1,4 a 1,6 / 4 a 4,3 m/s |
| Agacharse / levantarse | Half-Life 2: 0,4 s bajar, 0,2 subir ([código](https://raw.githubusercontent.com/ValveSoftware/source-sdk-2013/master/src/game/shared/shareddefs.h)) | 0,35 / 0,35 s |
| Tirarse / levantarse | Enemy Territory no deja cambiar otra vez antes de 0,75 s, y al levantarte quedas agachado ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c)). Squad alargó el cambio, y con eso ya no se puede esquivar tirándose al suelo ([PC Gamer](https://www.pcgamer.com/squad-alpha-version-10-out-tomorrow-overhauls-player-movement-and-weapon-handling)) | 1,1 s de pie a tierra, 0,9 desde agachado / 1,3 s |
| Andar agachado | Doom 3: 80 contra 140 caminando ([código](https://raw.githubusercontent.com/id-Software/DOOM-3/master/neo/game/gamesys/SysCvar.cpp)), un 57 % [D] | 55 % de caminar |
| Arrastrarse | Enemy Territory: 21 % de su velocidad base ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c)). 14 hombres con unos 24 kg encima, después de 16 carreras cortas, hicieron 18 m a unos 2,7 km/h ([estudio](https://eprints.chi.ac.uk/8256/2/1-s2.0-S0003687025001735-main.pdf)), 0,75 m/s [D] | 0,5 m/s |

### Techos, paredes y transiciones
- **Antes de levantarse se mira si el cuerpo entra.** En Unreal, `Crouch()` y `UnCrouch()` ya lo comprueban ([documentación](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent)). Enemy Territory mira el espacio antes de tirarse y antes de levantarse ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c)). Si no entra, te quedas como estás y se avisa con un golpe suave o un sonido [D].
- **Cuerpo a tierra hay que escribirlo aparte** en Unreal: esa documentación habla de agacharse, no de tirarse [D].
- **Tirado, el cuerpo ocupa lugar a lo largo:** no se gira si las piernas chocan [D].
- **Los pasos:** de pie, agachado y tierra, en los dos sentidos; de pie a tierra pasa por agachado. Todo se puede cortar y volver, salvo tirarse [D].
- **Correr y apretar «tierra»:** o frena con un deslizón corto o no se permite. Se decide antes, no se descubre después [D].

## 3. Asomarse
Que el cuerpo se asome solo al apuntar junto a un borde está en [Asomarse solo al apuntar](juegos/asomo-desde-cobertura.md). Con teclas:

| Qué | Enemy Territory ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c)) y otros | Para empezar [E] |
|---|---|---|
| Cuánto se corre | hasta 28 unidades, con los ojos a 64; en proporción serían unos 70 cm, mucho para un torso [D] | 35 cm de pie, 30 agachado; baja 4 |
| Cuánto se inclina la vista | la mitad del corrimiento: hasta 14° [D] | 10°, y el arma lo mismo |
| Cuánto tarda | 0,2 s en ir, 0,3 en volver | 0,25 / 0,25 s |
| Contra una pared | prueba con una caja el lugar al que iría la cabeza y recorta el asomo a lo que entra | igual, con una caja de unos 30 cm, también para el arma |
| Tirar asomado | no deja, salvo granadas. *Rainbow Six Siege* se diseñó para poder apuntar y tirar siempre ([Ubisoft](https://www.ubisoft.com/pl-pl/game/rainbow-six/siege/news-updates/4MERFPCTtVYWfVgtrZX6iu/behind-the-wall-series-cover-and-lean), antes de su salida) | **sí:** es para lo que sirve [D] |
| Moverse asomado | sin paso al costado; con adelante o atrás, se endereza. En *Siege* se puede caminar inclinado (Ubisoft) | despacio, al 60 %; correr endereza |
| Tirado | no deja. En *Siege*, sí (Ubisoft) | no en la primera versión |
| De a poco | Tarkov, con Alt y A o D ([teclas, 2020](https://gist.github.com/xXPhenomXx/f6fce8b49b247a1c3fc6e9c9511e8c4b)); *Ready or Not*, con Alt y WASD ([guía](https://itemlevel.net/ready-or-not-how-to-sprint-free-lean-canted-sight-guide)) | más adelante, si se pide |

- **Machacar las teclas:** en *Siege*, alternar agacharse e inclinarse muy rápido hacía difícil acertarle a un jugador, y Ubisoft buscó cómo frenarlo ([PC Gamer](https://pcgamer.com/ubisoft-targets-rainbow-six-sieges-crouch-and-lean-spam-for-future-fix)). Un tiempo de ida y vuelta que no se saltea debería alcanzar [D].
- **Lo que ven los demás coincide:** si la cabeza se asoma, el cuerpo que ve el enemigo y el lugar donde pegan las balas también [D].

## 4. El arma en cada postura
Que agachado se apunta mejor que de pie, y tirado mejor todavía, lo dice [Arma 3](https://dev.arma3.com/post/oprep-weapon-sway-fatigue). El resto es para empezar.

| Postura | Tirar [E] | Apuntar [E] | Recargar [E] | Vaivén al apuntar [E] |
|---|---|---|---|---|
| De pie | sí | sí | sí | 100 % |
| Caminando | sí | sí, tarda más | sí | 150 % |
| Corriendo | no; 0,25 s para estar listo | no | no | — |
| Agachado | sí | sí | sí | 70 % |
| Tierra, quieto | sí | sí | sí | 40 % |
| Arrastrándose | no | no | se corta | — |
| Saltando o cambiando de postura | con mucha dispersión: la bala se abre de donde apuntas | no | sigue si ya estaba | — |
| Asomado | sí | sí | sí; se endereza si hay pared | 90 % |

## 5. Aliento y carga
| Juego | Cuánto corre | Cómo vuelve | La carga |
|---|---|---|---|
| Enemy Territory ([código](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c), [tope](https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_public.h)) | 4 s [D] | unos 25 s de vacío a lleno; el primer cuarto, más lento [D] | no la mira en esa cuenta |
| Doom 3 ([código](https://raw.githubusercontent.com/id-Software/DOOM-3/master/neo/game/gamesys/SysCvar.cpp)) | 24 s hasta vaciarse, frenando de a poco | 32 s [D] | — |
| Arma 3, aliento ([nota de 2015](https://dev.arma3.com/post/oprep-core-mechanics-refinement)) | menos cuanto más llevas; con demasiado, nada | igual de rápido con cualquier carga | también suma vaivén |
| Arma 3, el sistema anterior ([nota de 2014](https://dev.arma3.com/post/oprep-weapon-sway-fatigue)) | correr agachado o con el arma levantada cansa más | quieto, más que caminando; cargado al máximo, casi nada | subir pendientes cansa más |
| Tarkov ([parche 0.12.4, 2020](https://www.dexerto.com/escape-from-tarkov/escape-from-tarkov-update-0-12-4-patch-notes-overweight-system-more-1340788/)) | piernas: correr, saltar, cambiar de postura. Brazos, aparte: apuntar, golpear, tirar granadas | — | más ruido, menos velocidad, más gasto |

- **Para empezar** [E]: 20 a 25 s corriendo sin carga; de vacío a lleno en 10 a 15; sin aliento no se corre hasta recuperar un tercio.
- **Se cuenta con la respiración** antes que con una barra [D].
- **Con la mochila llena,** más inercia, más ruido y más gasto antes que prohibir correr [D].
- El hambre, el frío y el sueño, en [Cuánto aguanta el cuerpo](juegos/aguante-del-cuerpo.md).

## 6. Teclas
Lo que dice cada lista; «no figura» es que esa lista no la nombra, no que el juego no la tenga.

| Juego | Saltar | Agacharse | Tierra | Asomarse | Usar |
|---|---|---|---|---|---|
| Metro Exodus ([lista](https://www.shacknews.com/article/109962/all-pc-keybindings-for-metro-exodus)) | Espacio | Ctrl; C alterna | no figura | no figura | **E** |
| S.T.A.L.K.E.R. 2 ([lista](https://www.shacknews.com/article/142305/stalker-2-controls-keybindings)) | no figura | Ctrl | no figura | Z / C | **F** |
| Tarkov ([teclas, 2020](https://gist.github.com/xXPhenomXx/f6fce8b49b247a1c3fc6e9c9511e8c4b)) | no figura | C; con la rueda, de a poco | X | Q / E | no figura |
| Insurgency: Sandstorm ([lista](https://www.magicgameworld.com/insurgency-sandstorm-controls/)) | Espacio | Ctrl | Z | Q / E | **F** (recoger) |
| Gray Zone Warfare ([lista](https://shacknews.com/article/139758/pc-keybindings-gray-zone-warfare)) | Espacio | C; Ctrl y la rueda, de a poco | X | Q / E | **F** |

**La E para usar y para asomarse:** en estas listas ninguno la comparte. Si hace falta, las salidas y su costo [D]:

| Salida | Costo |
|---|---|
| Usar pasa a la F | se reaprende, y hay que mudar lo que estaba en la F |
| La E usa si miras algo usable; si no, asoma | asomándote junto a una puerta, la abres sin querer |
| Un toque usa, mantener asoma | asomarse llega tarde, justo cuando importa |

## El orden
Es deducción [D].
1. **Separar las dos intensidades,** vista y manos, antes de tocar valores.
2. **Posturas,** con su altura y su choque: que no se atraviese un techo.
3. **Saltar y aterrizar.**
4. **Asomarse,** con el recorte contra la pared.
5. **Qué se permite con el arma** en cada una.
6. **Aliento y carga.**
7. **Opciones,** y teclas que se puedan cambiar.

## Cómo comprobarlo
Un cuarto con escalones, huecos bajos (de 1,2 y 0,7 m de alto [E]), una esquina, una mesa baja y una puerta [D].
- **Sola, la IA:** en ninguna postura la cabeza cruza paredes ni techo; con la vista en 0 la cámara no se mueve al andar y las manos sí; asomado, la bala va adonde está la mira; los saltos seguidos respetan la espera; los tiempos dan igual a 30 y a 144 cuadros por segundo, que son las imágenes que dibuja la PC.
- **Con alguien jugando:** cinco minutos asomándose y tirando; media hora para el mareo; y si distingue una postura de otra sin que nadie se lo diga [E].

## Errores comunes
Es deducción [D].
- Ajustar centímetros de vista esperando que se note, con las manos tapando la diferencia.
- Que apagar el balanceo apague también el de las manos: la imagen queda muerta.
- Levantarse dentro de una mesa, o asomar la cámara a través de una pared.
- Asomarse sin poder tirar, en un juego de cubrirse.

## Lo que no se encontró
- **Cuánto se mueven la vista y las manos** en Metro Exodus, S.T.A.L.K.E.R. 2, Tarkov o cualquier juego actual: nadie lo publica en lo leído. Por eso los valores de arriba son estimados.
- **Alturas y tiempos** de salto, cuerpo a tierra y asomo de juegos actuales.
- **Si marea más subir y bajar o ir de costado,** en una pantalla común.
- **Cuánto salta una persona cargada:** los 0,40 m son estimados.

## Temas que faltan
- El cuerpo que se ve al mirar abajo, y su sombra en cada postura.
- Cómo se anima el asomo en los personajes que no son el jugador.
- Moverse, agacharse y asomarse con mando.

## Dónde buscar más
- Movimiento de Enemy Territory, con posturas y asomo: https://raw.githubusercontent.com/id-Software/Enemy-Territory/master/src/game/bg_pmove.c
- Qué marea y qué dejar apagar: https://gameaccessibilityguidelines.com/avoid-or-provide-option-to-disable-any-difference-between-controller-movement-and-camera-movement/
