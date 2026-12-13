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
**2026-12-13, la primera medición (`medicion.md`):** en 17 pasadas el evaluador encontró 9 fallas antes que vos, todas arregladas en el mismo turno; dos serias (Publicar con un instalador real no terminaba; con un APK nuevo, Poner al día subía sin repasarlo). Cerró 7 pruebas sin que las toques y gasta unos 40 mil tokens y 5 minutos por pasada. Falta lo principal, si tus pruebas fallan menos: de las tuyas con `Comprobado:` solo contestaste dos (Q-494 y Q-497, sin fallas); se cierra con cinco.
**Definición escrita (2026-12-13, `definicion.md`):** cuatro lentes (funcional, pruebas, UI/UX, código), qué evento dispara cada una, qué ves de cada pasada (informe, bloque con chip en la conversación, línea en el registro, hallazgos como `T-n`), con qué números se sigue o se frena después de medir y cómo se calibra. Tu Q-498 eligió el cerebro limpio; como dentro de la conversación el crítico también arranca vacío, en Q-499 elegiste que va dentro con un pedido fijo que no escribe la IA que trabajó (D-344, ya en `referencias/evaluador.md`); lo que sigue es medir, cuando haya 5 iteraciones con evaluador.

## Ruta
- [x] Que cada pasada del evaluador anote cuánto gastó y cuánto tardó, para poder medirlo
- [x] La definición: el crítico con lentes, cuándo se dispara cada una y qué se ve de sus críticas (D-342)
- [x] Que la pasada del evaluador saque todo lo que una IA puede sacar, no solo casillas (T-271, D-348)
- [x] Medir el evaluador con sus informes: qué encontró antes que vos y cuánto gasta (`medicion.md`)
- [ ] Cerrar la medición con tus respuestas y mostrarte los números para decidir si sigue (chico, depende; cuando contestes al menos cinco de Q-466, Q-476, Q-492, Q-496, Q-501 y Q-503)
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
- **2026-12-13 — La primera medición.** `medicion.md`: los 17 informes de `docs/evidencia/` (6 iteraciones y 11 pruebas que esperaban), qué fallas encontró y de qué tipo (4 de funcionamiento, 5 de lo que se ve), lo que no pudo comprobar (todo de lo que D-348 deja al usuario), las pruebas cerradas sin el usuario, sus respuestas (2, sin fallas) y el gasto medido (540 mil tokens en 61 min, unos 40 mil por pasada). El paso se partió: cerrarla espera las respuestas del usuario.
- **2026-12-13 — T-271 (D-348).** `referencias/evaluador.md` › Las pruebas que ya esperaban: entran pruebas y tareas; lo que se le deja al usuario, con lo que no es motivo; lo chico que falla se arregla en la pasada y se vuelve a mirar. Novedad «El evaluador saca todo lo que una IA puede sacar». Aplicado aquí: T-268 y T-269 arreglados, Q-504 cerrada con `evidencia/T-264.md`.
- **2026-12-13 — El gasto del evaluador.** El informe (`docs/evidencia/<ID>.md`) lleva `**Gasto:** 52 mil tokens en 9 min`, una pasada por « · », o `sin medir` y por qué; lo escribe la IA que abrió al evaluador con lo que dice el resultado del subagente (`referencias/evaluador.md`). Iridium lo lee (`core/comprobado.ts`, `leerGasto`: las pasadas y la suma) y el control marca uno que no se entiende y, en un proyecto al día con la novedad «El informe del evaluador anota cuánto gastó», uno que falta. PR-I4 y PR-I5 quedaron `sin medir`. Sin nada para ver en la app: no pasó por el evaluador. Pruebas en `tests/t262-comprobado.test.ts`.

## Próximo paso
Cerrar la medición cuando contestes al menos cinco de las pruebas con `Comprobado:` (Q-466, Q-476, Q-492, Q-496, Q-501, Q-503): contar tus casillas que fallaron y en qué, comparar el gasto con el de una iteración y dejarte la decisión de seguir con las lentes.
**Leer antes:** `medicion.md` › Para cerrar la medición, las respuestas nuevas en `docs/respuestas/`.
