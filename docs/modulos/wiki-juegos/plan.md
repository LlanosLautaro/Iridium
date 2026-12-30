# El plan de la wiki de juegos

**Fecha:** 2026-12-27
**Base:** el pedido del usuario del 2026-12-27 (abajo), T-376, T-377, D-436, D-437.

## Qué pidió el usuario
Reorganizar la wiki para el desarrollo de videojuegos **en general**, de arriba hacia abajo: primero las áreas más grandes, y después desglosarlas cada vez con más detalle. «Como alguien que está cursando una carrera: no nos saltaremos conceptos ni disciplinas.» Las guías que ya hay salieron de un juego en particular y son demasiado específicas para empezar por ellas.

Al final tiene que haber guías detalladas de, por lo menos: creación de mundos, historias, narrativa, personajes, emociones, inmersión; animaciones de manos y faciales, expresiones; IA de los personajes e IA de combate; entorno, diseño del terreno y de mapas, arte; sonido y música; interfaz y sus estilos; clima, truenos y viento en un juego realista; animaciones de armas, tiempos de recarga, efectos visuales, y cómo se logra la sensación de disparo y de impacto. Cuando el tema se vuelve puntual, con ejemplos de otros juegos sacados de entrevistas y con datos reales.

## Los tres niveles
| Nivel | Qué es | Ejemplo | Cuándo |
|---|---|---|---|
| 1. La materia | La página general de un área entera (clase `tema`): su teoría, sus partes, cómo se tocan, qué opciones hay | Animación | Primero, todas |
| 2. El tema | Una parte de una materia, a fondo | Animación facial; IA de combate; estilos de interfaz | Cuando su materia está hecha: salen de sus «Temas que faltan» |
| 3. El caso | Algo puntual, con medidas y ejemplos de juegos | Tiempos de recarga; el retraso del trueno; las manos al sacar un cargador | Cuando su tema está hecho, o un juego lo necesita |

Una materia no baja al nivel 3: lo nombra, dice en una frase por qué importa y lo deja en «Temas que faltan».

## Las materias
En `recursos/biblioteca/juegos/`, la parte de juegos de las entradas que viajan con Iridium (T-372). El número es el nombre de la fila; en qué orden se hacen está en › En qué orden y cuántas a la vez. «Cuelgan» son las guías que ya están: no se reescriben ni se repiten, se enlazan.

