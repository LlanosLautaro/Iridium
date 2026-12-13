# Definición del módulo: En paralelo

**Fecha:** 2026-12-02
**Estado:** aprobada en Q-348 (D-226).
**Base:** `propuesta.md` (aprobada en Q-347, D-225), D-224, `research/subagentes-y-paralelo.md` y el avance solo (`modulos/frentes/diseno-tecnico.md`, D-176 a D-178, D-194).

## Objetivo del módulo
Aprovechar el uso de la suscripción que hoy se pierde: que el avance solo trabaje varios pasos a la vez en proyectos distintos, aunque estés usando Iridium (parte 1); que cada frente diga qué toca, para saber cuáles pueden ir juntos (parte 2); y, al final, que dos frentes del mismo proyecto avancen a la vez, cada uno con su IA (parte 3). Siempre **una IA independiente por paso**, con su conversación, nunca subagentes (D-224).

## Criterios de éxito
- Mientras trabajás con la IA en un proyecto, el avance solo toma pasos de otros proyectos, hasta el número elegido, y no se ve ni se siente en lo que estás haciendo.
- Nunca toma un paso en el proyecto que estás usando (con la IA trabajando, abierto en pantalla en los últimos 10 minutos o en VS Code, D-027).
- No te deja sin uso: lo que reservan los pasos en marcha cuenta antes de tomar otro, y los topes de «Deja libre» y «Hasta el … % de la semana» siguen valiendo.
- Cada paso tomado se ve como hoy: su conversación en el proyecto, la línea «para avanzar sola» y el renglón en el aviso al volver; con varios, se ven todos.
- Con el número en 1 y «Solo cuando no uso Iridium» prendido, se comporta exactamente como hoy.
- (Parte 2) Cada frente en curso dice qué carpetas y documentos toca, y el Mapa muestra qué frentes del mismo proyecto pueden ir a la vez.
- (Parte 3) Dos frentes del mismo proyecto avanzan a la vez sin pisarse los documentos ni los números, y lo hecho se junta solo cuando no choca.

## Parte 1 — El avance solo en paralelo entre proyectos (T-155)

### Cómo decide, cambiado
Hoy (D-178): mira cada minuto; toma **un** paso solo si Iridium lleva los minutos elegidos sin usarse **y ninguna IA trabaja**. Pasa a:

| Condición | Hoy | Con En paralelo |
|---|---|---|
| Ninguna IA trabajando | obligatorio | **sale**: cuentan solo los pasos del avance en marcha, hasta «A la vez» |
| Minutos sin usar Iridium | obligatorio | solo si prendés **«Solo cuando no uso Iridium»** (apagado de entrada, D-226) |
| Proyecto con la IA trabajando | no se toma | igual |
| Proyecto abierto en pantalla | (no hacía falta: no trabajaba mientras usabas Iridium) | **no se toma** si lo miraste en los últimos 10 minutos, como VS Code (D-027) |
| Dos pasos en el mismo proyecto | (uno solo en total) | **nunca**, hasta la parte 3 |
| El uso | el paso cabe en lo que queda del período | el paso cabe en lo que queda **menos lo que reservan los pasos en marcha** |

### Cuánto reserva cada paso
Cada paso en marcha reserva lo mismo que hoy pide que quede para empezarlo: chico 10, mediano 40, grande 70 (D-178 › 3, D-194). Un paso nuevo se toma si lo disponible (lo que queda del período menos «Deja libre») menos la suma de las reservas en marcha es mayor que lo que pide su tamaño. Ejemplos con el período entero: dos chicos y un mediano entran (60); un grande y un chico entran (80); un grande y un mediano, no (110). Tus propias sesiones no reservan: gastan, y el uso que se vuelve a leer antes de cada paso ya lo muestra.

Con los datos de lo gastado (`arranques.json`, D-178 › 6) se puede ajustar después; con varios pasos a la vez, lo gastado por cada uno pasa a ser aproximado (el uso es uno solo para todos), y el aviso lo dice así.

