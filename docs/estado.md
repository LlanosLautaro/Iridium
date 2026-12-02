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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I3 construida (la skill, D-231), espera Q-355; la vista desde Iridium con su ícono (D-236), PL-I4 por construir | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 8. Calidad de las partes 1 y 2 (PA-I1 a PA-I3 hechas, probadas en Q-354); después, la parte 3 | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 2. Definición (una app Android propia, D-237; escrita, espera Q-359) | en curso |
| Plugins (`modulos/plugins/estado.md`) | sección | 1. Propuesta | pendiente |
| Demo (`modulos/demo/estado.md`) | sección | 1. Propuesta | pendiente |
| Novedades (`modulos/novedades/estado.md`) | sección | 4. UX (las maquetas del changelog) | pendiente |

## En qué estamos ahora
**2026-12-02, cuatro respuestas procesadas:** **En paralelo** (Q-354): las partes 1 y 2 andan; de tu nota, las conversaciones que empezó Iridium solo dicen «Empezada sola» con el robot (T-168). **Orden** (Q-356): el aviso a la IA es solo al empezar un chat, ya no a mitad del trabajo (D-235), y Aprobar provisionalmente sigue mientras corregís una respondida. **Biblioteca** (Q-357): va con un ícono propio en la barra (D-236); la construye PL-I4. **Android** (Q-358): una app Android propia (D-237); la definición está escrita y espera Q-359.
**R-138 cerrado:** Enter en la nota de una casilla de una prueba ya no envía: suelta el foco.
**Frentes nuevos (D-234):** Android, Plugins (T-95), Demo (T-82) y Novedades (T-160); las propuestas y maquetas de los tres últimos pueden ir solas.
**Biblioteca (D-228, D-231):** PL-I3 construida (la skill `biblioteca`), espera Q-355.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.

## Preguntas abiertas
- **Q-355 — Mirá la biblioteca en Iridium y pedí una maqueta en un proyecto**
  Tipo: prueba · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/plantillas/estado.md` › PL-I3.
  - [ ] En Ajustes › Capacidades › Complementos, Iridium dice «2 skills» (antes, 1)
  - [ ] En el chat de un proyecto con maquetas, al pedir una pantalla nueva, la IA lee la biblioteca (se ve en sus pasos) antes de escribirla

- **Q-359 — ¿Aprobás la definición de la app del celular y qué entra primero?**
  Tipo: decisión · Frente: Android
  Contexto: `modulos/android/definicion.md` (Must, Should, Could y Won't, y el emparejamiento por tu red privada). Lo primero en el celular es lo que más te frena lejos de la PC.
  Opciones: A) Así: primero emparejar, Inicio, la Bandeja, anotar ideas con foto y los avisos; el chat del proyecto después (recomendada: es lo que más te destraba lejos de la PC y es lo más chico) · B) El chat del proyecto también desde el principio (más completo, la primera versión tarda más) · C) Primero solo los avisos y contestar la Bandeja (lo más rápido, pero sin ver tus proyectos)

## Próximo paso
Medir la calidad de las partes 1 y 2 de En paralelo (paso 8: casos raros, teclado, lector de pantalla y seguridad); después, construir PL-I4 (la Biblioteca con su ícono, D-236). Con Q-355 cerrar PL-I3 y con Q-359 cerrar la definición de Android.
**Leer antes:** `modulos/paralelo/estado.md` › Próximo paso; `modulos/tipos/estado.md` › Calidad (el ejemplo).

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
