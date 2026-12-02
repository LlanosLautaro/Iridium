# Estado del módulo: En paralelo

**Tipo:** sección (el avance solo y las sesiones), con su parte en el framework
**Última actualización:** 2026-12-02
**Nivel de protección:** hereda P2

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-347 A, D-225) | `propuesta.md` |
| 2. Definición | hecho (Q-348 A, D-226) | `definicion.md` |
| 3. Investigación | hecho (`research/subagentes-y-paralelo.md`; lo de dos IA en el mismo repositorio, en la definición) | `../../research/subagentes-y-paralelo.md` |
| 4. UX | hecho para la parte 1 (D-227) | `ux.md` |
| 5. Diseño técnico | en curso (parte 1) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Definición aprobada (Q-348, D-226):** el avance solo trabaja también mientras usás Iridium («Solo cuando no uso Iridium» apagado de entrada), hasta 2 pasos a la vez en proyectos distintos, nunca en el que usás. Términos sumados al glosario.
**UX de la parte 1 escrita (`ux.md`, D-227):** los dos ajustes en Capacidades, «▶ Avanzando sola · <paso>» en la tarjeta de Inicio con **Frenar el avance** en su menú, y el aviso al volver con todos los pasos. Sigue el diseño técnico de la parte 1.

## Ruta
- [x] Aprobar la propuesta y el orden de las tres partes (Q-347)
- [x] Aprobar la definición: si avanza solo mientras usás Iridium y cuántos a la vez (Q-348)
- [x] La UX de la parte 1: los ajustes, la tarjeta de Inicio y el aviso (D-227)
- [ ] El diseño técnico de la parte 1: la cuenta de los pasos en marcha, las reservas y lo que cambia del motor (D-178, mediano, sola)
- [ ] Que el avance solo trabaje aunque haya otra IA trabajando, en otro proyecto (T-155, mediano)
- [ ] Que cada frente diga qué toca y la IA marque cuáles pueden ir a la vez (T-158, mediano)
- [ ] Decidir cómo dos IA no se pisan en el mismo proyecto: copias aparte y los documentos compartidos (T-157, mediano)
- [ ] Dos frentes del mismo proyecto a la vez, cada uno con su IA (T-157, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | A la vez, Reserva, Toca | D-226 | sí |
| `decisiones.md` › D-021 | Varias conversaciones en un mismo proyecto, una por frente (parte 3) | D-224 | no (al llegar a T-157) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
(Todavía ninguna.)

## Próximo paso
Escribir el diseño técnico de la parte 1 (`diseno-tecnico.md`): cómo el motor lleva los pasos en marcha (varios a la vez, uno por proyecto), las reservas, qué es «el proyecto que usás», la tarjeta de Inicio y Frenar, y en qué cambia D-178; con sus iteraciones. Después, construir.
**Leer antes:** `definicion.md` › Parte 1; `ux.md`; `modulos/frentes/diseno-tecnico.md`; `src/main/app/avance.ts`.
