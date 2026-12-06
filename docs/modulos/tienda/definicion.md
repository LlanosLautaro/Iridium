# Definición del módulo: Tienda

**Fecha:** 2026-12-06 (alcance de Q-409, D-281)

> Paso 2 del frente (equivale al hito 2). El alcance es el mínimo que elegiste: tus apps armadas, un repo público que es solo el catálogo y solo subís vos. El visto bueno va en la pregunta que cita «Próximo paso» del `estado.md` del frente.

## Objetivo del módulo
Que una app tuya de escritorio, que ya se publica y se actualiza sola en otras PC (`recetas/actualizacion-sola.md`), tenga una vitrina: una ficha en la **tienda de Iridium** con su nombre, su descripción, su ícono, capturas y la última versión, y que quien usa Iridium la vea y la instale con un clic. Publicar es siempre tu botón, con una vista previa de lo que sale y un repaso que frena si encuentra algo privado.

## Criterios de éxito
- Una app tuya que ya publica sus versiones sale en la tienda en menos de un minuto: **Publicar en la tienda**, mirás la vista previa, confirmás.
- Nada privado sale sin que lo veas: el repaso frena la publicación si encuentra una ruta de tu PC, tu correo o tu usuario, el nombre de otro proyecto tuyo o una clave, en la ficha, en las capturas que tienen texto o adentro del instalador, y dice qué encontró y dónde.
- Otra persona con Iridium abre la Tienda, ve tus apps con su ficha y la instala sin terminal ni GitHub; desde ahí se actualiza sola, como cualquier app de la receta.
- Una versión nueva de una app no obliga a volver a publicar la ficha: la tienda muestra la última versión publicada en su repo.
- Sacar una app de la tienda es un botón, y deja de aparecer en todas las Iridium la próxima vez que miran el catálogo.

## Funcionalidades
### Must (MVP del módulo)
- **El catálogo:** un repo público en tu GitHub que es solo la tienda (nombre de trabajo `iridium-tienda`): una carpeta por app con su ficha (los datos) y sus capturas, que apunta al repo de versiones de esa app. No guarda instaladores ni código. Se crea una sola vez, con tu ok y con tu sesión de GitHub de git, sin claves guardadas.
- **Publicar en la tienda,** en cada proyecto que es una app de escritorio:
  - Arma la ficha con lo que ya está: el nombre, la descripción y el ícono de `.proyecto.json`; las capturas que elegís (de Diseño o de la app); el repo de versiones y la última versión publicada.
  - Si el proyecto todavía no publica sus versiones en un repo público (la receta de todas las PC, con su repo `…-versiones`), no publica: dice qué falta y deja citado el pedido para la IA en la conversación del proyecto (D-196).
  - **Vista previa:** la ficha tal como se va a ver en la tienda, las capturas y el instalador que se va a ofrecer, antes de subir nada.
  - **El repaso de privacidad** de todo lo que sale (la ficha, el texto de las capturas y el instalador por dentro). Si encuentra algo, frena y lo muestra con dónde está; no hay «publicar igual».
  - Con tu ok, sube la ficha al catálogo con un commit; si la app ya estaba, la pone al día.
- **La Tienda,** una sección de Iridium que lista las apps del catálogo: su ícono, nombre y descripción; al abrir una, sus capturas, la última versión con su fecha, quién la publica y el aviso de que no está firmada.
- **Instalar,** desde la ficha: baja el instalador de la última versión de su repo de versiones, comprueba que es el que dice el repo (su huella) y lo corre; la app queda instalada por usuario y se actualiza sola desde ahí. Siempre con tu clic.
- **Sacar de la tienda,** en el mismo lugar que Publicar: borra la ficha del catálogo; las versiones siguen en el repo de la app (las sacás desde ese proyecto si querés). Lo que alguien ya instaló no se borra en su PC.

### Should
- La Tienda dice **Instalada** en una app que ya está en esta PC, y en tu PC, en una app que armás vos (la de esta PC), **La armás en esta PC**, sin ofrecer instalarla de nuevo.
- La ficha muestra qué cambió en la última versión, con el texto que aprobaste en la vista previa (nunca los mensajes de los commits tal cual: pueden nombrar otros proyectos).
- La Tienda funciona sin internet con lo último que vio, y lo dice.

