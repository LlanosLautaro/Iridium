# Un juego

Las partes de un juego (el mapa, la historia, los modelos, el sonido, el clima) avanzan a la vez, se influyen y pocas veces una espera a otra. Por eso un **juego** (`"tipo": "juego"` en la ficha) no lleva hitos ni portones: se trabaja por frentes (D-403). Esta sección manda sobre lo que diga el resto.

- **No tiene:** hitos, ruta de hito ni portón; los nueve pasos dentro de cada frente (ni su tabla `## Progreso`); documentos obligatorios (`00-` a `10-`); el orden «sin código antes del hito 7». El principio 1 no le toca, y del 3, las pantallas sí se diseñan.
- **Tiene:** `juego.md`, una página con qué juego es (la frase que lo sostiene, la vuelta completa, lo que no es, lo caro de cambiar y quién define cada cosa); `estado.md` con `**Última actualización:**`, `## Módulos` (`| Frente | Estado |`), `## En qué estamos ahora`, `## Preguntas abiertas` y `## Próximo paso`; `trabajo.md`, `decisiones.md`, `scripts.md`, `respuestas/`, la ficha, el control y el avance solo, como cualquier proyecto. Las plantillas, en `plantillas/juego/` (`frente.md` es el `estado.md` de cada frente). El `perfil-proyecto.md`, solo si se va a publicar o a jugar por internet.
- **Para empezar:** el usuario cuenta qué juego quiere; escribís `juego.md` con eso, dejás como `Q-n` lo que falte decidir y abrís los primeros frentes. Antes, las guías del juego entero, y con cada frente la suya (› Qué guía leer antes de cada frente).
- **Un frente es un área** (clima, sonido, armas y objetos, mapa, historia, pantallas), no una función que se termina. Repite un ciclo: probar una o varias muestras, elegir, ajustar y meterlo en el juego; cada vuelta son uno o más pasos de su `## Ruta`. Se abre y se deja quieto cuando conviene: `hecho` quiere decir que hoy no le falta nada, e Iridium lo archiva; si vuelve a tener algo por hacer, su fila vuelve a `en curso`. Varios pueden estar `en curso` a la vez.
- **Esperar a otro frente es la excepción:** `depende` de otro frente solo donde un paso de verdad necesita algo suyo, con de cuál en el texto.
- **Cada cosa tiene un solo dueño:** el clima lo define un frente y los demás lo usan. Está en `juego.md` › Quién define cada cosa.
- **Uno arma el juego:** un frente junta lo de los otros y cuida que siempre haya una versión que se abre y se juega. Nada avisa si las partes andan solas y juntas no hacen un juego: si lo ves, decilo.
- **Lo barato se prueba, no se describe:** dos o tres muestras para elegir, vistas u oídas, con su `Q-n` (cómo van en la ruta, `formatos/ruta.md` › Elegir entre muestras que todavía no existen); al elegir una, las otras se guardan aparte o se borran. **Las maquetas** (`formatos/maquetas.md`) van para decidir una pantalla (menús, mochila, mapa) antes de hacerla y para comparar opciones; para lo demás no son obligatorias.
- **Una pantalla no se hace dos veces** (D-413): el HTML no pasa al motor, así que la maqueta decide la disposición y los textos y nada más: una por pantalla, otro estado solo si cambia una decisión, sin imitar cómo se comporta el juego. Lo que se juzga mejor en el motor se hace directo ahí. Cuando el usuario aprueba la pantalla en el juego, manda su captura (`formatos/maquetas.md` › La captura del juego) y la maqueta no se actualiza más. Las maquetas que ya estaban quedan como están.
- **Se piensa antes solo lo caro de cambiar:** el motor, cómo se guarda la partida, si es para uno o para varios, el tamaño del mundo. Cada una es una `Q-n` con su `D-n`, y queda en `juego.md`.
- **El evaluador** comprueba lo que una IA puede comprobar (que se puede hacer, que no se traba, que suena cuando tiene que sonar); cómo se siente lo dice el usuario jugando.
- **En `decisiones.md`**, donde va el hito o el paso, el `T-n` o el frente del que sale la decisión. «En qué estamos ahora» se acorta pasando lo anterior al `estado.md` de su frente.
- **Iridium** muestra en Frentes solo los frentes, sin nada en lugar de los hitos (D-406). El Núcleo aparece si hay preguntas o trabajo que no son de ningún frente.
- **Pasar un proyecto a juego** (el usuario cambió el tipo en la tarjeta, o un juego de antes que se pone al día): se escribe `juego.md` con lo ya decidido, citando de dónde sale; `docs/README.md` y `AGENTS.md` pasan a sus plantillas sin perder las reglas propias; lo que quedaba por hacer en la ruta del hito pasa a la ruta de un frente (lo que solo servía para el portón se descarta) y una `Q-n` que solo pedía el visto bueno de un portón sale de Preguntas abiertas; a los pasos que esperaban un hito se les saca el `depende`; en los frentes abiertos, `## Progreso` se saca y su `## Ruta` queda. Los documentos de los hitos no se borran ni se reescriben: quedan para consultar, con una línea en `docs/README.md` que lo dice. Si los hitos se recorrieron de verdad, `## Hito actual` y su tabla pasan al final de `estado.md` como están: Iridium no los muestra ni los revisa, y vuelven si cambia el tipo; si eran inventados, se sacan. **De juego a otro tipo:** se escriben `## Hito actual` y la tabla según dónde está de verdad, y el perfil.

