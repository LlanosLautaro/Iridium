# Estado del módulo: En paralelo

**Tipo:** sección (el avance solo y las sesiones), con su parte en el framework
**Última actualización:** 2027-01-01
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/secciones/proyectos/Enjambre.tsx` · `src/main/core/avance.ts` · `src/main/app/avance.ts` · `src/main/core/uso-iridium.ts` · `src/main/core/toca.ts` · `src/main/infra/toca.ts` · `src/main/core/control/toca.ts` · `src/renderer/secciones/proyecto/Mapa.tsx` · `src/renderer/marco/ajustes/AvanceSolo.tsx` · `src/main/core/paralelo.ts` · `src/main/infra/copias.ts` · `src/main/core/papelera.ts` · `src/main/infra/papelera.ts` · `src/main/infra/repetidos.ts` · `src/main/infra/numeros.ts` · `src/main/app/paralelo.ts` · `src/main/app/conversacion.ts` · `src/main/app/ideas.ts` · `src/main/core/control/preguntas.ts` · `src/main/core/control/decisiones.ts` · `recursos/herramientas/` · `src/renderer/secciones/proyecto/Conversacion.tsx` · `src/renderer/secciones/proyecto/Git.tsx` · `src/renderer/secciones/proyecto/Paralelo.tsx` · `src/renderer/secciones/proyecto/VistaProyecto.tsx` · `recursos/plugins/iridium/skills/iridium/SKILL.md` · `src/renderer/secciones/proyectos/Tarjeta.tsx` · `src/renderer/marco/Avisos.tsx` · `src/compartido/avanzando.ts` · `src/renderer/secciones/proyectos/MenuTarjeta.tsx` · `src/main/core/ruta-hito.ts` · `src/main/core/control/ruta-hito.ts` · `src/renderer/secciones/proyectos/enjambre-textos.ts` · `src/main/core/encargos.ts` · `src/main/app/encargos.ts` · `src/main/core/encargos-textos.ts` · `src/main/core/mcp-encargos.ts` · `src/renderer/marco/ajustes/EsteProyecto.tsx` · `src/main/infra/encargos.ts` · `src/main/infra/pesados.ts` · `src/main/infra/programas.ts` · `src/main/core/programas.ts` · `src/main/core/director.ts` · `src/main/core/relevo.ts` · `src/main/core/cierre.ts` · `src/main/core/ahora.ts` · `src/main/core/repartir.ts` · `src/main/app/repartir.ts` · `src/compartido/encargos-vista.ts` · `src/renderer/secciones/proyecto/Ahora.tsx` · `src/main/core/informe.ts` · `src/main/app/informe.ts` · `src/main/infra/informes.ts` · `src/compartido/informe.ts` · `src/renderer/secciones/proyecto/InformeDeAvance.tsx`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-347 A, D-225) | `propuesta.md` |
| 2. Definición | hecho (Q-348 A, D-226; la parte 3, Q-368 A, D-248); la parte 6, aprobada en Q-460 (D-327) | `definicion.md` |
| 3. Investigación | hecho (`research/subagentes-y-paralelo.md`; lo de dos IA en el mismo repositorio, en la definición) | `../../research/subagentes-y-paralelo.md` |
| 4. UX | hecho para las partes 1 (D-227), 2 (D-233), 3 (D-254) y 4 (D-274); la 7, el Director, aprobada en Q-575 y Q-576 (D-412) | `ux.md` |
| 5. Diseño técnico | hecho para las partes 1 (D-229), 2 (D-233), 3 (D-254) y 4 (D-274), y para los encargos de la 7 (D-414) | `diseno-tecnico.md`, `encargos.md` |
| 6. UI (solo si hay piezas nuevas) | descartado para las cuatro partes (usan piezas que ya existen) | — |
| 7. Construcción | hecho (las partes 1 a 4, el enjambre y la parte 6; el cartel con lo que tomaría, PA-I11, probado en Q-479; la parte 6, PA-I12, probada en Q-480; T-246 hecho) | este archivo |
| 8. Calidad | hecho para las partes 1 y 2 (2026-12-02), la 3 (2026-12-03) y la 6 (2026-12-13) | este archivo |
| 9. Lanzamiento | hecho (entra con Armar, como cada versión; 1.12.0, D-182, 2026-12-13) | este archivo |

## En qué estamos ahora
**2027-01-01, T-463 hecha (D-487):** ningún encargo se estanca sin que nadie lo sepa. Si uno espera más de una hora o falla dos veces seguidas, Iridium se lo dice al chat del proyecto, que decide; la corrida siguiente lo espera hasta 10 minutos y después sigue sola. Además, el chat puede pedir unas pruebas sin frenar a los que juntan. No te pide ninguna prueba.
**2027-01-01, T-441 hecha entera (E-213):** en Frentes › Ahora diriges la cola igual que la IA del proyecto. Ves cada fila en el orden en que les toca y qué le falta al que no empezó; cambias el lugar de uno, también con el teclado; lo empiezas ya y, si no puede, te dice por qué; y sueltas lo detenido. No te pide ninguna prueba. Sigue PA-I21, segunda parte.
**2027-01-01, T-441 hecha sin su pantalla (D-485):** el chat del proyecto dirige la cola. Empieza un encargo ya, lo deja para después o le pone condiciones; la detiene, y pide que entre la versión nueva de Iridium: se reinicia solo y la cola sigue donde estaba. Con tres a medias en la fila no se abre otro, y queda anotado cuánto espera cada uno. No te pide ninguna prueba. Siguen las marcas (T-440).
**2026-12-31, T-436 hecha (D-473):** si el trabajo de un frente no puede entrar al proyecto por algo que no se resuelve solo, a los 10 minutos sale un aviso en Windows y en el celular con el porqué, el archivo y cuántos encargos frena. Se repite cada 2 horas y al reabrir, se ve en Frentes y se va solo al resolverse. No te pide ninguna prueba. Sigue PA-I21, segunda parte.
**2026-12-31, T-404 hecha (tus R-247 y R-250):** la pestaña del proyecto, su tarjeta y la barra de abajo dicen «Esperando» también si una IA solo espera su turno, con las palabras de su chat y aunque haya preguntas o algo sin ver. Si otra trabaja, gana trabajar. No te pide ninguna prueba. Sigue PA-I21, segunda parte.
**2026-12-31, T-398 hecha:** si un paso de una ruta pierde su tamaño por un paréntesis dentro de otro, la IA recibe el aviso con la línea y cómo escribirlo. En Frentes, los nombres que nombran otros trabajos se leen enteros. No te pide ninguna prueba. Sigue T-404.
**2026-12-31, T-385 hecha (D-465):** al juntar una copia, las listas de trabajo y de decisiones ya no quedan dos veces por el final de línea, y cada ítem nuevo entra entero. Si quedarían códigos repetidos, no entra nada: se ve cuáles son, y la IA de la copia sabe cómo seguir. No te pide ninguna prueba. Sigue T-398.
**2026-12-31, T-387 hecha (D-464):** entregar una carpeta suma y cambia lo que trae la copia, y la papelera guarda solo lo que se pisa. Un encargo puede decir que algo se arma en el proyecto, y un frente puede corregir lo que entrega o cancelar un pedido en espera. No te pide ninguna prueba. Siguen T-385 y T-398.
**2026-12-31, T-399 hecha (tu R-247):** en las pestañas del chat, la que trabaja o espera lleva siempre su ícono, aunque tenga algo sin leer; el puntito queda para la que ya no hace nada. No te pide ninguna prueba. Quedó anotado que la pestaña del proyecto no dice «Esperando» si una IA solo espera su turno (T-404).
**2026-12-30, T-396 hecha (lo último de tu R-245):** al abrir un frente cuyo encargo solo espera que termine un programa, su parte lleva el reloj gris en vez de la ruedita verde, que vuelve sola cuando la IA sigue. No te pide ninguna prueba. Sigue la segunda parte de PA-I21.
**2026-12-30, los motivos de la lista, comprobados (E-124):** lo que podría avanzar solo ya no dice que un paso no espera nada si todavía falta algo, y si Iridium no lo puede saber, lo dice. El control de formatos usa la misma regla. No te pide ninguna prueba. Sigue la segunda parte de PA-I21.
**2026-12-30, T-395 hecha (lo que faltaba de tu R-245, D-449):** si una IA termina su turno y deja algo de fondo, su pestaña del chat dice qué espera. La pestaña del proyecto, la tarjeta, la barra de abajo y Frentes dicen «Esperando», también si es de un frente. No te pide ninguna prueba. Sigue la segunda parte de PA-I21.
**2026-12-30, PA-I21, primera parte, hecha (D-448):** en un proyecto por encargos, puedes preguntarle al chat qué podría avanzar solo. Iridium arma la lista en orden y dice por qué no va cada una de las demás. Todavía no reparte nada. No te pide ninguna prueba. Sigue la segunda parte.
**2026-12-29, T-394 hecha (tu R-246):** la pestaña del chat que espera ya no lleva un reloj. Lleva el ícono que gira de las pestañas de los proyectos, en gris; la que trabaja lo lleva en verde. No te pide ninguna prueba. Sigue PA-I21.
**2026-12-28, T-391 hecha (tus R-244 y R-245, D-445):** si la IA deja corriendo un programa largo, su chat dice que espera, cuál es y que sigue sola, con la mascota despierta. La pestaña, la tarjeta, la barra de abajo y Frentes dicen lo mismo, «Esperando». No te pide ninguna prueba. Sigue PA-I21.
**2026-12-28, T-389 hecha (D-441):** arriba del chat del proyecto, «Pedir informe» dice de cuándo es el último y si hay novedades. Iridium junta todo lo que pasó desde entonces y la IA te lo cuenta; queda anotado solo si la respuesta terminó bien. Pedirlo escribiendo sirve igual y los anteriores se vuelven a leer. No te pide ninguna prueba. Sigue PA-I21.
**2026-12-27, T-382 hecha (D-439):** la papelera llena ya no frena los encargos en silencio. Lo que está igual en dos copias ocupa una sola vez, y lo repetido que ya hay guardado se junta solo cuando falta lugar. Si aun así no entra, sale un aviso y Frentes › Ahora dice qué borrar. No te pide ninguna prueba. Sigue PA-I21.
**2026-12-27, PA-I29 hecha (T-355, D-432):** un frente puede pedir la carpeta y el motor para una sola corrida: Iridium los suelta al terminar, sin esperar a su IA. Al que se le devuelve la carpeta conserva su lugar en la fila. No te pide ninguna prueba. Sigue PA-I21.
**2026-12-27, T-360 hecha:** en la pestaña de un frente, el encargo y los avisos de Iridium son una línea suya que se despliega, y lo tuyo se distingue. No te pide ninguna prueba. Sigue T-355 (PA-I29).
**2026-12-27, la ruta ordenada para que avance sola:** entraron los dos pedidos de un juego, T-355 y T-357; PA-I21 y PA-I24 quedaron en dos pasos cada una. Nada de lo que sigue espera una respuesta tuya.
**2026-12-26, T-358 hecha (D-425):** los encargos ya no frenan el avance solo en los demás proyectos y la espera por una versión nueva tiene límite; se ve por qué no toma nada. También tus R-237, R-238 y Q-585 (D-426): el reloj de cada chat muestra solo lo suyo. Q-582 y Q-583, todo bien. Sigue PA-I21.
**2026-12-26, PA-I28 hecha (T-365, T-366, D-423):** cada encargo se entrega con las mismas partes, Iridium no lo deja cerrar si falta una y el Director compara con lo que encargó. Su IA lee una guía corta en vez del framework entero. No te pide ninguna prueba. Sigue T-358.
**2026-12-26, PA-I27 hecha (D-422):** lo viste en tu juego: los frentes retomaban conversaciones con la caché vencida. Ahora, vencida y pesada, siguen siempre en otra, también al terminar un programa o tras un corte. No te pide ninguna prueba. Sigue T-358.
**2026-12-26, PA-I26 hecha (D-421):** cuando un frente recibe la carpeta que esperaba, sigue en su conversación, la resume o pasa a otra según lo que cueste, como el chat del proyecto. No te pide ninguna prueba. Sigue T-358.
**2026-12-25, PA-I25 hecha (T-354, D-420):** el chat del proyecto tiene una pestaña por frente, en los renglones que hagan falta (Q-584); reemplaza al selector. Un frente que cierra su copia al terminar deja su pestaña para leerla. Se mira en Q-585. Sigue PA-I21.
**2026-12-25, PA-I22 hecha (D-419):** Frentes abre en «Ahora»: quién trabaja, qué espera cada uno y desde cuándo, los turnos, lo que te necesita y Frenar todo; Inicio lo dice en la tarjeta. Se mira en Q-583. Sigue la maqueta de las pestañas del chat (T-354).
**2026-12-25, PA-I20 hecha (D-418):** al despertar al chat del proyecto, Iridium sigue en su conversación, la resume o abre otra según lo que cueste. PA-I19, probada en tu juego, todo bien (Q-580). Sigue PA-I22, adelantada.
**2026-12-25, PA-I19 hecha (D-416):** probaste los encargos en tu juego, todo bien (Q-579), y empezó el Director. La IA del proyecto se despierta sola cuando sus encargos terminan o se frenan. La etapa va en seis iteraciones (`director-tecnico.md`). Sigue PA-I20.
**2026-12-25, PA-I18 hecha (D-415):** compartir código ya no frena a dos frentes, ni en los encargos ni en el avance solo: van a la vez y se prueba todo junto antes de entrar. Lo que no se mezcla (niveles, modelos, texturas, sonidos) y el motor siguen de a uno. Y «Trabaja por encargos» se puede marcar con la IA trabajando: se prende solo al terminar. Salió de tu comentario en Q-579.
**2026-12-25, PA-I17 hecha:** tres frentes a la vez con IA de verdad, comprobado por otra IA. La prueba destapó cuatro cosas, arregladas: el chat no repartía, dejaba algo sin guardar, los modelos sin nombrar se copiaban a mano y un frente corregía sin soltar la carpeta. Sigue tu prueba en el juego, Q-579.
**2026-12-24, PA-I16 hecha:** los encargos andan. En el menú de la tarjeta, «Trabaja por encargos (en prueba)» lo prende en un proyecto; en los demás todo sigue igual. Otra IA leyó el código y encontró once fallas, arregladas. Sigue PA-I17, la prueba entera con IA de verdad.
**2026-12-24, PA-I15 hecha:** Iridium lanza un programa sin que se vea ninguna consola, sabe qué dejó abierto, lo reconoce al volver a abrir y distingue un Unreal o un Godot tuyo. La usa PA-I16.
**2026-12-24, PA-I14 hecha:** la copia de antes, traer y entregar los archivos que git no guarda.
**2026-12-24, PA-I13 hecha:** las reglas de la cola y los turnos, con su archivo `encargos.json`.
**2026-12-24, los encargos y los turnos, diseñados (Q-577, D-414):** la Colt 1911 está en el juego y el ensayo dejó sus tiempos. Con eso salió `encargos.md`: cinco iteraciones, PA-I13 a PA-I17. Otra IA lo criticó contra el código y encontró cinco fallas graves, corregidas en el diseño.
**2026-12-24, la parte 7, el Director (D-404, D-407, D-409):** aprobada en Q-573, con la primera etapa, la papelera de las copias (T-340), hecha. Las pantallas, aprobadas en Q-575 y Q-576 con el nombre Frentes (D-412).
**2026-12-13, el frente cerrado** (lo tomó el avance solo): En paralelo pasa a operación con la versión 1.12.0 (D-182); llega con el próximo Armar. Las pruebas del enjambre que toma de una vez (Q-492) y sin frenos de más (Q-493) siguen abiertas y se miran con el uso. Toca la ronda de UX de cerrar un frente: T-265.
**2026-12-13, la calidad de la ruta de los hitos (PA-I12), medida (avance solo).** Ocho casos raros probados; cuatro andaban mal y quedaron arreglados: con los hitos 5 y 6 a la vez el avance tomaba de los dos pero el Mapa mostraba solo la ruta del 5; un visto bueno del portón marcado `sola` por error lo habría tomado el avance (ahora nunca); un hito recién empezado sin su documento no le pedía a la revisión que lo escriba; y la revisión pedía el tamaño del visto bueno, que no sirve. En el Mapa, el lector de pantalla ya oye si cada paso está hecho, descartado o es el que sigue (antes era solo el color). Ver «Calidad de la parte 6». Sigue cerrar el frente.
**2026-12-13, T-258 hecho (tu idea): el enjambre se salta los frenos de más.** Tu lanzada de esa mañana no tomó nada por tres frenos. (1) «Lo usaste en los últimos 10 minutos»: al lanzar ya no cuenta lo que tocaste antes (contestar sus preguntas marcaba el proyecto como usado y frenaba justo lo recién preparado); si lo tocás después de lanzar, su carpeta vuelve a no tocarse. Tu chat trabajando ahí sigue frenando. (2) «Su frente ya tiene una copia abierta»: si esa copia está quieta, el paso sigue dentro de ella, sin abrir otra; con su IA trabajando, o un frente que choca con ella, espera. El avance de siempre (sin enjambre) no cambia. (3) El apagado se respeta. Lo que frenaba a Paridad, En paralelo y Mascotas era una sola copia vieja: la de Paridad del 2026-12-08 (T-166), con 1 commit que choca con `dev` y no se junta; con este cambio el enjambre sigue Paridad en esa copia y los otros dos siguen esperando porque chocan con ella. Pruebas: `t258-enjambre-sin-frenos-de-mas.test.ts` (10). Se prueba en Q-493.
**2026-12-11, T-254 hecho (tu R-198): el enjambre toma de una vez.** En tu registro, a las 13:58 el enjambre ni llegó a lanzarse: lo lento era armar el cartel, que releía la lista entera de proyectos (ese día tardó de 5 a 20 s) y después cada proyecto de a uno. Lanzado, por cada paso que tomaba repetía eso dos veces, leía el uso (abre Claude Code) y esperaba a que la conversación arrancara (ponerse al día con el remoto y abrir la IA) antes de buscar el siguiente. Ahora usa la lista que Iridium ya tiene al día, lee todos los proyectos a la vez, lee el uso una vez por vuelta y no espera cada arranque. El registro dice «el enjambre tomó 3 en 4.2 s (leer los proyectos: 1.1 s)» y, si el cartel pasa de 3 s, cuánto tardó. Pruebas: `t254-enjambre-de-una-vez.test.ts` y, con la app abierta, el enjambre, el avance y En paralelo (8 de 8). Se prueba en Q-492. De paso: el registro mostraba un aviso de git («LF will be replaced by CRLF») en lugar del error real al subir respuestas; ahora muestra la causa.
**2026-12-11, tu prueba de la ruta de los hitos (Q-480): todo bien.** La novedad, la ruta en Frentes, el avance solo tomando un paso del hito y el visto bueno sin pasar el portón. PA-I12 probada y T-165 hecho. Falta medir la calidad de PA-I12 y cerrar el frente.
**2026-12-10, T-246 hecho (D-328): el avance solo mide también los pasos que van a la vez.** Antes, un paso que trabajó junto con otro no contaba, y con el enjambre casi todos van juntos: de lo anotado salían 17 medidas; ahora salen 28 (11 de pasos a la vez, que se reparten lo que subió el período según cuánto duró cada uno). Lo medido vale desde 2 pasos por tamaño. Con tus números de hoy (plan Pro) pide libre: chico 10 %, mediano 26 %, grande 36 % (antes, el grande pedía 26 % con solo 3 medidas; ahora hay 8 y una de 17,7 %). El aviso del final dice cuánto pide y cuánto queda: «Iridium: pide 26 % libre y quedan 13 %».
**2026-12-10, PA-I12 (T-165, D-330): antes de operación.** El documento del hito en curso (del 1 al 9) lleva su `## Ruta`, como la de un frente, que termina en el visto bueno del portón (nunca `sola`). El Mapa la muestra como el camino del hito; el avance solo toma de ella el primer paso `sola` (en la carpeta, como el Núcleo; la tarjeta dice «… (hito 4)») y nunca pasa un hito; la revisión pide la ruta que falta y saca el `depende` de los pasos de un frente cuyo hito llegó. Los frentes se abren en cualquier hito, los abre la IA y lo cuenta; no se adelantan (el control marca un frente en Diseño técnico o Construcción antes de su hito, y el avance no lo toma). El framework, sus referencias del 2 al 6 y la novedad, en el mismo cambio. 13 pruebas nuevas y la del Mapa con la app abierta. Se prueba en Q-480.
**2026-12-09, PA-I11 (D-329): el enjambre no arrancaba y no decía por qué.** En tu registro: lo lanzaste a las 22:00 con una versión nueva de Iridium lista; el avance espera a que entre (T-178), pero no podía entrar con tus chats trabajando, y el enjambre quedó lanzado sin tomar nada ni decirlo (a las 20:49 ya había pasado media hora así). Ahora: el enjambre no espera la actualización (entra cuando termina); el cartel muestra «Qué tomaría ahora» antes de lanzar y «Qué le queda por tomar» mientras corre, cosa por cosa, con una tilde o con su porqué (apagado, lo usas, ya trabaja una IA ahí, su frente no dice qué toca, choca, no puede abrir su copia y por qué, es del Núcleo, ya se tomó en 12 horas, el tamaño, cuánto uso pide y cuánto hay), lo que frena a todos y los proyectos que no se miran; y si una IA termina mientras el enjambre mira, mira otra vez (antes tardaba hasta un minuto en enterarse). Se prueba en Q-479. Visto de paso: la copia de Paridad del avance lleva horas con «Queda 1 commit sin juntar» (chocó en 10 archivos) y deja afuera a Paridad y a los frentes que chocan con ella; se resuelve con **Juntar con la IA** en su conversación.
**2026-12-08, T-225 hecho (avance solo): una copia a medio borrar ya no traba el arranque.** Con una copia anotada cuya carpeta ya no está, la ventana pedía su conversación y la PC esperaba 10 s a la lista de proyectos para terminar en error. Ahora contesta enseguida: la conversación se sigue leyendo (Claude la guarda aparte) y, si le escribís, dice al instante «La copia de … ya no está: quitala de En paralelo». Con su prueba.
**2026-12-09, tus respuestas:** lo que dice el enjambre, bien (Q-456). La IA abre los frentes antes de operación y lo cuenta en una línea (Q-460 A, D-327): construir T-165 va solo. Lo medido se usa desde 2 pasos, los que corren a la vez también se miden y el enjambre dice cuánto pide y cuánto queda (Q-462 A, D-328, T-246, va solo).
**2026-12-08, T-165 escrito (D-278): antes de operación.** En `definicion.md` › Parte 6: cada hito en curso tiene su `## Ruta` (como la de un frente, con el visto bueno del portón al final y nunca `sola`); el avance solo toma de ella, en la carpeta como el Núcleo, y nunca pasa un hito: marca las casillas del portón y deja la pregunta del visto bueno. Los frentes se abren en el hito en que aparecen (una superficie de la UX, la investigación de una función) y no se adelantan: su diseño técnico espera el hito 5 y su construcción el 7. Dice qué cambia en el framework, el Mapa, el avance solo, la revisión y el control. Falta que elijas quién abre un frente antes de operación (Q-460); después, construirlo.
**2026-12-07, tu comentario R-182: el enjambre dice qué hace.** En tu registro se veía: lo lanzaste a las 18:55, tardó 7 s en tomar el primero sin decir nada y tomó solo Bedrock Studio; Iridium, con tus seis respuestas, quedó afuera porque lo estabas usando (su carpeta no se toca), y lo de los demás ya se había tomado hace poco. Ahora el botón dice «Enjambre · buscando…» mientras no trabaja ninguna; el cartel y el aviso del final dicen, por proyecto, por qué no lo tomó (lo usás, ya trabaja una IA ahí, apagado, ya se tomó hace poco, no entra en el uso, no puede ir en una copia) o qué frenó a todos (sin uso libre, sin la sesión de Claude); un error al buscar ya no lo deja colgado: termina y lo dice. El registro del día anota por qué no toma más cuando cambia. Se prueba en Q-456.
**2026-12-06, tus pruebas:** el cartel del enjambre anduvo entero (Q-423): PA-I10 probada y T-197 hecho. El avance solo con dos frentes a la vez no se prueba a mano (Q-405): ya los abre por su cuenta y las copias se vieron con el enjambre; se mira con el uso. T-157 y T-189, hechos.
**El enjambre, en el proyecto que usás (2026-12-05, D-287).** Lo lanzaste y tomó un solo paso: casi todo lo que podía ir solo (12 de 13 pasos) era del proyecto que estabas usando, que el enjambre dejaba afuera, y el otro era grande para el período que quedaba. Ahora, mientras dura el enjambre, los frentes de ese proyecto van en copias aparte, sin tocar tu carpeta. También: el aviso de fin ya no se pierde si termina en el acto.
**Q-419 (2026-12-05, D-289):** el botón confundía y cortaba sin preguntar; ahora **Enjambre** abre un cartel en el centro para lanzarlo y, mientras corre (late), el mismo cartel pregunta si cerrar todas las sesiones o dejar que terminen. Y no revisa dos veces lo mismo: Iridium anota qué mandó a revisar en cada proyecto. Se prueba en Q-423.
**PA-I10 hecha (2026-12-05, el enjambre, T-197, D-284, D-286).** En Proyectos, **Enjambre ahora** abre un cuadro con «Hasta [4] IA a la vez» (de 1 a 6) y **Lanzar**: el avance solo arranca ya en todos los proyectos, aunque esté apagado, fuera de horario o con Iridium en uso, y toma hasta el tope de una vez (no uno por minuto), con frentes en copias donde no se pisan. Respeta lo libre del uso, las reservas, lo apagado y el proyecto que usás. El botón dice «Enjambre · 2 de 4 ✕»; la ✕ deja de tomar sin cortar lo que trabaja. Termina solo cuando no queda nada, con un aviso arriba de la grilla. La revisión no espera el día y ahora le escribe `Frente:` a cada idea evaluada (la pasada de las ideas). Probado con la app abierta: Alfa y Beta a la vez con el avance apagado. Sigue tu prueba, Q-419.
**PA-I9 hecha (2026-12-05, avance solo, T-189, D-274 › 8): lo que se ve.** Con dos pasos del avance en el mismo proyecto, la tarjeta de Inicio dice «▶ 2 avanzando solas · Ver las fotos, Sonar al terminar» (entero, uno por línea, al pasar el mouse); con tu chat y uno del avance, «● 2 trabajando» y al pasar el mouse cuál es cuál. En el selector de la conversación, la copia del avance lleva el robot de «Empezada sola». El aviso al volver dice «en paralelo» en el renglón de la copia y «no se pudo juntar» en ámbar si quedó así. **Frenar el avance** detiene todo lo del avance en ese proyecto, la carpeta y sus copias. Probado con la app abierta. Sigue tu prueba, Q-405.
**PA-I8 hecha (2026-12-05, avance solo, T-189, D-274): el motor.** Con un paso del avance trabajando un frente en la carpeta del proyecto, a la mirada siguiente toma un paso `sola` de otro frente del mismo proyecto que dice qué toca y no choca, y lo trabaja en una copia aparte; al terminar, la copia se junta y se borra sola (si falta algo, queda como una a mano). Con una copia trabajando, en la carpeta solo va un frente que no choca: tus respuestas, ponerse al día, la revisión y el Núcleo esperan. El interruptor **Frentes en paralelo** está en Ajustes › Capacidades, prendido de entrada. Probado con la app abierta: Alfa con Galería en la carpeta y Avisos en una copia, que se borró sola al terminar. Sigue PA-I9, lo que se ve.
**La UX y el diseño técnico de la parte 4, hechos (2026-12-05, avance solo, D-274).** El avance solo trabaja un paso en la carpeta del proyecto, como hoy, y si mientras tanto hay un paso `sola` de otro frente que no toca lo mismo, lo abre en una copia aparte; todo cuenta contra «A la vez». Al terminar, la copia se junta y se borra sola; si no se pudo juntar, queda en ámbar como una a mano. Un interruptor nuevo, **Frentes en paralelo**, prendido de entrada. La tarjeta dice «▶ 2 avanzando solas». No espera Q-401 (la PC con dos IA es de Paridad). Sigue PA-I8, el motor.
**T-188 hecho (2026-12-05, avance solo, D-273).** El avance solo pone al día con el framework un proyecto con novedades sin aplicar, como un trabajo más: después de tus respuestas y antes de la revisión y los pasos; chico con hasta tres novedades, mediano con más; no lo repite en 12 horas. En la tarjeta se ve «Avanzando sola · Ponerse al día con el framework». Sigue la UX y el diseño técnico de abrir frentes en paralelo solo (T-189).
**2026-12-04, Q-387:** no lo probaste a mano y explicaste por qué: abrir frentes en paralelo a mano es complejo, y donde hace falta es en el avance solo. Elegido (D-271): el avance solo los abre por su cuenta cuando los frentes no chocan (T-189); la prueba se hace con eso. Antes, el avance solo también puede ponerse al día con el framework (T-188).
**PA-I6 hecha (2026-12-03, avance solo).** Lo que se pone al día con las copias: el chat del proyecto, cuando se juntó un frente en paralelo que el `estado.md` general todavía no cuenta, recibe en su instrucción que lo pase a «En qué estamos» y a «Módulos»; el avance solo no toma un proyecto mientras trabaja la IA de una de sus copias, ni un frente con copia o que choca con una; `copias.json` guarda qué commits se juntaron, para que Novedades (NV-I2) los cuente como de esta PC; la tarjeta de Inicio dice «● 2 trabajando» con el chat del proyecto y su frente en paralelo, y la conversación de un frente hecho ofrece **Terminar en paralelo**. La calidad de la parte 3, hecha: encontró que con el teclado el foco se perdía al elegir en el selector (arreglado). Sigue tu prueba, Q-387.
**La ruedita en Frentes (2026-12-03, avance solo, T-181, R-147).** La fila de un frente donde trabaja una IA lleva la ruedita verde de las pestañas: la de su copia en paralelo, la del avance solo con un paso de ese frente y la del chat del proyecto cuando la IA abre un documento del frente. Se va al terminar. Sigue el resto de PA-I6.
**PA-I5 hecha (2026-12-03, avance solo).** Al terminar un frente en paralelo, su conversación queda en Anteriores del proyecto, marcada «En paralelo · Galería»; se abre para leer y lo que mandes empieza una conversación nueva en el proyecto. Probadas dos copias de Iridium a la vez: las pruebas con la app abierta pasan en las dos al mismo tiempo; las de Vitest, con las dos suites enteras juntas, tardan el doble y fallan unas 25 de cada lado por tiempo (la PC al máximo), no porque se pisen. Una copia de Iridium ocupa unos 400 MB de verdad (el código, 23 MB, y el Electron que baja cada copia, 370 MB; las librerías son enlaces al almacén de pnpm). Y apareció un error serio, ya arreglado: al terminar, `git worktree remove` entraba en los enlaces de carpeta de `node_modules` y borraba lo que había del otro lado, y dejaba la copia a medio borrar; ahora la borra Iridium sin seguir los enlaces. Sigue PA-I6.
**PA-I5, la ventana (2026-12-03, avance solo).** En Frentes, la cabecera de un frente con algo por hacer dice **Trabajar en paralelo** o, en gris, por qué no («Choca con Galería, que ya trabaja en paralelo»); al tocarlo, «Preparando la copia…» y la conversación del frente se abre a la derecha. Ya en paralelo, **Ver en paralelo**. Arriba de la conversación, en su propia fila (al lado del título lo dejaba sin lugar en el panel angosto), el selector con el chat del proyecto y cada frente, con su punto (verde trabaja, ámbar si te dejó una pregunta o no se pudo juntar); debajo del título, «En paralelo · Galería». **Terminar en paralelo** dice si está todo juntado o qué falta, con **Juntar con la IA** y **Descartar la copia**; una copia borrada a mano se ve en gris con **Quitar**. Git dice «Se juntó Galería · N commits» o lo que choca. La copia no suma una pestaña arriba ni avisos de proyecto. Faltan las conversaciones de las copias terminadas en Anteriores del proyecto y las pruebas de dos copias a la vez.
**PA-I5, la primera mitad (2026-12-03, avance solo): las copias por dentro.** Iridium ya sabe crear la copia de un frente (una carpeta aparte en sus datos con su propia rama), juntarla con el proyecto al terminar cada turno (sumando `decisiones.md` y `trabajo.md`; si las dos IA cambiaron lo mismo, no toca nada y lo anota), traerle lo del proyecto antes de cada turno, y terminarla o descartarla. La IA de la copia recibe su instrucción y Continuar sigue el Próximo paso de su frente; el Mapa ya calcula si cada frente puede ir en paralelo y por qué no. Falta la ventana: el botón en Frentes, el selector arriba de la conversación, lo que muestra Git y las conversaciones terminadas en Anteriores.
**PA-I4 hecha (2026-12-03, avance solo): los números los da Iridium.** Cada conversación de Iridium (Claude y Codex) tiene en su terminal el comando `iridium-numero` y su instrucción le dice que lo use para cada `Q-n`, `D-n` y `T-n` nuevo; las ideas que anota Iridium toman el número de la misma cuenta. El framework tiene la sección «En una copia en paralelo» y la novedad «Los números los da Iridium»; el control marca una `Q-n` o una `D-n` repetidas. Probado con Claude de verdad: Haiku pidió una decisión y recibió la siguiente. Sigue PA-I5, las copias.
**La UX y el diseño técnico de la parte 3, hechos (2026-12-03, avance solo, D-254):** se empieza con **Trabajar en paralelo** en la cabecera del frente; arriba de la conversación, un selector con el chat del proyecto y cada frente en paralelo; la copia es un `git worktree` en los datos de Iridium; los números los da `iridium-numero` a todas las sesiones; juntar trae primero lo del proyecto a la copia (sumando `decisiones.md` y `trabajo.md`) y después el proyecto solo avanza, así un choque nunca deja el proyecto a medias. Tres iteraciones: PA-I4 (los números y el framework), PA-I5 (las copias, el selector, juntar y terminar) y PA-I6 (ponerse al día, la calidad y la prueba).
**Parte 3, elegida (Q-368 A, D-248, 2026-12-03):** Iridium da los números (un comando del framework) y la copia de un frente no toca el `estado.md` general: sus preguntas van al `estado.md` de su frente, que la Bandeja también lee; `decisiones.md` y `trabajo.md` se juntan sumando. Sigue la UX y el diseño técnico de la parte 3.
**Definición aprobada (Q-348, D-226):** el avance solo trabaja también mientras usás Iridium («Solo cuando no uso Iridium» apagado de entrada), hasta 2 pasos a la vez en proyectos distintos, nunca en el que usás. Términos sumados al glosario.
**UX y diseño técnico de la parte 1 (D-227, D-229):** el mismo motor con una lista de pasos en marcha, uno nuevo por minuto como mucho, las reservas restadas antes de elegir y el proyecto que usás apartado 10 minutos.
**PA-I1 hecha (2026-12-02):** el motor ya toma hasta «A la vez» pasos en proyectos distintos, también mientras usás Iridium, sin tocar el proyecto abierto; los dos ajustes en Capacidades.
**PA-I2 hecha (2026-12-02):** la tarjeta de Inicio dice «▶ Avanzando sola · <el paso>», la cabecera cuenta cuántos, el menú de la tarjeta tiene **Frenar el avance** y el aviso al volver ya no cuenta lo que pasó con vos delante. Probada en Q-354, todo bien.
**PA-I3 hecha (2026-12-02, parte 2):** cada frente dice en su cabecera qué toca (`**Toca:**`) y Frentes muestra, debajo del nombre, con cuáles puede ir a la vez, con cuáles no y qué comparten. El framework lo pide con su control y su novedad; los frentes de Iridium ya lo dicen. Entra en la prueba de Q-354. **Q-354 (2026-12-02):** todo anduvo; de tu nota salió T-168, hecho: en Conversaciones anteriores, la que empezó Iridium solo dice «Empezada sola» con el robot.
**Calidad de las partes 1 y 2 (2026-12-02):** ocho casos raros del motor probados, sin fallas; el teclado y el lector de pantalla en la tarjeta y en Frenar el avance, bien; en Frentes, lo que chocaba «y 1 más» ahora también lo oye el lector de pantalla. Ver Calidad. Sigue la parte 3: decidir cómo dos IA no se pisan en el mismo proyecto.
**La parte 3, definida (2026-12-03):** `definicion.md` › Parte 3. Lo fijo: el chat del proyecto sigue en su carpeta y cada frente que se suma en paralelo trabaja en su copia aparte (fuera del proyecto, en una rama propia), se empieza desde Frentes con **Trabajar en paralelo** y se junta solo como la sincronía de dos PC (D-222). Lo que decidís en Q-368: cómo no se repiten los números ni chocan `estado.md`, `decisiones.md` y `trabajo.md` (A, recomendada: Iridium da los números y la copia no toca el `estado.md` general; B: bloques de números por frente; C: una IA junta lo que choca).

