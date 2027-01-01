# Movimientos que dicen algo

**Resumen:** seis movimientos que dicen algo (pulso, brillo, luz que cruza, entrada escalonada, barrido de radar, datos que corren), cada uno una pieza para copiar con su ficha y su versión quieta. Al sumar el movimiento al design system (hito 6) o cuando una pieza tiene que avisar que espera, carga o busca. Todos los que tienen interfaz.
**Clase:** catálogo
**Para:** app, herramienta, juego · escritorio, página, celular
**Se aplica:** al sumar el movimiento al design system en el hito 6 (el framework: `referencias/06-ui.md` › Movimiento), cuando una pieza necesita avisar que espera, carga, busca o trabaja, y cuando el usuario pide ver movimientos.
**Fuente:** propia (D-197, D-367, D-369; los de Pulido, en Iridium), con la pauta de los destellos de WCAG 2.3.1 (https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold, licencia W3C Document License)
**Revisada:** 2026-12-19

Seis movimientos listos para copiar a `piezas.css`, cada uno con su ficha, lo que dice y su versión quieta para quien pidió menos movimiento en Windows. Las reglas son las del hito 6: se mueve solo lo que dice algo (apareció, espera, carga, busca, trabaja, se encendió); lo que solo adorna, quieto; nada parpadea más de tres veces por segundo.

El usuario los ve moverse en Iridium › Biblioteca, al abrir esta entrada, y quietos con **Verlo sin movimiento**. Un movimiento nuevo lleva además su escena en `escenas.ts` de la sección Biblioteca (en el repo de Iridium; una prueba lo pide).

## Cuál dice qué
| Movimiento | Dice | Archivo | Cuándo no |
|---|---|---|---|
| Pulso | algo vivo espera: una tarea corriendo, el paso en el que estás | `diseno/movimiento/pulso.css` | en más de dos lugares a la vez |
| Brillo | lo activo se encendió | `diseno/movimiento/brillo.css` | en texto para leer, o en algo que se prende y apaga seguido |
| Luz que cruza | cargando, sin saber cuánto falta | `diseno/movimiento/luz-que-cruza.css` | si se sabe cuánto falta: una barra con su número |
| Entrada escalonada | llegó una lista entera | `diseno/movimiento/entrada-escalonada.css` | en cada cambio de una fila, o en listas largas |
| Barrido de radar | buscando algo que todavía no apareció | `diseno/movimiento/barrido-de-radar.css` | después de que aparece lo primero |
| Datos que corren | hay actividad de fondo | `diseno/movimiento/datos-que-corren.css` | si lo que corre hay que leerlo |

## Sus versiones quietas
Cada archivo trae su `@media (prefers-reduced-motion: reduce)`. Lo quieto **todavía avisa**: el pulso queda con su anillo dibujado, el brillo encendido, la luz que cruza deja el lugar teñido, el radar deja su haz fijo y los datos muestran las últimas líneas. A la luz que cruza y al radar, acompañalos con la palabra («Cargando…», «Buscando…»): sin movimiento, la palabra es la que avisa.

## Dónde buscar más
- Cuándo un destello es peligroso, la pauta de las tres veces por segundo: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold
- Menos movimiento en CSS, `prefers-reduced-motion`: https://developer.mozilla.org/es/docs/Web/CSS/@media/prefers-reduced-motion
