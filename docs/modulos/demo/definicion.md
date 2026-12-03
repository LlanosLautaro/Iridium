# Definición del módulo: Demo

**Fecha:** 2026-12-03
**Estado:** aprobada en Q-384 (D-261): se ofrece sola en una PC vacía y se repite desde Ajustes › Capacidades.
**Base:** `propuesta.md`; D-250 (Q-374 A: en vivo con la IA real, grabada sin IA como respaldo, y el modelo elegido entre los que hay); D-196 (los pedidos a la IA los mandás vos); D-241 y D-242 (el selector de modelo con Claude y Codex, y Codex con el modelo más barato y esfuerzo Bajo).

## Objetivo del módulo
Que quien abre Iridium por primera vez vea en unos minutos el circuito entero funcionando de verdad: anota una idea, la IA propone y pregunta, contesta en la Bandeja, la IA construye, lo prueba con casillas y ve lo que sigue en el Mapa. Con la IA real y el modelo más barato que tenga esa PC; sin sesión o si algo se corta, con la versión grabada, para que la demo nunca quede trabada.

## Criterios de éxito
- La demo entera dura menos de 10 minutos con la IA real (sin contar lo que tarda la persona en leer) y termina con una lista de compras que anda en el navegador.
- Con Claude Haiku no se nota en el período de 5 horas; con Codex gratis gasta menos del 5 % del mes, y lo dice antes de empezar.
- Nunca arranca sola, nunca le manda nada a la IA sin el toque de la persona y nunca cambia el modelo de los proyectos de verdad.
- Si falta sesión, se corta la conexión, se acaba el uso o la IA se traba, la demo dice qué pasó en una línea y se puede seguir con la versión grabada desde ese mismo paso.
- Un modelo que deja de existir no la rompe: la demo elige otro de los que hay.
- Se puede saltar en cualquier paso, volver a ver desde Ajustes y borrar el proyecto de prueba sin dejar nada.
- Una prueba automática (con el motor falso) la recorre entera y avisa si un globo señala algo que ya no está.

## Cómo empieza
- **Cuándo se ofrece** (Q-384, D-261): sola, una vez, la primera vez que Iridium se abre en una PC cuya carpeta de proyectos está vacía (la otra PC de Compartir, una instalación nueva). En una PC con proyectos no aparece sola. Siempre se puede ver desde **Ajustes › Capacidades › Demo**, y la versión de Iridium que la suma la nombra en sus novedades, sin cartel.
- **Se ofrece, no se impone:** un cartel en Inicio, «¿Ver cómo funciona? Unos minutos, con un proyecto de prueba» con **Ver la demo** y **Ahora no**. «Ahora no» no lo vuelve a mostrar solo en esa PC.
- **Antes de empezar**, el cartel dice con qué IA y qué modelo va a trabajar y cuánto gasta («Con Claude Haiku 5.5: casi nada de tu plan» o «Con GPT-6-Luna: cerca del 4 % de tu uso gratis del mes»), con **Cambiar** para elegir otro de los que hay (ver «Cómo se elige el modelo») y **Ver la versión grabada** (sin IA, no gasta nada).

## Los seis pasos
En cada paso, un globo con una o dos frases señala dónde tocar y tiene **Saltar la demo**. La demo avanza cuando pasa lo que espera (no por tiempo), y el globo dice qué está pasando mientras la IA trabaja.

| # | Paso | Qué hace Iridium | Qué hace la IA | Qué hace la persona | Se pasa al siguiente cuando |
|---|---|---|---|---|---|
| 1 | **Anotar la idea** | Crea el proyecto «Demo — Lista de compras» con **Nuevo proyecto** (la plantilla básica y su ficha, marcada como demo) y le anota la idea «Una lista de compras que se pueda tachar». Lo muestra en Proyectos y en Ideas. | — | Mira la tarjeta y la idea; toca **Siguiente**. | Toca Siguiente. |
| 2 | **La IA propone** | Abre la conversación del proyecto con el modelo de la demo y deja citado el pedido («Empezá este proyecto con su idea…»). | Lee la idea, escribe una propuesta corta y deja **una** pregunta: «¿La lista guarda lo anotado al cerrar? A) Sí · B) No». | Toca **Enviar** (D-196) y mira a la IA trabajar. | La pregunta aparece en la Bandeja. |
| 3 | **Contestar en la Bandeja** | Señala la pregunta en la Bandeja. | — | Elige A o B y envía la respuesta. | La respuesta queda guardada. |
| 4 | **La IA construye** | Deja citado el pedido «Seguí con lo que contesté». | Arma la página (`index.html`, un solo archivo, sin instalar nada), con lo que contestó, y deja una prueba con casillas. | Toca **Enviar** y mira. | La prueba aparece en la Bandeja. |
| 5 | **Probar** | Señala **Abrir** (abre la lista en el navegador) y la prueba. | — | Usa la lista, tilda las casillas y envía. | La prueba queda contestada (aprobada o con algo que falla: los dos sirven). |
| 6 | **Lo que sigue** | Abre el Mapa del proyecto con lo hecho, anota una idea más para que la pruebe sola («Que se pueda cambiar el orden») y señala dónde está el avance solo. Nombra en una línea cada uno lo que no mostró (Diseño, Git, Skills, la Biblioteca, el celular). | — | Lee y toca **Terminar**. | Toca Terminar. |

