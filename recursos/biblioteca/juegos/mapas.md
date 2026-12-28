# Diseñar un mapa, de lo grande a lo chico

**Resumen:** diseñar un mapa o un nivel: los pasos en orden, qué cambia según el tipo de juego, orientarse, tensión y descanso, combate, atajos y bordes, cómo se reparten siete mapas famosos y una lista para revisarlo. Antes de construir un mapa y al revisarlo. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al diseñar el mapa o los niveles de un juego que se camina en primera o tercera persona, antes de construir nada, y al revisar uno que ya está.
**Fuente:** propia, una investigación (T-364) con las fuentes numeradas de abajo, en nuestras palabras; las abrió y corrigió otra IA. Cuatro no abrieron (24, 25, 26 y 29) y van con **(resumen)**
**Revisada:** 2026-12-26

Es una parte de `juegos/mundos.md`, la página general.

**Qué está probado:** nada de esto se midió en un juego propio: es lo que cuentan los estudios, los diseñadores y los mapas de otros. Cómo generar un mapa que cambia y cómo armar casas por piezas está en `juegos/mundo.md`; cómo se arma un paisaje que se crea, según la región y la época, en `juegos/generar-mundos.md`.

## En corto
- **Un mapa se decide de lo grande a lo chico:** para qué sirve, qué se hace en él, cómo se reparte, un modelo gris que se camina y recién después el arte. Lo caro es amueblar un lugar que después hay que mover.
- **El plano en papel no dice si el mapa funciona.** Lo dice caminarlo en gris, y alguien que no lo conoce.
- **Cada lugar contesta cuatro cosas:** para qué voy, qué me puede pasar, cómo lo veo venir y por dónde me voy.
- **La tensión necesita descanso.** Un mapa todo peligroso cansa; uno todo tranquilo aburre. Se dibuja el sube y baja de una salida entera, no solo el de cada lugar.
- **Una zona nueva tiene que cambiar cómo jugás,** no solo cómo se ve.
- **Los mapas famosos comparten varias cosas:** un borde natural, agua que separa con pocos cruces, la ciudad sobre el agua y un comienzo en un costado. Algunos, además, algo altísimo a la vista y lo peor en un rincón.
- **Casi no hay medidas oficiales** de coberturas, entradas o distancias entre lugares. Las que se encontraron están acá con su origen; las demás se miden en el propio juego.

**Cómo leer los datos.** **[E]** lo contó alguien del estudio que hizo ese juego, o de su editora. **[D]** lo escribió un diseñador o un docente como consejo general. **[I]** investigación académica. **[A]** aficionado, guía o prensa. **[N]** deducción nuestra. **(resumen)**: la página no abrió y el dato sale del resumen del buscador. Los números entre corchetes llevan a › Fuentes.

## 1. Los pasos, en orden
El orden sale del *Level Design Book* [1] y de las ocho preguntas de Pascal Luban para mundos abiertos [2]; la tabla los junta **[D][N]**.

| Paso | Qué se decide | Se pasa al siguiente cuando… |
|---|---|---|
| 1. Para qué | Qué siente y qué hace el jugador; si es un mapa o varios; si se llega a todo desde el principio; si orientarse es parte del desafío | Se dice en una frase |
| 2. Las medidas del jugador | Cuánto mide, camina, corre y salta; desde dónde lo ven y lo oyen; a cuánto le tiran | Están escritas: el resto se mide con ellas |
| 3. El mundo | Quién construyó esto, quién vive ahora y qué puede cambiar el jugador [3] | Cada lugar tiene un motivo para estar ahí |
| 4. Las zonas y el ritmo | Qué amenaza, recurso o forma de jugar trae cada zona; dónde aprieta y dónde afloja | Hay un dibujo de burbujas y la tensión de un recorrido |
| 5. El plano | Bordes, alturas, agua, caminos, señas, lugares, entradas y salidas. Conviene hacer varios bocetos y elegir | Se recorren en el papel las salidas típicas |
| 6. El modelo gris | Todo con cajas, a tamaño real, caminable | Alguien de afuera lo recorre sin ayuda |
| 7. Lo que pasa | Quién aparece, dónde y por qué; qué se encuentra | Cada lugar se jugó de más de una manera |
| 8. La luz y el arte | Qué se ve primero, dónde está oscuro, muebles, suciedad, sonido | Se sigue entendiendo por dónde ir |
| 9. Probar y corregir | Dónde se pierden, mueren o se aburren | Siempre: se vuelve al paso que haga falta |

