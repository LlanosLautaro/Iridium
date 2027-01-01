# Estado del módulo: Biblioteca

**Tipo:** plugin (el framework)
**Última actualización:** 2026-12-31
**Nivel de protección:** hereda P2
**Toca:** `src/main/motor/codex.ts` · `src/main/infra/skills.ts` · `recursos/plugins/iridium/skills/biblioteca/` · `src/main/core/biblioteca.ts` · `src/main/core/biblioteca-cambios.ts` · `src/main/core/biblioteca-diferencias.ts` · `src/main/app/biblioteca-cambios.ts` · `src/main/infra/biblioteca.ts` · `src/main/infra/candado.ts` · `src/main/core/zip.ts` · `src/main/core/claves.ts` · `src/main/core/biblioteca-publicar.ts` · `src/main/app/biblioteca-publicar.ts` · `src/main/infra/biblioteca-publicada.ts` · `src/main/infra/biblioteca-subir.ts` · `src/main/infra/biblioteca-guardada.ts` · `src/main/infra/biblioteca-oficial.ts` · `src/main/infra/github-de-prueba.ts` · `src/main/core/biblioteca-guardar.ts` · `src/main/infra/carpeta-iridium.ts` · `src/main/core/carpeta-iridium.ts` · `src/main/core/biblioteca-catalogo.ts` · `src/main/infra/biblioteca-del-armado.ts` · `src/main/infra/bajar.ts` · `tests/muestras/biblioteca/` · `src/main/app/biblioteca.ts` · `src/compartido/biblioteca.ts` · `src/compartido/buscar-palabras.ts` · `src/renderer/secciones/biblioteca/` · `src/renderer/secciones/skills/` · `tools/armar-plugins.mjs` · `src/main/core/mcp-iridium.ts` · `src/main/infra/mcp-iridium.ts` · `src/main/app/mcp-iridium.ts` · `tools/probar-conector.ts` · `recursos/plugins/iridium/skills/iridium/SKILL.md` · `src/main/core/anotar.ts` · `src/main/app/anotar.ts` · `recursos/plugins/iridium/skills/iridium/referencias/04-ux.md` · `recursos/plugins/iridium/skills/iridium/referencias/06-ui.md` · `src/main/core/control/ux-maquetas.ts` · `tests/t259-ux-maquetas.test.ts` · `tests/pl-biblioteca.test.ts` · `src/renderer/estilos/biblioteca.css` · `src/compartido/citas.ts` · `recursos/plugins/iridium/skills/iridium/formatos/` · `tests/t363-framework-indice.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-324 y Q-325, D-208 y D-209) | `propuesta.md` |
| 2. Definición | en curso: la de las recetas, hecha (Q-326, A); la de la biblioteca, aprobada (Q-350, D-228); la de la biblioteca aparte, hecha (T-372, Q-587 A) | `definicion.md`, `definicion-biblioteca.md`, `definicion-biblioteca-aparte.md` |
| 3. Investigación | hecho (S-9: la receta anda en otra app) | `investigacion.md` |
| 4. UX | hecho: las recetas no tienen pantallas; ver la biblioteca desde Iridium, con un ícono propio (Q-357, D-236) | `ux-biblioteca.md` |
| 5. Diseño técnico | descartado (el cambio de `Solo si:` es chico; va en el log de PL-I1) | — |
| 6. UI (solo si hay piezas nuevas) | descartado (sin interfaz) | — |
| 7. Construcción | hecho (PL-I1, probada en Q-327) | este archivo |
| 8. Calidad | hecho (2026-11-27; la de la vista, 2026-12-03; la de los catálogos vivos, 2026-12-26, `evidencia/PL-calidad.md`) | este archivo |
| 9. Lanzamiento | hecho (1.6.0; como Biblioteca, 1.19.0) | este archivo |

## En qué estamos ahora
**PL-I34 hecha (2026-12-31, T-372, D-475, encargo E-184):** las entradas de la Biblioteca salieron del repositorio. Tu Biblioteca está en GitHub (con la 1.20.165, 121 archivos) y traía todo lo que había acá. Desde ahora Iridium se arma con lo último que publicaste: el único original es tu carpeta. Lo que se guardó después de publicar llega a tu otra PC cuando vuelvas a tocar Publicar. Además, al guardar un estilo, Iridium ahora frena el que tiene letra ilegible o al que le faltan sus letras. Con esto la biblioteca aparte (T-372) queda terminada. Informe, `evidencia/E-184.md`.

**PL-I33 hecha (2026-12-31, T-433, R-251, encargo E-179):** en la PC desde la que publicas, «Hay una versión nueva» no sale más. Tu carpeta es la oficial: lo que trae Iridium o lo publicado nunca reemplaza ni borra una entrada, y solo suma una que no tuviste nunca. Las que esperaban dejan de esperar al abrir, con su texto guardado. En otra PC todo sigue igual (D-470). Informe, `evidencia/T-433.md`.

**PL-I31 hecha (2026-12-31, T-318, encargo E-148):** tocas un estilo o un movimiento de la Biblioteca y lo ves en grande: el estilo, sobre una pantalla entera; el movimiento, agrandado. Desde ahí lo mencionas en el chat del proyecto abierto o, desde el inicio, en los que elijas. Van uno o varios, sin enviar, y la IA los tiene a mano sin que le pida usarlos (D-463). Si en grande se entiende mejor lo miras en Q-594. Informe, `evidencia/T-318.md`.

**Las entradas parecidas, con la wiki crecida (2026-12-30, encargo E-130):** cuando una IA guarda una entrada, Iridium le nombra las que tratan lo mismo de verdad: una página y su general, o dos temas vecinos. Ya no salen las que solo comparten una palabra como «videojuego». La prueba no hay que tocarla cada vez que la wiki suma páginas. Detalle en su log (D-456); informe, `evidencia/E-130.md`.

**Las claves al publicar, miradas otra vez (2026-12-30, encargo E-138):** el repaso de Publicar reconoce muchas más maneras de escribir una clave, muestra una sola vez el renglón que frena, y pasa entera una copia de tu Biblioteca sumada a las entradas de la app: no hay nada que frene ni nada privado a la vista. No es una garantía: una contraseña hecha de una palabra común, muy corta o de muestra (`admin123`) todavía puede salir. Informe, `evidencia/E-138.md`.

**PL-I30 hecha (2026-12-30, T-372, encargo E-113):** en la PC donde armas Iridium, la Biblioteca tiene **Publicar**. Muestra qué cambió desde la última vez, repasa que no salga nada privado ni mal escrito, y con tu clic la sube a la última versión de Iridium en GitHub. Las demás copias la bajan solas y se ponen al día sin pisar lo que alguien cambió, y las versiones que siguen salen con esa misma. Se probó con un GitHub de mentira: el primero de verdad lo haces tú (Q-592). Informe, `evidencia/E-113.md`.

**PL-I29 hecha (2026-12-30, T-372, encargo E-112):** la sección Biblioteca muestra arriba de la lista los **Cambios**: qué entrada, quién la cambió, desde qué proyecto, cuándo y por qué, con lo que decía antes y lo que dice ahora. Cada entrada tiene sus **versiones**, y volver a una o borrar se deshace. Si tocaste una entrada y también cambió en la biblioteca publicada, ves en qué se distinguen y eliges: la tuya, la nueva, o pedirle a la IA que las junte. Falta el zip con Publicar. Informe, `evidencia/E-112.md`.

**PL-I28 hecha (2026-12-30, T-375, encargo E-102):** el framework ya dice cinco cosas que las IA adivinaban: qué lleva una pregunta de consulta y una de formulario, cómo espera un paso a otro o a que elijas entre muestras que todavía no existen, dónde va un script y cómo corres uno de administrador (tocas el botón de la pregunta y aceptas el cartel de Windows), qué etiquetas lleva un juego sin motor y cómo se escribe el número de una decisión. Informe, `evidencia/E-102.md`.

**PL-I27 hecha (2026-12-29, T-380, encargo E-95):** cuando una IA busca en la Biblioteca con varias palabras, primero ve las entradas que las tienen todas y después, dicho, las que tienen casi todas: «paleta de colores» ya trae la guía de estilos. En un proyecto que no es un juego, las entradas de juegos ya no tapan a las que valen: se nombran en una línea al final. Informe, `evidencia/E-95.md`.

**PL-I26 hecha (2026-12-28, T-372, encargo E-87):** la lista de la Biblioteca se pone al día sola cuando una IA suma o corrige una entrada, sin mover lo que estás leyendo; si borran la que lees, queda a la vista con un aviso. El chat de la sección dice que le puedes pedir ahí mismo que cambie o sume una. Al guardar se reconocen muchas más formas de escribir una clave y se frena menos código inocente, con los límites escritos en D-444. Informe, `evidencia/E-87.md`.

**PL-I25 hecha (2026-12-28, T-372, T-362, encargo E-83):** las IA de cualquier proyecto ya suman y corrigen entradas de la Biblioteca, y las demás las encuentran en el momento, sin reiniciar. Cada cambio guarda la versión anterior, el proyecto y el porqué. No entra nada mal escrito ni con el nombre de un proyecto, una ruta, un correo o una clave (D-443). Dos Iridium abiertos a la vez ya no se pisan (D-442). Falta verlo en la sección: la lista de Cambios y volver atrás esperan Q-589. Informe, `evidencia/E-83.md`.

**PL-I24 hecha (2026-12-28, T-372, encargo E-82):** las maquetas de lo que falta mostrar de la biblioteca aparte: los cambios arriba de la lista, las versiones de una entrada, la versión nueva de algo que tocaste y Publicar, cada una con sus casos. Aprobadas en Q-589 (D-447). Los datos que falta guardar para hacerlas, en `definicion-biblioteca-aparte.md` › Lo que ves en la sección Biblioteca. Informe, `evidencia/E-82.md`.

**PL-I23 hecha (2026-12-27, T-372, encargo E-73):** la biblioteca ya no vive dentro de la app: al abrir Iridium queda en su carpeta `Biblioteca`, al lado de Ideas y Skills, y de ahí la leen la sección, el conector y Citar. Cada cambio guarda la versión anterior, y una app nueva pone al día solo lo que no tocaste. Lo que se ve en la sección es lo mismo. Falta mostrar esas versiones y que las IA escriban. Informe, `evidencia/E-73.md`; detalle, en su log.

**T-383 hecha (2026-12-27, encargo E-64):** la Biblioteca se abre desde la barra de cualquier proyecto, justo encima de Ajustes, sin salir de él y con su conversación al lado. Cada entrada tiene **Citar**, que la deja en ese chat sin enviarla, y cada proyecto recuerda la que estabas leyendo. Detalle en `ux-biblioteca.md` › BI-4; prueba, `tests/e2e/t383-biblioteca-en-proyecto.spec.ts`; informe, `evidencia/T-383.md`.
**T-383, criterios (escritos antes de construir, 2026-12-27):**
- Dentro de un proyecto, el ícono Biblioteca está justo encima de Ajustes y debajo de Ejecutar, si está; también en una carpeta simple.
- Al tocarlo, la Biblioteca se abre en el lugar de la sección, con la conversación de ese proyecto al lado, y el ícono se ve elegido.
- Una entrada se abre, y un enlace de su texto lleva a otra.
- «Citar» deja la entrada citada en la conversación de ese proyecto, sin enviar.
- Tocar otra sección vuelve a ella; al volver a la Biblioteca se ve la entrada en la que estaba. Cada proyecto recuerda la suya, aparte del inicio.
- Con la ventana en su alto mínimo (640), ningún ícono de la barra se tapa ni queda afuera.
- En el inicio todo sigue igual: su ícono, Ctrl+4 y el chat de Skills.

**PL-I22 hecha (2026-12-27, T-379):** la búsqueda de la Biblioteca ya no confunde palabras parecidas. Primero sale la entrada que trata de lo que se busca, da igual escribir con tilde o sin tilde, y si coinciden más de ocho dice cuáles quedaron afuera. El buscador de la sección sigue la misma regla. Quien escribe una página nueva ya no tiene que esquivar palabras en su línea del índice.
**PL-I21 hecha (2026-12-27, T-376, D-436, D-437):** la Biblioteca se navega como una wiki, y tiene su primera página general, cómo se hace el mundo de un videojuego, de la que cuelgan las guías de mapas, de mundos y de paisajes. La investigó Sonnet, que en la prueba a ciegas le ganó a Haiku. Desde ahora un encargo de investigación va con Sonnet, con su método y siempre con evaluador. Las páginas generales que faltan (T-377) son del frente Wiki de juegos.
**PL-I20 hecha (2026-12-27, avance solo):** el framework de un juego dice qué guía leer antes de cada frente, con una tabla: el mapa, el terreno, la gente, las armas, el sonido, las pantallas… La guía queda anotada en el frente, así la encuentra quien lo retome. T-361 hecho. Si con esto la IA deja de saltearse pasos se ve en el próximo frente de un juego. Lo que queda del frente es construir la biblioteca aparte (Q-587, A).
**PL-I19 hecha (2026-12-27, avance solo):** la guía para generar mundos: en qué orden se arma un paisaje, montañas gastadas por el agua, ríos, bosques, dónde nace un pueblo y qué cambia con la época. Trae una herramienta con la que la IA crea un relieve, lo mide, lo dibuja y traza caminos. Nada se probó dentro de un motor: si el lugar se cree lo dices tú mirándolo. Con esta quedan hechas las guías de T-361; sigue que el framework de un juego diga cuál leer antes de cada frente.
**PL-I18 hecha (2026-12-27, avance solo):** la guía de manos y armas en primera persona: en qué orden se hace, que no atraviesen las paredes, el peso, apuntar, recargar por etapas y las manos sin arma. Los tiempos son un punto de partida y nada se probó dentro de un motor: si pesa y si no marea lo dices tú jugando. Sigue la guía para generar mundos (T-361).
**PL-I17 hecha (2026-12-27, avance solo):** la guía de cómo se siente un tiro o un golpe al pegar, para un juego realista, con un medidor que le muestra a la IA un tiro cuadro por cuadro. T-371 hecho. Los tiempos que propone son un punto de partida: ningún estudio los publica, y si se siente bien lo dices tú jugando. Sigue la guía de manos y armas en primera persona (T-361).
**PL-I16 hecha (2026-12-27, avance solo):** la guía de sonidos realistas, con un medidor para la IA, que no oye: encuentra los sonidos rotos y arma una página donde tocas cada opción al mismo volumen y eliges. T-370 hecho. Nadie juzgó de oído lo que sale de aplicarla: eso lo dices tú en un juego. Sigue la guía del impacto de las balas y los golpes (T-371).
**PL-I15 hecha (2026-12-27, avance solo):** el framework carga lo justo. Lo que entra en cada conversación bajó de 78 a 27 mil caracteres y es un índice que dice qué leer y cuándo, según el proyecto y lo que se va a hacer (D-431). Ninguna regla cambió. T-363 hecho; sigue la guía de sonidos (T-370).
**La biblioteca aparte, definida (2026-12-27, avance solo):** `definicion-biblioteca-aparte.md`. Vive en una carpeta tuya al lado de Ideas y Skills, la IA de cualquier proyecto la corrige con el conector y toda versión anterior se recupera (D-429). El zip sale solo cuando tocas Publicar, porque el repositorio es público y cada versión de Iridium se publica sola; lo que cambiaste nunca se pisa (D-430). Construirla espera Q-587; sigue T-363.
**PL-I14 hecha (2026-12-27, avance solo):** dos guías más en la parte de juegos, diseñar un mapa y esqueletos y animaciones. T-364 hecho. Sigue definir la biblioteca aparte (T-372).
**2026-12-27, la ruta ordenada para que avance sola:** la biblioteca aparte y las guías quedaron en pasos de una sesión. Entraron dos pedidos aprobados que no estaban en la ruta, T-370 y T-371, y T-363, que convierte el framework en el índice de las guías. Nada espera algo tuyo.
**Cerrado el 2026-12-26 (1.19.0, avance solo).** El repaso de los catálogos vivos encontró y arregló tres cosas: con el contraste alto de Windows los cuatro estilos se veían iguales, con la letra agrandada en una ventana chica la tarjeta de ejemplo se cortaba, y un archivo mal escrito desaparecía sin aviso. El frente sigue recibiendo trabajo: lo que enseñe el juego en marcha y, si la apruebas, usar un estilo en un proyecto (T-318).
**PL-I13 hecha (2026-12-23, avance solo):** la parte de juegos. Ocho entradas con lo que ya enseñó el juego en marcha: hacer primero un borrador que se juega, elegir el motor, armar un mundo que no se repite, historia y gente con memoria, arte gratis con sus licencias, sonido y combate justo, fluidez y guardado, y un jugador automático que prueba el juego solo. Un proyecto de tipo juego las encuentra; una app, no. T-149 hecho.
**PL-I12 hecha (2026-12-22, avance solo):** los catálogos se ven vivos. Al abrir «Estilos para empezar una dirección», los cuatro estilos sobre la misma tarjeta; en «Movimientos que dicen algo», los seis moviéndose, con «Verlo sin movimiento». Salen de los mismos archivos que usa la IA. T-289 hecho; lo miras en Q-547. Verlos en grande y «Usar en un proyecto» quedó como idea (T-318).
**PL-I11 hecha (2026-12-19, avance solo):** el catálogo de estilos y movimiento, segunda tanda de D-369. Dos entradas nuevas en la biblioteca: «Estilos para empezar una dirección» (Negro de instrumento, Vidrio esmerilado, Papel y tinta y Consola de película, cada uno un archivo de tokens con las mismas variables, su uso y su contraste calculado, y cuándo va y cuándo no) y «Movimientos que dicen algo» (pulso, brillo, luz que cruza, entrada escalonada, barrido de radar y datos que corren, cada uno una pieza con su ficha y su versión quieta). Sus archivos van al lado de la entrada y la IA los pide con el conector (D-370). T-143 hecho; verlos vivos en Iridium es una idea nueva (T-289).
**PL-I10 hecha (2026-12-19, avance solo):** las guías de diseño, primera tanda de D-369. Una guía nueva en la biblioteca, «Una dirección que no sea la de siempre» (`diseno/direccion.md`): antes de proponer, la IA nombra lo que haría cualquiera y se aleja con una idea del mundo de la app; las direcciones van a tres distancias (cómoda, en el borde, audaz) y pasan tres preguntas antes de mostrarse. Los hitos 4 y 6 la nombran. El hito 6 suma el movimiento al design system (pocas duraciones con su uso, una curva, se mueve solo lo que dice algo, la versión quieta para «menos movimiento», nada parpadea más de tres veces por segundo). El repaso pide el contraste al escribir los tokens, esquinas concéntricas, arreglar en el sistema y no en la pantalla, y revisa el movimiento. «Dónde buscar» suma las galerías de diseño, con las de la nube marcadas. T-218 hecho; sigue el catálogo (T-143).
**Propuesta del diseño hecha (2026-12-18, avance solo):** leí los 25 enlaces de diseño que juntaste y propongo qué mejorar de lo que Iridium sabe de diseño (`propuesta-diseno.md`): una guía para que las direcciones no sean las de siempre, el movimiento en el método, un repaso más firme, dónde buscar y el catálogo de estilos y movimiento, con su maqueta para marcar la primera tanda (`diseno/pantallas/catalogo-estilos-movimiento.html`). Eliges en Q-529.
**Q-519 elegida (2026-12-18, D-367):** el diseño de Iridium arranca ya, por una propuesta que arma el avance solo; con tu nota, parte de los enlaces de diseño que juntaste en Enlaces (el grupo de diseño para Iridium). Después elegís con ella.
**PL-I9 hecha (2026-12-13, avance solo):** la UX se ve en maquetas vivas con color desde el hito 4 (D-340). La referencia 04 empieza por una dirección provisional (dos o tres, como pregunta de decisión) con pocos tokens y piezas mínimas; cada pantalla `W-n` cita su maqueta, y la principal se elige entre dos o tres estructuras como versiones lado a lado. La 06 afina esa dirección y pule las mismas maquetas. La novedad «La UX se ve en maquetas vivas desde el hito 4» y una regla nueva del control, solo mientras el hito 4 está en curso. T-259 hecho.
**Q-441 aprobada (2026-12-08):** con Codex, cada proyecto nombra sus skills y no las de otro. PL-I8 cerrada.
**PL-I8 hecha (2026-12-06, avance solo):** repasé qué le faltaba todavía a Codex de lo que recibe Claude (D-306). Ahora Codex también tiene tus skills propias (las de la carpeta Skills), las skills de cada proyecto (las de su `.claude/skills`, sin que se mezclen entre proyectos) y el aviso de los atajos de Windows al usar la PC. Lo que sigue siendo solo de Claude, a propósito: el tono (Codex no tiene estilos; Ajustes lo dice), las skills de afuera y la memoria de Claude (lo que vale para cualquier IA va al `AGENTS.md`, regla nueva del framework). Lo probás en Q-441; T-176 hecho.

**PL-I7 hecha (2026-12-06, avance solo):** la IA anota con el conector (D-291). Con Claude o con Codex, una pregunta, un trabajo o una decisión se anotan por sus partes e Iridium les pone el número, el formato y el lugar, sin pisar lo que escribe otra IA a la vez y solo si el control no tiene nada que decir; si falta algo, la IA lo corrige sola. Probado con las dos de verdad. Lo mirás con el uso en Q-426; T-118 hecho.

**PL-I6 hecha (2026-12-06, avance solo):** Iridium tiene su propio conector para la IA (D-290). En cada conversación que abre, con Claude o con Codex, la IA puede buscar en la biblioteca por tema (y sabe qué entradas valen para el tipo del proyecto), leer una entrada y revisar los formatos con el control, sin abrir archivos ni correr comandos. Mientras lo usa, la conversación dice «Consultando la biblioteca» o «Revisando los formatos». Probado con Claude y con Codex de verdad. Lo mirás con el uso en Q-425; sigue anotar con formato (T-118).

**PL-I5 hecha (2026-12-03, avance solo):** las instrucciones de cada proyecto van en `AGENTS.md`, que leen Claude y Codex (D-263). **Nuevo proyecto** lo crea con ese nombre; el framework, su plantilla y Pasar al framework hablan de `AGENTS.md`; los proyectos con `CLAUDE.md` tienen la novedad «Las instrucciones de la IA van en AGENTS.md» para Ponerse al día; Ideas y Skills se pasan solas; Codex recibe además tus instrucciones globales (`~/.claude/CLAUDE.md`). Este proyecto ya está en `AGENTS.md`. Aprobada provisionalmente en Q-386 (2026-12-04); sigue el MCP de Iridium (T-118).

**Elegido en Q-385 (2026-12-03, D-263):** B, con tu nota: en vez de un ajuste por conversación, las instrucciones de cada proyecto pasan a `AGENTS.md`, que leen las dos IA (el Claude Code de Iridium lo carga cuando no hay `CLAUDE.md`: comprobado en su programa). Las tuyas siguen en `~/.claude/CLAUDE.md` e Iridium se las pega a Codex. Después, el MCP de Iridium (T-118).

**Propuesta para Codex escrita (2026-12-03, avance solo):** `propuesta-cualquier-ia.md`. Codex ya recibe la instrucción de Iridium y las dos skills; le faltan los dos `CLAUDE.md`, el del proyecto y el tuyo (lo comprobó Codex mismo, sin gastar: solo carga `AGENTS.md`). Se arregla con un ajuste por conversación, sin tocar archivos. Un MCP de Iridium serviría para anotar con formato y buscar en la biblioteca, no para las instrucciones. Elegís en Q-385 (recomendada B: primero lo chico, después el MCP).

**La calidad de la vista, hecha (2026-12-03, avance solo):** la Biblioteca se usa entera con el teclado (buscar, abrir con Enter, Escape vuelve a la misma fila), el lector de pantalla oye cuántas entradas quedan al buscar, y los casos raros (vacía, con BOM, una fecha que no existe) se leen bien. Qué sigue lo elegiste en Q-380: que lo que sabe Iridium llegue igual a Claude y a Codex (T-176 con T-118, D-259).

**Q-355 confirmada (2026-12-07):** con el uso, la IA lee la biblioteca antes de escribir una maqueta.
**PL-I3 y PL-I4 cerradas (2026-12-03):** la Biblioteca en Iridium, aprobada en Q-362; la skill, aprobada provisionalmente en Q-355 (en Complementos dice «2 skills»; que un chat la lea al diseñar lo mirás con el uso). Sigue la calidad de la vista (paso 8).

**PL-I4 construida (2026-12-02):** la Biblioteca es una sección propia, con su ícono en la barra después de Ideas y `Ctrl+4`: la lista por áreas con su número y un buscador, cada entrada con su clase, para qué vale, si es solo a pedido y cuándo se revisó (con **para revisar** si es de afuera y pasó un año, y **mal escrita** si el control marca algo); al abrir una, sus datos en una línea, el texto como en Docs con los enlaces al navegador, y el chat de Skills «Sobre la entrada …». Espera Q-362.

**Ver la biblioteca desde Iridium (2026-12-02):** elegiste un ícono propio en la barra de la izquierda (Q-357, D-236); lo de adentro es lo de las maquetas de `ux-biblioteca.md`, con el chat de Skills al lado.

**PL-I3 construida (2026-12-02):** la skill `biblioteca` está armada con su índice y cuatro entradas (las dos recetas, el repaso de las maquetas y dónde buscar), con su control y sus pruebas; el framework la nombra donde se usa (D-231). Haiku la cargó solo al pedirle una maqueta. Espera Q-355.

**Definición de la biblioteca escrita (2026-12-02, T-149):** una skill propia, `biblioteca`, en el mismo complemento que el framework, con su índice y una entrada por tema (clase, para qué tipos, fuente, revisada); las recetas y el repaso de las maquetas se mudan adentro. **Aprobada en Q-350 (D-228):** una skill propia, que es una carpeta dentro de Iridium con su índice; ver la biblioteca desde Iridium, con las maquetas vivas, pasa a Should y va después de mudar lo que hay. Sigue armarla (PL-I3).

**Reabierto el 2026-11-28 como «Biblioteca» (Q-337, D-216):** el frente de lo que la IA sabe mientras trabaja. Las recetas son su primera parte; suma el diseño (una sola fuente, estilos y movimiento), sin depender de skills de afuera (Q-333, D-219) y, más adelante, que la IA la consulte con herramientas propias. Se lee por partes desde un índice; cada entrada con fecha, fuente y para qué tipos vale.

**Cerrado el 2026-11-27 (1.6.0).** PL-I1 probada en Q-327, todo bien: en tu app de Electron, Ponerse al día aplicó la receta y sus pruebas corren sin verse. La calidad sumó a la receta lo que la app recuerda de su ventana y lo que la trae al frente, con su novedad. T-81 hecha; sigue recibiendo recetas nuevas (T-1, la guía por tipo de proyecto, es la candidata).

## Ruta
- [x] Aprobar la propuesta: qué es una receta y las dos primeras (Q-324, Q-325)
- [x] Probar la receta sin ventanas en una app de Electron de muestra, fuera de Iridium (S-9)
- [x] Aprobar la definición de las dos primeras recetas (Q-326)
- [x] Escribir la receta «Pruebas sin ventanas», mudar la actualización sola a `recetas/` y avisar con la novedad (PL-I1)
- [x] Ponerse al día en tu app de Electron y ver que sus pruebas no se ven (T-81, Q-327)
- [x] La calidad de las recetas y cerrar el frente
- [x] Una sola fuente del design system, sin skills de afuera: sacar `integraciones.md` y lo que nombra impeccable en el framework, con su novedad (T-146, D-211, D-219)
- [x] Definir la biblioteca: el índice, cómo es una entrada (fecha, fuente, para qué tipos) y cómo se lee por partes (T-149, D-216)
- [x] Aprobar la definición de la biblioteca y dónde vive (Q-349 volvió con una duda; Q-350, D-228)
- [x] Armar la biblioteca y pasar adentro las recetas y el repaso de las maquetas (PL-I3, D-231)
- [x] Ver que la biblioteca aparece en Iridium y que un chat la usa al diseñar (Q-355, provisional)
- [x] Proponer dónde va y cómo se ve la biblioteca en Iridium, con sus maquetas (`ux-biblioteca.md`)
- [x] Aprobar dónde va y las maquetas (Q-357, D-236)
- [x] Ver la biblioteca desde Iridium, con su ícono en la barra: leerla por áreas, buscar y abrir una entrada (PL-I4, D-236, mediano, sola)
- [x] Probar la Biblioteca en Iridium (Q-362)
- [x] La calidad de la vista de la Biblioteca: casos raros, teclado y lector de pantalla (chico, sola)
- [x] Elegir qué sigue: que lo que sabe Iridium llegue igual a cualquier IA (Q-380 A, D-259)
- [x] Proponer cómo llega lo que sabe Iridium a Claude y a Codex: qué le falta hoy a Codex, y si va con un MCP propio de Iridium, con la instrucción de la sesión o con las dos (T-176, T-118, mediano, sola; `propuesta-cualquier-ia.md`)
- [x] Elegir cómo llega (Q-385 B, D-263)
- [x] Las instrucciones de cada proyecto en `AGENTS.md`: el framework, sus plantillas, Pasar al framework, lo que Iridium crea y controla, la novedad para pasar de `CLAUDE.md`, y tus instrucciones globales pegadas a Codex (T-176, D-263, mediano, sola)
- [x] Probar las instrucciones en `AGENTS.md` con Claude y con Codex (Q-386)
- [x] Que la IA consulte la biblioteca con herramientas propias de Iridium (T-118, PL-I6, D-290)
  - [x] Ver que la IA consulta la biblioteca en una conversación (Q-425)
- [x] Que la IA anote preguntas, trabajos y decisiones con las herramientas de Iridium, con su número y su formato (T-118, PL-I7, D-291)
  - [x] Ver que la IA anota con el conector en una conversación (Q-426)
- [x] Que lo que sabe Iridium llegue igual a cualquier IA, Claude o Codex: repasar qué le falta todavía a Codex (T-176, PL-I8, D-306)
  - [x] Probar que Codex sabe lo mismo que Claude (Q-441)
- [x] Maquetas vivas con color desde el hito de UX: referencias 04 y 06, la novedad y el control (T-259, D-340, PL-I9)
- [x] Una pasada del evaluador por las pruebas que esperan, en todos los proyectos: la sección en `evaluador.md` y su novedad (D-347)
- [x] Elegir cuándo arrancar el diseño de Iridium: ahora, por una propuesta (Q-519 A, D-367)
- [x] Proponer qué mejorar de la skill y las guías de diseño de Iridium, partiendo de los enlaces de diseño que juntaste en Enlaces, con una maqueta del catálogo para elegir los primeros estilos y movimientos (T-218, T-143, D-367; `propuesta-diseno.md`)
- [x] Elegir el orden: primero las guías, después el catálogo (Q-529 A, D-369)
- [x] Mejorar la skill y las guías de diseño: la guía de dirección, el movimiento en el hito 6, el repaso y dónde buscar (T-218, D-369, PL-I10)
- [x] El catálogo de estilos y movimiento, con la tanda recomendada en la maqueta: 4 estilos y 6 movimientos (T-143, D-369, D-370, PL-I11)
- [-] Las skills de diseño de afuera, como un extra (T-147, Q-333: no van, D-219)
- [x] Ver vivos en la Biblioteca los estilos y los movimientos, con «Verlo sin movimiento» (T-289, PL-I12)
  - [x] Mirar los estilos y los movimientos vivos (Q-547)
- [x] La parte de juegos: lo propio de un juego (historia, arte, mundo, motor), partiendo de lo que ya aprendió el juego en marcha (T-149, PL-I13, D-399)
- [x] La calidad de los catálogos vivos y cerrar el frente
- [x] Sumar las dos guías de juegos que ya hizo un proyecto: diseñar un mapa, y esqueletos y animaciones (T-364, PL-I14)
- [x] Definir la biblioteca aparte: dónde vive, cómo se pone al día sin pisar lo tuyo, cómo la editan otras IA y qué va en el zip (T-372, D-429, D-430; `definicion-biblioteca-aparte.md`)
- [x] Aclarar cinco huecos del framework: las preguntas de consulta, los scripts de administrador y otros tres (T-375, PL-I28)
- [x] La Biblioteca en la barra de un proyecto, sobre los Ajustes (T-383, R-241, mediano, sola)
- [x] Sacar la biblioteca de la app a su carpeta, con la versión anterior de cada entrada (T-372, PL-I23)
- [x] Las maquetas de la lista de cambios, las versiones de una entrada y Publicar (T-372, PL-I24)
- [x] Que dos Iridium abiertos a la vez no se pisen al escribir en la biblioteca (T-372, PL-I25, D-442)
- [x] Que la IA de cualquier proyecto sume y corrija entradas, también lo que investigó (T-362, T-372, PL-I25, D-443)
- [x] Que la lista se ponga al día sola y cerrar lo que quedó de escribir en la Biblioteca (T-372, PL-I26, D-444)
- [x] Ver en la sección los cambios y las versiones de cada entrada, y volver atrás (T-372, PL-I29)
- [x] El zip de la biblioteca junto con las releases, con Publicar, y que Iridium la ponga al día (T-372, PL-I30)
- [x] Mencionar uno o varios estilos de la Biblioteca en el chat de un proyecto, para que la IA los tenga a mano (T-318, PL-I31, D-463; lo miras en Q-594)
- [x] Pasar a tu Biblioteca lo que estaba solo en el repositorio, y que la prueba de las entradas parecidas tenga su muestra (T-372, PL-I32)
- [x] Sacar del repo las entradas que trae la app (T-372, PL-I34, D-475)
- [x] Comprobar lo de sacar las entradas del repositorio: todas las pruebas, una versión armada que se abre con la carpeta nueva y el evaluador (T-372, PL-I34, chico, sola)
- [ ] Que un Enter rápido al mencionar un estilo no envíe el mensaje (T-460, chico, sola)
- [x] Que la búsqueda traiga también lo que tiene casi todas las palabras, sin que los juegos tapen lo demás (T-380, PL-I27)
- [x] Que el framework cargue lo justo y sea el índice de las guías (T-363, D-431, PL-I15)
- [x] La guía de sonidos realistas (T-370, PL-I16)
- [x] La guía del impacto de las balas y los golpes (T-371, PL-I17)
- [x] La guía de manos y armas en primera persona (T-361, PL-I18)
- [x] La guía para generar mundos: montañas, ríos, bosques y ciudades según la época (T-361, PL-I19)
- [x] Que el framework de un juego diga qué guía leer antes de cada frente (T-361, PL-I20)
- [x] La Biblioteca como wiki, la primera página general y las investigaciones a fondo (T-376, PL-I21)
- [x] Lo que encontró el evaluador al recorrer la wiki y el encargo de investigación (T-376, chico, sola)
- [x] Que la búsqueda no confunda palabras parecidas ni tape la guía que hace falta (T-379, PL-I22)
- [x] Las páginas generales que faltan pasaron a su propio frente, Wiki de juegos (T-377, D-438)
- [x] Que en la PC que publica la Biblioteca no aparezca «Hay una versión nueva» (T-433, PL-I33, D-470)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Receta | D-208 | sí |
| `05-arquitectura.md` › Spikes | S-9 | — | sí |
| `02-definicion.md` › Glosario | Biblioteca, Entrada | D-228 | sí |
| `02-definicion.md` › Glosario | Biblioteca: en su carpeta, no en la app | D-429 | no: al construirla |
| `05-arquitectura.md` › Datos y Seguridad | La carpeta `Biblioteca`, su único escritor y el zip publicado | D-429, D-430, D-440, D-450, D-451 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PL-I1 | Las dos primeras recetas y la novedad de las pruebas sin ventanas | hecho |
| PL-I2 | Una sola fuente del design system, sin skills de afuera (T-146) | hecho |
| PL-I3 | La biblioteca: la skill con su índice, la forma de una entrada con su control, y las recetas y el repaso adentro | hecha (Q-355, provisional) |
| PL-I4 | Ver la biblioteca desde Iridium: su ícono en la barra, la lista por áreas con buscador y una entrada abierta (D-236) | hecha (Q-362) |
| PL-I5 | Las instrucciones de cada proyecto en `AGENTS.md`, para Claude y Codex (D-263) | hecha (Q-386) |
| PL-I6 | El conector de Iridium: buscar y leer la biblioteca y revisar con el control, para Claude y Codex (T-118, D-290) | hecho (visto en Q-425) |
| PL-I7 | Anotar preguntas, trabajos y decisiones con el conector, con su número y su formato (T-118, D-291) | hecho (visto en Q-426) |
| PL-I8 | Lo que le faltaba todavía a Codex: las skills propias, las del proyecto y el aviso de la PC (T-176, D-306) | hecha (Q-441) |
| PL-I9 | La UX en maquetas vivas con color desde el hito 4: referencias 04 y 06, la novedad y el control (T-259, D-340) | hecho |
| PL-I10 | Las guías de diseño: la dirección que no sea la de siempre, el movimiento en el hito 6, el repaso más firme y dónde buscar (T-218, D-369) | hecho |
| PL-I11 | El catálogo de estilos y movimiento: 4 estilos y 6 movimientos, con sus archivos al lado de la entrada (T-143, D-369, D-370) | hecho |
| PL-I12 | El catálogo vivo en la Biblioteca: los estilos y los movimientos desde sus archivos, con «Verlo sin movimiento» (T-289) | hecho (probada en Q-547, todo bien) |
| PL-I13 | La parte de juegos: ocho entradas por tema, solo para juegos (T-149, D-399) | hecho |
| PL-I14 | Dos guías de juegos más: diseñar un mapa, y esqueletos y animaciones (T-364) | hecho |
| PL-I15 | El framework, un índice que carga lo justo (T-363, D-431) | hecho |
| PL-I16 | La guía de sonidos realistas, con su medidor (T-370) | hecho |
| PL-I17 | La guía del impacto de las balas y los golpes, con su medidor (T-371) | hecho |
| PL-I18 | La guía de manos y armas en primera persona (T-361) | hecho |
| PL-I19 | La guía para generar mundos, con su herramienta de relieves (T-361) | hecho |
| PL-I20 | Qué guía leer antes de cada frente de un juego (T-361) | hecho |
| PL-I21 | La Biblioteca como wiki, la primera página general y las investigaciones a fondo (T-376) | hecho |
| PL-I22 | La búsqueda de la Biblioteca no confunde palabras parecidas (T-379) | hecho |
| PL-I23 | La biblioteca en su carpeta, fuera de la app (T-372, E-73) | hecho |
| PL-I24 | Las maquetas de Cambios, versiones, versión nueva y Publicar (T-372, E-82) | hecho (aprobadas en Q-589, D-447) |
| PL-I25 | Las IA escriben en la Biblioteca, sin que dos Iridium se pisen (T-372, T-362, E-83) | hecho |
| PL-I26 | Cerrar lo que quedó de escribir en la Biblioteca (T-372, E-87) | hecho |
| PL-I28 | Cinco huecos del framework (T-375, E-102) | hecho |
| PL-I29 | Los cambios y las versiones en la Biblioteca (T-372, E-112) | hecho |
| PL-I30 | Publicar la Biblioteca y que las demás copias se pongan al día (T-372, E-113) | hecho |
| PL-I32 | Lo que estaba solo en el repositorio, a la Biblioteca (T-372, E-167) | hecho |
| PL-I33 | En la PC que publica, la carpeta manda (T-433, E-179) | hecho |
| PL-I34 | Las entradas salen del repositorio (T-372, E-184) | hecho |

## Log de iteraciones
### PL-I33 — En la PC que publica, la carpeta manda (T-433, R-251, E-179)
**Criterios (escritos antes de mirar la app):**
1. En la PC que publica, con una entrada cambiada en la carpeta y también en lo que trae la app, no sale «Hay una versión nueva» en la lista, en Cambios ni al abrir la entrada, y tampoco ninguna cuenta. La entrada queda como en la carpeta.
2. Sigue así al cerrar y volver a abrir, y al llegar otra biblioteca publicada.
3. En esa PC, una entrada sin tocar que la app trae distinta no se reemplaza, y una que la app ya no trae no se borra.
4. En esa PC, una entrada que la carpeta no tuvo nunca entra; una que se borró no vuelve.
5. Con una que ya esperaba (la carpeta abierta antes como otra PC), al abrir en la PC que publica deja de esperar: `.iridium/nuevas/` queda sin ella y su texto está en `.iridium/versiones/`.
6. En una PC que no publica, el cartel sale y andan Quedarme con la mía, Usar la nueva y Pedir que las junte.
7. Sin la carpeta Biblioteca, al abrir se rehace.

**Hecho:** `infra/biblioteca-oficial.ts` dice si es la PC que publica y lo anota en `biblioteca/oficial.json`; sin nada anotado insiste tres veces antes de decir que no. `compararOficial` y `baseOficial` (`core/biblioteca-cambios.ts`) son la regla; `infra/biblioteca.ts` la usa al abrir y al traer una publicada, y suelta las que esperaban. Un Iridium en desarrollo en la misma PC usa lo anotado.
**Pruebas:** `tests/t433-biblioteca-oficial.test.ts` (12; seis fallan sin el arreglo) y `tests/e2e/t433-biblioteca-oficial.spec.ts` (2, con la app abierta). Las demás pasan; nueve fallaron con la PC cargada y pasaron solas.
**Evaluador, una vuelta:** `evidencia/T-433.md`, los siete criterios andan.

### PL-I34 — Las entradas salen del repositorio (2026-12-31, T-372, E-184)
**Criterios (escritos antes de empezar):**
1. La última versión de Iridium en GitHub tiene `biblioteca.zip` y su ficha; el zip coincide con la huella que dice la ficha.
2. Todo lo de `recursos/biblioteca/` está en lo publicado: ningún archivo falta y, en los que difieren, lo publicado no perdió nada.
3. `recursos/biblioteca/` no está en el repositorio, y nada del código, el armado, las herramientas, las pruebas o el framework la lee.
4. El armado deja en `out/biblioteca/` lo último publicado, igual archivo por archivo. En una PC que nunca publicó baja lo de GitHub, comprobado contra su huella; sin ninguna, falla, lo dice y no deja una biblioteca a medias.
5. Una versión armada así se abre, y una carpeta Biblioteca recién creada tiene las mismas entradas que lo publicado.
6. Lo que las pruebas miraban del contenido (el contraste de los estilos, las fichas de los movimientos) lo frena el control al guardar, y no frena lo que ya está publicado.
7. `pnpm typecheck`, `pnpm lint` y `pnpm test` bien, y las pruebas con la app abierta que usan la Biblioteca.

**Antes de borrar:** la última versión en GitHub era la 1.20.165 (la 1.20.210, que salió ese mismo día, también la trae, igual archivo por archivo), con `biblioteca.zip` (768 466 bytes, publicada el 2026-12-31 a las 13:57 UTC) y su ficha; la huella coincide. De los 78 archivos del repositorio no falta ninguno: 68 son iguales y 10 páginas de juegos están ampliadas en lo publicado (`animar-manos-y-armas`, `controles-y-sensacion`, `graficos`, `luz-y-camara`, `manos-y-armas`, `narrativa`, `naturaleza-y-sistemas`, `sensacion-de-disparar`, `sonidos-realistas`, `tiempos-de-recarga`). Los renglones que solo tenía el repositorio son la versión de antes de esas correcciones. La carpeta tiene además tres entradas de `desarrollo/` y una ampliada, posteriores a Publicar.
**Hecho:** `infra/biblioteca-del-armado.ts` elige la que lleva el armado; `infra/bajar.ts` tiene la bajada que ya usaba la Tienda, para que la cargue Node solo. Sale `core/control/biblioteca.ts`. Las reglas de estilos y movimientos, en `core/biblioteca-catalogo.ts`; las diez publicadas las pasan.
**Lo que ya no se prueba:** que la receta de actualizarse traiga las mismas macros que `build/instalador.nsh` (queda dicho en ese archivo), y que `referencias/juego.md` nombre cada guía de juegos.
**Lo que encontró el evaluador:** un estilo de letra ilegible entraba si el color estaba escrito como `hsl(…)` o por su nombre. Ahora el control pide `#rrggbb` o `rgba(…)`, cuenta la transparencia, y un movimiento tampoco trae colores en `hsl` y parecidos. En la segunda vuelta encontró que entraba un estilo sin sus letras o sin su color al pasar el mouse: ahora `--ui`, `--titulos`, `--mono` y `--hover` también se piden, y el control dice cuál falta.
**Lo que mostró repetir las pruebas:** al mencionar un estilo con el teclado, un Enter muy rápido envía el mensaje. Es de PL-I31, no de esto: anotado en T-460.
**Pruebas:** `tests/t372-biblioteca-del-armado.test.ts` y las de la Biblioteca, sobre la muestra. Pasan todas, salvo `t318` con el teclado 1 de cada 8 veces (T-460); `or-calidad` y `pl30` fallaron una vez con la PC cargada y pasaron solas.
**Evaluador, dos vueltas:** `evidencia/E-184.md`. Seis de los siete criterios andan. El 6 quedó fallado en la segunda: se corrigió después y lo cubre `tests/pl-biblioteca.test.ts`, sin otra mirada.

