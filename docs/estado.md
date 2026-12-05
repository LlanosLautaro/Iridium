# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-12-05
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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I5, las instrucciones en `AGENTS.md`, aprobada provisionalmente (Q-386); sigue el MCP de Iridium (T-118) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 7. Construcción: el avance solo abre frentes en paralelo por su cuenta (Q-387, D-271, T-189; PA-I8 y PA-I9 hechas, D-274; espera tu prueba, Q-405) | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 7. Construcción (la app con Capacitor, Q-382 A, D-260; sigue AN-I1) | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | en operación (con el hito 10; OA-I2 con el modelo elegido probada en Q-377, OA-I1 provisional en Q-366; cerrado el 2026-12-03, 1.8.0) | hecho |
| Plugins (`modulos/plugins/estado.md`) | sección | en operación (con el hito 10; PG-I1 a PG-I3 probadas en Q-389, Q-390 y Q-392, calidad el 2026-12-04; cerrado el 2026-12-05, 1.9.0) | hecho |
| Demo (`modulos/demo/estado.md`) | sección | 4. UX: los textos, más cortos (T-190), y el resalte nuevo (T-191), hechos; espera tu mirada, Q-406; después DE-I1 | en curso |
| Novedades (`modulos/novedades/estado.md`) | sección | 7. Construcción (el diseño técnico hecho, D-253; sigue NV-I1) | en curso |
| Tienda (`modulos/tienda/estado.md`) | sección | 2. Definición: el alcance mínimo (Q-409, D-281) | pendiente |
| Pantallas por hito (`modulos/pantallas-hito/estado.md`) | sección | 1. Propuesta (escrita; espera Q-410) | pendiente |

## En qué estamos ahora
**2026-12-05, hoy:** las miniaturas de Diseño son capturas y aparecen enseguida (T-170, bien en Q-407). En la Bandeja ya podés pegar imágenes en una respuesta (R-158, se prueba en Q-412). Los plugins van en la barra debajo de una línea propia (R-160). Se quitó **Trabajar en paralelo** de los frentes: las copias las abre el avance solo y queda **Ver en paralelo** (R-159, D-277). Con Cerrar Iridium o Apagar la PC armados, ya no arranca ninguna IA sola, tampoco el arranque programado (tu nota de Q-404).
**Tus respuestas:** el avance solo va a tener qué tomar antes de operación, con frentes en cualquier hito y trabajo de los hitos sin pasar los portones (Q-400, D-278); una IA por vez en la PC, la otra espera (Q-401, D-279); /consulta primero, también como sesión de dudas (Q-402, D-280); la Tienda arranca con lo mínimo (Q-409, D-281); todas tus apps de escritorio se ponen al día solas en esta PC (Q-411, D-282). Los mensajes en cola, bien; «Poner en cola» como opción al escribir es T-198 (Q-408).
**Lo anterior** quedó en `10-operacion.md` › Lo hecho, resumido.

## Preguntas abiertas
- **Q-412 — Probá pegar imágenes en una respuesta**
  Tipo: prueba
  Contexto: con la versión nueva (Iridium la arma sola, abajo **Actualizar**), en la Bandeja de cualquier proyecto con una pregunta abierta. R-158.
  - [ ] Con una captura copiada, Ctrl+V en la pregunta la muestra como miniatura debajo de las opciones
  - [ ] La ✕ de la miniatura la saca de la respuesta
  - [ ] Al Enviar, la respondida sigue mostrando la imagen
- **Q-410 — ¿Cómo arrancan las pantallas por hito?**
  Tipo: decisión · Frente: Pantallas por hito
  Contexto: `modulos/pantallas-hito/propuesta.md` › Qué partes de los hitos ganan con una pantalla propia, › Cómo se escribe de vuelta en el documento y › Cómo encaja con Docs y la Bandeja (las tablas, con ventajas y contras). Si querés otra pantalla primero o mezclar, elegí Otro y decilo.
  Opciones: A) El tablero MoSCoW primero; al guardar, Iridium escribe el documento y la IA se entera; se abre desde la Bandeja y desde Docs (recomendada: es lo que más se corrige y lo ves escrito enseguida sin que la IA quede atrasada) · B) El tablero MoSCoW, pero solo como respuesta de una pregunta: la IA escribe el documento · C) El perfil del proyecto como formulario primero · D) Todavía no: dejar el frente en pausa
