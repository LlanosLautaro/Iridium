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
| 7. Construcción | en curso (TP-I1 espera Q-341; sigue TP-I2) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
TP-I1 construida: el tipo se elige en Nuevo proyecto, se ve y se cambia en la tarjeta, y el hito 9 de una herramienta se llama «Ponerla en uso». Espera tu prueba (Q-341). Mientras, TP-I2: el framework.

## Ruta
- [x] Aprobar la propuesta: qué cambia en una herramienta personal y dónde se dice el tipo (Q-329, Q-330, Q-331)
- [x] Definir la herramienta personal hito por hito y mirar cómo les fue a tus herramientas (T-1, Q-335)
- [x] Diseñar cómo se elige y se ve el tipo: Nuevo proyecto, la tarjeta y el Mapa (T-1, Q-339)
- [ ] Elegir el tipo al crear un proyecto y ver los hitos con su nombre según el tipo (T-1, TP-I1, Q-341)
- [ ] Escribir la variante en el framework, con su lector, su control y la novedad para tus herramientas (T-1, TP-I2, grande, sola)
- [ ] La variante del juego, cuando haya un juego de verdad para probarla (T-1, grande; depende de que exista un juego y de la parte de juegos de la Biblioteca)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Tipo de proyecto, Herramienta personal, Ponerla en uso | D-212, D-213 | sí (TP-I1) |
| `05-arquitectura.md` (la ficha) y `04-ux.md` › W-2 | el campo `tipo`; el tipo en Nuevo proyecto y en el menú de la tarjeta | D-221 | sí (TP-I1) |
| `docs/diseno/piezas.css` › PZ-5 | las opciones con su explicación (`.opciones`, `.expl`) | D-221 | sí (TP-I1) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| TP-I1 | Iridium: el tipo en la ficha, Nuevo proyecto, la tarjeta y su menú, el aviso, el hito 9 con su nombre y la regla del control | en curso (construida; espera Q-341) |
| TP-I2 | El framework: el campo en la ficha, las secciones «En una herramienta personal» de los hitos 1, 2, 9 y 10, y la novedad | pendiente |

## Log de iteraciones
### TP-I1 — 2026-11-29
- El tipo vive en la ficha como `"tipo"` (`herramienta` o `juego`; sin él, app) y se lee en `compartido/tipos-proyecto.ts`; va en los campos que Iridium conserva sin conocer, así una versión vieja en la otra PC no lo borra.
- Nuevo proyecto con la elección (App, Herramienta personal, Juego, con su explicación); la tarjeta dice «· herramienta» o «· juego» después del estado; el menú tiene el grupo «Tipo» (no en una carpeta simple). Al cambiarlo, si el proyecto está en el hito 2 o más, el aviso ofrece **Pedírselo a la IA**, que cita el pedido en su conversación.
- El hito 9 de una herramienta se ve «Ponerla en uso» en la tarjeta y en Frentes, aunque `estado.md` diga Lanzamiento.
- El control marca un `tipo` que no existe (regla `ficha`).
- La elección con explicación pasó a pieza (PZ-5: `.opciones`, `.expl`), la misma del Tono de Ajustes › IA.
- Pruebas: `tests/tp1-tipos.test.ts` (13, puras y con carpetas) y `tests/e2e/tp1-tipos.spec.ts` (3, con la app abierta); la suite completa pasa (1204).

## Próximo paso
TP-I2: en el framework, el campo `tipo` en `SKILL.md` › La ficha (y `referencias/ficha.md`), las secciones «En una herramienta personal» de las referencias 01, 02, 09 y 10 según `definicion.md`, y la novedad para los proyectos (D-214). Con Q-341 respondida, cerrar TP-I1.
**Leer antes:** `definicion.md` › Hito por hito; `diseno-tecnico.md` › Lo que ve la IA.
