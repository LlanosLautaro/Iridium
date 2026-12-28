# Elegir el motor de un juego

**Resumen:** elegir el motor: Godot, Unreal y Unity por lo que cambia para el usuario, lo medido con la misma escena y la prueba que decide. Al elegirlo, antes de construir en serio. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio (Windows)
**Se aplica:** al investigar con qué se hace un juego, al elegir el motor y cuando el usuario pregunta si el motor lo limita.
**Fuente:** propia, con Godot 4.8 y Unreal 5.9 probados en un juego hecho con Iridium (D-399); las licencias y los precios, de la página de cada motor
**Revisada:** 2026-12-23

El motor es de lo más caro de cambiar después. Se elige con el usuario, por lo que él va a notar, y con una prueba en su PC, no con capturas de internet: las mejores suelen tener un estudio y objetos escaneados detrás.

## Qué se le pide
Ordenalo con el usuario antes de comparar, porque el orden decide:
1. Que la IA pueda armar, correr y mirar el juego sola, sin que el usuario abra el motor.
2. Que sea gratis, deje publicar y ande sin internet, si eso importa.
3. Que tenga lo que el juego pide (un mundo que se arma solo, interiores, mucha vegetación).
4. Que ande fluido en su PC y entre en su disco.
5. Que se vea bien. **Preguntá cuánto pesa esto, y volvé a preguntarlo con algo a la vista:** puede empezar último y pasar a decidir el motor cuando se ve la primera escena.

## Los tres que se compararon
| | Godot 4.8 | Unreal 5.9 | Unity 6.3 |
|---|---|---|---|
| **Costo** | Gratis, código abierto (MIT); pide [su aviso de licencia](https://godotengine.org/license/) | Gratis para empezar; [5 % de lo que pase de un millón de dólares](https://www.unrealengine.com/eula/unrealengine) por juego | [Gratis hasta 200.000 dólares en doce meses](https://unity.com/legal/editor-terms-of-service/software) |
| **Cuenta** | No pide | Se instala con la de Epic | La versión gratis se activa con una cuenta |
| **La IA sola** | Todo por consola y las escenas son texto | Sí, sin abrir ventanas, con scripts de Python y C++; más pasos y más formas de fallar. Su conector para IA es experimental | Sin probar |
| **Ver un cambio** | Segundos | Minutos si hay que empaquetar; unos 20 segundos corriendo sin empaquetar, con las herramientas de compilar instaladas | Sin probar |
| **Espacio** | Unos 2 GB, según su documentación | 33 GB el motor, más varios GB por proyecto | Sin medir |
| **Luz** | Varias técnicas; se elige y ajusta una por lugar | Una sola, ya encendida (Lumen) | Sin probar; [su línea realista ya no suma funciones](https://unity.com/topics/render-pipelines-strategy-for-2026) |
| **Modelos muy detallados** | Hay que hacerles versiones livianas | Los simplifica solo (Nanite) | Sin probar |

En ese juego la misma escena (un bosque con lluvia y una casa) se armó en los dos, en una PC con una RX 6700 XT, a 1920 × 1080, y se midió lo que tarda la placa de video en cada cuadro (menos es mejor; 16,7 ms son 60 cuadros por segundo):

| Versión | Bosque | Casa |
|---|---|---|
| Godot, sin luz rebotada | 7,3 a 8,4 ms | 9,0 ms |
| Godot, con luz rebotada | 10,7 ms | sin medir |
| Unreal, sin luz rebotada | 9,3 ms | 13,5 a 13,8 ms |
| Unreal, con luz rebotada y sombras comunes | 13,7 ms | sin medir |
| Unreal, con todo como viene | 24,5 a 24,8 ms | 12,9 a 13,0 ms |

Con modelos simples y ajustes parecidos se veían del mismo nivel. Los números son de esa escena y con la PC en uso: sirven para saber qué mirar, no para dar por elegido uno.

## Cómo se recomienda
- **Godot** si pesa más que la IA trabaje rápido y sola, el estilo es propio o simple, la PC es modesta o el disco es chico. El precio: lo realista cuesta más trabajo.
- **Unreal** si el realismo es parte de lo que el usuario quiere sentir y la PC lo permite. El precio: cada cambio tarda más, ocupa mucho más y hay más formas de fallar.
- **Unity** no ganó en nada de lo que más pesaba en ese juego, así que no se probó. Si el usuario ya lo usa, eso puede cambiarlo.
- **Otros, vistos por sus licencias y sin instalar:** CryEngine cobra 5 % desde los primeros 5.000 dólares por año y su última versión pública encontrada es de 2022; el kit de Metro Exodus no deja vender; publicar con s&box depende de permisos de terceros. Antes de proponer uno, volvé a leer su licencia.
- **Un juego 2D** no se probó: no uses estos números. Hacé la misma prueba con lo suyo.

## La prueba que decide
Un pedazo chico y descartable, en `spikes/`, con lo más caro del juego (si es un bosque con lluvia, eso, y no un cuarto vacío). Tres preguntas:
1. ¿Se mantiene en la meta de cuadros por segundo en la PC del usuario? El promedio y también los peores cuadros (`juegos/fluidez-y-guardado.md` › Medir).
2. ¿La IA lo arma, lo corre y saca capturas sin que el usuario toque nada?
3. Lo propio de ese juego: ¿dos partidas dan dos mundos?, ¿entra tanta gente?

Si se comparan dos, **la misma escena, los mismos modelos y la misma cámara**, medidas alternadas en el mismo rato, y que el usuario **camine las dos**: hay cosas que solo se notan en movimiento. (Sin probar: en ese juego la comparación quedó en fotos y medidas.)

## No quedar atado
- Los datos (objetos, personas, frases, lugares) en archivos propios, y las reglas descriptas por escrito: es lo que se conserva si cambia el motor.
- Los modelos, las texturas y los sonidos sirven en cualquiera; la luz, los materiales y el movimiento se rehacen.
- Un cambio de motor corrige el rumbo: se registra la decisión, y se dice qué se tira y qué sigue valiendo.

## Trabajar con un motor en la PC del usuario
- **Un solo motor abierto por vez**, fuera de la pantalla y sin sonido; al terminar, comprobar que no quede ninguno. Si ya hay uno abierto puede ser el usuario jugando: no se cierra (`juegos/pruebas-de-un-juego.md`).
- **Unreal:** Windows pide permiso del firewall por cada `.exe` nuevo o en otra carpeta: armá siempre en las mismas. Compilar mientras el editor trabaja tarda mucho más. Un modelo con Nanite sale gris en lo empaquetado, y no en el editor, si su material no tiene el permiso.
- **Godot:** el arranque sin ventana (`--headless`) no dibuja: las capturas piden una ventana fuera de la pantalla.

## Dónde buscar más
- Godot por consola: https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html
- Pruebas de Unreal por consola: https://dev.epicgames.com/documentation/en-us/unreal-engine/run-automation-tests-in-unreal-engine
- Las licencias de CryEngine: https://www.cryengine.com/support/view/licensing
