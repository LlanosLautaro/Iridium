# Un jugador automático que prueba el juego

**Resumen:** receta de un jugador automático que juega solo, sin ventana a la vista ni sonido, y no da por bueno lo que no corrió. Desde el primer borrador que se juega. Juego · escritorio.
**Clase:** receta
**Para:** juego · escritorio (Godot, Unreal)
**Se aplica:** al armar las pruebas de un juego, desde el primer borrador que se puede jugar.
**Fuente:** propia, probada con Godot 4.8 y Unreal 5.9 en un juego hecho con Iridium (D-399)
**Revisada:** 2026-12-23

El juego se juega solo, fuera de la pantalla del usuario, sin sonido y acelerado: camina, mira, usa y tira con teclas y mouse simulados, y al terminar dice qué anduvo. Dos días de juego tardaron entre 45 y 85 segundos, y encontró casi todos los errores antes que el usuario. Para una app que no es un juego va `recetas/pruebas-sin-ventanas.md`; la regla de no ocupar la pantalla es la misma.

## Qué se arma
1. **Las reglas, probadas sin abrir el juego** (el frío, la memoria de la gente, el reparto de cosas, guardar y abrir): `--headless` en Godot. En 4.8, gdUnit4 6.2.3 avisó de todo, con `--ignoreHeadlessMode`; GUT 9.7.1 dijo «bien» con un archivo de pruebas roto.
2. **El jugador automático,** un archivo del juego que se prende solo con un argumento (`prueba=salida`) y usa las mismas teclas que el usuario, no atajos por adentro. Un guion corto por cosa: una salida entera, morir y volver, guardar y seguir, cada personaje, cada pelea.
3. **Una partida entera, varias seguidas:** encuentra lo que las sueltas no ven, cosas que andan solas y se estorban juntas.
4. **La fluidez, aparte:** a velocidad normal, varias veces (`juegos/fluidez-y-guardado.md` › Medir).

## Cómo corre sin molestar
- **Un solo motor abierto por vez.** El guion mira antes si hay uno y, si lo hay, no corre: puede ser el usuario jugando, y no se lo cierra. Varias pruebas van en la misma corrida.
- **Una ventana chica fuera de la pantalla y el juego dibujado aparte.** Una del tamaño de la pantalla pasa a pantalla completa y roba el foco. En Godot:
  ```bash
  godot_console.exe --path . --audio-driver Dummy --position -20000,-20000 -- prueba=salida
  ```
  con la ventana de 64 × 64 y el juego en un `SubViewport` a la medida real. Lo que va después de `--` lo lee el juego con `OS.get_cmdline_user_args()`.
- **Al terminar se cierra solo el motor que abrió la prueba,** por su número de proceso y con los que abrió él (`taskkill /T`), y se comprueba que no quede ninguno. (En ese juego los guiones lo cerraban por su nombre, que cierra todos: anduvo porque antes miran que no haya otro.)
- **La partida de la prueba va en su propio archivo:** nunca la del usuario.
- Sin ventana (`--headless`) no se dibuja: las capturas piden la ventana escondida.
- Godot suelta las teclas simuladas si cambia el foco de Windows: el jugador automático las vuelve a apretar.
- En Unreal, armá y probá siempre en las mismas carpetas (Windows pregunta por cada `.exe` nuevo) y borrá las fotos de la corrida anterior: se leían las viejas.

## La trampa: «salió bien» sin haber corrido
Godot puede terminar con resultado 0 aunque un archivo no compile: lo midieron otros usuarios hasta la 4.7.2; en la 4.8 se vio que GUT da por bueno un archivo de pruebas roto. Por eso:
- La prueba termina con una línea propia, `FIN n de m`. **Si no aparece, falló,** y `m` tiene que ser el número esperado.
- La corrida se corta apenas aparece `SCRIPT ERROR` o `Parse Error`, y tiene un tope de tiempo.
- Antes de cada corrida, una revisión que solo compila: tarda unos 4 segundos.

## Qué conviene probar siempre
- Hacer la vuelta entera del juego con varias semillas, sin quedarse trabado.
- Empujar contra paredes y muebles, entrar y salir por cada puerta.
- Todas las combinaciones de una charla o un trueque: que siempre quede una salida y que nada se pierda ni se duplique.
- Cada camino que lleva a una pelea: que avise antes de tirar.
- Guardar, cerrar, abrir y comparar; matar el proceso mientras guarda.
- Que lo garantizado aparezca: cientos de repartos sorteados.

## Cómo se prueba
- La IA rompe algo a propósito (un archivo que no compila, una puerta tapada) y mira que la prueba lo diga.
- Corre una partida entera y mira las capturas: no están en blanco ni son de otra corrida.
- El evaluador aparte juega sus propios recorridos en una copia, con los criterios escritos antes; en ese juego encontró tirones, un enemigo que tiraba sin avisar y una charla en la que solo quedaba irse.
- Con el usuario, una `Q-n` solo con sensaciones: cómo se siente caminar, si los sonidos pegan, si dan ganas de seguir. Y que, con las pruebas corriendo, no vea ninguna ventana.

## Dónde buscar más
- gdUnit4: https://github.com/godot-gdunit-labs/gdUnit4
- Lo que Godot da por bueno aunque falló: https://forum.godotengine.org/t/things-that-exit-0-in-godot-4-headless-even-though-they-failed-measured-reproducible/145990
- Las pruebas de Unreal por consola: https://dev.epicgames.com/documentation/en-us/unreal-engine/run-automation-tests-in-unreal-engine