## Ruta
- [x] Aprobar la propuesta y el orden de las tres partes (Q-347)
- [x] Aprobar la definición: si avanza solo mientras usás Iridium y cuántos a la vez (Q-348)
- [x] La UX de la parte 1: los ajustes, la tarjeta de Inicio y el aviso (D-227)
- [x] El diseño técnico de la parte 1: la cuenta de los pasos en marcha, las reservas y lo que cambia del motor (D-229)
- [x] El motor con varios a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155, PA-I1)
- [x] Probar una tarde con el avance prendido: la tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155, PA-I2, Q-354)
  - [x] Distinguir en el historial los chats que empezó Iridium solo (T-168)
- [x] La UX y el diseño técnico de la parte 2: la línea «Toca», qué choca y dónde se ve (D-233)
- [x] Que cada frente diga qué toca y Frentes muestre cuáles pueden ir a la vez (T-158, PA-I3, Q-354)
- [x] Medir la calidad de las partes 1 y 2: casos raros, teclado y lector de pantalla (mediano, sola)
- [x] Las opciones para que dos IA no se pisen en el mismo proyecto: copias aparte y los documentos compartidos (T-157)
- [x] Elegir cómo no se pisan los documentos y los números (Q-368 A, D-248)
- [x] La UX y el diseño técnico de la parte 3 (T-157, D-254)
- [x] Los números los da Iridium y el framework sabe trabajar en una copia (T-157, PA-I4, mediano, sola)
- [x] Dos frentes del mismo proyecto a la vez: las copias, el selector, juntar y terminar (T-157, PA-I5, grande, sola)
- [x] El chat del proyecto se pone al día, el avance solo y Novedades con las copias, y la calidad de la parte 3 (T-157, PA-I6, mediano, sola)
  - [x] La ruedita de Trabajando en la fila de los frentes donde trabaja una IA (T-181, R-147, chico, sola)
- [x] Ponerse al día con el framework, también en el avance solo (T-188, D-273)
- [x] La UX y el diseño técnico: el avance solo abre frentes en paralelo por su cuenta (T-189, D-271, D-274)
- [x] El motor: dónde va cada paso, abrir y cerrar la copia del avance y el interruptor (T-189, PA-I8)
- [x] Lo que se ve: la tarjeta con varias, el robot en el selector, el aviso y Frenar por proyecto (T-189, PA-I9)
- [x] Escribir cómo se abren frentes en cualquier hito y cómo el avance solo toma trabajo de los hitos, frenando en los portones (T-165, D-278)
- [-] Probar a mano el avance solo con frentes en paralelo (T-157, T-189, Q-405: se mira con el uso)
- [x] Construirlo: el framework, lo que lee Iridium, su control y el avance solo; la IA abre los frentes y lo cuenta en una línea (D-278, D-327, D-330, PA-I12)
  - [x] Probar la ruta de los hitos en un proyecto antes de operación (T-165, Q-480: todo bien)
- [x] Que la ventana no pida la conversación de una copia que ya no está (T-225, chico, sola)
- [x] La UX y el diseño técnico del enjambre: el botón, su tope y la pasada de las ideas (T-197, D-284, D-286)
- [x] Construir el enjambre (T-197, PA-I10)
- [x] El cartel del enjambre y no revisar dos veces lo mismo (T-197, Q-419, D-289)
- [x] Probar el enjambre con tus proyectos (T-197, Q-423)
- [x] Que el enjambre diga que busca y por qué no toma cada proyecto (R-182)
- [x] Probar lo que dice el enjambre (R-182, Q-456: todo bien)
- [x] Que el enjambre use lo medido desde 2 pasos, mida los que corren a la vez y diga cuánto pide también en el aviso del final (la vista previa ya lo dice, D-329) (T-246, D-328)
- [x] Que el cartel del enjambre muestre qué tomaría y por qué no, y que no lo frene la actualización de Iridium (PA-I11, D-329)
- [x] Probar el cartel del enjambre con lo que tomaría (Q-479: todo bien)
- [x] Que el enjambre tome de una vez todo lo que entra: medir qué lo frena entre uno y otro (T-254, R-198)
  - [x] Probar el enjambre que toma de una vez: es más rápido que ir proyecto por proyecto (Q-492)
- [x] Que lanzar el enjambre se salte los frenos que solo cuidan que no te pises con la IA (T-258)
  - [x] Probar el enjambre sin frenos de más (la comprobó el evaluador)
- [x] Medir la calidad de PA-I12: casos raros de la ruta de un hito, teclado y lector de pantalla
- [x] Cerrar el frente: el lanzamiento y la versión (1.12.0)
- [x] Proponer el coordinador de los frentes y dejarte la pregunta para elegir (D-404)
- [x] El informe de la solución del Director, atacado hasta quedar limpio (D-407)
- [x] Que lo que git no guarda vaya a una papelera al cerrar una copia, y no se pierda (T-340)
- [x] La UX del Director en maquetas: los frentes, la cola, los turnos y las notas (T-339)
- [x] Tu visto bueno a las maquetas (T-339, Q-575)
- [x] El pedido del ensayo y los hitos de una app en maquetas (T-339, D-412)
- [x] Tu visto bueno a los hitos en Frentes (T-339, Q-576)
- [x] El ensayo a mano: una Colt 1911 de Blender a Unreal, en el juego (T-339, Q-577)
- [x] El diseño técnico de los encargos y los turnos (T-339, D-414)
- [x] La cola y los turnos por dentro, sin tocar nada todavía (T-339, PA-I13)
- [x] Llevar los archivos que git no guarda, con su copia de antes (T-339, PA-I14)
- [x] Que Iridium lance el motor y las pruebas pesadas, y los siga (T-339, PA-I15)
- [x] Los encargos andando, con su interruptor en la tarjeta (T-339, PA-I16)
- [x] Tres frentes a la vez en un proyecto de prueba, comprobado por otra IA (T-339, PA-I17)
- [x] Que compartir código no frene, y el interruptor que espera solo (T-339, D-415, PA-I18)
- [x] Probarlo en tu juego (T-339, Q-579)
- [x] Que el chat del proyecto se despierte solo cuando terminan o se frenan sus encargos (T-339, PA-I19, Q-580)
- [x] Que siga en su conversación, la resuma o abra una nueva, según lo que cueste (T-339, PA-I20, Q-582)
  - [x] Lo mismo en la conversación de un frente, entre una parte y otra de su encargo (T-339, PA-I26)
  - [x] Con la caché vencida, que un frente nunca siga en una conversación pesada (T-339, PA-I27)
