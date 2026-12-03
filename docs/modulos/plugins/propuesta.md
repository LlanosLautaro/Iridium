# Propuesta del módulo: Plugins

**Fecha:** 2026-12-03
**Tipo:** sección (el sistema de plugins de cada proyecto)

## Qué problema resuelve
Todo lo que muestra Iridium es igual para todos los proyectos: el Mapa, la Bandeja, la conversación. Pero cada proyecto tiene lo suyo: una página web que conviene ver corriendo, una app de celular con su último armado, un script que se corre a mano, una regla que la IA no debe saltarse en ese proyecto. Hoy eso se resuelve pidiéndoselo a la IA cada vez, o sumándolo a Iridium para todos aunque sirva en uno solo.

Un **plugin** sería una pieza chica que un proyecto prende y que agrega algo **solo en ese proyecto**: algo para ver, un botón, un aviso, una regla. Lo pidió el usuario en T-95, mirando los mods de Claude.

## Qué hacen los mods de Claude
Fuente: la guía para escribir mods que trae Claude Code 2.1.332 (la skill `plugin-authoring`, diciembre de 2026) y `01-exploracion.md`. Los mods son plugins de Claude Code que cambian su interfaz o su manera de trabajar; andan en la terminal, en la app de escritorio, en VS Code y en el celular, y cada uno los dibuja a su manera.

| Qué agrega un mod | Ejemplo | Dónde se ve |
|---|---|---|
| Un **panel** al lado del chat que se mantiene al día | El estado del proyecto, una lista de tareas, un gráfico que se actualiza | A la derecha de la conversación |
| Una **banda** arriba del cuadro de escribir | «3 preguntas sin responder», el modo en que está trabajando | Sobre el cuadro de escribir |
| Algo **debajo de un paso** de la IA | Una tarjeta con el resultado de las pruebas bajo el comando que las corrió | En la conversación, bajo ese paso |
| Una fila en el **menú del clic derecho** | «Mandar esto a…» | App de escritorio |
| La **línea de estado**, un **aviso** que aparece y se va, un **sonido** | «Armando… 40 %», «Listo» | Abajo, o como aviso |
| Un **tema** | Colores, fondo, sonidos propios | Toda la ventana |
| **Comandos** con «/» | `/publicar`, `/resumen` | En la lista de «/» |
| **Vigilar a la IA**: frenar, cambiar o anotar un comando antes de que corra | «En este proyecto, nunca borrar la carpeta de fotos» | Invisible; avisa si frena algo |
| Cambiar el **mensaje** del usuario o las **instrucciones** de la IA | Sumarle a cada mensaje la fecha o una regla del proyecto | Invisible |
| **Herramientas nuevas** para la IA, tareas cada tanto, leer archivos, correr programas | Una herramienta «consultar la base de datos»; revisar algo cada 10 minutos | Invisible, o en un panel |

**Cómo funcionan:**
- Un mod es una carpeta con tres archivos. Se instala desde un repositorio de GitHub (con una línea) o desde una carpeta de la PC; al guardar un cambio, se recarga solo.
- Si una parte del mod falla, Claude Code la salta y la conversación sigue; las partes que **frenan** algo (una guardia) se pueden escribir para que, si fallan, frenen en vez de dejar pasar.
- Guardan datos de la conversación y datos que duran entre conversaciones.
- Son nuevos y la manera de escribirlos **cambia entre versiones** de Claude Code (la guía lo dice: «acceso anticipado»).

**Lo que importa para Iridium:**
- Los paneles, bandas y tarjetas de un mod los dibuja la interfaz de Claude Code. Iridium habla con Claude por su motor (el SDK) y dibuja su propia conversación, así que **lo que se ve de un mod no aparecería en Iridium**; lo invisible (vigilar a la IA, comandos, instrucciones) probablemente sí, porque Iridium ya le pasa complementos a sus sesiones. Se confirma en la investigación.
- Son de Claude: con Codex (frente OpenAI) no andan.
- Ojo con el nombre: en Iridium, **complemento** ya es un plugin de Claude (el glosario, Ajustes › Capacidades). Los plugins de este frente son otra cosa: los de cada proyecto, dentro de Iridium.

