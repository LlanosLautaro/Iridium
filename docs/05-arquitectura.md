# Arquitectura técnica

**Fecha:** 2026-10-23
**Nivel de protección:** P2 — personal conectado

> Stack elegido por el usuario: Electron + TypeScript + React (Q-38, D-028). Arquitectura aprobada (Q-39).

## Requisitos no funcionales
Salen de `02-definicion.md` › Lo que la base tiene que dar y › Restricciones, `perfil-proyecto.md` y `04-ux.md` › Para el hito 5.

- **Plataforma:** app de escritorio en Windows; la tecnología no cierra una versión para Linux (Q-30).
- **Motor:** Claude Code por el Agent SDK, con la suscripción, aislado en una sola pieza (D-007). El SDK oficial es de TypeScript (y Python); lo probado en S-1 y S-2 es el de TypeScript.
- **Varias sesiones a la vez,** una por proyecto, que siguen aunque el proyecto no esté a la vista (D-015, D-020). No deben trabar la PC.
- **Cambiar de proyecto o de sección no recarga nada** (D-020): cada proyecto abierto guarda su vista en memoria.
- **Se entera sola** de que un archivo cambió (B-3): la IA escribe `estado.md` y la app lo muestra sin recargar.
- **Datos:** unas decenas de proyectos, cada uno con decenas de documentos; conversaciones de hasta miles de mensajes (se cargan por partes, W-3 › Extremos). Nada pesado de procesar.
- **Offline:** todo lo que lee archivos funciona sin internet; la conversación necesita conexión.
- **Comparte archivos con el Gestor** (`.proyecto.json`, `estado.md`, `respuestas/`) sin cambiar su formato (D-017), y lleva su código de lectura (`research/codigo-gestor.md`).
- **Sin gastar uso al mirar:** abrir la app, un proyecto o Pendientes no manda mensajes al modelo (D-020, D-023).
- **Arranque:** la ventana aparece en menos de 2 segundos con la lista de proyectos; el uso y las conversaciones llegan después.

## Stack
| Pieza | Elección (D-028) | Alternativas consideradas | Motivo |
|---|---|---|---|
| Aplicación de escritorio | **Electron** 44 | Tauri; app web local en el navegador | Ver «Opciones de stack» abajo |
| Lenguaje | TypeScript en todas las piezas | Python (el SDK también existe) | El SDK probado, el código del Gestor y otras apps están en TypeScript (D-026) |
| Interfaz | React 19 + Vite (con `electron-vite`) | Svelte, Vue | La del Gestor, otras apps; la IA la conoce a fondo |
| Estado de la interfaz | Zustand | Redux, contexto de React | Liviano; guarda la vista de cada proyecto abierto sin recargar (D-020). Ya se usa en otra app |
| Motor de IA | `@anthropic-ai/claude-agent-sdk`, versión fija | — (D-006, D-007) | Se actualiza a propósito, no solo (`03-investigacion.md` › Versiones soportadas) |
| Markdown | `markdown-it` (como el Gestor) | — | Ya probado y seguro, sin HTML crudo |
| Leer el dibujo de una mascota (frente Mascotas) | `@xmldom/xmldom` 0.8, versión fija (MIT) | Una lectura propia por lista de lo prohibido | Repasa por lista de lo permitido lo que la IA dibuja (D-352); ya venía entre las librerías sin declarar |
| Diagramas | Mermaid, en la interfaz | — | Los docs ya los usan; *Should* (C-19), no MVP |
| Validación | Zod | — | Valida lo que cruza de la ventana al proceso principal y los archivos propios |
| Mapas de fuentes | `@jridgewell/trace-mapping`, versión fija | bippy | Revisión: de la pila de React al archivo y la línea (D-048); ya viene con Vite |
| Consolas adentro (T-116) | `node-pty` 1.1.0 (la consola nativa de VS Code) y `@xterm/xterm` con su ajuste de tamaño, versiones fijas | Solo la salida, sin pieza nativa (D-184 › B) | Una consola de verdad, a la que se le escribe; probada en S-6 (D-184, D-185) |
| Vigilar archivos | `fs.watch` recursivo de Node | chokidar | Viene con Node en Windows y Linux; una dependencia menos |
| Pruebas | Vitest (lógica) + Playwright (la app abierta) | Jest | Los del Gestor y otra app; las pruebas del Gestor se copian tal cual |
| Estilo de código | Biome | ESLint + Prettier | El del Gestor y otra app |
| Paquetes | pnpm, Node 24 | npm | El del Gestor y otra app |
| App de uso diario | electron-builder (carpeta con el ejecutable y acceso directo, D-036) | Instalador NSIS | El mismo de otra app |

### Opciones de stack (Q-38, D-028)
Lo que importa es qué permite cada una, qué limita y cuánto cuesta cambiar después.

**A) Electron + TypeScript + React (recomendada).** Una app de escritorio que lleva adentro su propio navegador (Chromium) y su propio Node.
- A favor: el SDK corre directo en el proceso principal (probado en S-2, con Electron 44); se copia el código del Gestor sin reescribir (~2.000 líneas con sus pruebas); es la misma base de otras apps, con su instalador ya resuelto; muestra páginas web dentro de la app (B-5) y tiene versión para Linux; es lo que la IA mejor conoce.
- En contra: el instalador pesa ~100 MB y la app usa más memoria que una nativa (~200–300 MB abierta). Para una sola PC no pesa.
- Cambiar después: la interfaz y la lógica se llevan a otra base; lo que se rehace es el «cascarón» (ventana, menús, instalador).

**B) Tauri (cascarón en Rust) + TypeScript + React.** Usa el navegador que ya trae Windows; instalador de ~10 MB.
- A favor: más liviana.
- En contra: el SDK necesita Node, así que hay que empaquetar un Node aparte y comunicarse con él (una pieza más que puede fallar); suma Rust al proyecto; en Linux el navegador del sistema se comporta distinto; la IA tiene menos patrones probados.
- Cambiar después: igual que A.

**C) App web local (un servidor Node en la PC + la interfaz en el navegador).** Se abre como una pestaña o una «app» instalada del navegador.
- A favor: sin cascarón; anda igual en Windows y Linux.
- En contra: depende de un servidor que hay que arrancar y dejar corriendo; los avisos, los atajos y cerrar con sesiones trabajando (F-6) quedan limitados por el navegador; un puerto abierto en la PC más para cuidar (P2).
- Cambiar después: lo más fácil de pasar a Electron más adelante, porque el servidor ya es Node.

**Recomendación: A, elegida por el usuario (D-028).** Es la única donde el SDK, el código del Gestor y lo que ya funciona en otras apps encajan sin piezas extra. El peso extra no importa en una PC personal. Claude Desktop y la app de escritorio de Codex también están hechas con Electron.

## Componentes

```mermaid
flowchart LR
  subgraph Ventana["Ventana (interfaz, React)"]
    Marco[Marco: íconos, fichas, uso, avisos]
    Secciones[Secciones: Proyectos, Pendientes, Vista del proyecto]
  end
  Puente[Puente seguro<br/>API tipada]
  subgraph Principal["Proceso principal (Node)"]
    App[Casos de uso<br/>app/]
    Core[Reglas puras<br/>core/]
    Infra[Disco, vigilancia,<br/>datos del Centro<br/>infra/]
    Motor[Frontera del motor<br/>motor/]
  end
  SDK[(Agent SDK<br/>Claude Code)]
  Disco[(la carpeta de proyectos/<br/>datos del Centro)]
  Marco --> Puente
  Secciones --> Puente
  Puente --> App
  App --> Core
  App --> Infra
  App --> Motor
  Motor --> SDK
  Infra --> Disco
  SDK --> Disco
```

