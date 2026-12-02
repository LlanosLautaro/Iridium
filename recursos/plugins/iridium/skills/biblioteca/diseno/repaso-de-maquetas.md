# El repaso antes de mostrar una maqueta

**Clase:** guía
**Para:** app, herramienta, juego · escritorio, página
**Se aplica:** antes de pasarle al usuario una maqueta nueva o corregida de `docs/diseno/`, y en la ronda de UX (el framework: `referencias/06-ui.md` › Repaso antes de mostrar una maqueta).
**Fuente:** adapta, en nuestras palabras, las guías de impeccable (https://github.com/pbakaus/impeccable), licencia Apache 2.0 (https://www.apache.org/licenses/LICENSE-2.0); es la fuente, no una herramienta que el método use (D-113, D-219)
**Revisada:** 2026-12-02

La IA mira la maqueta en el navegador y la repasa con esta lista. Lo que no pasa se corrige antes; la lista no se le muestra al usuario. El repaso no cambia la dirección ni los colores del sistema: si algo pide otro color, es un token nuevo.

## La lista
- **Lo que sobra:** cada cosa se gana su lugar. Una sola acción principal; lo que ya se dice en otro lado no se repite; lo que se usa poco va en un menú o un plegable. Simplificar no es quitar funciones: lo que el usuario necesita para decidir se queda.
- **El ruido:** los neutros hacen el trabajo y el color marca solo lo que importa; sin bordes, sombras ni fondos que no ordenen nada; nunca una caja dentro de otra; ni todo en negrita ni todo del mismo tamaño.
- **Los textos:** un botón dice qué hace («Eliminar el proyecto», no «Aceptar»), también en una confirmación; lo mismo se llama igual en toda la app; un error dice qué falló y cómo seguir; un vacío dice por qué está vacío y qué hacer; una ayuda contesta una duda, no repite el control; el texto de ejemplo de un campo no reemplaza su etiqueta. Cada frase, lo más corta que se pueda sin perder el sentido.
- **La letra:** pocos tamaños y pesos, con saltos que se notan (el título, el cuerpo y el dato secundario se distinguen sin leerlos); el texto de lectura, de 45 a 75 caracteres por renglón; letra clara sobre fondo oscuro, con un poco más de interlineado; los números de una tabla, de ancho fijo.
- **Los espacios:** agrupar por cercanía antes que con cajas; junto lo que va junto y separado lo distinto, con más aire arriba de un título que abajo; todo de la escala de espacios. Con los ojos entrecerrados se tiene que ver qué es lo principal, lo segundo y los grupos.
- **El piso:** contraste AA (texto 4,5:1, texto grande 3:1); los estados (al pasar el mouse, desactivado, cargando, error, vacío) y el foco con el teclado; con los largos reales nada se sale ni queda pegado al borde; lo que no se dibuja también lleva el sistema (la selección de texto, las barras de desplazamiento, el foco).
- **Lo que no va:** texto con degradé; vidrio o desenfoque de adorno; una franja gruesa de color al costado de una tarjeta o un aviso; una etiqueta chica arriba de cada título; secciones numeradas (01, 02) si el orden no importa; una ventana encima para algo que no necesita interrumpir; emojis o caracteres sueltos en lugar de íconos; letra monoespaciada fuera del código y los datos.

## Dónde buscar más
- Las pautas de accesibilidad (contraste, foco, estados): https://www.w3.org/WAI/WCAG22/quickref/
- Escribir los textos de una interfaz: https://www.nngroup.com/articles/ux-writing-study-guide/
