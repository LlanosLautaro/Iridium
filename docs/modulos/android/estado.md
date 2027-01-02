# Estado del módulo: Android

**Tipo:** producto hermano (Iridium en el celular, con el puente PC–celular)
**Última actualización:** 2027-01-01
**Nivel de protección:** hereda P2 (abrir la PC a la red se mide en la definición; la red de la casa, D-297)
**Toca:** `src/main/puente/` · `src/compartido/anotado.ts` · `movil/src/compartir.ts` · `movil/src/compartido.ts` · `tests/compartir-celular.test.ts` · `tests/e2e/compartir-movil.spec.ts` · `src/main/core/certificado.ts` · `src/main/infra/certificado-celular.ts` · `tests/cifrado-celular.test.ts` · `tests/e2e/cifrado-movil.spec.ts` · `src/main/core/celular.ts` · `src/main/app/celular.ts` · `src/main/infra/celular.ts` · `src/main/infra/red-local.ts` · `src/main/infra/app-celular.ts` · `src/compartido/celular.ts` · `src/renderer/marco/ajustes/Celular.tsx` · `tests/idea-celular.test.ts` · `tests/e2e/idea-movil.spec.ts` · `tests/an1-celular.test.ts` · `tests/an2-celular.test.ts` · `tests/an4-celular.test.ts` · `tests/celular-icono-trabajando.test.ts` · `tests/errores-celular.test.ts` · `movil/src/errores.ts` · `tests/avance-celular.test.ts` · `tests/busqueda-celular.test.ts` · `tests/e2e/busqueda-movil.spec.ts` · `tests/e2e/avance-movil.spec.ts` · `tests/e2e/an4-movil.spec.ts` · `tests/e2e/an1-celular.spec.ts` · `tests/e2e/an1-movil.spec.ts` · `tests/e2e/an2-movil.spec.ts` · `src/main/core/apk-proyecto.ts` · `src/main/core/control/apk.ts` · `src/main/infra/apk-proyectos.ts` · `tests/apps-celular.test.ts` · `tests/e2e/apps-movil.spec.ts` · `recursos/plugins/iridium/skills/biblioteca/recetas/apk-al-celular.md` · `movil/` · `tests/conversacion-celular.test.ts` · `tests/t250-citado-celular.test.ts` · `tests/e2e/conversacion-movil.spec.ts` · `tests/diseno-celular.test.ts` · `tests/e2e/proyecto-movil.spec.ts` · `tests/avisos-celular.test.ts` · `tests/e2e/avisos-movil.spec.ts` · `tools/telefono.ts` · `tests/telefono/` · `playwright.telefono.config.ts` · `tests/frentes-celular.test.ts` · `tests/e2e/frentes-movil.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-358 B: una app Android propia, D-237) | `propuesta.md` |
| 2. Definición | hecho (Q-359 A, D-238) | `definicion.md` |
| 3. Investigación | hecho (T-13, 2026-12-03) | `investigacion.md` |
| 4. UX | hecho (las maquetas aprobadas en Q-371; sin la hora arriba, R-142) | `ux.md` |
| 5. Diseño técnico | hecho (D-255; la app con Capacitor, Q-382 A, D-260) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | en curso (AN-I1, AN-I2 y AN-I4 hechas y probadas por la Wi-Fi de la casa, con lo que avanzó solo, encontrar la PC sola y el cifrado: Q-437, Q-439, Q-442, Q-443, Q-444 y Q-454; y los errores del celular, T-226; la firma no se respalda, D-315) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2027-01-01, los comandos del chat, plegados (E-155, T-350):** mientras la IA trabaja se ven todos; al terminar quedan en una línea, «Proceso», que se abre al tocarla, como en la PC. Si leías más arriba, no se mueve; si falló o la frenaste sin respuesta, quedan a la vista. Un trabajo largo llega entero, hasta 400 entradas, con la próxima versión de Iridium en la PC. Lo miró otra IA dos veces (`evidencia/T-350.md`): queda un detalle menor, el tiempo de «Proceso» cuando Iridium le hace corregir algo a la IA; lo corregido después de la segunda lo cubren pruebas automáticas. App 0.29.0, publicada en la PC.
**2027-01-01, el celular avisa del archivo que no cuenta (E-146, T-338):** si una pregunta ya tiene un archivo de respuesta con otro título o vacío, el celular lo muestra con su motivo; Enviar no lo pisa y «Reemplazar con la mía» guarda la tuya. Una app de antes tampoco lo pisa: la frena la PC. De paso, una respuesta En espera que se abre de nuevo conserva sus fotos, y el APK se arma también desde la consola de Windows. Lo comprobó otra IA (`evidencia/T-338.md`, 8 de 8), sin prueba tuya. App 0.28.0. Lo que se vio de paso quedó como idea en T-466.
**2026-12-23, el chat general desde el celular (avance solo, AN-I16, T-320, D-397):** arriba de la lista de Proyectos, «Chat general» abre la misma conversación que en la PC está al lado de la grilla, con su cola, el reloj, el modelo y el uso; no tiene Continuar. De paso, en la PC y en el celular, un turno cortado ahí ya no nombra Continuar. Lo comprobó otra IA (`evidencia/AN-I16.md`). App 0.23.1, publicada en la PC; la miras en Q-562.
**2026-12-23, los frentes desde el celular (avance solo, AN-I15, T-320, D-396):** en Pendientes de un proyecto, «Ver los frentes» abre los mismos frentes que la PC, en el mismo orden; cada uno dice qué sigue, si avanza solo y qué te espera. Tocar uno muestra su camino y deja contestar sus preguntas. Lo comprobó otra IA (`evidencia/AN-I15.md`). App 0.22.1, publicada en la PC; la miras en Q-561.
**2026-12-23, el modelo enseguida y el aviso de más (avance solo, AN-I14, T-324):** al elegir otro modelo, el chat lo dice al momento, y vuelve al de antes si la PC no lo acepta. «Tu PC no responde» ya no sale por un pedido viejo ni por volver de otra app; con la PC cerrada sale igual que antes. Lo comprobó otra IA (`evidencia/AN-I14.md`, 5 de 5), sin prueba tuya. App 0.21.2, publicada en la PC.
**2026-12-23, un Android emulado para las pruebas (AN-I13, D-393):** la app se prueba instalada en un teléfono sin ventana dentro de la PC (`tools/telefono.ts`, `tests/telefono/`). Mostró que Atrás cerraba la app desde cualquier pantalla: arreglado, app 0.21.1. El evaluador hizo ahí las cinco pruebas que te esperaban y anduvo todo; lo que es tu ojo quedó junto en Q-559.
**2026-12-23, el avance solo desde el celular (avance solo, AN-I12, T-320, D-392):** Pendientes de un proyecto tiene el mismo interruptor de la PC, y **Frenar** al lado de lo que trabaja solo, también si va en una copia en paralelo. Apagarlo no corta lo de ahora. «Días anteriores» abre lo de los últimos 7 días, también sin la PC. App 0.21.0; la pruebas en Q-558.
**2026-12-23, el Chat con sus controles (avance solo, AN-I11, T-320, D-391):** una línea arriba del cuadro dice el modelo y el uso, y cada uno abre su hoja. Desde el reloj se sigue una conversación anterior, que pasa a ser la de ahora también en la PC, y se abre la de un frente que trabaja en paralelo para escribirle. App 0.20.0; la pruebas en Q-557.
**2026-12-23, la pregunta y el chat completos en el celular (avance solo, AN-I10, T-320, D-390):** las maquetas que cita una pregunta se ven en miniatura y se abren ahí mismo; una respuesta lleva hasta cinco fotos; el chat se lee con negritas, listas, tablas y enlaces, y tocar una pregunta que dejó la IA la abre. De paso: corregir desde el celular una respuesta con imágenes ya no las borra. App 0.19.0; la pruebas en Q-556.
**2026-12-23, una idea entera en el celular (avance solo, AN-I9, T-320, D-389):** tocar una idea la abre con su nota, sus fotos y lo que recomienda la IA, y ahí la apruebas, la rechazas (con el porqué, si quieres) o la comentas. Sin la PC queda en espera y sale sola; si cambió en la PC, queda lo de la PC. App 0.18.0; la pruebas en Q-555.
**2026-12-23, el celular comparado con la PC (T-320):** la lista de lo que falta, en orden, está en `paridad.md` y sus pasos en la ruta. Hasta dónde igualar se decide en Q-554.
**2026-12-23, un chat nuevo desde el celular (AN-I8, T-320, D-388):** el ＋ del Chat, al lado del reloj, abre una conversación en blanco que empieza con lo que mandes. Con la IA trabajando no corta nada: dice cuándo se puede. Comprobada por otra IA; la pruebas en Q-553. Sigue comparar el celular con la PC (T-320), sola.
**2026-12-22, cómo grabar ideas habladas (avance solo, T-298):** se puede, sin nube. El celular graba, y tu PC lo pasa a texto con un programa gratis: 10 minutos en 21 segundos, con unas 6 palabras mal de cada 100 en voces leyendo (falta probar alguien hablando suelto). Medido en S-16; el detalle, en `investigacion.md` › 6. Las dos pantallas están dibujadas (`movil-grabar`, `movil-grabada`, en Diseño › El celular). Las apruebas en Q-549.
**2026-12-16, los avisos al celular (avance solo, AN-I3, T-14, D-360):** la app de Iridium escucha a tu PC con la app cerrada (un servicio de Android con su aviso fijo, que dice si la PC responde) y avisa una vez cada cosa: una pregunta que frena, un paso del avance solo que terminó o se cortó, y un APK listo (de un proyecto o una versión nueva de Iridium); tocar uno abre esa pregunta, ese proyecto, Apps o Proyectos. Se activan arriba de Proyectos; abajo de la lista, Apagar. Lo comprobó otra IA (`evidencia/AN-I3.md`, 8 de 8). App 0.16.0, publicada en la PC; lo probás en Q-518.
**2026-12-16, por dónde llegan los avisos (Q-517, D-360):** elegiste la app de Iridium del celular, sin ntfy: queda escuchando a la PC en segundo plano, con un aviso fijo chiquito de Android, y avisa en la Wi-Fi de casa (fuera, cuando sumes Tailscale). La iteración de avisos (AN-I3, T-14) va sola.
**2026-12-15, la maqueta de la barra de abajo de un proyecto (avance solo, T-274):** `diseno/pantallas/movil-proyecto.html`, en Diseño › Celular. Al entrar en un proyecto, la barra cambia a Pendientes (lo que te espera y lo que avanzó; abre acá), Chat (la conversación, con el punto verde si la IA trabaja), Ideas (las del proyecto, con Anotar) y Diseño (sus maquetas, para mirarlas); la flecha vuelve a la lista. Lo que elegí sin preguntarte, en `ux.md` › Un proyecto, con su barra de abajo. Aprobada en Q-510 (D-355), abre en Pendientes; sigue construirla, sola.
**2026-12-13, el reloj de la conversación en el celular (avance solo, T-267):** arriba a la derecha de la conversación, el reloj abre las conversaciones del proyecto, la más nueva primero, con cuándo, «Trabajando», si la empezó Iridium solo o un frente en paralelo, y la de ahora marcada. Tocar una la abre para leer (sus últimas 80 entradas, sin cuadro); la de ahora vuelve a la conversación. Desde el celular solo se leen: seguir una vieja cambiaría la que tiene abierta la PC. Lo comprobó otra IA, también con la Iridium de verdad (`evidencia/AN-I6-reloj.md`). App 0.13.0, publicada en la PC; lo mirás en Q-505.
**2026-12-13, la conversación de un proyecto en el celular, hecha (AN-I6, T-267, D-349):** en un proyecto, Ahora tiene **Conversación** (con «Trabajando» en verde si la IA está en un turno). Ves la misma conversación de la PC: la IA trabajando con sus pasos en vivo, **Detener**, y lo que escribís queda en cola y sale solo cuando termina (la cola la guarda la PC, así que sale aunque guardes el celular); terminada, **Continuar** o un mensaje con fotos de la cámara o la galería; sin la PC, no se escribe. Lo comprobó otra IA, también con la Iridium de verdad (`evidencia/AN-I6.md`); lo arreglado en la pasada, en el log. App 0.12.0, publicada en la PC; lo probás en Q-505.
**2026-12-13, la maqueta de la conversación en el celular (T-267):** `diseno/pantallas/movil-chat.html`, en Diseño › Celular, con tres estados: la IA trabajando (la seguís en vivo, Detener, y lo que escribís queda en cola), terminada (Continuar, o un mensaje con fotos de la cámara o la galería) y sin la PC (lo último, sin escribir). Se entra desde un proyecto, con el botón Conversación en Ahora. Lo que elegí sin preguntarte está en `ux.md` › La conversación de un proyecto; sigue construirla, sola.
**2026-12-13, lo que sigue (tu T-267):** escribirle a la IA desde el celular va primero: la maqueta del chat de un proyecto en pantalla chica y después construirlo, los dos solos; los avisos, después.
**2026-12-11, tus pruebas:** Apps en el celular anduvo entera con un proyecto tuyo (Q-483): instalar, abrir y actualizar encima; AN-I5 probada y T-236 hecho. Y el celular volvió a hablar con la PC después de la actualización de Android: con el permiso de red local, la Wi-Fi de la casa y emparejado de nuevo, Actualizar bajó la versión sin «Tu PC no responde» (Q-488).
**Apps, las de tus proyectos en el celular (2026-12-10, AN-I5, T-236, D-333):** una tienda privada por la Wi-Fi de la casa. Cada proyecto que arma una app de Android deja su último APK con `apk.json` en `.iridium/apk/` (la receta `recetas/apk-al-celular.md`, que les llega como novedad del framework; el control la revisa). La PC lo ofrece solo al celular emparejado y la app suma la pestaña **Apps**: Instalar, Actualizar (con la cuenta en la pestaña) o Abrir, bajando cifrado y con la huella comprobada como la app misma. App 0.10.0, publicada en la PC; lo probás en Q-483. Lo público (otras PC) es de la Tienda: Q-484.
**Los íconos y «Trabajando» en Proyectos (2026-12-09, T-240, T-241):** la PC manda el ícono de cada ficha achicado (96 px; un SVG chico, tal cual) y cuántas IA tuyas trabajan en el proyecto, sin el avance solo; la fila muestra el ícono en vez de la inicial y «Trabajando» en verde, y el celular abierto vuelve a pedir la lista cuando una empieza o termina. Una PC de antes no manda ninguno de los dos y la fila queda como antes. App 0.8.0, publicada en la PC; lo probás en Q-470.
**El «Trabajando» al día (2026-12-09, Q-470):** se quedaba atrás de la PC. La escucha de avisos (`movil/src/escucha.ts`) no notaba una conexión muerta sin avisar y, al reconectar, no pedía lo que cambió en el medio. Ahora da la conexión por muerta si pasa un minuto sin el latido de la PC (cada 25 s), al reconectar vuelve a pedir todo, y los pedidos van de a uno (uno que llega mientras otro corre se repite al terminar, así una respuesta vieja no tapa a la nueva). Pruebas: `tests/celular-escucha.test.ts` (7). App 0.8.1, publicada en la PC; lo probás en Q-472.
**El celular le cuenta sus errores a la PC (2026-12-07, avance solo, T-226):** lo que falla en la app (una versión que no se pudo bajar, algo que la PC no aceptó, una pantalla que se rompió o un error que nadie atrapó) queda guardado en el celular (los últimos 20) y sale hacia la PC en cuanto responde. La PC lo anota en su registro del día con la versión, el celular, en qué parte pasó, el motivo y el detalle técnico; si pasó sin la PC, dice a qué hora. Que la PC no responda no cuenta como error. Solo del celular emparejado, hasta 16 KB cada uno y 30 por hora (más, se avisa una vez y no se anotan); nunca lo escrito en una respuesta o una idea. App 0.7.0, publicada en la PC: se ofrece sola al abrir la app, después de actualizar Iridium (una Iridium de antes no conoce el pedido y la app descarta lo guardado). Sin prueba tuya: se confirma la próxima vez que algo falle y la IA lo lea en el registro.
**Tus cinco pruebas del celular, bien (2026-12-07):** emparejar y ver tus proyectos (Q-437), contestar y anotar con fotos (Q-439), lo que avanzó solo (Q-442), el cifrado (Q-444, también en los pedidos de la página: el WebView avisa el certificado, no hace falta un complemento) y encontrar la PC sola (Q-443, confirmada con el uso el 2026-12-07). AN-I1 y AN-I2 quedan hechas. Preguntaste qué es la firma: explicada en `trabajo.md` › T-211; dónde se guarda, en Q-458.
**Lo que viaja por la Wi-Fi va cifrado (2026-12-07, avance solo, T-208, D-308):** como LocalSend, la PC tiene su propio certificado y la app le habla solo a la que lo tiene (la huella viene en el QR o se toma la primera vez); alguien en tu red que se haga pasar por la PC no recibe la clave. Una app vieja se pone al día y desde ahí la PC ya no la atiende sin cifrar; Ajustes › Celular dice si la conexión va cifrada. App 0.6.0, publicada en la PC; lo probás en Q-444 (antes, actualizá Iridium).
**La app encuentra la PC sola en la Wi-Fi (2026-12-07, avance solo, T-209, D-307):** si el router le da otra dirección a la PC, la app la busca en la red, la reconoce por una prueba con su clave (sin mandarle la clave a nadie más) y se queda con la nueva; al escribir el código, la dirección ya no hace falta. App 0.5.0, publicada en la PC; lo probás en Q-443.
**Lo que avanzó solo, en el celular (2026-12-07, avance solo):** cada fila de Proyectos dice en verde, con el robot, «Avanza solo: …» mientras el avance solo trabaja ese proyecto (también en una copia en paralelo), y un proyecto por dentro suma **Avanzó solo**: primero lo de ahora y después los pasos de hoy con su hora (y si se cortaron o se quedaron sin uso). Sale de lo mismo que usa la PC: la tarjeta de Inicio y el aviso al volver. App 0.4.0, ya publicada en la PC; lo mirás en Q-442.
**La app se pone al día sola desde la PC (2026-12-06, AN-I4, D-302):** cada APK que se arma queda publicado en la PC; la app pregunta al abrirse y, si hay una más nueva, Proyectos ofrece **Actualizar**: la baja por la Wi-Fi, comprueba que llegó entera y abre el instalador de Android, como cualquier APK. La 0.3.0 se instala a mano una última vez; la PC ya ofrece la 0.3.1. Q-440 mostró que no podía bajarla: arreglado en la 0.6.1 (a mano una vez) y probado en Q-454: anda.
**Contestar y anotar desde el celular (2026-12-06, avance solo, AN-I2, D-301):** la app tiene abajo Proyectos, Bandeja e Ideas. La Bandeja trae las preguntas de todos los proyectos (Frenan, Sin responder, Respondidas sin procesar, con filtro por proyecto); una decisión o una prueba se contesta en su pantalla, con Aprobar provisionalmente, y deja en la PC el mismo `respuestas/Q-n.md` que la Bandeja de la PC. Ideas lista las de cada proyecto (o las sueltas) y Anotar suma fotos de la Cámara o la Galería, achicadas en el celular. Todo pasa por la cola En espera: sin la PC queda guardado y sale solo cuando vuelve, sin repetirse. APK 0.2.0; lo probás en Q-439.
**El ícono de Iridium (2026-12-06, avance solo, T-210):** la app lleva la brújula de Iridium y arranca en negro; el APK es la versión 0.1.1. Se ve en la prueba de Q-437.
**La primera versión, por la Wi-Fi de la casa (2026-12-06, D-297):** el usuario pidió empezar sin Tailscale, como LocalSend. La PC escucha en su red y atiende solo direcciones privadas; el QR lleva su dirección. **La app del celular existe** (`movil/`, Capacitor 9): Emparejar (escanear o escribir el código y la dirección), Proyectos (cada uno con su hito o frente y lo que te espera) y un proyecto por dentro (Ahora y Te esperan), con lo último visto y «Tu PC no responde» sin la PC. **El primer APK está armado y firmado** (`movil/apk/Iridium.apk`), con Java y el SDK dentro de `movil/.herramientas/`. Lo probás en Q-437.
**La parte de la PC, hecha (2026-12-06, avance solo, D-292):** Ajustes › Celular dice si falta Tailscale; con él, **Emparejar un celular** abre el servidor solo en la PC, lo publica en tu red y muestra el QR y el código por cinco minutos, con el nombre de la PC debajo. Un celular se empareja con el código y recibe su clave (la PC guarda solo su huella); ya puede pedir `yo`, la grilla y los eventos en vivo. **Quitar** le corta el acceso al instante. Probado con pedidos reales y con la app abierta; lo mirás en Q-427. Sigue la app del celular, que espera Q-413.
**La app, con Capacitor (Q-382 A, D-260, 2026-12-03):** las pantallas del celular usan las mismas piezas de Iridium. Sigue AN-I1.
**Diseño técnico hecho (2026-12-03, D-255, `diseno-tecnico.md`):** la PC abre un servidor solo para ella misma que Tailscale publica solo en tu red; el celular le habla con una clave que recibe al emparejar (Quitar la borra al instante) y todo pasa por los mismos casos de uso de la pantalla. Los avisos, con ntfy dentro de Iridium y la app ntfy del celular (UnifiedPush). La app, con Capacitor (recomendado): se elige en Q-382, que también avisa que escribir el código a mano la primera vez pide el nombre de la PC. Tres iteraciones: AN-I1 a AN-I3.
**Maquetas aprobadas (Q-371, 2026-12-03):** las cinco casillas bien. Por la Revisión (R-142) se sacó la hora de arriba de cada celular: el teléfono ya la muestra. Sigue el diseño técnico.
**Abierto el 2026-12-02 (D-234)** con T-9, T-8, T-13 y T-14. **Propuesta decidida (Q-358, D-237):** una app Android propia que le habla a la Iridium de tu PC por la red privada; la IA sigue en la PC. **Definición escrita** (`definicion.md`): lo primero es emparejar, Inicio, la Bandeja, anotar ideas con foto y los avisos; el chat del proyecto, Compartir y el APK, después. **Aprobada en Q-359 (D-238)**; los términos ya están en el glosario. Lo que toca es provisional: se fija en el diseño técnico. **Investigación hecha (2026-12-03, `investigacion.md`):** en Argentina la verificación de Android todavía no rige; el APK se instala como siempre y conviene registrarlo gratis (cuenta limitada, sin documento) antes de 2027 para que se pueda actualizar solo. Remote Control no cubre la Bandeja ni las ideas, y Dispatch se está retirando: la app propia sigue haciendo falta. Tailscale publica Iridium solo en tu red con `tailscale serve`; los avisos, recomendado un servidor propio en la PC con UnifiedPush; la app, recomendada con Capacitor (reusa las piezas). En la PC faltan Tailscale, Java y el SDK de Android: pasos tuyos antes de emparejar. **UX hecha (2026-12-03, `ux.md`):** seis maquetas en Diseño › Celular (propuesta): emparejar (en el celular y en Ajustes › Celular de la PC), Proyectos, la Bandeja (una decisión y una prueba, cada una en su pantalla) e Ideas (anotar con foto), cada una con el estado sin la PC; tres pestañas abajo (Proyectos, Bandeja, Ideas) y las medidas del dedo con los mismos tokens. Espera Q-371.

## Ruta
- [x] Elegir cómo llega Iridium al celular: una app Android propia (Q-358, D-237)
- [x] Escribir qué se ve y qué se puede hacer desde el celular (`definicion.md`)
- [x] Aprobar la definición y qué entra primero (Q-359, D-238)
- [x] Investigar lo que ya existe y lo que frena: Remote Control y Dispatch de Claude, Tailscale fuera de casa, los avisos y la verificación de Android de 2027 (T-13, `investigacion.md`)
- [x] Las maquetas en pantalla chica: emparejar, Inicio, la Bandeja e Ideas (`ux.md`, Diseño › Celular)
- [x] El diseño técnico: con qué se escribe la app y cómo la PC ofrece Iridium a tu red privada, con emparejamiento (`diseno-tecnico.md`, D-255)
- [x] La parte de la PC: el servidor y Ajustes › Celular, con sus pruebas (AN-I1)
- [x] La primera versión por la Wi-Fi de la casa, sin Tailscale (D-297)
- [x] Emparejar y ver tus proyectos desde el celular: la app con Emparejar y Proyectos, un proyecto por dentro y el primer APK (AN-I1)
- [x] Probar la app en tu celular, en tu Wi-Fi (AN-I1, Q-437)
  - [-] Respaldar la firma del APK (T-211: no se respalda, Q-458, D-315)
- [x] Responder preguntas, aprobar pruebas y anotar ideas con foto desde el celular (AN-I2, D-301)
  - [x] El ícono de Iridium en la app (T-210)
- [x] Probar en tu celular contestar y anotar ideas con foto (AN-I2, Q-439)
- [x] Ver en el celular lo que avanzó solo: la marca en cada proyecto y «Avanzó solo» por dentro
- [x] Mirar en tu celular lo que avanzó solo (Q-442)
- [x] Encontrar la PC sola en la red, aunque cambie de dirección (T-209, D-307)
- [x] Probar en tu celular que encuentra la PC sola (Q-443)
- [x] Cifrar lo que viaja por la Wi-Fi, con un certificado propio de la PC (T-208, D-308)
- [x] Probar en tu celular que habla cifrado con la PC (Q-444)
- [x] Los íconos de los proyectos y «Trabajando» en cada fila (T-240, T-241)
- [x] Probar en tu celular los íconos y «Trabajando» (Q-470)
  - [x] Que el «Trabajando» no se quede atrás: la escucha nota un corte y se pone al día al reconectar (app 0.8.1)
- [x] Apps: las apps de Android de tus proyectos en el celular (T-236, AN-I5, Q-483: todo bien)
- [x] Que el celular vuelva a hablar con la PC después de la actualización de Android (Q-488: todo bien)
- [x] Probar en tu celular que el «Trabajando» sigue a la PC (Q-472)
- [x] La maqueta del chat de un proyecto en el celular: ver lo que hace la IA, escribirle, Continuar y Detener (T-267, `ux.md` › La conversación de un proyecto)
- [x] Seguir el chat de un proyecto y mandarle algo desde el celular (T-267, AN-I6, D-349)
- [x] Probar en tu celular la conversación con la IA de verdad y el reloj (AN-I6, Q-505, T-267)
- [x] La maqueta de una barra abajo dentro de un proyecto: Pendientes, Chat, Ideas y Diseño (T-274, `diseno/pantallas/movil-proyecto.html`)
- [x] Construir la barra de abajo de un proyecto (T-274, AN-I7)
- [x] Probar en tu celular un proyecto con su barra de abajo (T-274, Q-516: todo bien)
  - [x] Leer las conversaciones anteriores desde el reloj de la conversación (T-267)
- [x] Avisos al celular por la app de Iridium: una pregunta que frena, un paso terminado, un APK listo (AN-I3, D-360)
- [x] Probar en tu celular los avisos con la app cerrada (T-14, Q-518: todo bien)
- [x] La app se actualiza sola desde la PC, por la Wi-Fi (AN-I4, D-302)
- [x] Probar en tu celular que la app se actualiza sola (AN-I4, Q-454)
- [x] El celular le cuenta sus errores a la PC (T-226)
- [x] Bajar al celular los APK de tus proyectos, con Instalar o Actualizar (AN-I5, T-236, D-333)
- [x] Probar Apps en tu celular con un proyecto tuyo que arme un APK (T-236, Q-483)
- [x] Averiguar cómo grabar un rato largo y pasarlo a texto en la PC, sin nube, y dibujar la pantalla de grabar (T-298)
- [ ] Pasar a texto un audio en la PC y probarlo con tu voz (T-298, Q-549, mediano, sola)
- [ ] Grabar desde el celular y que llegue como una idea con su texto (T-298, Q-549, grande, sola)
- [x] Poder abrir un chat nuevo desde el celular: ver por qué no se podía y arreglarlo (T-320, AN-I8, D-388)
- [x] Comparar el celular con la PC y listar qué falta para igualarlos, en orden (T-320, `paridad.md`)
- [x] Abrir una idea en el celular: leerla entera, aprobarla, rechazarla y comentarla (T-320, AN-I9, D-389)
- [x] Ver las maquetas que cita una pregunta, contestar con fotos y leer el chat con su formato (T-320, AN-I10, D-390)
- [x] Elegir el modelo en el chat, ver el uso y seguir una conversación anterior o la de un frente (T-320, AN-I11, D-391)
- [x] Frenar o apagar lo que avanza solo y ver lo de los días anteriores (T-320, AN-I12, D-392)
- [x] Comprobar las pruebas del celular en un Android emulado, y que Atrás no cierre la app (AN-I13, D-393)
- [x] Mostrar enseguida el modelo elegido, y ver el aviso «Tu PC no responde» de más (T-324, AN-I14)
- [ ] Mirar en tu celular lo nuevo: el chat, una idea, una maqueta, el modelo y Frenar (Q-559, chico)
- [x] Ver los frentes de un proyecto con su camino (T-320, AN-I15, D-396)
- [x] Mirar en tu celular los frentes de un proyecto (Q-561)
- [x] El chat general en el celular (T-320, AN-I16, D-397)
- [x] Mirar en tu celular el chat general (Q-562, chico)
- [-] Leer los documentos y comentar una maqueta desde el celular (T-320, Q-554: quedan en la PC, D-433)
- [x] Compartir con Iridium desde otras apps: una foto, un enlace o un texto llega como idea a un proyecto (T-9, AN-I17, D-401)
- [x] Probar en tu celular compartir algo con Iridium (Q-566)
- [ ] Al compartir, ver qué tienes en la mano y elegir a dónde va (T-479, mediano, sola)
- [x] Que se vea todo lo que trabaja: el chat, un proyecto y la lista (T-351, AN-I18)
  - [x] Mirar en tu celular si se entiende qué trabaja (Q-581, chico)
- [x] Que el celular avise del archivo de respuesta que no cuenta, y no lo pise sin preguntar (T-338)
- [x] Los comandos del chat plegados al terminar la respuesta, como en la PC (T-350)
- [ ] Cerrar lo que quedó de los comandos plegados: el tiempo del segundo «Proceso» y otra mirada a los trabajos largos (T-350, chico, sola)
- [ ] Buscar por qué el gesto Atrás a veces no vuelve (T-481, chico, sola)
- [ ] Ver que la PC ya contestó y abrir lo que habías escrito (T-466, chico, sola)
- [ ] Las marcas de espera en los Frentes, como en la PC (T-468, chico, sola)
- [ ] Pedir el informe de avance desde el celular, con de cuándo es el último (T-450, chico, sola)
- [ ] Mandar archivos y textos entre el celular y la PC (T-8, grande)
- [ ] Registrar la app con tu cuenta de Google (T-331, chico, depende; cuando la verificación de Android llegue a Argentina, en 2027)
- [ ] Probar si Claude usa un conector propio mientras hablas con él en el celular (Q-543, chico)
- [ ] Hablar con Claude y manejar Iridium por voz, si la prueba anda y decides abrir la PC a internet (T-310, Q-543, grande)
- [ ] Que los tipos de `movil/` no den error y algo lo mire (T-497, chico, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Las funciones de la pantalla, también por la red: el servidor del celular, Tailscale y su seguridad | D-255 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| AN-I1 | Emparejar y ver tus proyectos (el servidor, Ajustes › Celular, la app con Emparejar y Proyectos, el primer APK) | hecha (por la Wi-Fi de la casa, D-297; probada en Q-437) |
| AN-I2 | La Bandeja, contestar y anotar ideas con foto, con En espera | hecha (D-301; probada en Q-439) |
| AN-I3 | Los avisos por la app de Iridium: una pregunta que frena, un paso terminado, un APK listo (T-14, D-360) | hecho (comprobada por otra IA; probada en Q-518, todo bien) |
| AN-I4 | La app se pone al día sola desde la PC | hecha (D-302; arreglada tras Q-440, probada en Q-454) |
| AN-I5 | Apps: las apps de Android de tus proyectos, con Instalar, Actualizar o Abrir (T-236) | hecha (D-333; probada en Q-483, todo bien) |
| AN-I6 | La conversación de un proyecto en el celular: seguirla en vivo, escribirle con fotos, Continuar, Detener, la cola y las anteriores en el reloj (T-267) | hecho (probada en Q-505; la disposición cambia con la barra de abajo, T-274) |
| AN-I7 | Un proyecto con su barra de abajo: Pendientes, Chat, Ideas y Diseño (T-274, D-355, D-359) | hecho (comprobada por otra IA; probada en Q-516, todo bien) |
| AN-I8 | Un chat nuevo desde el celular (T-320, D-388) | en curso (comprobada por otra IA; comprobada en un Android emulado, falta tu ojo en Q-559) |
| AN-I9 | Una idea abierta en el celular: leerla, aprobarla, rechazarla y comentarla (T-320, D-389) | en curso (comprobada en un Android emulado, falta tu ojo en Q-559) |
| AN-I10 | La pregunta y el chat completos: maquetas a la vista, fotos en una respuesta y el texto con su formato (T-320, D-390) | en curso (comprobada en un Android emulado, falta tu ojo en Q-559) |
| AN-I11 | El chat con sus controles: el modelo, el uso, seguir una conversación anterior y la de un frente (T-320, D-391) | en curso (comprobada en un Android emulado, falta tu ojo en Q-559) |
| AN-I12 | El avance solo desde el celular: frenarlo, apagarlo y los días anteriores (T-320, D-392) | en curso (comprobada en un Android emulado, falta tu ojo en Q-559) |
| AN-I13 | El teléfono emulado para las pruebas y el evaluador, y Atrás arreglado (D-393) | hecho (0.21.1) |
| AN-I14 | El modelo elegido se ve enseguida, y «Tu PC no responde» sin salir de más (T-324) | hecho (comprobada por otra IA; 0.21.2) |
| AN-I15 | Los frentes de un proyecto con su camino, para mirar (T-320, D-396) | hecho (comprobada por otra IA en un Android emulado y mirada en Q-561; 0.22.1) |
| AN-I16 | El chat general en el celular (T-320, D-397) | hecho (comprobada por otra IA en un Android emulado; probada en Q-562; 0.23.1) |
| AN-I17 | Compartir con Iridium desde otras apps: una foto, un enlace o un texto (T-9, D-401) | hecho (comprobada por otra IA en un Android emulado y por ti en Q-566: es más rápido que anotar a mano, pero no se entiende a dónde fue, T-479; 0.24.0) |
| AN-I18 | Que se vea todo lo que trabaja: el chat, un proyecto y la lista (T-351) | hecha (probada en Q-581, todo bien; 0.26.0) |

## Log de iteraciones
### Al compartir, elegir a dónde va — 2027-01-02 (encargo E-221, T-479)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-compartir.html`):
  1. Compartir una foto, varias, un enlace o un texto con Iridium abre una pantalla que muestra lo que traes, con la app cerrada o abierta: las fotos en miniatura, el enlace con su sitio, el texto con su título.
  2. Debajo está la lista para elegir a dónde va: Ideas sueltas y Enlaces por revisar, que no son de un proyecto, y tus proyectos, los últimos usados primero. Nada se envía hasta elegir uno y tocar Enviar.
  3. Cada destino dice qué pasa ahí con lo que traes: queda como idea o como enlace por revisar. El que no lo puede recibir está apagado y dice por qué.
  4. Se puede sumar una nota antes de enviar, y se puede enviar sin ella. La nota llega a la PC con lo compartido.
  5. Una foto, varias y un texto, cada uno a un proyecto y a Ideas sueltas, llegan a la PC como idea al lugar elegido. Un enlace a un proyecto y a Enlaces por revisar llega como enlace; a Ideas sueltas, como idea.
  6. Al enviar, una pantalla dice a dónde fue y como qué quedó, también con un enlace, y si ya está en la PC.
  7. Desde esa pantalla, «Ver en…» abre el lugar elegido con lo recién enviado a la vista y marcado.
  8. Sin la PC, la pantalla dice que queda en espera; cuando la PC vuelve, llega una sola vez.
  9. Si la PC no lo acepta, se dice por qué y se puede elegir otro destino sin perder lo compartido.
  10. Compartir con una pregunta, el chat, una idea u otra cosa compartida a medias no las pierde: al terminar o cerrar, siguen ahí con lo escrito.
  11. Sin emparejar, la app lo dice y, al emparejar, abre la pantalla con lo compartido.
  12. De más de cinco fotos entran cinco y lo dice; algo que no se puede abrir también se dice, sin romper la app.
  13. Sin nada abierto debajo, Atrás después de enviar vuelve a la app desde donde se compartió. Volver a abrir Iridium no trae de nuevo lo ya enviado o cerrado.
  14. *(tu mundo)* En tu celular, se entiende a dónde va lo que compartes, también un enlace.