| Componente | Responsabilidad | Lo prueba |
|---|---|---|
| **Ventana** (`renderer/`) | Lo que el usuario ve: marco (W-1), secciones y vista del proyecto. Guarda en memoria la vista de cada proyecto abierto. No toca disco ni motor: todo pasa por el puente | Playwright |
| **Puente** (`preload/` + `ipc/`) | La única puerta entre la ventana y el proceso principal: una lista cerrada de pedidos (`listarProyectos`, `seguir`, `detener`, `responder`…) y de eventos (sesión cambió, archivo cambió, uso). Valida todo lo que llega con Zod | Vitest |
| **Casos de uso** (`main/app/`) | Arman cada acción del usuario con las piezas de abajo: abrir un proyecto, armar el mapa, juntar los pendientes con sus citas, responder una `Q-n`, Seguí, Detener, avisos | Vitest con carpetas temporales y un motor falso |
| **Reglas puras** (`main/core/`) | Entender el formato de la guía: `estado.md`, hitos, portón, `Q-n` con tipo y casillas, códigos y citas, `.proyecto.json`. Reglas de sesión (estados, cuándo avisar, contexto alto). Sin disco ni red. Base: el código del Gestor (D-026) | Vitest, sin nada externo |
| **Disco y datos** (`main/infra/`) | Leer la carpeta de proyectos, escribir sin dejar archivos a medias, vigilar cambios, datos propios del Centro | Vitest con carpetas temporales |
| **Consolas** (`main/infra/consolas.ts`) | El **único** lugar que importa `node-pty` (D-185): abre un `cmd` de verdad por script o por el inicio de sesión, manda lo impreso en tandas, guarda las últimas 5000 líneas y corta el árbol de procesos al detener, cerrar o salir. La ventana no puede abrir una con un comando propio | Vitest con una consola real; Playwright; `tools/probar-instalador.ts` |
| **Frontera del motor** (`main/motor/`) | El **único** lugar que importa el SDK (D-007, D-025). Expone una interfaz propia `Motor`; nada fuera de esta carpeta conoce los tipos del SDK | Vitest con el SDK simulado; prueba real a mano con un modelo barato |
| **Servidor del celular** (`main/puente/`) | Lo que la app del celular le pide a la PC (frente Android, D-255 y D-297): escucha en la red de la casa (puerto 47322) y atiende solo direcciones privadas; valida la clave del celular emparejado y cada pedido, y lo pasa a los mismos casos de uso de la pantalla. Arranca recién al emparejar. Mientras está abierto, contesta por UDP a la app que la busca en la red (`puente/busqueda.ts`, D-307) | Vitest con pedidos reales a un puerto libre |
| **Anfitrión de plugins** (`main/plugins/`) | El **único** lugar que crea las páginas de los plugins de un proyecto (frente Plugins, D-256, D-257): una página escondida por plugin con el sandbox de Chromium, su propia sesión (sin red salvo la de su ficha, sin `file://`) y un puente que solo da `$` (con acceso completo, `$` también corre comandos y escribe, D-262). Las despierta cuando hace falta (hasta cuatro a la vez), les da 5 s por evento y las frena si se cuelgan. Con vista propia (D-268), mientras su sección se ve, su página es un `<webview>` de la sección con la misma sesión y el mismo preload, que el anfitrión adopta; cada pedido lo revisa `app/plugins.ts` contra la ficha aprobada. Un plugin con acceso completo puede tener además su parte de fondo (D-373): un proceso de Node aparte (`utilityProcess`) que vive con su página, le habla solo por el anfitrión y se corta con lo que lanzó si se cuelga o se duerme | Vitest con las reglas; Playwright con plugins de prueba que intentan salir |

### La interfaz `Motor` (frontera, D-025)
Lo que el resto de la app puede pedirle al motor, en palabras de la app y no del SDK:

| Operación | Qué hace | Cómo se cumple hoy (SDK 0.3.309) |
|---|---|---|
| `abrir(proyecto, conversación?)` | Abre una sesión: nueva o retomando una conversación. Se cierra sola al terminar el turno sin nada en cola (D-037) | `query` con `resume`; modo *bypass*, instrucción del Centro y sin preguntas con opciones (ver Procesos) |
| `enviar(sesión, mensaje)` | Manda un mensaje a una sesión abierta: el texto y sus fotos (Paridad, D-169); lo que llega mientras trabaja se suma al turno. Lo de Iridium (los archivos como su ruta, el texto pegado) va dentro del texto con marcas `iridium-*`, iguales para cualquier motor | Entrada en modo *streaming*; con fotos, `content` con los bloques de imagen y después el texto |
| `capacidades()` | Qué sabe hacer el motor, sin gastar: si tiene comandos, si recibe fotos (tipos, peso y lado máximos) y la tabla de comandos escondidos con qué pisa cada uno (D-167, D-169) | Fija en la frontera: comandos sí; fotos PNG, JPEG, GIF y WebP de hasta 5 MB y 8000 px; la tabla, revisada al subir el SDK |
| `comandos(proyecto)` | Los comandos con «/» de esa carpeta: nombre, otros nombres, qué se les escribe, para qué sirven, de dónde salen y si se esconden; el evento `comandos` avisa si cambian en una sesión abierta | `supportedCommands()` en una sesión sin mensajes con los ajustes del usuario y del proyecto y el complemento de Iridium; `commands_changed` (S-5) |
| `detener(sesión)` | Corta el turno en el acto; la conversación queda para retomar | `interrupt()`; el SDK lo informa como error y la frontera lo traduce a «detenida» (S-2) |
| `cerrar(sesión)` | Termina la sesión (al cerrar la app) | Fin de la entrada |
| Eventos | `conversacion`, `mensaje` (texto o herramienta; la que lanza un subagente lleva el subagente), `agente` (un subagente cambió: sus pasos, lo que gastó, si terminó; entero, D-247), `turno` (ok · detenida · error, con motivo y si fue sin sesión, uso agotado u otra falla), `contexto` y `uso` al terminar cada turno, `cerrada` | Mensajes y resultados; `rate_limit_event`; el error de cada mensaje; los mensajes del subagente (`parent_tool_use_id`), `task_started`, `task_progress`, `task_notification` y el resultado de su herramienta (`tool_use_result`) |
| `conversaciones(proyecto)` | Lista las conversaciones guardadas del proyecto, de la app y de VS Code | `listSessions` |
| `mensajes(conversación, desde)` | Lee una conversación por partes, con las fotos de cada mensaje, los comandos mandados como «/nombre» y su respuesta como mensaje de la IA, y cada subagente con lo que hizo y gastó (D-247) | `getSessionMessages`; lo del subagente, del `toolUseResult` del `.jsonl` y `getSubagentMessages`; `<command-name>` y `<command-args>` del historial; la respuesta de un comando de Claude Code (`<local-command-stdout>`) está en una línea de sistema que el SDK no devuelve: se lee del `.jsonl` (PA-I1) |
| `uso()` | Uso de la ventana de 5 horas y de la semana, sin mandar mensajes | Método de uso del SDK (experimental; si cambia, el `rate_limit_event` de cada respuesta) |
| `contexto(conversación)` | Cuánto contexto lleva usado, sin escribir nada (D-059); con su desglose y cuánto dura la caché (D-060) | En una sesión abierta, `getContextUsage` (resumen, con sus categorías) y la caché de la última respuesta; en una guardada, la última respuesta de su historial y la ventana aprendida de ese modelo (`motor/ventanas.ts`, D-394; sin saberla, null), sin desglose |
| Modelo y esfuerzo | Los que ofrece la suscripción; se eligen por proyecto (C-58) | `supportedModels`, las opciones `model` y `effort`, y `setModel` y `applyFlagSettings` en una sesión abierta |
| `estilos()` y el tono | Los estilos de respuesta de Claude Code (los suyos y los de `~/.claude/output-styles/`), sin mandar mensajes; el elegido en Ajustes va a cada sesión (D-065) | `initializationResult().available_output_styles` en una sesión sin mensajes con los ajustes del usuario; la opción `settings: { outputStyle }` (solo de esa sesión: no toca los ajustes de Claude Code de la PC) y `applyFlagSettings` en una sesión abierta |
| `capacidadesSesion()` | Los complementos y sus conectores con su estado (conectado, falta iniciar sesión, falla, sin configurar), sin gastar; `capacidades().conectores` dice si el motor lo sabe (Paridad, D-189, D-190) | `mcpServerStatus()` en una sesión sin mensajes (esperando a que ninguno siga conectando, hasta 15 s), y los `plugin.json` de la cuenta y de Iridium; la última lista queda en `capacidades.json` y Ajustes la muestra mientras llega la nueva (Q-287) |
| `conectar(conector)` | Inicia sesión en un conector, de un complemento o de claude.ai; termina cuando el usuario terminó o cerró (D-190) | `claude mcp login "<conector>"` en la consola de adentro (T-116) |
| Capacidades de una sesión | `abrir` con el navegador, la PC y los conectores apagados; valen solo para esa sesión (D-189) | `extraArgs: { chrome: null }` (Claude in Chrome); `mcpServers` con Windows-MCP y el conector de Iridium (T-118); `managedSettings.deniedMcpServers` (no escribe la configuración de Claude Code, S-8); con la PC, un hook `PreToolUse` para las herramientas de `pc` que pide el turno: una conversación por vez (T-166, D-279); con Codex, el mismo turno por un hook de su configuración que le pregunta al servidor del conector (`/turno-pc`) antes de su consola de JavaScript con `sky` (T-234) |
| `verificar()` | Que haya sesión iniciada y que use la suscripción, no una clave de API | Arranque del SDK (`apiKeySource`) y sus motivos de falla |

Funciones exclusivas de Claude que se usan, listadas como pide D-007: el modo *bypass*, la instrucción agregada al sistema, desactivar una herramienta, el método de uso y el de contexto, la lista de comandos y las fotos dentro del mensaje (D-169), el estado de los conectores, Claude in Chrome y la negación de conectores por sesión (D-189). Si se cambia de motor, son las que hay que reemplazar; ninguna está fuera de la frontera.

