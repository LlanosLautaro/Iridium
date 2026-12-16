# Propuesta: elegir entre opciones creativas (T-261)

> Frente Diseño, en operación. Nace de tu respuesta a Q-490: «mejorar lo de las muestras de opciones, algo como lo hace impeccable, de elegir entre algunas opciones creativas». Maqueta: `diseno/pantallas/diseno-opciones.html`. Se decide en la pregunta que cita este documento.

## El problema
Hoy, para ver otra idea de una pantalla, tocás **Otra versión**, escribís qué probar y la IA trae **una**. Después se miran de a dos, la de hoy y la versión (DI-I4, D-196). Eso tiene tres límites:
- **Tenés que imaginar vos la alternativa.** Si no sabés qué pedir, no hay con qué comparar, y la primera idea se queda por inercia (lo mismo que el framework le prohíbe a la UX: «una sola estructura de la pantalla principal»).
- **La IA trae lo más parecido a lo que ya hay.** Sin un pedido que la empuje, una versión suele ser la misma pantalla con retoques.
- **Para ver tres ideas hacen falta tres pedidos**, tres esperas, y se comparan de a pares.

## Qué hace impeccable y qué tomamos
impeccable (la skill de diseño que tenés instalada, licencia Apache 2.0) resuelve esto en dos momentos: cuando nace una pantalla o un aspecto nuevo, y cuando se rehace una parte de una pantalla que ya existe. En los dos hace lo mismo, en nuestras palabras:

| Lo que hace | En Iridium | Va |
|---|---|---|
| Trae **tres opciones a la vez**, del mismo tamaño y sin una destacada | Tres versiones juntas, lado a lado, cada una con su lugar | sí |
| Cada una **apuesta por algo distinto** (qué se ve primero, cómo se acomoda, cuánto entra, dónde va el color, cómo se parte) y lo dice en una línea | Su frase «Apuesta por la densidad: todos los frentes entran sin bajar» | sí |
| Las tres respetan tus colores, tu letra y tus piezas, salvo que pidas «algo distinto» | Las tres opciones de una pantalla usan `tokens.css` y `piezas.css`; para cambiar el aspecto están las direcciones | sí |
| La IA piensa **más de las que muestra** (cinco a siete) y descarta las que se parecen entre sí | Está en el pedido que queda citado; no lo ves | sí |
| **Otras tres:** trae tres nuevas sin repetir las que ya viste | Un botón arriba; las de antes quedan guardadas | sí |
| **Encaminar:** «más como esta, pero…» | **Más como esta** deja citado en la conversación «otras tres a partir de la B» y vos escribís qué te gustó (D-196) | sí |
| **Perillas:** cada opción trae dos o tres ajustes que se mueven sin pedirle nada a la IA (más compacta, más color) | Debajo de cada opción; al quedarte con una, queda el ajuste que elegiste | según lo que elijas (opción C de la pregunta) |
| Un **sorteo** con un programa que elige cuáles tres llegan, para que la IA no muestre siempre las mismas | No: es un programa suyo que corre aparte; la regla de pensar más y descartar las parecidas logra casi lo mismo | no |
| **Imágenes generadas** de cada opción antes de construirla | No: depende de un servicio de imágenes en la nube y las maquetas vivas ya se ven como van a quedar | no |
| El navegador en vivo, que inserta las opciones en tu página mientras la usás | No: las maquetas de Diseño ya hacen ese trabajo | no |

## Cómo se ve (la maqueta)
`diseno/pantallas/diseno-opciones.html`, con tres ideas de Frentes que ya existen (Columnas, Una fila por frente, Grilla):
- **Arriba:** el nombre de la pantalla, «3 opciones» y lo que pediste. A la derecha: **La de hoy** (suma la de hoy a la izquierda para comparar), **Otras tres** y **Guardar para después** (volver sin elegir, que nada se pierda).
- **Una columna por opción, del mismo tamaño:** su letra y su nombre, la frase de lo que apuesta, la maqueta viva y, si trae, sus perillas. Abajo, **Quedarme con esta**, **Más como esta** y Agrandar (verla grande, usarla y comentarla con F8, como hoy).
- **Abajo de todo:** una línea que dice qué tienen en común las tres y **Mezclar dos…**, que deja citado un pedido para juntar lo que elijas de cada una.

## Cómo se pide
En una maqueta agrandada, **Otra versión** pasa a ser **Tres opciones**: queda citado en la conversación el pedido de tres, y vos sumás si querés una frase («que se vea qué toca hoy»). Sin frase, la IA elige las tres apuestas. Lo mismo para un aspecto nuevo: **Probar una dirección › Tres nuevas** trae tres direcciones de una vez (solo si elegís la opción B o C de la pregunta).

Lo que no cambia: Quedarme con esta reemplaza la maqueta y las otras van a la papelera de Diseño (D-343); lo que no abrís en 30 días se va solo (D-353). La UX de un proyecto nuevo ya pide «dos o tres estructuras de la pantalla principal» (D-340): con esto, las ve así.

## Qué cambia por dentro (para el tamaño)
- **El framework** (`referencias/06-ui.md` › Maquetas › Otra versión): las versiones de una tanda llevan su apuesta en una línea propia (`<meta name="apuesta">`), y las perillas, si van, en otra; el lector de Iridium, el control y sus pruebas cambian en el mismo cambio (D-086). Una versión de antes, sin apuesta, se sigue viendo como hoy.
- **La sección:** la vista de las versiones pasa de pares a hasta tres (cuatro con la de hoy), con la frase, los botones nuevos y, si van, las perillas.
- **Los pedidos** (`core/diseno/pedidos.ts`): Tres opciones, Otras tres, Más como esta y Mezclar dos, todos citados y nunca mandados solos (D-196).

## Tamaño
- **A:** grande (una iteración): el formato con su control, la vista de tres y los cuatro pedidos.
- **B:** A más las direcciones de a tres: grande, un poco más.
- **C:** B más las perillas: dos iteraciones; las perillas piden que cada maqueta se arme para moverlas y que, al quedarte con una, el ajuste se escriba en la maqueta.

## Riesgos
- **Tres maquetas vivas a la vez** gastan más memoria que dos. Se mide al construir, como con las miniaturas (D-275); si pesa, las que no se están mirando quedan como captura.
- **Tres opciones cuestan tres maquetas de la IA** en lugar de una: más uso por pedido. A cambio, una sola espera.
- **Tres que se parecen** no sirven. El pedido le exige a la IA que cada una apueste por algo distinto y lo diga; si la frase de dos es la misma, se nota en la pantalla y **Otras tres** las reemplaza.
