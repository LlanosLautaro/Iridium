# Propuesta: Mascotas

**Fecha:** 2026-12-10
**Tipo:** sección

> Paso 1 del frente. Nace de tu comentario R-193 (T-239, D-321): como las mascotas de Codex, una mascota que acompaña el turno de la IA y se mueve según lo que está haciendo.

## Qué problema resuelve
Ninguno de fondo, y lo dijiste vos: hace la app más amigable. Mientras la IA trabaja, el chat muestra una línea de texto («Leyendo», «Corriendo las pruebas»). Una mascota que lee, escribe o festeja hace que ese rato se sienta acompañado y deja ver de un vistazo, sin leer, en qué anda la IA.

## Por qué ahora
Es barato: lo que la mascota necesita saber ya lo sabe Iridium. Desde T-141 cada paso de la IA tiene su nombre en palabras («Leyendo», «Editando código», «Usando la consola»…), sacado de lo que Iridium ya recibe, sin gastar uso. La mascota solo traduce ese nombre a una animación.

## Cómo encaja en el producto
- **Gasta uso una sola vez, al crear una mascota propia.** Después, moverla no gasta nada: es un dibujo con sus animaciones que Iridium reproduce según el paso del turno. Las que trae Iridium no gastan nunca.
- **Hereda el design system negro**: la mascota usa los colores del tema (los tokens), así que se ve bien también con tu tema propio (AP-I2).
- **Respeta «menos movimiento»** de Windows: con eso prendido, la mascota cambia de pose sin animarse.
- Se ve igual con Claude y con Codex: los dos dan el mismo nombre de paso.
- Fuera de este frente: el celular (se puede sumar después, con lo que el celular ya muestra del «Trabajando»).

## Lo que hace la mascota: sus estados
Los nombres de paso de hoy se juntan en pocas animaciones, para que dibujar una mascota no sea un trabajo enorme:

| Animación | Cuándo | Los pasos que la disparan |
|---|---|---|
| **Pensando** | la IA razona o escribe su respuesta, sin herramienta | (sin paso) |
| **Leyendo** | mira archivos, busca, lee una página o la biblioteca | Leyendo, Buscando, Buscando en la web, Leyendo una página, Mirando Git, Consultando la biblioteca |
| **Escribiendo** | edita código o documentos, anota algo | Editando código, Editando la documentación, Anotando una pregunta / un trabajo / una decisión, Ordenando tareas |
| **En la consola** | corre comandos, instala o arma | Usando la consola, Instalando, Armando la app |
| **Probando** | corre las pruebas o revisa | Corriendo las pruebas, Probando la app, Revisando el código, Revisando los formatos |
| **Afuera** | usa el navegador, la PC u otra herramienta | En el navegador, Usando la PC, Usando una herramienta, Usando una skill |
| **Delegando** | lanza un agente | Delegando en un agente |
| **Festeja** | guarda en Git o termina el turno bien | Guardando en Git, fin del turno |
| **Te espera** | termina dejándote una pregunta | fin del turno con una Q-n nueva |
| **Dormida** | no trabaja nadie | — |

Un paso nuevo que se sume a la lista cae en **Afuera** hasta que se le asigne otra.

## Cómo se crea: opciones (Q-n de esta propuesta)
| Opción | Qué es | A favor | En contra |
|---|---|---|---|
| **A) Unas pocas de Iridium y la tuya dibujada por la IA** (recomendada) | Iridium trae 3 o 4 mascotas listas. «Crear la mía»: le contás cómo la querés («un búho con lentes») y la IA la dibuja en SVG con sus diez animaciones; ves una vista previa con cada estado y la guardás o pedís un cambio | Anda local; la tuya gasta una vez (un paso chico, unos minutos de uso); se puede retocar pidiéndolo | Dibujada en SVG queda de estilo simple (vector, plano), no ilustración detallada |
| **B) Solo las de Iridium** | Un juego fijo para elegir | Cero uso; más rápido de hacer | No es «tu» mascota, que era la gracia de R-193 |
| **C) La tuya desde una imagen** | Subís un dibujo o foto y la IA lo pasa a SVG animado | Parte de algo tuyo | Pasar una imagen a un dibujo animable sale irregular; más intentos, más uso |

## Dónde se ve y cómo se apaga: opciones (Q-n de esta propuesta)
| Opción | Qué es | A favor | En contra |
|---|---|---|---|
| **A) En el turno del chat, junto al «Trabajando»** (recomendada) | Chica, al lado de la línea que dice qué hace la IA; se duerme al terminar | Está donde ya mirás lo que hace la IA; no tapa nada | Solo se ve con el chat abierto |
| **B) Además, en la tarjeta del proyecto** | La misma mascota chiquita en la tarjeta de Inicio mientras trabaja | Ves de un vistazo qué proyecto está en qué | Con varios proyectos trabajando a la vez, mucho movimiento en Inicio |
| **C) Flotando en una esquina de la ventana** | Siempre a la vista, en cualquier sección | La ves aunque estés en Diseño o Ideas | Tapa contenido y distrae; hay que poder moverla |

Para todas: se prende y se apaga en **Ajustes › Apariencia › Mascota**, donde también se elige cuál. Propongo que venga **apagada** hasta que la elijas, porque no todos quieren movimiento en la pantalla.

## Por qué es un frente y no una funcionalidad
- [x] Flujos de UX propios (elegir, crear con la IA, vista previa de cada estado)
- [x] Ritmo de avance propio (no frena ni depende de otros frentes)
- [ ] Dominio propio que requiere investigación (poco: cómo animar un SVG liviano)
- [ ] Se activa, instala o distribuye por separado (se prende en Ajustes)

## Alternativas
- **No hacerlo:** el «Trabajando» con su texto ya dice lo mismo. Es lo que se pierde: la parte amigable.
- **Una librería de animaciones (Lottie, Rive):** dan animaciones más ricas, pero la IA no las dibuja bien y suman peso a la app. SVG con animaciones de CSS lo dibuja la IA y corre en la PC sin nada más.

## Decisión
Seguir, si te convence: lo que falta elegir es cómo se crea y dónde se ve (las dos preguntas de esta propuesta). Con eso sigue la definición.
