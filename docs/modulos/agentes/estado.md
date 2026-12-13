# Estado del módulo: Agentes

**Tipo:** sección (el agente que revisa, prueba y critica lo que hizo la IA, y cómo se ven sus críticas; D-342)
**Última actualización:** 2026-12-13
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/iridium/referencias/evaluador.md` · `docs/evidencia/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (2026-12-13; elegidas A y C en el chat, D-342) | `propuesta.md` |
| 2. Definición | hecho (2026-12-13; dónde corre el crítico espera Q-498) | `definicion.md` |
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
**Definición escrita (2026-12-13, `definicion.md`):** cuatro lentes (funcional, pruebas, UI/UX, código), qué evento dispara cada una, qué ves de cada pasada (informe, bloque con chip en la conversación, línea en el registro, hallazgos como `T-n`), con qué números se sigue o se frena después de medir y cómo se calibra. Queda tuya Q-498 (dónde corre el crítico); lo que sigue es medir, cuando haya 5 iteraciones con evaluador.

## Ruta
- [x] Que cada pasada del evaluador anote cuánto gastó y cuánto tardó, para poder medirlo
- [x] La definición: el crítico con lentes, cuándo se dispara cada una y qué se ve de sus críticas (D-342)
- [ ] Medir el evaluador en 5 a 10 iteraciones: cuántas de tus pruebas fallan, en qué y cuánto gasta (mediano, depende; cuando haya 5 iteraciones con evaluador)
- [ ] Sus críticas a la vista: una conversación propia y el registro del avance solo, con su chip de color (Q-498, grande, depende; después de medir)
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
- **2026-12-13 — El gasto del evaluador.** El informe (`docs/evidencia/<ID>.md`) lleva `**Gasto:** 52 mil tokens en 9 min`, una pasada por « · », o `sin medir` y por qué; lo escribe la IA que abrió al evaluador con lo que dice el resultado del subagente (`referencias/evaluador.md`). Iridium lo lee (`core/comprobado.ts`, `leerGasto`: las pasadas y la suma) y el control marca uno que no se entiende y, en un proyecto al día con la novedad «El informe del evaluador anota cuánto gastó», uno que falta. PR-I4 y PR-I5 quedaron `sin medir`. Sin nada para ver en la app: no pasó por el evaluador. Pruebas en `tests/t262-comprobado.test.ts`.

## Preguntas abiertas
- **Q-498 — ¿El crítico corre dentro de la conversación que hizo el trabajo o en una conversación aparte?**
  Tipo: decisión · Frente: Agentes
  Decide: Dónde corre el crítico que mira el trabajo antes de tu prueba, y por eso cómo ves sus críticas. Lo demás de la definición sigue tu D-342; esto frena «Sus críticas a la vista», no la medición que sigue.
  Contexto: D-342 pidió sus críticas «en una conversación propia». Iridium ya muestra cada subagente como un bloque dentro de la conversación, con sus pasos y su gasto (T-156). Detalle en `modulos/agentes/definicion.md` › Qué se ve de sus críticas.
  Opciones:
  A) Dentro, como un bloque propio con su chip (recomendada: lo que falla se arregla en el mismo turno y no paga otro arranque) — La IA que trabajó abre al crítico al cerrar; lo ves como un bloque con chip en esa conversación y como una línea en el registro del avance solo. Con Codex sin subagentes, la misma IA hace la recorrida y el informe lo dice.
  B) En una conversación aparte, como el avance solo — Iridium la abre al terminar el turno, con Claude o con Codex, y la ves en la lista como una conversación más. Separación total, pero los arreglos van en otro turno (más lento) y cada pasada paga un arranque, unos 8 a 10 pasos más de cuota.

## Próximo paso
Medir el evaluador cuando haya 5 iteraciones con informe en `docs/evidencia/`: tus pruebas con `Comprobado:` que fallaron, en qué, y el `**Gasto:**` de cada pasada (`definicion.md` › La medición).
**Leer antes:** `definicion.md` › La medición y › Cuándo se dispara cada lente, los informes de `docs/evidencia/`, las respuestas de sus pruebas en `docs/respuestas/`.
