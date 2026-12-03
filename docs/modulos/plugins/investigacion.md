# Investigación del módulo: Plugins

**Fecha:** 2026-12-03
**Base:** las preguntas abiertas de `definicion.md`; S-11 (`spikes/S-11-plugins/`, medido en esta PC); notas generales en `research/plugins-aislamiento.md`.

## Preguntas y respuestas
| Pregunta (de la definición) | Respuesta | Fuente | Estado |
|---|---|---|---|
| Cómo se aísla: un proceso por plugin, uno para todos, o comandos | Cada plugin con código corre en **una página escondida con el sandbox de Chromium**, una por plugin, con su propia sesión (sin red salvo lo que declara, sin `file://`) y un puente mínimo: lo único que ve es `$`, y cada pedido lo revisa el proceso principal contra su ficha. Un proceso de Node aparte separa las caídas pero **no le cierra nada** en la app armada (los fusibles de Iridium apagan el permiso de Node), y `vm` se escapa en una línea. Los comandos no son una forma de plugin: son lo que corren sus botones, con tu clic | S-11 | resuelta |
| Cuánto tarda en cargar cada forma | Página con sandbox, 134 ms hasta el primer pedido; proceso de Node, 80–115 ms; comando, 91 ms (node) a 1,25 s (PowerShell) por corrida. Unos 100 MB por plugin despierto (lo que muestra el Administrador de tareas). Uno colgado se frena en 6 ms | S-11 | resuelta |
| Cómo dibuja: piezas que Iridium dibuja, o una página aislada | **Piezas** que el plugin nombra y Iridium dibuja con el design system, revisadas antes de dibujar (una pieza mal formada no se dibuja y el panel dice cuál). La página aislada queda para el Should «Mostrar una página aislada», con lo de S-4 | Mods de Claude, S-4 | resuelta |
| Qué piezas necesita el primer plugin | Ocho, todas armadas con piezas que ya existen (`piezas.css`): ver abajo | `definicion.md` › Pruebas | resuelta |
| Qué se aprovecha de los mods de Claude | La carpeta con una ficha y un archivo de código; el código sin Node, que todo lo pide por `$`; las piezas revisadas antes de dibujar; un tiempo por pedido; la recarga entera al guardar, con los datos guardados que sobreviven; un control que lee la ficha y el código como los leerá Iridium | La guía de mods (2.1.332) | resuelta |
| Cómo se recuerda lo prendido sin que un `git pull` pase sin que lo veas | En los datos de Iridium de esta PC, cada plugin prendido guarda la **huella de lo que pidió** al prenderse (lo que puede tocar, sus botones con sus comandos, la red, la versión del contrato). Si el código cambia y lo que pide no, se recarga solo (el sandbox no lo deja hacer más). Si pide algo más, queda apagado con «Pide más: …» hasta otro **Prender** que muestra solo lo nuevo, como las extensiones del navegador | Chrome, S-11 | resuelta |

## Lo que se recomienda para el diseño técnico
1. **La carpeta:** `.iridium/plugins/<nombre>/` dentro del proyecto (en git), con `plugin.json` (la ficha) y `plugin.js` (el código, si tiene). Con punto, para no chocar con una carpeta `plugins/` que el proyecto ya tenga.
2. **La ficha:** nombre, ícono, contrato (`1`), qué puede leer (por defecto, el proyecto entero), sus botones (texto y comando, o abrir un archivo, una carpeta o una dirección), los archivos que mira para despertarse, y la red (las direcciones, si la usa). El control del framework la revisa con el mismo esquema (`zod`) que Iridium.
3. **El código** recibe `$`, que solo hace lo que dice la ficha: leer archivos del proyecto, mostrar el panel (piezas), avisar, guardar sus datos y recibir el resultado de sus botones. No lanza procesos: los botones los corre Iridium en la consola de adentro, como Scripts.
4. **Despierta cuando hace falta**, como las extensiones del navegador: con su proyecto abierto, cuando termina uno de sus botones o cuando cambia un archivo que mira (Iridium vigila por él con la vigía que ya está). Sin nada que hacer por un minuto, se duerme. Así, unos 100 MB solo mientras trabaja, y los avisos llegan con el proyecto cerrado.
5. **Un tiempo por pedido** (5 s para el panel). Pasado, se frena el plugin y cuenta como falla; tres seguidas lo apagan (lo de la definición). Los avisos tienen un tope por minuto, para que uno roto no inunde.
6. **Recarga:** el cambio en su carpeta (la vigía, como Diseño) cierra la página y la abre de nuevo; sus datos guardados siguen.
7. **Un plugin sin código** también sirve: una ficha con botones y nada más. Es lo más liviano y no despierta nada.

