# S-15 — La mascota: animar un SVG, cambiar de estado al instante y mostrar seguro el que dibuja la IA

**Fecha:** 2026-12-13 · **Frente:** Mascotas, paso 3 (`docs/modulos/mascotas/investigacion.md`) · Prototipo descartable.

## Pregunta
¿Cómo se dibuja una mascota con sus diez estados en un SVG liviano, de modo que Iridium cambie de estado al instante, muestre las diez a la vez en la vista previa, respete «menos movimiento», no pese en la ventana y no pueda ejecutar ni pedir nada aunque la IA escriba algo malo?

## Cómo
`main.mjs` abre una ventana de Electron 44 fuera de la pantalla (como `IRIDIUM_OCULTA`) con un protocolo propio (`spike://`) que sirve:
- `mascota.svg`: un solo archivo con los diez estados como grupos `<g class="estado" id="leyendo">`; solo se ve el que nombra el fragmento de la dirección (`mascota.svg#leyendo`, con `:target`), y sin fragmento, Dormida (`:has`). Cada estado lleva un cuadrito de un color propio para saber cuál se ve leyendo un píxel de la captura; un «ojo» se mueve con una animación CSS.
- `mala.svg`: lo peor que podría escribir la IA: `<script>`, `onload`, `@import`, una `<image>`, un `<use>`, un `<iframe>` dentro de `<foreignObject>`, un enlace y un relleno con `url(...)`, todos hacia un servidor local que cuenta los pedidos. La página no tiene política de contenido (el peor caso).

Correr: `node_modules/.bin/electron spikes/S-15-mascotas/main.mjs` desde la raíz del repo.

## Resultado
| Qué | Resultado |
|---|---|
| Un archivo con los diez estados, el visible elegido por el fragmento en un `<img>` | Los diez y el «sin fragmento» (Dormida), bien |
| Cuánto tarda en verse el estado nuevo al cambiar el fragmento | 7–15 ms (el primero, 43 ms: carga el archivo) |
| Las diez a la vez (la vista previa de Crear la mía), diez `<img>` del mismo archivo | Las diez bien |
| La animación CSS dentro del `<img>` | Se mueve |
| Cuánto pesa (CPU de todos los procesos, 5 s) | Ninguna: 0 %; una animada: 0,6 %; diez: 1,1 % |
| «Menos movimiento» (`prefers-reduced-motion`) dentro del `<img>` | **No lo ve**: la página sí, el dibujo sigue moviéndose |
| La pose quieta servida por Iridium (le agrega al final `*{animation:none!important}` al servir) | Quieta, con el estado correcto |
| Los colores del tema (`var(--acento)`): definidos en la página | **No los ve** el `<img>`: sale el color de reserva |
| Los colores del tema agregados por Iridium al servir (`tema.svg?tema`) | Los ve |
| `mala.svg` como `<img>` | **Cero pedidos**, nada se ejecuta; el dibujo se ve igual |
| `mala.svg` limpiado con DOMPurify (perfil SVG) y puesto en la página | **Tres pedidos se escapan**: `@import`, la `<image>` y el `url(...)` del relleno |

## Conclusión
- La mascota es **un solo archivo SVG con los diez estados**, que Iridium muestra como **imagen** (`<img src="mascota:…/mascota.svg#leyendo">`) y cambia de estado cambiando el fragmento. Instantáneo, liviano y seguro de por sí: una imagen SVG no ejecuta código ni pide nada afuera.
- **No se pone el SVG dentro de la página**, ni limpiado: el limpiador más usado deja pasar pedidos a internet, y además los `id` de diez copias chocarían.
- **Menos movimiento lo asegura Iridium al servir el archivo**, no la guía: el dibujo dentro de una imagen no se entera del ajuste de Windows.
- **Los colores del tema también los pone Iridium al servir** (los tokens como variables al final del dibujo): el dibujo usa `var(--…)` con un color de reserva.
- El repaso de «qué sobra» (la definición pide decirlo) igual hace falta, para avisar y pedirle a la IA que lo saque; pero no es la defensa: la defensa es la imagen.