### AN-I18, que se vea todo lo que trabaja — 2026-12-25 (T-351, tu mensaje desde el celular)
- **Criterios de aceptación:**
  1. En el chat de un proyecto, mientras la IA trabaja sin un paso en curso, el hilo termina en «Trabajando» con el punto que late; con un paso en curso, se ve el paso y no se repite.
  2. Si además trabaja otra cosa en el proyecto (un encargo, un paso que avanza solo, una IA en otro frente), el chat lo dice arriba del cuadro, también cuando su propia IA ya terminó.
  3. Si la IA terminó su turno y espera algo que dejó corriendo, el chat lo dice arriba y debajo del nombre, en lugar de «Terminó».
  4. En Pendientes de un proyecto, «Ahora» empieza por lo que trabaja; tocarlo lleva al chat.
  5. El punto de Chat, en la barra de abajo, late si algo trabaja en el proyecto, aunque no sea el chat.
  6. Al empezar o terminar algo que avanza solo, el celular se pone al día sin tocar nada, en menos de 10 segundos.
  7. Sin la PC no late nada ni dice que trabaja.
  8. *(tu mundo)* Con tu juego trabajando por encargos, desde el celular se entiende qué está pasando.
- **Hecho:** la PC arma para el celular lo mismo que miran su pestaña y su tarjeta (`enMarchaParaCelular`: lo que avanza solo, los programas de los encargos y lo que espera algo de fondo) y le avisa cuando cambia cualquiera; antes, solo con tus conversaciones. La conversación suma `fondo` y `tambien`. Frenar no se ofrece para un programa que corre sin su IA. App 0.26.0.
- **Pruebas:** tres en `avance-celular.test.ts` y dos en `conversacion-movil.spec.ts`. Las 56 del celular con la app abierta, 10 de la PC y las 10 del teléfono emulado, bien; en el teléfono, una primera corrida falló en el gesto Atrás y repetida con el mismo APK pasó. `pnpm test` entero, antes de los últimos arreglos: 2991 pasan y 2 vencieron su tiempo con la PC cargada; solas pasan. Con `IRIDIUM_MOVIL_ARMADA=1` las del celular no rearman la app y se pueden repartir en varias tandas a la vez.
- **Comprobado:** `evidencia/AN-I18.md`, por otra IA, en dos vueltas. La primera encontró que con varias cosas a la vez el renglón se cortaba, y que sin la PC la lista seguía diciendo «Trabajando»: arreglado. En la segunda quedó un caso del 7 (al abrir con la PC apagada, cinco segundos con lo de la última vez): se corrigió después, con su prueba automática, sin otra vuelta.

