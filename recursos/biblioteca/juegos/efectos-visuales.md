# Los efectos visuales de un juego

**Resumen:** la página general de los efectos visuales de cualquier juego: qué son y para qué están, forma, valor, color y tiempo, cómo se leen muchos a la vez y se distingue lo propio, lo enemigo y lo peligroso, con qué se hacen (partículas, hojas de cuadros, materiales, calcomanías), las familias (humo, fuego, explosiones, fogonazos, impactos, sangre, agua, clima, magia, curas, premios, ambiente), estilos 2D y 3D, costo, destellos y accesibilidad, qué sale mal y cómo se comprueba. Antes de producir o comprar efectos, y cuando no se entiende qué pasó o tapan la pantalla. Juego · escritorio.
**Clase:** tema
**Para:** juego · escritorio
**Se aplica:** al empezar a pensar el humo, el fuego, los impactos, la magia o el clima de un juego de cualquier género, antes de producir o comprar efectos, y cuando no se entiende qué pasó, tapan la pantalla o marean.
**Fuente:** propia, una investigación con el enlace de cada dato al lado, en nuestras palabras
**Revisada:** 2026-12-27

**Qué está probado:** nada se midió en un juego propio. Es lo que cuentan equipos de juegos, guías de estilo, documentación de motores (los programas con los que se arman los juegos) y normas de accesibilidad. **Deducción:** marca lo que sacamos nosotros, sin fuente. La lista de temas se cotejó con la [guía de efectos de League of Legends](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf) (juego, valor, color, formas, tiempo), los [principios de VFX Apprentice](https://www.vfxapprentice.com/blog/five-artistic-principles-gaming-vfx) (suma composición), el índice del libro de efectos dibujados [*Elemental Magic*, de Joseph Gilland](https://www.routledge.com/Elemental-Magic-Volume-I-The-Art-of-Special-Effects-Animation-1st-Edition/Gilland/p/book/9780240811635) (líquidos, fuego, humo, explosiones, magia) y el [módulo de efectos visuales de la Universidad de Surrey](https://catalogue.surrey.ac.uk/2026-7/module/DMA2019) (partículas, fluidos, clima, rendimiento).

## En corto
- **Un efecto primero informa** (qué pasó, dónde, de quién, cuánto) y después adorna.
- **Se lee por forma, valor, color y tiempo.** Si todo brilla, nada se ve.
- **Lo importante, fuerte; el resto, apagado y corto.**
- **El área que se dibuja es la que pega.**
- **Lo caro suele ser la transparencia encimada,** no la cantidad sola.
- **Ningún destello peligroso,** y lo que sacude o tapa, que se pueda bajar.

## Qué es, y en qué se distingue
Un **efecto visual** (*visual effect*, **VFX**) es lo que se ve moverse y no tiene una forma fija: humo, fuego, chispas, agua, un golpe, un hechizo. Un artista de *Hearthstone* lo define como [animar cosas sin forma, como el fuego y el agua](https://www.screenhub.com.au/news/features/making-magic-behind-the-vfx-that-empowers-the-players-of-hearthstone-262603-1429647/).

| Disciplina | Se ocupa de | Dónde |
|---|---|---|
| **Animación** | Cuerpos y objetos con esqueleto o dibujo propio | [La animación](juegos/animacion.md) |
| **Luz e imagen** | La iluminación y los filtros sobre toda la pantalla | [Luz, cámara e imagen](juegos/luz-y-camara.md) |
| **Dirección de arte** | El estilo al que todo se ajusta | [La dirección de arte](juegos/direccion-de-arte.md) |
| **Efectos** | Lo que aparece, cambia y se va | Esta página |

Se cruzan: un efecto puede emitir luz y ser parte del golpe de una animación (**deducción**).

## Para qué está
| Función | Ejemplo |
|---|---|
| **Avisar** | El [círculo amarillo de *God of War Ragnarök*](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite) que crece sobre el enemigo para marcar cuándo desviar el golpe |
| **Dar peso** | En *Dead Cells*, ataques de [pocas poses, donde los efectos dan el movimiento y la fuerza](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) |
| **Contar** | En *Ghost of Tsushima*, el [barro y la sangre se van pegando a la ropa](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| **Guiar y ambientar** | En el mismo juego, el [viento de hojas señala adónde ir](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/), sin flecha en pantalla |
| **Premiar** | Abrir un sobre en *Hearthstone*: [unas dos semanas de trabajo de efectos](https://www.screenhub.com.au/news/features/making-magic-behind-the-vfx-that-empowers-the-players-of-hearthstone-262603-1429647/) |

Un efecto puede vivir **dentro del mundo** (*diegético*: un hechizo que los personajes ven) o ser solo para quien juega (un número de daño, el círculo de arriba). [Ninguno es mejor](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite): se elige según qué hay que entender.

## Las bases
| Base | Qué pedirle |
|---|---|
| **Forma y silueta** (su contorno) | Que se reconozca sin detalle. En *Halo Infinite* [cada arma tiene su forma de fogonazo](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite) y se sabe cuál dispara aunque no se vea |
| **Valor** (cuán claro u oscuro) | Más contraste, más atención. League [evita el blanco y el negro puros](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf), que se confunden con escenario e interfaz |
| **Color y saturación** (cuán vivo) | Dice el tema y el tipo. Con dos colores opuestos, [uno manda y el otro acompaña](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf) |
| **Escala** | El tamaño dice el área y la fuerza; en *Ragnarök* las partículas de una puerta de viaje [crecen con la distancia](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite) para que se vea de lejos |
| **Dirección** | Hacia dónde va. Un proyectil con la [cola difuminada](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) se entiende aun quieto |
| **Composición** (qué mira primero el ojo) | Un centro claro y el resto alrededor: [League sube el brillo al centro de una bomba](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf) para marcar dónde duele |

### El tiempo y el ritmo
| Tramo | Qué pasa |
|---|---|
| **Anticipo** (*anticipation*) | Algo avisa: se junta energía, brilla el arma |
| **Golpe** (*burst*, impacto) | Lo principal, rápido y fuerte |
| **Disipación** (*dissipation*) | Se apaga: pierde brillo, color, tamaño u opacidad (se vuelve transparente) |

- La guía de League pide que [todo efecto tenga anticipo y disipación](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf), con la salida más apagada que el golpe.
- **No ir a velocidad pareja:** un tiempo lineal resulta menos interesante (misma guía). Las explosiones de *Halo Infinite* [crecen de golpe y siguen creciendo despacio](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite): se imita el gas que estalla y se frena, y da tiempo a ver el tamaño.
- **Quitarlo apenas cumplió:** lo que se queda tapa al siguiente.

## Cuando hay muchos a la vez
- **Jerarquía:** lo más importante del momento llama más. League ordena de [lo que está en reposo a la habilidad definitiva (la más fuerte de un personaje)](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf), que tiene la mayor saturación, tamaño y opacidad (cuánto tapa lo de atrás).
- **Dentro de cada efecto,** una parte principal (silueta clara, mucho contraste, opaca) y otras secundarias (chicas, borrosas, transparentes) (misma guía).
- **Más importa si** hace más daño, inmoviliza, [se puede esquivar o cambia cómo se juega](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/).
- **Los adornos pagos no pueden leerse peor** que el original, ni dar ventaja (misma nota).
- **Revisar en todos los escenarios:** un efecto que se lee en uno [desaparece en otro](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/).

### Lo propio, lo enemigo, lo que daña y lo que ayuda
| Qué separar | Cómo |
|---|---|
| **Aliado y enemigo** | Un código fijo. *Valorant* [ilumina el borde de los enemigos en rojo y el de los aliados en azul](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity) (sobre los personajes, con la misma lógica para efectos, **deducción**) |
| **Peligro** | El borde del área bien visible y **del tamaño real**: League muestra una definitiva que [dibujaba más de lo que pegaba y confundía](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf) |
| **Ayuda** | Su propia paleta y movimiento, por ejemplo hacia arriba y lento (**deducción**); la guía de League tiene una paleta de cura |
| **Tipos** | *Halo Infinite* [agrupa armas en cuatro elementos, cada uno con su color](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite) |

**Nunca solo el color:** [sumar forma, ícono, patrón o texto](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103), y si el color es la vía principal, dejar elegirlo.

## Con qué se hacen
| Técnica | Qué es | Sirve para |
|---|---|---|
| **Partículas** (*particles*) | Muchas piezas chicas que un **emisor** lanza, cada una [con vida fija, velocidad y tamaño con algo de azar y un color que cambia mientras vive](https://docs.godotengine.org/en/stable/tutorials/3d/particles/index.html) | Chispas, polvo, lluvia |
| **Carteles** (*billboards*) | Imágenes planas que giran para mirar a la cámara | La mayoría del humo (**deducción**) |
| **Hojas de cuadros** (*flipbook*, *sprite sheet*) | Una imagen con los cuadros de una animación, que se pasan en orden | [Humo, fuego y explosiones](https://docs.godotengine.org/en/stable/tutorials/2d/particle_systems_2d.html) |
| **Simulación horneada** (*baked simulation*) | La física se calcula antes y se guarda como imágenes (horneado) | Fuego y humo que no se podrían calcular en vivo |
| **Mallas** | Formas en 3D con una textura (la imagen que las cubre) que se mueve | Ondas, tornados, chorros |
| **Estelas** (*trails*) | Una cinta que sigue a algo | Espadas, proyectiles |
| **Calcomanías** (*decals*) | Imágenes pegadas sobre una superficie | Agujeros, manchas, quemaduras |
| **Materiales que se mueven** (*shaders*) | Programas que dicen cómo se ve cada punto de una superficie | Agua, portales, líquido en una botella |
| **Luz** | Una luz breve junto al efecto | Fogonazo, fuego |
| **Efectos de pantalla** | Sobre toda la imagen: destello, borde rojo, desenfoque | Daño recibido, velocidad |

- **Mezcla aditiva y transparencia:** la primera suma luz (sirve para fuego y magia; sobre fondo claro se pierde) y la segunda cubre (humo) (**deducción**).
- **Partículas suaves** (*soft particles*): se [desvanecen al acercarse a una pared o al piso](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles) para que no se vea el corte del cartel.
- **Fundir cuadros** de una hoja: con **vectores de movimiento** (un dato de cuánto se corre cada punto de un cuadro al otro, [aquí cómo se arma](https://80.lv/articles/tutorial-motion-vectors-for-time-warping-image-sequences)) el paso puede verse continuo con menos cuadros (**deducción**).

## Las familias
Para cada una: qué dice, qué la hace creíble y un ejemplo. Donde no hay enlace en las dos primeras columnas es **deducción**.

| Familia | Qué comunica | Qué la hace creíble | Ejemplo |
|---|---|---|---|
| **Humo** | Algo arde o estalló; tapa; marca un lugar | Se infla, sube, sigue el viento y se deshace | En *Ghost of Tsushima*, [el humo sigue el viento y marca misiones de lejos](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| **Fuego** | Peligro, calor, refugio | Parpadea, ilumina alrededor, suelta brasas y humo | El mismo juego: las fogatas [empujan las hojas hacia arriba](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) para que no queden sin quemarse al lado |
| **Chispas** | Metal, electricidad, roce duro | Rápidas, caen, rebotan, duran poco | En *Ghost of Tsushima*, [también las chispas siguen el viento](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| **Polvo y barro** | Peso, caída, paso | Del color del suelo, sale en la dirección del golpe | [El barro de *Tsushima*](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| **Explosiones** | Área, fuerza, daño | Destello, bola que crece rápido, humo y restos que quedan | Barriles de *Halo Infinite*, cuya [bola de fuego muestra el alcance](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite) |
| **Fogonazos** | Que se disparó, desde dónde, con qué | Muy corto, distinto cada vez, ilumina cerca. El real tiene [varias partes; la más grande es gas sin quemar que prende afuera](https://en.wikipedia.org/wiki/Muzzle_flash) | *Halo Infinite*: [casi nunca tapan la mira y apuntan hacia donde se tira](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite) |
| **Impactos** | Acertó, contra qué | Cada material contesta distinto y siempre igual | *Battlefield V*: si la bala atraviesa saltan trozos del lado de quien se cubre ([la guía de impactos](juegos/impacto-de-balas-y-golpes.md)). Visto de lado o en 2D, un destello en el punto de contacto (**deducción**) y una pausa ([Controles](juegos/controles-y-sensacion.md)) |
| **Sangre** | Herida y gravedad; el tono del juego | Cae con peso, mancha, se diluye en agua | *Tsushima*: en el agua [las gotas se abren en nubes que siguen la corriente](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |
| **Agua y salpicaduras** | Profundidad, paso, frío | Corona de gotas y anillos que se abren | *Half-Life: Alyx*: el líquido de las botellas es [un material, sin simulación](https://uploadvr.com/alyx-liquid-shaders/) |
| **Lluvia, nieve, niebla** | Hora, estado de ánimo, menos visión | Ver abajo | *Remember Me* (ver abajo) |
| **Magia y energía** | Tipo, poder, quién la lanza | Reglas propias y constantes; centro brillante | [Las paletas por tema de League](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf); [*Hades*, estilizado](https://80.lv/articles/a-behind-the-scenes-look-at-the-effects-in-hades) |
| **Curas y mejoras** | Qué mejoró y por cuánto dura | Envuelve al personaje sin taparlo; la duración se ve | El color de cura de la guía de League |
| **Interfaz y premios** | Ganaste, subiste, falta | Sale de donde pasó y viaja al contador | [*Hearthstone*](https://www.screenhub.com.au/news/features/making-magic-behind-the-vfx-that-empowers-the-players-of-hearthstone-262603-1429647/), que con efectos explica reglas difíciles en segundos |
| **Ambiente** (hojas, insectos, motas) | Que el lugar está vivo, hay viento | Pocas, sin brillar, reaccionan a quien pasa | *Tsushima*: [hojas, ranas y cangrejos que se apartan](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |

- **La lluvia real** ([observaciones para *Remember Me*](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/)): las gotas casi no se ven salvo contra una luz; las rayas largas son el desenfoque del ojo o la cámara; los anillos salen solo donde hay agua juntada; lo mojado se oscurece y brilla más, y no todo seca igual. Cómo se comporta solo, en [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md); cómo se hacen de punta a punta, en [La lluvia y la nieve](juegos/lluvia-y-nieve.md).
- **Premiar puede engañar.** En las tragamonedas, perder parte de la apuesta con fanfarria [se siente como ganar y hace creer que se ganó más veces](https://pmc.ncbi.nlm.nih.gov/articles/PMC8144080). No festejar lo que no es un premio (**deducción**).
- **La sangre pesa en la edad recomendada:** ESRB (la clasificación de EE. UU.) distingue [sangre «animada» (irreal) de sangre y vísceras](https://www.esrb.org/ratings-guide/). Ofrecer apagarla (**deducción**).

## Mirar la realidad y exagerar
- **Primero mirar:** video en cámara lenta de lo que se va a hacer (**deducción**).
- **Exagerar lo que informa:** tamaño, duración del aviso, contraste. **Contener lo que molesta:** destello, sacudón, humo en la cara (**deducción**).
- **Elegir qué es exacto.** En *Ghost of Tsushima* [primó la cantidad sobre la precisión](https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-): el viento que guía casi no es más que una flecha hacia el objetivo.
- Cuánto exagerar y qué dicen los estudios, en [Controles y sensación](juegos/controles-y-sensacion.md).

## Estilos, 2D y 3D
La descripción de cada estilo es **deducción**.

| Estilo | Cómo son los efectos | Ejemplo |
|---|---|---|
| **Realista** | Simulados u horneados, luz y color apagados | *Ghost of Tsushima* |
| **Caricatura o pintado** | Formas grandes, texturas a mano, poco detalle | League pide [texturas pintadas y no fotos](https://web.archive.org/web/20260831223740/https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf) |
| **Dibujado cuadro por cuadro** | Cada estado es un dibujo | En *Cuphead* un solo ataque nuevo [podía ser más de 30 cuadros](https://gamedeveloper.com/design/the-unique-development-constraints-of-i-cuphead-i-s-painstakingly-hand-drawn-art) |
| **Pixel art** (dibujo punto por punto) | Pocos colores, pocas poses, sin suavizar. También se hacen [por código](https://www.spritefusion.com/blog/how-to-make-good-pixel-art-effects-with-claude) | Ese artículo muestra lluvia, hielo y agujeros negros |
| **3D convertido en 2D** | Se anima en 3D y se guarda como dibujos | [*Dead Cells*](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) |

En 2D no hay profundidad que ayude: el orden de capas decide qué tapa a qué, y el área de daño se ve de frente (**deducción**). La paleta del efecto no puede perderse en el fondo ([la prueba del gris](juegos/direccion-de-arte.md)).

## Junto con animación, sonido, vibración y cámara
- **En el mismo instante:** la animación avisa en qué cuadro pasa cada cosa ([marcas](juegos/animacion.md)) y ahí arrancan efecto, [sonido](juegos/sonido.md) y vibración.
- **El efecto no carga solo con el golpe:** reacción, pausa y cámara pesan tanto o más ([impactos](juegos/impacto-de-balas-y-golpes.md)).
- **Cámara quieta si el efecto ya dice;** la sacudida, corta y apagable.

## Cuánto cuesta y cómo se baja
La causa típica es la **sobrepintura** (*overdraw*): varias capas transparentes encimadas obligan a calcular el mismo punto muchas veces. Un solo cartel grande cerca de la cámara [puede cubrir la pantalla entera](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles).

| Palanca | Cómo |
|---|---|
| **Presupuesto** | Según [cuántos pueden verse a la vez](https://www.pocketgamer.biz/vfx-optimisation-in-midcore-games-commonly-overlooked-techniques-and-advanced-methods/). En el juego de celular *Kingdom Clash*, con ejércitos grandes, hay efectos con un límite de 3 a 10 partículas |
| **Detalle en la imagen** | El mismo equipo bajó un impacto de 30 partículas a 2 horneándolo en dos imágenes; vale para efectos chicos, rápidos y frecuentes |
| **Menos aire** | Recortar el espacio vacío de la textura o ajustar la forma del cartel: se calcula aunque no se vea (misma nota) |
| **Menos resolución** | Dibujar humo en un tamaño menor y ampliarlo; [pueden quedar halos o bordes toscos](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles) |
| **Reusar y recortar** | En *Unreal*, [topes por tipo, apagar por distancia y reutilizar efectos](https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-and-best-practices-for-niagara) en vez de crearlos cada vez |
| **Procesador o placa de video** | La placa admite más; en celulares a veces conviene el procesador ([Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-and-best-practices-for-niagara)). Medir |

Bajar por nivel de calidad sin quitar información: en *Valorant* se [renunció a sombras dinámicas porque quien juega en bajo las perdería](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity).

## Que no dañe: destellos, mareo y color
- **Destellos** (lo general también está en [Luz, cámara e imagen](juegos/luz-y-camara.md)): unas 1 de cada 4000 personas [puede tener una convulsión](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118) con luces o dibujos que parpadean. Xbox considera que falla: más de unos **3 destellos por segundo** que ocupen **cerca del 20 %** de la pantalla; el **rojo intenso** exige más cuidado; y también las **rayas de mucho contraste** grandes. Prefiere quitarlos a avisar.
- La norma web [WCAG](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) usa el mismo tope de 3, con su propia medida del área. Para revisar videos existe la prueba Harding (citada por Xbox).
- **Caso:** *Cyberpunk 2077* salió en 2020 con escenas de luces que [le provocaron una convulsión a una periodista](https://www.gameinformer.com/2020/12/11/new-cyberpunk-2077-update-addresses-major-epilepsy-issue); un parche bajó frecuencia e intensidad. Las armas automáticas se miran igual ([impactos](juegos/impacto-de-balas-y-golpes.md)).
- **Mareo y distracción:** poder [apagar o graduar sacudidas, desenfoque y líneas de velocidad](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), y sacar lo que parpadea detrás de un texto. El mareo, en [Controles y sensación](juegos/controles-y-sensacion.md) y [El jugador](juegos/jugador.md).
- **Daltonismo:** ver arriba. Los simuladores ayudan pero [no reemplazan probar con personas](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103).
- **Opciones:** bajar efectos propios y ajenos, y sangre. El equipo de *Marvel Rivals* [atenuó efectos de varios héroes porque no se entendía la pelea](https://www.pcgamer.com/games/third-person-shooter/marvel-rivals-is-making-some-big-visual-changes-to-cut-down-on-battlefield-chaos-which-is-wonderful-because-my-old-brain-cant-handle-that-level-of-overstimulation/).

## Según género, aparato y equipo (deducción salvo enlace)
| Caso | Lo que manda |
|---|---|
| Pelea, disparos, competitivo | Leer antes que lucir; poca persistencia |
| Aventura y narrativo | Ambiente y clima que sostienen el lugar |
| Estrategia y gestión | Cientos de efectos chicos; presupuesto por cantidad |
| Granja, rompecabezas, cartas | Premios suaves y claros |
| **Celular** | Pantalla chica y menos fuerza: pocas partículas, probar en un teléfono viejo |
| **Realidad virtual** | Cada efecto tiene que [verse bien en los dos ojos, a la profundidad correcta](https://developers.meta.com/horizon/design/display/); a corta distancia el cartel plano se nota; [destellos bruscos incomodan y se pide al menos 60 cuadros por segundo, ideal 90](https://developers.meta.com/horizon/design/lighting-and-effects/) |
| Una persona sola | Pocas piezas reusables y un estilo que se pueda terminar |
| Equipo chico en juego grande | Automatizar: en *Tsushima* fueron [dos personas casi todo el desarrollo](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/), con efectos puestos por reglas según el terreno |

## En qué orden se hace (deducción)
1. **Lista:** qué hecho del juego pide efecto, qué tiene que entenderse y qué importancia tiene.
2. **Reglas de estilo** en una hoja: colores por tipo, aliado y enemigo, duraciones, límites.
3. **Borrador** con formas simples dentro del juego, para probar el tiempo.
4. **Forma y silueta;** después textura, color y luz.
5. **Sincronizar** con animación, sonido y cámara.
6. **Medir** en el peor caso y bajar.
7. **Revisar** destellos, daltonismo y opciones.

Cuánto lleva: en *Hearthstone* la mayoría de los efectos, como los de una carta legendaria (de las más raras), [ocupan como una semana](https://www.screenhub.com.au/news/features/making-magic-behind-the-vfx-that-empowers-the-players-of-hearthstone-262603-1429647/).

## Qué sale mal
| Falla | Caso o remedio |
|---|---|
| El dibujo no coincide con lo que pega | El caso de League de arriba |
| Parece esquivable y no lo es | Un [círculo grande de League sugería más escape del que había](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) |
| No se ve al empezar | Un adorno de *Jhin* aparecía desvanecido; [ajustaron las líneas](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) |
| Confunde estado y adorno | Un aspecto de *Leona* brillaba siempre y no se sabía si tenía una habilidad activa (misma nota) |
| Demasiado a la vez | Bajar lo secundario; el caso de *Marvel Rivals* |
| Destellos peligrosos | El caso de *Cyberpunk 2077* |
| Tirones al haber muchos | Ver › Cuánto cuesta |
| Cosas que ignoran el mundo | En *Tsushima* las hojas quedaban sin quemarse al lado de la fogata hasta que [la fogata sopló hacia arriba](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) |

## Cómo se comprueba
- **Sin color y entrecerrando los ojos:** ¿se entiende qué pasó?
- **Cuadro por cuadro** y contando destellos (la guía de impactos trae un [medidor](juegos/impacto-de-balas-y-golpes.md)).
- **El peor momento:** todos usando todo, en cada escenario.
- **Ver la sobrepintura y los tiempos** con la herramienta del motor, en el aparato más débil que se quiera soportar.
- **Alguien que no lo hizo** dice qué vio, de quién era y si podía esquivarlo.
- **La IA puede comprobar sola:** que cada hecho tenga su efecto, que el radio dibujado sea el de la regla, cuántas partículas hay vivas.

## En qué no están de acuerdo
No hallamos una disputa publicada entre quienes hacen efectos con dos posturas claras. Hay tensiones:
- **Lucir o entender.** Riot cuenta que [a veces se pasa](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) buscando el mejor aspecto y que no sube todo al máximo.
- **Cuánto exagerar** la respuesta: hay estudios y charlas a favor y en contra ([Controles y sensación](juegos/controles-y-sensacion.md)).
- **Dentro del mundo o en la interfaz:** depende del juego, como se vio arriba.

## Lo que no se sabe
- No se leyeron los libros: de *Elemental Magic*, el índice. La charla de efectos de *Diablo III* está en video y no se vio.
- No hay medidas comparables de duraciones de efectos entre juegos.
- Con una sola fuente: casi todos los datos de cada juego.
- Los ejemplos pesan hacia computadora y consola; de celular hay uno medido y de realidad virtual, poco. Nada de granja ni de gestión.
- Los trabajos de League y Halo son de equipos grandes; no se sabe cuánto vale para uno solo.

## Temas que faltan
- **Lectura y jerarquía:** códigos de color, propio, enemigo y peligro; casos: una pelea de equipo, un área de daño.
- **Tiempo de un efecto:** anticipo, golpe y disipación; casos: un golpe, una explosión.
- **Partículas y hojas de cuadros:** casos: hornear un impacto, fundir cuadros.
- **Materiales que se mueven:** casos: portal, líquido, escudo.
- **Humo y fuego:** casos: fogata, incendio, columna de humo.
- **Explosiones:** casos: barril, granada, edificio.
- **Fogonazos:** por arma, con lo real; casos: el fogonazo de un disparo en varios juegos.
- **Impactos:** por material y por estilo; casos: el impacto de un disparo, un espadazo en 2D.
- **Chispas y electricidad:** casos: metal contra metal, cable cortado.
- **Polvo, barro y huellas:** casos: un aterrizaje, pisadas.
- **Sangre y heridas:** casos: opciones y clasificación.
- **Agua:** casos: salpicadura, río, mojarse.
- **Clima que se ve:** lluvia, nieve, niebla, relámpago; casos: una tormenta (con [Clima, física y sistemas](juegos/naturaleza-y-sistemas.md) y sonido).
- **Magia y energía:** casos: un hechizo de fuego, uno de hielo, un escudo.
- **Curas, mejoras y estados:** casos: veneno, escudo que se gasta.
- **Ambiente:** hojas, insectos, motas; casos: un bosque, una cueva.
- **Interfaz y premios:** con [la interfaz](juegos/interfaz.md); casos: subir de nivel, una combinación en un rompecabezas.
- **Efectos en 2D y pixel art:** casos: una explosión en 8 cuadros.
- **Costo por aparato:** casos: celular, realidad virtual.
- **Destellos y mareo:** cómo revisar; casos: un arma automática, un rayo.

## Dónde buscar más
- La guía de estilo de efectos de League of Legends: https://web.archive.org/web/20260524210202/https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/
- Cómo se usan los efectos como herramienta de diseño: https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite
- Los efectos de *Ghost of Tsushima*: https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/
