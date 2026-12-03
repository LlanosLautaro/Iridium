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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I3 y PL-I4 cerradas (Q-355 provisional, Q-362), con la calidad de la vista; qué sigue, en Q-380 | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | Parte 3: PA-I4 hecha (los números los da Iridium); sigue PA-I5, las copias (T-157; las partes 1 y 2 hechas) | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 7. Construcción (el diseño técnico hecho, D-255; con qué se escribe la app, en Q-382) | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | en operación (con el hito 10; OA-I2 con el modelo elegido probada en Q-377, OA-I1 provisional en Q-366; cerrado el 2026-12-03, 1.8.0) | hecho |
| Plugins (`modulos/plugins/estado.md`) | sección | 5. Diseño técnico (hecho con la UX, D-257; la definición espera Q-383; sigue PG-I1) | en curso |
| Demo (`modulos/demo/estado.md`) | sección | 3. Investigación (hecha, D-258; la definición espera Q-384, y con ella las maquetas) | en curso |
| Novedades (`modulos/novedades/estado.md`) | sección | 7. Construcción (el diseño técnico hecho, D-253; sigue NV-I1) | en curso |

## En qué estamos ahora
**2026-12-03, revisión del avance solo:** evaluadas tres ideas para que las apruebes o no en Ideas. T-165 (que los proyectos abran frentes antes, así el avance solo tiene qué tomar) y T-166 (dos IA usando la PC a la vez, que hoy pueden pisarse el mouse) necesitan que elijas cómo; T-180 (que el control diga qué sobra en una pregunta mal escrita) es chica y puede ir sola. Los tres pasos que esperan algo tuyo en Paridad, En paralelo y Plugins quedaron con su tamaño.
**2026-12-03, la demo probada con la IA de verdad** (avance solo, Demo, D-258): corrió entera con Claude Haiku y con GPT-6-Luna en una carpeta de prueba. Las dos armaron una lista de compras que anda (se agrega, se tacha y sigue al volver a abrir) en un minuto o un minuto y medio de IA. Con Haiku no se movió el uso de 5 horas; con Luna, cerca del 1 % del mes gratis (se estimaba 4 %). Para que un modelo barato no se equivoque, cada pedido de la demo trae escrito el formato exacto de la pregunta. Y apareció un error que afectaba a cualquier proyecto con Codex: al editar, rompía los acentos de los documentos (`sesiÃ³n`); ya está arreglado (con la versión nueva). Las maquetas esperan Q-384.
**2026-12-03, cómo va a ser la demo de la primera vez** (avance solo, Demo, T-82): seis pasos con un globo que señala dónde tocar; la IA trabaja de verdad con el modelo más barato que tenga la PC (lo busca entre los que hay, así uno que se retira no la rompe) y avisa antes cuánto gasta. Si falta sesión, se corta, se acaba el uso o la IA se traba, sigue con la versión grabada desde ese mismo paso. Se vuelve a ver en Ajustes › Acerca de. Para aprobarla y elegir cuándo se ofrece sola, Q-384 (`modulos/demo/definicion.md`).
**2026-12-03, cómo se van a ver y usar los plugins** (avance solo, Plugins, D-257): se prenden en Ajustes › Este proyecto › Plugins, y **Prender** muestra antes qué agrega, qué botones tiene y qué corre cada uno, si avisa, qué lee y si sale a internet; si después pide más, se apaga hasta que lo vuelvas a prender. Cada plugin prendido es una sección más en la barra del proyecto, con sus botones siempre arriba (andan aunque su código falle). Sus avisos son los de Iridium, sin aviso de Windows ni sonido. Se construye en dos partes: primero plugins de botones solos, después los que muestran cosas, con «Pruebas» de ejemplo. Escrito con la A de Q-383; si elegís otra, cambia poco.
**2026-12-03, cómo se encierra un plugin** (avance solo, Plugins, D-256): una prueba en esta PC (S-11) mostró que la única forma de que un plugin no vea nada fuera de su proyecto en la app instalada es correrlo como una página escondida con el encierro de Chromium, sin red salvo la que declara; tarda 0,1 s en abrir, ocupa unos 100 MB mientras trabaja y uno colgado se frena al instante. Por eso se despierta solo cuando hace falta. Dibuja con piezas que Iridium arma con su diseño, y si cambia lo que pide, vuelve a pedir tu «Prender». Sigue esperando Q-383, que suma una nota sobre la C.
**2026-12-03, cómo van a funcionar los plugins** (avance solo, Plugins, T-95): un plugin vive en la carpeta del proyecto, lo escribe la IA y suma una sección propia en la barra del proyecto, con botones que corren en la consola de adentro y avisos. Se prende y se apaga en Ajustes del proyecto › Plugins; corre aparte, sin ver otros proyectos ni los datos de Iridium, y si falla lo dice con **Pedir arreglo** sin frenar nada (tres fallas seguidas lo apagan solo). Para aprobarlo y elegir si uno nuevo se prende solo, Q-383 (`modulos/plugins/definicion.md`).
**2026-12-03, cómo va a hablar el celular con tu PC** (avance solo, Android, D-255): Iridium abre una puerta solo para tu red privada de Tailscale, y solo tu celular emparejado entra, con una clave que recibe al escanear el código (Quitar en Ajustes › Celular se la saca al instante). Lo que contestás o anotás en el celular pasa por el mismo camino que en la PC. Los avisos van por un servidor de avisos dentro de Iridium, sin Google ni terceros. Falta que elijas con qué se escribe la app, en Q-382. Antes de construir hacen falta Tailscale en la PC y el celular, y Java con el SDK de Android en la PC.

