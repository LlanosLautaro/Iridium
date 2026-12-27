---
name: biblioteca
description: La biblioteca de Iridium, lo que sabe de diseño y desarrollo para cualquier proyecto: recetas probadas, guías para hacer bien una pantalla, catálogos para elegir con el usuario, lo propio de un juego (motor, mundo, historia, arte, sonido) y dónde buscar. Miralo antes de diseñar una pantalla o una maqueta, antes de armar las pruebas de un proyecto, y antes de resolver algo que suena a problema común (actualizar una app, guardar datos, empaquetar); leé solo la entrada que sirve.
---

# La biblioteca de Iridium

Este archivo es el índice: una línea por entrada, con lo que resuelve y para qué proyectos vale (el `tipo` de la ficha: app, herramienta, juego; y cómo corre: escritorio, página, consola). Elegí por esa línea y leé **solo esa entrada**, con la ruta relativa a esta carpeta. Si nada sirve, `fuentes/donde-buscar.md`. En una conversación de Iridium, el conector `iridium` hace lo mismo con `biblioteca_buscar` (por tema, con si vale para el tipo del proyecto) y `biblioteca_leer`.

Un tema cuenta algo en general y enlaza a lo que lo desarrolla; una receta se aplica tal cual y dice cómo se prueba; una guía es una lista para repasar lo que hacés; un catálogo trae opciones para mostrarle al usuario y que elija. A él se le cuenta por lo que cambia, no por su código.

## Recetas
- `recetas/pruebas-sin-ventanas.md`: mientras corren las pruebas no aparece ninguna ventana ni consola, no se roba el foco ni suena nada. Todos los proyectos · escritorio, página.
- `recetas/actualizacion-en-esta-pc.md`: toda app de escritorio se usa instalada y se pone al día sola en la PC de su código; abierta, avisa «Versión nueva lista» y entra al cerrarla. Siempre, desde que hay algo para usar. App, herramienta, juego · escritorio.
- `recetas/apk-al-celular.md`: la app de Android de un proyecto llega al celular desde Iridium, por la Wi-Fi de la casa: en Apps del celular, Instalar, Actualizar o Abrir, sin tiendas ni internet. Desde que arma un APK. App, herramienta, juego · celular.
- `recetas/actualizacion-sola.md`: sobre la anterior, la app se pone al día también en otras PC desde sus versiones publicadas; solo si el usuario la pide. App, herramienta · escritorio.

## Diseño
- `diseno/direccion.md`: cómo proponer una dirección visual que no sea la de siempre: nombrar lo habitual y alejarse con una idea del mundo de la app, dos o tres direcciones a distancias distintas y tres preguntas antes de mostrarlas. Al proponer o afinar una dirección (hitos 4 y 6). Todos los que tienen interfaz.
- `diseno/estilos.md`: cuatro estilos listos para empezar una dirección (Negro de instrumento, Vidrio esmerilado, Papel y tinta, Consola de película), cada uno un archivo de tokens con su uso, su contraste calculado, cuándo va y cuándo no; se cruzan con la idea de la app, no la reemplazan. Al proponer direcciones (hitos 4 y 6) o cuando el usuario pide ver estilos. Todos los que tienen interfaz.
- `diseno/movimiento.md`: seis movimientos que dicen algo (pulso, brillo, luz que cruza, entrada escalonada, barrido de radar, datos que corren), cada uno una pieza para copiar con su ficha y su versión quieta. Al sumar el movimiento al design system (hito 6) o cuando una pieza tiene que avisar que espera, carga o busca. Todos los que tienen interfaz.
- `diseno/repaso-de-maquetas.md`: la lista para repasar una maqueta antes de mostrarla (lo que sobra, el ruido, los textos, la letra, los espacios, el piso, el movimiento y lo que no va). Todos los que tienen interfaz.

## Desarrollo
(Todavía no hay entradas.)

