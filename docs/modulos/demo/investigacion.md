# Investigación del módulo: Demo

**Fecha:** 2026-12-03
**Base:** las preguntas abiertas de `definicion.md`; cuatro corridas reales en esta PC con `tools/probar-demo.ts` (pasos 1 a 5, como los haría Iridium: Nuevo proyecto con la plantilla básica, la idea anotada, el pedido citado con la instrucción de Iridium, el control con su devolución, la respuesta escrita como la Bandeja) y `tools/probar-paginas-demo.mjs` (la página que dejó cada IA, probada en Edge). Lo que dejó cada paso, en `corrida/` (D-258).

## Las corridas
| Corrida | Modelo elegido | Paso 2 (propone) | Paso 4 (construye) | IA en total | Uso | Tokens |
|---|---|---|---|---|---|---|
| Claude, pedido sin el formato escrito | `haiku` (Haiku 5.5) | 37 s en 3 vueltas; la pregunta mal escrita las tres veces | 75 s en 3 vueltas; terminó con la pregunta como texto suelto y la respuesta sin procesar (la leyó vacía) | 2 min | 5 horas: 34 → 35 % | 1,2 M leídos de la caché, 55 mil escritos, 14 mil de salida |
| **Claude, pedido con el formato escrito** | `haiku` (Haiku 5.5) | **23 s, al primer intento** (el control no marcó nada) | **44 s, al primer intento**: la página, la respuesta procesada, D-1 y la prueba con tres casillas | **67 s** (75 s con el paso 1) | 5 horas: 36 → 36 % | 481 mil leídos, 37 mil escritos, 10 mil de salida |
| Codex, sin la línea de UTF-8 | `codex:gpt-6-luna`, esfuerzo Bajo | 80 s en 2 vueltas; **rompió los acentos** de `estado.md` y `trabajo.md` al editarlos con PowerShell; el control no pudo arreglarlo | 69 s en 2 vueltas; la página bien, los documentos rotos | 2,5 min | mes gratis: 1 → 2 % | 566 mil de entrada (526 mil de caché), 6 mil de salida |
| **Codex, con la línea de UTF-8** | `codex:gpt-6-luna`, esfuerzo Bajo | 47 s en 2 vueltas (anotó la idea otra vez; el control lo marcó y la renumeró) | **52 s, al primer intento** | **99 s** | mes gratis: 2 → 2 % | 385 mil de entrada (332 mil de caché), 4 mil de salida |

Las dos páginas buenas andan en el navegador: se agrega «Leche», se tacha y sigue ahí al recargar (con la A, la lista guarda). Las capturas, en `corrida/haiku/pagina.png` y `corrida/luna/pagina.png`.

## Preguntas y respuestas
| Pregunta (de la definición) | Respuesta | Fuente | Estado |
|---|---|---|---|
| Cuánto gasta de verdad | **Con Haiku, no se nota**: el período de 5 horas no se movió ni un punto en la corrida buena (36 → 36 %) y uno en la que se equivocaba tres veces. Por la API serían unos 150 mil tokens de entrada equivalentes (casi todo lectura de caché), como un paso de un chat cargado con Opus. **Con Luna, cerca del 1 % del mes gratis** (la corrida rota pasó de 1 a 2 %; la buena no movió el número). El cartel puede decir «casi nada de tu plan» y «cerca del 1 % de tu uso gratis del mes» (la definición estimaba 4 %) | Las cuatro corridas | resuelta |
| Si el modelo barato sigue el guion | **Solo si el pedido trae el formato escrito tal cual.** Sin él, Haiku inventó su forma de escribir la pregunta (`**Q-1 — …?** (decisión)` con las opciones como ítems) y la devolución del control no lo hizo cambiar: la Bandeja la habría leído sin opciones y la respuesta habría llegado vacía. Con el molde (las líneas exactas de la decisión y de la prueba, con corchetes para lo suyo), Haiku acertó todo al primer intento y Luna también, salvo anotar la idea otra vez | Corridas 1, 2 y 4 | resuelta |
| Cuánto tarda cada paso | Con IA, de 20 a 50 s por paso; con una vuelta del control, hasta 80 s; lo peor medido, 101 s (un paso con tres vueltas). Los **4 minutos** de «tardando más de lo normal» dejan más del doble de margen: se mantienen | Las cuatro corridas | resuelta |
| Cuánto contexto carga el proyecto de prueba | Claude empieza con 32 mil tokens (la instrucción de Claude Code, las herramientas y la lista de skills) y termina el paso 4 con 52 mil. Haiku **no abrió** la skill del framework: con el molde en el pedido no le hizo falta. Luna leyó la guía por su cuenta. No hace falta una versión corta del framework: alcanza con los pedidos cerrados con su molde | Registros de Claude Code y de Codex | resuelta |
| Qué escribe cada paso (para la versión grabada) | Paso 1, Iridium: la plantilla básica y `T-1` en `trabajo.md`. Paso 2, la IA: `estado.md` (la propuesta en «En qué estamos ahora», `Q-1` con sus opciones y el Próximo paso). Paso 3, la Bandeja: `respuestas/Q-1.md`. Paso 4, la IA: `index.html`, la línea «Procesada» en `respuestas/Q-1.md`, `D-1` en `decisiones.md`, y `estado.md` sin `Q-1` y con `Q-2` (tres casillas). La grabada escribe esos mismos archivos; sale de la corrida de Haiku (`corrida/haiku/`). Para la B hace falta la misma página sin guardar y su tercera casilla («que la lista arranque vacía al volver a abrir»): se escribe al construir | `corrida/haiku/` | resuelta |
| Cómo señala el globo sin taparse | No se midió (no hace falta la IA para saberlo). Lo que se propone para el diseño técnico: una marca fija (`data-demo="<lugar>"`) en cada cosa que el globo señala (Nuevo proyecto, la tarjeta, la Bandeja, Enviar, Abrir, el Mapa, el avance solo) y una prueba con el motor falso que recorre la demo y falla si una marca no está | — | queda para el diseño técnico |

