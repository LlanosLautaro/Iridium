# Definición del módulo: Plugins

**Fecha:** 2026-12-03
**Estado:** espera tu aprobación (Q-383), con una elección: si un plugin nuevo se prende solo o espera tu «Prender».
**Base:** `propuesta.md`; D-249 (Q-373 A: plugins propios de Iridium que muestran, hacen y avisan); `recursos/plugins/iridium/skills/iridium/referencias/modulos.md` › Plugins: el sistema y cada plugin.

## Objetivo del módulo
Que cada proyecto pueda tener lo suyo dentro de Iridium sin sumárselo a todos: un panel con algo del proyecto, botones que hacen lo que en ese proyecto se hace siempre y avisos cuando pasa algo. Lo escribe la IA cuando se lo pedís, vive en la carpeta del proyecto y anda igual con Claude y con Codex. Un plugin que falla nunca tumba Iridium: se apaga, dice por qué y se le pide el arreglo a la IA.

## Criterios de éxito
- Pedirle a la IA «haceme un botón que corra las pruebas y me muestre el resultado» termina en un plugin que aparece en el proyecto sin reiniciar Iridium.
- Un plugin prendido se ve como parte de Iridium: con sus colores y sus piezas, no como una página pegada.
- Apagar un plugin lo saca de la vista y lo frena al instante, sin borrar nada; prenderlo lo trae igual que estaba.
- Un plugin roto (que no carga, que se cuelga o que tira un error) no frena ni cuelga Iridium, ni a otro plugin, ni a la conversación: su lugar dice qué pasó, en una línea.
- Un plugin no puede leer ni cambiar nada fuera de su proyecto, ni los datos de Iridium.
- Un plugin escrito hoy sigue andando cuando Iridium se actualiza; si alguna vez deja de servir, lo dice antes de romperse en silencio.

## Cómo funciona (lo que no cambia)
- **Vive en el proyecto.** Un plugin es una carpeta dentro del proyecto, con una ficha que dice cómo se llama, qué muestra, qué botones tiene, qué avisos da, qué puede tocar y con qué versión del contrato se escribió. Está en git: viaja con el proyecto a la otra PC y se ve en su historial.
- **Lo escribe la IA.** El framework le explica cómo (como explica el resto de los formatos) y el control revisa su ficha. No hay tienda ni plugins de otros (D-249).
- **El plugin dice qué, Iridium dice cómo.** El plugin entrega lo que hay que mostrar y lo que hacen sus botones; Iridium lo dibuja con su design system. Así se ve integrado y un cambio de diseño de Iridium le llega solo.
- **No pasa por la IA.** Mostrar, hacer y avisar no usan a Claude ni a Codex: andan igual con cualquiera y no gastan.
- **Corre aparte.** Cada plugin corre separado de Iridium y de los demás plugins; si se cae, se cae solo él.

## El ciclo de vida
| Momento | Qué pasa |
|---|---|
| **Aparece** | La IA (o vos, o un `git pull`) deja un plugin nuevo en el proyecto. Iridium lo ve solo, sin reiniciar, y lo anota en **Ajustes del proyecto › Plugins**. |
| **Se prende** | Depende de Q-383. Con la A (recomendada): queda apagado hasta que tocás **Prender**, que muestra antes qué agrega y qué puede tocar; un aviso en el proyecto lo dice («La IA sumó «Pruebas»: Prender»). Lo prendido se recuerda en esta PC. |
| **Carga** | Al entrar al proyecto se cargan sus plugins prendidos; mientras está abierto, un cambio en la carpeta del plugin lo recarga solo (como los mods de Claude). |
| **Se usa** | Su panel aparece como una sección más en la barra del proyecto (con su ícono y su nombre, después de Scripts); sus botones corren en una consola de adentro, como Scripts (W-18), con Cancelar; sus avisos son los de Iridium y llevan a su panel. |
| **Se apaga** | Un clic en Ajustes del proyecto › Plugins: deja de verse y de correr al instante, sin borrar nada. |
| **Se quita** | Pedírselo a la IA, o **Quitar** (Should), que borra su carpeta del proyecto después de confirmarlo. |
| **Cambia el contrato** | Si el plugin pide una versión del contrato que esta Iridium no tiene (más nueva, o una vieja que ya no se sostiene), queda apagado con el motivo y **Pedir a la IA que lo ponga al día**. Las versiones viejas se sostienen al menos hasta la siguiente versión del contrato, y el control avisa antes. |

## Qué pasa si un plugin falla
- **No carga** (la ficha está mal o el código tira error al empezar): no aparece su sección; en Ajustes del proyecto › Plugins queda con la marca de error, el error para leer y **Pedir arreglo**, que cita el plugin y el error en la conversación del proyecto para que lo mandes vos (D-196).
- **Falla mostrando** (su panel tira error o no contesta en unos segundos): el panel dice «No respondió» o el error, en una línea, con **Reintentar** y **Pedir arreglo**. El resto del proyecto sigue igual.
- **Falla un botón:** como un script de Scripts: la consola muestra la salida y queda con la cruz roja; no apaga el plugin.
- **Falla seguido** (tres veces seguidas al cargar o al mostrar): Iridium lo apaga solo, lo dice con un aviso y en Ajustes del proyecto, y no reintenta en bucle. Se prende de nuevo a mano, o se recarga solo cuando la IA lo arregla.
- **Todo error queda en los registros de Iridium**, para que la IA lo lea sin que se lo copies.