## Qué podría hacer un plugin en un proyecto
Cinco cosas, de la más simple a la más delicada:

1. **Mostrar** algo del proyecto en Iridium: un panel en la vista del proyecto, una tarjeta en «Ahora», una banda arriba del chat, una marca en la tarjeta del proyecto en Proyectos.
2. **Hacer** algo con un botón o un comando: correr, armar, publicar, abrir.
3. **Avisar** cuando pasa algo: la IA terminó un paso, falló un armado, hay una versión nueva.
4. **Darle contexto a la IA**: sumarle una regla o una herramienta solo en ese proyecto.
5. **Vigilar a la IA**: frenar o pedir permiso antes de un comando que en ese proyecto es peligroso.

Ejemplos, por tipo de proyecto:

| Proyecto | Plugin | Qué hace (de la lista) |
|---|---|---|
| Una página web | «Vista en vivo»: un panel con la página corriendo y un botón «Abrir en el navegador» | 1, 2 |
| Una app de celular | «Último armado»: tarjeta con la versión, el código QR para instalarla y «Mandar al celular» | 1, 2, 3 |
| Un juego | «Jugar»: botón que abre la última versión y una captura del último armado | 1, 2 |
| Un script o una herramienta | «Correr»: botón con la salida en un panel, y la última corrida en la tarjeta | 1, 2 |
| Algo publicado que usan otros | «Sin pruebas no se publica»: la IA no puede publicar si las pruebas no pasan | 5 |
| Un proyecto con datos delicados | «Carpeta protegida»: la IA no borra ni mueve nada de `datos/` | 5 |
| Cualquiera | «Enlaces»: el repositorio, el sitio y el tablero en una fila del proyecto | 1 |
| Cualquiera | «Uso del mes»: cuánto gastó la IA en este proyecto | 1 |
| Cualquiera con una API | «Consultar»: una herramienta para que la IA pregunte a la API del proyecto sin que se la expliques | 4 |

## Por qué es un módulo y no una funcionalidad
- [x] Dominio propio que requiere investigación: cómo cargar código que no es de Iridium sin que lo rompa, y qué se aprovecha de los mods de Claude.
- [x] Flujos de UX propios: prender y apagar un plugin, dónde se ve cada uno, qué pasa cuando falla.
- [x] Ritmo de avance propio: el sistema primero, después cada plugin.
- [x] Se activa, instala o distribuye por separado: cada plugin se prende por proyecto.

## Alternativas
- **Sumar cada cosa a Iridium para todos** (la vista en vivo, el último armado): sirve cuando muchos proyectos lo necesitan, pero llena Iridium de cosas que la mayoría no usa.
- **Pedírselo a la IA cada vez** (lo de hoy): no queda a la vista ni se repite solo.
- **Usar los mods de Claude tal cual**: casi sin trabajo para lo invisible (reglas, comandos), pero lo que se ve no aparece en Iridium, no anda con Codex y cambia con cada versión de Claude Code.
- **Plugins propios de Iridium**: se ven donde Iridium decida, andan con Claude y con Codex, y el contrato lo controla Iridium; es más trabajo y hay que diseñarlo bien de entrada.

**Recomendación:** plugins propios de Iridium que empiecen por **mostrar, hacer y avisar** (1 a 3), escritos por la IA para tus proyectos (no de terceros: así el riesgo queda bajo). Darle contexto a la IA y vigilarla (4 y 5) vienen después: ya hay una forma de hacerlo hoy (las reglas del `CLAUDE.md` de cada proyecto y los permisos de Claude), y hacerlo bien con Codex pide pasar por el motor. Lo eligís en Q-373.

## Riesgos
- **Código que corre dentro de Iridium:** un plugin con errores no debe tumbar la app ni ver otros proyectos. Si los plugins son solo los que escribe la IA para vos, alcanza con aislarlos y apagarlos si fallan; si algún día se instalan de otros, el proyecto pasa a P2 y hacen falta permisos explícitos.
- **El contrato cambia:** cada plugin depende de lo que Iridium le deja hacer. Va con número de versión desde el primero, para que un cambio no los rompa en silencio.

## Decisión
Pendiente: qué puede hacer un plugin y dónde se ve (Q-373).
