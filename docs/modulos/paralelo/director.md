# El Director y los frentes

**Fecha:** 2026-12-24
> Informe de la solución para T-339, pedido en el chat del 2026-12-24. Reemplaza a `coordinador.md`. Aprobado en Q-573 (D-409). Construida la etapa 1, la papelera (T-340); lo demás, no. Las citas entre corchetes están al final, en Fuentes.

## En corto
- **Un proyecto se dirige desde un solo chat, el del Director.** Conoce el conjunto, prepara encargos, los reparte y te cuenta. No hay que abrir ni cuidar cada frente.
- **Un frente dura** y guarda lo que aprende en sus documentos. Sus chats y sus copias del proyecto son descartables.
- **El Director piensa; Iridium ejecuta.** El Director deja encargos en una cola. Iridium los arranca cuando hay lugar, uso y turno, sin tener que despertarlo cada vez.
- **Lo que se usa de a uno va por turnos:** la carpeta principal, el motor y las pruebas pesadas (estas, de a una por proyecto, D-486).
- **El avance solo cambia de trabajo:** ya no elige el próximo paso; decide a qué proyecto le toca y despierta a su Director.
- **Antes que nada se arregla una pérdida de archivos** que era real (T-340, hecha el 2026-12-24).

## Cómo se siente al usarlo
1. Abres el juego y hablas con el Director: «quiero la escopeta y que la lluvia suene distinto bajo techo».
2. Te contesta con el reparto en dos líneas y arranca: Armas prepara el modelo en Blender, Sonido busca muestras. A la vista: dos frentes activos.
3. Armas termina el modelo y pide el motor. Sonido lo está usando, así que Armas queda «esperando el motor» y se apaga.
4. Sonido termina. Iridium junta lo de Armas, le da el turno y la escopeta entra al juego.
5. Si le hablas a Armas («el mango más corto»), lo hace. Si eso afecta a otro frente, el Director se entera.
6. Te vas. Queda la cola. Al volver, el Director te cuenta qué se hizo, qué quedó trabado y qué necesita tu ojo.

## Quién hace qué
| | Decide | No hace |
|---|---|---|
| **Tú** | Qué se busca, lo que es gusto, qué frente se pausa, qué proyecto va primero | Repartir ni vigilar |
| **El Director** | Qué frente trabaja, con qué encargo y en qué orden; corrige lo que se aparta del objetivo; procesa tus respuestas y comentarios | Decidir lo tuyo; trabajos largos con otros frentes en marcha |
| **Un frente** | Cómo se hace lo suyo; anota sus decisiones técnicas | Salirse de su encargo; tocar el `estado.md` general, tus respuestas o tus comentarios |
| **Iridium** | Cuándo, qué proyecto, si alcanza el uso, quién tiene el turno; abre, junta y cierra | Elegir qué conviene hacer |

## Las piezas

### 1. El encargo
Es lo que recibe un frente. Lleva: qué lograr, qué archivos cambia, qué ya se sabe (con dónde leerlo), cómo se comprueba, qué no tocar, qué turnos necesita, qué archivos pesados trae, cambia o entrega, su tamaño y si espera a otro encargo.
- **Vive en los datos de Iridium, no en los documentos.** Es de esta PC y de este momento; lo que queda para siempre (qué se hizo y por qué) lo escribe el frente en lo suyo. Así no hay otra lista que se desfase.
- **Estados:** en cola, esperando (con qué), trabajando, hecho, frenado.
- **Uno por frente a la vez.** Los que siguen esperan en la cola. El Director los puede cambiar o cancelar («olvídate de la lluvia»).
- **Termina cuando el frente lo cierra** con un resumen de pocas líneas. Si se cortó por el uso, la luz o un reinicio, vuelve a la cola y sigue donde estaba: no cuenta como falla. Si la IA terminó de responder sin cerrarlo y sin esperar nada, Iridium se lo pide una vez; si tampoco, queda frenado, nunca hecho. **Si lo detuviste tú, queda frenado sin que nadie le escriba,** hasta que digas.
- **Los choques se calculan con lo que dice el encargo**, no con todo lo que puede tocar el área: armas, animaciones y clima terminan en la misma carpeta del motor, y por área chocarían casi siempre [C7]. Al terminar, Iridium compara lo que cambió de verdad con lo que decía, también en lo que entrega; si se salió, se lo dice al Director.
- **Va con la IA y el modelo que elegiste tú** para el avance solo. El Director no lo cambia. Lo que eliges en su chat vale para esa conversación, como hoy (D-326); un chat nuevo del Director arranca con tu modelo preferido.

