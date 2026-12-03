# Cómo aislar y dibujar código de extensiones en Electron

**Fecha:** 2026-12-03 · **Versiones:** Electron 44.11.6 (Node 24.22.3), Claude Code 2.1.332 · **Para:** frente Plugins (`modulos/plugins/investigacion.md`), y cualquier otro lugar donde Iridium corra código que no es suyo.
**Fuentes:** S-11 (`spikes/S-11-plugins/`, medido en esta PC); S-4 (`spikes/S-4-maquetas/`); la guía de mods de Claude Code (la skill `plugin-authoring` y su `reference.md`, diciembre de 2026); la documentación de Electron sobre `utilityProcess`, el sandbox de procesos y los fusibles (electronjs.org/docs: `api/utility-process`, `tutorial/sandbox`, `tutorial/fuses`); la del modelo de permisos de Node (nodejs.org/api/permissions.html).

## Dónde puede correr el código
| Forma | Aísla de Iridium (si se cae o se cuelga) | Le cierra archivos, procesos y red | Carga | Memoria | Notas |
|---|---|---|---|---|---|
| `utilityProcess` (proceso de Node de Electron) | Sí: `kill()` en 3 ms | **No.** `execArgv: --permission` se ignora; `NODE_OPTIONS` lo activa, pero el fusible `enableNodeOptionsEnvironmentVariable: false` lo apaga en la app armada | 80–115 ms | ~105 MB | Bueno para código **propio** que debe correr aparte (como hoy el motor), no para código de un proyecto |
| `vm` dentro de cualquier proceso | Corta bucles con `timeout` | **No:** se escapa con `this.constructor.constructor('return process')()` | ~0 | ~0 | Node lo dice: «no es un mecanismo de seguridad» |
| Node de la PC con `--permission` | Sí | Archivos y procesos sí; la red no (Node 24) | ~320 ms | — | Depende de que la PC tenga Node; Iridium no puede ser Node (`runAsNode: false`, D-076) |
| **Página escondida con `sandbox: true`**, sesión propia, puente mínimo | Sí: `forcefullyCrashRenderer()` en 6 ms | **Sí:** sin Node, la sesión corta la red y `file://`; solo ve lo que el puente le da | ~134 ms | ~105 MB | El sandbox de Chromium (el mismo que separa pestañas del navegador). Lo que puede hacer lo decide el proceso principal, pedido por pedido |
| Un comando (Iridium lo corre y lee su salida) | Sí | **No:** corre con tus permisos | 91 ms (node) a 1,25 s (PowerShell) | — | Es lo que ya hacen Scripts (W-18) y los botones: el que lo corre sos vos con un clic |

**Conclusión:** en Electron, el único encierro de verdad para código que no escribió Iridium es una página con el sandbox de Chromium: sin Node, con una sesión que filtra la red y con un puente (`contextBridge`) que expone solo funciones que el proceso principal revisa. Un proceso de Node aparte separa las caídas pero no cierra nada.

## Cómo lo hacen los mods de Claude Code
- **Carpeta:** `.claude-plugin/plugin.json` (nombre, versión, descripción, y `types` si guarda estado), `hooks/hooks.json` (qué módulo cargar) y `hooks/register.tsx` (el código).
- **Corre aparte y sin nada:** el módulo «no tiene DOM ni Node»; todo lo de afuera lo pide por `$` (archivos, procesos, reloj, red, avisos), y Claude Code decide qué contestar. Corren en un proceso aparte para los mods (el «hooks worker»); si se pierde, Claude Code lo levanta de nuevo.
- **Dibuja con piezas, no con HTML:** devuelve un árbol de piezas (`Box`, `Text`, `Button`…) que toma de la tabla de la superficie donde se dibuja (terminal, escritorio, VS Code, celular). Cada superficie dibuja a su manera. Un árbol que no cumple la forma se descarta solo, con una línea que dice por qué; lo demás sigue.
- **Fallas:** cada gancho tiene su tiempo; si tira error, se pasa de tiempo o contesta mal, se salta y la conversación sigue. Los que frenan algo eligen si, al fallar, frenan o dejan pasar.
- **Recarga:** al guardar un cambio se recarga entero; el estado guardado (`$.state`, `$.store`) sobrevive y las variables del módulo empiezan de cero. El estado tiene un contrato con tipos que se revisa (`claude plugin validate`).
- **Control:** `claude plugin validate` lee la ficha y el código como los va a leer Claude Code y lista lo que rechazaría; `claude plugin test` corre sus pruebas.

## Cómo dibujar lo de afuera
- **Piezas que nombra y la app dibuja** (los mods, y los «Block Kit» de Slack o las «Adaptive Cards» de Teams): se ve igual que la app, un cambio de diseño le llega solo, y la forma se puede revisar (Iridium ya usa `zod`). El costo es que solo puede mostrar lo que hay en la lista de piezas.
- **Una página aislada** (S-4: `iframe` con `sandbox` sin `allow-same-origin`, servido por un protocolo propio, o un `webview` sin Node): puede mostrar cualquier cosa (la web del proyecto corriendo), pero no se ve como Iridium y es más pesada.
