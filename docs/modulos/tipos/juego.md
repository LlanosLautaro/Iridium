# Un juego, sin hitos

**Fecha:** 2026-12-24
> Construido el 2026-12-24 (TP-I5); lo que manda es el framework: `SKILL.md` › Un juego. Propuesta de T-154. Base: el chat del 2026-12-23 y 24 y `../../research/juegos-y-coordinador.md`. Q-572 contestada: la tarjeta, en D-408.

## Para qué
Los hitos sirven para una app: primero qué es, después cómo se usa, cómo se construye y cómo se ve. Un juego no va en ese orden. El mapa, la historia, los modelos, el sonido y el clima avanzan a la vez, se influyen y pocas veces uno espera a otro. Hoy un juego lleva los hitos de una app y su tarjeta dice «UX» cuando lo que se está buscando es que la lluvia se sienta bien.

## Lo ya decidido
Un juego no lleva hitos ni portones: se trabaja por frentes.

## Los frentes de un juego
- **Un frente es un área** (clima, sonido, armas y objetos, mapa, historia, pantallas), no una función que se termina. No recorre los nueve pasos de una sección.
- **Repite un ciclo:** probar una o varias muestras, elegir, ajustar y meterlo en el juego. Cada vuelta es un paso de su `## Ruta`.
- **Se abre y se deja quieto cuando conviene.** «Hecho» quiere decir que hoy no le falta nada.
- **Las dependencias son la excepción:** se marcan solo donde existen, con `depende`, como hoy.
- **Cada cosa tiene un solo dueño.** El clima lo define un frente y los demás lo usan.
- **Uno arma el juego:** el frente que junta lo de los otros y cuida que siempre haya una versión que se abre y se juega.

## Probar en vez de planificar
- **Lo barato se prueba, no se describe:** dos o tres muestras para elegir, vistas u oídas. Al elegir una, las otras se guardan aparte o se borran.
- **Las maquetas siguen** para todo lo que es pantalla (menús, mochila, mapa) y para comparar opciones. No son obligatorias para lo demás.
- **Se piensa antes solo lo caro de cambiar:** el motor, cómo se guarda la partida, si es para uno o para varios, el tamaño del mundo. Cada una es una pregunta con su decisión.

## Qué queda y qué se va
| Queda | Se va |
|---|---|
| Las preguntas, el trabajo, las decisiones, los scripts y el control | El hito actual, su tabla, su ruta y los portones |
| Los frentes con su ruta y el avance solo | Los nueve pasos dentro de cada frente |
| Una página con qué juego es: la frase que lo sostiene y lo que no es | Los documentos obligatorios por hito |
| Las maquetas de las pantallas | «No escribir código antes del hito 7» |
| El evaluador, para lo que se puede comprobar | |
| El perfil de protección, si el juego se va a publicar | |

Los documentos que un juego ya tenga no se borran: quedan como material de consulta.

## Lo que falta elegir: qué dice por dónde va el juego
**Elegido el 2026-12-24: B, solo los frentes (D-406).** Si con el uso las partes no se juntan, se vuelve a mirar A.

Sin hitos hace falta algo que conteste «¿cómo viene?». El riesgo de trabajar solo por áreas es conocido: cada parte anda sola y juntas no hacen un juego.

| Opción | Qué se ve arriba de los frentes | A favor | En contra |
|---|---|---|---|
| **A · Lo próximo que se juega** (recomendada) | Una frase con lo que vas a poder jugar («Pasar una tormenta en la casa») y qué le falta de cada frente | Junta las áreas sin ponerlas en fila; dice qué importa ahora | Hay que elegir la siguiente cuando se cumple |
| **B · Solo los frentes** | Nada: cada frente con lo suyo | Lo más libre y corto de construir | Nadie avisa si las partes no se juntan |
| **C · Etapas sueltas** | Una palabra: probando, produciendo o cerrando | Dice de un vistazo en qué momento está | No dice qué hacer, y se parece a los hitos |

En A no es un portón: nada queda frenado por no haberla cumplido, y se cambia cuando se quiera.

## Las pantallas
Maquetas del 2026-12-24, mostradas en Q-572, sin objeciones a Frentes ni a Recién creado. Los datos son de muestra.
- **Frentes** (`../../diseno/pantallas/juego-frentes.html`): el tablero de siempre, sin la tarjeta de los hitos ni el hito en la cabecera o en la barra de abajo. Varios frentes pueden tener la ruedita de la IA trabajando a la vez. «Por empezar» y «Archivados» (los que hoy no tienen nada por hacer) siguen igual.
- **Recién creado** (`../../diseno/pantallas/juego-vacio.html`): dice que todavía no hay frentes y cómo aparecen.
- **La tarjeta** (`../../diseno/pantallas/juego-tarjeta.html`): descartadas las tres formas: no lleva renglón de abajo, como ninguna tarjeta (D-408, T-343).

Para construir:
- El Núcleo aparece solo si hay preguntas o trabajo que no son de ningún frente, también cuando todavía no hay frentes: si no, quedarían escondidos.
- Nombrar un frente «En uso» no dice nada en un juego: el que está hecho y vuelve a tener trabajo se ve «En curso».
- Lo que espera a otro frente lo dice el texto del paso, como hoy.
- La tarjeta no nombra ningún hito, tampoco al pasar el mouse, y en Frentes del celular tampoco se ven.
- Nuevo proyecto todavía dice que un juego sigue los hitos de una app: su explicación cambia en el mismo cambio.

## Lo que sigue
1. La tarjeta de todos los proyectos sin hitos ni frentes (T-343): hecha, TP-I4.
2. En un solo cambio (D-086): el framework y sus plantillas, lo que lee Iridium, el control, las pruebas y la novedad para los juegos que ya existen: hecho, TP-I5.
3. Pasar un juego de verdad al formato nuevo: le llega como novedad del framework y lo hace la IA de ese proyecto con Ponerse al día.