## Juegos
- `juegos/disciplinas.md`: el mapa de todas las disciplinas con las que se hace un videojuego: qué hace cada una, qué necesita de las otras y qué les da, cuándo entra, en qué orden aprenderlas, qué cambia entre una persona y un equipo, en qué no se ponen de acuerdo y por dónde empezar según lo que uno quiera hacer. Es la puerta de entrada a la parte Juegos. Al empezar de cero, al repartir el trabajo y para saber qué otra entrada leer. Juego · escritorio.
- `juegos/estudio-de-juegos.md`: la página general del estudio de los juegos: de dónde vienen (de mesa y electrónicos, también fuera de Estados Unidos, Europa y Japón), qué cambió en cada etapa para quien los hace, los géneros, las corrientes que los estudian, cómo analizar un juego paso a paso, representación, ética, violencia, adicción, juegos para enseñar o entrenar, gamificación y conservación. Al buscar referencias, al elegir género, al analizar un juego ajeno y al tocar un tema delicado o querer enseñar algo. Juego · escritorio.
- `juegos/diseno-de-juegos.md`: la página general del diseño de cualquier juego: qué es un juego, los marcos para pensarlo y sus críticas, reglas, decisiones, bucles y sistemas, progresión, dificultad, equilibrio y economía, qué cambia según el género, en qué orden se prueba y qué sale mal, con casos de juegos de verdad. Al inventar o revisar las reglas, y cuando algo anda pero aburre o se resuelve siempre igual. Juego · escritorio.
- `juegos/jugador.md`: la página general de quien juega: por qué juega y los tipos de jugadores, qué emociones provoca un juego y con qué (tensión, miedo, alegría, orgullo, tristeza, ternura, culpa, sorpresa, calma, asombro), inmersión y presencia, flujo, atención, memoria y aprendizaje, frustración, cansancio y mareo, hábitos y daño, edad y discapacidad, y cómo se comprueba que se sintió. Al decidir qué tiene que sentir el jugador, y cuando un juego confunde, asusta de más, marea o no engancha. Juego · escritorio.
- `juegos/controles-y-sensacion.md`: la página general de cómo se maneja cualquier juego y qué se siente al hacerlo: qué es la sensación de juego y quién la discute, cuánto retraso se nota, movimiento y ayudas que no se ven, cuánto exagerar, la cámara que sigue, vibración, cada aparato (mando, teclado, táctil, realidad virtual, volante), cambiar controles, qué cambia según el género y cómo se mide. Al decidir los controles y cuando responder se siente lento, resbaloso o sin peso. Juego · escritorio.
- `juegos/mundos.md`: la página general de los mundos de cualquier juego: qué partes tienen y cómo se arrastran entre sí, qué estructuras hay (niveles en fila, centro con ramas, mundo abierto, arena, generado…), a mano o generado, en qué orden se hacen, qué sale mal, cómo se comprueba y en qué no se ponen de acuerdo, con enlaces a lo que desarrolla cada parte. Al empezar a pensar el mundo, antes de elegir su estructura y su tamaño. Juego · escritorio.
- `juegos/programacion.md`: la página general de programar cualquier juego: el ciclo y el tiempo, la matemática y la física de base, choques, cómo se organiza el código y los datos, motores y lenguajes (también hacer sin motor), cargar y guardar sin romper partidas, herramientas y archivos pesados, encontrar errores, qué cambia en computadora, consola, celular, navegador y realidad virtual, y dónde ayuda y falla la IA. Al decidir con qué y cómo se arma, al sumar una plataforma y cuando algo falla por dentro. Juego · escritorio.
- `juegos/borrador-jugable.md`: cómo encarar un juego: la frase que lo sostiene, los frentes juntos y en chico, y un borrador feo que se juega entero antes que nada, con el orden en que conviene armarlo. Al empezar un juego y al armar sus frentes. Juego · escritorio.
- `juegos/motor.md`: elegir el motor: Godot, Unreal y Unity por lo que cambia para el usuario, lo medido con la misma escena y la prueba que decide. Al elegirlo, antes de construir en serio. Juego · escritorio.
- `juegos/mapas.md`: diseñar un mapa o un nivel: los pasos en orden, qué cambia según el tipo de juego, orientarse, tensión y descanso, combate, atajos y bordes, cómo se reparten siete mapas famosos y una lista para revisarlo. Antes de construir un mapa y al revisarlo. Juego · escritorio.
- `juegos/mundo.md`: el mundo y sus lugares: un mapa que cambia en cada partida sin salir vacío ni repetido, casas por piezas, qué se encuentra en cada una, caminos para la gente y cómo lo comprueba la IA. Juego · escritorio.
- `juegos/generar-mundos.md`: que un paisaje se crea: en qué orden se genera, montañas gastadas por el agua, ríos que bajan y se juntan, bosques con manchas y claros, dónde nace un pueblo y qué cambia con la época (romana, medieval, del tren, del auto, soviética, abandonada), alturas reales gratis, qué trae Unreal 5 y qué cambia en Godot, y una herramienta (`juegos/generar-mundos/relieve.py`) que crea un relieve, lo mide, lo dibuja y traza caminos. Antes de hacer el terreno y al sumar ríos, bosques, caminos o pueblos. Juego · escritorio.
- `juegos/narrativa.md`: la página general de la historia y la narrativa de cualquier juego: relato, historia y trama, tema, conflicto, ritmo y punto de vista, las estructuras (tres actos, viaje del héroe, kishōtenketsu) con sus críticas, ramas, consecuencias y finales, contar con el espacio y los sistemas, misiones, diálogos y frases sueltas, mundos de ficción, contar sin palabras, el trabajo con el equipo, la IA y cómo saber si se entiende. Al decidir qué cuenta un juego y cómo, y cuando no se entiende o no importa. Juego · escritorio.
- `juegos/personajes.md`: la página general de los personajes de cualquier juego: qué hace que importen, deseo, defectos y arco, relaciones y voz, el que se maneja (con historia, vacío o creado), enemigos, compañeros, vendedores, extras y multitudes, sin palabras, silueta y color, lo que dicen postura y cara, el valle inquietante, estereotipos, la ficha, el orden de trabajo y qué preguntarle a quien juega. Antes de inventar o dibujar a alguien, y cuando nadie se acuerda de nadie. Juego · escritorio.
- `juegos/historia-y-personajes.md`: la historia y los personajes: cómo contarla en un mundo que cambia, gente con motivos y memoria sin IA conversacional, y charlas que no se rompen. Juego · escritorio.
- `juegos/arte.md`: el arte con recursos gratis: de dónde salen modelos, texturas, personas y animaciones, con sus licencias, y qué mejora más el aspecto (la luz, el desgaste, los árboles). Juego · escritorio.
- `juegos/esqueletos-y-animaciones.md`: esqueletos y animaciones de personas y de brazos en primera persona: qué huesos hacen falta, qué es caro cambiar después, probar las posturas antes de la ropa, y si manda el arma o la mano. Antes del primer personaje y cuando un modelo se deforma. Juego · escritorio.
- `juegos/manos-y-armas.md`: manos y armas en primera persona, paso a paso: brazos sueltos o cuerpo entero, dónde van en la pantalla, que no atraviesen paredes, el peso y el vaivén por capas, apuntar, recargar por etapas, las manos sin arma, qué trae Unreal 5 y qué cambia en Godot, y qué comprueba la IA sola. Antes de la primera arma u objeto en la mano, y cuando las manos flotan, se sienten pegadas o marean. Juego · escritorio.
- `juegos/sonido.md`: la página general del sonido en cualquier juego: qué hace (informar, dar peso, emocionar, situar), la teoría (dentro o fuera del mundo, escucha, silencio), qué pide cada familia (ambiente, clima, pasos, objetos, armas, interfaz, voces), de dónde salen y cómo se diseñan, cómo responde al juego, la mezcla, el orden de trabajo, qué sale mal y cómo se comprueba, también para quien no oye. Al empezar a pensar el sonido y antes de juntar sonidos. Juego · escritorio.
- `juegos/sonido-y-tension.md`: el sonido del ambiente, el clima, el cuerpo del jugador y un combate justo: de dónde salen los sonidos, cómo se arman por capas y cómo se avisa el peligro. Juego · escritorio.
- `juegos/sonidos-realistas.md`: que un disparo, un paso, un golpe o una puerta suenen de verdad: sus capas, no repetirse, el eco de cada lugar, las paredes y la distancia, la mezcla, qué trae Unreal 5 y qué cambia en Godot, paquetes gratis revisados por dentro, y un medidor (`juegos/sonidos-realistas/medir.py`) que encuentra sonidos rotos y arma la página para que el usuario elija de oído. Al hacer los sonidos y cuando suenan falsos o repetidos. Juego · escritorio.
- `juegos/impacto-de-balas-y-golpes.md`: que un tiro o un golpe se sienta al pegar en un juego realista: qué pasa en cada instante, la bala contra cada material y contra una persona, recibir el tiro, cuchillo y hacha, qué es real y qué conviene exagerar, qué trae Unreal 5 y qué cambia en Godot, y un medidor (`juegos/impacto-de-balas-y-golpes/cuadros.py`) para que la IA mire un tiro cuadro por cuadro. Al hacer las armas y las reacciones, y cuando se sienten flojas. Juego · escritorio.
- `juegos/fluidez-y-guardado.md`: que ande fluido y que guardar no rompa partidas: cómo medir, lo que más rindió, las reglas aparte del motor y las versiones del guardado. Al decidir cómo se arma por dentro y cuando el juego se traba. Juego · escritorio.
- `juegos/pruebas-de-un-juego.md`: receta de un jugador automático que juega solo, sin ventana a la vista ni sonido, y no da por bueno lo que no corrió. Desde el primer borrador que se juega. Juego · escritorio.