### Lo que se ve
- **Ajustes › Capacidades › Avance solo** suma dos ajustes: **A la vez** (de 1 a 4; de entrada, 2) y **Solo cuando no uso Iridium** (interruptor). «Minutos sin usar» solo cuenta con ese interruptor prendido.
- **Inicio:** la tarjeta de cada proyecto con un paso del avance en marcha dice cuál («Avanzando sola: …»), para que veas de un vistazo qué está trabajando sin vos.
- **El aviso al volver** junta todos los pasos que se tomaron, como hoy.
- Si un paso necesita algo tuyo, deja la `Q-n` y cierra, como hoy: aparece en la Bandeja.

## Parte 2 — Cada frente dice qué toca (T-158)
- El `estado.md` de cada frente suma un campo `**Toca:**` con las carpetas y archivos del código y los documentos propios que suele cambiar (`src/main/core/avance.ts`, `src/renderer/secciones/proyecto/Mapa.tsx`, `docs/modulos/paralelo/`). Lo escribe la IA al definir o diseñar el frente y lo pone al día al cerrar una iteración si tocó algo nuevo.
- **Iridium calcula** qué frentes en curso del mismo proyecto chocan (comparten algo de lo que tocan) y el Mapa lo muestra: «Puede ir a la vez con: Biblioteca». Lo calcula Iridium y no lo escribe la IA en otro lado, para no tener dos lugares que se desfasan (D-175).
- Los documentos generales (`estado.md`, `trabajo.md`, `decisiones.md`, los del hito) los tocan todos: no cuentan como choque; su reparto es de la parte 3.
- El formato va en el framework junto con su lector, el control y sus pruebas (D-086), con su novedad para los otros proyectos.

## Parte 3 — Dos frentes del mismo proyecto a la vez (T-157)
Definida el 2026-12-03, después de usar las partes 1 y 2 (el orden aprobado en Q-347). Lo que falta decidir va en Q-368.

### Lo que no cambia de la idea original
- **La conversación de siempre sigue en la carpeta del proyecto.** Solo el frente que se suma en paralelo trabaja en **su copia aparte** (un *worktree* de git: la misma historia, otra carpeta, una rama propia `paralelo/<frente>`), con su propia conversación. Así, lo que hacés en el chat del proyecto no cambia.
- **Se empieza a mano desde Frentes:** en un frente que dice «Puede ir a la vez con …» (la parte 2), **Trabajar en paralelo** abre su conversación en una copia. Un frente que choca con el que está en marcha no lo ofrece. Que lo tome el avance solo sigue en Could.
- **Las copias viven fuera del proyecto**, en la carpeta de datos de Iridium (`copias/<proyecto>/<frente>`): las búsquedas, las pruebas y el control del proyecto no las ven dos veces, y no entran a git ni a la nube. La primera vez la copia instala sus dependencias (`pnpm install` y parecidos: un minuto y algo de disco; con pnpm, casi nada, porque comparte los paquetes).
- **Juntar es lo de la sincronía de dos PC** (T-153, D-222): cuando la sesión de la copia termina su turno con un commit, Iridium le pregunta a git si choca con la rama del proyecto (`merge-tree`, sin tocar la carpeta); si no choca, lo junta solo y sube; si choca, no toca nada y lo avisa en la pestaña Git, con **Juntar con la IA** para resolverlo.
- **Cuándo se borra la copia:** al cerrar su conversación con todo juntado. Si quedó algo sin juntar, no se borra.
- **Lo que se ve:** la barra del proyecto suma un selector con la conversación de cada frente en paralelo («Chat del proyecto · En paralelo: Biblioteca»); la tarjeta de Inicio cuenta las que trabajan («2 trabajando»). La forma exacta es de la UX.
- Cambia D-021 en lo de «una conversación por proyecto»: pasa a una por proyecto más una por frente en paralelo, hasta «A la vez».

### El riesgo principal: los documentos de todos y los números
Medido contra cómo trabaja hoy cada sesión:
1. **Los números se repiten.** Cada sesión toma «el más alto + 1» de `Q-n`, `D-n` y `T-n`. Dos copias a la vez sacan las dos `D-244`.
2. **Git ve un choque donde no lo hay.** Dos sesiones que agregan cada una su decisión al final de `decisiones.md`, o su `Q-n` arriba de «Preguntas abiertas», no se contradicen, pero git lo cuenta como choque (las dos cambian el mismo lugar). Con D-222 tal cual, casi toda copia terminaría en «no se pudo juntar».
3. **Lo que se reescribe no se puede juntar solo.** «En qué estamos», «Próximo paso» y la fila del frente en «Módulos» de `estado.md` se reescriben en cada sesión: dos versiones del mismo párrafo no se suman, hay que elegir o reescribir.