- **Por qué el arte va al final:** decorar temprano fija los errores, porque cuesta tirar lo que quedó lindo [1] **[D]**.
- «Un dibujo del plano no te puede decir si tu nivel funciona» [1] **[D]**.
- STALKER 2 armó primero en bruto el mapa entero [4] **[E]**. En The Witcher 3 la historia daba la base de cada zona, y se probaba con bloques grises; en esas vueltas, una montaña que tapaba un lugar se cambió por un lago y una aldea [5] **[E]**. En GTA V armaron todo rápido y lo pulieron por pasadas [6] **[E]**.

## 2. Qué cambia según el tipo de juego
Los ejemplos tienen fuente; la comparación es nuestra **[N]**.

| Tipo | Qué sostiene al mapa | Qué se cuida más | Un ejemplo |
|---|---|---|---|
| **Supervivencia en mundo abierto** | Cuánto te arriesgás a alejarte del refugio | Recursos con sentido, refugios de paso, clima, volver a tiempo | The Long Dark no te lleva de la mano [7] **[E]**, y te orientás con señas como el humo o los carteles [2] **[D]**. En DayZ lo valioso está tierra adentro, lejos de la costa donde empezás [8] **[A]** |
| **Disparos con niveles** | Una cadena de encuentros con descansos | Coberturas, flancos, qué se ve al entrar | Metro Exodus alterna niveles grandes y chicos: «large, smaller, large, smaller» [9] **[E]** |
| **Sigilo** | Mirar, planear, entrar y poder arreglar un error | Varias entradas, escondites, ningún callejón sin salida | Un diseñador que trabajó en Hitman 2 aconseja evitar los callejones: si te descubren, no tenés adónde correr [10] **[D]** |
| **Terror** | No saber, y tener poco alivio | Vista cortada, sonido, pasar de nuevo por un lugar que cambió, un cuarto seguro | En Alien: Isolation guardar tarda unos segundos y te pueden matar mientras tanto [11] **[A]** |
| **Rol de mundo abierto** | Ver algo a lo lejos y desviarte | Señas, densidad, regiones distintas, historias chicas | En Zelda: Breath of the Wild las lomas tapan y muestran para que elijas tu camino [12] **[E]** |

Un juego que mezcla tipos necesita una regla de cada uno. En supervivencia con disparos mortales, por ejemplo, el mapa de supervivencia lleva a los lugares, y cada lugar se diseña como uno de sigilo **[N]**.

## 3. Los temas
Cada uno con la regla, por qué, un ejemplo y cómo se comprueba. Las comprobaciones sin fuente son propuesta nuestra **[N]**.

### Orientarse
- **Regla:** cinco cosas arman el mapa en la cabeza: caminos, bordes, barrios con aspecto propio, cruces y señas altas. Desde casi cualquier lado se ve al menos una.
- **Por qué:** sin ellas aparecen «el bosque sin huellas» y «el mismo maldito pasillo», donde todo se parece. Lo explicó Brian Upton, de Rainbow Six y Ghost Recon, con las ideas del urbanista Kevin Lynch [13] **[D]**. Un estudio de 2025 encontró sobre todo señas y personajes, y bordes en uno de los dos juegos que miró, pero analizó solo a tres jugadores [14] **[I]**.
- **Ejemplo:** en Skyrim, la montaña gigante del centro se ve desde casi todos lados [15] **[E]**.
- **Cómo se comprueba:** cada tantos metros, contar cuántas señas se ven de verdad, con árboles y niebla. Después, pedirle a alguien que vuelva a un lugar sin mapa, y que lo dibuje.

