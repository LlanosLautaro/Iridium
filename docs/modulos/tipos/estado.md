# Estado del módulo: Tipos de proyecto

**Tipo:** plugin (el framework), con lo que Iridium lee de él
**Última actualización:** 2026-11-29
**Nivel de protección:** hereda P2

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-329 a Q-331: D-212, D-213, D-214) | `propuesta.md` |
| 2. Definición | hecho (Q-335 A, D-218) | `definicion.md` |
| 3. Investigación | hecho (cómo les fueron los hitos 1, 9 y 10 a tus herramientas) | `investigacion.md` |
| 4. UX | hecho (Q-339 A, D-221) | `ux.md` |
| 5. Diseño técnico | hecho (2026-11-29) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (sin piezas nuevas, D-221) | — |
| 7. Construcción | en curso (TP-I1) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
UX aprobada (Q-339 A, D-221) y diseño técnico escrito (`diseno-tecnico.md`): el tipo es un campo de la ficha (sin él, app), el hito 9 de una herramienta se muestra «Ponerla en uso» y una regla del control marca un tipo que no existe. Sigue TP-I1, lo de Iridium; después TP-I2, el framework.

## Ruta
- [x] Aprobar la propuesta: qué cambia en una herramienta personal y dónde se dice el tipo (Q-329, Q-330, Q-331)
- [x] Definir la herramienta personal hito por hito y mirar cómo les fue a tus herramientas (T-1, Q-335)
- [x] Diseñar cómo se elige y se ve el tipo: Nuevo proyecto, la tarjeta y el Mapa (T-1, Q-339)
- [ ] Elegir el tipo al crear un proyecto y ver los hitos con su nombre según el tipo (T-1, TP-I1, grande, sola)
- [ ] Escribir la variante en el framework, con su lector, su control y la novedad para tus herramientas (T-1, TP-I2, grande, sola)
- [ ] La variante del juego, cuando haya un juego de verdad para probarla (T-1, grande; depende de que exista un juego y de la parte de juegos de la Biblioteca)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Tipo de proyecto, Herramienta personal, Ponerla en uso | D-212, D-213 | pendiente (al construir) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| TP-I1 | Iridium: el tipo en la ficha, Nuevo proyecto, la tarjeta y su menú, el aviso, el hito 9 con su nombre y la regla del control | pendiente |
| TP-I2 | El framework: el campo en la ficha, las secciones «En una herramienta personal» de los hitos 1, 2, 9 y 10, y la novedad | pendiente |

## Log de iteraciones
(Todavía ninguna.)

## Próximo paso
Construir TP-I1: el campo `tipo` en la ficha (`core/metadatos.ts`), Nuevo proyecto con la elección, la tarjeta y su menú, el aviso con la cita, el hito 9 con su nombre y la regla del control, con sus pruebas.
**Leer antes:** `diseno-tecnico.md`; `ux.md` › Pantallas.