- **Q-406 — Mirá los textos y el resalte nuevos de la demo**
  Tipo: prueba · Frente: Demo
  Contexto: en Diseño › Demo (propuesta), desde «Demo 1» hasta el cierre, tocando lo que pide cada globo. Los textos se rehicieron con `research/textos-de-guias.md` (T-190); el resalte es la bolita que pediste en Q-394 (T-191). Lo que no tildaste en Q-394 vuelve acá.
  - [ ] En cada paso se entiende qué tocar sin buscar: la bolita y la primera frase del globo
  - [ ] La bolita con su estela se ve como pediste y no distrae del globo
  - [ ] Los textos se entienden, cortos y sin tratarte como tonto
  - [ ] En el paso 3 se entiende que escribís tu idea y que la ficha Demo va con tu mensaje
  - [ ] Las preguntas del paso 5 se sienten sobre tu idea
  - [ ] Que la versión grabada siga con la panadería de ejemplo te parece bien
- **Q-405 — Probá el avance solo con dos frentes a la vez**
  Tipo: prueba · Frente: En paralelo
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión) y **Frentes en paralelo** prendido (Ajustes › Capacidades › Avance solo, con «A la vez» en 2 o más). Hace falta un proyecto con dos frentes con pasos `sola` que no tocan lo mismo (en Frentes dicen «Puede ir a la vez con …»); dejalo avanzar solo un rato. Es la prueba que quedaba de Q-387. `modulos/paralelo/ux.md` › Parte 4.
  - [ ] La tarjeta de Inicio dice «▶ 2 avanzando solas · …» y, al pasar el mouse, los dos pasos
  - [ ] En la conversación del proyecto, el selector de arriba muestra «En paralelo: <frente>» con el robot
  - [ ] **Frenar el avance**, en el menú de la tarjeta, detiene los dos (probalo otra vez, o al final)
  - [ ] Al volver, el aviso «Mientras no estabas» tiene un renglón por paso, el de la copia con «en paralelo»
  - [ ] Al terminar, la copia ya no está en el selector y lo que hizo aparece en Git y en el frente
- **Q-403 — Mirá si Iridium queda en un solo ícono de la barra de tareas**
  Tipo: prueba
  Contexto: con la versión nueva (Iridium la arma sola, abajo **Actualizar**). Al abrirla, Iridium arregla tu ícono anclado; si Windows no lo toma enseguida, cerrá Iridium y abrilo de nuevo desde el anclado. T-163.
  - [ ] Al abrir Iridium desde el ícono anclado, la ventana queda en ese mismo ícono, sin uno nuevo al lado
  - [ ] Abriéndolo desde el escritorio o el menú Inicio, también
- **Q-399 — Probá F8 de nuevo**
  Tipo: prueba
  Contexto: con la versión nueva (Iridium la arma sola, abajo **Actualizar**). Apretá F8 en cualquier pantalla de Iridium y tocá algo; después, lo mismo en una maqueta grande de Diseño.
  - [ ] En Iridium, el cuadro para escribir aparece al tocar algo
  - [ ] En una maqueta, también
  - [ ] El comentario llega (Dejar dice «Guardado en…»)
  - [ ] Si el cuadro dice que Iridium está cerrado con Iridium abierto, anotá la hora en la nota
- **Q-386 — Probá las instrucciones en AGENTS.md con Claude y con Codex**
  Tipo: prueba · provisional · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), en un proyecto de prueba que tenga `CLAUDE.md` (o creá uno con **Nuevo proyecto**: ya nace con `AGENTS.md`). El turno de Codex gasta cerca del 1 % del uso gratis del mes. Detalle: `modulos/plantillas/estado.md` › PL-I5.
  - [ ] La tarjeta del proyecto con `CLAUDE.md` dice que tiene una novedad del framework, y **Ponerse al día** lo deja con `AGENTS.md` y sin `CLAUDE.md`
  - [ ] Después, **Seguí** con Claude lee `docs/estado.md` y sigue el Próximo paso como antes
  - [ ] Con Codex elegido, **Seguí** también lee `docs/estado.md`, y te responde en español explicando por consecuencias, sin que se lo pidas