### Las salidas (Q-368)
**A) Iridium da los números y la copia no escribe el `estado.md` general (recomendada).**
- Los números los da Iridium: la sesión los pide con un comando del framework y nunca se repiten, aunque haya tres copias; quedan seguidos y en orden de fecha.
- En una copia, la sesión escribe lo de su frente como siempre (`modulos/<frente>/`). De lo general, en `decisiones.md` y `trabajo.md` solo **agrega** entradas al final y cambia las de sus `T-n`; esos dos archivos se juntan «sumando» (si las dos agregaron al final, quedan las dos). El `estado.md` general no lo toca: sus `Q-n` van en «Preguntas abiertas» del `estado.md` de su frente, y la Bandeja y la tarjeta las leen también de ahí; lo que hizo, en «En qué estamos» de su frente.
- La conversación del proyecto, la próxima vez que trabaja, pasa a «En qué estamos» general lo que cerraron los frentes en paralelo.
- *Ventaja:* casi nunca choca, sin gastar uso en juntar; las `Q-n` aparecen en la Bandeja apenas se escriben. *Desventaja:* es la de más trabajo (el comando de los números, las preguntas de un frente en su `estado.md` con su lector y su control, y la novedad del framework); y el general queda un rato atrasado hasta que la conversación del proyecto lo pone al día.

**B) Números reservados por frente.**
- Al abrir la copia, Iridium le aparta un bloque (`D-300` a `D-309`, `Q-370` a `Q-379`…) y la sesión numera dentro de él. Lo demás, como en A (sumar `decisiones.md` y `trabajo.md`, no tocar el `estado.md` general).
- *Ventaja:* no hace falta el comando: alcanza con una línea en la instrucción de la sesión. *Desventaja:* los números saltan (`D-244` y después `D-300`) y `decisiones.md` deja de estar en orden; un frente que gasta su bloque necesita otro; y se ve raro en la Bandeja y en el Mapa.

**C) Cada copia escribe como hoy y una IA junta lo que choca.**
- La sesión de la copia escribe todo igual que en el chat del proyecto (también el `estado.md` general y sus números). Al juntar, lo que no choca entra solo; lo que choca (casi siempre `estado.md` y `decisiones.md`) lo junta una conversación de Iridium que renumera lo repetido y reescribe los párrafos.
- *Ventaja:* el framework no cambia y es lo más rápido de construir. *Desventaja:* cada vez que se junta gasta uso y tarda; renumerar puede romper referencias (una `Q-n` que ya contestaste con el número viejo); y si esa conversación se equivoca, el error está en lo general.

**Por qué A:** es la única donde juntar no depende de una IA ni deja los números salteados; el trabajo extra es una vez, en el framework, y sirve igual cuando el avance solo tome dos frentes del mismo proyecto (el Could).

## Parte 6 — Antes de operación (T-165, D-278)
Escrita el 2026-12-08. Elegido en Q-400 (C, las dos): **A)** el framework propone frentes en cualquier hito y **B)** el avance solo también toma trabajo de los hitos, frenando en cada portón. Tu nota: los hitos son «puertas grandes», la guía del flujo, y no deberían frenar el avance salvo que haga falta; en la UX se diseñan tableros e interfaces en muchos lugares a la vez, y la investigación de una función también puede ser un frente.

### El problema, medido
- **Hoy los frentes nacen en operación.** El framework los nombra en el hito 2 («Módulos previstos»: solo se identifican) y los abre en el 10 (`referencias/10-operacion.md` › Algo con vida propia). Iridium ya los lee en cualquier hito (el Mapa y el avance solo no miran el hito: un frente con ruta y pasos `sola` se toma igual), pero ninguna IA los abre antes porque nada lo dice.
- **Los hitos no tienen ruta.** Lo que el Mapa muestra del hito en curso son las casillas de su portón (o sus iteraciones, en el 7): criterios de salida, sin tamaño ni `sola`. El avance solo no tiene qué tomar en un proyecto hasta que llega a operación, aunque haya trabajo que la IA puede hacer sin vos (investigar alternativas en el 1, el dominio en el 3, borradores de flujos en el 4).

