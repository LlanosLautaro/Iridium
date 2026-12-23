# El tipo de proyecto sin hitos

**Fecha:** 2026-12-22
> Propuesta de T-278 (la nota con el informe, en `ideas/T-278.md`). Base: `propuesta.md`, `definicion.md` y `ux.md` del frente. Nada se construye hasta que se elijan el nombre y lo que se ve.

## Para qué
Hay proyectos que no terminan en una app: el mantenimiento de una PC, una carpeta de configuración, un registro personal. Se trabajan por tareas sueltas, y cada una se cierra sola. Hoy el framework les pide un hito que nunca avanza («0 — … — en curso»), un perfil vacío y novedades que no les tocan.

No es una **carpeta simple**: esa se conversa y no guarda nada. Este tipo conserva las preguntas, el trabajo, las decisiones y el avance solo; lo que pierde son los hitos.

## Qué queda y qué se va
| Queda | Se va |
|---|---|
| Las preguntas y sus respuestas (la Bandeja) | El hito actual, la tabla de hitos y su ruta |
| `trabajo.md`, con su tamaño y `sola` para el avance solo | El perfil (`perfil-proyecto.md`); las reglas propias van en `AGENTS.md` |
| `decisiones.md`, `scripts.md`, los plugins, la ficha y el control | Las maquetas obligatorias, el portón y «no escribir código antes del hito 7» |
| `estado.md` con En qué estamos ahora, Preguntas abiertas y Próximo paso | Las novedades del framework que son de hitos |
| El cierre de cada sesión (el commit, si la carpeta usa git) | El evaluador aparte, salvo para algo con pantalla, como un plugin |

Los frentes siguen siendo posibles, no obligatorios: si el proyecto abre uno, se ve como hoy.

## El nombre
Se lee en tres lugares: Nuevo proyecto, el menú de la tarjeta y la tarjeta, después del estado («en uso · espacio»).

| Opción | En la tarjeta | A favor | En contra |
|---|---|---|---|
| **Espacio** (recomendada) | «en uso · espacio» | sirve para cualquiera de estos proyectos | solo no dice mucho: lo aclara su línea en Nuevo proyecto |
| **Mantenimiento** | «en uso · mantenimiento» | se entiende sin explicación | no le queda a un registro o a una carpeta personal; es el más largo |
| **Tareas** | «en uso · tareas» | dice cómo se trabaja | se confunde con las preguntas de tipo «tarea» de la Bandeja |

La línea que lo explica en Nuevo proyecto: «Trabajos sueltos sobre algo tuyo, sin una app que terminar.»

## Lo que se ve
Las tres quitan los hitos de todos lados: la tarjeta, la barra de abajo y la sección Frentes. Cambia qué ponen en su lugar. Las tarjetas juntas, en `diseno/pantallas/sin-hitos-tarjeta.html`.

| Opción | La sección Frentes | La tarjeta | A favor | En contra |
|---|---|---|---|---|
| **A · Por hacer** (recomendada; `diseno/pantallas/sin-hitos-a.html`) | pasa a llamarse Trabajo: lo que te espera, lo de ahora, lo que falta y lo último hecho | «3 por hacer» | contesta qué sigue, que es para lo que se abre esta sección | de lo hecho se ve el título y el día; el resultado, al abrirlo |
| **B · El registro** (`diseno/pantallas/sin-hitos-b.html`) | pasa a llamarse Trabajo: lo hecho por mes, con su resultado; lo que falta, en un botón | «Último: Limpiar el disco · 12 dic» | sirve para recordar qué se hizo y cuándo | lo que falta queda a un clic, y depende de que cada cierre anote bien su resultado |
| **C · Frentes sin los hitos** (`diseno/pantallas/sin-hitos-c.html`) | la de hoy, sin los hitos | nada nuevo | es lo más corto de construir | lo ya hecho no se ve, y una columna de «Por empezar» no distingue lo que está en curso |

La tarjeta no muestra el Próximo paso en ninguna: lo sacaste en R-83 y R-84.

## Lo que propone la IA, sin preguntarlo aparte
- **Cambiar de tipo no borra nada:** los documentos de los hitos quedan en su carpeta y la tarjeta y Frentes dejan de mostrarlos. Al volver a otro tipo, reaparecen.
- **Las novedades dicen a qué tipos les tocan**, y la tarjeta no cuenta las que no son del suyo. Eso también les ahorra sesiones a las herramientas y a los juegos.
- **Los proyectos que ya existen** no cambian solos: el tipo se elige en el menú de la tarjeta, y el aviso ofrece pedirle a la IA que pase los documentos al formato nuevo.

## Lo que sigue
Con las dos respuestas se construye en un solo cambio (D-086): el framework y sus plantillas, lo que lee Iridium, el control y las pruebas.
