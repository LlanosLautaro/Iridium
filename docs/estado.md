# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-11-28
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
| Plantillas (`modulos/plantillas/estado.md`) | plugin (el framework) | en operación (con el hito 10; PL-I1 probada en Q-327; cerrado el 2026-11-27, 1.6.0) | hecho |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | 1. Propuesta (espera Q-329 a Q-331) | en curso |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |

## En qué estamos ahora
**2026-11-28, Tipos de proyecto:** aprobada la propuesta (D-212 a D-214: la herramienta personal con sus hitos 1, 2, 9 y 10; el tipo en la ficha, elegido en Nuevo proyecto y cambiable por la IA; los proyectos viejos lo declaran con una novedad). La definición (`modulos/tipos/definicion.md`) y lo que se vio en tus herramientas, listos. Espera Q-335.
**2026-11-28, arreglos de Compartir:** la publicación sola (D-191) seguía sin correr: cada armado salía marcado «con cambios sin guardar» por un archivo temporal que deja el armado mientras se arma (ahora se ignora, con su prueba). La versión 1.6.7 no entró al cerrar Iridium a las 12:38 y no quedó rastro de por qué: ahora el cierre, la ventanita de actualización (con lo que seguía corriendo si falla), cada armado (los últimos 20) y por qué no se publica quedan en los registros (`herramientas-ia.md` › Registros). Después la 1.6.9 tampoco entró, ni con Actualizar (Q-334): la ventanita ahora corre ella misma el instalador una vez más, con Iridium cerrado del todo, y anota cómo terminó. Como tu 1.6.4 no trae eso, una instalación a mano (Q-336). Y anotar o evaluar ideas ya no arma ni reinicia Iridium: un commit solo de `docs/` no cuenta como versión nueva (T-151).
**Antes, el 2026-11-27:** Plantillas (1.6.0), Abrir (1.5.0) y Diseño (1.4.0) cerrados; la fila de D-166 quedó hecha. El resumen de lo anterior pasó a `10-operacion.md` › Lo hecho, resumido.
**T-149, la biblioteca de diseño y desarrollo:** evaluada; cómo ordenarla como frente, en Q-337 (Q-333 en pausa hasta entonces).
Aprobada T-148 (D-215): Iridium le va a avisar a la IA, al abrir cada chat, lo que la espera; está en la ruta de Orden para el avance solo. Mientras, el avance solo sigue con lo chico. Ideas sin evaluar y evaluadas que esperan tu aprobación: en Ideas.

## Preguntas abiertas
- **Q-333 — ¿Cómo llegan las skills de diseño a quien instala Iridium?**
  Tipo: decisión · en pausa · Frente: Plantillas
  Contexto: en pausa hasta Q-337 (si la biblioteca propia cubre el diseño, las skills de afuera pasan a ser un extra). T-147 (las skills de diseño como requisito). Serían impeccable, `frontend-design` y el complemento `design` de Anthropic; se instalan desde sus tiendas, no se copian (las licencias no siempre dejan). El framework anda sin ellas (D-113): mejoran el diseño, no lo habilitan. `design` trae además conectores (Figma y otros) que piden cuenta.
  Opciones: A) Iridium las revisa al abrir y, si falta alguna, avisa en Skills con un botón «Instalar» (recomendada: un clic, la persona sabe qué entra en su Claude, y si una tienda falla Iridium sigue andando) · B) Iridium las instala solo en sus conversaciones, sin preguntar (nadie tiene que hacer nada; instala cosas en la cuenta de otro sin avisarle y una descarga que falla demora el primer chat) · C) Solo recomendarlas en la guía de instalación
- **Q-337 — ¿Cómo se ordena la biblioteca de diseño y desarrollo?**
  Tipo: decisión · Frente: Plantillas
  Contexto: T-149 y las ideas que se le parecen (T-143, T-146, T-147, T-118). Un frente no tiene sub-frentes: lo que pensabas como sub-frentes son tramos de su ruta. Tipos de proyecto decide qué hitos recorre un proyecto; la biblioteca, lo que la IA sabe mientras los hace. Se lee por partes, como las referencias de hoy (cargarla entera encarece cada chat), y cada entrada lleva fecha y fuente para mantenerla al día. Los tramos propuestos: una sola fuente del design system (T-146) → el índice y la forma de una entrada → estilos y movimiento (T-143) → las recetas que ya existen, adentro → las skills de afuera como extra (T-147) → más adelante, que la IA la consulte con herramientas propias (T-118) y la parte de juegos.
  Opciones: A) Reabrir Plantillas con el nombre «Biblioteca», que suma las recetas, el diseño y lo que venga; Tipos de proyecto sigue aparte (recomendada: un solo lugar para lo que sabe la IA, sin frenar Tipos, que está a mitad de camino) · B) Un frente «Framework» que lo abarca todo, también Tipos de proyecto (todo junto, pero un frente que nunca termina y frena lo que ya está en curso) · C) Dejar los frentes como están y sumar T-143 y T-149 a la ruta de Plantillas, sin cambiarle el alcance (lo más rápido, pero la biblioteca queda como un agregado de las recetas)
- **Q-335 — ¿Aprobás la definición de la herramienta personal?**
  Tipo: decisión · frena · Frente: Tipos de proyecto
  Contexto: `modulos/tipos/definicion.md` › Hito por hito. Mirando tus herramientas (`modulos/tipos/investigacion.md`), la comparación con lo que ya existía fue lo que decidió construir en el hito 1, y el lanzamiento (versiones, changelog, guía) se hizo entero sin usarse después. La exploración corta conserva la comparación y saca la parte de mercado.
  Opciones: A) Aprobarla así (recomendada: ahorra lo que no usaste y conserva lo que sí sirvió) · B) Aprobarla, pero con el hito 1 entero, como en una app (más trabajo al empezar una herramienta)
- **Q-336 — Instalá a mano, una vez, la versión nueva de Iridium**
  Tipo: tarea · Frente: Compartir
  Contexto: tu Iridium quedó en la 1.6.4 y desde ahí ninguna versión entra sola (Q-334). Los arreglos (que la ventanita reintente el instalador y que todo quede en el registro) vienen en la versión nueva, así que esta vez entra a mano. Armá con Actualizar y esperá «Versión nueva lista»; abrí la carpeta con `scripts.md` › Ver los instaladores de Iridium (la ventana del Explorador queda abierta); cerrá Iridium con la X (si la ventanita dice que no entró, seguí igual) y hacé doble clic en el `Iridium-Setup` más nuevo de esa carpeta.
  - [ ] El instalador terminó sin mensajes (si mostró uno, adjuntá una captura)
  - [ ] Al abrir Iridium, Ajustes › Acerca de muestra un número más alto que 1.6.9

## Próximo paso
Con Q-335 respondida: escribir la UX de Tipos de proyecto (elegir el tipo en Nuevo proyecto, verlo en la tarjeta, el hito 9 con su nombre).
**Leer antes:** `modulos/tipos/estado.md`, `modulos/tipos/definicion.md` y `respuestas/Q-335.md`.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
