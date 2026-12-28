# Un juego fluido y partidas que no se rompen

**Resumen:** que ande fluido y que guardar no rompa partidas: cómo medir, lo que más rindió, las reglas aparte del motor y las versiones del guardado. Al decidir cómo se arma por dentro y cuando el juego se traba. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al decidir cómo se arma un juego por dentro, al construir el guardado y cuando el juego se traba o va lento.
**Fuente:** propia, medida en un juego hecho con Iridium (D-399)
**Revisada:** 2026-12-23

Lo medido es de Godot 4.8 y Unreal 5.9 en una PC con Ryzen 7 5700 y RX 6700 XT, a 1920 × 1080. Usalo para saber qué mirar primero; los números de otro juego se miden de nuevo.

## Medir
- **La meta se acuerda con el usuario** (60 cuadros por segundo son 16,7 ms por cuadro) y se mide en su PC.
- **El promedio engaña:** daba 98 con caídas a 50. Anotá también el 1 % más lento, el peor cuadro y cuántos quedaron por debajo de la meta.
- **Por separado:** el procesador que prepara el dibujo, la placa de video y las reglas del juego. En ese juego lo que trababa no era la placa ni las reglas: era preparar el dibujo.
- **Siempre el mismo recorrido,** a velocidad normal y varias veces; el tramo más pesado, aparte (llegar a la casa con tormenta y fuego).
- **La PC está en uso.** Un número suelto no dice nada: medí las dos versiones alternadas en el mismo rato, y compará el tiempo de la placa antes que los cuadros por segundo.
- Para saber qué cuesta, apagá una cosa por vez. Dejá margen: el usuario tiene otros programas abiertos.

## Lo que más rindió
- **No dibujar lo que la niebla tapa.** Los árboles entre 260 y 420 metros eran la mitad de los dibujos por cuadro, y sin ellos las fotos se veían iguales.
- **Sombras baratas:** lo lejano no proyecta, y lo cercano proyecta la de su versión simple.
- **Nada que se mueva siempre entra en la cuenta de una luz con sombra.** El viento en los árboles obligaba a rehacer las sombras de las lámparas en cada cuadro.
- **Nada que pase seguido crea y borra cosas.** Con unas 20.000 en el mundo, cada gota de una gotera trababa 6 ms. Sonidos, balas, polvo y marcas se crean al cargar y se reusan.
- **Lo que aparece de golpe se dibuja una vez al cargar** (una persona, un arma, el fogonazo), así no traba la primera vez.
- Lo que tarda (buscar un camino largo) va en segundo plano.
- En Unreal, las sombras nuevas eran lo más caro del bosque, y en el interior convenían: se decide por lugar.
- La luz rebotada cuesta: en Godot sumó entre 2,3 y 3,4 ms por cuadro en el bosque.

## Las reglas, aparte del motor
- **Reglas:** hambre, frío, heridas, qué quiere y recuerda cada persona, dónde va cada lugar, el reloj. No conocen escenas, sonidos ni pantallas.
- **Motor:** dibujar, sonar, chocar, caminar, animar, leer el teclado.
- **Entre las dos:** el motor informa («está bajo techo») y las reglas contestan («se está calentando»).
- Así las reglas se prueban en segundos, se guardan fácil y sobreviven a un cambio de motor. El movimiento, la puntería y encontrar camino no conviene separarlos: dependen mucho del motor.

## Guardar
- **Datos simples (JSON), con nombres fijos** (`casa_techo_cuarto`), nunca la ruta de un archivo ni el lugar en una lista. Nada de guardar objetos del motor enteros: atan la partida a las clases del juego y pueden traer código.
- **Escribir aparte, leerlo y recién ahí reemplazar,** con una suma de control y la penúltima guardada. Se mató el juego 12 veces mientras guardaba y se cortó o cambió el archivo de 60 maneras: siempre abrió. Un corte de luz no se probó.
- **Un número de versión del guardado,** con un paso por versión y una copia antes de convertir. Lo que ya no existe se saca con aviso; una partida más nueva que el juego no se abre. Partidas viejas de muestra quedan con las pruebas.
- **En un mundo generado se guarda el resultado, no solo la semilla:** un arreglo al generador cambiaría las partidas viejas. Conviene en dos archivos: el mundo, que se escribe una vez, y el estado, que se reescribe.
- **Al leer JSON en Godot los enteros vuelven con decimales:** hay que convertirlos.
- Guardar solo en un lugar seguro suma tensión y puede molestar si la salida es larga: preguntalo. Cerrar el juego en plena salida no debería perderla.
- El tirón de guardar se tapa con algo que ya pasa (la pantalla negra al dormir).

## Mods, si algún día van
No se construye nada, pero sale barato dejar los datos en archivos con un nombre con prefijo (`base:lata_comida`), cargarlos por una sola puerta y tolerar lo que falta. Un mod con código corre con el juego: es un riesgo de seguridad y se decide aparte.

## Dónde buscar más
- Guardar partidas en Godot: https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html
- No dibujar lo tapado en Godot: https://docs.godotengine.org/en/stable/tutorials/3d/occlusion_culling.html
