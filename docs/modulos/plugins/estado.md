# Estado del módulo: Plugins

**Tipo:** sección (el sistema de plugins de cada proyecto)
**Última actualización:** 2026-12-04
**Nivel de protección:** hereda P2 (con acceso completo como riesgo aceptado, D-262; código de terceros lo subiría)
**Toca:** `src/main/plugins/` · `src/main/app/plugins.ts` · `src/main/infra/plugins.ts` · `src/compartido/plugins.ts` · `src/main/core/control/plugins.ts` · `src/renderer/secciones/proyecto/plugins.ts` · `src/preload/plugin.ts` · `src/renderer/marco/ajustes/PluginsProyecto.tsx` · `src/renderer/secciones/proyecto/PanelPlugin.tsx` · `tests/plugins.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-373 A, D-249) | `propuesta.md` |
| 2. Definición | hecho (Q-383 C, D-262) | `definicion.md` |
| 3. Investigación | hecho (S-11, D-256) | `investigacion.md` |
| 4. UX | hecho (D-257; ajustada a la C de Q-383, D-262) | `ux.md` |
| 5. Diseño técnico | hecho (D-257; ajustado a la C de Q-383, D-262) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (sin piezas nuevas, `ux.md`) | — |
| 7. Construcción | en curso (PG-I1 hecha, espera Q-389; sigue PG-I2) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**PG-I1 hecha (2026-12-04, D-265), los plugins de botones; espera tu prueba, Q-389:** un plugin es una carpeta `.iridium/plugins/<nombre>/` con su ficha. Lo que la IA escribe en esta PC se prende solo: aparece el aviso «Alfa sumó el plugin Pruebas» (con **Apagar** y **Ver**) y una sección más en la barra del proyecto, después de Scripts, con sus botones; un botón corre en la consola de abajo, como Scripts. Lo que llega por git desde otra PC avisa «Beta tiene un plugin nuevo» y espera: **Ver** abre Ajustes › Este proyecto › Plugins con lo que agrega, qué corre cada botón, qué lee, a qué red sale y el acceso, y recién con **Prender** suma su sección. Si después llega un cambio que pide más (otro comando, un botón nuevo), vuelve a esperar y lo dice; si lo cambia la IA acá, sigue prendido. Apagado a mano sigue apagado. La IA de cada proyecto ya sabe escribirlos (`referencias/plugins.md` del framework) y el control revisa cada ficha al terminar su turno. Probado con repositorios de verdad (uno hecho acá, uno traído con `pull`, uno clonado, uno de una copia en paralelo) y con la app abierta (tres pruebas). Al mirarlo con capturas apareció que en Ajustes el nombre del plugin quedaba cortado y el cuadro se corría de costado: ya está arreglado (la lista va a todo el ancho). Sigue PG-I2, el código.
**Definición aprobada (2026-12-03, Q-383 C, D-262):** lo que se escribe en esta PC (la IA, vos o una copia de En paralelo) se prende solo, con un aviso que tiene **Apagar**; lo que llega por git desde otra PC espera tu «Prender». Iridium lo sabe mirando git: lo sin commitear o commiteado acá es de acá; lo traído con `pull` o `clone`, de afuera. Con tu nota sumaste tres cosas, ya en la definición, la UX y el diseño técnico: un plugin puede pedir **acceso completo** (su código corre PowerShell o cmd y lee y escribe en toda la PC, como la IA; riesgo aceptado), las filas de sus listas tienen **acciones** («Desinstalar», con confirmación si es peligrosa), y los plugins andan también en **carpetas simples** (tu ejemplo: una carpeta para ordenar la PC con un panel de las apps instaladas). Sigue PG-I1.
**UX y diseño técnico hechos (2026-12-03, `ux.md`, `diseno-tecnico.md`, D-257), escritos con la A de Q-383:** los plugins se ven y se prenden en Ajustes › Este proyecto › Plugins (Prender muestra antes qué agrega, sus botones con lo que corren, si avisa, qué lee y a qué red sale); cada prendido es una sección después de Scripts, con sus botones siempre arriba y lo último que mostró al instante. Los avisos son los de Iridium, sin Windows ni sonido (D-183), hasta 3 por minuto. Por dentro: la ficha `plugin.json` (contrato 1) y `plugin.js` con `$`; el anfitrión en `src/main/plugins/` (único que crea las páginas, hasta cuatro despiertas); lo aprobado es una huella en `plugins.json` de esta PC y un botón solo corre el comando aprobado. Dos iteraciones: PG-I1 (plugins de botones, sin código) y PG-I2 (el código y «Pruebas»). Si Q-383 sale B o C, cambia solo el paso 3 de «Encontrar y prender».
**Investigación hecha (2026-12-03, `investigacion.md`, S-11, D-256):** el código de un plugin corre en una página escondida con el encierro de Chromium (sin Node, sin red salvo la que declara, solo lo que Iridium le da), porque en la app armada un proceso de Node aparte no le cierra nada. Dibuja con piezas que Iridium arma con su diseño (ocho para el primer plugin). Se despierta cuando hace falta y se duerme solo (unos 100 MB despierto). Lo prendido se recuerda por PC con la huella de lo que pidió: si pide más, vuelve a pedir el «Prender». Vive en `.iridium/plugins/<nombre>/`. La definición sigue esperando Q-383.
**Definición escrita (2026-12-03, `definicion.md`), espera Q-383:** un plugin es una carpeta del proyecto (en git) con su ficha; su panel es una sección más en la barra del proyecto, sus botones corren en la consola de adentro y sus avisos son los de Iridium. Se prende y se apaga en Ajustes del proyecto › Plugins; corre aparte, sin ver otros proyectos ni los datos de Iridium; si falla dice qué pasó con **Pedir arreglo** (D-196) y, tres veces seguidas, se apaga solo. El contrato va con versión desde el primero. En Q-383 elegís si un plugin nuevo se prende solo o espera tu «Prender».
**Propuesta elegida (Q-373 A, D-249, 2026-12-03):** plugins propios de Iridium que muestran, hacen y avisan (un panel o una tarjeta en el proyecto, botones, avisos), con Claude y con Codex, escritos por la IA para cada proyecto; las reglas y vigilar a la IA, más adelante. Sigue la definición.
**Abierto el 2026-12-02 (D-234)** con T-95: plugins por proyecto, parecidos a los mods de Claude Desktop. La propuesta está escrita (2026-12-03, `propuesta.md`): lo que hacen los mods de Claude, cinco cosas que podría hacer un plugin (mostrar, hacer, avisar, darle contexto a la IA, vigilarla) con ejemplos por tipo de proyecto, y la recomendación de empezar por plugins propios de Iridium que muestran, hacen y avisan. Espera tu elección en Q-373.

## Ruta
- [x] Escribir la propuesta: qué hacen los mods de Claude Desktop y qué podría hacer un plugin en un proyecto, con ejemplos (T-95, mediano, sola)
- [x] Elegir qué puede hacer un plugin y dónde se ve (T-95, Q-373 A, D-249)
- [x] Definir el sistema: cargar, apagar y qué pasa si un plugin falla (T-95, `definicion.md`)
- [x] Aprobar la definición y si un plugin nuevo se prende solo (T-95, Q-383 C, D-262)
- [x] Investigar cómo se aíslan y cómo dibujan (T-95, `investigacion.md`, S-11, D-256)
- [x] La UX y el diseño técnico del sistema (T-95, `ux.md`, `diseno-tecnico.md`, D-257)
- [x] PG-I1: plugins de botones (la ficha y su control, el framework, de dónde vino cada plugin, Ajustes › Plugins con Prender y la huella, la sección) (T-95, grande, sola)
- [ ] PG-I2: el código de los plugins y «Pruebas» de ejemplo (el anfitrión con el sandbox, `$` con el acceso completo, las piezas con acciones, las carpetas simples, las fallas) (T-95, grande, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Componentes, Puntos de extensión y Seguridad: el anfitrión de plugins y el sistema | D-257 | sí |
| `05-arquitectura.md` | Seguridad y Puntos de extensión: el acceso completo, lo que se prende solo y las carpetas simples | D-262 | sí |
| `02-definicion.md` | Glosario: plugin, prender y apagar, contrato, acceso completo | D-262 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PG-I1 | Plugins de botones: la ficha y su control, el framework, de dónde vino cada plugin, Ajustes › Plugins con Prender, Apagar y la huella, los avisos de sumado, de nuevo y de pide más, la sección con los botones | hecha (D-265), espera Q-389 |
| PG-I2 | El código: el anfitrión con el sandbox, `$` con el acceso completo, las piezas con acciones por fila, las carpetas simples, despertar y dormir, las fallas y Pedir arreglo, la recarga, los avisos de un plugin y «Pruebas» | pendiente |

## Log de iteraciones
- **PG-I1 (2026-12-04, avance solo):** `compartido/plugins.ts` (la ficha, contrato 1, con zod; la huella; `pideMas`; `origenPlugin`; `decidir`, `prender` y `apagar`), `infra/plugins.ts` (las fichas, lo que dice git de cada carpeta y `plugins.json`), `app/plugins.ts` (encontrar, prender, apagar y el plan de un botón con la ficha aprobada), la vigía de `.iridium/plugins/`, los canales del puente, la sección `plugin:<carpeta>` en la barra y la vista, `PanelPlugin.tsx`, `PluginsProyecto.tsx` en Ajustes › Este proyecto, los avisos en `Avisos.tsx`, la regla `plugins` del control y «Los plugins» con `referencias/plugins.md` en el framework. Pruebas: `tests/plugins.test.ts` (24, con repositorios de verdad) y `tests/e2e/pg1-plugins.spec.ts` (3). Criterios de UX verificados con la app abierta: PG-H1 (las cinco casillas), PG-H3 (el botón en la consola, la falla la dice la fila) y PG-H6 (Apagar saca la sección al instante; Prender la trae). Lo de PG-H2, H4, H5 y H7 es de PG-I2. Fuera de lo pedido: nada.

## Próximo paso
PG-I2, el código de los plugins: el anfitrión en `src/main/plugins/` (la página escondida con el sandbox, su sesión y su protocolo, despertar y dormir, el tiempo por evento), `src/preload/plugin.ts` con `$` (y `correr` y `escribir` con el acceso completo), las piezas con su esquema y su dibujo en `PanelPlugin.tsx` (con las acciones por fila y la confirmación de las peligrosas), las fallas con el apagado solo y **Pedir arreglo**, la recarga, los avisos de un plugin, la guía para la IA de una carpeta simple y «Pruebas» como ejemplo, con las pruebas de seguridad de S-11 dentro de Iridium. Se construye sobre lo de PG-I1 (D-265).
**Leer antes:** `diseno-tecnico.md` (Para plugins, Despertar, pedir y dormir, Una acción de una fila, Fallas, Recargar, Seguridad), `investigacion.md` (Las piezas) y `ux.md` (El panel, Los avisos).
