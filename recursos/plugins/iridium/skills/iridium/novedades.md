# Novedades del framework

Los cambios del framework que les piden algo a los proyectos que ya lo siguen (D-118), del más viejo al más nuevo. Iridium compara cada fecha con la de `**Framework:**` del `docs/README.md` de un proyecto: las más nuevas son sus novedades («N novedades del framework» en la tarjeta y en Skills › Framework) y **Ponerse al día** se las pide a su IA, que las hace y adelanta esa línea a la fecha y el título de la última (`**Framework:** AAAA-MM-DD · Qué cambió`): las del mismo día que vienen después siguen siendo nuevas.

Cómo se escribe una (formato en `formatos/novedades.md`):

- `## AAAA-MM-DD — Qué cambió`, en una línea; la fecha es la del cambio en el framework y el título no se repite en el mismo día.
- `Solo si: <ruta>` (opcional, la línea siguiente): solo les toca a los proyectos que tienen ese archivo o carpeta; con varias separadas por ` · `, a los que tienen alguna.
- `Tipos: <tipo>` (opcional, en su línea antes del texto): solo les toca a los proyectos de esos tipos (`app`, `herramienta`, `juego`, `espacio`; varios, separados por ` · `). Lo que es de hitos no le toca a un juego ni a un espacio: `Tipos: app · herramienta`; lo que es de maquetas o del evaluador, a un espacio no: `Tipos: app · herramienta · juego`.
- Debajo, qué tiene que hacer el proyecto, corto y concreto.

Va acá solo lo que le pide algo a un proyecto que ya sigue el framework; lo que el control ya marca se anota igual si hay que hacer algo más que corregir el aviso.

## 2026-11-12 — Las piezas del design system llevan ficha
Solo si: docs/diseno/piezas.css
Cada pieza de `docs/diseno/piezas.css` empieza con su ficha: el comentario que la encabeza suma `Grupo:`, `Para qué:` y `Estados:` (separados por comas), como dice `SKILL.md` › Las maquetas. Así Diseño › Sistema las muestra por grupo. No cambia ninguna regla de las piezas.

## 2026-11-12 — Las medidas fijas son tokens
Solo si: docs/diseno/piezas.css
La altura de la barra, de los controles y de las filas y el ancho de los paneles van como tokens `--alto-<nombre>` y `--ancho-<nombre>` en `docs/diseno/tokens.css` (una sola medida y su uso), y `piezas.css` los usa en lugar del número escrito a mano. Las maquetas se tienen que ver igual que antes.

## 2026-11-26 — Lo aprobado de un frente va en su ruta
Solo si: docs/modulos
Cada `T-n` `pendiente` o `en curso` de `docs/trabajo.md` con `Frente:` tiene que estar nombrado en un paso de la `## Ruta` de ese frente, también si el frente está `hecho`: sumá un paso `[ ]` donde le toca, con su tamaño (y `sola` si va sin el usuario). Si ya no va, pasalo a `descartado` con el motivo. Sin eso, la tarjeta del frente dice «Todo hecho» y el avance solo no lo toma; el control ahora lo marca.

## 2026-11-27 — Las ideas del usuario llevan un título corto
Solo si: docs/trabajo.md
Cada idea `Idea: usuario` ya evaluada (con «Evaluada el …») o aprobada, y sin terminar, cuyo título sea un párrafo (más de unas ocho palabras) lleva un título corto en sus palabras, y su texto pasa tal cual al principio de su nota `docs/ideas/T-n.md` (creala si no tiene), como dice `SKILL.md` › El trabajo. El control marca las de más de 80 letras.

## 2026-11-27 — Las pruebas no ocupan la pantalla del usuario
Solo si: playwright.config.ts · playwright.config.js · playwright.config.mjs · app/playwright.config.ts · app/playwright.config.js · tests/playwright.config.ts
Aplicá `recetas/pruebas-sin-ventanas.md` según el tipo de la app (la marca del script que la abre): en una página, que Playwright corra sin ventana; en una de Electron, la variable que solo prenden las pruebas, con la ventana fuera de la pantalla, sin foco ni sonido, y las consolas escondidas. Las pruebas tienen que pasar igual que antes, y la prueba del usuario va como `Q-n` con casillas (la receta › Cómo se prueba). Si ya no abren nada a la vista, decilo y no cambies nada.

