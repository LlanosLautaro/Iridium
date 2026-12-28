# Historia y personajes con memoria

**Resumen:** la historia y los personajes: cómo contarla en un mundo que cambia, gente con motivos y memoria sin IA conversacional, y charlas que no se rompen. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al decidir cómo cuenta un juego su historia, al diseñar un personaje o una charla, y al construir gente con motivos y memoria.
**Fuente:** propia, probada en parte en un juego hecho con Iridium (D-399); lo de otros juegos y charlas, con su enlace donde se cuenta
**Revisada:** 2026-12-23

**Qué está probado:** dos personas en un borrador, una armada y una que no pelea, con sus estados, su memoria de lo que les hiciste, las charlas y el trueque. **Sin probar, son propuestas:** elegir por lo que más falta, el carácter, las señales de cada motivo, que lo chico se olvide, que las noticias viajen, la frase más específica y las situaciones por lugar.

La historia es del usuario: la IA propone formas de contarla y deja los nombres, las cartas y las charlas **de relleno y dichos así**, hasta escribirlas juntos.

## Cómo se cuenta: preguntarlo temprano
| Forma | Se gana | Cuesta |
|---|---|---|
| Una historia central escrita | La más cuidada | Se gasta al terminarla y fija partes del mundo |
| Solo por reglas | Cada partida cuenta otra cosa | Puede sentirse sin rumbo |
| Un misterio escrito y el resto por reglas | Hay rumbo y cada partida cambia | Las piezas no pueden depender de un lugar fijo |

Con un mundo que cambia, escribí las pistas para que aparezcan en cualquier lugar y en cualquier orden, y reservá en cada edificio un sitio donde quepa una.

## Que un lugar cuente algo
- **Una cadena de hechos** que se pueda seguir, con cada objeto conectado con otro (ideas de la [charla de Worch y Smith](https://slidetodoc.com/level-design-workshop-what-happened-here-environmental-storytelling/)).
- **Una situación por lugar** (se fueron apurados, resistieron adentro, ya lo saquearon, alguien vive ahí), con unas tres señales, una visible desde la puerta. De ella salen los muebles, los daños y lo que se encuentra.
- **La mayoría de los lugares, comunes.** Si todos cuentan un drama, ninguno llama la atención.
- Lo que hace el jugador también deja marca, y sigue ahí al volver.

## Motivos
- **Cada persona elige lo que más le falta en ese momento** (comer, abrigarse, cuidar lo suyo, cuidar a los suyos, seguir viva). El carácter cambia el peso, no las reglas.
- **Todo ataque guarda su motivo.** Sin motivo no hay ataque, y al morir se puede decir quién y por qué.
- Terminan lo que empezaron, salvo que pase algo importante: si no, parecen indecisos.
- **Pocos estados alcanzan.** Recorre, escucha, avisa, pelea, busca y se cubre bastaron para que se entienda qué quiere alguien armado. El aviso antes de actuar es lo que lo hace justo.

## Que se note
Lo difícil no es que piensen: es que el jugador lo vea.
- **Cada motivo, por tres lados:** algo en el cuerpo, algo en el lugar y una frase corta. El que tiene hambre revisa alacenas, hay latas vacías y pregunta si tenés comida.
- **Dicen en voz alta lo que piensan,** y mejor dos que hablan entre ellos que uno que anuncia. También explican por qué no hacen algo («con esta lluvia no salgo»). Lo cuenta el equipo de [F.E.A.R.](https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf).
- **Se comprueba con el usuario:** mira a alguien un rato y dice qué quiere. Si no acierta, la señal está mal.

## Memoria
- **Son pocos datos:** te conoce, le robaste, sabe del robo, lo amenazaste, lo heriste. Con eso ya cambia lo que dice, lo que cobra y si te abre.
- **Nadie sabe lo que no vio ni le contaron.** Cada recuerdo guarda cómo lo supo; una noticia viaja cuando alguien se encuentra con otro y la cuenta. Verlo pesa más que oírlo y que sospecharlo ([Talk of the Town](https://cdn.aaai.org/ojs/12825/12825-52-16341-1-2-20201228.pdf)).
- **Lo chico se olvida, lo grave queda,** y tiene que haber cómo arreglarlo: pedir perdón, devolver, pagar.
- **De quién es cada cosa se guarda aparte.** Sin eso, sacar algo propio de un mueble ajeno contaba como robo.
- Si al morir se vuelve atrás, la memoria de la gente vuelve con la partida.

## Las charlas
- **Cada frase lleva sus condiciones y gana la más específica que se cumpla;** siempre queda una general, así nadie se queda mudo ([charla de Valve](https://cdn.fastly.steamstatic.com/apps/valve/2012/GDC2012_Ruskin_Elan_DynamicDialog.pdf)). Se empieza con pocas y se suman sin tocar el código.
- **El cuerpo habla antes que el menú:** la distancia y el arma en la mano ya dicen algo. De cerca, de dos a cuatro frases cortas, siempre con la de irse, y el mundo no se detiene.
- **Las combinaciones se rompen antes que las frases.** Con una deuda y nada para pagar quedaba una sola respuesta. Una prueba tiene que recorrerlas todas: en ese juego fueron 5.064 charlas desde 1.024 situaciones.
- **Una IA que converse** reemplaza solo el paso de elegir la frase; los motivos y la memoria siguen igual. Dejá ese lugar preparado y empezá con frases escritas: funcionan sin internet.
- Sin voces grabadas, las frases se leen, con sonidos de voz (un grito, tos, un murmullo). Los fabricados por la IA suenan artificiales.

## Para construirlo
- Los motivos, la memoria y las frases van en reglas propias, fuera del motor, y se prueban sin abrir el juego. Para los pasos de una conducta, en Godot hay [LimboAI](https://github.com/limbonaut/limboai) (MIT, sin probar).
- **Una pantalla de prueba** que muestre qué quiere cada uno, qué recuerda y por qué eligió eso, con el tiempo acelerado.
- Una persona con sus huesos, su arma y sus decisiones costó unos 0,2 ms por cuadro en Godot. Cuatro a seis a la vista entrarían; sin probar.
- **Pocas y bien hechas.** En un juego parecido con mucha gente simulada, lo que más costó arreglar fue la gente: se amontona y se traba.

## Dónde buscar más
- Cómo pensaba la gente del primer STALKER, contado por quien la hizo: https://www.gamedeveloper.com/pc/interview-inside-the-ai-of-i-s-t-a-l-k-e-r-i-
- Diálogos con ramas para Godot: https://github.com/nathanhoad/godot_dialogue_manager