| # | Página | Materia | Qué abarca | No es de acá | Cuelgan |
|---|---|---|---|---|---|
| 0 | `disciplinas.md` | Cómo se hace un videojuego | **Hecha (E-40).** El mapa: todas las disciplinas, qué hace cada una, cómo se necesitan entre sí, en qué orden se aprenden y se usan | El desarrollo de cada una | todas |
| 1 | `estudio-de-juegos.md` | Historia y estudio de los juegos | **Hecha (E-43).** De dónde vienen, géneros y cómo cambiaron, cómo se analiza y se critica un juego, cultura, representación, ética, juegos serios | Hacer uno (2) | — |
| 2 | `diseno-de-juegos.md` | Diseño de juegos | **Hecha (E-41).** Reglas, objetivos, decisiones, bucles, sistemas, progresión, dificultad, equilibrio, economía de adentro del juego | Los niveles (8), la mano (4) | `borrador-jugable.md` |
| 3 | `jugador.md` | El jugador | **Hecha (E-44).** Motivación, emociones y cómo se provocan, inmersión y presencia, cómo se aprende, atención, miedo, sorpresa, cansancio, mareo; la psicología detrás de la experiencia de usuario | Contar la historia (6), probar con gente (24) | — |
| 4 | `controles-y-sensacion.md` | Controles y sensación | **Hecha (E-46).** Entrada, respuesta, movimiento, peso, cámara que responde al control, vibración, exagerar; mando, teclado, táctil, realidad virtual | Lo que se ve de un impacto (14), sus reglas (18) | `impacto-de-balas-y-golpes.md`, `manos-y-armas.md` |
| 5 | `mundos.md` | Mundos | **Hecha: no va a la cola.** Comparar las estructuras con juegos de verdad es del nivel 2 | — | `mundo.md`, `generar-mundos.md`, `mapas.md` |
| 6 | `narrativa.md` | Historia y narrativa | **Hecha (E-47).** Qué es un relato, estructuras, tema, conflicto, ritmo; ramas, relato en el espacio, historias que salen solas, misiones, escribir diálogos, crear la ficción de un mundo | Quién es cada uno (7) | `historia-y-personajes.md` |
| 7 | `personajes.md` | Personajes | **Hecha (E-48).** Quiénes son: deseo, motivos, cambio, relaciones, voz propia; su diseño visual, su actuación, qué comunica un gesto o una cara; protagonista, enemigos, compañeros, extras | Modelarlos (10), moverlos (13), que decidan solos (19) | `historia-y-personajes.md` |
| 8 | `niveles.md` | Niveles y mapas | **Hecha (E-50).** Espacio, recorrido, ritmo, orientarse, enseñar con el lugar, el lugar de un encuentro, secretos; interior y exterior, 2D y 3D | El mundo entero (5), vestirlo (11) | `mapas.md` |
| 9 | `direccion-de-arte.md` | Dirección de arte | **Hecha (E-51).** Estilo, forma, color, composición, realismo o no, concepto, referencias, coherencia | Producirlo (10), entorno (11), luz (12), interfaz (17) | `arte.md` |
| 10 | `hacer-el-arte.md` | Hacer el arte | **Hecha (E-52).** De la idea a la pieza en el juego: dibujo y pixel art en 2D, modelar, texturas y materiales en 3D, personajes, ropa y objetos, límites, conseguirlo hecho | El esqueleto y el movimiento (13), vestir un lugar (11) | `arte.md` |
| 11 | `entornos.md` | Entornos | **Hecha (E-53).** Terreno, naturaleza, arquitectura, interiores, desgaste, vestir un lugar y que cuente algo; cómo se arman por piezas y se reparten | Lo que cambia solo: clima, agua, fuego (20) | `generar-mundos.md`, `mundo.md`, `arte.md` |
| 12 | `luz-y-camara.md` | Luz, cámara e imagen | **Hecha (E-54).** Iluminar para guiar y emocionar, exposición, color final; encuadre, tipos de cámara y escenas | La cámara que responde al control (4), cómo se calcula la luz (22) | — |
| 13 | `animacion.md` | Animación | **Hecha (E-55).** Los principios; cuerpo, manos, cara y expresiones; esqueletos, captura, a mano, por reglas; mezclar y responder a la vez; animales y objetos | Qué comunica el gesto (7), la sensación al tocar (4) | `esqueletos-y-animaciones.md`, `manos-y-armas.md` |
| 14 | `efectos-visuales.md` | Efectos visuales | **Hecha (E-57).** Cómo se ven partículas, humo, fuego, polvo, sangre, agua, fogonazos, magia; qué comunica cada uno, su ritmo, su costo | Cómo se comportan solos (20) | `impacto-de-balas-y-golpes.md` |
| 15 | `sonido.md` | Sonido | **Hecha (E-42).** Qué hace el sonido en un juego, grabar y diseñar, ambiente, clima (también cómo suena un trueno), pasos, voces, espacio, mezcla, silencio, que responda | La música (16), cuándo cae el rayo (20) | `sonido-y-tension.md`, `sonidos-realistas.md` |
| 16 | `musica.md` | Música | **Hecha (E-58).** Para qué está, temas, emoción, música que cambia con lo que pasa, transiciones, cuándo callar, encargarla o conseguirla | — | — |
| 17 | `interfaz.md` | Interfaz | **Hecha (E-59).** La experiencia de usuario (UX) como oficio; información en pantalla, menús, mochila, mapa, estilos, diseño gráfico y tipografía, íconos, interfaz dentro del mundo, enseñar a jugar, accesibilidad del juego entero | Enseñar con el espacio (8), cómo se aprende (3) | — |
| 18 | `combate.md` | Combate y conflicto | **Hecha (E-60).** Qué lo hace interesante; a distancia, cuerpo a cuerpo, sigilo, por turnos; armas, tiempos de recarga, daño, mezcla de enemigos, justicia, conflicto sin violencia | Cómo decide el enemigo (19), el lugar (8), la sensación (4) | `impacto-de-balas-y-golpes.md`, `sonido-y-tension.md` |
| 19 | `ia-de-personajes.md` | IA de los personajes | **Hecha (E-61).** Percibir, decidir, moverse, grupos, combate, compañeros, vida diaria, memoria; técnicas y cuándo conviene cada una, también el aprendizaje automático; parecer listo | Escribirlos (7) | `historia-y-personajes.md`, `mundo.md` |
| 20 | `naturaleza-y-sistemas.md` | Clima, física y sistemas que se cruzan | **Hecha (E-62).** Cómo se comportan día y noche, estaciones, viento, lluvia, nieve, tormenta, fuego, agua, física, ecología; simular o fingir; sistemas que se combinan solos | Hacer el terreno (11), cómo se ve (14), cómo suena (15) | `generar-mundos.md`, `sonido-y-tension.md` |
| 21 | `programacion.md` | Programar un juego | **Hecha (E-45).** La matemática y la física de base; el ciclo, arquitectura, datos, motores, carga, guardado, herramientas, encontrar errores, dónde ayuda la IA; qué cambia en cada plataforma (computadora, consola, celular, navegador, realidad virtual) | La red (23), dibujar y su matemática (22) | `motor.md`, `fluidez-y-guardado.md` |
| 22 | `graficos.md` | Gráficos y rendimiento | **Hecha (E-68).** Cómo se dibuja un cuadro, la matemática que hace falta, luz y sombra calculadas, materiales, el arte técnico como oficio, medir y que ande fluido | Decidir cómo se ve (9, 12) | `fluidez-y-guardado.md` |
| 23 | `multijugador.md` | Jugar con otros | **Hecha (E-69).** Cooperar, competir, comunidades, economía entre jugadores; red, retraso, trampas, emparejar, moderar | La economía de adentro (2), cobrar (25) | — |
| 24 | `produccion.md` | Producción y pruebas | **Hecha (E-70).** De la idea al lanzamiento: etapas, prototipos, alcance, equipo o una persona sola, documentos, probar con gente, investigar a los jugadores y sus datos, control de calidad | — | `borrador-jugable.md`, `pruebas-de-un-juego.md` |
| 25 | `publicar.md` | Publicar y sostener | **Hecha (E-71).** Cómo funciona la industria, financiar y tratar con editoras; público, difusión, tiendas y lo que pide cada plataforma, precio, formas de cobrar y su ética, derechos, edades, traducir, comunidad, actualizar | — | — |

