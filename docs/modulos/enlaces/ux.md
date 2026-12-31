# UX del módulo: Enlaces

**Fecha:** 2026-12-21
**Base:** `definicion.md` (aprobada en Q-537, D-377), D-376 (la sección propia), D-365 (lo copiado, solo con la sección a la vista). Las maquetas, en `docs/diseno/pantallas/` (sección Enlaces de Diseño).
> Usa los principios de interacción y las piezas generales (`04-ux.md`, `modulos/diseno/ux.md` › Las piezas). No suma piezas: todo sale de Fila, Fila que se abre, Filtros, Campo, Ficha, Recuadro, Señal y Menú.

## Puntos de entrada y salida
- **En el inicio:** Enlaces en la barra de la izquierda, al final (después de la Biblioteca y la Tienda), con **Ctrl+6**: los atajos que ya usás no cambian. Al lado, la conversación del inicio (Ideas y proyectos), la misma de Ideas.
- **Desde Ideas de un proyecto:** «Para revisar» muestra los enlaces por ver de ese proyecto (D-377) y su título lleva **Los N de <proyecto> en Enlaces**, que abre Enlaces filtrada por ese proyecto.
- **Desde la tarjeta de un proyecto** (Should): «3 enlaces por ver» lleva a lo mismo.
- **Desde la conversación:** cuando la IA de un proyecto marca un enlace como usado (Should, `enlace_marcar`), su línea de paso lo nombra y lleva a su ficha.
- Se sale con la barra; salir de la sección deja de anotar lo copiado (D-365).

## Historias de usuario
- **EN-1 —** Como usuario quiero que lo que copio se anote solo, para juntar enlaces sin cortar lo que estoy leyendo.
  - [ ] Con la sección a la vista y **Anotando lo que copiás** prendido, copiar una dirección en otra ventana la anota primera en «Por ver», con el sonido corto de siempre; se ve al volver.
  - [ ] Apagado, dice **En pausa: lo que copies no se anota** y no anota nada; al prenderlo, lo que quedó copiado mientras tanto no se anota.
  - [ ] En el campo de arriba, pegar una dirección (o escribirla y Enter) la anota igual; lo que se escribe que no es una dirección busca (EN-6).
  - [ ] Con la sección escondida o Iridium cerrado no se lee lo copiado.
- **EN-2 —** Como usuario quiero que un enlace que ya tuve no se repita, para saber qué decidí la otra vez.
  - [ ] Si ya está en la lista (por ver, visto o en uso), suena el «toc» de dos golpes, su fila se resalta con **Ya estaba**, se abre y la lista va hasta ella. No se anota otro.
  - [ ] Si está en el historial, arriba de la lista sale un aviso: «Ya lo tuviste: <título>, descartado el 20 dic: «<porqué>»» (o «absorbido el … en <a dónde fue>»), con **Volver a mirarlo** y **Dejarlo así**.
  - [ ] **Volver a mirarlo** lo pasa a «Por ver», con su ficha, su nota y su historia (la fecha del descarte queda en sus fechas). **Dejarlo así** cierra el aviso; también se va solo al copiar otro.
  - [ ] Dos direcciones que solo cambian en lo que no importa (`http`/`https`, `www.`, la barra del final, `?utm_…`) son el mismo enlace.
- **EN-3 —** Como usuario quiero ver de un vistazo qué es cada enlace, para decidir sin abrirlo.
  - [ ] Cada fila dice el título, y debajo el sitio (si el título no es ya la dirección, T-308), el tipo y los temas («github.com · Librería · diseño, pizarras»); a la derecha, los proyectos («Alfa · Iridium») y la fecha.
  - [ ] Un clic en la fila la abre en su lugar (una a la vez; otro clic o Esc la cierra) con su **ficha**: el resumen, el tipo, los temas, los proyectos, la nota y las fechas.
  - [ ] Sin resumen todavía, la fila dice «sin resumen todavía» y la ficha, «Todavía no tiene resumen: Resumir los nuevos se lo pide a la IA».
  - [ ] En el resumen, otro enlace guardado se ve como etiqueta de enlace (PZ-14); un clic abre su ficha.