### 2. El frente
- **Sus documentos son su memoria:** `docs/modulos/<frente>/estado.md`, el de hoy, más una sección corta «Lo que hay que saber» con las decisiones técnicas, lo descubierto y lo que no funcionó. Tiene tope de largo.
- **Lo abre el Director** con un nombre y qué se busca, y te lo cuenta (como ya permite D-327). Un área grande que toca todo se reparte en varios frentes antes de trabajar a la vez.
- **Activo o pausado, a la vista.** Pausar es tuyo (o del Director, si se lo pides) y él nunca reactiva por su cuenta. Un pausado termina lo que está haciendo y no toma más de la cola; si le hablas tú, te atiende y sigue pausado. Hoy hay dos interruptores parecidos, «en pausa» y «apagado»; queda uno.
- **Quien depende de un encargo arranca cuando está juntado,** no solo hecho: si no, saldría de una base sin ese trabajo.
- **La copia dura lo que duran sus encargos seguidos.** Se junta al terminar cada uno y se cierra cuando el frente no tiene más en cola. El tope de IA a la vez cuenta las que trabajan, no las copias abiertas [C5].
- **Se sigue llamando frente,** en pantalla y en los documentos (Q-575). «Hilo», en las decisiones y respuestas de antes, es lo mismo.

### 3. Los turnos
| Turno | Para qué | Alcance |
|---|---|---|
| **Carpeta** | Cambiar cosas en la carpeta principal: importar al motor, probar el juego entero, juntar lo de una copia, o cuando construye el propio Director | Un proyecto |
| **Motor** | Unreal o Godot abierto, compilar, armar el juego | Toda la PC |
| **Pruebas** | Tandas pesadas que se molestan entre sí. Se pide para cada tanda, y quien lo tiene no pide nada más hasta terminarla | Toda la PC |

La PC (mouse, teclado, pantalla) sigue con el turno que ya tiene: se toma y se suelta en el momento, sin reservarla.

- **Carpeta y motor se piden juntos y se dan los dos o ninguno.** Así dos frentes no quedan trabados esperando cada uno lo que tiene el otro.
- **Por orden de llegada, sin trabar la fila.** Si el primero no puede recibir todo, pasan los de atrás que sí pueden. Lo que se libera se ofrece primero al que más esperó, y se le guarda mientras recibe la carpeta o si solo espera algo corto, con un tope (D-476).
- **El motor de un frente lo abre Iridium,** con la orden que le pasa el frente y aparte de su sesión: así no se corta si la IA se detiene, y queda anotado de qué encargo es. Mientras el motor hace algo que el frente espera (armar, compilar), cuenta como trabajo en marcha: al terminar lo despierta, y la PC no se apaga. Cualquier otro motor abierto se toma por tuyo: nadie lo cierra. Si lleva rato abierto y frena la cola, te lo dice.
- **Duran hasta que el frente cierra esa parte del encargo,** no lo que tarda la IA en responder. El del motor, además, hasta que el programa se cerró de verdad: si la parte está cerrada y quedó abierto, Iridium cierra ese y solo ese. El frente guarda antes de cerrar su parte, así que no se pierde nada si hay que forzarlo.
- **Mientras espera,** el frente sigue con lo que no necesita el turno. Si no le queda nada, termina de responder e Iridium lo despierta cuando le toca.
- **Un corte no suelta la carpeta,** que puede haber quedado a medias: sigue siendo de ese encargo, el primero en retomarse. El motor se conserva solo mientras el programa siga abierto, y no se cierra a la fuerza, porque puede tener algo sin guardar. Si el encargo no se puede retomar, la carpeta y el motor pasan al Director, que guarda y lo cierra. Si lo detuviste tú, Iridium te avisa qué quedó retenido.
- **Blender sin ventana no necesita turno:** tres a la vez usaron 2,1 GB en total [M3]. Cada frente, con sus propios archivos. Con el motor abierto a la vez no se midió: hasta medirlo, sin renders pesados en ese rato.

