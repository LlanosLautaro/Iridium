# Cómo se dirige un proyecto con agentes: lo que dicen Anthropic, OpenAI y Google (2026-12-11)

Pedido del usuario: revisar una charla con ChatGPT sobre si la UX, la UI y el desarrollo se están fundiendo, y ver con fuentes de primera mano si eso cambia los hitos de Iridium y lo que muestra en Pendientes. La impresión del usuario: «casi no veo los dibujos en texto; se corrige recién cuando ya es UI, y no sé si está bien».

Notas propias con enlaces; no se copió texto de terceros más allá de frases cortas citadas.

## La respuesta corta

La impresión es **en parte cierta**. Lo que se está cayendo es el **entregable** de la UX (el dibujo en texto, el wireframe estático hecho antes de todo), no las **decisiones** de la UX (qué tarea, en qué orden, qué pasa cuando falla, qué ve la primera vez). Las tres empresas muestran prototipos vivos desde el principio y la corrección sobre algo que se usa; ninguna dice que la estructura se decida sola. Y la fuente más seria sobre UX (NN/g) advierte el riesgo justo de lo que describe el usuario: corregir la terminación en vez de la estructura.

En Iridium hay además un dato propio: de las 108 pruebas respondidas entre Q-300 y Q-489, **92 pasaron enteras**; las 16 que fallaron fueron casi todas por **entender o gustar** («la UX de ese botón es terrible», «en rojo estaba bien», «no se entiende qué tocar») o por el **mundo real** (el instalador, el celular, la lentitud con carga de verdad). Casi ninguna falló en lo que dice una casilla del tipo «la fila dice X», que ya comprueban las pruebas automáticas.

## Qué dice cada uno

