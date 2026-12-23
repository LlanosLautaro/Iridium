# Definición del módulo: Plugins

**Fecha:** 2026-12-03
**Estado:** aprobada (Q-383 C, D-262, 2026-12-03): lo escrito en esta PC se prende solo, lo que llega por git espera tu «Prender», y un plugin puede tener acceso completo a la PC. Ajustada con Q-391 A (D-268, 2026-12-04): un plugin puede dibujar su propia pantalla.
**Base:** `propuesta.md`; D-249 (Q-373 A: plugins propios de Iridium que muestran, hacen y avisan); `recursos/plugins/iridium/skills/iridium/referencias/modulos.md` › Plugins: el sistema y cada plugin.

## Objetivo del módulo
Que cada proyecto (o carpeta simple) pueda tener lo suyo dentro de Iridium sin sumárselo a todos, como un artifact que vive en el proyecto: un panel con algo del proyecto, botones que hacen lo que en ese proyecto se hace siempre y avisos cuando pasa algo. Por ejemplo, una carpeta para ordenar la PC con un panel de las apps instaladas, qué es cada una y **Desinstalar** en cada fila (D-262). Lo escribe la IA cuando se lo pedís, vive en la carpeta del proyecto y anda igual con Claude y con Codex. Un plugin que falla nunca tumba Iridium: se apaga, dice por qué y se le pide el arreglo a la IA.

## Criterios de éxito
- Pedirle a la IA «haceme un botón que corra las pruebas y me muestre el resultado» termina en un plugin que aparece en el proyecto sin reiniciar Iridium.
- Un plugin prendido se ve como parte de Iridium: con sus piezas, o con su propia pantalla que arranca con los colores y las piezas de Iridium ya cargados (D-268), no como una página pegada.
- Apagar un plugin lo saca de la vista y lo frena al instante, sin borrar nada; prenderlo lo trae igual que estaba.
- Un plugin roto (que no carga, que se cuelga o que tira un error) no frena ni cuelga Iridium, ni a otro plugin, ni a la conversación: su lugar dice qué pasó, en una línea.
- Un plugin sin acceso completo no puede leer ni cambiar nada fuera de su proyecto, ni los datos de Iridium; uno con acceso completo puede lo mismo que la IA en tu PC, y su ficha lo dice (D-262).
- Un plugin escrito hoy sigue andando cuando Iridium se actualiza; si alguna vez deja de servir, lo dice antes de romperse en silencio.

## Cómo funciona (lo que no cambia)
- **Vive en el proyecto.** Un plugin es una carpeta dentro del proyecto (o de una carpeta simple), con una ficha que dice cómo se llama, qué muestra, qué botones tiene, qué avisos da, qué puede tocar y con qué versión del contrato se escribió. Está en git: viaja con el proyecto a la otra PC y se ve en su historial.
- **Lo escribe la IA.** El framework le explica cómo (como explica el resto de los formatos) y el control revisa su ficha. No hay tienda ni plugins de otros (D-249).
- **El plugin elige cómo se ve** (D-268). Con las piezas, entrega lo que hay que mostrar e Iridium lo dibuja con su design system. Con su **vista propia**, dibuja lo que quiera (imágenes, íconos, tablas) en su sección, con los estilos de Iridium ya cargados: usando sus clases se ve integrado y un cambio de diseño de Iridium le llega solo.
- **No pasa por la IA.** Mostrar, hacer y avisar no usan a Claude ni a Codex: andan igual con cualquiera y no gastan.
- **Corre aparte.** Cada plugin corre separado de Iridium y de los demás plugins; si se cae, se cae solo él. Con acceso completo, lo que hace en la PC lo hace corriendo comandos, como la IA.

## El ciclo de vida
| Momento | Qué pasa |
|---|---|
| **Aparece** | La IA (o vos, o un `git pull`) deja un plugin nuevo en el proyecto. Iridium lo ve solo, sin reiniciar, y lo anota en **Ajustes del proyecto › Plugins**. |
| **Se prende** | El que se escribió en esta PC (la IA, vos o una copia de En paralelo) se prende solo, con un aviso («Alfa sumó el plugin Pruebas», con **Apagar**). El que llegó por git desde otra PC queda apagado hasta que tocás **Prender**, que muestra antes qué agrega y qué puede tocar. Lo prendido se recuerda en esta PC; uno que apagaste a mano sigue apagado aunque cambie (D-262). |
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
Hay dos formas, y la ficha dice cuál (D-262):
- **Solo su proyecto** (la de siempre): lee su proyecto; escribe y corre comandos solo desde los botones que tocás; avisa de lo que lee; sale a la red solo a lo que dice su ficha. Ni otros proyectos, ni los datos de Iridium, ni la conversación con la IA.
- **Acceso completo:** además, su código corre comandos (cmd, PowerShell, scripts) cuando hace falta para traer lo que muestra o para una acción que tocaste, y lee y escribe en cualquier carpeta de la PC. Es lo que necesita, por ejemplo, un panel de las apps instaladas que las desinstala. Puede lo mismo que la IA en tu PC: riesgo conocido y aceptado para plugins tuyos; si algún día hay plugins de otros, se vuelve a medir.
- **En los dos casos:** no lee la conversación con la IA por Iridium, y una acción marcada como peligrosa («Desinstalar») pide confirmación con el cuadro de Iridium antes de llegarle al plugin.