## 2026-11-27 — Las pruebas sin ventanas no tocan lo que la app recuerda
Solo si: playwright.config.ts · playwright.config.js · playwright.config.mjs · app/playwright.config.ts · app/playwright.config.js · tests/playwright.config.ts
Si la app es de Electron, repasá los puntos 5 y 6 de Escritorio en `recetas/pruebas-sin-ventanas.md`: con la variable de las pruebas, la app no lee ni guarda el lugar y el tamaño de su ventana (si no, el usuario la puede abrir después fuera de la pantalla) y no se trae al frente (`focus()`, `maximize()`, avisos de Windows). Si ya era así o la app no recuerda su ventana, decilo y no cambies nada.

## 2026-11-28 — El design system vive solo en docs/diseno, sin skills de afuera
Solo si: DESIGN.md · PRODUCT.md · .impeccable
El framework ya no usa skills de diseño de afuera (impeccable y otras): la única fuente del design system es `docs/diseno/` (`tokens.css`, `piezas.css` y las maquetas), que es lo que muestra Diseño. Si el proyecto tiene `DESIGN.md`, sus tokens y piezas pasan a `docs/diseno/` como dice `referencias/pasar-al-framework.md` (los valores no cambian; si ya están ahí, no se copian) y sus reglas en palabras, a `docs/06-ui.md` › Design system; después se quita. `PRODUCT.md` resume `docs/`: lo que diga y `docs/` no, pasa a su documento, y se quita. La carpeta `.impeccable/` se quita. Los documentos que los citaban como fuente (`06-ui.md`, el código) pasan a citar `docs/diseno/`; lo que los nombra como historia (decisiones, exploración) queda como está.

## 2026-12-02 — Cada proyecto dice su tipo
Tipos: app · herramienta · juego
La ficha suma el campo `tipo` (`SKILL.md` › La ficha y › Los hitos › El tipo del proyecto): una herramienta personal recorre distinto los hitos 1, 2, 9 y 10, y su hito 9 se llama «Ponerla en uso». Si `.proyecto.json` no tiene `tipo`, mirá `docs/perfil-proyecto.md`: si lo usan o lo van a usar otras personas, o se publica, es una app y no hace falta nada. Si lo usa solo el usuario, dejá una `Q-n` de decisión «¿Qué tipo de proyecto es <nombre>?» con `Opciones: A) Herramienta personal (recomendada: …) · B) App`. Con la respuesta, escribí el tipo en la ficha (una app no lo escribe) y, si es herramienta y ya pasó alguno de esos hitos, revisalos con su sección «En una herramienta personal»: el nombre del hito 9 en `estado.md`, su portón y los huecos aceptados que ya no hagan falta.

## 2026-12-02 — Cada frente dice qué toca
Solo si: docs/modulos
En la cabecera del `estado.md` de cada frente en curso o con un paso `[ ]` en su ruta, debajo de `**Nivel de protección:**`, sumá `**Toca:**` con las carpetas y archivos propios que suele cambiar (`SKILL.md` › La ruta de un frente): miralos en lo que cambiaron sus iteraciones (`git log`) y en su diseño técnico. Va lo propio del frente, sin los documentos generales ni su carpeta de `docs/modulos/` ni lo que todo cambio atraviesa (el puente, los tipos compartidos); si solo cambia sus documentos, `**Toca:** nada fuera de su carpeta`. Con eso Iridium muestra en Frentes con qué otros puede ir a la vez. El control lo marca.

## 2026-12-03 — Los números los da Iridium
Desde ahora, cada `Q-n`, `D-n` y `T-n` nuevo sale del comando `iridium-numero` (`SKILL.md` › Códigos y citas › Los números), que Iridium pone en la terminal de cada conversación; así dos IA que trabajan en el mismo proyecto nunca sacan el mismo. No hay nada que cambiar en lo escrito: si el control marca una `Q-n` o una `D-n` repetidas, la más nueva lleva otro número y se cambia donde se la cita.

## 2026-12-03 — Las instrucciones de la IA van en AGENTS.md
Solo si: CLAUDE.md
Las instrucciones del proyecto para la IA pasan de `CLAUDE.md` a `AGENTS.md` en la raíz, el archivo que leen Claude y Codex: el texto pasa tal cual y `CLAUDE.md` se borra (con los dos, Claude lee solo `CLAUDE.md` y Codex solo `AGENTS.md`; si ya hay un `AGENTS.md`, se juntan en uno sin repetir). Donde los documentos del proyecto dicen que algo va o está en el `CLAUDE.md` (las herramientas de la IA, las reglas), pasa a decir `AGENTS.md`; lo que lo nombra como historia (decisiones, exploración) queda. Si una regla nombra a «Claude» cuando vale para cualquier IA, decí «la IA».