### Anthropic
- **El arnés de tres agentes** (Engineering, 2026-03-24, [harness-design-long-running-apps](https://www.anthropic.com/engineering/harness-design-long-running-apps)). Un planificador convierte un pedido de 1–4 frases en una especificación «de producto y diseño técnico de alto nivel», sin bajar a pantallas, porque un error de detalle temprano se arrastra; sí fija una dirección visual. Antes de cada tramo, el que construye y el que evalúa **acuerdan los criterios** (un «contrato»: 27 criterios para un editor). El evaluador **es otro agente**: abre la app con Playwright, saca capturas y la usa «como un usuario». Lo separaron porque un agente que juzga lo suyo «sobrevalora lo mediocre», sobre todo en diseño. Lo calibra una persona leyendo sus juicios y corrigiendo sus criterios. Con modelos mejores (Opus 4.6) sacaron andamios (los tramos, los reinicios de contexto) pero **dejaron el planificador y el evaluador**: sin el primero el que construye se queda corto; el segundo vale «cuando la tarea está más allá de lo que el modelo hace bien solo». Costo: 20 min y USD 9 solo, contra 6 h y USD 200 con el arnés.
- **Desarrollo de producto en la era de agentes** (Jess Yan, 2026-04-29, [claude.com/blog](https://claude.com/blog/product-management-on-the-ai-exponential)). El equipo pasó de «primero el documento» a «primero el prototipo»: una especificación que se ve bien en un documento «se desarma la primera vez que construís contra ella». Las demos reemplazan a las reuniones. En Claude Code, según notas de terceros, las funciones chicas ya no llevan documento previo y las grandes siguen con revisión formal.
- **Claude Design** (lanzado 2026-04-17) y su guía ([Claude Academy](https://academy.claude.com/tutorials/using-claude-design-for-prototypes-and-ux)). Prototipos en alta fidelidad desde el primer pedido, pero con tres reglas: pedir **tres alternativas** lado a lado; usar el **design system real** (sin él, Claude «dibuja su propia versión que solo se parece»); y pedir **primero los estados vacío, de error y de carga**, y cómo se ve con muy pocos datos y con muchos más de lo esperado. Las decisiones de diseño se escriben en una nota para que el código las lea.

### OpenAI
- **Harness engineering** (Ryan Lopopolo, 2026-02-11, [openai.com](https://openai.com/index/harness-engineering/)). Cinco meses, cero líneas escritas a mano. La regla: «las personas dirigen, los agentes ejecutan». Cuando algo no avanzaba, la causa era un entorno mal especificado, no el modelo. Lo que hacen las personas: priorizar, **convertir lo que dicen los usuarios en criterios de aceptación** y validar resultados; se las llama solo «cuando hace falta juicio». El cuello de botella pasó a ser **la prueba humana**, y lo resolvieron haciendo la app legible para el agente: cada copia levanta su app, el agente navega, saca capturas antes y después, y graba un video del error y del arreglo. El `AGENTS.md` es un índice de unas 100 líneas que apunta a `docs/`, que es la fuente de verdad («lo que Codex no ve no existe»), con planes de ejecución, decisiones y una nota de calidad por área.
- **GPT-6 Astra** (2026-09-03, [openai.com](https://www.openai.com/index/gpt-6-astra/)): destaca el frontend, la prueba del sitio que arma y respetar plantillas y estándares de diseño. El «GPT-6.2 Sol / Astra» del texto de ChatGPT no aparece en fuentes oficiales: existen Astra y Sol (según notas de terceros, Sol más barato para Codex), sin el «.2».

### Google
- **«Vibe design» en Stitch** (2026-03-18, [blog.google](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/)): un lienzo donde se pide UI en **alta fidelidad** hablando, prototipos al instante y un `DESIGN.md` con las reglas de diseño para que los agentes de código lo lean (lo abrieron como borrador de formato en abril). Se conecta a Antigravity, Gemini CLI y Claude Code.
- **Stitch Loop** (2026-11-18, [blog.google](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-loop/)): un agente que sigue mejorando un producto ya lanzado. Cada vuelta: **propone** mejoras con evidencia del producto (registros, uso, comentarios), ofrece **una o más soluciones con sus pros y contras** (y opciones visuales), la persona **elige**, el agente construye y abre el cambio con capturas o video, y después **mira si la métrica se movió**. «Nada entra hasta que revisás.» Todavía en lista de espera; nadie midió afuera cuánto acierta.

### La mirada de UX y la de ingeniería
- **NN/g, «Test Complex Interactions Earlier with AI Prototyping»** (Megan Chan, 2026-09-11, [nngroup.com](https://www.nngroup.com/articles/test-earlier-with-ai/)): la IA hace posible probar **interacciones** complejas mucho antes; con dibujos estáticos la gente da opiniones menos concretas y no se ve cómo usa, por ejemplo, unos filtros. Pero: «a veces un prototipo simple responde la pregunta»; y la **trampa de la fidelidad**: lo pulido hace que se deje de mejorar, y puede esconder «el patrón equivocado» o «una jerarquía confusa». «Las decisiones de diseño siguen siendo tuyas.»
- **NN/g, Promptframes** (2024, [nngroup.com](https://www.nngroup.com/articles/promptframes/)): un wireframe con **contenido real** en vez de relleno, porque «el contenido inspira la opinión, no el contenedor». No reemplaza al wireframe; lo completa.
- **Böckeler, desarrollo guiado por especificaciones** (2025-10-15, [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)): escribir mucho antes recrea la cascada; las herramientas que lo imponen generan documentos «tediosos de revisar» y convierten un arreglo chico en 16 criterios. Lo que sí vale: la intención, los criterios de aceptación y los límites.

### ¿Uno o varios agentes? Lo último de Anthropic
- **«When to fold subagents into your main agent loop»** (2026-10, [claude.com](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)): desde Opus 4.5 un solo agente maneja mucho más de lo que se esperaba. Recomiendan **un agente principal** que carga a pedido lo que sabe (skills) y lo que puede hacer (herramientas), y sacar los subagentes de a uno, midiendo si empeora. Los procesos y el conocimiento van en skills; las reglas que no se pueden saltear (validar, aprobar), en herramientas. Según notas de terceros, un solo agente con skills muchas veces salió mejor, más barato y más rápido.
- **Lo que deja con agentes aparte:** que el contexto del principal no se llene, trabajo independiente en paralelo que después se descarta, y separar instrucciones o herramientas que confundirían a uno solo. La **revisión independiente** entra ahí: un contexto nuevo que no vio cómo se hizo.
- **Encaja con el arnés de marzo:** con cada modelo sacaron andamios, pero el evaluador quedó. La tendencia no es «nada de agentes aparte» sino «ninguno sin motivo»: no un equipo de especialistas fijos (el de UI, el de datos), sino un agente con skills y, cuando hace falta, uno nuevo para mirar con ojos limpios o para trabajar en paralelo.
- **Iridium ya está armado así:** la IA de cada proyecto es un agente principal; el framework y la biblioteca son skills que lee a pedido; el conector y el control son las herramientas con las reglas que no se saltean; el enjambre y los frentes en paralelo son el trabajo independiente. El evaluador de Q-491 sería un subagente de los que Anthropic mantiene: se abre al cerrar una iteración, con los criterios y la app, y se cierra.

## Lo que coincide en todas

1. **Lo de antes sigue antes:** qué problema, para quién, qué tareas, qué queda afuera. Nadie construye sin eso (el planificador de Anthropic, el descubrimiento de Jess Yan, los criterios de OpenAI). En Iridium son los hitos 0 a 3 y no cambian.
2. **Lo que se mira es vivo, no un dibujo:** prototipos en los que se hace clic, desde el principio. El dibujo estático en texto ya no es la forma de mostrar la estructura.
3. **Pero la estructura se decide aparte de la terminación:** alternativas lado a lado, estados (vacío, error, carga, extremos) pedidos primero, contenido real, y una persona que juzga la estructura antes de pulir.
4. **El que evalúa no es el que hizo:** un evaluador separado, con criterios escritos y la app abierta, antes de que llegue a la persona. La persona calibra al evaluador y juzga lo que es gusto.
5. **La persona elige entre propuestas con sus pros y contras**, sobre evidencia; no revisa línea por línea.
6. **Menos andamio cuando el modelo mejora:** Anthropic sacó pasos del arnés con cada modelo nuevo. Un método rígido envejece rápido; conviene revisarlo cuando cambia el modelo.

## Qué es Iridium frente a esto

Iridium ya hace mucho de lo que estas empresas describen como lo nuevo: el `AGENTS.md` como índice, `docs/` como fuente de verdad, las decisiones con su porqué, el design system con fichas para la IA (lo mismo que el `DESIGN.md` de Google), el control que hace cumplir los formatos, las maquetas vivas con versiones lado a lado y direcciones, el avance solo, las copias en paralelo. Es, en los términos de OpenAI, un arnés.

Los dos huecos que muestra la investigación:

### 1. El hito 4 pide dibujos estáticos y el 6 los vuelve vivos recién después
Hoy el hito 4 (UX) pide «wireframes de baja fidelidad, sin colores ni estilo», que en la práctica salen como dibujos en texto, y el hito 6 recién arma el design system y las maquetas. El usuario no los mira mucho y corrige cuando ya es UI. Eso tiene un costo concreto: los arreglos de estructura llegan tarde, con la pantalla ya pulida (la trampa de la fidelidad). Varios de los fallos de las pruebas fueron eso: la demo que no se entendía (Q-388, Q-394), el botón del enjambre (Q-419).

**Lo que proponen las fuentes, llevado a Iridium:** que la estructura se vea **viva desde el hito 4**, pero **en gris**: maquetas HTML con un sistema neutro que trae Iridium (sin dirección visual), contenido real y los estados, y dos o tres estructuras para elegir lado a lado en Diseño. Así se juzga cómo se usa sin distraerse con cómo se ve. Las decisiones de UX (historias, flujos, estados, principios) siguen escritas en `04-ux.md`. El hito 6 **viste** esas mismas maquetas con la dirección y el design system, en vez de rehacerlas. Lo decide el usuario en una `Q-n`.

### 2. A Pendientes llegan pruebas que no necesitan los ojos del usuario
El 61 % de las respuestas de Q-300 a Q-489 fueron pruebas, y hoy le esperan ocho. La mayoría de sus casillas comprueban algo que una prueba automática ya vio («la fila dice X»). Lo que la persona aporta de verdad, según los datos propios y según OpenAI y Anthropic, es **juicio** (¿se entiende?, ¿me gusta?) y **mundo real** (su celular, su GitHub, su PC con carga de verdad). Hoy además repasa una maqueta o una iteración la misma IA que la hizo, que según Anthropic es la que más se perdona.

**Lo que proponen las fuentes, llevado a Iridium:** un **evaluador** separado (otra IA, que no hizo el trabajo, con los criterios de aceptación escritos antes de construir) que recorre la app con Playwright y capturas antes de que la prueba llegue a la Bandeja; lo que comprueba él no se le pide al usuario y queda como evidencia (capturas al lado). La prueba del usuario queda en lo que solo él puede ver. Lo decide el usuario en una `Q-n`.

### Ideas para después (no se proponen ahora)
- **Propuestas con evidencia en operación**, como Stitch Loop: que la ronda de UX (`ronda-ux.md`) proponga mejoras a partir de los comentarios R-n y del uso, con dos o tres soluciones y sus pros y contras, y después mire si el problema se fue.
- **Una nota de calidad por área** (la de OpenAI): qué tan bien está cada frente en pruebas, UX y deuda, para que el avance solo sepa dónde conviene limpiar.
- **Revisar el método con cada modelo nuevo:** sacar los andamios que el modelo ya no necesita (Anthropic).

## Lo que no se pudo verificar del texto de ChatGPT
- «GPT-6.2 Sol / Astra»: no aparece el «.2» en fuentes oficiales.
- Que Opus 5.5 mejoró la carga de «39 de 40 páginas»: no se encontró la fuente.
- La revisión de 83 estudios de Wiley: no se abrió; no se usa acá.
