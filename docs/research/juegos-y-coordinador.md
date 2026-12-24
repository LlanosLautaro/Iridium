# Cómo se hace un juego, probar en vez de planificar, y quién coordina a varias IA (2026-12-24)

**Para:** decidir el camino de los juegos sin hitos (`../modulos/tipos/juego.md`) y el coordinador (`../modulos/paralelo/coordinador.md`). **Pedido del usuario:** el chat del 2026-12-23 y 24. Notas propias, con enlaces. Sigue a `subagentes-y-paralelo.md`.

## En corto
- **Los juegos no se planifican en fila.** La idea del usuario tiene respaldo: la referencia clásica del oficio trata como un mito que la creación de un juego se pueda planificar y agendar.
- **Lo que reemplaza al plan es algo jugable.** Esa misma referencia pide, antes de producir en cantidad, un pedazo con calidad de publicación.
- **En cine hay casos reales de invertir el orden**, pero las fuentes no dicen que planificar sobre: se explora barato y se planifica lo caro.
- **Probar varias opciones sirve cuando son baratas y alguien elige.** Diez versiones sin elegir son diez pendientes.
- **Projects de Claude confirma la forma del coordinador**, pero la documentación no menciona poder usarlo desde Iridium.

## Los juegos
- **Mark Cerny, «Method»** (diapositivas): «es posible planificar y agendar la creación de tu juego» es su mito n.º 1, y «trabajar bien es no tirar nada», el n.º 2. La preproducción es manejar el caos con prototipos sucesivos. Termina con dos niveles de calidad publicable y el diseño general a mano; si eso no sale bien, no mejora solo al producir. [G1]
- **Las fechas duras** pueden hacer más daño que bien: metas en vez de promesas (una columna de 2004). [G2]
- **Supergiant (Hades 2)** se describe como un estudio muy iterativo: «el juego es el documento de diseño». Solo se pudo leer el titular y resúmenes de la nota. [G3]
- **Lo propio:** la guía `juegos/borrador-jugable.md` de la Biblioteca ya decía que las partes van juntas y en chico, y que cada cosa tiene un solo dueño.

**Lo que se saca:** no hay orden entre arte, sonido, mapa e historia, pero sí un punto de encuentro: algo que se juega. Sin él, cada parte anda sola y juntas no hacen un juego.

## El cine
- **The Creator** (Gareth Edwards, 2023): filmó primero en lugares reales con un equipo chico y diseñó el mundo y los efectos sobre lo ya filmado y editado. [C1][C2]
- **Sinners**: el equipo probó ideas en Unreal antes de filmar, a menudo con una versión nueva por día. Lo cuenta Epic, que vende la herramienta. [C3]
- **El matiz:** Runway, que también vende, dice que explorar con IA contesta si una escena funciona, y que no reemplaza del todo la planificación técnica. [C4]
- **Sin comprobar:** no se encontraron datos independientes de cuántas producciones planifican menos.

## El software
- **Varios prototipos antes de elegir:** una empresa de agentes propone escribir diez versiones, probarlas y tirar nueve, y cita un estudio de Stanford en el que los equipos con varios prototipos llegaron a mejores diseños. No se leyó el estudio. [S1]
- **El otro lado:** O'Reilly sostiene que las especificaciones siguen haciendo falta y que ahora cuesta menos llegar al detalle útil. [S2]

**Lo que se saca:** las maquetas y sus tres opciones (D-363) ya son esto para pantallas. En un juego vale lo mismo para lo que no es pantalla: tres lluvias, tres pisadas o tres luces, y se elige.

## Quién coordina a varias IA
| Forma | Cómo es | Para Iridium |
|---|---|---|
| **Projects de Claude** (beta) | Una conversación que reparte en hilos, cada uno una sesión propia; se puede entrar a un hilo y hablarle. Corre en la nube, o en la PC si se prende. | Es la forma a copiar. No figura el Agent SDK, no describe cómo se resuelven los choques y avisa que gasta el uso antes. [P1] |
| **Vista de agentes** (en prueba) | Una pantalla con las sesiones de fondo de la PC y cuáles esperan algo. | Iridium ya lo tiene con la Bandeja y las tarjetas. [P2] |
| **Equipos de agentes** (experimental) | Un líder y compañeros que se escriben. | No anda desde el SDK. [P3] |
| **Subagentes** | Un encargo, un informe y se terminan. | Para lo corto: investigar, revisar, evaluar. [P3] |

No se encontró documentación nueva ligada al lanzamiento de Opus 5.6.

## Lo que un juego le pide a las copias
Mirado en un juego en Unreal de esta PC (32 GB de memoria) y en el código de Iridium:
- **Una copia trae solo lo que git guarda.** Los niveles, modelos, texturas y sonidos suelen estar ignorados, así que nace sin ellos.
- **Al revés es peor:** lo que una IA fabrica ahí en una carpeta ignorada no se junta. Al cerrar la copia, `src/main/infra/copias.ts` mira lo que falta guardar con `git status`, que no nombra lo ignorado, y después borra la carpeta. Se leyó en el código; falta reproducirlo.
- **Los archivos de Unreal y de Blender no se mezclan por líneas:** cada uno necesita un solo dueño a la vez. Unreal puede guardar cada objeto del nivel en su archivo, y así chocan menos.
- **El editor pesa:** la escena de prueba ocupa unos 9 GB con lo que se genera, y ese proyecto ya tiene la regla de un solo motor abierto.

## Fuentes
- [G1] [Method, diapositivas](https://www.slideshare.net/holtt/cerny-method) (desde la 20, leídas en resumen)
- [G2] [Milestones Considered Harmful?](https://gamedeveloper.com/programming/manager-in-a-strange-land-milestones-considered-harmful-)
- [G3] [The game is the design document](https://www.gamesradar.com/games/hades/the-game-is-the-design-document-hades-2-devs-dont-have-long-elaborate-plans-that-lay-out-the-future-of-the-things-were-making-because-supergiant-is-a-heavily-iterative-studio)
- [C1] [How The Creator pioneered a new kind of blockbuster](https://www.inverse.com/entertainment/the-creator-blockbuster-change-process-gareth-edwards-vfx-cinematography) (leída en resumen)
- [C2] [Reverse engineered his filmmaking](https://awn.com/vfxworld/how-gareth-edwards-reverse-engineered-his-filmmaking-creator) (leída en resumen)
- [C3] [Unreal en Sinners](https://www.unrealengine.com/en-US/spotlights/real-time-storytelling-unreal-engine-brings-fast-iteration-to-complex-shots-on-sinners) (leída en resumen)
- [C4] [What is AI previs?](https://runway.com/articles/ai-previs)
- [S1] [Write 10 specs, not 1](https://www.augmentcode.com/blog/write-10-specs-not-1)
- [S2] [The right amount of spec](https://oreilly.com/radar/the-right-amount-of-spec-for-agentic-development) (leída en resumen)
- [P1] [Projects](https://code.claude.com/docs/en/claude-projects.md)
- [P2] [Agent view](https://code.claude.com/docs/en/agent-view)
- [P3] [Run agents in parallel](https://code.claude.com/docs/en/agents)