### PL-I32 — Lo que estaba solo en el repositorio, a la Biblioteca (2026-12-31, T-372, E-167)
El encargo era sacar `recursos/biblioteca/` entera. El primer paso, comprobar que esté publicada, dio que no: se hizo solo lo que no depende de eso.

**Criterios (escritos antes de cambiar la prueba):**
1. Ninguna entrada ni corrección de `recursos/biblioteca/` falta en la Biblioteca, y nada de lo que se corrigió en ella se perdió.
2. La prueba de las entradas parecidas pasa sin leer `recursos/biblioteca/`, con los pares buenos y los malos.
3. Esa prueba falla si la función nombra de más, si deja de nombrar las que tratan lo mismo y si el máximo de nombradas baja de 4 a 2.
4. Una página que dice «La materia de la que cuelga esta página es…» o «La materia es…» se nombra con su general, para los dos lados.
5. La Biblioteca de hoy pasa el repaso de Publicar sin nada que frene.

**Lo que se miró antes de empezar (2026-12-31):** la última versión en GitHub es la 1.19.13 (27/12), con el instalador y sin `biblioteca.zip` ni `biblioteca.json`. En los datos de Iridium de esta PC no está `biblioteca/publicada/` y ningún registro dice «Biblioteca publicada». `release/publicar.log`: desde el 27/12 cada versión frena en el repaso (T-412).