## 2026-12-05 — Lo que sigue en un frente va solo o dice qué espera
Solo si: docs/modulos
En la `## Ruta` de cada frente que no está en pausa, mirá el primer paso `[ ]` con tamaño: si no es `sola`, tiene que nombrar la `Q-n` con lo que le pide al usuario (si no la hiciste, hacela; si una parte puede ir sola, partí el paso y ponela antes) o llevar la marca nueva `depende` si espera otro frente o algo que tiene que pasar, con de qué en el texto (`SKILL.md` › La ruta de un frente). Si se había quedado sin `sola` pudiendo ir solo, marcalo. El control lo marca.

## 2026-12-06 — Toda app de escritorio se pone al día sola
Solo si: docs/scripts.md
Si `docs/scripts.md` marca `ejecutar · escritorio`, la app se pasa a la receta de la biblioteca `recetas/actualizacion-en-esta-pc.md` (D-282): se usa instalada y, con cada commit, Iridium la arma aunque esté abierta; la versión nueva entra al cerrarla, con «Versión nueva lista» en la app y en la tarjeta. Copiá sus dos piezas tal cual (`scripts/actualizar.mjs` y `actualizacion.mjs`), con el aviso dibujado con el design system de la app, y en `scripts.md` el `ejecutar · escritorio` pasa a la ruta instalada (`%LOCALAPPDATA%\Programs\<name>\<productName>.exe`) y el script de armar, a `npm run actualizar` con `**Marca:** armar · abierta`; los scripts que instalaban o armaban a mano se sacan (la receta › Si ya se actualizaba de otra forma). Probalo como dice la receta › Cómo se prueba, y la prueba del usuario va como `Q-n` con casillas. Si el proyecto no tiene una app de escritorio (una página, una consola, sin código todavía), decilo y no cambies nada.

## 2026-12-07 — Las versiones que se publican pasan el repaso de privacidad
Solo si: docs/scripts.md
Si la app publica sus versiones en GitHub (`recetas/actualizacion-sola.md`: un script de publicar que sube el instalador), su script corre ahora el repaso de privacidad antes de subir nada, como dice la receta en el paso 5 › El repaso de privacidad (D-304): `iridium-repaso` sobre el instalador y el texto de la versión, y si frena o no pudo repasar, no publica y termina con error. Probalo como dice la receta › Cómo se prueba, sobre el último instalador; si frena, sacá del código lo que encuentra antes del próximo armado. Si la app no publica sus versiones, decilo y no cambies nada.

## 2026-12-09 — Las decisiones dicen qué se decide y qué cambia
Toda `Q-n` de decisión lleva una línea `Decide:` debajo de `Tipo:` (qué se elige, por qué ahora y qué frena; en una aprobación, lo nuevo respecto de lo que el usuario ya eligió) y sus opciones van una por renglón con lo que cambia después de una raya: `A) Lista (recomendada: entra más) — sigo con la UX; entran 20 por pantalla` (`SKILL.md` › Las preguntas). El título nombra lo que se elige, no solo «¿Va así…?». A cada decisión abierta de «Preguntas abiertas» (también las de los `estado.md` de los frentes) sumale su `Decide:` y lo que cambia en cada opción, sin cambiarle el número ni lo que pregunta; si una opción dice «contalo en Otro», sacala. Con `anotar_pregunta`, `decide` y el `cambia` de cada opción. Desde que el proyecto está al día con esta novedad, el control los pide en toda decisión.

## 2026-12-10 — Los hitos tienen ruta y los frentes se abren en cualquier hito
Solo si: docs/estado.md
Tipos: app · herramienta
Antes de operación, el documento del hito en curso (del 1 al 9) lleva `## Ruta` arriba, con el formato de la de un frente, y termina en el visto bueno del portón, nunca `sola` (`SKILL.md` › La ruta de un hito): el Mapa la muestra como el camino del hito y el avance solo toma de ella, sin pasar nunca un hito. Si el proyecto está en un hito del 1 al 9, escribí la ruta de ese hito con lo que falta para su portón (lo hecho, `[x]`; lo que va sin el usuario, con su tamaño y `sola`; lo que espera una respuesta, con su `Q-n`). Si una parte del proyecto tiene vida propia, abrila como frente aunque no esté en operación y contalo en una línea (`SKILL.md` › Frentes); los pasos de un frente que esperan un hito que el proyecto no alcanzó van `depende`. Si el proyecto está en operación (hito 10), no hay nada que hacer. Desde que el proyecto está al día con esta novedad, el control pide la ruta del hito en curso.