### Escribir en una carpeta del proyecto
**Propuesta del 2026-12-23, espera Q-552 (T-300); todavía no existe.** Una forma intermedia: el plugin sigue encerrado en su proyecto y además guarda cambios en la carpeta que diga su ficha. Ejemplo: mueves un nodo de una pizarra, el plugin lo guarda en `docs/pizarra/` y la IA lo lee de ahí.

| | Qué pasa |
|---|---|
| **Dónde escribe** | Solo en las carpetas que nombra su ficha (hasta 5). Nunca en el proyecto entero |
| **Qué escribe** | Archivos de datos y texto: `.json`, `.md`, `.txt` y `.csv`. Ningún programa ni código |
| **Qué no toca nunca** | Tus respuestas, los comentarios, las ideas, el estado, las decisiones y lo demás que Iridium lee; las instrucciones de la IA; los plugins; git |
| **Cuándo** | Mientras lo usas, sin preguntarte en cada cambio. No borra archivos ni les cambia el nombre |
| **Si la IA cambió el mismo archivo** | No lo pisa: el plugin se entera, vuelve a leerlo y te muestra lo nuevo |
| **Dónde lo ves** | En Ajustes › Este proyecto › Plugins, una línea «Escribe: en `docs/pizarra`» |
| **Cómo se deshace** | Lo que ya estaba en un commit vuelve desde git; lo que cambiaste después del último commit, no |

**El riesgo:** la IA lee lo que el plugin guarda. Un plugin con errores puede dejar mal los datos de esa carpeta, pero no escribe código ni toca lo que Iridium usa.

## Funcionalidades
### Must (MVP del módulo)
- **Encontrar** los plugins de un proyecto al entrar y cuando cambian, sin reiniciar.
- **Ajustes del proyecto › Plugins:** cada plugin con su estado (prendido, apagado, falló, pide otra versión), **Prender** (con lo que agrega y lo que puede tocar a la vista) y **Apagar**.
- **Mostrar:** el panel del plugin como sección propia en la barra del proyecto, dibujado con las piezas de Iridium (textos, listas, números, tarjetas, estados).
- **Hacer:** botones en su panel que corren un comando del proyecto en la consola de adentro, o abren un archivo, una carpeta o una dirección; y acciones en las filas de sus listas que le llegan a su código.
- **Acceso completo:** el código corre comandos y lee y escribe fuera del proyecto, si su ficha lo pide (D-262).
- **En carpetas simples:** con su bloque Plugins en los Ajustes de la carpeta (D-262).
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
- **Plugins para todos los proyectos a la vez** — lo que sirve a todos va a Iridium, no a un plugin.

## Fuera de alcance
- Escribir plugins a mano: los escribe la IA; vos los pedís, los prendés y los usás.
- Los complementos de Claude (Ajustes › Capacidades): son otra cosa y siguen igual.

## Impacto en el perfil
Sigue **P2 (personal conectado)**: los plugins son solo los que la IA escribe en tus proyectos y cada uno dice qué puede tocar. Uno con acceso completo puede lo mismo que la IA en tu PC (riesgo aceptado, D-262); lo que llega por git desde otra PC no corre sin tu «Prender». Si algún día se instalan plugins de otros, se vuelve a medir el perfil.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Plugin | Algo que un proyecto suma a Iridium solo para él: un panel, botones y avisos. No es un complemento (los de Claude, en Ajustes › Capacidades) |
| Prender / Apagar un plugin | Dejarlo correr en esta PC, o frenarlo y sacarlo de la vista sin borrarlo |
| Contrato de plugins | Lo que Iridium le deja hacer a un plugin, con su número de versión |
| Acceso completo | Un plugin cuyo código corre comandos y lee y escribe en toda la PC, como la IA; lo dice su ficha |

## Preguntas abiertas para investigar
Respondidas en `investigacion.md` (D-256) y en el diseño técnico (D-257, D-262).
