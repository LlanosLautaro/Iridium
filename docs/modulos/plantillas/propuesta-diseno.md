# Propuesta: qué mejorar de lo que Iridium sabe de diseño

**Fecha:** 2026-12-18 · **Frente:** Biblioteca · **Trabajos:** T-218, T-143 · **Decisión que la pidió:** D-367 · **Maqueta:** `diseno/pantallas/catalogo-estilos-movimiento.html`

## Lo que sabe hoy
Lo de diseño que recibe cualquier IA en un proyecto de Iridium está en tres lugares: la referencia del hito 4 (la dirección provisional, las maquetas vivas, las estructuras lado a lado), la del hito 6 (el design system en tokens y piezas, las direcciones que se prueban sobre las maquetas, las tres opciones de una pantalla, D-363) y una guía de la biblioteca, el repaso antes de mostrar una maqueta (lo que sobra, el ruido, los textos, la letra, los espacios, el piso y lo que no va).

Lo que falta, mirado contra tus enlaces:
- **Cómo elegir una dirección que no sea la de siempre.** El hito 4 pide «dos o tres direcciones» y nada más; la IA tiende a proponer las mismas (oscuro con un acento, claro y sobrio) en todos los proyectos. Es el «look de IA» del que hablan varios de tus enlaces.
- **El movimiento no existe en el método.** Ni el hito 6 ni el repaso dicen nada de duraciones, curvas, cuándo algo se mueve o qué pasa si Windows pide menos movimiento. Iridium mismo lo resolvió en Pulido (`--dur-hover`, `--dur-entrada`, `--dur-pulso`, una sola curva), pero no quedó escrito para los demás proyectos.
- **No hay de dónde elegir.** El hito 6 pregunta «¿hay apps o estilos que te gusten?» y no ofrece nada para mirar. El catálogo de estilos que pediste (T-143) sería eso.
- **El contraste se mira al final**, en el repaso, y no al escribir los tokens: un par de colores mal elegido se arrastra a todas las pantallas.

## Qué saqué de tus enlaces
Leí los 25 del grupo de diseño para Iridium; estos son los que aportan algo. Lo de afuera entra en nuestras palabras, con su enlace y su licencia; lo que no dice licencia, solo como idea y referencia, nunca copiado.

| Enlace | Qué tomar | Licencia | Dónde iría |
|---|---|---|---|
| antialgorithm (`github.com/mankidev/antialgorithm`) | Antes de proponer, nombrar en una línea lo que haría cualquiera («lo de siempre acá es…») y alejarse con un motivo sacado del proyecto; no cambiar un cliché por su opuesto conocido (oscuro en vez de claro es la segunda respuesta más común); tres preguntas antes de mostrar: ¿le serviría a otro proyecto?, ¿es lo primero que haría cualquiera?, ¿lo justifico en una frase? | MIT | Guía nueva de dirección |
| unaverage (`github.com/jakob-meyer/unaverage`) | Una idea concreta del mundo del producto que recorre todas las pantallas; tres direcciones a tres distancias (cerca de lo habitual, en el borde, audaz), nunca la del rubro como principal; si los mismos problemas siguen tras dos vueltas, se cambia de rumbo, no se da una tercera; los pisos tras cada maqueta (contraste, nada que se salga, menos movimiento) | Apache 2.0 | Guía nueva de dirección y el repaso |
| GUIdance (`github.com/Sladeck/GUIdance`) | Cada regla con su número y su fuente, con un orden cuando chocan (las pautas de accesibilidad mandan); el contraste de todos los pares de texto calculado antes de escribir los tokens; las esquinas de una caja dentro de otra, concéntricas; un error se arregla en el token o la pieza, no en la pantalla donde se ve | MIT | El hito 6 y el repaso |
| Design System Gallery (`designsystemgallery.com`) | 65 temas libres, cada uno como un `tokens.css` y un `DESIGN.md` con su paleta, sus letras y cuándo usarlo: la misma forma que tendría nuestro catálogo. Bajar y mirar es gratis y sin cuenta; aplicarlo a tu página pide cuenta (nube) | MIT (dice la página; falta mirar cada tema) | Fuente del catálogo de estilos |
| GradientDeck (`ui.gradientdeck.com`) | 1.295 `DESIGN.md` sacados de sitios reales, para mirar cómo resuelve un sitio parecido | sin licencia escrita | Solo en «dónde buscar», para mirar |
| DesignTaste (`github.com/ethanplusai/designtaste`) | Partir de sitios reales antes de dibujar: medir su letra, sus espacios y sus colores. La galería corre en la PC; su conector pide una cuenta (nube) | MIT (el código) | Guía de dirección y «dónde buscar» |
| Morph UI (`github.com/AnmolSaini16/morph-ui`) | El movimiento entre pantallas con la transición de vistas del navegador, sin librería de animación | sin licencia escrita | Idea para el catálogo de movimiento |
| SCENESCAPES (`uispace.org`) y la repetición de la carrera (`beastydesign.github.io/scifi`) | Cómo se ve una interfaz de película que funciona: la base de «Consola de película» y del movimiento futurista que pediste | — | Referencias del catálogo |
| Curate Gallery, yum, AIDesigner | Galerías para inspirarse (yum, por pantalla descrita en palabras). Las tres son en la nube | — | «Dónde buscar» |

