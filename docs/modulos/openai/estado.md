# Estado del módulo: OpenAI

**Tipo:** sección (un segundo motor, Codex, detrás de la frontera D-025)
**Última actualización:** 2026-12-24
**Nivel de protección:** hereda P2
**Toca:** `src/main/motor/codex.ts` · `src/renderer/marco/ajustes/Capacidades.tsx` · `src/renderer/marco/ajustes/Ia.tsx` · `src/renderer/secciones/proyecto/Conversacion.tsx` · `src/compartido/capacidades.ts` · `src/main/ipc/puente.ts` · `tests/oa3-codex-capacidades.test.ts` · `tests/e2e/oa3-codex.spec.ts` · `src/main/motor/repartidor.ts` · `src/renderer/secciones/proyecto/AjustesIa.tsx` · `tests/motor-codex.test.ts` · `tests/e2e/oa1-codex.spec.ts` · `tools/probar-codex.ts` · `src/main/app/avance.ts` · `src/main/core/avance.ts` · `src/renderer/marco/ajustes/AvanceSolo.tsx` · `tests/oa2-codex-solo.test.ts` · `tests/e2e/oa2-codex-solo.spec.ts` · `src/main/app/conversacion.ts` · `src/compartido/puente.ts` · `tests/oa4-codex-calidad.test.ts` · `tests/e2e/oa4-codex-calidad.spec.ts` · `src/main/infra/config.ts` · `src/main/core/demo.ts` · `tests/t228-codex-sin-claude.test.ts` · `tests/e2e/t228-codex-sin-claude.spec.ts` · `src/renderer/marco/Uso.tsx` · `src/renderer/marco/Marco.tsx` · `src/renderer/estilos/uso.css` · `src/renderer/estilos/ajustes.css` · `tests/t229-modelo-preferido.test.ts` · `tests/e2e/t229-modelo-preferido.spec.ts` · `src/main/infra/codex-escritorio.ts` · `tests/t264-pc-codex.test.ts` · `spikes/S-15-pc-codex/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-363 A, D-240) | `propuesta.md` |
| 2. Definición | hecho (Q-364 A, D-241; Q-365 A, D-242) | `definicion.md` |
| 3. Investigación | hecho (S-10) | `../../research/codex-app-server.md` |
| 4. UX | hecho (el selector con las dos IA, D-241; sin maqueta: usa las piezas del menú) | `definicion.md` |
| 5. Diseño técnico | hecho | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (no hay piezas nuevas) | — |
| 7. Construcción | hecho (OA-I1 en Q-366; OA-I2 en Q-377; OA-I3 en Q-370) | este archivo |
| 8. Calidad | hecho (OA-I4, D-246) | este archivo |
| 9. Lanzamiento | hecho (entra con Armar, como cada versión; 1.8.0, D-182) | este archivo |

## En qué estamos ahora
**2026-12-24, Codex se recupera solo (T-341, D-405):** contaste que en otra PC se perdió la conexión con Codex y todo siguió con Claude. En el código había dos causas posibles, las dos arregladas: una conexión que no terminaba de arrancar quedaba fallida hasta reabrir Iridium, y un Codex que no contestaba se trataba como si no existiera. Una sesión vencida que Codex avisa solo como texto ahora también se reconoce, y el aviso manda a Ajustes › IA, donde siempre está el botón para entrar. Falta el registro de esa PC para saber cuál pasó (Q-570). Lo que sigue dependiendo de Claude, en T-342.
**2026-12-13, Codex usa la PC desde Iridium (T-264, D-346; lo tomó el avance solo):** su consola de la PC venía en la app de escritorio de Codex, que se actualizó sin abrirse, y la configuración seguía nombrando la carpeta de la versión vieja. Ahora Iridium la pone al día en cada conversación y, con «Usar la PC», usa su propio ayudante: anda con la app de Codex cerrada y espera su turno de la PC. Sin «Usar la PC», no llega a la PC ni con esa app abierta. Lo comprobó otra IA con el Codex real (`evidencia/T-264.md`); tu prueba (Q-504) la cerró el evaluador el 2026-12-13 con la regla nueva (D-348): ya lo había comprobado con el Codex real, y «en tu Iridium instalado» no es motivo para pedírtelo.
2026-12-09, el modelo preferido (T-229, R-184, D-326): en Ajustes › IA, «Con qué empieza» elige Claude o Codex y el modelo y el esfuerzo preferidos de cada uno. Cada conversación nueva (Nueva, o un pedido citado en una nueva) arranca con el preferido; lo elegido en el selector del chat vale para esa conversación (elegir un modelo de la otra IA abre una nueva con él). En el avance solo, «Trabaja con» empieza en «el preferido» y nunca usa lo del chat. Pruebas: `tests/t229-modelo-preferido.test.ts` y `tests/e2e/t229-modelo-preferido.spec.ts`. Lo pruebas en Q-474.
**R-185 y R-186 hechos (2026-12-08):** la barra de abajo muestra el uso de Codex al lado del de Claude («Claude 5 h · Semana | Codex 5 h · Semana», sus ventanas como las dice Codex) y el detalle trae las dos; si Claude no tiene sesión o no arranca y Codex sí, la señal de Claude va en gris («se trabaja con Codex»), no en rojo. Pruebas: `tests/r185-uso-codex.test.ts` y `tests/e2e/r185-uso-codex.spec.ts`. Sigue T-229 (R-184), el modelo preferido por proveedor.
**Q-459 aprobada (2026-12-08):** en la PC sin Claude se inicia sesión en Codex desde Ajustes, el selector trae su modelo y una conversación nueva va con Codex.
**T-228 hecho (2026-12-07), Codex sin Claude (D-317):** en una PC sin sesión de Claude Code, «Cuenta de Codex» decía «Se sabe cuando Claude Code esté listo», sin botón, y sus modelos no aparecían: lo de Codex iba dentro del estado «listo» de Claude. Ahora la cuenta, si le falta la sesión y sus modelos van con cualquier estado de Claude (`EstadoCodex`, `modelosDelMotor`); sin Claude y con Codex, una conversación nueva va con el primer modelo de Codex (`ajusteParaAbrir`) y no pide la sesión de Claude. La fila dice que Codex viene con Iridium y no se instala. Pruebas: `tests/t228-codex-sin-claude.test.ts` (8), `tests/e2e/t228-codex-sin-claude.spec.ts`. Se prueba en Q-459.
**T-202 hecho (2026-12-05), la cuenta de Codex en Ajustes › IA:** pediste iniciar sesión en Codex desde los ajustes, como con Claude. Debajo de «Cuenta de Claude» está «Cuenta de Codex»: con sesión, el plan y el uso con **Cambiar de cuenta**; sin sesión, en rojo, con **Iniciar sesión**, que abre el navegador con ChatGPT; sin Codex en la PC, lo dice sin botón. La fila de Capacidades sigue. Probada en Q-414: todo bien.
**Q-366 confirmada (2026-12-07):** el chat con Codex anda en todo lo que probaste con el uso.
**Frente cerrado (2026-12-03, 1.8.0):** Q-377 aprobada: el menú «Trabaja con» y el avance solo con el modelo elegido andan. Q-366 (el chat con Codex) sigue para probar con el uso: lo que falle va como `T-n` del frente.
**T-177 hecho (2026-12-03), el avance solo con el modelo que elegís:** en Q-369 pediste elegir tu modelo favorito una vez, en las opciones (D-252). «Trabaja con» ahora es un menú: «el modelo de Claude de cada proyecto» (como siempre) y abajo los de Claude y los de Codex que hay en la PC; el avance solo usa ese en todos los proyectos. Si el elegido deja de estar (Codex sin sesión, un modelo retirado), trabaja con Claude y el menú lo dice. Se mira en Q-377.
**OA-I1 y OA-I3 cerradas (2026-12-03):** Q-370 aprobada; Q-366 aprobada provisionalmente (la probás con el uso).
**OA-I4 hecha (2026-12-03), la calidad:** sin Codex, sin sesión, uso agotado y una conversación vieja (D-246). Un modelo de Codex guardado que hoy no se ofrece cuenta como sin elegir: la conversación nueva va con Claude y con «/», como muestra el selector. Una conversación de Codex sin su programa, o que Codex ya no tiene, lo dice y propone una nueva; con un modelo que ya no existe, sigue con el de la cuenta. Sin sesión, sin uso o sin conexión, el aviso nombra a Codex y no toca la sesión ni el uso de Claude (antes, Codex sin sesión hacía creer a Iridium que Claude la había perdido). No necesita prueba tuya: entra con Q-366, Q-369 y Q-370.
**OA-I3 hecha (2026-12-03):** en una conversación de Codex no aparece «/» y lo que empieza con «/» le llega como texto; el uso de Codex del selector se pone al día al terminar cada turno suyo; en Ajustes › Capacidades, la fila Codex (plan y uso, o Iniciar sesión con ChatGPT) y «Conectores de Codex» con Conectar y su interruptor; la PC y el navegador de Codex siguen los interruptores de Iridium (D-245). Espera tu prueba (Q-370).
**OA-I2 hecha (2026-12-03; «Trabaja con» cambiado por T-177, arriba):** en Ajustes › Capacidades › Avance solo, «Trabaja con» Claude (como siempre) o la IA de cada proyecto; con la segunda, los proyectos con un modelo de Codex avanzan solos con Codex y miran su uso, cada IA por su lado (D-244). El control al terminar el turno le devuelve a Codex lo mal escrito, igual que a Claude. Lo que Codex dice en el camino ya viene marcado como el de Claude: se verá apagado cuando entre T-140 (Q-360). Espera tu prueba (Q-369).
**OA-I1 hecha (2026-12-03):** en el selector de modelo del chat, debajo de los de Claude, «OpenAI · Codex» con el plan y el uso; elegir uno abre una conversación nueva que trabaja con Codex («con Codex» debajo del título). Probado con el Codex falso y con el real (un turno, 1 % del uso gratis). Espera tu prueba (Q-366).

## Ruta
- [x] Probar que Codex trabaja desde Iridium con la cuenta de ChatGPT (S-10)
- [x] Aprobar el camino y dónde se elige la IA (Q-363, Q-364, Q-365)
- [x] Chatear con Codex en un proyecto: elegirlo, mandar, ver lo que hace, frenar, sus conversaciones y su uso (OA-I1)
- [x] Probar el chat con Codex en un proyecto (Q-366, confirmada el 2026-12-07)
- [x] Que Codex trabaje solo como Claude: el avance solo, En paralelo, el control y lo que dice en el camino (OA-I2, mediano, sola)
- [x] Ver el avance solo con Codex en Ajustes (Q-369: elegir un modelo, D-252)
- [x] El avance solo con el modelo que elegís en Ajustes (T-177, chico)
- [x] Mirar el menú «Trabaja con» del avance solo y cerrar el frente (T-175, Q-377, chico)
- [x] Sin los comandos de Claude en una conversación de Codex, su uso al día, los conectores, la PC e iniciar sesión con ChatGPT desde Iridium (OA-I3, mediano, sola)
- [x] Probar los comandos, los conectores y la sesión de Codex (Q-370)
- [x] La calidad: sin Codex, sin sesión, uso agotado, una conversación vieja (OA-I4, chico, sola)
- [x] Iniciar sesión en Codex desde Ajustes › IA, como con Claude (T-202)
- [x] Probar la cuenta de Codex en Ajustes › IA (Q-414)
- [x] Codex sin Claude en la PC: iniciar sesión, sus modelos y el chat (T-228)
- [x] Probar Codex en la PC sin Claude (Q-459)
- [x] El uso de Codex en la barra de abajo, al lado del de Claude, y Claude sin sesión en gris si Codex trabaja (R-185, R-186)
- [x] Un proveedor y un modelo preferido de cada uno en Ajustes, para el avance solo y los chats nuevos (T-229, R-184, D-326)
- [x] Probar el modelo preferido (Q-474; la comprobó el evaluador; el selector del avance solo va en T-268)
  - [x] Que el selector de la conversación del avance solo muestre con qué modelo trabaja de verdad (T-268)
- [x] Que Codex pueda usar la PC desde Iridium: hoy su consola de la PC no arranca (T-264)
- [x] Probar que Codex usa la PC desde Iridium (la comprobó el evaluador con el Codex real, `evidencia/T-264.md`; D-348)
- [x] Que Codex se recupere solo si deja de contestar y no se cambie por Claude sin decirlo (T-341, D-405)
- [x] Comprobar que Codex anda en la otra PC (Q-570)
- [ ] Seguir con Codex cuando se agota el uso de Claude, en la PC y en el celular (T-342, mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Dos motores detrás de la frontera; cómo cubre Codex cada operación | D-240, D-241 | sí |
| `02-definicion.md` › Glosario | Motor | D-241 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| OA-I1 | Chatear con Codex en un proyecto (el MVP) | hecha (Q-366) |
| OA-I2 | Codex trabaja solo como Claude | hecha (Q-377, con el modelo elegido, T-177) |
| OA-I3 | Comandos, uso al día, conectores, PC e iniciar sesión | hecha (Q-370) |
| OA-I4 | Calidad | hecha |

## Log de iteraciones

- Q-474 cerrada por el evaluador el 2026-12-13 (evidencia/Q-474.md): tres de cuatro andan; en la conversación del avance solo el selector muestra el modelo del chat, no el preferido (T-268).
- **T-268 (2026-12-13):** la conversación del avance solo le dice a la pantalla con qué modelo y esfuerzo trabaja (`ajusteAvance`, `app/conversacion.ts`), y el selector muestra ese; si eliges otro en esa conversación, vale desde su próximo mensaje y el selector lo sigue. Prueba en `tests/t229-modelo-preferido.test.ts`.
- Q-504 cerrada por el evaluador el 2026-12-13 (evidencia/T-264.md, D-348): sus dos casillas ya estaban comprobadas con el Codex real.

### OA-I1 — Chatear con Codex en un proyecto
**Leer antes:** `diseno-tecnico.md`; `../../research/codex-app-server.md`.
**Hecho:** la frontera con Codex (`codex.ts`, con el `codex.exe` de `@openai/codex` 0.173.0) y el repartidor entre las dos IA (`repartidor.ts`); el selector con «OpenAI · Codex», el plan y el uso; elegir la otra IA abre una conversación nueva, con esfuerzo Bajo al pasar a Codex (D-242); «con Codex» en el subtítulo; las conversaciones de Codex en la lista del proyecto y su historial; el contexto al terminar cada turno; Detener también mientras arranca (salió de las pruebas). La versión armada lleva Codex fuera del archivo comprimido.
**Criterios verificados:**
- Con la cuenta real, sin gastar: plan free, el uso y los dos modelos (GPT-6-Luna y GPT-5.6-Luna), también en la versión armada abierta.
- Un turno real con GPT-6-Luna y esfuerzo Bajo (`tools/probar-codex.ts`): creó el archivo, dijo que tiene las skills `iridium` y `biblioteca`, la conversación quedó en la lista de la carpeta y se lee con sus mensajes; 12 s y 1 % del uso.
- Con la app abierta y el Codex falso: elegir Codex, mandar, «con Codex», volver a Claude con otra conversación; sin cuenta, el selector de siempre.
**Pruebas:** `tests/motor-codex.test.ts` (14), `tests/e2e/oa1-codex.spec.ts` (2); `pnpm test` entero pasa (las de instalador y GitHub fallaron una vez por tiempos con todo junto y pasan solas), `pnpm typecheck` y `pnpm lint` sin errores.

### OA-I2 — Codex trabaja solo como Claude
**Leer antes:** `diseno-tecnico.md`; D-244.
**Hecho:** el ajuste «Trabaja con» del avance solo (Claude o la IA de cada proyecto; solo se ve con Codex en la PC). Con la IA de cada proyecto, el avance solo elige de cada proyecto con el uso de su IA (`disponibleCodex`: la ventana principal de Codex como período y tope), reserva lo que está en marcha de cada IA por separado, espera por separado cuando una se queda sin uso, no le pide a Codex la sesión de Claude y anota `ia: "codex"` con el uso de Codex. Con Claude, un modelo de Codex del proyecto no cuenta. El aviso de uso agotado dice de qué IA era.
**Criterios verificados:**
- Con el ajuste en Claude, todo va con Claude y no se lee el uso de Codex; con la IA de cada proyecto, dos a la vez: uno con cada IA, cada uno con su uso anotado.
- Sin uso de Claude, lo de Codex sigue; sin el de Codex, lo de Claude; lo de Codex no necesita la sesión de Claude.
- Con el Codex falso detrás del repartidor: el avance con Codex abre con Codex y el control le devuelve a Codex la pregunta mal escrita, que corrige; con Claude, abre con Claude aunque el proyecto tenga un modelo de Codex.
- Con la app abierta: el ajuste aparece con Codex y se guarda; el paso de Alfa avanza solo con Codex y la conversación dice «con Codex».
- Lo que Codex dice en el camino sale sin `final` y la respuesta, con `final` (ya en `tests/motor-codex.test.ts`): igual que Claude para T-140.
- Sin turno real de Codex: el avance solo arma el mismo turno que OA-I1 ya probó con la cuenta (D-242).
**Pruebas:** `tests/oa2-codex-solo.test.ts` (10), `tests/e2e/oa2-codex-solo.spec.ts` (2).

### OA-I3 — Comandos, uso al día, conectores, PC e iniciar sesión
**Leer antes:** `diseno-tecnico.md`; D-245.
**Hecho:** sin «/» con Codex, en la ventana y en el proceso principal (lo que empieza con «/» no se frena ni se anota como comando); el Codex falso tampoco tiene comandos, como el real. El uso de Codex se lee de nuevo al terminar cada turno suyo (`refrescarCodex`). La frontera suma `capacidades` (`mcpServerStatus/list`, todas las páginas, sin los complementos que trae Codex), `conectar` (`mcpServer/oauth/login`, abre el navegador y espera el aviso) e `iniciarSesion` (`account/login/start`, abre el navegador, espera hasta 10 minutos y cancela si no quedó). El repartidor suma los conectores de Codex a los de Claude con el prefijo `codex:`, conecta cada uno con su IA y a Claude no le pasa los apagados de Codex. Cada conversación de Codex abre con la PC, el navegador y los conectores apagados en Iridium (`configDeSesion`). `verificar` dice `codexSinSesion` si Codex responde sin cuenta de ChatGPT. En Capacidades, la fila Codex y «Conectores de Codex»; la PC y el navegador dicen que valen también para Codex. `IRIDIUM_FALSO_CODEX=sin-sesion` para probar el inicio de sesión.
**Criterios verificados:**
- Con el Codex real, sin gastar (`tools/probar-codex.ts` y `spikes/S-10-codex/`): sus 4 conectores con su estado; una conversación efímera con la PC y un conector apagados no carga la PC y deja el conector apagado; sin tocar `config.toml`.
- Con el App Server simulado: las páginas de conectores, Conectar abre su página y espera, iniciar sesión dice si quedó (y cancela si no, también si el usuario no termina), `thread/start` lleva la configuración y no se escribe la de Codex.
- Con la app abierta y el Codex falso: con un modelo de Codex, «/» no abre la lista ni hay «Comandos» en el +, «/model gpt» sale como texto y Codex trabaja; el uso del selector pasa de 3 % a 5 % después del turno; en Capacidades, la fila Codex, Conectar Notion lo deja conectado y apagar Github queda en `config.json`; sin sesión, Iniciar sesión con ChatGPT deja la fila con el plan y el selector con «OpenAI · Codex».
- Con Claude, nada cambia: un comando sigue siendo comando (las pruebas de PA-1, PA-2, PA-4, PA-6 y de calidad de Capacidades pasan).
- Sin turno real de Codex: no cambia cómo se manda un mensaje (D-242); iniciar sesión y Conectar de verdad piden tu navegador (Q-370).
**Pruebas:** `tests/oa3-codex-capacidades.test.ts` (12), `tests/e2e/oa3-codex.spec.ts` (3); `pnpm test` entero pasa salvo dos de tiempos que pasan solas (`co6-sin-armar`, `t128-ventana-actualizando`), `pnpm typecheck` y `pnpm lint` sin errores.

### OA-I2 — T-177, el modelo del avance solo (2026-12-03)
**Leer antes:** D-252; la respuesta de Q-369.
**Hecho:** el ajuste del avance guarda `modelo` (null, el de Claude de cada proyecto) en lugar de `ia`; un `config.json` con `ia` se lee como antes de elegir. El avance va con Codex si el modelo es de Codex y Codex lo ofrece hoy (`modeloDelAvance` en `ipc/puente.ts`; si no, Claude); la conversación que abre usa ese modelo, con el esfuerzo del proyecto si es el mismo, y con Codex no ofrece «/». En Ajustes, «Trabaja con» es un menú con los modelos de la verificación, agrupados en Claude y OpenAI · Codex; uno guardado que ya no está aparece como «(no está: trabaja con Claude)».
**Criterios verificados:**
- Con un modelo de Codex para el avance, un proyecto con modelo de Claude avanza con Codex; con uno de Claude, un proyecto con modelo de Codex avanza con Claude.
- Con la app abierta y el Codex falso: el menú muestra «GPT falso mini» en OpenAI · Codex, elegirlo lo guarda y el avance toma el paso de Alfa con Codex («con Codex» en la conversación).
**Pruebas:** `tests/oa2-codex-solo.test.ts` (2 nuevas), `tests/en-paralelo.test.ts` (el `config.json` de antes), `tests/e2e/oa2-codex-solo.spec.ts` (2, cambiadas); `pnpm typecheck` y `pnpm lint` sin errores.

### OA-I4 — Calidad
**Leer antes:** `diseno-tecnico.md`; D-246.
**Hecho:** dos motivos de falla nuevos, `perdida` (Codex ya no tiene la conversación: «no rollout found», «thread not loaded», probado con el real) y `sin-codex`. Si un turno de Codex no arranca, se pregunta la cuenta: sin ChatGPT, es `sin-sesion`. El uso agotado de Codex dice cuándo se libera (`account/rateLimits/read`). Un modelo que Codex ya no ofrece se cambia por el de la cuenta (Codex lo aceptaba y fallaba el turno). Sin Codex, el repartidor ya no es Claude tal cual (`soloClaude`): una conversación de Codex dice que falta, su historial queda vacío y un modelo de Codex no le llega a Claude. `ajusteVigente` (en `compartido/puente.ts`), en `ipc/puente.ts` y en la ventana: un modelo de Codex que no se ofrece cuenta como sin elegir. En la conversación, los avisos de sin sesión, uso agotado, sin conexión y la ficha nombran a Codex; sin sesión de Codex no se llama `alPerderSesion`. El Codex falso ya no reenvía el uso de Claude.
**Criterios verificados:**
- Con el Codex simulado: el uso agotado con cuándo se libera; una conversación perdida no empieza turno; un modelo viejo usa el de la cuenta y uno vigente, el suyo; sin cuenta, `sin-sesion`, con cuenta, la falla con su motivo; sin programa y sin respuesta, el turno termina a tiempo; líneas que no son JSON, avisos y herramientas desconocidas se dejan pasar.
- Sin Codex: la conversación de Codex dice `sin-codex` sin abrir Claude; una nueva con modelo de Codex va con Claude, sin el modelo ni los conectores de Codex.
- Con la app abierta y el Codex falso: «Se agotó el uso de Codex» con la barra de uso de Claude intacta; sin sesión, el aviso de Codex con Ajustes › Capacidades, sin el recuadro de Claude, y el selector sigue con los modelos de Claude. Sin Codex y con su modelo guardado: «Opus» en el selector, «/» abre la lista y trabaja Claude.
- Con el Codex real, sin gastar (`spikes/S-10-codex/viejas.mjs`): los mensajes de una conversación que no tiene, y que acepta un modelo que no existe hasta el turno; una conversación guardada se lee recién abierto Codex.
- Lo que cambie Codex en su protocolo: la versión del paquete está fija (OA-I1); lo que no conoce se deja pasar.
**Pruebas:** `tests/oa4-codex-calidad.test.ts` (14), `tests/e2e/oa4-codex-calidad.spec.ts` (2); las e2e de OA-I1 a OA-I3 siguen pasando; `pnpm test` entero pasa salvo `co6-sin-armar`, de tiempos, que pasa sola; `pnpm typecheck` y `pnpm lint` sin errores.

### T-264 — La PC de Codex desde Iridium (2026-12-13)
**Leer antes:** `spikes/S-15-pc-codex/README.md`; D-346.
**Hecho:** `infra/codex-escritorio.ts` busca la app de escritorio de Codex de hoy (el registro de Windows, la versión más nueva) y la consola del complemento de la PC en la caché de Codex; `codex.ts` › `consolasDeSesion` pone al día, solo en la conversación, `node_repl` (de `config/read`, una vez por conexión) y, con «Usar la PC», `cua_repl`: la carpeta de hoy, sin los campos vacíos que Codex no acepta de vuelta y con el ayudante propio (`SKY_CUA_NATIVE_PIPE=0`); sin la PC, `node_repl` sin ayudante. `codexUsaLaPc`: `cua_repl` siempre es la PC (su librería es `cua`, no `sky`), para el turno de la PC.
**Criterios verificados:**
- Con el Codex real y la app de escritorio cerrada: las dos consolas arrancan (antes, «no encuentra la ruta») y Codex vio las apps abiertas.
- Con el motor de Iridium, el conector y el turno reales: otra conversación tenía la PC, Codex esperó y la usó al soltarla (`spikes/S-15-pc-codex/cadena.test.ts`).
- Sin «Usar la PC», sin `cua_repl`; sin la app de escritorio, la conversación va como antes. Lo comprobó otra IA: `evidencia/T-264.md`.
**Pruebas:** `tests/t264-pc-codex.test.ts` (11); `pnpm test` entero con 2 fallas de tiempos (`pa10-enjambre`, `t128-ventana-actualizando`) que pasan solas; `pnpm typecheck` y biome sin errores.

### T-341 — Codex se recupera solo (2026-12-24)
**Leer antes:** D-405; sus criterios, en `trabajo.md` › T-341.
**Hecho:** `motor/codex.ts` descarta la conexión que no llegó a estar lista; `compartido/puente.ts` › `conCodex` junta lo que contestó Codex con el estado (`codexFalla` si no contestó) y `modelosSabidos` evita cambiar lo elegido sin saber; `ipc/puente.ts` › `seguirCodex` lo anota en el registro («Codex: no contesta — …») y vuelve a probar; `repartidor.ts` separa las fallas de cada IA.
**Pruebas:** `tests/t341-codex-no-contesta.test.ts`, `tests/e2e/t341-codex-no-contesta.spec.ts`; `IRIDIUM_FALSO_CODEX=no-contesta` falla las dos primeras veces. El Codex real de esta PC contesta. `evidencia/T-341.md`.

## Próximo paso
Seguir con Codex cuando se agota el uso de Claude (T-342), en la PC y en el celular. Codex anda en la otra PC (Q-570). Lo de antes: el selector del avance solo (T-268) y la PC de Codex (Q-504, cerrada por el evaluador, D-348), hechos. Frente cerrado; la cuenta de Codex en Ajustes › IA, probada en Q-414; Codex sin Claude (T-228), probado en Q-459: todo bien. El proveedor y el modelo preferido en Ajustes (T-229, D-326), hechos; aprobado provisionalmente en Q-474 (2026-12-11): se mira con el uso. Lo que salga del uso va a `trabajo.md` con `Frente: OpenAI`.