- [x] Ver en Frentes lo que trabaja, la cola, los turnos y Frenar todo (T-339, T-353, PA-I22, Q-583)
- [x] La maqueta de las pestañas del chat, una por frente
- [x] Construir las pestañas del chat, una por frente (T-354, PA-I25, Q-585)
- [x] La entrega de un encargo con partes fijas, revisada, y su guía corta (T-365, T-366, PA-I28)
- [x] Que la noche avance en todos los proyectos: los encargos y una versión nueva en espera no frenan el avance solo (T-358)
- [x] Que lo que Iridium le escribe a un frente se vea como suyo, no como tuyo (T-360)
- [x] Pedir la carpeta y el motor para una sola orden, y que un encargo devuelto conserve su lugar (T-355, PA-I29, D-432)
- [x] Que la papelera llena no frene los encargos, y que se avise (T-382, D-439; desde D-459 además se vacía sola, T-407 del frente Frentes)
- [x] Pedir el informe de avance con un botón, con lo que pasó desde el último y registrado (T-389, D-441)
- [x] Que el chat y la mascota digan que esperan un programa que corre (T-391, R-244, R-245, D-445)
- [x] Que una corrida de pruebas colgada se corte sola y avise (T-408, D-462, mediano, sola)
- [x] Que entregar una carpeta sume archivos y no la reemplace, y poder armar algo directo en el proyecto (T-387, D-464, mediano, sola)
- [x] Que al juntar una copia no se dupliquen las listas (T-385)
- [x] Que en las pestañas del chat se vea siempre si trabaja o espera, aunque haya algo sin leer (T-399, chico, sola)
- [x] Que el control avise de un paréntesis dentro de otro en un paso de la ruta (T-398, chico, sola)
- [ ] Que al volver a un chat quede donde estabas leyendo, aunque haya avisos desplegados (T-393, chico, sola)
- [ ] Que la prueba del programa del chat no falle a veces, y ver si tapa lo último (T-409, chico, sola)
- [x] Que arme la lista de lo que podría repartir y por qué no lo demás, sin lanzar nada todavía (T-339, PA-I21, D-448)
- [ ] Que reparta solo de esa lista, con el horario, el uso y los frenos del avance solo (T-339, PA-I21, mediano, sola)
- [-] Ver en Iridium esa lista y por qué no avanza lo demás (T-339, PA-I21, Q-591: se pregunta en el chat, D-458)
- [x] El ícono de espera de las pestañas del chat, el mismo que en las de los proyectos (T-394, R-246, chico, sola)
- [x] Que las pestañas digan qué quedó de fondo, y la del proyecto también si es de un frente (T-395, D-449, chico, sola)
- [x] Que un encargo que solo espera un programa no lleve la ruedita verde al abrir su frente (T-396, chico, sola)
- [x] Que la pestaña del proyecto diga «Esperando» también si una IA solo espera su turno (T-404, chico, sola)
- [x] Avisar cuando un juntado queda frenado (T-436, D-473, mediano, sola)
- [x] Que el Director le escriba a un frente, cierre uno ya junto y ordene la fila (T-463, mediano, sola)
- [x] Que Iridium avise al Director cuando un encargo se estanca, y un límite de vueltas (T-463, D-487, mediano, sola)
- [x] La cola del Director: empezar ya, detenerla, condiciones y un tope de encargos a medias (T-441, D-478, grande, sola)
- [x] Ordenar la fila y «Empezar ya» desde Frentes › Ahora (T-441, D-477, E-213, mediano, sola)
- [ ] Que cerrar un encargo no se cuelgue con miles de archivos que git ignora (T-496, chico, sola)
- [ ] Que ordenar la fila no le quite el lugar a otro proyecto (T-482, chico, sola)
- [ ] Que el nombre de un paso se lea entero también en «Mientras no estabas» y en la lista para repartir (T-414, chico, sola)
- [ ] Que al juntar dos PC no queden listas duplicadas (T-413, chico, sola)
- [ ] Que al recargarse la ventana se vea enseguida qué IA trabaja o espera (T-397, chico, sola)
- [ ] Medir si tu PC aguanta dos proyectos chicos de Unreal a la vez (T-357, chico, sola)
- [ ] Dejar dos motores livianos juntos (T-357, mediano, depende; si la medición dice que tu PC los aguanta)
- [ ] Las notas de un frente a otro y pausar un frente (T-339, PA-I23, mediano, sola)
- [ ] Ver en el celular qué trabaja y qué espera, y frenar todo (T-339, PA-I24, mediano, sola)
- [ ] Hablarle a un frente y pausarlo desde el celular (T-339, PA-I24, mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | A la vez, Reserva, Toca | D-226 | sí |
| `decisiones.md` › D-021 | Varias conversaciones en un mismo proyecto, una por frente (parte 3) | D-224 | sí (2026-12-03, PA-I6) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PA-I1 | El motor con varios pasos a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155) | hecho |
| PA-I2 | La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155) | hecho (Q-354) |
| PA-I3 | Cada frente dice qué toca y Frentes muestra qué puede ir a la vez (T-158) | hecho (Q-354) |
| PA-I4 | `iridium-numero` para todas las sesiones y las ideas de Iridium; «En una copia en paralelo» en el framework; el control de lo repetido (T-157) | hecho |
| PA-I5 | Trabajar en paralelo, las copias, el selector, juntar y terminar (T-157) | hecho |
| PA-I6 | El chat del proyecto al día, el avance solo y Novedades con las copias; la calidad de la parte 3 (T-157) | hecho (la prueba, Q-387) |
| PA-I7 | El avance solo se pone al día con el framework (T-188) | hecho |
| PA-I8 | El motor del avance solo en paralelo: dónde va cada paso, abrir y cerrar la copia, el interruptor (T-189) | hecho |
| PA-I9 | Lo que se ve del avance solo en paralelo: la tarjeta, el selector, el aviso y Frenar (T-189) | hecho (sin prueba a mano, Q-405; se mira con el uso) |
| PA-I10 | El enjambre: **Enjambre**, su tope y la pasada de las ideas (T-197, D-284, D-286; el cartel y lo ya revisado, D-289) | hecho (probado en Q-423) |
| PA-I11 | El cartel del enjambre con lo que tomaría y por qué no; no espera la actualización; se entera enseguida cuando una termina (D-329) | hecho (probada en Q-479, todo bien) |
| PA-I12 | La ruta de los hitos y los frentes antes de operación: el framework, el Mapa, el avance solo, la revisión y el control (T-165, D-330) | hecho (probada en Q-480, todo bien) |
| PA-I13 | La cola y los turnos por dentro (T-339, D-414) | hecho |
| PA-I14 | Los archivos pesados: la copia de antes, traer y entregar (T-339, D-414) | hecho |
| PA-I15 | Los programas: lanzarlos, seguirlos y encontrar un motor ajeno (T-339, D-414) | hecho |
| PA-I16 | Los encargos andando: las herramientas, la carpeta ocupada y el interruptor (T-339, D-414) | hecho |
| PA-I17 | La prueba entera, en un proyecto de prueba (T-339; en el juego, Q-579) | hecho |
| PA-I18 | Compartir código no frena; el interruptor espera y cambia solo (T-339, D-415) | hecho |
| PA-I19 | El chat del proyecto se despierta solo (T-339, D-416) | hecho (probado en Q-580, todo bien) |
| PA-I20 | Seguir en su conversación, resumirla o abrir una nueva (T-339) | hecho |
| PA-I21 | La lista de lo que se podría repartir y por qué no lo demás (T-339, D-448); repartir de ella, después | en curso |
| PA-I22 | Ver en Frentes qué trabaja y qué espera, y Frenar todo (T-339, T-353) | hecho |
| PA-I25 | Las pestañas del chat, una por frente (T-354, D-420) | hecho |
| PA-I26 | La conversación de un frente, entre una parte y otra de su encargo (T-339, D-421) | hecho |
| PA-I27 | Con la caché vencida, un frente sigue siempre en otra (T-339, D-422) | hecho |
| PA-I28 | La entrega de un encargo con partes fijas, y su guía corta (T-365, T-366, D-423) | hecho |
| PA-I29 | La carpeta y el motor para una sola orden, y el lugar del devuelto (T-355, D-432) | hecho |

## Log de iteraciones
### T-441, la pantalla — La cola desde Frentes › Ahora (2027-01-01, E-213)
Los criterios, en «Criterios de E-213». Cómo anda, en `encargos.md` › T-441.
- **Hecho:** las filas con todos en su lugar (los de otro proyecto, la corrida del chat y las pruebas completas de Iridium), mover, «Empezar ya», «Pasar a la cola», soltar lo detenido, la medida que espera y la IA de un frente abierto a mano.
- **El evaluador** (`evidencia/E-213.md`): 7 de 11 en la primera vuelta. En la segunda miró seis, y fallaron el orden de la fila con uno detenido o que espera el motor, y la IA de un encargo recién cerrado, que salía como abierta a mano. Los dos están corregidos con su prueba y nadie los volvió a mirar.
- **Queda:** al ordenar, uno de otro proyecto puede perder un lugar en la fila del motor (T-482). La pantalla lo muestra como es.
- **Para T-472:** un renglón «Estás probando» entra en Turnos como quien tiene el turno (`TurnoVisto`, con su `quien`).
### T-463, segunda parte — Que nada se estanque sin aviso (2027-01-01, E-207, D-487)
Los criterios, en «Criterios de T-463». Cómo anda, en `encargos.md` › T-463.
- **Hecho:** el despertar por espera y por corridas con error, el límite con su plazo de 10 minutos, la acción `seguir` de `encargo` y la corrida del chat sobre una foto de git. La guía del Director suma «La tercera corrida te espera» y «Una corrida tuya».
- **El evaluador** (`evidencia/T-463.md`): 12 de 12 en la primera vuelta. Vio que con la cola detenida por el Director su corrida corre igual: es a propósito y ahora lo dicen la herramienta y la guía.
- **Verificado, ya junto con lo último de `dev`:** los tipos, el lint, 204 pruebas de encargos y la tanda entera de `pa16-encargos` (77 de 77). En la primera tanda, con la PC cargada, habían fallado 6: dos pedían cambios en las propias pruebas y las otras cuatro pasaron sin tocarlas.
- **Para T-440:** Frentes › Ahora no muestra la corrida del chat mientras espera; corriendo, sí.
### T-441 — La cola que dirige el Director (2027-01-01, E-189, D-485)
Los criterios, en «Criterios de T-441». Cómo anda, en `encargos.md` › T-441.
- **Hecho:** la herramienta `cola`, la acción `empezar` y las condiciones de `encargo`, el tope, «en la fila» con su lugar, el registro por día y la entrada de la lista de repartir. La guía del Director suma «La cola».
- **Ordenar la fila** es de T-463 y quedó igual.
- **Para T-440:** `comoEsta` y `lugarEnLaFila` dicen el estado y el lugar. Frentes › Ahora todavía no muestra el orden que puso el Director, lo detenido ni las condiciones.
- **El evaluador** (`evidencia/T-441.md`): 13 de 13 en la primera vuelta. Vio que una condición para otro año se leía sin el año: corregido, con su prueba. También, que un proyecto con el avance solo apagado de antes no deja llenar la cola desde la lista; dice por qué, y se decide en PA-I21 (Próximo paso).
- **Verificado:** los tipos, el lint y, con la app abierta, `t441-cola`, `t429` y las demás de encargos (26; `t429` falló una vez y, con la app armada de nuevo sobre lo junto, pasa). La suite entera: 4253 pasan y 3 fallaron. La de T-463 esperaba un texto cambiado a propósito y está corregida; la de E-185 falló por tiempo y sola pasa; la de T-184 en `app-conversacion` falla también en `dev` sin estos cambios. Sin probar: una versión que falla al ponerse y «en la fila» para el motor con la app abierta.
### T-436 — Avisar cuando un juntado queda frenado (2026-12-31, E-185, D-473)
Los criterios, en «Criterios de T-436».
- **Hecho:** el freno se anota en la copia (`freno` en `copias.json`) la primera vez que no se puede juntar, con encargo o sin él, y se va al juntarse, al resolverse o si el encargo deja de pedir la carpeta. Qué lo frena se mira con `queFrena` (`infra/copias.ts`), aparte de `juntar`, para no cruzarse con E-181. Las palabras y los grupos están en `core/frenos.ts`; cuándo se avisa, en `recordarFrenos` (`app/encargos.ts`), que corre también en los proyectos sin encargos.
- **Lo que solo se sabe probando** (git que falla) se vuelve a probar antes de avisar, por si ya se arregló.
- **Pruebas:** las de E-185 en `tests/pa16-encargos.test.ts`, con reloj falso, y `tests/e2e/e185-juntado-frenado.spec.ts` con la app abierta. En la tanda completa fallaron 9 de 4132 por la carga de la PC; esos 8 archivos, corridos aparte, pasaron enteros.
- **El evaluador** (`evidencia/T-436.md`): 8 de 8 en la primera vuelta. Iridium se cerró a mitad y se lo retomó; el gasto no cuenta los minutos de antes del corte. Vio que el panel de un frente sin encargo no dice qué lo frena (T-456, idea).

### T-404 — La pestaña del proyecto dice si espera turno (2026-12-31, E-171)
Los criterios, los del encargo:
- Si lo único que espera una IA de un proyecto es la carpeta que tiene el chat del proyecto, la pestaña del proyecto (arriba), su tarjeta de Inicio y la barra de abajo dicen que espera, aunque el proyecto tenga preguntas sin responder y un turno terminado sin ver.
- Lo mismo si lo que espera son las pruebas que tiene otro proyecto.
- Qué espera se dice con las mismas palabras que en su pestaña del chat (al pasar el mouse o en la lista de la barra).
- Cuando el turno llega, los tres dejan de decirlo solos.
- Si otra IA del proyecto trabaja, la pestaña del proyecto dice «Trabajando», no «Esperando».
- Un encargo en la cola que todavía no empezó no hace que el proyecto diga «Esperando».

- **Hecho:** los números de cada proyecto que ya recibía la ventana (`resumir`, en `core/ahora.ts`) traen también qué frentes esperan un turno y con qué palabras; la cuenta común (`conEsperas`, en `compartido/avanzando.ts`) los suma a los programas y a lo de fondo. La que escribe, espera un programa o dejó algo de fondo se cuenta una sola vez. El pie de la tarjeta no repite al que ya dice «Esperando».
- **El chat del proyecto no entra:** no se queda esperando un turno; si está ocupado, se le contesta que no.
- **El evaluador** (`evidencia/T-404.md`): 6 de 6 en la primera vuelta.
- **Para quien escriba una prueba con turnos:** un frente de mentira que termina dos veces sin pedir ni cerrar nada se frena, y después ya no puede pedir: el turno se pide apenas tiene su copia.
- **Verificado:** con la app abierta, 16 de las 17 de `t391-espera-programa`, `pa25-pestanas`, `t373-trabajando` y `pa22-ahora`, con los dos casos nuevos. La otra es la de T-409: acá falló las 3 veces, siempre por encontrar dos veces «Listo: dejé el estado al día.», antes de pedir ningún turno. Los tipos, el lint y la suite entera (4091 pruebas); una falló por tiempo con la PC cargada (`app-conversacion`, T-184) y pasó al repetir su archivo solo.

### T-399 — Trabajar y esperar, siempre a la vista en las pestañas (2026-12-30, E-152)
Los criterios, los del encargo, escritos antes de construir:
- Una pestaña del chat cuya IA trabaja lleva la ruedita verde aunque tenga algo sin leer.
- Una que espera algo (un programa, un turno o lo que dejó de fondo) lleva la ruedita gris aunque tenga algo sin leer, no el puntito.
- El puntito queda solo para la que ya no trabaja ni espera y tiene algo sin leer. La leída y quieta no lleva ninguna marca.
- Si además hay algo sin leer, la que trabaja o espera lo dice al pasar el mouse y al lector de pantalla, junto con qué hace. Una vez abierta, ya no lo dice.
- Al terminar lo que esperaba una pestaña con algo sin leer que no se está mirando, aparece el puntito solo.
- Una que espera y tiene algo sin leer no se pierde: no muestra la × ni se va con «Cerrar las leídas».
- La pestaña de un proyecto, arriba, dice «Esperando» si una de sus IA espera algo, aunque haya terminado un turno sin ver o tenga preguntas.

- **Hecho:** la marca de una pestaña (`marcaDe`, en `compartido/pestanas-chat.ts`) mira primero si trabaja, después si espera y al final si falta leerla. La que espera con algo sin leer no muestra la × ni se va con «Cerrar las leídas». Lo que abres mientras su IA trabaja queda leído también al salir.
- **Las pestañas de los proyectos** no tenían el problema: «Esperando» ya iba antes que las preguntas y «Terminada». Solo suma su prueba.
- **El evaluador** (`evidencia/T-399.md`): 5 de 7 y, después de un arreglo, 6 de 7. Lo que falla ya pasaba antes y quedó en T-404: la pestaña del proyecto no cuenta al que solo espera un turno, porque la cuenta común no suma los turnos.
- **Para quien escriba una prueba con algo de fondo:** el `estado.md` de muestra lleva su fecha; sin ella el control le pide a la IA de mentira que lo corrija, y eso corta lo que había dejado de fondo.
- **Verificado:** con la app abierta, las 13 de `t391-espera-programa`, `t395-de-fondo` y `pa25-pestanas`. Con el último arreglo, los tipos, el lint y la suite entera (3886 pruebas); la de los 300 proyectos falló por tiempo con la PC cargada y pasó al repetirla sola.

### T-398 — El paréntesis que borra las marcas de un paso (2026-12-31, E-153)
Los criterios, los del encargo, escritos antes de construir:
- Un paso por hacer con un paréntesis dentro del de las marcas, «Paso (chico, depende; después de T-7 (el plano) y T-8)», sale marcado por el control de formatos una sola vez, con su archivo, su línea y cómo escribirlo bien. Escrito como dice el aviso, ya no se marca y el paso recupera sus marcas.
- Un paréntesis en el texto del paso, fuera del de las marcas, no se marca. Un paso ya hecho o descartado, tampoco.
- El control corrido sobre las rutas de este repo no trae avisos de más.
- En Frentes, el nombre de un paso que nombra otros trabajos en lo que espera se lee entero: ni «Paso 1 (después de y)» ni palabras sueltas.
- El avance solo toma los mismos pasos que antes.

- **Hecho:** `marcasPerdidas` (`core/ruta.ts`) encuentra las marcas que se pierden y arma la forma correcta; la usa el control. Leerlas igual queda descartado: cambiaría lo que toma el avance solo.
- **Dos nombres por paso:** `entero` es el que muestra Frentes; `texto`, sin ningún código, queda como estaba porque el avance solo reconoce los pasos por él.
- **El evaluador** (`evidencia/T-398.md`): 4 de 5 en la primera vuelta. Un nombre con códigos fuera del `depende`, «Pintar cuando esté T-8», seguía cortado; ahora solo se sacan los códigos sueltos. En la segunda, 4 de 5: queda cortada una sola forma, que el formato no usa, con los códigos solos en un paréntesis en medio del nombre: «Pintar después de (T-7 y T-8) (chico, sola)».
- **Probado y no anduvo:** reconocer las frases que esperan algo para conservar sus códigos. Siempre queda una forma sin cubrir.
- **Verificado:** los tipos, el lint y la suite entera con el código final (4070 pasan, 3 salteadas). El control sobre este repo da 0 avisos.

### T-396 — La ruedita verde de un encargo que espera (2026-12-30, E-129)
Los criterios, los del encargo, escritos antes de construir:
- En Frentes, al abrir un frente cuyo encargo solo espera que termine un programa lanzado con `correr`, su parte («Prepararlo en su copia» u otra) lleva el reloj gris y no hay ninguna ruedita verde.
- Al terminar el programa y seguir su IA, la ruedita verde vuelve sola a esa parte.
- Con la IA escribiendo, también si su programa corre a la vez, la parte lleva la ruedita verde.
- Un encargo que espera un turno (la carpeta, el motor, las pruebas) lleva el reloj gris en su parte y ninguna ruedita verde.
- Con algo que la IA dejó de fondo, la parte lleva el reloj gris, igual que antes.

- **Reproducido primero:** con el código de antes, las dos pruebas con la app abierta (`t391-espera-programa`) fallan en la parte del que espera su programa; con el arreglo pasan. El que espera un turno ya llevaba el reloj: solo suma su prueba.
- **Hecho:** la cuenta común (`ahoraConEsperas`, en `compartido/avanzando.ts`) pone en espera la parte de todo encargo quieto, por un programa o por lo de fondo. Los textos no cambian.
- **El evaluador** (`evidencia/T-396.md`): 5 de 5 en una vuelta. Vio aparte que, entre un turno de la IA y el siguiente, la parte muestra el reloj menos de medio segundo («sigue en un momento»); no se comprobó si ya pasaba antes.
- **Verificado:** los tipos, el lint y la suite entera (3859 pasan, 3 salteadas; 6 fallaron por tiempo con la PC cargada, en 5 archivos, y esos 5 repetidos aparte pasan enteros). Con la app abierta, las 11 de `t391-espera-programa`, `t395-de-fondo` y `pa22-ahora`.

### Los motivos de la lista, comprobados (2026-12-30, T-339, E-124)
Los criterios, escritos antes de tocar nada. Todo en proyectos de prueba, con la lista (`frentes_ver` y `repartir`) y el control de formatos sobre los mismos documentos:
1. Un paso `depende` que espera dos o tres cosas, con solo algunas hechas o llegadas, nunca sale como que ya no espera nada; la lista dice cuáles ya están.
2. Uno que espera una iteración ya hecha en otro frente dice que ya no espera nada. Una iteración con una parte hecha y otra por hacer no está hecha.
3. Uno que dice lo que espera antes de la marca `depende` lo dice en la lista, y no lo pierde aunque después de la marca diga otra cosa.
4. Con variantes (un trabajo descartado, un hito al que se llegó o que terminó, texto sin códigos, texto y código mezclados, una pregunta abierta o ya procesada), ningún motivo de la lista es falso, y se entiende sin saber de programación.
5. El control avisa que se saque el `depende` solo cuando no queda nada por esperar, y siempre que la lista dice que ya no espera nada: los dos dicen lo mismo de cada paso.
6. Pedir la lista sigue sin abrir ninguna IA, ninguna copia ni ningún encargo.

- **Hecho:** la lista y el control deciden con la misma regla, `mirarEspera` (`core/ruta.ts`; D-453; la explica `director-tecnico.md` › PA-I21). La lista tiene un motivo nuevo para lo que Iridium no puede comprobar: «puede que todavía espere algo». El framework (`formatos/ruta.md`, `control.md`) dice lo mismo que el control.
- **El evaluador** (`evidencia/E-124.md`): 1 de 6 en la primera vuelta y 2 de 6 en la segunda, con 229 pasos. La lista y el control coincidieron siempre. Lo que falló en la segunda son frases poco comunes o lo que se espera dicho en el nombre del paso, fuera del formato.
- **Corregido después de la segunda vuelta,** sin que el evaluador lo volviera a mirar: lo que informó como falso, cada caso con su prueba en `e124-motivos`.
- **Probado y no anduvo:** sumar palabras conocidas para entender cada frase. Siempre queda una que falta, y una de más suelta un paso que todavía espera. Por eso existe el motivo de la duda.
- **Queda anotado:** un paréntesis dentro de otro le borra las marcas a un paso (T-398).
- **Verificado:** los tipos, el lint, `pa21-lista` con la app abierta y la suite entera (3863 pasan; una falló por tiempo con la PC cargada y sola pasa, 3 de 3). Con el código de antes, las pruebas nuevas de la primera entrega fallaban todas.