## 2026-12-10 — Las apps de Android llegan al celular desde Iridium
Solo si: android/app/build.gradle · android/app/build.gradle.kts · app/build.gradle · app/build.gradle.kts
Si el proyecto arma una app de Android, aplicá la receta de la biblioteca `recetas/apk-al-celular.md` (D-333): la firma de siempre, el número de versión que crece en cada armado y el script que deja el último APK con su `apk.json` en `.iridium/apk/` (fuera de git), y en `scripts.md` «Armar la app del celular». Corrélo una vez: la app aparece en **Apps** de la app de Iridium del celular, con Instalar o Actualizar. Probalo como dice la receta › Cómo se prueba, y la prueba del usuario va como `Q-n` con casillas. Si el proyecto no arma un APK, decilo y no cambies nada.

## 2026-12-11 — Los dibujos en texto tienen el marco parejo
Dentro de un marco `┌…┐` de un dibujo en texto, cada renglón tiene su borde derecho en la columna del `┐` y el cierre `└…┘` también (`SKILL.md` › Los dibujos en texto): un renglón más ancho o más corto desarma el dibujo en Docs, en la Bandeja y en el celular. Corré `iridium-control` (o `revisar_formatos`) después de poner al día la fecha del framework: marca cada dibujo con un renglón desparejo. Corregilos completando o sacando espacios antes del borde, sin cambiar lo que dicen; si un texto no entra, agrandá el marco entero. Desde que el proyecto está al día con esta novedad, el control lo pide.

## 2026-12-13 — El informe del evaluador anota cuánto gastó
Solo si: docs/evidencia
Cada informe del evaluador aparte (`docs/evidencia/<ID>.md`) lleva, debajo de `**Cómo:**`, la línea `**Gasto:**` con lo que costó cada pasada: `52 mil tokens en 9 min`, y la segunda vuelta, si la hubo, después de « · » (`referencias/evaluador.md` › El informe). La escribís vos cuando el evaluador termina, con lo que dice el resultado del subagente (sus tokens y su duración); si no se puede saber, `sin medir` y por qué. A los informes que ya están, sumales `**Gasto:** sin medir (de antes de que el informe lo anotara)`. Desde que el proyecto está al día con esta novedad, el control lo pide.

## 2026-12-13 — La UX se ve en maquetas vivas desde el hito 4
Solo si: docs/estado.md
Tipos: app · herramienta
Desde el hito 4 las pantallas se dibujan como maquetas vivas en Iridium › Diseño, con color, en vez de dibujos en texto (D-340, `referencias/04-ux.md`): al empezar la UX se elige una dirección provisional (una pregunta de tipo decisión con dos o tres) y con ella van `docs/diseno/tokens.css` y unas piezas mínimas; la estructura de la pantalla principal se elige entre dos o tres versiones lado a lado; cada pantalla `W-n` de `04-ux.md` cita su maqueta (`Maqueta: diseno/pantallas/inicio.html`) y el documento lleva `## Dirección provisional`. El hito 6 pule esas mismas maquetas, no las rehace. Si el proyecto está en el hito 4, sumá a su ruta elegir la dirección provisional (con su `Q-n`) y dibujar las maquetas de las pantallas que ya tienen su `W-n`, y citalas. Si está antes del hito 4, no hay nada que hacer ahora: cuando llegue, la referencia lo dice. Si ya pasó el hito 4, lo hecho no cambia. Desde que el proyecto está al día con esta novedad, el control lo pide mientras el hito 4 está en curso.

## 2026-12-13 — Las pruebas que esperan pasan por el evaluador
Solo si: docs/estado.md
Tipos: app · herramienta · juego
Las pruebas abiertas del proyecto (las `Q-n` de tipo prueba de `estado.md` y de los `estado.md` de los frentes, también las provisionales) pasan una vez por el evaluador aparte, para que al usuario le quede solo lo que es suyo (D-347): seguí `referencias/evaluador.md` › Las pruebas que ya esperaban. Las casillas que piden su ojo, su mundo (su celular, su cuenta, otra PC) o que las reglas del proyecto no dejan a la IA quedan como están; las demás van a un solo evaluador nuevo, con un informe por prueba. Lo comprobado sale de la prueba, que cita su informe con `Comprobado:`; la que queda sin casillas se cierra con lo que esperaba; lo que falla pasa a un `T-n` `pendiente` de su frente. Si el proyecto no tiene pruebas abiertas, o no hay cómo abrir su app sin ocupar la pantalla del usuario, decilo y no cambies nada.

