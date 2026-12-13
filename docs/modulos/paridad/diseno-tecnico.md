# Diseño técnico del módulo: Paridad

**Fecha:** 2026-11-21
**Estado:** cerrado (las decisiones, en D-169)
**Base:** `definicion.md` (D-167), `ux.md` (D-168), el spike S-5 (`investigacion.md`, `research/comandos-y-adjuntos-del-motor.md`) y el código de hoy: la frontera (`src/main/motor/motor.ts`, `sdk.ts`: `sinMensajes`, `textoDeUsuario`, `BLOQUE_INTERNO`), la conversación (`src/main/app/conversacion.ts` › `seguir`, `mandar`, `entradaDe`; `core/sesiones.ts` › `mensajeParaLaIa`), lo escrito sin mandar (`infra/escritos.ts`, D-060), las citas del compositor (`compartido/citas.ts`, Q-182) y el compositor (`renderer/secciones/proyecto/Conversacion.tsx`). Un historial real de Claude Code confirmó cómo guarda un comando (`<command-name>/context</command-name>` y `<command-args>`), su respuesta (`<local-command-stdout>`) y una foto (bloque `image` en base64).
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`.

## Las decisiones de este paso
1. **El motor dice qué sabe hacer** con `capacidades()`, sin gastar: si tiene comandos, si recibe fotos (los tipos, el peso y el lado máximos) y la tabla de los comandos escondidos. Iridium muestra el + y la lista de «/» según eso (PA-6); el motor falso puede apagar cada cosa para las pruebas.
2. **La lista de comandos sale de `comandos(carpeta)`**: una sesión sin mensajes en la carpeta de la conversación (con los ajustes del usuario, del proyecto y el complemento de Iridium, como `abrir`), que devuelve todos con su nombre, otros nombres, qué se les escribe después, para qué sirven y de dónde salen. La app la guarda por carpeta mientras Iridium está abierta y la vuelve a pedir a los 10 minutos; una sesión abierta avisa si cambió (`commands_changed`) con un evento nuevo, `comandos`, y la ventana se pone al día sin cerrar la lista.
3. **Cuáles se esconden lo decide la frontera, por regla** (D-167): los de Claude Code (no los de skills ni complementos) que están en su tabla, cada uno con **qué pisa**: `modelo`, `esfuerzo`, `tono`, `conversacion`, `contexto`, `uso` o `terminal`. La tabla es fija dentro de `motor/` y se revisa al subir el SDK; también los nombra por sus otros nombres (`/cost` y `/stats` son `/usage`). La frontera no escribe la línea: la frase de cada uno («en Iridium, el modelo se elige abajo») y su botón son de Iridium (`compartido/comandos.ts`), porque nombran controles de Iridium. Así D-168 se cumple sin que el motor conozca la interfaz.
4. **Un comando escondido escrito a mano se frena en la ventana** con la tabla de `capacidades()`, que está siempre (aunque la lista no se haya podido leer). Y por las dudas en la app: `seguir` no manda un texto que empieza con un comando escondido.
5. **El mensaje que sale lleva texto y fotos** (`MensajeSaliente`). Lo de Iridium va dentro del texto con marcas propias, iguales para cualquier motor: el texto pegado en `<iridium-pegado lineas="340">…</iridium-pegado>` y los archivos en `<iridium-archivos>` con una ruta por renglón, antes de lo escrito. La IA ve dónde empieza y termina cada uno, y al leer el historial Iridium los reconoce sin adivinar (una ruta escrita a mano no se vuelve ficha). Las fotos van aparte: la frontera las pone como bloques de imagen antes del texto.
6. **Al leer el historial, la frontera deja pasar las marcas `iridium-*`** (hoy borra toda marca entre `<…>`, y con eso borraría el texto pegado) y traduce las de Claude Code: `<command-name>` y `<command-args>` vuelven a ser «/nombre lo escrito» en el mensaje del usuario, y `<local-command-stdout>` es un mensaje de la IA (PA-5). Las fotos del historial llegan como `fotos` del mensaje.
7. **Un comando va primero.** Con un comando, las citas y «Sobre la skill…» van después de él, como lo que se le escribe; y no se le suma el aviso de «te detuve» (`mensajeParaLaIa`), que queda para el próximo mensaje que no sea un comando. Un comando de Claude Code no lleva adjuntos (una línea lo dice); uno de una skill sí. Si la prueba real muestra que Claude Code no reconoce un comando con fotos en el mismo mensaje, la regla pasa a todos los comandos.
8. **Cada adjunto sin mandar es una ruta, salvo el texto pegado.** La foto elegida o arrastrada y el archivo, su ruta; la foto pegada se guarda en los datos de Iridium (`pegadas/`, un archivo por foto) y desde ahí es una ruta más. Lo escrito sin mandar (`escritos.json`) pasa a guardar texto y adjuntos (versión 2; la 1 se lee igual). Al abrir Iridium se borran las pegadas que ningún escrito nombra.
9. **La foto se lee y se achica en el proceso principal** (`infra/fotos.ts`), con `nativeImage` de Electron: sin dependencias nuevas. Una PNG o JPEG que pasa los límites del motor se achica (a JPEG si hace falta para el peso); una GIF o WebP no se puede achicar con `nativeImage` y, si pasa, la ficha dice por qué no va. Una que no es imagen válida, lo mismo. Las miniaturas (de 160 px) y la foto grande del visor llegan a la ventana como `data:` pedidas al puente: la ventana no lee el disco.
10. **Arrastrar da la ruta con `webUtils.getPathForFile`** desde el puente (Electron ya no pone `path` en el `File`); vale para carpetas. El selector es el de Windows (`showOpenDialog`, varios archivos).
11. **El texto largo pegado lo decide la ventana** (más de 40 líneas o 2.000 caracteres, `compartido/adjuntos.ts`), con `Ctrl+Z` que lo vuelve texto mientras no se escribió otra cosa.
12. **Los usados hace poco** (Should) son los cinco últimos comandos mandados, de todas las conversaciones, en `config.json` (`comandosRecientes`).

Descartado: mandar el texto pegado como un bloque de contenido aparte (lo mismo con una marca, y la marca se puede leer del historial igual con cualquier motor); copiar los archivos a los datos de Iridium (la IA los abre donde están, y así lo decidió la definición); guardar las fotos pegadas dentro de `escritos.json` (en base64 lo vuelve pesado y se reescribe a cada letra); `sharp` para achicar (una dependencia nativa más para el armado, por un Should); que la frontera arme la frase de cada escondido (tendría que saber cómo se llaman los botones de Iridium); y ofrecer `/clear` traduciéndolo a «Nueva» (D-168 lo descartó).

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| `Motor` y `SesionMotor` (con los cambios de abajo) | La lista de comandos, qué sabe hacer el motor y mandar el mensaje con fotos |
| `Conversaciones.seguir` y `entradaDe` (`app/conversacion.ts`) | Mandar el mensaje con sus adjuntos y mostrarlo, en vivo y al leer el historial |
| `ArchivoEscritos` (`infra/escritos.ts`) | Que los adjuntos sin mandar no se pierdan al cambiar de proyecto o cerrar |
| `Preferencias` (`config.json`) | Los comandos usados hace poco |
| El visor de Archivos y `shell` | Abrir el archivo de una ficha (en el proyecto, en Archivos; afuera, con Windows) |
| Las piezas del design system | El menú (PZ-8), el cuadro del visor, la ficha con ✕ del compositor, el aviso de una línea |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| Puente: `comandos(ruta)` y el evento `alCambiarComandos` | El compositor (la lista de «/») |
| Puente: `capacidadesMotor()` | El compositor (el +, la lista, los escondidos) |
| Puente: `elegirAdjuntos()`, `guardarPegada(bytes, medio)`, `miniatura(ruta)`, `fotoGrande(ruta)`, `abrirAdjunto(rutaProyecto, ruta)` | El compositor y los mensajes mandados |
| `PedidoSeguir.adjuntos` | Todo lo que manda un mensaje desde la conversación |
| `Entrada` `usuario` con `adjuntos` | La conversación (las fichas sin ✕ en el mensaje) |
| `compartido/adjuntos.ts`: `esPegadoLargo`, `mensajeConAdjuntos`, `leerAdjuntos` | La ventana y la app (la regla y la marca son de Iridium) |
| `compartido/comandos.ts`: `filtrarComandos`, `lineaDeEscondido` | El compositor |

### Para plugins
- Versión del contrato de plugins que usa: no aplica (es una sección del núcleo).
- Permisos que solicita: ninguno nuevo. Los archivos los elige el usuario; Iridium solo lee las fotos elegidas o pegadas.

## Estructura interna
| Pieza | Dónde | Qué hace |
|---|---|---|
| La frontera | `main/motor/motor.ts`, `sdk.ts` | `capacidades()`, `comandos(carpeta)`, el evento `comandos`, `enviar(MensajeSaliente)`, la tabla de escondidos y el historial con comandos, su respuesta, fotos y marcas `iridium-*` |
| El motor falso | `main/motor/motor.ts` | Una lista de comandos fija (con escondidos, otros nombres y uno de complemento), comandos y fotos que se pueden apagar, y la IA falsa que dice cuántas fotos vio y qué comando recibió |
| Las reglas | `compartido/adjuntos.ts`, `compartido/comandos.ts` | El umbral del texto pegado, las marcas al mandar y al leer, el filtro de la lista (empieza con, otro nombre, contiene), la frase de cada escondido y si un texto es un comando |
| Las fotos | `main/infra/fotos.ts` | Leer, validar, achicar y dar la miniatura y la foto grande; las pegadas en `pegadas/` y su limpieza |
| Lo escrito | `main/infra/escritos.ts` | Versión 2, con adjuntos |
| La conversación | `main/app/conversacion.ts` | Arma el `MensajeSaliente` (lee las fotos, pasa a archivo lo que el motor no recibe como foto, ordena el comando primero), cuida los escondidos y guarda los recientes; la lista de comandos por carpeta |
| El puente | `preload/`, `main/ipc/puente.ts`, `compartido/puente.ts` | Los pedidos y el evento de arriba, con Zod (hasta 20 adjuntos, la foto pegada hasta 20 MB) |
| El compositor | `renderer/secciones/proyecto/Conversacion.tsx` y piezas nuevas en `renderer/ui/` | El +, la lista de «/», las fichas, el borde de soltar, el visor y la línea del escondido |

## Datos
- **`enviar(texto, fotos)`** (frontera; en la construcción quedó así en vez de un `MensajeSaliente`, y los que llamaban con solo el texto no cambiaron): `fotos: FotoMotor[]`, con `FotoMotor = { medio: 'image/png' | 'image/jpeg' | 'image/gif' | 'image/webp'; datos: string }` (base64).
- **`MensajeMotor` `usuario`** suma `fotos?: FotoMotor[]`.
- **`ComandoMotor`**: `{ nombre, otrosNombres: string[], argumentos: string | null, descripcion: string, origen: 'motor' | 'skill' | 'complemento', complemento: string | null, escondido: Pisa | null }`, con `Pisa = 'modelo' | 'esfuerzo' | 'tono' | 'conversacion' | 'contexto' | 'uso' | 'terminal'`.
- **`CapacidadesMotor`**: `{ comandos: boolean; fotos: { medios: string[]; maxBytes: number; maxLado: number } | null; escondidos: Record<string, Pisa> }`. Hoy: comandos sí, fotos PNG/JPEG/GIF/WebP de hasta 5 MB y 8000 px (a confirmar con una captura real, `investigacion.md` › Riesgos).
- **`AdjuntoPedido`** (puente): `{ tipo: 'foto' | 'archivo'; ruta: string } | { tipo: 'pegado'; texto: string }`. `PedidoSeguir` suma `adjuntos?: AdjuntoPedido[]`.
- **`AdjuntoVista`** (en la `Entrada` del usuario): `{ tipo: 'foto'; src: string; nombre: string | null } | { tipo: 'archivo'; ruta: string } | { tipo: 'pegado'; lineas: number; texto: string }`. La foto del historial llega como `data:`: una conversación con muchas fotos pesa más al abrirla (aceptado).
- **`escritos.json` versión 2**: `{ version: 2, escritos: { [ruta]: { texto, adjuntos: AdjuntoPedido[] } } }`; la versión 1 (solo texto) se lee como texto sin adjuntos.
- **`config.json`** suma `comandosRecientes: string[]` (hasta cinco).
- **Datos del Centro** suman `pegadas/` (las fotos pegadas sin mandar).

Cambios al modelo general: en `05-arquitectura.md` (La interfaz `Motor` y Modelo de datos), con D-169.

## Procesos centrales
### Elegir un comando (PA-1)
1. Al escribir «/» al principio, la ventana pide `comandos(ruta)` (la primera vez, «Buscando los comandos…»). La app contesta de su memoria si la lista tiene menos de 10 minutos; si no, `motor.comandos(carpeta)`.
2. La ventana filtra con `filtrarComandos` (empieza con, por nombre u otro nombre; después, contiene), sin los escondidos; sin nada escrito, los recientes primero.
3. Elegido, queda «/nombre ». Al mandar, si el texto empieza con un escondido (por nombre u otro nombre), la ventana muestra `lineaDeEscondido` y no manda; la app hace el mismo control.
4. Mandado, la app ordena: el comando, después las citas y «Sobre la skill…», sin el aviso de «te detuve». Suma el nombre a `comandosRecientes`.
5. Si una sesión abierta avisa `commands_changed`, la frontera emite `comandos`; la app pone al día su memoria de esa carpeta y avisa a la ventana.

### Mandar con adjuntos (PA-2 a PA-4)
1. La ventana junta las fichas: rutas de fotos y archivos (del selector, de soltar o de `guardarPegada`) y textos pegados. Cada cambio se guarda en `escritos.json` con lo escrito.
2. `seguir(ruta, { texto, adjuntos })`: la app lee cada foto con `infra/fotos.ts` contra `capacidades().fotos` (achica si hace falta). Sin fotos en el motor, la foto pasa a archivo; la pegada no llega (la ventana ya la frenó).
3. Arma el texto con `mensajeConAdjuntos`: los pegados, los archivos y lo escrito (con sus citas). Muestra la `Entrada` con sus `AdjuntoVista` y manda el `MensajeSaliente`.
4. La frontera real: sin fotos, `content` es el texto, como hoy; con fotos, los bloques de imagen y después el texto. Si mandar falla antes de salir (sin sesión, F-5), el pedido entero vuelve al cuadro con sus fichas (`reintentar` pasa a ser el pedido).
5. Al mandar, la ventana borra lo escrito y sus fichas; la pegada queda en `pegadas/` hasta la limpieza del próximo arranque (la foto ya está en el historial de Claude).

### Leer una conversación (PA-5)
1. `mensajesDeHistorial`: antes de sacar las marcas internas, `<command-name>`/`<command-args>` se vuelven «/nombre args»; `<local-command-stdout>` (si no está vacío) es un mensaje de la IA (Claude Code lo guarda en una línea de sistema que `getSessionMessages` no devuelve: se lee del `.jsonl` y va después de su comando, PA-I1); las marcas `iridium-*` se dejan; los bloques de imagen pasan a `fotos`.
2. `entradaDe` usa `leerAdjuntos` para separar los pegados y los archivos del texto, y suma las fotos como `data:`.

## Seguridad
- **P2, sin superficie nueva hacia afuera:** las fotos y los archivos salen hacia Claude como hoy sale lo que el usuario escribe (`definicion.md` › Impacto en el perfil).
- **El puente valida todo** con Zod: hasta 20 adjuntos, rutas absolutas, la foto pegada hasta 20 MB y con un tipo de imagen. `miniatura` y `fotoGrande` solo leen archivos de imagen (por su contenido, no por el nombre).
- **Abrir un archivo de una ficha:** dentro del proyecto, en Archivos; afuera, con Windows, salvo los que se ejecutan (`.exe`, `.bat`, `.cmd`, `.ps1`, `.msi`, `.lnk`, `.vbs`, `.js`), que se muestran en su carpeta: un clic en una ficha nunca ejecuta un programa.
- **Las pegadas** viven en los datos de Iridium, fuera de los proyectos, y se borran solas.

## Pruebas
- **Lógica del módulo (Vitest):** el filtro y los escondidos por otro nombre; el umbral del pegado; las marcas ida y vuelta (`mensajeConAdjuntos` y `leerAdjuntos`, con una ruta escrita a mano que no se vuelve ficha y un pegado con HTML que no se borra); el historial con un comando, su respuesta y una foto (muestras sacadas de un `.jsonl` real, sin datos del usuario); la frontera real con el SDK simulado (`content` con imagen y texto); `escritos.json` 1 → 2; `infra/fotos.ts` con una PNG grande, una GIF grande y un archivo que no es imagen; el orden del comando con citas; la limpieza de `pegadas/`.
- **Con la app abierta (Playwright, motor falso):** «/» abre la lista y elegir no manda; un escondido escrito a mano muestra su línea; el + con Agregar y Comandos; pegar una imagen y un texto largo; mandar y ver las fichas en el mensaje y al reabrir desde ◔; el motor falso sin fotos y sin comandos (PA-6). Arrastrar desde el explorador no se puede automatizar: va a la prueba del usuario.
- **Prueba real a mano, con un modelo barato:** una captura de verdad (los límites de la foto), un comando con una foto (la decisión 7) y `commands_changed` con una skill nueva.
- **Que no rompa el resto:** la conversación sin adjuntos manda `content` como texto, igual que hoy; las suites de la conversación, Ideas y Skills siguen en verde.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `05-arquitectura.md` › La interfaz `Motor`: `enviar` con fotos, `capacidades`, `comandos` y el evento `comandos` | La frontera tiene que decir qué sabe hacer y llevar fotos (D-165) | D-169 (aplicado) |
| `05-arquitectura.md` › Modelo de datos: `escritos.json` con adjuntos, `comandosRecientes` en `config.json`, `pegadas/` en los datos | Lo escrito no se pierde, con sus adjuntos | D-169 (aplicado) |
| `06-ui.md` y `diseno/piezas.css`: la ficha de adjunto, el menú arriba del compositor y el borde de soltar | Piezas nuevas (`ux.md` › Piezas de UI nuevas) | paso 6 |

## Iteraciones
| ID | Objetivo | Qué entra |
|---|---|---|
| PA-I1 | Los comandos con «/» | `capacidades`, `comandos` y su evento; la lista; los escondidos y su línea; el comando primero; el comando y su respuesta al leer el historial; los recientes |
| PA-I2 | Archivos y fotos | El + y `Ctrl+U`, arrastrar, pegar una foto, las fichas y el visor; `enviar` con fotos; `infra/fotos.ts` (achicar); `escritos.json` 2 y `pegadas/`; las fichas en los mensajes y al reabrir; el motor sin fotos |
| PA-I3 | El texto largo pegado | La ficha «Texto pegado», `Ctrl+Z`, el visor de texto y la marca `iridium-pegado` ida y vuelta |

---

# Segunda parte: Capacidades (T-28)

**Fecha:** 2026-11-24
**Estado:** cerrado (las decisiones, en D-189)
**Base:** `definicion.md` y `ux.md` › Segunda parte (D-188, Q-285, Q-286), el spike S-8 (`spikes/S-8-capacidades/`, `research/capacidades-del-motor.md`) y el código de hoy: la frontera (`main/motor/sdk.ts`: `sinMensajes`, `abrir` con `settingSources` y `plugins`), Ajustes (`renderer/marco/Ajustes.tsx`, `ajustes/*.tsx`), las preferencias (`config.json`) y las consolas de adentro (T-116).

## Las decisiones de este paso
1. **El motor dice sus capacidades con su estado**, sin gastar: `capacidadesSesion()` abre una sesión sin mensajes (como `comandos`), con los ajustes del usuario y el complemento de Iridium, y devuelve los complementos (nombre, autor, de dónde salen, cuántas skills y conectores) y los conectores (nombre, de qué complemento o de claude.ai, estado: `conectado`, `falta-sesion`, `falla`). Sale de `mcpServerStatus()` y de los `plugin.json` de `.claude\plugins\synced` (la misma lectura que ya hace Skills). Se espera hasta que ningún conector esté «conectando», con un tope de 15 s.
2. **Apagar un conector es de Iridium, no de Claude Code.** S-8 mostró que `toggleMcpServer` queda guardado en la configuración de Claude Code de esa carpeta (`~/.claude.json`): apagaría el conector también en VS Code y habría que hacerlo carpeta por carpeta. En su lugar, Iridium guarda los apagados en `config.json` (`conectoresApagados: string[]`) y cada sesión los recibe como `managedSettings: { deniedMcpServers }`, que vale solo para esa sesión y no escribe nada (probado: el conector no aparece y `~/.claude.json` no cambia). La lista de Capacidades se pide sin esa negación, así se ven también los apagados.
3. **Conectar va por la consola de adentro** (T-116), con el Claude Code que trae Iridium: `claude mcp login "<conector>"` en una pestaña «Conectar plugin:design:figma», que abre el navegador y espera la vuelta. Al terminar, Capacidades vuelve a pedir el estado. Sirve igual para los de claude.ai (Gmail, Drive…). *Cambiado en la construcción (D-190):* era `claude "/mcp"` y, para los de claude.ai, su página; probado en PA-I4, `claude` en la consola mostraba antes la bienvenida (elegir colores, las notas de seguridad) y si confiar en la carpeta, y la página de claude.ai dice «conectado» a un conector que las sesiones del SDK ven sin sesión (el inicio lleva `product_surface=sdk-ts`).
4. **El navegador es una opción de la sesión:** con el interruptor prendido, `abrir` suma `extraArgs: { chrome: null }` (Claude in Chrome); Claude Code encuentra solo el navegador con la extensión (Brave en esta PC). Para la fila «Brave, con la extensión «Claude»», Iridium busca la extensión (`fcoeoabgfenejglbffodgkkbkcdhcgfn`) en las carpetas de perfiles de Chrome, Brave y Edge; sin encontrarla, el aviso de la UX.
5. **La PC es Windows-MCP como conector de Iridium** (Q-285, A): con el interruptor prendido, `abrir` suma `mcpServers: { pc: { type: 'stdio', command: <windows-mcp.exe>, args: ['serve', '--exclude-tools', 'PowerShell,FileSystem,Registry'], env: { ANONYMIZED_TELEMETRY: 'false' } } }`. No se registra en Claude Code: solo lo tienen las sesiones de Iridium con el interruptor prendido. Se sacan PowerShell, archivos y registro porque Claude Code ya los tiene (y son lo que más daño hace por error); su aviso de uso a PostHog, apagado, como pide «todo local».
6. **Instalar Windows-MCP lo guía Iridium**, una vez: si no está `%USERPROFILE%\.local\bin\windows-mcp.exe`, la fila dice «Falta instalarlo» con **Instalar**, que corre en la consola de adentro `winget install --id astral-sh.uv -e` (si falta uv) y `uv tool install windows-mcp` (uv baja el Python que pide, 3.14, sin tocar el de la PC). Se instala como herramienta y no con `uvx` porque el primer arranque con `uvx` pasa los 30 s que espera Claude Code. Al terminar, la fila se pone al día. *Precisado en la construcción (PA-I6):* uv y Windows-MCP van en dos consolas, una detrás de la otra, porque uv recién instalado con winget no está en el PATH de Iridium: entre las dos, Iridium lo busca también en las carpetas de winget. winget va con `--accept-source-agreements --accept-package-agreements` (sin eso, la primera vez pregunta en inglés). Sin instalar, el interruptor no se prende (la maqueta); recién instalado, queda prendido.
7. **Todo vale para las sesiones nuevas.** Una conversación abierta sigue como estaba; la línea de abajo de Capacidades lo dice. Las sesiones de fondo (el avance solo, el arranque) usan lo mismo que las otras.

Descartado: `toggleMcpServer` (queda en la configuración de Claude Code, decisión 2); registrar Windows-MCP con `claude mcp add` (lo tendrían también VS Code y la terminal, siempre prendido); un navegador con Playwright (Q-282); correr Windows-MCP con `uvx` en cada sesión (tarda en arrancar, decisión 6).

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| `Motor` (con `capacidadesSesion` y las opciones nuevas de `abrir`) | La lista con su estado y las sesiones con el navegador, la PC y los apagados |
| `Preferencias` (`config.json`) | Los interruptores y los conectores apagados |
| Las consolas de adentro (T-116) | Conectar e Instalar |
| `shell.openExternal` | Conectar un conector de claude.ai y «Cómo instalarla» |
| Las piezas del design system | Ajuste, Fila, Señal e Interruptor (sin piezas nuevas, `ux.md`) |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| Puente: `capacidades()` (la lista con su estado, el navegador y la PC encontrados) | Ajustes › Capacidades |
| Puente: `capacidadesSesion()` (la lista con su estado y lo apagado; null si el motor no la dice) | Ajustes › Capacidades |
| Las preferencias (`capacidades` en `Preferencias`): los interruptores y los apagados se guardan como cualquier ajuste, sin un canal propio (D-190) | Ajustes › Capacidades |
| Puente: `conectar(nombre)` e `instalarPc()` (abren su consola; `conectar`, solo un nombre de la última lista) | Ajustes › Capacidades |

## Estructura interna
| Pieza | Dónde | Qué hace |
|---|---|---|
| La frontera | `main/motor/motor.ts`, `sdk.ts` | `capacidadesSesion()`; `abrir` con `navegador`, `pc` y `apagados` |
| El motor falso | `main/motor/motor.ts` | Dos complementos y cuatro conectores con los cuatro estados; `IRIDIUM_FALSO_CAPACIDADES=no` (la sección no aparece) |
| Las reglas | `compartido/capacidades.ts` | El estado en palabras, el orden (los que fallan primero), qué botón lleva cada fila, si un conector es de claude.ai |
| Buscar en la PC | `main/infra/capacidades.ts` | La extensión en los perfiles de Chrome, Brave y Edge; `windows-mcp.exe` y uv |
| La app | `main/app/capacidades.ts` | Junta todo, guarda los cambios en `config.json` y arma los comandos de Conectar e Instalar |
| La ventana | `renderer/marco/ajustes/Capacidades.tsx` | La sección, con las siluetas mientras carga |

## Datos
- **`CapacidadesSesion`** (frontera, `compartido/capacidades.ts`): `{ complementos: { nombre, autor, origen: 'cuenta' | 'iridium', skills: number, conectores: number }[]; conectores: { nombre, estado: 'conectado' | 'falta-sesion' | 'falla' | 'sin-configurar' | 'apagado-afuera' }[] }`. De qué complemento sale un conector se lee de su nombre (`plugin:design:figma`). `sin-configurar` es uno que el complemento trae sin dirección (Gmail y Calendar de engineering y design: «No URL configured»), que no es una falla ni tiene nada que conectar; `apagado-afuera`, uno apagado en la configuración de Claude Code (D-190).
- **`abrir`** suma `navegador?: boolean`, `pc?: { ejecutable: string } | null` y `apagados?: string[]`.
- **`config.json`** suma `capacidades: { navegador: boolean; pc: boolean; conectoresApagados: string[] }` (de entrada, todo apagado y la lista vacía).

## Procesos centrales
### Ver (PA-7)
1. Al abrir la sección, la ventana pide `capacidades()`. La app pregunta al motor (sin la negación) y busca en la PC la extensión y `windows-mcp.exe`; marca como «apagado» los de `conectoresApagados`.
2. La ventana ordena con `compartido/capacidades.ts` y muestra; si pasan 15 s, el error con Reintentar.

### Conectar (PA-8)
1. `conectar(nombre)` abre una consola «Conectar <nombre>» con `claude mcp login "<nombre>"` del Claude Code de Iridium (D-190), para un conector de un complemento y para uno de claude.ai.
2. Al terminar la consola, la sección vuelve a pedir la lista.

### Abrir una sesión (todas)
`abrir` lee `capacidades` de `config.json`: con el navegador, `extraArgs: { chrome: null }`; con la PC y el ejecutable encontrado, `mcpServers.pc`; siempre, `managedSettings.deniedMcpServers` con los apagados.

## Seguridad
- **P2.** El navegador y la PC van **apagados de entrada** y valen solo para las sesiones de Iridium. La extensión de Claude pide permiso por sitio; Windows-MCP no pide nada: por eso el interruptor, y se le sacan PowerShell, archivos y registro.
- **Contenido de terceros:** lo que la IA lee de una página o de una ventana puede traer instrucciones. El modo de permisos de Iridium no cambia: el interruptor es el límite, y la línea de la UX lo dice.
- **Instalar** corre solo los dos comandos fijos de la decisión 6, con su texto visible en la consola; nada que llegue de la ventana se pasa como comando (el puente acepta solo el nombre de un conector de la lista).
- **Sin datos afuera de más:** el aviso de uso de Windows-MCP, apagado.

## Pruebas
- **Lógica (Vitest):** las reglas de `compartido/capacidades.ts`; la frontera con el SDK simulado: `abrir` con y sin navegador, con la PC y con apagados (las opciones que llegan a `query`); `capacidadesSesion` de un `mcpServerStatus` de muestra (con uno «conectando» que pasa a «falta-sesion»); buscar la extensión y `windows-mcp.exe` en carpetas de muestra; los cambios en `config.json`.
- **Con la app abierta (Playwright, motor falso):** la sección con los cuatro estados, apagar uno (queda apagado al volver), Conectar abre la consola, los interruptores; sin capacidades, la sección no aparece.
- **Real, sin gastar:** `spikes/S-8-capacidades/mirar.ts` con los apagados (no aparecen).
- **Real, gastando poco (a mano, con Haiku):** una sesión con el navegador que abre una página en Brave; una con la PC que saca una captura. Y el usuario, en su prueba.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `05-arquitectura.md` › La interfaz `Motor`: `capacidadesSesion` y las opciones de `abrir` (navegador, PC, apagados) | La frontera dice qué tiene la IA y lo prende por sesión | D-189 (aplicado) |
| `05-arquitectura.md` › Modelo de datos: `capacidades` en `config.json` | Los interruptores y los apagados | D-189 (aplicado) |
| `04-ux.md` › W-17 — Ajustes: la sección Capacidades | Una sección nueva de Ajustes | Q-286 (aplicado) |

## Iteraciones
| ID | Objetivo | Qué entra |
|---|---|---|
| PA-I4 | Ver y apagar | `capacidadesSesion`, la sección con complementos y conectores, apagar con `deniedMcpServers`, Conectar en la consola (y la prueba de `/mcp`); con Q-287, la última lista guardada en `capacidades.json` se ve al abrir mientras llega la nueva |
| PA-I5 | El navegador | El interruptor, `--chrome` en `abrir`, buscar la extensión y su aviso; prueba real con Brave |
| PA-I6 | La PC | El interruptor, Instalar en la consola, `mcpServers.pc` en `abrir`; prueba real con una captura |

## Los subagentes (T-156, D-247)
- **Las reglas** (`compartido/agentes.ts`): `AgenteTrabajo` (id de la herramienta, tipo, estado, pasos, usos, tokens, duración), la línea en palabras (`lineaDeAgente`), el tipo (`nombreDeAgente`) y el tope de 200 pasos (`sumarPasos`, que cuenta los de antes en `pasosOcultos`).
- **La frontera** (`motor/sdk.ts`): `mensajesDeIa` pone el subagente en la herramienta `Agent` (o `Task`); `AgentesEnVivo` lo sigue en la sesión con los mensajes que traen `parent_tool_use_id` (sus pasos), `task_started` (une la tarea con la herramienta), `task_progress` y `task_notification` (gasto y fin), `task_updated` y el resultado de la herramienta (`tool_use_result`; `async_launched` es uno de fondo que sigue). Cada cambio sale como el evento `agente`, entero. Al detenerse el turno, los que no siguen de fondo quedan detenidos; al cerrarse la sesión, todos. Al leer una conversación, `agentesDeJsonl` toma el `toolUseResult` del `.jsonl` (con el `agentId`) y `getSubagentMessages` lo que hizo.
- **La app** (`app/conversacion.ts`): el evento `agente` reemplaza la entrada de esa herramienta (`reemplazar`), que la ventana junta por su id.
- **La ventana** (`Conversacion.tsx` › `Agente`, `estilos/conversacion.css` › `.agente-ia`): un bloque aparte del grupo de herramientas, con los tokens del sistema.
- **El motor falso:** un mensaje con «subagente» lanza uno de tipo Explore que da dos pasos y termina.
- **Pruebas:** `tests/pa-subagentes.test.ts` (las reglas, el seguidor con mensajes como los del SDK, lo guardado y la app con el motor falso) y `tests/e2e/pa-subagentes.spec.ts` (el bloque mientras trabaja y al terminar, desplegado).

# Mensajes en cola (T-138)

**Dónde vive:** en la ventana (`renderer/cola.ts` y el estado `cola` de `renderer/estado.ts`), por carpeta de conversación, sin tocar el proceso principal ni el puente. Así cada mensaje sale por el mismo `seguir` de siempre, con todo lo que hace antes (ponerse al día con GitHub, traer lo del proyecto a una copia en paralelo, hacer suya la copia del avance solo).

**Cuándo sale:** `aplicarCambio` mira la ficha antes y después de cada cambio de la conversación (`finDeTurno`): estaba `trabajando` y dejó de estarlo. El control corre con la ficha todavía trabajando, así que la cola espera su corrección. Si terminó bien, se manda cada mensaje en orden con `seguir` (el primero abre el turno; los demás se suman a él, porque `seguir` resuelve apenas se mandó). Si la detuvo (el aviso `detenida` en el mismo cambio) o falló (ficha `error`), queda con `sinMandar` y no sale sola. Si un `seguir` falla, ese y los que siguen vuelven a la cola como `error`.

**Poner en cola, una opción (T-198, D-288):** `config.json` › `conIaTrabajando` (`ahora`, de entrada, o `cola`) dice qué pasa sin tocar la casilla; la casilla es un estado de la conversación (`otraForma`) que invierte eso para el mensaje que se escribe y vuelve a falso al mandar, al terminar el turno o al cambiar de proyecto. Lo que sale en el momento va por el `seguir` de siempre: con Claude entra en el turno por la entrada en vivo del SDK; con Codex, con `turn/steer`. La cola no sabe de qué IA es.

**Lo que no hace:** no se guarda en disco (se pierde al cerrar Iridium) y no cambia lo que manda otra sección, el avance solo o el arranque, que siguen sumándose al turno como antes.

**Pruebas:** `tests/t138-cola.test.ts` (cuándo termina un turno, con qué sale, qué vuelve al cuadro) y `tests/e2e/t138-cola.spec.ts` (en cola y sale solo al terminar, la ✕, Mandar ahora, Editar y Detener; capturas `test-results/t138-*.png`). La casilla y el ajuste, en `tests/e2e/t198-poner-en-cola.spec.ts`, con Claude y con Codex falsos (capturas `test-results/t198-*.png`).

# Una IA por vez usa la PC (T-166, D-279)

**Dónde vive el turno:** en el proceso de Iridium (`main/app/turno-pc.ts` › `TurnoPc`), uno solo para todas las conversaciones: las de los proyectos, las de las copias en paralelo y las del avance solo corren todas ahí. Quién la tiene es una sesión (no una carpeta), así dos sesiones de la misma carpeta tampoco la usan a la vez.

**Cómo se pide:** con la PC prendida, `abrir` suma un hook `PreToolUse` solo para las herramientas de `pc` (`sdk.ts` › `turnoPcDeSesion`, matcher `^mcp__pc__`). Antes de cada una, el hook pide el turno: si es suya o está libre, sigue en el acto; si la tiene otra, la herramienta espera en la fila (en orden de llegada) y corre cuando le toca. Nada más cambia para la IA: no ve la espera, solo que la herramienta tardó.

**Cuándo se suelta:** al terminar el turno (el `result` de Claude Code), al detenerla, al cerrarse la sesión, o tras 90 s sin usar la PC aunque siga trabajando (`SUELTA_PC_MS`): escribir código o correr las pruebas no deja a la otra esperando un turno entero; si la vuelve a necesitar, la pide de nuevo. Detenerla mientras espera la saca de la fila.

**Si espera de más:** a los 20 min (`ESPERA_PC_MAX_MS`) el hook niega la herramienta y la IA lee que la tiene otra conversación de Iridium (con su nombre) y que siga con otra cosa o termine dejándolo anotado. El hook lleva `onFailure: 'block'` y un tiempo de 21 min: si igual se corta, Claude Code no corre la herramienta (no la usa a la vez que la otra). Probado con el real: la sesión abre con el hook (`tools/probar-pc.ts --turno`) y, con otra que tenía la PC 30 s, la captura de Haiku esperó y siguió sola al soltarla.

**Se ve quién la tiene:** el turno avisa cada cambio a la ventana (`pc:turno-cambio`; al abrir, `pc:turno`) con la carpeta de quien la tiene y de las que esperan, y de qué proyecto y frente es cada copia (`Paralelo.deQuien`). La ventana pone el nombre de la lista (`renderer/turno-pc.ts`): «Alfa» o «Alfa · paridad».
- En la conversación que espera, el grupo en marcha dice «Esperando la PC: la tiene Alfa» con el reloj quieto, en vez de «Usando la PC» (`Conversacion.tsx` › `EnMarcha`, que sabe su carpeta por `RutaConversacion`).
- En Ajustes › Capacidades, la fila «Usar la PC» dice «La está usando Alfa · espera Beta» mientras alguien la tiene.

**Lo que no cubre:** un Claude Code o un Codex abiertos fuera de Iridium (la terminal, VS Code, la app de Codex): no tienen la PC de Iridium. Codex, desde T-234, sí (abajo).

**Pruebas:** `tests/t166-turno-pc.test.ts` (la fila, soltar por turno, por rato y al detenerse, esperar de más, las copias, los textos, el hook y dos conversaciones con el motor falso) y `tests/e2e/t166-turno-pc.spec.ts` (Alfa usa la PC, Beta espera y lo dice, Capacidades dice quién la tiene, y Beta termina sola; capturas `test-results/t166-*.png`). El motor falso, con la PC y «usar la pc» en el mensaje, saca una captura y hace clic pidiendo el turno como el real.

## Con Codex (T-234)

**Cómo usa la PC Codex:** no con Windows-MCP sino con su complemento `computer-use`: la IA escribe JavaScript en su consola (`node_repl`; `cua_repl` en el complemento nuevo) con la librería `sky` (`sky.click`, `sky.type`…). La misma consola sirve para el navegador, que no usa `sky`.

**Cómo se pide el turno** (spike S-14, `spikes/S-14-turno-pc-codex/`): Codex tiene hooks como Claude. Con «Usar la PC» prendido y el conector de Iridium, `abrir` suma a la configuración de esa conversación (`config.hooks` de `thread/start` y `thread/resume`, sin tocar la de Codex) un `PreToolUse` para `^mcp__(node_repl|cua_repl)__js$` (`codex.ts` › `hooksTurnoPc`). El hook es un comando: el `curl.exe` de Windows manda lo que recibe de Codex (el hilo, la herramienta y su código) a `/turno-pc` del servidor del conector, con la llave del proyecto, y espera la respuesta (`infra/mcp-iridium.ts`). Iridium (`app/turno-pc.ts` › `atenderHookCodex`) contesta en el acto si el código no usa `sky`; si lo usa, pide el turno con el hilo como sesión (`codex:<hilo>`) y responde cuando la tiene (204: sigue) o con la misma negativa que lee Claude (`decisionTurnoPc`). Si Codex corta el hook (la detuviste), la conexión se cierra y deja la fila.
- Codex corre un hook puesto por la conversación solo si es «de confianza»: su huella va en `hooks.state`. La calcula Codex, así que se aprende una vez por conexión abriendo una conversación efímera sin turno ni gasto (`conConfianza`); si no se puede, la conversación va sin el hook, como antes.
- Codex corre el comando con PowerShell: el programa va sin comillas al principio y `"@-"` entre comillas. `onFailure: 'block'`: si Iridium no contesta, la herramienta no corre.
- Suelta la PC al terminar cada turno y al detenerla; si no, a los 90 s sin usarla, como Claude.

**Se ve igual:** Codex anuncia la herramienta recién cuando el hook la deja seguir, así que mientras espera la conversación no tiene un grupo de la PC en marcha. Estar en la fila ya es esperar la PC: la línea «Trabajando» (y el grupo en marcha) dice «Esperando la PC: la tiene Alfa» con el reloj. La línea en vivo de Codex dice «Usando la PC» cuando el código usa `sky`.

**Probado:** con el Codex real (`spikes/S-14-turno-pc-codex/cadena.test.ts`, un turno chico con gpt-5.6-luna): el hook de Iridium con su huella, el curl y el servidor; otra conversación tenía la PC 15 s y la herramienta de Codex esperó hasta que la soltó; con Iridium sin contestar, Codex no la corrió. Como la consola de la PC de Codex no arranca en esta PC desde Iridium (T-264), la «PC» de esa prueba fue otra herramienta. Desde T-264 arranca, y con la PC de verdad la consola de Codex también esperó su turno (`spikes/S-15-pc-codex/cadena.test.ts`); la consola del complemento de la PC (`cua_repl`) cuenta siempre como la PC. Pruebas: `tests/t234-turno-pc-codex.test.ts` (qué es la PC, lo que contesta Iridium, el servidor, el comando con el curl de Windows en PowerShell, la huella y la conversación de Codex simulada) y `tests/e2e/t166-turno-pc.spec.ts` › con Codex (captura `test-results/t234-codex-esperando.png`).

# Leer otra conversación mientras la IA trabaja (T-256, R-200)
- **Por qué hacía falta algo aparte:** elegir una conversación (`elegirConversacion`) cambia la de la carpeta y cierra su sesión, por eso mientras trabaja no se dejaba. Leer no puede tocar esa sesión.
- **La frontera:** `Conversaciones.leer(ruta, id)` (canal `conversacion:leer`, `leerConversacion` en el puente) busca la conversación en las del proyecto o en las de sus copias terminadas (PA-9), lee su historial con `motor.mensajes` y la devuelve como `ConversacionLeida` (id, título, fecha, todas sus entradas y, si fue de una copia, su frente). No pasa por la fila del proyecto, no abre sesión ni lee el contexto, y no cambia nada del proyecto; los enlaces de sus mensajes salen con los del proyecto. Una que no está, `null`.
- **La ventana:** la que se lee vive solo en el estado del chat (`leyendo`), no en el de la app: cambiar de carpeta la olvida. `HiloLeido` la dibuja con los mismos turnos que el hilo, de a 150; el compositor queda escondido (no se desmonta: lo escrito sigue ahí) y en su lugar va el recuadro. **Seguir esta** es `elegirConversacion`, recién cuando la IA terminó.
- **Pruebas:** `app-mapa-archivos.test.ts` › «mientras la IA trabaja, otra se lee sin cambiar la que trabaja» y `e2e/t256-leer-otra.spec.ts`.
