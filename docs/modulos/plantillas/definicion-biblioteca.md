# Definición del módulo: Biblioteca

**Fecha:** 2026-12-02
**Estado:** aprobada en Q-350 (D-228).
**Base:** D-216 (Plantillas se reabre como Biblioteca), D-219 (sin skills de afuera), D-113 (lo de afuera, en nuestras palabras y con su fuente), D-213 (los tipos de proyecto), tu nota de T-149 y la definición de las recetas (`definicion.md`, que sigue valiendo para ellas).

## Objetivo del módulo
Que la IA de cualquier proyecto tenga a mano lo que Iridium sabe de diseño y desarrollo, como una enciclopedia propia que crece: recetas probadas, guías para hacer bien una pantalla, catálogos de estilos y movimiento para mostrarte y elegir, y dónde buscar cuando falta algo. Que se lea **por partes**, solo lo que pide el trabajo del momento, para que crecer no encarezca cada chat, y que diga para qué tipo de proyecto vale cada cosa.

## Criterios de éxito
- La IA encuentra sola lo que le sirve: al diseñar, al armar las pruebas o al construir algo que ya está resuelto, mira el índice y lee solo esa entrada.
- Sumar una entrada no toca las demás ni los documentos de los hitos; solo su línea en el índice.
- Un chat que no diseña ni construye no paga la biblioteca: el índice es corto y lo demás no se lee.
- Cada entrada dice de dónde sale (probada en Iridium, con su `D-n`, o de afuera, con su enlace y su licencia) y cuándo se revisó por última vez.
- El control y una prueba marcan una entrada sin sus datos y un índice que nombra de más o de menos (D-086).
- Las dos recetas y el repaso de las maquetas siguen funcionando igual después de mudarse.

## Dónde vive (Q-349)
> Desde PL-I23 (T-372) las entradas viven en la carpeta Biblioteca y la skill es solo la puerta: `definicion-biblioteca-aparte.md`.

Una **skill propia, `biblioteca`, en el mismo complemento de Iridium** que el framework (`recursos/plugins/iridium/skills/biblioteca/`). Su `SKILL.md` es el índice; las entradas, archivos aparte en carpetas por área. Viaja con Iridium como el framework (el armado copia el complemento entero) y la usa cualquier conversación de Iridium, no solo las de un proyecto con framework.

Por qué una skill aparte y no una carpeta adentro del framework: Claude tiene siempre a la vista solo la descripción de cada skill (unas líneas) y carga lo demás cuando le sirve. Así la biblioteca puede crecer a cientos de entradas sin pesar, se usa también en una carpeta simple o en el chat de Skills, y el framework queda en el método y los formatos. Es la «sub-skill» de tu nota.

La alternativa es una carpeta `biblioteca/` dentro del framework, con su índice: más simple (una sola skill), pero el framework se agranda, y fuera de un proyecto con framework no se ve.

### Qué es una skill, y cómo se ve desde Iridium (tu duda de Q-349)
Una skill **es una carpeta común** con un archivo índice (`SKILL.md`) cuyas primeras líneas dicen para qué sirve. La de la biblioteca vive dentro de Iridium mismo (en su repositorio y en la app instalada, junto al framework): es lo que planteaste, «una carpeta en Iridium a la que una skill le da la ruta», pero en un solo lugar, porque la skill *es* esa carpeta. Lo que la vuelve skill es solo el índice: Claude ve sus primeras líneas y sabe que existe y dónde mirar.

Por eso todo lo que guarde, también el CSS y las maquetas de ejemplo de los catálogos, son archivos que Iridium puede leer y mostrar como cualquier otro:
- **Hoy ya:** Ajustes › Capacidades cuenta sus skills entre las de Iridium; la sección Skills no la lista, porque muestra solo las de la cuenta (corregido en PL-I3: antes decía que se veía ahí). Verla y leerla es el paso siguiente.
- **Con «Ver la biblioteca desde Iridium»:** una entrada propia en Skills (o en Diseño) que lista las entradas por área, busca y abre las maquetas vivas de un catálogo, como hoy Diseño muestra las de un proyecto, para elegir un estilo mirándolo.

Separar la carpeta de la skill (la carpeta en otro lado de Iridium y una skill chica que solo da su ruta) se puede, pero son dos lugares en vez de uno y la ruta cambia entre la versión de desarrollo y la instalada, así que Iridium tendría que pasársela a cada sesión.

## Las partes
| Área | Qué tiene | Ejemplos |
|---|---|---|
| Recetas | soluciones probadas en Iridium que se aplican tal cual | las pruebas sin ventanas, la actualización sola |
| Diseño | guías para hacer bien una pantalla y catálogos para elegir con el usuario | el repaso de las maquetas (D-113); los estilos (glassmorphism, One UI…) y el movimiento y las microinteracciones (T-143) |
| Desarrollo | patrones de código y de arquitectura que ya sirvieron | cómo separar la lógica de la interfaz, cómo guardar datos locales |
| Juegos | lo propio de un juego (historia, arte, mundo, motor) | el borrador jugable, elegir el motor, el jugador automático (PL-I13, D-399) |
| Dónde buscar | las fuentes buenas de cada tema para cuando falta algo o hay un error | la documentación oficial de Electron, de Playwright, guías de accesibilidad |