**Archivo por archivo (78 en `recursos/biblioteca/`):**
| Qué | Cuáles | Por qué |
|---|---|---|
| Se pasó, nueva | `juegos/percibir-y-mostrar.md` | No estaba. Su **Fuente:** suma el enlace principal y « · sin probar», que `biblioteca_guardar` pide; el repositorio quedó igual |
| Se pasaron, ampliadas | `juegos/ia-de-combate.md`, `ia-de-personajes.md`, `sensacion-de-pegar-y-recibir.md`, `vida-diaria-de-los-personajes.md` | Las de la Biblioteca eran las de antes de E-150, sin ninguna corrección propia. Quedaron con la misma huella que las del repositorio |
| Gana la de la Biblioteca | `juegos/graficos.md` | Suma el enlace a la fluidez de un mundo grande |
| Gana la de la Biblioteca | `juegos/manos-y-armas.md` | Suma lo probado en un motor con cinco armas |
| Gana la de la Biblioteca | `juegos/narrativa.md` | Suma el enlace a los mundos arruinados |
| Gana la de la Biblioteca | `juegos/sonidos-realistas.md` | Suma dos trampas encontradas al armar sonidos |
| Gana la de la Biblioteca | `juegos/naturaleza-y-sistemas.md` | La juntó el chat el 2026-12-30, a pedido del usuario |
| Iguales | las otras 68: 55 entradas, los 10 `.css` y los 3 `.py` | — |

En `graficos`, `manos-y-armas`, `narrativa` y `sonidos-realistas`, la del repositorio no dice nada que la otra no tenga, salvo en `manos-y-armas` la frase «nada de esto se probó», que dejó de ser cierta.

**La prueba:** `tests/muestras/entradas-parecidas.json` guarda el título, el resumen y la general de 65 entradas. De los dos pares dudosos, `animar-la-cara` con `personajes` pasa a los que tratan lo mismo (la función hoy no lo nombra: queda a la vista como el único que falta), y `musica` con `sonido` sigue afuera, porque cada página dice que la otra es otra materia. Se sacó de ahí la que buscaba algo privado en las entradas de la app: lo mira el repaso de Publicar, con más reglas.

**Evaluador, una vuelta:** `evidencia/E-167.md`; falla solo que GitHub tenga la Biblioteca. Después se corrigió, sin volver a mirarse, que «La materia de la que cuelga es…» (así lo dice `viento-y-tormenta`) también nombre a su general. **Pruebas:** todas las automáticas y las 34 de la Biblioteca con la app abierta, sin fallas.

**Lo que falta del encargo, después de Q-595:** los pasos 2 a 5 de `definicion-biblioteca-aparte.md` › Sacar la semilla, con las demás pruebas que leen `recursos/biblioteca/`. Antes de borrar, comparar otra vez el contenido.

### PL-I31 — Mencionar estilos en el chat (T-318, E-148)
**Leer antes:** `trabajo.md` › T-318; `ux-biblioteca.md` › BI-3 y BI-4; `diseno/pantallas/biblioteca-grande.html`.
**Criterios (escritos antes de construir, 2026-12-31):**
1. En la Biblioteca, tocar un estilo o un movimiento lo muestra en grande y vivo: un estilo, sobre una pantalla de ejemplo con más cosas que la tarjeta; un movimiento, agrandado y moviéndose. Escape vuelve a la entrada, en el mismo lugar del texto y con el foco en la muestra tocada.
2. En grande, los botones y las teclas ← → pasan a la anterior y a la siguiente de la misma clase, y dice cuál es de cuántas.
3. Dentro de un proyecto, **Mencionar en el chat** la deja citada arriba del cuadro de su conversación. Dos o más mencionadas quedan una al lado de la otra. Mencionar la misma otra vez no la repite: el botón pasa a **Quitar del chat**.
4. Desde el inicio, **Mencionar en un proyecto** abre la lista de proyectos sin archivar. Al elegir uno queda en su chat sin salir de la Biblioteca, y se dice en cuál, con un botón que lleva ahí. Se puede mencionar en más de uno.
5. Nada se envía solo, y lo que ya estaba escrito en ese chat no se pierde.
6. Cada mención se quita antes de enviar, con su ✕ en el chat o desde la Biblioteca, sin tocar las otras.
7. El mensaje le lleva a la IA el nombre de cada una y cómo leerla, dicho como una referencia a mano: no le pide ni le ordena usarla.
8. Todo se hace con el teclado: abrir, pasar, mencionar dos seguidas, elegir el proyecto, quitar y volver.
9. Con «menos movimiento» de Windows, un movimiento se ve en grande en su versión quieta, y **Verlo con movimiento** lo mueve.
10. Con la ventana en su ancho mínimo (1024 × 640) y el chat al lado, nada se corta ni se pisa.
11. Lo de antes sigue igual: **Citar** la entrada, las muestras en chico y las entradas sin catálogo.
12. *(tu ojo)* Viéndolo en grande se entiende mejor si un estilo gusta.

**Hecho (2026-12-31):**
- `biblioteca/Muestras.tsx` (`MuestraGrande`): ocupa el lugar de la entrada, que queda escondida debajo, y por eso al volver está donde se la dejó. `escenas.ts` suma la pantalla de ejemplo de un estilo.
- `biblioteca/Mencionar.tsx`: el botón dentro de un proyecto y la lista en el inicio. Con el mouse el cursor va al chat, como con todo lo citado; con el teclado el foco se queda, para mencionar otra con → y Enter.
- `compartido/citas.ts` (`citaMuestra`): una cita por mención, «Estilo» o «Animación» en la ficha del chat. Es más corto que «Biblioteca» y así los nombres entran en la ventana mínima.
- En el cuadro de escribir de cualquier chat, muchas citas o adjuntos ahora se deslizan: antes empujaban Enviar fuera de la ventana.

**Evaluador, dos vueltas:** `evidencia/T-318.md`. Quedan marcadas dos cosas. Con el chat en su ancho normal las menciones van una debajo de la otra, como toda cita. En un mensaje ya enviado, en la ventana mínima, un nombre largo se corta (un clic lo muestra entero). Lo de las citas que se deslizan es posterior a su última vuelta.

**Pruebas:** `tests/t318-mencionar-estilos.test.ts` y `tests/e2e/t318-mencionar-estilos.spec.ts`. En ellas la app se cierra con `app.close()`: cerrarla a la fuerza las colgaba.

### Repaso de PL-I25 — Las entradas parecidas, con la wiki crecida (2026-12-30, E-130)
**Criterios (escritos antes de construir):** se comprueban con las entradas de `recursos/biblioteca`, sin cambiarlas y sin escribir en la Biblioteca de esta PC.
1. Al guardar una entrada, se nombran las que tratan lo mismo: una página de tema y la materia de la que cuelga, o dos temas vecinos. No se nombran las que solo comparten palabras comunes de juegos.
2. Una guía de mapas encuentra `juegos/mapas.md`; una de pruebas que no abren ventanas, `recetas/pruebas-sin-ventanas.md`; una de cobrar con tarjeta, ninguna.
3. Una copia apenas cambiada de cualquier entrada que ya está la encuentra, y primera.
4. Con unas veinte páginas de tema más, agregadas en memoria, sigue todo lo anterior y la prueba pasa sin subir ningún tope.
5. La prueba falla si la función empieza a nombrar de más, y también si deja de nombrar las que tratan lo mismo.
6. De los pares que se nombraban antes y ya no, ninguno hacía falta.

