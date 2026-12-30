# La ficha de un proyecto

El formato de `.proyecto.json` está en `formatos/ficha.md`. Acá, cómo se llena y cómo se repasa. El ícono, en `iconos.md`.

## Los campos

| Campo | Regla |
|---|---|
| `descripcion` | Qué hace el proyecto y para qué, en una o dos frases y hasta **180 caracteres** (Iridium no acepta más). No cómo está hecho, sin repetir el nombre al principio. |
| `etiquetas` | Hasta 4, en minúscula y singular, hasta 24 caracteres cada una. Ver «Etiquetas». |
| `estado` | Ver «El estado». |
| `tipo` | Ver «El tipo». Sin el campo, app. |
| `archivado` | `true` la saca de la grilla a «Archivados». No cambia el estado ni toca la carpeta. |
| `archivadoEl` | Opcional: el día (`AAAA-MM-DD`) en que se archivó desde Iridium; la tarjeta dice «archivado el 12 oct». Lo escribe y lo saca Iridium; si falta o no es una fecha, dice «archivado». |
| `demo` | Solo en el proyecto de la demo de Iridium: `true`. Lo escribe Iridium al crearlo con la demo y la tarjeta lleva la pastilla «demo»; no lo escribas ni lo saques. |
| `reemplazadoPor` | Solo con `en-rescate`: la carpeta del proyecto que lo reemplaza, que tiene que existir. Con cualquier otro estado, `null`. |

Al editar, cambiá solo lo necesario: conservá los campos que no conozcas y el orden. JSON válido, con 2 espacios de sangría, UTF-8 sin BOM; después de escribirlo, comprobá que se lee.

## El estado

| Estado | Quiere decir |
|---|---|
| `idea` | anotado; todavía no arrancó (hitos 0 y 1) |
| `en-desarrollo` | se está construyendo (hitos 2 a 9) |
| `en-uso` | se usa de verdad (lanzado, o en operación) y se mantiene cuando hace falta |
| `pausado` | se dejó por un tiempo, con intención de retomarlo |
| `descontinuado` | abandonado; no se retoma ni le sirve a otro |
| `en-rescate` | abandonado, pero tiene algo útil para el proyecto que lo reemplaza (`reemplazadoPor`) |
| `para-eliminar` | ya no aporta nada (o ya se rescató lo útil) |

- Un juego no tiene hitos: pasa a `en-desarrollo` al abrir su primer frente; cuándo está `en-uso` lo dice el usuario.
- Un espacio no tiene hitos: nace `en-uso` y así queda; lo demás lo decide el usuario.
- `idea`, `en-desarrollo` y `en-uso` siguen al hito: al pasar un portón, si no corresponde, cambialo y decilo en una línea.
- `pausado`, `descontinuado`, `en-rescate`, `para-eliminar` y `archivado` **los decide el usuario** (desde el menú de la tarjeta o con una `Q-n`). Podés sugerirlos, por ejemplo si un proyecto lleva meses quieto; nunca los aplicás solo.
- Una carpeta simple (sin `docs/estado.md`) también lleva ficha; su estado sale de cómo se usa.

## El tipo

| Tipo | En la ficha | Qué es |
|---|---|---|
| App | sin el campo | algo que se usa y llega a otros, aunque sean pocos |
| Herramienta personal | `"tipo": "herramienta"` | la usa solo el usuario, para una tarea suya (un programa, un bot, una página local, una extensión) |
| Juego | `"tipo": "juego"` | mapa, historia, arte y sonido, por frentes que avanzan a la vez; no tiene hitos (`referencias/juego.md`) |
| Espacio | `"tipo": "espacio"` | trabajos sueltos sobre algo del usuario (su PC, una configuración, un registro), sin una app que terminar; no tiene hitos (`referencias/espacio.md`) |

- Lo elige el usuario al crear el proyecto y lo cambia desde el menú de la tarjeta. Vos lo escribís solo si te lo pide o si responde la `Q-n` que lo propone; una app no escribe `"tipo": "app"`, saca el campo.
- Un script de una tarde no es una herramienta: es una carpeta simple, sin framework.
- Lo que cambia en los hitos: `referencias/app.md` › El tipo del proyecto.

## Etiquetas

- Dicen **tecnología o plataforma** (`electron`, `python`, `web`) o **familia** (los proyectos de una misma familia comparten su etiqueta).
- De 1 a 4, salvo que todavía no haya qué decir: un juego que no eligió motor lleva solo lo que ya se sabe (la plataforma, `windows`; su familia) o, si no hay nada, `[]`. El motor (`godot`) se suma al elegirlo. No lleva `juego`: ya lo dice el `tipo`.
- Antes de inventar una, mirá las fichas de las otras carpetas de la grilla (solo leerlas): mismo concepto, misma palabra (no `react` en una y `reactjs` en otra).
- Con tildes si las lleva (`extensión`). Nada de estados ni prioridades: para eso está `estado`.

## Cuándo se toca

- **Proyecto nuevo:** la ficha la crea Iridium en `idea`; en la primera conversación completás la descripción, las etiquetas y el ícono.
- **Al cerrar un hito:** ¿el estado sigue al hito? ¿La descripción sigue siendo cierta (sobre todo al cerrar el 1 y el 2)? ¿Hay tecnologías nuevas que merezcan etiqueta (al cerrar el 5)? Lo que cambie el sentido, proponelo; lo mecánico, aplicalo y avisalo.

## Repaso de todos los proyectos

Cuando el usuario lo pida (desde el chat general):
1. Recorré las carpetas de la grilla (las que no empiezan con `.`): su ficha, su `docs/estado.md` si tiene, y la fecha del último cambio (sin `.git`, `node_modules` ni lo armado).
2. Buscá: sin ficha o con el JSON roto; sin ícono o con uno fuera del estilo; un estado que no sigue al hito o a la actividad (`en-desarrollo` sin cambios hace meses); `reemplazadoPor` a una carpeta que no existe o sin `en-rescate`; una descripción larga o vieja; etiquetas repetidas con otro nombre.
3. Mostralo en una tabla corta (proyecto · estado · problema · propuesta), separando lo que corregís vos (formato, rutas, etiquetas equivalentes, el estado que sigue al hito) de lo que decide el usuario (pausar, descontinuar, rescatar, archivar, eliminar).
4. Aplicá lo aprobado. En un repaso no se tocan el código ni los `docs/` de los proyectos; nunca se mueve ni se borra una carpeta.
