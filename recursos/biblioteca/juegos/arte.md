# El arte de un juego con recursos gratis

**Resumen:** el arte con recursos gratis: de dónde salen modelos, texturas, personas y animaciones, con sus licencias, y qué mejora más el aspecto (la luz, el desgaste, los árboles). Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al buscar modelos, texturas, personas o animaciones, al decidir el aspecto de un juego en 3D y cuando el usuario dice que «se ve mal».
**Fuente:** propia, probada con recursos CC0 en un juego hecho con Iridium (D-399); la licencia de cada fuente, con su enlace en la tabla
**Revisada:** 2026-12-23

La IA puede vestir un juego realista sin pagar nada: casas, muebles, objetos y gente. Lo que más cambia el aspecto es la luz, y lo que más delata lo barato son los árboles, el suelo y las caras de cerca.

## De dónde sale cada cosa
**CC0** es uso libre, también para vender, sin nombrar al autor.

| Fuente | Qué da | Licencia | Cómo resultó |
|---|---|---|---|
| [Poly Haven](https://polyhaven.com/license) | Modelos y texturas realistas | CC0, sin cuenta | **La principal:** todo del mismo lugar se ve parejo. Faltan objetos de baño y cocina, puertas y ventanas de casa |
| [ambientCG](https://docs.ambientcg.com/license) | Más texturas | CC0, vista en el buscador | Complemento, sin probar |
| [MakeHuman y MPFB](https://static.makehumancommunity.org/about/license.html) | Personas a medida, con esqueleto y ropa, dentro de Blender | CC0 los modelos y la ropa base; cada paquete de ropa dice la suya | Bien a unos metros, floja la cara de cerca |
| [Quaternius](https://quaternius.com/packs/universalanimationlibrary.html) | Movimientos para personas | CC0 | Les calzan a las de MakeHuman. No trae con fusil |
| [Megascans](https://quixel.com/news/update-megascans-are-going-free-again) | Rocas, suelos y plantas escaneados | [Fab Standard](https://www.fab.com/eula): sirve en cualquier motor, sin repartir los archivos sueltos | Sin probar: pide la cuenta de Epic del usuario |
| [Mixamo](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400) | Personajes y animaciones | Gratis para juegos, sin repartir los archivos sueltos (según su foro) | Sin probar: pide una cuenta de Adobe |

**Las reglas, para no rehacer nada si se publica:**
1. Primero CC0. Nada «no comercial» ni sin licencia clara.
2. Lo que no se puede repartir suelto va dentro del juego armado, nunca en un repositorio público.
3. Cada recurso que entra se anota con su enlace, su autor, su licencia y la fecha.
4. En Fab y otras tiendas, lo marcado «NoAI» no se usa sin leer su texto completo: acá trabaja una IA.
5. Lo que pide una cuenta es del usuario: va como `Q-n`, no se crea una por él.

## La luz primero
En la prueba, el cambio más grande no fue ningún modelo:
- **Que cada luz salga de algo** (una ventana, un agujero en el techo, el fuego) y el resto quede oscuro. La luz pareja tapa las sombras y lo vuelve todo plano.
- **Nada de lámparas puestas a mano para simular el cielo.** De noche entraba más luz por el techo que la que había afuera. Que lo calcule el motor (la luz rebotada).
- **Lo que salta al caminar se nota más que lo feo:** luces que se turnan según dónde estás o un ambiente que cambia en la puerta. Miralo en una secuencia de fotos del paseo, no en una sola.
- El ojo que se acostumbra necesita un tope, para que la noche siga siendo noche. Y con noche de verdad hace falta una luz en la mano desde el principio.
- **Un modelo se corrige con la luz y la vista del juego, no con las de Blender.** En un arma en primera persona hubo que volver dos veces: el metal salía casi blanco y las mangas tapaban la pistola. Antes de hacerlo, sacá del juego la luz, el ancho de la vista y cuánto se ve de los brazos, y armá con eso la escena de prueba (medido una vez, en Unreal).
- **La niebla entra en las casas** si no se la saca de cada interior; la lluvia, si su mapa de choque no cubre toda la zona cercana (Godot).

## Que parezca un lugar
- Marcos, zócalos, tablas sueltas, vigas a la vista y manchas que siguen de una pieza a la otra ayudaron más que la calidad de las texturas.
- **Desgaste y cosas de alguien:** hojas, telas, estantes con objetos, un plato en la mesa. Pocos objetos y limpios es lo que separa una prueba de un lugar.
- Lo que desentona se cambia o se oscurece: un mueble celeste rompe un cuarto entero.
- El relieve de verdad en las tablas (Unreal) se nota poco a unos pasos: no es lo primero.

## Los árboles, el problema de siempre
- Los de Poly Haven se ven muy bien y son imposibles de repetir: un abeto joven, unos 430.000 triángulos. No traen versiones simples.
- La simplificación automática de Godot los deja pelados. De lejos sirven tres fotos del propio árbol, cruzadas, aunque salieron más oscuras y con una costura por corregir. Falta resolver la media distancia.
- Hacé **un rincón terminado** de unos 30 metros (árboles, suelo y luz juntos, porque ninguno se juzga solo) y usalo como vara antes de llevarlo a todo el mapa. Es un plan: no se probó todavía.

## La gente
- Antes de elegir o armar la primera persona, `juegos/esqueletos-y-animaciones.md`: qué huesos lleva es caro de cambiar después.
- Taparles parte de la cara (gorra, capucha, bufanda) esconde lo más flojo; el ánimo pasa a leerse en el cuerpo y la voz.
- Teñir y ensuciar prendas: dos camperas iguales saltan a la vista.
- En primera persona, de la ropa del jugador se deja solo el antebrazo: el resto tapa la mira.

## Cómo se trabaja con el usuario
- **Pedile capturas de lo que le gusta** y separá qué tienen: la luz, los materiales, la cantidad de cosas, el color. «Se ve mal» casi siempre es una de esas.
- **Antes y después desde el mismo lugar,** en una sola imagen, y algo para caminar: hay cosas que solo se notan en movimiento.
- Decí qué queda flojo antes de que lo encuentre, y cuántos cuadros por segundo costó cada mejora.
- Un juego con estilo propio (dibujado, de pocos polígonos) evita casi todo esto. Proponelo como opción cuando se elige la dirección (`diseno/direccion.md`): no se probó acá.

## Dónde buscar más
- Los modelos de Poly Haven: https://polyhaven.com/models
- Cómo se hace un fuego creíble: https://80.lv/articles/creating-a-campfire-vfx-in-ue4
- La luz rebotada en Godot y sus límites: https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/introduction_to_global_illumination.html