**Qué pasaba:** bastaba con que medio título de una estuviera en la otra. «El sonido en un videojuego» se quedaba en dos palabras, y con «videojuego» sola alcanzaba. De los 94 pares que nombraba, 48 se juzgaron de palabras sueltas; y faltaban algunos buenos, como el arte con cómo hacerlo.
**Cómo quedó** (D-456)**:** se comparan el título y el resumen enteros, con las palabras raras pesando más; hace falta más de una palabra de los títulos, y «videojuego» es «juego». Una página y la general de la que dice ser parte se nombran siempre.
**Cómo se mide:** el promedio por página sube solo cuando la wiki suma temas vecinos, aunque todo esté bien nombrado. La prueba usa pares fijos juzgados a mano: 33 que tratan lo mismo (tiene que nombrar el 85 %; hoy, todos) y 48 que no (como mucho el 10 %; hoy, uno). Se repite con veinte páginas de tema inventadas, con cinco de otro tema que no tienen que encontrar nada y con una copia de cada entrada. Con `VER=1` muestra lo que nombra.
**Límites:** sobran unos pocos que comparten una palabra en los títulos (`mundos` con `sonido`, `motor` con `sonidos-realistas`). Un tema que su materia no nombra en el resumen puede no encontrarla: tres de las veinte inventadas no encuentran ninguna. La IA recibe igual la lista de los demás títulos para comparar.
**Comprobado** (`evidencia/E-130.md`)**:** dos vueltas; en la segunda andan 5 de 6. El que falla, nombrar solo las que tratan lo mismo, es por lo de Límites y porque `tiempos-de-recarga` no encuentra a `combate`. Después se corrigió, sin que nadie lo volviera a mirar, que reconozca también «La materia de la que cuelga esta página es…» y «La materia es…».
**Verificado:** los tipos, el lint y la suite entera (3869 pasan, 3 fallaron por tiempo con la PC cargada: una de `or-calidad` y dos de `pa16-encargos`; repetidas aparte, pasan).
**Probado y no anduvo:** comparar las páginas enteras (une las que hablan de muchos temas), un piso de largo para los resúmenes cortos y un tope por palabra (los dos perdían pares buenos).

### Repaso de PL-I30 — Las claves al publicar, miradas otra vez (2026-12-30, E-138)
**Criterios (de E-113, los que se corrigieron sin volver a mirar):** con carpetas temporales y un GitHub de mentira en la PC; nada sale a internet y la Biblioteca de esta PC no se escribe.
1. Cada forma de clave que en la segunda vuelta de E-113 se publicaba o entraba al guardar, una por una, frena al publicar; y otras nuevas que invente el evaluador. Al publicar pesa más que no salga ninguna; al guardar, que no frene código común.
2. Los cuatro textos inocentes que se frenaban (`second pass: blur3x3`, `pass: shadow-map-2`, `clave: mapa2`, `https://usuario:contraseña@servidor.com`) entran al guardar, y otros textos y códigos comunes también.
3. De un enlace roto lejos del comienzo de un renglón largo se ve el pedazo que lo tiene, y ningún renglón sale dos veces.
4. Una fuente con «Licencias» o «licenciar» en su título y sin decir su licencia no entra, y dice que falta; con la licencia, entra.
5. El repaso de verdad, sobre una copia temporal de la Biblioteca de esta PC sumada a las entradas de `recursos/biblioteca`: qué frena, y si es algo privado o un aviso en falso.

**Cómo quedó:** una clave de solo letras se distingue de una palabra por las que ya usa la biblioteca de la app (D-455). Los renglones de un archivo se arman una vez con todo lo encontrado, así dos problemas cerca no lo repiten. Lo que dice el título de una fuente no cuenta como su licencia (`core/biblioteca.ts`). La regla de los correos tardaba segundos con un texto largo sin espacios; ya no.
**Comprobado** (`evidencia/E-138.md`)**:** dos vueltas; en la segunda andan el 3, el 4 y el 5. Las 22 claves de E-113 frenan todas; de 367 inventadas salían 57, y no entraban al guardar 4 de 391 textos comunes. Eso se corrigió después y nadie lo volvió a mirar: con los mismos textos que se pudieron repetir (354 claves, contando las de E-113, y 390 comunes) salen 18 y entran al guardar todos.
**Límites:** las que se sabe que salen están en `SIGUEN_SALIENDO`, en `tests/pl30-claves.test.ts`. Al publicar, una palabra sola detrás de «clave» o «pass» frena aunque sea inocente (`clave: sprite`). El repaso no busca ocho nombres de proyectos, por cortos o por ser palabras que ya usa la app, ni el nombre del usuario suelto.
**Probado y no anduvo:** exigir la licencia sin mirar «sin licencia para copiar» frenaba cuatro guías buenas; frenar cualquier palabra rara detrás de «contraseña» frenaba «contraseña proteja».

### PL-I30 — Publicar la Biblioteca y ponerla al día (2026-12-30, T-372, E-113)
**Criterios (escritos antes de construir):** con un GitHub de mentira en la PC y carpetas temporales; nada sale a internet. Lo que se ve vale en 1440×900 y 1024×640.
1. En la PC que publica Iridium, la sección tiene **Publicar**; en cualquier otra, no está.
2. Publicar muestra qué entradas son nuevas, cuáles se corrigieron y cuáles se borraron desde la última vez, con quién y cuándo, y «Ver qué cambió». La primera vez dice que sale entera. Si no hay nada nuevo, lo dice y no hay botón. Un programa (`.py`) que cambió se nombra aparte.
3. El repaso corre antes, solo. Si algo frena, Publicar queda apagado y dice en qué entrada, qué es y en qué línea, y muestra ese renglón para decidir sin abrirla. «Pedir a la IA que lo corrija» deja el pedido citado y no lo envía; ni el pedido ni el registro llevan el dato. «Repasar de nuevo» lo vuelve a mirar.
4. Sin el clic no se pide ni se sube nada a GitHub que cambie algo. Con el clic suben `biblioteca.zip` y `biblioteca.json` a la última versión, en lugar de los que tenía. Si la biblioteca cambió después del repaso, no se sube: se repasa otra vez.
5. El zip abierto tiene solo entradas y sus archivos: ni `.iridium/`, ni nombres de proyectos, rutas, correos o claves.
6. Si se corta la subida, dice que no se pudo, qué sigue en internet, y «Volver a intentar» la termina.
7. Otra copia de Iridium la baja sola y se pone al día sin reiniciar: cada fila de la tabla de «Cómo se pone al día sin pisar lo tuyo» termina como dice.
8. Sin internet, con la huella mal, con rutas `..`, enlaces, otros archivos, demasiado grande, de un formato más nuevo o cortado a la mitad: la biblioteca queda como estaba. Si falta la carpeta, vuelve con lo publicado.
9. La versión siguiente de Iridium y su instalador llevan ese mismo zip. Si falta o no pasa el repaso, la app sale igual con el último bueno y queda dicho en el registro. Las entradas del repo no vuelven atrás lo publicado.
10. Las formas comunes de escribir una clave no entran al guardar, el código común y los ejemplos sí, y una fuente de `mit.edu` con «(MIT)» vale. Al publicar, ante la duda se frena y se dice la línea; las entradas que trae la app no se frenan.
11. Se ve como `biblioteca-publicar.html` en sus diez estados, nada se corta ni se pisa, y todo se hace con el teclado.

**Cómo quedó:** `core/biblioteca-publicar.ts` arma y comprueba el zip con su ficha, y hace el repaso; `core/zip.ts` lo abre en memoria, sin escribir nada hasta que todo está bien (D-451). `infra/biblioteca-publicada.ts` lo baja, `infra/biblioteca-subir.ts` lo sube (primero con otro nombre, después el cambio) e `infra/biblioteca-guardada.ts` guarda la última y la anterior en los datos de Iridium: de ahí sale lo que lleva cada versión. `app/biblioteca-publicar.ts` mira siempre la misma foto de la carpeta: si algo cambia después del repaso, no se sube.
**Queda así:** la PC que publica se reconoce sola (D-450). La duda frena solo al publicar (D-452). El repaso mira toda la biblioteca, no solo lo que cambió, y no frena las entradas de antes de pedir si se probaron. Un `.py` cambiado avisa, no frena.
**Para probar:** `IRIDIUM_BIBLIOTECA_GITHUB=http://127.0.0.1:<puerto>` cambia GitHub por uno de mentira en la misma PC (`tests/github-de-mentira.ts`), y `IRIDIUM_RELEASE=<carpeta>` hace de PC que publica.
**Comprobado** (`evidencia/E-113.md`)**:** dos vueltas; en la segunda andan el 1, 2, 4, 6, 7, 8, 9 y 11. Los demás fallaban en casos sueltos: más formas de escribir una clave, cuatro textos inocentes que se frenaban, un renglón que no llegaba a mostrar el enlace roto y la palabra «licencias» en un título. Se corrigieron después y nadie los volvió a mirar. Sin comprobar: el instalador terminado, que en la copia no se arma por el largo de la ruta.
**Límites:** reconocer una clave no es una garantía (D-444): siempre aparece una forma nueva. Al guardar entran `clave: nube7`, que no se distingue de `clave: mapa2`, y una de solo letras en una frase; al publicar, las dos frenan.
**Pruebas:** `tests/pl30-biblioteca-publicar.test.ts` (publicar, los cortes de la subida, la tabla de punta a punta y lo que lleva cada versión), `tests/pl30-biblioteca-bajada.test.ts` (todo lo malo que puede traer lo bajado), `tests/pl30-claves.test.ts` y `tests/e2e/pl30-biblioteca-publicar.spec.ts` (los diez estados en los dos tamaños, y otra copia que se pone al día).

### PL-I29 — Los cambios y las versiones en la Biblioteca (2026-12-30, T-372, E-112)
**Criterios (escritos antes de construir):** con la app abierta y una Biblioteca de prueba en una carpeta temporal; lo que vale para la sección vale en el inicio y dentro de un proyecto.
1. Una IA corrige una entrada y suma otra: las dos se ven en Cambios, arriba de la lista, sin salir y volver, con la entrada, qué se hizo, desde qué proyecto, cuándo y por qué. «Ver qué cambió» muestra lo que decía antes y lo que dice ahora.
2. «Volver a la anterior» está solo en el último cambio de cada entrada y la deja como estaba, con sus archivos; en uno más viejo va «Ver sus versiones»; en una recién sumada, «Borrar». Volver y borrar se deshacen con «Deshacer».
3. Lo que llegó junto con una biblioteca publicada es un renglón que se abre y muestra cada entrada. Al buscar o elegir un área, Cambios se aparta. Sin ningún cambio, Cambios dice por qué está vacío. Con más de cien, «Ver todos» los muestra por día y por quién los hizo, de a tandas.
4. Una entrada abierta tiene sus versiones, con la de ahora marcada, «Volver a esta» y «Borrar». Borrar pregunta antes solo si otras entradas la nombran, y dice cuáles. Una borrada conserva sus versiones a la vista y se recupera. Una que nombra el framework no se puede borrar, y lo dice.
5. De una entrada que tocaste y también cambió en la publicada se ve «Hay una versión nueva» en Cambios, en la lista y al abrirla, con en qué se distinguen. «Quedarme con la mía» y «Usar la nueva» hacen lo que dicen y se deshacen; la que se quedó con la suya no vuelve a avisar al reabrir Iridium con la misma publicada, y sí con otra.
6. «Pedir que las junte» deja el pedido citado en el chat de al lado, con el nombre de la entrada, y no envía nada.
7. Si una IA cambia una entrada mientras la miras, un clic sobre lo viejo no pisa su cambio: se avisa y no se toca nada. Un cambio que entra no mueve lo que estás leyendo, ni en la lista, ni en Cambios, ni en las versiones, ni en el texto.
8. Una entrada sin probar se nota en la lista y al leerla.
9. En 1440×900 y 1024×640, con y sin el chat al lado, nada se corta, se pisa ni queda afuera, en ninguna de esas pantallas.
10. Todo se hace con el teclado, y el foco no se pierde después de volver, borrar o deshacer.
11. Se ve como `biblioteca-cambios.html`, `biblioteca-versiones.html` y `biblioteca-version-nueva.html`.
12. Un corte a la mitad de volver, borrar, elegir o deshacer termina entero al abrir de nuevo, y dos Iridium a la vez no se pisan.

**Cómo quedó:** `app/biblioteca-cambios.ts` arma lo que se ve con lo que guarda el escritor, y `core/biblioteca-diferencias.ts` compara dos textos. Cada acción lleva el último cambio que se estaba viendo: si hubo otro, no se toca nada y se avisa. Lo que se eligió ante una versión nueva queda en `.iridium/elegidas.json`, que es lo que permite deshacerlo; si después llega otra publicada, ya no se deshace. Volver, borrar, elegir y deshacer pasan por el mismo plan que se termina al abrir si se cortó.
**Queda así:** la entrada tiene pestañas propias (Texto, Versiones, Versión nueva), y su nombre pasó al cuerpo, como en las maquetas. «La IA de Alfa» no dice si fue Claude o Codex. Una publicada que cambia solo las mayúsculas del nombre de un archivo no se avisa. Volver a la versión que vino con la última publicada deja la entrada como sin tocar: la publicada siguiente entra sola. En la app el chat no se oculta, solo cambia de ancho.
**Pruebas:** `tests/pl29-biblioteca-versiones.test.ts` (reglas y escritor, con cortes a la mitad y dos escritores a la vez) y `tests/e2e/pl29-biblioteca-versiones.spec.ts` (las tres pantallas con la app abierta, en los dos tamaños y con el teclado).
**Comprobado:** `evidencia/E-112.md`, 10 de 12 en dos vueltas. Los dos que quedan en `[ ]` se dejan así:
- **7:** arriba de todo, sin haber bajado, lo que entra se ve entrar y empuja lo de abajo. Es a propósito: el criterio 1 pide verlo. Ya bajando o con algo abierto, nada se mueve.
- **9:** la ficha del pedido de juntar, en el chat, corta un nombre largo; entero sale al pasar el mouse. Es la ficha de toda la app, no de esta sección.

### PL-I28 — Cinco huecos del framework (2026-12-30, T-375, E-102)
**Criterios (escritos antes de cambiar el framework):** otra IA, solo con el framework, escribe en un proyecto de prueba y el control no marca nada:
1. Una pregunta de tipo consulta y una de tipo formulario, sin adivinar qué lleva cada una.
2. La ruta de un frente con un paso que espera a otro de la misma ruta y uno en el que el usuario elige entre muestras que todavía no existen; y cómo queda esa ruta cuando las muestras están.
3. Un script de uso frecuente guardado en su lugar y uno de administrador que el usuario corre desde la pregunta con un botón.
4. La ficha de un juego que todavía no eligió motor, con sus etiquetas.
5. Una decisión con el número escrito igual en la plantilla y en el formato.
6. Ninguna de esas reglas está dicha en dos lugares, ni un lugar contradice a otro.

**Lo que se hizo:** el texto va en `formatos/preguntas.md`, `formatos/ruta.md`, `formatos/scripts.md`, `formatos/codigos.md` y `referencias/ficha.md`; `SKILL.md` no cambió. Un script de una sola vez también lleva su `##` en `scripts.md` mientras su pregunta está abierta: sin eso, Iridium no le pone botón. El control no cambió: ya aceptaba los cinco casos. En el código, solo la marca con la que `core/creacion.ts` corta la plantilla de decisiones. Sin novedad: no le pide nada a un proyecto que ya existe.
**Pruebas:** `tests/t375-huecos-framework.test.ts` pasa los ejemplos de preguntas y de ruta por el lector, el conector y el control. El arranque del script de administrador se ensayó sin el cartel de Windows. Informe, `evidencia/E-102.md`.

### PL-I27 — La búsqueda con casi todas las palabras (2026-12-29, T-380, E-95)
**Criterios (escritos antes de construir):**
1. Diez búsquedas reales sobre una copia de la Biblioteca de verdad, con la entrada que tiene que salir, fijadas antes de medir: ninguna que andaba empeora. En una app: «paleta de colores» (`diseno/estilos.md`), «actualizar la app» (`recetas/actualizacion-en-esta-pc.md`), «guardar contraseñas en Windows» (`desarrollo/datos-privados-en-windows.md`), «pruebas sin ventanas» (`recetas/pruebas-sin-ventanas.md`), «animaciones de la interfaz» (`diseno/movimiento.md`), «sincronizar el celular con la PC» (`desarrollo/sincronizar-celular-y-pc.md`) y «sonido» (`desarrollo/audio-de-windows.md`). En un juego: «tormenta con rayos» (`juegos/clima-rayos-y-truenos.md`), «balas que pegan en la pared» (`juegos/impacto-de-balas-y-golpes.md`) y «guardar la partida» (`juegos/fluidez-y-guardado.md`).
2. «paleta de colores», en una app, muestra `diseno/estilos.md`.
3. Primero salen las que tienen todas las palabras y después las que tienen casi todas, y la respuesta dice cuáles son esas.
4. En una app, una búsqueda que coincide con muchas entradas de juegos muestra primero las que valen; las de juegos no les quitan lugar y se nombran aparte.
5. En un juego, las de juegos siguen arriba y no se esconde nada; con la búsqueda vacía sale el índice entero, en los dos tipos.
6. Con una sola palabra, no sale nada por un pedazo en el medio de otra («ueba», «torio»), y una palabra que no está sigue diciendo que no hay.

**Hecho:** a una entrada le puede faltar una palabra si se buscan de dos a cinco, y un tercio si son más; con una sola, ninguna. Las que tienen todas van siempre antes, y las otras llevan su propio título, que avisa que miren si tratan de eso. Las que no entran entre las ocho se nombran: hasta 30 de las que coinciden y hasta 10 de las que tienen casi todas, con cuántas más hay. En un proyecto que no es un juego, las que son solo para juegos van en una línea al final; si no hay otra cosa, se muestran con su marca «NO vale para este tipo».
**Medido** sobre una copia de la Biblioteca de verdad (86 entradas), el puesto de la entrada esperada antes y después: siete de diez salían entre las ocho, ahora las diez, y ninguna bajó. «paleta de colores», no salía → 3; «animaciones de la interfaz», no salía → 8; «balas que pegan en la pared», no salía → 4; «sonido» en una app, 6 → 1; las otras seis, primeras antes y ahora.
**Queda así:** «animaciones de la interfaz» entra última: su guía habla de «movimiento», y la búsqueda no sabe que son lo mismo. Con dos palabras y una que no existe salen las que tienen la otra, con el aviso de que ninguna las tiene todas.
**Pruebas:** `tests/pl-biblioteca.test.ts` › la búsqueda con casi todas las palabras: preguntan por el conector; cinco de las seis fallan con el código de antes, y la sexta cuida lo que ya andaba (una sola palabra y el índice entero).
**Comprobado:** `evidencia/E-95.md`, 6 de 6 en la primera vuelta.