### AN-I17, compartir con Iridium desde otras apps — 2026-12-23 (avance solo, T-9)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-compartir.html`):
  1. En Android, al compartir una foto, un enlace o un texto desde otra app, Iridium está entre las opciones.
  2. Elegirla abre Anotar una idea con lo compartido ya puesto, con la app cerrada o abierta, y se elige en qué proyecto va (el último usado, primero). Nada se guarda hasta tocar Guardar la idea.
  3. Una foto llega a la PC con su idea, achicada como las de la Galería. Varias juntas también, hasta cinco; si eran más, lo dice.
  4. Un texto llega como idea; si la otra app le puso un título, ese es el título de la idea y el texto, su nota.
  5. Un enlace solo queda para revisar en el proyecto elegido, igual que al pegarlo en Ideas de la PC, y Anotar lo dice antes de guardar. Con una foto es una idea que lo nombra, no un error.
  6. Sin la PC, lo compartido se guarda igual: queda En espera y sale una sola vez cuando vuelve.
  7. Compartir otra cosa con una idea a medio escribir no la pierde: al guardar o cerrar la nueva, la de antes sigue ahí con lo escrito y sus fotos. Lo mismo con una pregunta o el chat.
  8. Sin emparejar, la app lo dice y, apenas se empareja, abre Anotar con lo compartido.
  9. Lo que no se puede abrir (una foto rota, un tipo que no va) se dice en Anotar, sin romper la app.
  10. Volver a abrir Iridium desde las apps recientes no trae de nuevo lo que ya se guardó o se cerró. Al terminar, Atrás vuelve a la app desde donde se compartió.
  11. *(tu mundo)* En tu celular, desde las apps que usas, compartir algo te resulta más rápido que anotarlo a mano.
