# La IA que usa la PC en continuo: Skydive de OpenAI (2026-12-22)

**Para:** saber a tiempo si cambia el rumbo de Iridium (T-276, idea del usuario). Es una lectura: no cambia nada de la app. Notas propias, con enlaces.

## En corto
- Existe, y es como lo contaste: el nombre es **Skydive**, OpenAI lo presentó el 2026-12-14 y ve la pantalla como un video, también mientras actúa, en vez de captura → acción → captura.
- **Iridium hoy no lo puede usar:** vive dentro de la app de escritorio de ChatGPT. El anuncio no nombra una API, ni Codex por línea de comandos, ni el `app-server` con el que Iridium habla con Codex.
- **Imitarlo con Claude no conviene:** mandarle una captura por segundo llenaría la conversación en unos 5 a 15 minutos, y seguiría sin ser continuo.
- **No reemplaza a Iridium.** Cambia cómo la IA maneja una app con pantalla, no cómo se dirige un proyecto. Donde más le serviría a Iridium es en las pruebas: que la IA recorra la app en vivo.

## Qué es
| | Lo que dice OpenAI | Lo que dicen otros, sin confirmar |
|---|---|---|
| Cómo funciona | Un video en vivo de todo el escritorio y la voz entran directo al modelo; puede empezar mientras todavía le hablas | |
| Modelo | «La familia GPT-6», sin decir cuál | GPT-6.1 Terra (DataCamp y Decrypt) |
| Velocidad | OSWorld 2.1: unos 2 minutos por tarea contra 11 de su uso de la PC anterior. Entre ver algo nuevo y hacer clic, 17 veces más rápido | No hay una medición independiente |
| Precisión | «Similar» a la de antes, sin número | |
| Dónde | App de ChatGPT: Mac desde el 14 y **Windows desde el 18 de diciembre** | |
| Quién | Pro (todavía no en el Espacio Económico Europeo, el Reino Unido ni Suiza) y Business Premium. Para Windows no aclara planes ni regiones | Plus no lo incluye |
| Control | El mouse del usuario manda siempre. Antes de enviar un mensaje o borrar algo para siempre, pide revisar y espera unos segundos | |
| Privacidad | No guarda el video ni el audio. Puede guardar el texto de lo dicho, un resumen de la pantalla y las acciones si lo marca un control de seguridad | |

**Lo que gasta.** Sale del mismo límite que ChatGPT y Codex, también mientras escucha. Usando toda la semana solo en esto alcanza para unas 5 horas con Pro 100, 10 con Pro 200, 25 con Pro 500 y 5 con Business Premium. En su modo más rápido, solo en Pro 500, 2,7 horas.

## Cómo está Iridium hoy
- **Con Claude:** de a pasos, con Windows-MCP (`capacidades-del-motor.md` › 3). La documentación de Anthropic describe el uso de la PC como pedidos y capturas; en la parte leída no aparece el video en vivo.
- **Con Codex:** su uso de la PC de siempre, también de a pasos (T-264, D-346). No es Skydive.

**Medido en esta PC** (45 conversaciones guardadas de Claude Code, 96 pasos con la PC; medianas):

| | |
|---|---|
| Un paso, desde que la IA lo pide hasta que responde de nuevo | 3,1 segundos |
| Lo que suma una captura a la conversación | unos 3.050 tokens |
| Lo que suma un clic | unos 25 tokens |
| Lo que ya pesaba la conversación, que se relee en cada paso | unos 122.000 tokens |

Son pocas y mezclan tareas distintas: sirven para el orden de magnitud. Cuentan solo los pasos con una sola herramienta.

## Cuánto costaría hacerlo en Iridium
**Con Claude, mandando capturas seguidas** (cuenta, no medición; precio de la API de Opus 5.6, 4 dólares por millón de tokens de entrada, solo como referencia porque Iridium usa la suscripción):

| | Captura como las de hoy (3.050 tokens) | Captura chica (1.000 tokens) |
|---|---|---|
| Una por segundo, por minuto | 183.000 tokens, unos 0,73 dólares | 60.000 tokens, unos 0,24 dólares |
| Llena una conversación de 1 millón en | unos 5 minutos y medio | unos 17 minutos |

Eso es solo lo nuevo: falta sumar lo que se relee en cada pedido, lo que escribe la IA y los resúmenes al llenarse. Tampoco sería continuo, porque cada respuesta tarda unos 3 segundos y en ese rato la IA no ve nada. El límite no es solo el precio: hace falta un modelo hecho para recibir video, como sospechabas.

**Con Codex:** no hay nada que conectar mientras siga solo en la app de ChatGPT. Si llega al `app-server`, el trabajo del lado de Iridium se podrá medir recién ahí. El gasto saldría del mismo límite que usa Codex para programar.

**Usarlo por fuera:** con un plan que lo incluya, Skydive podría manejar Iridium como cualquier otra ventana. No se probó. Sin un arreglo nuevo, Iridium no sabría que la PC está ocupada: el turno de la PC (T-166, T-234) solo ordena a las IA que abre Iridium.

## Qué cambiaría en Iridium si se vuelve lo normal
**Lo que seguiría igual:** los documentos, las decisiones, las preguntas, el trabajo en paralelo y el avance solo. Para programar, la IA lee y escribe archivos, y ver la pantalla más rápido no mejora eso.

**Lo que cambiaría:**
1. **Las pruebas.** El evaluador podría recorrer una app en vivo y notar lo que una captura no muestra: una animación trabada, un parpadeo, una demora. Te quedarían menos casillas. Es donde más se ganaría.
2. **El turno de la PC.** Hoy se pide antes de cada herramienta. Con una IA mirando todo el tiempo habría que darlo por tramos, con un botón a la vista para frenarla.
3. **El gasto.** Se mediría en minutos, no en pasos: haría falta un tope por tarea y que el avance solo no lo prenda sin permiso.
4. **La privacidad.** La IA vería todo el escritorio todo el tiempo, también lo que no es del proyecto. Pediría un permiso aparte de «Usar la PC».
5. **Las apps sin conector.** Lo que hoy pide un plugin o un conector podría hacerse manejando la app. Para lo repetido, el conector seguiría siendo más barato y seguro.

## Cuándo volver a mirarlo
Con que pase una de estas:
- OpenAI lo ofrece en la API, en Codex por línea de comandos o en el `app-server`.
- Anthropic saca un uso de la PC con video en vivo, o Claude Code trae el uso de la PC en Windows.
- Aparece una medición independiente con la tasa de acierto, no solo la velocidad.

**Recomendación:** no cambiar el rumbo ni construir nada ahora.

## Fuentes
Leídas el 2026-12-22:
- [OpenAI: Meet Skydive](https://openai.com/index/meet-skydive/), el anuncio, con la actualización de Windows del 18 de diciembre. Los números de velocidad y de horas son suyos.
- [OpenAI: Computer Use](https://learn.chatgpt.com/docs/computer-use): el uso de la PC de siempre, que en Windows va en primer plano.
- [Decrypt](https://decrypt.co/385095/openai-skydive-chatgpt-control-your-computer-real-time) y [DataCamp](https://www.datacamp.com/blog/openai-skydive).
- [Anthropic: computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool.md): 1.000 a 1.800 tokens por captura. Se leyó la mayor parte de la página, no el final.

Solo por el resumen del buscador: [qué planes no lo incluyen y que no hay API anunciada](https://wokey.ai/skydive-usage-limits).
