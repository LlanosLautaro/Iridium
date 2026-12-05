# Todas las apps de escritorio se ponen al día como Iridium (T-193)

**Pedido:** el usuario, 2026-12-05. **Decide:** Q-411.

## El pedido
Hoy solo las apps que se publican tienen una forma cómoda de quedar al día. Las privadas, de una sola PC, muchas veces piden correr un script a mano. El usuario quiere que todas funcionen como Iridium: se actualizan solas mientras están cerradas y, si están abiertas, muestran **Reiniciar** para que la versión nueva entre en ese momento.

## Qué pasa hoy
- **Iridium ya arma solas** las apps marcadas con `armar` en `scripts.md` (Abrir, AB-I2/AB-I3): con cada commit nuevo, sin IA trabajando y **con la app cerrada**.
- **Si la app está abierta, espera.** El armado reemplaza el `.exe` que está en uso, así que queda «ocupada» hasta que el usuario la cierre, y la app no sabe que hay algo nuevo. Si el usuario no la cierra en todo el día, sigue con la versión vieja sin enterarse.
- **El framework trata la actualización sola como algo opcional.** La pide solo «si la usa en más de una PC y pide que se ponga al día sola» (`recetas/actualizacion-sola.md`), y esa receta necesita GitHub. Una app nueva no la tiene salvo que el usuario la pida. Además, los proyectos más viejos se armaron antes de la marca `armar` y todavía se actualizan con un script a mano.

## Cómo quedaría (la recomendada)
Lo mismo para toda app de escritorio de un proyecto, desde el primer armado y sin que el usuario lo pida:

1. **La app se usa instalada**, como Iridium: con un instalador por usuario y sin pedir permisos (su acceso en el escritorio y en Inicio). La que hoy se abre desde la carpeta del proyecto (`dist/…`) pasa a instalarse una sola vez.
2. **Armar ya no choca con la app abierta.** El armado deja el instalador nuevo en una carpeta de versiones de esa app, sin tocar la instalada. Iridium puede armar aunque la app esté abierta, así que la versión nueva queda lista enseguida.
3. **La app se entera.** Cuando detecta una versión lista, muestra un aviso discreto: «Versión nueva lista · entra al cerrar», con **Reiniciar ahora**. Si el usuario no toca nada, entra la próxima vez que la cierre.
4. **Cerrada, entra sola.** Si la app no está abierta cuando termina el armado, se instala en el momento, como hoy.
5. **Sin internet ni GitHub.** Todo pasa en la PC del código. Publicar las versiones para que lleguen a otras PC sigue siendo un agregado que el usuario elige (la receta de hoy, que pasa a sumarse sobre esta).
6. **Los datos del usuario no se tocan**, y la app muestra su número de versión (en Acerca de o en Ajustes) para que se vea cuál tiene.

## Lo que cambia
- **En el framework:** una receta nueva de la biblioteca, «La app de escritorio se pone al día sola», que se aplica siempre a toda app de escritorio. Incluye el instalador, el aviso con Reiniciar y la carpeta de versiones, con su prueba. `SKILL.md` › Los scripts la nombra como lo normal para una app de escritorio. Lleva una novedad para los proyectos que ya existen (`Solo si:` los que tienen la marca `armar` o un `electron-builder`): pasarlos a la receta y sacar de `scripts.md` los pasos a mano que ya no hagan falta.
- **En Iridium (Abrir):** el vigía arma aunque la app esté abierta cuando la app sigue la receta (lo nota porque su `armar` deja el instalador en la carpeta de versiones). La tarjeta dice «Versión nueva lista: entra al cerrar» en vez de «ocupada». Lleva su control y sus pruebas, en el mismo cambio que el framework (D-086, D-092).
- **Lo que no cambia:** la actualización sigue apagable por proyecto en Ajustes › Este proyecto, y sigue sin gastar uso de la IA.

## Las opciones (Q-411)
| | Ventajas | Contras |
|---|---|---|
| **A) Todas, en esta PC, sin GitHub; publicar es aparte** (recomendada) | Anda con cualquier app, privada o no, sin internet y sin exponer nada. Es justo lo que falta hoy. | En otra PC hay que sumar lo de publicar (la receta que ya existe). |
| **B) Todas publican sus versiones** (cada una con su repo público de versiones) | Toda app queda al día en todas las PC desde el principio. | Cada app privada necesita un repo público con su instalador, que cualquiera que lo encuentre puede bajar. Necesita internet y GitHub hasta para la PC del código. |
| **C) Solo el aviso con Reiniciar**, sin pasar las apps a instaladas | Menos cambio en los proyectos. | La app abierta desde la carpeta del proyecto no se puede reemplazar mientras corre: Reiniciar tendría que cerrarla, armarla (unos minutos) y abrirla. Es lento y frágil. |

## Tamaño
Mediano en Iridium (el vigía, la tarjeta y sus pruebas) y mediano en el framework (la receta, probada con una app de prueba armada e instalada de verdad, y su novedad). Pasar cada proyecto existente lo hace su propia IA con la novedad.
