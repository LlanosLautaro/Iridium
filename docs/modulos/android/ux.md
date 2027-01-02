# UX del módulo: Android

**Fecha:** 2026-12-03
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` › Must; `investigacion.md` › Resumen.

Las maquetas están en Diseño, grupo **Celular (propuesta)**: `movil-emparejar`, `movil-inicio`, `movil-bandeja`, `movil-ideas`, `movil-chat` (cada una con sus estados en celulares uno al lado del otro) y, en la PC, `movil-emparejar-pc` y `movil-emparejado-pc`. Se miran en Q-371.

## Puntos de entrada y salida
- **Entrada:** la app del celular. La primera vez abre en Emparejar; después, en Proyectos. Un aviso (T-14, más adelante) abre la pregunta o el proyecto que nombra.
- **En la PC:** Ajustes › Celular, una pestaña nueva entre Notificaciones y Proyectos.
- **Salida:** no hay; se cierra como cualquier app.

## Historias de usuario
- AN-H1: Como usuario, quiero emparejar el celular con mi PC una sola vez, para que nadie más pueda hablarle.
  - [ ] Con el código de la PC (escaneado o escrito) queda emparejado y abre en Proyectos.
  - [ ] Si no encuentra la PC, dice qué mirar (la PC prendida con Iridium, Tailscale en los dos) y deja reintentar.
  - [ ] Desde Ajustes › Celular, Quitar el celular le corta el acceso al instante.
- AN-H2: Como usuario, quiero ver mis proyectos y qué espera de mí, para saber si tengo algo que hacer.
  - [ ] Cada proyecto dice su hito o frente, cuántas preguntas espera (en naranja si alguna frena) y qué avanza solo.
  - [ ] Un proyecto abierto muestra lo de ahora, lo que te espera y lo que avanzó solo.
- AN-H3: Como usuario, quiero contestar las preguntas de todos los proyectos desde el celular, igual que en la PC.
  - [ ] Una decisión, con sus opciones, la recomendada con su estrella, Otro y una nota.
  - [ ] Una prueba, con sus casillas, una nota por casilla, Aprobar provisionalmente y Enviar.
  - [ ] Lo contestado llega a la PC como si lo hubieras contestado ahí.
- AN-H4: Como usuario, quiero anotar una idea en el momento, con una foto, en un proyecto o suelta.
  - [ ] La idea aparece en Ideas del proyecto (o del inicio) en la PC.
- AN-H5: Como usuario, quiero que sin la PC la app siga mostrando lo último y guarde lo que escribo.
  - [ ] Un aviso de una línea dice desde cuándo es lo que ves; lo que anotes o contestes queda «En espera» y se manda solo cuando vuelve.

## Flujos
```
Primera vez:  Emparejar ─┬─ Escanear el código ─┬─→ Proyectos
                         └─ Escribir el código ─┘
              sin encontrar la PC ─→ Reintentar
Después:      Proyectos ─→ un proyecto ──→ una pregunta
              Bandeja ───→ una pregunta ─→ Enviar
              Ideas ─────→ Anotar ───────→ Guardar la idea
