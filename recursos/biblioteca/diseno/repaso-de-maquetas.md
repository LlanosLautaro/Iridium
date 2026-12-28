# El repaso antes de mostrar una maqueta

**Resumen:** la lista para repasar una maqueta antes de mostrarla (lo que sobra, el ruido, los textos, la letra, los espacios, el piso, el movimiento y lo que no va). Todos los que tienen interfaz.
**Clase:** guía
**Para:** app, herramienta, juego · escritorio, página
**Se aplica:** antes de pasarle al usuario una maqueta nueva o corregida de `docs/diseno/`, y en la ronda de UX (el framework: `referencias/06-ui.md` › Repaso antes de mostrar una maqueta).
**Fuente:** adapta, en nuestras palabras, las guías de impeccable (https://github.com/pbakaus/impeccable), licencia Apache 2.0 (https://www.apache.org/licenses/LICENSE-2.0); es la fuente, no una herramienta que el método use (D-113, D-219). El orden cuando chocan, las esquinas anidadas y el arreglo en el sistema, de GUIdance (https://github.com/Sladeck/GUIdance, licencia MIT); los pisos tras cada maqueta, de unaverage (https://github.com/jakob-meyer/unaverage, licencia Apache 2.0) (D-369)
**Revisada:** 2026-12-19

La IA mira la maqueta en el navegador y la repasa con esta lista. Lo que no pasa se corrige antes; la lista no se le muestra al usuario. El repaso no cambia la dirección ni los colores del sistema: si algo pide otro color, es un token nuevo.

**Se arregla en el sistema, no en la pantalla:** lo que falla en una maqueta se corrige en el token o la pieza de donde sale (`tokens.css`, `piezas.css`), así queda bien en todas; un retoque solo en esa pantalla vuelve en la siguiente. **Cuando dos puntos chocan**, manda el piso (lo que necesita quien ve poco, usa el teclado o pide menos movimiento), después lo que eligió el usuario y después el resto.

## La lista
- **Lo que sobra:** cada cosa se gana su lugar. Una sola acción principal; lo que ya se dice en otro lado no se repite; lo que se usa poco va en un menú o un plegable. Simplificar no es quitar funciones: lo que el usuario necesita para decidir se queda.
- **El ruido:** los neutros hacen el trabajo y el color marca solo lo que importa; sin bordes, sombras ni fondos que no ordenen nada; nunca una caja dentro de otra (y si una va adentro de verdad, sus esquinas son concéntricas: el radio de afuera es el de adentro más el espacio entre las dos); ni todo en negrita ni todo del mismo tamaño.
- **Los textos:** un botón dice qué hace («Eliminar el proyecto», no «Aceptar»), también en una confirmación; lo mismo se llama igual en toda la app; un error dice qué falló y cómo seguir; un vacío dice por qué está vacío y qué hacer; una ayuda contesta una duda, no repite el control; el texto de ejemplo de un campo no reemplaza su etiqueta. Cada frase, lo más corta que se pueda sin perder el sentido.
- **La letra:** pocos tamaños y pesos, con saltos que se notan (el título, el cuerpo y el dato secundario se distinguen sin leerlos); el texto de lectura, de 45 a 75 caracteres por renglón; letra clara sobre fondo oscuro, con un poco más de interlineado; los números de una tabla, de ancho fijo.
- **Los espacios:** agrupar por cercanía antes que con cajas; junto lo que va junto y separado lo distinto, con más aire arriba de un título que abajo; todo de la escala de espacios. Con los ojos entrecerrados se tiene que ver qué es lo principal, lo segundo y los grupos.
- **El piso:** contraste AA (texto 4,5:1, texto grande 3:1), calculado para cada par de texto y fondo al escribir `tokens.css` (texto, texto suave y el de los botones, sobre el fondo, la superficie y el acento), no recién al ver la pantalla: un par que no llega se cambia en el token; los estados (al pasar el mouse, desactivado, cargando, error, vacío) y el foco con el teclado; con los largos reales nada se sale ni queda pegado al borde; lo que no se dibuja también lleva el sistema (la selección de texto, las barras de desplazamiento, el foco).
- **El movimiento:** algo se mueve solo si dice algo (aparece, se va, espera, cambió, llegó), nunca de adorno; las duraciones y la curva salen de los tokens (`--dur-…`), no escritas en la pieza; se mueve la posición, el tamaño o la transparencia, no el ancho ni el alto (eso tironea la pantalla); lo que late o gira, uno o dos por pantalla, y se detiene cuando termina lo que espera. Con «menos movimiento» de Windows (`prefers-reduced-motion`) nada late, gira ni se desliza: lo que avisa se ve quieto (un punto, un texto) y lo que cambia pasa directo o con un fundido corto. Nada parpadea más de tres veces por segundo: puede provocar convulsiones (pauta de accesibilidad 2.3.1).
- **Lo que no va:** texto con degradé; vidrio o desenfoque de adorno; una franja gruesa de color al costado de una tarjeta o un aviso; una etiqueta chica arriba de cada título; secciones numeradas (01, 02) si el orden no importa; una ventana encima para algo que no necesita interrumpir; emojis o caracteres sueltos en lugar de íconos; letra monoespaciada fuera del código y los datos.

## Dónde buscar más
- Las pautas de accesibilidad (contraste, foco, estados): https://www.w3.org/WAI/WCAG22/quickref/
- Escribir los textos de una interfaz: https://www.nngroup.com/articles/ux-writing-study-guide/
- Menos movimiento, en el navegador: https://developer.mozilla.org/es/docs/Web/CSS/@media/prefers-reduced-motion