### PA-I21, primera parte — La lista de lo que podría repartir (2026-12-29, T-339, E-101)
Los criterios, escritos antes de construir. Todo en proyectos de prueba:
1. En un proyecto por encargos sin ninguno abierto, lo primero de la lista es lo mismo que elige el avance solo, y sin eso, lo segundo también. Los comentarios de la Revisión, que el avance solo no mira, van después de las respuestas.
2. Cada cosa dice qué es, su frente si lo tiene, su tamaño y de dónde sale.
3. Lo que queda afuera dice un motivo verdadero, en palabras que se entienden sin saber de programación: espera una Q-n, depende de otro paso, su frente está en pausa, ya tiene un encargo, choca con lo que trabaja, falló dos veces, el horario, el uso que se deja libre.
4. Una respuesta sin procesar y un comentario abierto aparecen en la lista, y salen al procesarse.
5. Pedir la lista llena no abre ninguna IA, ninguna copia ni ningún encargo.
6. En un proyecto que no trabaja por encargos no hay lista, y el avance solo toma lo mismo que antes.
7. La IA del proyecto puede pedir la lista, y se le dice que es para contarla: de ahí no se reparte nada todavía.

- **Hecho:** el chat de un proyecto por encargos pide la lista con `frentes_ver` y `repartir`. Sale de la misma cuenta que el avance solo, y lo que saben los encargos se suma en `core/repartir.ts` (D-448). Dónde se vería queda propuesto en `director-tecnico.md`, sin dibujar.
- **El evaluador** (`evidencia/E-101.md`): 6 de 7 en sus dos vueltas. El que falla es el de los motivos. En la primera, un paso que depende de algo no decía de qué ni que ya había pasado, y un frente sin `Toca:` decía chocar con lo que trabajaba, sin nadie trabajando. En la segunda eso andaba, y encontró otros casos de pasos que dependen: esperar dos cosas con una hecha, esperar algo de otro frente y decirlo antes de la marca.
- **Corregido después de la segunda vuelta,** sin que el evaluador lo volviera a mirar: esos tres casos, cada uno con su prueba automática, y el ajuste incompleto de `pa21-lista`, que dejaba el avance solo apagado.
- **Falló una vez y repetida pasa:** el borde de la columna de los frentes que se arrastra (R-162), con la app abierta; sola, 3 de 3.
- **Verificado:** los tipos, el lint y la suite entera (3431 pasan, 3 salteadas). Con la app abierta, `pa21-lista` y las 3 de `fs2-avance`; `pa16-encargos` y `pa10-enjambre`, antes de lo corregido por el evaluador. Con una IA de verdad no se probó.

### T-395 — Las pestañas dicen qué quedó de fondo (2026-12-30, E-107)
Los criterios, los del encargo, escritos antes de construir:
- Un frente deja algo de fondo y termina su turno: su pestaña del chat, al pasar el mouse y en el lector de pantalla, dice qué espera, con las palabras del chat («lo que dejó de fondo · Pruebas con la app abierta»).
- En ese momento, la pestaña del proyecto (arriba), su tarjeta de Inicio, la lista de la barra de abajo y Frentes dicen «Esperando»; ninguno dice «Terminada» ni «Trabajando».
- Lo mismo cuando lo deja el Director: su pestaña del chat, la del proyecto, la tarjeta y la barra de abajo.
- Con otra IA del mismo proyecto escribiendo a la vez, la pestaña del proyecto y la tarjeta dicen «Trabajando».
- El aviso de «terminó» no sale mientras espera; sale cuando termina de verdad.
- Al terminar lo de fondo, la espera se va sola de todos esos lugares.
- Con un programa lanzado con `correr` y con un turno, todo dice lo mismo que antes.

- **Reproducido primero:** las tres pruebas nuevas con la app abierta (`t395-de-fondo`) fallan con el código de antes y pasan con el arreglo.
- **Hecho (D-449):** lo que una IA dejó de fondo se cuenta en un solo lugar, `compartido/avanzando.ts`, y de ahí lo toman la pestaña del chat, la del proyecto, la tarjeta, la barra de abajo y Frentes. «Ahora» se arma con las fichas que la ventana ya tiene al día, sin cambiar el proceso principal. El aviso de «terminó» ya esperaba: quedó con su prueba.
- **Límites:** Frentes muestra a los frentes, no al Director: lo que él espera se ve en su pestaña, la tarjeta y la barra de abajo, igual que con un programa. Con algo sin leer, la pestaña del chat muestra el punto y dice «sin leer, y espera…».
- **El evaluador, primera vuelta** (`evidencia/T-395.md`): 5 de 7. Al abrir un frente, la parte de su encargo seguía con la ruedita verde: corregido, con su prueba. Con un programa pasa igual y no era de este encargo: queda en T-396.
- **Segunda vuelta:** la ruedita ya no está. El criterio de Frentes sigue sin tildar por un solo punto, el primero de los que quedan a propósito.
- **Queda así a propósito:** sin encargos, la fila de un frente lleva solo el reloj y lo dice al pasar el mouse, como con un programa. Y si el Director termina mientras un frente espera, sale «terminó»: él sí terminó, y como un frente no tiene aviso propio, callarlo lo perdería.
- **Para quien escriba una prueba parecida:** el proyecto de prueba tiene que pasar el control de formatos. Si no, Iridium le devuelve el error a la IA de mentira y ese mensaje corta lo de fondo.
- **Verificado, sobre el código unido con el proyecto:** los tipos, el lint y la suite entera (3439 pasan, 1 salteada, 3 fallaron). Dos fallaron por tiempo con la PC cargada (`pa16-encargos` y `publicar-tienda`) y repetidas aparte pasan. La tercera sigue fallando y no es de T-395: `e83-biblioteca-guardar` pide menos de 1,5 entradas parecidas por página de la biblioteca; ya daba 1,54 antes de este encargo y con las dos páginas nuevas de juegos da 1,70. Con la app abierta, antes de unir: las 3 de `t395-de-fondo` y 18 vecinas.

### T-394 — El ícono de espera, igual en las pestañas del chat (2026-12-29, E-93)
Los criterios, los del encargo:
- Una pestaña del chat que espera algo lleva el mismo ícono, movimiento y color que la pestaña de su proyecto, arriba, cuando dice «Esperando». Ya no lleva un reloj.
- Con una pestaña que espera y otra que trabaja a la vez, se distinguen a simple vista: la que trabaja va en verde y la que espera, no.
- Con el movimiento reducido de Windows también se distinguen.
- Al pasar el mouse y en el lector de pantalla, la que espera dice qué espera y la que trabaja, «trabajando».

- **Hecho:** la que espera usa el mismo ícono que la que trabaja, sin el verde (`Marca`, en `PestanasChat.tsx`). La maqueta y `ux.md`, al día. La app sigue girando con el movimiento reducido (D-197): las distingue el color.
- **El evaluador** (`evidencia/T-394.md`): 3 de 4. Lo que falla ya pasaba y las palabras no eran de este encargo: con algo de fondo, la pestaña no dice qué. Queda en T-395, con la pestaña del proyecto, que ahí dice «Terminada».
- **Verificado:** los tipos, el lint y la suite entera (3375 pasan, 3 salteadas; 4 fallaron con la PC cargada y, repetidas sin el evaluador a la vez, pasan). Con la app abierta, las 4 de `t391-espera-programa` y las 4 de `pa25-pestanas`; una de las primeras falló al correr de a tres y sola pasa.

### T-391 — El chat dice que espera un programa (2026-12-28, E-88)
Los criterios, los del encargo:
- Una IA lanza un programa largo con `correr` y termina su turno: al final de su chat dice que espera, qué programa y que sigue sola cuando termine. La mascota está despierta, en la consola: ni duerme ni festeja.
- Sin mascota elegida, va el ícono de siempre de esa línea.
- Pasa igual en el chat del proyecto y en el de un frente, y al salir del proyecto y volver.
- El programa de un frente no aparece en el chat del proyecto como suyo, ni al revés.
- Si el programa todavía no arrancó porque espera las pruebas, el motor o la carpeta, el chat del frente dice qué espera y quién lo tiene.
- La pestaña del proyecto, las pestañas del chat, la tarjeta de Inicio y la lista de la barra de abajo dicen que espera, y ninguna dice «Trabajando» ni «Avanzando sola».
- Al terminar el programa, la línea se va sola y la IA sigue.
- Sin nada corriendo, la mascota festeja y se duerme como antes, y «Esperando lo que dejó de fondo» sigue igual.

- **Reproducido primero:** las tres pruebas nuevas (`t391-espera-programa`) fallan con el código de antes y pasan con el arreglo.
- **Hecho:** el chat lee los programas que corren y lo que espera cada encargo (`useEspera`, en `Conversacion.tsx`); las palabras, en `compartido/avanzando.ts`. Dice «Sigue sola» solo si va a seguir. Frentes, que no estaba en el encargo, también dice «Esperando», para no contradecir a los demás. El aviso de «terminó» espera a que termine de verdad.
- **El evaluador, primera vuelta** (`evidencia/T-391.md`): al volver al chat del proyecto, lo último quedaba tapado en parte. Pasaba desde antes: la franja de «Pedir informe» llega después y achica el chat. Corregido, con su prueba.
- **Segunda vuelta:** los 8 criterios andan. Sumó un control aparte, volver a donde se estaba leyendo, que falló una vez con los avisos desplegados: queda en T-393.
- **Verificado:** los tipos, el lint y la suite entera sobre el código final (3379 pruebas, 3 salteadas), y 40 pruebas con la app abierta. Dos de varias IA a la vez (`pa9-avance-se-ve` y `t373-trabajando`) fallan con la PC cargada y solas pasan.
- **Límites:** con otra IA del proyecto escribiendo, la pestaña y la tarjeta dicen «Trabajando» y la espera se ve al pasar el mouse. El chat del proyecto no queda esperando un turno: si no se lo dan en el momento, la IA lo cuenta y termina.

### T-389 — El informe de avance desde el último (2026-12-28, E-80)
Los criterios:
- Dos informes seguidos: el segundo trae solo lo posterior al primero, sin repetir ni perder nada.
- Algo que termina mientras se escribe el informe sale en el siguiente.
- Una respuesta detenida o con error no mueve la marca.
- Un encargo terminado, uno frenado y uno cancelado aparecen en la lista, igual que un paso del avance solo.
- Pedirlo escribiendo da la misma lista y queda registrado.
- El primer informe y un proyecto sin nada nuevo se entienden.
- La marca sigue tras cerrar y abrir Iridium y es de cada proyecto.
- Un informe anterior se puede volver a ver.
- El botón dice desde cuándo es el último y si hay algo nuevo, deja el pedido citado sin enviar y no está en las pestañas de los frentes.

- **Hecho:** la lista y la marca, en `core/informe.ts`; cada proyecto guarda sus últimos 30 informes en `informes.json`. La marca avanza hasta cuando se juntó la lista y solo si la respuesta terminó bien. La herramienta del conector, `informe_avance`, solo responde si el usuario escribió en ese turno, y con el informe ya anotado no arranca otro mientras la IA corrige lo del control.
- **El evaluador** (`evidencia/T-389.md`): los nueve criterios andan. Vio un «Díselo.» para la IA en la lista que lee el usuario; corregido después de su mirada, con su prueba en la app abierta.
- **Sin comprobar:** que la IA de verdad use la herramienta sola al leer «qué hay de nuevo», y cómo cuenta la lista; se probó con el motor falso.

### T-382 — Que la papelera llena no frene los encargos (2026-12-27, E-63)
Los criterios, del encargo (los dos últimos se miran con las pruebas, no en la app):
- Con un encargo frenado porque su copia de antes no entra en la papelera, Frentes › Ahora lo dice en «Te necesita» y en la fila del encargo.
- Ahí mismo dice qué puede hacer: qué carpeta borrar, qué pasa si la borra, qué pasa si no hace nada, y un botón abre la papelera.
- Se entiende qué pasa y qué hacer sin saber nada de cómo funciona Iridium por dentro.
- En Inicio, la tarjeta del proyecto avisa que un encargo te necesita.
- `frentes_ver` le dice lo mismo a la IA del proyecto.
- Mientras está frenado no entró nada al proyecto ni se borró nada de la papelera; al borrar la carpeta que dice, el encargo sigue solo y su copia de antes está entera.
- Lo igual ocupa una sola vez, cada copia se recupera entera aunque otra se borre, y una papelera llena de repetidas se destraba sola.
- El aviso de Windows sale una vez por freno y el registro no repite la línea en cada intento.

- **Hecho:** lo repetido, en `infra/repetidos.ts`; el lugar, en `core/papelera.ts` e `infra/papelera.ts`; el freno queda en el pedido del encargo (`pide.papelera`), así se recuerda al reabrir.
- **Medido** con 100 copias inventadas (15 mil archivos, 1 GB): juntar todo la primera vez, 48 segundos; cada intento después, menos de medio segundo.
- **El evaluador, primera vuelta** (`evidencia/T-382.md`): con dos encargos frenados decía de borrar lo que alcanzaba para uno, seguía pidiendo una carpeta ya borrada y el texto pedía saber qué es git. Corregido: pide de una vez lo de todos, sigue al instante al borrar y lo explica en palabras claras.
- **Segunda vuelta:** andan los 8 criterios. Avisó que la prueba «papelera llena» de `pa16-encargos` vencía sus esperas con la PC cargada: ahora son más largas.

### PA-I29 — La carpeta y el motor para una sola orden (2026-12-27, T-355, avance solo)
Los criterios:
- Un frente pide correr algo en la carpeta del proyecto con una sola llamada (`correr` con `carpeta: true`): Iridium junta su copia, corre la orden ahí y suelta la carpeta y el motor al terminar, aunque su IA esté quieta.
- La carpeta y el motor se dan juntos: si uno está ocupado, no se queda esperando con el otro en la mano.
- Al terminar, el frente recibe cómo salió y que la carpeta ya está suelta; lo que cambió en el proyecto está en su copia.
- Si la orden dejó algo sin guardar en git, la carpeta no se suelta sola: queda suya y se le dice qué archivos son.
- Una carpeta nunca queda sin salida: si la orden no se pudo lanzar, si detienes el frente o si se cierra Iridium en el medio, también se suelta o queda con dueño.
- Al que se le devuelve la carpeta para que arregle algo, al pedirla otra vez va en el lugar que tenía. Mientras arregla, los demás pasan.
- Lo que ya andaba sigue igual: pedir la carpeta con `turno`, correr en su copia y probar todo junto antes de entrar (D-415).

- **Hecho:** `correr` con `carpeta: true` y el lugar del devuelto, en `core/encargos.ts` y `app/encargos.ts` (`director-tecnico.md` › PA-I29).
- **El evaluador, dos vueltas** (`evidencia/PA-I29.md`): en la primera, si la orden tardaba más de lo que espera la herramienta, el aviso no decía cómo salió ni si la carpeta quedó suelta. Arreglado y vuelto a mirar: los 7 criterios andan.
- **Con IA de verdad, dos veces** (Haiku, tres frentes): en la primera, un frente guardó en su copia algo que había que guardar en el proyecto y se trabó; el aviso ahora dice dónde. En la segunda los tres terminaron sin trabarse. Uno de los tres usó la forma nueva: la carpeta se soltó sola cuando el motor rechazó el modelo, y la conservó para guardar el importado cuando lo aceptó. Los otros dos la pidieron como antes. La comprobación «nadie escribió sin su turno» salió mal por la herramienta de prueba, que mira el turno cada segundo y no vio uno muy corto; se corrigió y no se volvió a correr entera.
- **Verificado:** la suite entera (3092 pruebas, 1 salteada), 18 con la app abierta, los tipos y el lint.
- **Sin probar:** con Codex y en un juego de verdad, así que no se sabe cuánta espera ahorra.
- **Límites:** una orden que cambia archivos de git no suelta la carpeta hasta que la IA los guarda. Frentes dice que la carpeta de un frente detenido «queda libre» al terminar su orden, y no será así si dejó algo sin guardar; ahí el texto cambia solo.

### T-358 — La noche avanza en todos los proyectos (2026-12-26, D-425, D-426)
- **Hecho:** quién cuenta como IA tuya (`app/avance.ts` › `porEncargos`), la espera con límite (`core/avance.ts` › `esperarVersion`) y por qué no toma nada (`estado()`, que ven Ajustes y el cartel del Enjambre). El reloj de cada chat, con lo suyo (`app/conversacion.ts` › `lista`), y las pestañas que esperan, con ×.
- **Verificado:** las pruebas de reglas (3065 pasan, 1 salteada), los tipos y el armado. De pantalla se corrieron las de lo que cambió, no la suite entera: pasan; la del borde de la columna de los frentes (`pa10-enjambre`) falló una vez corriendo junto a las demás y sola pasó dos de dos. El evaluador aparte (`evidencia/T-358.md`) dio por buenos 9 de 10 criterios; lo que faltaba del cuarto (decir la noche en que no había nada para tomar) se arregló después, con su prueba, sin que lo volviera a mirar.

### T-360 — Lo que Iridium le escribe a un frente (2026-12-27, avance solo)
Los criterios:
- El encargo se ve como una línea gris de Iridium con su título, no como un mensaje tuyo.
- La línea se despliega, con el mouse y con el teclado, para leer el mensaje entero con su formato.
- Los avisos que vienen después también son líneas de Iridium que dicen qué pasó, y se despliegan.
- Lo que escribes tú se sigue viendo como tuyo.
- Al reabrir la app, y en un frente terminado, se ve igual.
- La conversación se titula «Encargo E-n: …», sin el resto del texto.
- La respuesta de la IA sigue diciendo cuánto trabajó.

- **Hecho:** `leerDeEncargos` (`core/encargos-textos.ts`) saca la línea y el mensaje entero; la conversación los lleva en la entrada `desperto`, con su hora. En «Conversaciones anteriores», la que sigue a otra se llama como la primera.
- **El evaluador, dos vueltas** (`evidencia/T-360.md`): encontró que «ya puede entrar a la carpeta» no se desplegaba y que la lista mostraba texto interno como título. Arregladas y vueltas a mirar. En la segunda vio que la cabecera perdía el título al reabrir la app: arreglado, con su prueba automática, sin otra vuelta del evaluador.
- **Verificado:** los tipos, el lint, la suite entera (3071 pruebas) y 24 con la app abierta.
- **Límites:** en el celular la línea se ve, pero no se despliega. Al reabrir la app no se dice cuánto trabajó la IA en lo de antes, tampoco en respuesta a un mensaje tuyo: ya era así.

### PA-I28 — La entrega ordenada y la guía corta (2026-12-26, T-365, T-366, D-423)
Tus dos ideas del chat, unidas. Los criterios:
- La IA de un encargo no puede cerrarlo si le falta alguna de las partes: Iridium le dice cuáles, todas juntas.
- Tampoco si el informe que nombra no está o está mal escrito, o si nombra una pregunta que no existe.
- Al terminar, el chat del proyecto recibe lo que encargó al lado de lo que quedó, lo que falla según el informe, lo que nadie volvió a mirar y los archivos que cambió de más. Lo vacío no aparece.
- Se le pide comparar antes de contarte.
- Uno que cerró con la versión anterior se sigue viendo con su resumen.
- La IA de un encargo empieza sin cargar el framework entero, y lo que anota pasa el control de Iridium.

- **Hecho:** las partes y lo que recibe el Director, en `core/cierre.ts`; la revisión al cerrar, en `app/encargos.ts`; la guía, en `referencias/encargo.md` del framework (`director-tecnico.md` › PA-I28).
- **El evaluador, dos vueltas** (`evidencia/PA-I28.md`): en la primera encontró dos fallas, arregladas y vueltas a mirar. Una pregunta que no existe pasaba si se nombraba en lo que le toca al Director. Y lo que otro guardaba mientras el encargo tenía la carpeta figuraba como suyo: ahora va en un renglón aparte, «suyos o de otro», porque git no lo distingue.
- **Con IA de verdad** (Haiku, tres frentes a la vez): los tres entregaron con todas sus partes, quedaron juntos en unos ocho minutos y ninguno cargó el framework entero. Los tres dijeron por qué no llevaban evaluador. Un primer intento destapó una falla de antes: un archivo mal nombrado al pedir la carpeta quedaba pegado y el encargo no podía entrar nunca; ahora se rechaza en el momento.
- **Verificado:** los tipos, el lint, la suite entera (3053 pruebas) y 18 con la app abierta.
- **Sin probar:** con Codex; y si el Director, con IA de verdad, compara bien una entrega que no cumple lo encargado: se ve que se le pide, no que lo haga.

### PA-I27 — Con la caché vencida, siempre en otra (2026-12-26, T-339, D-422)
Lo reportaste mirando tu juego. Medido en los registros de Claude: ese día, entre las 19:28 y las 19:45, cinco frentes volvieron después de 3 a 4,5 horas y siguieron en la suya; cada uno volvió a pagar entre 107 y 311 mil tokens. Tres volvían porque terminó un programa y uno porque no se le pudo dar la carpeta, lo que D-421 dejaba igual a propósito; el quinto recibía la carpeta, pero su aviso lo había guardado una versión anterior a PA-I26, sin la marca.
- **Hecho:** la regla, en `core/relevo.ts` › `dondeSigue`; lo que recibe la nueva, en `core/encargos-textos.ts` › `mensajeParaSeguir`.
- **Verificado:** los tipos, el lint, la suite entera y 15 pruebas con la app abierta (encargos, pestañas y despertar), una nueva: al terminar un programa, el frente sigue en otra conversación y su encargo cierra. Sin evaluador aparte: es un arreglo de PA-I26.
- **Sin probar:** con IA de verdad en este caso (cambiar de conversación sí se probó en PA-I26), y con Codex.

