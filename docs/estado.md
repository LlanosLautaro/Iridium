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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I3 y PL-I4 cerradas (Q-355 provisional, Q-362); sigue la calidad de la vista | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | Parte 3: elegida (Q-368 A, D-248); sigue su UX y diseño técnico (T-157; las partes 1 y 2 hechas) | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 5. Diseño técnico (las maquetas aprobadas en Q-371) | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | 7. Construcción (OA-I1 y OA-I3 cerradas; OA-I2 con el modelo elegido, T-177, espera Q-377; la calidad, OA-I4, hecha; T-175) | en curso |
| Plugins (`modulos/plugins/estado.md`) | sección | 2. Definición (la propuesta elegida en Q-373, D-249) | en curso |
| Demo (`modulos/demo/estado.md`) | sección | 2. Definición (la propuesta elegida en Q-374, D-250) | en curso |
| Novedades (`modulos/novedades/estado.md`) | sección | 5. Diseño técnico (las maquetas miradas en Q-375, D-251) | en curso |

## En qué estamos ahora
**2026-12-03, las respuestas procesadas:** OA-I1 y OA-I3 de OpenAI cerradas (Q-366, provisional, y Q-370); la Biblioteca en Iridium, cerrada (Q-362 y Q-355, provisional); el avance solo tomó pasos de Iridium en el orden de la ruta (Q-367, D-243). Decididos: dos IA en el mismo proyecto, con los números de Iridium y las preguntas en el `estado.md` del frente (Q-368, D-248); los plugins, propios de Iridium (Q-373, D-249); la demo, en vivo y con los modelos que haya (Q-374, D-250); las novedades, vistas si las viste pasar (Q-375, D-251). Las maquetas del celular, aprobadas (Q-371), ya sin la hora arriba (R-142); Novedades, debajo de Diseño en la barra (R-141).
**2026-12-03, el avance solo con el modelo que elegís** (T-177, D-252): en Ajustes › Capacidades › Avance solo, «Trabaja con» es un menú con los modelos de Claude y de Codex que hay; el avance solo usa ese en todos los proyectos (al principio, el de Claude de cada proyecto, como siempre). Si el elegido deja de estar, trabaja con Claude. Se mira en Q-377.
**2026-12-03, los subagentes, de nuevo a prueba** (T-156, D-247): en Q-372 no se vio nada porque el cambio había quedado sin commitear y la versión armada no lo traía. Ya está commiteado; se prueba en Q-376, con el pedido para Haiku 5.5.
**2026-12-03, lo que la IA dice en el camino queda como la respuesta** (Q-360): no se apaga (T-140 descartada); el grupo en marcha que dice qué hace la IA («Corriendo las pruebas») está aprobado y sigue pasarlo al código (T-141).

## Preguntas abiertas
- **Q-377 — Mirá «Trabaja con» del avance solo**
  Tipo: prueba · Frente: OpenAI
  Contexto: lo pediste en Q-369: elegir tu modelo favorito una vez y listo (D-252). Con la versión nueva (Iridium la arma sola; abajo, **Actualizar**), en Ajustes › Capacidades › Avance solo, prendido. Elegir no gasta nada; la casilla opcional, sí.
  - [ ] «Trabaja con» es un menú: arriba «el modelo de Claude de cada proyecto» (como hasta ahora) y abajo los modelos de Claude y los de Codex
  - [ ] Al elegir uno de Codex, la explicación de abajo dice que todos los proyectos trabajan con Codex y miran su uso
  - [ ] (Opcional) Con un modelo elegido, el próximo paso que toma solo en un proyecto de prueba se hace con ese modelo

- **Q-376 — Probá de nuevo cómo se ve un subagente, con Haiku**
  Tipo: prueba · Frente: Paridad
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
Pasar al código el grupo en marcha de la maqueta de la IA trabajando (Paridad, T-141, chico; aprobado en Q-360): `modulos/paridad/estado.md` › Próximo paso. Después, lo que va solo en cada frente: la UX y el diseño técnico de la parte 3 de En paralelo (D-248), el diseño técnico de Android, la definición de Plugins (D-249) y la de la Demo (D-250), el diseño técnico de Novedades (D-251) y la calidad de la vista de la Biblioteca. Con Q-377, cerrar OA-I2 y el frente OpenAI (subir la versión, D-182); con Q-376, dar por probados los subagentes.
**Leer antes:** `modulos/paridad/estado.md`, `modulos/paridad/ux.md` › Tercera parte y la maqueta `diseno/pantallas/paridad-en-vivo.html`.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