- **Hecho:** el pedido de Android (`CompartirPlugin.java`, `MainActivity.java`), lo que llega vuelto lo escrito en Anotar (`compartir.ts`, `compartido.ts`) y un borrador por cada Anotar abierto (`App.tsx`). Si lo escrito es una idea o un enlace lo decide la misma regla que en la PC, que pasó a `src/compartido/anotado.ts`. Vale también para lo anotado a mano: un enlace con una foto ya no se rechaza. App 0.24.0.
- **Pruebas:** `compartir-celular.test.ts`, `compartir-movil.spec.ts` y tres más en el teléfono emulado. `pnpm test` entero: 2767 pasan. Con la app abierta, las 53 del celular y 22 de la PC, bien; las 9 del teléfono, con el APK final. De paso, tres pruebas de `an2-movil` y una del teléfono dejaron de depender de quién llega primero.
- **Aprendido:** Capacitor llama a `onNewIntent` mientras se crea, con el pedido con el que se abrió la app: sin mirarlo, lo que ya se atendió vuelve cuando Android la saca de la memoria. Se corrigió también para un aviso tocado.
- **Comprobado:** `evidencia/AN-I17.md`, por otra IA, en dos vueltas: 9 de 11 (el 11 es tu prueba, Q-566). En la primera, lo ya guardado reaparecía si Android sacaba la app de la memoria: arreglado y vuelto a mirar. El 4 (el título de la otra app) falló en las dos, por casos distintos; el último, un título que termina en dos puntos, se corrigió después con su prueba automática, sin otra vuelta.

### AN-I16, el chat general — 2026-12-23 (avance solo, T-320)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-general.html`):
  1. En Proyectos, arriba de la lista y separada de ella, la fila «Chat general» abre la conversación; si la IA trabaja ahí, la fila dice «Trabajando».
  2. Es la misma conversación que en la PC está al lado de la grilla: lo escrito en el celular aparece en la PC, y lo escrito en la PC, en el celular.
  3. Sin conversación, o en una nueva, dice para qué sirve. No ofrece Continuar en ningún momento: con el cuadro vacío, Enviar está apagado.
  4. Se manda un mensaje con texto o con una foto. Con la IA trabajando, lo escrito queda en cola y sale solo al terminar, y Detener la frena.
  5. Conversación nueva, el reloj con las anteriores (leer una y seguirla), el modelo y el uso andan como en el chat de un proyecto.
  6. Ningún texto de esta pantalla ni del reloj habla de «este proyecto».
  7. Sin la PC se ve lo último, con «Tu PC no responde», y no se escribe.
  8. Con una Iridium de antes, o si falta la carpeta del chat general, la fila no aparece y lo demás sigue igual.
  9. El chat general no aparece como un proyecto en la lista, ni entre los lugares de Ideas, ni en la Bandeja.
  10. En Android, el gesto Atrás va del reloj al chat y del chat a Proyectos, sin salir de la app.
  11. *(tu ojo)* La fila se encuentra sin buscarla y se entiende para qué es.
- **Hecho:** `GET /proyectos` suma `general`; la pantalla es la de `Conversacion.tsx`, que con `fila.general` no ofrece Continuar. La PC tampoco acepta un mensaje vacío ahí.
- **Pruebas:** seis nuevas (`conversacion-celular.test.ts` e `i6-uso.test.ts`), dos en `conversacion-movil.spec.ts` y una en el teléfono emulado. Con la app abierta: las 47 del celular, 22 de la PC y las 6 del teléfono, bien; no se corrieron las demás de la PC. En `pnpm test` entero pasaron 2733 y fallaron 3 que no son del celular (dos por tiempo), con la PC al 94 %; solas pasan. El arreglo que vino después se probó con sus pruebas, sin repetir la tanda entera.
- **Comprobado:** `evidencia/AN-I16.md`, por otra IA, en dos vueltas. La primera encontró que un turno cortado decía «Con Continuar se retoma» donde no hay Continuar, también en la PC; arreglado.

### AN-I15, los frentes de un proyecto con su camino — 2026-12-23 (avance solo, T-320)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-frentes.html`):
  1. En Pendientes de un proyecto, debajo de Ahora, «Ver los frentes» abre la lista. Cada frente dice su nombre y lo que sigue en él, y si una IA trabaja ahí, si avanza solo y cuántas preguntas te esperan.
  2. Son los mismos frentes, en el mismo orden y con el mismo «lo que sigue» que la sección Frentes de la PC, con el Núcleo. «Por empezar» va aparte, y los archivados, plegados al final.
  3. Tocar un frente abre su camino: lo hecho antes plegado en «N hechos antes» (se despliega), el paso que sigue resaltado, las ramas debajo de su paso, y en cada paso por hacer su tamaño y si la IA lo hace sola.
  4. Arriba del camino se lee qué espera el frente: si avanza solo o por qué no. Un paso que espera algo que no es tuyo dice «espera otra cosa».
  5. Las preguntas del frente, y «Te espera · Q-n» en un paso, abren la pregunta para contestarla. Atrás vuelve al camino, en el mismo lugar.
  6. Lo aprobado que no tiene lugar en la ruta se ve debajo del camino; en el Núcleo y en un frente por empezar, lo aprobado.
  7. Con la lista o un camino a la vista, un cambio en los documentos de la PC aparece solo, en menos de 20 segundos.
  8. Sin la PC se ve lo último, con el aviso «Tu PC no responde».
  9. En un proyecto que todavía no llegó a la operación, el camino de los hitos también está.
  10. Con una Iridium de antes, o en un proyecto sin el framework, «Ver los frentes» no aparece.
  11. En Android, el gesto Atrás va del camino a la lista y de la lista a Pendientes, sin salir de la app.
  12. *(tu ojo)* Se entiende de un vistazo qué sigue y qué te toca.
- **Hecho:** la pantalla (`movil/src/pantallas/Frentes.tsx`) y el pedido `GET /frentes/:id`. El orden y el resumen de los frentes, que estaban en la sección de la PC, pasaron a `src/compartido/frentes.ts`: la PC y el celular los sacan de ahí. De paso, en la PC y en el celular el camino ya no se corta entre el último paso y sus ramas.
- **Pruebas:** `frentes-celular.test.ts`, `frentes-movil.spec.ts` y una más en el teléfono emulado (Atrás). `pnpm test` entero: 2731 pasan. Con la app abierta, las 45 del celular y 29 de la PC (Mapa, Frentes, avance solo y el celular con la Iridium de verdad), bien. No se corrieron las demás con la app abierta.
- **Comprobado:** `evidencia/AN-I15.md`, por otra IA, en dos vueltas: 11 de 12 (el 12 es tu ojo, Q-561). En la primera, un frente con la ruta toda hecha y algo aprobado sin lugar no decía por qué no avanza; se arregló, y de paso un paso recién contestado deja de decir «Te espera» enseguida y «Archivados» avisa si algo ahí te espera. Queda un detalle: al contestar, «Te espera» puede reaparecer unas dos décimas de segundo.

### AN-I14, el modelo enseguida y el aviso de más — 2026-12-23 (avance solo, T-324)
- **Criterios:** (1) al elegir otro modelo en el chat, la línea dice el nuevo apenas se cierra la hoja, sin mostrar otra vez el de antes; (2) si la PC no lo acepta, vuelve al de antes y dice por qué; (3) al volver de la cámara o de otra app con la PC abierta, no aparece «Tu PC no responde»; (4) al cerrar y volver a abrir la Iridium de la PC, el aviso se va cuando la PC contesta y no vuelve a aparecer; (5) con la Iridium de la PC cerrada, el aviso sigue saliendo.
- **Hecho:** `App.tsx` guarda el modelo elegido mientras la PC lo pone y descarta la conversación pedida antes o durante un envío, que traía el de antes. `presencia.ts` decide cuándo creer que la PC no responde: si contestó otro pedido mientras tanto, o si la app quedó atrás, se prueba de nuevo (hasta tres veces); si no, el aviso sale a la primera. Repetir un envío es seguro: la PC reconoce su identificador.
- **Pruebas:** `tests/celular-presencia.test.ts` (5) y dos en `conversacion-movil.spec.ts`, que fallan sin el arreglo. Con todo a la vez, la PC se cargó y fallaron 11 de `pnpm test` y 3 de `an2-movil`; repetidos aparte, esos archivos pasan enteros. Las 4 del teléfono emulado, bien.
- **Comprobado:** `evidencia/AN-I14.md`, por otra IA: 5 de 5. Al reabrir Iridium en la PC, el aviso tarda entre 1,5 y 10,4 segundos en irse: es lo que espera la app antes de volver a preguntar.
- **Aprendido:** con Playwright conectado al teléfono, la app no se entera de que quedó atrás y el aviso salía de más; lo que se vio al volver de la cámara (Q-556) pudo ser eso.

### AN-I13, el teléfono emulado — 2026-12-23 (D-393)
- **Qué quedó:** `tools/telefono.ts` prende un Android 16 sin ventana, instala el APK, toca, saca capturas y hace el gesto Atrás; `tests/telefono/android.spec.ts` empareja con la Iridium entera y prueba Atrás, un enlace y la cámara.
- **El error que mostró:** nadie atendía Atrás del lado de Android, y la app se cerraba. `MainActivity.java` ahora vuelve a la pantalla de antes; en la primera, deja la app atrás sin cerrarla.
- **Comprobado:** Q-553, Q-555, Q-556, Q-557 y Q-558 en una recorrida del evaluador el 2026-12-23 (`evidencia/Q-553.md` y las otras cuatro), con la IA de verdad.
- **Lo aprendido:** volver de una foto guardada del emulador a veces traba los relojes de Android, así que arranca de cero; con `hw.mainKeys` en sí (lo de fábrica), Android apaga los gestos.