## Preguntas abiertas
- **Q-384 — ¿Aprobás la definición de la demo, y cuándo se ofrece sola?**
  Tipo: decisión · Frente: Demo
  Contexto: la definición está en `modulos/demo/definicion.md`: los seis pasos, qué pasa si falta sesión o se corta (sigue con la versión grabada desde ese paso), cómo se vuelve a ver (Ajustes › Acerca de) y cómo elige el modelo más barato entre los que hay. Falta elegir cuándo aparece sola, sin que la pidas; nunca empieza sin tu «Ver la demo». Si querés cambiar algo, decilo en la nota.
  Opciones: A) Una vez, en una PC cuya carpeta de proyectos está vacía (una instalación nueva, la otra PC de Compartir): la ve quien la necesita y no molesta a quien ya usa Iridium (recomendada) · B) Una vez en cada PC nueva, aunque tenga proyectos: la ve también quien ya lo usa en otra PC, a cambio de un cartel que capaz sobra · C) Nunca sola: solo desde Ajustes › Acerca de y las novedades; nada aparece sin pedirlo, pero quien instala no se entera de que existe
- **Q-383 — ¿Aprobás la definición de los plugins, y un plugin nuevo se prende solo?**
  Tipo: decisión · Frente: Plugins
  Contexto: la definición está en `modulos/plugins/definicion.md`: qué es un plugin, dónde se ve, qué puede tocar, cómo se prende y se apaga y qué pasa si falla. Falta una elección: qué hace Iridium cuando aparece un plugin nuevo en un proyecto (lo escribió la IA, o llegó con un `git pull` desde la otra PC). Si querés cambiar algo de la definición, decilo en la nota. La investigación (D-256) suma un dato: con la C, Iridium tendría que adivinar de dónde vino cada plugin, porque después de un `git pull` git no distingue bien lo escrito en esta PC de lo traído.
  Opciones: A) Espera tu «Prender» una vez en cada PC, que muestra antes qué agrega y qué puede tocar: ningún código nuevo corre sin que lo veas, a cambio de un clic por plugin y por PC (recomendada) · B) Se prende solo y lo apagás si no lo querés: cero clics, pero un plugin que llega por git corre sin que lo mires · C) Se prende solo el que escribió la IA en esta PC; el que llega por git espera tu «Prender»: un clic menos en el caso común, pero Iridium tiene que saber de dónde vino cada plugin
- **Q-382 — ¿Con qué se escribe la app del celular?**
  Tipo: decisión · Frente: Android
  Contexto: el diseño técnico está hecho (`modulos/android/diseno-tecnico.md`, D-255) y vale para cualquiera de las tres; cambia solo cómo se dibujan las pantallas. Con cualquiera, escribir el código a mano la primera vez pide también el nombre de la PC en tu red, que la PC muestra debajo del código (escaneándolo no hace falta): si preferís otra cosa, decilo en la nota.
  Opciones: A) Capacitor: las pantallas con las mismas piezas de Iridium, como las maquetas, y un cambio de diseño llega solo al celular; se siente un poco menos de Android en los gestos (recomendada) · B) Nativa (Kotlin): lo más rápido y propio de Android, pero cada pantalla se dibuja de nuevo y cada cambio de diseño se hace dos veces · C) React Native: interfaz nativa, pero las piezas de Iridium también se rehacen