## Qué guía leer antes de cada frente
Están en la biblioteca (`SKILL.md` › La biblioteca): con el conector, `biblioteca_leer` con la ruta de la tabla. **Se leen antes del primer paso del frente**, no cuando algo ya salió mal: dicen en qué orden se hace y qué sale caro cambiar después. Los nombres de los frentes son ejemplos: buscá la fila por lo que hace el tuyo, y si junta varios, van todas las que toca.

| Lo del juego entero | Leé |
|---|---|
| Al empezar, antes de abrir los frentes; y el frente que arma el juego | `juegos/borrador-jugable.md` |
| Al pensar el mundo: su estructura, su tamaño, si va a mano o generado | `juegos/mundos.md` |
| Al elegir el motor | `juegos/motor.md` |
| Al decidir cómo se arma por dentro y cómo se guarda, y cuando se traba | `juegos/fluidez-y-guardado.md` |
| Al armar las pruebas, desde lo primero que se juega | `juegos/pruebas-de-un-juego.md` |

| Si el frente es de… | Antes de empezarlo | Además, cuando… |
|---|---|---|
| El mapa, un nivel | `juegos/mapas.md` | el mapa cambia en cada partida o lleva casas con interior: `juegos/mundo.md` |
| El terreno, la naturaleza, los pueblos, la época | `juegos/mapas.md` y `juegos/generar-mundos.md` | hay que conseguir árboles, rocas o casas: `juegos/arte.md` |
| Los interiores, los objetos que se encuentran | `juegos/mundo.md` | hay que conseguir muebles y objetos: `juegos/arte.md` |
| La historia, la gente, las charlas | `juegos/historia-y-personajes.md` | la gente se ve o se mueve: `juegos/esqueletos-y-animaciones.md`; camina por el mapa: `juegos/mundo.md` |
| Los modelos, las texturas, la luz | `juegos/arte.md` | el modelo es una persona o unos brazos: `juegos/esqueletos-y-animaciones.md`, antes de hacerlo o elegirlo |
| Las animaciones, el cuerpo que se ve | `juegos/esqueletos-y-animaciones.md` | es en primera persona: `juegos/manos-y-armas.md` |
| Las armas y lo que se lleva en la mano | `juegos/esqueletos-y-animaciones.md` y `juegos/manos-y-armas.md`, en ese orden | algo tira o pega: `juegos/impacto-de-balas-y-golpes.md`; se hace su sonido: `juegos/sonidos-realistas.md` |
| El combate, los enemigos, el daño | `juegos/sonido-y-tension.md` y `juegos/impacto-de-balas-y-golpes.md` | el enemigo es gente con motivos: `juegos/historia-y-personajes.md` |
| El sonido | `juegos/sonido-y-tension.md` y `juegos/sonidos-realistas.md` | — |
| El clima, el frío, el hambre, las heridas | `juegos/sonido-y-tension.md` | — |
| Las pantallas (menús, mochila, mapa) | `formatos/maquetas.md` y `diseno/repaso-de-maquetas.md` | todavía no hay un estilo elegido: `diseno/direccion.md` |

- **La página general de su tema** (las de clase `tema`: el sonido, la animación, el combate… en general) se lee antes que la guía de la tabla si el tema es nuevo para el juego: da la teoría, las opciones y qué más leer. Se encuentra con `biblioteca_buscar`; no todos los temas la tienen todavía.
- **Al abrir un frente**, sus guías van en el **Leer antes** de su Próximo paso, por su ruta, y siguen ahí mientras les quede algo por aplicar: así las encuentra la IA que lo retome en otra conversación.
- **Al pasar un trabajo a un encargo**, nombrá en él la guía y la parte que le toca: esa IA no lee este archivo.
- **Una guía larga no se lee entera cada vez:** la primera, entera; al retomar, «En corto», «El orden» si los tiene, y la parte del paso.
- **Un frente que ya venía sin su guía** la lee antes de su próximo paso. Lo hecho no se rehace por eso: si algo contradice la guía y sale caro después, es un `T-n` o una `Q-n`.
- **Si ninguna fila le toca**, buscá el tema con `biblioteca_buscar` y, si no hay nada, en `fuentes/donde-buscar.md`. Lo que decidió el usuario manda sobre la guía.