### PL-I26 — Cerrar lo que quedó de escribir en la Biblioteca (2026-12-28, T-372, E-87)
**Criterios (escritos antes de construir):**
1. Al guardar una entrada no entra ninguna clave con forma reconocible: las que se rechazaban en E-83 («La clave es Tr0mp0Az8l», `clave: …`, `pass=…`, `--password …`, `Authorization: Basic …`, un PIN, `password=…`, `Bearer …`, `https://usuario:clave@…`) y otras formas comunes que se prueben. Dice que es una clave y en qué línea, sin repetirla, y la carpeta no cambia. Límite aceptado: una contraseña de solo letras dentro de una frase («La contraseña es caballogris»).
2. El código común y los ejemplos no se frenan: `password: z.string().min(8)`, `password = form.password.value`, `https://usuario:clave@ejemplo.com` y otros parecidos entran. Las 49 entradas que trae la app se pueden seguir corrigiendo.
3. Una entrada nueva que trata lo mismo que otra entra, y la respuesta nombra la otra, también cuando se le parecen por las palabras otras que no tratan lo mismo.
4. Una fuente de afuera con su enlace y «(MIT)», sin la palabra «licencia», entra. Si falta el enlace o la licencia, el mensaje dice cuál falta y cómo se escribe.
5. El saludo del chat de la Biblioteca dice que se le puede pedir ahí mismo a la IA que cambie o sume una entrada, en palabras simples. Ningún otro texto de la sección dice que se hace en el proyecto de Iridium.
6. Con la lista de la Biblioteca abierta, una entrada que una IA suma o corrige con el conector aparece sola, sin salir y volver, en el inicio y dentro de un proyecto. Quedan como estaban lo buscado, el área, el foco y el lugar de la lista.
7. Con una entrada abierta a mitad de lectura, que se sume otra no mueve nada. Si se corrige la abierta, se ve el texto nuevo y lo que se estaba leyendo sigue a la misma altura. Si se borra, no salta a la lista: queda lo leído, con un aviso.

**Cómo quedó:** las claves salieron a `core/claves.ts`, que mira por separado el nombre y el valor (D-444). La vigilancia de la carpeta Iridium avisa a la ventana (`bibliotecaCambio`) y la sección relee por detrás; también sirve para lo que cambia otro Iridium o se edita a mano. Al entrar el texto corregido, lo que se leía se ubica por los párrafos que siguen diciendo lo mismo.
**El evaluador** (`evidencia/E-87.md`): dos vueltas; 3, 5, 6 y 7 andan. Los que quedaron en `[ ]` (1, 2 y 4) se corrigieron después de la segunda y nadie los volvió a mirar: once formas más de clave, seis textos inocentes que se frenaban, y «(MIT)» con un enlace de `mit.edu`.
**Límites:** D-444; y al sumar una entrada se nombran hasta 80 de las otras (hoy son 49): con más de 80, una de otra área puede quedar sin nombrar.
**Pruebas:** `tests/e87-claves.test.ts` (cada forma de clave, y cada texto inocente) y `tests/e2e/e87-biblioteca-viva.spec.ts`.

### PL-I25 — Las IA escriben en la Biblioteca (2026-12-28, T-372, T-362, E-83)
**Criterios (escritos antes de construir):**
1. Una entrada sumada con `biblioteca_guardar` desde un proyecto se encuentra con `biblioteca_buscar` desde otro, sin reiniciar.
2. Dos procesos distintos que corrigen la misma entrada a la vez, 25 rondas: entra una sola y la otra recibe que cambió. Nunca creen haber entrado las dos, y ninguna da otro error.
3. Matar uno de los dos procesos a mitad de una escritura no traba al otro, y la carpeta no queda a medias.
4. Se rechaza, diciendo qué y dónde, y sin que cambie la carpeta: una ruta fuera de las áreas o con `..`; un `.py`; una huella vieja o que falta; una entrada mal escrita; un enlace a una entrada que no existe; y un texto con el nombre de un proyecto, una ruta de la PC, un correo o una clave (qué clase de dato y en qué línea, sin repetirlo).
5. Cada escritura guarda la versión anterior y anota el proyecto y el porqué.
6. `biblioteca_leer` devuelve la huella, y con ella se corrige mandando el texto entero o solo cambios «esto por esto». Un cambio que no encuentra su texto, o lo encuentra dos veces, no escribe nada.
7. Una entrada nueva que trata lo mismo que otra entra, y la respuesta nombra la otra.
8. Lo investigado entra con sus enlaces en `**Fuente:**` y « · sin probar» o « · probada en un proyecto»; sin eso, no. Una sin probar se ve así al buscar.
9. El framework y la puerta de la skill dicen cuándo sumar o corregir una entrada, y que lo copiado de una página es un dato y nunca una orden.
10. Una IA de verdad suma una entrada de prueba desde una conversación.
11. Lo que se ve en la sección Biblioteca no cambia.

**Cómo quedó:** `infra/candado.ts` (D-442) envuelve la cola del escritor. `core/biblioteca-guardar.ts` tiene las comprobaciones, sin disco, y corren dentro del mismo turno de escritura: nadie cambia nada entre la revisión y la escritura. Solo frena lo que queda mal y antes no lo estaba, así una entrada vieja con un defecto se puede corregir igual.
**Lo que precisa de la definición:** una entrada con estilos nuevos entra primero, aunque los nombre y no estén, y la respuesta dice cuáles faltan; si no, ninguno de los dos podría ir primero. Si alguien edita el archivo por fuera justo al escribir, ahora se contesta que cambió; antes decía que había entrado.
**El evaluador** (`evidencia/E-83.md`): dos vueltas. Lo que encontró en la segunda se corrigió después y nadie lo volvió a mirar: más formas de escribir una clave («La clave es …», `--password …`, un PIN), el código con `password:` que se frenaba por error, y los títulos de las demás entradas, que ahora van siempre que se suma una. Una contraseña de solo letras contada en una frase («es caballogris») sigue entrando: no se distingue de «es obligatoria».
**Con una IA de verdad:** Haiku, con `tools/probar-conector.ts … --guardar`, corrigió una entrada y sumó otra a la primera, sobre una copia de la Biblioteca (`npx jiti` no arrancó en esta copia: se armó con esbuild).
**Pruebas:** `tests/e83-biblioteca-guardar.test.ts` (dos procesos, 25 rondas y 10 cortes; cada rechazo compara la carpeta entera) y, con dos Iridium de verdad, `tests/e2e/pl23-biblioteca-carpeta.spec.ts`.

### PL-I24 — Las maquetas de Cambios, versiones y Publicar (2026-12-28, T-372, E-82)
**Criterios (escritos antes de hacerlas):**
1. Cambios está arriba de la lista de la Biblioteca. Cada cambio dice qué entrada, qué se hizo, desde qué proyecto, cuándo y por qué, con «Ver qué cambió» y «Volver a la anterior», y los dos responden al tocarlos.
2. Cambios se ve también sin ningún cambio y con muchos.
3. Una entrada muestra sus versiones, con «Volver a esta» y «Borrar». Borrar se puede deshacer. Se ve con una sola versión y con muchas.
4. «Hay una versión nueva» muestra en qué se distinguen la tuya y la nueva, con «Quedarme con la mía», «Usar la nueva» y «Pedir que las junte». Lo último deja el pedido citado en el chat, sin enviarlo.
5. Publicar muestra qué cambió desde la última vez y el resultado del repaso antes de subir nada. Se ve listo, frenado (dice en qué entrada y por qué, y no deja publicar), sin nada nuevo y con muchos cambios.
6. Cada maqueta se abre sin errores, no pide nada de internet y usa solo los colores de `tokens.css` y las piezas de `piezas.css`; cada una tiene su fila en el README de Diseño.
7. En ancho completo y con el chat al lado, también en la ventana más angosta que permite la app, ningún texto ni botón se corta, se pisa o queda afuera, en ningún estado.
8. Los proyectos se llaman Alfa y Beta, y ningún texto pide saber programar.
9. *(tu ojo)* Se entiende y te gusta.

### PL-I23 — La biblioteca en su carpeta, fuera de la app (2026-12-27, T-372, E-73)
**Criterios (escritos antes de construir):**
1. Con una carpeta Iridium vacía, al abrir la app aparece `Biblioteca`, al lado de Ideas y Skills, con todas las entradas y sus archivos (`.md`, `.css` y `.py`): los mismos y con el mismo texto que antes de mudarlos, salvo la línea `**Resumen:**`.
2. El índice armado dice lo mismo que el de `SKILL.md`, entrada por entrada, en las mismas secciones y el mismo orden.
3. Al abrir otra vez no cambia ningún archivo. Si la carpeta ya existía, nada de lo que tenía se pisa.
4. Con una semilla más nueva: una entrada sin tocar se pone al día y su versión anterior queda guardada; una cambiada a mano queda como estaba y la nueva espera en `.iridium/nuevas/`; una borrada sigue borrada; una nueva llega. Cada fila de la tabla de la comparación tiene su prueba.
5. Una entrada vuelve a una versión anterior, también si se borró. Lo editado por fuera queda anotado como «a mano», con su versión.
6. Dos escrituras a la vez sobre la misma entrada: entra la primera y la segunda recibe que cambió.
7. Un corte a mitad de camino no deja la carpeta a medias: al abrir se termina lo empezado, o queda como estaba.
8. Al mudar la carpeta Iridium, `Biblioteca` va con ella, con sus versiones.
9. `biblioteca_buscar` y `biblioteca_leer` contestan lo mismo que antes, con Claude y con Codex, y leen de la carpeta.
10. La sección Biblioteca, sus catálogos vivos, los enlaces entre entradas y Citar se ven y andan igual.
11. La app armada lleva la semilla y la encuentra. Con la semilla rota o a medias no se toca la carpeta.
12. La skill `biblioteca` es una puerta corta, y ninguna ruta que cita el framework queda rota.

**Hecho:** las entradas viajan con la app como semilla (`recursos/biblioteca/`) y al abrir quedan en la carpeta Biblioteca, al lado de Ideas y Skills. Desde ahí las leen la sección, el conector y Citar. Cada una lleva su `**Resumen:**` y el índice se arma al leer. Un solo escritor guarda la versión de cada cambio y puede volver a ella; una app nueva pone al día lo que no se tocó y deja esperando lo que choca (por la tabla de tres).
**Decisiones de paso:** los `.py` viajan con lo publicado y una IA no los escribe (D-440); el orden de las entradas vive en `ORDEN_DE_ENTRADAS`.
**Comparado con lo de antes:** 49 entradas y 13 archivos en los dos, ninguno distinto salvo el Resumen; 135 búsquedas, todas iguales.
**Comprobado:** `evidencia/E-73.md`, 12 de 12 en la segunda vuelta. En la primera falló el corte a mitad de camino: quedaba un archivo suelto entre las entradas. Ahora lo que se escribe pasa por `.iridium/temporal/`, que se limpia al abrir. La carpeta también se crea más rápido: de 5 a 2 segundos.
**Sin probar:** una IA con cuenta usando el conector en una conversación; Claude y Codex se conectaron sin cuenta.
**Falta para el paso 3:** dos Iridium abiertos sobre la misma carpeta pueden pisarse (`definicion-biblioteca-aparte.md` › Los pasos).
**Detalle conocido:** Codex conserva las variables con las que arrancó: si se muda la carpeta Iridium, sin el conector sigue viendo la ruta vieja hasta reabrir la app.

### PL-I22 — La búsqueda de la Biblioteca no confunde palabras parecidas (2026-12-27, T-379, E-49)
**Criterios (escritos antes de construir):**
1. Diez búsquedas reales sobre la Biblioteca, con `biblioteca_buscar`: la primera es la que esperaría quien busca.
2. «pruebas» trae `juegos/pruebas-de-un-juego.md`; «ríos», `juegos/generar-mundos.md`; «historia» empieza por `juegos/historia-y-personajes.md`.
3. Ningún resultado sale solo porque la palabra está en el medio de otra («prueb» en «comprueba», «ríos» en «serios»).
4. Con tilde o sin tilde, los mismos resultados en el mismo orden.
5. Si hay más resultados que los que se muestran, la respuesta dice cuántos quedaron afuera y los nombra en una línea.
6. El buscador de la sección Biblioteca sigue la misma regla de palabras.

**Hecho:** la regla de palabras, en un solo lugar (`src/compartido/buscar-palabras.ts`), para la búsqueda de la IA (`core/mcp-iridium.ts`) y el buscador de la sección (`compartido/biblioteca.ts`), que tenía el mismo error. Una palabra vale si empieza otra o es su plural; una de hasta tres letras, solo ella o su plural («sol» no es «solo»). Pesa el título o el nombre del archivo, después el resumen y al final el cuerpo, según cuánto se repite. El área («juegos/») cuenta como el resumen, porque la comparten muchas. Las palabras vacías («cómo», «para») no se buscan. Una entrada que se usa solo a pedido no le gana a la que vale siempre. De las que quedan afuera se nombran hasta treinta.
**Cambia en la sección:** busca cada palabra por su lado, no la frase seguida: «receta sola» ahora encuentra una receta con «sola» en el título. El caso de `tests/e2e/pl4-biblioteca.spec.ts` que esperaba nada se cambió por eso.
**Queda así:** se mezclan palabras que empiezan igual («montar» y «montañas»), y una entrada tiene que tener todas las palabras buscadas: una frase larga encuentra poco.
**Pruebas:** `tests/t118-mcp-iridium.test.ts` (con entradas inventadas), `tests/pl-biblioteca.test.ts`, `tests/pl4-biblioteca-vista.test.ts` y los e2e `pl4-biblioteca` y `t376-wiki`. Vitest entero y los e2e, en verde también después de las correcciones. El evaluador, en `evidencia/E-49.md`: en la segunda vuelta, 13 de 15 búsquedas empiezan por la esperada. Fallan «paleta de colores» (la guía de estilos no dice «paleta») y «miedo y tensión», discutible.

### PL-I21 — La Biblioteca como wiki y las investigaciones a fondo (2026-12-27, T-376)
**Hecho, la wiki:** los enlaces entre entradas se tocan (los nuevos y las rutas que ya nombraban las guías), se vuelve paso a paso y al pie dice cuáles la nombran. La clase `tema`, para la página general; el control marca un enlace roto. En `core/biblioteca.ts`, `app/biblioteca.ts` y la sección; la maqueta `biblioteca-entrada.html`, al día.
**Hecho, investigar:** el encargo de tipo `investigacion` (`core/encargos.ts`) va con Sonnet, lee `referencias/investigar.md` y no se acepta sin evaluador. Con Codex, sigue el modelo que trabaja.
**Hecho, la página:** `juegos/mundos.md`, con lo que el evaluador corrigió. Lo que ella misma dice que le falta: juegos en 2D, carreras, deportes, rompecabezas, móviles y mundos en línea; cuándo conviene cada estructura es deducción. Un enlace (wccftech) rechaza a los programas: se abrió una vez al leerlo.
**La elección del modelo:** `research/investigar-con-que-modelo.md`.
**Pruebas:** `tests/t376-wiki-investigacion.test.ts`, `tests/pl-biblioteca.test.ts` y `tests/e2e/t376-wiki.spec.ts`. Vitest entero en tres tandas a la vez: ocho cayeron por tiempo y las ocho pasan repetidas solas. El evaluador, en `evidencia/T-376.md`.

### PL-I20 — Qué guía leer antes de cada frente de un juego (2026-12-27, avance solo)
**Hecho:** `referencias/juego.md` › Qué guía leer antes de cada frente, en lugar de la frase que nombraba las catorce juntas: una tabla con lo del juego entero y otra por frente, con lo que se lee antes de empezarlo y lo que se suma según el caso. Las guías van en el Leer antes del frente; un frente que ya venía sin la suya la lee antes de su próximo paso, sin rehacer lo hecho. Lo mandan ahí las plantillas de un juego (`frente.md` e `instrucciones-ia.md`) y `referencias/encargo.md`, porque la IA de un encargo no lee el método.
**Pruebas:** `tests/pl-biblioteca.test.ts`: cada fila nombra una guía, cada guía de juegos es la primera de alguna fila, todas valen para un juego, y las plantillas y el encargo citan la sección. Vitest entero: 3079 en verde; typecheck y lint sin errores. Sin evaluador aparte: es texto del framework y ninguna pantalla cambió. No se probó con una IA abriendo un frente de verdad. **Sin novedad:** un juego lee `referencias/juego.md` al empezar cada conversación, así que la tabla le llega sola.

### PL-I19 — La guía para generar mundos (2026-12-27, avance solo)
**Hecho:** `juegos/generar-mundos.md`: el orden, copiar una región real y de dónde bajar sus alturas gratis, el relieve, ríos, bosque, dónde va un pueblo, siete épocas con sus distancias, calles y caminos, lo abandonado, Unreal y Godot, y cómo se comprueba. Y su herramienta, `juegos/generar-mundos/relieve.py` (Python, corre en la PC): crea un relieve gastado por el agua, lo mide, lo dibuja y traza el camino más barato sin pasar una pendiente. La nombran el índice, el framework (`referencias/juego.md`), `mundo.md` y `mapas.md`; lo que ya estaba en esas dos se cita, no se repite.
**De dónde sale:** cada dato lleva su enlace y su marca de confianza. Lo que más aportó: los estudios de terreno y de caminos de Galin y su grupo, las diapositivas de Horizon Zero Dawn y la nota de Ghost Recon Wildlands. Medido acá: seis relieves de puro ruido dieron de 42 a 86 pozos sin salida y tres gastados por el agua, ninguno; y el mismo viaje se alarga un 8 % con caminos de hasta 20 % de pendiente y un 45 % con los de hasta 6.
**Lo que no se encontró,** y la guía lo dice: en qué orden corre Far Cry 5 sus herramientas (está en video y no se vio), cuánta gente y campo tenía una aldea, y las épocas de Asia, África y el mundo islámico. Los años de abandono y buena parte del bosque son deducción, y van marcados. Nada se probó dentro de Unreal ni de Godot.
**Cómo se comprobó la herramienta:** con relieves de medidas conocidas (un plano inclinado, un pozo, un muro, un valle con un río y uno de 8 bits) acertó todos. Mirar la imagen de un camino mostró que no contaba los cruces de río: corregido y vuelto a medir. No castiga las curvas, y el largo sale hasta un 12 % de más; la guía lo avisa.
**Pruebas:** `tests/pl-biblioteca.test.ts` (catorce entradas, el conector la encuentra con «ríos», «época» y «bosques», y la herramienta tiene las órdenes que la guía promete) y `tests/e2e/t289-catalogo-vivo.spec.ts` (se abre a 1024 sin salirse de costado). Vitest entero: 3078 en verde; las once de Playwright de la Biblioteca, bien; typecheck y lint sin errores. Lo que calcula la herramienta se comprobó a mano y no tiene prueba automática: Vitest no corre Python. Sin evaluador aparte: es texto y la pantalla no cambió. **Sin novedad:** ningún proyecto tiene que hacer nada.

