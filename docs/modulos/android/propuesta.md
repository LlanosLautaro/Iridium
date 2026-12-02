# Propuesta: Android

> Paso 1 del frente (hitos 0 y 1). Junta T-9 (Iridium en el celular), T-8 (el puente PC–celular), T-13 (Dispatch) y T-14 (avisos y APK). Decidida en Q-358 (D-237).

## Qué problema resuelve
Lejos de la PC no hay Iridium. El avance solo trabaja mientras no estás, pero lo que te espera (una decisión, una prueba, una idea que se te ocurre en la calle) queda frenado hasta que volvés a sentarte. Y lo que la IA arma en la PC (un APK, un archivo) no llega solo al celular.

## Lo que no cambia
- **La IA sigue trabajando en la PC.** Claude Code, los proyectos, Git y la suscripción viven ahí; el celular no corre la IA. El celular es una ventana a tu PC: ve lo que pasa y manda lo tuyo.
- **Si la PC está apagada, el celular no tiene a quién hablarle.** Se puede mostrar lo último que vio, pero no responder ni mandar.

## Cómo encaja en el producto
- Es un **producto hermano** (`referencias/modulos.md`): otra pantalla, chica y táctil, de la misma Iridium. Hereda el design system negro, el glosario, las decisiones y el formato de los archivos: no hay una base de datos aparte, el celular lee lo mismo que la PC.
- Es el lado del celular del **puente** (T-8, D-005): los avisos de ntfy (T-14), los APK que la IA arma y los archivos y textos de un lado al otro pasan por la misma conexión.
- Toca la arquitectura (hito 5): hoy la pantalla le habla al resto de Iridium por dentro de la misma ventana; para el celular, esas mismas funciones tienen que viajar por la red. Ese cambio se registra en `05-arquitectura.md` cuando llegue el diseño técnico.

## Alternativas
| Opción | Qué es | A favor | En contra |
|---|---|---|---|
| **A) Primero en el navegador del celular, después APK** (recomendada) | La PC sirve Iridium a tu red privada (Tailscale, que ya estaba en los planes); en el celular se abre en Chrome y se instala como app. Más adelante se envuelve como APK para avisos nativos y «Compartir con Iridium» | Reusa casi toda la pantalla de hoy (está hecha en tecnología web); anda en semanas, no meses; una sola Iridium que mantener | Las pantallas de escritorio hay que adaptarlas a lo chico; hasta el APK, los avisos llegan por ntfy |
| **B) Directo una app Android propia** | Una app nueva que habla con la PC | La mejor integración con el celular desde el día uno | Es otra app entera que mantener al ritmo de Iridium; mucho más larga; choca con la verificación de desarrolladores de Android de 2027 |
| **C) Iridium entero en el celular, sin la PC** | La IA corre desde el celular por la API | No depende de la PC prendida | Pierde Claude Code, los proyectos y Usar la PC; la API se paga aparte de la suscripción; es otro producto |
| **D) Por ahora alcanza con lo de Claude** | Seguir y mandar chats desde la app de Claude (Remote Control, Dispatch, T-13) | Gratis y ya existe | No ve la Bandeja, las ideas ni los frentes: solo el chat. Sirve como complemento mientras se arma A |

## Qué se vería en el celular (para la definición)
Lo que sirve lejos de la PC, no todo Iridium:
- **Inicio:** tus proyectos, qué hace el avance solo y qué espera de vos.
- **La Bandeja:** responder preguntas, aprobar pruebas (también provisionalmente).
- **Ideas:** anotar una idea, con foto.
- **El chat de un proyecto:** seguir lo que hace la IA y mandarle algo.
- **Avisos:** una pregunta nueva, un paso terminado, un APK listo para instalar.

Fuera, por ahora: Diseño, el Mapa entero, las consolas, Ajustes y editar archivos.

## Riesgos
- **Seguridad:** abrir la PC a la red. Solo por la red privada de Tailscale (nunca a internet abierta) y con un emparejamiento la primera vez; se ve en la definición si sube el nivel de protección (hoy P2).
- **La verificación de desarrolladores de Android** (2027, `01-exploracion.md`): afecta al APK (paso de B o el final de A), no al navegador.
- **La PC dormida o apagada:** el celular avisa que no la encuentra; despertarla a distancia se evalúa aparte.

## Por qué es un frente
Tiene dominio propio (Android, la red, el emparejamiento), flujos propios (pantalla chica, táctil, avisos) y se instala por separado.

## Decisión
Opción B (Q-358, D-237): directo una app Android propia, que le habla a la Iridium de la PC por la red privada. Lo que se ve y se hace desde ella, en `definicion.md`.