### 4. Trabajar en la carpeta principal
La copia de un frente nace sin lo que git ignora: niveles, modelos, texturas [M2]. Por eso un encargo con motor tiene dos partes, en el mismo chat del frente, y va y vuelve entre ellas las veces que haga falta (el ensayo volvió dos; cómo se hace por dentro, en `encargos.md`, D-414):
1. **Preparar,** en su copia y a la vez que los demás: el modelo, los scripts, los datos. Al terminar, guarda y pide el turno.
2. **Meter en el juego.** Iridium junta lo preparado, lleva los archivos pesados, le da el turno y lo despierta. El frente trabaja sobre la carpeta principal por su ruta, sin mudarse de chat: importa, prueba, saca capturas y lo suelta.

- **Para todo Iridium, una carpeta con turno cuenta como un proyecto donde la IA está trabajando:** nadie junta, no se baja nada de GitHub y los botones de Git avisan, igual que hoy con el chat del proyecto. La excepción es un turno retenido por un encargo cortado, frenado o detenido, sin nadie trabajando: ese no frena apagar, cerrar ni actualizar Iridium, porque la cola y el turno están en disco. Los demás frentes siguen en sus copias.
- **Con tu motor abierto,** la copia que cambia algo dentro del proyecto de Unreal espera entera a que lo cierres: los archivos cambiarían debajo. Las demás se juntan. Vale igual para el Director si construye él: no toca el proyecto de Unreal debajo tuyo. El Director te dice qué está esperando.
- **Antes de dar la carpeta, Iridium guarda en la papelera lo que el encargo dice que va a cambiar y git no tiene:** lo ignorado y lo que estaba sin guardar. Es la única forma de volver atrás. Los niveles se guardan siempre. Para tocar algo ignorado fuera de eso, el frente lo pide antes e Iridium lo guarda.
- **El Director no se queda mudo:** habla contigo y escribe los documentos generales. Cada uno guarda en git nombrando solo sus archivos.

### 5. Los archivos que git no guarda
- **Traer:** el encargo nombra los que necesita e Iridium los copia al abrir. Iridium ya hace algo así al armar una app (D-386), y Claude Code, con una lista de archivos para sus copias [W1].
- **Entregar:** el encargo nombra los que fabrica. Al juntar, Iridium los lleva a la carpeta principal y comprueba que llegaron enteros.
- **Nunca pisa en silencio:** si el de la carpeta principal cambió mientras tanto, quedan los dos y decide el Director. Lo reemplazado va un mes a una papelera, porque git no tiene otra versión; tiene un tope de tamaño: al llegar, Iridium borra solo lo más viejo, lo justo para que entre lo nuevo, y el encargo sigue (D-459). Primero va lo de más de una semana y después las copias de antes de un encargo de esta semana. Nunca borra solas las 3 últimas de cada proyecto ni las de encargos abiertos, y lo que quedó al cerrar una copia conserva su semana. Lo que borró queda dicho un mes en Frentes › Ahora. Si ni así entra, no borra nada: el encargo figura frenado y te avisa con cuántos esperan por eso. Dos copias con el mismo archivo lo guardan una sola vez, y antes de borrar nada se junta lo repetido (D-439).
- **Nunca borra sin guardar:** lo ignorado que un frente dejó en su copia y nadie entregó va a la misma papelera, la copia se cierra y el resumen lo nombra. Lo que se vuelve a generar (`node_modules`, `Intermediate`, lo armado) no se guarda.

### 6. Despertar al Director
Iridium lo despierta solo si hay algo para decidir:
- quedó un lugar libre y nada de la cola lo puede ocupar, por el motivo que sea (respetando el horario y el uso);
- uno quedó frenado, chocó o se salió de lo suyo;
- algo no se puede juntar o cerrar: cambios sin guardar en la carpeta principal, dos versiones de un archivo pesado;
- respondiste una pregunta o dejaste un comentario.

Lo demás se junta y le llega con el próximo mensaje. Varios avisos en pocos minutos son uno solo. Lo que recibe es un resumen con los candidatos (lo que hoy calcula el avance solo), no los documentos enteros.

**Le llega como mensaje, no como instrucción.** Al retomar un chat, la IA sigue con la instrucción con la que empezó: se probó cambiándola y no se enteró [M5]. En la conversación se ve como una línea de Iridium, distinta de lo que escribes tú.