## Lo que se encontró de paso
1. **Codex en Windows rompía los acentos en cualquier proyecto, no solo en la demo.** Luna edita con PowerShell 5.1 (`Get-Content` y `Set-Content`), que lee los archivos UTF-8 sin BOM con otra codificación y los vuelve a escribir: `sesión` quedó `sesiÃ³n` en `estado.md` y `trabajo.md`, y el control marcó cinco cosas que ya no podía leer. Con una línea en la instrucción de cada sesión de Codex («usá apply_patch; nunca Get-Content, Set-Content ni Out-File»), Luna editó con apply_patch y no rompió nada. **Arreglado en el motor de Codex** (`INSTRUCCION_UTF8_CODEX`, con su prueba; D-258), para todos los proyectos.
2. **El pedido del paso 2 tiene que decir que la idea ya está anotada.** Luna leyó «empezá con su idea» y la anotó otra vez como `T-1` (el control la hizo renumerar). Además, Iridium le avisa a la sesión «hay 1 idea nueva sin evaluar: no es para ahora», que contradice el pedido: el de la demo dice «la idea `T-1` ya está anotada; no la anotes de nuevo» y no suma ese aviso.
3. **La devolución del control no alcanza con un modelo chico.** Sin el molde, Haiku recibió tres veces «el ítem no empieza con `**Q-n — título**`» y no vio que sobraba el «(decisión)» después del título. En la app el control devuelve una sola vez: con un modelo barato, la demo depende del molde, no del control. Que el control diga mejor qué sobra queda anotado como mejora del control, no de la demo.
4. **La elección del modelo anda como la definición:** en Claude, «haiku» encuentra primero el alias `haiku` (Haiku 5.5) antes de `claude-haiku-4-5`; en Codex, «luna» encuentra `gpt-6-luna` antes de `gpt-5.6-luna`. Las dos listas vienen con el más nuevo primero, y la demo se queda con el primero que coincide.
5. La IA de la demo escribe una decisión (`D-1`) en el paso 4 sin que se le pida: está bien (es lo que hace el framework) y el paso 6 puede mostrarla en el Mapa.

## La corrida con ideas libres (2026-12-04, D-269 › 7)
Con la demo rehecha como guía, la idea es de la persona y el pedido viaja como la **ficha Demo** adjunta a su mensaje (`src/main/core/demo-pedidos.ts`, la misma que usará la app). `tools/probar-demo.ts` ahora hace lo que haría la persona: crea el proyecto con su nombre, manda la idea con la ficha citada, contesta como la Bandeja (la primera pregunta con la A, la segunda con la B, para ver que la página siga lo elegido) y toca **Continuar** (el mensaje de Seguí, en la misma conversación). Tres ideas con cada modelo barato; lo de cada corrida, con la captura de la página, en `corrida/libres/`.

