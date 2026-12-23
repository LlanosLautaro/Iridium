# Estado del módulo: Tipos de proyecto

**Tipo:** plugin (el framework), con lo que Iridium lee de él
**Última actualización:** 2026-12-22
**Nivel de protección:** hereda P2
**Toca:** `src/compartido/tipos-proyecto.ts` · `src/main/core/control/ficha.ts` · `src/renderer/secciones/proyectos/NuevoProyecto.tsx` · `recursos/plugins/iridium/skills/iridium/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-329 a Q-331: D-212, D-213, D-214) | `propuesta.md` |
| 2. Definición | hecho (Q-335 A, D-218) | `definicion.md` |
| 3. Investigación | hecho (cómo les fueron los hitos 1, 9 y 10 a tus herramientas) | `investigacion.md` |
| 4. UX | hecho (Q-339 A, D-221) | `ux.md` |
| 5. Diseño técnico | hecho (2026-11-29) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (sin piezas nuevas, D-221) | — |
| 7. Construcción | hecho (TP-I1 probada en Q-341, TP-I2 en Q-344) | este archivo |
| 8. Calidad | hecho (2026-12-02) | este archivo |
| 9. Lanzamiento | hecho (entra con Armar, como cada versión; 1.7.0, D-182) | este archivo |

## En qué estamos ahora
Frente cerrado (2026-12-02, 1.7.0): las dos partes probadas (Q-341, Q-344) y la calidad medida. Queda en la ruta la variante del juego (T-154): la parte de juegos de la Biblioteca ya está (D-399), así que su propuesta puede ir sola.

**2026-12-22, el tipo sin hitos (T-278):** la propuesta está escrita (`sin-hitos.md`), con tres nombres y tres formas de verlo en maquetas vivas (`diseno/pantallas/sin-hitos-a.html`, `-b`, `-c` y `-tarjeta`). Elegiste Espacio (Q-550) y ver primero lo que falta (Q-551): D-395.

## Ruta
- [x] Aprobar la propuesta: qué cambia en una herramienta personal y dónde se dice el tipo (Q-329, Q-330, Q-331)
- [x] Definir la herramienta personal hito por hito y mirar cómo les fue a tus herramientas (T-1, Q-335)
- [x] Diseñar cómo se elige y se ve el tipo: Nuevo proyecto, la tarjeta y el Mapa (T-1, Q-339)
- [x] Elegir el tipo al crear un proyecto y ver los hitos con su nombre según el tipo (T-1, TP-I1, Q-341)
- [x] Escribir la variante en el framework, con la novedad para tus herramientas (T-1, TP-I2, Q-344)
- [x] Medir la calidad del frente: casos raros, teclado y lector de pantalla
- [x] Proponer el tipo de proyecto sin hitos: opciones para su nombre y para lo que muestran la tarjeta y el Mapa, y dejarte la pregunta para elegir (T-278)
- [ ] Construir el tipo Espacio, sin hitos: el framework, lo que lee Iridium y su control (T-278, D-395, grande, sola)
- [ ] Proponer la variante del juego: qué cambia en cada hito, partiendo de la parte Juegos de la Biblioteca y de cómo le fue al juego en marcha, y dejarte la pregunta para elegir (T-154, mediano, sola)
- [ ] Escribir en el framework la variante del juego que elijas (T-154, grande, depende; de la propuesta de arriba)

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
| TP-I2 | El framework: el campo en la ficha, las secciones «En una herramienta personal» de los hitos 1, 2, 9 y 10, y la novedad | hecho (probada en Q-344, 2026-12-02) |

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

## Calidad (paso 8, 2026-12-02)
**Historias.** TP-H1 a TP-H4 tienen su prueba (`tests/tp1-tipos.test.ts`, `tests/e2e/tp1-tipos.spec.ts`) y lo del framework, la suya (`tests/tp2-framework.test.ts`); lo que solo se ve en tus proyectos lo probaste en Q-341 y Q-344.

**Casos raros.** `tests/tp1-tipos.test.ts` › los casos raros (paso 8) suma cinco: «Herramienta» o « Juego» escritos a mano (la tarjeta los lee bien y el control dice cómo se escriben), un tipo que no es texto o `null` (es una app; `null` no se marca y el menú lo limpia), una ficha con BOM del Bloc de notas, un Iridium viejo que reescribe la ficha sin conocer el tipo (lo conserva) y cambiar el tipo con la ficha rota (no la toca). **Encontrado y arreglado:** con «Herramienta» en mayúscula el control decía «el tipo no existe» mientras la tarjeta decía «herramienta»; ahora dice «el tipo se escribe `herramienta`, en minúscula y sin espacios».

**Accesibilidad.** Nuevo proyecto se usa entero con el teclado (Tab del nombre a la elección, las flechas cambian el tipo, Enter crea) y el grupo «Tipo» del menú, desde la tarjeta con Mayús+F10 y las flechas; cada opción dice si está elegida, el aviso es una región de estado y su botón se alcanza con el teclado. **Encontrado y arreglado:** en Nuevo proyecto el lector leía el nombre y la explicación pegados («Herramienta personal La usás solo vos…»); ahora el nombre es el del tipo y la explicación, su descripción (como ya pasaba en el menú). Con la ficha rota el menú no ofrece ni el estado ni el tipo; sin ficha, el grupo está deshabilitado y dice por qué. Lo comprueba `tests/e2e/tp1-tipos.spec.ts` › paso 8 (capturas `tools/salida/tp-calidad-nuevo.png` y `tp-calidad-menu.png`).

**Seguridad (P2).** Sin superficie nueva: el tipo solo se compara con la lista, nunca se usa como ruta ni comando.

**Verificado:** `pnpm test` (1217 pasan; una de la ventanita de actualizar falló una vez con la suite cargada y pasa sola), `pnpm typecheck`, `pnpm lint` y `pnpm e2e` entero (211 pasan; la de Skills › Framework se había quedado atrás con la novedad de TP-I2 y ahora toma la última novedad sola).

## Próximo paso
Construir el tipo Espacio, con la sección Trabajo que muestra primero lo que falta (D-395), en un solo cambio: el framework, lo que lee Iridium, el control y sus pruebas (T-278, D-086). Lo que salga del uso va a `trabajo.md` con `Frente: Tipos de proyecto`; después va la propuesta de la variante del juego (T-154), que ya no espera nada.
**Leer antes:** `sin-hitos.md`; `decisiones.md` › D-395; `diseno-tecnico.md`.