### 7. Los chats y la caché
Tu idea del punto 4 funciona, y no hace falta mantener nada encendido: Iridium ya cierra la sesión al terminar cada turno [C3] y la caché sigue viva en los servidores de Anthropic. Medido en 214 mensajes: antes de los 55 minutos se reaprovechó todo; pasada la hora, nada [M1].

| Desde el último mensaje | Tamaño del chat | Qué hace Iridium |
|---|---|---|
| Menos de 55 minutos | Menos de 200 mil tokens | Sigue en el mismo |
| Menos de 55 minutos | Más de 200 mil (el tope de D-123) | Con Claude, lo resume y sigue; hoy pasa solo recién a los 360 mil [M4]. Con Codex, chat nuevo |
| Más de 55 minutos | Menos de 100 mil | Sigue en el mismo: reescribirlo cuesta menos que un arranque |
| Más de 55 minutos | Más de 100 mil | Abre uno nuevo con los documentos, los encargos en curso y lo último que hablaron |

- **La misma tabla vale para un frente.** Con la caché vencida, vuelva por lo que vuelva (D-422); con la caché viva, se resume solo entre una parte y otra de su encargo.
- **Para ti es una sola conversación,** con una línea que dice dónde empezó el chat nuevo y con qué modelo sigue.
- **Sin mensajes para mantener viva la caché.** Si vence, venció. Dots y Duet también siguen entre charlas; según la prensa, Duet revisa cada unas horas y no sin parar, para cuidar el uso [W2].
- **Con Codex** no se sabe cuánto dura la suya: Iridium no recibe ese dato [C4]. Se empieza con los mismos 55 minutos y se mide.

**Lo que confundía del punto 4** era otra cosa: hoy lo que terminan los frentes no se junta mientras la IA de la carpeta principal está respondiendo [C2]. «Encendido y esperando» no frena; «respondiendo» sí. Alcanza con que responda corto, no deje nada corriendo de fondo y no construya mientras hay frentes en marcha.

### 8. Lo que un frente ve fuera de su área
Deja una nota: qué vio, dónde y a quién le toca. Iridium la firma con el nombre del frente, así que no se puede confundir quién la escribió. Se ve en la conversación del Director, como en un chat grupal. Él la convierte en un encargo, en un trabajo anotado o la descarta con un motivo.

### 9. Experimentar
Para lo que la IA todavía no domina en Unreal, el encargo se escribe como un experimento: una pregunta, una escena mínima, algo que se mide o una captura, y un tope de intentos.
- **Primero se mira si ya se sabe:** en el frente y en la Biblioteca.
- **Al terminar** escribe qué funcionó y qué se descartó. Si sirve para cualquier juego, propone sumarlo a la Biblioteca de Iridium.
- **Si se acaban los intentos,** te llega con lo descartado y dos o tres caminos.
- **Quien depende de eso, espera.** La luz que atravesaba las paredes se resolvió así: midiendo se vio que era el material y no solo las uniones [J1].

### 10. Los frenos
- **Hablarle a la IA, al Director o a un frente,** no espera nada: es como el chat de hoy.
- **Lo que el Director reparte porque se lo pediste** va primero en la cola y no mira el horario, si estás usando el proyecto, si hay una actualización esperando ni el uso que dejas libre. Sí respeta cuántas a la vez: si le pides ocho cosas, no arrancan ocho IA juntas.
- **Lo que arranca sin que lo pidas** respeta todo lo de hoy. El Enjambre conserva sus propias reglas (D-329).
- **El Director no ocupa lugar** en «a la vez», salvo cuando construye, y nada nuevo empieza si pediste apagar al terminar.
- **Un encargo que queda frenado dos veces sin que lo hayas detenido tú no se lanza una tercera:** te llega como pregunta. Reemplaza a «no repetir un paso en 12 horas».
- **Si Iridium lo despierta tres veces seguidas sin que se cierre nada,** el Director se detiene y te dice por qué. No cuentan tus mensajes, tus respuestas ni tus comentarios. Vuelve solo cuando se cierra un encargo, le escribes, respondes o comentas.
- **Frenar todo** es un botón: detiene los frentes y pausa la cola, con «Seguir» para reanudarla. No borra encargos ni suelta una carpeta a medias.
- **Al cancelar un encargo empezado,** el Director dice si lo hecho se conserva. Si no, se guarda aparte y la copia vuelve a lo último juntado, para que no entre mezclado con el siguiente. Si tenía la carpeta, el turno pasa al Director, que termina o deshace.
- **Con un encargo frenado, el siguiente de ese frente espera** hasta que se resuelva.