## 2026-12-13 — El evaluador saca todo lo que una IA puede sacar
Solo si: docs/estado.md
Tipos: app · herramienta · juego
La pasada del evaluador por lo que espera al usuario ya no saca solo casillas (D-348): entran también las tareas, se le deja al usuario solo su ojo, su mundo fuera de esta PC, lo que se hace a su nombre hacia afuera y lo que las reglas del proyecto no dejan a la IA («en tu versión instalada» o «con la IA de verdad» no son motivo), y lo que falla y es chico se arregla en la misma pasada y se vuelve a mirar. Seguí `referencias/evaluador.md` › Las pruebas que ya esperaban. Si ya hiciste la pasada de «Las pruebas que esperan pasan por el evaluador», repasá con esta regla solo lo que quedó para el usuario y los `T-n` que salieron de ella. Si no queda nada que una IA pueda sacar, decilo y no cambies nada.

## 2026-12-16 — Un depende que espera algo ya hecho se marca
Solo si: docs/modulos
El control marca un paso `depende` de la ruta de un frente o de un hito cuyo motivo nombra solo trabajos (`T-n`) cerrados o iteraciones ya hechas: el frente se ve quieto, «depende de otra cosa», aunque podría seguir (D-361). Repasá los pasos `[ ]` con `depende` de tus rutas: si lo que esperan ya pasó, sacales el `depende` y ponelos `sola` si van sin el usuario (si una parte necesita su visto bueno, partí el paso: primero lo que va solo, después lo que espera la `Q-n`). Si esperan a que el usuario quiera arrancarlos («cuando lo arranques»), eso no es `depende`: dejá una `Q-n` que se lo pregunte y nombrala en el paso. Si no hay ninguno así, no cambies nada.

## 2026-12-16 — «En qué estamos ahora» corto se marca
Solo si: docs/estado.md
El control marca «En qué estamos ahora» del `estado.md` general cuando pasa de cinco renglones o de unos 2500 caracteres (T-279): se lee al empezar cada chat y un apartado largo encarece cada arranque. Si el tuyo es más largo, dejá solo lo de hoy: lo anterior pasa al documento del hito (`10-operacion.md` › Lo hecho, o el log del hito en curso) y queda un último renglón `**Antes:** en …` con el enlace, sin la lista de lo que hubo. Si ya es corto, no cambies nada.

## 2026-12-16 — La barra de una ventana la comprueba el evaluador
Solo si: docs/estado.md
Tipos: app · herramienta · juego
«Necesita una ventana de verdad en tu pantalla» no es motivo para dejarle una prueba al usuario: minimizar, maximizar, cerrar, arrastrar, el doble clic, agrandar desde los bordes y acomodarla a media pantalla se comprueban sin ocupar su pantalla (`referencias/evaluador.md` › Las pruebas que ya esperaban, punto 2). Si una prueba abierta tiene casillas así, pasalas por el evaluador como dice esa sección; al usuario le queda solo lo de su ojo. Si no hay ninguna, no cambies nada.

## 2026-12-21 — Un plugin con acceso completo puede tener una parte de fondo con Node
Solo si: .iridium/plugins
Un plugin con `"acceso": "completo"` puede sumar `"fondo": true` y un `fondo.js` que corre con Node entero en un proceso aparte, mientras el plugin está despierto (D-373, `referencias/plugins.md` › La parte de fondo). No hay nada que cambiar: si un plugin del proyecto usa `$.correr` seguido para algo que Node hace directo (mirar algo cada pocos segundos, hablar con un programa), contale al usuario que puede pasar a una parte de fondo y hacelo si lo pide. El control marca `fondo` sin acceso completo, sin `plugin.js` o sin `fondo.js`.

## 2026-12-22 — El armado dice qué necesita de lo que git ignora
Solo si: docs/scripts.md
Iridium arma la app instalada (`armar · abierta`) en una copia aparte del último commit, donde no está lo que git ignora. Las dependencias (`node_modules`, también las de cada parte de un proyecto con `workspaces`) las pone Iridium. Si el script de armar usa algo más que git ignora y que él mismo no genera (un programa que se baja, un modelo, un APK armado aparte), sumale a ese script de `docs/scripts.md` la línea `**Necesita:**` con sus rutas desde la raíz: `` **Necesita:** `app/recursos/ffmpeg` · `celular/apk` `` (D-386). Para saber si hace falta, mirá `git status --short --ignored` contra lo que lee el script, y el log del último armado que falló: `armado-fallado.log`, en `%APPDATA%\Centro de Desarrollo\armados\<carpeta del proyecto>-…`. Si no hay un script con `armar · abierta` o no usa nada así, no cambies nada.

