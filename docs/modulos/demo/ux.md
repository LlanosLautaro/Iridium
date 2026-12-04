# UX del módulo: Demo

**Fecha:** 2026-12-03
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` (D-261), `investigacion.md` › Lo que se recomienda (D-258).

Las maquetas están en Diseño, grupo **Demo (propuesta)**: el cartel de Inicio (`demo-inicio`), un paso por maqueta (`demo-paso-1` a `demo-paso-6`), los cortes (`demo-corte`), el cierre (`demo-fin`) y la capacidad (`demo-capacidades`). Lo propio (el globo, la marca y el cartel) está en `pantallas/demo.css`. Se miran en la Q de este paso.

## Puntos de entrada y salida
- **La primera vez, en una PC sin proyectos** (D-261): Proyectos muestra el cartel en lugar de la grilla vacía, con el nombre del modelo, cuánto gasta, **Cambiar**, **Ver la demo**, **Ver la versión grabada** y **Ahora no**. Debajo, una línea dice que la demo queda en Ajustes › Capacidades. Con «Ahora no» o con el primer proyecto, el cartel no vuelve en esa PC.
- **Siempre:** Ajustes › Capacidades › **Demo**, después de Usar la PC: la misma línea del modelo con Cambiar, **Ver la demo** (secundario: en Ajustes no hay principal) y **Ver la versión grabada**. Ver la demo cierra Ajustes y pasa por el cartel; si queda un proyecto de prueba, el cartel pregunta antes **Empezar de nuevo** o **Hacerla con otro proyecto**.
- **Una demo a medio hacer:** al abrir Iridium, el cartel dice «Dejaste la demo en el paso 3» con **Seguir** y **Salir de la demo**.
- **Salida:** **Saltar la demo** en cada globo (menos el último) o **Terminar** en el paso 6; las dos abren el cuadro final, **Borrar** o **Quedármelo**.

## Historias de usuario
- DM-H1: Como alguien que acaba de instalar Iridium, quiero ver el circuito entero funcionando antes de empezar con lo mío.
  - [ ] En una PC sin proyectos, Proyectos ofrece la demo; con proyectos, nunca aparece sola.
  - [ ] El cartel dice con qué modelo trabaja y cuánto gasta antes de que toque nada: «Con Claude Haiku 5.5: casi nada de tu plan» o «Con GPT-6-Luna: cerca del 1 % de tu uso gratis del mes» (D-258).
  - [ ] Los seis pasos van con un globo que señala dónde tocar y dice «Paso N de 6» con seis puntos.
- DM-H2: Como persona que mira la demo, quiero que nada se mande ni gaste sin que yo lo toque.
  - [ ] En los pasos 2 y 4 el pedido queda citado en el compositor, como una ficha «Demo · Empezar con la idea» (D-196), y el globo señala **Enviar**.
  - [ ] **Cambiar** muestra los modelos de las dos IA con el recomendado marcado y lo que gasta cada uno (o «No sé cuánto gasta este modelo»); vale solo para el proyecto de prueba.
- DM-H3: Como persona con poca experiencia, quiero que la demo no se trabe aunque falle la IA.
  - [ ] Un corte, el uso acabado o 4 minutos sin lo esperado cambian el globo (rojo para el corte y el uso; ámbar para la espera) con **Seguir con la versión grabada**.
  - [ ] La versión grabada sigue desde ese paso y respeta lo que contesté.
- DM-H4: Como usuario de Iridium, quiero repetir la demo o mostrársela a alguien sin buscarla.
  - [ ] Ajustes › Capacidades › Demo la abre cuando quiera, con o sin IA.

## Los globos, paso a paso
Un globo es como un menú que habla: el fondo elevado, el borde fuerte, la sombra del menú y una punta hacia lo que señala. Arriba, «Paso N de 6 · nombre» y los seis puntos (hechos en gris, el de ahora en blanco). Una frase en blanco dice qué hacer; una en gris, por qué. Abajo, **Saltar la demo** siempre a la izquierda y, si el paso avanza con un toque, su botón a la derecha. Lo señalado lleva un borde blanco que late despacio (quieto con movimiento reducido).

| Paso | Dónde está y qué señala | Qué dice | Avanza |
|---|---|---|---|
| 1 | Proyectos, al lado de la tarjeta «Demo — Lista de compras» (con la pastilla «demo») | Iridium la creó con Nuevo proyecto y anotó la idea; también está en Ideas | **Siguiente** |
| 2 | Bandeja (vacía), apuntando a **Enviar** del compositor, con la ficha del pedido | Tocá Enviar; nada se manda solo; tarda cerca de un minuto | Cuando la pregunta llega a la Bandeja |
| 3 | Debajo de la pregunta Q-1 en la Bandeja | Elegí A o B y Enviar; las dos sirven | Cuando la respuesta queda guardada |
| 4 | Bandeja con Q-1 contestada, junto a la conversación | Mandaste «Seguí con lo que contesté»; lo que hace ahora con el reloj («Escribiendo index.html · 0:42») | Solo, cuando la prueba llega a la Bandeja |
| 5 | Junto a la prueba Q-2, con **Abrir la lista** | Abrila, usala y tildá lo que anduvo; así se prueba sin leer código | Cuando la prueba queda contestada |
| 6 | Mapa del proyecto, al lado de la idea nueva «Que se pueda cambiar el orden» | Lo hecho y lo que sigue; el avance solo la tomaría (la demo no lo prende); en una línea cada uno, Diseño, Git, Skills y la Biblioteca, el celular | **Terminar** |

**Un cambio a la definición:** el paso 5 decía «señala Abrir». Abrir la página no tiene un botón propio en Iridium, así que lo trae el globo: **Abrir la lista** abre el `index.html` del proyecto de prueba en el navegador. Así no depende de que la IA escriba bien un enlace.

**Los pedidos** (D-258): los dos llevan el molde de `tools/probar-demo.ts` (las líneas exactas de la pregunta o de la prueba, la idea anotada y qué no hacer). La ficha muestra solo el nombre; el pedido entero, al pasar el mouse. La sesión de la demo no suma «lo que te espera».

## Lo que el globo necesita encontrar
Cada lugar que señala lleva una marca fija en la app (`data-demo`), la misma que usa la prueba automática para avisar si una pantalla cambió y el globo quedó señalando algo que ya no está:

| Marca | Dónde | Paso |
|---|---|---|
| `tarjeta-proyecto` | La tarjeta del proyecto de prueba en Proyectos | 1 |
| `enviar` | El botón Enviar del compositor | 2 y 4 |
| `pregunta` | La pregunta de la demo en la Bandeja | 3 |
| `prueba` | La prueba de la demo en la Bandeja | 5 |
| `idea-nueva` | La idea anotada en el Mapa del proyecto | 6 |
| `capacidad-demo` | La fila Demo en Ajustes › Capacidades | — |

Si la marca no está en pantalla (se cerró la conversación, se cambió de sección), el globo queda en una esquina de la sección con un **Volver** que lleva al lugar.

## Estados
- **Cortes** (`demo-corte`): «Se cortó la conexión con Claude» con **Reintentar** y **Seguir con la versión grabada**; «Se acabó tu uso de 5 horas de Claude. Vuelve a las 18:40» solo con la grabada; «Está tardando más de lo normal» a los 4 minutos, con **Esperar** y la grabada (que frena la IA).
- **Sin sesión de ninguna IA:** el cartel cambia la línea del modelo por «Sin sesión de Claude ni de ChatGPT» con **Iniciar sesión**; Ver la demo queda deshabilitado y **Ver la versión grabada** pasa a principal.
- **Sin modelo barato:** «No encontré un modelo barato; uso el de siempre, que puede gastar más», con Cambiar.
- **Versión grabada:** la conversación dice «grabada» debajo del título y el globo del paso 4 dice «Versión grabada · no gasta» en lugar del reloj.
- **Al terminar o al saltar** (`demo-fin`): «Listo», con **Borrar** (a la papelera de Windows, y quita su conversación) y **Quedármelo** (principal: no borra nada sin pedirlo).

## Flujos
1. Primera vez en una PC nueva → Proyectos con el cartel → Ver la demo → Iridium crea el proyecto y abre el paso 1 → Siguiente → el proyecto abierto en la Bandeja con el pedido citado → Enviar → la pregunta aparece → contesta → Enviar el segundo pedido → la prueba aparece → Abrir la lista, la usa, tilda y envía → Mapa → Terminar → Quedármelo.
2. Con la IA trabajando en el paso 4, se corta → el globo en rojo → Seguir con la versión grabada → la página grabada con lo que contestó → paso 5.
3. Un usuario de Iridium → Ajustes › Capacidades › Demo → Ver la demo → el cartel pregunta Empezar de nuevo o Hacerla con otro proyecto → sigue como el flujo 1.

## Para el diseño técnico
- El globo, la marca y el cartel son piezas nuevas (paso 6 del frente): el globo se parece a la «i» (PZ, Información a pedido) pero con acciones y punta; conviene sumarlo a `piezas.css` como pieza propia.
- La pastilla «demo» de la tarjeta sale de la marca en la ficha del proyecto.
