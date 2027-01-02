# Las preguntas y las respuestas

## Las preguntas: `Q-n`
Todo lo que esperás del usuario es una `Q-n`: una decisión, una prueba, un material, una tarea a mano. Lo que no es `Q-n`, el usuario no lo ve como algo suyo: nada de secciones «Verificación manual» ni «Pruebas pendientes».

```markdown
## Preguntas abiertas
- **Q-3 — ¿La pantalla principal muestra una lista o una grilla?**
  Tipo: decisión · frena
  Decide: cómo se ven las notas al abrir la app. Lo demás de la pantalla ya lo elegiste (D-12); frena la UX.
  Contexto: `04-ux.md` › Pantalla principal.
  Opciones:
  A) Lista (recomendada: entra más) — sigo con la UX; entran unas 20 notas por pantalla
  B) Grilla — las fotos se ven mejor; entran 8 y hay que bajar más
- **Q-4 — Probá la primera versión**
  Tipo: prueba · Frente: Compartir
  Contexto: abrila con `scripts.md` › Abrir en modo desarrollo.
  1. Creá una nota con una foto.
  2. Cerrá la app y volvé a abrirla.
  - [ ] La nota se ve con su foto (así tiene que quedar `evidencia/I-1/nota.png`)
  - [ ] La nota sigue ahí al cerrar y abrir
```

- Un ítem de lista que empieza con `**Q-n — título**` (negrita, raya larga), en una línea. Nunca un título `### Q-n` ni texto suelto. Lo demás, en las líneas siguientes, con sangría.
- La primera línea es `Tipo:` con `decisión`, `consulta`, `prueba`, `tarea` o `formulario`, y después, separadas por ` · `, solo estas palabras: `frena` (si sin la respuesta no podés hacer el Próximo paso), `en pausa` (no cuenta ni avisa hasta que se reactive), `provisional` (una prueba que el usuario aprobó provisionalmente: ver Las respuestas) y `Frente: <nombre>` (un frente que existe).
- **Decisiones: se deciden sin abrir nada** (D-325). La Bandeja y el celular muestran arriba «Qué se decide» y cada opción con lo que cambia debajo; el `Contexto:` y lo citado quedan plegados.
  - El **título** nombra lo que se elige («¿La primera versión trae importar o espera?»); «¿Va así…?» solo, no.
  - `Decide:`, en la línea que sigue a `Tipo:`: qué se elige, por qué ahora y qué frena, en una o dos frases que se entiendan sin abrir nada. En una **aprobación** (un portón, una definición), lo nuevo respecto de lo que el usuario ya eligió: lo que agregaste y lo que dejaste afuera; si lo que se aprueba es un texto corto (una frase, un nombre, un título), va entero, entre comillas, en `Decide:` o en la opción, nunca solo citado; lo que ya eligió no se repite, se cita (la `D-n`). **Lo que se aprueba va citado en `Decide:`**, por su sección o su documento (`modulos/alfa/definicion.md` › Alcance, o `02-definicion.md` si es entero): la tarjeta lo muestra entero debajo de «Qué se decide», en su forma (el texto con sus tablas, el diagrama dibujado), y el usuario aprueba sin abrir nada. Citá en `Decide:` solo eso; lo demás va en el `Contexto:`. Una maqueta que se aprueba, por su ruta, como dice «Lo que se mira».
  - `Opciones:` en una línea propia y debajo **una opción por renglón**: `A) Texto (recomendada: por qué) — lo que cambia`. Lo que va después de la raya es lo que pasa si la elige: lo que hacés después y lo que gana o pierde. La recomendada lleva `(recomendada: por qué)`. Iridium suma siempre **Otro** con texto libre: «contalo en Otro» no es una opción.
  - El `Contexto:` es cómo se llegó y dónde está el detalle, no lo que se decide. Hasta tres renglones se lee debajo de las opciones; más largo queda plegado.
  - Una prueba o una tarea puede llevar `Decide:` cuando cierra algo («Si anda, el frente cierra»).
  - Las decisiones escritas antes de esta regla siguen valiendo sin `Decide:` (`Opciones: A) … · B) …` en una línea también se lee); el control la pide en toda decisión desde que el proyecto se pone al día con su novedad.