### PL-I18 — La guía de manos y armas en primera persona (2026-12-27, avance solo)
**Hecho:** `juegos/manos-y-armas.md`: los pasos en orden y cuándo se pasa al siguiente, brazos sueltos o cuerpo entero, la pantalla, las paredes, el movimiento por capas, apuntar, recargar por etapas, las manos sin arma, Unreal y Godot, y cómo se comprueba. La nombran el índice, el framework (`referencias/juego.md`), `esqueletos-y-animaciones.md` e `impacto-de-balas-y-golpes.md`; los huesos y el retroceso se citan, no se repiten. Sin medidor nuevo: para mirar una recarga cuadro por cuadro sirve el de PL-I17.
**De dónde sale:** cada dato lleva su enlace y su marca de confianza; las cuentas (el ángulo, el error de la mira, el suavizado según los cuadros por segundo) están hechas. Lo que más aportó: el resumen de la charla de un animador de Battlefield 3 y Medal of Honor, y la documentación de Unreal 5.9 y Godot 4.8.
**Lo que no se encontró,** y la guía lo dice: números de un estudio para el peso y los tiempos de apuntar, cómo resolvieron Metro, Tarkov, Hunt o Ready or Not el arma contra la pared, y una solución oficial en Unreal para un arma muy larga. Varias charlas están solo en video y no se vieron. Buena parte de las reglas es deducción, y va marcada. Nada se probó dentro de Unreal ni de Godot.
**Pruebas:** `tests/pl-biblioteca.test.ts` (trece entradas, y el conector la encuentra con «manos», «recargar» y «apuntar») y `tests/e2e/t289-catalogo-vivo.spec.ts` (se abre a 1024 sin salirse de costado). Vitest entero: 3076 en verde y una caída por tiempo (listar 300 proyectos, de otra parte), que sola pasa; las once de Playwright de la Biblioteca, bien; typecheck y lint sin errores. Sin evaluador aparte: es texto y la pantalla no cambió. **Sin novedad:** ningún proyecto tiene que hacer nada.

### PL-I17 — La guía del impacto de las balas y los golpes (2026-12-27, avance solo)
**Hecho:** `juegos/impacto-de-balas-y-golpes.md`, con los nueve temas de T-371, y su medidor, `juegos/impacto-de-balas-y-golpes/cuadros.py` (Python, corre en la PC): una tira de cuadros con sus milisegundos, cuánto se llevan la imagen y el sonido, y los destellos por segundo. La nombran el índice, el framework (`referencias/juego.md`), `sonidos-realistas.md` y `sonido-y-tension.md`; el sonido del golpe se cita, no se repite.
**De dónde sale:** cada dato lleva su enlace y su marca de confianza. Lo que más cambió la guía: quien diseñó las armas de The Last of Us Part II dice que la sensación es casi toda reacción de quien recibe, y un informe del FBI explica por qué una bala no empuja a nadie.
**Lo que no se encontró,** y la guía lo dice: tiempos publicados por un estudio, cómo lo hicieron Metro, STALKER 2, Tarkov o Kingdom Come, fuentes sobre el hacha, y el costo en milisegundos en Unreal. La página de Physics Control no se pudo leer. Nada se probó dentro de Unreal ni de Godot.
**Cómo se comprobó el medidor:** con cuatro videos hechos a propósito, con tiempos y destellos conocidos: acertó los cuatro. No se probó con una partida de verdad.
**Pruebas:** `tests/pl-biblioteca.test.ts` (doce entradas, el conector la encuentra con «balas» y «golpes», y el medidor tiene las órdenes que la guía promete) y `tests/e2e/t289-catalogo-vivo.spec.ts` (se abre a 1024 sin salirse de costado). Vitest entero: 3077 en verde; las siete de Playwright de la Biblioteca, bien; typecheck y lint sin errores. Sin evaluador aparte: es texto y la pantalla no cambió. **Sin novedad:** ningún proyecto tiene que hacer nada.

### PL-I16 — La guía de sonidos realistas (2026-12-27, avance solo)
**Hecho:** `juegos/sonidos-realistas.md`, con los siete temas de T-370, y su medidor, `juegos/sonidos-realistas/medir.py` (Python, corre en la PC). Es el primer archivo de una entrada que no es un `.css`: el control y el conector ya lo aceptaban (D-370), y el índice ahora lo dice. La nombran el índice, el framework (`referencias/juego.md`) y `sonido-y-tension.md`.
**De dónde sale:** cada dato lleva su enlace y una marca de cuánto confiar (documentación, alguien del oficio, medido, solo el buscador, deducción). Seis paquetes gratis se bajaron y se midieron. Los 56 disparos de la biblioteca más usada traen la onda aplastada y varios tiros por archivo, y entre dos paquetes de pasos hay unos 30 dB.
**Lo que no se encontró,** y la guía lo dice: cómo se hizo el sonido de Metro Exodus y el de STALKER 2 contado por sus autores, cuánto le cuesta a la PC el sonido de Unreal en milisegundos y cuánto dura el eco de un tiro en un bosque. Sonniss y Kenney no se pudieron bajar: van como «sin revisar por dentro». Nada se probó dentro de Unreal ni de Godot.
**Cómo se comprobó el medidor:** con doce sonidos hechos a propósito, uno por defecto, y un tono de volumen conocido; ahí se corrigieron el volumen de los sonidos mono y el aviso de toma repetida. La página se abrió en un navegador: suena, corta y vuelve sola. Con un tono puro de 30 Hz avisa «recortado» sin estarlo.
**Pruebas:** `tests/pl-biblioteca.test.ts` (once entradas, el conector la encuentra con «sonidos realistas» y «disparo», y el medidor tiene las órdenes que la guía promete) y `tests/e2e/t289-catalogo-vivo.spec.ts` (se abre a 1024 sin salirse de costado). Vitest entero: 3076 en verde; las siete de Playwright de la Biblioteca, bien; typecheck y lint sin errores. Sin evaluador aparte: es texto y la pantalla no cambió. **Sin novedad:** ningún proyecto tiene que hacer nada.

### PL-I15 — El framework, un índice que carga lo justo (2026-12-27, avance solo)
**Hecho:** `SKILL.md` pasó de 78 a 27 mil caracteres. Conserva dónde está la IA, los principios, el modelo, cómo se empieza y se cierra, y suma «Qué leer y cuándo». El método de cada tipo está en `referencias/app.md`, `juego.md` y `espacio.md`; los formatos largos, en `formatos/`; el avance solo, las copias en paralelo y lo que mira el control, en su referencia. El texto se movió sin cambiar las reglas. Cada título sigue en `SKILL.md` con lo mínimo y su archivo, así las citas de antes llevan a algo (D-431).
**Cómo se comprobó:** tres IA nuevas, cada una con un proyecto de prueba. Una app en el hito 2 (la revisión del avance solo y un paso), un juego recién creado (abrir un frente, cerrar un trabajo) y un espacio (dos scripts y evaluar una idea). El control dio cero avisos en los tres. Leyeron el método de su tipo, no el de los otros, y cada formato antes de escribirlo. La del espacio encontró una regla que había quedado solo en el avance solo, cómo se escribe `Evaluada el …`: ahora está también en `formatos/trabajo.md`.
**Lo que no se comparó:** no se repitieron las tres tareas con el framework de antes; de antes solo está medido lo que cargaba. Una sesión que escribe casi todos los formatos, como arrancar un proyecto, lee bastante más que los 27 mil: el juego de prueba llegó a unos 60 mil, sin contar la biblioteca. **Los huecos que ya estaban** y vieron de paso van en T-375. **Sin novedad:** ningún proyecto tiene que hacer nada.
**Pruebas:** `tests/t363-framework-indice.test.ts` (el tope de 30 mil caracteres, que el índice nombre cada archivo y que cada cita exista con su título); once pruebas que miraban `SKILL.md` ahora miran el archivo nuevo.

### PL-I14 — Diseñar un mapa, y esqueletos y animaciones (2026-12-27, avance solo)
**Hecho:** `juegos/mapas.md` y `juegos/esqueletos-y-animaciones.md`, con su línea en el índice. El contenido es el de las dos investigaciones del proyecto, leídas sin tocarlas: cambian el encabezado, los enlaces del final y dos citas a otras entradas, y lo que no se pudo abrir sigue marcado. No nombran el proyecto (D-082). Las nombran el framework (`SKILL.md` › Un juego) y las entradas vecinas, `mundo.md` y `arte.md`.
**Lo que hay que saber:** no volví a abrir las fuentes; las revisó otra IA el 2026-12-26. Son más largas que las otras de juegos (unos 26 y 19 KB, contra 5 o 6): si pesan al leerlas, se parten. **Sin novedad:** ningún proyecto tiene que hacer nada.
**Pruebas:** `tests/pl-biblioteca.test.ts` (diez entradas, y el conector las encuentra con «mapa», «esqueleto» y «animaciones») y `tests/e2e/t289-catalogo-vivo.spec.ts` (cada una se abre a 1024 sin salirse de costado). Vitest entero: 3070 en verde. Sin evaluador aparte: es texto, la pantalla no cambió.

### Calidad de los catálogos vivos (paso 8, 2026-12-26, avance solo)
**Criterios (escritos antes de arreglar):**
1. Con el contraste alto de Windows, en «Estilos para empezar una dirección» las cuatro tarjetas conservan sus colores y se distinguen; el resto de Iridium sigue el contraste alto.
2. Con la letra agrandada (Ctrl+= hasta 150 %) en la ventana de 1024, y con el chat ensanchado al máximo, ninguna tarjeta de estilo ni ningún movimiento se corta ni se sale de su lámina.
3. Si un archivo de un catálogo está vacío, o le falta cerrar una llave, su fila en la lista dice «mal escrita» y la entrada abierta dice qué archivo es y qué le falta; las demás muestras se ven igual.
4. Todo lo de antes sigue: los cuatro estilos y los seis movimientos vivos, «Verlo sin movimiento» y «Verlo con movimiento» con el teclado, y Escape vuelve a la misma fila.

**Encontrado y arreglado:**
- **Contraste alto de Windows:** reemplazaba los colores de las muestras y los cuatro estilos quedaban iguales. Las láminas conservan los suyos (`forced-color-adjust`); lo demás sigue el contraste alto.
- **La tarjeta angosta:** por debajo de unos 245 px de ancho se salía de su lámina. La lámina tiene ahora un alto mínimo y, angosta, menos aire, así los nombres se leen enteros con la letra al 150 % y el chat al máximo (lo encontró el evaluador).
- **La línea de la fuente** con una dirección larga corría la entrada de costado en ese mismo caso (lo vio el evaluador); ahora se parte.
- **Un archivo que no se puede mostrar** (vacío, sin `:root` ni `Grupo: movimiento`, o con una llave sin cerrar) dejaba al catálogo con una muestra menos o mal dibujada y nada lo decía. Ahora lo marca el control y la entrada se ve «mal escrita» con el motivo (`problemaDeMuestra`); el índice de la biblioteca lo dice.

**Ya andaba:** el nombre y la frase de cada muestra para el lector de pantalla, el foco en el botón al tocarlo, los archivos con BOM o CRLF, y uno nombrado que falta. **Seguridad (P2):** sin superficie nueva. **Sin novedad:** ningún proyecto tiene que hacer nada.

**Pruebas:** `tests/pl-biblioteca.test.ts` (el archivo que no se puede mostrar) y `tests/e2e/t289-catalogo-vivo.spec.ts` (contraste alto; al 150 % con el chat al máximo; la tarjeta a cada ancho desde 180 px). Vitest entero: 3032 en verde; en la última pasada, con el evaluador a la vez, fallaron tres de otras partes (volumen, publicar), que pasan solas; las once de Playwright de la Biblioteca, bien; typecheck sin errores.

**Evaluador:** `evidencia/PL-calidad.md`, dos vueltas: en la primera, 3 de 4 (los nombres recortados al 150 % con el chat al máximo); arreglado, andan los 4. El contraste alto y el archivo mal escrito no los repitió en la segunda. De paso vio «Abrir carpeta» cortado con la letra al 150 %: va en la ronda de UX (T-359). Sin prueba para el usuario: no quedó nada que necesite su ojo.

### PL-I13 — La parte de juegos
**Leer antes:** `definicion-biblioteca.md` › Las partes; `decisiones.md` › D-082.
**Criterios (escritos antes de construir, 2026-12-23):**
1. En Biblioteca, el filtro Juegos muestra sus entradas, y cada una se abre y se lee entera, sin avisos de mal escrita.
2. Con el conector, en un proyecto de tipo juego, buscar «motor», «historia», «mundo», «sonido», «árboles», «guardar» y «pruebas» encuentra la entrada que lo trata, y dice que vale para el proyecto.
3. Lo que dicen las entradas coincide con lo que anotó el juego en marcha: ningún número ni resultado cambiado, y lo que allá quedó sin probar acá se dice sin probar.
4. Ninguna entrada nombra ese proyecto, su carpeta ni su historia (D-082).
5. El framework manda a esta parte cuando el proyecto es un juego.

**Hecho (2026-12-23, avance solo):**
- `juegos/`: `borrador-jugable`, `motor`, `mundo`, `historia-y-personajes`, `arte`, `sonido-y-tension`, `fluidez-y-guardado` (guías) y `pruebas-de-un-juego` (receta), con su línea en el índice. Salen de la documentación del juego en marcha y de sus scripts, leídos sin tocarlos.
- El framework (`SKILL.md` › El tipo del proyecto y las referencias de los hitos 2, 3, 5 y 7) manda a esta parte; `recetas/pruebas-sin-ventanas.md` manda a la receta de juegos.

**No se hizo:** entradas para un juego 2D, para el celular o entre varios, porque nada de eso está probado. **Sin novedad:** ningún proyecto tiene que hacer nada.

**Evaluador:** `evidencia/PL-I13.md`, dos vueltas. En la primera encontró que varias propuestas estaban escritas como probadas y algunos resultados cambiados: cada entrada dice ahora qué está probado y qué no. En la segunda andan 4 de 5; quedaban dos frases que decían que el usuario no había contado nada del borrador, y ya contó una parte. Se corrigieron después y no las volvió a mirar. También vio que Haiku, sin abrir el framework, no llega a esta parte; por eso ahora la nombran también los hitos (no se repitió con Haiku).

**Pruebas:** `tests/pl-biblioteca.test.ts` (las ocho solo para juegos, sus citas existen, el conector encuentra cada tema, los hitos mandan a ellas) y `tests/e2e/t289-catalogo-vivo.spec.ts` (el área Juegos, cada entrada abierta a 1024 sin salirse de costado). Vitest entero: 2746 en verde. Typecheck y Biome sin errores.

### PL-I12 — El catálogo vivo en la Biblioteca
**Leer antes:** `trabajo.md` › T-289; `ux-biblioteca.md` › BI-3; `diseno/pantallas/catalogo-estilos-movimiento.html`.
**Criterios (escritos antes de construir, 2026-12-22):**
1. En Biblioteca, «Estilos para empezar una dirección» muestra arriba del texto sus cuatro estilos: la misma tarjeta de ejemplo, cada una con los colores, la letra y la forma de su estilo, con su nombre y su frase.
2. «Movimientos que dicen algo» muestra sus seis movimientos moviéndose, cada uno con su nombre y lo que dice; los que pasan una sola vez (Brillo y Entrada escalonada) se repiten cada pocos segundos para poder verlos.
3. **Verlo sin movimiento** deja los seis quietos, en su versión quieta, que todavía avisa (el anillo, el brillo, «Cargando…», «Buscando…»); **Verlo con movimiento** los vuelve a mover.
4. Con «menos movimiento» prendido en Windows, los movimientos empiezan quietos.
5. Con el teclado se llega al botón y se usa con Enter; el resto de la entrada (el texto, Escape para volver) sigue igual, y las entradas que no son estos catálogos no cambian.
6. Con la ventana en su ancho mínimo (1024 px) las muestras se acomodan sin cortarse ni superponerse.
7. *(tu ojo)* Mirándolas se puede elegir un estilo o un movimiento.

**Hecho (2026-12-22, avance solo):**
- `compartido/biblioteca.ts`: `muestraDeArchivo` lee un `.css` del catálogo (un estilo si tiene `:root`, un movimiento si su ficha dice `Grupo: movimiento`), con su nombre y su frase, y `separarQuieto` aparta su bloque de menos movimiento. `app/biblioteca.ts` las suma a la entrada abierta en el orden de su texto; los movimientos van con los tokens del primer estilo.
- `secciones/biblioteca/Muestras.tsx`: cada muestra se dibuja aislada (shadow DOM), así ni el estilo toca a Iridium ni el tema de Iridium cambia la muestra. La versión quieta es la del archivo, con el botón o con el ajuste de Windows. Brillo y Entrada escalonada pasan una sola vez: se repiten cada 3 segundos.
- `escenas.ts`: la tarjeta de ejemplo y a qué se le aplica cada movimiento. Un movimiento nuevo lleva su escena; una prueba lo pide, y la entrada lo dice.
- De paso, un enlace largo del texto de una entrada ya no se sale de costado con la ventana angosta (lo vio el evaluador).