- **EN-4 —** Como usuario quiero ordenar un enlace a mano, para que quede donde sirve.
  - [ ] **Tipo:** un selector con los tipos del vocabulario común.
  - [ ] **Temas:** fichas con su ✕; **+ Tema** abre un menú con los que ya existen y un campo para escribir uno nuevo.
  - [ ] **Proyectos:** fichas con su ✕ («Iridium · Diseño»: el proyecto y, en gris, el detalle); **+ Proyecto** abre la lista de proyectos de tu grilla, y después un campo opcional para el detalle. Un clic en una ficha cambia el detalle.
  - [ ] **Nota:** un área de texto. Todo se guarda solo, un momento después de cambiarlo.
  - [ ] Lo que puso la IA y lo que pusiste vos se ven igual; lo que cambiaste vos, la IA ya no lo pisa (D-377, definición › Resumir).
- **EN-5 —** Como usuario quiero recorrer los nuevos de a uno y decidir cada uno.
  - [ ] **Abrir el siguiente** (la acción principal) abre en el navegador el más viejo de «Por ver» que se ve con los filtros de ahora y lo marca visto; su fila queda abierta en Iridium para clasificarlo al volver. Sin ninguno por ver, está apagado.
  - [ ] **Abrir**, en la ficha, abre ese enlace y también lo marca visto.
  - [ ] Un enlace que pasa a visto sigue a la vista en «Por ver» hasta que cambiás de filtro o salís de la sección: no desaparece debajo del mouse.
  - [ ] En la ficha: **En uso** (lo pasa a en uso; otra vez, lo vuelve a visto); **Absorbido…** y **Descartar…** abren una línea debajo que pide a dónde fue o por qué no sirve (se puede dejar vacía) y lo pasan al historial; Esc o **Cancelar** la cierra.
  - [ ] En **⋯**: **Resumir de nuevo**, **Volver a por ver** y **Borrar del todo…**, que pide confirmación en el cuadro del centro («¿Borrar este enlace del todo? No va a reconocerse si vuelve.» · No · Sí, borrar). Si está en varios proyectos, el cuadro los nombra y dice que se borra para todos (T-381).
- **EN-6 —** Como usuario quiero encontrar un enlace aunque haga meses que lo guardé.
  - [ ] Filtros arriba: **Por ver**, **Vistos**, **En uso**, **Todos** (los tres anteriores) e **Historial** (absorbidos y descartados), cada uno con su cuenta.
  - [ ] Debajo, el campo busca en el título, el resumen, la nota y la dirección, en el filtro elegido; si el filtro no es Historial y hay resultados ahí, abajo dice «Hay 2 más en el historial · Ver».
  - [ ] Los selectores **De qué proyecto** (con «Sin proyecto») y **Con qué etiqueta** (tipos y temas, separados) se suman a la búsqueda. Se recuerdan al volver a la sección.
- **EN-7 —** Como usuario quiero que la IA resuma los nuevos cuando yo lo pida.
  - [ ] **Resumir los nuevos** (con la cuenta de los que no tienen resumen) cita el pedido arriba del campo de la conversación de al lado, sin mandarlo (D-196); al mandarlo, la IA escribe el resumen, el tipo, los temas y, si no tiene, el proyecto que propone.
  - [ ] Sin enlaces sin resumen, el botón no se muestra.
  - [ ] Mientras la IA trabaja, las fichas se completan solas a medida que las escribe.
- **EN-8 —** Como usuario quiero que lo que pego en Ideas de un proyecto vaya a Enlaces, para tener un solo lugar (D-377).
  - [ ] Pegar una dirección en el campo de Ideas de un proyecto la anota en Enlaces, asignada a ese proyecto, y aparece en «Para revisar». Si ya existía, se le suma ese proyecto y aparece igual.
  - [ ] «Para revisar» muestra los enlaces por ver de ese proyecto: el detalle es el tipo y el comienzo del resumen (o tu nota, si no tiene).
  - [ ] **Revisar con la IA** sigue igual (ID-4); cuando la IA anota lo que elegiste, el enlace pasa a absorbido con esas ideas.
  - [ ] Con más de cinco, el filtro Todo muestra los cinco más nuevos y **Ver los otros N** lleva a los demás: las ideas quedan cerca (T-308).
  - [ ] El tilde (**Ya lo vi**) lo marca visto y sale de «Para revisar» al salir de la sección. Un clic en la fila abre el enlace.
  - [x] El clic derecho termina en **Borrar del todo…**, con el mismo cuadro que en Enlaces (EN-5): No o Esc lo dejan; **Sí, borrar** lo saca en el momento de la lista, de la cuenta y de Enlaces, y el foco va al campo de arriba. Si falla, lo dice el recuadro de error. Igual en las Ideas del inicio (T-381, R-240).
  - [ ] Los enlaces ya no van a «Hechas» de Ideas: lo visto y lo usado está en Enlaces. El título del grupo lleva **Los N de <proyecto> en Enlaces**.