No van ahora: los motores de diagramas (Sketchy, Archify, System Flow Diagrams) son otro tema, el de mostrar arquitectura y flujos, no la interfaz; los lienzos de diseño (design-canvas, Design Desk, FigCraft) hacen lo que ya hace la sección Diseño; Rift DS, OpenUI, Donkeh y Veritheme están atados a una librería o a la nube; Joy Dashboards sirve cuando un proyecto tenga un tablero; Samestate (ver una página en varios anchos a la vez) es una idea para Diseño, no para la biblioteca.

## Lo que propongo
1. **Una guía nueva, «Una dirección que no sea la de siempre»** (`biblioteca/diseno/direccion.md`). Se lee al proponer las direcciones del hito 4 y al afinarlas en el 6. Pide: nombrar lo de siempre y alejarse con un motivo del proyecto; una idea del mundo del producto que se vea en todas las pantallas; las dos o tres direcciones a distancias distintas; las tres preguntas antes de mostrar. Para ti: las direcciones que te muestre la IA dejan de parecerse entre proyectos.
2. **El movimiento entra al método.** El hito 6 suma los tokens de movimiento (duraciones con su uso y una curva, como Pulido) y una regla: algo se mueve solo si dice algo (aparece, espera, cambió); con «menos movimiento» de Windows, nada late ni gira; nada parpadea más de tres veces por segundo (es una pauta de accesibilidad: puede provocar convulsiones). El repaso de maquetas lo revisa.
3. **El repaso, más firme:** el contraste de los pares de texto se calcula al escribir `tokens.css`, no al final; las esquinas de lo anidado, concéntricas; lo que falla se arregla en el token o la pieza.
4. **El catálogo de estilos y movimiento** (T-143), como una entrada de la biblioteca de clase catálogo, con la maqueta de arriba como su vista. Cada estilo es una dirección lista para probar: la IA la copia a `direcciones/` de tu proyecto e Iridium la pone sobre tus maquetas, sin rehacer nada (el mecanismo de Diseño que ya usas). Cada movimiento, una pieza con su ficha (para qué, cuándo no) y su versión quieta. La primera tanda, lo que marques; el resto, cuando un proyecto lo pida.
5. **«Dónde buscar», con una parte de diseño:** las galerías de arriba, marcando cuáles son en la nube.

Lo que no cambia: el formato de las maquetas, los tokens y las piezas, y el control (salvo comprobar que una entrada de catálogo con sus `.css` al lado pasa el control de la biblioteca, lo primero de la construcción).

## La maqueta
`diseno/pantallas/catalogo-estilos-movimiento.html`, en Diseño, grupo «Biblioteca (propuesta)». Muestra la misma tarjeta chica en ocho estilos y diez movimientos vivos, con «Verlo sin movimiento» para ver lo que ve quien pide menos movimiento. Tocar una tarjeta la marca o la desmarca (no guarda nada). **Las marcadas son mi recomendación para la primera tanda:**
- Estilos (4): Negro de instrumento (el de Iridium, como punto de partida conocido), Vidrio esmerilado (lo pediste en T-143), Papel y tinta (lo claro, que no tenemos) y Consola de película (lo futurista que pediste).
- Movimiento (6): pulso, brillo, luz que cruza, entrada escalonada, barrido de radar y datos que corren: los que dicen algo (espera, activo, cargando, llegó, buscando, trabaja).
- Para después: Vidrio oscuro, Fósforo, Editorial suizo, Brutalista; anillos, líneas de pantalla, parpadeo y glitch (los más fuertes; el glitch y el parpadeo piden cuidado por la regla de los tres por segundo).

Las paletas de las muestras viven en `pantallas/catalogo-estilos.css`, aparte de los tokens de Iridium: son otros design systems, no el de Iridium.

## Opciones
- **A) En dos tandas, primero las guías (recomendada).** Primero 1, 2, 3 y 5 (mediano, va solo): mejora ya cada proyecto que pase por los hitos 4 y 6. Después el catálogo con lo que marques (grande). Lo más barato y lo que más se nota va primero.
- **B) Primero el catálogo.** Lo que pediste en T-143 se ve antes; las guías esperan, y mientras tanto la IA elige estilos del catálogo sin la regla de alejarse de lo de siempre.
- **C) Todo junto.** Una sola tanda grande; tarda más en llegar cualquier parte.
