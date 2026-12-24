# Estado del módulo: Tipos de proyecto

**Tipo:** plugin (el framework), con lo que Iridium lee de él
**Última actualización:** 2026-12-24
**Nivel de protección:** hereda P2
**Toca:** `src/compartido/tipos-proyecto.ts` · `src/main/core/espacio.ts` · `src/main/core/control/ficha.ts` · `src/renderer/secciones/proyectos/NuevoProyecto.tsx` · `recursos/plugins/iridium/skills/iridium/`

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
**2026-12-24, los juegos van sin hitos (D-403):** lo decidiste en el chat: un juego se trabaja por frentes que avanzan a la vez. La propuesta está en `juego.md`, con lo investigado en `../../research/juegos-y-coordinador.md`. Elegiste que se vean solo los frentes, sin nada en lugar de los hitos (Q-568, D-406). Las maquetas ya están (Frentes y recién creado). En Q-572 elegiste que ninguna tarjeta, de ningún tipo, nombre hitos ni frentes (D-408).

Construido el mismo día (TP-I5). A un juego que ya existe le llega la novedad «Un juego se trabaja por frentes, sin hitos», y su IA lo pasa con Ponerse al día.

Frente cerrado (2026-12-02, 1.7.0): las dos partes probadas (Q-341, Q-344) y la calidad medida.

**2026-12-22, el tipo sin hitos (T-278):** la propuesta está escrita (`sin-hitos.md`), con tres nombres y tres formas de verlo en maquetas vivas (`diseno/pantallas/sin-hitos-a.html`, `-b`, `-c` y `-tarjeta`). Elegiste Espacio (Q-550) y ver primero lo que falta (Q-551): D-395. Construido el 2026-12-23 (TP-I3); probado en Q-565, salvo «3 por hacer» en la tarjeta, que se va (T-343).

## Ruta
- [x] Aprobar la propuesta: qué cambia en una herramienta personal y dónde se dice el tipo (Q-329, Q-330, Q-331)
- [x] Definir la herramienta personal hito por hito y mirar cómo les fue a tus herramientas (T-1, Q-335)
- [x] Diseñar cómo se elige y se ve el tipo: Nuevo proyecto, la tarjeta y el Mapa (T-1, Q-339)
- [x] Elegir el tipo al crear un proyecto y ver los hitos con su nombre según el tipo (T-1, TP-I1, Q-341)
- [x] Escribir la variante en el framework, con la novedad para tus herramientas (T-1, TP-I2, Q-344)
- [x] Medir la calidad del frente: casos raros, teclado y lector de pantalla
- [x] Proponer el tipo de proyecto sin hitos: opciones para su nombre y para lo que muestran la tarjeta y el Mapa, y dejarte la pregunta para elegir (T-278)
- [x] Construir el tipo Espacio, sin hitos: el framework, lo que lee Iridium y su control (T-278, TP-I3, Q-565)
- [x] Proponer cómo se trabaja un juego: sin hitos, por frentes, y dejarte la pregunta para elegir (D-403)
- [x] Las maquetas de Frentes y de la tarjeta de un juego, solo con sus frentes (T-154, D-406)
- [x] La tarjeta de todos los proyectos, sin hito, frente ni «por hacer» (T-343, D-408, TP-I4)
- [x] Construir el juego sin hitos: el framework y sus plantillas, lo que lee Iridium, su control y la novedad para los juegos que ya existen (T-154, TP-I5)
- [x] Mirar tu juego con la forma nueva (Q-578)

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
| TP-I5 | El juego sin hitos, solo con sus frentes: el framework, sus plantillas, lo que lee Iridium, el control y la novedad (T-154, D-403, D-406) | hecho (comprobado en `evidencia/TP-I5.md`; probado en Q-578, 2026-12-24) |
| TP-I4 | La tarjeta dice solo qué es, su estado y su tipo (T-343, D-408) | hecho (comprobado en `evidencia/TP-I4.md`) |
| TP-I3 | El tipo Espacio, sin hitos: el framework, la tarjeta, la sección Trabajo, el control y las novedades por tipo (T-278, D-395) | hecho (comprobado en `evidencia/TP-I3.md`; probado en Q-565) |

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