### AN-I12, el avance solo desde el celular — 2026-12-23 (avance solo, T-320)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-avance.html`):
  1. En Pendientes de un proyecto, «Avance solo» tiene un interruptor que dice Prendido o Apagado: el mismo de Ajustes › Este proyecto en la PC. Cambiarlo en uno se ve en el otro, sin reiniciar nada.
  2. Apagarlo con un paso trabajando no lo corta: la pantalla dice que ese sigue hasta terminar y que no toma otro.
  3. Con un paso trabajando, se lee «Ahora: …» con **Frenar** al lado. Tocarlo lo detiene en la PC, también si trabaja en una copia en paralelo (con varios, los frena a todos), y el paso queda en la lista de hoy como «se cortó». Un aviso dice que lo hecho queda y que, prendido, puede tomar otro.
  4. Frenar no detiene una conversación tuya en ese proyecto, ni nada de otro proyecto. Si el paso ya había terminado, lo dice.
  5. «Días anteriores» abre los últimos 7 días sin contar hoy, un día por bloque, el más nuevo primero: cada paso con su hora, si se cortó o se quedó sin uso, y cuántas preguntas dejó. Atrás vuelve a Pendientes. Sin nada en esos días, el botón no está.
  6. Sin la PC se ve lo último, también los días anteriores, y ni el interruptor ni Frenar se pueden tocar.
  7. Con el avance solo apagado en los Ajustes de la PC, el proyecto dice que por eso no avanza en ninguno.
  8. Con una Iridium de antes, o en un proyecto sin el framework, no hay interruptor ni Frenar y Pendientes se ve como hasta ahora.
  9. *(tu mundo)* En tu celular, frenar un paso de verdad y ver que la PC lo detuvo.
- **Hecho:** lo de la PC (`compartido/celular.ts`, `app/celular.ts`, `app/conversacion.ts` › `frenarAvance`, `puente/`, `ipc/puente.ts`), la pantalla (`AvanceSolo.tsx`, con los días anteriores) y la maqueta `movil-avance`. La ventana de la PC cambia su interruptor en el momento cuando se toca en el celular. App 0.21.0.
- **Pruebas:** `avance-celular.test.ts`, `avance-movil.spec.ts` y `an1-celular.spec.ts` (con la Iridium de verdad y dos proyectos avanzando: frenar uno no toca el otro). `pnpm test` entero: 2702 pasan y 10 fallaron por demora o por un archivo ocupado, con la PC cargada; esos ocho archivos, repetidos aparte, pasan enteros. Las 66 con la app abierta que tocan el celular o el avance solo, bien. De paso, una de `pa10-enjambre` ya no depende de un tiempo fijo.
- **Comprobado:** `evidencia/AN-I12.md`, por otra IA, en dos vueltas: 8 de 9 (el 9 es tu prueba, Q-558). En la primera fallaron dos: un paso cortado dejaba de verse así cuando trabajaba otra conversación en el proyecto, y los días anteriores desaparecían con un paso trabajando y no eran siempre siete. La causa estaba en la PC y también se corrige en su sección Novedades. Queda un detalle: si el avance toma otro paso enseguida de frenar, ese puede verse un instante como «se cortó» antes de decir «Ahora: …».
### AN-I11, el chat con sus controles — 2026-12-23 (avance solo, T-320)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-chat-ia.html`, y `movil-chat.html`):
  1. En Chat, arriba del cuadro, una línea dice con qué modelo y esfuerzo trabaja la conversación («Opus 5.5 · Medio») y, a la derecha, cuánto se usó de las 5 horas y de la semana. Los dos se tocan.
  2. Tocar el modelo abre una hoja desde abajo con los modelos y los esfuerzos que ofrece la PC, el de ahora marcado. Elegir uno vale desde el próximo mensaje, también con la IA trabajando, y la ventana de la PC muestra lo mismo.
  3. Elegir un modelo de la otra IA (Claude u OpenAI) no cambia nada todavía: deja una conversación nueva en blanco con ese modelo, que empieza con lo que mandes. Con la IA trabajando, dice que se puede cuando termine.
  4. En una conversación nueva la línea muestra el modelo preferido, y elegir otro vale para esa conversación, sin tocar la de antes.
  5. Tocar el uso abre su detalle, el mismo de la PC: cada ventana con cuánto se usó y cuándo se libera, y si el ritmo de la semana alcanza. Con Codex, sus ventanas aparte.
  6. Una conversación anterior abierta para leer tiene «Seguir esta conversación»: vuelve al Chat con ella y lo que mandes la continúa; la ventana de la PC pasa a mostrarla también. Lo escrito sin mandar no se pierde.
  7. Con la IA trabajando, o con un mensaje en cola que no salió, «Seguir esta conversación» no corta ni manda nada: dice por qué no se puede.
  8. Si hay frentes trabajando en paralelo, el reloj los muestra arriba, cada uno con su nombre y «Trabajando» si su IA está en un turno. Tocar uno abre su conversación en vivo: se le escribe, se pone en cola, se detiene y se continúa ese frente sin tocar la del proyecto. Atrás vuelve a la lista.
  9. La de un frente ya terminado se lee y dice que no se sigue.
  10. La flecha y Atrás cierran una hoja abierta sin salir del chat. Sin la PC, el modelo no se cambia y el uso dice de cuándo es.
  11. Con una Iridium de antes, nada de esto aparece y el chat anda como hasta ahora.
  12. *(tu mundo)* En tu celular, con la IA de verdad: cambiar de modelo y seguir una conversación vieja.
- **Hecho:** lo de la PC (`compartido/celular.ts`, `puente/`, `ipc/puente.ts`), los controles (`ControlesChat.tsx`), el reloj con los frentes y Seguir (`Anteriores.tsx`) y la maqueta `movil-chat-ia`. Lo que la ventana y el celular muestran igual quedó en un solo lugar: `compartido/modelos-ia.ts` y `ui/DetalleUso.tsx`. App 0.20.0.
- **Pruebas:** `conversacion-celular.test.ts`, `conversacion-movil.spec.ts` y `an1-celular.spec.ts` (con una copia de verdad de un frente). `pnpm test` entero: fallaron por tiempo q290, t128 y t132, con la app armándose a la vez; solas pasan. De las pruebas con la app abierta se corrieron las 46 que tocan el celular o la conversación: falló una de `oa1-codex`, colgada al cerrar, que después pasó nueve veces seguidas. Una de `busqueda-movil` fallaba cada tanto desde antes porque apagaba la PC demasiado pronto: arreglada.
- **Comprobado:** `evidencia/AN-I11.md`, por otra IA, en dos vueltas: 10 de 12 (el 12 es tu prueba, Q-557). El 8 falló en la primera, porque el reloj abierto no ponía al día «Trabajando», y quedó arreglado. El 4 sigue fallando en un caso: al seguir desde el reloj la conversación de antes, toma el modelo de la nueva, porque la PC guarda uno por proyecto; cambiarlo es T-321.
### AN-I10, la pregunta y el chat completos — 2026-12-23 (avance solo, T-320)
- **Criterios de aceptación** (las maquetas, `diseno/pantallas/movil-pregunta.html` y `movil-chat.html`):
  1. Una pregunta que cita maquetas las muestra con su miniatura y su nombre. Tocar una la abre entera ahí mismo, para acercarla; la flecha y Atrás vuelven a la pregunta, en el mismo lugar y con lo escrito.
  2. Si cita varias, abajo de la maqueta abierta se pasa de una a otra sin volver. La que ya no está se dice y no se abre.
  3. A una respuesta se le suman hasta cinco fotos de la cámara o la galería, y se sacan. Quedan en la PC con la respuesta, igual que una imagen pegada en la Bandeja de la PC.
  4. Sin la PC, una respuesta con fotos queda En espera y sale sola cuando vuelve, una sola vez, con sus fotos.
  5. Corregir desde el celular una respuesta que ya tenía imágenes no las pierde: dice cuántas son y deja quitarlas.
  6. En el chat, y en una conversación anterior, lo que escribe la IA se ve con su formato: negritas, títulos, listas, código, tablas (la ancha se corre de lado sin mover la pantalla) y enlaces, que se abren en el navegador.
  7. En el chat, tocar una pregunta que dejó la IA la abre para contestarla; si ya no espera respuesta, lo dice. Al volver, lo escrito sin mandar sigue en el cuadro.
  8. *(tu mundo)* En tu celular, con tus preguntas, una maqueta se entiende y la foto de la cámara llega.
- **Hecho:** lo de la PC (`compartido/celular.ts`, `app/celular.ts`, `puente/`), la pregunta (`Pregunta.tsx`), las fotos y lo escrito sin mandar en piezas compartidas (`Fotos.tsx`, `escrito.ts`), el visor de Diseño abierto también desde una pregunta y el chat con formato (`Conversacion.tsx`). Las maquetas `movil-pregunta` (nueva) y `movil-chat`. App 0.19.0.
- **Arreglado de paso:** corregir desde el celular una respuesta con imágenes las borraba; una maqueta abierta sin la PC quedaba «dibujando» cuando volvía; una pregunta que ya no estaba parecía un corte con la PC; lo escrito en el chat se perdía al salir.
- **Pruebas:** `an2-celular.test.ts`, `t250-citado-celular.test.ts`, `conversacion-celular.test.ts`, `an2-movil.spec.ts`, `conversacion-movil.spec.ts` y `an1-celular.spec.ts`, más las otras del celular, que pasan. En `pnpm test` entero fallaron por la carga q290, t128, t132, co6 y t166, y en las del celular una de `busqueda-movil`; repetidas solas, pasan.
- **Comprobado:** `evidencia/AN-I10.md`, por otra IA, en dos vueltas: 6 de 8 (el 8 es tu prueba, Q-556). El 6 falló por los enlaces del chat: en la primera, un documento que nombra la IA abría una página vacía; en la segunda, los enlaces a sitios no se podían tocar. Los dos quedaron arreglados con sus pruebas automáticas; el último ya no lo volvió a mirar el evaluador, así que va también en Q-556.
### AN-I9, una idea abierta en el celular — 2026-12-23 (avance solo, T-320)
- **Criterios de aceptación** (la maqueta, `diseno/pantallas/movil-idea.html`):
  1. En Ideas y en las Ideas de un proyecto, tocar una idea la abre entera: el código, de quién es, su título, su nota con formato, enlaces y fotos. La flecha y Atrás vuelven a la lista. Un enlace para revisar no se abre como idea.
  2. Una idea que la IA evaluó muestra «Conviene aprobarla» o «Conviene rechazarla» con su porqué, y en la lista «Conviene aprobar» o «Conviene rechazar».
  3. Aprobar la deja «Aprobada» en el celular y `pendiente` en el `trabajo.md` de la PC; tocarlo otra vez la deja sin evaluar.
  4. Rechazar la deja «Rechazada» y ofrece decir por qué, sin obligar; el motivo queda escrito en la idea en la PC.
  5. Un comentario queda en la idea, con «Tú» y la fecha, igual que desde la PC; la respuesta de la IA se ve debajo con «La IA». Lo escrito sin mandar sigue ahí al volver a abrirla.
  6. Una idea hecha se lee y se comenta, sin Aprobar ni Rechazar.
  7. Sin la PC, una idea ya vista se lee; lo que se decide o comenta dice «En espera» y sale solo cuando la PC vuelve, una sola vez.
  8. Si mientras tanto la idea cambió de estado en la PC, queda lo de la PC y el celular lo dice.
  9. *(tu ojo)* En tu celular, con tus ideas, se lee cómoda y se decide sin ir a la PC.
- **Hecho:** lo de la PC (`compartido/celular.ts`, `app/celular.ts`, `puente/`), la pantalla (`IdeaAbierta.tsx`), la cola con las decisiones (`cola.ts`, `en-espera.ts`, `idea-abierta.ts`) y la maqueta `movil-idea`. La escucha (`escucha.ts`) manda lo pendiente también si la app se abrió con la PC apagada. App 0.18.0.
- **Pruebas:** `idea-celular.test.ts` (9), `idea-movil.spec.ts` (2), una más en `celular-escucha.test.ts` y las demás del celular, que pasan. `pnpm test` entero se corrió antes del arreglo de la escucha: fallaron t128, t132 y q290 por tiempo, con otras cosas corriendo; repetidas, pasan.
- **Comprobado:** `evidencia/AN-I9.md`, por otra IA: 8 de 9 criterios en dos vueltas (el 9 es tu prueba, Q-555). La primera encontró que, con la app abierta sin la PC, lo pendiente no salía solo; quedó arreglado, con tres detalles más, y la segunda lo confirmó.
### AN-I8, un chat nuevo desde el celular — 2026-12-23 (T-320)
- **Por qué no se podía:** no fallaba nada. AN-I6 dejó el celular escribiendo solo en la conversación de ahora y nunca tuvo **Nueva**.
- **Criterios de aceptación:**
  1. En Chat de un proyecto con conversación, arriba está «Conversación nueva» (＋), al lado del reloj. Tocarlo deja el hilo vacío, con «Conversación nueva» debajo del nombre, y no le manda nada a la IA.
  2. Desde ahí, «Volver a la de antes» muestra otra vez la conversación que estaba, sin haber mandado nada.
  3. Enviar un mensaje (también con una foto) empieza una conversación nueva: se ve solo ese mensaje y la IA trabajando, y la de antes queda en el reloj.
  4. Con el cuadro vacío, Continuar empieza una nueva que sigue con el proyecto.
  5. Con la IA trabajando, tocar «Conversación nueva» no corta nada y dice que se puede cuando termine o con Detener.
  6. Si la IA empieza a trabajar mientras escribes la nueva, el celular vuelve a la conversación que trabaja y lo escrito sigue en el cuadro.
  7. Sin la PC, «Conversación nueva» está apagado. En un proyecto sin conversaciones no aparece: Continuar ya la empieza.
  8. *(tu mundo)* En tu celular, con la IA de verdad, la conversación nueva aparece también en la ventana de la PC.
