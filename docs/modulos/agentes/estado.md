# Estado del módulo: Agentes

**Tipo:** sección (el agente que revisa, prueba y critica lo que hizo la IA, y cómo se ven sus críticas; D-342)
**Última actualización:** 2026-12-13
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/iridium/referencias/evaluador.md` · `docs/evidencia/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (2026-12-13; elegidas A y C en el chat, D-342) | `propuesta.md` |
| 2. Definición | hecho (2026-12-13; el pedido fijo, D-344) | `definicion.md` |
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
**2026-12-13, el evaluador saca todo lo que puede (tu T-271, D-348):** la pasada por lo que te espera entra también a las tareas y te deja solo tu ojo, tu mundo fuera de esta PC y lo que se hace a tu nombre hacia afuera; lo que falla y es chico se arregla en la misma pasada. En `referencias/evaluador.md` y como novedad del framework. Ya hay seis iteraciones con informe (PR-I4, PR-I5, T-256, T-257, T-260, T-264): medir va solo.
**Definición escrita (2026-12-13, `definicion.md`):** cuatro lentes (funcional, pruebas, UI/UX, código), qué evento dispara cada una, qué ves de cada pasada (informe, bloque con chip en la conversación, línea en el registro, hallazgos como `T-n`), con qué números se sigue o se frena después de medir y cómo se calibra. Tu Q-498 eligió el cerebro limpio; como dentro de la conversación el crítico también arranca vacío, en Q-499 elegiste que va dentro con un pedido fijo que no escribe la IA que trabajó (D-344, ya en `referencias/evaluador.md`); lo que sigue es medir, cuando haya 5 iteraciones con evaluador.

## Ruta
- [x] Que cada pasada del evaluador anote cuánto gastó y cuánto tardó, para poder medirlo
- [x] La definición: el crítico con lentes, cuándo se dispara cada una y qué se ve de sus críticas (D-342)
- [x] Que la pasada del evaluador saque todo lo que una IA puede sacar, no solo casillas (T-271, D-348)
- [ ] Medir el evaluador en 5 a 10 iteraciones: cuántas de tus pruebas fallan, en qué y cuánto gasta (mediano, sola)
- [ ] Sus críticas a la vista: una conversación propia y el registro del avance solo, con su chip de color (grande, depende; después de medir)
- [ ] La lista de UI/UX, apoyada en el design system y en las referencias de Diseño (mediano, depende; cuando Diseño tenga su repositorio de referencias)
- [ ] Calibrarlo con tus pruebas: lo que dejó pasar vuelve a su lista (mediano, depende; después de medir)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Crítico, Lente, Hallazgo y Calibración (`definicion.md` › Términos nuevos) | D-342 | no (con la primera iteración que los use) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
- **2026-12-13 — T-271 (D-348).** `referencias/evaluador.md` › Las pruebas que ya esperaban: entran pruebas y tareas; lo que se le deja al usuario, con lo que no es motivo; lo chico que falla se arregla en la pasada y se vuelve a mirar. Novedad «El evaluador saca todo lo que una IA puede sacar». Aplicado aquí: T-268 y T-269 arreglados, Q-504 cerrada con `evidencia/T-264.md`.
- **2026-12-13 — El gasto del evaluador.** El informe (`docs/evidencia/<ID>.md`) lleva `**Gasto:** 52 mil tokens en 9 min`, una pasada por « · », o `sin medir` y por qué; lo escribe la IA que abrió al evaluador con lo que dice el resultado del subagente (`referencias/evaluador.md`). Iridium lo lee (`core/comprobado.ts`, `leerGasto`: las pasadas y la suma) y el control marca uno que no se entiende y, en un proyecto al día con la novedad «El informe del evaluador anota cuánto gastó», uno que falta. PR-I4 y PR-I5 quedaron `sin medir`. Sin nada para ver en la app: no pasó por el evaluador. Pruebas en `tests/t262-comprobado.test.ts`.

## Próximo paso
Medir el evaluador con las seis iteraciones con informe de `docs/evidencia/` (va sola): tus pruebas con `Comprobado:` que fallaron, en qué, y el `**Gasto:**` de cada pasada (`definicion.md` › La medición).
**Leer antes:** `definicion.md` › La medición y › Cuándo se dispara cada lente, los informes de `docs/evidencia/`, las respuestas de sus pruebas en `docs/respuestas/`.
