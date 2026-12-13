# S-15 — La consola de la PC de Codex desde Iridium (T-264)

**Pregunta:** ¿por qué la consola de JavaScript con la que Codex usa la PC (`node_repl`, `cua_repl`) no arranca desde el Codex de Iridium («El sistema no puede encontrar la ruta especificada»), y cómo se le da lo que necesita?

**Conclusión (2026-12-13, Codex 0.173.0, app de escritorio de Codex 26.1209):**
- La consola viene en la app de escritorio de Codex (`<paquete>\app\resources\cua_node\bin\node_repl.exe`). Esa app escribe en `~/.codex/config.toml` (`mcp_servers.node_repl`) y en la caché del complemento `unified-computer-use` (`.mcp.json`, `cua_repl`) la carpeta de la versión que estaba instalada. Se actualizó (26.1123 → 26.1209) sin abrirse: la carpeta vieja ya no está (`estado.mjs`).
- Con la carpeta de hoy en `config.mcp_servers` de `thread/start` (solo esa conversación), las dos consolas arrancan (`los-dos.json`). Codex devuelve la suya en `config/read` con campos `null` que no acepta de vuelta: hay que sacarlos.
- Arrancada, la librería de la PC esperaba el tubo del ayudante que abre la app de escritorio (`SKY_CUA_NATIVE_PIPE=1`, `SKY_CUA_NATIVE_PIPE_DIRECTORY`): sin la app abierta, «native pipe is unavailable». Con `SKY_CUA_NATIVE_PIPE=0` usa su propio ayudante (`codex-computer-use-swift.exe`) y anda con la app cerrada: «Veo 39 apps» (`sin-tubo.json`, `turno.mjs`). Con `1` y sin el tubo no llega a la PC: así queda sin «Usar la PC».
- La carpeta de hoy sale del registro de Windows (`HKCU\…\AppModel\Repository\Packages\OpenAI.Codex_<versión>…`, `PackageRootFolder`).
- La cadena entera con el motor de Iridium (`cadena.test.ts`): otra conversación tenía la PC, Codex esperó su turno y después vio las apps abiertas.

Uso: `node spikes/S-15-pc-codex/estado.mjs <codex.exe> [config.json]` (sin gastar: el estado de las consolas); `node spikes/S-15-pc-codex/turno.mjs <codex.exe> <config.json> cua_repl` (gasta un turno chico); `pnpm exec vitest run --config spikes/S-15-pc-codex/vitest.config.ts` (gasta un turno chico). El `config.json` se arma con la definición de `cua_repl` de la caché de Codex con la carpeta cambiada (y, para el ayudante propio, `SKY_CUA_NATIVE_PIPE` en 0); no se guarda porque nombra la carpeta del usuario.