**Dos motores (frente OpenAI, D-240, D-241):** `motor/repartidor.ts` junta el de Claude (`sdk.ts`) y el de Codex (`codex.ts`, que habla con `codex app-server` por JSON-RPC) detrás de la misma interfaz. Las conversaciones y los modelos de Codex llevan el prefijo `codex:`; una conversación sigue con su IA y una nueva va con la del modelo elegido; `verificar` suma los modelos y la cuenta de Codex. Lo que no es de una conversación (comandos, estilos, el uso de 5 horas) lo da Claude; los conectores son de las dos, los de Codex con el prefijo, y cada conversación de Codex abre con la PC, el navegador y los conectores apagados en Iridium (D-245). El avance solo trabaja con Claude o, si el ajuste lo pide, con la IA del modelo de cada proyecto, y cada IA mira su propio uso (D-244). Cómo cubre Codex cada operación: `research/codex-app-server.md`.

**La versión grabada de la demo (frente Demo, D-264, DE-I2):** un tercer motor, sin IA ni cuenta, por fuera del repartidor (`motor/grabado.ts`, `conGrabada`): una sesión cuyo modelo es `grabada:demo` (lo pone solo la demo, en su proyecto) va a él aunque la conversación sea de otra IA, y la conversación nueva lleva el prefijo `grabada:`. Es el motor falso con el guion de la panadería (las preguntas y la página según lo contestado), sin uso y sin los disparadores de prueba del texto; sus conversaciones viven mientras Iridium está abierto. Las conversaciones no esperan la sesión de Claude para él.

## Modelo de datos
Los archivos de cada proyecto son la fuente de verdad: el Centro los lee y los muestra, y escribe lo mínimo. Lo propio del Centro va aparte.

| Entidad | Qué tiene | Dónde vive | Quién escribe |
|---|---|---|---|
| **Proyecto** | Carpeta, nombre, ficha (estado, descripción, ícono, archivado, `tipo`: `herramienta`, `juego` (sin hitos, solo frentes, D-403) o `espacio` (sin hitos, D-395), sin él una app, D-221; `demo: true` en el proyecto que creó la demo, D-264) | `la carpeta de proyectos/<proyecto>/` y `.proyecto.json` | La IA; Iridium cambia el estado, archivado, el tipo y el ícono desde el menú de la tarjeta y crea la carpeta de un proyecto nuevo con la plantilla básica del framework (D-089, D-101) |
| **Estado** | Hito actual, tabla de hitos con su estado, en qué estamos, pendientes, preguntas abiertas, próximo paso | `docs/estado.md` | La IA |
| **Hito** | Número, nombre, estado (palabra fija, D-019), documento, portón como lista | Tabla de `estado.md` + el documento del hito | La IA |
| **Pregunta (`Q-n`)** | Código, pregunta, tipo, si frena, contexto, opciones, casillas, citas a otras secciones | `estado.md` › Preguntas abiertas | La IA |
| **Respuesta** | La elegida, notas, casillas marcadas, adjuntos | `docs/respuestas/Q-n.md` y `Q-n/` | **El Centro** (y el Gestor) |
| **Trabajo (`T-n`)** | Ideas y trabajo de la IA: código, título, estado del vocabulario, frente, fecha, origen y texto (D-094); las ideas llevan `Idea:` (`usuario`, `IA` o `pedido`, con su `De:`, D-374; `enlace` es de antes: están en Enlaces, D-380) y la nota del usuario va aparte, en `docs/ideas/T-n.md` (D-130) | `docs/trabajo.md` y `docs/ideas/` | La IA; **Iridium**, desde Ideas, anota, aprueba, rechaza y guarda la nota sin abrir una sesión, sin pisar lo que escribe una sesión (`modulos/orden/diseno-tecnico.md` › `trabajo.md`; `modulos/ideas/diseno-tecnico.md`). Las ideas sueltas (`sueltas.md` de la carpeta Ideas) llegan en ID-I4 |
| **Frente y su ruta** | Un frente con carpeta (`docs/modulos/<frente>/`): su estado en la tabla «Módulos», su `## Ruta` (casillas `[x]` hecho, `[ ]` lo que viene, `[-]` descartado, con ramas; los códigos de cada línea dicen qué pregunta espera, qué trabajo es y a qué iteración lleva). El Mapa la dibuja como camino y arma al leer, con `trabajo.md`, «Aprobado, sin lugar en la ruta» y «Por empezar» (D-139, D-145) | `docs/modulos/<frente>/estado.md` y `docs/trabajo.md` | La IA; Iridium solo la lee (`core/ruta.ts`, `app/mapa.ts`) |
| **Código y cita** | Dónde nace cada `D-n`, `H-n`, `W-n`…; las citas `archivo.md` › Título | Índice armado al leer `docs/` | Nadie: se calcula |
| **Conversación** | Mensajes, herramientas usadas, resultados | `%USERPROFILE%\.claude\projects\…\<id>.jsonl` (lo guarda Claude Code, igual que en VS Code) | El motor |
| **Maquetas** | El diseño de la interfaz: índice, tokens, piezas y una maqueta HTML por pantalla (D-105) | `docs/diseno/` del proyecto | La IA; Iridium las muestra (DI-I1) y solo escribe al quedarse con una versión (DI-I4) |
| **Comentario (`R-n`)** | Texto, estado (abierto · cerrado), pistas (página, elemento, componentes, archivo y línea o la maqueta de Diseño, D-106), captura, historia. Módulo Revisión (D-048) | `docs/revision/R-n.md` y `R-n.png` | **El Centro** (guardar, reabrir) y la IA (cerrar) |
| **Respuesta a medias** | Lo marcado y escrito de una pregunta, guardado sin enviar (D-039), con la huella del archivo de la respuesta que se veía (T-335) y si es la corrección de una ya enviada (T-336) | Datos del Centro, `borradores.json` | El Centro |
| **Resumen de sesión** | Por conversación: proyecto, quién la empezó (Centro o VS Code), último estado, cuándo, preguntas que dejó, si se detuvo y, si la abrió el arranque, cuándo (`arranque`, D-149), con `motivo: "avance"` si la abrió el avance solo (D-178), y con qué modelo y esfuerzo trabaja (`ajuste`, T-321, D-411): vuelve con ella al retomarla | Datos del Centro, `sesiones.json` | El Centro (D-007: no depende del historial interno) |
| **Uso** | % de la ventana de 5 horas y de la semana, cuándo se libera cada una | En memoria; se pide al abrir, llega con cada respuesta (y cada 2 minutos mientras una sesión trabaja), se relee cada 5 minutos y al volver a la ventana (Defecto 16) | — |
| **Preferencias** | La carpeta de proyectos (`raiz`) y la carpeta Iridium (`carpetaIridium`, D-083), anchos de la vista (la conversación por vista, `anchoConversacion`, D-098, y las listas de Skills y de Ideas: `anchoListaSkills`, `anchoListaIdeas`), archivados visibles, pestañas y el proyecto abierto, modelo y esfuerzo por proyecto (los de la conversación abierta, D-411), el frente elegido en la Bandeja de cada proyecto (`filtrosBandeja`, R-55), la ventana como quedó (`ventana`: lugar, tamaño y si estaba maximizada, T-66); y los Ajustes (D-065): `tema` (`iridium` o `carbon`), `nombreUsuario`, `nombreIa` y `tono` (el nombre de un estilo de Claude Code; vacío, el suyo); el tema propio prendido (`temaPropio`, D-298); la mascota del turno (`mascota`: null, Ninguna, o una de Iridium o una propia con su id, D-352); abrir el período de Claude (`arranque`: prendido y la hora, D-149); los proyectos con la actualización automática apagada (`actualizacionApagada`, D-154) los últimos cinco comandos mandados con «/» (`comandosRecientes`, D-169); el avance solo (`avanceSolo`: prendido, horario, minutos sin usar, % libre del período, % de la semana, tamaños y con qué IA, D-244) y lo apagado de él por proyecto y por frente (`avanceApagado`, D-178); el sonido al terminar (`sonido`: prendido, cuál y si suena con el avance solo, D-183); las capacidades (`capacidades`: el navegador, la PC y los conectores apagados, D-189) | Datos del Centro, `config.json`; un valor roto vuelve al de siempre sin perder los demás | El Centro |
| **Arranques** | Lo que pasó en cada momento del arranque (cuándo, a la hora o al vencer, qué pasó, el proyecto si arrancó) y cada paso que tomó el avance solo (momento `avance`, el paso con su frente, tamaño y línea, y el uso al empezar y al terminar, D-178; `ia: "codex"` si lo tomó con Codex, con el uso de Codex, D-244; `plan`, el de Claude con que trabajó, D-311, o el de Codex con prefijo, «codex:plus», D-319) y las apps que se armaron solas con Iridium sin usar (cuándo, el proyecto, si salió bien o el motivo de la falla, T-86), de los últimos 7 días; lo que gastó cada paso limpio por plan y tamaño (`medidas`, los 10 más nuevos, sin vencer, D-311); el momento programado y hasta dónde se mostró en el aviso al volver (D-149) | Datos del Centro, `arranques.json`; roto, vacío | El Centro |
| **Demo** | Si la demo ya se ofreció sola en esta PC (`ofrecida`, D-261) y la que está a medio hacer: el paso (1 a 11), si va en vivo o con la versión grabada (`modo`), el proyecto que adoptó, el modelo y el esfuerzo, cuándo empezó, las preguntas que dejó la IA y su prueba (frente Demo, D-264); y las guías de cada sección que ya se vieron (`guias`, D-364). Roto, como si no hubiera demo en curso y sin volver a ofrecerla | Datos del Centro, `demo.json` | El Centro |
| **Armados** | Por proyecto que se arma solo (frente Abrir, D-156): el commit del último armado bueno, cómo terminó el último (`ok`, `falla`, `ocupada`, con su motivo) y el que está en curso (proceso, desde cuándo, commit); el log y la marca de fin de cada uno en `armados/<carpeta>-<hash>/` | Datos del Centro, `armados.json`; roto, vacío (vuelve la regla del `.exe` más nuevo que el último commit) | El Centro |
| **Encargos y turnos** | Los encargos de todos los proyectos, los turnos dados y pedidos y los programas lanzados (`modulos/paralelo/encargos.md`). El turno del usuario con la PC (T-472): `usuario` (si la espera o la tiene, desde cuándo, y la pregunta sin contestar), `pausas` (sus últimos ratos, que no cuentan como espera de los demás) y `tardaron` (lo que tardaron los últimos armados, para decir cuánto falta) | Datos del Centro, `encargos.json`; cuándo se apagó la PC, en `pc-apagada` | El Centro |
| **Enlace** | Los enlaces que junta el usuario, de todos los proyectos (frente Enlaces, D-376, D-379): dirección, título, estado (`por-ver`, `visto`, `en-uso`, `absorbido`, `descartado`) con su historia, resumen, tipo, temas, proyectos (carpeta relativa y nombre, con detalle), nota, lo que tocó el usuario (`deUsuario`, que la IA no pisa) y la mudanza del plugin | `Ideas\enlaces.json` de la carpeta Iridium, fuera de todo repo (D-082) | **Iridium** solo (`app/enlaces.ts`): la sección por el puente y la IA por el conector; nadie lo edita a mano |