- **Hecho:** `nueva` en el pedido `enviar` (`compartido/celular.ts`, `puente/celular.ts`), que va por `Conversaciones.seguir`; la PC avisa que sabe hacerlo con `puedeNueva`, así que con una Iridium de antes el botón no aparece. Vuelve al modelo preferido y la ventana se entera (`ajustesIaCambio`). La maqueta `movil-chat`, con su estado nuevo. App 0.17.0, armada y publicada en la PC.
- **Pruebas:** `conversacion-celular.test.ts`, `conversacion-movil.spec.ts` y `an1-celular.spec.ts` (la Iridium entera con el motor falso). En `pnpm test` entero fallaron d081, q290, t128 y t132 por la carga; solas pasan.
- **Comprobado:** `evidencia/AN-I8.md`, por otra IA: 7 de 7 bien. Encontró que el aviso «No salió…» quedaba pegado; arreglado después con su prueba automática, sin una segunda vuelta.
### AN-I3, los avisos al celular — 2026-12-16 (avance solo, T-14, D-360)
- **Criterios de aceptación** (de D-360 y `ux.md` › Los avisos):
  1. En Proyectos, mientras los avisos no estén activados, arriba un recuadro «Avisos en este celular» que dice qué avisa (una pregunta que frena, un paso que termina solo, un APK listo, aunque la app esté cerrada) y que Android muestra un aviso fijo, con Activar y Ahora no.
  2. Activar los deja activados: abajo de la lista dice «Avisos activados. Llegan en la Wi-Fi de tu casa.» con Apagar, y la app le pasa al servicio de Android la dirección, la clave y la huella de la PC.
  3. «Ahora no» saca el recuadro y deja abajo «Avisos apagados en este celular.» con Activar, también al volver a abrir la app.
  4. Si Android no dejó mostrar avisos, el recuadro dice «Android no deja mostrar los avisos», con Abrir Ajustes y Activar.
  5. Tocar un aviso abre la app en lo suyo: una pregunta, para contestarla; un paso del avance solo, su proyecto en Pendientes; un APK, Apps; la versión nueva de Iridium, Proyectos.
  6. La PC da los avisos de hoy (`GET /api/avisos`, solo al celular emparejado): pregunta que frena sin contestar, paso del avance solo terminado o cortado en el último día, APK listo.
  7. El servicio, con la app cerrada, escucha a la PC, pide los avisos con cada cambio y avisa cada uno una sola vez; lo que ya estaba al activarlos no avisa.
  8. Quitado el celular en Ajustes › Celular, el servicio deja de escuchar y los avisos quedan apagados.
  9. *(tu mundo)* En tu celular, con la app cerrada y la pantalla apagada, llega el aviso y tocarlo la abre; el aviso fijo dice si la PC responde.
  10. *(tu mundo)* La batería no baja de más en un día.
  11. *(tu ojo)* Los textos se entienden.
- **Hecho:** en la PC, `GET /api/avisos` (`puente/servidor.ts`, `puente/celular.ts` › `avisos`, `app/celular.ts` › `avisosCelular`), con un id fijo por aviso. En Android, `AvisosService` (en primer plano, `specialUse`, cuatro canales), `EscuchaPc` (la escucha cifrada y fijada, con esperas crecientes y despertar al volver la red), `Avisador` (qué es nuevo; la primera lista no avisa; lo que se va se recuerda 3 días), `AvisosPlugin` (activar con el permiso y sin ahorro de batería, configurar, apagar, el aviso tocado) y `ArranqueAvisos` (al prender el celular y tras actualizar). En la app, `avisos.ts` y `pantallas/Avisos.tsx` (el recuadro arriba de Proyectos y la línea de abajo); el vínculo nuevo se le pasa al servicio. App 0.16.0. Sin ntfy: `diseno-tecnico.md` › Los avisos, reescrito.
- **Pruebas:** `tests/avisos-celular.test.ts` (6: qué avisa y qué no, el servidor con y sin clave, y el Java del servicio compilado contra el servidor real: conecta, avisa lo nuevo una vez y se apaga si lo quitan) y `tests/e2e/avisos-movil.spec.ts` (4, con capturas `an3-movil-*.png`). `pnpm test` entero: fallaron co6, pa10, t128 y app-conversacion, que cambian de una corrida a otra; solas pasan.
- **Comprobado:** `evidencia/AN-I3.md`, por otra IA: 8 de 8 bien a la primera; lo nativo de Android (el permiso, el toque real, el aviso fijo) necesita el celular.
- **Queda:** tu prueba en el celular (Q-518). Si la PC cambia de dirección con la app cerrada, el servicio no la busca: la busca la app al abrirse.

### AN-I7, un proyecto con su barra de abajo — 2026-12-15 (avance solo, T-274, D-355)
- **Criterios de aceptación** (de `ux.md` › Un proyecto, con su barra de abajo, aprobada en Q-510):
  1. Al entrar en un proyecto, la barra de abajo cambia a Pendientes, Chat, Ideas y Diseño, y abre en Pendientes.
  2. Pendientes muestra Ahora (el frente o hito y el Próximo paso), Te esperan (sus preguntas, que se abren para contestarlas) y Avanzó solo; en la barra, la cuenta de lo que frena, en naranja.
  3. Chat es la conversación del proyecto, con el cuadro arriba de la barra y el reloj de las anteriores arriba a la derecha; en la barra, el punto verde que late mientras la IA trabaja, también desde otra sección.
  4. Ideas trae las de este proyecto, sin elegir el lugar, con Anotar arriba a la derecha, que anota en este proyecto.
  5. Diseño trae las maquetas del proyecto por sección, cada una con su miniatura y si ya está en la app («En la app desde el 2 dic») o no; sin maquetas, «Este proyecto todavía no tiene maquetas».
  6. Tocar una maqueta la abre entera a lo ancho, para acercarla, con sus versiones abajo si tiene; la barra sigue en Diseño.
  7. La flecha de arriba vuelve a la lista y trae la barra de siempre (Proyectos, Bandeja, Ideas y Apps).
  8. Sin la PC, cada sección muestra lo último visto con «Tu PC no responde»; en el Chat no se escribe, y nada late.
  9. Con una Iridium de antes en la PC (sin Diseño para el celular), Diseño dice que hay que actualizarla.
  10. *(tu mundo)* En tu celular, acercar una maqueta con dos dedos.
  11. *(tu ojo)* Se entiende y se lee cómodo en el celular.
- **Hecho:** en el celular, un proyecto abre en Pendientes con su barra de abajo (Pendientes con la cuenta naranja de lo que frena, Chat con el punto que late, Ideas del proyecto con Anotar, Diseño); la flecha vuelve a la barra de siempre. Diseño pide a la PC la lista de maquetas de su tabla de Pantallas y cada una dibujada (`infra/diseno/fotografo.ts`, D-359), con sus versiones; una Iridium de antes dice que hay que actualizarla. App del celular 0.15.0.
- **Comprobado:** `evidencia/AN-I7.md` (7 de 9; las dos de tu celular, en Q-516). Lo que falló, que quieto en Pendientes o Ideas sin la PC no avisaba, quedó arreglado: al cortarse la escucha de avisos el celular le pregunta a la PC y dice «Tu PC no responde» enseguida. El punto «verde» del criterio era una palabra mal puesta: es el color de acento, como en la maqueta (corregido en `ux.md`).
- **Pruebas:** `tests/diseno-celular.test.ts`, `tests/celular-escucha.test.ts` (el corte), `tests/e2e/proyecto-movil.spec.ts` (3, con el sin PC quieto) y `tests/e2e/conversacion-movil.spec.ts`.

### AN-I6, el reloj de la conversación: las anteriores — 2026-12-13 (avance solo, T-267)
- **Criterios de aceptación** (de `ux.md` › La conversación de un proyecto, escritos antes de mostrarlo al evaluador):
  1. En la conversación de un proyecto, arriba a la derecha, el reloj («Conversaciones anteriores») abre la lista de las conversaciones del proyecto, la más nueva primero, con su título y cuándo.
  2. En la lista, la de ahora dice «La de ahora: aquí le escribes»; la que la IA trabaja ahora dice «Trabajando» en verde; la que empezó Iridium solo y la de un frente en paralelo lo dicen.
  3. Tocar una anterior la abre para leer: su título y cuándo arriba, tus mensajes y lo de la IA con sus pasos como en la conversación, nada en vivo y sin cuadro para escribir; abajo dice que para seguirla se elige en la PC.
  4. Leer una anterior no cambia la conversación de la PC ni le manda nada a la IA.
  5. Tocar la de ahora vuelve a la conversación, que se sigue escribiendo; Volver lleva de la leída a la lista y de la lista a la conversación.
  6. Una conversación que la PC ya no tiene dice «Esta conversación ya no está en la PC».
  7. Una muy larga trae las últimas 80 entradas y arriba dice «Lo anterior se lee en la PC».
  8. Con una Iridium de antes en la PC (sin el reloj), la lista dice que hay que actualizarla.
  9. *(tu ojo)* Se entiende y se lee cómodo en el celular.
- **Hecho:** el servidor suma `GET /api/conversaciones/:id/anteriores` y `…/anteriores/:conversacion` (`puente/servidor.ts`), con `Conversaciones.lista` y `Conversaciones.leer` de la ventana (`ipc/puente.ts`), que leen sin tocar la del proyecto; `app/celular.ts` › `anterioresCelular` y `leidaCelular` (las últimas 80 entradas, nada en vivo). En la app, el reloj arriba a la derecha de la conversación y `pantallas/Anteriores.tsx` (la lista y la leída, que guardan lo último visto para verlo sin la PC); el hilo se comparte con la conversación (`Entradas`). Desde el celular solo se leen (`ux.md` › Lo que elegí sin preguntarte). App 0.13.0, publicada en la PC.
- **Pruebas:** `tests/conversacion-celular.test.ts` (3 más: la lista con sus marcas, leer una con su id, una que no está y un id raro, y una larga) y `tests/e2e/conversacion-movil.spec.ts` (1 más, con capturas `t267-movil-anteriores.png` y `t267-movil-leida.png`). `pnpm test` entero: fallaron co6, t128 y t174 con el APK armándose a la vez; solas pasan.
- **Comprobado:** `evidencia/AN-I6-reloj.md`, por otra IA, también con la Iridium de verdad: 8 de 8 bien a la primera. De lo que anotó para mirar, arreglado: una conversación que ya no está mostraba igual «Para seguirla, elígela en la PC».
- **Queda:** tu ojo, en tu celular (Q-505).

### AN-I6, la conversación de un proyecto en el celular — 2026-12-13 (T-267)
- **Criterios de aceptación** (de `ux.md` › La conversación de un proyecto, escrita antes de construir):
  1. En un proyecto, Ahora tiene el botón Conversación, con «Trabajando» en verde si la IA está en un turno.
  2. La conversación muestra arriba el nombre del proyecto y «Trabajando · N min» con el punto que late; tus mensajes a la derecha; lo de la IA con quién es, su texto y sus pasos en una línea, el que hace ahora en vivo.
  3. Trabajando, el botón es Detener y frena a la IA.
  4. Trabajando, lo que escribís queda «En cola» arriba del cuadro, con Sacar, y sale solo cuando termina el turno.
  5. Terminada, dice «Terminó a las HH:MM · N mil tokens»; con el cuadro vacío el botón es Continuar y con texto o una foto, Enviar; la foto de la cámara o la galería se ve en el cuadro antes de mandarla y el mensaje mandado dice cuántas fotos llevó.
  6. Lo que se manda desde el celular va a la misma conversación del proyecto en la PC.
  7. Sin la PC, «Tu PC no responde» con la hora de lo que ves y el cuadro apagado: no se escribe.
  8. Con una Iridium de antes en la PC (sin la conversación), la pantalla dice que hay que actualizarla.
  9. *(tu mundo)* En tu celular, con tu PC: escribirle a la IA de verdad y verla trabajar en vivo.
  10. *(tu ojo)* Se entiende y se lee cómodo en el celular.