## Los casos difíciles
| Pasa esto | Qué ocurre |
|---|---|
| Le hablas a un frente que no está trabajando | Si tiene un encargo sin cerrar (espera, se cortó o lo detuviste), tu mensaje lo continúa, con sus turnos. Si no, se abre uno tuyo, que va antes que la cola |
| Abres Unreal mientras un frente lo está usando | Iridium te avisa. Si lo abres igual, el frente guarda, deja una copia de lo suyo en la papelera y suelta; antes de guardar tú, conviene cerrar y volver a abrir |
| Lo que pides necesita el motor y lo tienes abierto tú | Se prepara todo lo demás y el Director te pide que lo cierres |
| Le hablas a uno y contradice al Director | Vale lo último que dijiste; el frente lo anota como decisión y al Director le llega antes de repartir otra cosa |
| Hay un solo frente con trabajo | Lo hace el Director con el turno de la carpeta, sin abrir otro chat. También es un encargo, así que un corte lo retoma igual. Si el chat está con otro modelo que el del avance solo y no lo pediste tú, va a un frente |
| Le pides algo mientras construye | Cierra esa parte, guarda, suelta la carpeta y reparte |
| Dos encargos cambian lo mismo | El segundo espera al primero |
| Lo juntado choca igual | No se toca la carpeta principal; el mismo frente lo resuelve en su copia, como hoy |
| Se corta la luz o se reinicia Iridium | La cola está en disco; lo que trabajaba vuelve primero, con su turno si dejó la carpeta a medias |
| Se acaba el uso | Todo espera y sigue cuando se libera, como hoy |
| El proyecto está en dos PC | La ficha del proyecto dice qué PC lo dirige y viaja con git. En la otra puedes hablar, pero no reparte hasta que toques «Dirigir desde esta PC» |
| El proyecto todavía tiene hitos | Los conserva, a la vista hasta la operación. El trabajo del hito es un encargo que hace el propio Director, en la carpeta principal y con su turno, porque cambia los documentos de todos; los demás frentes siguen en sus copias. Lo mismo lo que no es de ningún frente. Un paso que espera un hito no entra en la cola. El visto bueno es tuyo y se ve en «Te necesita» |
| El proyecto es un espacio | Conserva su sección Trabajo; la cola se ve solo si hay más de un encargo |
| El proyecto no tiene git | No hay copias: los encargos los hace el Director, de a uno |
| Un frente necesita que le contestes algo | Cierra el encargo con lo hecho y suelta los turnos. Lo que falta queda como otro encargo que espera tu respuesta, y el frente sigue con lo demás. Iridium lleva la pregunta a la Bandeja apenas la anota, sin esperar a juntar la copia. La de un hito va a su documento |

## Qué cambia en Iridium
| Parte | Cambio |
|---|---|
| Conversaciones | Siguen siendo una por carpeta [C1]: la del Director en la principal, la de cada frente en su copia. El control del fin de turno le muestra a cada uno solo lo suyo |
| Copias y juntar | **Es el cambio más delicado.** Las copias se atan a los encargos, piden el turno de la carpeta para juntar, cuidan lo que git ignora y no ocupan lugar cuando están quietas |
| Sincronizar, Git y armar | Respetan el turno de la carpeta. Armar una app casi nunca lo necesita: se hace en una copia aparte (D-324) |
| Arranque | El que abre un chat al prender Iridium (D-149) pasa a ser otro motivo para despertar al Director |
| Avance solo | Conserva cuándo, el uso, las reservas, el horario y el orden entre proyectos. Pierde la elección del paso, que pasa a ser una lista de candidatos |
| Orden entre proyectos | Se suma una prioridad que pones tú; sin ella, el orden de hoy |
| Enjambre | El botón queda: despierta a varios Directores a la vez. Su cartel muestra candidatos, no los pasos exactos |
| Conector | Siete herramientas. Para el Director: ver los frentes, dejar (o cambiar, o cancelar) un encargo, activar o pausar. Para quien tenga un encargo: cerrarlo, dejar una nota, pedir o soltar un turno, abrir el motor. Quién llama se sabe por la carpeta, como hoy [C6] |
| Framework | El papel del Director, el de un frente, la sección «Lo que hay que saber» y su control |
| Pantallas | Frentes con su estado y su encargo; la cola y los turnos; las notas en el chat. También en el celular |

