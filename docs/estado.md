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
| Android (`modulos/android/estado.md`) | producto hermano | 4. UX (la investigación, T-13, hecha el 2026-12-03) | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | 7. Construcción (OA-I1, el chat con Codex, OA-I2, Codex en el avance solo, y OA-I3, sus conectores y su sesión, hechas; esperan Q-366, Q-369 y Q-370; T-175) | en curso |
| Plugins (`modulos/plugins/estado.md`) | sección | 1. Propuesta | pendiente |
| Demo (`modulos/demo/estado.md`) | sección | 1. Propuesta | pendiente |
| Novedades (`modulos/novedades/estado.md`) | sección | 4. UX (las maquetas del changelog) | pendiente |

## En qué estamos ahora
**2026-12-03, Codex con sus conectores y su sesión desde Iridium** (OA-I3, D-245): en un chat con Codex ya no aparece «/» (Codex no tiene comandos: lo que empieza con «/» le llega como texto), y el uso de Codex del selector se pone al día después de cada respuesta. En Ajustes › Capacidades hay una fila Codex con tu plan y tu uso (o, sin sesión, «Iniciar sesión con ChatGPT», que abre el navegador) y «Conectores de Codex» con Conectar y su interruptor. «Usar la PC» y «Navegador» ahora valen también para Codex: apagados, como vienen, Codex no usa la PC ni el navegador desde Iridium, aunque la app de Codex los tenga prendidos (no se toca su configuración). Probado con el Codex falso y, sin gastar, con el real. Se prueba en Q-370.
**2026-12-03, Codex también avanza solo** (OA-I2, D-244): en Ajustes › Capacidades › Avance solo aparece «Trabaja con»: Claude (como hasta ahora) o la IA de cada proyecto. Con la segunda, los proyectos donde elegiste un modelo de Codex avanzan solos con Codex y gastan su uso, no el de Claude; si a una IA se le acaba el uso, la otra sigue. El control le devuelve a Codex lo mal escrito, igual que a Claude. Probado con el Codex falso, sin gastar tu uso gratis. Se mira en Q-369.
**2026-12-03, dos frentes del mismo proyecto a la vez: falta una decisión** (En paralelo, parte 3, T-157): el chat del proyecto sigue en su carpeta y cada frente que se suma trabaja en su copia aparte, se empieza desde Frentes y se junta solo como entre dos PC. Lo que no se resuelve solo: dos IA sacan el mismo número de decisión o pregunta y reescriben el mismo `estado.md`. Las tres salidas, en Q-368.
**2026-12-03, por qué no avanzaban solos los frentes de Iridium** (D-243): el avance solo anda (el 2 de diciembre tomó más de 30 pasos en tus proyectos), pero en Iridium (1) mientras usás un chat del proyecto, el motor no toma nada de él, a propósito; (2) las maquetas de Android y la parte 3 de En paralelo decían «pueden ir solas» sin la marca `sola` en su ruta, que es lo único que lee: marcadas; y (3) el motor elegía lo chico primero de cualquier lugar de la ruta y en OpenAI habría hecho la calidad antes de construir. Ahora toma de cada frente el primer paso `sola` de su ruta, y el robot de la tarjeta dice lo mismo. Entra con la próxima versión, que Iridium arma solo. Se mira en Q-367.
**2026-12-03, la investigación de Android** (T-13, `modulos/android/investigacion.md`): en Argentina la verificación de Android todavía no rige; el APK se instala como siempre y conviene registrarlo gratis (sin documento) antes de 2027 para que se actualice solo. Remote Control de Claude no cubre la Bandeja ni las ideas y Dispatch se está retirando: la app propia sigue haciendo falta. Recomendado para el diseño técnico: Iridium solo en tu red con `tailscale serve`, los avisos con un servidor propio en la PC y la app con Capacitor (reusa las piezas). En la PC faltan Tailscale, Java y el SDK de Android: se instalan antes de emparejar.
**2026-12-03, Codex en el chat de Iridium** (OA-I1, D-240 a D-242): en el selector de modelo del chat, debajo de los de Claude, «OpenAI · Codex» con tu plan y tu uso. Elegir uno abre una conversación nueva que trabaja con Codex y dice «con Codex» debajo del título; volver a Claude abre otra. Probado con tu cuenta real (un turno chico gastó el 1 % del mes gratis) y en la versión armada. Se prueba en Q-366. Lo de que Iridium no dependa de una IA sigue como T-176 en la Biblioteca.
**2026-12-02, la Biblioteca en Iridium** (PL-I4, D-236): un ícono nuevo en la barra, después de Ideas (`Ctrl+4`). Muestra lo que sabe Iridium por áreas, con un buscador; cada entrada dice qué es, para qué proyectos vale y cuándo se revisó, y avisa si hay que revisarla o si está mal escrita. Al abrir una se lee como en Docs y el chat de Skills, al lado, pregunta sobre ella. Se prueba en Q-362.
**2026-12-02, Quedarme con lo de la nube** (T-171, D-239): en Git, cuando esta PC tiene algo sin subir o que choca con lo que baja, un botón descarta lo tuyo y deja el proyecto igual que GitHub, con confirmación; lo descartado queda guardado aparte por si la IA lo tiene que recuperar. Se prueba con el uso (Q-361). Ideas para seguir, para aprobar: descartar un archivo (T-172), ver y recuperar lo guardado aparte (T-173) y elegir archivo por archivo (T-174).
**2026-12-02, Paridad: la maqueta de la IA trabajando** (T-140, T-141): en Diseño › Paridad (propuesta) › La IA trabajando; se mira en Q-360. **R-139 y R-140** quedaron como ideas para aprobar: un script citado en una pregunta como botón (T-169) y las miniaturas de Diseño como capturas (T-170).
**2026-12-02, calidad de En paralelo (partes 1 y 2):** ocho casos raros del avance con varios a la vez probados sin fallas (bajar «A la vez» con pasos en marcha, `arranques.json` roto, una conversación que no abre, el proyecto abierto o archivado mientras avanza…); Frenar el avance anda con el teclado; en Frentes, lo que choca «y 1 más» ahora lo lee entero el lector de pantalla.
**2026-12-02, cuatro respuestas procesadas:** **En paralelo** (Q-354): las partes 1 y 2 andan; de tu nota, las conversaciones que empezó Iridium solo dicen «Empezada sola» con el robot (T-168). **Orden** (Q-356): el aviso a la IA es solo al empezar un chat, ya no a mitad del trabajo (D-235), y Aprobar provisionalmente sigue mientras corregís una respondida. **Biblioteca** (Q-357): va con un ícono propio en la barra (D-236); la construye PL-I4. **Android** (Q-358, Q-359): una app Android propia (D-237); la definición está aprobada: primero emparejar, Inicio, la Bandeja, las ideas con foto y los avisos; el chat del proyecto, después (D-238). Sigue la investigación (T-13).
**Frentes nuevos (D-234):** Android, Plugins (T-95), Demo (T-82) y Novedades (T-160); las propuestas y maquetas de los tres últimos pueden ir solas.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.

## Preguntas abiertas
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
Con Q-367, ver si el avance solo tomó pasos de Iridium (si no, mirar el registro del día y `arranques.json`, D-243). Con Q-366, Q-369 y Q-370, cerrar OA-I1 a OA-I3 (OpenAI); después OA-I4, la calidad (puede ir sola, con el Codex falso). También: con Q-355 cerrar PL-I3 y con Q-362, PL-I4 (Biblioteca). Con Q-360, pasar al código la maqueta de la IA trabajando (Paridad, T-140 y T-141). Con Q-368, la UX y el diseño técnico de la parte 3 de En paralelo (T-157; `modulos/paralelo/estado.md` › Próximo paso). Puede ir sola: las maquetas de Android en pantalla chica (emparejar, Inicio, la Bandeja e Ideas, con su `Q-n`).
**Leer antes:** las respuestas de las `Q-n` que lleguen; para OA-I4, `modulos/openai/estado.md` y `modulos/openai/diseno-tecnico.md`; `modulos/paridad/estado.md` para T-140 y T-141; para Android, `modulos/android/estado.md` › Próximo paso.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