- **Q-376 — Probá de nuevo cómo se ve un subagente, con Haiku**
  Tipo: prueba · provisional · Frente: Paridad
  Contexto: en Q-372 no se vio porque la versión no traía el cambio (había quedado sin commitear); ya está y Iridium la arma sola (abajo, **Actualizar**). En un proyecto de prueba con framework, elegí **Haiku 5.5** en el selector de modelo, abrí una conversación nueva y mandá esto tal cual: «Usá la herramienta Agent para lanzar un subagente de tipo Explore que lea docs/estado.md y docs/trabajo.md y te devuelva en tres líneas el próximo paso y cuántas T-n pendientes hay. No los leas vos: delegalo y esperá su respuesta.» Gasta poco uso. Detalle: D-247.
  - [ ] Mientras el subagente trabaja, su bloque dice la tarea, «Trabajando · …» con los pasos y los tokens, y su último paso
  - [ ] Al terminar dice «Terminó en … · N pasos · N mil tokens», y al tocar «Le pidió a un agente» se ve lo que hizo
  - [ ] Cerrando y volviendo a abrir esa conversación, el bloque se ve igual
- **Q-366 — Probá chatear con Codex en un proyecto**
  Tipo: prueba · provisional · Frente: OpenAI
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), en un proyecto de prueba o uno chico: cada turno gasta cerca del 1 % del uso gratis del mes (D-242). Detalle: `modulos/openai/estado.md` › OA-I1.
  - [ ] Al tocar el modelo, debajo de los de Claude aparece «OpenAI · Codex» con tu plan y cuánto usaste
  - [ ] Al elegir GPT-6-Luna se abre una conversación nueva con el esfuerzo en Bajo
  - [ ] Codex responde, se ven los comandos que corre y debajo del título dice «con Codex»
  - [ ] Detener lo frena, y la conversación aparece en las anteriores y se vuelve a abrir con lo que dijo
  - [ ] Al volver a un modelo de Claude se abre otra conversación, que trabaja con Claude
- **Q-355 — Mirá la biblioteca en Iridium y pedí una maqueta en un proyecto**
  Tipo: prueba · provisional · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/plantillas/estado.md` › PL-I3.
  - [ ] En Ajustes › Capacidades › Complementos, Iridium dice «2 skills» (antes, 1)
  - [ ] En el chat de un proyecto con maquetas, al pedir una pantalla nueva, la IA lee la biblioteca (se ve en sus pasos) antes de escribirla
- **Q-361 — Probá Quedarme con lo de la nube cuando te pase**
  Tipo: prueba · provisional
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Aparece en Git solo cuando esta PC tiene commits sin subir o algo que choca con GitHub; si no te pasa pronto, Aprobá provisionalmente. Detalle: D-239.
  - [ ] Debajo de lo que falta subir y bajar aparece «Quedarme con lo de la nube», y el cuadro dice qué se descarta
  - [ ] Con «Descartar lo de esta PC», Git queda sin cambios y con lo de GitHub, y dice dónde quedó guardado lo tuyo

## Próximo paso
Lo que va solo, en este orden: del Núcleo tus notas de la Revisión (T-194, T-195, T-196); en Paridad, «Poner en cola» al escribir (T-198) y una IA por vez en la PC (T-166); la propuesta de T-165 en En paralelo; la definición de la Tienda; T-193 en Abrir; NV-I1 de Novedades y AN-I1 de Android.
**Leer antes:** el `estado.md` del frente que se tome. Te esperan una decisión (cómo arrancan las pantallas por hito, Q-410) y las pruebas de F8 (Q-399), del ícono en la barra de tareas (Q-403), del avance solo con dos frentes a la vez (Q-405), los textos y el resalte de la demo (Q-406) y pegar imágenes en una respuesta (Q-412). T-197 (el «enjambre») es una idea tuya sin evaluar.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