| Corrida | Preguntas (paso 3) | Continuar (paso 6) | IA en total | Uso | Tokens |
|---|---|---|---|---|---|
| Haiku · «Una página para la panadería de mi barrio» | 28 s; dos: qué se ve primero, qué puede hacer quien entra | 66 s; la página con el pedido por WhatsApp, tres casillas | 94 s | 5 horas: 29 → 30 % | 633 mil leídos de la caché, 41 mil escritos, 14 mil de salida |
| Haiku · «Una página sobre mi banda favorita» | 34 s; dos: qué se ve primero, qué puede hacer | 51 s; portada y discos con favoritos que se guardan, tres casillas | 85 s | 30 → 30 % | 583 mil, 38 mil, 11 mil |
| Haiku · «algo para ordenar mis recetas» | 34 s; dos: qué ve al abrir, qué puede hacer | 54 s; recetas por categoría, buscador y guardado; **cuatro casillas** | 88 s | 30 → 31 % | 621 mil, 39 mil, 13 mil |
| Luna (Bajo) · panadería | 24 s; dos: qué va primero, la acción principal | 86 s; productos primero y Cómo llegar, tres casillas | 110 s | mes gratis: 2 → 3 % | 256 mil de entrada (202 mil de caché), 5 mil de salida |
| Luna · banda | 29 s; **una sola** (qué va primero) | 82 s; la canción destacada con reproducir, tres casillas | 111 s | 3 → 4 % | 373 mil (333 mil), 4 mil |
| Luna · recetas | 33 s; dos: qué ver primero, qué datos guardar | 65 s; lista, buscador y receta con ingredientes, tres casillas | 98 s | 4 → 5 % | 311 mil (286 mil), 4 mil |

**Las seis, al primer intento:** el control no marcó nada en ningún turno; las preguntas salieron sobre la idea, con el formato, su recomendada y las opciones con su consecuencia; con Continuar, las dos IA procesaron las respuestas (la línea «Procesada» en cada una), armaron la página según lo elegido y dejaron la prueba con su formato. Las seis páginas abren en Edge sin errores (`tools/probar-paginas-demo.mjs`) y se ven bien; la tercera casilla de cada prueba nombra lo que se eligió.

Lo que se aparta del molde, sin romper nada:
1. **Luna hizo una sola pregunta** en la banda (la ficha dice «una o dos»). El globo del paso 6 decía «Contestaste las dos»: pasa a «Ya contestaste» (`ux.md` y la maqueta del paso 6). La máquina de pasos ya espera «todas las `Q-n` nuevas con su respuesta», sin un número fijo.
2. **Haiku dejó cuatro casillas** en las recetas. La Bandeja lee las que haya; no hace falta corregirlo.
3. **Sin el nombre de la banda en la idea, la página queda genérica** («Nombre de tu banda», «Tu banda favorita»). Es lo esperable con una idea de una línea; el ejemplo del globo del paso 3 ya invita a contar más.

**Costo y tiempo:** con Haiku, de 85 a 94 s de IA y el período de 5 horas se movió dos puntos en las tres corridas; con Luna, de 98 a 111 s y **1 % del mes gratis por corrida** (2 → 5 % en tres). Lo peor medido, 86 s en un turno: los 4 minutos de «tardando» siguen con margen. Las corridas de D-258 leían la mitad de tokens de la caché porque la lista de compras era más chica que una página con diseño; sigue siendo poco.

**La panadería con Haiku sirve para la versión grabada** (DE-I2): pide re-grabar con Haiku sobre la panadería y esta corrida es eso, con las dos preguntas, las respuestas A y B y la página armada; quedan los archivos de cada paso en `corrida/libres/claude-panaderia/`. Faltan las otras tres combinaciones de respuestas, que se arman de una plantilla al construir la grabada.

**Conclusión:** las dos IA baratas siguen la ficha con ideas libres; no hace falta volver a preguntar (D-269 › 7). Se puede construir DE-I1 con la ficha tal como está.

## Lo que se recomienda para la UX y el diseño técnico
1. **Los pedidos de la demo, con su molde:** el del paso 2 lleva las cuatro líneas de la decisión, la idea ya anotada y «no escribas código ni otras preguntas»; el del paso 4, procesar la respuesta (sacar la `Q-1` y la línea «Procesada») y las líneas de la prueba con tres casillas, la tercera según lo que contestó. Los textos de `tools/probar-demo.ts` son la base.
2. **La sesión de la demo no suma «lo que te espera»** (ideas nuevas, novedades del framework): el pedido ya dice todo.
3. **Los estimados del cartel:** «Con Claude Haiku: casi nada de tu plan» y «Con GPT-6-Luna: cerca del 1 % de tu uso gratis del mes».
4. **«Tardando más de lo normal» a los 4 minutos**, como dice la definición.
5. **La versión grabada** escribe los archivos de `corrida/haiku/` en cada paso, con la página de la A o la de la B según lo contestado.
6. **Una prueba automática** que corre `tools/probar-demo.ts` no va en `pnpm test` (gasta): se corre a mano cuando cambia un modelo o el framework; la de siempre, con el motor falso.