**Skills (D-068):** se leen de la carpeta de Claude (`%USERPROFILE%\.claude`; en las pruebas, la variable `IRIDIUM_CLAUDE`) cada vez que se entra a la sección; no se guarda nada (`modulos/skills/diseno-tecnico.md`).

**Datos del Centro:** `%APPDATA%\Centro de Desarrollo\` (`config.json`, `sesiones.json`, `borradores.json`, `escritos.json` (lo escrito en el chat sin enviar, con sus adjuntos, D-060, D-169), `pegadas/` (las fotos pegadas en el chat sin mandar; al abrir se borran las que ningún escrito nombra, D-169), `revision.json`, `diseno.json` (lo ya mirado de cada maqueta de Diseño, D-106), `papelera-diseno/` (lo que Diseño saca de `docs/diseno/`, un mes antes de borrarse, D-343), `diseno-abiertos.json` (cuándo se abrió cada versión y dirección de Diseño, para mandar a la papelera las que pasan 30 días sin abrirse, D-353), `papelera-borradas.json` (las copias que la papelera llena borró sola: proyecto, copia, fecha y cuánto liberó, D-459), `arranques.json` (lo que hicieron el arranque y el avance solo, D-149, D-178), `lista-recordada.json` (la última lista de proyectos, con sus tarjetas, de la carpeta de proyectos en uso: al abrir, la ventana la muestra mientras lee la de verdad, que tarda de 5 a 20 s, y con ella vuelve al proyecto que estaba abierto sin esperarla, D-313; rota o de otra carpeta, no se usa, T-196), `ventanas-contexto.json` (la ventana de contexto de cada modelo, aprendida cuando contesta; rota, se aprende de nuevo, D-394), `capacidades.json` (la última lista de Ajustes › Capacidades, para verla enseguida al abrir; rota, se pide de nuevo, Q-287), `publicar.json` (la última versión que se mandó a publicar, D-191), `novedades.json` (el último commit visto, para el aviso de lo que trae una versión nueva, D-192), `armados.json` y `armados/` (la actualización automática de las apps de los proyectos, D-156), `extension/`, `registros/`). En el MVP son chicos y se pueden rehacer: perderlos es molesto, no grave. Si `config.json` no dice otra cosa, la carpeta de proyectos es `Documentos\Proyectos` y la carpeta Iridium, `Documentos\Iridium` (con `IRIDIUM_DATOS`, las dos dentro de esa carpeta, D-083).

**La carpeta Iridium (D-083):** guarda `Ideas` (el chat general, `ideas.md` y `enlaces.json`, D-379) `Skills` (el chat de Skills y las skills propias en `skills\`) y `Biblioteca` (abajo), aparte de los proyectos. Al listar, Iridium crea la que falte con su `AGENTS.md` (el `CLAUDE.md` de antes pasa a `AGENTS.md`, D-263); si están las de antes (en la carpeta Iridium aparte de D-083 o en el `.iridium` de otra carpeta de proyectos, D-087), las usa y ofrece **Mover**: las mueve con su git, rehace los enlaces de `.claude\skills`, lleva las conversaciones de Claude Code (`.claude\projects\<ruta con guiones>`) y cambia su ruta en `sesiones.json`, `escritos.json` y `config.json`. Ajustes › Proyectos la cambia de lugar con la misma mudanza (`src/main/infra/carpeta-iridium.ts`). Las sueltas en la carpeta de proyectos (D-060, D-068) ya no se buscan: se mudaron en Q-127, y una carpeta `Ideas` ahí es un proyecto más (T-42). Al lado va `Tema` (T-75, D-134), que no se crea sola: la hace Ajustes › Apariencia › Tu tema, con `tema.css` (solo tokens), `GUIA.md` (armada del `tokens.css` de la versión instalada) y `AGENTS.md`; Iridium vigila `tema.css`, descarta lo que no es un token del tema o no pasa el contraste y lo aplica en un `<style>` después de los suyos (`src/main/core/tema.ts`). También `Mascotas` (frente Mascotas, D-352), que tampoco se crea sola: Ajustes › Apariencia › Mascota › Crear la mía hace una carpeta `Mascota N` por cada mascota propia, con `mascota.svg` (lo dibuja la IA), `limpia.svg` (la última versión que pasó el repaso), `GUIA.md` y `AGENTS.md`; N es un número que no se usó nunca (`.ultima`), porque las conversaciones se guardan por carpeta. Cada una es una conversación como la del tema, con su vista previa (`src/main/infra/mascotas.ts`).

**La carpeta Biblioteca (D-429, D-430, D-440):** las entradas de la biblioteca (`.md`) y sus archivos (`.css`, `.py`), una carpeta por área, fuera de la app. Escribe en ella solo `infra/biblioteca.ts`, de a un cambio por vez, también con dos Iridium abiertos en la PC (`infra/candado.ts`, un nombre de Windows que se suelta solo, D-442); la sección, el conector y Citar la leen. No tiene índice: se arma con el `**Resumen:**` de cada entrada y el orden de `ORDEN_DE_ENTRADAS` (`core/biblioteca.ts`). En su `.iridium\`: `base.json` (la última publicada que entró), `cambios.jsonl` (qué cambió, cuándo, quién y por qué), `versiones\` (el texto de cada versión) `nuevas\` (lo publicado que no entró porque la entrada se había cambiado) y `elegidas.json` (lo que el usuario eligió ante una de esas, para deshacerlo). La sección muestra los cambios y las versiones, y con ellos vuelve atrás, borra y deshace (`app/biblioteca-cambios.ts`, `core/biblioteca-diferencias.ts`); cada acción lleva el último cambio que se estaba viendo y, si ya hubo otro, no toca nada y avisa. Un cambio se escribe entero en `pendiente\` y se aplica al final: si se corta, al abrir se termina. Las entradas que trae la app viajan aparte de los complementos, como semilla (`out/biblioteca`, con su ficha `biblioteca.json`: lo último publicado en esta PC o, si no hay, lo de GitHub comprobado; en el repositorio no hay entradas, D-475): con ella se crea la carpeta, y una versión nueva la pone al día por la comparación de tres, sin pisar lo cambiado ni traer lo borrado. Si la carpeta no se puede crear, se lee la semilla. Las sesiones reciben la ruta en `IRIDIUM_CARPETA_BIBLIOTECA`.

**La Biblioteca publicada (PL-I30, D-430, D-450, D-451, D-452):** `biblioteca.zip` y su ficha `biblioteca.json` van en la última versión de Iridium en GitHub. Cada copia la mira al abrir y cada seis horas (`infra/biblioteca-publicada.ts`, sin sesión y con cada redirección revisada), la comprueba entera en memoria (`core/zip.ts`, `core/biblioteca-publicar.ts`) y la pone al día con la misma comparación de tres, sin reiniciar. La última y la anterior quedan en los datos de Iridium, `biblioteca\publicada\` y `biblioteca\anterior\` (`infra/biblioteca-guardada.ts`): con ellas se compara al publicar, se rehace la carpeta si falta y se arma lo que lleva cada versión nueva (`tools/instalador.ts`, `tools/publicar.ts`). Lo publicado le gana siempre a la semilla. **Publicar** (`app/biblioteca-publicar.ts`) está solo donde se arma Iridium y git tiene la cuenta dueña del repositorio; sube solo lo que pasó el repaso, con el clic.

**Modelo externo e interno:** los `.md` se leen con tolerancia, por títulos y nombres de columna, como el Gestor; lo que no se entiende se muestra como texto (D-019). El modelo interno (objetos `Proyecto`, `Hito`, `Pregunta`) nunca se escribe de vuelta a los `.md`, salvo las respuestas.

## Procesos centrales

### Abrir la app
1. La ventana aparece y pide la lista de proyectos.
2. `infra` lee la carpeta de proyectos; `core` interpreta cada `.proyecto.json` y `estado.md` (puro). La grilla aparece.
3. En paralelo, el motor verifica la sesión de Claude y que use la suscripción (si no, aviso, F-5) y pide el uso sin mandar mensajes (probado en S-2: menos de medio segundo).
4. Empieza la vigilancia de archivos de la carpeta de proyectos.

Nada de lo que se ve primero espera lo lento (D-313, T-187): la ventana muestra la lista recordada y con ella vuelve al proyecto que estaba abierto, sin esperar la lista de verdad; y el primer lanzamiento de `claude.exe` y de Codex sale de un hilo aparte (`infra/lanzar-aparte.ts`), porque en Windows lanzar un ejecutable grande recién instalado traba varios segundos al hilo que lo lanza y, desde el proceso principal, Iridium no creaba la ventana ni contestaba. Un programa grande nuevo se lanza igual. El registro anota cada arranque («Arranque: …»); se mide con `tools/medir-arranque.ts`.
5. El tema (D-066) se lee de `config.json` antes de crear la ventana: la ventana nace con su fondo y su barra, y la página lo recibe en la dirección (`?tema=carbon`); `tema.js` lo pone en `<html>` antes de los estilos y de React, así no hay parpadeo.

### Seguí (F-1)
1. El caso de uso mira si el proyecto ya tiene sesión abierta en el Centro: si la tiene, no abre otra (una por proyecto, D-015).
2. Busca la última conversación del proyecto. Si se tocó hace menos de 10 minutos y no la tocó el Centro, avisa que puede estar abierta en VS Code (D-027).
3. El motor abre la sesión con:
   - modo *bypass* (D-021);
   - las configuraciones del usuario y del proyecto (así cargan las skills, el `AGENTS.md` del proyecto y la guía; Claude lo lee cuando no hay `CLAUDE.md`, D-263);
   - la herramienta de preguntas con opciones desactivada;
   - la instrucción del Centro agregada al sistema: «Nadie mira esta sesión en vivo. No esperes al usuario ni le preguntes en el chat: lo que necesites, anotalo como `Q-n` en `docs/estado.md` con el formato de la guía y cerrá la iteración» (los chats que se miran tienen la suya, que responde y pregunta en el chat: el de Ideas, D-060, y el de Skills en la carpeta `Skills`, D-068; se eligen por la ruta de la carpeta Iridium, D-083, y el del chat general dice dónde está la carpeta de proyectos); en un chat de proyecto se le suma lo que espera a la IA (respuestas sin procesar, comentarios abiertos, ideas sin evaluar y novedades del framework), solo si hay algo, y si al terminar un turno llegó una respuesta o un comentario se le avisa en la misma conversación (T-148, D-215, D-232);
   - el primer mensaje «Seguí con el proyecto» (su `AGENTS.md` le dice que lea `estado.md`).
4. Los eventos del motor llegan a la ventana: la ficha pasa a «trabajando», los mensajes aparecen a medida que llegan.
5. Al terminar el turno: estado «terminada», se pide el contexto usado y se guarda el resumen de sesión.
6. La vigilancia detecta el cambio de `estado.md`; `core` compara las `Q-n` de antes y de después y, si hay nuevas, la ficha muestra cuántas y sale el aviso (H-13).

### Detener (H-14)
1. `detener` corta el turno en el acto; lo que la IA estaba ejecutando se frena.
2. El SDK informa un error; la frontera sabe que lo pidió el usuario y lo traduce a «detenida», no a «error».
3. El próximo **Seguí** retoma la misma conversación y le avisa a la IA que el usuario la detuvo (en S-2, sin ese aviso, la IA creyó que le habían rechazado el comando).

### Responder una pregunta (F-3)
1. `core` arma el texto de la respuesta (como el Gestor; con las casillas de D-019).
2. `infra` lo escribe en `docs/respuestas/Q-n.md` de forma atómica (primero un archivo temporal, después se renombra: nunca queda a medias).
3. No se toca `estado.md`: la IA procesa la respuesta en su próxima sesión, como hoy.
4. Antes de escribir se compara con lo que había cuando se leyó: si alguien la cambió afuera (el Gestor, a mano), no se pisa sin preguntar.
5. **Guardar a medias** no escribe en el proyecto: va a `borradores.json` de los datos del Centro (D-039).

### Pendientes con su contexto (D-022)
1. `core` arma el índice de códigos y secciones de todos los `docs/` del proyecto (lectores del Gestor).
2. Por cada `Q-n`, encuentra las citas (`D-021`, `04-ux.md` › W-3) y extrae el texto de cada una para mostrarlo dentro.
3. Todo es puro: se prueba con los `docs/` reales copiados como muestras.

### El control al terminar un turno (F-8, D-092)
En un proyecto con framework, al terminar cada turno con resultado `ok`, el control corre las reglas del framework con los lectores de la pantalla. Si encuentra algo, Iridium le manda a la misma conversación la lista como mensaje de origen `control` (una vez por turno) y la IA lo corrige; lo que quede se ve como avisos en la tarjeta. Los avisos no se guardan: se calculan al leer. Detalle en `modulos/orden/diseno-tecnico.md` › El control.

### Cerrar la app (F-6)
1. Si hay sesiones trabajando, la ventana pide confirmación.
2. Al confirmar, se detienen todas (igual que Detener) y se guarda su resumen. Las conversaciones quedan para Seguí.

## Integraciones
| Sistema | Cómo se conecta | Si falla… |
|---|---|---|
| Claude Code (Agent SDK) | Biblioteca dentro del proceso principal; abre un proceso de Claude Code por sesión. Usa el inicio de sesión de la PC (el mismo de VS Code) | Sin sesión iniciada: mensaje con cómo iniciarla. Uso agotado: cuándo se libera. Falla en medio: ficha en «error» con el motivo y Seguí retoma (F-5). El resto de la app sigue funcionando |
| Servicio de Anthropic | Lo maneja Claude Code, por HTTPS | Sin internet: la conversación no arranca; leer proyectos y responder pendientes sigue andando |
| Carpeta la carpeta de proyectos | Lectura y vigilancia de archivos | Un archivo roto o con otro formato: se muestra como texto y el proyecto no desaparece. Una carpeta que no está: aviso en Proyectos |
| el gestor anterior | No hay conexión: comparten archivos (D-017) | Si los dos escriben la misma respuesta, gana la última; escribir de forma atómica evita archivos a medias |
| VS Code | Comparten las conversaciones guardadas | Ver D-027 |
| El conector de Iridium (T-118, D-263 › 3) | Un servidor MCP por HTTP dentro del proceso principal (`infra/mcp-iridium.ts`), en `127.0.0.1` y un puerto al azar; cada conversación de Claude (`mcpServers`) y de Codex (`mcp_servers`) lo recibe con la llave de su proyecto. Tres herramientas de solo lectura (buscar y leer la biblioteca, y el control) y tres que anotan una `Q-n`, un `T-n` o una `D-n` con el número de la cuenta del proyecto y su formato (`app/anotar.ts`, D-291). `biblioteca_guardar` suma o corrige una entrada (`core/biblioteca-guardar.ts`, D-443). `informe_avance` junta lo que pasó desde el último informe (D-441). Y tres sobre los enlaces del usuario (`enlaces_buscar`, `enlace_ficha`, `enlace_marcar`, D-379): la conversación del inicio ve todos; la de un proyecto, los suyos | Si no abre, las conversaciones van sin él y la IA lee la biblioteca, corre `iridium-control` y pide los números con `iridium-numero` como antes |
| La red de la casa (frente Android, D-297; Tailscale, fuera de casa, más adelante) | Las direcciones de la PC en la Wi-Fi o el cable (`os.networkInterfaces`, sin las redes virtuales); la primera vez Windows pregunta si Iridium puede usar la red | Sin red: Ajustes › Celular lo dice; fuera de la red de la casa, el celular muestra «Tu PC no responde» con lo último visto |
| El sitio de un enlace pegado en una idea (T-76) | El proceso principal baja la página y su imagen (`infra/vista-previa.ts`) para la vista previa (PZ-17); la ventana sigue sin cargar nada de internet: recibe la imagen ya guardada | Sin internet o sin vista previa: queda la Etiqueta de enlace sola, sin aviso |
| El catálogo de la Tienda y las versiones de cada app (frente Tienda, D-295) | El proceso principal baja el índice `catalogo.json` de `raw.githubusercontent.com` (con su `ETag`) y el `latest.yml` de cada app de `releases/latest/download`, sin la API de GitHub; Publicar sube con un clon del catálogo y la sesión de git (`modulos/tienda/diseno-tecnico.md`). Las apps públicas (D-338): su último instalador y su último APK, en una versión de GitHub por app del repo público de instaladores (`<catálogo>-apps`), subidos con la API de subida de GitHub y la sesión de git en memoria; se bajan sin sesión de `releases/download/<id>/`, y la PC manda al celular el APK de una app de Android de la Tienda por Apps | Sin internet: la Tienda muestra el último catálogo visto y lo dice; Instalar y Publicar no están |

## Seguridad (nivel P2)
| Requisito | Cómo se cumple |
|---|---|
| Dependencias confiables y al día | Versiones fijas; pocas dependencias; revisión de vulnerabilidades con `pnpm audit` en cada iteración |
| Backups de lo difícil de recuperar | En el MVP los datos del Centro se pueden rehacer; la biblioteca de diseño (después) se respalda cuando exista |
| No borrar ni sobrescribir archivos del usuario sin confirmación | El Centro solo escribe `respuestas/`, `docs/revision/` (D-048), el estado, archivado, tipo e ícono de `.proyecto.json` (de forma atómica y conservando lo demás, D-089) y sus propios datos; crea la carpeta de un proyecto nuevo con la plantilla básica del framework, sin pisar una que exista (D-101), y manda un proyecto a la papelera de Windows cuando el usuario lo confirma (lo regenerable se borra, D-090). En `docs/diseno/`, solo **Quedarme con esta** después de su cuadro: la versión elegida pasa a ser la maqueta, y la de antes y las demás versiones van a la papelera (DI-I4, D-105). Si una respuesta ya existe, se pregunta antes de reemplazarla. Lo que hace la IA queda en git (D-021). En git, Iridium crea el repositorio y lo publica, y hace Commit y subir y Sincronizar, cuando lo pide el usuario; al crearlo, agrega al `.gitignore` las dependencias y los archivos con claves (D-081). Sola, solo trae lo del remoto que se pone encima sin juntar nada ni pisar cambios sin guardar (D-159); lo que cambia archivos espera a que su proyecto se haya mirado, hasta unos 15 s (D-172). Las respuestas que guarda las sube solas en un commit con solo ellas, si el proyecto está en un remoto y se puede subir sin juntar nada (D-202). Quedarme con lo de la nube, con su confirmación, deja el proyecto igual que el remoto y guarda antes lo de esta PC en una rama y un stash (D-239); Elegir archivo por archivo junta lo de las dos PC quedándose, en cada archivo que choca, con el entero del lado que elige el usuario, y lo del otro lado queda en el historial (T-174) |
| Secretos fuera del código | El Centro no guarda credenciales: el inicio de sesión lo maneja Claude Code, y el de GitHub, el Administrador de credenciales de git (Iridium usa la clave en memoria para crear el repositorio, D-081). Al arrancar verifica que no haya una clave de API pisando la suscripción y avisa si la hay |
| Comunicación cifrada | La hace Claude Code por HTTPS |
| Validar todo contenido externo | La ventana no ejecuta Node ni tiene acceso al disco: pide todo por el puente, que valida cada pedido. Los `.md` se muestran con `markdown-it` sin HTML crudo. Los enlaces externos se abren en el navegador, solo `http`/`https`. Política de contenido que no carga nada de internet |
| La mascota se muestra siempre como imagen | Frente Mascotas (S-15, D-352): la ventana la pide como `<img>` a `mascota://` (registrado con los demás protocolos en `main/index.ts`; `mascota:` en `img-src` de la ventana), que sirve solo los dibujos de las mascotas con una política sin red (`default-src 'none'`); como imagen no corre código ni pide nada afuera aunque la IA escriba algo malo. Iridium les agrega los colores del tema y, con «menos movimiento», la regla quieta. Un dibujo que no pasa el repaso (lista de lo permitido, `core/mascota.ts`) no se muestra |
| Las imágenes de los documentos se piden a `imagen-doc://` | R-219: la ventana no lee el disco, así que Docs y el chat piden cada captura a ese protocolo (`infra/imagenes-docs.ts`; `imagen-doc:` en `img-src`), que sirve solo imágenes de hasta 20 MB de adentro de la carpeta de un proyecto abierto; la fecha del archivo va en la dirección, para ver nueva una que se rehace. Una maqueta que nombra la IA en el chat se pide igual y vuelve dibujada, nunca su HTML (D-402) |
| Plan si se pierde la nube | Sin el motor, todo lo que lee y responde sigue funcionando (F-5) |
| La IA trabaja sin pedir permisos (D-021) | Modo *bypass*: en S-2 la IA escribió en `.git/hooks` y en `.claude/` sin preguntar, y el SDK no consulta a la app en ningún caso. Los resguardos son git en cada proyecto y Detener |
| Si llega un pedido de permiso, se rechaza solo | En *bypass* el SDK no consulta permisos (lo avisa él mismo): no hay rechazo automático (D-038). Si una versión nueva los consulta, se agrega en la frontera |
| El programa de la extensión solo escucha en la PC | Módulo Revisión (D-046, D-048): Iridium escucha solo en `127.0.0.1:47321`, acepta solo el origen de la extensión (id fijo) y el `Host` local, valida cada pedido y su tamaño, y solo escribe en `docs/revision/` (`modulos/revision/diseno-tecnico.md` › Seguridad) |
| El conector de Iridium solo para sus conversaciones | Escucha solo en `127.0.0.1`; cada pedido lleva la llave al azar de su proyecto (nueva en cada arranque), que va solo en la configuración de esa conversación; un pedido con `Origin` (un navegador) se rechaza. Lee la carpeta Biblioteca, solo por las rutas de sus entradas y archivos, y el control; escribe solo al anotar, y solo en `docs/estado.md` (o el `estado.md` del frente de una copia), `docs/trabajo.md` y `docs/decisiones.md` de su proyecto, sumando al final de su lugar (D-291). Aparte, `biblioteca_guardar` escribe en la carpeta Biblioteca, solo `.md` y `.css` de sus áreas, sin borrar, con la huella de lo que leyó y rechazando rutas, correos, claves y nombres de proyectos (D-440, D-443). Y los enlaces: las tres herramientas de Enlaces leen y escriben solo `Ideas\enlaces.json`, con los datos validados con Zod y tamaños máximos; desde un proyecto se ven solo los suyos, sin los nombres de los otros (D-082), y la IA no pisa lo que puso el usuario, no descarta ni borra (D-379) |
| El celular solo con su clave y por tu red | Frente Android (D-255, D-297): el servidor escucha en la red de la casa y rechaza toda dirección que no sea privada; cada pedido lleva la clave del celular emparejado (la PC guarda su huella, Quitar la borra); por HTTPS dentro de tu Wi-Fi, con el certificado propio de la PC que la app fija por su huella (D-308; sin cifrar, solo hasta que una app de antes de 0.6 se pone al día); Zod y tamaños máximos; ningún pedido lee un archivo por su ruta (`modulos/android/diseno-tecnico.md` › Seguridad). Una sola excepción sin clave y sin cifrar: mientras se muestra el QR para bajar la app, su dirección entrega solo el APK de Iridium a la red de la casa, por diez minutos (T-282, D-372) |
| La vista previa de un enlace solo va al sitio pegado | Frente Ideas (T-76): un pedido por enlace pegado, sin cookies, 8 s y 5 MB como mucho; las redirecciones se siguen a mano y ninguna va a la PC ni a la red de la casa (`core/vista-previa.ts` › sePuedePedir); lo que llega es dato: se leen tres etiquetas y la imagen, que se achica antes de guardarla |
| Un plugin solo ve su proyecto, salvo que su ficha pida acceso completo | Frente Plugins (D-256, D-257, D-262): su código corre con el sandbox de Chromium, sin Node ni `file://`, en una sesión aparte con la red cortada salvo los orígenes de su ficha; lee solo por `$`, y el proceso principal resuelve cada ruta dentro del proyecto y fuera de `.git/`. No escribe ni lanza procesos: sus botones los corre Iridium con tu clic y el comando que aprobaste al prenderlo; con acceso completo (`"acceso": "completo"`), su código corre comandos y lee y escribe en toda la PC, como la IA (riesgo aceptado). Lo escrito en esta PC se prende solo; lo que llega por git, y lo de afuera que pide más, espera tu «Prender». Con acceso completo puede tener una parte de fondo con Node entero en un proceso aparte (D-373): no ve los canales de Iridium, solo los mensajes del anfitrión |
| Lo que se instala desde la Tienda es lo que publicó su autor | Frente Tienda (D-295): baja solo de los dominios de GitHub de la ficha, comprueba el SHA-512 de `latest.yml` antes de correrlo, le pone la marca de internet y lo corre por el Shell de Windows para que SmartScreen lo revise (D-312), siempre con el clic de quien instala; nada privado sale al publicar: el repaso de privacidad (`core/repaso.ts`) frena por lo propio, sin «publicar igual»; cada versión nueva de una app pasa el mismo repaso en su script de publicar, con el comando `iridium-repaso` que Iridium deja en `herramientas/` (D-304); lo que sube al repo de instaladores (escritorio y APK) pasa el mismo repaso, y al celular llega solo el APK que elegiste mandar, con su huella comprobada (D-338) |