### Ritmo de tensión y alivio
- **Regla:** se dibuja la tensión de una salida entera de 0 a 10. Sube, tiene un pico y afloja. Dos lugares muy peligrosos no van pegados.
- **Por qué:** en Left 4 Dead lo diseñaron así: la pelea constante cansa y la calma larga aburre. El juego sube hasta un pico, lo sostiene de 3 a 5 segundos y da de 30 a 45 de alivio [16] **[E]**. Son tiempos de un juego de acción continua: uno lento los estira. Otra guía avisa que una pelea fuerte que pasa de 10 minutos se vuelve pesada [1] **[D]**.
- **Ejemplo:** un diseñador de Thief aconsejaba no unir directo dos zonas peligrosas, y que el que falla tenga dónde recuperarse [17] **[D]**. En Metro Exodus hay ocho o nueve puestos repartidos donde fabricar y descansar, que se van descubriendo [9] **[E]**.
- **Cómo se comprueba:** anotar el puntaje de cada tramo antes de probar, y pedirle el suyo a quien juega. Donde no coinciden, se corrige.

### Espacios de combate
- **Regla:** antes de entrar se puede mirar; adentro hay dónde cubrirse; y siempre hay más de una salida. Entre dos coberturas se llega corriendo.
- **Por qué:** una cobertura más lejos de lo que alcanza una corrida vuelve el cruce una apuesta [18] **[D]**. Cuánto alcanza a ver el jugador es lo que más cambia la dificultad: quien ve más, planea mejor [19] **[D]**.
- **Coberturas:** un ejemplo tomado de Uncharted 4: alta desde 1,75 m, baja de 1 a 1,25 m; hasta 0,5 m no cubre. En general, menos es mejor, porque muchas marean. Si hay que errar: contra el juego, por exceso; entre jugadores, por defecto [20] **[D]**.
- **Alturas:** quien está arriba manda. Un tirador en alto obliga a cubrirse o a rodear. Una tesis con 39 jugadores midió que baja el ritmo; el efecto en la tensión no quedó claro [21] **[I]**. La altura funciona como premio si cuesta llegar y si también se la puede rodear **[N]**.
- **Entradas y salidas:** no se encontró un número oficial. Lo que se repite es poder rodear sin ser visto [18] y no terminar en un callejón [10] **[D]**.
- **Ejemplo:** en Gears of War, un combate ancho tiene un camino por el costado: tu grupo distrae y vos rodeás a cubierto [21] **[I]**. Otro consejo es ir de un refugio a lo abierto y de ahí a otro refugio [22] **[D]**.
- **Cómo se comprueba:** desde cada puerta, medir los segundos hasta la primera cobertura en ocho rumbos, contar salidas y pararse donde está el enemigo a mirar qué ve. Después, jugarlo de tres maneras: peleando, escondido y escapando.

### Rutas y atajos
- **Regla:** los caminos forman anillos. Un lugar que se visita mucho gana un atajo que se abre desde adentro o desde el otro lado.
- **Por qué:** volver por donde viniste es tiempo muerto; un anillo da elección y escape. En el primer Zelda, de 120 pantallas solo 4 tienen una sola salida [23] **[A]**.
- **Ejemplo:** los atajos de Dark Souls y Resident Evil que devuelven al lugar seguro [24] **[A] (resumen)**.
- **Cuidado:** si el atajo es demasiado conveniente, se nota que lo puso alguien [1] **[D]**.
- **Cómo se comprueba:** tapar cada camino de a uno en el plano y ver si algún lugar queda sin acceso o con una vuelta absurda.

### Densidad de lugares
- **Regla:** se mide en **tiempo hasta algo que importe**, no en lugares por kilómetro. Van en grupitos, con vacío entre medio.
- **Por qué:** con todo salpicado parejo, explorar se vuelve mecánico; Luban aconseja agruparlos [2] **[D]**. El vacío también da ritmo **[N]**.
- **Ejemplo:** en The Witcher 3 buscaban algo que llamara la atención cada unos 40 segundos [25] **[E] (resumen)**. Una tesis que lo midió en cuatro partidas vio que se cumple solo a veces [26] **[I] (resumen)**. No es una ley: un juego de supervivencia puede querer más silencio.
- **Cómo se comprueba:** caminar cada ruta con cronómetro y anotar cada cosa nueva. El hueco más largo tiene que ser a propósito.

