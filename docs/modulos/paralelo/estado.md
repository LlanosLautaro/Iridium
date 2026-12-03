# Estado del módulo: En paralelo

**Tipo:** sección (el avance solo y las sesiones), con su parte en el framework
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2
**Toca:** `src/main/core/avance.ts` · `src/main/app/avance.ts` · `src/main/core/uso-iridium.ts` · `src/main/core/toca.ts` · `src/main/core/control/toca.ts` · `src/renderer/secciones/proyecto/Mapa.tsx` · `src/renderer/marco/ajustes/AvanceSolo.tsx` · `src/main/core/paralelo.ts` · `src/main/infra/copias.ts` · `src/main/infra/numeros.ts` · `src/main/app/paralelo.ts` · `src/main/app/conversacion.ts` · `src/main/app/ideas.ts` · `src/main/core/control/preguntas.ts` · `src/main/core/control/decisiones.ts` · `recursos/herramientas/` · `src/renderer/secciones/proyecto/Conversacion.tsx` · `src/renderer/secciones/proyecto/Git.tsx` · `recursos/plugins/iridium/skills/iridium/SKILL.md`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-347 A, D-225) | `propuesta.md` |
| 2. Definición | hecho (Q-348 A, D-226; la parte 3, Q-368 A, D-248) | `definicion.md` |
| 3. Investigación | hecho (`research/subagentes-y-paralelo.md`; lo de dos IA en el mismo repositorio, en la definición) | `../../research/subagentes-y-paralelo.md` |
| 4. UX | hecho para las partes 1 (D-227), 2 (D-233) y 3 (D-254) | `ux.md` |
| 5. Diseño técnico | hecho para las partes 1 (D-229), 2 (D-233) y 3 (D-254) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado para las tres partes (usan piezas que ya existen) | — |
| 7. Construcción | en curso (las partes 1 y 2 hechas, probadas en Q-354; de la parte 3, PA-I4 hecha) | este archivo |
| 8. Calidad | hecho para las partes 1 y 2 (2026-12-02); la parte 3, al construirla | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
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
- [ ] Dos frentes del mismo proyecto a la vez: las copias, el selector, juntar y terminar (T-157, PA-I5, grande, sola)
- [ ] El chat del proyecto se pone al día, el avance solo y Novedades con las copias, y la calidad de la parte 3 (T-157, PA-I6, mediano, sola)
- [ ] Probar un frente en paralelo con el chat del proyecto en uso (T-157)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | A la vez, Reserva, Toca | D-226 | sí |
| `decisiones.md` › D-021 | Varias conversaciones en un mismo proyecto, una por frente (parte 3) | D-224 | no (al llegar a T-157) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PA-I1 | El motor con varios pasos a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155) | hecho |
| PA-I2 | La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155) | hecho (Q-354) |
| PA-I3 | Cada frente dice qué toca y Frentes muestra qué puede ir a la vez (T-158) | hecho (Q-354) |
| PA-I4 | `iridium-numero` para todas las sesiones y las ideas de Iridium; «En una copia en paralelo» en el framework; el control de lo repetido (T-157) | hecho |
| PA-I5 | Trabajar en paralelo, las copias, el selector, juntar y terminar (T-157) | pendiente |
| PA-I6 | El chat del proyecto al día, el avance solo y Novedades con las copias; la calidad de la parte 3 (T-157) | pendiente |

## Log de iteraciones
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

## Calidad de las partes 1 y 2 (paso 8, 2026-12-02)
**Historias.** Las de la parte 1 (los ajustes, varios a la vez, el proyecto que usás, la tarjeta, Frenar el avance y el aviso) y la de la parte 2 (qué toca y qué choca) tienen su prueba (`tests/en-paralelo.test.ts`, `tests/pa2-en-paralelo.test.ts`, `tests/pa3-toca.test.ts`, `tests/e2e/en-paralelo.spec.ts`, `tests/e2e/pa3-toca.spec.ts`); lo que solo se ve con el uso lo probaste en Q-354.

**Casos raros.** `tests/en-paralelo.test.ts` › los casos raros (paso 8) suma ocho, todos bien sin cambiar el motor: «A la vez» bajado de 2 a 1 con dos en marcha (no toma otro hasta que terminen los dos); apagar el avance con pasos en marcha (los deja terminar, anota lo gastado y no toma más); `arranques.json` roto (lo guarda como `.roto`, empieza uno nuevo y sigue); la conversación que no se pudo abrir (lo dice el registro, libera el lugar y no insiste con ese paso en 12 horas); leer el uso que falla (lo anota y vuelve a probar a la mirada siguiente); abrir en pantalla el proyecto que avanza (no lo corta) y archivarlo (el paso termina y se anota); y cerrar Iridium con pasos en marcha (deja de mirar).
**Cómo se comporta, a propósito:** si le escribís a una conversación que abrió el avance, la tarjeta pasa a decir «Trabajando» (es tuya) pero el avance la sigue contando en «A la vez» y en las reservas hasta que termina: es lo conservador (no te deja sin uso) y dura lo que dura esa sesión.

**Accesibilidad.** La tarjeta que avanza se lee con su paso entero («… avanzando sola: Ver las fotos de …») y **Frenar el avance** se alcanza sin mouse: foco en la tarjeta, Mayús+F10, las flechas y Enter; al frenarlo, el lugar lo toma otro proyecto y ese paso no vuelve enseguida. Los dos ajustes tienen su nombre (ya probado en PA-I1). **Encontrado y arreglado:** en Frentes, «No va a la vez con Avisos: los dos tocan … y 1 más» solo mostraba el resto al pasar el mouse; ahora el lector de pantalla lo lee entero. Lo comprueban `tests/e2e/en-paralelo.spec.ts` › paso 8 (captura `test-results/pa-calidad-frenar.png`) y `tests/e2e/pa3-toca.spec.ts`.

**Seguridad (P2).** Sin superficie nueva: cada paso corre en su proyecto, como el avance de antes (D-178), y nunca en el que usás; «Toca» solo se compara como texto, nunca se usa como ruta para leer ni como comando; `arranques.json` es local, se valida al leerlo y, roto, se aparta.

**Verificado:** `pnpm test` (1295 pasan; la de la ventanita de actualizar, T-128, falla con todo junto y pasa sola, como antes; la de D-194 de este frente esperaba poco con la suite cargada y ahora espera más), `pnpm typecheck`, `pnpm lint` y las e2e del avance, Frentes, el Mapa y Capacidades (`en-paralelo`, `fs1` a `fs3`, `ma2`, `or4-mapa`, `pa3-toca` y `pa4-capacidades`: 26/26; la nueva de teclado deja solo dos proyectos con pasos «sola», porque con tres el tercero seguía trabajando al cerrar).

## Próximo paso
PA-I5: Trabajar en paralelo en Frentes, las copias (`git worktree` en los datos de Iridium, `copias.json`), el selector arriba de la conversación, la instrucción de la IA de una copia, juntar (la copia recibe lo del proyecto con `merge=union` para `decisiones.md` y `trabajo.md`; después el proyecto avanza con `--ff-only`) y terminar o descartar la copia. Grande: puede ir en más de una sesión (primero `infra/copias.ts` y `juntar` con sus pruebas de repositorios temporales; después la ventana).
**Leer antes:** `diseno-tecnico.md` › Parte 3 (puntos 1, 2, 3, 5, 8 y 9, Los datos, Las piezas) y `ux.md` › Parte 3; `src/main/infra/sincronia.ts` y `src/main/app/conversacion.ts`.
