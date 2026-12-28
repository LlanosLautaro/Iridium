# Sonido, clima y peligro que se sienten justos

**Resumen:** el sonido del ambiente, el clima, el cuerpo del jugador y un combate justo: de dónde salen los sonidos, cómo se arman por capas y cómo se avisa el peligro. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al diseñar o construir el sonido, el clima, el cuerpo del jugador (frío, hambre, heridas) o el combate de un juego.
**Fuente:** propia, probada en parte en un juego hecho con Iridium (D-399); lo de otros juegos, con su enlace donde se cuenta
**Revisada:** 2026-12-23

La tensión entra por el oído y se sostiene con avisos: el jugador acepta perder si entendió qué pasó y pudo evitarlo. **Qué está probado:** que los sonidos, la tormenta con aviso, el cuerpo y un enemigo armado funcionan en un borrador. Cómo suena todavía no lo juzgó nadie, y cómo se siente, solo en parte: dieron ganas de seguir jugando. **La IA no oye.** Elige por título, duración y licencia, y comprueba que suene cuando tiene que sonar; si emociona o molesta lo dice el usuario, y conviene que sea de lo primero que juzgue.

## De dónde salen los sonidos
El borrador usó OpenGameArt y los disparos de The Free Firearm Sound Library. De Sonniss y Freesound se leyó la licencia, y no se bajó ni se escuchó nada.

| Fuente | Qué da | Licencia |
|---|---|---|
| [Sonniss GameAudioGDC](https://sonniss.com/gdc-bundle-license/) | Muchos GB profesionales | Propia: gratis para juegos, sin nombrar al autor; no se reparten sueltos ni se entrena IA |
| [The Free Firearm Sound Library](https://opengameart.org/content/the-free-firearm-sound-library) | Disparos de fusil, escopeta, pistola y revólver | CC0 |
| [OpenGameArt](https://opengameart.org) | Lluvia, viento, fuego, pasos | Cambia en cada uno: solo CC0 |
| [Freesound](https://freesound.org/help/faq/) | De todo | Cambia en cada uno: solo con el filtro CC0, y leyendo la descripción (uno marcado CC0 salía de un video ajeno) |

- Anotá de cada uno el enlace, el autor, la licencia y la fecha, en el momento de bajarlo.
- Con un programa se fabrican los sonidos simples (gotas, truenos, golpes) para no esperar; falta que alguien diga si convencen. Los gritos, los quejidos y las voces salen artificiales.
- Vienen de grabadores distintos: hay que emparejar el volumen y el ruido, y preparar la repetición de los que no lo traen.

## Cómo se arma
Cómo se logra que cada sonido convenza (sus capas, el lugar, la mezcla), qué traen por dentro los paquetes gratis y un medidor para la IA que no oye, en `juegos/sonidos-realistas.md`.

- **Por capas, no una grabación entera,** que cansa: [Hunt: Showdown](https://huntshowdown.com/news/behind-the-storm-technical-design-of-thundershower-in-hunt-showdown) suma gotas según el material, un fondo que las une, viento grave, ráfagas y truenos lejanos.
- **Varias tomas y el tono un poco distinto** en pasos, impactos y gotas.
- **Adentro y afuera, dos canales:** al cruzar la puerta, en un instante corto, el de afuera pierde los agudos y el de adentro sube. Cuánto se apaga puede depender del estado de la casa: así un arreglo se oye.
- El trueno llega tarde: los segundos divididos por tres son los kilómetros.
- **Los sonidos se crean al cargar y se reusan.** Crear y borrar uno por gota trabó el juego (`juegos/fluidez-y-guardado.md`).

## Que el clima importe
- **Avisa antes de llegar:** viento, luz y truenos unos 90 segundos antes, para decidir si volver. Que dé miedo lo tiene que decir el usuario.
- Tiene que cambiar qué conviene hacer: tapa los pasos, enfría, oscurece. Si solo se ve, es decorado.
- Se mueven las plantas, la lluvia y las manos, no la cámara, que marea. Las sacudidas se pueden apagar.
- **Los destellos, no más de unos tres por segundo,** y se pueden suavizar en las opciones ([guía 118 de Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118)).

## Mostrar qué le pasa al cuerpo
- **Sin barras se puede, y se entiende menos:** en un [experimento](https://www.yorku.ca/mack/ec2018.html), la vida se entendió mejor con un indicador en pantalla. Preguntalo, con las opciones tocables.
- Cada problema, por dos sentidos y nunca solo por el color ([guía 103 de Xbox](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)).
- **Una señal para cada cosa:** si los bordes de la pantalla los usa todo, no distinguen nada.
- Lo que mata, primero estorba. Y una señal no desaparece al empeorar, aunque en la realidad pase: parecería que mejoraste.
- Guardá lo que se muestra aparte de cómo se dibuja: el usuario puede querer pasarlo a un objeto (un reloj, una libreta).

## Un combate justo donde se muere rápido
Cómo se siente cada tiro, al darlo y al recibirlo, en `juegos/impacto-de-balas-y-golpes.md`.

1. **Avisan antes:** se oyen, hablan, levantan el arma y tardan en apuntar; más, si está lejos u oscuro.
2. **Los tiros que fallan se ven y se oyen,** pegan cerca y dicen de dónde vienen.
3. **No aciertan dos a la vez:** todos tiran, pero de a uno por vez puede acertar. Lo decide un solo lugar del código. Sin probar: hubo un solo enemigo a la vez.
4. **Lo que hace el jugador cambia el resultado:** cubrirse, agacharse o alejarse les da menos chances.
5. **El daño es igual para todos.** Cuánto ayuda la puntería enemiga puede ser una elección al empezar.
6. **Al morir se entiende por qué:** quién, desde dónde y con qué.

Los puntos 2 a 4 salen de un [capítulo de Game AI Pro 3](https://www.gameaipro.com/GameAIPro3/GameAIPro3_Chapter33_Using_Your_Combat_AI_Accuracy_to_Balance_Difficulty.pdf), pensado para juegos donde se aguantan varios tiros: sus tiempos no sirven tal cual.

**Lo que falló al probarlo:** el enemigo tiraba sin avisar después de un tiro al aire, y si el jugador le pegaba antes, su primer tiro ya podía herir. Cada camino que lleva a una pelea necesita su propia prueba.

## Dónde buscar más
- Efectos de sonido en Godot: https://docs.godotengine.org/en/stable/tutorials/audio/audio_effects.html
- Las guías de accesibilidad de Xbox para juegos: https://learn.microsoft.com/en-us/gaming/accessibility/guidelines