### Contar con el ambiente
- **Regla:** cada lugar muestra qué pasó con cosas que se leen juntas, y se puede pasar de largo.
- **Por qué:** el jugador arma la historia solo, y por eso la siente suya. Harvey Smith y Matthias Worch lo definen como preparar el espacio con cosas que se interpretan como un todo [27] **[D]**.
- **Ejemplo:** Don Carson, que venía de los parques de Disney, pedía contestar «¿dónde estoy?» en los primeros 15 segundos [28] **[D]**.
- **Cómo se comprueba:** mostrar el lugar 15 segundos y preguntar qué era y qué pasó, sin texto.

### El borde del mapa
- **Regla:** el límite es algo que existe en ese mundo (agua, montaña, barranco, un puente caído) y se entiende antes de tocarlo. Conviene mezclar tipos.
- **Por qué:** una pared invisible corta la ilusión. Es opinión repetida en foros; no se encontró un estudio que lo cuente [29] **[A] (resumen)**.
- **Ejemplo:** mar en GTA V, montañas y mar en Skyrim, ríos y nieve en Red Dead Redemption 2 (› 4).
- **Cómo se comprueba:** intentar salir por todo el contorno. En cada punto se tiene que ver el motivo antes de frenar.

### Medidas
- **Regla:** las medidas salen del jugador y se fijan antes de construir: puerta, pasillo, escalón, techo, cobertura. Una sola medida de puerta para todo.
- **Por qué:** un pasillo real en un juego se siente angosto, y cambiar la puerta después obliga a rehacer cada casa **[N]**. La guía de medidas pide pasillos del doble del ancho del jugador [30] **[D]**.
- **Ejemplo:** para Unreal, una guía da puerta de 110 × 220 cm, pasillo de 150, techo de 300 y escalón de 15 de alto por 25, con un jugador de 60 × 176 [30] **[D]**. Bethesda usó para Skyrim pasos de al menos dos cuerpos y una sola medida de puerta [31] **[E]**.
- **Cómo se comprueba:** un cuarto de prueba con cada medida, recorrido corriendo, agachado y con alguien cruzándose.

## 4. Cómo se reparten siete mapas famosos
Miramos el mapa entero de seis; de Skyrim no se consiguió una imagen útil y se armó con textos. Dónde queda cada cosa lo leímos en mapas y guías de aficionados **[A]**; lo que dijo el estudio va marcado. Ninguna imagen se copió: están enlazadas.

| Juego | Montañas | Agua | Bosque y campo | Ciudades | Caminos y lugares | Dónde empieza y dónde aprieta |
|---|---|---|---|---|---|---|
| **Red Dead Redemption 2** [32] | Nevadas al norte | Un río baja del norte a un lago en el centro sur; ríos al sur y al este como borde; pantano al sudeste | Llanura en el centro, bosque al oeste, desierto al sudoeste | Una grande, Saint Denis, al sudeste y sobre el agua; pueblos chicos en el resto | Red de caminos y vías entre pueblos | Encerrado en la nieve del norte; el sudoeste queda castigado para quien es buscado |
| **GTA V** [33] | Colinas detrás de la ciudad; el monte más alto, al norte | Isla: el mar es el borde. Un lago en el medio | Desierto en el centro, monte al norte | Una enorme en el sur; pueblitos al norte | Una autopista da la vuelta entera | En la ciudad |
| **The Witcher 3** (Velen y Novigrad) [34] | Pocas: lomas | Mar al oeste; un río ancho separa el norte del sur | Pantano y campo arrasado al sur | Novigrad al noroeste, en la costa; otra más chica al este, sobre el río | Cruces con posada; aldeas repartidas | El comienzo es otro mapa, chico. La dificultad salta de un lugar a otro; no crece pareja |
| **Skyrim** [15][35] | La más alta en el centro; otras cierran el sur y el este | Mar helado al norte | Bosque al sur, llanura abierta en el centro, nieve al norte | Cinco grandes, repartidas; una en el medio, sobre la llanura | Más de 300 mazmorras, 140 puntos de interés y 37 pueblos, según el estudio [31] | Al sur, junto a un pueblo chico |
| **Fallout 4** [36] | Casi no; la altura son edificios y autopistas | Mar al este, un río que corta la ciudad, pantano al sur | Campo seco al norte y al oeste | Boston, densa, al centro este | Muchísimos lugares en la ciudad y pocos en los bordes | Esquina noroeste; el peligro crece al sur y al este. Lo peor, una zona radiactiva casi vacía en el sudoeste |
| **STALKER 2** [37] | Casi no; señas industriales | Agua y pantanos al sudeste | Bosque denso como paso al noroeste; llanura al este | Una abandonada, al norte | 20 regiones, unidas a pie | En la parte sur. Hacia el centro cambian los grupos y los mutantes, y lo peor está en laboratorios bajo tierra [37] **[E]** |
| **Metro Exodus, el Volga** [38] | No | Islas inundadas: el agua es borde y camino, en bote | Orillas peladas y pantano | No; una terminal, una iglesia, galpones | Una vía cruza el mapa hasta el puente, que es la meta. Refugios repartidos | Entra por un costado, y arranca «más guiado» a propósito [9] **[E]** |

