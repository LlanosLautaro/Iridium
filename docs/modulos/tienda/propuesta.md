# Propuesta del módulo: Tienda

**Fecha:** 2026-12-05
**Tipo:** sección (y un repo público aparte, el de la tienda)

> Paso 1 del frente (equivale a los hitos 0 y 1). Abierto con T-182 en la pasada por las ideas (D-272). Lo que tenés que elegir va en Q-409.

## Qué problema resuelve
Hoy una app hecha con Iridium llega a otra persona de una sola forma: el proyecto la publica en GitHub con la receta de la biblioteca (`recetas/actualizacion-sola.md`: el instalador como versión de un repo, que se actualiza sola) y se le pasa el enlace. Funciona, pero cada app queda en su rincón: quien la recibe no tiene dónde ver qué más hay, cada enlace se pasa a mano y no hay una ficha que diga qué es la app, cómo se ve y qué versión es.

La idea del usuario (T-182): un repo común, la **tienda de Iridium**, donde publican todos los proyectos que quieren salir en público, y una sección para ver esas apps e instalarlas.

## Por qué ahora
- **Lo de abajo ya está probado.** Iridium se publica, se instala y se actualiza solo en otra PC (Compartir, D-171); la receta sirve igual para cualquier app de Electron. La tienda es el escaparate encima de eso, no un mecanismo nuevo de instalación.
- **Iridium ya se comparte** (D-132) y la demo (T-82) está pensada para quien lo abre por primera vez: una tienda le muestra a esa persona qué se hizo con Iridium.
- **El riesgo de privacidad crece con cada proyecto.** Si un proyecto publica a mano, sin un repaso, puede salir una ruta de la PC, un nombre de otro proyecto (D-082) o una clave. Conviene que publicar tenga un camino con control antes de que haya varias apps afuera.

## Cómo encaja en el producto
Iridium es la plataforma donde el usuario dirige sus proyectos (`02-definicion.md`); hasta ahora termina cuando la app queda en uso. La tienda es el paso siguiente del hito 9 (Lanzamiento) de cada proyecto: **llegar a otros**. Se apoya en:
- **Compartir:** el instalador, la versión que crece y la publicación en GitHub (D-085, D-171, D-198).
- **La ficha** (`.proyecto.json`): el nombre, la descripción y el ícono ya están; la tienda los reusa.
- **Diseño:** las capturas de las pantallas (T-170 las saca de la app de verdad) sirven para la ficha de la tienda.
- **Plugins:** si se publican plugins, la tienda es de dónde se bajan; los de afuera ya esperan tu «Prender» (D-262).

## Las cuatro cosas para elegir

### 1. Qué se publica
| | Qué es | A favor | En contra |
|---|---|---|---|
| **A) La app armada** (recomendada) | El instalador de cada app, con su ficha: nombre, descripción, ícono, capturas, versión y qué cambió | Es lo que quiere quien la usa; no sale el código ni la historia de git; la receta ya existe | Solo apps que se instalan (escritorio); una página o un bot necesitan otra forma |
| **B) También el proyecto** | Además, el código y `docs/`, para que alguien lo abra en su Iridium y lo siga | Otro puede aprender o seguir el proyecto con su IA | Es lo más riesgoso: el código, los documentos y **toda la historia de git** pueden tener datos privados (lo que pasó con Iridium, D-082 y D-084: hubo que empezar el repo de nuevo) |
| **C) También plugins** | Los plugins de Iridium (`.iridium/plugins/`) como algo para sumar | Comparte lo que mejora a Iridium mismo | Instalar un plugin de otro es correr su código adentro de Iridium; necesita revisión y el permiso ya existente (D-262) |

Recomiendo **A para empezar**, con las páginas (un `.html` publicado) como un caso fácil de sumar después; B y C, si hacen falta, como pasos aparte.

### 2. Dónde vive
| | Cómo | A favor | En contra |
|---|---|---|---|
| **A) Un repo público de la tienda que solo es el catálogo** (recomendada) | El repo `iridium-tienda` tiene una ficha por app (un archivo con los datos y las capturas) que apunta a las versiones publicadas en el repo de cada app | Pesa poco; cada app se actualiza desde su repo, como hoy; sacar una app es borrar su ficha | Cada app necesita su repo de versiones público (la receta ya lo propone: «un repositorio público solo para las versiones») |
| **B) Todo en el repo de la tienda** | Los instaladores también se suben ahí, como versiones de ese repo | Un solo lugar que cuidar | Mezcla las versiones de todas las apps en un repo; las actualizaciones de cada app tienen que filtrar las suyas; crece rápido |
| **C) Adentro del repo de Iridium** | El catálogo como una carpeta del repo de Iridium | Nada nuevo que crear | Cada app publicada es un commit en Iridium; mezcla el producto con lo que hacen quienes lo usan (lo contrario de D-082) |

