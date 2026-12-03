# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Demo — Lista de compras
**Última actualización:** 2026-12-03
**Nivel de protección:** P_ (ver `perfil-proyecto.md`)

## Hito actual
0 — Idea cruda — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 0 | Idea cruda | en curso | `00-idea.md` |
| 1 | Exploración | pendiente | `01-exploracion.md` |
| 2 | Definición y alcance | pendiente | `02-definicion.md` |
| 3 | Investigación de dominio | pendiente | `03-investigacion.md` |
| 4 | UX | pendiente | `04-ux.md` |
| 5 | Arquitectura técnica | pendiente | `05-arquitectura.md` |
| 6 | UI | pendiente | `06-ui.md` |
| 7 | Construcción | pendiente | `07-construccion.md` |
| 8 | Pruebas y calidad | pendiente | `08-calidad.md` |
| 9 | Lanzamiento | pendiente | `09-lanzamiento.md` |
| 10 | Operación | pendiente | `10-operacion.md` |

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|

## En qué estamos ahora
Propuesta (idea T-1, "una lista de compras que se pueda tachar"): una página `index.html` de un solo archivo, sin instalar nada, que se abre en el navegador.
Cada ítem se agrega con un campo de texto y se tacha al tocarlo; se puede borrar un ítem o vaciar la lista.
Se arranca simple: sin cuentas, sin servidor, sin dependencias. Lo que falta decidir se pregunta abajo.

## Preguntas abiertas
- **Q-1 — ¿La lista guarda lo anotado al cerrar?**
  Tipo: decisión · frena
  Contexto: si guarda, al volver a abrir la página siguen los ítems; si no, arranca vacía cada vez.
  Opciones: A) Sí (recomendada: una lista de compras se usa en varias visitas y perder lo anotado obliga a recargarla; guardarlo en el propio navegador no requiere instalar nada) · B) No

Respuesta: en el chat o en `respuestas/Q-n.md` (adjuntos en `respuestas/Q-n/`).

## Próximo paso
Hito 0: esperar la respuesta a Q-1 y después cerrar `00-idea.md` con la idea completa (qué hace, para quién, qué queda afuera).
**Leer antes:** nada todavía.

## Hitos con huecos aceptados
(ninguno)