**GTA VI, provisional:** salió el 19 de noviembre de 2026 [39]. Las guías ponen la ciudad al sudeste, islas y humedales hacia el sur y un monte al norte; una le atribuye a Rockstar que es cerca del doble de GTA V **[A]**. No se encontró una cifra oficial de superficie y las guías todavía se contradicen, así que no entra en los patrones.

### Los patrones que se repiten
Los nombres y la cuenta son nuestros, sobre la tabla de arriba **[N]**. Siete mapas no prueban una ley.

**Se ven en la mayoría:**
1. **El borde es natural.** Mar solo en GTA V, agua en el Volga; varias cosas juntas en RDR2 (ríos y nieve) y Skyrim (montañas y mar). En The Witcher 3 y Fallout 4 se ve el mar en un lado; en STALKER 2 no se pudo confirmar.
2. **El agua separa y los puentes juntan.** Pocos cruces: cada uno es una decisión o un encuentro. (RDR2, The Witcher 3, Fallout 4 y el Volga.)
3. **La ciudad grande está sobre el agua** y corrida hacia un lado. (RDR2, GTA V, The Witcher 3 y Fallout 4.)
4. **Se empieza en un costado.** (RDR2, GTA V, Skyrim, Fallout 4, STALKER 2 y el Volga; The Witcher 3 usa otro mapa.)
5. **Algo alto en un lugar que se nota.** (Montaña en RDR2, GTA V y Skyrim; edificios en Fallout 4; señas industriales en STALKER 2. Que se vea desde casi todos lados solo lo dijo el estudio de Skyrim.)

**Se ven en algunos:**

6. **El centro es llano o de paso.** (RDR2, GTA V; Skyrim a medias.)
7. **Lo peor está en un rincón o abajo,** no en el paso obligado. (Fallout 4 y STALKER 2.)
8. **Los lugares van en racimos** y quedan huecos. (Se ve claro en Fallout 4 y GTA V.)
9. **Una ruta principal cruza o rodea el mapa.** (GTA V y el Volga; en RDR2 es una red.)
10. **Lo lento separa:** pantano, bosque denso o nieve van entre dos zonas o contra un borde. (RDR2, Fallout 4 y STALKER 2.)

**Consejo que sale de juntarlos:** cada región cambia a la vez el suelo, el peligro y para qué sirve. En RDR2 y Fallout 4 se nota; Luban lo pide para cualquier zona nueva [2] **[D]**.

## 5. La lista para revisar un mapa
- [ ] Se dice en una frase para qué está el mapa, y cada zona cambia cómo se juega.
- [ ] Las medidas del jugador y de los enemigos están escritas.
- [ ] Desde casi cualquier punto se ve una seña o un camino, comprobado con árboles y mal tiempo.
- [ ] La salida típica tiene picos y descansos dibujados.
- [ ] Cada lugar dice para qué voy, qué me puede pasar, cómo lo veo venir y por dónde me voy.
- [ ] Cada lugar peligroso tiene más de una salida y coberturas a una corrida.
- [ ] Tapar un camino no deja a nadie encerrado.
- [ ] El hueco más largo sin nada nuevo es a propósito.
- [ ] El borde se entiende antes de tocarlo.
- [ ] Alguien que no lo conoce lo recorrió en gris, antes del arte.

