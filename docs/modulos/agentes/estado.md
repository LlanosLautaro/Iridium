# Estado del módulo: Agentes

**Tipo:** sección (el agente que revisa, prueba y critica lo que hizo la IA, y cómo se ven sus críticas; D-342)
**Última actualización:** 2026-12-13
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/iridium/referencias/evaluador.md` · `docs/evidencia/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (2026-12-13; elegidas A y C en el chat, D-342) | `propuesta.md` |
| 2. Definición | pendiente | `definicion.md` |
| 3. Investigación | descartado (ya está en `research/desarrollo-con-agentes-2026.md` y `research/subagentes-y-paralelo.md`) | — |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-13 (D-342)**, después del evaluador aparte (PR-I4 en Preguntas). Un solo crítico con lentes según lo que se tocó, disparado por lo que pasa y no por reloj; primero se mide el evaluador de hoy. Sus críticas se verán como el avance solo: en su conversación y en el registro, con un chip de color propio.
Desde el 2026-12-13 cada informe del evaluador anota su `**Gasto:**` (tokens y minutos de cada pasada); Iridium lo lee y el control lo pide (novedad del framework del mismo día).

## Ruta
- [x] Que cada pasada del evaluador anote cuánto gastó y cuánto tardó, para poder medirlo
- [ ] La definición: el crítico con lentes, cuándo se dispara cada una y qué se ve de sus críticas (D-342, mediano, sola)
- [ ] Medir el evaluador en 5 a 10 iteraciones: cuántas de tus pruebas fallan, en qué y cuánto gasta (mediano, depende; cuando haya 5 iteraciones con evaluador)
- [ ] Sus críticas a la vista: una conversación propia y el registro del avance solo, con su chip de color (grande, depende; después de la definición y de medir)
- [ ] La lista de UI/UX, apoyada en el design system y en las referencias de Diseño (mediano, depende; cuando Diseño tenga su repositorio de referencias)
- [ ] Calibrarlo con tus pruebas: lo que dejó pasar vuelve a su lista (mediano, depende; después de medir)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
- **2026-12-13 — El gasto del evaluador.** El informe (`docs/evidencia/<ID>.md`) lleva `**Gasto:** 52 mil tokens en 9 min`, una pasada por « · », o `sin medir` y por qué; lo escribe la IA que abrió al evaluador con lo que dice el resultado del subagente (`referencias/evaluador.md`). Iridium lo lee (`core/comprobado.ts`, `leerGasto`: las pasadas y la suma) y el control marca uno que no se entiende y, en un proyecto al día con la novedad «El informe del evaluador anota cuánto gastó», uno que falta. PR-I4 y PR-I5 quedaron `sin medir`. Sin nada para ver en la app: no pasó por el evaluador. Pruebas en `tests/t262-comprobado.test.ts`.

## Próximo paso
La definición del crítico con lentes: cuándo se dispara cada lente y qué se ve de sus críticas (`definicion.md`).
**Leer antes:** `propuesta.md`, `decisiones.md` › D-342 y D-341, `recursos/plugins/iridium/skills/iridium/referencias/evaluador.md`, la plantilla de definición de un frente (`plantillas/modulo/`).