### Could
- Una página pública del catálogo (GitHub Pages) para quien no tiene Iridium, con el enlace a cada instalador.
- Las páginas (un `.html` publicado) como otra clase de app de la tienda, con **Abrir** en vez de **Instalar**.
- Buscar y ordenar en la Tienda, cuando haya más de unas pocas apps.

### Won't (por ahora)
- **Apps de otras personas** (que otro publique con tu visto bueno, opción 3.B): sube el nivel de protección y pide revisar apps ajenas (D-281).
- **Publicar el proyecto entero** (el código y `docs/`): es lo más riesgoso para lo privado, por la historia de git (D-082, D-084).
- **Plugins en la tienda**: es correr código de otro adentro de Iridium; si llega, sobre el permiso de D-262.
- **Apps que no se instalan** (bots, consolas, servidores): necesitan otra forma de llegar.
- **Firmar los instaladores**: es pago; para tus apps alcanza con el aviso de Windows la primera vez.
- **Publicar sin el botón** (al armar, o desde el avance solo): publicar siempre es tuyo.

## Fuera de alcance
- Cómo se publica cada versión de una app: lo hace la receta en cada proyecto (`recetas/actualizacion-sola.md`); la tienda solo apunta a eso.
- Estadísticas de descargas, reseñas, puntajes o cuentas de usuario en la tienda.
- winget, Scoop o Microsoft Store: piden firma, revisión de terceros y un formato propio (`propuesta.md` › Alternativas).
- Cambiar la Iridium de otra persona para que use otra tienda: la dirección del catálogo es una sola, la tuya.

## Impacto en el perfil
Sigue **P2**. Publicar tus apps no lo cambia: ya publicás Iridium (D-132) y las versiones de cada app ya pueden ser públicas con la receta. Lo nuevo es que **Iridium baja y corre un instalador**: para quien recibe tu Iridium, tus apps son de otra persona, con la misma confianza que Iridium mismo, porque vienen del mismo autor y solo del catálogo de Iridium. Por eso, como condiciones para el diseño técnico:
- Instalar baja solo de la dirección que dice la ficha, que tiene que ser una versión de GitHub de un repo que nombra la ficha, y comprueba la huella del instalador antes de correrlo.
- Siempre con el clic de quien instala, diciendo quién la publica y que no está firmada.
- Leer el catálogo no necesita sesión ni clave; publicar usa la sesión de git de tu PC y nunca guarda una clave.
- Si algún día entran apps de otras personas (3.B), se vuelve a medir el perfil.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Tienda | El catálogo público de las apps hechas con Iridium y la sección que las muestra e instala (frente Tienda, D-281) |
| Ficha de la tienda | Lo que se ve de una app en la tienda: nombre, descripción, ícono, capturas, la última versión y de dónde se baja |
| Repaso de privacidad | Lo que Iridium revisa antes de publicar en la tienda: frena si encuentra rutas de tu PC, tu correo, nombres de otros proyectos o claves |

## Preguntas abiertas para investigar
- **Cómo guardan sus fichas otros catálogos en GitHub** (winget, Scoop y los chicos): el formato de una ficha, cómo se valida y cómo se lee rápido sin la API de GitHub (que limita a quien no tiene sesión).
- **Cómo mirar adentro de un instalador** (NSIS con el `app.asar` de Electron) para el repaso: qué se puede leer sin instalarlo, cuánto tarda y qué escapa.
- **El texto de las capturas:** si se puede leer en la PC, sin servicios de afuera (el reconocimiento de texto de Windows), o si alcanza con que las capturas salgan de maquetas con datos de muestra.
- **La huella del instalador:** comprobarla con la que publica el `latest.yml` de cada versión.
- **SmartScreen:** qué ve quien instala una app sin firma bajada desde Iridium, y si cambia algo que la baje Iridium y no el navegador.
