# Estado del módulo: En paralelo

**Tipo:** sección (el avance solo y las sesiones), con su parte en el framework
**Última actualización:** 2026-12-02
**Nivel de protección:** hereda P2

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | en curso (espera Q-347) | `propuesta.md` |
| 2. Definición | pendiente | `definicion.md` |
| 3. Investigación | hecho (`research/subagentes-y-paralelo.md`; lo de dos IA en el mismo repositorio, en la definición) | `../../research/subagentes-y-paralelo.md` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
Abierto el 2026-12-02 por Q-346 (D-224): una IA independiente por frente, no subagentes. La propuesta espera tu visto bueno (Q-347).

## Ruta
- [ ] Aprobar la propuesta y el orden de las tres partes (Q-347)
- [ ] Que el avance solo trabaje aunque haya otra IA trabajando, en otro proyecto (T-155, mediano)
- [ ] Que cada frente diga qué toca y la IA marque cuáles pueden ir a la vez (T-158, mediano)
- [ ] Decidir cómo dos IA no se pisan en el mismo proyecto: copias aparte y los documentos compartidos (T-157, mediano)
- [ ] Dos frentes del mismo proyecto a la vez, cada uno con su IA (T-157, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `decisiones.md` › D-021 | Varias conversaciones en un mismo proyecto, una por frente (parte 3) | D-224 | no (al llegar a T-157) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
(Todavía ninguna.)

## Próximo paso
Con Q-347 respondida, escribir la definición (`definicion.md`), empezando por la parte 1 (T-155).
**Leer antes:** `respuestas/Q-347.md`; `propuesta.md`; `modulos/frentes/diseno-tecnico.md` › el motor; `src/main/core/avance.ts` (la regla de «ninguna IA trabajando»).