### A) Un frente en cualquier hito
**Cuándo se abre.** Con el mismo criterio de `referencias/modulos.md` › Cuándo algo es un módulo (dominio propio, flujos propios, otro ritmo, se activa o se distribuye aparte), pero en el hito en que aparece, no recién en operación. Lo que cambia es la lectura del tercer criterio: **lo que se puede trabajar en paralelo con el resto ya es otro ritmo**. Ejemplos por hito:

| Hito | Qué suele aparecer como frente |
|---|---|
| 2 Definición | los «Módulos previstos» con vida propia clara (la versión de celular, un importador): se abren ya, con su propuesta |
| 3 Investigación | la investigación de una función que tiene su propio dominio (un formato de archivo, una API de terceros) |
| 4 UX | una superficie grande con sus propios flujos (un tablero, un editor, la configuración entera) |
| 5 Arquitectura | un plugin o una parte que se construye contra un contrato |
| 7 en adelante | como hoy |

Lo que es una pantalla más dentro de un flujo sigue siendo parte del hito, no un frente: abrir uno por cada pantalla llena el Mapa de frentes chicos y no ahorra nada.

**Un frente no se adelanta al proyecto.** Cada paso de su ciclo reducido equivale a un hito (`modulos.md` › Ciclo reducido) y **espera a que el proyecto llegue a ese hito** (que esté en curso o hecho): en el hito 4, un frente puede hacer su propuesta, su definición, su investigación y su UX, pero su diseño técnico espera el hito 5 (hereda la arquitectura, que todavía no existe) y su construcción, el 7 (ningún código de producto antes, como siempre). En la ruta del frente, esos pasos van con `depende` y el hito que esperan: `- [ ] El diseño técnico del tablero (mediano, depende; cuando el proyecto llegue al hito 5)`. Así el avance solo no los toma, y cuando el proyecto llega, la revisión del avance solo les saca el `depende` y les pone `sola` si corresponde.

**Los hitos no esperan a los frentes, salvo en lo que necesitan del general.** El portón de un hito no pide que los frentes abiertos hayan llegado a su paso: un frente puede terminar su UX después de que el hito 4 cerró. Lo único que el portón sí pide es lo de siempre de los frentes: que lo que necesitaron de los documentos generales esté aplicado y registrado (su tabla «Cambios requeridos en documentos generales»). Una casilla nueva en los portones de 2 a 6: «Los frentes abiertos tienen al día su fila en Módulos y sus cambios en los documentos generales aplicados».

**Quién lo abre.** La IA (Q-460 A, D-327): cuando algo cumple el criterio, crea su carpeta con la propuesta y su ruta, y lo cuenta en una línea en «En qué estamos» (y en su respuesta). Cerrar uno que no convence es fácil: vuelve a ser parte del hito.

### B) La ruta de un hito
**El formato.** El documento del hito en curso (`04-ux.md`, `03-investigacion.md`…) lleva `## Ruta` con el mismo formato que la de un frente (`SKILL.md` › La ruta de un frente): un paso por línea, sus casillas, ramas, códigos, tamaño, `sola` y `depende`. Va arriba del documento, después del encabezado, y el `## Portón` sigue al final como está. Ejemplo, en el hito 4:

```markdown
## Ruta
- [x] Las preguntas del hito (Q-12)
- [ ] Las historias de usuario de lo Must (mediano, sola)
- [ ] Los flujos principales y sus errores (mediano, sola)
  - [ ] Investigar cómo resuelven el vacío otras apps parecidas (chico, sola)
- [ ] Los wireframes de cada pantalla principal (grande, sola)
- [ ] Repasar con vos los flujos y los wireframes (Q-15)
- [ ] El visto bueno del portón (Q-16)
```

**Qué lleva.** Las actividades de la referencia del hito, en el orden en que se pueden hacer, partidas en pasos de una iteración. Lo que necesita una respuesta tuya nombra su `Q-n` (como en un frente: espera la respuesta y después va solo). El último paso es siempre **el visto bueno del portón**, con su `Q-n`: nunca `sola`. Lo que sale como frente (A) no va en la ruta del hito: va en la suya.

**Quién la escribe.** La IA, al empezar el hito (cuando el portón anterior se aprueba y el hito pasa a `en curso`), con lo que se sabe; y la pone al día al cerrar cada sesión de ese hito, como la de un frente. En el hito 7, la ruta nombra las iteraciones de `07-construccion.md` (`- [ ] El editor de notas (CN-I2, grande, sola)`), que siguen con su tabla.

