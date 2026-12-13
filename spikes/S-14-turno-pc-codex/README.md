# S-14 — El turno de la PC con Codex (T-234)

**Pregunta:** ¿se puede frenar una herramienta de Codex (la de la PC) hasta que Iridium le dé el turno, sin tocar la configuración de Codex?

**Conclusión (2026-12-13, Codex 0.173.0):** sí, con un hook `PreToolUse` puesto en la configuración de la conversación (`config.hooks` de `thread/start`).
- Codex lo acepta (`source: sessionFlags`) pero lo marca `untrusted` y no lo corre. Con `hooks.state["<key>"].trusted_hash = "<currentHash>"` en la misma configuración pasa a `trusted` y corre. La huella cambia con el comando; se lee de `hooks/list` en una conversación efímera, sin gastar (`hooks.mjs`).
- El hook recibe en la entrada `session_id` (el hilo), `cwd`, `tool_name` (con guion bajo: `mcp__codebase_memory__list_projects`) y `tool_input`. La herramienta espera lo que tarda el hook; con `permissionDecision: deny` no corre y la IA lee el motivo (`turno.mjs`, `hook.mjs`).
- Los comandos corren con PowerShell: un comando que empieza con comillas falla («exited with code 1»). `onFailure: 'block'` (no `on_failure`) frena la herramienta si el hook falla.
- La PC de Codex es su consola de JavaScript (`node_repl`/`cua_repl`, herramienta `js`) con la librería `sky`; el navegador usa la misma consola sin `sky`. En esta PC esa consola no arranca desde el Codex de Iridium («no encuentra la ruta»): T-264.
- La cadena entera con lo de Iridium (`cadena.test.ts`): la herramienta esperó a que otra conversación soltara la PC.

Uso: `node spikes/S-14-turno-pc-codex/hooks.mjs <codex.exe>`; `node spikes/S-14-turno-pc-codex/turno.mjs <codex.exe> [dejar|negar] [matcher]` (gasta un turno chico); `CODEX_EXE=<codex.exe> [CADENA_ROTA=1] pnpm exec vitest run --config spikes/S-14-turno-pc-codex/vitest.config.ts` (gasta un turno chico).