### TP-I3 — 2026-12-23
Criterios (para el evaluador), con un espacio que tiene una pregunta, un trabajo en curso, tres por hacer y doce hechos:
- Nuevo proyecto ofrece Espacio con su explicación («Trabajos sueltos sobre algo tuyo, sin una app que terminar.»); al crearlo, la tarjeta dice «en uso · espacio» y el control no marca nada.
- La tarjeta de un espacio dice «3 por hacer» al pie y no nombra ningún hito, tampoco al pasar el mouse.
- En la barra del proyecto la sección se llama Trabajo, no Frentes, y su título también.
- Trabajo muestra, en este orden, lo que te espera, Ahora, Por hacer con su cuenta (con el tamaño y «sola») y Hecho con su cuenta y el día; ningún hito.
- De lo hecho se ven los tres últimos, el más nuevo arriba, y «Ver los otros 9» muestra el resto.
- Al tocar un trabajo se abre en `trabajo.md`.
- Si el espacio usa un frente, el frente se ve en Trabajo con su camino, y lo suelto también.
- Un espacio sin nada anotado lo dice, sin huecos ni errores.
- Cambiar una app con hitos a Espacio desde el menú de la tarjeta avisa y ofrece «Pedírselo a la IA», que deja el pedido citado sin mandarlo; al volver a App, los hitos reaparecen como estaban.
- *(tu ojo)* Se entiende para qué es un espacio y la sección contesta qué sigue.

Lo hecho:
- `espacio` es un cuarto tipo (`compartido/tipos-proyecto.ts` › `conHitos`). Su trabajo sale de `trabajo.md` (`core/espacio.ts`); el Mapa lo da en lugar de los hitos, y el avance solo y su revisión tampoco miran los hitos que hayan quedado escritos.
- La sección Trabajo muestra lo suelto y, si el espacio usa frentes, cada uno en su tarjeta con su camino. El celular recibe lo mismo sin actualizar su app, pero ahí la pantalla se sigue llamando Frentes.
- «3 por hacer» cuenta lo aprobado sin empezar, también lo de sus frentes; lo que está en curso va en Ahora.
- Un espacio nace en uso y sin perfil, con sus plantillas (`plantillas/espacio/`). El control no le pide hitos, rutas de hito ni maquetas.
- Las novedades pueden decir `Tipos:`: las seis de hitos, maquetas y evaluador ya no le tocan a un espacio.
- Sin novedad del framework: los proyectos que ya existen no cambian solos, el tipo se elige en la tarjeta.
- Al volver a cambiar el tipo, el pedido anterior que quedó citado sin mandar se saca (lo encontró el evaluador, `evidencia/TP-I3.md`).
- Pruebas: `tests/tp3-espacio.test.ts` (10) y `tests/e2e/tp3-espacio.spec.ts` (4, con la app abierta).

### TP-I5 — 2026-12-24
Criterios (para el evaluador), con un juego que tiene frentes en curso, uno sin empezar y uno sin nada por hacer, y otro que antes fue una app y todavía tiene sus hitos escritos:
- Nuevo proyecto explica que un juego se trabaja por frentes que avanzan a la vez, sin nombrar hitos.
- Un juego recién creado dice en Frentes «Todavía no hay frentes» y cómo aparecen, sin huecos ni errores, y no muestra avisos del framework.
- En Frentes de un juego no aparece ningún hito: ni en la cabecera, ni como tarjeta «Hitos», ni en el camino, aunque su `estado.md` todavía los tenga escritos.
- Los frentes de un juego se ven como en una app: la lista con lo que sigue en cada uno, «Por empezar», «Archivados» y el camino del elegido.
- El Núcleo aparece solo si hay preguntas o trabajo que no son de ningún frente, también cuando todavía no hay ningún frente.
- Un frente hecho que vuelve a tener algo por hacer dice «En curso», no «En uso».
- Pasar una app con hitos a Juego desde el menú de la tarjeta avisa que deja de mostrar los hitos y ofrece «Pedírselo a la IA», que deja el pedido citado sin mandarlo; al volver a App, los hitos reaparecen como estaban.
- Pasar un espacio a Juego, o un juego a Espacio, avisa sin decir que deja de mostrar ni que vuelve a tener hitos.
- En el celular, Frentes de un juego muestra los mismos frentes, sin hitos, y sin ninguno lo dice.
- Una app y una herramienta siguen mostrando sus hitos como antes.
- *(tu ojo)* Con los frentes solos se entiende cómo viene el juego.

Lo hecho:
- `conHitos` (`compartido/tipos-proyecto.ts`) dice que solo una app y una herramienta recorren hitos. El Mapa de un juego da sus frentes y nada en su lugar; el avance solo, su revisión y el control tampoco miran los hitos que hayan quedado escritos.
- El estado de un frente en palabras sale de un solo lugar para la PC y el celular (`estadoDeFrente`): en un juego, uno hecho con algo por hacer dice «En curso».
- El celular lo muestra sin actualizar su app.
- Un juego nace en `idea`, sin perfil, con sus plantillas (`plantillas/juego/`); `juego.md` y el `estado.md` de cada frente los escribe la IA con las suyas.
- El framework tiene su sección (`SKILL.md` › Un juego), que manda a las ocho entradas de Juegos de la Biblioteca; las referencias de los hitos ya no le hablan a un juego, y las novedades de hitos tampoco le tocan.
- Los hitos que un juego ya recorrió quedan al final de su `estado.md` y sus documentos no se borran.
- El evaluador encontró dos cosas, arregladas: en el celular, un juego sin frentes y con algo suelto mostraba solo el Núcleo, sin decir que no hay frentes (ahora lo dice el Núcleo); y si el tipo cambiaba en la ficha por fuera del menú, con Frentes abierto no se veía hasta volver a entrar.
- Pruebas: `tests/tp5-juego.test.ts` (9) y `tests/e2e/tp5-juego.spec.ts` (5, con la app abierta).

