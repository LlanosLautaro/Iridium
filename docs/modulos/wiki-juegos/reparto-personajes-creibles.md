# A dónde fue cada parte de la guía de personajes creíbles

**Fecha:** 2026-12-30 · T-386, E-150

La guía la escribió un proyecto de juego (230 líneas, 26 fuentes de afuera y los archivos de Unreal 5.9). Las páginas están en `recursos/biblioteca/juegos/`. «Nueva» es `percibir-y-mostrar.md`.

| Parte de la guía | Lo que pasó, y a dónde | Lo que quedó afuera por repetido |
|---|---|---|
| **En corto** | A la nueva: percibir de a poco, no parecer roto antes que listo. A `ia-de-personajes.md`: la técnica se elige por lo cómodo de construir y corregir | El resto resume las secciones de abajo |
| **1. Qué hace que parezcan inteligentes** | A `ia-de-personajes.md`: el 83 % que no notó el azar, lo difícil parece más real, los complejos no parecen mejores, «ser siempre posible», las tres metas de *Halo*. A `ia-de-combate.md`: las dos filas que faltaban de la prueba de *Halo* | Aguantar más parece más listo; manda lo que el jugador cree |
| **2. Percibir** | A la nueva: las formas de la vista, el punto del cuerpo, cuánto tarda el que nunca te vio, la luz, los grados de certeza, el oído fuera de pantalla con su porqué, los cambios que notan, *Metro: Last Light*, el orden de la búsqueda, lo corregido en *STALKER 2*. A `ia-de-personajes.md`: el conocimiento propio de *Halo* | El cono y su ángulo, el contador de 1 a 2 segundos, el sonido por los pasillos, el último lugar visto, los 5 metros y el paso de 2 minutos a 30 segundos |
| **3. Decidir** | A `ia-de-personajes.md`: los tres estados de *F.E.A.R.*, las conductas chicas de *The Last of Us*, lo que dice el autor de *Halo 2*, los pesos como carácter. A la nueva: StateTree | Las otras cuatro maneras con lo que dan y cuestan, y cómo elegir |
| **4. Pelear** | A `ia-de-combate.md`: que moverse es lo que más se ve, cómo eligen puesto *Halo* y *The Last of Us*, *STALKER 2* 1.4, las cuatro órdenes de *F.E.A.R.*, el quiebre, el pánico que contagia, rendirse. A `sensacion-de-pegar-y-recibir.md`: el balazo que quita el control | El rechazo de la cobertura que obliga a correr hacia el jugador, el flanqueo que sale solo, retroceder por tandas, premiar la iniciativa, el turno para acertar y fallar de forma creíble |
| **5. En grupo** | A `ia-de-combate.md`: que cada uno pueda no cumplir la orden, las zonas a defender, el deseo del autor de *STALKER*. A `ia-de-personajes.md`: mejor si alguien lo grita. A la nueva: primero uno, después el grupo | El dato compartido, los papeles, el frente y los carriles |
| **6. La vida cuando no pelean** | A `vida-diaria-de-los-personajes.md`: la noticia con testigo, lo que pasó con la vida lejana en *STALKER 2* y su lección, los guardias de *Metro: Last Light*, escuchar a escondidas, la fama, la IA que no servía en mapas abiertos, cortar y retomar una charla | Los 150 metros, los lugares que reparten tareas, las necesidades que quedaron afuera, el motivo visible, interrumpir y volver |
| **7. Que se note lo que piensan** | A la nueva: la tabla de señales entera, explicar lo que no hacen, nada sutil, *Metro Exodus* sin carteles y la reseña que no coincide, separar qué pasó de qué se dice | Hablar entre dos, los tres niveles de frase |
| **8. Lo que las hace parecer tontas** | A la nueva: seis de los once errores. A `ia-de-combate.md`: usar siempre la misma cobertura | Ir derecho a donde estás, mirar la pared, que todos acierten y cambiar de idea a cada instante: ya estaban, con su remedio (de esto último se sumó solo el tiempo mínimo por decisión) |
| **9. Unreal 5.9** | A la nueva, con la versión, la fecha y «no se probó». No fue a `motor.md`, que es para elegir el motor con lo que se probó | — |
| **10. Cómo construirla** | A la nueva: qué contar para encontrar al roto, y que la pantalla diga por qué no te ve. A `ia-de-personajes.md`: decidir con pausa | La pantalla de cada uno, el orden de trabajo y mirar jugar (la mitad de las decisiones salió de videos) |
| **Lo que no se pudo confirmar** | A la nueva | *Alien: Isolation* y *Kingdom Come* sí tienen fuentes en otras páginas |

## Lo que se corrigió al volver a abrir las fuentes
- **Unreal:** la guía decía que StateTree no es experimental y que trae puntajes. Las dos cosas son ciertas, pero el archivo de los puntajes avisa que **esa parte** es experimental y va a cambiar. La página lo dice.
- **La luz y el fondo:** la guía no encontraba cómo descontar el clima; el mismo capítulo de Rabin que citaba sí dice cómo restar por mala luz y por confundirse con el fondo. Lluvia y niebla siguen sin fuente.
- **El estudio de los rivales por turnos** fue con 12 estudiantes de diseño de juegos: se agregó, porque dice cuánto pesa.
- **Behavior Tree:** «vigente» no tenía fuente leída; quedó en que la documentación de otras piezas lo sigue usando.
- **Cambiar de idea a cada instante:** citaba también un capítulo que no trata eso con esas palabras; se quitó esa cita. El caso de *Days Gone* ya estaba en `ia-de-combate.md`, y el tiempo mínimo por decisión quedó como deducción.