### Cuando dos materias tocan lo mismo
| Tema | Quién cuenta qué |
|---|---|
| Gestos y cara | 7, qué comunican; 13, cómo se mueven |
| Diálogos y voz | 6, escribirlos; 7, la voz propia de cada uno; 15, grabarlos |
| Cámara | 12, encuadre y escenas; 4, la que responde al control |
| Fuego, agua, humo, tormenta | 14, cómo se ven; 20, cómo se comportan; 15, cómo suenan |
| Un encuentro con enemigos | 8, el lugar; 18, la mezcla y las reglas; 19, lo que decide cada uno |
| Enseñar a jugar | 17; 3, cómo se aprende; 8, con el espacio |
| Economía | 2, adentro del juego; 23, entre jugadores; 25, con dinero |
| Plataformas | 21, qué puede cada una y qué obliga a cambiar; 4, sus controles; 17, su pantalla; 25, lo que exige cada tienda |
| Cine y otros medios | 12, el lenguaje de la cámara; 6, contar entre juego, serie y cómic |
| Experiencia de usuario | 17, el oficio y la pantalla; 3, la psicología; 24, investigar a quien juega |
| Disparo e impacto | 4, la sensación; 14, lo que se ve; 15, lo que se oye; 18, reglas y daño |

### Lo que pidió el usuario, y de dónde sale
Estos temas tienen que estar en «Temas que faltan» de su materia:

| Pedido | Materia | Tema o caso |
|---|---|---|
| Mundos, historias, narrativa, personajes | 5, 6, 7 | la materia entera |
| Emociones, inmersión | 3 | cómo se provoca cada emoción; inmersión |
| Animaciones de manos, faciales, expresiones | 13 | manos; cara; expresiones (con 7) |
| Animaciones de armas | 13 | animar un arma y sus manos |
| IA de los personajes, IA de combate | 19 | vida diaria; combate |
| Entorno, terreno | 11 | terreno; naturaleza; interiores |
| Diseño de mapas | 8 | por género; por tamaño |
| Arte | 9, 10 | estilos; producir en 2D y en 3D |
| Sonidos, música | 15, 16 | por familia de sonidos; música que cambia |
| Interfaz y sus estilos | 17 | catálogo de estilos con juegos |
| Clima, truenos, viento | 20 | viento; tormenta (con el retraso del trueno); lluvia y nieve |
| Tiempos de recarga | 18 | medidos en varios juegos y en la realidad; lo enlazan 13 y 4 |
| Efectos visuales | 14 | por familia |
| Sensación de disparo e impacto | 4 | disparar; pegar; recibir |

