# Estado del módulo: Plugins

**Tipo:** sección (el sistema de plugins de cada proyecto)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2 (código de terceros lo subiría: se ve en la propuesta)
**Toca:** `src/main/plugins/` · `src/main/app/plugins.ts` · `src/main/infra/plugins.ts` · `src/compartido/plugins.ts` · `src/preload/plugin.ts` · `src/renderer/marco/ajustes/PluginsProyecto.tsx` · `src/renderer/secciones/proyecto/PanelPlugin.tsx` · `tests/plugins.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-373 A, D-249) | `propuesta.md` |
| 2. Definición | en curso (escrita; espera Q-383) | `definicion.md` |
| 3. Investigación | hecho (S-11, D-256) | `investigacion.md` |
| 4. UX | hecho (D-257; con la A de Q-383) | `ux.md` |
| 5. Diseño técnico | hecho (D-257; con la A de Q-383) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (sin piezas nuevas, `ux.md`) | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**UX y diseño técnico hechos (2026-12-03, `ux.md`, `diseno-tecnico.md`, D-257), escritos con la A de Q-383:** los plugins se ven y se prenden en Ajustes › Este proyecto › Plugins (Prender muestra antes qué agrega, sus botones con lo que corren, si avisa, qué lee y a qué red sale); cada prendido es una sección después de Scripts, con sus botones siempre arriba y lo último que mostró al instante. Los avisos son los de Iridium, sin Windows ni sonido (D-183), hasta 3 por minuto. Por dentro: la ficha `plugin.json` (contrato 1) y `plugin.js` con `$`; el anfitrión en `src/main/plugins/` (único que crea las páginas, hasta cuatro despiertas); lo aprobado es una huella en `plugins.json` de esta PC y un botón solo corre el comando aprobado. Dos iteraciones: PG-I1 (plugins de botones, sin código) y PG-I2 (el código y «Pruebas»). Si Q-383 sale B o C, cambia solo el paso 3 de «Encontrar y prender».
**Investigación hecha (2026-12-03, `investigacion.md`, S-11, D-256):** el código de un plugin corre en una página escondida con el encierro de Chromium (sin Node, sin red salvo la que declara, solo lo que Iridium le da), porque en la app armada un proceso de Node aparte no le cierra nada. Dibuja con piezas que Iridium arma con su diseño (ocho para el primer plugin). Se despierta cuando hace falta y se duerme solo (unos 100 MB despierto). Lo prendido se recuerda por PC con la huella de lo que pidió: si pide más, vuelve a pedir el «Prender». Vive en `.iridium/plugins/<nombre>/`. La definición sigue esperando Q-383.
**Definición escrita (2026-12-03, `definicion.md`), espera Q-383:** un plugin es una carpeta del proyecto (en git) con su ficha; su panel es una sección más en la barra del proyecto, sus botones corren en la consola de adentro y sus avisos son los de Iridium. Se prende y se apaga en Ajustes del proyecto › Plugins; corre aparte, sin ver otros proyectos ni los datos de Iridium; si falla dice qué pasó con **Pedir arreglo** (D-196) y, tres veces seguidas, se apaga solo. El contrato va con versión desde el primero. En Q-383 elegís si un plugin nuevo se prende solo o espera tu «Prender».
**Propuesta elegida (Q-373 A, D-249, 2026-12-03):** plugins propios de Iridium que muestran, hacen y avisan (un panel o una tarjeta en el proyecto, botones, avisos), con Claude y con Codex, escritos por la IA para cada proyecto; las reglas y vigilar a la IA, más adelante. Sigue la definición.
**Abierto el 2026-12-02 (D-234)** con T-95: plugins por proyecto, parecidos a los mods de Claude Desktop. La propuesta está escrita (2026-12-03, `propuesta.md`): lo que hacen los mods de Claude, cinco cosas que podría hacer un plugin (mostrar, hacer, avisar, darle contexto a la IA, vigilarla) con ejemplos por tipo de proyecto, y la recomendación de empezar por plugins propios de Iridium que muestran, hacen y avisan. Espera tu elección en Q-373.

## Ruta
- [x] Escribir la propuesta: qué hacen los mods de Claude Desktop y qué podría hacer un plugin en un proyecto, con ejemplos (T-95, mediano, sola)
- [x] Elegir qué puede hacer un plugin y dónde se ve (T-95, Q-373 A, D-249)
- [x] Definir el sistema: cargar, apagar y qué pasa si un plugin falla (T-95, `definicion.md`)
- [ ] Aprobar la definición y si un plugin nuevo se prende solo (T-95, Q-383, chico)
- [x] Investigar cómo se aíslan y cómo dibujan (T-95, `investigacion.md`, S-11, D-256)
- [x] La UX y el diseño técnico del sistema (T-95, `ux.md`, `diseno-tecnico.md`, D-257)
- [ ] PG-I1: plugins de botones (la ficha y su control, el framework, Ajustes › Plugins con Prender y la huella, la sección) (T-95, grande)
- [ ] PG-I2: el código de los plugins y «Pruebas» de ejemplo (el anfitrión con el sandbox, `$`, las piezas, las fallas) (T-95, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Componentes, Puntos de extensión y Seguridad: el anfitrión de plugins y el sistema | D-257 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PG-I1 | Plugins de botones: la ficha y su control, el framework, Ajustes › Plugins con Prender, Apagar y la huella, los avisos de nuevo y de pide más, la sección con los botones | pendiente |
| PG-I2 | El código: el anfitrión con el sandbox, `$`, las piezas, despertar y dormir, las fallas y Pedir arreglo, la recarga, los avisos de un plugin y «Pruebas» | pendiente |

## Log de iteraciones

## Próximo paso
Con Q-383 respondida: registrar la decisión (aprobar la definición, el glosario con sus términos, y en la definición lo que suma la investigación: la carpeta, el despertar y los plugins sin código); si sale B o C, ajustar el paso 3 de «Encontrar y prender» del diseño técnico y el aviso de la UX. Después, PG-I1.
**Leer antes:** la respuesta de Q-383, `diseno-tecnico.md` y `ux.md`.
