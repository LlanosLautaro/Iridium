# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-12-04
**Nivel de protección:** P2 — personal conectado (ver `perfil-proyecto.md`)

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 0 | Idea cruda | hecho | `00-idea.md` |
| 1 | Exploración | hecho | `01-exploracion.md` |
| 2 | Definición y alcance | hecho | `02-definicion.md` |
| 3 | Investigación de dominio | hecho | `03-investigacion.md` |
| 4 | UX | hecho | `04-ux.md` |
| 5 | Arquitectura técnica | hecho | `05-arquitectura.md` |
| 6 | UI | hecho | `06-ui.md` |
| 7 | Construcción | hecho | `07-construccion.md` |
| 8 | Pruebas y calidad | hecho (portón aprobado en Q-108, 2026-11-02) | `08-calidad.md` |
| 9 | Lanzamiento | hecho (portón aprobado en Q-111, 2026-11-02) | `09-lanzamiento.md` |
| 10 | Operación | en curso | `10-operacion.md` |

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Revisión de la app (`modulos/revision/estado.md`) | producto hermano | en operación (con el hito 10) | hecho |
| Skills (`modulos/skills/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Compartir (`modulos/compartir/estado.md`) | sección | en operación (con el hito 10; CO-I11, tu Iridium instalado, probada en Q-306) | hecho |
| Apariencia y ajustes (`modulos/apariencia/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Inicio (`modulos/inicio/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Diseño (`modulos/diseno/estado.md`) | sección | en operación (con el hito 10; lo nuevo probado en Q-314, el borde como hueco aceptado en Q-313; cerrado el 2026-11-27, 1.4.0) | hecho |
| Ideas (`modulos/ideas/estado.md`) | sección | en operación (con el hito 10; ID-I4 probada en Q-198, calidad el 2026-11-17) | hecho |
| Orden (`modulos/orden/estado.md`) | sección | en operación (con el hito 10; OR-I6 y OR-I7 probadas en Q-356, el aviso solo al empezar, D-235) | hecho |
| Mapa (`modulos/mapa/estado.md`) | sección | en operación (con el hito 10; los frentes archivados, R-91, probados en Q-215) | hecho |
| Arranque (`modulos/arranque/estado.md`) | sección | en operación (con el hito 10; probada en Q-227, calidad el 2026-11-21) | hecho |
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I5, las instrucciones en `AGENTS.md`, aprobada provisionalmente (Q-386); sigue el MCP de Iridium (T-118) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | Parte 3 construida y con su calidad (PA-I4 a PA-I6); espera tu prueba, Q-387 | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 7. Construcción (la app con Capacitor, Q-382 A, D-260; sigue AN-I1) | en curso |
| OpenAI (`modulos/openai/estado.md`) | sección | en operación (con el hito 10; OA-I2 con el modelo elegido probada en Q-377, OA-I1 provisional en Q-366; cerrado el 2026-12-03, 1.8.0) | hecho |
| Plugins (`modulos/plugins/estado.md`) | sección | 7. Construcción hecha: PG-I3, la vista propia (D-268), espera Q-392; después, el lanzamiento | en curso |
| Demo (`modulos/demo/estado.md`) | sección | 4. UX (rehecha como guía, D-269; las maquetas esperan tu mirada, Q-394); la corrida con ideas libres anduvo; sigue DE-I1 | en curso |
| Novedades (`modulos/novedades/estado.md`) | sección | 7. Construcción (el diseño técnico hecho, D-253; sigue NV-I1) | en curso |

## En qué estamos ahora
**2026-12-04, F8 no abría el cuadro para escribir** (tu aviso): en la app y en las maquetas, F8 resaltaba lo que tocabas pero el cuadro del comentario no aparecía. Ese cuadro esperaba, antes de dibujarse, la respuesta de la parte de fondo de la extensión y de su almacenamiento, sin límite de tiempo: si alguna no contestaba, no salía nunca. Con tu Iridium instalada lo vi fallar una vez de diez; tu última nota que llegó bien fue R-152, a las 10:21. Ahora cada espera tiene su límite: el cuadro sale siempre (si Iridium no contestó, dice que queda guardado para mandarlo al abrir) y Dejar, si no hay respuesta, avisa «Iridium no respondió» y deja lo escrito. Una prueba nueva deja la extensión sin contestar nada: antes el cuadro no aparecía, ahora sí. La extensión pasa a 0.2.1: en Iridium se pone sola al abrir; en Chrome o Edge, si la usás, recargala en la página de extensiones. Se prueba en Q-399.
**2026-12-04, la versión nueva no se instala** (tu aviso): la 1.8.58 baja bien y el archivo está sano, pero las tres veces de hoy (18:17, 20:54 y 21:07) el instalador se quedó trabado en «Poniendo la versión nueva». A los 3 minutos la ventanita se cerraba sin decir nada y quedabas sin Iridium, con la versión de antes (1.8.53) sin tocar. Ya había pasado una vez el 2 de diciembre. Probé el instalador entero en una carpeta aparte y ahí entra en 20 segundos, así que lo que lo frena es algo de tu PC que tiene en uso un archivo de Iridium mientras se instala, y no se ve después. Arreglé lo que pude: la ventanita ya no se cierra mientras el instalador sigue (espera hasta 15 minutos y después abre la de antes o te dice qué hacer), dice «tarda más de lo normal» y anota en el registro qué corre en ese momento, para saber qué lo frena. Y al abrir después de Actualizar ya no dice que el cierre anterior no fue normal: era un aviso falso. Esto entra recién cuando se instale una versión, así que para destrabarla ahora: Q-398.
**2026-12-04, Iridium más liviano con muchas IA** (T-187, tu idea; D-270): encontré qué lo ponía lento. Cada vez que una IA escribía un documento, Iridium releía tus 23 proyectos enteros (sus avisos, su git, todos sus documentos), y con seis IA eso tardaba de 5 a 25 segundos y empezaba de nuevo enseguida: la parte de Iridium que contesta a la ventana estaba siempre ocupada, por eso las cosas tardaban en cargar. Ahora recuerda cada proyecto y relee solo el que cambió, y si no cambió nada no redibuja la grilla. Medido con tus proyectos: antes 2 segundos sin carga; ahora casi nada si cambió uno chico, medio segundo si cambió Iridium, que es el más pesado. Lo que sí: si una IA commitea sin tocar documentos, el orden de las tarjetas puede tardar hasta 10 minutos en moverse. Sobre los procesos olvidados que sospechabas (Q-393): miré lo que corría y no había ninguno; el procesador alto venía de las IA mismas y de un armado de Booru que hizo Abrir. La fase sigue (T-187); se prueba en Q-397. Tus pruebas de Q-393 (no se cerró solo) y Q-395 (el aviso del framework), bien, y el proyecto ya está al día con el framework (los números los da Iridium).
**2026-12-04, cerrar cuando termine la IA** (avance solo, T-186, tu R-152): en el cuadro «Iridium está trabajando» que sale al cerrar hay un botón nuevo, **Cerrar cuando termine**. La IA sigue trabajando y abajo un aviso dice cuántas conversaciones faltan; mientras, el avance solo no empieza nada. Cuando todas terminan, el aviso cuenta 10 segundos y Iridium se cierra solo. **No cerrar** lo deshace en cualquier momento. Probado con la app abierta: se cierra solo al terminar y, con No cerrar, sigue abierto. Se prueba en Q-396.
**2026-12-04, revisión del avance solo:** evaluadas dos ideas tuyas para que las apruebes o no en Ideas. T-182, la tienda pública para las apps hechas en Iridium, es grande y un frente nuevo: antes tenés que elegir qué se publica, dónde y cómo se cuida lo privado. T-183, que la IA de cualquier proyecto pueda correr el control de Iridium cuando quiera (la de otro proyecto no pudo), es mediana y puede ir sola. Tu R-152, «Cerrar cuando termine» en el cuadro de cerrar, quedó anotada como T-186 (chica, va sola). Las pruebas que esperan en Plugins y Demo y T-184 quedaron con su tamaño.
**2026-12-04, el chat avisa que el framework está desactualizado** (T-185, tu R-150): cuando un proyecto tiene novedades del framework sin aplicar, arriba del cuadro del chat aparece un aviso que lo dice, con el botón **Ponerse al día**. El botón deja el pedido citado en una conversación nueva, sin mandarlo; con el pedido ya citado el aviso se va. Se prueba en Q-395.
**2026-12-04, la demo con ideas de verdad** (avance solo, Demo): probé la demo nueva con la IA real y tres ideas como las que contaría alguien (una página para una panadería, otra sobre una banda, «algo para ordenar mis recetas»), con Claude Haiku y con GPT-6-Luna. Las seis veces la IA hizo preguntas sobre la idea bien escritas, y con **Continuar** armó una página que anda y sigue lo que se eligió, con su prueba; ninguna necesitó corrección. Cada una tardó un minuto y medio a dos de IA; con Luna cuesta 1 % del uso gratis del mes, con Haiku casi nada. Una vez Luna hizo una sola pregunta, así que el globo del paso 6 ahora dice «Ya contestaste» en vez de «Contestaste las dos». La demo se puede construir cuando mires las maquetas (Q-394).
**2026-12-04, la demo como una guía** (Q-388, R-148, R-149, D-269): rehice la demo con tu idea. Ahora va diciendo qué tocar, en dos partes, y lo que hay que tocar late con un borde de color. **Tu primer proyecto:** tocás Nuevo proyecto, le ponés el nombre que quieras, le contás tu idea a la IA en el chat, ves que trabaja, contestás sus preguntas (que ahora son sobre tu idea: en el ejemplo, una panadería, si la página va clara u oscura y qué se ve primero), tocás Continuar y probás la página. **Conocer Iridium:** tocás Frentes, Ideas, Docs y Git, y en cada una te dice en dos frases para qué sirve. Tus textos de ejemplo ya iban bien; los ajusté a tres reglas: una sola cosa para hacer por globo, en voseo como el resto de la app, y que hable Iridium («vamos a…») y no la IA, para que no se confunda quién dice qué. La versión grabada no puede armar una idea cualquiera sin IA, así que usa una de ejemplo, la panadería. Se miran en Q-394.
**2026-12-04, Iridium se cerró solo** (T-184, tu R-151): el registro muestra que a las 08:24 no se cerró por una actualización ni de forma normal, y Windows no anotó un error de la app; la causa exacta no quedó escrita. Lo del procesador sí apareció, y lo vi pasar en vivo: con varias IA escribiendo, Iridium releía todos tus proyectos y su historial de git en cada cambio, sin esperar a que terminara la lectura anterior, y se le apilaban (dos núcleos enteros solo para eso). Ahora lee una vez a la vez. Faltaban registros y ya están: al abrir, el registro dice si el cierre anterior no fue normal, a qué hora estaba vivo por última vez y qué IA trabajaban; el uso alto se anota con lo que corre colgado de Iridium; y si la app se cae entera, queda un archivo de error. Probado matándolo a la fuerza. El aviso de «se usó fuera de Iridium» al volver era falso y ya no sale. Si se vuelve a cerrar, Q-393.
**2026-12-04, los plugins dibujan su propia pantalla** (Plugins, PG-I3, Q-391 A, D-268): tus pruebas de los plugins salieron bien (Q-389, Q-390). Como elegiste, un plugin ya puede armar su pantalla con lo que quiera (imágenes, íconos, tablas) dentro de su sección, con los colores y las piezas de Iridium cargados para que se vea igual; las piezas de antes quedan como atajo. Los avisos y cuadros de Iridium quedan encima, lo que no tiene vuelta atrás se confirma con el cuadro de Iridium, y el encierro es el mismo (probado con la app abierta). La IA de cada proyecto ya sabe hacerlo. Falta tu prueba, Q-392; después, el lanzamiento del frente.
**2026-12-04, la calidad de los plugins** (avance solo, Plugins, D-267): probé con la app abierta por dónde podría salir a internet un plugin sin permiso: por casi todo no sale, pero **por WebRTC sí** (lo que usan las videollamadas del navegador). Ya está cerrado y una prueba lo vigila. El panel de un plugin ahora se entiende con lector de pantalla y su cuadro de confirmar se maneja entero con el teclado. Medido: cada plugin despierto ocupa unos 110 MB; con cuatro, el máximo, unos 440 MB. Además quedó commiteado el código de los plugins (PG-I2), que la sesión anterior había dejado sin commitear.
**2026-12-04, el código de los plugins** (avance solo, Plugins, PG-I2, D-266): un plugin ya puede tener su panel, que Iridium dibuja con sus piezas (títulos, estados, números, listas, «hace 5 min») y que se pone al día solo cuando termina uno de sus botones. Su código corre encerrado: probado con la app abierta, uno que intenta usar Node, salir a internet, leer fuera de su proyecto, abrir una ventana o correr comandos sin permiso no lo logra. Si no contesta en 5 segundos lo dice con **Reintentar** y **Pedir arreglo**, y a la tercera se apaga solo con un aviso; vuelve cuando la IA lo arregla. Uno con acceso completo corre PowerShell y sus filas tienen acciones («Desinstalar»), con confirmación si son peligrosas; también andan en carpetas simples. El ejemplo, «Pruebas», está en el propio Iridium: corre las pruebas o los tipos y te muestra cuántas fallan y cuáles. Al mirarlo con capturas apareció algo de toda la app, ya arreglado: los cuadros de confirmación quedaban debajo de los avisos. Falta tu prueba, Q-390.
**2026-12-04, los plugins de botones** (avance solo, Plugins, PG-I1, D-265): un proyecto ya puede sumar a Iridium su propia sección con botones (por ejemplo, «Pruebas» con **Correr las pruebas**). Lo que la IA escribe en esta PC se prende solo y lo avisa con **Apagar** a mano; lo que llega por git desde otra PC espera a que lo prendas en Ajustes › Este proyecto › Plugins, después de ver qué corre cada botón y qué puede tocar, y vuelve a esperar si un cambio pide más. Los botones corren en la consola de abajo, como Scripts. La IA de cada proyecto ya sabe escribirlos y el control revisa su ficha. Al mirarlo con capturas, en Ajustes el nombre quedaba cortado y el cuadro se corría: ya está arreglado. Falta tu prueba, Q-389; sigue PG-I2, el código de los plugins.
**2026-12-03, cómo se arma la demo** (avance solo, Demo, D-264): la demo usa los mismos caminos que usás vos: crea el proyecto con Nuevo proyecto, deja el pedido citado y avanza cuando la pregunta o la prueba aparecen en la Bandeja, sin pantallas propias para conversar. La versión grabada es una IA de mentira que escribe lo que dejó Haiku en la corrida de prueba, sin cuenta ni uso; la misma permite que una prueba automática recorra la demo entera y avise si un globo quedó señalando algo que ya no existe. Se construye en tres partes: la demo en vivo, la grabada con los cortes, y Ajustes › Capacidades con lo que falta. Antes, tu mirada a las maquetas (Q-388).
**2026-12-03, las maquetas de la demo** (avance solo, Demo, T-82): en Diseño, el grupo «Demo (propuesta)». En una PC sin proyectos, Proyectos ofrece la demo en un cartel con el modelo, lo que gasta y **Cambiar**; cada paso tiene su globo, que señala dónde tocar con «Paso N de 6»; si se corta, se acaba el uso o tarda, el globo cambia de color y ofrece la versión grabada. La demo queda también en Ajustes › Capacidades. Un cambio a la definición: **Abrir la lista** del paso 5 va en el globo, porque Iridium no tiene un botón para abrir la página. Se miran en Q-388 (`modulos/demo/ux.md`).
**2026-12-03, En paralelo, construido entero** (avance solo, PA-I6): cuando un frente en paralelo se junta con el proyecto, la próxima conversación del chat del proyecto lo pasa sola a «En qué estamos» y a «Módulos». El avance solo no toca un proyecto mientras trabaja la IA de una de sus copias, ni un frente que ya trabaja en paralelo o que choca con uno. La tarjeta de Inicio dice «2 trabajando» con el chat del proyecto y un frente en paralelo, y la conversación de un frente que quedó hecho ofrece **Terminar en paralelo**. Iridium anota qué commits trajo cada copia, para que Novedades los cuente como hechos en esta PC. Al probarlo con el teclado apareció una falla: al cambiar de conversación en el selector, el foco se perdía; ya está arreglado. Falta tu prueba, Q-387.
**2026-12-03, la ruedita en Frentes** (avance solo, En paralelo, T-181, tu R-147): la fila de un frente donde trabaja una IA gira como las pestañas: su copia en paralelo, el avance solo con un paso de ese frente o el chat del proyecto cuando la IA abre un documento del frente. Se va al terminar. Sigue el resto de PA-I6.
**2026-12-03, tus respuestas y la Revisión:** la IA trabajando, bien (Q-378); como pediste, la línea en vivo dice solo qué hace en palabras («Leyendo», «Corriendo las pruebas»), sin «· N antes», sin lista desplegable y sin la ruta ni el comando (R-145); lo de cada herramienta se ve al terminar. Las frases de cada paso no gastan uso aparte: las escribe la IA dentro de cada comando, se muestren o no (R-146). Para Codex elegiste B con tu nota (D-263): las instrucciones de cada proyecto pasan a `AGENTS.md`, que leen las dos IA; lo comprobé en el Claude Code que trae Iridium, que lo carga cuando no hay `CLAUDE.md`. Tus instrucciones siguen en `~/.claude/CLAUDE.md` e Iridium se las pega a Codex; después, el MCP de Iridium. La ruedita de Trabajando en los frentes donde trabaja una IA (R-147) va con PA-I6 (T-181).
**2026-12-03, qué le falta a Codex para trabajar como Claude** (avance solo, Biblioteca, T-176): ya recibe la instrucción de Iridium y las skills del framework y de la biblioteca, pero no lee los `CLAUDE.md`, ni el del proyecto ni el tuyo (hablame en español, no programo…): Codex solo busca `AGENTS.md`. Lo comprobé preguntándole a Codex qué carga, sin gastar uso. Se arregla con un ajuste en cada conversación, sin tocar archivos. Elegís en Q-385 si además va un MCP propio de Iridium. Detalle: `modulos/plantillas/propuesta-cualquier-ia.md`.
**2026-12-03, dos frentes del mismo proyecto a la vez** (En paralelo, PA-I5 hecha): en Frentes, **Trabajar en paralelo** manda otra IA a seguir ese frente en una copia del proyecto mientras seguís con el chat del proyecto; arriba de la conversación, un selector para ir y volver; **Terminar en paralelo** borra la copia cuando todo está juntado, y su conversación queda en Anteriores, marcada «En paralelo · <frente>», para leer. Probado con dos copias de Iridium a la vez: las pruebas con la app abierta andan en las dos al mismo tiempo; una copia de Iridium ocupa unos 400 MB. Y apareció un error serio antes de que llegara a tus manos, ya arreglado: al terminar, la herramienta de git que borraba la copia entraba en los atajos de carpeta de las dependencias y podía borrar archivos de afuera de la copia; ahora Iridium la borra sin seguirlos. Sigue PA-I6; después, la prueba es tuya.
**2026-12-03, tus respuestas:** la Biblioteca sigue con que lo que sabe Iridium llegue igual a Claude y a Codex (Q-380, D-259); el celular se escribe con Capacitor (Q-382, D-260); la demo queda aprobada: se ofrece sola una vez en una PC sin proyectos y se repite desde una capacidad propia en Ajustes › Capacidades (Q-384, D-261). Las pruebas del avance solo que espera la actualización y del motivo en cada tarjeta, bien (Q-379, Q-381).
**2026-12-03, revisión del avance solo:** evaluadas tres ideas para que las apruebes o no en Ideas. T-165 (que los proyectos abran frentes antes, así el avance solo tiene qué tomar) y T-166 (dos IA usando la PC a la vez, que hoy pueden pisarse el mouse) necesitan que elijas cómo; T-180 (que el control diga qué sobra en una pregunta mal escrita) es chica y puede ir sola. Los tres pasos que esperan algo tuyo en Paridad, En paralelo y Plugins quedaron con su tamaño.
**2026-12-03, la demo probada con la IA de verdad** (avance solo, Demo, D-258): corrió entera con Claude Haiku y con GPT-6-Luna en una carpeta de prueba. Las dos armaron una lista de compras que anda (se agrega, se tacha y sigue al volver a abrir) en un minuto o un minuto y medio de IA. Con Haiku no se movió el uso de 5 horas; con Luna, cerca del 1 % del mes gratis (se estimaba 4 %). Para que un modelo barato no se equivoque, cada pedido de la demo trae escrito el formato exacto de la pregunta. Y apareció un error que afectaba a cualquier proyecto con Codex: al editar, rompía los acentos de los documentos (`sesiÃ³n`); ya está arreglado (con la versión nueva). Las maquetas esperan Q-384.
**2026-12-03, cómo va a ser la demo de la primera vez** (avance solo, Demo, T-82): seis pasos con un globo que señala dónde tocar; la IA trabaja de verdad con el modelo más barato que tenga la PC (lo busca entre los que hay, así uno que se retira no la rompe) y avisa antes cuánto gasta. Si falta sesión, se corta, se acaba el uso o la IA se traba, sigue con la versión grabada desde ese mismo paso. Se vuelve a ver en Ajustes › Acerca de. Para aprobarla y elegir cuándo se ofrece sola, Q-384 (`modulos/demo/definicion.md`).
**2026-12-03, los plugins, aprobados con tu idea** (Q-383 C, D-262): lo que se escribe en esta PC se prende solo (con un aviso que tiene **Apagar**) y lo que llega por git desde otra PC espera tu «Prender»; Iridium lo distingue mirando git. Con tu nota, un plugin puede pedir **acceso completo** (corre PowerShell o cmd y lee y escribe en toda la PC, como la IA; riesgo aceptado), sus listas tienen acciones por fila («Desinstalar», con confirmación) y también andan en **carpetas simples**: tu carpeta para ordenar la PC con un panel de las apps instaladas entra. Se siguen dibujando con las piezas de Iridium, así se ven como parte de la app. Sigue PG-I1.

## Preguntas abiertas
- **Q-399 — Probá F8 de nuevo**
  Tipo: prueba
  Contexto: con la versión nueva (Iridium la arma sola, abajo **Actualizar**). Apretá F8 en cualquier pantalla de Iridium y tocá algo; después, lo mismo en una maqueta grande de Diseño.
  - [ ] En Iridium, el cuadro para escribir aparece al tocar algo
  - [ ] En una maqueta, también
  - [ ] El comentario llega (Dejar dice «Guardado en…»)
  - [ ] Si el cuadro dice que Iridium está cerrado con Iridium abierto, anotá la hora en la nota
- **Q-398 — Instalá la versión nueva a mano**
  Tipo: prueba
  Contexto: el instalador se traba al cerrar Iridium (está en «En qué estamos ahora»). Reiniciá la PC, abrí Iridium y tocá abajo **Actualizar** antes de abrir otras cosas. Si vuelve a quedarse en «Poniendo la versión nueva» más de un minuto, esperá a que termine, cerrá Iridium y abrí con doble clic el `Iridium-Setup-….exe` de `C:\Users\Lautaro\AppData\Local\iridium-updater\pending`: sin Iridium abierto, el instalador muestra un cartel si no puede cambiar algún archivo.
  - [ ] Con la PC recién reiniciada, Actualizar instaló la versión nueva (Ajustes › Acerca de dice 1.8.59 o más)
  - [ ] Si no entró, el instalador a mano mostró un cartel: copiá su texto en la nota
- **Q-397 — Usá Iridium con varias IA a la vez y fijate si sigue lento**
  Tipo: prueba
  Contexto: con la versión nueva (Iridium la arma sola, abajo **Actualizar**). Trabajá como hoy, con varias IA a la vez durante un rato. Detalle: T-187.
  - [ ] Cambiar de sección o de proyecto responde enseguida mientras las IA trabajan
  - [ ] Las tarjetas de Proyectos se ponen al día solas cuando una IA deja una pregunta
  - [ ] Si algo sigue lento, en la nota decí qué estabas tocando y la hora más o menos
- **Q-396 — Probá Cerrar cuando termine**
  Tipo: prueba
  Contexto: con la versión nueva (Iridium la arma sola, abajo **Actualizar**), mandale algo a la IA en un proyecto y cerrá Iridium con la X mientras trabaja. Detalle: T-186.
  - [ ] En el cuadro aparece **Cerrar cuando termine** entre Cancelar y Cerrar igual
  - [ ] Al tocarlo, la IA sigue y abajo un aviso dice cuántas conversaciones faltan
  - [ ] Cuando la IA termina, el aviso cuenta y Iridium se cierra solo
  - [ ] **No cerrar** lo deshace e Iridium queda abierto
- **Q-394 — Mirá la demo como guía, paso a paso**
  Tipo: prueba · Frente: Demo
  Contexto: Iridium › Diseño › Demo (propuesta): el cartel, los pasos del 1 al 11 (lo que late lleva al paso que sigue), los cortes, el cierre y Ajustes › Capacidades. Detalle: `modulos/demo/ux.md`. Si algo no te gusta, decilo en la nota de su casilla.
  - [ ] En cada paso se entiende qué tocar sin buscar: lo que late y la primera frase del globo
  - [ ] En el paso 3 se entiende que escribís tu propia idea y que la ficha Demo va adjunta a tu mensaje
  - [ ] Las preguntas del paso 5 se sienten sobre tu idea
  - [ ] La vuelta por Frentes, Ideas, Docs y Git, tocando el ícono que late, sirve para saber dónde está cada cosa
  - [ ] Los textos se entienden y no suenan a publicidad
  - [ ] Que la versión grabada siga con una idea de ejemplo (la panadería) te parece bien
- **Q-392 — Probá un plugin con su propia pantalla**
  Tipo: prueba · Frente: Plugins
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). En el proyecto donde la IA no pudo poner los íconos, pedile: «pasá el plugin a vista propia y poné los íconos en la lista» (gasta ese turno). Detalle: `modulos/plugins/estado.md` › PG-I3.
  - [ ] La sección del plugin muestra su lista con los íconos, con la letra, los colores y los botones de Iridium
  - [ ] Los botones de la ficha siguen arriba, en la cabecera, y corren en la consola de abajo
  - [ ] Una acción que borra o desinstala pide confirmación con el cuadro de Iridium, y Cancelar no hace nada
  - [ ] Un aviso de Iridium que sale mientras estás en la sección se ve por encima de la pantalla del plugin



- **Q-387 — Probá un frente en paralelo mientras usás el chat del proyecto**
  Tipo: prueba · Frente: En paralelo
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), en un proyecto de prueba con git y un frente que diga qué toca (`**Toca:**`) y tenga algo por hacer. Trabajan dos IA a la vez: gasta del uso como dos conversaciones. Detalle: `modulos/paralelo/estado.md` › PA-I6.
  - [ ] En Frentes, **Trabajar en paralelo** abre la conversación del frente a la derecha y su IA empieza sola
  - [ ] Con el selector de arriba vas y volvés entre el chat del proyecto y el frente; mientras trabajan las dos, la tarjeta de Inicio dice «2 trabajando»
  - [ ] Cuando la IA del frente termina su turno, en menos de un minuto Git dice «Se juntó …» y, si dejó una pregunta, aparece en la Bandeja
  - [ ] Una conversación nueva del chat del proyecto pasa sola a «En qué estamos» lo que hizo el frente
  - [ ] **Terminar en paralelo** borra la copia y su conversación queda en Anteriores, marcada «En paralelo · …»

- **Q-386 — Probá las instrucciones en AGENTS.md con Claude y con Codex**
  Tipo: prueba · provisional · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), en un proyecto de prueba que tenga `CLAUDE.md` (o creá uno con **Nuevo proyecto**: ya nace con `AGENTS.md`). El turno de Codex gasta cerca del 1 % del uso gratis del mes. Detalle: `modulos/plantillas/estado.md` › PL-I5.
  - [ ] La tarjeta del proyecto con `CLAUDE.md` dice que tiene una novedad del framework, y **Ponerse al día** lo deja con `AGENTS.md` y sin `CLAUDE.md`
  - [ ] Después, **Seguí** con Claude lee `docs/estado.md` y sigue el Próximo paso como antes
  - [ ] Con Codex elegido, **Seguí** también lee `docs/estado.md`, y te responde en español explicando por consecuencias, sin que se lo pidas

- **Q-376 — Probá de nuevo cómo se ve un subagente, con Haiku**
  Tipo: prueba · provisional · Frente: Paridad
  Contexto: en Q-372 no se vio porque la versión no traía el cambio (había quedado sin commitear); ya está y Iridium la arma sola (abajo, **Actualizar**). En un proyecto de prueba con framework, elegí **Haiku 5.5** en el selector de modelo, abrí una conversación nueva y mandá esto tal cual: «Usá la herramienta Agent para lanzar un subagente de tipo Explore que lea docs/estado.md y docs/trabajo.md y te devuelva en tres líneas el próximo paso y cuántas T-n pendientes hay. No los leas vos: delegalo y esperá su respuesta.» Gasta poco uso. Detalle: D-247.
  - [ ] Mientras el subagente trabaja, su bloque dice la tarea, «Trabajando · …» con los pasos y los tokens, y su último paso
  - [ ] Al terminar dice «Terminó en … · N pasos · N mil tokens», y al tocar «Le pidió a un agente» se ve lo que hizo
  - [ ] Cerrando y volviendo a abrir esa conversación, el bloque se ve igual

- **Q-366 — Probá chatear con Codex en un proyecto**
  Tipo: prueba · provisional · Frente: OpenAI
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), en un proyecto de prueba o uno chico: cada turno gasta cerca del 1 % del uso gratis del mes (D-242). Detalle: `modulos/openai/estado.md` › OA-I1.
  - [ ] Al tocar el modelo, debajo de los de Claude aparece «OpenAI · Codex» con tu plan y cuánto usaste
  - [ ] Al elegir GPT-6-Luna se abre una conversación nueva con el esfuerzo en Bajo
  - [ ] Codex responde, se ven los comandos que corre y debajo del título dice «con Codex»
  - [ ] Detener lo frena, y la conversación aparece en las anteriores y se vuelve a abrir con lo que dijo
  - [ ] Al volver a un modelo de Claude se abre otra conversación, que trabaja con Claude

- **Q-355 — Mirá la biblioteca en Iridium y pedí una maqueta en un proyecto**
  Tipo: prueba · provisional · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/plantillas/estado.md` › PL-I3.
  - [ ] En Ajustes › Capacidades › Complementos, Iridium dice «2 skills» (antes, 1)
  - [ ] En el chat de un proyecto con maquetas, al pedir una pantalla nueva, la IA lee la biblioteca (se ve en sus pasos) antes de escribirla

- **Q-361 — Probá Quedarme con lo de la nube cuando te pase**
  Tipo: prueba · provisional
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Aparece en Git solo cuando esta PC tiene commits sin subir o algo que choca con GitHub; si no te pasa pronto, Aprobá provisionalmente. Detalle: D-239.
  - [ ] Debajo de lo que falta subir y bajar aparece «Quedarme con lo de la nube», y el cuadro dice qué se descarta
  - [ ] Con «Descartar lo de esta PC», Git queda sin cambios y con lo de GitHub, y dice dónde quedó guardado lo tuyo

## Próximo paso
Lo que va solo, en cada frente: NV-I1 de Novedades (el changelog de Iridium en Acerca de, D-253) y AN-I1 de Android (emparejar y ver tus proyectos, D-255, D-260; antes, Tailscale, Java y el SDK como `Q-n` si faltan). Plugins espera tu prueba de la vista propia (Q-392) para lanzarse. La versión nueva que no se instala espera Q-398: si vuelve a trabarse, el registro de la ventanita (`ventanita-<día>.log`, renglón «tarda:») dice qué corría; con eso se arregla la causa. T-187 (Iridium lento con varias IA) sigue cuando llegue Q-397: medir con varias IA a la vez qué pesa todavía.
**Leer antes:** `modulos/novedades/estado.md`. La Demo espera Q-394 (la corrida con ideas libres ya anduvo: las dos IA baratas siguen la ficha). Esperan tu prueba En paralelo (Q-387), la vista propia de los plugins (Q-392), tu mirada a la demo como guía (Q-394), Cerrar cuando termine (Q-396) Iridium con varias IA (Q-397) y F8 (Q-399).


## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