## 2026-12-22 — Un plugin se comenta con F8
Solo si: .iridium/plugins
El usuario puede señalar algo de un plugin con código y comentarlo, como en una maqueta: llega un `R-n.md` con `**Plugin:**` (D-387, `referencias/plugins.md` › Comentar con F8). Si el proyecto tiene un plugin con `"vista": "propia"` que muestra cosas de un archivo del proyecto (los nodos de una pizarra, las filas de una tabla), poné en cada una `data-ref` con su id, así el comentario dice cuál es. Si no tiene ninguno así, no cambies nada.

## 2026-12-23 — Ningún frente queda quieto sin decir por qué
Solo si: docs/modulos
El control marca tres casos más en la ruta de un frente o de un hito (D-398): un paso `depende` que en realidad espera al usuario («cuando quieras»); un paso sin `sola` ni pregunta que viene después de uno `depende`, que antes lo tapaba; y un paso sin `sola` que solo nombra preguntas ya procesadas. Repasá los frentes con pasos `[ ]` en los que nada va solo y ninguna `Q-n` abierta espera: comprobá si lo que esperan ya pasó, mirándolo (contá, leé el otro frente), no de memoria. Si pasó, sacales el `depende` y ponelos `sola`; si esperan al usuario, dejá la `Q-n` y nombrala en el paso. Desde ahora la revisión del avance solo vuelve a mirar los frentes quietos una vez por semana. Si no hay ninguno así, no cambies nada.

## 2026-12-23 — F8 en una app Tauri puede ir sin captura ni texto, y apagarse
Solo si: src-tauri/tauri.conf.json
El ayudante de la Revisión para Tauri (`iridium_revision.rs`, versión 2) deja comentar sin la captura y sin el texto de lo señalado, y prender o apagar F8 desde la app (`referencias/07-construccion.md` › Revisión de Iridium). Si la app se quedó sin F8 porque muestra datos privados, contale al usuario que ahora puede tenerlo así y preguntale con una `Q-n` si lo quiere. Si ya tiene F8 y le sirve como está, no cambies nada: la versión 1 sigue andando.

## 2026-12-24 — Un juego se trabaja por frentes, sin hitos
Solo si: docs/estado.md
Tipos: juego
Un juego ya no recorre los hitos de una app: se trabaja solo por frentes que avanzan a la vez, y Frentes muestra eso, sin el hito (D-403, D-406). Pasá los documentos como dice `SKILL.md` › Un juego › Pasar un proyecto a juego: escribí `docs/juego.md` con lo ya decidido, llevá lo que quedaba por hacer del hito a la ruta de un frente, sacá de los frentes abiertos la tabla `## Progreso` y a los pasos que esperaban un hito el `depende`, y poné `docs/README.md` y `AGENTS.md` como sus plantillas de `plantillas/juego/`, sin perder las reglas propias. No borres ni reescribas los documentos de los hitos ni las decisiones: quedan para consultar. Si ningún frente arma el juego con lo de los otros, abrilo. Lo que necesite una decisión del usuario (dos frentes que definen lo mismo, algo caro de cambiar sin elegir), como `Q-n`.

## 2026-12-24 — En un juego, la captura del motor reemplaza a la maqueta
Solo si: docs/diseno/README.md
Tipos: juego
Una pantalla ya no se mantiene dos veces, en HTML y en el motor (D-413; `SKILL.md` › Un juego y › Las maquetas › La captura del juego). La maqueta decide y, cuando el usuario aprueba la pantalla en el juego, manda su captura en `docs/diseno/app-hoy/`. No rehagas ni borres las maquetas que ya están. Si alguna pantalla ya está hecha y aprobada en el juego, sacale su captura y poné la fecha en «En la app»; si está hecha y falta aprobarla, dejá la captura con «—» y pedí el visto bueno con una `Q-n` que la cite. En las rutas de los frentes, un paso que solo pule una maqueta de una pantalla que se va a hacer en el motor se descarta. Si ninguna pantalla está hecha en el motor, no cambies nada: vale para las próximas.

## 2026-12-25 — El instalador escondido no se queda esperando un cartel
Solo si: scripts/actualizar.mjs
Si Windows no soltaba un archivo de la versión de antes, el instalador escondido mostraba un cartel que nadie contestaba y la versión nueva no entraba. Si el proyecto arma su instalador con electron-builder, sumá `build/instalador.nsh` y su línea `include` en `nsis`, tal cual, de la receta `recetas/actualizacion-en-esta-pc.md` (paso 1). Si ya tiene un `include` propio o un `build/installer.nsh`, sumá esas macros a ese archivo. Vale desde el próximo armado; no hay nada para probar con el usuario.

