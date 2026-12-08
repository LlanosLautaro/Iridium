# Propuesta: mostrar en la pregunta lo que cita (T-222)

**Fecha:** 2026-12-08
**Origen:** R-170 (T-222). Se junta con T-235 (preguntas que se entienden solas, R-188).
**Maqueta:** `diseno/pantallas/pregunta-citas.html` (en Diseño › Preguntas).

## Qué problema resuelve
Una `Q-n` que pide mirar algo lo cita y hay que ir a buscarlo: «se ve en Diseño, en las maquetas de la Tienda» manda a otra sección; un recorrido citado (`04-ux.md` › F-12) se abre como texto plegado en «Mostrar detalles», mezclado con el resto de la sección; y «bájalo de tailscale.com» es un enlace sin más. Para decidir o probar, el usuario sale de la Bandeja y vuelve. La idea del usuario (R-170): que la tarjeta muestre lo citado, cada cosa en su cuadro, sin que la IA escriba casi nada más.

## Qué se muestra
Lo citado que se **mira** va a la vista en la tarjeta, entre «Mostrar detalles» y las opciones (donde hoy van los scripts citados, T-169); el texto de las citas sigue plegado como hoy.

| Lo citado | Cómo se reconoce | Cómo se ve | Al tocarlo |
|---|---|---|---|
| Una maqueta de Diseño | su ruta: `diseno/pantallas/tienda.html` (también una versión, `diseno/versiones/…/b.html`) | viva y en chico, con su nombre del índice debajo; varias, en fila (la Tira de capturas, PZ-19) | se agranda sobre la Bandeja, viva (se puede tocar), con ← → entre las que cita la pregunta, Esc y **Abrir en Diseño** |
| Un diagrama | una sección citada que tiene un bloque `mermaid` | solo el diagrama, dibujado con los colores del tema (lo de R-191), en su cuadro, con la cita arriba y **Ver entero** | **Ver entero** abre la sección en Docs |
| Un dibujo en texto | una sección citada que tiene un bloque ``` con líneas de cuadro (un wireframe) | el dibujo tal cual, en su cuadro, con letra de ancho fijo | igual que el diagrama |
| Un sitio | un enlace entero `https://…` en el Contexto | la Vista previa de un enlace (PZ-17): imagen, título, descripción y el sitio | se abre en el navegador |

- **Topes**, para que la tarjeta no se vuelva un documento: hasta 4 maquetas en la fila (las demás, corriéndola de costado), 2 dibujos (los demás quedan en la cita plegada) y 3 sitios.
- **Sin internet o sin vista previa**, el sitio queda como su dirección con el ícono de abrir. Una maqueta que ya no existe sale como hoy una cita que falta: «No se encontró la maqueta: puede que haya cambiado de nombre».
- **La vista previa se baja una vez** (como en Ideas, D-293) y se guarda en los datos de Iridium, no en el proyecto: no ensucia git y se ve sin internet. Es local: Iridium pide la página del sitio que la IA citó, lo mismo que abrirla.
- **En el celular** (frente Android), la misma pregunta muestra los sitios con su vista previa y las maquetas por su nombre, sin la miniatura; la maqueta viva va después, si hace falta.

## Cómo lo escribe la IA
Las tres opciones se diferencian en cuánto cambia el formato de la `Q-n`. Es la decisión de esta propuesta.

| | A) Sin formato nuevo (recomendada) | B) Una línea `Muestra:` | C) Como A, pero plegado |
|---|---|---|---|
| Qué escribe la IA | lo que ya escribe: la ruta de la maqueta, la sección con el diagrama, el enlace entero | además del Contexto, una línea `Muestra:` con lo que va a la vista | lo mismo que A |
| Qué va a la vista | todo lo que se reconoce (con los topes) | solo lo de `Muestra:`; lo demás, en los detalles | nada: todo dentro de «Mostrar detalles» |
| Las preguntas que ya están | se ven con lo suyo a la vista desde el primer día | no cambian hasta que la IA use la línea | se ven con lo suyo, plegado |
| Lo que gasta | nada más | una línea por pregunta | nada más |
| Contras | si la IA cita 6 maquetas «de paso», se ven 4 | la IA tiene que acordarse; un formato más para el control | lo que se mira queda a un clic, como hoy |

El framework suma, en A y en C, una regla corta en `SKILL.md` › Las preguntas: «si la pregunta es sobre una pantalla, citá su maqueta por la ruta; si pide bajar algo, el enlace entero; un recorrido o un wireframe se cita por su sección». En B, además, el formato de la línea `Muestra:`.

## Qué toca construirlo
Un solo cambio, como pide D-086: la regla del framework (y en B, la línea), el lector de citas (`core/citas.ts`: reconocer maquetas, diagramas, dibujos y sitios), el control (una maqueta citada que no existe; en B, la línea mal escrita), la Bandeja (los cuadros y la maqueta ampliada) y la vista previa reusada de Ideas, con sus pruebas. Una pieza nueva del sistema, «Lo citado a la vista» (los cuadros con su rótulo), en `piezas.css`. Tamaño: grande; va solo después de la respuesta.

## Con T-235
T-235 rehace qué muestra la tarjeta para decidir sin abrir nada (qué se decide, qué cambia con cada opción). Lo de acá no depende de eso: los cuadros van en el mismo lugar de la tarjeta, sea cual sea su orden. Se puede construir antes, y la propuesta de T-235 los toma como parte de la tarjeta.