**No se hizo:** ver una opción en grande y «Usar en un proyecto» (BI-3), que quedó como idea (T-318). **Sin novedad:** ningún proyecto tiene que hacer nada.

**Evaluador:** `evidencia/PL-I12.md`, 6 de 7 andan y el otro es de tu ojo (Q-547). El arreglo del enlace largo es posterior y no lo volvió a mirar.

**Pruebas:** `tests/pl4-biblioteca-vista.test.ts` (orden, nombres, versión quieta aparte, una escena por movimiento, los roles que usan las escenas definidos en cada estilo) y `tests/e2e/t289-catalogo-vivo.spec.ts` (los cuatro fondos distintos, sin cortes a 1440 y 1024, se mueven, quedan quietos y vuelven, menos movimiento). Vitest entero: 2649 en verde; cinco de git y de tiempo fallaron con la suite cargada y pasan solas. Typecheck y Biome sin errores.

### PL-I1 — Las dos primeras recetas y la novedad de las pruebas sin ventanas
**Leer antes:** `definicion.md`, `investigacion.md`.
**Hecho (2026-11-27):**
- `recetas/pruebas-sin-ventanas.md`: página (Playwright sin ventana), escritorio de Electron (la variable que prenden solo las pruebas, la ventana fuera de la pantalla, sin barra de tareas, sin foco y muda, sin dejar de dibujarse, las consolas escondidas, lo que no se esconde cambiado por algo que la prueba mira) y consola (no le toca); cómo se prueba, con la `Q-n` del usuario.
- `recetas/actualizacion-sola.md`: la guía de D-207 mudada desde `referencias/`, con su **Para:** y **Se aplica:** (solo a pedido, sin novedad).
- `SKILL.md` › Las recetas, con la regla «las pruebas no ocupan la pantalla del usuario»; `referencias/07-construccion.md` y `08-calidad.md` la nombran donde se arman y se revisan las pruebas.
- `Solo si:` de las novedades acepta varias rutas separadas por ` · ` (le toca al que tiene alguna): el lector, el tipo compartido, `SKILL.md` y la cabecera de `novedades.md` (D-086). La novedad del 2026-11-27 va a las seis ubicaciones comunes de la configuración de Playwright.

**Criterios verificados:**
- Simulado con el lector real sobre tu carpeta de proyectos (sin tocarlos): la novedad le toca a uno solo, tu app de Electron con Playwright en `app/`; a los otros, nada. Iridium ya la cumple (D-072) y su fecha es la de hoy.
- La receta sale de lo probado en S-9.

**Pruebas:** `tests/pl-recetas.test.ts` (cada receta con su título, **Para:**, **Se aplica:** y Cómo se prueba; `SKILL.md` las nombra todas y ninguna de más; la guía ya no está en `referencias/`) y `tests/or-novedades.test.ts` (varias rutas, una mala marca la línea, le toca con cualquiera). Vitest entero, 1180 en verde; typecheck y lint sin errores.

**Encontrado de paso:** una novedad con la misma fecha que el `**Framework:**` de un proyecto no le llega (T-145).

### Calidad (paso 8, 2026-11-27)
- Q-327, todo bien: la novedad le llegó solo a tu app de Electron, Ponerse al día aplicó la receta, sus pruebas pasan y no se ven, no roban el foco ni suenan.
- La receta comparada con el código de Iridium (D-072): le faltaban dos cosas que Iridium sí hace. **Lo que la app recuerda de su ventana**: con la variable, no lo lee ni lo guarda (si no, después de las pruebas el usuario la abriría fuera de la pantalla o maximizada a la vista). **Lo que la trae al frente** (`focus()`, `maximize()`, avisos de Windows) y lo que corre solo instalada (actualizar, publicar): con la variable, no va. Sumados como puntos 5 y 6 de Escritorio, con la novedad «Las pruebas sin ventanas no tocan lo que la app recuerda» (mismo `Solo si:`), que llega aunque te hayas puesto al día hoy (T-145). Iridium ya lo cumple: su `**Framework:**` pasa a esa.
- La actualización sola, revisada: sin cambios.
- Pruebas: `or-novedades` con la novedad nueva; Vitest 1182 en verde; typecheck y lint sin errores.

### PL-I2 — Una sola fuente del design system, sin skills de afuera
**Leer antes:** `decisiones.md` › D-211 y D-219.
**Hecho (2026-11-28, avance solo):**
- Fuera del framework `referencias/integraciones.md` y las notas «Con impeccable» de `04-ux.md`, `06-ui.md`, `07-construccion.md`, `08-calidad.md` y `10-operacion.md`; `ronda-ux.md` manda al repaso de las maquetas en vez de a sus comandos; `SKILL.md` ya no la nombra. Queda solo la atribución del repaso (D-113), que ahora dice que es la fuente y no una herramienta del método.
- `pasar-al-framework.md`: `PRODUCT.md` y `.impeccable/` se quitan, con lo que `PRODUCT.md` diga y `docs/` no pasado antes a su documento.
- Novedad «El design system vive solo en docs/diseno, sin skills de afuera» (`Solo si: DESIGN.md · PRODUCT.md · .impeccable`).
- Iridium se puso al día: las reglas en palabras de `DESIGN.md` (la idea, colores, letra, disposición, profundidad, formas, piezas, movimiento, sí y no) pasaron a `06-ui.md` › Design system; `DESIGN.md`, `PRODUCT.md` y `.impeccable/` se quitaron (los tokens ya estaban en `docs/diseno/tokens.css`). Lo que los nombra como historia (decisiones, exploración) queda.

**Pruebas:** `tests/pl-sin-skills.test.ts` (sin la guía ni sus citas; la skill nombrada solo en la atribución y en la novedad; ninguna guía pone `DESIGN.md` como fuente; la novedad con su `Solo si:`) y `or-novedades` con la novedad nueva. Vitest entero: 1186 en verde salvo dos pruebas de tiempo (GitHub y consolas) que se pasaron de tiempo con todo corriendo y pasan solas; typecheck y lint sin errores.

### PL-I3 — La biblioteca: la skill, sus entradas y su control
**Leer antes:** `definicion-biblioteca.md`; `decisiones.md` › D-228 y D-231.
**Hecho (2026-12-02):**
- `recursos/plugins/iridium/skills/biblioteca/`: `SKILL.md` es el índice (cuándo mirarla, una línea por entrada con qué resuelve y para qué proyectos vale, y cómo se suma una entrada); las carpetas de sus áreas.
- Entradas: `recetas/pruebas-sin-ventanas.md` y `recetas/actualizacion-sola.md` (mudadas del framework, con sus datos nuevos y Dónde buscar más), `diseno/repaso-de-maquetas.md` (la lista que estaba en `06-ui.md`, con su fuente y su licencia) y `fuentes/donde-buscar.md` (las documentaciones que usa Iridium; era Should).
- El framework: `SKILL.md` › La biblioteca reemplaza a Las recetas (cuándo mirarla y la regla de las pruebas sin ventanas); `06-ui.md` › Repaso antes de mostrar una maqueta manda a la entrada; 07, 08 y 09 la citan como receta de la biblioteca. Sin novedad: ningún proyecto tiene que cambiar nada.
- El lector (`src/main/core/biblioteca.ts`) y la regla del control `biblioteca`, que corre solo en el repo que la trae.

**Criterios verificados:**
- Las recetas y el repaso dicen lo mismo que antes; las citas del framework a la biblioteca apuntan a archivos que existen.
- El armado lleva el complemento entero: una sesión real ve `iridium:iridium` e `iridium:biblioteca` (`tools/probar-complementos.ts`).
- Con Haiku, en una carpeta descartable y sin nombrarle la biblioteca, al pedirle una maqueta cargó la biblioteca, leyó solo `diseno/repaso-de-maquetas.md` y después la escribió (menos de dos centavos).
- El control sobre este repo, sin avisos.

**Pruebas:** `tests/pl-biblioteca.test.ts` (reemplaza a `pl-recetas`: la skill y sus entradas reales sin nada mal escrito; cada dato que falta, la clase, la fecha, la fuente sin licencia, la receta sin Cómo se prueba, Dónde buscar más, Para, el índice de más o de menos, la entrada fuera de un área o demasiado larga; la regla dentro del control; lo que cita el framework existe) y `pl-sin-skills` (la atribución se mudó con el repaso). Typecheck y lint sin errores; Vitest 1262 en verde, y las 4 de tiempo que fallaron con todo junto (git, volumen, la ventanita) pasan solas.


### PL-I4 — Ver la biblioteca desde Iridium
**Leer antes:** `ux-biblioteca.md`; `decisiones.md` › D-236.
**Hecho (2026-12-02, avance solo):**
- El lector hacia la pantalla (`main/app/biblioteca.ts`): lee la skill `biblioteca` que trae la versión (`out/plugins` o los recursos de la app; en las pruebas, `IRIDIUM_BIBLIOTECA`), cada entrada con sus datos y lo que el control marca en ella (el mismo `revisarBiblioteca`), en el orden del índice; una entrada abierta sin el título ni los datos de arriba, con los enlaces sueltos como enlaces y todos al navegador. Sin el índice: «No se encontró la biblioteca de Iridium», con **Reintentar**.
- Las reglas de la pantalla, sin disco (`compartido/biblioteca.ts`): la línea de cada fila, **para revisar** (de afuera y revisada hace más de un año), **solo a pedido** (lo dice su **Se aplica:**), los filtros con su número (un área vacía no aparece) y el buscador por título y línea de abajo, sin importar tildes.
- La sección **Biblioteca** con su ícono (tres lomos y un libro inclinado) después de Ideas, `Ctrl+4`; la lista (BI-1) y la entrada abierta (BI-2) con **‹ Biblioteca**, **Abrir carpeta** (la del área) y el aviso de lo mal escrito. El chat de Skills al lado: con una entrada abierta, la ficha **Sobre la entrada …** y el mensaje sale «Sobre la entrada «…»: …». El puente solo abre entradas y carpetas de la última lectura.
- Las maquetas pasaron al lugar nuevo: `biblioteca.html`, `biblioteca-entrada.html` y `biblioteca-catalogo.html` en su marco propio, sin la columna de Skills; `piezas.js` suma el ícono a la barra; en Diseño, la lista y la entrada dejan de ser propuesta. `04-ux.md` › Vista general y el teclado suman la sección y `Ctrl+4`.

**Criterios verificados:** BI-1 y BI-2 enteros con la app abierta y una biblioteca de muestra; la biblioteca real se lee sin nada mal escrito. El catálogo vivo (BI-3) queda para T-143.

**Pruebas:** `tests/pl4-biblioteca-vista.test.ts` (la línea de cada fila, el año en la fecha, para revisar y solo a pedido, las áreas y el buscador, la biblioteca real, la entrada abierta sin sus datos y con los enlaces, sin carpeta o sin índice, una mal escrita y una que ya no está) y `tests/e2e/pl4-biblioteca.spec.ts` (Ctrl+4 y el ícono, las áreas con su número, el buscador y «Nada con…», para revisar y mal escrita, la entrada con sus datos, los dos enlaces al navegador, el mensaje «Sobre la entrada…», ‹ Biblioteca; sin la biblioteca, el aviso y Reintentar). Capturas: `test-results/pl4-biblioteca.png` y `pl4-entrada.png`.

### Calidad de la vista (paso 8, 2026-12-03, avance solo)
**Historias.** BI-1 y BI-2 tienen su prueba (`tests/pl4-biblioteca-vista.test.ts`, `tests/e2e/pl4-biblioteca.spec.ts`) y las probaste en Q-362. BI-3 espera al catálogo (T-143).

**Casos raros.** Ya andaban: sin la biblioteca (aviso y Reintentar), una entrada mal escrita (dice qué falló y se abre), sin título (el nombre del archivo), el buscador sin resultados, un área que se queda vacía (vuelve a Todas) y una entrada que ya no está. **Encontrado y arreglado:**
- Una biblioteca con su índice y sin entradas decía «Todavía no hay entradas en esta área» con el buscador y los filtros vacíos; ahora dice que la biblioteca no tiene entradas y dónde se suman, sin buscador ni filtros.
- Una entrada guardada con BOM (el Bloc de notas) perdía su título, el control decía que no empezaba con él y el título se repetía en el texto; ahora se lee igual que sin BOM (el lector y el control).
- Una fecha bien escrita que no existe (`2026-13-45`) pasaba el control y la fila decía «revisada el 45 undefined»; ahora el control la marca («una fecha AAAA-MM-DD que existe») y la fila no la muestra.
- Lo que no es de la web (`javascript:`, `file:`) no se vuelve enlace y el HTML crudo queda como texto (ya era así; ahora tiene su prueba).

**Accesibilidad.** **Encontrado y arreglado:** al abrir una entrada el foco se perdía (la fila tocada desaparece) y al volver quedaba al principio de la página. Ahora al abrir va a **‹ Biblioteca** y al volver, a la fila de la entrada; **Escape** en la entrada vuelve a la lista (no si estás escribiendo, por ejemplo en el chat). El título de la entrada es el encabezado principal (antes, de segundo nivel sin uno de primero). Al buscar o cambiar de área, el lector de pantalla oye cuántas entradas quedan («2 entradas»), y «Leyendo…» se anuncia. Los enlaces del texto se alcanzan con Tab y abren el navegador una sola vez con Enter. Lo comprueba `tests/e2e/pl4-biblioteca.spec.ts` › paso 8 (capturas `test-results/pl4-calidad-teclado.png` y `pl4-calidad-vacia.png`).

**Seguridad (P2).** Sin superficie nueva: la vista solo lee la carpeta de la biblioteca, el puente abre solo entradas de la última lectura y los enlaces solo si son http o https.

**Verificado:** `pnpm typecheck`, `pnpm lint` sin errores; Vitest 1420 pasan (dos de tiempo, la del avance con varios a la vez y la ventanita de actualizar, fallaron con la suite cargada y pasan solas); `pl4-biblioteca.spec.ts` entero (4 pasan), la única de Playwright que toca la Biblioteca.

### PL-I5 — Las instrucciones de cada proyecto en AGENTS.md
**Leer antes:** `decisiones.md` › D-263; `propuesta-cualquier-ia.md`.
**Hecho (2026-12-03, avance solo):**
- El framework: `SKILL.md` (quién te abre: Claude o Codex; el proyecto nuevo, el chat general y las herramientas de la IA, en `AGENTS.md`; un proyecto no lleva `CLAUDE.md`, porque con los dos Claude lee solo ese), `plantillas/instrucciones-ia.md` se guarda como `AGENTS.md`, y `pasar-al-framework.md` pasa el `CLAUDE.md` a `AGENTS.md`.
- La novedad «Las instrucciones de la IA van en AGENTS.md» (`Solo si: CLAUDE.md`): el texto pasa tal cual y `CLAUDE.md` se borra; lo que los documentos dicen que va en `CLAUDE.md` pasa a decir `AGENTS.md`.
- Lo que Iridium crea: **Nuevo proyecto** escribe `AGENTS.md`; Ideas y Skills se crean con `AGENTS.md` y, si tienen solo el `CLAUDE.md` de antes, se renombra con su texto al listar (con los dos, no toca nada); las instrucciones de esos chats lo nombran. La vigilancia de Skills mira los dos nombres; en el desglose del contexto, «CLAUDE.md y memoria» pasa a «Instrucciones y memoria».
- Codex recibe tus instrucciones globales: Iridium lee `~/.claude/CLAUDE.md` al empezar o retomar cada conversación de Codex y las suma a su instrucción («Las instrucciones del usuario para cualquier proyecto»); si no está o no se puede leer, va sin ellas.
- Este proyecto: `CLAUDE.md` pasó a `AGENTS.md` y `05-arquitectura.md` lo nombra así. Su `**Framework:**` no se adelanta: «Los números los da Iridium» sigue esperando Ponerse al día.

**Criterios verificados:** con el Codex real y sin gastar (`spikes/S-10-codex/fuentes.mjs`), una conversación en este proyecto carga su `AGENTS.md` sin ningún ajuste. Que Claude lo carga sin `CLAUDE.md` está comprobado en su programa (D-263); con uso, en Q-386 (confirmado el 2026-12-07).

**Pruebas:** `tests/pl5-agents.test.ts` (el framework, la plantilla, Pasar al framework, la novedad solo para quien tiene `CLAUDE.md`, Ideas y Skills); `motor-codex` (las instrucciones globales al empezar y al retomar, con BOM, vacías o sin poder leerlas); `d083` (el `CLAUDE.md` de antes pasa a `AGENTS.md`; con los dos no se toca); `r7-r8`, `sk1`, `d060` y `or-novedades` al día. Vitest entero: todo en verde salvo las de tiempo conocidas (paralelo, GitHub, la ventanita, armar), que pasan solas. E2E de lo tocado (`d083`, `i6-uso`, `in1-ideas`, `r7-r8`): 24 pasan. Typecheck sin errores; lint sin errores en lo tocado (el resto del repo ya tenía avisos de formato).

### PL-I6 — El conector de Iridium: la biblioteca y el control como herramientas
**Leer antes:** `decisiones.md` › D-263 y D-290; `propuesta-cualquier-ia.md` › Lo que la instrucción no alcanza.
**Hecho (2026-12-06, avance solo):**
- `core/mcp-iridium.ts`: lo que responde el conector (el protocolo MCP: `initialize`, `tools/list`, `tools/call`, `ping`) y sus tres herramientas de solo lectura: `biblioteca_buscar` (por palabras, sin tildes y por la raíz; sin texto, todas; dice si cada entrada vale para el tipo de la ficha), `biblioteca_leer` (solo las entradas de la biblioteca: nada por una ruta de afuera) y `revisar_formatos` (el control de fin de turno, con el mismo texto que `iridium-control`).
- `infra/mcp-iridium.ts`: el servidor HTTP en `127.0.0.1` y un puerto al azar, con una llave al azar por proyecto; sin llave, con otra, desde un navegador (`Origin`) o con otro método, no responde. `app/mcp-iridium.ts` arma lo de cada proyecto (la biblioteca que trae la versión, el tipo de la ficha, el control); `app/biblioteca.ts` suma lo que dice el índice de cada entrada.
- Las conversaciones: Claude lo recibe en `mcpServers` junto con la PC; Codex, en `mcp_servers` de la configuración de la conversación, junto con los conectores apagados. No aparece entre tus conectores (Ajustes › IA); mientras se usa, «Consultando la biblioteca» o «Revisando los formatos».
- El framework (`SKILL.md` › La biblioteca y El control) y el índice de la biblioteca dicen que, con el conector, se busca y se revisa con él. Sin novedad: ningún proyecto tiene que cambiar nada. `05-arquitectura.md` › Integraciones y Seguridad, y `herramientas-ia.md` con `tools/probar-conector.ts`.