- **Q-381 — Mirá por qué un frente no avanza solo**
  Tipo: prueba · Frente: Frentes
  Contexto: con la versión nueva (Iridium la arma sola; abajo, **Actualizar**), en Frentes de cualquier proyecto con frentes. Detalle: T-179.
  - [ ] Al pasar el mouse por una tarjeta sin robot, debajo de lo que sigue dice «No avanza sola: …» con el motivo (por ejemplo, «te necesita» o «está sin evaluar»)
  - [ ] Con el avance solo apagado en Ajustes › Capacidades, arriba del frente aparece «Avance solo apagado en Ajustes» y cuántos frentes seguiría sola
  - [ ] **Prender** lo prende ahí mismo (el aviso se va y vuelve el robot) y **Ajustes** lleva a Capacidades

- **Q-380 — ¿Qué sigue en la Biblioteca?**
  Tipo: decisión · Frente: Biblioteca
  Contexto: la vista de la Biblioteca está terminada, con su calidad (`modulos/plantillas/estado.md` › Calidad de la vista). Quedan dos caminos. T-176 con T-118: que lo que sabe Iridium (la biblioteca, los formatos) le llegue igual a Claude y a Codex, con herramientas propias de Iridium para la IA; ahora que Codex está completo (frente OpenAI cerrado) es cuando se dijo que se miraba. T-143: el catálogo de estilos y movimiento para elegir mirando maquetas; antes necesita que elijas qué estilos van primero. Los dos son grandes.
  Opciones: A) T-176 con T-118: que cualquier IA use lo que sabe Iridium (recomendada: es lo que hace que Codex trabaje como Claude, y empieza sin que tengas que elegir nada) · B) T-143: el catálogo de estilos y movimiento · C) Dejar el frente quieto por ahora

- **Q-379 — Mirá que el avance solo deja actualizar a Iridium, cuando te pase**
  Tipo: prueba · Frente: Frentes
  Contexto: con el avance solo prendido y la versión nueva (abajo, **Actualizar**). Se ve cuando hay una actualización mientras el avance solo trabaja (por ejemplo, de noche, después de un commit en Iridium). Detalle: T-178.
  - [ ] Con una actualización esperando, el avance solo no empieza pasos nuevos (en el aviso al volver no hay pasos tomados después de que apareció)
  - [ ] Cuando terminan los que estaban en marcha, Iridium se actualiza sola
  - [ ] Con la versión nueva abierta, el avance solo vuelve a tomar pasos

- **Q-378 — Mirá qué dice la IA mientras trabaja**
  Tipo: prueba · Frente: Paridad
  Contexto: con la versión nueva (Iridium la arma sola; abajo, **Actualizar**), en cualquier proyecto pedile algo que la haga usar varias herramientas (por ejemplo, «Corré las pruebas y contame cómo salieron»). Detalle: `modulos/paridad/ux.md` › Tercera parte.
  - [ ] Mientras trabaja, la última línea del proceso dice qué hace en palabras («Leyendo», «Corriendo las pruebas»…), con la ruedita verde y lo que usa al lado
  - [ ] Con varias herramientas seguidas, al lado dice «· N antes», y al tocarla se ven las anteriores
  - [ ] Abajo ya no se repite «Trabajando · …» mientras se ve esa línea
  - [ ] Al terminar, el proceso queda como siempre («Usó N herramientas»)
  - [ ] En una respuesta de la IA con una dirección web suelta (https://…), se puede tocar y abre el navegador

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
Lo que va solo en cada frente, empezando por la segunda mitad de PA-I5 de En paralelo, la ventana de los frentes en paralelo (las copias por dentro ya están, D-254, T-157): `modulos/paralelo/estado.md` › Próximo paso. Después, NV-I1 de Novedades (el changelog de Iridium en Acerca de, D-253). Con Q-382, AN-I1 de Android (emparejar y ver tus proyectos, D-255). Con Q-378, dar por mirado el grupo en marcha (T-141); con Q-379, el avance solo que espera la actualización (T-178); con Q-384, aprobar la definición de la Demo y seguir con sus maquetas; con Q-383, aprobar la definición de Plugins y empezar PG-I1, los plugins de botones (la UX y el diseño técnico están, D-257).
**Leer antes:** `modulos/paralelo/estado.md` y lo que indique su Próximo paso.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