### PA-I26 — La conversación de un frente, entre una parte y otra (2026-12-26, T-339)
La misma regla de PA-I20, para un frente. Una parte termina cuando recibe la carpeta del proyecto después de esperarla: lo de su copia ya está guardado y junto. Los criterios:
- Con la conversación liviana, o reciente y no muy pesada, el frente sigue en la misma y no aparece ninguna línea de conversación nueva.
- Pesada y de más de una hora, al recibir la carpeta sigue en una conversación nueva. En su pestaña se ve una línea que lo dice, con el modelo; lo de antes queda arriba.
- Muy pesada y reciente, la resume y después le avisa. Se ve «Conversación resumida» y nunca el comando.
- El aviso de que ya puede entrar se ve como una línea de Iridium, no como un mensaje del usuario.
- La nueva recibe su encargo entero y lo último que se habló.
- Al cerrar y volver a abrir Iridium, la conversación del frente se ve igual.
- El encargo sigue su camino después del cambio: se puede cerrar y queda hecho.
- Si vuelve por otra cosa (terminó un programa, no se le pudo dar la carpeta, se cortó), sigue en la misma aunque cueste más.

- **Hecho:** cuándo terminó una parte, en `core/encargos.ts` (`entrePartes`); el cambio, en `app/conversacion.ts`. El diseño, en `director-tecnico.md` › PA-I26 (D-421). También se lee entera la conversación de un frente ya terminado, no solo lo de después del cambio.
- **El evaluador** (`evidencia/PA-I26.md`): los ocho andan. Notó que los demás mensajes de Iridium a un frente se ven como si los escribiera el usuario; es de antes y queda en T-360.
- **Con IA de verdad** (Haiku, `tools/probar-donde-sigue.ts` con `frente`): tras resumir y tras cambiar, sabe qué le encargaron, qué hizo y qué sigue.
- **Verificado:** los tres typecheck, el lint, la suite entera y 29 pruebas con la app abierta (encargos, pestañas, Ahora, avance solo y conversación).
- **Sin probar:** con Codex de verdad.

### PA-I25 — Las pestañas del chat (2026-12-25, T-354, D-420)
Reemplazan al selector de arriba de la conversación (`ux.md` › PA-23). Los criterios:
- Arriba del chat, el Director va primero y no se cierra; después, una pestaña por frente, solo con su nombre y una marca. Sin ningún frente en paralelo, la fila no se ve.
- La marca dice si trabaja (la ruedita), si falta leerla (el punto) o si espera algo que dejó en marcha (el reloj). Si coinciden, manda la primera de esas.
- Abrirla la da por leída y su marca pasa a ser la ×. Cerrarla no borra nada: vuelve cuando el frente trabaja o termina, o al abrirlo desde Frentes con «Ver en paralelo».
- La que empieza o termina pasa a ser la primera después del Director. Con el mouse encima no se corren.
- Las que no entran bajan a otro renglón, y ninguna se corta ni tapa el chat.
- Un frente que cierra su copia solo, como al terminar un encargo, conserva su pestaña y su conversación se puede leer, con un botón para ir al Director. Si lo termina el usuario, la pestaña se va.
- Clic derecho en una pestaña: Ver en Frentes, Terminar en paralelo si se puede, Cerrar y Cerrar las leídas. No se puede cerrar una que trabaja.
- Con el teclado, las flechas pasan de una a otra y Supr cierra la leída.
- Al cerrar y abrir Iridium se recuerda cuáles están sin leer y cuáles cerradas.
- En un proyecto sin nada en paralelo, el chat se ve como antes, sin el selector.
- *(tu ojo)* Se entiende de un vistazo con quién hablas, qué trabaja y qué falta leer.

- **Hecho:** las reglas, en `src/compartido/pestanas-chat.ts`; la conversación de un frente terminado, en `VistaTerminado.tsx`. Los criterios se escribieron con las pestañas ya empezadas, antes del evaluador.
- **El evaluador** (`evidencia/PA-I25.md`): en la primera vuelta, una cerrada que se abría con «Ver en paralelo» se iba al mirar otra, el Director corría a las demás al empezar a trabajar y los nombres largos se cortaban; los tres se arreglaron. En la segunda andan nueve de los diez que podía comprobar. Queda así: con el panel en su ancho mínimo, un nombre más ancho que todo el panel se corta con «…».
- **Verificado:** con los arreglos puestos, la suite entera (3031 pasan) y, con la app abierta, las pestañas, los frentes en paralelo y los encargos. Lo demás que toca el chat (el despertar, leer otra conversación, el teclado) se corrió antes de los arreglos.

### PA-I22 — Ver qué trabaja y qué espera (2026-12-25, T-339, T-353)
**Por qué no se veía:** a las 17:29 la IA del frente estaba quieta, esperando un programa que corrió de 17:07 a 17:40. Frentes solo contaba las IA que escriben, y lo que espera en la cola no se mostraba en ningún lado.

Los criterios. Valen en un proyecto que trabaja por encargos:
- Frentes abre en «Ahora»: lo que trabaja, con su frente, dónde trabaja y hace cuánto. Uno con su IA quieta y un programa corriendo cuenta como trabajando y dice cuál es el programa.
- «En cola» muestra lo que espera, en orden, con el motivo y desde cuándo. «Turnos» dice quién tiene la carpeta, el motor o las pruebas; sin ninguno en uso, no aparece.
- Lo que cambia se ve solo, sin salir y volver a entrar.
- En un frente se ve su encargo de ahora, con sus partes y qué espera, y se puede leer entero. La lista marca con la ruedita el frente que trabaja, también si solo corre su programa.
- Detener frena ese encargo sin borrarlo: pasa a «Te necesita», con «Que siga», que lo retoma.
- «Frenar todo» detiene los frentes sin pedir confirmación y nada nuevo empieza; lo que trabajaba queda «a medias». «Reanudar la cola» sigue con eso primero. Cerrar y abrir Iridium no la reanuda.
- Con la cola frenada, Continuar no se muestra.
- «Citar en el chat» deja el encargo en la conversación del proyecto, sin mandarlo.
- En Inicio, la tarjeta dice si algo espera, te necesita o la cola está frenada, aunque nada trabaje.
- En un proyecto sin encargos, Frentes e Inicio se ven como antes.
- *(tu ojo)* Se entiende qué pasa en tu juego sin preguntárselo al chat.

- **Hecho:** lo que se ve sale de las mismas reglas con las que se reparte (`core/ahora.ts`), así dice lo que va a pasar. Hasta dónde llega Frenar todo, en D-419.
- **El evaluador** (`evidencia/PA-I22.md`): en la primera vuelta, el nombre del programa solo se veía al pasar el mouse; ahora se lee en el renglón. También se arregló lo que decía un frente que ya pidió la carpeta y un texto cortado en Inicio. En la segunda vuelta, los diez que podía comprobar andan. Vio un detalle que queda así: al reanudar, uno que ya había pedido la carpeta puede seguir después de otro que figuraba más abajo.
- **Verificado:** la suite entera, 52 pruebas con la app abierta de lo que toca Frentes, Inicio y el chat, y las reglas nuevas en `tests/pa22-ahora.test.ts`, `tests/pa16-encargos.test.ts` y `tests/e2e/pa22-ahora.spec.ts`.
- **No va todavía:** la cola en el camino de cada frente (los encargos no se enlazan con los pasos de la ruta), pausar un frente (PA-I23) y el celular (PA-I24).

### T-348 — El programa de un encargo se ve (2026-12-25)
- **Qué pasaba:** con la IA de un frente esperando un programa, al cerrar o actualizar Iridium decía «está trabajando», pero la pestaña y la tarjeta no mostraban nada. Además, «Esperar» y Actualizar solo no lo contaban.
- **Hecho:** `app/encargos.ts` le avisa a la ventana qué programas corren y `conProgramas` (`compartido/avanzando.ts`) los suma a las IA que trabajan. Si su IA también trabaja, cuenta una sola vez.
- **Verificado:** las pruebas de reglas y, con la app abierta, un programa de verdad con la IA ya terminada (`pa16-encargos.spec.ts`).
- **Queda para PA-I22:** ver en Frentes qué programa corre y hace cuánto.

### PA-I20 — Seguir, resumir o empezar otra (2026-12-25, T-339)
Los criterios. Valen cuando Iridium despierta al chat del proyecto, no cuando le escribes tú:
- Con la conversación liviana, o de menos de una hora y no muy pesada, sigue en la misma y no aparece ninguna línea nueva.
- Pesada y de más de una hora, sigue en una conversación nueva. En el chat se ve una línea que lo dice, con el modelo; lo hablado antes queda arriba.
- Al cerrar y volver a abrir Iridium se ve igual: lo de antes, la línea y lo que siguió.
- Muy pesada y reciente, la resume y después te cuenta. Se ve «Conversación resumida» y nunca el comando.
- La nueva recibe lo último que hablaron y los encargos en marcha.
- Si le escribes tú, sigue en la conversación que estás mirando, pese lo que pese.
- Si la conversación se cortó a medias, sigue en la misma aunque cueste más.
- *(tu ojo)* Se entiende por qué cambió, y no parece que haya olvidado nada.

- **Hecho:** la regla y el relevo, en `core/relevo.ts`; `app/conversacion.ts` cambia, resume o sigue. El diseño, en `director-tecnico.md` › PA-I20 (D-418).
- **El evaluador** (`evidencia/PA-I20.md`): los siete que podía comprobar andan. Notó que al reabrir cambiaba el título de la conversación: arreglado después, con su prueba; ahora conserva el de la primera.
- **Con IA de verdad** (Haiku, `tools/probar-donde-sigue.ts`): resume, cuenta, y la nueva sabe lo que se pidió. Ahí apareció que al reabrir una conversación resumida faltaba lo de antes: arreglado.
- **Verificado:** los tres typecheck y el lint; la tanda entera, y con la app abierta, los encargos y la conversación (35 pruebas). Dos pruebas viejas se pasaron de tiempo con la PC cargada; repetidas solas, pasan.
- **Sin probar:** con Codex de verdad.

### PA-I19 — El chat del proyecto se despierta solo (2026-12-25, T-339)
Los criterios, escritos antes de construir:
- Con dos encargos en marcha, al terminar el primero no pasa nada en el chat del proyecto; al terminar el segundo, la IA del proyecto empieza a responder sola, una sola vez, con lo que hizo cada uno.
- En la conversación, lo que la despertó se ve como una línea gris de Iridium que nombra los encargos, no como un mensaje tuyo; al cerrar y volver a abrir Iridium se ve igual.
- Un encargo que se frena por su cuenta la despierta aunque haya otro trabajando. Uno que detuviste tú, no.
- Si le escribes antes de que se despierte, lo que pasó va con tu mensaje y no se despierta después por lo mismo.
- Si detuviste a la IA del proyecto, no se despierta hasta que le escribas.
- Después de tres veces seguidas sin que se cierre ningún encargo, no se despierta más y Windows te avisa; un mensaje tuyo o un encargo cerrado lo vuelve a habilitar.
- En un proyecto que no trabaja por encargos, nada cambia.

- **Hecho:** `core/director.ts` decide cuándo y qué se dice; `app/encargos.ts` lo hace al final de cada pasada, por el camino que ya llevaba las novedades a tu mensaje, así nada se cuenta dos veces. En la conversación es la entrada `desperto`, también en el celular.
- **El evaluador** (`evidencia/PA-I19.md`): la primera vuelta, seis de siete. Al detener a la IA se despertaba igual si reabrías Iridium o si solo esperaba algo de fondo; además, el título de la conversación mostraba el texto interno y salían dos avisos de Windows juntos. Arreglado; la segunda, los siete.
- **Verificado:** los tres typecheck y el lint; la tanda entera, 2987 bien y una salteada; con la app abierta, los encargos, En paralelo y la conversación. Con la PC cargada fallaron una vez dos pruebas viejas que esperan pocos segundos («si Iridium se cierra a la mitad de un turno» y «al salir del proyecto mientras espera lo de fondo»); repetidas, pasan.
- **Sin probar:** con IA de verdad. Todo se vio con el motor falso: cuándo empieza y qué recibe, no cómo lo cuenta.

### PA-I18 — Compartir código no frena (2026-12-25, T-339, D-415)
Los criterios salen de la tabla que aprobaste en el chat antes de construir; se escribieron uno por uno con el código ya hecho, antes de abrir el evaluador:
- Con la IA trabajando, «Trabaja por encargos» se puede marcar: dice que se prende al terminar, otro clic lo cancela y se prende solo. Sacarlo con encargos sin terminar, lo mismo.
- Dos encargos que cambian el mismo archivo de código van a la vez; dos que cambian el mismo nivel, modelo o textura, no, y el segundo dice por qué espera.
- El segundo no entra al proyecto hasta probar lo suyo con lo del primero. Si cambiaron la misma línea, lo une él en su copia y el proyecto no se rompe.
- En Frentes, compartir solo código dice que pueden ir a la vez. *(Mal escrito: pediste sacar esa nota de Frentes en R-204. Lo que vale es que el avance solo los lleve a la vez.)*

- **Hecho:** `noSeMezcla` (por la extensión) y `vaDeAUno` (una carpeta, por lo que tiene adentro) dicen qué va de a uno; lo usan los encargos, el avance solo y Frentes. `traerParaProbar` y `esperaPrueba` llevan lo del proyecto a la copia y la dejan esperando su prueba: en un encargo, al cerrarlo o al pedir la carpeta; en el avance solo, con un paso corto «Probar lo de … con lo nuevo del proyecto». La señal de que se probó es un commit. El interruptor guarda lo que espera en `encargosEnEspera` y mira al terminar cada IA y cada medio minuto; mientras tanto, el avance solo no toma nada nuevo en ese proyecto.
- **El evaluador** (`evidencia/PA-I18.md`): la primera pasada, seis de nueve. Encontró que al pedir la carpeta se entraba sin probar y que al reabrir una conversación de Claude se perdía la hora de los mensajes (R-227), las dos arregladas; el otro criterio estaba mal escrito. La segunda, los nueve. Una prueba suya mandó por error un mensaje a Codex con tu cuenta (cerca del 1 % de su uso): ahora toda prueba de la app abre con el motor falso si no dice otra cosa.
- **Verificado:** los tres typecheck y el lint, bien; la tanda entera, 2971 bien y una salteada; con la app abierta, los encargos, En paralelo, el avance solo, el enjambre, Frentes y la conversación, 47 bien.
- **Sin probar:** con IA de verdad (lo anterior, PA-I17, sí) y con tu motor: Q-579. Que la IA de verdad compile y pruebe se le pide y se espera su commit; Iridium no puede comprobar que lo haya hecho bien.
- **De paso, la ventanita de actualizar:** su prueba empezó a fallar porque buscar al instalador entre los 454 programas abiertos tardaba 3,5 s. Ahora mira solo los que se llaman como él.
- **Lo que no cambia:** una copia que abres tú se junta como antes, sin esa prueba.

### PA-I17 — La prueba entera (2026-12-24, T-339, D-414)
Los criterios, escritos antes de correrla. En un juego de prueba, con IA de verdad y un motor de mentira:
- Con un solo pedido en palabras del usuario, la IA del proyecto deja tres encargos, uno por frente, y los tres trabajan a la vez, cada uno en su copia.
- Entran de a uno a la carpeta del proyecto y al motor: nunca hay dos con el motor abierto, y nadie escribe en la carpeta sin su turno.
- Uno al que el motor le rechaza el modelo suelta, corrige en su copia, vuelve a entrar y termina bien.
- Con un corte de golpe de Iridium mientras corre el motor, el motor sigue; al volver a abrir, el encargo retoma solo y termina, y los otros también.
- El chat del proyecto guarda algo suyo en git mientras los frentes trabajan, y no se pierde nada de nadie.
- Al final están las tres cosas en el proyecto, lo que el usuario ya tenía sigue igual, no queda nada sin guardar ni copias abiertas.

- **Hecho:** `tools/probar-encargos.ts` arma el juego, corta Iridium en el medio y comprueba el final (16 controles, unos 6 minutos). Las corridas destaparon cuatro cosas, arregladas en Iridium y contadas en `encargos.md` › Lo que precisó la construcción: el chat hacía él lo que tenía que repartir; dejaba sin guardar en git lo que cambiaba; un modelo que el encargo no nombraba lo copiaba el frente a mano, sin la copia de antes; y un frente rechazado por el motor corregía con la carpeta en la mano.
- **El evaluador** (`evidencia/PA-I17.md`): la primera pasada, cinco de seis (falló soltar para corregir); la segunda, con el arreglo, los seis.
- **Verificado:** las dos últimas corridas con el código final (la propia y la del evaluador), 16 de 16; la tanda entera, 2956 bien y una salteada; con la app abierta, los encargos, En paralelo y el avance en copias, 8 bien.
- **Sin probar:** un motor de verdad (Q-579), y dos IA guardando en git en el mismo instante, que no se dio. Que un frente suelte al ser rechazado lo decide la IA: se le dice, no se le obliga. Al terminar todos, el chat del proyecto lo sabe recién con tu próximo mensaje; despertarlo es del Director.

### PA-I16 — Los encargos andando (2026-12-24, T-339, D-414)
Los criterios son los de `encargos.md` › Las iteraciones.
- **Hecho:** `app/encargos.ts` (abre las copias, da y quita los turnos, lanza los programas, despierta a los frentes y cierra), las cinco herramientas del conector, la carpeta ocupada para todo lo demás de Iridium (juntar, GitHub, los botones de Git, Diseño, el avance solo, el Arranque) y el interruptor en el menú de la tarjeta, que Ajustes › Este proyecto cuenta. Lo que hubo que precisar, en `encargos.md` › Lo que precisó la construcción.
- **Pruebas:** `tests/pa16-encargos.test.ts`, 26, con repositorios y copias de verdad y una IA de mentira; dos más con la app abierta (`tests/e2e/pa16-encargos.spec.ts`). Encontraron tres fallas: dos frentes que cambian lo mismo arrancaban a la vez mientras se abría la copia; un archivo pedido para traer y para entregar no se traía; y, si otro programa tenía `encargos.json` tomado más de medio segundo, el cambio se perdía.
- **La lectura de otra IA** (267 mil tokens en 5 min): once fallas, cinco graves, todas arregladas. Las graves: cancelar descartando mientras se le daba la carpeta juntaba igual lo descartado; cancelar con un merge a medias metía las marcas del choque en el proyecto; una copia a medio borrar trababa al frente; cancelar uno que no llegó a empezar dejaba su copia tirada; y un frente al que se le negaba siempre la carpeta daba vueltas sin fin. Nueve tienen prueba propia, que falla si se saca el arreglo; las otras dos (el uso por IA y el Arranque) son una condición cada una en `puente.ts` y no tienen prueba.
- **El evaluador** (`evidencia/PA-I16.md`, 197 mil tokens en 40 min): los cinco criterios, bien, con la app abierta. De paso encontró tres cosas, arregladas después de su pasada: un encargo cuya conversación ya no existe no se recuperaba nunca (ahora sigue en una nueva, en la misma copia, con el encargo entero); el cuadro de cerrar decía que se retoman con Continuar, y los encargos siguen solos; y el robot del avance solo quedaba un rato en la tarjeta.
- **Verificado:** los tres typecheck y el lint bien; la tanda entera, 2953 bien y una salteada; con la app abierta, En paralelo, el avance solo, conversar, cerrar al terminar, el robot, el enjambre y los encargos, bien. **Sin probar todavía:** con una IA de verdad y con un motor de verdad; es PA-I17.

### PA-I15 — Los programas (2026-12-24, T-339, D-414)
Los criterios son los de `encargos.md` › Las iteraciones.
- **Hecho:** `core/programas.ts` (qué sigue abierto de un programa y qué motor es ajeno, a partir de la lista de procesos) e `infra/programas.ts` (`lanzarPrograma`, `mirarPrograma`, `esperarPrograma`, `cerrarPrograma`, `sinAnotar`). Lo que hubo que precisar, en `encargos.md` › Lo que precisó la construcción.
- **Pruebas:** `tests/pa15-programas.test.ts`, 13, cinco con programas de verdad en Windows: cada uno le pregunta a Windows si su consola se ve; otro proceso hace de Iridium y se lo corta de golpe; y uno igual, pero ajeno, sigue vivo al cerrar el propio. La primera versión dejaba escapar lo que abría una orden corta: de ahí salió el grupo de procesos.
- **Con un Unreal de verdad** que estaba abierto en la PC, solo mirándolo: lo reconoce como ajeno, con su proyecto y su carpeta. Lanzar Unreal con esto queda para PA-I17.
- **Un arreglo en PA-I14:** dos archivos sin comparar, del mismo tamaño y con la misma fecha, se daban por iguales sin leerlos. Ahora se leen, y su prueba fuerza ese caso.
- **Verificado:** los tres typecheck y el lint bien; la tanda entera, 2926 bien y una salteada. Sin evaluador ni e2e: no hay nada que ver en la app.

### PA-I14 — Los archivos pesados (2026-12-24, T-339, D-414)
Los criterios son los de `encargos.md` › Las iteraciones.
- **Hecho:** `infra/pesados.ts` (las huellas, `traer`, `revisarEntrega`, que no toca nada, y `entregar`, que sigue desde donde se cortó) y, en `infra/papelera.ts`, `guardarAntes` y el lugar que hace falta. Lo que hubo que precisar, en `encargos.md` › Lo que precisó la construcción.
- **Pruebas:** `tests/pa14-pesados.test.ts`, 25, con repositorios de verdad. Con tres fallas puestas a propósito (enlazar en vez de copiar, no distinguir lo ajeno y pisar en la copia) fallan 10.
- **Verificado:** los tres typecheck y el lint bien. La tanda entera, 2912 bien y una que pasó su tiempo con la PC cargada (`t132-actualizaciones.test.ts`, que arma la app y no usa este código); ese archivo, solo, pasa entero. Sin evaluador ni e2e: no hay nada que ver en la app.

