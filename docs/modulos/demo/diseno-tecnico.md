# Diseño técnico del módulo: Demo

**Fecha:** 2026-12-03, ajustado el 2026-12-04 · **Decisiones:** D-250, D-258, D-261; este diseño, D-264; la guía, D-269
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`. Base: `definicion.md`, `ux.md` y las maquetas del grupo «Demo (propuesta)» (rehechas con Q-388: lo que cambia, en «Ajustes de D-269», que manda sobre lo de abajo), `investigacion.md` y lo que dejó la corrida en `corrida/haiku/`.

## La idea en una línea
La demo es un **guía** que mira lo que ya pasa en Iridium (un proyecto creado, una pregunta en la Bandeja, una respuesta guardada) y mueve un globo; no tiene un camino propio para crear, conversar ni contestar. Lo único nuevo de verdad es un **tercer motor**, el grabado, que hace de IA sin cuenta, y el estado de la demo en los datos de Iridium.

## Ajustes de D-269 (Q-388)
La UX pasó a ser una guía en dos partes con la idea de la persona (`ux.md`). Lo de abajo sigue valiendo, con estos cambios, que mandan:
1. **Empezar** ya no crea el proyecto: guarda `enCurso` en el paso 1 (sin carpeta) y la ventana pasa a Proyectos. Al crear un proyecto mientras la demo espera el paso 2, Iridium lo adopta: le pone `demo: true` en su ficha, el ajuste de IA con el modelo de la demo y guarda su carpeta en `enCurso`. Nuevo proyecto no cambia; la demo solo mira.
2. **La máquina de pasos** tiene 11 pasos en dos partes. Lo que espera cada uno:
   | Paso | Lo que espera | De dónde lo sabe |
   |---|---|---|
   | 1 | El cuadro de Nuevo proyecto abierto | Un evento de la ventana (`demoVio('nuevo-proyecto')`) |
   | 2 | Un proyecto nuevo en la carpeta de proyectos | La lista de proyectos; lo adopta (punto 1) |
   | 3 | Un turno empezado en ese proyecto | El evento `turno` del motor |
   | 4 | Al menos una `Q-n` de tipo decisión, nueva | La vigilancia de archivos + `leerPreguntas` |
   | 5 | Todas esas `Q-n` con su respuesta | La vigilancia de `docs/respuestas/` |
   | 6 | Una `Q-n` de tipo prueba, nueva (después de Continuar) | Igual que el paso 4 |
   | 7 | La respuesta a la prueba | Igual que el paso 5 |
   | 8 a 11 | El toque en **Continuar** del globo (T-200): la ventana abre la sección que sigue (Ideas, Docs, Git); al 8 se llega solo al enviar la prueba | `demoSiguiente()`; el 11 termina con Terminar |
3. **Los pedidos:** el de empezar ya no es el mensaje sino una **ficha adjunta** («Demo · Algo chico, para probar») que la ventana pone en el compositor del proyecto de prueba al entrar al paso 3; viaja con lo que la persona escribe y lleva el molde de D-258 adaptado a una idea cualquiera (una página de un archivo, hasta dos preguntas sobre la idea con su formato, después la página y una prueba con tres casillas). El segundo pedido desaparece: la persona toca **Continuar** y la IA sigue en la misma conversación, con la ficha en su contexto. `core/demo-pedidos.ts` arma la ficha.
4. **La versión grabada** usa una idea de ejemplo, la página de una panadería: el guion trae la propuesta, las dos preguntas (colores y qué va primero) y la página armada según lo contestado (cuatro combinaciones, de una sola plantilla). Elegida desde el cartel, el paso 3 deja el ejemplo escrito en el compositor. Al pasar a ella a mitad, escribe lo del ejemplo hasta ese paso en el proyecto de la persona y el globo lo dice. Hace falta grabarla de nuevo con Haiku sobre la panadería (DE-I2).
5. **Las marcas** son las de `ux.md` › Lo que el globo necesita encontrar (suman el botón Nuevo proyecto, el cuadro, el compositor, la línea en vivo, la pestaña, Continuar y los íconos de la barra).
6. **Cortes y «tardando»** corren en los pasos 4 y 6 (antes, 2 y 4).
7. **Antes de construir**, otra corrida con `tools/probar-demo.ts` con la ficha y tres ideas libres (una página de una panadería, una de una banda, «algo para ordenar mis recetas»), con Haiku y con Luna: que las preguntas salgan sobre la idea y con el formato, que con Continuar la prueba salga con su formato, y cuánto tarda y gasta. Si una IA barata no sigue el molde con ideas libres, se vuelve a preguntar. **Hecha el 2026-12-04** (`investigacion.md` › La corrida con ideas libres): las seis corridas siguieron la ficha al primer intento; la ficha queda como está.

## Al construir DE-I1 (2026-12-07)
Lo que quedó distinto de lo de abajo, y manda:
1. **Adoptar:** el caso de uso de Nuevo proyecto le avisa a la demo (`demo.creado`) antes de listar, así la tarjeta sale con su marca; la demo no lee la carpeta. Si el proyecto se crea con Enter antes de que se vea el cuadro, lo adopta igual. El primer proyecto de una PC sin demo también pone `ofrecida`.
2. **Lo que mira:** el turno (la ficha de la conversación en `trabajando`), los documentos que cambian (la vigilancia de siempre) y cada respuesta guardada; con eso relee las preguntas de su proyecto con el lector de la Bandeja. La máquina de pasos (`core/demo.ts`) recibe la lista y decide; el paso 5 guarda los códigos de las decisiones y espera a que todas estén contestadas (o ya procesadas).
3. **La ficha Demo** pasó a `src/compartido/demo-pedidos.ts`: la ventana la cita y la usan la app y `tools/probar-demo.ts`.
4. **La IA falsa de la demo** (`motor/demo-falsa.ts`) mira el proyecto, no el mensaje: si tiene `"demo": true`, el primer turno deja la propuesta y dos preguntas; con las dos contestadas, el que sigue las procesa, arma `index.html` y deja la prueba. La grabada de DE-I2 usará el guion de la corrida de Haiku.
5. **El globo** es la pieza **PZ-18 · Globo de guía** (`piezas.css`); el cartel va en `proyectos.css`. Se ubica midiendo la marca unas veces por segundo (no cada cuadro); la punta se corre para seguir apuntando aunque el globo se acomode en la ventana. El del paso 5 va dentro de la Bandeja, arriba de las preguntas (R-166). La bolita se mueve con la animación del navegador sobre su SVG chico: el control de estilos no deja animaciones sin fin del CSS que no sean `transform` u `opacity`, y la app no sigue «reducir movimiento» de Windows (D-197), así que no hay versión quieta.
6. **Para poder probarla ya,** la fila **Demo** de Ajustes › Capacidades tiene Ver la demo (o Seguir con la demo); Cambiar el modelo y la grabada desde ahí siguen en DE-I3 y DE-I2. El cartel no muestra Ver la versión grabada hasta DE-I2.
7. **Terminar o Saltar** abren el cuadro final solo con Quedármelo (Borrar, en DE-I2); antes de crear el proyecto, Saltar termina sin preguntar.

## Al construir DE-I2 (2026-12-08)
Lo que quedó distinto de lo de abajo, y manda:
1. **El motor grabado va por fuera del repartidor** (`motor/grabado.ts`): `conGrabada` envuelve al motor entero y manda a la grabada la sesión cuyo **modelo** es `grabada:demo`, aunque la conversación abierta sea de Claude (la de antes del corte): la grabada empieza la suya (`grabada:falsa-N`). Una conversación grabada con otro modelo elegido empieza una nueva con esa IA. Las conversaciones no esperan la sesión de Claude para la grabada (`app/conversacion.ts`), así anda sin sesión de ninguna IA.
2. **El guion no se graba de la corrida: es una plantilla.** Las preguntas y la página de la panadería salen de la corrida de Haiku (`corrida/libres/claude-panaderia/`), escritas en español neutro: la primera pregunta decide qué va primero (horario y dirección, o los productos del día); la segunda, si se arma un pedido que se manda por WhatsApp. `paginaPanaderia(primero, pedido)` arma las cuatro combinaciones; la prueba tiene tres casillas y las dos últimas nombran lo elegido. Los números de las preguntas los da el numerador de Iridium (sin él, el mayor del estado más uno).
3. **El motor grabado mira el proyecto, no el mensaje** (como la IA falsa de DE-I1): sin preguntas, deja la propuesta y las dos; con las dos contestadas, la página y la prueba; si no, nada. Habla con sus propias frases (lo que «dice» cada turno) y no avisa uso. El texto que escribe la persona no dispara nada del motor falso de las pruebas (`sinDisparadores`).
4. **Pasar a la grabada a mitad** (`demoGrabada`): detiene la IA del proyecto, le pone `grabada:demo` y escribe lo del ejemplo: en el paso 4, la propuesta y las dos preguntas (encima de lo que haya); en el 6, la página según lo que contestó sobre su idea (la primera respuesta, qué va primero; la segunda, el pedido) y la prueba. Lo contestado no se toca; solo se le suma «Procesada». Al terminar con Quedármelo, el proyecto vuelve al modelo de siempre.
5. **Los cortes no se guardan:** viven en la app mientras está abierta (`corte` en el estado de la demo). La conexión o cualquier error del turno → Reintentar (en el paso 4 vuelve al 3, que cita de nuevo la ficha; en el 6, el globo pide Continuar) y la grabada; el uso agotado, con la hora en que vuelve, solo la grabada; «tardando» a los 4 minutos (`IRIDIUM_DEMO_TARDA_MS` en las pruebas) con Esperar y la grabada. El reloj empieza con el turno en los pasos 4 y 6 y sigue aunque el turno termine bien sin lo esperado. En la grabada no hay cortes.
6. **Retomar es un cuadro, no el cartel de Proyectos:** al abrir Iridium con una demo a medio hacer, «Dejaste la demo en el paso N» con **Seguir** y **Salir de la demo** (que abre el cuadro final), en cualquier sección, antes del globo. Si se cerró con la IA trabajando en el paso 4, la demo vuelve al 3 (la ficha se cita de nuevo) y mira si las preguntas ya llegaron; en el 6, el globo ya pide Continuar. La conversación grabada no se rearma: el proyecto sigue con la grabada desde lo que hay en el disco.
7. **El cartel y Capacidades** suman **Ver la versión grabada** (principal en el cartel si no hay sesión). Con ella, el paso 3 deja escrita la idea de ejemplo en el compositor. El globo de la grabada dice «Versión grabada · no gasta · con una idea de ejemplo» en lugar del reloj, y el selector de modelo del proyecto dice «Versión grabada».
8. **El globo cortado** es un estado de la pieza PZ-18 (`.corte` en el rojo de error, `.tarda` en el ámbar de espera, 400 px de ancho por los dos botones).

## Las guías de cada sección (DE-I4, T-216, D-364)
1. **Son datos** (`src/compartido/guias.ts`): ocho guías con sus pasos; cada paso dice dónde se mira (una sección del proyecto, una del inicio o una pestaña de Ajustes), a qué marcas `data-demo` apunta (la primera a la vista; las de después, por si falta la primera) y qué dice. Una guía con `vacia` tiene su globo solo, para la sección vacía.
2. **La ventana las recorre** con el mismo globo (PZ-18) y las mismas piezas de la demo (`GuiaSeccion.tsx` usa la ubicación, la medida, el resalte y la negrita de `GuiaDemo.tsx`). El estado de la guía en curso vive solo en la ventana (`usarDemo` › `guia`): dura un minuto y no se guarda. Mientras hay una guía, el globo de la demo espera.
3. **Al entrar a cada paso** abre donde se mira; dos pasos seguidos en el mismo lugar no lo vuelven a abrir (se redibujaría y el globo perdería lo que señala). Lo que se nombra lleva `.senalado-suave`; Continuar, la bolita; lo que aparece al pasar el mouse (Mandar a la IA) queda a la vista con `.acciones.siempre`. Sobre una ventana (Ajustes), el globo va con `.sobre-ventana`, encima del velo.
4. **La sección vacía** se decide en el primer paso: con la sección abierta, si en 2 segundos no aparece la marca del segundo, la guía es la de un globo. Así no hace falta preguntar al proceso principal cuántos scripts, maquetas o novedades hay.
5. **«Vista»** se guarda en `demo.json` (`guias`, de cada PC) al tocar Terminar (`demoGuiaVista`); Salir no la marca.
6. **Las marcas nuevas:** el primer frente (`frente`), «sola» (`sola`) y el interruptor del frente (`avance-frente`) en Frentes; los filtros de Revisión (`filtros-revision`) y Mandar a la IA (`mandar-revision`); una maqueta (`maqueta`) y el filtro Sistema (`pestana-sistema`) en Diseño; cada novedad (`novedad`); el triángulo de un script (`ejecutar-script`); Ejecutar en la barra (`ejecutar`); la tarjeta (`tarjeta`, con su `data-ruta`); una entrada de la Biblioteca (`catalogo` o `entrada-biblioteca`); los íconos de la barra del inicio (`seccion-…`, como los del proyecto) y las pestañas de Ajustes (`pestana-…`). Los Filtros de la cabecera aceptan una marca para el grupo y para cada filtro.
7. **La prueba** (`tests/e2e/de4-guias.spec.ts`) recorre las ocho desde su fila, globo por globo, y falla con el nombre de la marca que falte; Novedades va vacía. `tests/demo.test.ts` mira los datos y «vista».

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| `app/creacion.ts` › `crearProyecto` | Paso 1: «Demo — Lista de compras» con la plantilla básica, como Nuevo proyecto |
| `app/ideas.ts` › `anotarIdea` | La idea del paso 1 y la del paso 6 («Que se pueda cambiar el orden») |
| `motor.verificar()` (Claude y Codex por el repartidor) | Los modelos de cada IA y si hay sesión, sin gastar, para elegir el de la demo |
| `config.json` › `ajustesIa[ruta]` | El modelo y el esfuerzo de la demo, solo para su proyecto (los de verdad no cambian) |
| `citar` de la ventana (D-196) | Los pedidos de los pasos 2 y 4 quedan citados en el compositor; los manda la persona |
| `app/conversacion.ts` (sesiones y eventos de turno) | Saber si un turno de la demo terminó bien, con error, sin sesión o con el uso agotado |
| La vigilancia de archivos y `core/visor/preguntas` | Que la pregunta o la prueba llegó a `estado.md` y que la respuesta quedó en `docs/respuestas/` |
| `app/control.ts` | El control de siempre: si devuelve la pregunta mal escrita, la demo lo cuenta como «tardando» si no se arregla |
| `app/eliminacion.ts` | Borrar: el proyecto de prueba a la papelera de Windows con el plan de siempre |
| `motor/motor.ts` › `crearMotorFalso` | La base del motor grabado (eventos, pausas, uso), sin cuenta |
| Ajustes › Capacidades, Proyectos, la Bandeja, el Mapa | Donde se ponen las marcas `data-demo` y donde aparece el globo |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| `demoEstado()` → `{ ofrecer, enCurso, modelo, estimado }` | Proyectos (el cartel), Ajustes › Capacidades, el marco (el globo) |
| `demoEmpezar({ modo: 'vivo' \| 'grabada', modelo, proyecto: 'nuevo' \| 'reemplazar' })` | El cartel |
| `demoSiguiente()`, `demoSaltar()`, `demoTerminar('borrar' \| 'quedar')`, `demoAhoraNo()` | El globo y el cuadro final |
| `demoGrabada()` | «Seguir con la versión grabada» desde un corte |
| `demoAbrirLista()` | El globo del paso 5: abre el `index.html` del proyecto de prueba, y nada más |
| Evento `demoCambio` (el estado entero) | El marco: mover el globo, cambiar de paso, mostrar un corte |
| `esDemo` en la ficha leída de cada proyecto | La tarjeta (la pastilla «demo») y su menú (Borrar el proyecto de prueba) |

### Para plugins
- No aplica: la demo no usa ni expone nada a los plugins.

## Estructura interna
| Pieza | Qué hace |
|---|---|
| `src/main/core/demo.ts` | Reglas puras: los seis pasos y qué espera cada uno; la máquina de pasos (con lo que pasó, ¿avanza, se cortó o tarda?); elegir el modelo entre los disponibles; el estimado de cada familia; clasificar un corte a partir del final de turno |
| `src/main/core/demo-pedidos.ts` | La ficha Demo con su molde (D-258, D-269 › 3), como cita (`CITA_DEMO`); ya está y `tools/probar-demo.ts` la importa: la herramienta y la app mandan el mismo texto |
| `src/main/motor/grabado.ts` | El motor grabado: un `crearMotorFalso` cuyo turno escribe los archivos del paso y cuenta lo que hace con las frases grabadas |
| `recursos/demo/grabada/` | El guion: los archivos de `corrida/haiku/` por paso (con el número de la pregunta como marcador), la página con la A y con la B, y lo que «dice» la IA en cada turno |
| `src/main/infra/demo.ts` | `demo.json` en los datos de Iridium (abajo) |
| `src/main/app/demo.ts` | Los casos de uso: ofrecer, empezar, mirar lo que pasa y avanzar, pasar a la grabada, retomar, terminar |
| `src/main/ipc/puente.ts`, `src/preload/index.ts`, `src/compartido/demo.ts` | Los pedidos y el evento de arriba, con sus esquemas Zod |
| `src/renderer/marco/demo/` | `Globo.tsx` (la pieza), `GuiaDemo.tsx` (busca la marca del paso y ubica el globo), `CartelDemo.tsx` (Proyectos e Inicio), `FinDemo.tsx` (Borrar o Quedármelo) |
| `src/renderer/marco/ajustes/Capacidades.tsx` | La fila Demo, después de Usar la PC |
| Marcas en las secciones | `data-demo` en la tarjeta, Enviar, la pregunta y la prueba de la Bandeja, la idea del Mapa y la fila de Capacidades (`ux.md` › Lo que el globo necesita encontrar) |

## Al construir DE-I3 (2026-12-09)
Lo que quedó distinto de lo de abajo, y manda:
1. **Ver la demo desde Capacidades no pasa por el cartel:** la fila tiene su propio **Cambiar** (`MenuModeloDemo`, el mismo del cartel) y empieza en Proyectos con el modelo elegido. Con una demo a medio hacer, la fila arranca con su modelo, dice en qué paso va y ofrece **Seguir con la demo** y **Empezar de nuevo** (`demo.empezar` sobre la que hay: aquel proyecto queda como con Quedármelo).
2. **Borrar desde la tarjeta es Eliminar con otro nombre:** en un proyecto con `"demo": true`, el menú dice «Borrar el proyecto de la demo…» y la confirmación de siempre suma una línea (y, si es la demo en curso, que termina). No hay un `demoTerminar('borrar')`: el cuadro final y la tarjeta usan el plan de Eliminar, y el puente le avisa a la demo (`demo.eliminado`) después de borrar cualquier proyecto.
3. **Al borrar un proyecto** el puente olvida su sesión abierta y su ajuste de `ajustesIa`. Sus conversaciones siguen en `sesiones.json` y `escritos.json` (no se ven: son de una carpeta que no está), como pasaba con Eliminar.
4. **El globo se esconde con un cuadro abierto** (`.velo`) que no tenga la marca de su paso, revisado unas veces por segundo como la marca.
5. **Al abrir Iridium**, una demo en curso cuya carpeta ya no tiene `.proyecto.json` termina sola.
6. **La línea en las novedades** es el mensaje del commit (las novedades de Acerca de salen de los commits, D-251).

## Datos
- **`demo.json`** (datos de Iridium, de esta PC, `escribirAtomico`; roto, como si no hubiera demo en curso y sin volver a ofrecerla sola):
  `{ version: 1, ofrecida: boolean, enCurso: { ruta, paso: 1–6, modo: 'vivo' | 'grabada', modelo, esfuerzo, conversacion, desde, respuesta: 'A' | 'B' | null, pregunta, prueba } | null }`.
  `ofrecida` pasa a `true` con «Ahora no», al empezar la demo o al crear el primer proyecto: el cartel no vuelve solo en esa PC (D-261). `pregunta` y `prueba` son los códigos que dejó la IA (los da Iridium, pueden no ser Q-1 y Q-2).
- **La ficha del proyecto de prueba:** `.proyecto.json` con `"demo": true`. Hoy un campo que la versión no conoce se conserva igual (`otros`); se suma como campo conocido (`esDemo` al leer) y se documenta en `referencias/ficha.md` del framework, con su control, en el mismo cambio (D-086, D-092). Lo escribe solo Iridium al crear el proyecto; la IA no lo toca.
- **El modelo de la demo:** en `ajustesIa[ruta del proyecto de prueba]`, como el de cualquier proyecto. La versión grabada usa el modelo `grabada:demo`.
- **La conversación grabada** no se guarda: es el guion hasta el paso en que va (`enCurso.paso` y `respuesta`), así que se rearma igual al retomar.
- Cambio al modelo general: una entidad más en `05-arquitectura.md` › Datos del Centro (`demo.json`) y el campo `demo` de la ficha (se aplica al construir, D-264).

## Procesos centrales
### Ofrecer la demo
1. Al listar los proyectos, si la carpeta de proyectos no tiene ninguno (sin contar la carpeta Iridium) y `demo.json` no dice `ofrecida`, Proyectos muestra el cartel en lugar de la grilla vacía. Si hay `enCurso`, el cartel es «Dejaste la demo en el paso N» con **Seguir** y **Salir de la demo**, en cualquier PC.
2. El cartel pide `demoEstado()`: el modelo elegido (abajo), su estimado y si hay sesión. Sin sesión de ninguna IA, la línea del modelo cambia y **Ver la versión grabada** pasa a principal (`ux.md` › Estados).

### Elegir el modelo (`core/demo.ts`, pura)
Entra lo que ya da `verificar()`: los modelos de Claude y, con prefijo `codex:`, los de Codex, y si cada IA tiene sesión.
1. La IA: Claude si tiene sesión; si no, Codex; si ninguna, sin modelo (solo la grabada).
2. En esa IA, la primera familia de la lista (`FAMILIAS = { claude: ['haiku'], codex: ['luna', 'mini', 'nano'] }`) que aparezca en el id o el nombre de un modelo, sin mayúsculas.
3. Ninguna: el predeterminado de la IA (`default` en Claude, el que marca Codex) con el aviso «No encontré un modelo barato».
4. El esfuerzo: el más bajo que acepte el modelo (`low` si está; si no tiene esfuerzos, ninguno).
5. El estimado sale de la familia: `haiku` → «casi nada de tu plan»; `luna`, `mini`, `nano` → «cerca del 1 % de tu uso gratis del mes» (D-258); otra → «No sé cuánto gasta este modelo».
**Cambiar** abre el selector de modelo del chat con las dos IA y la recomendada marcada; lo elegido vale para esa demo.

### Empezar
1. Si quedó un proyecto con `demo: true` de antes: **Empezar de nuevo** lo borra (como Borrar) y crea otro; **Hacerla con otro proyecto** crea «Demo — Lista de compras 2» (`problemaNombreProyecto` ya evita repetir).
2. `crearProyecto` con la plantilla básica, la ficha con `demo: true`, `anotarIdea` con la idea, y el ajuste de IA del proyecto (el modelo elegido o `grabada:demo`).
3. `demo.json` con `enCurso` en el paso 1 y `ofrecida: true`; el evento `demoCambio` y la ventana abre Proyectos con el globo en `tarjeta-proyecto`.

### Avanzar (la máquina de pasos)
`app/demo.ts` mira tres cosas del proyecto de prueba y se las pasa a la regla pura, que dice qué hacer:
| Paso | Lo que espera | De dónde lo sabe |
|---|---|---|
| 1 | El toque en Siguiente | `demoSiguiente()` |
| 2 | Una `Q-n` de tipo decisión, nueva, en `estado.md` | La vigilancia de archivos + `leerPreguntas` |
| 3 | `docs/respuestas/<Q>.md` con la opción elegida | La vigilancia; la opción (A o B) queda en `enCurso.respuesta` |
| 4 | Una `Q-n` de tipo prueba, nueva | Igual que el paso 2 |
| 5 | La respuesta a la prueba guardada (aprobada o con algo que falla) | Igual que el paso 3 |
| 6 | El toque en Terminar | `demoTerminar()` |
Al entrar al paso 2 y al 4, la ventana cita el pedido en la conversación del proyecto de prueba (la ficha «Demo · Empezar con la idea» y «Demo · Seguir con lo que contesté») y lo abre; el globo señala `enviar`. Las sesiones del proyecto de prueba se abren sin «lo que te espera» (`NADA_ESPERA`, D-258 › 1), con la instrucción y el comando de números de siempre. Al entrar al paso 6, Iridium anota la idea nueva y abre el Mapa del proyecto.

### Cortes y «tardando»
- **Un turno del proyecto de prueba termina con error** en el paso 2 o 4 (el evento `turno` ya trae el motivo): `sin-sesion` o error de conexión → «Se cortó la conexión con <IA>» con **Reintentar** (vuelve a citar el mismo pedido) y la grabada; uso agotado → «Se acabó tu uso…» con la hora en que vuelve (de `uso()`, o del uso de Codex) y solo la grabada.
- **Tarda:** desde que la persona manda el pedido (se abre una sesión en el proyecto de prueba), un reloj de 4 minutos en `app/demo.ts`. Si llega antes lo esperado, se apaga; si no, «Está tardando más de lo normal» con **Esperar** (otros 4 minutos) y la grabada. Un turno que termina bien sin lo esperado y con el control devuelto también cuenta: el reloj sigue corriendo.
- Detener la sesión es de la grabada, nunca automático.

### Pasar a la versión grabada (desde el paso 2 al 5)
1. Si la IA trabaja en el proyecto de prueba, se detiene (`detener`).
2. Se escribe lo que la IA habría dejado hasta ese paso, encima de lo que haya: el paso 2 deja `estado.md` con la propuesta y la pregunta; el 4 suma `index.html` (la de la A o la de la B, según `enCurso.respuesta`), la decisión en `decisiones.md` y la prueba. Los números de la pregunta y de la prueba se piden al numerador de Iridium, como la IA, y reemplazan el marcador del guion. Lo que ya contestó la persona en `docs/respuestas/` no se toca.
3. El ajuste del proyecto pasa a `grabada:demo`; la próxima conversación del proyecto es la grabada (con «grabada» debajo del título). `enCurso.modo = 'grabada'`. No se vuelve a la IA real en la misma demo.

### El motor grabado
- Un tercer motor detrás del repartidor: el modelo y la conversación con prefijo `grabada:` van a él, como `codex:` va a Codex. No aparece en el selector de modelo de los proyectos de verdad: solo lo pone la demo.
- Es un `crearMotorFalso` con un `alTurno` que reconoce cuál de los dos pedidos recibió (por la ficha citada) y escribe los archivos del guion de ese paso, con pausas cortas para que se vea trabajar (unos 10 s por turno), y con las frases de la corrida de Haiku como lo que «dice». No usa cuenta, no suma uso y anda sin red. `mensajes()` rearma la conversación del guion hasta `enCurso.paso`.
- Con `IRIDIUM_MOTOR=falso`, el motor falso de Claude usa el **mismo** `alTurno` del guion cuando le llega un pedido de la demo: así la prueba automática recorre el camino «en vivo» entero sin gastar, escribiendo lo mismo que la grabada.

### El globo
- `GuiaDemo` vive en el marco, encima de todo. Con el paso actual busca `[data-demo="<marca>"]`, mide su lugar y pone el globo del lado que tenga espacio, con la punta hacia la marca (`data-punta`, como en `pantallas/demo.css`). Se vuelve a ubicar al cambiar el tamaño de la ventana, al desplazarse y cuando la marca aparece o se mueve (un `ResizeObserver` y un `MutationObserver` del contenedor de la sección, sin mirar cada cuadro).
- Lo señalado lo recorre una bolita con su estela (T-191): una capa encima de todo, medida sobre la marca como el globo (sirve también para un campo de texto, que no puede llevar nada adentro), con un SVG del tamaño de la marca: cinco bolitas del ancho de un borde que avanzan a velocidad pareja (la vuelta, entre 1,6 y 4 s según el largo) por el medio del borde que la marca ya tiene, con su radio; ese borde pasa a una mezcla del acento, como activo (T-201, Q-406). Si la marca no tiene borde a la vista (ancho 0 o transparente), las bolitas van por el contorno de su caja sobre una pista tenue. Con movimiento reducido, quieto: el borde (o la pista) entero en el acento, sin bolitas. La forma, en `pantallas/demo.css` › La marca y `pantallas/demo.js`.
- **La marca no está** (otra sección, la conversación cerrada): el globo va a la esquina de abajo a la derecha de la sección con **Volver**, que abre el proyecto de prueba en la sección del paso.
- El texto de cada globo sale de `ux.md` › Los globos, paso a paso; el del paso 4 muestra lo que hace la IA con el reloj, con la misma línea en vivo de la conversación (R-145).
- Teclado: el globo es una región con nombre («Demo, paso N de 6»); `Esc` no lo cierra (para salir está Saltar la demo); sus botones están en el orden de tabulación después de lo señalado.

### Abrir la lista (paso 5)
`demoAbrirLista()` abre con `shell.openPath` el `index.html` de la carpeta del proyecto de prueba, solo si `enCurso` existe y el archivo está adentro de esa carpeta. La ventana no puede pasarle otra ruta.

### Terminar, saltar y retomar
- **Saltar la demo** y **Terminar** abren el cuadro final. **Quedármelo** deja el proyecto como uno más (con la marca, para borrarlo después desde el menú de su tarjeta). **Borrar** usa el plan de eliminación (a la papelera de Windows) y quita sus conversaciones de `sesiones.json` y `escritos.json` y su ajuste de `ajustesIa`. En los dos, `enCurso = null`.
- **Al abrir Iridium con `enCurso`:** el cartel de Seguir o Salir. Seguir vuelve al paso guardado (en la grabada, con la conversación rearmada); Salir pregunta Borrar o Quedármelo.

### Ajustes › Capacidades › Demo
La fila después de Usar la PC: el modelo que usaría y su estimado, con Cambiar, **Ver la demo** (cierra Ajustes y pasa por el cartel) y **Ver la versión grabada**. Lleva la marca `capacidad-demo`.

## Seguridad
- Nivel P2, sin cambios: la demo no abre puertos ni descarga nada; crea un proyecto en la carpeta de proyectos y conversa como cualquier proyecto.
- Nada se manda solo (D-196): la demo cita y la persona envía. La grabada no habla con ninguna IA.
- `demoAbrirLista` no recibe rutas de la ventana; `demoTerminar('borrar')` solo borra la carpeta que `demo.json` dice y que tiene `demo: true` en su ficha. Si no la tiene, no borra (alguien cambió la ficha) y lo dice.
- El guion grabado viaja dentro de la app (recursos): no se lee de la carpeta del proyecto ni de internet.

## Pruebas
- **Reglas** (`tests/demo.test.ts`): elegir el modelo con Claude y Codex, con y sin sesión, con una familia que cambia de número («Haiku 6»), sin familia barata y con un modelo sin esfuerzos; el estimado de cada familia; la máquina de pasos con cada cosa esperada, con lo que no corresponde al paso (una prueba en el paso 2 no avanza), con el corte según el motivo del turno y con el reloj de 4 minutos; los pedidos traen el molde de D-258.
- **Disco** (carpeta temporal): empezar crea el proyecto con su ficha, su idea y su ajuste; la grabada desde el paso 2 y desde el 4 deja el proyecto como la corrida de Haiku, con la página de la A o la de la B según lo contestado y sin pisar la respuesta; `demo.json` roto; Borrar no toca una carpeta sin `demo: true`.
- **La app abierta** (`tests/e2e/de1-demo.spec.ts`, motor falso):
  - En vivo entera: carpeta de proyectos vacía → el cartel → los seis pasos, con capturas de cada globo → Quedármelo.
  - Un corte en el paso 4 (`IRIDIUM_FALSO_DEMO=corte-4`: el turno de ese pedido termina con error de conexión) → el globo rojo → la grabada → la página de la opción elegida → paso 5.
  - La grabada desde el cartel sin sesión (`IRIDIUM_FALSO_ESTADO=sin-sesion`), y Ajustes › Capacidades › Demo.
  - **Las marcas:** en cada paso la prueba comprueba que `[data-demo=…]` está a la vista y que el globo no quedó en la esquina; si una pantalla cambia y la marca desaparece, falla con el nombre de la marca (el criterio de la definición).
  - Accesibilidad del globo con la herramienta de siempre (`tools/accesibilidad.ts`).
- **Con la IA de verdad, a mano:** `tools/probar-demo.ts`, con los pedidos de `core/demo-pedidos.ts`, cuando cambia el modelo barato de una IA o el framework (no va en `pnpm test`: gasta).
- **Que no rompa el resto:** `pnpm test` y `pnpm e2e` enteros; el selector de modelo de un proyecto de verdad no muestra `grabada:`; con proyectos en la carpeta, el cartel no aparece.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| El repartidor suma el motor grabado (`grabada:`) | La versión grabada sin cuenta, por el mismo camino que una conversación | D-264 |
| La ficha conoce `demo` (lector, `referencias/ficha.md` y su control) | Borrar el proyecto de prueba y la pastilla «demo»; formato del framework con su lector (D-086) | D-264 |
| `05-arquitectura.md` › Datos del Centro: `demo.json` | Lo que recuerda cada PC de la demo | D-264 |
| El globo y el cartel como piezas en `piezas.css` (paso 6 del frente) | Pieza nueva; puede servir a otras guías | D-264 |
| `data-demo` en la tarjeta, Enviar, la Bandeja, el Mapa y Capacidades | Que el globo y la prueba encuentren lo que señalan | D-264 |

## Iteraciones propuestas
| ID | Objetivo |
|---|---|
| DE-I1 | La demo en vivo: elegir el modelo, el cartel en una PC vacía, el proyecto de prueba con su ficha, la máquina de pasos, el globo como pieza con sus marcas, los pedidos citados y el paso 5 con Abrir la lista; la prueba e2e en vivo con el motor falso |
| DE-I2 | La versión grabada y los cortes: el motor grabado con el guion, pasar a la grabada desde cada paso, los tres cortes y «tardando», retomar después de cerrar, Terminar con Borrar o Quedármelo; la prueba del corte |
| DE-I3 | Las entradas que faltan: Ajustes › Capacidades › Demo, Empezar de nuevo u otro proyecto, Borrar desde el menú de la tarjeta, la línea en las novedades de la versión; la calidad del frente |
