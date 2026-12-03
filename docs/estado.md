# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-12-02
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
| En paralelo (`modulos/paralelo/estado.md`) | sección | 3. Parte 3: decidir cómo dos IA no se pisan en el mismo proyecto (T-157; las partes 1 y 2 hechas, probadas en Q-354 y con su calidad el 2026-12-02) | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 3. Investigación (definición aprobada en Q-359, D-238; T-13) | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | 1. Propuesta y 2. Definición (S-10 hecho; esperan Q-363 y Q-364; T-175, para ya) | en curso |
| Plugins (`modulos/plugins/estado.md`) | sección | 1. Propuesta | pendiente |
| Demo (`modulos/demo/estado.md`) | sección | 1. Propuesta | pendiente |
| Novedades (`modulos/novedades/estado.md`) | sección | 4. UX (las maquetas del changelog) | pendiente |

## En qué estamos ahora
**2026-12-02, OpenAI en Iridium** (T-175, frente nuevo, para ya): S-10 probó que Codex trabaja desde Iridium con tu cuenta de ChatGPT, sin su app: creó un archivo, corrió un comando y respondió en 10 s, y cargó las skills de Iridium. Plan en cuatro iteraciones; la primera (OA-I1) deja el chat andando. Esperan Q-363, Q-364 y Q-365. Lo de que Iridium no dependa de una IA quedó como T-176 en la Biblioteca.
**2026-12-02, la Biblioteca en Iridium** (PL-I4, D-236): un ícono nuevo en la barra, después de Ideas (`Ctrl+4`). Muestra lo que sabe Iridium por áreas, con un buscador; cada entrada dice qué es, para qué proyectos vale y cuándo se revisó, y avisa si hay que revisarla o si está mal escrita. Al abrir una se lee como en Docs y el chat de Skills, al lado, pregunta sobre ella. Se prueba en Q-362.
**2026-12-02, Quedarme con lo de la nube** (T-171, D-239): en Git, cuando esta PC tiene algo sin subir o que choca con lo que baja, un botón descarta lo tuyo y deja el proyecto igual que GitHub, con confirmación; lo descartado queda guardado aparte por si la IA lo tiene que recuperar. Se prueba con el uso (Q-361). Ideas para seguir, para aprobar: descartar un archivo (T-172), ver y recuperar lo guardado aparte (T-173) y elegir archivo por archivo (T-174).
**2026-12-02, Paridad: la maqueta de la IA trabajando** (T-140, T-141): en Diseño › Paridad (propuesta) › La IA trabajando; se mira en Q-360. **R-139 y R-140** quedaron como ideas para aprobar: un script citado en una pregunta como botón (T-169) y las miniaturas de Diseño como capturas (T-170).
**2026-12-02, calidad de En paralelo (partes 1 y 2):** ocho casos raros del avance con varios a la vez probados sin fallas (bajar «A la vez» con pasos en marcha, `arranques.json` roto, una conversación que no abre, el proyecto abierto o archivado mientras avanza…); Frenar el avance anda con el teclado; en Frentes, lo que choca «y 1 más» ahora lo lee entero el lector de pantalla.
**2026-12-02, cuatro respuestas procesadas:** **En paralelo** (Q-354): las partes 1 y 2 andan; de tu nota, las conversaciones que empezó Iridium solo dicen «Empezada sola» con el robot (T-168). **Orden** (Q-356): el aviso a la IA es solo al empezar un chat, ya no a mitad del trabajo (D-235), y Aprobar provisionalmente sigue mientras corregís una respondida. **Biblioteca** (Q-357): va con un ícono propio en la barra (D-236); la construye PL-I4. **Android** (Q-358, Q-359): una app Android propia (D-237); la definición está aprobada: primero emparejar, Inicio, la Bandeja, las ideas con foto y los avisos; el chat del proyecto, después (D-238). Sigue la investigación (T-13).
**Frentes nuevos (D-234):** Android, Plugins (T-95), Demo (T-82) y Novedades (T-160); las propuestas y maquetas de los tres últimos pueden ir solas.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.

## Preguntas abiertas
- **Q-363 — ¿Con qué camino sumamos OpenAI a Iridium?**
  Tipo: decisión · frena · Frente: OpenAI
  Contexto: `modulos/openai/propuesta.md` › Alternativas. Con A, Codex usa tu cuenta de ChatGPT como Claude usa la tuya: lee, edita, corre comandos, usa conectores y la PC, y el chat puede andar mañana (OA-I1). Lo que no tiene: los comandos con «/» y los estilos de respuesta; con Codex esos botones no aparecen.
  Opciones: A) Codex con la cuenta de ChatGPT (recomendada: es el mismo agente que la app de Codex, sin costo aparte y probado en S-10) · B) La API de OpenAI con una clave, pago por uso (semanas: Iridium tendría que hacer de agente)

- **Q-364 — ¿Dónde se elige si trabaja Claude o Codex?**
  Tipo: decisión · frena · Frente: OpenAI
  Contexto: `modulos/openai/definicion.md` › Qué se puede hacer. Una conversación sigue siempre con la IA con la que empezó (cada una guarda su historial aparte).
  Opciones: A) En el selector de modelo del chat, con los modelos de Claude y los de OpenAI separados; vale para la conversación nueva (recomendada: se cambia en el momento y se ve con quién hablás) · B) Una IA por proyecto, en el menú del proyecto · C) Una sola para toda Iridium, en Ajustes

- **Q-365 — Tu Codex en esta PC usa una cuenta de ChatGPT gratis**
  Tipo: decisión · Frente: OpenAI
  Contexto: `research/codex-app-server.md` › Riesgos. El plan gratis tiene un uso por 30 días que alcanza para probar, no para trabajar todos los días. Lo que elijas no cambia el código: Iridium usa la cuenta con la que esté iniciado Codex.
  Opciones: A) Sigo con esta para probar (recomendada: ya está iniciada y alcanza para mañana) · B) Voy a iniciar sesión con una cuenta paga (Plus o Pro)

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
Con Q-363 y Q-364 respondidas, construir OA-I1 (OpenAI): chatear con Codex en un proyecto; es lo primero, para ya. Después: con Q-355 cerrar PL-I3 y con Q-362, PL-I4 (Biblioteca). Con Q-360, pasar al código la maqueta de la IA trabajando (Paridad, T-140 y T-141). Pueden ir solas: la investigación de Android (T-13) y la decisión de la parte 3 de En paralelo (T-157, con su `Q-n`).
**Leer antes:** las respuestas de las `Q-n` que lleguen; para OA-I1, `modulos/openai/estado.md` y `research/codex-app-server.md`; `modulos/paridad/estado.md` para T-140 y T-141.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