- **Pruebas y tareas:** solo casillas, un `- [ ]` corto por cosa (la acción y lo que tiene que pasar), **sin** `Opciones:`: la casilla sin marcar y su nota ya dicen qué falló. Cómo se hace va en el `Contexto:`, que se ve arriba, y si son varios pasos, en renglones `1.`, `2.`… antes de las casillas (con `anotar_pregunta`, en `pasos`). Sin ningún `- [ ]`, los pasos se leen como casillas.
- **Consultas y formularios:** el usuario contesta escribiendo, sin nada que marcar. Una `consulta` pide **una** cosa que solo él sabe o quiere contar; un `formulario`, **varios datos** de una vez. Los dos llevan el título, `Tipo:` y `Contexto:`, sin `Decide:` ni casillas:
  ```markdown
  - **Q-5 — ¿Qué te molesta de la app que usás hoy?**
    Tipo: consulta
    Contexto: con eso elijo qué resolver primero (`00-idea.md` › Problema). Unas líneas alcanzan.
  - **Q-6 — Los datos para la factura**
    Tipo: formulario · frena
    Contexto: van en el encabezado. Contestá con el número de cada uno; el que no sepas, «no sé»: 1) nombre o razón social; 2) dirección; 3) moneda, por ejemplo pesos.
  ```
  - Los datos de un formulario van seguidos en el `Contexto:`, con `1)`, `2)`…: en renglones propios, Iridium los vuelve casillas. Hay un solo cuadro para contestar, donde también se pega una imagen.
  - Una consulta puede llevar `Opciones:` si ayudan a contestar; la recomendada no hace falta. Si de la respuesta sale un camino u otro, es una decisión.
- **Lo que ya comprobó otra IA** (D-341): una prueba que pasó por el evaluador aparte lleva, debajo del `Contexto:`, ``Comprobado: `evidencia/PR-I4.md` `` (relativo a `docs/`). La Bandeja y el celular no muestran el informe (D-356): el usuario ve solo sus casillas, que son lo que el evaluador no pudo comprobar, lo que necesita su ojo o su mundo real. El informe queda en `docs/evidencia/` para medir el evaluador. El informe y cómo se hace, en `referencias/evaluador.md`; el control marca un `Comprobado:` cuyo informe no está.
- **Se acorta el contexto, nunca el formato:** el `Contexto:` cita el detalle (`ux/…` › Q-n) en vez de copiarlo.
- **Lo que se mira, citalo para que se vea** (D-332, D-424). Una sola forma por cosa, y Iridium la muestra a la vista en la tarjeta, en la PC y en el celular (un dibujo de una sección, solo en la PC):
  - una **imagen o captura**, por su ruta con la carpeta, entre comillas invertidas, desde `docs/` o desde la raíz del proyecto (`research/capturas/claro.jpg`, `evidencia/PR-I4/tarjeta.png`): hasta 6, png, jpg, webp, gif o svg. Nunca la carpeta sola, ni «ver las capturas del informe»;
  - una **pantalla**, por la ruta de su maqueta (`diseno/pantallas/tienda.html`): hasta 4;
  - un **sitio** o algo para bajar, con el enlace entero (`https://…`): hasta 3;
  - un **recorrido o un wireframe**, por su sección (`04-ux.md` › F-12): hasta 2;
  - un **script** que tiene que correr, siempre `scripts.md` › y su nombre exacto, seguido de un punto, una coma o un paréntesis: «Abrila con `scripts.md` › Abrir en modo desarrollo.» Sale su botón en la tarjeta de la PC, si ese `##` de `docs/scripts.md` tiene `**Ejecutar:**` o `**Abrir:**`. Nunca el nombre suelto, ni «ve a Scripts»;
  - un **modelo 3D, un sonido o lo que muestra un plugin**, con su enlace y su captura en el mismo renglón: ``[La mochila](plugin:modelos/mochila) (`evidencia/T-12/mochila.png`)``: hasta 6. La tarjeta muestra la captura con un botón que abre el plugin justo ahí; va en el `Contexto:`, en una casilla o en una opción (`referencias/plugins.md` › Mostrar lo que nombra la IA).
  **Cada cosa, junto a lo que ilustra** (T-401): la ruta de una imagen o una maqueta va entre paréntesis en la casilla o la opción de la que habla, con su nombre adelante: ``- [ ] La lista queda así (así tiene que quedar `evidencia/PR-I4/lista.png`)``, ``A) Cónica (`diseno/pantallas/conica.html`) (recomendada: …) — …``. La tarjeta la muestra debajo, con ese nombre, y saca el paréntesis del texto. El nombre dice qué es («antes», «con tres letras»), no «ver» ni «captura»; en una opción que se llama igual, sobra. Varias, separadas por coma en el mismo paréntesis (``(antes `a/1.png`, después `a/2.png`)``): hasta 4 por casilla u opción. El script, el sitio o lo de un plugin que es de una sola casilla u opción también se nombra en ella, y su botón sale ahí. En el `Contexto:`, solo lo que sirve a toda la pregunta.
  Una prueba de algo que se ve lleva siempre una: si pasó por el evaluador, una o dos de sus capturas. El título dice dónde mirar («en la app», «en estas capturas»). El control marca la maqueta, la imagen o el plugin citados que no están (la tarjeta dice «No está en esta PC»), el archivo sin su carpeta y las más de 4 cosas en una casilla u opción, el script que no se reconoce, la sección que no está en el documento citado (vale el comienzo de su título, «Etapa 3» por «Etapa 3. El puente», si es el de uno solo) y la prueba cuyo informe tiene capturas y no muestra ninguna. En una **tarea**, la ruta de una imagen puede ser donde el usuario la tiene que dejar: no se marca.
