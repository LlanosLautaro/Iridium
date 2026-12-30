# Que cada pregunta traiga lo que hace falta para contestarla (T-400, T-401)

Propuesta del 2026-12-30. La miró otra IA, que no la había escrito, contra las preguntas reales y el código; lo que sigue ya lleva sus correcciones.

## El problema
La IA dice «ve aquí, haz esto» y el usuario va a mano a Scripts o a un plugin a buscar lo que nombró. Quiere que la IA controle mejor lo que se ve en Pendientes, y preguntó por la interfaz dinámica de OpenAI como idea.

## Lo medido
En las 86 preguntas que tuvo un proyecto de juego (conteo aproximado, sobre su historial):

| Qué pedía mirar o abrir | Preguntas | Qué pasó |
|---|---|---|
| Un script | 22 | 3 sin botón: la IA lo nombró de una forma que Iridium no reconoce, y el control no avisó |
| Algo dentro de un plugin (modelos 3D) | 12 | ninguna con botón: son anteriores al enlace de D-446, y ese plugin todavía no sabe abrirse en un modelo |
| Comparar imágenes | unas 5 | se ven, pero sin su nombre a la vista; en una, el orden de las imágenes no era el de las opciones |
| Un video | 3 | no se ve en la tarjeta |
| Sonidos | 2 | se escuchan en una página aparte, que se abre desde Scripts |
| Un gráfico con datos | 0 | |
| Un plugin funcionando dentro de la tarjeta | 0 | |

Además:
- Las instrucciones de una prueba («con 1, 2 y 3 cambias la cámara») están en el `Contexto:`, que arranca plegado en «Mostrar detalles» (D-044).
- Los botones y las capturas van todos juntos, lejos de la casilla o la opción a la que pertenecen.
- En el chat, un script nombrado no tiene botón.
- El celular no muestra los scripts ni dice que eso se hace en la PC.
- El framework dice que un plugin puede mostrar un sonido, pero la página de un plugin no sirve archivos de audio.

## Lo que hacen otros
- **OpenAI, Intelligent UI** (diciembre de 2026, con GPT-6): ChatGPT contesta con gráficos, formularios y botones armados con una biblioteca de componentes propia. Según lo publicado, no está en su API ni en Codex, así que Iridium no puede usarla. No se encontró la página oficial: sale de [un artículo](https://dev.to/paullovelace/openai-gpt-6-is-rolling-out-to-everyone-chatgpt-now-answers-with-interactive-interfaces-100p) y de resúmenes de prensa.
- **[A2UI](https://a2ui.org/), [OpenUI](https://github.com/thesysdev/openui) y [json-render](https://signals.snowplow.io/learning/generative-ui/json-render-explained)**: la misma idea, abierta. La app registra sus piezas y la IA solo elige cuáles poner y con qué datos.
- **Lo que sirve de ahí:** la IA elige la pieza e Iridium la dibuja con su diseño. Iridium ya lo hace con imágenes, maquetas, sitios, scripts y plugins; faltan piezas y ponerlas en su lugar, no otra tecnología.

## La propuesta
**1. Arreglo (T-400).** Reconocer las otras formas de nombrar un script, solo si el nombre es el de uno que existe, y que el control marque el que no se reconoce y la sección citada que no existe.

**2. Todo a mano (T-401, primera parte).**
- En una prueba o una tarea, las instrucciones a la vista. En una decisión siguen plegadas (D-325).
- Cada botón, imagen o maqueta junto a la casilla o la opción que lo nombra; lo del contexto, arriba. Sin formato nuevo: alcanza con dónde está escrito, y el framework pide citarlo ahí. En una opción, el botón va fuera de lo que se marca.
- El nombre de cada imagen, a la vista.
- En el chat, el botón de un script nombrado.
- En el celular, el nombre del script y «esto se hace en la PC».

**3. Videos y sonidos (T-401, segunda parte).** Reconocidos por su ruta, con un reproductor en la tarjeta y tope de peso; varios sonidos seguidos ya sirven para comparar. Corregir de paso el audio en los plugins.

**4. La colección de piezas (D-457, elegida por el usuario en Q-593).** Piezas y funciones ya hechas, en la Biblioteca, que comparten todos los proyectos: la IA elige cuál poner y con qué datos, no las programa cada vez. Menos botones y más ver: lo que se mira va en chico y un clic lo agranda; un modelo 3D va como miniatura y se abre en grande y en 3D ahí mismo (cambia D-434 para las preguntas). La propuesta original la dejaba para más adelante. A cuidar en el diseño: una página libre abre más de lo que conviene de la carpeta del proyecto, y cada pieza suma algo que la IA puede escribir mal.
