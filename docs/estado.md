# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-11-29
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
| Orden (`modulos/orden/estado.md`) | sección | en operación (con el hito 10; OR-I5, las novedades del framework, probada en Q-312; cerrado el 2026-11-26, 1.3.0) | hecho |
| Mapa (`modulos/mapa/estado.md`) | sección | en operación (con el hito 10; los frentes archivados, R-91, probados en Q-215) | hecho |
| Arranque (`modulos/arranque/estado.md`) | sección | en operación (con el hito 10; probada en Q-227, calidad el 2026-11-21) | hecho |
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); hecha la fuente única del design system (T-146, PL-I2); sigue definir la biblioteca (T-149) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | 4. UX (espera Q-339) | en curso |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |

## En qué estamos ahora
**2026-11-28, Tipos de proyecto:** aprobada la definición de la herramienta personal (Q-335 A, D-218). Escrita la UX (`modulos/tipos/ux.md`): el tipo se elige en Nuevo proyecto, se ve en la tarjeta junto al estado («● en uso · herramienta», una app no agrega nada), se cambia desde su menú, y el hito 9 de una herramienta se llama «Ponerla en uso». Espera Q-339.
**Biblioteca, sin skills de afuera (D-219):** hecho T-146 (avance solo): el framework ya no nombra impeccable ni tiene `integraciones.md`; una novedad pide a los proyectos con `DESIGN.md`, `PRODUCT.md` o `.impeccable/` pasarlos a `docs/`. Iridium ya lo hizo (las reglas, en `06-ui.md`). Sigue definir la biblioteca (T-149).
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git más claro (T-152):** evaluada con tus imágenes de VS Code: un botón grande que es Commit o Sincronizar ↓↑, los cambios con su número y la pestaña Git con un indicador al sincronizar; primero en la maqueta. Subir solo espera Q-340.
**Avance solo:** el interruptor general está en Ajustes › Capacidades, apagado de entrada (D-217); cómo arrancan los proyectos nuevos, en Q-338. Revisión del 2026-11-28: los pasos sin tamaño de Tipos de proyecto y Frentes ya lo tienen; ninguno va solo (esperan Q-339, Q-338 o un juego de verdad).

## Preguntas abiertas
- **Q-338 — ¿Los proyectos nuevos empiezan con el avance solo prendido o apagado?**
  Tipo: decisión · Frente: Frentes
  Contexto: el interruptor general ya está en Ajustes › Capacidades, apagado de entrada (D-217): mientras esté apagado, la IA no trabaja sola en ningún proyecto. Cuando lo prendés, hoy cada proyecto empieza «Prendido» y lo apagás en Ajustes › Este proyecto. Los que ya tienen su ajuste no cambian con ninguna opción.
  Opciones: A) Sumar en Capacidades «Los proyectos nuevos empiezan: prendidos / apagados» (recomendada: es lo que planteaste, un cambio chico, y decidís de una vez cómo arranca cada proyecto nuevo) · B) Dejarlo así: todos empiezan prendidos y el general manda (nada nuevo que entender; apagás a mano los que no quieras) · C) Que todos empiecen apagados, sin ajuste (más seguro, pero tenés que prender uno por uno los que sí)
- **Q-339 — ¿Aprobás cómo se elige y se ve el tipo de un proyecto?**
  Tipo: decisión · frena · Frente: Tipos de proyecto
  Contexto: `modulos/tipos/ux.md`, con los dibujos de Nuevo proyecto y de la tarjeta. El tipo se elige al crear (App viene elegido; Juego se ofrece y por ahora sigue los hitos de una app), se ve en la tarjeta después del estado solo si no es app, y se cambia en el menú de la tarjeta; si el proyecto ya pasó hitos que cambian, un aviso ofrece pedirle a la IA que los revise (queda citado, no se manda solo). Sin piezas nuevas, así que no hace falta maqueta.
  Opciones: A) Aprobarla así (recomendada: el tipo se dice una vez, no ensucia la grilla de apps y cambiarlo no rompe nada) · B) Aprobarla, pero que la tarjeta muestre el tipo siempre, también «app» · C) Aprobarla, sin Juego en Nuevo proyecto hasta que exista su variante
- **Q-340 — ¿Cómo se sincroniza Git solo, sin tocar el botón?**
  Tipo: decisión
  Contexto: `trabajo.md` › T-152. Hoy Iridium baja solo lo que se pone encima y sube solo tus respuestas; tus commits y juntar lo de las dos PC esperan a **Sincronizar** (D-159). Con cualquier opción, el ajuste va en Ajustes › Capacidades para todos y en Ajustes › Este proyecto para cambiarlo en uno, y la pestaña Git muestra cuándo está sincronizando. Tus cambios sin commit no se suben solos: eso sigue siendo Commit.
  Opciones: A) Subir solo cada commit y, si las dos PC tienen commits distintos, juntarlos solo cuando no tocan las mismas líneas; si chocan, no toca nada y la pestaña Git avisa (recomendada: nunca te olvidás de subir y lo único que queda a mano es lo que de verdad hay que mirar) · B) Subir solo los commits cuando el remoto no cambió; si hay que juntar, se espera a Sincronizar (más prudente, pero con dos PC vas a seguir tocando el botón seguido) · C) No sincronizar solo: solo el cambio de cómo se ve, con las subidas y bajadas más a la vista

## Próximo paso
Con Q-339 respondida: escribir el diseño técnico de Tipos de proyecto (el campo `tipo`, su lector y el control; el nombre del hito según el tipo). Mientras, la definición de la Biblioteca (T-149) la puede tomar el avance solo. Después, T-152 (Git más claro): su maqueta en `diseno/pantallas/git.html`.
**Leer antes:** `modulos/tipos/estado.md`, `modulos/tipos/ux.md` y `respuestas/Q-339.md`.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