## 2026-12-26 — Una prueba muestra lo que pide mirar
Solo si: docs/estado.md
La tarjeta de una pregunta muestra, en la PC y en el celular, las imágenes del proyecto que cita por su ruta con la carpeta, entre comillas invertidas (`research/capturas/claro.jpg`, `evidencia/PR-I4/tarjeta.png`; `SKILL.md` › Las preguntas › Lo que se mira). El control marca la que no está, y la prueba con `Comprobado:` cuyo informe tiene capturas y no muestra ninguna. Repasá las `Q-n` abiertas: si una pide mirar algo que se ve y no lo cita así (nombra una carpeta, un archivo sin su carpeta o solo el informe), sumá a su `Contexto:` una o dos imágenes por su ruta, sin cambiar lo que se pregunta. Si todas lo muestran, no cambies nada.

## 2026-12-28 — Lo que investigó un proyecto se suma a la biblioteca
Solo si: docs/research
La IA de cualquier proyecto suma y corrige entradas de la biblioteca con `biblioteca_guardar` (D-435; la skill `biblioteca` › Sumar y corregir). Mirá los títulos de `docs/research/`: si hay una investigación que le ahorraría trabajo a otro proyecto y la biblioteca todavía no la tiene (`biblioteca_buscar`), sumala, de a una por tema, sin lo que es solo de este proyecto y sin nada privado, con sus enlaces en `**Fuente:**` y ` · sin probar` o ` · probada en un proyecto`. No investigues nada nuevo para esto ni borres lo del proyecto. Si no hay ninguna así, no cambies nada.

## 2026-12-29 — Un plugin se abre en lo que nombra la IA
Solo si: .iridium/plugins
La IA cita algo que muestra un plugin con `[La mochila](plugin:modelos/mochila)` y su captura en el mismo renglón, y el usuario lo abre justo ahí desde el chat o desde la pregunta (D-434; `referencias/plugins.md` › Mostrar lo que nombra la IA). Una sola vez, por cada plugin del proyecto que muestra varias cosas entre las que se elige (modelos, sonidos, lugares de un mapa, nodos): sumale el evento `ver`, que recibe el id y pasa a eso, o devuelve `false` si no lo tiene. Uno que muestra una sola cosa, o solo botones, queda como está. Después repasá las `Q-n` abiertas que nombran algo de un plugin: citalo así en su `Contexto:`, sin cambiar lo que se pregunta. Si ningún plugin es así, no cambies nada.

## 2026-12-30 — Un script nombrado en una pregunta lleva su botón
Solo si: docs/scripts.md
Una pregunta que manda a correr un script lo cita siempre igual, `scripts.md` › y su nombre exacto (`formatos/preguntas.md` › Lo que se mira), y la tarjeta muestra su botón (T-400). El control marca el que no se reconoce y la sección citada que no está en su documento. Repasá las `Q-n` abiertas: si una nombra un script sin citarlo («corré el de la demo», «está en Scripts»), citalo así, sin cambiar lo que se pregunta. Si todas lo citan, no cambies nada.

## 2026-12-31 — Un plugin se entera de que su sección se ocultó
Solo si: .iridium/plugins
Al pasar a otra sección, la página de un plugin con `"vista": "propia"` sigue viva y dibujando sin que se vea. Ahora le llegan `ocultar` y, al volver, `mostrar` (T-356; `referencias/plugins.md` › Con la sección oculta). Una sola vez, por cada plugin del proyecto que dibuja seguido (3D, un `canvas` animado, `requestAnimationFrame`) o que mira algo seguido con `setInterval` solo para mostrarlo: frenalo en `ocultar` y seguí en `mostrar`, sin rearmar la pantalla cuando llega `{ vuelve: true }`. Si para eso adivinaba (por el foco o por el tiempo sin tocarlo), sacá ese rodeo. Uno que tiene que seguir andando oculto, o que no dibuja seguido, queda como está. Si ninguno es así, no cambies nada.

