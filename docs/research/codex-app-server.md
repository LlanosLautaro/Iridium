# Codex como motor de Iridium (S-10)

**Fecha:** 2026-12-02 · **Versión probada:** `@openai/codex-sdk` 0.173.0 (trae `codex.exe` 0.173.0) · **Spike:** `spikes/S-10-codex/`
**Fuentes:** [Codex App Server](https://developers.openai.com/codex/app-server.md), [Codex SDK](https://learn.chatgpt.com/docs/codex-sdk), [Unlocking the Codex harness](https://openai.com/index/unlocking-the-codex-harness/), [Customization](https://developers.openai.com/codex/concepts/customization), [Configuration Reference](https://developers.openai.com/codex/config-reference). Notas propias, sin copiar texto.

## Las dos puertas de OpenAI
| Puerta | Qué es | Para Iridium |
|---|---|---|
| **Codex SDK** (`@openai/codex-sdk`) | Librería chica: abrir una conversación, mandar, recibir lo que hace | Alcanza para chatear, pero no da el uso, los modelos, iniciar sesión ni frenar con prolijidad |
| **App Server** (`codex app-server`) | El mismo motor que usan la app de Codex y la extensión de VS Code, por JSON-RPC sobre la entrada y salida de un proceso | **La elegida**: tiene todo lo que Iridium le pide hoy a Claude (abajo). El `codex.exe` viene dentro del paquete del SDK: no hace falta instalar nada aparte |
| API de OpenAI con clave | Pago por uso, sin agente: Iridium tendría que hacer leer archivos, correr comandos y editar | Descartada en la propuesta: rehacer un agente entero |

## Lo que se probó (S-10)
**Sin gastar** (`sinGastar.mjs`, 4,7 s todo): la cuenta (tipo `chatgpt` y su plan), el uso (porcentaje, ventana y cuándo se reinicia), los modelos con sus esfuerzos (`low` a `max`), las conversaciones guardadas (de cualquier carpeta: hay que filtrar por la del proyecto) y las skills. **Las skills de Iridium (`iridium:iridium`, `iridium:biblioteca`) aparecen en Codex** con `skills/extraRoots/set` apuntando a la carpeta del framework.

**Un turno real** (`unTurno.mjs`, 10 s, 0 % del uso): conversación nueva con `approvalPolicy: never` y `sandbox: danger-full-access` (el *bypass* de Codex) y la instrucción de Iridium como `developerInstructions`. Creó un archivo, corrió un comando y respondió; **no llegó ningún pedido de permiso**. Eventos que llegan: el texto letra a letra, cada herramienta al empezar y al terminar (comando con su salida, cambio de archivo con su diff, conector, búsqueda), los tokens del turno (el contexto) y el uso. El texto de la IA llega marcado como **en el camino** o **respuesta final** (`phase`): es justo lo que pide la maqueta de la IA trabajando (T-140). Abre además los conectores (MCP) de `~/.codex/config.toml` del usuario.

## Cómo cubre Codex la interfaz `Motor` (`05-arquitectura.md` › La interfaz Motor)
| Operación de Iridium | Con Codex |
|---|---|
| `abrir` / `enviar` | `thread/start` o `thread/resume` y `turn/start`; lo que llega mientras trabaja, `turn/steer` |
| `detener` | `turn/interrupt` |
| Eventos (`mensaje`, `turno`, `contexto`, `uso`) | `item/*`, `turn/completed`, `thread/tokenUsage/updated`, `account/rateLimits/updated` |
| `conversaciones` / `mensajes` | `thread/list` (filtrado por carpeta) y `thread/read` con sus turnos |
| `uso()` | `account/rateLimits/read` |
| Modelo y esfuerzo | `model/list`; `model` y `effort` en cada turno |
| `verificar()` / `iniciarSesion()` | `account/read` / `account/login/start` (con la cuenta de ChatGPT) |
| Instrucción de Iridium, sin preguntas | `developerInstructions`; Codex no tiene una herramienta de preguntas con opciones fuera del modo plan |
| Skills del framework | `skills/extraRoots/set` con la carpeta de skills de Iridium |
| `capacidadesSesion()` / `conectar()` | `mcpServerStatus/list` / `mcpServer/oauth/login` |
| Fotos | entrada `localImage` en el mensaje |
| La PC | el uso de la PC de Codex (complemento `computer-use`, ya instalado en esta PC) |
| `comandos` con «/» | sin equivalente en el App Server: el motor dice `comandos: false` (ya previsto, PA-6) |
| `estilos()` | sin equivalente; Codex tiene `personality` (pragmática, amable): se ve después |
| Claude in Chrome | sin equivalente directo; Codex tiene sus propios conectores de navegador |

## Riesgos
- El App Server se marca **experimental**: puede cambiar entre versiones. Se fija la versión en `package.json` (como el SDK de Claude) y una prueba real a mano al subirla.
- El plan de la cuenta de esta PC es el **gratis**, con una ventana de uso de 30 días. Con `tools/probar-codex.ts` (2026-12-03), un turno chico con GPT-6-Luna y esfuerzo bajo gastó **el 1 %**: cada conversación arranca con unos 23 mil tokens (las instrucciones y las skills). Alcanza para probar, no para trabajar todos los días (D-242).
- Las conversaciones de Codex se guardan en `~/.codex/sessions`, aparte de las de Claude: una conversación sigue siempre con la IA con la que empezó.

**Las instrucciones que carga** (2026-12-03, `fuentes.mjs`, sin gastar): `thread/start` devuelve `instructionSources`. Sin configuración, solo `~/.codex/AGENTS.md`: el `CLAUDE.md` del proyecto no se lee. Con `config.project_doc_fallback_filenames = ["CLAUDE.md"]` en la conversación, se suma el de la carpeta. Con `ephemeral: true` la conversación no queda guardada (T-176, `modulos/plantillas/propuesta-cualquier-ia.md`).