**Qué toma el avance solo.** Del hito en curso (o de los dos, si el 5 y el 6 van a la vez), el primer paso `sola` del camino que se puede tomar y sus ramas, con las mismas reglas que en un frente: el tamaño, las `Q-n` sin responder, lo apagado, las reservas. Cuenta como el frente en curso (va primero en lo mediano y lo grande). Toca los documentos generales, así que va en la carpeta del proyecto y nunca en una copia, como el Núcleo: mientras una copia trabaja, espera.

**Frenar en el portón.** El avance solo nunca pasa un hito:
- Toma pasos **solo del hito en curso**; los del hito siguiente no existen hasta que el portón se aprueba.
- En una sesión del avance solo, la IA puede marcar `- [x]` las casillas del portón que se cumplen y, con todas marcadas, dejar la `Q-n` del visto bueno; **nunca** pasa el hito a `hecho` ni empieza el siguiente: eso pasa cuando contestás.
- Un **borrador del entregable** sí lo escribe (es el trabajo del hito): lo que en el borrador sea una decisión tuya (qué entra en el MVP, qué pantalla va primero) va como `Q-n`, no decidido en silencio.
- Del protocolo de cada hito (preguntar primero), lo que no depende de tus respuestas puede ir antes: investigar alternativas en la exploración, el dominio en la investigación, un spike en la arquitectura.

**Un proyecto recién creado.** El hito 0 sigue siendo tuyo (la idea la contás vos). Desde el 1, con la idea escrita, la ruta del hito ya tiene pasos `sola` (buscar lo que ya existe, comparar), y el avance solo lo hace avanzar hasta el portón.

### Lo que cambia, en el mismo cambio (D-086, D-092)
**El framework.**
- `SKILL.md` › Los hitos: la ruta del hito en curso (formato, quién la escribe, el visto bueno al final) y que los frentes se abren en cualquier hito; › Protocolo de cada hito: el paso 3 escribe la ruta al empezar; › El avance solo: frenar en el portón y el mensaje de un paso de hito; › La revisión del avance solo: el hito en curso sin ruta, y los `depende` de un frente cuyo hito ya llegó.
- `referencias/modulos.md` › Cuándo algo es un módulo (otro ritmo incluye lo que puede ir en paralelo) y › Ciclo reducido (un paso espera su hito).
- `referencias/02-definicion.md` a `06-ui.md`: una línea en cada una sobre qué suele salir como frente en ese hito y la casilla nueva del portón; `10-operacion.md` deja de ser el único lugar donde se abren.
- `novedades.md`: «Los hitos tienen ruta y los frentes se abren en cualquier hito». Ponerse al día, en un proyecto antes de operación, escribe la ruta del hito en curso.

**Lo que lee Iridium.**
- El Mapa: el hito en curso muestra su ruta como camino (con «Te espera» en la `Q-n` sin responder) en vez de las casillas del portón; sin ruta, como hoy.
- El avance solo (`pasosSolos`): suma los pasos del hito en curso, con su documento y su línea; el mensaje: «Avance solo: sigue con «…» del hito 4 — UX (`docs/04-ux.md`, línea N, mediano).»; el lugar, la carpeta (como el Núcleo). Y no toma un paso de un frente que se adelanta al proyecto (ver el control), por si la ruta no lo marcó.
- La revisión del avance solo: «el hito en curso no tiene ruta» y «pasos de un frente que esperaban un hito que ya llegó».
- La tarjeta y el aviso al volver: «Avanzando sola · Los flujos principales (hito 4)».

**El control.**
- La ruta del hito en curso, con las mismas reglas que la de un frente (las marcas, las ramas, los códigos, lo que sigue va solo o dice qué espera) y que el último paso sea el visto bueno con su `Q-n` y sin `sola`.
- Un hito en curso de 1 a 9 sin `## Ruta`, en un proyecto con el framework al día (con la novedad aplicada): aviso.
- Un frente que se adelanta: un paso de su `## Progreso` de 5 a 9 en curso o hecho con el proyecto en un hito anterior a ese, o un paso `sola` de su ruta que nombra la construcción antes del hito 7 → «el frente X está en Construcción y el proyecto en el hito 4».
- Un hito pasado a `hecho` con su visto bueno sin responder.
- Con sus pruebas, con nombres neutros (Alfa, Beta).