## 2026-12-31 — Los guiones de prueba terminan siempre
Tipos: app · herramienta · juego
Iridium corta la corrida de pruebas que pasa 20 minutos sin escribir nada, ni en su salida ni en un archivo de su carpeta (T-408). Repasá los guiones guardados en git que abren la app para probarla (los de `tools/`, los del evaluador): cada uno cierra en su `finally` todas las que abrió, también una que no terminó de abrir, y tiene un tope de tiempo que lo corta, como dice `referencias/evaluador.md` › Sus guiones terminan siempre. Los que corren con Playwright Test y cierran en `afterEach` ya tienen el tope de cada prueba: mirá solo que anoten la app apenas se lanza. Si ninguno abre la app o todos lo hacen, no cambies nada.

## 2026-12-31 — El evaluador vuelve a mirar solo cuando hace falta
Tipos: app · herramienta · juego
Después de una corrección, la segunda vuelta del evaluador ya no va siempre (D-480; `referencias/evaluador.md` › Si algo falló). Si `AGENTS.md`, la ruta de un frente u otro documento vigente del proyecto dice que lo corregido siempre se vuelve a comprobar, o que son dos vueltas, cambialo para que cite esa regla. Los informes de `docs/evidencia/` que ya están no se tocan: el control pide la prueba solo en un criterio que dice `arreglado` sin hablar de una vuelta. Si nada lo dice, no cambies nada.

## 2027-01-01 — Actualizar una app Tauri no recrea su acceso directo
Solo si: src-tauri/tauri.conf.json · tauri.conf.json · app/src-tauri/tauri.conf.json · app/tauri.conf.json · desktop/src-tauri/tauri.conf.json · apps/desktop/src-tauri/tauri.conf.json
El instalador de Tauri, corrido escondido con `/S` solo, vuelve a crear el acceso directo del escritorio en cada actualización, aunque el usuario lo haya borrado o guardado en una carpeta. Si el proyecto pone sus versiones nuevas corriendo ese instalador, hacé lo que dice la receta `recetas/actualizacion-en-esta-pc.md` › Con Tauri en vez de Electron (`biblioteca_leer`): al actualizar, `/S /UPDATE`; la primera vez, `/S` solo, así el acceso se crea. Va en todos los lugares que corren el instalador, que suelen ser dos: la parte de la app que la actualiza al cerrarse y el script que la instala si está cerrada. No muevas ni borres los accesos del usuario. Vale desde el próximo armado. Si ya lleva `/UPDATE` en todos, o la app no se actualiza con ese instalador, no cambies nada.

## 2027-01-02 — Una pregunta muestra solo lo que dice «Muestra:»
Iridium ya no busca en el texto de una `Q-n` qué mostrar (T-483, D-491): en la tarjeta, en la PC y en el celular, sale solo lo que pongas en una línea `Muestra:` debajo de lo que ilustra (el contexto, «Decide:», una casilla o una opción), como dice `formatos/preguntas.md` › Lo que se muestra; `anotar_pregunta` la escribe con su campo `muestra`. Las que ya están abiertas no se reescriben: agregale a cada una, debajo del `Contexto:`, la línea `Muestra: como antes`, y se sigue viendo igual hasta que se conteste. Desde esta novedad el control pide la línea en toda pregunta (con `Muestra: nada` si no hay nada que mirar ni correr) y avisa si el texto nombra una imagen, una maqueta o un script que no muestra. Si no hay preguntas abiertas, no cambies nada.

## 2027-01-02 — Las apps de Android se prueban en el teléfono emulado de la PC
Solo si: .iridium/apk · app/src/main/AndroidManifest.xml · android/app/src/main/AndroidManifest.xml · app/android/app/src/main/AndroidManifest.xml · movil/android/app/src/main/AndroidManifest.xml · mobile/android/app/src/main/AndroidManifest.xml · apps/mobile/android/app/src/main/AndroidManifest.xml · src-tauri/gen/android
El evaluador ya puede instalar el APK del proyecto en un Android emulado de esta PC, tocarlo y sacar capturas, sin ventana ni sonido (T-323; `referencias/evaluador.md` › Una app de Android). Si el proyecto arma un APK, aplicá la receta de la biblioteca `recetas/telefono-emulado.md` (`biblioteca_leer`): el script, y una vez `prender`, `instalar`, `captura` y `apagar`. Si dice que falta bajarlo, no lo bajes: dejá la `Q-n` que pide la receta. Si dice `OCUPADO`, lo usa otro proyecto: no lo apagues y probá más tarde. Después, las `Q-n` abiertas de prueba que piden el celular pasan una vez por el evaluador (› Las pruebas que ya esperaban): al usuario le queda solo lo que es de su celular de verdad. Si `AGENTS.md` u otro documento vigente dice que eso lo prueba solo el usuario, cambialo para que cite la guía. Si el proyecto no arma un APK o ya prueba así, no cambies nada.