- El número lo da Iridium (`formatos/codigos.md` › Los números); sin él, es el más alto del proyecto + 1 (mirá los `estado.md` y `respuestas/`). Nunca se reutiliza. Si la pregunta cambia (no una errata), lleva otro número: el viejo puede tener respuesta.

## Las respuestas: `docs/respuestas/Q-n.md`
El formulario de Iridium escribe `# Q-n — <la pregunta tal cual>`, `**Opción:** A) …` (u `Otro: …`), el texto libre y, en pruebas y tareas, cada casilla marcada o no con su nota después de ` — `. Los adjuntos van en `respuestas/Q-n/`.

Al empezar con preguntas abiertas, mirá esa carpeta. Por cada respuesta: aplicala (una decisión va a `decisiones.md`; un trabajo, a `trabajo.md`), sacá la `Q-n` de «Preguntas abiertas» y agregá al final del archivo `> Procesada el AAAA-MM-DD → D-n` (o `T-n`, o el documento que cambió). Esa línea la escribís vos, nunca Iridium; sin ella, la Bandeja la muestra «respondida sin procesar» y el control la marca. Si el usuario responde en el chat una `Q-n`, guardá la respuesta con ese formato y procesala igual. Los archivos de respuesta no se borran.

**Aprobada provisionalmente:** una prueba cuya respuesta dice `**Opción:** Aprobada provisionalmente` (el botón de la Bandeja) se procesa como aprobada: seguí como si anduviera todo y cerrá lo que esperaba (la iteración, el paso de la ruta, el frente). Pero la `Q-n` **no sale** de «Preguntas abiertas»: sumale `provisional` a su `Tipo:` (`Tipo: prueba · provisional · Frente: Compartir`; sin `frena`) y agregá la línea `> Procesada el AAAA-MM-DD → provisional` a la respuesta. Iridium la pliega al final de la Bandeja, en «Para probar con el uso», sin contar ni frenar. Cuando el usuario la prueba, la contesta de nuevo (la respuesta nueva reemplaza a la provisional): procesala como cualquier prueba, y lo que falle va como `T-n` `pendiente` del frente, con la `Q-n` en su `Origen:`.