## Cómo se hace la página de una materia
Vale `referencias/investigar.md` del framework entero, y además:
1. **La carrera como lista de control.** Antes de escribir, mirar el índice de al menos dos manuales reconocidos y el programa de al menos una carrera o curso de esa materia. Los diez a quince conceptos centrales se explican; el resto se enlaza o va, agrupado, en «Temas que faltan». Ninguno que esté en más de una de esas listas queda sin nombrar. Las fuentes de la lista se nombran.
2. **Empezar por la teoría:** qué es, para qué está en un juego, los conceptos con su nombre en español y en inglés, quién los propuso y quién los discute. Después las partes, las opciones y cuándo conviene cada una, el orden de trabajo, qué sale mal, cómo se comprueba.
3. **De todos los juegos:** 2D y 3D, chicos y grandes, realistas o no, de varios géneros y épocas. Ningún motor en particular salvo como ejemplo. Ningún proyecto del usuario se nombra (D-082).
4. **Los bordes** son los de la tabla: lo de otra materia se cuenta en una frase y se enlaza, o se nombra sin enlace si esa página todavía no existe. Lo que toca a dos está repartido en › Cuando dos materias tocan lo mismo.
5. **Lo que sigue:** «Temas que faltan» es el nivel 2 de esa materia, un renglón por tema con qué contestaría y qué casos del nivel 3 le cuelgan. Lo de › Lo que pidió el usuario que le toca a esa materia tiene que estar ahí.
6. **El tamaño:** hasta 300 líneas, en palabras que entiende quien no sabe del tema; una palabra técnica se explica la primera vez. El modelo de forma es `juegos/mundos.md`.
7. **Lo que falló en las cuatro primeras tandas,** para mirarlo antes de llamar al evaluador: palabras técnicas sin explicar (casi siempre), una frase que la fuente no dice, un desacuerdo armado con dos que en realidad no se contradicen, ejemplos cargados hacia la acción en 3D de equipos grandes (casi nada de celular, de realidad virtual, de granja o de gestión), una costumbre del oficio contada como si estuviera medida, un concepto que se repite entre los manuales y no se nombra, y temas de las propias tablas de la página que después no están en «Temas que faltan» o van sin su caso. Lo que se corrige en la última vuelta se vuelve a leer contra su fuente. Un sitio que rechaza al lector de páginas a veces se deja bajar con `curl`; un libro se enlaza en su editorial o en una enciclopedia, nunca en una copia suelta.
8. **Los criterios propios de la página** van en su informe (`docs/evidencia/E-n.md`); en el `estado.md` del frente, solo el renglón de la ruta y uno en el log.
9. **Qué se cambia:** la página nueva, su línea en el índice (el `**Resumen:**` de la misma página, después del título; no hay otro archivo que tocar) y su lugar en `ORDEN_DE_ENTRADAS` (`src/main/core/biblioteca.ts`; sin él, sale al final de Juegos), un enlace a ella en las páginas generales que ya la nombraban sin enlace, y el `estado.md` de este frente. Las guías que cuelgan no se tocan: Iridium ya muestra quién nombra a cada una. **Esta tabla no se cambia:** lo que esté mal se propone al cerrar, en `paraElChat`.

## Cómo se hace un tema o un caso
Lo mismo, y a medida que baja pesa más el dato que la teoría:
- **Entrevistas y charlas del equipo que lo hizo,** con el juego, la persona y el enlace.
- **Medidas de juegos:** un tiempo de recarga o de una animación, con el juego, la versión, de dónde sale (lo publicó el estudio, lo midió la comunidad, se contó cuadro por cuadro) y cuántas fuentes coinciden. Lo que nadie publicó se dice.
- **Datos de la realidad** cuando el juego es realista (cuánto tarda el trueno, cómo sopla el viento, cuánto lleva cambiar un cargador), al lado de lo que hacen los juegos y por qué lo cambian.
- Un cuadro para comparar varios juegos vale más que un párrafo por juego.

## En qué orden y cuántas a la vez
**De a una, en una sola cola y en este frente (D-438).** Cada página enlaza a las anteriores y todas cambian el mismo índice: a la vez se repetirían o se dejarían huecos. Cada una arranca sola cuando termina la anterior, y los demás frentes siguen trabajando al lado.