- **Hecho (D-349):** la PC suma `GET` y `POST /api/conversaciones/:id` (`puente/servidor.ts`), que arma `puente/celular.ts` con la conversación de la ventana (`Conversaciones.abrir`, `seguir`, `detener`) y `app/celular.ts` › `conversacionCelular` (las últimas 80 entradas en texto, los pasos en una línea, las fotos contadas, el estado, los tokens). Lo escrito con la IA trabajando queda en la cola del celular en la PC y sale solo al terminar bien el turno (`alCambioConversacion`, desde `ipc/puente.ts`); cortado, queda frenado hasta Mandar ahora. Las fotos van como pegadas. En la app, `pantallas/Conversacion.tsx` con el botón Conversación en Ahora (`Proyecto.tsx`); la pide cada 2 s mientras la IA trabaja (6 s quieta, 15 s sin la PC) y enseguida después de mandar algo. App 0.12.0, publicada en la PC.
- **Pruebas:** `tests/conversacion-celular.test.ts` (12: lo que ve el celular, mandar con fotos, Continuar, una vez aunque llegue dos veces, la cola que sale al terminar, Sacar, Detener con la cola frenada, una Iridium sin la conversación) y `tests/e2e/conversacion-movil.spec.ts` (2, con capturas `t267-movil-*.png`). `pnpm test` entero: las tres que fallaron (t128, co6, pa10) cambiaban de una corrida a otra y pasan solas.
- **Comprobado:** `evidencia/AN-I6.md`, por otra IA, también con la Iridium de verdad y el motor falso: 7 de 8 en la primera vuelta (el «Trabajando» del botón en celeste; y dos detalles: el cuadro con una Iridium vieja y la espera de hasta 6 s tras mandar), todo arreglado y bien en la segunda.
- **Queda:** tu prueba en el celular con la IA de verdad (Q-505); las conversaciones anteriores desde el reloj; que la cola del celular se vea en la ventana de la PC.


### AN-I5, Apps — 2026-12-10 (T-236, D-333)
- **Hecho:** el formato `.iridium/apk/apk.json` (`core/apk-proyecto.ts`) con su regla del control (`core/control/apk.ts`) y su lector (`infra/apk-proyectos.ts`: el tamaño y la huella los saca la PC, guardada mientras el APK no cambie). El servidor suma `GET /api/apps` (sin archivados ni `ar.iridium.movil`) y `GET /api/apps/<id>/apk`. En la app, la pestaña Apps (`pantallas/Apps.tsx`, `apps.ts`), y el complemento nativo `Actualizar` baja cada app con su propio nombre, dice qué versión hay instalada (`instalada`) y la abre (`abrir`); el manifiesto ve solo las apps que se abren desde el inicio (`<queries>`). La receta de la biblioteca y su novedad. App 0.10.0.
- **Pruebas:** `tests/apps-celular.test.ts` (12: `apk.json`, el control, el lector, el servidor con y sin clave, y qué botón lleva cada app) y `tests/e2e/apps-movil.spec.ts` (2, con capturas `t236-movil-apps*.png`). `pnpm test` entero pasó (t128 falló por tiempo con otra IA en la PC; sola, pasa).
- **Queda:** la prueba en tu celular con un proyecto de verdad (Q-483); que Iridium arme el APK solo con cada commit, como las apps de escritorio (por ahora lo corre la IA de cada proyecto al cerrar una iteración).

### El celular le cuenta sus errores a la PC — 2026-12-07 (avance solo, T-226)
- **Hecho:** `POST /api/errores` en el servidor (Zod, 16 KB, 30 por hora, una vez aunque llegue dos) y la línea del registro (`core/celular.ts` › `lineaDeErrorCelular`: sin caracteres de control, el detalle con sangría y hasta 40 líneas). En la app, `errores.ts`: la lista guardada, el envío en orden y los errores sueltos (`window`, `unhandledrejection` y los de React con su pila de componentes); los cuentan bajar e instalar la versión, traer lo de la PC, abrir un proyecto o una pregunta, ver si hay versión nueva y lo que la PC no aceptó de En espera. App 0.7.0.
- **Pruebas:** `tests/errores-celular.test.ts` (7: el registro, sin clave, tamaños y forma, repetido, el tope por hora y la línea) y dos más en `tests/e2e/an4-movil.spec.ts` (la descarga que falla y un error sin atrapar llegan al registro). `pnpm test` entero: fallaron 5 pruebas lentas de git y de la ventanita de actualización (40–70 s con otra IA usando la PC); solas pasan, salvo `t128` › «si el instalador termina sin cambiar Iridium.exe», que no ve el instalador de Windows y no toca nada del celular.

### Pruebas del celular — 2026-12-07 (Q-437, Q-439, Q-442, Q-443, Q-444)
- **Hecho:** todas las casillas bien en el celular del usuario; Q-443 aprobada provisionalmente y confirmada con el uso el 2026-12-07. AN-I1 y AN-I2, hechas.
- **Queda:** la casilla de respaldar la firma quedó sin marcar con «¿Eso qué es?»: explicada en T-211 y pasada a la decisión Q-458.

### Prueba: la app se actualiza sola — 2026-12-07 (Q-454)
- **Hecho:** con la 0.6.1 a mano, la app ofreció la 0.6.2, la bajó, pidió el permiso de instalar, abrió la ventana de Android y siguió emparejada: AN-I4 queda hecha.
- **Aprendido:** en cada versión Play Protect pregunta si analizar la app: cada APK nuevo es una app que Google nunca vio. Se instala bien con o sin análisis. No es de la app: se apaga en el celular (Play Store › tu perfil › Play Protect › ⚙ › «Mejorar la detección de apps dañinas»), sin apagar Play Protect. Publicarla en la Play Store no hace falta; registrarla (T-9) puede que lo evite cuando rija la verificación, sin confirmar.

### Arreglo: la app no podía bajar ninguna versión — 2026-12-07 (Q-440)
- **Hecho:** en Q-440 el cartel decía «Algo falló al bajarla» y la PC no registró ningún pedido: el complemento de Android leía el tamaño del APK con `getLong`, que en Capacitor solo acepta un `Long`, y un tamaño de 37 MB llega como `Integer`; quedaba vacío y la descarga se cortaba antes de empezar («faltan datos»). Pasaba en todas las versiones de la 0.3.0 a la 0.6.0, así que ninguna puede ponerse al día sola: la 0.6.1 se instala a mano una vez y la PC ya ofrece la 0.6.2 (Q-454). El cartel de error muestra además, chico, lo que dijo el complemento («Detalle: …»). La idea del usuario de que el celular mande sus errores a la PC queda en T-226.
- **Pruebas:** `tests/e2e/an4-movil.spec.ts` (3, ahora también el detalle del fallo) y `tests/an4-celular.test.ts`. La lectura del tamaño en Android no tiene prueba automática (se compila al armar el APK): la confirma Q-454.

### Cifrar lo que viaja por la Wi-Fi — 2026-12-07 (avance solo, T-208, D-308)
- **Hecho:** en la PC, `core/certificado.ts` arma un X.509 v3 propio (ECDSA P-256, 20 años) sin dependencias e `infra/certificado-celular.ts` lo guarda en `celular-certificado.json`; el servidor atiende HTTPS y HTTP en el mismo puerto (mira el primer byte) y sin cifrar solo mientras el celular no habló cifrado (`cifrado` en `celular.json`; después 426, sin sumar al freno). El QR lleva `cert=`; Ajustes › Celular dice «conexión cifrada» o «sin cifrar hasta que la app se ponga al día». En la app, todo por `https://` con la huella fijada (`cifrado.ts`; la primera vez sin QR, la que presenta la PC); en Android, `Certificados.java`, `CifradoPlugin.java` y `ClienteWeb.java` (el WebView acepta solo esa huella), y `ActualizarPlugin` baja fijado. APK 0.6.0, publicado en la PC.
- **Pruebas:** `tests/cifrado-celular.test.ts` (9: el certificado bien formado, el mismo de una vez a otra y otro si no sirve; emparejar cifrado; la app vieja que pasa a cifrado; un cliente que no confía y basura no lo rompen; y `Certificados.java` compilado con el Java de `movil/.herramientas/` contra el servidor real: ve la huella, habla fijado y corta a otro certificado). `tests/e2e/cifrado-movil.spec.ts` (3: emparejar escribiendo el código fija la huella; un vínculo de antes la aprende al abrir y la PC deja de atenderlo sin cifrar; Chromium ve el certificado como `ERR_CERT_AUTHORITY_INVALID`, el que el WebView deja aceptar). Las pruebas de la app (an1, an2, an4, avance, búsqueda) ya corren cifradas. El APK lleva las clases nuevas.
- **Aprendido:** la prueba de Java se colgaba porque `execFileSync` frenaba al mismo proceso que hacía de PC; con el Java aparte anduvo a la primera.
- **Queda:** confirmar en el celular que el WebView avisa el certificado también en los pedidos de la página (Q-444); si no, los pedidos irían por un complemento nativo.

### Encontrar la PC sola en la red — 2026-12-07 (avance solo, T-209, D-307)
- **Hecho:** en la PC, `puente/busqueda.ts` escucha UDP en el puerto del servidor mientras está abierto (grupo `224.0.0.167` en cada dirección de la casa, que repasa cada 30 s, y la difusión), contesta solo a la casa, a preguntas bien formadas y a 20 por segundo; `Celular.contestarBusqueda` dice el puerto, si muestra un código (con el nombre) y la prueba (`pruebaDeHuella`: HMAC del reto con la huella). Los mensajes, con Zod en `compartido/celular.ts`. En la app, el complemento nativo `BuscarPcPlugin.java` (pregunta al grupo y a la difusión, junta respuestas 1,5 s), `buscar.ts` (la prueba con WebCrypto, una búsqueda compartida cada 15 s) y `cliente.ts`, que busca cuando ninguna dirección contesta y deja la nueva adelante; Emparejar con la dirección opcional. APK 0.5.0, publicado en la PC.
- **Pruebas:** `tests/busqueda-celular.test.ts` (8, con UDP de verdad: la pregunta mal formada, la prueba igual a la que calcula la app, sin servidor, mostrando el código, emparejada, el freno, al cancelar). `tests/e2e/busqueda-movil.spec.ts` (3: emparejar solo con el código, la PC en otra dirección con una Iridium ajena que contesta sin la prueba, y sin la PC). Capturas en `test-results/busqueda-movil-*.png`. Con la red real de esta PC, la escucha recibe y contesta por multicast, difusión y directa. El APK lleva el complemento.
- **Aprendido:** varios pedidos fallan juntos al abrir la app; si cada uno buscaba por su cuenta, el segundo se quedaba sin resultado: comparten la búsqueda.
- **Queda:** nada; probado con el router de verdad (Q-443, 2026-12-07).

### Lo que avanzó solo, en el celular — 2026-12-07 (avance solo)
- **Hecho:** `Conversaciones.avanzando()` da los pasos del avance que trabajan ahora (con el proyecto de una copia en paralelo); el servidor del celular los junta con lo que anotó el arranque (`Arranque.estado().semana`, el mismo del aviso al volver) en `app/celular.ts`: `avanza` en cada fila y `avanzo` en un proyecto (lo de ahora, después los pasos de hoy en la hora de la PC, el más nuevo primero; el arranque del período y los pasos con la Bandeja dicen «Procesar tus respuestas»). Si no se puede leer, la grilla sale igual sin la marca y queda en el registro. Cada cambio del arranque le avisa también a la app abierta. En la app, la marca verde con el robot (cortada con «…») y la sección Avanzó solo con el robot, el tilde o el aviso ámbar; lo último visto de una versión anterior no la rompe. APK 0.4.0, publicado en la PC.
- **Pruebas:** `tests/avance-celular.test.ts` (10: la marca, también con dos pasos o sin texto; solo hoy, solo lo que arrancó y de ese proyecto; cortado y sin uso; un paso que el usuario siguió queda hecho; el servidor de verdad con y sin el avance). `tests/e2e/avance-movil.spec.ts` (1: la marca en dos filas y cortada, un proyecto con Ahora y dos pasos con hora, otro sin la sección). Capturas en `test-results/avance-movil-*.png`. Las otras pruebas de la app (an1, an2, an4) siguen pasando.
- **Aprendido:** la maqueta ponía lo de ahora al final; va primero, que es lo que se busca al abrir.
- **Queda:** que el celular avise cuando un paso termina, con los avisos (T-14).

### AN-I4, la app se pone al día desde la PC — 2026-12-06 (D-302)
- **Hecho:** `armar-apk.mjs` publica el APK con su versión y su huella en `celular-app/` de los datos de Iridium; `infra/app-celular.ts` lo lee; el servidor suma `GET /api/app` y `GET /api/app/apk`. En la app: el complemento nativo `ActualizarPlugin.java` (versión instalada, bajar con la clave comparando tamaño y SHA-256, abrir el instalador o el permiso de instalar apps), `actualizar.ts` (lo mismo con `fetch` en un navegador, para las pruebas) y el recuadro `AppNueva` arriba de Proyectos. Permiso `REQUEST_INSTALL_PACKAGES`. APK 0.3.0 (para instalar a mano) y 0.3.1 publicada en la PC para probarlo.
- **Pruebas:** `tests/an4-celular.test.ts` (10: el número de versión, cuándo se ofrece, un APK a medio copiar o un `version.json` roto no se ofrecen, sin clave nada, el archivo entero con su huella, una versión armada con Iridium abierto). `tests/e2e/an4-movil.spec.ts` (3: la ofrece, la baja y abre el instalador; con la misma versión no ofrece nada; si llega distinta no se instala y Reintentar la baja de nuevo). Capturas en `test-results/an4-movil-*.png`. `aapt2` confirma que el APK pide el permiso de instalar.
- **Aprendido:** Actualizar vuelve a preguntarle a la PC qué tiene antes de bajar: si la armó de nuevo entre medio, baja la de ahora y no falla por la huella vieja.
- **Queda:** que la PC avise al celular apenas hay una versión nueva, con los avisos (T-14); registrar la app antes de 2027 (T-9).