En las tres, una página de GitHub (GitHub Pages) puede mostrar el catálogo a quien no tiene Iridium; no hace falta para empezar.

### 3. Quién sube
| | Cómo | A favor | En contra |
|---|---|---|---|
| **A) Solo vos** (recomendada para empezar) | Desde la sección de cada proyecto, **Publicar en la tienda**; sube con tu sesión de GitHub | Simple; nadie más puede subir algo malo | Las otras personas que usan Iridium no publican |
| **B) Vos y quien use Iridium, con tu visto bueno** | Otro publica desde su Iridium y queda como una propuesta (un *pull request*) que aprobás vos | La tienda crece con lo que hacen otros | Revisar apps ajenas es trabajo; instalar apps de otros sube el nivel de protección (abajo) |
| **C) Cualquiera, sin revisión** | — | — | No la recomiendo: cualquiera podría poner un instalador malicioso con tu tienda como respaldo |

### 4. Cómo se cuida que no salga nada privado
Esto no es una opción sino lo que propongo para cualquiera de las anteriores:
1. **Nada se sube solo.** Publicar en la tienda es siempre tu botón, como `pnpm publicar` hoy.
2. **Ves exactamente qué sale** antes de subir: la ficha, las capturas y el instalador, en una vista previa.
3. **Un repaso automático** de todo lo que sale, que frena la publicación si encuentra: rutas de la PC (`C:\Users\…`, la carpeta de proyectos), tu correo o tu usuario, los nombres de tus otros proyectos (D-082), claves y archivos sensibles (`.env`, credenciales), y adentro del instalador lo mismo (lo que se arma puede traer rutas escritas). Dice qué encontró y dónde.
4. **Las capturas, con datos de muestra** (Alfa, Beta…), nunca con tus proyectos o tus datos reales.
5. **Sin claves en nada publicado:** se sube con la sesión de GitHub de git, como la receta (`recetas/actualizacion-sola.md` › Publicar).
6. **Lo publicado se puede sacar** (borrar la ficha y sus versiones), sabiendo que lo que alguien ya bajó no vuelve.

## El nivel de protección
El proyecto es P2. Publicar tus propias apps no lo cambia (ya publicás Iridium, D-132). Lo que lo **sube** es que Iridium instale apps o plugins **de otras personas** (3.B o 1.C): es correr código de terceros, y pide al menos un permiso explícito por app, mostrar de quién es y avisar que no está firmada. Se decide en la definición, según lo que elijas.

## Por qué es un módulo y no una funcionalidad
- [x] Dominio propio que requiere investigación (cómo publican y listan otras tiendas pequeñas: winget, Scoop, los catálogos en GitHub; la firma de los instaladores)
- [x] Flujos de UX propios (publicar con vista previa, la tienda para mirar e instalar)
- [x] Ritmo de avance propio (no frena a ningún otro frente)
- [x] Se activa, instala o distribuye por separado (el repo de la tienda vive afuera)

## Alternativas
- **No hacer tienda:** cada app sigue con su repo de versiones y se pasa el enlace (la receta ya lo permite). Cero trabajo, pero ninguna vitrina y ningún repaso de privacidad.
- **winget o Microsoft Store:** listan apps para todo Windows, pero piden firma de código (paga), revisión de terceros y un formato propio; mucho para apps personales.
- **Solo una página de GitHub con enlaces**, sin sección en Iridium: rápida, pero no instala desde Iridium ni hace el repaso al publicar.

## Lo mínimo (si elegís lo recomendado)
1. **Publicar en la tienda** desde un proyecto que ya publica su app con la receta: arma la ficha (de `.proyecto.json` y las capturas de Diseño), muestra la vista previa con el repaso de privacidad y, con tu ok, sube la ficha al repo de la tienda.
2. **La tienda**, una sección de Iridium que lista las apps del catálogo con su ficha y capturas, y **Instalar**, que baja el instalador de su repo y lo corre; desde ahí la app se actualiza sola como cualquiera de la receta.
3. El repo `iridium-tienda`, público, creado una vez (lo creás vos o lo creo yo con tu sesión de GitHub, en la definición).

## Riesgos
- **Instaladores sin firma:** Windows avisa la primera vez que se instala cada app («Windows protegió su PC»). Para tus apps es una molestia; para apps de otros, el aviso tiene sentido.
- **Algo privado que se escapa del repaso:** el repaso busca lo conocido; por eso la vista previa y tu botón van siempre, y lo de los proyectos (opción 1.B) queda fuera del mínimo.
- **Apps que no son de escritorio:** el mínimo cubre las que se instalan; páginas y bots van después.

## Decisión
Seguir, si te sirve con este alcance — lo elegís en Q-409; con eso escribo la definición.