**Decisiones que cambian:** D-404 (quién coordina, precisada), D-176, D-177 y D-193 (qué toma el avance solo), D-229 (el proyecto que usas, solo para lo que no pediste), D-235 (al Director sí se le avisa lo que llega; la pediste para no gastar uso en un chat cargado, y acá lo cuida el tope de tamaño), D-254, D-271, D-274 y D-330 (cuándo se abre, se junta y se cierra una copia, y quién lo decide), D-149 (el Arranque), D-329 (el cartel del Enjambre), D-159, D-172 y D-222 (la sincronización respeta el turno), D-123 (después de una hora, un chat liviano sigue; pasados los 200 mil, se resume en vez de abrir otro), D-233 (qué toca se calcula por encargo).

**Siguen:** D-398 (la mirada semanal a lo quieto, ahora un candidato más), D-326 (el avance no usa lo elegido en el chat), D-318 (tus respuestas y comentarios los procesa solo el Director) y D-248 (un frente agrega decisiones y trabajo, y no toca el `estado.md` general). Q-569 queda contestada: el Director arranca los frentes solo.

**Docs en la interfaz:** queda afuera de este cambio. Se puede sacar del menú más adelante, conservando el lector que abren las preguntas y el Mapa.

## El orden para construirlo
Cada etapa sirve sola y se puede frenar ahí.

| Etapa | Qué queda | Se sigue si |
|---|---|---|
| **1. Cuidar los archivos** (T-340) | La papelera: cerrar una copia nunca borra trabajo | Una prueba que hoy pierde un modelo lo encuentra en la papelera |
| **2. Ensayo a mano** | Un arma real, de Blender a Unreal, con sus dos partes escritas a mano, los archivos llevados a mano y sin pantallas nuevas | El arma llega al juego y se sabe qué pasos conviene automatizar |
| **3. Encargos y turnos** | La cola, los turnos, traer y entregar archivos, y las copias atadas a los encargos. Los deja el chat del proyecto cuando se lo pides; en el juego, el avance solo queda apagado | Tres frentes trabajan a la vez y ninguno pisa a otro |
| **4. El Director** | Reparte, se despierta y renueva su chat; las pantallas | Una noche en el juego: avanza, y lo que cuesta el Director es menos de un cuarto del total |
| **5. Una app con hitos** | Se prende en un proyecto sin motor y con hitos, con el hito y lo que no tiene frente a la vista (`ux.md` › PA-22) | Dos semanas en los dos sin volver atrás |
| **6. Todos los proyectos** | Se prende en los demás y, al final, se retira la elección vieja | |

Hasta la 6, los demás proyectos siguen con el avance solo de hoy, y los que ya cambiaron pueden volver a él con un interruptor. Se cambia de modo con todo quieto y las copias juntadas o cerradas, a la ida y a la vuelta, y el Director empieza en un chat nuevo.

## Lo que cuesta
Son cuentas con lo medido, no mediciones del Director, que no existe.
- **Despertarlo con el chat en caché:** unos 90 mil tokens equivalentes (100 mil de contexto, seis pasos). Una conversación de trabajo cuesta alrededor de 1,2 millones [C8]: cerca de un 7 %.
- **Despertarlo con la caché vencida:** se suma el arranque, unos 200 mil [C8]. Por eso importa la cola: de noche, varios encargos seguidos no lo despiertan.
- **Más IA a la vez gasta el uso antes.** No hace el trabajo más barato, lo hace más rápido.