### PA-I13 — La cola y los turnos por dentro (2026-12-24, T-339, D-414)
Los criterios son los de `encargos.md` › Las iteraciones.
- **Hecho:** `core/encargos.ts` (qué le falta a un encargo, los choques, los turnos, `queToca` con los pasos que se pueden dar y `queEspera` con el motivo en palabras) e `infra/encargos.ts` (`encargos.json`, escrito entero o nada, los cambios de a uno; uno que no se puede leer no se da por vacío). Lo que hubo que precisar, en `encargos.md` › Lo que precisó la construcción.
- **Pruebas:** `tests/pa13-encargos.test.ts`, 50: los casos de «Las reglas», más 100 recorridos al azar con cortes, choques, cancelaciones y fallas, que terminan siempre con todo cerrado y ningún turno tomado. Sacando a propósito el paso de la carpeta al chat, fallan 6.
- **Verificado:** `pnpm typecheck` y `pnpm lint` bien. La tanda entera pasó salvo una prueba de `app-conversacion.test.ts` («No se guardó a tiempo»), que no usa este código; ese archivo, solo, pasa entero. Sin evaluador ni e2e: no hay nada que ver en la app.

### T-340 — La papelera de las copias (2026-12-24, D-407, etapa 1 de `director.md`)
Criterios de aceptación, escritos antes de construir:
1. Un modelo que git ignora, hecho en la copia de un frente, está entero en la papelera después de terminar en paralelo, y la copia se borra igual.
2. En Git del proyecto se ve qué quedó en la papelera, de qué frente, cuánto ocupa y hasta cuándo está, con un botón para abrir la carpeta.
3. Lo que se vuelve a generar (`node_modules`, lo armado) no va a la papelera; sin otra cosa ignorada, Git no muestra nada de esto.
4. Descartar la copia también guarda lo que git ignora, y el cuadro lo dice antes de confirmar.
5. Con la papelera llena de cosas de menos de una semana, la copia no se borra y se dice por qué.
6. La IA del chat del proyecto se entera de lo que quedó en la papelera, para llevarlo a su lugar si hace falta.

- **Hecho:** `borrarCopia` (`infra/copias.ts`) pregunta a git lo ignorado y, antes de borrar, `guardarEnPapelera` (`infra/papelera.ts`) enlaza cada archivo en `<datos>/papelera/<proyecto>/<frente>-<fecha>/`, con su ficha al lado. No mueve nada: si algo falla, la copia sigue entera. Un reintento usa la misma carpeta. Si git no reconoce la copia, al descartarla se mira entera.
- **Qué no se guarda** (`core/papelera.ts`): lo que se vuelve a generar, con la misma lista que Eliminar (`core/regenerables.ts`) más Unreal, Unity, Godot, .NET y Gradle; los enlaces; y lo que el proyecto ya tiene igual, comparado por contenido.
- **Lo que se ve:** en Git, las tres últimas con Abrir; el aviso si la papelera llena no deja cerrar una copia; los textos de Terminar y Descartar. `Paralelo.instruccion` se lo dice al chat del proyecto hasta el próximo commit de `estado.md`; lo descartado a propósito, no.
- **Comprobado por otra IA** (`evidencia/T-340.md`): 6 de 6 en dos vueltas. En la primera, la IA del proyecto no se enteraba si trabajaba al cerrarse la copia y después guardaba `estado.md`: ahora la ficha anota cuándo se le dijo (`dicha`) y solo cuenta un commit posterior. Y «Abrir la papelera», con la papelera llena, abre la de todos los proyectos, también desde el cuadro de terminar. No queda nada para probar a mano.
- **Pruebas:** `t340-papelera-copias.test.ts` (11) y `e2e/t340-papelera-copias.spec.ts`.

- Q-493 cerrada por el evaluador el 2026-12-13 (evidencia/Q-493.md). Q-492: el cartel y Lanzar los comprobó el evaluador (evidencia/Q-492.md); queda tu juicio de si es más rápido.
### T-254 — El enjambre toma de una vez (2026-12-11, R-198)
- **Medido en el registro:** el 2026-12-11 no hubo «enjambre lanzado»; la lista de proyectos tardó 19,7 s al abrir y de 5 a 9,5 s después. `vista()` y cada `tomar()` pedían `listar()` dos veces (la Bandeja y los pasos), y `leerParaElAvance` y `candidatosDe` iban de a un proyecto (con `usadaAfuera`, la lista de conversaciones). Cada `tomar()` del enjambre leía el uso y esperaba `arrancar` (`sincronia.alDia` y abrir la IA).
- **Hecho:** `listaDelAvance` (`ipc/puente.ts`) usa `ultimaLista`, que la vigilancia pone al día; `leerParaElAvance` y `candidatosDe` leen todos a la vez sin cambiar el orden. `AvanceSolo`: `usoDeLaVuelta` (una lectura por vuelta del enjambre), el enjambre no espera `arrancar` (el avance de siempre sí), y anota «el enjambre tomó N en X s (leer los proyectos: Y s)» y la vista previa de 3 s o más. `motivoAlGuardar` salta las líneas `warning:` y `hint:` de git.
- **Pruebas:** `t254-enjambre-de-una-vez.test.ts` (no espera el arranque, una lectura del uso, el registro, las respuestas a la vez), `d159-sincronia.test.ts` (el aviso de CRLF). E2E `pa10-enjambre`, `fs2-avance`, `en-paralelo`: 8/8. Vitest entero: 2226 de 2227; la que falló (`pa4-numeros`, por tiempo con todo junto) pasa sola.

### T-246 — Lo medido desde 2 pasos y los pasos a la vez (2026-12-10, D-328)
- **Hecho:** `core/tamanos.ts`: `MINIMO_PASOS` baja a 2 (para opinar y para usar lo medido). `gastoLimpio` arma el grupo de pasos de la misma IA que se pisan (en cadena) y les reparte lo que subió el período, del primero que empezó al último que terminó, según cuánto duró cada uno; si uno del grupo no sirve (sigue trabajando, estaba el usuario, se agotó, el período se reinició) no cuenta ninguno. `esperasDe` (`app/avance.ts`) suma a lo que no entra por el uso `detalle` con cuánto pide lo que menos pide y cuánto queda; `porQueNoTomo` lo dice de a uno. Ajustes › Capacidades › Avance solo dice «con 2 pasos medidos» y que los que van a la vez se reparten lo gastado.
- **Con los datos reales** (`arranques.json` del 2026-12-10): 28 medidas (antes 16); pide libre chico 10, mediano 26, grande 36.
- **Pruebas:** `t122-tamanos.test.ts` (el reparto, la cadena, el grupo que no sirve, 2 pasos), `r182-enjambre-textos.test.ts` y `pa10-enjambre.test.ts` (el detalle en el aviso del final).

### PA-I11 — Qué tomaría el enjambre y por qué no (2026-12-09, D-329)
- **Qué pasaba:** `tomar()` salía en `quieto()` (que incluía la espera de la actualización, T-178) antes de anotar por qué: con algo trabajando, el enjambre quedaba lanzado sin tomar ni decir nada; sin nada, terminaba «quieto» a la media hora. Y `mirar()` devolvía la mirada en curso: si una conversación terminaba mientras miraba, nadie volvía a mirar hasta la vuelta del minuto (la prueba con la app abierta del enjambre fallaba por eso con la PC cargada).
- **Hecho:** `AvanceSolo.vista()` arma la vista previa con la misma `fila` del motor (ahora con `detallado`: cada cosa por hacer con su `MotivoCandidato`), el ajuste del enjambre y el uso conocido, sin tomar nada; mientras se arma, `enjambreActivo` vale para que se lean los proyectos y el tope de copias como con el enjambre. `esperaActualizar` es una dependencia aparte de `quieto` y solo frena sin enjambre; `quieto` anota el freno `apagar`. `alTerminarUna()` pide otra mirada si ya estaba mirando. El puente: `vistaEnjambre`, `afuera` (los proyectos usados fuera de Iridium) y `motivos` (por qué un frente no puede abrir su copia, el texto de `puedeIrEnParalelo`). `Enjambre.tsx`: `VistaPrevia` en los dos carteles (el de mientras corre se vuelve a mirar cuando toma o termina algo), con sus textos en `enjambre-textos.ts`; el cuadro se ensancha.
- **Pruebas:** Vitest `tests/pa11-vista-enjambre.test.ts` (8: qué tomaría sin tomar ni leer el uso; cada porqué; el proyecto que usas con copias; coincide con lo que toma después; lo que frena a todos; la actualización no frena al enjambre y sí al avance; Cerrar o Apagar se dice; la mirada pedida al terminar una). Playwright `pa10-enjambre.spec.ts` suma la vista previa antes de lanzar, mientras corre y cuando no puede tomar nada (capturas `test-results/pa10-cuadro.png` y `pa11-vista-no-toma.png`); pasa en 6 s (antes, hasta un minuto o fallaba). Con `en-paralelo` y `fs2-avance`, 8/8. Vitest completo: las de este frente en verde; fallan por tiempo con todo junto las de git y disco de siempre, que pasan solas. De paso, `t229-modelo-preferido` fallaba a veces al borrar su carpeta temporal: ahora reintenta.

### Arreglo — La copia a medio borrar (2026-12-05)
- **Qué pasó:** Iridium se actualizó y se reinició (22:36) mientras borraba la copia de Paridad ya juntada: quedó la carpeta con `node_modules` y sin su `.git`. Cada minuto «git no reconoce la copia» y nunca se cerraba; mientras tanto ocupaba un lugar del tope y dejaba fuera del avance y del enjambre a Paridad y a los frentes que chocan con ella (En paralelo, OpenAI).
- **Arreglo:** `aMedioBorrar` en `infra/copias.ts`: una copia sin `.git` se termina de borrar si su rama está juntada; `cerrarDelAvance` también cierra la que perdió la carpeta entera. Prueba en `pa8-avance-copias.test.ts` (falla sin el arreglo).

### PA-I10 — El cartel y lo ya revisado (2026-12-05, por Q-419, D-289)
- **Hecho:** `Enjambre.tsx`: el botón **Enjambre** abre `CartelLanzar` (qué hace, el tope, Cancelar o Lanzar); corriendo, late (`.latido`, el `radar` de las piezas) y abre `CartelCorriendo` («¿Cerrar el enjambre?»: Seguir, Que terminen lo suyo, Cerrar todas); si termina solo con el cartel abierto, se cierra. `AvanceSolo.enjambre(false, cortar)` detiene con `detener` las conversaciones que abrió el enjambre; fin `cortado` con su aviso. Lo revisado: `arranques.json` › `revisados` (ruta, clave, cuándo; hasta 3000, no se recorta a 7 días); `clavesDeRevision` y `sinRevisar` (`core/avance.ts`); la fila saca lo ya revisado y la revisión lleva solo lo nuevo; `revisionDe` guarda el texto de cada paso sin tamaño; sin uso, `olvidarRevisados`.
- **Pruebas:** Vitest `pa10-enjambre.test.ts` (17: lo revisado no vuelve ni en otro enjambre y lo nuevo va solo; sin uso se olvida; Cerrar todas detiene solo las suyas; Que terminen lo suyo no detiene nada), `fs4-revision.test.ts` (al otro día va solo la idea nueva), `ar1-arranque`. Playwright `pa10-enjambre.spec.ts` (el cartel de lanzar, el de cerrar con Seguir; capturas `test-results/pa10-cuadro.png` y `pa10-cerrar.png`), `en-paralelo` y `fs2-avance`. Vitest completo en verde.

### PA-I10 — El enjambre (2026-12-05)
- **Hecho:** `AvanceSolo.enjambre()` lanza el modo enjambre: `ajusteDelEnjambre` (sin interruptor, horario ni minutos sin usar; «A la vez» = el tope), una mirada toma hasta llenar el tope, la revisión cuenta solo la de este enjambre y las copias usan su tope. Termina solo (listo, nada, quieto) o con la ✕ (a mano). `mirar()` devuelve la mirada en curso en vez de salir. Proyectos: **Enjambre ahora**, su cuadro con el tope (guardado en `avanceSolo.enjambre`, 1 a 6, de entrada 4) y el aviso al terminar. El framework pide `Frente:` en la idea evaluada.
- **Pruebas:** Vitest `tests/pa10-enjambre.test.ts` (11: el ajuste y un config de antes; apagado sin enjambre no toma; lanzado toma tres en una mirada; lleno no toma más y al terminar uno toma el que queda; termina solo, sin nada y con Cerrar armado; la ✕; el proyecto que usás, lo apagado y el uso; las reservas; la revisión que no espera el día). Playwright `tests/e2e/pa10-enjambre.spec.ts` (el cuadro, Alfa y Beta a la vez con el avance apagado, «Enjambre · 2 de 3», el aviso al terminar) y las del avance solo de antes.
- **Visto en la prueba:** el botón decía «0 de 3» con dos trabajando: avisaba al final de la vuelta; ahora avisa al tomar cada uno.
- **Visto en el uso (D-287):** con el usuario en Iridium, tomó un solo paso (el resto de lo disponible era de ese proyecto). Ahora sus frentes van en copias; prueba nueva en `pa10-enjambre.test.ts` (13).

### PA-I1 — El motor con varios a la vez (2026-12-02)
- **Hecho:** `AvanceSolo` lleva una lista de pasos en marcha (uno por proyecto) en vez de uno; cada mirada anota lo gastado de cada uno que terminó y toma a lo sumo uno nuevo. `puedeMirar` cuenta los suyos contra «A la vez»; con «Solo cuando no uso Iridium» vuelve a pedir los minutos sin usar y ninguna sesión del usuario. `reservado()` resta lo de los que están en marcha antes de elegir. «El proyecto que usás»: `UsoDeIridium` anota el proyecto abierto en pantalla (el `abierto` de las preferencias, y el de al abrir Iridium) cada vez que se toca el teclado o el mouse, y la fila lo saca por 10 minutos; también saca todo proyecto con una sesión en marcha. Ajustes › Capacidades › Avance solo: «A la vez» (1 a 4) y «Solo cuando no uso Iridium», con los minutos sin usar colgando de él; la explicación nueva. Un `config.json` de antes toma 2 y apagado sin tocar lo demás.
- **Pruebas:** Vitest `tests/en-paralelo.test.ts` (15: los ajustes de entrada y su rango, las condiciones con 0, 1 y 2 en marcha y el interruptor de las dos maneras, las reservas con los ejemplos de la definición, el borde de los 10 minutos, y el motor con Alfa abierta: toma Beta, a la mirada siguiente Gamma, nunca Alfa; con un grande en marcha el mediano espera; con 1 y el interruptor prendido, como antes); las de antes (`fs2-avance`, `fs4-revision`) corren con «1 a la vez, solo sin usar» y pasan igual. Playwright `tests/e2e/en-paralelo.spec.ts` (los dos ajustes, y Beta y Gamma «Trabajando» a la vez con Alfa abierta y el mouse moviéndose), más `fs1` y `fs2` del avance solo: 6/6.
- **La PC** (`tools/medir-paralelo.ts`, sesiones reales quietas, sin gastar): 1 sesión ≈ 260 MB, 2 ≈ 400 MB, 4 ≈ 780 MB (unos 200 MB cada una) y casi nada de procesador (1 s de procesador cada 10 s con las 4). En esta PC (32 GB, 16 procesadores) 4 no pesa: el tope queda en 4. No cuenta lo que gasta una sesión trabajando (las herramientas que corre), que es el trabajo mismo.
- **Visto en la prueba:** con dos a la vez y el usuario delante, el aviso «Mientras no estabas» aparece igual: lo arregla PA-I2 (D-229 › 7).

### PA-I2 — Lo que se ve (2026-12-02, hecha)
- **Hecho:** `FichaSesion.avance` con el texto del paso («tus respuestas» para la Bandeja), que pone `Conversaciones.seguir` con el `paso` que le pasa el motor y se va cuando el usuario le escribe a esa conversación. La tarjeta muestra «▶ Avanzando sola · …» (cortado con «…», entero al pasar el mouse y para el lector de pantalla) en vez de «Trabajando»; la cabecera de Inicio, «N avanzando solas»; el menú de la tarjeta, **Frenar el avance** (el detener de siempre). `arranques.json` anota `termino`, `ausente` y `ausenteAlTerminar`; el aviso al volver deja afuera lo del avance que empezó y terminó con el usuario delante (los renglones de antes entran como antes).
- **Cambios contra el diseño:** si estabas se anota como dos marcas, con 5 minutos o los minutos sin usar del avance si son menos (con «sin usar» en 2 minutos, lo tomado en tu ausencia no quedaba afuera); el «aprox.» espera a que el aviso muestre lo gastado, que hoy no muestra; el aviso sigue ordenado por cuándo empezó cada paso (D-229, ajuste).
- **Pruebas:** Vitest `tests/pa2-en-paralelo.test.ts` (9: la ficha con el paso mientras trabaja, sin él al terminar, en una sesión tuya o cuando le escribís; el texto que le pasa el motor; lo que anota al terminar; cuándo estás ausente; qué entra al aviso, con los renglones de antes y el Arranque como antes). Playwright `en-paralelo.spec.ts` suma Inicio con dos «Avanzando sola», la cabecera, Frenar el avance desde el menú y ningún aviso con el usuario delante (captura `test-results/pa2-inicio.png`); `fs2-avance.spec.ts` corre ahora con «1 a la vez, solo sin usar», lo que prueba. Con `fs1`, `fs3` y `pa4-capacidades`: 15/15. Vitest completo: 1255 en verde; la de T-128 falla con todo junto y pasa sola.

### PA-I3 — Cada frente dice qué toca (2026-12-02, hecha)
**Leer antes:** `ux.md` y `diseno-tecnico.md` › Parte 2; D-233.
- **Hecho:** `core/toca.ts` lee `**Toca:**` de la cabecera de un frente (las rutas, o «nada fuera de su carpeta»; marca lo general, los comodines, lo de afuera de la carpeta y la carpeta del propio frente) y calcula los choques (una ruta igual o que contiene a la otra). `app/mapa.ts` suma `toca` y `choques` a cada frente. Frentes muestra debajo del nombre «Puede ir a la vez con …», «No va a la vez con …: los dos tocan …» y «Sin saber qué toca: …», entre los frentes con algo por hacer. La regla `toca` del control. El framework: `SKILL.md` › La ruta de un frente (Lo que toca), `referencias/modulos.md`, la plantilla del frente y la novedad «Cada frente dice qué toca». Iridium se puso al día: sus nueve frentes con algo por hacer dicen qué tocan (de su historial y su diseño).
- **Pruebas:** Vitest `tests/pa3-toca.test.ts` (10: el lector, lo mal escrito, qué choca con carpetas y archivos, los choques de cada frente, el control en el frente en curso, con un paso o una rama por hacer y sin nada, lo mal escrito con su línea, el mapa con `toca` y `choques`, y la plantilla y `SKILL.md`) y `or-novedades` con la novedad. Playwright `tests/e2e/pa3-toca.spec.ts` (las tres líneas, la lista entera al pasar el mouse, un frente sin choques y uno sin «Toca»; captura `test-results/pa3-frentes.png`), más `fs3-tablero`, `ma2-mapa` y `or4-mapa`: 14/14. Vitest completo: 1287 en verde salvo la de T-128, que falla con todo junto y pasa sola. Typecheck, lint y el control sobre este repo (0 avisos).

**Probadas en Q-354 (2026-12-02):** las siete casillas bien. Del uso salió T-168 (hecho el mismo día): `ConversacionAnterior.sola` (la empezó Iridium con `arranque`, el avance solo o el arranque del período) y, en Conversaciones anteriores, «Empezada sola» con el robot. Pruebas: `app-mapa-archivos.test.ts` (la lista con y sin la marca) y `en-paralelo.spec.ts` › PA-2 (Beta, después del avance, con la fila marcada; captura `test-results/pa-empezada-sola.png`).

### PA-I4 — Los números los da Iridium (2026-12-03, hecha)
**Leer antes:** `diseno-tecnico.md` › Parte 3 (puntos 4 y 6) y D-254 (con su Ajuste).
- **Hecho:** `recursos/herramientas/iridium-numero.ps1` con su `.cmd` (cmd y PowerShell, Codex) y su envoltorio sin extensión (Git Bash, Claude). Iridium los copia al abrir a `herramientas/` de sus datos (con los finales de línea de cada terminal) y pone esa carpeta en su PATH, que heredan las sesiones; la instrucción de los chats de proyecto nombra el comando y dónde está (`instruccionNumeros`). La cuenta (`core/paralelo.ts`): el mayor entre lo dado (`numeros/<id>.json`) y lo escrito en el proyecto y cada copia (`estado.md` general y de los frentes, `decisiones.md`, `trabajo.md`, los nombres de `respuestas/`), más uno; el id sale del repositorio común, así el proyecto y sus copias comparten la cuenta. `infra/numeros.ts` hace lo mismo desde Iridium, con el mismo candado y el mismo archivo: las ideas (Anotar y Mover a un proyecto) toman su `T-n` de ahí; si falla, el más alto + 1. El control: `preguntas` marca una `Q-n` en dos lugares (también entre el `estado.md` general y el de un frente) y la regla nueva `decisiones`, dos títulos `## D-n` iguales. El framework: `SKILL.md` › Códigos y citas › Los números, › En una copia en paralelo y la línea del control; `referencias/modulos.md` (las `Q-n` de una copia van al `estado.md` del frente); la novedad «Los números los da Iridium».
- **Cambios contra el diseño (D-254 › Ajuste):** el script es PowerShell, no Node con el ejecutable de Iridium (la versión armada no corre como Node, D-076); tarda cerca de 2 s. El candado es un archivo creado de un solo golpe, no una carpeta: la prueba del comando y de Iridium a la vez encontró números repetidos con `New-Item` (mira y después crea), con `Move-Item -Force` (a veces no pisa y el número igual salía) y con un candado que se soltaba justo al mirarlo (Windows da la fecha 1601 y se lo creía abandonado). Los tres, arreglados; un número que no quedó anotado ya no se entrega.
- **Pruebas:** Vitest `tests/pa4-numeros.test.ts` (19: la cuenta sin disco; con un repositorio de verdad, lo escrito en el proyecto, sus frentes y sus respuestas, lo escrito a mano después, la copia (`git worktree`) que comparte la cuenta, sin git, diez pedidos a la vez y un candado abandonado; el comando instalado con sus finales de línea, corrido por cmd como lo corre Codex, compartiendo la cuenta con Iridium y cuatro del comando con seis de Iridium a la vez, diez distintos y seguidos; la instrucción y el PATH; las ideas con el número dado, con uno que falla o es menor, y al mover una suelta; el control de una `Q-n` y una `D-n` repetidas). Pasó tres veces seguidas. A mano: diez del comando a la vez desde Git Bash, cuatro veces, sin repetir; por su nombre desde Git Bash y desde PowerShell. Con Claude de verdad (`tools/probar-numeros.ts`, Haiku): corrió `iridium-numero D` por su nombre y recibió `D-42`. Codex no se probó en vivo (gasta del uso gratis): corre en PowerShell y hereda el PATH igual; se ve en la prueba de PA-I6. El control sobre este repo: 0 avisos. Vitest completo: 1441 en verde; con todo junto fallan la de T-128 (como antes) y una de tiempos de `co6-sin-armar`, que pasa sola; `or-novedades` suma la novedad. Typecheck y lint sin errores nuevos.

