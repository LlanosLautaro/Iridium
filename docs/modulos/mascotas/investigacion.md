# Investigación del módulo: Mascotas

**Fecha:** 2026-12-13
**Base:** las preguntas abiertas de `definicion.md`; S-15 (`spikes/S-15-mascotas/`, medido en esta PC con Electron 44).

## Preguntas y respuestas
| Pregunta (de la definición) | Respuesta | Fuente | Estado |
|---|---|---|---|
| Cómo se dibuja y se anima para que cambiar de animación sea instantáneo: un archivo con las diez o uno por animación | **Un solo archivo SVG con las diez**, cada una en un grupo con su nombre (`<g class="estado" id="leyendo">`); Iridium lo muestra como imagen y elige cuál se ve con el final de la dirección (`mascota.svg#leyendo`). El estado nuevo se ve en 7 a 15 ms. Sin nombre, Dormida. La vista previa con las diez es diez veces la misma imagen, cada una con su nombre | S-15 | resuelta |
| Cómo mostrar un SVG escrito por la IA sin que pueda ejecutar nada, sin perder sus animaciones | **Como imagen (`<img>`), nunca dentro de la página.** Una imagen SVG no corre código ni pide nada a internet: el dibujo malo de la prueba (script, `onload`, `@import`, imágenes, `iframe`, enlaces) no hizo ningún pedido, y las animaciones CSS siguen andando. Limpiado con DOMPurify y puesto en la página, **se escaparon tres pedidos** a internet: se descarta | S-15 | resuelta |
| Cuánto pesa en la ventana tener la mascota animada un turno largo | Nada que se note: una animada, 0,6 % de CPU (todos los procesos de Iridium); las diez de la vista previa, 1,1 % | S-15 | resuelta |
| Cómo respeta «menos movimiento» lo que dibuja la IA | **Lo asegura Iridium al servir el archivo**: el dibujo dentro de una imagen no se entera del ajuste de Windows (en la prueba siguió moviéndose). Con el ajuste prendido, Iridium le agrega al final una regla que frena toda animación, y queda la pose quieta del estado | S-15 | resuelta |

## Lo que apareció y la definición no preguntaba
- **Los colores del tema tampoco los ve la imagen.** La definición pide que las mascotas usen los colores del tema (negro y tema propio). Dentro de una imagen no llegan los de la página; Iridium los agrega al servirla, como la regla de menos movimiento. El dibujo usa `var(--…)` con un color de reserva, y al cambiar de tema la dirección cambia para que se vea enseguida.
- **El repaso de «qué sobra» sigue haciendo falta**, pero para avisar, no para defender: la definición pide que Iridium diga qué trae de más (código, enlaces de afuera) para pedirle a la IA que lo saque. Se lee el SVG en el proceso principal y se listan los elementos y atributos que no son dibujo; aunque se le escape algo, como imagen no corre.

## Lo que se recomienda para el diseño técnico
1. **El archivo:** `mascota.svg` en su carpeta (las de Iridium, en la app; las propias, en los datos de Iridium, como el tema propio), con los diez estados como grupos con id fijo (`pensando`, `leyendo`, `escribiendo`, `consola`, `probando`, `afuera`, `delegando`, `festeja`, `espera`, `dormida`) y la regla de la plantilla: `.estado{display:none} .estado:target{display:inline}` y Dormida cuando no hay nombre.
2. **Un protocolo propio** (`mascota://`), como `maqueta://` de Diseño: sirve solo `mascota.svg` de las carpetas de mascotas, agrega al final los tokens del tema actual y, con menos movimiento, la regla quieta. La política de contenido de la ventana suma `mascota:` a `img-src`.
3. **Cambiar de estado** es cambiar el final de la dirección de la imagen; el nombre del paso del turno (T-141) se traduce con la tabla de `propuesta.md` › Lo que hace la mascota.
4. **La guía de Crear la mía** (como la del tema): un solo archivo, los diez grupos con esos ids, animaciones CSS (sin JavaScript ni SMIL con eventos), colores con `var(--…)` de los tokens y un color de reserva, nada de afuera. La vista previa usa el mismo protocolo, así que lo que ve el usuario es lo que va a ver en el chat.
5. **El repaso de lo que sobra:** `script`, `foreignObject`, atributos `on…`, `href` a algo que no empieza por `#`, `@import` y `url(` hacia afuera. Con `@xmldom/xmldom` (ya está entre las librerías que trae Iridium, sin declarar) o una lectura propia; se elige en el diseño técnico.

## Recursos reutilizables
| Recurso | Qué resuelve | Licencia | Actividad | Uso decidido |
|---|---|---|---|---|
| SVG con animaciones CSS en un `<img>` | Dibujo animado, aislado y liviano | estándar web | Chromium de Electron 44 | Se usa |
| `:target` y `:has` dentro del SVG | Elegir el estado por la dirección | estándar web | Chromium de Electron 44 | Se usa |
| Protocolo propio de Electron (`protocol.handle`) | Servir solo las mascotas, con el tema y la pose quieta | MIT (Electron) | ya en Iridium (`maqueta://`, plugins) | Se usa |
| DOMPurify | Limpiar el SVG para ponerlo en la página | Apache-2.0 / MPL-2.0 | 3.5.1 | No: deja pasar pedidos a internet (S-15) |
| Lottie, Rive | Animaciones ricas | MIT | — | No (definición › Won't) |

## Spikes realizados
| ID | Pregunta | Resultado | Ubicación |
|---|---|---|---|
| S-15 | ¿Cómo se anima un SVG con diez estados, se cambia al instante, respeta menos movimiento y se muestra seguro el que escribe la IA? | Un archivo con los diez como imagen, elegido por la dirección (7–15 ms, 0,6 % de CPU); la imagen no corre nada ni pide afuera; menos movimiento y los colores del tema los agrega Iridium al servir; limpiar y poner en la página se descarta | `spikes/S-15-mascotas/` |

## Impacto en la definición
- **Nada de lo prometido cambia.** Los criterios de éxito (cambiar en menos de un segundo, no gastar uso, menos movimiento, no ejecutar nada) se cumplen con lo medido.
- **Se precisa:** «se muestra como dibujo, sin poder ejecutar nada» quiere decir como imagen; el aviso de «qué sobra» es un repaso para pedirle a la IA que lo saque, no la defensa.
- **Se suma** al Must de las mascotas de Iridium: los colores del tema llegan porque Iridium los agrega al servir.
