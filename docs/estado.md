# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-12-03
**Nivel de protección:** P2 — personal conectado (ver `perfil-proyecto.md`)

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 0 | Idea cruda | hecho | `00-idea.md` |
| 1 | Exploración | hecho | `01-exploracion.md` |
| 2 | Definición y alcance | hecho | `02-definicion.md` |
| 3 | Investigación de dominio | hecho | `03-investigacion.md` |
| 4 | UX | hecho | `04-ux.md` |
| 5 | Arquitectura técnica | hecho | `05-arquitectura.md` |
| 6 | UI | hecho | `06-ui.md` |
| 7 | Construcción | hecho | `07-construccion.md` |
| 8 | Pruebas y calidad | hecho (portón aprobado en Q-108, 2026-11-02) | `08-calidad.md` |
| 9 | Lanzamiento | hecho (portón aprobado en Q-111, 2026-11-02) | `09-lanzamiento.md` |
| 10 | Operación | en curso | `10-operacion.md` |

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Revisión de la app (`modulos/revision/estado.md`) | producto hermano | en operación (con el hito 10) | hecho |
| Skills (`modulos/skills/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Compartir (`modulos/compartir/estado.md`) | sección | en operación (con el hito 10; CO-I11, tu Iridium instalado, probada en Q-306) | hecho |
| Apariencia y ajustes (`modulos/apariencia/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Inicio (`modulos/inicio/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Diseño (`modulos/diseno/estado.md`) | sección | en operación (con el hito 10; lo nuevo probado en Q-314, el borde como hueco aceptado en Q-313; cerrado el 2026-11-27, 1.4.0) | hecho |
| Ideas (`modulos/ideas/estado.md`) | sección | en operación (con el hito 10; ID-I4 probada en Q-198, calidad el 2026-11-17) | hecho |
| Orden (`modulos/orden/estado.md`) | sección | en operación (con el hito 10; OR-I6 y OR-I7 probadas en Q-356, el aviso solo al empezar, D-235) | hecho |
| Mapa (`modulos/mapa/estado.md`) | sección | en operación (con el hito 10; los frentes archivados, R-91, probados en Q-215) | hecho |
| Arranque (`modulos/arranque/estado.md`) | sección | en operación (con el hito 10; probada en Q-227, calidad el 2026-11-21) | hecho |
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I3 construida (la skill, D-231), espera Q-355; PL-I4, la sección con su ícono (D-236), construida, espera Q-362 | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 3. Parte 3: la definición escrita, espera Q-368 (T-157; las partes 1 y 2 hechas, probadas en Q-354 y con su calidad el 2026-12-02) | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 4. UX hecha (las maquetas del celular), espera Q-371; sigue el diseño técnico | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | 7. Construcción (OA-I1, el chat con Codex, OA-I2, Codex en el avance solo, y OA-I3, sus conectores y su sesión, hechas; esperan Q-366, Q-369 y Q-370; la calidad, OA-I4, hecha; T-175) | en curso |
| Plugins (`modulos/plugins/estado.md`) | sección | 1. Propuesta | pendiente |
| Demo (`modulos/demo/estado.md`) | sección | 1. Propuesta escrita, espera Q-374 | en curso |
| Novedades (`modulos/novedades/estado.md`) | sección | 4. UX: las maquetas del changelog hechas, espera Q-375 | en curso |

## En qué estamos ahora
**2026-12-03, las maquetas de las novedades** (T-160; lo tomó el avance solo): en Diseño, el grupo «Novedades (propuesta)». El aviso flotante «Iridium se actualizó a…» deja de aparecer: Ajustes › Acerca de muestra cada versión con lo que trajo (las nuevas abiertas, las viejas plegadas) y un punto en el ícono de Ajustes avisa que hay algo sin ver. Cada proyecto con git suma la sección Novedades en su barra: un bloque por día, con quién lo hizo (la IA sola, la otra PC) y lo no visto resaltado. Qué cuenta como visto se elige en Q-375. Detalle: `modulos/novedades/ux.md`.
**2026-12-03, la propuesta de la Demo** (T-82; lo tomó el avance solo): `modulos/demo/propuesta.md`. La primera vez que se abre Iridium, seis pasos en vivo con un proyecto de prueba que se arma en el momento (una lista de compras en una página de un solo archivo): anotar la idea, la IA propone y pregunta, contestar en la Bandeja, la IA construye, probar con casillas y ver lo que sigue. Con Claude Haiku 5.5 o, si la PC solo tiene Codex, GPT-6-Luna en Bajo. Cuesta poco: con Haiku, como uno o dos pasos de un chat con Opus; con Codex gratis, del 3 al 5 % del mes. Se elige en Q-374.
**2026-12-03, la propuesta de Plugins** (T-95; lo tomó el avance solo): `modulos/plugins/propuesta.md` cuenta qué hacen los mods de Claude (paneles al lado del chat, bandas, comandos, avisos, vigilar lo que hace la IA) y qué podría hacer un plugin en un proyecto, con ejemplos por tipo (una página web en vivo, el último armado de una app de celular, «sin pruebas no se publica»). Los paneles de un mod no se verían en Iridium, que dibuja su propia conversación. Se elige en Q-373.
**2026-12-03, los subagentes a la vista** (Paridad, T-156, D-247; lo tomó el avance solo): cuando la IA le pasa una tarea a otro agente, la conversación ya no muestra solo «Le pidió a un agente»: es un bloque propio dentro del proceso, con la tarea, cómo va («Trabajando · 40 s · 6 pasos · 9 mil tokens», con su último paso) y, al terminar, cuánto tardó y gastó; desplegado, todo lo que hizo. Se ve igual al reabrir una conversación. No gasta nada más: sale de lo que Claude Code ya avisa y guarda. Probado con el Claude Code real y Haiku. Se prueba en Q-372.
**2026-12-03, las maquetas del celular** (frente Android, paso 4): en Diseño, el grupo «Celular (propuesta)» muestra la app del celular, cada pantalla en tres celulares con sus estados: emparejar (escanear o escribir el código de la PC, y qué mirar si no la encuentra), Proyectos (una fila por proyecto con lo que te espera y lo que avanza solo, un proyecto abierto y sin la PC), la Bandeja (las preguntas de todos los proyectos; una decisión y una prueba, cada una en su pantalla) e Ideas (anotar con foto de la cámara o la galería, la lista y lo que queda en espera sin la PC). En la PC, una pestaña nueva, Ajustes › Celular, con el código y después el celular con Quitar. Detalle: `modulos/android/ux.md`. Se miran en Q-371.
**2026-12-03, Codex cuando algo falta** (OA-I4, la calidad, D-246): si un proyecto tiene elegido un modelo de Codex y Codex deja de estar (sin sesión, sin ese modelo o sin su programa), el chat nuevo trabaja con Claude y con «/», como ya mostraba el selector; antes se iba igual a Codex y fallaba. Una conversación de Codex que Codex ya no tiene (borrada desde su app) lo dice y propone una nueva. Sin sesión, sin uso o sin conexión, el aviso nombra a Codex (sin sesión, con dónde iniciarla) y no toca lo de Claude: antes, Codex sin sesión hacía creer a Iridium que Claude había perdido la suya. Probado con el Codex falso y, sin gastar, con el real. No pide prueba aparte: va con Q-366, Q-369 y Q-370.
**2026-12-03, Codex con sus conectores y su sesión desde Iridium** (OA-I3, D-245): en un chat con Codex ya no aparece «/» (Codex no tiene comandos: lo que empieza con «/» le llega como texto), y el uso de Codex del selector se pone al día después de cada respuesta. En Ajustes › Capacidades hay una fila Codex con tu plan y tu uso (o, sin sesión, «Iniciar sesión con ChatGPT», que abre el navegador) y «Conectores de Codex» con Conectar y su interruptor. «Usar la PC» y «Navegador» ahora valen también para Codex: apagados, como vienen, Codex no usa la PC ni el navegador desde Iridium, aunque la app de Codex los tenga prendidos (no se toca su configuración). Probado con el Codex falso y, sin gastar, con el real. Se prueba en Q-370.
**2026-12-03, Codex también avanza solo** (OA-I2, D-244): en Ajustes › Capacidades › Avance solo aparece «Trabaja con»: Claude (como hasta ahora) o la IA de cada proyecto. Con la segunda, los proyectos donde elegiste un modelo de Codex avanzan solos con Codex y gastan su uso, no el de Claude; si a una IA se le acaba el uso, la otra sigue. El control le devuelve a Codex lo mal escrito, igual que a Claude. Probado con el Codex falso, sin gastar tu uso gratis. Se mira en Q-369.
**2026-12-03, dos frentes del mismo proyecto a la vez: falta una decisión** (En paralelo, parte 3, T-157): el chat del proyecto sigue en su carpeta y cada frente que se suma trabaja en su copia aparte, se empieza desde Frentes y se junta solo como entre dos PC. Lo que no se resuelve solo: dos IA sacan el mismo número de decisión o pregunta y reescriben el mismo `estado.md`. Las tres salidas, en Q-368.
**2026-12-03, por qué no avanzaban solos los frentes de Iridium** (D-243): el avance solo anda (el 2 de diciembre tomó más de 30 pasos en tus proyectos), pero en Iridium (1) mientras usás un chat del proyecto, el motor no toma nada de él, a propósito; (2) las maquetas de Android y la parte 3 de En paralelo decían «pueden ir solas» sin la marca `sola` en su ruta, que es lo único que lee: marcadas; y (3) el motor elegía lo chico primero de cualquier lugar de la ruta y en OpenAI habría hecho la calidad antes de construir. Ahora toma de cada frente el primer paso `sola` de su ruta, y el robot de la tarjeta dice lo mismo. Entra con la próxima versión, que Iridium arma solo. Se mira en Q-367.

## Preguntas abiertas
- **Q-375 — Mirá las maquetas de las novedades y elegí qué cuenta como visto**
  Tipo: decisión · Frente: Novedades
  Contexto: Iridium › Diseño › Novedades (propuesta): «Acerca de, con lo que trajo cada versión» y «Las novedades de un proyecto». Lo no visto va en blanco con un punto de color; lo visto, en gris. Si algo de las maquetas no te gusta, decilo en la nota. Detalle: `modulos/novedades/ux.md`.
  Opciones: A) Visto al abrir la sección: lo más simple, pero en un proyecto que usás todo el día el punto se prende con cada cambio de tu propio chat · B) Uno por uno, hasta que abrís cada cambio, con «Marcar todo como visto»: más control, pero es una tarea más · C) Como A, y lo que hizo la IA en un chat tuyo en esta PC entra ya visto: resaltado queda solo lo del avance solo y lo de la otra PC (recomendada: marca justo lo que no viste pasar, sin tareas)

- **Q-374 — ¿Cómo es la demo de la primera vez?**
  Tipo: decisión · Frente: Demo
  Contexto: qué muestra paso a paso, el proyecto de prueba (una lista de compras de un solo archivo), los modelos y cuánto gasta cada uno: `modulos/demo/propuesta.md`. Con Haiku casi no se nota; con Codex gratis gasta del 3 al 5 % del mes.
  Opciones: A) En vivo con la IA real (Haiku, o GPT-6-Luna si solo hay Codex), y grabada sin IA cuando no hay sesión o se corta (recomendada: se ve el circuito de verdad, casi sin gasto, y nunca queda trabada) · B) Solo grabada, sin IA: no gasta nada y siempre sale igual, pero no se ve a la IA trabajar de verdad · C) Solo una lista de primeros pasos en Inicio que se tilda sola, sin proyecto de prueba: lo más simple, pero no muestra nada hasta que empezás algo propio

- **Q-373 — ¿Qué puede hacer un plugin de un proyecto y dónde se ve?**
  Tipo: decisión · Frente: Plugins
  Contexto: un plugin agrega algo a un solo proyecto, como los mods de Claude. Qué hacen los mods, cinco cosas que podría hacer un plugin y ejemplos por tipo de proyecto: `modulos/plugins/propuesta.md`. Los paneles de un mod de Claude no se verían en Iridium, que dibuja su propia conversación.
  Opciones: A) Plugins propios de Iridium que muestran, hacen y avisan (un panel o una tarjeta en el proyecto, botones, avisos), con Claude y con Codex, escritos por la IA para tus proyectos; reglas y vigilar a la IA, más adelante (recomendada: lo que más se ve, sin atarse a Claude y con poco riesgo) · B) Lo mismo que A más vigilar a la IA desde el plugin (frenar un comando peligroso en ese proyecto): más completo, pero bastante más trabajo para que ande igual con Codex · C) Usar los mods de Claude tal cual en las sesiones de Iridium: casi sin trabajo, pero solo lo invisible (reglas, comandos), nada se ve en Iridium y no anda con Codex

- **Q-372 — Probá cómo se ve un subagente en la conversación**
  Tipo: prueba · Frente: Paridad
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). En un proyecto de prueba, mandá «Usá un subagente para que lea docs/estado.md y me diga el próximo paso»; gasta un poco de uso. Detalle: D-247.
  - [ ] Mientras el subagente trabaja, su bloque dice la tarea, «Trabajando · …» con los pasos y los tokens, y su último paso
  - [ ] Al terminar dice «Terminó en … · N pasos · N mil tokens», y al tocar «Le pidió a un agente» se ve lo que hizo
  - [ ] Cerrando y volviendo a abrir esa conversación, el bloque se ve igual

- **Q-371 — Mirá las maquetas de la app del celular**
  Tipo: prueba · Frente: Android
  Contexto: Iridium › Diseño › Celular (propuesta); cada maqueta muestra sus estados en celulares uno al lado del otro. Detalle: `modulos/android/ux.md`. Si algo no te gusta, decilo en la nota de su casilla.
  - [ ] Emparejar se entiende: en la PC, Ajustes › Celular muestra el código; en el celular se escanea o se escribe, y si no encuentra la PC dice qué mirar
  - [ ] Proyectos muestra lo que necesitás de un vistazo: qué te espera (en naranja) y qué avanza solo; tocar uno muestra lo de ahora, sus preguntas y lo que avanzó
  - [ ] Contestar una decisión o una prueba en su propia pantalla, con el botón abajo, se ve cómodo para el pulgar
  - [ ] Anotar una idea con foto (Cámara o Galería) y elegir el proyecto arriba es lo que querés
  - [ ] Que las tres pestañas de abajo sean Proyectos, Bandeja e Ideas te parece bien

- **Q-370 — Probá Codex en Ajustes › Capacidades y en el chat**
  Tipo: prueba · Frente: OpenAI
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). No gasta uso salvo el mensaje de la segunda casilla (cerca del 1 % del mes gratis). Detalle: D-245.
  - [ ] En Ajustes › Capacidades aparece la fila Codex con tu plan y tu uso, y abajo «Conectores de Codex» con los de tu Codex
  - [ ] En un proyecto, con un modelo de Codex elegido, escribir «/» no abre la lista de comandos ni hay «Comandos» en el +; mandale un mensaje corto y, al terminar, el % de uso del selector se actualiza
  - [ ] Que «Usar la PC» y «Navegador» de Iridium también decidan si Codex usa la PC y el navegador (apagados, aunque la app de Codex los tenga prendidos) te parece bien

- **Q-369 — Mirá el avance solo con Codex en Ajustes**
  Tipo: prueba · Frente: OpenAI
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Ajustes › Capacidades › Avance solo, con el avance solo prendido. Un paso real con Codex gasta bastante más que el 1 % de un mensaje: solo si querés, en un proyecto de prueba con un modelo de Codex y un paso `sola` chico. Detalle: D-244.
  - [ ] Debajo de «Los proyectos nuevos empiezan» aparece «Trabaja con: Claude · la IA de cada proyecto», con Claude elegido
  - [ ] Que el avance solo use Codex solo si elegís «la IA de cada proyecto» (y nunca por haber elegido Codex en el chat) te parece bien
  - [ ] (Opcional) Con «la IA de cada proyecto», el paso del proyecto de prueba se hace con Codex y su conversación dice «con Codex»

- **Q-368 — ¿Cómo no se pisan dos IA en el mismo proyecto (los números y los documentos de todos)?**
  Tipo: decisión · Frente: En paralelo
  Contexto: un frente en paralelo trabaja en su copia aparte y se junta solo, como entre dos PC; el problema es que dos sesiones sacan el mismo número de `D-n` o `Q-n` y reescriben el mismo `estado.md`. Detalle con ventajas y desventajas: `modulos/paralelo/definicion.md` › Parte 3 › Las salidas.
  Opciones: A) Iridium da los números y la copia no toca el `estado.md` general: sus preguntas van al de su frente y la Bandeja las lee de ahí (recomendada: casi nunca choca, sin gastar uso en juntar y con los números seguidos) · B) Cada frente recibe un bloque de números reservados (más simple, pero los números saltan y quedan desordenados) · C) Cada copia escribe como hoy y una IA junta lo que choca (el framework no cambia, pero cada junta gasta uso y renumerar puede romper referencias)

- **Q-367 — Mirá qué avanzó solo esta noche en Iridium**
  Tipo: prueba · Frente: Frentes
  Contexto: al volver, el aviso cuenta lo que tomó el avance solo; en Frentes, los frentes con el robot. Detalle: D-243.
  - [ ] El aviso al volver nombra pasos de Iridium (Demo, Plugins, Novedades, OpenAI, Paridad, En paralelo o Android), no solo de otros proyectos
  - [ ] En OpenAI no se tomó la calidad (OA-I4) antes que OA-I2
  - [ ] En Frentes, el robot aparece en los frentes que tienen su próximo paso marcado para ir solo

- **Q-366 — Probá chatear con Codex en un proyecto**
  Tipo: prueba · Frente: OpenAI
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), en un proyecto de prueba o uno chico: cada turno gasta cerca del 1 % del uso gratis del mes (D-242). Detalle: `modulos/openai/estado.md` › OA-I1.
  - [ ] Al tocar el modelo, debajo de los de Claude aparece «OpenAI · Codex» con tu plan y cuánto usaste
  - [ ] Al elegir GPT-6-Luna se abre una conversación nueva con el esfuerzo en Bajo
  - [ ] Codex responde, se ven los comandos que corre y debajo del título dice «con Codex»
  - [ ] Detener lo frena, y la conversación aparece en las anteriores y se vuelve a abrir con lo que dijo
  - [ ] Al volver a un modelo de Claude se abre otra conversación, que trabaja con Claude

- **Q-355 — Mirá la biblioteca en Iridium y pedí una maqueta en un proyecto**
  Tipo: prueba · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/plantillas/estado.md` › PL-I3.
  - [ ] En Ajustes › Capacidades › Complementos, Iridium dice «2 skills» (antes, 1)
  - [ ] En el chat de un proyecto con maquetas, al pedir una pantalla nueva, la IA lee la biblioteca (se ve en sus pasos) antes de escribirla

- **Q-360 — Mirá la maqueta de la IA trabajando**
  Tipo: prueba · Frente: Paridad
  Contexto: Diseño › Paridad (propuesta) › La IA trabajando; los textos de cada herramienta, en `modulos/paridad/ux.md` › Tercera parte. Si algo no te gusta, decilo en la nota de su casilla.
  - [ ] Lo que la IA dice en el camino se lee más apagado que su respuesta final, y se entiende igual
  - [ ] Abajo, el grupo en marcha va diciendo qué hace («Corriendo las pruebas», «Buscando»…) y al tocarlo muestra lo ya hecho
  - [ ] Que ese texto reemplace a la línea «Trabajando · …» de abajo te parece bien

- **Q-361 — Probá Quedarme con lo de la nube cuando te pase**
  Tipo: prueba
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Aparece en Git solo cuando esta PC tiene commits sin subir o algo que choca con GitHub; si no te pasa pronto, Aprobá provisionalmente. Detalle: D-239.
  - [ ] Debajo de lo que falta subir y bajar aparece «Quedarme con lo de la nube», y el cuadro dice qué se descarta
  - [ ] Con «Descartar lo de esta PC», Git queda sin cambios y con lo de GitHub, y dice dónde quedó guardado lo tuyo

- **Q-362 — Mirá la Biblioteca en Iridium**
  Tipo: prueba · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Es el ícono de los libros, debajo de Ideas (`Ctrl+4`). Detalle: `modulos/plantillas/estado.md` › PL-I4.
  - [ ] Aparece con sus entradas por áreas (Recetas, Diseño, Dónde buscar), cada una con su número, y el buscador encuentra una por una palabra de su título
  - [ ] Al abrir una entrada se lee bien, con sus datos arriba, y un enlace abre el navegador
  - [ ] En el chat de la derecha dice «Sobre la entrada …» y ‹ Biblioteca vuelve a la lista

## Próximo paso
Con Q-367, ver si el avance solo tomó pasos de Iridium (si no, mirar el registro del día y `arranques.json`, D-243). Con Q-366, Q-369 y Q-370, cerrar OA-I1 a OA-I3 y el frente OpenAI (la calidad, OA-I4, ya está; al cerrar, subir la versión, D-182). También: con Q-355 cerrar PL-I3 y con Q-362, PL-I4 (Biblioteca). Con Q-360, pasar al código la maqueta de la IA trabajando (Paridad, T-140 y T-141); con Q-372, dar por probados los subagentes (T-156). Con Q-368, la UX y el diseño técnico de la parte 3 de En paralelo (T-157; `modulos/paralelo/estado.md` › Próximo paso). Con Q-371, corregir las maquetas de Android y pasar a su diseño técnico. Con Q-373, la definición de Plugins (`modulos/plugins/estado.md` › Próximo paso). Con Q-374, la definición de la Demo (`modulos/demo/estado.md` › Próximo paso). Con Q-375, el diseño técnico de Novedades (`modulos/novedades/estado.md` › Próximo paso).
**Leer antes:** las respuestas de las `Q-n` que lleguen; para OA-I4, `modulos/openai/estado.md` y `modulos/openai/diseno-tecnico.md`; `modulos/paridad/estado.md` para T-140 y T-141; para Android, `modulos/android/estado.md` › Próximo paso.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
