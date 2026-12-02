# Estado del módulo: Tipos de proyecto

**Tipo:** plugin (el framework), con lo que Iridium lee de él
**Última actualización:** 2026-12-02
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
| 7. Construcción | en curso (TP-I1 probada en Q-341; TP-I2 hecha, espera Q-344) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
TP-I1 probada (Q-341). TP-I2 hecha: el framework dice dónde se lee el tipo y cómo recorre una herramienta los hitos 1, 2, 9 y 10, y la novedad «Cada proyecto dice su tipo» les pide a tus proyectos declararlo. Espera tu prueba (Q-344); después, la calidad del frente.

## Ruta
- [x] Aprobar la propuesta: qué cambia en una herramienta personal y dónde se dice el tipo (Q-329, Q-330, Q-331)
- [x] Definir la herramienta personal hito por hito y mirar cómo les fue a tus herramientas (T-1, Q-335)
- [x] Diseñar cómo se elige y se ve el tipo: Nuevo proyecto, la tarjeta y el Mapa (T-1, Q-339)
- [x] Elegir el tipo al crear un proyecto y ver los hitos con su nombre según el tipo (T-1, TP-I1, Q-341)
- [ ] Escribir la variante en el framework, con la novedad para tus herramientas (T-1, TP-I2, Q-344)
- [ ] Medir la calidad del frente: casos raros, teclado y lector de pantalla (mediano, sola)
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
| TP-I1 | Iridium: el tipo en la ficha, Nuevo proyecto, la tarjeta y su menú, el aviso, el hito 9 con su nombre y la regla del control | hecho (probada en Q-341, 2026-12-02) |
| TP-I2 | El framework: el campo en la ficha, las secciones «En una herramienta personal» de los hitos 1, 2, 9 y 10, y la novedad | en curso (hecha; espera Q-344) |

## Log de iteraciones
### TP-I1 — 2026-11-29
- El tipo vive en la ficha como `"tipo"` (`herramienta` o `juego`; sin él, app) y se lee en `compartido/tipos-proyecto.ts`; va en los campos que Iridium conserva sin conocer, así una versión vieja en la otra PC no lo borra.
- Nuevo proyecto con la elección (App, Herramienta personal, Juego, con su explicación); la tarjeta dice «· herramienta» o «· juego» después del estado; el menú tiene el grupo «Tipo» (no en una carpeta simple). Al cambiarlo, si el proyecto está en el hito 2 o más, el aviso ofrece **Pedírselo a la IA**, que cita el pedido en su conversación.
- El hito 9 de una herramienta se ve «Ponerla en uso» en la tarjeta y en Frentes, aunque `estado.md` diga Lanzamiento.
- El control marca un `tipo` que no existe (regla `ficha`).
- La elección con explicación pasó a pieza (PZ-5: `.opciones`, `.expl`), la misma del Tono de Ajustes › IA.
- Pruebas: `tests/tp1-tipos.test.ts` (13, puras y con carpetas) y `tests/e2e/tp1-tipos.spec.ts` (3, con la app abierta); la suite completa pasa (1204).

### TP-I2 — 2026-12-02
- `SKILL.md`: el campo `tipo` en La ficha y una sección nueva, Los hitos › El tipo del proyecto: en una herramienta, la IA lee además «En una herramienta personal» de las referencias 1, 2, 9 y 10; el 9 se escribe «Ponerla en uso» en `estado.md`; un perfil con otros usuarios propone cambiar el tipo; sin ventana, la UX son sus comandos y el 6 se descarta.
- Las referencias 01, 02, 09 y 10 con su sección, según `definicion.md` › Hito por hito: la exploración corta sin mercado; el perfil casi hecho con una sola pregunta; el portón de Ponerla en uso (cinco casillas, sin versión, `CHANGELOG.md` ni guía); la operación sin preguntas periódicas.
- `referencias/ficha.md` › El tipo.
- La novedad «Cada proyecto dice su tipo» (D-214): con la ficha sin `tipo`, si el perfil dice que lo usa solo el usuario, la IA deja una pregunta con el tipo; si lo usan otros o se publica, es una app y no pregunta. Iridium mismo es una app (publica versiones para compartir, D-085): no lleva el campo.
- No hizo falta lector ni regla nuevos: los puso TP-I1. Pruebas: `tests/tp2-framework.test.ts` (4: el campo y la sección en `SKILL.md`, la sección de cada hito, el portón del 9, la ficha) y la lista de novedades en `tests/or-novedades.test.ts`; la suite completa pasa (1212). De paso, `pnpm lint` volvió a pasar: dos estilos de T-72 tenían finales de línea de Windows.

## Próximo paso
Con Q-344 respondida, cerrar TP-I2. Mientras, la calidad del frente (paso 8): los casos raros del tipo (una ficha a mano con un tipo raro, cambiarlo con la ficha rota, otra PC con un Iridium viejo), el teclado y el lector de pantalla en Nuevo proyecto y en el grupo «Tipo» del menú.
**Leer antes:** `diseno-tecnico.md` › Riesgos y › Pruebas.
