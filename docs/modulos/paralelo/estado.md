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
| 5. Diseño técnico | hecho para la parte 1 (D-229) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado para la parte 1 (usa piezas que ya existen) | — |
| 7. Construcción | en curso (PA-I1) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Definición aprobada (Q-348, D-226):** el avance solo trabaja también mientras usás Iridium («Solo cuando no uso Iridium» apagado de entrada), hasta 2 pasos a la vez en proyectos distintos, nunca en el que usás. Términos sumados al glosario.
**UX y diseño técnico de la parte 1 (D-227, D-229):** el mismo motor con una lista de pasos en marcha, uno nuevo por minuto como mucho, las reservas restadas antes de elegir y el proyecto que usás apartado 10 minutos. Dos iteraciones: PA-I1 (el motor y los ajustes) y PA-I2 (la tarjeta de Inicio, Frenar y el aviso).

## Ruta
- [x] Aprobar la propuesta y el orden de las tres partes (Q-347)
- [x] Aprobar la definición: si avanza solo mientras usás Iridium y cuántos a la vez (Q-348)
- [x] La UX de la parte 1: los ajustes, la tarjeta de Inicio y el aviso (D-227)
- [x] El diseño técnico de la parte 1: la cuenta de los pasos en marcha, las reservas y lo que cambia del motor (D-229)
- [ ] El motor con varios a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155, PA-I1, mediano)
- [ ] La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155, PA-I2, mediano)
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
| PA-I1 | El motor con varios pasos a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155) | pendiente |
| PA-I2 | La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155) | pendiente |

## Log de iteraciones
(Todavía ninguna.)

## Próximo paso
Construir PA-I1: en `core/avance.ts` las condiciones con «A la vez» y «Solo cuando no uso Iridium» y las reservas; en `UsoDeIridium` el proyecto que usás; en `app/avance.ts` la lista de pasos en marcha; los dos ajustes en Capacidades; sus pruebas (Vitest y Playwright) y la medida de la PC con 1, 2 y 4 sesiones.
**Leer antes:** `diseno-tecnico.md`; `ux.md` › PA-1 y PA-2; `src/main/app/avance.ts`; `src/main/core/avance.ts`; `tests/` del avance solo (`fs2-avance`).
