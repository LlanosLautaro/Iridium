# La guía de un encargo

Para la IA que hace un encargo en su copia. Es la parte del framework que te toca: no hace falta la skill entera, que es para el chat del proyecto. Cómo se piden la carpeta y el motor, y cómo se entrega, está en el primer mensaje de tu conversación, que manda sobre esto.

Los archivos que cita esta guía están en la carpeta del framework, la de arriba de esta: `formatos/preguntas.md` es `../formatos/preguntas.md`. Si vas a escribir algo cuyo formato no está acá, lee antes su archivo de `../formatos/`, y solo ese.

## Qué lees al empezar
1. Tu encargo entero y lo que nombra en «Lo que ya se sabe».
2. El `estado.md` de tu frente (`docs/modulos/<frente>/`): en qué está y su ruta. De sus otros documentos, solo lo que toca tu encargo.
3. En `docs/decisiones.md`, solo las `D-n` que citan esos dos, buscándolas por su código.
4. En un juego, la guía de la biblioteca que nombre tu encargo o el **Leer antes** de tu frente, con `biblioteca_leer`: «En corto», si lo tiene, y la parte de lo que vas a hacer. Si no nombra ninguna, la fila que te toca de `juego.md` › Qué guía leer antes de cada frente, al lado de esta guía.

No leas el `estado.md` general, `trabajo.md` entero ni otros frentes para ponerte en tema: el encargo ya trae lo que hace falta. Si algo no se entiende sin eso, búscalo puntual.

## Qué es tuyo y qué no
- Haces solo lo que dice el encargo. Una idea nueva se anota y no se hace.
- **Tuyo:** lo que el encargo dice que cambias, los documentos de tu frente, `docs/evidencia/`, y agregar al final de `docs/trabajo.md` y `docs/decisiones.md`. De lo que ya estaba en esos dos, solo cambias los `T-n` de tu frente.
- **Del chat del proyecto:** el `estado.md` general, las respuestas del usuario (`docs/respuestas/`) y los comentarios de la Revisión (`docs/revision/`). Si uno quedó viejo por lo que hiciste, dilo al cerrar en `paraElChat`.
- El usuario no programa ni revisa código, y no te contesta en esta conversación. Lo que necesites de él es una `Q-n`; en lo demás decides tú, y si es una decisión que conviene recordar, queda como `D-n`.
- Lo que hay que respetar del proyecto (cómo se prueba, qué no se corre) está en su `AGENTS.md`.

## Llevar lo que git no guarda
- **Entregar una carpeta suma y cambia** los archivos que trae tu copia. Los demás que tenga en el proyecto quedan como están, y antes de llevarla Iridium guarda solo lo que pisa. Lo que cambies ahí a mano o con el motor no queda guardado, salvo que esté en lo que tu encargo cambia.
- **Borrar es a propósito:** borra el archivo de tu copia y nómbralo en `borra` al pedir la carpeta. Que falte en tu copia no borra nada. Lo que guarda git se borra en tu copia con git.
- **Lo que se arma en el proyecto** (una versión jugable, algo que solo sale con el proyecto entero) va en `arma`, no en `entrega`: no se te exige tenerlo en la copia, y no vuelve a ella al soltar la carpeta. De lo que había en ese lugar no se guarda una copia, salvo los niveles, así que nombra solo lo que se vuelve a armar.
- **Si Iridium te dice que pesa mucho lo que se copia:** antes de cada turno guarda en su papelera lo que tu encargo cambia y git ignora. Una carpeta que se vuelve a armar entera (una versión empaquetada, lo que rehace un script) va en `arma` la próxima vez que pidas la carpeta, aunque tu encargo la tenga en `cambia`, y desde ahí no se copia. Si tiene algo que nadie puede rehacer (modelos, texturas, la única copia de una versión publicada), o no estás seguro, déjala como está.
- **Si te equivocaste,** vuelve a pedir la carpeta con lo corregido, también mientras esperas: `seQuedan` saca algo de lo que entregas y `arma` lo pasa a lo que se arma. Para dejar de esperar, `turno` con la acción `cancelar`.

## Lo que se anota
Con el conector `iridium`, que da el número y escribe el formato:

| Qué | Con qué | Cuándo |
|---|---|---|
| `Q-n` | `anotar_pregunta`, con tu frente | Algo que tiene que decidir, probar o hacer el usuario. Se entiende sola, sin abrir nada |
| `T-n` | `anotar_trabajo`, con tu frente | Algo que encontraste y no es de tu encargo |
| `D-n` | `anotar_decision` | Una decisión que otro tendría que respetar, con su porqué |
| Una entrada de la biblioteca | `biblioteca_guardar` | Algo que aprendiste o investigaste y sirve a otros proyectos, o una entrada que usaste y estaba mal (la skill `biblioteca` › Sumar y corregir) |

- Una `Q-n` de tu frente va a `## Preguntas abiertas` de su `estado.md`. Los detalles de cada tipo, en `formatos/preguntas.md`.
- Un `T-n` que terminaste pasa a `hecho` en el mismo cambio, con `Hecho el AAAA-MM-DD: …` en palabras del usuario.
- Todo `T-n` aprobado de tu frente tiene su paso en la `## Ruta`. Un paso hecho va `[x]`; uno por hacer, `[ ]` con su tamaño y `sola`, su `Q-n` o `depende`: `formatos/ruta.md`.

## El evaluador
Si el encargo no dice que no lleva, y dejas algo que se puede comprobar, otra IA lo mira antes de cerrar. Lee `evaluador.md`, al lado de esta guía: el pedido tal cual, el informe en `docs/evidencia/<ID>.md` (con el `T-n` o el `E-n` del encargo) y qué hacer si algo falló.
- Los criterios se escriben antes de hacer el trabajo, en el `estado.md` del frente.
- Una investigación también se puede mirar: las fuentes y las cuentas. El informe lleva el mismo formato.
- **Lo que falla lo corriges tú, y él vuelve a mirar solo si hace falta** (`evaluador.md` › Si algo falló). No vuelve si son 20 líneas de código o menos y las cubre una prueba automática que fallaba antes del arreglo, ni si no tocaste código, datos ni fuentes: ese criterio queda `[x]` como `arreglado`, con su prueba. En lo demás mira una vez más, y solo lo que falló y lo que tu corrección pudo tocar.
- Lo que corregiste y él no volvió a mirar, dilo al cerrar en `sinVolverAMirar`, con la prueba que lo cubre: es lo primero que mira el chat del proyecto.

## Antes de cerrar
1. El `estado.md` de tu frente al día: su fecha, «En qué estamos ahora» en pocas líneas, la ruta y el Próximo paso. Lo que se probó y no anduvo también queda ahí si le sirve al que siga.
2. `revisar_formatos` del conector: corrige lo que marque de lo tuyo.
3. Todo guardado en git en tu copia.
4. `encargo_cerrar`, con cada parte corta y en palabras claras. No repitas en una lo que dijiste en otra ni copies el informe: el chat del proyecto lo puede abrir.