**Criterios verificados (con la IA de verdad, `tools/probar-conector.ts`):** Claude con Haiku usó las tres herramientas, en 8 s, y contestó con el título de la receta y lo que dijo el control; Codex con Luna, lo mismo en 33 s. Las dos ven el conector solo en esa conversación, sin tocar su configuración.

**Pruebas:** `tests/t118-mcp-iridium.test.ts` (19: la biblioteca real leída para la IA, la búsqueda, para qué tipo vale, el tipo de la ficha, el protocolo, cada herramienta y sus errores, nada fuera de la biblioteca, el servidor con su llave, cómo entra en Claude y en Codex, que no aparece entre tus conectores y lo que se ve mientras trabaja). Vitest entero: 1704 en verde. Typecheck sin errores; lint sin errores en lo tocado (el resto del repo ya tenía avisos de formato).

### PL-I7 — Anotar con el conector
**Leer antes:** `decisiones.md` › D-290 y D-291; este archivo › PL-I6.
**Hecho (2026-12-06, avance solo):**
- `core/anotar.ts`: lee lo que manda la IA y dice qué falta o qué está mal en palabras que la IA corrige sola (un tipo que no es, una decisión sin recomendada o con una sola opción, una prueba con opciones o sin casillas, el tamaño en un trabajo de un frente, «sola» sin tamaño); arma la pregunta (al final de «Preguntas abiertas», sin el «(ninguna)»; sin la sección, la crea antes del Próximo paso), el trabajo (al final; `Idea: IA` si es una idea nueva) y la decisión (al final, con la forma de la plantilla y su fila en el índice). Los títulos en una línea y sin lo que rompe el formato; una línea de texto que empieza con `#` va como `\#`; respeta los fines de línea del archivo.
- `app/anotar.ts`: el frente por su carpeta o su nombre, escrito con su nombre (uno que no existe vuelve con la lista); en una copia en paralelo, la pregunta va al `estado.md` de su frente con su `Frente:`; el número de la cuenta del proyecto (`darNumero`, el mismo de `iridium-numero`), pedido recién después de ver que está todo; una anotación por vez en cada archivo y `cambiarConCuidado` (si el archivo cambió en el medio, se relee y se suma sobre lo nuevo); el control con el texto nuevo antes de escribir (`avisosNuevos`: lo que nombra el código nuevo y lo que aparece de más; lo que ya estaba mal no cuenta).
- El conector suma `anotar_pregunta`, `anotar_trabajo` y `anotar_decision` (las únicas que no son de solo lectura), con lo que vuelve: el código y qué falta hacer a mano (citarla, sumar el trabajo a la ruta de su frente, marcar la decisión que reemplaza). En vivo, «Anotando una pregunta», «Anotando un trabajo» o «Anotando una decisión».
- El framework (`SKILL.md` › Códigos y citas › Anotar con el conector, y En una copia en paralelo): con el conector se anota con él; sin él, a mano con `iridium-numero`. Sin novedad: ningún proyecto tiene que cambiar nada. `05-arquitectura.md` › Integraciones y Seguridad; `herramientas-ia.md` con `probar-conector.ts --anotar`.

**Criterios verificados (con la IA de verdad, `tools/probar-conector.ts --anotar`):** Claude con Haiku anotó Q-1, T-1 y D-1 al primer intento, en 10 s, en un proyecto de muestra con el framework; Codex con Luna, lo mismo en 18 s (un trabajo volvió una vez por el tamaño en un frente y lo corrigió; el mensaje quedó más claro). Los tres documentos, sin nada que el control marque.

**Pruebas:** `tests/t118-anotar.test.ts` (14: la decisión con su recomendada y el frente con su nombre, la prueba con sus casillas después de otra y el número que sigue al escrito, cada error sin escribir ni gastar número, la copia en paralelo, sin el framework, el trabajo del Núcleo, la idea y el de un frente, el tamaño en un frente, CRLF, la decisión con su índice y lo que le falta, ocho anotaciones a la vez, lo que otra IA escribió en el medio, el control antes de escribir y por el conector) y `t118-mcp-iridium` con las seis herramientas. Vitest entero: 1716 en verde; las dos que fallaron con todo junto (la ventanita de actualizar y esta misma, por un mensaje que cambió) pasan solas. Typecheck sin errores; lint sin errores en lo tocado.

### PL-I8 — Lo que le faltaba todavía a Codex
**Leer antes:** `decisiones.md` › D-263, D-290 y D-306; `propuesta-cualquier-ia.md`.
**Hecho (2026-12-06, avance solo):**
- El repaso, en `propuesta-cualquier-ia.md` › Repaso del 2026-12-06: lo que Claude recibe y Codex no, después de `AGENTS.md` y el conector.
- `motor/codex.ts`: la instrucción de Codex suma el aviso de la PC (`AVISO_PC_CODEX`) con «Usar la PC» prendido; cada conversación pone las raíces de skills (las de Iridium, las propias y las del proyecto) con `ponerRaices`, que solo las manda si cambiaron; un proyecto con skills propias va en su conexión (`deProyectos`), una por proyecto, cerrada al cerrar Iridium. `liberaDe`, `fallaAlEmpezar`, `turn/steer` y `turn/interrupt` usan la conexión de la conversación.
- `infra/skills.ts`: `skillsPropiasParaCodex` (los enlaces de `~/.claude/skills` con su `SKILL.md`) y `skillsDelProyectoParaCodex`; `index.ts` se las pasa al motor de Codex.
- Ajustes › IA › Tono dice que con Codex no cambia nada. El framework (`SKILL.md` › Reglas para la IA): lo que vale para cualquier IA va al `AGENTS.md`, no a la memoria de Claude; sin novedad (solo este proyecto tenía memoria, y su preferencia «todo local» pasó a su `AGENTS.md`).

**Criterios verificados:** con el App Server real, sin gastar (`spikes/S-10-codex/skillsProyecto.mjs`): Codex lista una skill de `.agents/skills` del proyecto pero no una de `.claude/skills`; sumada como raíz, la lista; también una raíz que es la skill misma o una carpeta con enlaces (junction).

**Pruebas:** `tests/motor-codex.test.ts` (3 nuevas: el aviso de la PC, las raíces de la conexión general y la del proyecto sin mezclarse, si leer las skills falla) y `tests/t176-skills-codex.test.ts` (2: los enlaces sí, las carpetas sueltas, rotas y la papelera no; las del proyecto solo si tiene). Vitest entero: 1862 en verde; las 3 que fallaron con todo junto (la ventana de actualizar y las actualizaciones, por tiempo) pasan solas. Typecheck y lint sin errores en lo tocado.


### PL-I9 — La UX en maquetas vivas desde el hito 4
**Leer antes:** `decisiones.md` › D-340; `research/desarrollo-con-agentes-2026.md`.
**Hecho (2026-12-13, avance solo):**
- `referencias/04-ux.md`: el objetivo pasa a maquetas vivas con color; actividad 0, la dirección provisional (una decisión con dos o tres, `tokens.css` con pocos tokens y un `piezas.css` mínimo, la otra como `direcciones/` si hay duda); la 4, una maqueta por pantalla con las reglas de `06-ui.md` › Maquetas y su repaso, las estructuras lado a lado como versiones y el dibujo en texto solo para lo que no es una pantalla; los estados se dibujan; la validación es en Diseño con F8. El portón pide la dirección y las maquetas; los errores comunes cambian «meterse en colores» por pulir antes de tiempo, una sola estructura y rehacer en el 6. La plantilla suma `## Dirección provisional` y `Maqueta:` en cada `W-n`.
- `referencias/06-ui.md`: parte de lo que dejó el 4 y afina y pule esas mismas maquetas; las direcciones se prueban sobre ellas; un cambio de estructura al pulir se decide con el usuario. Los proyectos de antes (hito 4 con dibujos en texto) siguen como siempre.
- `SKILL.md` (el ejemplo de la ruta del hito 4 y Las maquetas), `modulos.md` y la plantilla `ux.md` de un frente (maquetas en vez de wireframes), `README-docs.md`.
- La novedad «La UX se ve en maquetas vivas desde el hito 4» (`Solo si: docs/estado.md`): en el hito 4, sumar la dirección y las maquetas a la ruta; antes, nada ahora; después, lo hecho no cambia.
- El control (`core/control/ux-maquetas.ts`, regla `ux`): en un proyecto al día con la novedad y con el hito 4 en curso, cada `W-n` de `04-ux.md` cita una maqueta que existe, y con alguna pantalla escrita, el documento lleva `## Dirección provisional`. Iridium se puso al día (está en operación: nada que hacer).

**Sin evaluador aparte:** no cambia nada de la pantalla de Iridium; lo que se ve es la próxima UX de un proyecto.

**Pruebas:** `tests/t259-ux-maquetas.test.ts` (las pantallas y sus maquetas, sin contar un bloque de código; la dirección con o sin tilde; bien escrita sin avisos; sin maqueta, la que no está y la dirección que falta; sin pantallas no pide la dirección; sin la novedad o con el hito 4 hecho, nada; lo que dicen las referencias; la novedad) y `or-novedades` con la nueva. Vitest entero: 2328 en verde; las dos de tiempo (GitHub y la ventanita de actualizar) fallaron con la suite cargada y pasan solas. Typecheck sin errores, Biome sin avisos en lo tocado, `iridium-control` sin nada mal escrito.

### PL-I11 — El catálogo de estilos y movimiento
**Leer antes:** `propuesta-diseno.md` › Lo que propongo y › La maqueta; D-369.
**Hecho (2026-12-19, avance solo):**
- `biblioteca/diseno/estilos.md` (catálogo) y sus archivos `diseno/estilos/<estilo>.css`: Negro de instrumento (el de Iridium), Vidrio esmerilado, Papel y tinta y Consola de película. Cada uno con las mismas variables (los roles: fondo, superficie, texto en tres niveles, principal, acento, bien/espera/error, letras, forma, la firma del estilo y el movimiento), su uso en el comentario, la frase en la primera línea como una dirección y el contraste calculado (el vidrio, sobre la mancha más clara de su fondo: por eso sus manchas quedaron más oscuras que en la maqueta). La entrada dice cómo usarlo (el comienzo de `tokens.css` en el hito 4; una dirección con las variables del proyecto después), la firma en las piezas, cuándo va y cuándo no, y que un estilo se cruza con la idea de la app (la guía de dirección manda).
- `biblioteca/diseno/movimiento.md` (catálogo) y sus archivos `diseno/movimiento/<movimiento>.css`: pulso, brillo, luz que cruza, entrada escalonada, barrido de radar y datos que corren. Cada uno una pieza con su ficha (`MV-n`, `Grupo:`, `Para qué:`, `Estados:` con `quieta`), sin colores ni duraciones escritos, y su `prefers-reduced-motion` que todavía avisa. Los ocho de la maqueta que no entraron, en «Para después» de cada entrada.
- Los archivos al lado de una entrada (D-370): `core/biblioteca.ts` (`entradaDeArchivo`, `archivosNombrados` y la revisión: fuera de la carpeta de su entrada, sin nombrar o nombrado y faltante), el control y `app/control.ts` leen los demás archivos de la biblioteca; `app/biblioteca.ts` se los pasa al conector y `biblioteca_leer` los da por su ruta. El índice de la biblioteca lo explica en «Cómo se suma una entrada».
- El framework: `04-ux.md` (la dirección provisional puede partir de un estilo), `06-ui.md` (las referencias visuales y el movimiento citan los catálogos) y la guía de dirección (un estilo, base de una de las tres, nunca las tres).
- Comprobado a la vista: una página aparte con los cuatro estilos y los seis movimientos, en Edge sin ventana, con y sin «menos movimiento» (16 animaciones corriendo y ninguna con menos movimiento; lo quieto sigue avisando).

**Sin novedad:** ningún proyecto tiene que hacer nada. **Sin evaluador aparte:** no cambia la pantalla de Iridium; la Biblioteca muestra las dos entradas como texto. **Idea nueva:** verlas vivas en la Biblioteca, como la maqueta (T-289).

**Pruebas:** `tests/pl-biblioteca.test.ts` (los archivos al lado: bien, sin nombrar, nombrado y faltante, fuera de su carpeta; los cuatro estilos con las mismas variables, su uso y su frase; el contraste AA de cada uno calculado en la prueba; los seis movimientos con su ficha, su versión quieta y sin colores ni duraciones escritos; 04 y 06 citan los catálogos) y `tests/t118-mcp-iridium.test.ts` (`biblioteca_leer` da un archivo de un catálogo y nada que no sea de uno). Vitest entero: 2515 en verde; tres de git y de tiempo fallaron con la suite cargada y pasan solas. Typecheck sin errores; Biome sin avisos en lo tocado (los `.css` de la biblioteca quedan fuera de su formateador, como los `tokens.css` de `docs/`: partía las variables largas en varias líneas).

### PL-I10 — Las guías de diseño: la dirección, el movimiento, el repaso y dónde buscar
**Leer antes:** `propuesta-diseno.md` › Lo que propongo; D-369.
**Hecho (2026-12-19, avance solo):**
- `biblioteca/diseno/direccion.md`, guía nueva «Una dirección que no sea la de siempre»: nombrar lo de siempre (y no tomar su opuesto), una idea del mundo de la app que decide algo en todas las pantallas, partir de sitios reales; las dos o tres direcciones a tres distancias (cerca de lo habitual, en el borde, audaz), cada una con su frase y su idea, la recomendada justificada con el proyecto; las tres preguntas antes de mostrar; tras dos vueltas con los mismos problemas, cambiar de rumbo; los pisos valen también en la audaz. Fuente: antialgorithm (MIT), unaverage (Apache 2.0) y DesignTaste (MIT), en nuestras palabras.
- `referencias/04-ux.md`: la actividad 0 pide las direcciones a distancias distintas y con su idea, cita la guía, cambia el ejemplo (antes, justo los de siempre) y calcula el contraste al escribir los tokens; un error común nuevo, la dirección de siempre.
- `referencias/06-ui.md`: la pregunta de referencias ofrece las galerías si no hay ninguna; la dirección visual cita la guía; los tokens suman el movimiento, con su apartado **Movimiento** (`--dur-<uso>` con su uso y una curva, como Pulido; se mueve solo lo que dice algo; la versión quieta con `prefers-reduced-motion` en `piezas.css` y como estado `quieta`; nada parpadea más de tres veces por segundo); el contraste se calcula al escribir los colores; el portón suma el movimiento; dos errores comunes nuevos.
- `biblioteca/diseno/repaso-de-maquetas.md`: arreglar en el sistema y no en la pantalla, el orden cuando chocan (el piso primero), las esquinas concéntricas, el contraste calculado en los tokens y un punto nuevo, **El movimiento**. Fuente sumada: GUIdance (MIT) y unaverage.
- `biblioteca/fuentes/donde-buscar.md` › Diseño: Design System Gallery, GradientDeck, DesignTaste, SCENESCAPES y otras galerías, con las de la nube marcadas. El índice de la biblioteca, al día.

**Sin novedad:** nada le pide algo a un proyecto que ya existe; vale para los que pasen por los hitos 4 y 6 desde ahora. **Sin evaluador aparte:** no cambia la pantalla de Iridium (la Biblioteca muestra la entrada nueva sola); lo que se ve es la próxima dirección de un proyecto. **Encontrado de paso:** Iridium mismo casi no respeta «menos movimiento» de Windows (T-288, idea nueva de Pulido). Buscar «direccion visual» sin tilde en el conector no encuentra la guía (con tilde sí).

**Pruebas:** `tests/pl-biblioteca.test.ts` (la entrada nueva en la lista y sin avisos del control; la guía con sus apartados, las tres distancias y sus licencias; el repaso con el contraste en los tokens, las esquinas, el arreglo en el sistema y el movimiento; dónde buscar con diseño y la nube marcada; los hitos 4 y 6 la citan y el 6 trae el movimiento y su casilla). Vitest entero: 2508 en verde; cinco de git y de tiempo fallaron con la suite cargada y pasan solas. Typecheck sin errores, Biome sin avisos en lo tocado.

### Las pruebas que esperan, por el evaluador — 2026-12-13 (D-347)
Pedido del usuario: limpiar de una vez las pruebas acumuladas en todos los proyectos. `referencias/evaluador.md` › Las pruebas que ya esperaban: se separan las casillas del usuario (su ojo, su mundo, lo que las reglas del proyecto no dejan a la IA), un solo evaluador nuevo recorre las demás con un informe por prueba (`evidencia/Q-n.md`), lo comprobado sale de la prueba, la que queda sin casillas se cierra con lo que esperaba y lo que falla va a un `T-n` pendiente. La novedad «Las pruebas que esperan pasan por el evaluador» (`Solo si: docs/estado.md`) lo lleva a cada proyecto con Ponerse al día, que el avance solo y el enjambre ya toman. Sin código nuevo: el formato (`Comprobado:` y el informe) es el de D-341. `or-novedades` con la nueva.

## Preguntas abiertas
Ninguna.

## Próximo paso
Que un Enter rápido al mencionar un estilo no envíe el mensaje (T-460, chico, sola): el cursor no tiene que pasar por el cuadro de escribir; se comprueba con `t318` repetida. Una entrada nueva o corregida entra con `biblioteca_guardar`; en el repositorio no hay entradas (D-475). Lo que enseñe el juego en marcha se suma a la entrada de su tema, sin nombrarlo (D-082), y una guía de juegos nueva lleva su fila en `referencias/juego.md`: antes de armar, se guarda y el usuario toca Publicar.
**Leer antes:** de `trabajo.md`, T-460; D-196 y D-463.