**Al terminar:** «Listo. Podés borrar el proyecto de prueba o seguir jugando con él», con **Borrar** y **Quedármelo**. Borrar lo manda a la papelera de Windows (no se pierde de golpe) y quita su conversación de Iridium. Quedármelo lo deja como un proyecto más; su ficha conserva la marca de demo, así se puede borrar después desde su menú.

**Lo que se le pide a la IA** va cerrado para que el modelo barato no se vaya del guion: cada pedido dice qué escribir y cuántas preguntas dejar (la propuesta, una decisión, una prueba con tres casillas). El framework y el control son los de siempre: si escribe mal la pregunta, el control se la devuelve, como a cualquier proyecto.

## Qué pasa si falta sesión o se corta
| Qué pasa | Cuándo | Qué hace la demo |
|---|---|---|
| **No hay sesión** de ninguna IA | Antes de empezar | El cartel ofrece **Iniciar sesión** (Claude o ChatGPT, como ya hace Iridium) o **Ver la versión grabada**. Con sesión iniciada, vuelve al cartel con el modelo elegido. |
| **Se corta** la conexión, la IA tira un error o se cierra la sesión | En el paso 2 o 4 | El globo dice qué pasó en una línea («Se cortó la conexión con Claude») con **Reintentar** (deja citado el mismo pedido) y **Seguir con la versión grabada**. |
| **Se acaba el uso** (el período de 5 horas o el mes gratis de Codex) | En el paso 2 o 4 | Lo dice con cuándo vuelve («Tu uso vuelve a las 18:40») y ofrece **Seguir con la versión grabada**. No ofrece Reintentar hasta que vuelva. |
| **La IA se traba**: pasan 4 minutos en el paso sin lo que se espera, o el control le devolvió la pregunta y sigue sin aparecer en la Bandeja | En el paso 2 o 4 | «Está tardando más de lo normal» con **Esperar** y **Seguir con la versión grabada**. La IA no se frena sola: Seguir con la grabada la detiene. |
| **Se cierra Iridium** a mitad | Cualquier paso | Al volver a abrir, un cartel en Inicio: «Dejaste la demo en el paso 3» con **Seguir** y **Salir de la demo**. Lo recuerda cada PC por su cuenta. |
| **La persona sale** con Saltar la demo | Cualquier paso | Pregunta qué hacer con el proyecto de prueba (**Borrar** o **Quedármelo**) y termina. |

**Seguir con la versión grabada** sigue desde el mismo paso: Iridium pone en el proyecto de prueba lo que la IA habría dejado hasta ahí (la propuesta, la pregunta, la página) y la conversación sigue con las respuestas grabadas, marcada «grabada» debajo del título. Lo que la persona ya hizo (su respuesta en la Bandeja) se respeta: la página grabada sale con la opción que eligió. Desde ahí, los pasos son los mismos.

**La versión grabada** es la misma demo con la IA reemplazada por un guion fijo que Iridium trae adentro (lo que ya hace el motor falso de las pruebas): escribe los mismos archivos, con las mismas pausas cortas para que se vea trabajar, y no usa ninguna cuenta. Se elige al empezar o se pasa a ella en un corte; no se vuelve de ella a la IA real en la misma demo.

## Cómo se vuelve a ver
- **Ajustes › Capacidades › Demo**, siempre: una capacidad más, con **Ver la demo** y lo que gastaría con el modelo que usaría. La versión que la suma la nombra en sus novedades.
- Si el proyecto de prueba de una demo anterior sigue ahí, pregunta: **Empezar de nuevo** (lo borra y lo crea otra vez) o **Hacerla con otro proyecto** (crea «Demo — Lista de compras 2» y deja el anterior).
- Una demo a medio hacer se retoma desde el mismo lugar con **Seguir**.
- Volver a verla vuelve a mostrar el cartel con el modelo y lo que gasta: nunca empieza sin ese paso.

## Cómo se elige el modelo
Iridium ya sabe, sin mandar mensajes, qué modelos ofrece cada IA en esta PC (los mismos del selector de modelo del chat, D-241). La demo elige entre esos, nunca un nombre escrito fijo que pueda desaparecer (D-250):