## Errores y registros
- **Al usuario:** como define F-5, en la conversación del proyecto, en palabras simples y con qué hacer (iniciar sesión, esperar a tal hora, Seguí). La frontera traduce los errores del SDK a unos pocos motivos propios (`sin-sesión`, `uso-agotado`, `falla`, `detenida`).
- **Archivos mal formados:** nunca rompen una pantalla: se muestra lo que se entiende y el resto como texto.
- **Registro:** un archivo por día en `%APPDATA%\Centro de Desarrollo\registros\`, se borran los de más de 14 días. Guarda arranques y cierres, errores del motor con su motivo, fallas de lectura, las actualizaciones y la publicación sola (también por qué no se publica); nunca el texto de las conversaciones. La ventanita de actualización escribe al lado (`ventanita-AAAA-MM-DD.log`, con la misma limpieza) y cada armado guarda su log en `release\armados\` (los últimos 20). Dónde mirar cada uno: `herramientas-ia.md` › Registros.
- **Fallas inesperadas** en el proceso principal: se registran y la sesión afectada pasa a «error»; las demás siguen.

## Estructura del repo
```
/
├── docs/                       # la documentación de la guía
├── spikes/                     # prototipos descartables (S-1, S-2, S-3)
├── extension/                  # la extensión de Revisión y el ayudante de Electron (D-048)
├── movil/                      # la app del celular, Capacitor (frente Android, D-255)
├── src/
│   ├── main/                   # proceso principal (Node)
│   │   ├── core/               # reglas puras; base: el Gestor (D-026)
│   │   ├── app/                # casos de uso
│   │   ├── infra/              # disco, vigilancia, datos del Centro, registros
│   │   ├── motor/              # frontera con el SDK (único que lo importa)
│   │   ├── ipc/                # el lado principal del puente
│   │   └── index.ts            # ventana, menú, ciclo de vida
│   ├── preload/                # el puente: API tipada para la ventana
│   ├── compartido/             # tipos y esquemas del puente (los ven los dos lados)
│   └── renderer/               # la ventana (React)
│       ├── marco/              # íconos, fichas de sesión, uso, avisos
│       ├── secciones/          # una carpeta por sección (proyectos, pendientes, skills, proyecto)
│       └── ui/                 # componentes del design system (hito 6)
├── tests/
│   ├── muestras/               # docs/ reales copiados como casos
│   ├── interfaz/               # Vitest que dibuja componentes de la ventana (tsconfig.web)
│   └── e2e/                    # Playwright con la app abierta
├── tools/                      # herramientas de la IA (capturas, medir)
└── AGENTS.md
```

## Convenciones
- **Nombres en español,** como el Gestor y otra app (`listarProyectos`, `Pregunta`); los términos del SDK quedan dentro de `motor/`.
- **Capas:** `core` no importa nada de `infra`, `motor` ni Electron; `app` recibe sus dependencias (así se prueba con dobles); solo `motor/` importa el SDK. Una regla del estilo de código lo controla.
- **Estilo:** Biome, TypeScript estricto.
- **Commits** en español, en imperativo, uno por cambio coherente; el `.proyecto.json` y `docs/` en el mismo commit que el cambio que los afecta.
- **Dependencias** con versión fija; el SDK se actualiza a propósito, con una prueba real antes.
- **Código copiado del Gestor:** cada archivo dice de qué versión del Gestor sale (D-026).

## Estrategia de pruebas
- **Reglas puras (`core`):** pruebas automáticas de todo, empezando por las 217 del Gestor. Muestras: los `docs/` reales de los proyectos copiados a `tests/muestras/`.
- **Casos de uso (`app`) y disco (`infra`):** con carpetas temporales y un **motor falso** que imita los eventos del SDK (trabajando, texto, terminada, detenida, error, uso agotado). No gastan uso.
- **Frontera (`motor`):** contra el SDK simulado, más una prueba real a mano con un modelo barato al cambiar la versión del SDK (como S-1 y S-2).
- **La app abierta:** Playwright con Electron recorre F-1 a F-6 con el motor falso y saca capturas, que son lo que ve el usuario para aprobar. La ventana se abre fuera de la pantalla, para que el usuario pueda usar la PC mientras corren (D-072). Si la tanda se corta a la mitad, la app se cierra sola al notar que quien la abrió ya no está (D-322).
- **Componentes de la ventana:** las pruebas de Vitest que dibujan un componente (`.tsx`) van en `tests/interfaz/`: el typecheck las revisa con la configuración de la ventana, que entiende JSX, y no con la del proceso principal (T-243).
- **Manual (el usuario):** cada iteración termina con una prueba como `Q-n` con casillas (D-019).
- **Lo temporal de Vitest:** cada corrida usa su propia carpeta temporal, que se borra al terminar (`tests/preparar/temporal.ts`), y espera hasta 60 s por prueba. Lo que una prueba espera de otro proceso se espera con `vi.waitFor`, no con una pausa fija (T-327).
- Detalle en el hito 8.

## Despliegue
- **Desarrollo:** `pnpm dev` abre la app con recarga en vivo (va a `scripts.md` cuando haya código).
- **Uso diario:** una carpeta con el ejecutable armada con electron-builder, como otra app, más un acceso directo (D-036). Las versiones nuevas se arman aparte, en `release/nueva`, y entran al cerrar Iridium (CO-I2, `modulos/compartir/diseno-tecnico.md` › Versión nueva lista). La app armada arranca parada en la carpeta del usuario, no en la suya: lo que lanza (VS Code, una consola) y sigue abierto no traba el cambio de carpeta (T-132). La versión en uso se publica sola en GitHub para las copias instaladas (D-191), donde quedan las últimas 10; cada versión lleva sus últimos 40 commits y la primera vez que se abre en una PC dice qué trae (D-192). Los cambios en `docs/` no cuentan como «sin commitear» al armar: no van en la app.
- **Copias de otras personas:** se instalan como una app con el instalador que arma `pnpm publicar` (por usuario, sin permisos de administrador, en `%LOCALAPPDATA%\Programs\iridium`) y se actualizan solas con electron-updater desde las versiones de GitHub, bajando solo lo que cambió (D-171, `modulos/compartir/diseno-tecnico.md` › Iridium instalado). Cada armado lleva un número, la fecha y la hora (`AAAA.MDD.HMM`).
- **La consola nativa (T-116, S-6):** `node-pty` trae su versión compilada para cualquier Electron: queda fuera del archivo comprimido (`asarUnpack`) y no se recompila (`npmRebuild: false`); `tools/probar-instalador.ts` la prueba en la copia instalada y en la actualizada encima.
- **Riesgo de la primera iteración, resuelto en I-1:** el SDK trae su propio Claude Code; queda fuera del archivo comprimido de la app (`app.asar.unpacked`) y desde la app armada verifica la sesión y la suscripción (`07-construccion.md` › Log de iteraciones).
- **Linux:** electron-builder también arma para Linux; no se hace hasta que se pida (Q-30).
- Detalle en el hito 9.

## Puntos de extensión
El MVP trae Proyectos, Pendientes y la vista del proyecto; después vienen Diseño, Revisión y Skills como secciones (`02-definicion.md` › Módulos previstos). Los plugins de cada proyecto (frente Plugins) son el único punto de extensión que trae código de afuera de Iridium.

- **Secciones (B-11):** cada una es una carpeta en `renderer/secciones/` con sus casos de uso en `main/app/<sección>/`, y se registra en una lista con su ícono, su nombre, su vista general, su vista por proyecto (si tiene) y su contador para la barra de íconos. Sumar una es agregar su carpeta y una línea en la lista; las demás no se tocan.
- **Lo que comparten:** lectores de `docs/` (`core`) y los documentos de cada proyecto en memoria (`app/documentos.ts`, que usan Pendientes, Docs, el Mapa y la conversación), el motor, la vigilancia de archivos (avisa también cuando cambia un documento de un proyecto), el lector de documentos de la ventana y el design system. Una sección nunca habla con el SDK: pide al motor.
- **Revisión de la app** (producto hermano): la extensión del navegador va en el mismo repo como otro paquete (como otra app), y el programa que la escucha corre en el proceso principal, solo en `127.0.0.1`. Diseño: `modulos/revision/diseno-tecnico.md` (D-048).
- **Plugins de un proyecto** (D-249, D-256, D-257): una carpeta `.iridium/plugins/<nombre>/` del proyecto con su ficha (`plugin.json`, contrato con versión, desde la 1) y, si tiene, su código (`plugin.js`), que recibe `$`: leer el proyecto, mostrar piezas que Iridium dibuja (con acciones por fila) o, con `"vista": "propia"`, su propia pantalla con los estilos de Iridium cargados (D-268), confirmar con el cuadro de Iridium, avisar y guardar sus datos; con acceso completo, correr comandos y escribir (D-262), y una parte de fondo (`fondo.js`) que corre con Node en un proceso aparte y se habla con su pantalla por mensajes (D-373). También en una carpeta simple. Cada prendido suma una sección en la barra del proyecto (`plugin:<carpeta>`, después de Scripts); sus botones corren en las consolas. Lo escrito en esta PC se prende solo; lo que llega por git se prende por PC en Ajustes › Este proyecto, con la huella de lo que pide. Diseño: `modulos/plugins/diseno-tecnico.md`.
- **Páginas web dentro de la app (B-5)** para Diseño: las maquetas de `docs/diseno/` se muestran en un `iframe` con `sandbox` servido por el protocolo `maqueta:` (las miniaturas) y en un `webview` con `file://` (la grande, donde anda `F8`), sin acceso al puente ni a la red (S-4, D-106; `modulos/diseno/diseno-tecnico.md` › Mostrarlas vivas).