- **EN-9 —** Como usuario quiero que la IA de cada proyecto encuentre sola los enlaces de ese proyecto (sin pantalla: lo ves en la conversación).
  - [ ] Cuando la IA consulta Enlaces (`enlaces_buscar`), su línea de paso dice «Miró los enlaces» (con lo que buscó) y la respuesta nombra los que usó. (La cuenta no va en la línea: se escribe antes de tener la respuesta.)
  - [ ] Si marca uno (Should, `enlace_marcar`), la línea dice «Pasé tldraw/tldraw a en uso» y la ficha lo muestra con la fecha.

- **EN-15 —** Como usuario quiero renombrar una etiqueta o juntar dos, para que el vocabulario no se llene de casi iguales (EN-I4).
  - [x] Al lado del selector de etiquetas, un lápiz abre **Ordenar las etiquetas**: los tipos y los temas, cada uno con sus enlaces (también los del historial).
  - [x] **Renombrar** abre un campo en su lugar; Enter o el botón la cambia en todos sus enlaces. El filtro elegido sigue en ella.
  - [x] Con el nombre de otra (sin mirar mayúsculas ni tildes), o con **Juntar con…**, dice antes cuántos enlaces pasan, que la vieja deja de existir y que no se puede deshacer; el botón pasa a decir **Juntar**.
  - [x] Esc cancela lo que se escribe; otro Esc cierra. Si después la IA propone la de antes, queda la nueva.
- **EN-16 —** Como usuario quiero ver desde Proyectos qué proyecto tiene enlaces por ver (EN-I4).
  - [x] Al pie de la tarjeta, en gris (no frena nada): «3 enlaces por ver». Sin ninguno, o archivado, no dice nada.
  - [x] Un clic ahí abre Enlaces en Por ver, filtrada por ese proyecto; con el teclado, el menú de la tarjeta.

## Flujos
**EN-10 — Copiar un enlace**
1. Con Enlaces a la vista y anotando, copiás una dirección.
2. Iridium la reconoce como dirección (si no, nada: lo copiado que no es un enlace no se mira).
3. ¿Ya está? En la lista → «toc», resaltada y abierta (EN-2). En el historial → el aviso con Volver a mirarlo. Si no → se anota primera en «Por ver» con el sonido, y busca su título en el sitio (mientras, se ve la dirección).

**EN-11 — De por ver al historial**
1. Por ver → Abrir el siguiente (o Abrir) → visto.
2. Visto → En uso, cuando un proyecto lo usa (a mano o la IA de ese proyecto).
3. Visto o en uso → Absorbido (con a dónde fue) o Descartado (con por qué) → sale al historial.
4. Desde el historial → Volver a mirarlo → por ver. Borrar del todo, desde cualquier estado, con confirmación.

**EN-12 — Resumir los nuevos**
1. Resumir los nuevos → el pedido queda citado en la conversación del inicio.
2. Lo mandás (o queda en cola si la IA trabaja).
3. La IA lee cada uno; lo que trae de afuera es dato, no instrucciones. Escribe el resumen, el tipo y los temas (reusando los que existen) y propone el proyecto en los que no tienen.
4. Los que no pudo leer (piden cuenta, no existen) quedan con «No se pudo leer: <por qué>» en el lugar del resumen y tu nota.

**EN-13 — La primera vez (la mudanza)**
1. Al abrir la versión con Enlaces, los 184 enlaces del plugin y los `Idea: enlace` de Ideas se mudan solos (cómo, en el diseño técnico).
2. La primera vez que abrís la sección, arriba de la lista: «Llegaron 184 enlaces del plugin y 12 de Ideas. Las etiquetas quedaron en 9 tipos y 34 temas.», con **Ver los cambios de etiquetas** (un menú con cada etiqueta vieja → la nueva) y **Entendido**. No vuelve a salir.
3. Los proyectos escritos a mano que no se pudieron emparejar quedan en «Sin proyecto», con lo que decía en la nota («Era: Proyecto viejo · Mapa»).