## Fuentes
**Medido para este informe (2026-12-24)**
- [M1] Registros de Claude de los últimos 14 días en esta PC: 19.088 pasos. Mensajes nuevos antes de 55 minutos, 214, todos reaprovecharon la caché; después de 65 minutos, 6, ninguno.
- [M2] Repositorio de prueba con `*.blend` ignorado: un modelo hecho en la copia no aparece en `git status`, que es lo que mira el cierre.
- [M3] Tres Blender 5.3 sin ventana a la vez, con modelos de 500 mil caras: 2.142 MB en total.
- [M4] 25 conversaciones resumidas solas en 30 días: en promedio pasaron de 361 mil a 81 mil tokens.
- [M5] Un chat retomado con otra instrucción, dos series con Haiku: la caché se reaprovechó entera, y la IA contestó con el dato de la instrucción vieja. Un chat nuevo contestó con el nuevo.

**En el código**
- [C1] `src/main/app/conversacion.ts`: las conversaciones se guardan por la ruta de la carpeta.
- [C2] `src/main/app/paralelo.ts`, `juntarUna`.
- [C3] `src/main/motor/sdk.ts`, al recibir el fin del turno; queda abierta solo si dejó algo trabajando de fondo.
- [C4] `src/main/motor/codex.ts`, `contextoDe`: `cacheMs: null`.
- [C5] `src/main/core/paralelo.ts`, `puedeIrEnParalelo`: hoy cuenta las abiertas.
- [C6] `src/main/infra/mcp-iridium.ts`: una llave por carpeta.
- [C7] `src/main/core/toca.ts` y D-233. Es una previsión: los frentes de hoy del juego no se pisan entre sí.
- [C8] `../../research/costo-de-contexto.md` › Segunda medición.

**Del juego**
- [J1] `docs/research/luz-interiores.md` del juego.

**De afuera**
- [W1] [Worktrees de Claude Code](https://code.claude.com/docs/en/worktrees): `.worktreeinclude`. Leído en el resumen del buscador.
- [W2] [Dots de OpenAI](https://openai.com/index/introducing-dots/) y [Claude Duet](https://www.ghacks.net/2026/10/23/anthropic-launches-claude-duet-a-background-ai-agent-for-claude-pro-and-max-subscribers-in-the-us/). Leídos en el resumen del buscador.
- Lo anterior sobre juegos y coordinadores: `../../research/juegos-y-coordinador.md`.

## Las rondas de crítica
Otra IA, que no escribió el informe, lo atacó leyendo el código y recorriendo casos. Cada ronda empieza de cero.

| Ronda | Graves | Medios | Menores | Lo que cambió |
|---|---|---|---|---|
| 1 | 2 | 10 | 4 | La carpeta a medio hacer no se suelta; el turno del motor sigue al programa; juntar pide turno; un corte no cuenta como falla; lo que pides tú empieza en el momento. El frente ya no se muda de chat, que era el cambio más delicado |
| 2 | 1 | 7 | 7 | Se guarda lo que el motor va a pisar; un corte no cierra el motor ni suelta nada; el primero de la fila no frena a los demás; detener de verdad detiene; sincronizar con GitHub respeta el turno; la etapa 3 dice quién deja los encargos |
| 3 | 0 | 7 | 4 | Se quitaron reglas de más (la reserva de una hora, frenar todo con tu motor abierto, retener un motor ya cerrado); el motor de un frente lo abre Iridium; hablarle a un frente cortado lo continúa; la etapa 1 quedó en proteger el cierre |
| 4 | 0 | 5 | 6 | Una carpeta con turno frena todo lo que la toca; quien depende espera a que esté juntado; cancelar no mezcla lo hecho; un trabajo a medias sigue en su chat |
| 5 | 0 | 3 | 5 | Lo que nadie entregó va a la papelera en vez de trabar la copia; el trabajo de un hito también puede ir en un encargo; una actualización pendiente no frena lo que pides tú |
| 6 | 0 | 2 | 6 | Una pregunta de un frente llega a la Bandeja sin esperar; qué modelo usa cada uno; qué pasa si la papelera se llena; cómo se cambia de modo |
| 7 | 0 | 2 | 7 | El motor que un frente espera cuenta como trabajo; lo que pides tú no espera lugar; el Director se despierta si la cola queda trabada; los proyectos sin git |
| 8 | 0 | 2 | 6 | Pedir muchas cosas no arranca muchas IA juntas; un turno retenido no frena una actualización; preguntarte algo no deja quieto al frente |
| 9 | **0** | **0** | 7 | Detalles de redacción y casos raros, corregidos. El ciclo termina acá; estos últimos arreglos no tuvieron otra vuelta |