## El índice (`SKILL.md` de la biblioteca)
- Arriba, en dos frases, cuándo mirarla: antes de diseñar una pantalla o una maqueta, antes de armar las pruebas, y antes de resolver algo que suena a problema común (actualizar, guardar, empaquetar).
- Una sección por área y una línea por entrada: el archivo, en una frase qué resuelve, y para qué tipos vale. La IA elige por esa línea y lee solo esa entrada.
- Nada de contenido en el índice: si una línea pide más de una frase, es una entrada.

## La forma de una entrada
Un archivo `.md` por tema, en la carpeta de su área (`recetas/`, `diseno/`, `desarrollo/`, `juegos/`, `fuentes/`). Arriba, siempre:

```markdown
# Las pruebas no ocupan la pantalla del usuario

**Clase:** receta
**Para:** app, herramienta · escritorio (Electron), página
**Se aplica:** al armar las pruebas de un proyecto y al retomar uno que ya las tiene.
**Fuente:** propia, probada en Iridium (D-072, S-9)
**Revisada:** 2026-11-27
```

- **Clase:** `receta` (se aplica tal cual y tiene **Cómo se prueba**), `guía` (cómo hacer bien algo, con su lista para repasar), `catálogo` (opciones para mostrarte y elegir, con su maqueta) o `fuentes` (dónde buscar).
- **Para:** los tipos de proyecto (`app`, `herramienta`, `juego`; D-213) y, después de ` · `, cómo corre (`escritorio`, `página`, `consola`, la marca de `scripts.md`). `todos` si vale para cualquiera.
- **Se aplica:** cuándo la lee la IA; si es solo a pedido, lo dice.
- **Fuente:** `propia` con la `D-n` o el spike que la probó, o el enlace, el autor y la licencia de lo de afuera (en nuestras palabras, nunca copiado sin mirar la licencia, D-113).
- **Revisada:** la fecha en que se comprobó que sigue valiendo.
- Al final, **Dónde buscar más:** uno a tres enlaces para cuando la entrada no alcanza o algo falla.
- Cada entrada, de una a unas trescientas líneas; si crece más, se parte en dos con su línea en el índice.

## Cómo se mantiene al día
- Lo que se resuelve trabajando y le sirve a otros proyectos entra como entrada nueva (una receta, un patrón), en el mismo cambio que lo resolvió o como `T-n` del frente Biblioteca.
- Una entrada de afuera con **Revisada:** de hace más de un año se revisa: la revisión del avance solo la anota como paso del frente (la toma como cualquier otro).
- Una entrada que le pide algo a los proyectos que ya existen lleva su novedad del framework, como las recetas hoy.

## Lo que cambia en el framework
- `SKILL.md` (el del framework) cambia «Las recetas» por «La biblioteca»: cuándo mirar su índice; ya no lista las recetas.
- `referencias/06-ui.md` deja el repaso de las maquetas en la biblioteca y lo nombra donde se usa.
- Las novedades viejas que citan `recetas/…` siguen como están (son historia); las nuevas citan la biblioteca.

## Funcionalidades
### Must (MVP del módulo)
- La skill `biblioteca` con su índice y las carpetas de sus áreas.
- La forma de una entrada, con su control y su prueba (los datos de arriba, el índice que nombra todas y ninguna de más; D-086).
- Las dos recetas mudadas a la forma nueva y el repaso de las maquetas como primera guía de Diseño.
- `SKILL.md` del framework y `06-ui.md` apuntando a la biblioteca.

### Should
- Una primera entrada de **Dónde buscar**, con las fuentes que ya usa Iridium (Electron, Playwright, accesibilidad).
- Que la revisión del avance solo anote las entradas para revisar.
- Ver la biblioteca desde Iridium (Skills › Biblioteca): leerla por áreas, buscar y abrir vivas las maquetas de los catálogos, para elegir un estilo mirándolo (Q-350, D-228). Va después de mudar lo que hay y antes del catálogo de estilos (T-143).

### Could
- Entradas de **Desarrollo** con lo que Iridium ya resolvió (la sincronía de dos PC, el instalador).

### Won't (por ahora)
- El catálogo de estilos y de movimiento — es su propio paso (T-143, grande).
- Que la IA la consulte con herramientas propias de Iridium (un buscador) — es T-118, cuando la biblioteca sea grande.
- La parte de juegos — cuando haya un juego de verdad (hecha el 2026-12-23, D-399).
- Skills de diseño de afuera — no van (D-219).

## Fuera de alcance
- Qué hitos recorre cada tipo de proyecto: es del frente Tipos de proyecto.
- El design system de cada proyecto (`docs/diseno/`, D-211): la biblioteca enseña a hacerlo, no lo guarda.

## Impacto en el perfil
Ninguno: son textos para la IA que viajan con Iridium, sin datos ni nada expuesto. Sigue P2. Lo de afuera entra en nuestras palabras, con su fuente y su licencia.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Biblioteca | lo que Iridium sabe de diseño y desarrollo, para la IA: recetas, guías, catálogos y fuentes, leídos por partes desde un índice. |
| Entrada | un tema de la biblioteca, en su archivo, con su clase, para qué tipos vale, su fuente y cuándo se revisó. |

## Preguntas abiertas para investigar
- Si la descripción de la skill `biblioteca` alcanza para que Claude la cargue sola al diseñar, o si conviene que el framework la nombre siempre (se prueba en la construcción con una sesión real y un modelo barato). **Respondida en PL-I3 (D-231):** alcanza; Haiku, al pedirle una maqueta, la cargó solo y leyó solo el repaso. El framework igual la nombra donde se usa.