## Lo que no se encontró
- Cuántas entradas conviene que tenga un lugar, a cuántos metros va una cobertura de otra, y la altura ideal de un mirador: nadie lo da como número general.
- Una medida oficial de densidad: los 40 segundos de The Witcher 3 vienen de una entrevista en video citada por la prensa.
- Un estudio que cuente cómo eligió el borde de su mapa.
- Una imagen legible del mapa entero de Skyrim, y dos guías del Volga que coincidan en todas las posiciones.
- Las posiciones de cada mapa salen de mirar imágenes de aficionados; una segunda revisión confirmó RDR2, GTA V, The Witcher 3, Fallout 4 y el Volga, y no pudo abrir la de STALKER 2.
- Por dónde empiezan Red Dead Redemption 2 y el Volga no lo pudo confirmar la segunda revisión.
- Varios sitios rechazan la lectura automática (Fandom, IGN, Variety y otros): lo que venía de ahí se buscó en otro lado o lleva **(resumen)**.

## Fuentes
1. *The Level Design Book*, escrito por diseñadores: [proceso](https://book.leveldesignbook.com/process/overview), [plano](https://book.leveldesignbook.com/process/layout), [ritmo](https://book.leveldesignbook.com/process/preproduction/pacing), [tipos de plano y atajos](https://book.leveldesignbook.com/process/layout/typology).
2. Pascal Luban, consultor, [Open world level design, parte 2](https://www.gamedeveloper.com/design/open-world-level-design-the-full-vision-part-2-5-) a [5](https://www.gamedeveloper.com/design/open-world-level-design-the-full-vision-part-5-5-). La parte 1 no abrió con texto.
3. *The Level Design Book*, [construir el mundo](https://book.leveldesignbook.com/process/preproduction/worldbuilding).
4. STALKER 2, entrevista a quien lideró los niveles: [novyny.live](https://novyny.live/en/tehnologii/rozrobnik-rozpoviv-iak-stvoriuvalisia-lokatsiyi-v-stalker-2-219358.html).
5. The Witcher 3, [80.lv](https://80.lv/articles/world-building-of-witcher-3).
6. GTA V, entrevista a Aaron Garbut, dirección de arte: [igta5.com](https://www.igta5.com/buzzfeed-interview-with-gtav-art-director-aaron-garbut).
7. The Long Dark, [Game Developer](https://www.gamedeveloper.com/design/what-survival-game-design-means-to-the-studio-behind-i-the-long-dark-i-).
8. DayZ, [mapa de niveles de botín](https://dayzwanderingbot.com/dayz-loot-tier-map), de un servicio de terceros.
9. Metro Exodus, entrevistas a Huw Beynon, de la editora: [Wccftech](https://wccftech.com/lets-talk-metro-exodus-interview-with-the-developer/) (los puestos, en su [página 2](https://wccftech.com/lets-talk-metro-exodus-interview-with-the-developer/2/)), [PSU](https://www.psu.com/news/metro-exodus-interview-story-characters-game-world/).
10. Hitman 2, Dishonored 2 y otros: [Game Developer](https://gamedeveloper.com/design/from-pen-and-paper-to-blockouts-how-level-designers-craft-iconic-stealthy-encounters).
11. Alien: Isolation, [Wikipedia](https://en.wikipedia.org/wiki/Alien:_Isolation).
12. Zelda: Breath of the Wild, charla de Nintendo en CEDEC 2017, [traducción resumida](https://gist.github.com/idbrii/e39fe96279aa1670319bfa521d907399); la comenta [Robert Yang](https://www.blog.radiator.debacle.us/2017/10/open-world-level-design-spatial.html).
13. Brian Upton, [Game Developer](https://gamedeveloper.com/game-platforms/post-gdc-i-rainbow-six-i-s-upton-talks-landscaping-game-worlds).
14. Wellesley College, 2025, [estudio](https://cs.wellesley.edu/~pmwh/mvmap/papers/open_world_elements/open_world_elements.html).
15. Skyrim, entrevista a Matthew Carofano, dirección de arte: [Inverse](https://www.inverse.com/gaming/skyrim-art-interview-exclusive-nintendo-switch-2).
16. Left 4 Dead, Michael Booth, Valve, 2009, [presentación](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf).
17. Randy Smith, diseñador de Thief, contado por [Robert Yang](https://www.blog.radiator.debacle.us/2011/07/dark-past-part-4-useful-post-or-randy.html).
18. Josh Bridge, de Dead Rising 2, [Anatomy of a combat zone](https://www.gamedeveloper.com/design/anatomy-of-a-combat-zone).
19. Luke McMillan, [The metrics of space](https://gamedeveloper.com/design/the-metrics-of-space-tactical-level-design).
20. *The Level Design Book*, [coberturas](https://book.leveldesignbook.com/process/combat/cover) y [equilibrio](https://book.leveldesignbook.com/process/combat/balance).
21. Kenneth Hullett, tesis, UC Santa Cruz, [escholarship](https://escholarship.org/uc/item/1m25b5j5).
22. Christopher Totten, [Game Developer](https://gamedeveloper.com/design/designing-better-levels-through-human-survival-instincts).
23. Campbell, [Loopy design](https://www.gamedeveloper.com/design/loopy-design-encourages-longer-play-sessions), artículo de opinión.
24. Atajos de Dark Souls y Resident Evil: rpgarticles.blogspot.com e IGN, por el resumen del buscador; no abrieron.
25. The Witcher 3 en Noclip, citado por [TweakTown](https://www.tweaktown.com/news/59420/witcher-3s-40-second-rule-kept-players-engaged/index.html), que no abrió.
26. Jaber y Cojanu, Uppsala, 2021, [ficha](http://www.diva-portal.org/smash/record.jsf?pid=diva2:1569059), que no abrió.
27. Harvey Smith y Matthias Worch, GDC 2010: [diapositivas](https://slidetodoc.com/level-design-workshop-what-happened-here-environmental-storytelling/), [Nieman Storyboard](https://niemanstoryboard.org/2011/01/14/harvey-smith-on-environmental-storytelling-and-embedding-narrative/).
28. Don Carson, 2000, [Game Developer](https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry).
29. [Foro de GameDev.net](https://gamedev.net/forums/topic/659628-map-borders-in-an-open-world-game), por el resumen del buscador.
30. *The Level Design Book*, [medidas](https://book.leveldesignbook.com/process/blockout/metrics).
31. Joel Burgess, Bethesda, [Skyrim's modular approach](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design).
32. RDR2: [mapa en PowerPyx](https://www.powerpyx.com/red-dead-redemption-2-full-world-map-revealed/), [Wikipedia](https://en.wikipedia.org/wiki/Red_Dead_Redemption_2).
33. GTA V: [mapa en igta5.com](https://www.igta5.com/map), [guía de All GTA World](https://allgtaworld.com/guides/gta-5-map-guide).
34. The Witcher 3: [mapa con niveles en Gamepressure](https://www.gamepressure.com/thewitcher3/map-of-velen/z777e4).
35. Skyrim: [ciudades en Gamer Guides](https://gamerguides.com/the-elder-scrolls-v-skyrim/guide/introduction/guide-information/world-map/major-cities).
36. Fallout 4: [mapa](https://game-maps.com/fallout4/fallout-4-world-map) y [dificultad por zona](https://game-maps.com/fallout4/fallout-4-monster-difficulty) en game-maps.com.
37. STALKER 2: [mapa en Fextralife](https://stalker2.wiki.fextralife.com/Map); entrevista a la producción técnica en [Screen Rant](https://screenrant.com/stalker-2-heart-chornobyl-interview/).
38. El Volga: [mapa en GamesRadar](https://www.gamesradar.com/metro-exodus-map-location-guide/), [recorrido en Etalon Game](https://etalongame.com/en/metro-exodus-volga-walkthrough/).
39. GTA VI: [Rockstar](https://www.rockstargames.com/VI), [Daily Game](https://www.dailygame.net/gta-6-map/), [GTA Boss](https://www.gtaboss.gg/gta-6/guides/gta-6-map).

## Dónde buscar más
- El libro de diseño de niveles, gratis y por pasos: https://book.leveldesignbook.com/
- Diseñar un mundo abierto, de Pascal Luban: https://www.gamedeveloper.com/design/open-world-level-design-the-full-vision-part-2-5-
