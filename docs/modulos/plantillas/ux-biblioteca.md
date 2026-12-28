# UX: ver la biblioteca desde Iridium

**Fecha:** 2026-12-02
**Estado:** aprobada (Q-357, D-236): con un ícono propio en la barra de la izquierda.
**Base:** D-228 (verla desde Iridium es Should), D-231 (los datos de una entrada), la UX de Skills (`modulos/skills/ux.md`, SK-1 a SK-4) y D-196 (un pedido a la IA desde una sección queda citado, no se manda solo).
**Maquetas:** `docs/diseno/pantallas/biblioteca.html`, `biblioteca-entrada.html` y `biblioteca-catalogo.html` (grupo «Biblioteca (propuesta)» en Diseño).

## Dónde va
| Opción | Ventaja | Desventaja |
|---|---|---|
| A. Skills › Biblioteca (era la recomendada): una entrada fija debajo de Framework | Es una skill y es de toda la PC, como las demás; el chat de Skills, al lado, sirve para pedir cambios a una entrada | Para elegir un estilo desde un proyecto hay que salir del proyecto |
| **B. Un ícono propio en la barra de la izquierda** (elegida, Q-357) | Más a mano | Suma un ícono para algo que se mira poco; la barra hoy tiene solo lo diario |
| C. Dentro de Diseño de cada proyecto | Cerca de donde se elige un estilo | Las recetas y las fuentes no son de diseño; la misma biblioteca repetida en cada proyecto |

## Historias de usuario
### BI-1 — Ver qué sabe Iridium
Como usuario quiero ver la biblioteca por áreas para saber qué tiene la IA a mano.
- [ ] En la barra de la izquierda, el ícono **Biblioteca** (entre Skills y Ajustes, con su atajo); al lado, el chat de Skills (D-236).
- [ ] Al elegirla: el título con el número de entradas, un buscador y las áreas como filtros (**Todas**, **Recetas**, **Diseño**, **Desarrollo**, **Juegos**, **Dónde buscar**), cada una con su número; un área sin entradas no aparece.
- [ ] Cada entrada, una fila: el título y abajo la clase, para qué tipos vale, si es solo a pedido y cuándo se revisó.
- [ ] Una entrada de afuera revisada hace más de un año lleva **para revisar** (la misma regla que anota la revisión del avance solo).
- [x] Con la lista abierta, lo que una IA suma, corrige o borra se ve solo, y quedan como estaban lo buscado, el área, el foco y el lugar (E-87).
- [ ] El buscador filtra por el título y la línea de abajo, en el área elegida; sin resultados dice «Nada con "…" en la biblioteca».

### BI-2 — Leer una entrada
Como usuario quiero abrir una entrada y leerla como un documento.
- [ ] Se abre en el mismo lugar, con **‹ Biblioteca** para volver y **Abrir carpeta**.
- [ ] Arriba, el título y sus datos en una línea (clase, para qué, la fuente con su enlace, la fecha); después el texto como en Docs, con sus enlaces abriendo el navegador.
- [ ] El chat de Skills dice **Sobre la entrada «…»** (como con una skill, SK-3): lo que preguntes va sobre ella. También se le puede pedir ahí mismo que la cambie o que sume otra: la IA la guarda en la carpeta Biblioteca y la versión anterior queda (E-87).
- [x] Si la corrigen mientras la lees, entra el texto nuevo y lo que leías sigue a la misma altura; si la borran, queda a la vista con el aviso «Esta entrada ya no está en la biblioteca» (E-87).
- [ ] Una entrada que no se puede leer dice qué falló, con lo que marca el control.

### BI-3 — Ver vivo un catálogo (cuando exista, T-143)
Como usuario quiero ver las opciones de un catálogo como pantallas vivas para elegir mirándolas.
**En la app desde PL-I12 (2026-12-22):** las muestras van arriba del texto de la entrada, con su nombre y su frase, y los movimientos llevan **Verlo sin movimiento** (con «menos movimiento» en Windows empiezan quietos). Lo segundo, verla en grande y **Usar en un proyecto**, es la idea T-318.
- [ ] Un catálogo muestra sus maquetas en miniatura, con su nombre y una línea, como Diseño.
- [ ] Al tocar una, se abre grande y viva, como Diseño › una maqueta grande, con **Usar en un proyecto**: elegís el proyecto y el pedido queda citado en su conversación (D-196); lo mandás vos.

### BI-4 — Abrirla sin salir de un proyecto (T-383, R-241)
Como usuario quiero la Biblioteca a mano desde cualquier proyecto para mirar una entrada y hablarla ahí.
**En la app desde el 2026-12-27.**
- [x] En la barra de un proyecto, también en una carpeta simple, el ícono **Biblioteca** justo encima de Ajustes y debajo de Ejecutar, si está. Sin atajo propio: `Ctrl+4` sigue abriendo la del inicio.
- [x] Se abre en el lugar de la sección, con la conversación de ese proyecto al lado, y el ícono se ve elegido. Tocar otra sección vuelve a ella.
- [x] Con una entrada abierta, **Citar** la deja citada en esa conversación, sin enviar (D-196). No dice «Sobre la entrada…»: ese chat es del proyecto, y solo lleva la entrada si la citas.
- [x] Al volver se ve la entrada en la que estaba, en el mismo lugar del texto. Cada proyecto recuerda la suya, aparte de la del inicio.
- [x] En la ventana más baja, la barra entra entera.

## Flujos
```
[Biblioteca] → lista (área y búsqueda)
   ├─ una entrada   → su texto; el chat, «Sobre la entrada …» → ‹ Biblioteca
   └─ un catálogo   → miniaturas → una grande → Usar en un proyecto → la cita en ese proyecto
```
- **La biblioteca no se puede leer** (falta la carpeta del complemento): «No se encontró la biblioteca de Iridium», con **Reintentar**.

## Fuera de esta parte
- El catálogo de estilos y de movimiento en sí (T-143): la vista lo deja preparado; la maqueta del catálogo usa datos de muestra.
- Editar una entrada a mano desde la pantalla: se le pide a la IA en el chat (E-87).