### Lo que no cambia
- Los portones y su visto bueno: siguen siendo tuyos, uno por hito.
- El orden de los hitos y sus referencias: la ruta los parte en pasos, no los reemplaza.
- Qué elige el avance solo entre proyectos y su orden (la Bandeja, ponerse al día, la revisión, lo chico, lo en curso): un paso de hito es uno más.
- Los proyectos en operación: no tienen hito en curso con ruta; todo sigue igual.

### Lo que decidís
Decidido en Q-460 (A, D-327; la Parte 6 queda aprobada): **quién abre un frente antes de operación.**
- **A) La IA lo abre y te lo cuenta (recomendada).** Cuando algo cumple el criterio, crea su carpeta con la propuesta y su ruta, y lo dice en una línea en «En qué estamos» (y en el chat si estás). *Ventaja:* el avance solo tiene qué tomar enseguida; cerrar uno que no te convence es fácil (vuelve a ser parte del hito). *Desventaja:* podés encontrarte con un frente que no esperabas.
- **B) La IA lo propone con una `Q-n` y espera tu sí.** *Ventaja:* cada frente lo aprobás vos. *Desventaja:* hasta que contestás, eso no avanza, y en la UX pueden ser varias preguntas seguidas.
- **C) Como A, pero el primer frente de cada proyecto lo aprobás vos.** *Ventaja:* te enterás de que el proyecto empieza a partirse. *Desventaja:* una regla más que recordar.

## Funcionalidades
### Must (MVP del módulo)
- Parte 1 completa: el motor con varios pasos a la vez, las reservas, las exclusiones (el proyecto que usás, uno por proyecto), los dos ajustes nuevos y la tarjeta de Inicio con lo que avanza solo.
- Parte 2: el campo `**Toca:**` en el framework (lector, control, pruebas, novedad) y lo que puede ir a la vez en el Mapa.
- Parte 3: dos frentes del mismo proyecto a la vez, cada uno en su copia, con lo general sin pisarse.

### Should
- Lo gastado por cada paso, comparado con su tamaño, para ajustar las reservas con datos.
- Un botón en la tarjeta de Inicio para frenar un paso del avance en marcha (entra en la parte 1, D-227).

### Could
- Que el avance solo tome dos frentes del mismo proyecto que no chocan (parte 3 aplicada al avance solo, no solo a mano). Pasó a Must con Q-387 (D-271): `ux.md` y `diseno-tecnico.md` › Parte 4.

### Won't (por ahora)
- Subagentes u orquestador — descartados (D-224); verlos mejor en la conversación es T-156, de Paridad.
- Equipos de agentes de Claude Code — no andan desde Iridium (piden la pantalla interactiva).
- Más de 4 a la vez — cada sesión es un proceso de Claude Code y la PC lo siente; se sube si hace falta.

## Fuera de alcance
- Qué paso se elige (la fila de D-176 y D-193): no cambia, solo que puede tomar más de uno.
- La sincronía con GitHub: la de T-153 ya sube lo de cada sesión al terminar.

## Impacto en el perfil
Ninguno: todo local, en las sesiones que Iridium ya abre con tu cuenta. Sigue P2. Lo que sube es el gasto de uso, que regulan los mismos topes de hoy.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| A la vez | cuántos pasos del avance solo pueden estar trabajando al mismo tiempo, en proyectos distintos. |
| Reserva | lo que aparta del período cada paso del avance en marcha, según su tamaño, antes de tomar otro. |
| Toca | las carpetas, archivos y documentos que suele cambiar un frente; con eso Iridium sabe qué frentes pueden ir a la vez. |

## Preguntas abiertas para investigar
- Cuánto aguanta la PC con varias sesiones de Claude Code a la vez (memoria y procesador): se mide en la construcción de la parte 1, antes de fijar el tope de 4.
- La parte 3: cómo no se pisan los documentos generales y los números (arriba, «El riesgo principal», Q-368), y qué hace la ventana con varias conversaciones del mismo proyecto (la UX de la parte 3).
- La parte 3: si las pruebas de dos copias a la vez se molestan (las e2e de Electron abren su propia app; puertos, archivos temporales): se mide al construirla.