**En tandas, con un repaso en el medio.** Al terminar cada una, el chat del proyecto mira los bordes, el tamaño, lo que dijo cada evaluador y lo que gastaron, corrige la tabla y encola la que sigue.

| Tanda | Páginas | Estado |
|---|---|---|
| 1 | 0 el mapa, 2 diseño de juegos, 15 sonido | hecha |
| 2 · Qué es jugar y contar | 1 historia y estudio, 3 el jugador, 21 programar, 4 controles y sensación, 6 narrativa, 7 personajes | hecha |
| 3 · Lo que se ve | 8 niveles, 9 dirección de arte, 10 hacer el arte, 11 entornos, 12 luz y cámara, 13 animación | hecha |
| 4 · Lo que responde | 14 efectos, 16 música, 17 interfaz, 18 combate, 19 IA de los personajes, 20 clima y sistemas | hecha |
| 5 · Cómo se hace y llega | 22 gráficos, 23 jugar con otros, 24 producción, 25 publicar | hecha |
| 6 · Los primeros temas (nivel 2) | la IA de combate (de la 19), las manos y las armas (de la 13), los estilos de interfaz (de la 17) | hecha |
| 7 · Lo que pediste por su nombre | la cara y las expresiones (de la 13, con la 7), el viento y la tormenta (de la 20), los tiempos de recarga medidos (de la 18, el primer caso del nivel 3) | hecha |
| 8 · Más de lo que pediste por su nombre | la sensación de disparar, y la de pegar y recibir (de la 4), el terreno (de la 11) | hecha |
| 9 · Clima, efectos y mapas | la lluvia y la nieve (de la 20), el fuego, el humo y las explosiones (de la 14), los mapas por género (de la 8) | hecha |
| 10 · Lo que suena, lo que se siente y quién vive ahí | la música que cambia (de la 16), provocar cada emoción (de la 3), la vida diaria de los personajes (de la 19) | en curso |

**Dónde se escribe la página:** en `recursos/biblioteca/`, como dice › Cómo se hace la página de una materia, hasta el primer Publicar de la Biblioteca (Q-592). Después de ese día lo del repositorio ya no le llega a nadie (D-451): cada página, y los enlaces de sus vecinas, entran con `biblioteca_guardar`. Una que quede en el medio entra al sacar la semilla (`../plantillas/definicion-biblioteca-aparte.md` › Sacar la semilla).

Programar se adelantó por lo que encontró el mapa: la UPC y la UCM la dan desde primer año, y controles, animación e IA se apoyan en ella. Si una se frena, para a las que siguen: se arregla o se cancela primero.

**Lo que cuesta,** medido en las tres primeras tandas: la primera, unos 13 minutos y 420 mil tokens por página con su evaluador; la segunda, unos 18 minutos y 500 mil; la tercera, lo mismo, con 540 mil (se cuenta el tamaño final de cada conversación, como en `research/investigar-con-que-modelo.md`, sin lo que se relee en cada paso ni los ayudantes que leen fuentes). Lo que gastó cada una de las dos últimas tandas está en el informe de su evaluador.

**Antes del nivel 2, la biblioteca aparte (T-372; su primer paso, hecho el 2026-12-27):** con ella cada página trae su propia línea del índice, y un índice de cien líneas en un solo archivo deja de hacer falta.

## Con qué se armó
Otra IA, que no lo escribió, lo comparó el 2026-12-27 con cinco carreras ([UPC](https://www.upc.edu/grau/es/346/grado-en-diseno-y-desarrollo-de-videojuegos.pdf), [UCM](https://www.ucm.es/estudios/2025-26/grado-videojuegos2019-estudios-estructura), [Abertay](https://www.abertay.ac.uk/study-apply/how-to-apply/terms-and-conditions/terms-and-conditions-2025-entry/ba-with-honours-in-game-design-and-production-terms-and-conditions/), [UNPAZ](https://www.unpaz.edu.ar/sites/default/files/inline-files/2022-07-20%20Planesdeestudioa4Lic%20Videojuegos.pdf), [DigiPen](https://redmond-digipen-catalog.cleancatalog.io/computer-science/bachelor-of-science/computer-science-and-game-design)) y con el [marco de la IGDA de 2008](https://www.slideshare.net/slideshow/curriculumframework2008/283364), leído en un resumen. De ahí salieron la 1, partir el arte y la técnica en dos, los repartos y las tandas.