## Las piezas del primer plugin («Pruebas»)
| Pieza | Para qué | Se arma con |
|---|---|---|
| Título | El nombre del bloque | `.bloque-titulo` |
| Texto | Una línea suelta («Última corrida: 42 de 43») | texto de la base |
| Estado | Bien, falla, corriendo, sin datos | `.senal` / `.punto` |
| Número | Una cuenta destacada (fallan 1) | `.cuenta` |
| Lista | Filas con texto, detalle y estado (las pruebas que fallan) | `.filas` / `.fila` |
| Botón | Uno de los botones de la ficha, por su nombre | `.boton` |
| Hace | Cuándo pasó algo («hace 5 min»), que Iridium mantiene al día | el texto de fechas de Iridium |
| Bloque | Agrupa piezas, con su título | `.bloque` |

Sin color propio ni HTML: el plugin dice qué es cada cosa y Iridium elige cómo se ve.

## Recursos reutilizables
| Recurso | Qué resuelve | Licencia | Actividad | Uso decidido |
|---|---|---|---|---|
| Sandbox de Chromium en Electron (`sandbox: true`, `session.fromPartition`, `contextBridge`) | Encierro del código del plugin | MIT (Electron) | Electron 44, ya en Iridium | Se usa |
| `zod` | Revisar la ficha y las piezas | MIT | Ya en Iridium | Se usa |
| La vigía de Iridium (`infra/vigilancia.ts`) | Recarga y despertar por archivos | propio | — | Se usa, con un detector para `.iridium/plugins/` |
| La consola de adentro (Scripts, W-18) | Correr los botones con salida y Cancelar | propio | — | Se usa |
| `utilityProcess` | Proceso de Node aparte | MIT (Electron) | — | No para plugins (no cierra nada) |
| `vm` de Node / `isolated-vm` | Contexto separado dentro de un proceso | MIT / ISC | — | No: `vm` se escapa; `isolated-vm` es un módulo nativo más que armar por versión de Electron, y el sandbox de Chromium ya está |
| Mods de Claude Code | Referencia de diseño (carpeta, `$`, piezas, recarga) | de Anthropic | 2.1.332 | Solo referencia (no andan dentro de Iridium ni con Codex) |

## Spikes realizados
| ID | Pregunta | Resultado | Ubicación |
|---|---|---|---|
| S-11 | ¿Dónde corre el código de un plugin para que no vea nada fuera de su proyecto, no tumbe Iridium y se pueda frenar? ¿Cuánto tarda? | Solo la página escondida con el sandbox de Chromium cierra archivos, procesos y red en la app armada (134 ms, ~100 MB, se frena en 6 ms). El proceso de Node aparte no cierra nada con los fusibles de Iridium, y `vm` se escapa | `spikes/S-11-plugins/` |

## Impacto en la definición
- **Nada de lo prometido cambia.** «Corre aparte», «no puede leer fuera de su proyecto» y «la red, solo si su ficha lo dice» se cumplen con el sandbox; S-11 lo midió.
- **Se suma:** el plugin se despierta cuando hace falta y se duerme solo (para que diez plugins prendidos no ocupen 1 GB), y un plugin puede no tener código.
- **Se precisa:** la carpeta es `.iridium/plugins/<nombre>/`.
- **Para Q-383:** con la C («se prende solo el que escribió la IA en esta PC») Iridium tendría que saber de dónde vino cada plugin, y git no lo dice bien (un commit de esta PC y uno traído se ven iguales después de un `pull`). La A y la B no tienen ese problema. La huella de lo que pide sirve con la A y con la C.

## Riesgos aceptados
- **Unos 100 MB por plugin despierto.** Se mitiga despertándolo solo cuando hace falta; si molesta, el diseño técnico puede juntar los plugins de un proyecto en una sola página (pierde que uno colgado no frene a los otros del mismo proyecto).
- **El sandbox de Chromium protege de un error, no de alguien que lo quiera romper a propósito con una falla de Chromium.** Alcanza para P2: los plugins los escribe tu IA en tus proyectos (D-249). Si algún día hay plugins de otros, se vuelve a medir.
- **Los botones corren con tus permisos**, como Scripts. Lo que un botón corre se ve en la ficha al prenderlo y en la consola al correrlo; si cambia, se vuelve a pedir el «Prender».
