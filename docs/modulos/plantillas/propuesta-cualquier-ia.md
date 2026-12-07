# Propuesta: que lo que sabe Iridium llegue igual a Claude y a Codex

**Fecha:** 2026-12-03 · **Frente:** Biblioteca · **Trabajos:** T-176, T-118 · **Decisión que la pidió:** D-259 · **Se elige en:** Q-385

## Qué recibe hoy cada IA al abrir una conversación de Iridium
Medido en el código (`motor/sdk.ts`, `motor/codex.ts`) y, para Codex, con su App Server sin gastar uso: `thread/start` dice qué archivos de instrucciones cargó (`spikes/S-10-codex/fuentes.mjs`).

| Qué | Claude | Codex |
|---|---|---|
| La instrucción de Iridium («Trabajás desde Iridium…», los números, lo que espera) | sí | sí (con la línea de los acentos, D-258) |
| Las skills `iridium` (el framework) y `biblioteca` | sí, como complemento | sí, con `skills/extraRoots/set` (S-10) |
| El `CLAUDE.md` del proyecto (qué es, el stack, cómo correr las pruebas, «leé `docs/estado.md`») | sí | **no**: Codex solo busca `AGENTS.md` |
| Tus instrucciones globales (`~/.claude/CLAUDE.md`: hablame en español, no programo, cuándo pasar a un chat nuevo) | sí | **no**: recibe `~/.codex/AGENTS.md`, que tiene una línea vieja de abril para otro proyecto tuyo |
| La memoria de Claude del proyecto | sí | no (es de Claude) |
| El control al terminar el turno | sí | sí |
| Herramientas propias de Iridium para la IA (anotar una `Q-n` con su número y su formato, buscar en la biblioteca) | no hay | no hay |

**Lo que falta de verdad a Codex son los dos `CLAUDE.md`.** Sin el del proyecto, «Continúa con el proyecto» (Seguí) depende de que Codex adivine que tiene que leer `docs/estado.md` y cargar el framework; la demo anduvo porque cada pedido traía escrito lo que había que hacer. Sin el tuyo, Codex no sabe que no programás ni que querés las decisiones explicadas por sus consecuencias. Las skills y la instrucción ya le llegan igual.

**Se arregla sin escribir archivos:** con el ajuste `project_doc_fallback_filenames = ["CLAUDE.md"]` en la configuración de cada conversación (como ya se apagan los conectores, D-245), Codex carga el `CLAUDE.md` del proyecto: probado, `instructionSources` pasa de solo `~/.codex/AGENTS.md` a sumar el `CLAUDE.md` de la carpeta. Tus instrucciones globales van pegadas a la instrucción de la sesión de Codex. Ninguna de las dos cosas toca tu configuración de Codex ni los proyectos. Cuesta unos 2 mil tokens más por conversación de Codex (hoy arranca con unos 23 mil).

Lo que no va: la memoria de Claude (lo que vale para cualquier IA ya se pasa al framework, como las reglas de formato) y tus skills personales de Claude (lo que sabe Iridium está en sus propias skills, D-219). La línea vieja de `~/.codex/AGENTS.md` nombra su proyecto, así que no se mete con los demás; no hace falta tocarla.

## Lo que la instrucción no alcanza: un MCP propio de Iridium
Un MCP es un programa que Iridium le ofrece a la IA como un conector más, con herramientas propias. Las dos IA lo aceptan en la configuración de cada conversación, sin instalar nada (Claude con `mcpServers`, Codex con `mcp_servers`), y correría con el Node que ya trae Iridium. Tendría pocas herramientas:
- **Buscar y leer la biblioteca** por tema, para el tipo del proyecto, en vez de abrir el índice y adivinar el archivo.
- **Anotar** una pregunta, un trabajo o una decisión: Iridium pone el número, escribe el formato y lo valida en el momento, en vez de que la IA edite el archivo y el control la corrija al final del turno.
- **Revisar** con el control antes de terminar.

Ventajas: los formatos dejan de depender de que la IA los copie bien (sobre todo con modelos baratos, como se vio en la demo, D-258), y lo mismo sirve a cualquier IA que acepte MCP. Desventajas: es un trabajo mediano con su propia calidad, suma unas definiciones de herramientas a cada conversación y la IA puede seguir editando a mano (no lo reemplaza, lo ofrece). No sirve para las instrucciones: ninguna de las dos IA lee sola lo que ofrece un MCP al arrancar.

## Opciones
- **A) Solo la instrucción de la sesión (chico).** Codex recibe los dos `CLAUDE.md` y el framework deja de decir «el Claude Code que trae Iridium» cuando es Codex. El MCP vuelve a idea (T-118). Cierra lo que falta hoy; los formatos los sigue cuidando el control.
- **B) Las dos, en ese orden (recomendada).** Primero A, que es chica y es lo que hoy le falta a Codex. Después, el MCP de Iridium con las tres herramientas de arriba, para las dos IA a la vez (T-118, mediano). Lo primero arregla Seguí con Codex ya; lo segundo hace que los formatos salgan bien de una con cualquier IA.
- **C) Solo el MCP.** No alcanza: las instrucciones no llegan por un MCP, así que Codex seguiría sin los `CLAUDE.md`.

## Cómo se prueba (con A, y con B en su primera parte)
- Sin gastar: `fuentes.mjs` con la configuración de Iridium muestra el `CLAUDE.md` del proyecto entre lo que cargó Codex; una prueba de `codex.ts` mira que la configuración y la instrucción lo lleven.
- Con uso (cerca del 1 % del mes gratis por turno): en un proyecto de prueba, Seguí con Codex lee `docs/estado.md` y responde en español explicando por consecuencias, sin que el pedido lo diga.

## Repaso del 2026-12-06: lo que le faltaba todavía a Codex
Después de `AGENTS.md` (D-263) y el conector (D-290, D-291), medido en el código y con el App Server de Codex sin gastar (`spikes/S-10-codex/skillsProyecto.mjs`). Lo hecho, en D-306 y el log de PL-I8.

| Qué | Claude | Codex antes | Codex ahora |
|---|---|---|---|
| Instrucciones del proyecto (`AGENTS.md`) y las tuyas | sí | sí | sí |
| Las skills de Iridium (framework y biblioteca) | sí | sí | sí |
| El conector de Iridium | sí | sí | sí |
| Tus skills propias (las de la carpeta Skills, enlazadas en `~/.claude/skills`) | sí | **no** | sí |
| Las skills del proyecto (`.claude/skills`) | sí | **no**: Codex solo busca `.agents/skills` | sí, en una conexión propia del proyecto para que no lleguen a otro |
| El aviso de los atajos de Windows al usar la PC | sí | **no** | sí |
| El tono (estilos de respuesta) | sí | no | no: Codex no tiene estilos (tiene `personality`, otra cosa); Ajustes lo dice |
| La memoria de Claude del proyecto | sí | no | no: lo que vale para cualquier IA va al `AGENTS.md` (regla nueva del framework) |
| Las skills de afuera (las carpetas sueltas de `~/.claude/skills`, las sincronizadas de claude.ai) | sí | no | no, a propósito (D-305): las de claude.ai hablan de herramientas de Claude |
| Los comandos con «/» | sí | no | no: el App Server no los tiene |

`~/.codex/AGENTS.md` (la configuración de Codex del usuario) tiene una línea vieja para otro proyecto que llega a toda conversación de Codex; no se toca desde acá.
