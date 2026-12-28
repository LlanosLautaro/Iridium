# Un borrador para jugar antes que nada

**Resumen:** cómo encarar un juego: la frase que lo sostiene, los frentes juntos y en chico, y un borrador feo que se juega entero antes que nada, con el orden en que conviene armarlo. Al empezar un juego y al armar sus frentes. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al empezar un juego, al armar sus frentes y cuando el usuario quiere jugar algo pronto.
**Fuente:** propia, probada en un juego en primera persona hecho con Iridium (D-399)
**Revisada:** 2026-12-23

Un juego se juzga jugándolo: ninguna maqueta dice si caminar se siente bien, si una tormenta da miedo o si dan ganas de otro día. Por eso conviene llegar pronto a un borrador que se juega entero, aunque sea feo, y que se tira. En el juego donde se probó, ocho iteraciones de la IA dieron una vuelta completa jugable antes de tener las pantallas definidas, y mucho de lo que hoy se sabe de fluidez y de personajes salió de ahí. El usuario lo jugó dos días seguidos y le dieron ganas de otro; falta que cuente cómo se sienten caminar, los sonidos y la gente.

## Primero, qué juego es
Va en `docs/juego.md`, una página (el framework: `referencias/juego.md`).

- **Una frase con el contraste que lo sostiene**, no una lista de funciones: qué se siente mal y qué alivia, qué se quiere y qué cuesta. Sirve para decidir qué entra: lo que no ayuda a esa frase pesa menos.
- **La vuelta completa**, contada en un párrafo con un principio y un final (prepararse, salir, encontrar, volver, usarlo). Es lo que el borrador tiene que dejar jugar.
- **La señal de que no funciona**, escrita antes: «da lo mismo estar adentro que afuera», «cada parte anda sola y juntas no hacen un juego».
- **Lo que después cuesta mucho cambiar se pregunta al principio**, cada cosa en su `Q-n`: si se juega solo o con otros, qué se pierde al morir, dónde se juega y si necesita internet, cuánto se puede gastar, y si es para jugarlo, para disfrutar crearlo o para publicarlo.

## Los frentes
- Las partes grandes van como frentes (por ejemplo: la casa y el cuerpo, el mundo, la gente), **juntas y en chico en una misma zona**. Una por vez tarda en parecerse a un juego; cada una como experimento aparte cuesta después unirlas. Si una se atrasa, se achica: ninguna se adelanta mucho a las otras.
- **Cada cosa tiene un solo dueño**, en la tabla de `docs/juego.md`: quién la define y quiénes la usan. El clima lo define un frente y lo usan los tres; las armas y el daño, lo mismo. Sin esa tabla, dos frentes inventan la misma regla de dos maneras.
- **El borrador es su propio frente**, aparte de los otros, con su carpeta en `spikes/` y su botón en `scripts.md`.

## El borrador
1. **Es descartable y se dice.** Vive fuera del código del juego y no obliga a elegir el motor: lo que queda es lo aprendido, no el código. Al usuario se le cuenta por sus consecuencias: se juega antes y parte del trabajo se tira.
2. **El orden que funcionó**, cada paso con algo para jugar:
   1. Caminar por el lugar y entrar a un interior.
   2. Que se oigan los pasos y el ambiente, y que el cuerpo tenga peso.
   3. Buscar cosas y llevarlas.
   4. Lo que aprieta (en ese juego, el frío, el hambre y la tormenta) y lo que lo alivia.
   5. Cerrar la vuelta: arreglar, descansar, guardar, morir y volver.
   6. Un peligro.
   7. Alguien con quien no se pelea.
   8. Un repaso entero: partidas seguidas, la fluidez y lo aprendido por escrito.
3. **Todos los números en un solo archivo** (velocidades, pesos, daño, cuánto dura un día). Los elige la IA para empezar, y cada cosa que diga el usuario se cambia en un lugar.
4. **Las reglas, separadas de lo que dibuja.** El archivo principal del borrador terminó haciendo de todo; en el juego de verdad va partido (`juegos/fluidez-y-guardado.md` › Las reglas, aparte del motor).
5. **Un jugador automático desde el primer día** (`juegos/pruebas-de-un-juego.md`): encontró casi todos los errores antes que el usuario.
6. **Dos copias:** la que abre el usuario y la que toca la IA. La segunda pasa a la primera cuando sus pruebas dan bien, y se guarda la anterior. Así el botón nunca abre algo roto.

## Lo que juzga cada uno
| Lo comprueba la IA | Lo dice el usuario jugando |
|---|---|
| Que se puede hacer la vuelta entera, muchas veces | Si dan ganas de otra |
| Que nada se traba, se pierde ni se duplica | Si caminar y apuntar se siente bien |
| Que cada sonido suena cuando tiene que sonar | Si pegan entre sí y si alguno molesta |
| Que alguien reacciona a lo que se le hace | Si se entiende qué quiere y si importa |

- Su prueba va como `Q-n` con pocas casillas de sensaciones, cuánto dura («una salida lleva unos 10 minutos») y qué es de relleno.
- Mientras el usuario no jugó, los números y el ritmo son una propuesta de la IA: decilo así en los documentos.
- **Lo que decidió la IA para que el borrador ande** (cuánto dura el día, con qué se empieza) se anota aparte, para confirmarlo jugando.

## Lo que se escribe al terminar
Un documento en `docs/research/` con lo aprendido, separado por quién lo va a usar: la arquitectura, las pruebas y cada frente. Y otro apartado con lo flojo y lo que nadie comprobó.

## Errores comunes
- Pulir el aspecto de algo que todavía no se sabe si es divertido. Pero si el usuario dice que el aspecto es parte de lo que quiere sentir, se trabaja en una prueba aparte, sin frenar el borrador (`juegos/arte.md`).
- Sumar funciones en vez de cerrar la vuelta.
- Pasar el código del borrador al juego: se escribió para aprender rápido, sin arquitectura.
- Esperar a tener el motor elegido para jugar algo.

## Dónde buscar más
- Darkwood, un juego de supervivencia que arma su mapa con lugares hechos a mano: https://news.xbox.com/en-us/2019/05/09/10-things-you-might-not-know-about-darkwood-coming-to-xbox-one-may-17/
- Road to Vostok, un juego de supervivencia hecho por una sola persona: https://pcgamer.com/hardcore-survival-shooter-road-to-vostok-is-looking-really-good-after-switching-engines-from-unity-to-godot