### PA-I5 — Las copias por dentro (2026-12-03, primera mitad)
**Leer antes:** `diseno-tecnico.md` › Parte 3 (puntos 1, 2, 3, 5, 8 y 9) y `ux.md` › Parte 3.
- **Hecho:** `core/paralelo.ts` suma `copias.json` (leer y escribir, lo que no se entiende de una entrada queda afuera), `nombreSeguro`, `ramaDeCopia`, `rutasDeEstado` y `puedeIrEnParalelo` con los cinco motivos de la UX (sin «Toca», choca con uno en paralelo, el máximo de «A la vez», sin git, cambios sin commit en lo que toca el frente o en su carpeta; los documentos generales no frenan). `infra/copias.ts`: `crearCopia` (`git worktree add -b paralelo/<frente>` en `<datos>/copias/<proyecto>-<id>/<frente>`, con `merge=union` para `decisiones.md` y `trabajo.md` en `info/attributes` del repositorio común; si falla, no deja ni carpeta ni rama), `traerALaCopia` (el paso 1), `juntar` (el paso 1 y el avance `--ff-only` del proyecto; espera con cambios sin commit, con el proyecto en otra rama o sin la copia; si la base se movió, repite el paso 1), `faltaParaTerminar` y `borrarCopia` (con `--force` para Descartar). `app/paralelo.ts` (`Paralelo`): empezar (la copia, `copias.json` y el primer mensaje «En paralelo: seguí con el Próximo paso del frente …»), `deQuien`, la instrucción de la copia, el mensaje de Continuar, juntar al terminar cada turno de la copia o del chat del proyecto y cada 45 s lo que quedó esperando (solo con las dos IA quietas), traer antes de cada turno, anotar lo juntado y lo que choca, y terminar o descartar; una sola cosa de git a la vez por proyecto. El puente: la conversación acepta la carpeta de una copia anotada (abrir, anteriores, seguir, detener, la ficha, la lista, elegir, los comandos); `seguir` de una copia trae antes lo del proyecto en vez de esperar la sincronía; el Mapa suma `paralelo` a cada frente; canales nuevos `paralelo`, `paraleloEmpezar`, `paraleloTerminar`, `paraleloFalta` y el aviso `paraleloCambio`, con su API en el preload.
- **Pruebas:** Vitest `tests/pa5-copias.test.ts` (24): cada motivo de `puedeIrEnParalelo`, las rutas de `git status`, los nombres, `copias.json` y `deQuien`; con repositorios de verdad: crear sin cambiar el proyecto y con `merge=union`, no dejar nada a medias, juntar sumando las dos `D-n` y los dos `T-n`, traer una respuesta antes del turno, un choque que deja el proyecto y la copia intactos, esperar un cambio sin commit y juntar después, otra rama y la copia que falta, terminar con dependencias instaladas (`node_modules` ignorado no frena), lo que falta (cambios sin guardar, commits sin juntar), descartar y una copia borrada a mano; y `Paralelo` con dependencias falsas (empezar y el mensaje, Iridium reabierto la ve, no empieza con cambios en lo que toca, espera a que las dos IA estén quietas, el choque que se va al resolverlo, terminar con la IA trabajando o el chat del proyecto trabajando, descartar). Vitest completo: 1464 en verde; con todo junto fallaron las dos de tiempos de `co6-sin-armar` (pasan solas, como antes) y una de las nuevas por tiempo (ahora con 60 s). Playwright de Frentes, el Mapa, el avance, conversar y seguridad: 28/28. Typecheck sin errores; lint sin errores en lo tocado (queda uno de formato en `tests/fs-nuevos.test.ts`, de antes).
- **Para la segunda mitad:** las conversaciones de las copias terminadas en Anteriores del proyecto (`terminadas()` ya las da; falta que `Conversaciones.lista` las sume y se abran para leer), «La copia ya no está» con Quitar (`vista()` ya dice `falta`), y las pruebas de dos copias a la vez (`pnpm test` y `pnpm e2e` en el proyecto y en una copia al mismo tiempo) y lo que ocupa una copia en disco.

### PA-I5 — La ventana (2026-12-03, segunda mitad)
**Leer antes:** `ux.md` › Parte 3 (PA-6 a PA-9, Las formas, Estados).
- **Hecho:** `secciones/proyecto/Paralelo.tsx`: `useCopias` (las copias de un proyecto, al día con `paraleloCambio` y releídas al abrir el selector, porque una copia borrada a mano no avisa), `BotonParalelo` en la cabecera de Frentes (Trabajar en paralelo, Preparando la copia…, Ver en paralelo o el motivo en gris; solo con algo por hacer), `SelectorParalelo` arriba de la conversación (el chat del proyecto y cada frente con su punto, `menuitemradio` con el nombre y el estado para el lector de pantalla; al pie, Terminar en paralelo o Quitar), el cuadro de Terminar (con lo que falta, Juntar con la IA y Descartar la copia; el foco empieza en Cancelar), `AvisoCopia` (la copia que falta, con Quitar; lo que no se pudo juntar, con Juntar con la IA) y `ParaleloEnGit`. «Juntar con la IA» le manda a la IA del frente qué chocó y el `git merge` con la rama del proyecto (`CopiaParalelo.base`). La vista del proyecto guarda qué conversación se ve (`VistaProyecto.chatEn`) y `Conversacion` recibe la carpeta de la copia (`en`): debajo del título «En paralelo · <frente>» y sin ponerse al día con GitHub (la copia trae lo del proyecto antes de cada turno). `CopiaParalelo.nombre`, el nombre del frente de la tabla de Módulos. La sesión de la copia no suma una pestaña ni un aviso de proyecto (se filtra lo que no es un proyecto de la lista). El selector va en su propia fila: al lado del título lo dejaba en «E…».
- **Pruebas:** Playwright `tests/e2e/pa5-ventana.spec.ts` (2, con el motor falso y un repositorio de verdad): Notas sin «Toca» dice por qué; Galería empieza, su conversación se abre con el selector y «En paralelo · Galería», sin pestaña nueva, con la copia fuera del proyecto y el proyecto en su rama; Avisos dice que choca; ir y volver con el selector y con Ver en paralelo; Terminar con todo juntado borra la copia y vuelve al chat del proyecto; una copia borrada a mano se ve en gris y se quita. Corregida de paso `i8-frentes.spec.ts`, que esperaba una casilla sin marcar después de Aprobar provisionalmente (R-143 lo cambió a todo bien). Vitest completo: 1466 en verde (la de Detener de `t116-consolas` falló una vez con todo junto y pasa sola). El control de estilos, en verde. Typecheck sin errores; lint sin errores en lo tocado.

### PA-I5 — Anteriores y dos copias a la vez (2026-12-03, cierre)
- **Hecho:** `Conversaciones.lista` suma las conversaciones de las copias terminadas (`terminadas`, con el nombre del frente de la tabla de Módulos), marcadas `paralelo`; `elegir` una de ellas la lee de la carpeta de la copia (Claude Code la sigue guardando por esa carpeta aunque ya no exista: probado con el SDK real) y la vista dice `deCopia`. En la ventana: «En paralelo · Galería» en Anteriores, «En paralelo · Galería (terminada)» debajo del título y un recuadro «se lee, no se sigue»; lo que se manda empieza una conversación nueva en el proyecto, y no se lee su contexto.
- **Encontrado y arreglado:** `git worktree remove` en Windows entra en los enlaces de carpeta (los de `node_modules` que arma pnpm, o un `npm link`) y borra lo que hay del otro lado; con las dependencias de Iridium instaladas, además, sacaba la copia de la lista de git y dejaba la carpeta a medio borrar, y Terminar habría fallado. `borrarCopia` ahora borra la carpeta con `rm` de Node (borra el enlace sin seguirlo) y después `git worktree prune`. Y `tests/pl-biblioteca.test.ts` esperaba finales LF: en una copia nueva git escribe CRLF (`core.autocrlf`); ahora acepta los dos.
- **Dos copias a la vez** (una copia de Iridium hecha como la hace En paralelo, con `pnpm install`): `pnpm e2e` de `pa5-ventana`, `en-paralelo` e `i8-frentes` en el proyecto y en la copia al mismo tiempo, 9/9 en cada una, en 2 minutos (las apps de prueba usan datos aparte y no chocan). `pnpm test` en las dos a la vez: 187 s y 219 s (la copia sola, 125 s), con 25 y 24 fallas, casi todas por tiempo (`Test timed out`, `EBUSY` al borrar temporales); sola, la copia pasa todo salvo la de T-128 de siempre. Conclusión: dos IA pueden probar a la vez la app abierta; dos suites de Vitest enteras a la vez saturan la PC.
- **Lo que ocupa una copia** de Iridium: 23 MB de código y documentos, 370 MB del Electron que baja `pnpm install` en cada copia y unos 3 MB de lo armado; las librerías de `node_modules` (1,3 GB a la vista) son enlaces duros al almacén de pnpm y no ocupan de más. Un proyecto sin dependencias, lo que pesa su carpeta.
- **Pruebas:** Vitest `app-mapa-archivos.test.ts` (la lista con la de una copia terminada y su carpeta borrada, elegirla, que lo mandado empiece una nueva) y `pa5-copias.test.ts` (borrar con un enlace de carpeta a algo de afuera: con el código viejo lo borraba, ahora no). Playwright `pa5-ventana.spec.ts` suma Anteriores después de Terminar (captura `test-results/pa5-anteriores.png`). Vitest completo: 1464 en verde; con todo junto fallan las de tiempos de siempre (T-128, `vigilar`, 300 proyectos, D-194), que pasan solas. Typecheck y lint sin errores en lo tocado.

### PA-I6 — La ruedita en Frentes (2026-12-03, T-181)
- **Hecho:** `FichaSesion.frente`, mientras trabaja: la carpeta del frente del paso del avance solo (`arrancar` la pasa a `seguir`) y, después, la del último documento de `docs/modulos/<frente>/` que tocó una herramienta (`frenteDeObjeto` en `core/paralelo.ts`, por la ruta o el comando); se olvida al abrir otra conversación. En Frentes, `frentesTrabajando` junta esas fichas con las copias (una copia es de su frente) y la tarjeta lleva la `senal verde` con `sync` girando, el título «Una IA trabaja en este frente» y «una IA trabaja en él» para el lector de pantalla. El motor falso lee `docs/modulos/<x>/estado.md` cuando el mensaje dice «el frente <x>».
- **Pruebas:** Vitest `t181-frentes-trabajando.test.ts` (8: rutas, comandos y barras; lo que no es de un frente; copias y fichas; el avance desde que empieza; el chat cuando toca el documento; sin frente, nada). Playwright `pa5-ventana.spec.ts` suma la ruedita: Galería en paralelo gira, el chat del proyecto en Avisos gira, Notas no, y se va al terminar (captura `test-results/t181-ruedita.png`); con `fs1`, `fs2`, `fs3`, `en-paralelo`, `i8-frentes` y `pa3-toca`, 21/21. Vitest completo: 1472 en verde; las 3 que fallaron con todo junto (T-151, T-128) pasan solas. Typecheck y lint sin errores en lo tocado.
- **Límite:** en el chat del proyecto la ruedita aparece cuando la IA abre un documento del frente, no antes; si en la misma conversación pasa a otro frente, se mueve al último que tocó.

### PA-I6 — Lo que se pone al día con las copias (2026-12-03, hecha)
**Leer antes:** `diseno-tecnico.md` › Parte 3 (puntos 7, 10 y 11).
- **El chat del proyecto (punto 7):** `Paralelo.instruccion(ruta)` es asíncrona; en el proyecto junta lo juntado de sus copias abiertas y terminadas (`terminadas` guarda ahora su `juntado`) y lo compara con el último commit que cambió `docs/estado.md` (`ultimoCambioDeEstado`, `git log -1 --format=%ct`): lo juntado después va en la instrucción (`juntadosSinContar`, `instruccionPonerseAlDia`: «Se juntó el frente en paralelo biblioteca con el proyecto: al empezar, pasá a «En qué estamos ahora» …»). Sin git o sin un `estado.md` commiteado, nada. Terminar ahora anota lo que junta al final (antes lo juntaba sin anotarlo).
- **El avance solo (punto 10):** `DependenciasAvance.paralelo` (`Paralelo.fueraDelAvance`): los proyectos con la IA de una copia trabajando cuentan como con una sesión en marcha, y de cada proyecto con copias quedan afuera los frentes con copia y los que chocan con una (`frentesFueraDelAvance`, de los dos lados del choque; sin mapa, al menos los de la copia). Las rutas se comparan sin mayúsculas ni barras distintas. Lo que terminó de un paso del avance se sigue viendo con `enMarcha` sin las copias: una copia trabajando no demora anotar lo gastado.
- **Novedades (punto 11):** `juntar` devuelve los commits que entraron (`rev-list base..rama` antes del avance rápido) y `copias.json` los suma en `hechos` de la copia (sin repetir, hasta 2000), que pasan a la terminada al terminar. El lector es de NV-I2 (avisado en `modulos/novedades/estado.md`); el `reflog` de las ramas `paralelo/…` lo lee él mientras existan.
- **Lo que faltaba de la UX:** «● 2 trabajando» en la tarjeta de Inicio (PA-7, Las formas): `FichaSesion.deProyecto` en las sesiones de una copia, `enParaleloDe` y `trabajandoEn` (`compartido/avanzando.ts`); con copias trabajando, una sola señal «N trabajando» (o «Trabajando» si es una), sin repetir el «Trabajando» del chat; el avance solo sigue con la suya. Y PA-9, «El frente está hecho»: `CopiaParalelo.hecho` (`frenteHecho`: tiene camino y ningún paso ni rama por hacer, según su `estado.md`, que la copia sí escribe); su conversación muestra el recuadro con **Terminar en paralelo**, sin hacerlo sola.
- **Cambios contra el diseño:** `copias.json` suma `hechos` (los commits) y `juntado` en las terminadas, que el diseño no tenía (punto 11 y punto 7 después de terminar). La instrucción solo llega al abrir la sesión del chat del proyecto (como la de antes): una sesión ya abierta cuando se junta se entera en la próxima conversación o al volver a abrir Iridium.
- **Pruebas:** Vitest `tests/pa6-al-dia.test.ts` (15): sin disco, qué frentes deja afuera el avance (con choques de un solo lado), los juntados sin contar, la instrucción con uno y con varios, los commits con su tope, `copias.json` con lo nuevo y uno de PA-I5, `frenteHecho` y la cuenta de la tarjeta; con repositorios de verdad, la instrucción antes y después de juntar y de commitear el `estado.md` general, una copia terminada que sigue contando con sus dos commits (uno juntado por Terminar), un proyecto sin `estado.md` commiteado, `fueraDelAvance` y `AvanceSolo` (toma otro frente del mismo proyecto y no el de la copia ni el que choca; con la IA de la copia trabajando, otro proyecto); y los casos raros de abajo. `pa5-copias.test.ts`, al día con lo nuevo. Playwright `pa5-ventana.spec.ts` suma «2 trabajando» en Inicio (captura `test-results/pa6-dos-trabajando.png`) y el teclado con «El frente está hecho» (captura `test-results/pa6-frente-hecho.png`); con `en-paralelo`, `fs1` a `fs3`, `i8-frentes`, `ma2`, `or4-mapa` y `pa3-toca`: 32/32. Vitest completo: 1494 en verde; con todo junto fallaron dos de siempre (T-151, la de GitHub) y dos nuevas por tiempo (ahora con 60 s), que pasan solas. Typecheck y lint sin errores.

### PA-I7 — Ponerse al día en el avance solo (2026-12-05, T-188, D-273)
- **Hecho:** `core/avance.ts` suma `AlDiaSolo` (ruta, nombre y las novedades de la tarjeta), la elección `al-dia`, `tamanoAlDia` (chico hasta tres, mediano con más), `TEXTO_AL_DIA` y su clave (un paso sin carpeta: lo tomado se rearma de `arranques.json` como los demás y no se repite en 12 horas); `elegirPaso` la pone después de la Bandeja y antes de la revisión; `textoDe`, «Avance solo: » + `mensajePonerseAlDia`. `app/avance.ts`: la dependencia `alDia`, filtrada como la revisión (apagado, usado, trabajando) y anotada como paso del frente «Framework». `ipc/puente.ts` la arma con `framework.novedades` de cada tarjeta y lee los proyectos una vez para pasos, revisiones y al día (antes, dos veces por mirada). `core/sesiones.ts`: la instrucción ya no dice «no son para ahora» sin excepción. El framework: `SKILL.md` › El avance solo, qué hacer con ese mensaje (no pide nada a los proyectos: sin novedad).
- **Pruebas:** Vitest `tests/t188-al-dia-solo.test.ts` (7: el orden en la fila, los tamaños y lo libre, el mensaje con la fecha de la última, la instrucción; `AvanceSolo` lo toma, lo anota, no lo repite en 12 horas y sí después; no toca uno apagado ni uno en uso). Con `fs2-avance`, `fs4-revision`, `en-paralelo`, `pa2` y `pa6`: 94/94.

### PA-I8 — El motor del avance solo en paralelo (2026-12-05, T-189, D-274)
**Leer antes:** `diseno-tecnico.md` › Parte 4 y `ux.md` › Parte 4.
- **Hecho:** `core/avance.ts`: `LugarLibre`, `lugarDe` (la carpeta libre; la carpeta con `soloFrentes` si trabaja una copia; una `copia` si en la carpeta trabaja un paso del avance de un frente; nada con tu chat en la carpeta, con un paso del avance que no es de un frente, en el proyecto que usás o con el interruptor apagado y la carpeta ocupada), `vaEnLugar` y `PasoSolo.enCopia`; el ajuste `frentesEnParalelo` (prendido de entrada, también en un `config.json` de antes). `app/avance.ts`: `enCurso` por lugar con su proyecto y su frente; la fila arma el lugar de cada proyecto una vez y pide los frentes del mapa y cuáles pueden abrir copia solo si hacen falta; la Bandeja, ponerse al día y la revisión solo con la carpeta libre y sin copias trabajando; `empezar` abre la copia (`CopiasDelAvance.abrir`) y arranca la sesión ahí con la línea de las dependencias; si no se pudo, el renglón queda `fallo` (no se repite en 12 horas, no entra al aviso); `terminado` cierra la copia del paso. `app/paralelo.ts`: `abrirParaElAvance` (sin mandar nada, `porAvance`), `cerrarDelAvance` (junta y, con todo juntado, `terminar`), `delUsuario` (si le escribís, deja de ser del avance), la vuelta cierra las del avance quietas desde hace 5 minutos (lo que esperaba tu chat o quedó al cerrar Iridium), `alTerminar` olvida la conversación de una copia borrada, y la línea de la otra IA en la instrucción de las copias y del proyecto con copias (D-274 › 9). `copias.json` › `porAvance`; `arranques.json` › `copia` y el resultado `fallo`. `ipc/puente.ts` arma `copias` con el mapa y `Paralelo`; una copia arranca sin ponerse al día con GitHub. Ajustes › Capacidades › Avance solo: el interruptor **Frentes en paralelo** con su nota; «A la vez» dice «IA a la vez, contando las copias» con él prendido.
- **Cambios contra el diseño:** el ajuste va con su interruptor en esta iteración (la ruta lo pedía acá). La vuelta no cierra una copia del avance recién abierta: espera 5 minutos desde que se abrió, así no la borra entre que se crea y su IA empieza.
- **De paso:** `fs2-avance`, `en-paralelo` y `oa2-codex-solo` (Playwright) fallaban desde T-188: sus proyectos de prueba tenían una fecha de framework vieja y el avance primero se ponía al día; ahora usan una fecha al día.
- **Pruebas:** Vitest `tests/pa8-avance-copias.test.ts` (15: `lugarDe` y `vaEnLugar` con cada caso; el ajuste; el motor con copias falsas: Galería en la carpeta y Avisos en una copia, que se cierra al terminar; con «A la vez» en 1, el interruptor apagado o sin copias, no abre; un frente que choca, sin «Toca» o que no puede por git, tampoco; con la Bandeja o tu chat en la carpeta, nada; con la copia trabajando y la carpeta libre, ni el Núcleo ni la Bandeja; una copia sin juntar deja afuera su frente y los que chocan; la copia que no se pudo preparar queda `fallo` sin repetirse; con repositorios de verdad, la copia del avance se junta y se borra, queda con algo sin commit o la IA trabajando, la de a mano no se toca, la que es tuya no se cierra y la vuelta cierra la quieta recién a los 5 minutos). Playwright `tests/e2e/pa8-avance-copias.spec.ts` (2, con un repositorio de verdad: Galería en la carpeta y Avisos en una copia de los datos de Iridium, que al terminar se junta, se borra con su rama y queda en las terminadas; apagado, uno después del otro en la carpeta; captura `test-results/pa8-dos-en-alfa.png`) y `en-paralelo.spec.ts` › Ajustes con el interruptor (captura `test-results/pa1-ajustes.png`); con `fs1`, `fs2` y `oa2`: 13/13. Vitest completo: 1618 en verde. Typecheck y lint sin errores.
- **Visto en la prueba:** la tarjeta de Alfa dice «Avanzando sola · Ver las fotos» y «Trabajando» en vez de «2 avanzando solas»; la cabecera y el aviso al volver ya cuentan los dos. Lo arregla PA-I9.