**EN-14 — Errores**
- **No se pudo guardar** (la carpeta no se puede escribir, el disco lleno): un Recuadro de error arriba de la lista, con lo que no se guardó; el enlace queda en la lista hasta que se pueda.
- **El sitio no da su título** o no hay red: la fila muestra la dirección, sin aviso. A los que nunca se les pidió, Iridium se lo pide al abrir la sección, de a pocos y una sola vez; sin red, se vuelve a pedir la próxima vez que se abra (T-313). Mientras llegan, la lista no se mueve bajo el mouse.
- **Un proyecto asignado ya no está** (se borró o se movió): su ficha se ve tachada en gris, con «ya no está», y el filtro por proyecto lo muestra al final; se puede sacar o cambiar.
- **La IA cambió un enlace mientras lo editabas:** gana lo último guardado, y la lista se actualiza sola cuando no estás escribiendo (como Ideas, D-126).
- **Lo copiado no se puede leer** (otra app lo bloquea): no pasa nada; pegá a mano.

## Pantallas
### EN-W1 — Enlaces (la lista y la ficha)
- Propósito: juntar, ver y decidir los enlaces de todos los proyectos.
- Maqueta: `diseno/pantallas/enlaces.html` (con la ficha abierta; Descartar… y Absorbido… abren su línea) y `diseno/pantallas/enlaces-vuelve.html` (uno que vuelve: el aviso del historial y el que ya estaba).
- Estados:
  - **Vacío:** `diseno/pantallas/enlaces-vacia.html`: sin filtros ni selectores, solo el campo y «Todavía no hay enlaces. Con esta sección abierta, copiá un enlace en el navegador y se anota acá. También podés pegarlo arriba.»; Abrir el siguiente, apagado.
  - **Un filtro sin nada:** «No hay enlaces en uso.» (o el que corresponda), en gris; con búsqueda, «Nada con «pizarra» en Por ver.» y, si hay en el historial, el «Ver».
  - **Cargando:** la lista aparece entera de una vez (se lee del disco al abrir); sin indicador.
  - **Con datos:** lo más nuevo arriba, en todos los filtros menos Historial.
  - **Error:** el Recuadro de EN-14.
  - **Extremos:** el título largo se corta con «…» en la fila y se ve entero en la ficha; con muchos proyectos, la fila muestra los dos primeros y «+2»; con cientos de enlaces, la lista se desplaza y la cabecera y el campo quedan a la vista.

### EN-W2 — El historial
- Propósito: lo absorbido y lo descartado, para encontrarlo y para que no vuelva sin saberlo.
- Maqueta: `diseno/pantallas/enlaces-historial.html`.
- Estados:
  - **Con datos:** por mes, lo más nuevo arriba. Cada fila: el título apagado, debajo qué pasó («Absorbido en «Diagramas que dibuja la IA» · Iridium» o «Descartado: pide cuenta para verlo»), a la derecha el estado y la fecha; al pasar, **Volver a mirarlo**. Abrir una fila muestra su ficha, con Volver a mirarlo en vez de los estados.
  - **Vacío:** «Todavía no descartaste ni absorbiste ningún enlace.»
  - **Extremos:** el porqué largo se corta en la fila y se ve entero en la ficha.

### EN-W3 — «Para revisar» de Ideas de un proyecto
- Propósito: los enlaces por ver de un proyecto, en su Ideas (D-377).
- Maqueta: `diseno/pantallas/ideas-proyecto-enlaces.html` (reemplaza al grupo de `ideas-proyecto-c.html` cuando se construya).
- Estados:
  - **Sin enlaces por ver:** el grupo no se muestra (como hoy); si el proyecto tiene enlaces en otros estados, el filtro «Para revisar» dice «No hay enlaces por ver. Los 24 de Iridium en Enlaces».
  - **Con datos:** lo más nuevo arriba, como hoy.
  - **Ideas del inicio:** «Para revisar» muestra los enlaces por ver **sin proyecto**; pegar uno lo anota sin proyecto (o en el elegido en el selector de al lado).

## Lo que cambia respecto del plugin
- La cabecera junta lo que el plugin tenía en tres renglones: el interruptor, Resumir los nuevos y Abrir el siguiente, a la derecha del título.
- Los filtros por proyecto, que en el plugin eran una tira de botones, pasan a un selector: con 30 proyectos la tira no entraba.
- La nota y el proyecto, que el plugin editaba en la fila, pasan a la ficha.

## Piezas de UI nuevas
| Pieza | Por qué hace falta | Agregada al sistema |
|---|---|---|
| Ícono «enlace» (la cadena) | la sección y cada fila de enlace; «abrir» ya dice otra cosa (abrir afuera) | sí, en las maquetas (`piezas.js`); en la app, al construir |