## Dónde buscar
- `fuentes/donde-buscar.md`: la documentación oficial de Electron, la interfaz, las pruebas y el código, para cuando falta algo o hay un error; y las galerías de diseño para mirar antes de proponer una dirección (las de la nube, marcadas). Todos.

## Cómo se suma una entrada
Un archivo `.md` en la carpeta de su área (`recetas/`, `diseno/`, `desarrollo/`, `juegos/`, `fuentes/`), de una a unas trescientas líneas (si crece más, se parte en dos), con su línea en este índice. Arriba, el título y estos datos, en este orden:

```markdown
# Las pruebas no ocupan la pantalla del usuario

**Clase:** receta
**Para:** todos · escritorio (Electron), página
**Se aplica:** al armar las pruebas de un proyecto y al retomar uno que ya las tiene.
**Fuente:** propia, probada en Iridium (D-072, S-9)
**Revisada:** 2026-11-27
```

- **Clase:** `tema` (la página general, de la que salen las demás), `receta` (lleva `## Cómo se prueba`), `guía`, `catálogo` o `fuentes`.
- **Para:** `todos`, o los tipos de proyecto separados por comas (`app`, `herramienta`, `juego`); después de ` · `, cómo corre (`escritorio`, `página`, `consola`, `celular`, con una aclaración entre paréntesis si hace falta).
- **Se aplica:** cuándo se lee; si es solo a pedido, lo dice.
- **Fuente:** `propia`, con la `D-n` o el spike que la probó; o lo de afuera con su enlace y su licencia, en nuestras palabras, nunca copiado.
- **Revisada:** la fecha en que se comprobó que sigue valiendo. Una de afuera con más de un año se vuelve a revisar.
- Al final, salvo en `fuentes`, `## Dónde buscar más` con uno a tres enlaces.
- **Sus archivos** (los `.css` de un catálogo, un script de una guía, listos para copiar) van en la carpeta con el nombre de la entrada, al lado de ella (`diseno/estilos.md` y `diseno/estilos/papel-y-tinta.css`), y la entrada nombra cada uno con su ruta entre comillas invertidas. La IA los pide con `biblioteca_leer` y esa ruta.

- **De lo general a lo particular, como una wiki.** Primero va la página del tema entero («cómo se hacen los mundos»), con sus partes y cómo se tocan; un caso (un género, una época, un motor) es una sección o su propia entrada, enlazada desde ahí. Una idea que se explica sola no se repite en dos entradas: se escribe en una y las demás la enlazan.
- **Enlazar otra entrada:** `[el texto](juegos/mapas.md)`, con la ruta desde esta carpeta, o la ruta sola entre comillas invertidas, que se muestra con el título de la entrada. En Iridium se tocan, y cada entrada dice cuáles la nombran. Lo que todavía no tiene página va en `## Temas que faltan`, una línea por tema con qué contestaría.
- **Lo investigado** sigue `referencias/investigar.md` del framework.

Lo que se resuelve trabajando en Iridium y le sirve a otros proyectos entra como entrada nueva en el mismo cambio. El control de Iridium, en su propio repositorio, marca la entrada sin sus datos, el enlace a una entrada que no existe, el índice que nombra de más o de menos y el archivo fuera de la carpeta de su entrada o que ella no nombra, y el `.css` de un catálogo que no se puede mostrar (sin `:root` ni `Grupo: movimiento`, o con una llave sin cerrar).