```
- **Emparejar:** en la PC, Ajustes › Celular › Emparejar un celular muestra un código QR y las mismas seis letras y números, que vencen a los cinco minutos (Cancelar los borra). En el celular, Escanear el código abre la cámara; Escribir el código, seis casillas. Emparejado, la PC muestra el celular con Quitar.
- **Contestar:** tocar una pregunta de la Bandeja (o de un proyecto) la abre sola en la pantalla; Enviar la manda y vuelve a la lista. Lo escrito y no mandado se guarda al volver, como en la PC.
- **Sin la PC:** cada pantalla muestra arriba «Tu PC no responde» con la hora de lo que ves (y Reintentar en Proyectos). Lo que mandás queda «En espera» en su lista y sale solo cuando la PC vuelve; la Bandeja lo muestra en «Respondidas, sin procesar».
- **Errores:** el código vencido o equivocado se dice debajo de las casillas («El código venció: en la PC, tocá Emparejar un celular otra vez»); un celular quitado vuelve a Emparejar.

## Pantallas
Abajo, tres pestañas fijas: **Proyectos**, **Bandeja** (con la cuenta de lo que frena, en naranja) e **Ideas**. Lo que se abre desde una lista (un proyecto, una pregunta, Anotar) tapa la pestaña y vuelve con la flecha.

### Emparejar (`movil-emparejar`, `movil-emparejar-pc`, `movil-emparejado-pc`)
- Propósito: darle permiso al celular, una vez.
- Estados: la primera vez · escribiendo el código · sin encontrar la PC; en la PC: el código para escanear · el celular emparejado.

### Proyectos (`movil-inicio`)
- Propósito: la grilla de la PC, una fila por proyecto (iniciales, nombre, hito o frente, la cuenta de preguntas y, en verde con el robot, qué avanza solo).
- Un proyecto: **Ahora** (el frente, su paso y su Próximo paso), **Te esperan** (sus preguntas, que abren la pregunta) y **Avanzó solo** (los pasos de hoy con su hora). El foco de arriba a la derecha anota una idea en ese proyecto.
- Estados: con datos · un proyecto · sin la PC. Sin proyectos: lo mismo que la grilla vacía de la PC.
- **La app se pone al día (AN-I4, D-302):** si tu PC tiene una versión más nueva, arriba de la lista va un recuadro: «Hay una versión nueva de la app · Tu PC tiene la 0.3.1 (esta es la 0.3.0)» con **Actualizar**; mientras baja, el porcentaje; lista, «Android te pregunta si quieres actualizar la app» con **Instalar**. La primera vez, «Falta un permiso para actualizar» con **Abrir el permiso**; si algo falla, el recuadro de error con **Reintentar**.

### Bandeja (`movil-bandeja`)
- Propósito: las preguntas de todos los proyectos, como la Bandeja de la PC (Frenan, Sin responder, Respondidas sin procesar), con filtros por proyecto que se corren de costado.
- Una pregunta: el código, el tipo y si frena; el título; «Mostrar detalles» con el contexto; y la respuesta. El botón de abajo queda fijo.
- **Con maquetas y fotos** (`movil-pregunta`, T-320): las maquetas que cita salen en miniatura con su nombre, arriba de las opciones. Tocar una la abre entera encima de la pregunta, para acercarla, y abajo se pasa a las otras; la flecha o Atrás vuelven al mismo lugar, con lo escrito. La que ya no está lo dice y no se abre. Debajo de la nota, Cámara y Galería suman hasta cinco fotos. Al corregir una respuesta que ya tenía imágenes dice «Ya tiene 2 imágenes de antes», con Quitarlas.
- **Lo que elegí sin preguntarte:** las imágenes de antes se cuentan, sin miniatura, y se quitan todas juntas; las fotos sin mandar se recuerdan hasta cerrar la app (el texto, siempre); el contexto y «Qué se decide» siguen en texto.
- Estados: la lista · una decisión · una prueba · con maquetas y fotos · una maqueta abierta · corregir una con imágenes · vacía («Nada te espera») · sin la PC (En espera).

### Ideas (`movil-ideas`)
- Propósito: anotar rápido. Anotar pide dónde (un proyecto o suelta, el último elegido primero), el texto y fotos de la Cámara o la Galería; Guardar la idea.
- La lista muestra las ideas de un proyecto como en la PC (las de la IA con el robot, las aprobadas en verde, los enlaces para revisar); hablar de una idea, corregirla, borrarla o moverla sigue en la PC. El renglón dice «Conviene aprobar» o «Conviene rechazar» si la IA la evaluó, y «Comentada» o «Con respuesta».
- **Una idea abierta** (`movil-idea`, T-320, D-389): tocar un renglón la abre entera: la nota con su formato y sus fotos (una alta se ve hasta media pantalla y se agranda al tocarla), lo que recomienda la IA, los comentarios y, abajo fijos, Rechazar y Aprobar. El mismo otra vez la deja sin evaluar. Rechazada, ofrece decir por qué, sin abrir el teclado. Una hecha se lee y se comenta. Lo escrito y no mandado queda en el celular. Si cambió en la PC mientras tanto, queda lo de la PC y se dice. Un enlace para revisar no se abre así.
- Estados: anotar con foto · la lista · sin la PC (En espera) · una idea sin evaluar · rechazada · aprobada y comentada sin la PC.

### Compartir desde otra app (`movil-compartir`, T-9, T-479)
- Propósito: mandar algo que estás viendo en otra app a donde tú elijas, sin copiarlo y sabiendo a dónde fue. En el menú Compartir de Android, Iridium abre **Enviar a…**, como WhatsApp.
- **Lo que traes**, arriba: las fotos (cada una se puede quitar), el enlace con su sitio o el texto con su título; uno largo se corta, con «Ver todo».
- **A dónde va**, debajo. **Sin proyecto:** Ideas sueltas y Enlaces por revisar. **Tus proyectos:** los últimos usados primero (donde anotaste, enviaste o que abriste). Nada viene elegido.
- **Cada destino dice cómo queda ahí:** «Queda como idea» o «Queda como enlace por revisar». Un enlace en un proyecto queda por revisar; en Ideas sueltas, como idea que lo nombra; con una foto, siempre como idea. El que no lo puede recibir está apagado y dice por qué: Enlaces por revisar con una foto o sin un enlace, un proyecto sin el framework.
- **Abajo,** la nota (opcional) y **Enviar a Beta**, apagado hasta elegir. La nota va después de lo compartido; con fotos solas es la idea.
- **Enviado a Beta:** cómo quedó y dónde está en tu PC. **Ver en Beta** abre ese lugar con lo enviado marcado; **Listo** o Atrás vuelven a lo que estaba abierto en Iridium o, si no había nada, Atrás vuelve a la otra app.
- Sin la PC dice que queda en espera y que sale solo. Si la PC no lo acepta, dice por qué y **Elegir otro destino** vuelve con todo puesto.
- Lo que no entra se dice ahí mismo: más de cinco fotos, algo que no se pudo abrir, un texto muy largo. Sin emparejar, lo compartido espera a que emparejes.
- Estados: un enlace con destino elegido · fotos sin elegir · enviado (dibujados) · en espera · no aceptado · sin emparejar.
- Lo que elegí sin preguntarte (se mira en la prueba): los dos destinos sin proyecto van arriba, siempre a la vista, porque con muchos proyectos quedarían al final; se elige y después se envía, en vez de enviar con un solo toque, para poder sumar la nota y corregir un toque equivocado.

### Grabar una idea hablada (`movil-grabar`, `movil-grabada`, T-298)
- Propósito: hablar un rato largo, sin escribir, y que la IA lo lea. Se entra con **Grabar**, al lado de Anotar, en Ideas y en las Ideas de un proyecto; empieza a grabar al abrir.
- **Grabando:** dónde va (el último elegido), el tiempo, el nivel de tu voz (si no se mueve, no te escucha), **Pausar** y **Terminar**. Sigue con la pantalla apagada o en otra app, con un aviso fijo de Android que vuelve a la grabación; la flecha de volver tampoco la corta.
- **En pausa:** Seguir, Terminar o **Descartar la grabación**, que pide confirmar. Una llamada la pausa sola y lo dice.
- **Después:** queda en la lista como «Grabación de hoy, 18:40»: En espera (sin la PC), Pasando a texto y, lista, una idea más con su código. Tocarla abre lo que dijiste, para leer. La primera vez, mientras la PC baja el programa que la lee, dice «Preparando tu PC, solo esta vez».
- **Si no se pudo pasar a texto:** «No se pudo pasar a texto», con **Reintentar**; el audio sigue en la PC. Si no se oyó a nadie: «No se escuchó ninguna voz», con Reintentar y Descartar.
- Estados: grabando · en pausa · sin permiso para el micrófono · la lista con lo grabado · lo que dijiste, en texto · sin la PC.
- **Lo que elegí sin preguntarte** (se mira en Q-549): una grabación es una sola idea aunque hables de varias cosas, y la IA la separa al evaluarla si hace falta; el texto queda tal cual lo dijiste, sin resumir; el audio se borra del celular cuando la PC lo tiene, y en la PC a los 30 días (fuera del proyecto, así que no va a GitHub); el texto sí queda en el proyecto, como la nota de cualquier idea; corregirlo o aprobar la idea sigue en la PC.

### Apps (T-236, D-333)
- Propósito: instalar y tener al día las apps de Android de tus proyectos, como una tienda propia por la Wi-Fi de la casa. Una fila por app con su ícono, su versión y un botón: **Instalar** (no está), **Actualizar** (la PC tiene una más nueva; «Tienes la 1.1 · hay 1.2», y la pestaña cuenta cuántas) o **Abrir** (al día). Bajando, el porcentaje; si falla, el motivo y Reintentar.
- La primera vez, Android pide permitir que Iridium instale apps; al volver, la instalación sigue sola. Al volver del instalador, la fila se pone al día.
- Estados: la lista · vacía («Todavía no hay apps») · una PC con Iridium viejo («Tu PC todavía no ofrece apps») · sin la PC (lo último visto). Sin maqueta propia: son las filas de Proyectos con un botón de las piezas.

### La conversación de un proyecto (`movil-chat`, T-267)
- Propósito: seguir desde el celular lo que hace la IA en un proyecto y escribirle, como en la conversación de la PC (definicion.md › El chat de un proyecto). Es la misma conversación: lo que mandás desde el celular aparece en la PC y al revés.
- Se abre desde un proyecto: en **Ahora**, el botón **Conversación**, con «Trabajando» en verde si la IA está en un turno (`movil-inicio`, un proyecto).
- Arriba, el nombre del proyecto y debajo cómo está: «Trabajando · 3 min» con el punto que late, o «Terminó a las 14:31 · 42 mil tokens». El reloj abre las conversaciones anteriores del proyecto, la más nueva primero, con su título, cuándo, «Trabajando» si la IA está en ella, si la empezó Iridium solo o un frente en paralelo, y la de ahora marcada («aquí le escribes»). Tocar una la abre para leer, con **Seguir esta conversación** abajo; tocar la de ahora vuelve a la conversación. Cada una trae sus últimas 80 entradas; lo anterior dice «Lo anterior se lee en la PC».
- El hilo: tus mensajes a la derecha, con sus fotos; lo de la IA con quién es (Claude · Opus), su texto y sus pasos en una línea cada uno («Leyó docs/estado.md», «Usando la consola: pnpm test» en vivo). El texto se ve con su formato, como en la PC: una tabla ancha se corre de lado y los enlaces abren el navegador; un documento o un código que nombra queda como texto, porque el celular todavía no los abre. «Te dejó Q-n» se toca y abre la pregunta para contestarla; si ya no espera respuesta, lo dice. En una conversación anterior las preguntas solo se leen. Lo escrito y no mandado sigue ahí al volver (T-320).
- Abajo, el cuadro, con **Sacar una foto** (la cámara) y **Elegir una imagen** (la galería):
  - **Trabajando:** el botón es **Detener**; lo que escribas queda **En cola** arriba del cuadro (con Sacar) y sale solo cuando termina, como «Poner en cola» de la PC (T-198).
  - **Terminó:** vacío, el botón es **Continuar**; con texto o una foto, **Enviar**.
  - **Sin la PC:** el aviso «Tu PC no responde» con la hora de lo que ves, y el cuadro apagado: no se escribe.
- **Conversación nueva** (＋, al lado del reloj; T-320): deja el hilo en blanco, como Nueva en la PC, y empieza recién con lo que mandes o con Continuar; «Volver a la de antes» la deshace. Trabajando no corta nada: dice que se puede cuando termine o con Detener. Vuelve al modelo preferido y pasa a ser la conversación abierta también en la PC.
- **Con qué trabaja y cuánto se usó** (`movil-chat-ia`, T-320, D-391): una línea arriba del cuadro, con el modelo y el esfuerzo a la izquierda y lo usado de las 5 horas y de la semana a la derecha. Cada uno abre su hoja desde abajo, que se cierra con la ✕, tocando afuera o con Atrás.
  - El modelo vale desde el próximo mensaje, también con la IA trabajando, y la PC muestra el mismo. Uno de la otra IA deja una conversación nueva en blanco con ese modelo; trabajando, dice que se puede cuando termine. Sin la PC no se cambia.
  - El uso es el mismo detalle de la PC: cada ventana con cuándo se libera, y el ritmo de la semana. Sin la PC, dice de cuándo es.
- **Seguir una anterior** (D-391): vuelve al Chat con ella, y la PC pasa a mostrarla también. No corta ni manda nada: con la IA trabajando o un mensaje en cola, dice por qué no se puede. Lo escrito sin mandar sigue en el cuadro. La de un frente terminado solo se lee.
- **Los frentes en paralelo** (D-391): arriba en el reloj, cada uno con «Trabajando» si su IA está en un turno. Tocar uno abre su conversación en vivo («Alfa › Galería»), con su propia cola, Detener y Continuar, sin tocar la del proyecto; sin ＋ ni reloj. Atrás vuelve a la lista.
- Estados: trabajando · terminó, escribiendo con una foto · sin la PC · conversación nueva · la hoja del modelo · la hoja del uso · un frente en paralelo.
- **Lo que elegí sin preguntarte** (se mira en la prueba): sin la PC no se le escribe a la IA, en vez de dejarlo «En espera» como una respuesta, porque un mensaje que llega horas después puede arrancar un turno que ya no querés; lo escrito con la IA trabajando va a la cola, como en la PC, en vez de cortar el turno; se entra desde el proyecto y no hay una pestaña Conversaciones abajo, para no sumar una cuarta (con T-274, es la sección Chat de la barra del proyecto). Seguir una anterior desde el celular la abre también en la PC, para que haya una sola conversación por proyecto (D-391).

### El chat general (`movil-general`, T-320, D-397)
- Propósito: la conversación que en la PC está al lado de la grilla, para ideas sueltas y varios proyectos a la vez.
- Se abre desde **Proyectos**, en una fila con fondo arriba de la lista, con «Trabajando» si la IA está en un turno. Atrás vuelve a Proyectos.
- Es la pantalla de `movil-chat`, con su cola, Detener, ＋, el reloj, el modelo y el uso. Sin Continuar: con el cuadro vacío, Enviar está apagado. Vacía o en una nueva, dice para qué sirve.
- Con una Iridium de antes, o sin su carpeta, la fila no está. No aparece como proyecto en la lista, en Ideas ni en la Bandeja.
- Estados: la fila en Proyectos · sin conversación · trabajando.
- Lo que elegí sin preguntarte (se mira en Q-562): va en Proyectos y no como una quinta pestaña, ni repetido en Ideas.

### Un proyecto, con su barra de abajo (`movil-proyecto`, T-274)
- Propósito: lo que pediste en Q-505: al entrar en un proyecto, una barra abajo como la de la lista, con sus secciones. Reemplaza al proyecto de una sola pantalla (`movil-inicio` › Un proyecto) y al botón Conversación de Ahora.
- Al entrar, la barra de Proyectos, Bandeja, Ideas y Apps cambia por la del proyecto: **Pendientes**, **Chat**, **Ideas** y **Diseño**. Arriba, la flecha vuelve a la lista y trae la barra de siempre; el nombre del proyecto queda arriba en las cuatro.
- **Pendientes** (abre acá): Ahora (el frente, su paso y su Próximo paso), Te esperan (sus preguntas, que se abren para contestarlas) y Avance solo. En la barra, la cuenta de lo que frena, en naranja.
  - **Avance solo** (`movil-avance`, T-320, D-392): el interruptor del proyecto, el mismo de Ajustes › Este proyecto en la PC, con un renglón que dice qué pasa así. Debajo, «Ahora: …» con **Frenar** (con varios pasos a la vez, «Frenar los 2») y los de hoy. **Días anteriores** abre los últimos 7 días, un día por bloque; Atrás vuelve. Sin la PC se lee todo y no se toca nada. Con una Iridium de antes, sigue el «Avanzó solo» de siempre.
  - Lo que elegí sin preguntarte (se mira en Q-559): apagar no corta el paso de ahora y lo dice, porque para eso está Frenar; Frenar no pide confirmación, como en la PC, y si el avance sigue prendido avisa que puede tomar otro paso; el interruptor general de la PC no está, solo se avisa si está apagado; sin la PC, frenar no queda en espera, porque llegaría tarde y cortaría otra cosa.
  - **Ver los frentes** (`movil-frentes`, T-320, D-396), debajo de Ahora: abre la lista, con los mismos frentes y en el mismo orden que la sección Frentes de la PC. Cada uno dice lo que sigue y, si toca, «Trabajando», «avanza sola» y cuántas preguntas te esperan. «Por empezar» va aparte y «Archivados», plegado al final. Tocar uno abre su camino: qué espera, sus preguntas, los pasos (lo hecho antes, plegado; el que sigue, resaltado) y lo aprobado sin lugar en la ruta. Se tocan solo las preguntas; Atrás vuelve al mismo lugar. Antes de la operación, abre directo el camino de los hitos si no hay frentes. Sin la PC, lo último visto.
  - Lo que elegí sin preguntarte (se mira en Q-561): va dentro de Pendientes y no como una quinta sección de la barra; es para mirar, así que el orden y qué frente avanza solo se cambian en la PC.
- **Chat:** la conversación de `movil-chat`, igual, con el cuadro arriba de la barra y el reloj de las anteriores arriba a la derecha. En la barra, el punto del color de acento que late mientras la IA trabaja (como en la maqueta), aunque estés en otra sección.
- **Ideas:** las de este proyecto, como la pestaña Ideas con el filtro ya puesto, y **Anotar** arriba a la derecha (reemplaza al «+ Idea» de la cabecera del proyecto).
- **Diseño:** las maquetas del proyecto por sección, como `docs/diseno/README.md` › Pantallas, cada una con su miniatura y si ya está en la app («En la app desde el 2 dic») o no. Tocar una la abre entera a lo ancho, para acercar con dos dedos, con sus versiones abajo si tiene. Sin maquetas: «Este proyecto todavía no tiene maquetas».
- Estados: Pendientes (con el avance solo trabajando, apagado y los días anteriores) · Chat trabajando · Ideas · Diseño · una maqueta abierta · sin la PC (lo último visto, en cada sección; el Chat, como en `movil-chat`).
- **Lo que elegí sin preguntarte** (se mira en Q-510): la barra del proyecto reemplaza a la de siempre en vez de sumarse (dos barras no entran a mano del pulgar); se abre en Pendientes, porque es lo que te espera (la alternativa, abrir en Chat, va como opción); Diseño solo muestra las maquetas para mirarlas: el Sistema, comentar una maqueta y elegir versiones siguen en la PC.

### Los avisos (AN-I3, T-14, D-360)
- Propósito: enterarte sin abrir la app de lo que te espera. La app de Iridium escucha a tu PC con la app cerrada y avisa, una vez cada cosa: **una pregunta que frena** («Alfa te espera» · «Q-12 — ¿…?»), **un paso del avance solo que terminó o se cortó** («Alfa avanzó solo» · «Terminó: Pegar imágenes en una idea · te dejó 2 preguntas» o «Se cortó: …») y **un APK listo** («Beta 1.3.0, lista» · «Tócalo para instalarla desde Apps», y lo mismo con una versión nueva de Iridium). Tocar uno abre esa pregunta para contestarla, ese proyecto en Pendientes, Apps o Proyectos.
- **Activarlos:** arriba de Proyectos, mientras no estén activados, un recuadro «Avisos en este celular» (qué avisa, aunque la app esté cerrada, y que Android muestra un aviso fijo mientras escucha) con **Activar** y **Ahora no**. Activar pide el permiso de avisos de Android y que no la frene el ahorro de batería. Si Android no deja mostrarlos: «Android no deja mostrar los avisos», con **Abrir Ajustes** y **Activar**.
- **Cómo están:** al final de la lista de Proyectos, una línea chica: «Avisos activados. Llegan en la Wi-Fi de tu casa.» con **Apagar**; apagados (o después de «Ahora no»), «Avisos apagados en este celular.» con **Activar**.
- **El aviso fijo** de Android, «Avisos de Iridium»: «Escuchando a PC-CASA. Te aviso cuando algo te espere.» o, sin la PC, «Tu PC no responde: vuelvo a probar sola. Los avisos llegan en la Wi-Fi de tu casa.». Se puede ocultar desde Android (su canal, «Escuchando a tu PC») y los avisos siguen llegando.
- **Lo que elegí sin preguntarte** (se mira en la prueba): el recuadro va en Proyectos y no en una pantalla de ajustes (la app no tiene una, y es lo primero que ves); lo que ya estaba al activarlos no avisa (si no, llegarían de golpe todas las preguntas abiertas); lo que se cortó también avisa (te puede estar esperando); más de cinco avisos de una vez se juntan en uno; sin maqueta: son piezas que ya están (el recuadro y los botones de siempre) y los avisos los dibuja Android.

## Piezas de UI nuevas
| Pieza | Por qué hace falta | Agregada al sistema |
|---|---|---|
| Las medidas del dedo (`pantallas/celular.css`) | Lo que se toca mide 44px como mínimo y la letra sube un punto; son los mismos tokens con otros valores | no (se decide en el diseño técnico, junto con cómo la app reusa las piezas) |
| La barra de pestañas de abajo | La navegación del celular: tres secciones a mano del pulgar | no (al construir) |
| Las casillas del código | Seis casillas para escribir el código de emparejar | no (al construir) |