## Spikes
| ID | Pregunta | Resultado | Ubicación |
|---|---|---|---|
| S-1 | ¿El Agent SDK funciona con la suscripción, varias sesiones, estados, permisos, retomar y uso? | Sí en todo (hito 3) | `spikes/S-1-sdk-suscripcion/` |
| S-2 | Lo que dejó el hito 4: ¿qué pedidos de permiso llegan en *bypass*?, ¿se le puede dar una instrucción a la sesión y quitarle las preguntas con opciones?, ¿Detener deja retomar?, ¿se lee el contexto y el uso sin gastar?, ¿qué pasa si la misma conversación se abre dos veces?, ¿el SDK corre dentro de Electron? | **Permisos:** en *bypass* no llega ninguno; escribió en `.git/hooks` y `.claude/` sin preguntar, y el SDK avisa que ni consulta a la app. **Instrucción:** se agrega al sistema; con el `estado.md` pidiendo una decisión del usuario, la IA no eligió, anotó la `Q-n` y cerró. **Preguntas con opciones:** la herramienta desaparece de la sesión. **Detener:** corta en 2 s, no termina lo que seguía, se retoma y la IA recuerda el pedido (cree que se lo rechazaron: hay que avisarle). **Contexto y uso:** sin mandar mensajes, 1,5 s y 0,3 s. **Misma conversación dos veces:** el SDK lo permite y las dos escriben en el mismo historial (D-027). **Electron 44:** el SDK corre en el proceso principal con la suscripción | `spikes/S-2-frontera-motor/` |
| S-4 | Frente Diseño: ¿una maqueta HTML se ve viva dentro de Iridium, aislada y sin red, y `F8` anda sobre ella? | Sí: en un `iframe` con `sandbox` y el protocolo `maqueta:` no llega a la página de Iridium; en un `webview` con `file://` entra la extensión, andan los clics, `F8` y la captura. Falta medir los enlaces entre maquetas dentro del `webview` (DI-I1) | `spikes/S-4-maquetas/` |
| S-3 | Módulo Revisión: ¿la misma extensión anda en Edge y en Electron 44?, ¿le habla a `127.0.0.1`?, ¿da archivo y línea con React 19?, ¿captura? | Sí en todo; en Electron falta la captura de la pestaña y la hace la app con `capturePage` (`modulos/revision/investigacion.md`) | `spikes/S-3-revision/` |
| S-5 | Frente Paridad: ¿se tiene la lista de comandos sin gastar?, ¿cómo se manda un comando?, ¿cómo viajan una foto y un archivo? | La lista sale de una sesión sin mensajes (86 comandos, con descripción y origen). Un comando es un mensaje que empieza con «/»: los de Claude Code responden al instante sin gastar; `/clear` empieza otra conversación y `/model` cambia el modelo por fuera de Iridium. La foto va dentro del mensaje y queda en el historial; un archivo, como su ruta (`research/comandos-y-adjuntos-del-motor.md`) | `spikes/S-5-paridad/` |
| S-6 | T-116 (las consolas adentro, D-184): ¿la consola nativa de VS Code (`node-pty`) arma con Electron 44, los fusibles, el instalador y la actualización? | Sí: trae su versión compilada para cualquier Electron (sin recompilar: `npmRebuild: false`); suelta, instalada y actualizada encima abre PowerShell, se le escribe y responde en 1,3 s con colores. Cerrarla con su `kill()` lanza un `fork` que el fusible `runAsNode` no deja: se cierra cortando el árbol de procesos, sin restos. 8,5 MB (`cambios/consolas.md`) | `spikes/S-6-consola/` |
| S-7 | T-128 (la ventanita al actualizar, D-186): ¿el ayudante de PowerShell, lanzado escondido como hoy, puede mostrar una ventana con el negro de Iridium sin que Windows la abra minimizada? | Sí: WinForms sin marco, centrada, con las esquinas y el borde de Windows 11; queda visible y sin minimizar, con Segoe UI Variable. El texto largo del error va en dos renglones | `spikes/S-7-ventana-actualizando/` |
| S-8 | Paridad, segunda parte (T-28): ¿qué complementos, conectores, navegador y uso de la PC tiene una sesión de Iridium, y se sabe sin gastar? | Los complementos de la cuenta cargan solos; sus conectores piden iniciar sesión y su estado sale sin gastar. Claude in Chrome se prende con `--chrome` y anda en Windows (falta la extensión de Chrome). Usar la PC, en Windows, Claude Code no lo tiene | `spikes/S-8-capacidades/`, `research/capacidades-del-motor.md` |
| S-9 | Plantillas (T-81): ¿la receta de las pruebas sin ventanas (D-072) anda en otra app de Electron? | Sí: con la receta, la ventana queda fuera de la pantalla, sin foco, se sigue dibujando y la captura sale bien; la consola que abre la app no se ve. Sin ella, la ventana y la consola aparecen y roban el foco | `spikes/S-9-pruebas-sin-ventanas/`, `modulos/plantillas/investigacion.md` |
| S-10 | Frente OpenAI (T-175): ¿Codex trabaja desde Iridium con la cuenta de ChatGPT, sin su app, como Claude? | Sí, con su App Server (el `codex.exe` que trae `@openai/codex-sdk`): sin gastar da la cuenta y su plan, el uso, los modelos, las conversaciones y las skills (las de Iridium cargan si se le da su carpeta); un turno real en *bypass* creó un archivo, corrió un comando y respondió en 10 s sin pedir permisos, con su texto marcado «en el camino» o «final». Sin equivalente: los comandos con «/» y los estilos (`research/codex-app-server.md`) | `spikes/S-10-codex/` |
| S-11 | Frente Plugins (T-95): ¿dónde corre el código de un plugin para que no vea nada fuera de su proyecto, no tumbe Iridium y se pueda frenar? | En una página escondida con el sandbox de Chromium, su propia sesión y un puente mínimo: sin Node, sin red ni `file://`, 134 ms, ~100 MB y se frena en 6 ms. Un `utilityProcess` no cierra nada con los fusibles de Iridium (el permiso de Node se ignora) y `vm` se escapa (D-256, `research/plugins-aislamiento.md`) | `spikes/S-11-plugins/` |
| S-15 | Frente OpenAI (T-264): ¿por qué la consola de la PC de Codex no arranca desde Iridium y cómo se le da lo que necesita? | La configuración de `~/.codex` nombra la carpeta de la app de escritorio de Codex de la versión instalada al escribirla; al actualizarse sin abrirse, ya no está. Con la carpeta de hoy en la configuración de la conversación arranca, y con el ayudante propio de su librería (`SKY_CUA_NATIVE_PIPE=0`) usa la PC con esa app cerrada (D-346) | `spikes/S-15-pc-codex/` |
| S-16 | Frente Android (T-298): ¿se puede pasar una grabación larga en español a texto en la PC, sin nube, desde Electron? | Sí: Parakeet TDT 0.6B v3 con sherpa-onnx, en el procesador, juntando lo hablado en trozos de 25 s: 617 s en 21 s, 5,7 % de palabras mal y 1,3 GB de memoria. Whisper large-v3-turbo se saltea frases (11–20 %). Falta probar habla suelta | `spikes/S-16-voz-a-texto/` |

## Riesgos aceptados
- **El método de uso del SDK es experimental** y su nombre va a cambiar. Está dentro de la frontera; si falla, el uso llega igual con la primera respuesta.
- **El SDK cambia casi a diario.** Versión fija y actualización a propósito.
- **Dos copias del lector de la guía** (Gestor y Centro) mientras convivan (D-026).

## Portón
- [x] Requisitos no funcionales listados.
- [x] Stack decidido, cada elección registrada en `decisiones.md` (D-028).
- [x] Diagrama de componentes con responsabilidades.
- [x] Modelo de datos.
- [x] Procesos centrales descritos.
- [x] Integraciones con su manejo de fallos.
- [x] Requisitos de seguridad del nivel asignado cubiertos.
- [x] Estructura del repo y convenciones.
- [x] Estrategia de pruebas decidida.
- [x] Riesgos técnicos validados con spikes o aceptados explícitamente (el instalador, en la primera iteración).
- [x] Puntos de extensión diseñados.
- [x] El usuario revisó la arquitectura (Q-39, aprobada).
