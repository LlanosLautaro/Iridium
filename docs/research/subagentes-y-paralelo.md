# Subagentes, orquestación y trabajo en paralelo (2026-12-02)

**Para:** decidir cómo aprovechar más la suscripción (el plan 5x, con un 2 % de la semana usado trabajando intensivo) y qué ajustar en el framework. **Pedido del usuario:** el chat del 2026-12-02. Notas propias, con enlaces; no se copió texto de las fuentes.

## Lo que ofrece hoy Claude Code (documentación de Anthropic)

| Herramienta | Qué es | ¿Anda desde Iridium (Agent SDK, sin pantalla interactiva)? |
|---|---|---|
| **Subagentes** | La sesión le pasa una tarea a otra instancia con contexto propio; vuelve solo el resultado final. Corren en segundo plano por defecto y pueden anidarse hasta 3 niveles. Se definen en `.claude/agents/`, en un complemento o por código (`agents` en las opciones), con su modelo, esfuerzo, herramientas y skills | **Sí.** Ya pasan: la IA los usa sola (Opus 5 delega con facilidad). Iridium hoy solo muestra la línea «Agent» y no lo que hace adentro |
| **Flujos dinámicos** (*workflows*) | Un guion que reparte trabajo entre decenas o cientos de subagentes (`agent`, `parallel`, `pipeline`), de a 16 a la vez por defecto. Para auditorías de todo el código, migraciones mecánicas, investigaciones cruzadas, «arreglar hasta que pase el control» | **Sí** (SDK 0.3.149 o más; Iridium tiene 0.3.332, y con `bypassPermissions` arranca sin preguntar). Cuidado: desde el SDK, al acabarse el uso los agentes fallan en vez de esperar |
| **Equipos de agentes** (*agent teams*) | Una sesión líder y compañeros que se mandan mensajes y comparten una lista de tareas. Experimental, apagado de entrada | **No**: necesita la pantalla interactiva. Desde el SDK un «compañero» corre como subagente común |
| **Copias aisladas** (*worktrees*) | Cada sesión o subagente trabaja en su propia copia del repositorio (una rama aparte), sin pisarse | Sí, pero la copia y el juntar después los maneja quien lanza (Iridium) |
| **Sesiones en paralelo** | Varias conversaciones a la vez, cada una con su carpeta | Sí: Iridium ya lo hace, una por proyecto (D-021) |

Topes que se pueden poner: profundidad (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`), cuántos a la vez (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`, 20 o más de entrada) y gasto (`maxBudgetUsd`).

## Lo que aconseja Anthropic

- **Varios agentes gastan de 3 a 10 veces más** que uno solo para lo mismo, y en total tardan más (aunque en paralelo terminen antes). Con el 2 % de la semana usado, el gasto no es el problema; la calidad sí.
- **Empezar por lo más simple:** un orquestador que reparte tareas acotadas. Pasar a algo más complejo solo cuando se vea que hace falta.
- **Dividir por contexto, no por rol.** Funciona: investigaciones independientes, partes con límites claros, y **un verificador** que revisa contra criterios explícitos. No funciona: «planificador → programador → probador» sobre lo mismo (se pierde información en cada pase, como el teléfono descompuesto).
- **El verificador necesita criterios concretos** (la suite entera, casos negativos); si no, aprueba de más («victoria temprana»). Todo ciclo de arreglar y verificar lleva un tope de vueltas y qué hacer si no alcanza.
- **Cada agente en paralelo, dueño de sus archivos**: dos que tocan lo mismo chocan.
- **Medir antes de agrandar:** unas pocas tareas de muestra, con y sin subagentes, contando tokens y tiempo.
- Un artículo de octubre de 2026 recuerda que muchas veces **un solo agente con skills que se cargan cuando hacen falta** rinde mejor que muchos subagentes; los subagentes valen cuando el contexto se ensucia, cuando hay trabajo paralelo descartable o cuando un agente tiene demasiadas herramientas.

## Dónde está el cuello de botella en Iridium

1. **El avance solo trabaja de a uno y solo si ninguna IA trabaja** (`core/avance.ts`: con una sesión en marcha no arranca nada). Con el usuario trabajando en cualquier proyecto, el avance solo está quieto: ahí se pierde casi todo el uso disponible.
2. **Un proyecto, una conversación** (D-021, opción 3 descartada): dos frentes del mismo proyecto no avanzan a la vez.
3. **Los subagentes no se ven**: el usuario no sabe qué hace la IA cuando delega, ni cuánto gasta.
4. **El framework no dice cuándo delegar**: cada sesión decide sola, sin un verificador fijo para cerrar iteraciones ni la división «por contexto».

## Propuesta, en orden de valor por esfuerzo

1. **El avance solo en paralelo** (T-155): hasta N pasos a la vez, en proyectos distintos, aunque el usuario esté trabajando en otro; N y el tope de la semana en Ajustes › Capacidades. Es lo que más uso aprovecha y casi no cambia el modelo de Iridium.
2. **Agentes propios del framework y verlos trabajar** (T-156): el complemento de Iridium trae subagentes definidos (un **verificador** que prueba los criterios de aceptación antes de pedir la `Q-n` de prueba, con la suite entera y un tope de vueltas; un **investigador** para el hito 3 y el `research/`, varios en paralelo), y la conversación muestra cada subagente con lo que hace y lo que gastó.
3. **El framework dice cuándo delegar** (T-158): una sección corta en `SKILL.md` con lo de arriba (por contexto, no por rol; verificador con criterios; flujos solo para auditorías grandes, como el paso 8 de calidad o el control en todos los proyectos), y su novedad.
4. **Dos frentes del mismo proyecto a la vez** (T-157): cada uno en su copia aislada (*worktree*) con su conversación, y Iridium junta al terminar (la sincronización de T-153 ya sabe juntar lo que no choca). Es lo más grande y cambia D-021: conviene después de medir 1 y 2.

Los equipos de agentes quedan afuera mientras no anden desde el SDK.

## Fuentes
- [Run agents in parallel](https://code.claude.com/docs/en/agents)
- [Orchestrate subagents at scale with dynamic workflows](https://code.claude.com/docs/en/workflows)
- [Orchestrate teams of Claude Code sessions](https://code.claude.com/docs/en/agent-teams)
- [Subagents in the SDK](https://code.claude.com/docs/en/agent-sdk/subagents)
- [Create custom subagents](https://code.claude.com/docs/en/sub-agents)
- [Multi-agent coordination patterns](https://claude.com/resources/articles/multi-agent-coordination-patterns)
- [When to use multi-agent systems (and when not to)](https://claude.com/resources/articles/building-multi-agent-systems-when-and-how-to-use-them)
- [When to fold subagents into your main agent loop](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)
