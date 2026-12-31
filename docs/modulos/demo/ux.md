# UX del módulo: Demo

**Fecha:** 2026-12-04 (rehecha con Q-388, D-269; la primera versión, del 2026-12-03, en el historial de git); los textos, más cortos el 2026-12-05 (T-190); la vuelta por las secciones, un panel por vez con Continuar (T-200); los ajustes de la Revisión (T-217, 2026-12-07): español neutro, el cartel más simple, el globo del paso 5 arriba de las preguntas y qué hace Continuar en el paso 6; las guías de cada sección (T-216, 2026-12-16)
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` (D-261), `investigacion.md` › Lo que se recomienda (D-258) y D-269, que cambia los pasos.

Las maquetas están en Diseño, grupo **Demo (propuesta)**: el cartel de Proyectos (`demo-inicio`), un paso por maqueta (`demo-paso-1` a `demo-paso-11`), los cortes (`demo-corte`), el cierre (`demo-fin`) y la capacidad (`demo-capacidades`). Lo propio (el globo, la marca y el cartel) está en `pantallas/demo.css`.

## La idea (D-269)
La demo es una **guía que va diciendo qué tocar**, sobre la app de verdad: la persona crea su proyecto, le cuenta a la IA una idea con sus palabras, contesta las preguntas que la IA le hace sobre esa idea, prueba lo que armó y después da una vuelta corta por las secciones. Iridium no hace nada por ella: cada paso lo hace la persona, tocando lo mismo que va a tocar mañana con un proyecto suyo.

Dos partes, para que no se sienta larga:
1. **Tu primer proyecto** (7 pasos, haciendo): crear, ponerle nombre, contar la idea, ver a la IA trabajar, contestar, que siga, probar.
2. **Conocer Iridium** (4 pasos, mirando): Frentes, Ideas, Docs y Git, un panel por vez con **Continuar** (T-200).

**Cómo hablan los globos** (rehechos con T-190; las reglas y sus fuentes, en `research/textos-de-guias.md`):
- La primera línea es la acción, en blanco, de hasta unas 10 palabras («Toca **Nuevo proyecto**.»). Debajo, en gris, como mucho una línea de hasta unas 15, solo si dice algo que no se ve (cuánto tarda, qué es la ★). Sin introducciones ni lo que la flecha ya muestra («arriba a la derecha»).
- Habla Iridium, en español neutro, de «tú» y sin voseo, como el resto de la app (D-110; R-163, R-165): «Toca», «Elige», «Cuéntale», no «Tocá», «Elegí», «Contale». A la IA la nombra en tercera persona («la IA te dejó preguntas»), así no se confunde quién es quién.
- Entendible antes que vendedor: nada de «potente» ni «increíble»; lo que pasa y para qué.
- Lo que hay que tocar lo **recorre una bolita** en el acento, que da vueltas por su borde dejando una estela corta de bolitas que se apagan (Q-394, T-191). Va sobre el borde que el elemento ya tiene, que se enciende un poco, como activo: no se dibuja un borde nuevo alrededor (Q-406, T-201); si no tiene borde a la vista (una línea de texto), la bolita va por su contorno sobre una pista tenue. Con movimiento reducido, quieto: el borde entero en el acento, sin bolitas. Donde la tabla dice «late», es esto. lo que se nombra sin tocarlo (la ficha Demo) lleva un borde punteado.

## Puntos de entrada y salida
- **La primera vez, en una PC sin proyectos** (D-261): Proyectos muestra el cartel «Un tour por la app» en lugar de la grilla vacía, simple (R-164): una línea, «Elige el modelo que vas a usar para la demo; se recomienda el más barato disponible.», la fila del modelo con cuánto gasta y **Cambiar**, y **Ver la demo**, **Ver la versión grabada** y **Ahora no**. Con «Ahora no» o con el primer proyecto, el cartel no vuelve en esa PC.
- **Siempre:** Ajustes › Capacidades › **Demo**: la línea del modelo con Cambiar, **Ver la demo** y **Ver la versión grabada**. Si ya se hizo, lo dice: aquel proyecto queda como está y la demo empieza con uno nuevo. Con una demo a medio hacer, dice en qué paso va, con **Seguir con la demo** y **Empezar de nuevo** (DE-I3).
- **El proyecto de la demo** se borra cuando quieras desde el menú de su tarjeta: **Borrar el proyecto de la demo…**, con la confirmación de Eliminar; si la demo sigue en curso, termina.
- **Una demo a medio hacer:** al abrir Iridium, el cartel dice «Dejaste la demo en el paso 5» con **Seguir** y **Salir de la demo**.
- **Salida:** **Saltar la demo** en cada globo o **Terminar** en el último; los dos abren el cuadro final, **Borrar** o **Quedármelo**.

## Historias de usuario
- DE-H1: Como alguien que acaba de instalar Iridium, quiero aprender a usarlo haciéndolo, con algo mío.
  - [ ] En una PC sin proyectos, Proyectos ofrece la demo; con proyectos, nunca aparece sola.
  - [ ] Cada globo dice una sola cosa para hacer y lo que hay que tocar lo recorre la bolita; la demo avanza cuando lo hago.
  - [ ] El proyecto lo creo yo con Nuevo proyecto y la idea la escribo yo; las preguntas de la IA son sobre mi idea.
- DE-H2: Como persona que mira la demo, quiero que nada se mande ni gaste sin que yo lo toque.
  - [ ] El cartel dice con qué modelo trabaja y cuánto gasta antes de empezar.
  - [ ] Lo que se le pide a la IA para que la demo sea corta va como una ficha a la vista en mi mensaje («Demo · Algo chico, para probar»), con el pedido entero al pasar el mouse; lo mando yo (D-196).
- DE-H3: Como persona con poca experiencia, quiero que la demo no se trabe aunque falle la IA.
  - [ ] Un corte, el uso acabado o 4 minutos sin lo esperado cambian el globo con **Seguir con la versión grabada**, que dice que sigue con una idea de ejemplo.
- DE-H4: Como persona nueva, quiero saber dónde está cada cosa sin leer un manual.
  - [ ] La segunda parte me muestra Frentes, Ideas, Docs y Git de a uno, con **Continuar** entre uno y otro, y en cada uno me dice en dos o tres frases para qué sirve; en la barra queda marcado dónde está.
- DE-H5: Como usuario de Iridium, quiero repetir la demo o mostrársela a alguien sin buscarla.
  - [ ] Ajustes › Capacidades › Demo la abre cuando quiera, con o sin IA.

## Los globos, paso a paso
El globo es un menú que habla: el fondo elevado, el borde fuerte, la sombra del menú y una punta hacia lo que señala. Arriba, la parte y el paso («**Tu primer proyecto** · 3 de 7») y un punto por paso de esa parte. Abajo, **Saltar la demo** siempre a la izquierda y, si hace falta, un botón propio a la derecha. Casi ningún paso tiene **Siguiente**: se avanza haciendo lo que pide.

### Parte 1 · Tu primer proyecto
| # | Dónde y qué late | Qué dice (lo que se hace · para qué) | Avanza cuando |
|---|---|---|---|
| 1 | Proyectos vacío; late **Nuevo proyecto** | «Toca **Nuevo proyecto**.» · Cada idea vive en un proyecto: lo que hablas, lo que decides y lo que arma la IA. | Se abre el cuadro |
| 2 | El cuadro de Nuevo proyecto de siempre; late el nombre | «Ponle un nombre y toca **Crear**.» · Cualquiera sirve: la idea se la cuentas a la IA en el paso que sigue. | El proyecto queda creado (Iridium lo marca como de la demo) |
| 3 | El proyecto abierto en la Bandeja; late el compositor, con la ficha **Demo** punteada (R-148) | «Cuéntale tu idea a la IA, con tus palabras, y toca **Enviar**.» · Por ejemplo: «una página para la panadería de mi barrio». · La ficha **Demo** va con tu mensaje: le pide algo chico, para terminar en minutos. | Toca Enviar con algo escrito |
| 4 | Late la línea en vivo de la conversación; la pestaña del proyecto con la ruedita | «La IA está trabajando; tarda cerca de un minuto.» · Esta línea muestra qué hace. Cuando te deje preguntas, la demo sigue sola. | Las preguntas llegan a la Bandeja |
| 5 | La Bandeja con las preguntas sobre su idea; late la primera (R-149); el globo va en la página, arriba de las preguntas y apuntando a la primera, para que la conversación no lo tape en una ventana angosta (R-166) | «Elige una opción en cada pregunta y toca **Enviar**.» · Son sobre tu idea. La ★ es la que recomienda la IA. | Todas quedan contestadas |
| 6 | Late **Continuar**, arriba de la conversación | «Toca **Continuar**: la IA lee lo que contestaste y sigue.» · Aquí arma la página con eso y te deja una prueba. Tarda uno o dos minutos. (Continuar es para que la IA lea lo contestado y siga, no un botón de «armar», R-167.) | La prueba llega a la Bandeja |
| 7 | La prueba en la Bandeja, que late; el globo trae **Abrir la página** | «Abre la página, pruébala y marca lo que anda. Después, **Enviar**.» · Si algo falla, escríbelo en su nota: la IA lo arregla. | La prueba queda contestada (aprobada o con algo que falla) |

Mientras la IA trabaja en el paso 6, el globo suma la misma línea en vivo de la conversación (R-145), con el reloj.

### Parte 2 · Conocer Iridium
Un panel por vez (R-161, T-200): al enviar la prueba se abre **Frentes** con su globo; cada globo cuenta su sección y lleva **Continuar** (principal, a la derecha; lo recorre la bolita), que abre la que sigue. El globo apunta al ícono de la sección en la barra, que lleva el borde punteado (se nombra, no se toca): así la persona aprende dónde está sin tener que buscarla. Como acá se mira y no se hace, cada globo se explaya un poco más que los de la primera parte: la primera línea dice qué es, y debajo, en gris, hasta dos líneas cortas de para qué sirve. El último cambia **Continuar** por **Terminar**.

| # | Sección abierta | Qué dice | Botón |
|---|---|---|---|
| 8 | Frentes | «**Frentes**: el plan de tu proyecto, paso a paso.» · Cada punto es un paso: los llenos ya están hechos, el vacío es el que sigue. · Si el proyecto crece, la IA lo divide en partes y avanza de a una. | Continuar |
| 9 | Ideas | «**Ideas**: anota lo que se te ocurra, aunque esté a medias.» · La IA la lee y te dice qué haría falta y cuánto lleva. · Si la apruebas, entra en el plan y la ves en Frentes. | Continuar |
| 10 | Docs | «**Docs**: lo que la IA sabe de tu proyecto, por escrito.» · Lo que decidiste y por qué, el plan y cómo está hecho. · Así ningún chat empieza de cero. Leerlo es opcional. | Continuar |
| 11 | Git | «**Git**: cada cambio de la IA queda guardado.» · Si algo sale mal, se vuelve a como estaba antes. · Para más adelante quedan **Diseño**, **Revisión** y **Scripts**. | **Terminar** |

## Lo que se le pide a la IA
La idea es de la persona, así que el pedido cerrado de D-258 ya no es el mensaje: viaja como la ficha **Demo · Algo chico, para probar**, adjunta al mensaje que ella escribe (citada como cualquier pedido de una sección, D-196). La ficha le pide a la IA: una página de un solo archivo que se abra sin instalar nada; hasta **dos preguntas sobre esa idea**, con el formato exacto de la pregunta y su recomendada; y, al seguir, la página con lo elegido y una prueba con tres casillas, con el formato exacto. Si la idea es grande («una red social»), la IA hace una versión chica y lo dice en una línea.

El segundo pedido ya no se cita: la persona toca **Continuar**, el botón de siempre, y la IA sigue en la misma conversación, donde ya está la ficha.

## Lo que el globo necesita encontrar
Cada lugar que señala lleva una marca fija en la app (`data-demo`), la misma que usa la prueba automática para avisar si una pantalla cambió:

| Marca | Dónde | Paso |
|---|---|---|
| `nuevo-proyecto` | El botón Nuevo proyecto de Proyectos | 1 |
| `nombre-proyecto` | El nombre en el cuadro de Nuevo proyecto | 2 |
| `compositor` y `enviar` | El compositor del proyecto y su Enviar | 3 |
| `trabajando` y `trabajando-pestana` | La línea en vivo de la conversación y la pestaña del proyecto | 4 |
| `pregunta` | La primera pregunta sin contestar de la Bandeja | 5 |
| `continuar` | Continuar, arriba de la conversación | 6 |
| `prueba` | La prueba de la demo en la Bandeja | 7 |
| `seccion-mapa`, `seccion-ideas`, `seccion-docs`, `seccion-git` | Los íconos de la barra de secciones (punteados: a ellos apunta el globo) | 8 a 11 |
| `continuar-vuelta` y `terminar` | **Continuar** y **Terminar** del globo | 8 a 11 |
| `capacidad-demo` | La fila Demo en Ajustes › Capacidades | — |

Si la marca no está en pantalla (se cerró la conversación, se cambió de sección por otro lado), el globo queda en una esquina con **Volver**, que lleva al lugar.

## Estados
- **Cortes** (`demo-corte`): «Se cortó la conexión con Claude» con **Reintentar** y **Seguir con la versión grabada**; «Se acabó tu uso de 5 horas de Claude; vuelve a las 18:40» solo con la grabada; «Está tardando más de lo normal» a los 4 minutos, con **Esperar** y la grabada (que frena la IA). Cada uno dice en una línea que la grabada no gasta y usa una idea de ejemplo. Pueden pasar en los pasos 4 y 6.
- **Versión grabada:** no tiene IA para armar una idea cualquiera, así que usa **una idea de ejemplo**, la página de una panadería, con sus dos preguntas (los colores y qué va primero). Elegida desde el cartel, el paso 3 trae el ejemplo ya escrito y la persona solo toca Enviar. Si se pasa a ella a mitad, el globo lo dice («sigue con una idea de ejemplo») y desde ahí el proyecto queda con la panadería; lo que la persona contestó sobre el ejemplo se respeta. La conversación dice «grabada» debajo del título y el globo «Versión grabada · no gasta» en lugar del reloj.
- **Sin sesión de ninguna IA:** el cartel cambia la línea del modelo por «Sin sesión de Claude ni de ChatGPT» con **Iniciar sesión**; Ver la demo queda deshabilitado y **Ver la versión grabada** pasa a principal.
- **Sin modelo barato:** «No encontré un modelo barato; uso el de siempre, que puede gastar más», con Cambiar.
- **Una pregunta de más:** si la IA deja tres preguntas, el paso 5 espera a que estén todas contestadas; si deja una, igual.
- **Al terminar o al saltar** (`demo-fin`): «Listo», una frase de lo que es Iridium («tú cuentas, decides y pruebas; la IA construye») y **Borrar** (a la papelera de Windows, y quita su conversación) o **Quedármelo** (principal: no borra nada sin pedirlo).

## Flujos
1. Primera vez en una PC nueva → el cartel → Ver la demo → Nuevo proyecto → «Panadería» → Crear → escribe la idea → Enviar → la IA trabaja → contesta sus preguntas (una o dos) → Continuar → la prueba → Abrir la página, tilda, Enviar → Frentes → Continuar → Ideas → Continuar → Docs → Continuar → Git → Terminar → Quedármelo.
2. Con la IA trabajando en el paso 6, se corta → el globo en rojo → Seguir con la versión grabada → la página de ejemplo → paso 7.
3. Sin sesión → el cartel → Ver la versión grabada → el paso 3 con la idea de ejemplo escrita → sigue igual.
4. Un usuario de Iridium → Ajustes › Capacidades › Demo → Ver la demo → el cartel → sigue como el flujo 1, con un proyecto nuevo.

## Para el diseño técnico
- El globo, la marca y el cartel son piezas nuevas (paso 6 del frente): el globo se parece a la «i» (PZ, Información a pedido) pero con acciones y punta; conviene sumarlo a `piezas.css` como pieza propia.
- La pastilla «demo» de la tarjeta sale de la marca en la ficha del proyecto.
- Lo que cambia respecto de D-264, en `diseno-tecnico.md` › Ajustes de D-269.

## Las guías de cada sección (T-216, propuesta del 2026-12-16)
Pediste (Q-424) un lugar en Ajustes que lance una guía por sección, para lo que la demo no muestra. Las maquetas están en Diseño, grupo **Guías (propuesta)**; el guion de cada una, en `diseno/pantallas/guias.js` y en cada maqueta.

### La idea
- **Un solo lugar:** una pestaña nueva, Ajustes › **Guías**. Arriba, **Tu primer proyecto** (la demo, con su modelo, Ver la demo y Ver la versión grabada: la fila que hoy está en Capacidades se muda acá). Debajo, **Cada sección**: una fila por guía con su nombre, para qué sirve y cuántos pasos tiene; **Ver** al pasar el mouse. Las que ya viste dicen «vista». Maqueta: `diseno/pantallas/guia-ajustes.html`.
- **Cortas y para mirar:** de uno a cuatro globos, cerca de un minuto. Sin IA, sin gastar y sin escribir nada: se lee y se sigue con **Continuar**; el último dice **Terminar**. Así no hay cortes ni versión grabada.
- **Sobre un proyecto tuyo:** las guías de un proyecto (todas menos Biblioteca y Ajustes) se ven sobre el proyecto abierto o, desde Proyectos, sobre el último que abriste; **Cambiar** elige otro. Sin ningún proyecto, esas filas dicen «Necesita un proyecto: haz la demo o crea uno» y no se abren.
- **El mismo globo que la demo** (PZ-18), con las mismas reglas de texto (`research/textos-de-guias.md`): arriba «Guía · Revisión · 1 de 3» con sus puntos; abajo **Salir de la guía** y **Continuar**. La sección de la que se habla lleva su ícono punteado en la barra (se nombra, no se toca); Continuar lleva la bolita, como en la vuelta por las secciones.
- **Al terminar o salir**, te quedas donde estás (en esa sección, para usarla), sin cuadro final. Ajustes no se vuelve a abrir solo.
- **Una sección vacía** (sin scripts, sin maquetas, sin novedades) no se esconde: la guía es de un solo globo, que dice qué va a haber y cuándo aparece. Maqueta: `diseno/pantallas/guia-scripts-vacia.html`. **Ejecutar** sin nada que abrir no tiene botón al que apuntar: su fila dice «Cuando tu proyecto tenga algo para abrir» y no se abre.
- **Lo que queda afuera:** un botón de ayuda en cada sección que lance su guía. Si lo quieres, es una idea aparte.

### Las guías
| Guía | Dónde | Los globos (primera línea · la segunda, en gris) |
|---|---|---|
| **Cómo se trabaja con la IA** (4) | Bandeja, después Frentes | 1, en la primera pregunta: «Una **pregunta** es lo que la IA espera de ti.» · Una decisión, una prueba o un dato. Las que frenan el trabajo van en ámbar. — 2, en un frente de la lista: «Un **frente** es una parte del proyecto con su propio camino.» · Cada uno avanza a su ritmo; a la derecha, sus pasos: el punto vacío es el que sigue. — 3, en una marca «sola»: «**sola**: la IA puede hacer ese paso sin preguntarte nada.» · Con el avance solo prendido, lo toma mientras no usas el proyecto. — 4, en el ícono de Docs: «Lo que decides queda escrito en **Docs**, con su porqué.» · Así ningún chat empieza de cero. |
| **Revisión** (3) | Revisión | 1, el ícono: «**Revisión**: lo que cambiarías de tu app, sobre la pantalla.» · Pulsa **F8** en tu app o en una maqueta, señala algo y escríbelo. — 2, los filtros: «Cada comentario llega aquí, con su captura.» · **Nuevos** esperan a la IA; **Anotados** quedaron para después; **Hechos**, resueltos. — 3, **Mandar a la IA** de un comentario (a la vista mientras lo señala): «**Mandar a la IA** lo deja citado en el chat del proyecto.» · Lo envías tú, solo o junto con otros. |
| **Diseño** (3) | Diseño | 1, el ícono: «**Diseño**: las pantallas de tu proyecto, antes de construirlas.» · La IA las dibuja como maquetas; las miras y las comentas con F8. — 2, una maqueta: «Toca una maqueta para verla en grande.» · Se puede usar: los botones y los menús responden, como en la app. — 3, la pestaña Sistema: «**Sistema**: los colores y las piezas de tu app.» · Cada una dice para qué sirve; así todas las pantallas se ven iguales. |
| **Novedades** (2) | Novedades | 1, el ícono: «**Novedades**: lo que la IA hizo sola mientras no estabas.» · Los últimos siete días, uno por bloque; el punto avisa que hay algo sin ver. — 2, una novedad abierta: «Toca uno para ver qué cambió.» · Desde ahí abres su pregunta, el documento o el cambio en Git. |
| **Scripts** (2) | Scripts | 1, el ícono: «**Scripts**: lo que corres a mano, un botón cada uno.» · La IA los escribe y los tiene al día; no hace falta saber comandos. — 2, el triángulo de uno: «El triángulo lo **ejecuta**, en una consola aquí adentro.» · Si una pregunta necesita uno, lo trae con su botón. |
| **Ejecutar** (2) | La sección abierta | 1, el botón Ejecutar de la barra: «**Ejecutar Alfa** abre tu app, la que está al día.» · Cada cambio de la IA entra solo; si está abierta, al cerrarla. — 2, el botón de Proyectos: «También está en Proyectos, en el menú de su tarjeta.» · Aparece cuando el proyecto ya tiene algo para abrir. |
| **Biblioteca** (2) | Biblioteca (sin proyecto) | 1, el ícono: «**Biblioteca**: lo que Iridium sabe de diseño y desarrollo.» · La IA la consulta antes de diseñar una pantalla o armar las pruebas. — 2, un catálogo: «Un **catálogo** trae opciones para que elijas tú, como un estilo.» · Las recetas y las guías son para la IA; leerlas es opcional. |
| **Ajustes** (4) | Ajustes; cada paso abre su pestaña | 1, Capacidades: «**Capacidades**: lo que la IA puede hacer además de escribir.» · Avanzar sola, usar tu navegador o la PC; apagado hasta que lo prendas. — 2, IA: «**IA**: con qué cuenta trabaja y qué modelo usa.» · También su nombre, su color y cómo te explica las cosas. — 3, Apariencia: «**Apariencia**: el tema, el acento y el tamaño de la letra.» · Y tu mascota, si quieres una. — 4, Celular: «**Celular**: contesta las preguntas desde el teléfono.» · Te avisa cuando algo frena o el avance solo termina. |

### Lo que cambió al construirlas (DE-I4, 2026-12-17)
- **Novedades, globo 2:** la app no abre una novedad al tocarla (tiene **Ver en la Bandeja** cuando dejó preguntas), así que dice «Cada línea dice qué hizo y en qué frente.» · «Si dejó preguntas, **Ver en la Bandeja** te lleva a ellas.».
- **Biblioteca, globo 2:** la biblioteca todavía no tiene catálogos, así que señala una entrada: «Cada **entrada** es una receta, una guía o un catálogo.» · «Las recetas y las guías son para la IA; un catálogo trae opciones para que elijas tú.». Cuando haya un catálogo, lo señala a él.
- **Ejecutar:** el globo 1 dice «**Ejecutar** abre tu app…» (el nombre de la app está en el botón) y el 2, «También está en Proyectos: clic derecho en su tarjeta.» (la tarjeta no tiene un botón de menú).
- **Revisión sin comentarios** también es una sección vacía: un globo, «Todavía no hay comentarios: pulsa **F8** en tu app o en una maqueta y escribe qué cambiarías.». Lo mismo Diseño sin maquetas y Novedades sin novedades, como Scripts.
- **Cómo se trabaja con la IA:** en el globo, «Guía · Cómo se trabaja» (el nombre entero no entra en la cabecera).

### Ideas, la Tienda y Enlaces (T-311, 2026-12-31)
Tres guías más, con la misma forma. Son del inicio: no necesitan un proyecto.

| Guía | Los globos (primera línea · la segunda, en gris) |
|---|---|
| **Ideas** (4) | 1, el ícono: «**Ideas**: anota lo que se te ocurra, aunque no esté claro.» · Un enlace que pegues queda en **Para revisar**; su tilde dice que ya lo viste. — 2, una idea: «Toca una idea para abrirla y **aprobarla** o **rechazarla**.» · Con clic derecho, la mueves al proyecto que le toca. — 3, la misma (o su campo de comentario, si ya hay una abierta): «Abierta, le dejas un **comentario** a la IA.» · Te responde en la misma idea cuando trabaje; el renglón dirá **Con respuesta**. — 4, su botón de enviar: «Este botón la cita en la conversación de al lado.» · Va con tu próximo mensaje: no se envía sola. |
| **Tienda** (2) | 1, el ícono: «**Tienda**: las apps hechas con Iridium, para instalar en esta PC.» · La última publicada va primero; **Versión nueva** avisa que puedes actualizarla. — 2, la primera app: «Toca una app para ver su ficha.» · Trae su última versión y sus capturas. Desde ahí la **instalas** y después la **abres**. |
| **Enlaces** (4) | 1, el ícono: «**Enlaces**: lo que guardas para mirar después, de todos tus proyectos.» · Cada uno con su nombre; la IA le suma un resumen cuando se lo pides. — 2, un enlace: «Toca uno para ver su ficha: tu nota, sus temas y proyectos.» · Ahí, el tilde **En uso** marca los que te sirven: tienen su propio filtro. — 3, el interruptor: «Con esta sección abierta, copiar un enlace ya lo **anota**.» · Suena un tic y aparece en la lista; con el interruptor apagado, no. — 4, el filtro Historial: «Los que descartas pasan al **Historial**, con su porqué.» · Si vuelves a copiar uno, Iridium te avisa que ya lo tuviste. |

- **Vacías**, un globo: Ideas, «Cuando anotes una, la abres para comentarla, aprobarla o moverla a un proyecto.»; la Tienda, «Cada app aparece aquí al publicarse; la tocas para ver su ficha e instalarla.»; Enlaces, «Todavía no hay: con esta sección abierta, copia un enlace y se anota solo.». La Tienda espera a terminar de cargar antes de decidir si está vacía.
- **La lista, a la vista:** al empezar, Ideas vuelve a Todo, la Tienda cierra la ficha abierta, y Enlaces deja de buscar y pasa a un filtro que tenga alguno. Lo que quedó más abajo se trae a la vista.
- **Sin Tienda** (una Iridium sin catálogo), su fila no aparece, como la sección.

### Para el diseño técnico
- Es la misma guía de la demo (`GuiaDemo` y el globo), con un guion por guía como datos: a qué marca apunta cada paso, qué dice y qué sección abre. Cada lugar suma su marca `data-demo` (las de la barra, `seccion-revision`, `seccion-diseno`, `seccion-novedades`, `seccion-scripts`, `seccion-biblioteca`, `ejecutar`, y las de adentro: los filtros de Revisión, una maqueta, la pestaña Sistema, una novedad, el triángulo de un script, un catálogo, las pestañas de Ajustes), y la prueba automática recorre cada guía y falla con el nombre de la marca que falte, como la de la demo.
- «Vista» se guarda en `demo.json`, de cada PC.
- Si el globo apunta a algo que aparece al pasar el mouse (Mandar a la IA, Ver), queda a la vista mientras lo señala.