### PA-I9 — Lo que se ve del avance solo en paralelo (2026-12-05, T-189, D-274 › 8)
- **Hecho:** `compartido/avanzando.ts` suma `copiasTrabajandoDe` (las fichas de las copias de un proyecto que trabajan), `trabajoEn` (los pasos del avance de la carpeta y las copias, cuántas IA son tuyas y una línea por IA), `textoAvances` («Avanzando sola · …» o «N avanzando solas · a, b») y `rutasDelAvance` (las conversaciones del avance de un proyecto, la carpeta y sus copias). La tarjeta recibe las fichas de sus copias en vez de un número: todas del avance, `SenalAvance` con los pasos (el título, uno por línea; la etiqueta para el lector, «2 avanzando solas: a, b»); con una tuya, `SenalVarias` con el detalle de cuál es cuál. **Frenar el avance** (`MenuTarjeta`) detiene cada conversación de `rutasDelAvance`, y su título dice «Detiene los 2 pasos». `CopiaParalelo.porAvance` llega a la ventana y el selector suma el robot (`.sola-paralelo`) y «del avance solo» para el lector. El aviso al volver: `RenglonArranqueVista.enCopia` y `sinJuntar`; `Arranque` busca la conversación de un paso en una copia en la carpeta de la copia (antes la buscaba en la del proyecto y el renglón quedaba sin estado) y pregunta `copiaSinJuntar` (en el puente, la copia de `copias.json` con `choca`); `Avisos.tsx` escribe «en paralelo · » y, en ámbar, «no se pudo juntar · ».
- **Cambios contra el diseño:** Frenar por proyecto se resuelve en la ventana (detiene cada conversación con el detener de siempre), sin canal nuevo en el puente.
- **Pruebas:** Vitest `tests/pa9-avance-se-ve.test.ts` (7: dos del avance en un proyecto, uno como antes, tu chat con una copia del avance, una terminada y una tuya; Frenar con la carpeta, las copias, tus conversaciones y otro proyecto; el aviso con «en paralelo», la conversación buscada en la copia y «no se pudo juntar»). Playwright `tests/e2e/pa9-avance-se-ve.spec.ts` (2, con un repositorio de verdad: Alfa con Galería en la carpeta y Avisos en una copia, la tarjeta «2 avanzando solas» con los dos pasos y sin «Trabajando», y al terminar el aviso con «en paralelo» solo en el de la copia, capturas `test-results/pa9-dos-avanzando.png` y `pa9-aviso.png`; el selector con el robot en la copia y Frenar el avance desde Inicio, que detiene los dos, capturas `pa9-selector.png` y `pa9-frenado.png`); con `pa8-avance-copias`, `en-paralelo`, `pa5-ventana`, `fs1` y `fs2`: 18/18. Vitest completo: 1625 en verde. Typecheck sin errores; lint sin errores en lo cambiado.

## Calidad de la parte 6 (paso 8, 2026-12-13, PA-I12)
**Historias.** La ruta del hito en el Mapa, lo que toma el avance solo, la revisión y el control tienen su prueba (`tests/t165-ruta-hito.test.ts`); lo que se ve con el uso lo probaste en Q-480.

**Casos raros.** `tests/t165-ruta-hito.test.ts` › los casos raros (paso 8) suma ocho. Bien sin cambiar nada: el documento con fin de línea de Windows; una ruta de ejemplo dentro de un bloque de código (no cuenta como la ruta: la revisión pide la de verdad); «Hito actual» desactualizado con la tabla ya en el hito siguiente (toma del que la tabla dice en curso); el paso a operación con la fila del 9 todavía en curso (no toma nada de ahí). **Encontrados y arreglados:**
- El 5 y el 6 a la vez: el avance tomaba de los dos, pero el Mapa mostraba solo la ruta del de «Hito actual». Ahora el otro hito en curso muestra su ruta debajo (`caminoDeHitos`, `rutaDelHito`).
- Un visto bueno del portón marcado `sola` por error: el control lo marcaba, pero el avance lo habría tomado igual. Ahora `pasosDelHitoEnCurso` nunca lo toma.
- El hito recién empezado, sin su documento todavía: la revisión no decía nada (solo miraba documentos que existen). Ahora dice «el hito en curso no tiene ruta: 4 — UX (`docs/04-ux.md`)» y la IA lo escribe con su ruta.
- La revisión pedía el tamaño del visto bueno, que el avance nunca toma (el comentario decía lo contrario que el código): ya no.
- Un paso de un frente que espera «los hitos 5 y 6» no se reconocía como esperando un hito; ahora llega con el 5 (`hitoQueEspera`).

**Accesibilidad.** En el camino del Mapa (hitos y frentes), el estado de cada paso era solo el color. Ahora el lector de pantalla lo oye después del nombre («Las preguntas del hito, hecho»; «descartado»; «es el que sigue»), con un texto que no se ve, y en los que son botones (los hitos, los pasos con su sección) también como descripción al llegar con Tab; el nombre queda igual. Con el teclado, desde el hito Tab llega a «Te espera · Q-15» (los pasos del hito no abren nada y no detienen el foco) y Enter lleva a la Bandeja. Lo comprueba `tests/e2e/pa12-calidad.spec.ts` (también las dos rutas del 5 y el 6; capturas `test-results/pa12-calidad-hito.png` y `pa12-calidad-5-y-6.png`).

**Seguridad (P2).** Sin superficie nueva: la ruta del hito solo se lee como texto; el documento que la revisión nombra sale de la tabla de hitos y no se abre ni se crea desde Iridium (lo escribe la IA en su sesión).

**Verificado:** Vitest entero 2296 de 2297 (la de publicar en GitHub, `d081`, falló por tiempo con todo junto y pasa sola); `pnpm typecheck`; `pnpm lint` sin errores; las e2e del Mapa y los frentes (`pa12-calidad`, `ma2-mapa`, `i4-tres-paneles`, `i8-frentes`, `fs1-avance`, `fs3-tablero`, `co6-sin-armar`, `d061-chat-legible`, `pg-calidad`) pasan. Las del celular no corren en esta copia (le faltan las dependencias de `movil/`). Las pruebas viejas que leían el texto entero de un paso ahora leen su nombre; la de Capacidades (`fs1-avance` › T-122) seguía esperando lo de antes de T-246 (los chicos con 2 pasos ya cuentan) y quedó al día.

## Criterios de T-463, segunda parte (E-207), que nada se estanque sin aviso
Se comprueban con el motor falso, el reloj de prueba y proyectos chicos, usando las herramientas del conector (`encargo`, `correr`, `turno`, `cola`, `frentes_ver`) como las usan el chat del proyecto y los frentes.
- Un encargo que lleva 61 minutos esperando el mismo turno despierta al chat del proyecto una vez; si sigue igual, otra a las 2 horas. Uno que lleva 50 minutos no lo despierta.
- Dos corridas seguidas terminadas con error lo despiertan enseguida, una vez. Una corrida que sale bien pone la cuenta en cero, y una que Iridium cortó por colgada no cuenta.
- El mensaje dice cuál es, qué espera y desde cuándo, quién tiene ese turno, qué corridas fallaron y quiénes dependen de él. Varios a la vez van en un solo mensaje.
- Con la cola frenada por el usuario, la cola o el encargo detenidos por el Director, o el chat detenido por el usuario, no despierta a nadie.
- Estos avisos no cuentan para el límite de tres despertares sin que se cierre nada, y llegan aunque ese límite ya se haya cumplido.
- Después de dos corridas con error, la tercera no corre aunque las pruebas estén libres: espera lo que diga el Director. Si dice que siga, corre; si le escribe retirando el pedido, no corre y al frente le llega el mensaje; si lo cierra, sale de la fila.
- Si el Director no contesta, la tercera corrida sigue sola al cumplirse el plazo, también si Iridium se reabrió en el medio.
- Al reabrir Iridium no se repite lo que ya se dijo.
- El chat del proyecto pide una corrida de pruebas sin tener la carpeta y con las pruebas ocupadas: queda en la fila por orden de llegada, otro frente recibe la carpeta mientras tanto, y al terminar se lo despierta con el resultado.
- Esa corrida usa una foto del último commit: no ve lo que está sin guardar en la carpeta, y lo que se guarde mientras corre no la cambia.
- El chat puede retirar esa corrida mientras espera, y pedir la carpeta aunque la tenga en la fila o corriendo.
- `frentes_ver` muestra lo que lleva más de una hora, las corridas con error que esperan una decisión y hasta cuándo, y la corrida que pidió el chat. La guía del Director cuenta las tres cosas.

## Criterios de E-213, la cola desde Frentes › Ahora (T-441)
Con la app abierta y el motor falso, en un proyecto por encargos.
1. Por empezar y cada fila se ven en el orden en que se reparte, también el que puso la IA del proyecto con `encargo` › ordenar. Cada uno lleva su lugar; el que no empezó dice qué le falta, y el que es para empezar a mano lo dice.
2. Mover uno cambia quién sigue de verdad, se ve en `frentes_ver` y se conserva al reabrir. Lo que ordena la IA del proyecto se ve en la pantalla sin tocar nada.
3. Todo se hace con el teclado: se llega con Tab, se mueve con Enter varias veces seguidas sin perder el foco, también en las puntas.
4. «Empezar ya» arranca uno de la cola con el tope lleno.
5. Si no puede (otro cambia lo mismo y no se mezcla, o espera a otro), lo dice con las palabras que recibe la IA del proyecto, queda primero, y se puede volver a la cola.
6. Uno empezado a la fuerza con las pruebas ocupadas arranca y espera en la fila como los demás: no le quita el turno a nadie.
7. Con la cola detenida por la IA del proyecto se ve desde cuándo, por qué y qué falta que termine; «Soltar la cola» la suelta y todo sigue en el mismo orden. Con algunos encargos detenidos, cada uno dice por qué y se suelta solo o con los otros.
8. Una corrida que pidió el chat del proyecto se ve en su lugar mientras espera, y ninguna fila salta un número ni repite uno.
9. La IA de un frente abierto a mano sale en Trabajando mientras responde y se va al apagarse. Uno con encargo no sale dos veces.
10. Una orden que mide sola y espera el motor o la carpeta que tiene otro lo dice, con que va a medir sin nada al lado, en su renglón de Ahora y en `frentes_ver`.
11. A 1440×900 y a 1024×700 se lee entero: nada cortado ni encimado, y los botones se alcanzan.

## Criterios de T-441 (E-189), la cola que dirige el Director
Se comprueban con la app abierta, el motor falso y proyectos de prueba chicos, usando las herramientas del conector (`encargo`, `cola`, `frentes_ver`) como las usa el chat del proyecto.
- Detener la cola con un programa corriendo y otros en la fila: el programa termina, nadie toma el turno que deja, no se abre ni se despierta a ningún encargo, y al soltarla siguen en el mismo orden.
- Detener encargos sueltos frena solo a esos: los demás siguen, y al soltarlos conservan su lugar.
- Con la cola detenida, `frentes_ver` dice desde cuándo, por qué y qué falta que termine.
- Con una versión lista, pedir «detener, ponerla y seguir» reinicia Iridium apenas termina lo que se cortaría, aunque la PC se use para otra cosa, y al volver a abrir la cola sigue sola y se le cuenta al chat.
- Sin una versión lista, el pedido se rechaza, dice por qué y la cola no queda detenida. Si la versión no llega a entrar, la cola se suelta sola y lo dice un aviso y el chat.
- Un encargo se deja para empezar ya, a la cola o para empezar a mano, y se puede cambiar después mientras no empezó. El de empezar a mano no arranca solo.
- A la fuerza arranca aunque haya tres en la fila y otros delante en la cola; no toma un turno ocupado, y si no puede arrancar la respuesta dice por qué.
- Con tres encargos a medias en la fila el cuarto queda en la cola, y entra cuando bajan a dos. El tope se puede cambiar.
- Un encargo con una condición (a partir de una hora, con la fila libre, con un mínimo de uso disponible) no arranca hasta que se cumple, y `frentes_ver` dice cuál le falta.
- `frentes_ver` dice «en la fila», con su lugar y desde cuándo, de un encargo cuya IA está apagada y espera un turno: nunca «trabajando».
- `frentes_ver` con `registro` muestra por día cuánto esperó cada encargo en la fila, cuántas esperas pasaron de una hora y qué tope había.
- Un paso de la lista de lo que se puede repartir entra a la cola como encargo de su frente; uno que no se puede repartir, no, y dice por qué.
- Al reabrir Iridium siguen el orden, las condiciones, lo detenido, el tope y quién está en la fila. Un `encargos.json` de la versión anterior se lee entero.

## Criterios de T-436 (E-185), avisar cuando un juntado queda frenado
Se comprueban con la app abierta, el motor falso y proyectos de prueba chicos, usando las herramientas del conector como las usa una IA. El freno puede hacerse pasar por más viejo cambiando `desde` en `copias.json` con la app cerrada.
- Si un encargo pide la carpeta y el proyecto tiene sin guardar en git un archivo que él trae, a los 10 minutos sale un solo aviso de Windows que dice por qué, qué archivo es y cuántos encargos frena, contando los que esperan detrás.
- El mismo aviso le llega al celular.
- Al reabrir Iridium con el freno todavía ahí, el aviso sale una vez más.
- En Frentes › Ahora el encargo figura en «Frenados», y «Te necesita» dice por qué, el archivo y qué hacer. `frentes_ver` lo dice también.
- En un proyecto que no trabaja por encargos, un frente con su copia frenada por lo mismo también avisa, y en Frentes se ve frenado.
- Al guardar el archivo en git, el freno se va solo de Frentes, de `frentes_ver` y del celular, y el trabajo entra al proyecto.
- Mientras sigue frenado, Iridium no guarda ni deshace nada en la carpeta del proyecto.
- Al anotar una pregunta, un trabajo o una decisión, la respuesta le recuerda a la IA guardar ese archivo en git con su trabajo.

## Criterios de T-385 (E-151)
Se comprueban con repositorios de prueba chicos y las funciones con las que Iridium junta una copia y le trae lo del proyecto.
- La misma lista con final de línea de Windows de un lado y de Unix del otro, con un ítem nuevo en cada lado, queda una sola vez y con los dos ítems, al llevar la copia al proyecto y al traer el proyecto a la copia. Vale para `docs/trabajo.md` y `docs/decisiones.md`, y sin importar qué lado tiene cuál.
- Al juntar así, los demás archivos conservan su final de línea y la configuración de git del proyecto no cambia.
- Si la unión sumaría códigos repetidos, no entra: el proyecto y la copia quedan como estaban, y el mensaje nombra los códigos y dice cómo seguir.
- Siguiendo lo que dice el mensaje, la copia se junta.
- Una unión hecha a mano en la copia que dejó códigos repetidos tampoco entra al proyecto.
- Un código que ya estaba repetido en el proyecto no frena.

## Criterios de T-387 (E-144)
Se comprueban con repositorios y carpetas de prueba chicas, usando las herramientas del conector (`encargo`, `turno`, `correr`, `encargo_cerrar`) como las usa una IA.
- Entregar una carpeta de la que la copia tiene un solo archivo deja en el proyecto todos los demás, y la papelera guarda solo el que se pisó.
- Una carpeta del proyecto más grande que la papelera no frena la entrega si lo que se pisa entra.
- Un archivo cambiado de los dos lados frena la entrega, lo dice y no se lleva ninguno.
- Un archivo del proyecto se borra solo si se lo nombra para borrar, y queda en la papelera. Que falte en la copia no lo borra.
- Lo que un encargo dice que se arma en el proyecto no se exige en la copia para dar la carpeta, y no vuelve a la copia al soltarla.
- Si el encargo pedía entregar algo que no está en la copia, el frente lo corrige al pedir la carpeta y la recibe.
- Un pedido en espera se corrige sin perder su lugar en la fila.
- Un pedido en espera se cancela, y cuando la carpeta queda libre no se le da ni queda tomada. Vale también para una orden que esperaba.
- Lo que lee la IA (la descripción de las herramientas, el primer mensaje y la guía del encargo) explica todo esto y coincide con lo que pasa.

## Calidad de la parte 3 (paso 8, 2026-12-03)
**Historias.** PA-6 a PA-9 tienen su prueba: `tests/pa4-numeros.test.ts`, `pa5-copias.test.ts`, `pa6-al-dia.test.ts`, `t181-frentes-trabajando.test.ts` y `tests/e2e/pa5-ventana.spec.ts`. Lo que solo se ve con el uso (un frente en paralelo con la IA de verdad mientras usás el chat del proyecto), en Q-387.

**Casos raros.** Además de los de PA-I5 (un choque de verdad, cambios sin commit, otra rama, la copia borrada a mano, terminar con dependencias y con enlaces de carpeta, dos suites a la vez): Iridium cerrado a mitad de juntar deja un merge a medias en la copia, y la vuelta siguiente lo deshace y junta en la otra; el proyecto borrado o movido con una copia abierta no rompe la vuelta (queda esperando, anotado en el registro) y su frente sigue fuera del avance hasta Quitar; un `copias.json` de PA-I5 se lee igual. Sin cambiar el motor.

**Accesibilidad.** **Trabajar en paralelo** se alcanza y se toca con el teclado; el selector se abre con Enter o Alt+↓ con el foco en la elegida, las flechas recorren y el lector oye «En paralelo: Galería, quieta» (o trabajando, te dejó algo, la copia ya no está); Esc cierra y vuelve al botón; el cuadro de Terminar empieza en Cancelar; «El frente está hecho» se anuncia (`role="status"`); la tarjeta de Inicio se lee con «2 trabajando». **Encontrado y arreglado:** al elegir una conversación en el selector, la conversación se arma de nuevo y el foco se perdía; ahora vuelve al selector nuevo (`Menu.enfocar`). Lo comprueba `pa5-ventana.spec.ts` › con el teclado.

**Seguridad (P2).** Sin superficie nueva: lo nuevo de `copias.json` se valida al leerlo (solo hashes de git); la instrucción del chat del proyecto lleva solo las claves de los frentes de `copias.json`; los comandos de git van con sus argumentos tal cual, sin consola.

## Calidad de las partes 1 y 2 (paso 8, 2026-12-02)
**Historias.** Las de la parte 1 (los ajustes, varios a la vez, el proyecto que usás, la tarjeta, Frenar el avance y el aviso) y la de la parte 2 (qué toca y qué choca) tienen su prueba (`tests/en-paralelo.test.ts`, `tests/pa2-en-paralelo.test.ts`, `tests/pa3-toca.test.ts`, `tests/e2e/en-paralelo.spec.ts`, `tests/e2e/pa3-toca.spec.ts`); lo que solo se ve con el uso lo probaste en Q-354.

**Casos raros.** `tests/en-paralelo.test.ts` › los casos raros (paso 8) suma ocho, todos bien sin cambiar el motor: «A la vez» bajado de 2 a 1 con dos en marcha (no toma otro hasta que terminen los dos); apagar el avance con pasos en marcha (los deja terminar, anota lo gastado y no toma más); `arranques.json` roto (lo guarda como `.roto`, empieza uno nuevo y sigue); la conversación que no se pudo abrir (lo dice el registro, libera el lugar y no insiste con ese paso en 12 horas); leer el uso que falla (lo anota y vuelve a probar a la mirada siguiente); abrir en pantalla el proyecto que avanza (no lo corta) y archivarlo (el paso termina y se anota); y cerrar Iridium con pasos en marcha (deja de mirar).
**Cómo se comporta, a propósito:** si le escribís a una conversación que abrió el avance, la tarjeta pasa a decir «Trabajando» (es tuya) pero el avance la sigue contando en «A la vez» y en las reservas hasta que termina: es lo conservador (no te deja sin uso) y dura lo que dura esa sesión.

**Accesibilidad.** La tarjeta que avanza se lee con su paso entero («… avanzando sola: Ver las fotos de …») y **Frenar el avance** se alcanza sin mouse: foco en la tarjeta, Mayús+F10, las flechas y Enter; al frenarlo, el lugar lo toma otro proyecto y ese paso no vuelve enseguida. Los dos ajustes tienen su nombre (ya probado en PA-I1). **Encontrado y arreglado:** en Frentes, «No va a la vez con Avisos: los dos tocan … y 1 más» solo mostraba el resto al pasar el mouse; ahora el lector de pantalla lo lee entero. Lo comprueban `tests/e2e/en-paralelo.spec.ts` › paso 8 (captura `test-results/pa-calidad-frenar.png`) y `tests/e2e/pa3-toca.spec.ts`.

**Seguridad (P2).** Sin superficie nueva: cada paso corre en su proyecto, como el avance de antes (D-178), y nunca en el que usás; «Toca» solo se compara como texto, nunca se usa como ruta para leer ni como comando; `arranques.json` es local, se valida al leerlo y, roto, se aparta.

**Verificado:** `pnpm test` (1295 pasan; la de la ventanita de actualizar, T-128, falla con todo junto y pasa sola, como antes; la de D-194 de este frente esperaba poco con la suite cargada y ahora espera más), `pnpm typecheck`, `pnpm lint` y las e2e del avance, Frentes, el Mapa y Capacidades (`en-paralelo`, `fs1` a `fs3`, `ma2`, `or4-mapa`, `pa3-toca` y `pa4-capacidades`: 26/26; la nueva de teclado deja solo dos proyectos con pasos «sola», porque con tres el tercero seguía trabajando al cerrar).

## Próximo paso
Lo de `auditoria-esperas.md` está hecho: las marcas (T-440), la cola del Director y su pantalla (T-441) y el aviso de lo que se estanca (T-463); de ahí quedó T-482, chico. Lo aprobado el 2026-12-30, por encargos, ya está, también T-404 y T-436. Sigue PA-I21, segunda parte: que Iridium reparta solo de la lista que ya arma, con la entrada a la cola que dejó T-441 (T-339, `director-tecnico.md` › PA-I21). Antes, decidir si vale no repetir un paso en 12 horas o los dos fallos de `director.md` › 10, y mirar que lo que apagaste antes de prender los encargos no lo frene sin que se vea. Cada paso cierra con sus pruebas y, si cambia la pantalla, con el evaluador aparte.
Al medir T-357 se usan proyectos de prueba propios, nunca los del usuario, y sin ventanas a la vista; con el resultado se le saca el `depende` al paso que sigue o se descarta.
Las partes 1 a 6 están cerradas (2026-12-13, 1.12.0); lo que salga del uso va a `trabajo.md` con `Frente: En paralelo` y a esta ruta.
**Leer antes:** para T-357, `encargos.md` › Las reglas; para PA-I21 en adelante, `director-tecnico.md`, `director.md` › 6 y 10, `ux.md` › Parte 7 y, en el código, `src/main/core/encargos-textos.ts` y `src/compartido/avanzando.ts`.
