# UX del módulo: Demo

**Fecha:** 2026-12-04 (rehecha con Q-388, D-269; la primera versión, del 2026-12-03, en el historial de git)
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` (D-261), `investigacion.md` › Lo que se recomienda (D-258) y D-269, que cambia los pasos.

Las maquetas están en Diseño, grupo **Demo (propuesta)**: el cartel de Proyectos (`demo-inicio`), un paso por maqueta (`demo-paso-1` a `demo-paso-11`), los cortes (`demo-corte`), el cierre (`demo-fin`) y la capacidad (`demo-capacidades`). Lo propio (el globo, la marca y el cartel) está en `pantallas/demo.css`.

## La idea (D-269)
La demo es una **guía que va diciendo qué tocar**, sobre la app de verdad: la persona crea su proyecto, le cuenta a la IA una idea con sus palabras, contesta las preguntas que la IA le hace sobre esa idea, prueba lo que armó y después da una vuelta corta por las secciones. Iridium no hace nada por ella: cada paso lo hace la persona, tocando lo mismo que va a tocar mañana con un proyecto suyo.

Dos partes, para que no se sienta larga:
1. **Tu primer proyecto** (7 pasos, haciendo): crear, ponerle nombre, contar la idea, ver a la IA trabajar, contestar, que siga, probar.
2. **Conocer Iridium** (4 pasos, mirando): Frentes, Ideas, Docs y Git.

**Cómo hablan los globos:**
- Una sola cosa para hacer por globo, en la primera frase y en blanco («Tocá **Nuevo proyecto**»). Debajo, en gris, para qué sirve, en una o dos frases.
- Habla Iridium, en voseo como el resto de la app («vamos a crear»); a la IA la nombra en tercera persona («la IA te dejó preguntas»), así no se confunde quién es quién.
- Entendible antes que vendedor: nada de «potente» ni «increíble»; lo que pasa y para qué.
- Lo que hay que tocar **late** con un borde en el acento y su brillo (quieto con movimiento reducido); lo que se nombra sin tocarlo (la ficha Demo) lleva un borde punteado.

## Puntos de entrada y salida
- **La primera vez, en una PC sin proyectos** (D-261): Proyectos muestra el cartel «¿Te muestro cómo se usa?» en lugar de la grilla vacía, con las dos partes, el modelo y cuánto gasta, **Cambiar**, **Ver la demo**, **Ver la versión grabada** y **Ahora no**. Con «Ahora no» o con el primer proyecto, el cartel no vuelve en esa PC.
- **Siempre:** Ajustes › Capacidades › **Demo**: la línea del modelo con Cambiar, **Ver la demo** y **Ver la versión grabada**. Si ya se hizo, lo dice: aquel proyecto queda como está y la demo empieza con uno nuevo.
- **Una demo a medio hacer:** al abrir Iridium, el cartel dice «Dejaste la demo en el paso 5» con **Seguir** y **Salir de la demo**.
- **Salida:** **Saltar la demo** en cada globo o **Terminar** en el último; los dos abren el cuadro final, **Borrar** o **Quedármelo**.

## Historias de usuario
- DE-H1: Como alguien que acaba de instalar Iridium, quiero aprender a usarlo haciéndolo, con algo mío.
  - [ ] En una PC sin proyectos, Proyectos ofrece la demo; con proyectos, nunca aparece sola.
  - [ ] Cada globo dice una sola cosa para hacer y lo que hay que tocar late; la demo avanza cuando lo hago.
  - [ ] El proyecto lo creo yo con Nuevo proyecto y la idea la escribo yo; las preguntas de la IA son sobre mi idea.
- DE-H2: Como persona que mira la demo, quiero que nada se mande ni gaste sin que yo lo toque.
  - [ ] El cartel dice con qué modelo trabaja y cuánto gasta antes de empezar.
  - [ ] Lo que se le pide a la IA para que la demo sea corta va como una ficha a la vista en mi mensaje («Demo · Algo chico, para probar»), con el pedido entero al pasar el mouse; lo mando yo (D-196).
- DE-H3: Como persona con poca experiencia, quiero que la demo no se trabe aunque falle la IA.
  - [ ] Un corte, el uso acabado o 4 minutos sin lo esperado cambian el globo con **Seguir con la versión grabada**, que dice que sigue con una idea de ejemplo.
- DE-H4: Como persona nueva, quiero saber dónde está cada cosa sin leer un manual.
  - [ ] La segunda parte me hace tocar Frentes, Ideas, Docs y Git, y en cada una me dice en una o dos frases para qué sirve.
- DE-H5: Como usuario de Iridium, quiero repetir la demo o mostrársela a alguien sin buscarla.
  - [ ] Ajustes › Capacidades › Demo la abre cuando quiera, con o sin IA.

## Los globos, paso a paso
El globo es un menú que habla: el fondo elevado, el borde fuerte, la sombra del menú y una punta hacia lo que señala. Arriba, la parte y el paso («**Tu primer proyecto** · 3 de 7») y un punto por paso de esa parte. Abajo, **Saltar la demo** siempre a la izquierda y, si hace falta, un botón propio a la derecha. Casi ningún paso tiene **Siguiente**: se avanza haciendo lo que pide.

### Parte 1 · Tu primer proyecto
| # | Dónde y qué late | Qué dice (lo que se hace · para qué) | Avanza cuando |
|---|---|---|---|
| 1 | Proyectos vacío; late **Nuevo proyecto** | «Primero vamos a crear un proyecto. Tocá **Nuevo proyecto**, arriba a la derecha.» · Un proyecto es el lugar donde la IA guarda lo que hace con vos: tu idea, lo que decidiste y lo que construye. | Se abre el cuadro |
| 2 | El cuadro de Nuevo proyecto de siempre; late el nombre | «Ponele un nombre y tocá **Crear**.» · Si ya tenés una idea, usá su nombre; si no, cualquiera sirve: la idea la vas a encontrar con la IA en el paso que sigue. | El proyecto queda creado (Iridium lo marca como de la demo) |
| 3 | El proyecto abierto en la Bandeja; late el compositor, con la ficha **Demo** punteada (R-148) | «Este es el chat del proyecto: acá hablás con la IA. Contale qué te gustaría hacer, aunque todavía no lo tengas claro, y tocá **Enviar**.» · Un ejemplo: «una página para la panadería de mi barrio» o «una página sobre mi banda favorita». · La ficha Demo va adjunta: le pide a la IA que lo haga chico y te pregunte poco; nada se manda hasta que tocás Enviar. | Toca Enviar con algo escrito |
| 4 | Late la línea en vivo de la conversación; la pestaña del proyecto con la ruedita | «La IA está trabajando. Esta línea dice qué hace en cada momento, y la ruedita en la pestaña también te avisa, aunque estés en otra parte.» · Tarda cerca de un minuto; cuando necesite que decidas algo, te deja preguntas en la Bandeja y la demo sigue sola. | Las preguntas llegan a la Bandeja |
| 5 | La Bandeja con las preguntas sobre su idea; late la primera (R-149) | «Ya terminó; veamos qué sigue. La IA te dejó preguntas sobre tu idea: son decisiones tuyas. Elegí una opción en cada una y tocá **Enviar**.» · La marcada con ★ es la que recomienda la IA; si no sabés, elegí esa. | Todas quedan contestadas |
| 6 | Late **Continuar**, arriba de la conversación | «Contestaste las dos. Tocá **Continuar** para que la IA siga con lo que elegiste.» · Ahora arma la página; tarda uno o dos minutos y cuando termine te deja una prueba. | La prueba llega a la Bandeja |
| 7 | La prueba en la Bandeja, que late; el globo trae **Abrir la página** | «La página está lista. Abrila, usala un poco y tildá lo que anduvo; si algo falla, escribilo en su nota. Después, **Enviar**.» · Así probás lo que hace la IA, con casillas y sin leer código; lo que falle, lo arregla ella. | La prueba queda contestada (aprobada o con algo que falla) |

Mientras la IA trabaja en el paso 6, el globo suma la misma línea en vivo de la conversación (R-145), con el reloj.

### Parte 2 · Conocer Iridium
Al enviar la prueba, el globo dice «Probaste tu primera página. Ahora, una vuelta corta por lo demás» y hace latir **Frentes** en la barra de la izquierda. En cada sección, el globo dice para qué sirve y hace latir la que sigue: se avanza tocándola.

| # | Sección abierta | Qué dice | Late después |
|---|---|---|---|
| 8 | Frentes | Lo hecho y lo que sigue; cuando el proyecto crece, la IA lo divide en partes y las lleva de a una. | Ideas |
| 9 | Ideas | Cuando se te ocurra algo, anotalo acá aunque no esté claro: la IA lo mira, te dice qué cuesta y lo suma al plan si lo aprobás. | Docs |
| 10 | Docs | Lo que la IA sabe de tu proyecto, escrito: la idea, lo que decidiste y por dónde va. No hace falta leerlo: sirve para que la IA no se olvide de una conversación a otra. | Git |
| 11 | Git | Cada cambio de la IA queda guardado; si algo sale mal, se puede volver atrás. En una línea, lo que hay para después: Diseño, Revisión y Scripts. | **Terminar** (en el globo) |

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
| `seccion-mapa`, `seccion-ideas`, `seccion-docs`, `seccion-git` | Los íconos de la barra de secciones | 8 a 11 |
| `capacidad-demo` | La fila Demo en Ajustes › Capacidades | — |

Si la marca no está en pantalla (se cerró la conversación, se cambió de sección por otro lado), el globo queda en una esquina con **Volver**, que lleva al lugar.

## Estados
- **Cortes** (`demo-corte`): «Se cortó la conexión con Claude» con **Reintentar** y **Seguir con la versión grabada**; «Se acabó tu uso de 5 horas de Claude. Vuelve a las 18:40» solo con la grabada; «Está tardando más de lo normal» a los 4 minutos, con **Esperar** y la grabada (que frena la IA). Pueden pasar en los pasos 4 y 6.
- **Versión grabada:** no tiene IA para armar una idea cualquiera, así que usa **una idea de ejemplo**, la página de una panadería, con sus dos preguntas (los colores y qué va primero). Elegida desde el cartel, el paso 3 trae el ejemplo ya escrito y la persona solo toca Enviar. Si se pasa a ella a mitad, el globo lo dice («sigue con una idea de ejemplo») y desde ahí el proyecto queda con la panadería; lo que la persona contestó sobre el ejemplo se respeta. La conversación dice «grabada» debajo del título y el globo «Versión grabada · no gasta» en lugar del reloj.
- **Sin sesión de ninguna IA:** el cartel cambia la línea del modelo por «Sin sesión de Claude ni de ChatGPT» con **Iniciar sesión**; Ver la demo queda deshabilitado y **Ver la versión grabada** pasa a principal.
- **Sin modelo barato:** «No encontré un modelo barato; uso el de siempre, que puede gastar más», con Cambiar.
- **Una pregunta de más:** si la IA deja tres preguntas, el paso 5 espera a que estén todas contestadas; si deja una, igual.
- **Al terminar o al saltar** (`demo-fin`): «Listo», una frase de lo que es Iridium y **Borrar** (a la papelera de Windows, y quita su conversación) o **Quedármelo** (principal: no borra nada sin pedirlo).

## Flujos
1. Primera vez en una PC nueva → el cartel → Ver la demo → Nuevo proyecto → «Panadería» → Crear → escribe la idea → Enviar → la IA trabaja → contesta las dos preguntas → Continuar → la prueba → Abrir la página, tilda, Enviar → Frentes → Ideas → Docs → Git → Terminar → Quedármelo.
2. Con la IA trabajando en el paso 6, se corta → el globo en rojo → Seguir con la versión grabada → la página de ejemplo → paso 7.
3. Sin sesión → el cartel → Ver la versión grabada → el paso 3 con la idea de ejemplo escrita → sigue igual.
4. Un usuario de Iridium → Ajustes › Capacidades › Demo → Ver la demo → el cartel → sigue como el flujo 1, con un proyecto nuevo.

## Para el diseño técnico
- El globo, la marca y el cartel son piezas nuevas (paso 6 del frente): el globo se parece a la «i» (PZ, Información a pedido) pero con acciones y punta; conviene sumarlo a `piezas.css` como pieza propia.
- La pastilla «demo» de la tarjeta sale de la marca en la ficha del proyecto.
- Lo que cambia respecto de D-264, en `diseno-tecnico.md` › Ajustes de D-269.