1. **Qué IA:** la primera con sesión, en este orden: Claude, Codex. Claude va primero porque su modelo barato casi no se nota en el plan y es la IA de Iridium por defecto; Codex gratis gasta del mes.
2. **Qué modelo de esa IA:** Iridium trae una lista corta de familias baratas por IA, en orden: Claude, «haiku»; Codex, «luna», después «mini», después «nano». Busca cada una en el nombre y el id de los modelos que ofrece la IA (sin importar mayúsculas) y se queda con el primero que coincide. Así, si mañana sale Haiku 6 o Luna cambia de número, la demo lo encuentra igual.
3. **Si ninguna familia coincide:** usa el predeterminado de la cuenta (el que Claude Code o Codex usan si no se elige otro) y el cartel lo dice: «No encontré un modelo barato; uso el de siempre, que puede gastar más», con **Cambiar** a la vista.
4. **El esfuerzo:** el más bajo que acepte el modelo (Haiku no tiene; Luna, Bajo como en D-242).
5. **Cambiar** muestra la lista entera de las dos IA con la recomendada marcada, como el selector del chat. Lo que se elige vale **solo para el proyecto de prueba** (se guarda en su ajuste, como el modelo de cualquier proyecto): los proyectos de verdad y el modelo por defecto no cambian.
6. **Cuánto gasta:** el cartel da el estimado de la familia recomendada (medido en la investigación); para un modelo fuera de la lista dice «no sé cuánto gasta este modelo».

La lista de familias se actualiza con Iridium: si una familia nueva y más barata aparece, entra en una versión, sin que la demo se rompa mientras tanto.

## Funcionalidades
### Must (MVP del módulo)
- El cartel que la ofrece (en una PC vacía, D-261), la capacidad Demo en Ajustes › Capacidades y el de antes de empezar, con el modelo, lo que gasta, Cambiar y la versión grabada.
- Crear el proyecto de prueba con Nuevo proyecto, marcado como demo en su ficha, con su idea anotada.
- Los seis pasos con su globo, que avanza cuando pasa lo esperado, y Saltar la demo en cada uno.
- Los pedidos a la IA citados en la conversación del proyecto, que manda la persona (D-196), con instrucciones cerradas.
- La elección del modelo entre los disponibles, con la lista de familias y su respaldo.
- La versión grabada entera, y pasar a ella desde el paso en que se cortó.
- Lo que pasa si falta sesión, se corta, se acaba el uso, se traba o se cierra Iridium (la tabla de arriba).
- Al terminar, Borrar (a la papelera) o Quedármelo.
- Ver la demo en Ajustes › Capacidades.
- Una prueba automática que recorre la demo entera con el motor falso, en vivo y grabada, y un corte en el paso 4.

### Should
- Ofrecerla en las novedades de la versión que la suma (frente Novedades).
- Borrar el proyecto de prueba desde el menú de su tarjeta, por la marca de demo.
- Retomar una demo a medio hacer después de cerrar Iridium.

### Could
- Elegir otra idea de prueba (un reloj de pomodoro) en el cartel de antes de empezar.
- Una guía de primeros pasos en Inicio después de la demo (la C de la propuesta).

### Won't (por ahora)
- Mostrar Diseño, Git, Skills, la Biblioteca o el celular en vivo — alarga la demo; se nombran en el paso 6.
- Prender el avance solo o abrir el período de 5 horas desde la demo — gastaría sin que la persona lo pida.
- Hacerla con Claude y Codex a la vez — una sola IA por demo; se cambia con Cambiar.
- Grabar una demo propia (con tu proyecto) para mostrarle a otro — no hace falta para entender Iridium.

## Fuera de alcance
- Enseñar a programar o a usar la IA en general: la demo muestra Iridium.
- Instalar Claude Code, Codex o crear la cuenta: eso es Iniciar sesión, que ya existe.
- Traducir la demo a otros idiomas.

## Impacto en el perfil
No maneja datos nuevos ni se expone a internet: crea un proyecto más en la carpeta de proyectos y usa la cuenta de la IA como cualquier conversación. Lo nuevo es que corre en la PC de otra persona con su cuenta: por eso dice antes cuánto gasta, nunca manda nada sola y se puede hacer sin IA. No cambia el nivel de protección (P2).

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Demo | El recorrido guiado de la primera vez, en seis pasos, con un proyecto de prueba. |
| Proyecto de prueba | El proyecto que arma la demo («Demo — Lista de compras»), marcado así en su ficha para poder borrarlo. |
| Versión grabada | La demo sin IA: un guion fijo que escribe lo mismo que la IA, no gasta y anda sin sesión. |
| Globo | El cartelito de la demo que señala dónde tocar en cada paso. |

## Preguntas abiertas para investigar
- **Cuánto gasta de verdad:** una corrida entera con Haiku y otra con GPT-6-Luna en una carpeta descartable, medidas con `tools/medir-uso.ts` y el uso de Codex: el estimado del cartel sale de ahí.
- **Si el modelo barato sigue el guion:** si Haiku y Luna escriben la propuesta, la pregunta y la prueba con el formato del framework en el primer intento, y cuánto tardan en cada paso (fija los 4 minutos de «tardando más de lo normal»).
- **Cuánto contexto carga un proyecto de prueba:** si conviene que la conversación de la demo cargue el framework entero o una versión corta, para gastar menos.
- **Cómo se pone el estado grabado a mitad:** qué archivos escribe cada paso, para que pasar a la grabada desde el paso 2 o el 4 deje el proyecto igual que si la IA hubiera seguido.
- **Cómo señala el globo sin taparse:** qué partes de la pantalla necesitan una marca fija para que el globo las encuentre, y cómo se entera la prueba automática de que una cambió.