### AN-I2, contestar y anotar desde el celular — 2026-12-06 (avance solo, D-301)
- **Hecho:** en la PC, el servidor suma `GET /api/bandeja`, `GET /api/preguntas/:id/:codigo`, `POST …/respuesta`, `GET /api/ideas/:id` (o `sueltas`) y `POST /api/ideas` (hasta 5 fotos de 5 MB), validados con Zod; contestar llama a `Pendientes.responder` y anotar a `anotarIdea` con el número de Iridium, como la pantalla. Un envío repetido (mismo identificador) se hace una vez; tras cerrarse la PC, una respuesta ya escrita igual vale como guardada. En la app: la barra de abajo, la Bandeja con filtros, una pregunta (opciones con ★, Otro, nota; casillas con su nota; Aprobar provisionalmente; lo escrito se guarda al volver), un proyecto con sus preguntas que se abren y «+ Idea», Ideas con sus lugares y Anotar con Cámara y Galería (el selector de Android, achicadas a 2000 px en JPEG), y la cola En espera (`movil/src/cola.ts`) con Descartar para lo que la PC no aceptó. El ícono de la cámara, sumado a los de Iridium. APK 0.2.0.
- **Pruebas:** `tests/an2-celular.test.ts` (15, con proyectos de verdad: misma respuesta que desde la PC, prueba y provisional, envío repetido, PC cerrada en el medio, ya procesada, formas raras; idea con foto en `trabajo.md` y `docs/ideas/T-n/`, suelta, repetida, tamaños). `tests/e2e/an2-movil.spec.ts` (4: contestar desde la Bandeja con filtro, el borrador al volver, una foto de 3000 × 2000 que llega de 2000 × 1333, y sin la PC En espera que sale al Reintentar). Capturas en `test-results/an2-movil-*.png`.
- **Aprendido:** la Bandeja se vuelve a dibujar al cerrar una pregunta: el filtro tiene que vivir en la app, si no se perdía (lo encontró la prueba).
- **Queda:** la marca de lo que avanza solo y «Avanzó solo» en un proyecto (paso propio en la ruta); la cámara de verdad se ve en Q-439.

### El ícono de Iridium en la app — 2026-12-06 (avance solo, T-210)
- **Hecho:** el ícono adaptable de Android con la brújula y el fondo de `.proyecto-icono.svg`, dibujados como vectores (nítidos en todo tamaño; la app pide Android 8 o más, así que no hacen falta las imágenes por densidad), con su versión de un color para los íconos temáticos de Android 13. El arranque, negro con la brújula al centro (`Theme.SplashScreen`), y el fondo de la app negro mientras carga. Se borraron los íconos y las imágenes de arranque de Capacitor. La app pasó a 0.1.1 y el APK se volvió a armar y firmar.
- **Pruebas:** dos en `tests/an1-celular.test.ts` (el ícono usa los colores de Iridium y no quedan las imágenes de Capacitor). El ícono redondo, el redondeado, el temático y el arranque, dibujados desde los archivos de Android en `test-results/an-icono-movil.png`; `aapt2` confirma que el APK los lleva.
- **Aprendido:** Gradle guardaba los recursos viejos: después de borrar los de Capacitor hubo que armar desde cero (`movil/android/app/build`).

### AN-I1, la app y la Wi-Fi de la casa — 2026-12-06 (D-297)
- **Hecho:** la PC sin Tailscale (`infra/red-local.ts`: las direcciones de la casa sin las redes virtuales; el servidor en `0.0.0.0` que rechaza toda dirección no privada; el QR con `ip:puerto`, el código y el nombre; Ajustes › Celular con «Esta PC no está en una red» y la dirección debajo del código, en español neutro). Un proyecto por dentro en el servidor (`GET /api/proyectos/:id`: el Próximo paso y las preguntas abiertas, sin las que están en pausa). La app (`movil/`: Capacitor 9, React, las mismas piezas y tokens con las medidas del dedo): Emparejar, Proyectos, un proyecto, lo último visto con su hora, la escucha en vivo y volver a Emparejar si la PC lo quitó. El APK (`movil/armar-apk.mjs`): firmado, apunta a Android 16 y declara el permiso de red local de Android 17.
- **Pruebas:** `tests/an1-celular.test.ts` (24: la red de la casa, direcciones públicas rechazadas, el QR nuevo, un proyecto por dentro), `tests/e2e/an1-celular.spec.ts` (2, con Iridium abierto) y `tests/e2e/an1-movil.spec.ts` (2: la app en Edge sin ventana, en tamaño de teléfono, contra el servidor de verdad: código equivocado, emparejar, Proyectos, un proyecto, sin la PC y quitado). Capturas en `test-results/an1-movil-*.png`. La firma del APK, verificada.
- **Aprendido:** Edge y Chrome piden permiso para que una página le hable a la red local (Local Network Access); el WebView de Android 16 no, y Android 17 lo pide como permiso de la app: por eso apunta a 16. `sdkmanager.bat` no anda con espacios en la ruta: se usa `android.exe sdk install`.
- **Queda:** la marca de lo que avanza solo en cada fila y «Avanzó solo» en un proyecto, con AN-I2.

### AN-I1, la parte de la PC — 2026-12-06 (avance solo, D-292)
- **Hecho:** las reglas de emparejar (`core/celular.ts`: el código de 32 caracteres sin O, 0, I ni 1, cinco minutos, cinco intentos; la huella de la clave; la cuenta de Tailscale; el freno de rechazos), Tailscale (`infra/tailscale.ts`: `status --json`, `serve --bg --https=443`, nunca `funnel`), `celular.json`, el servidor (`puente/servidor.ts`: `POST /api/emparejar`, `GET /api/yo`, `/api/proyectos` y `/api/eventos`), quien lo maneja (`puente/celular.ts`), la grilla sin rutas (`app/celular.ts`, `compartido/celular.ts`) y Ajustes › Celular, como las maquetas (sin Tailscale, el código con QR y cuenta atrás, el celular con Quitar y su confirmación).
- **Pruebas:** `tests/an1-celular.test.ts` (25, con pedidos reales: sin clave, quitada, sin Tailscale o con otra cuenta, código vencido, gastado o adivinado, otra página, de más, el freno) y `tests/e2e/an1-celular.spec.ts` (2, con la app abierta: sin Tailscale, y emparejar con un pedido real, ver el celular y quitarlo). El QR se leyó con otro lector. Capturas en `test-results/an1-celular-*.png`.
- **Queda para el paso siguiente:** un proyecto por dentro (`GET /proyectos/:id`: Ahora, Te esperan, Avanzó solo) y la marca de lo que avanza solo en cada fila, junto con la app que los muestra.

### El celular avisa del archivo que no cuenta — 2026-12-30 (encargo E-146, T-338)
- **Criterios** (escritos antes de construir):
  1. Con un archivo de respuesta de otro título, la pregunta en el celular dice que ya tiene un archivo, por qué no cuenta y lo que dice.
  2. Con uno vacío, lo mismo, y dice que está vacío.
  3. Escribir la respuesta y tocar Enviar no pisa el archivo, y el celular dice que no se envió.
  4. «Reemplazar con la mía» guarda la respuesta, y la pregunta queda respondida.
  5. Si el archivo se borra o pasa a contar con la pregunta abierta, el aviso se va solo y lo escrito no se pierde.
  6. Una pregunta sin archivo se contesta igual que hoy.
  7. Una app de antes (0.27.0) no pisa el archivo: la PC no lo guarda y el celular dice por qué.
  8. Si el archivo aparece después de abrir la pregunta, o mientras la respuesta espera a la PC, tampoco se pisa: al tocarla en la Bandeja se ve el archivo y vuelve lo escrito.
- **Comprobado:** 8 de 8, en `evidencia/T-338.md`.
- **Para el que siga:** en el teléfono emulado, el gesto Atrás falló una vez (`tests/telefono/android.spec.ts`) y pasó al repetirla sin cambiar nada; no se encontró la causa.

### Los comandos del chat, plegados en el celular — 2027-01-01 (encargo E-155, T-350)
- **Criterios** (escritos antes de construir):
  1. Mientras la IA trabaja, sus comandos se ven uno por renglón, sin nada plegado, y el que hace ahora, en el color de lo activo del celular (celeste). *(Decía «en verde», el acento de antes: corregido después de mirarlo el evaluador.)*
  2. Al terminar la respuesta, los comandos quedan en una sola línea, «Proceso», con cuántas herramientas, notas y tiempo, como en la PC, y la respuesta entera a la vista sin buscarla.
  3. Tocar «Proceso» muestra todos los comandos en orden, y tocarlo otra vez los vuelve a guardar.
  4. Si estabas leyendo más arriba cuando la IA suma pasos o termina, lo que leías no se mueve de lugar; si leías los comandos mismos, quedan abiertos hasta que toques la línea.
  5. Si estabas abajo de todo, al terminar se ve el final de la respuesta.
  6. Una conversación de antes llega plegada, en el chat y desde el reloj.
  7. Si la IA falló o la detuviste sin que respondiera, los comandos quedan a la vista con el aviso debajo; un error o una pregunta nunca quedan dentro de «Proceso».
  8. Si la IA respondió y después siguió trabajando, su primera respuesta también queda a la vista.
- **Atrás en el teléfono emulado (2027-01-01), dos fallas distintas en `tests/telefono/android.spec.ts`, con el mismo APK:**
  - **La app no quedó atrás después de compartir un enlace (12:09 y 13:02): era de la prueba.** Esperaba «para revisar», que Anotar ya dice antes de guardar, y el gesto podía cerrar Anotar en vez de dejar la app. Ahora espera a que Anotar se cierre; pasó las dos veces que se corrió.
  - **No volvió a la lista (12:22 y 16:35, «el gesto Atrás vuelve a la lista»): sigue sin causa.** Entre una y otra pasó. A las 16:35 quedó el registro: Android vio el dedo desde el borde y lo aceptó (`Gesture […16:35:42.985], alw=TRUE`), y 7 segundos después la página seguía en el proyecto (`capa proyecto, largo 2`), ya dibujada y con la app adelante. No se sabe si el gesto se soltó sin completarse o si la app lo recibió y no volvió: falta mirar si llegó a `handleOnBackPressed`. Las dos veces fue el primer gesto después de emparejar. Medido ese día: 88 gestos seguidos y los 88 anduvieron (80 desde un proyecto, con el dedo de 120 y de 300 ms, 30 con ocho procesos ocupando la PC; 8 desde la primera pantalla), así que no lo explican el dedo corto ni esa carga. `gestoAtras` quedó como estaba. La medición tuvo un solo arranque: no descarta los primeros gestos con el teléfono recién prendido.
- **Emparejar en el teléfono emulado falló dos veces (2027-01-01), en puntos distintos:** a las 16:51, «Escribir el código» no estaba a los 15 segundos, y la captura sacada al fallar ya lo muestra; ese primer paso espera ahora 60. A las 17:03 (ya con los 60) emparejó, pero la lista de proyectos no llegó en 20: la captura dice «Tu PC no responde», que la app muestra cuando un pedido tarda más de 5 segundos. Minutos después la PC estaba al 100 %; no se midió en el momento, así que la carga es lo más probable y no está probada.
- **Atrás, lo que cambió la prueba:** «el gesto Atrás vuelve a la lista» espera 600 ms antes del gesto, como las demás. Pasó la única vez que se corrió así: no prueba que esa fuera la causa (T-481).
- **Con el APK 0.29.0 final:** las 17 pruebas del teléfono pasan, corridas solas (7,4 min), y las 20 de `tests/e2e/conversacion-movil.spec.ts`.
- **Si vuelve a fallar:** la prueba deja «Al fallar» en su salida (si Android tomó el gesto, con su hora, y en qué capa estaba la página) y `test-results/telefono-fallo.png`.

## Preguntas abiertas
(ninguna)

## Próximo paso
Buscar por qué el gesto Atrás a veces no vuelve (T-481). Con tu respuesta a Q-549 se construye la grabación de ideas habladas. Leer los documentos y comentar maquetas quedan en la PC (Q-554). Compartir con Iridium desde otras apps ya está (AN-I17). Usarlo fuera de casa queda en pausa (T-207, Q-563). Te esperan también tu mirada a lo nuevo (Q-559) y la prueba de la voz (Q-543).
**Leer antes:** `paridad.md` › Qué falta, en orden; `diseno-tecnico.md`.