### TP-I4 — 2026-12-24
Criterios (para el evaluador), con una app con hitos y un frente en curso, un juego, un espacio con trabajos por hacer y una carpeta simple:
- La tarjeta de cada proyecto dice su nombre, su descripción, su estado y su tipo: «en desarrollo · app», «en desarrollo · juego», «en uso · espacio».
- Ninguna tarjeta nombra un hito, un frente, su paso, el Próximo paso ni «por hacer», tampoco en el texto que sale al pasar el mouse.
- Una carpeta simple (sin `docs/estado.md`) no dice ningún tipo.
- Siguen a la vista las preguntas por responder, los avisos del framework, «framework viejo» y la IA trabajando.
- Una tarjeta sin nada que señalar termina en la descripción, sin un renglón vacío debajo.
- En el celular, la fila de un proyecto dice su estado y su tipo, sin hito, frente ni «por hacer».
- Al entrar a la app, Frentes sigue mostrando el hito y los frentes.

Lo hecho:
- El estado y el tipo salen de un solo lugar (`compartido/estado-tarjeta.ts`) para la PC y el celular. Una app ahora dice «· app»; una carpeta simple, nada.
- El celular lo muestra sin actualizar su app: el texto se lo manda la PC.
- La IA que avanza sola sigue diciendo en qué trabaja (D-408).
- El evaluador encontró que una carpeta simple con un tipo escrito a mano en su ficha lo mostraba: arreglado.
- Sin novedad del framework: no les pide nada a los proyectos.

## Calidad (paso 8, 2026-12-02)
**Historias.** TP-H1 a TP-H4 tienen su prueba (`tests/tp1-tipos.test.ts`, `tests/e2e/tp1-tipos.spec.ts`) y lo del framework, la suya (`tests/tp2-framework.test.ts`); lo que solo se ve en tus proyectos lo probaste en Q-341 y Q-344.

**Casos raros.** `tests/tp1-tipos.test.ts` › los casos raros (paso 8) suma cinco: «Herramienta» o « Juego» escritos a mano (la tarjeta los lee bien y el control dice cómo se escriben), un tipo que no es texto o `null` (es una app; `null` no se marca y el menú lo limpia), una ficha con BOM del Bloc de notas, un Iridium viejo que reescribe la ficha sin conocer el tipo (lo conserva) y cambiar el tipo con la ficha rota (no la toca). **Encontrado y arreglado:** con «Herramienta» en mayúscula el control decía «el tipo no existe» mientras la tarjeta decía «herramienta»; ahora dice «el tipo se escribe `herramienta`, en minúscula y sin espacios».

**Accesibilidad.** Nuevo proyecto se usa entero con el teclado (Tab del nombre a la elección, las flechas cambian el tipo, Enter crea) y el grupo «Tipo» del menú, desde la tarjeta con Mayús+F10 y las flechas; cada opción dice si está elegida, el aviso es una región de estado y su botón se alcanza con el teclado. **Encontrado y arreglado:** en Nuevo proyecto el lector leía el nombre y la explicación pegados («Herramienta personal La usás solo vos…»); ahora el nombre es el del tipo y la explicación, su descripción (como ya pasaba en el menú). Con la ficha rota el menú no ofrece ni el estado ni el tipo; sin ficha, el grupo está deshabilitado y dice por qué. Lo comprueba `tests/e2e/tp1-tipos.spec.ts` › paso 8 (capturas `tools/salida/tp-calidad-nuevo.png` y `tp-calidad-menu.png`).

**Seguridad (P2).** Sin superficie nueva: el tipo solo se compara con la lista, nunca se usa como ruta ni comando.

**Verificado:** `pnpm test` (1217 pasan; una de la ventanita de actualizar falló una vez con la suite cargada y pasa sola), `pnpm typecheck`, `pnpm lint` y `pnpm e2e` entero (211 pasan; la de Skills › Framework se había quedado atrás con la novedad de TP-I2 y ahora toma la última novedad sola).

## Próximo paso
Nada pendiente: tu juego se entiende sin hitos y se puso al día sin perder nada (Q-578, 2026-12-24).
**Leer antes:** `juego.md` › Las pantallas; `evidencia/TP-I5.md`.