## Qué puede tocar un plugin
- **Su proyecto**, para leer; para escribir, solo cuando lo hace un botón que tocás.
- **Correr comandos** del proyecto, solo desde sus botones (nunca solo).
- **Avisar** de lo que lee en su proyecto (un archivo que cambió, un armado que terminó).
- **La red**, solo si su ficha lo dice (por ejemplo, la página del proyecto corriendo en la PC); se ve al prenderlo.
- **Nada más:** ni otros proyectos, ni los datos de Iridium (configuración, conversaciones, claves), ni la conversación con la IA.

## Funcionalidades
### Must (MVP del módulo)
- **Encontrar** los plugins de un proyecto al entrar y cuando cambian, sin reiniciar.
- **Ajustes del proyecto › Plugins:** cada plugin con su estado (prendido, apagado, falló, pide otra versión), **Prender** (con lo que agrega y lo que puede tocar a la vista) y **Apagar**.
- **Mostrar:** el panel del plugin como sección propia en la barra del proyecto, dibujado con las piezas de Iridium (textos, listas, números, tarjetas, estados).
- **Hacer:** botones en su panel que corren un comando del proyecto en la consola de adentro, o abren un archivo, una carpeta o una dirección.
- **Avisar:** un aviso de Iridium que lleva al panel del plugin; si Iridium está atrás, espera a que vuelvas (sin aviso de Windows, D-183, D-257).
- **Fallas aisladas:** lo de «Qué pasa si un plugin falla», con el apagado solo y **Pedir arreglo**.
- **Recargar solo** al cambiar su carpeta.
- **Contrato con versión** desde el primero (versión 1), con la regla de qué pasa cuando cambia.
- **El framework enseña a escribirlos:** la guía para la IA, el formato de la ficha y su control, en el mismo cambio que el lector (D-086, D-092).
- **Un plugin de ejemplo** que use las tres cosas: «Pruebas», un botón que corre las pruebas del proyecto, el último resultado en su panel y un aviso al terminar.

### Should
- **Mostrar una página aislada:** la web del proyecto corriendo en la PC, o una página del propio plugin, dentro de su panel y sin acceso a Iridium (como las maquetas de Diseño, B-5) — para «Vista en vivo».
- **Un resumen afuera del panel:** una línea o una marca del plugin en la tarjeta del proyecto en Proyectos y en Frentes.
- **Quitar** desde Ajustes del proyecto.
- **Guardar datos propios** que duran (la última corrida, un contador), dentro del proyecto o en los datos de Iridium, separados por plugin.
- **La IA los propone:** cuando ve algo que le pedís seguido en un proyecto, anota la idea de un plugin (un `T-n`).

### Could
- **Revisar algo cada tanto** (cada tantos minutos) para avisar sin que toques nada.
- **Una banda arriba del chat** del proyecto («3 pruebas fallando»).
- **Avisos al celular**, cuando esté la app de Android.
- **Copiar un plugin a otro proyecto** desde Ajustes del proyecto.

### Won't (por ahora)
- **Darle contexto o herramientas a la IA y vigilarla** (frenar un comando) — quedan para más adelante (D-249); hoy alcanzan el `CLAUDE.md` de cada proyecto y los permisos de Claude.
- **Plugins de otros, una tienda o instalar desde GitHub** — es código de terceros: cambia el perfil y pide permisos explícitos.
- **Cambiar lo que ya tiene Iridium** (su conversación, otras secciones, los colores) — un plugin agrega, no cambia.
- **Los mods de Claude dentro de Iridium** — lo que dibujan no se ve en Iridium y no andan con Codex (`propuesta.md`).
- **Plugins en carpetas simples** (sin framework) — se vuelve a mirar si hace falta.
- **Plugins para todos los proyectos a la vez** — lo que sirve a todos va a Iridium, no a un plugin.

## Fuera de alcance
- Escribir plugins a mano: los escribe la IA; vos los pedís, los prendés y los usás.
- Los complementos de Claude (Ajustes › Capacidades): son otra cosa y siguen igual.

## Impacto en el perfil
Sigue **P2 (personal conectado)**: los plugins son solo los que la IA escribe en tus proyectos, corren aparte, sin ver otros proyectos ni los datos de Iridium, y cada uno dice qué puede tocar. Con la A de Q-383, ningún código nuevo corre sin tu «Prender» una vez en cada PC, aunque llegue por git. Si algún día se instalan plugins de otros, se vuelve a medir el perfil.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Plugin | Algo que un proyecto suma a Iridium solo para él: un panel, botones y avisos. No es un complemento (los de Claude, en Ajustes › Capacidades) |
| Prender / Apagar un plugin | Dejarlo correr en esta PC, o frenarlo y sacarlo de la vista sin borrarlo |
| Contrato de plugins | Lo que Iridium le deja hacer a un plugin, con su número de versión |

## Preguntas abiertas para investigar
- **Cómo se aísla:** un proceso aparte por plugin, uno para todos, o los plugins como comandos que Iridium corre y que le devuelven qué mostrar (sirve en cualquier lenguaje y queda aislado de entrada). Cuánto tarda en cargar cada forma.
- **Cómo dibuja:** solo con piezas que el plugin nombra y Iridium dibuja, o también con una página aislada (S-4 ya probó la página aislada para Diseño). Qué piezas necesita el primer plugin.
- **Qué se aprovecha de los mods de Claude:** la forma de la carpeta, la recarga, cómo frenan una parte que falla.
- **Cómo se recuerda lo prendido** en esta PC sin que un plugin cambiado por un `git pull` de otra PC pase sin que lo veas (con la A de Q-383).
