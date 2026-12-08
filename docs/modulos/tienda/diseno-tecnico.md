# Diseño técnico del módulo: Tienda

**Fecha:** 2026-12-06
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`. Sale de `definicion.md` (el mínimo de D-281) y de `investigacion.md` › Lo que se recomienda para el diseño técnico (S-12). Lo que ve el usuario (las pantallas, los textos, si Iridium pone la marca de internet) lo decide el paso de UX: acá queda lo que no cambia con la UX y, donde depende de ella, las dos formas.

## En una frase
El catálogo es un repo público con una ficha por app y un índice de una pieza; Iridium lo lee sin sesión de `raw.githubusercontent.com`, lee la versión y la huella de cada app de su `latest.yml`, publica con un clon del catálogo y la sesión de git, y antes de publicar repasa la ficha, las capturas y el instalador por dentro con el mismo repaso que va a usar `pnpm publicar` (T-205).

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| La lista de proyectos (`app/proyectos.ts`) y la ficha `.proyecto.json` (`core/metadatos.ts`) | El nombre, la descripción y el ícono de la ficha; los nombres de los otros proyectos para el repaso |
| La sesión de GitHub de git (`infra/github.ts` › credencial, `cuenta`, `crear`) | Saber si quien usa Iridium es el dueño del catálogo (ve Publicar) y crear el repo del catálogo una vez |
| git (`infra/git.ts` › correr) | Clonar, commitear y subir el catálogo |
| Achicar imágenes (`infra/imagenes.ts`) | Las capturas y el ícono, a su tamaño máximo |
| La escritura atómica (`infra/escritura.ts`) y los datos de Iridium (`%APPDATA%\Centro de Desarrollo`) | El índice recordado, su `ETag`, las imágenes bajadas y el clon |
| El registro (`infra/registro.ts`) | Qué se publicó, qué se instaló y por qué falló, sin el texto de lo que encontró el repaso |
| Citar un pedido en la conversación (`citar`, D-196) | Cuando un proyecto no publica sus versiones: el pedido a su IA |
| El registro de secciones (`renderer/secciones/index.ts`, B-11) | Sumar la sección Tienda |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| `tienda.catalogo()` → las apps, de dónde salió (internet o lo recordado) y cuándo | La sección Tienda |
| `tienda.ficha(id)` → la ficha con sus capturas y la última versión (de `latest.yml`) | La ficha abierta |
| `tienda.instalar(id)` y el evento `tienda:instalando` (bajando N %, comprobando, instalando, instalada, error) | El botón Instalar |
| `tienda.prepararPublicacion(proyecto)` → la vista previa con el resultado del repaso | Publicar en la tienda, en el proyecto |
| `tienda.publicar(proyecto, datos)` y `tienda.sacar(proyecto)` | Los botones del proyecto |
| `core/repaso.ts` › `repasar` | La tienda y `tools/publicar.ts` (T-205): el mismo repaso para Iridium |

### Para plugins
- No usa el contrato de plugins ni le suma nada: la tienda publica apps, no plugins (Won't, D-281).

## Estructura interna
| Pieza | Capa | Qué hace | Lo prueba |
|---|---|---|---|
| `core/tienda.ts` | reglas puras | El esquema `zod` de la ficha y del índice; armar el índice con las fichas; leer `latest.yml` (los cinco campos que importan, sin una biblioteca de YAML); qué direcciones se aceptan para bajar; el `id` de una app a partir de su nombre | Vitest |
| `core/repaso.ts` | reglas puras | Recibe textos con su archivo y si son **propios** o **de terceros**, y la lista de lo que se busca; devuelve los hallazgos (qué tipo, en qué archivo, cuántas veces, si frena). Nunca devuelve el texto encontrado | Vitest |
| `infra/tienda.ts` | disco y red | Bajar el índice con su `ETag`, las imágenes de una ficha y `latest.yml`; bajar el instalador con tope de tamaño y comprobar su huella; recordar lo último visto; el clon del catálogo (clonar, traer, commitear, subir) | Vitest con un servidor de prueba y un repo «bare» en una carpeta temporal |
| `infra/repaso-instalador.ts` | disco | Abrir el instalador con `7za` en una carpeta temporal, leer `app.asar` con `@electron/asar` y pasarle a `core/repaso.ts` cada archivo con su marca propio/terceros; borrar la temporal al terminar | Vitest con un instalador chico armado en las pruebas |
| `infra/ocr.ts` | disco | Leer el texto de una captura con `Windows.Media.Ocr` por Windows PowerShell 5.1 (`recursos/tienda/ocr.ps1`, el de S-12) | Vitest, solo en Windows |
| `app/tienda.ts` | casos de uso | Arma cada acción: catálogo, ficha, instalar, preparar la publicación (los datos, el repaso, la vista previa), publicar y sacar | Vitest con carpetas temporales, un GitHub falso y un catálogo falso |
| `renderer/secciones/tienda/` | ventana | La sección (la lista y la ficha) y, en el proyecto, Publicar en la tienda con su vista previa. Las pantallas salen de la UX y la UI del frente | Playwright con `IRIDIUM_TIENDA=falsa` |

## Datos
### El repo del catálogo
Público, en la cuenta de quien publica Iridium (nombre de trabajo `iridium-tienda`, rama `main`). La dirección la lleva Iridium en su configuración de armado (`package.json` › `iridium.tienda`: `dueño/repo`), no escrita en el código; para las pruebas, `IRIDIUM_TIENDA`.

```
iridium-tienda/
├── catalogo.json          # el índice: todas las fichas sin las capturas (lo único que baja la Tienda al abrir)
├── LEEME.md               # qué es, una línea por app (lo rehace Publicar)
└── apps/
    └── <id>/
        ├── ficha.json     # la ficha (lo que se edita al publicar)
        ├── icono.png      # o icono.svg
        └── captura-1.png … captura-6.png
```

### La ficha (`ficha.json`, esquema `FichaTienda`, `version: 1`)
| Campo | Qué es | De dónde sale |
|---|---|---|
| `version` | `1`, la del esquema | fijo |
| `id` | la carpeta en `apps/`, en minúsculas y con guiones (`alfa`) | el nombre de la app, una vez; no cambia al renombrarla |
| `nombre`, `descripcion` | lo que se ve | `.proyecto.json` (nombre y descripción), editables en la vista previa |
| `icono` | `icono.png` o `icono.svg` | el ícono de la ficha del proyecto |
| `capturas` | los nombres de los archivos, en orden, hasta 6 | las que elegís |
| `versiones` | `dueño/repo` de GitHub donde la app publica sus versiones | `publish` de su `electron-builder.yml` (o del `build` de su `package.json`) |
| `instalada` | `{ carpeta, exe }`: dónde queda instalada por usuario (`%LOCALAPPDATA%\Programs\<carpeta>\<exe>`) | `productName` y `name` del proyecto, como los usa electron-builder |
| `publica` | la cuenta de GitHub de quien la publica | la sesión de git |
| `cambios` | el texto de qué cambió, aprobado en la vista previa; vacío si no hay | lo escribís (nunca los mensajes de commit tal cual) |
| `publicadaEl` | `AAAA-MM-DD` | el día |

**No guarda la versión ni la huella:** se leen de `https://github.com/<versiones>/releases/latest/download/latest.yml` al abrir la ficha y al instalar, así una versión nueva no obliga a publicar otra vez (criterio de éxito). Campos que no conoce, una Iridium vieja los ignora; un `version` más alto que el que entiende, la Tienda lo muestra como «Esta app necesita una Iridium más nueva», sin Instalar.

### El índice (`catalogo.json`)
`{ "version": 1, "actualizado": "AAAA-MM-DDTHH:MM", "apps": [ <cada ficha sin capturas, con cuántas tiene> ] }`. Lo rehace Publicar (y Sacar) en el mismo commit que la ficha, a partir de todas las `apps/*/ficha.json`: así nunca se desacomodan. Tope: 1 MB; una ficha que no pasa el esquema se salta y se registra (las demás se ven).

### Lo que guarda Iridium (en sus datos, `tienda/`)
- `catalogo.json`: el último índice visto con su `ETag` y cuándo se bajó (un solo archivo, así nunca se desacomodan), para mostrar sin internet («Lo que viste el 5 de diciembre») y para preguntar con `If-None-Match`. Un índice que llega roto no pisa el recordado.
- `imagenes/<id>/`: los íconos y las capturas bajadas, que la ventana muestra por el mismo camino que las imágenes guardadas (sin cargar nada de internet, como la vista previa de T-76). Se borran las de las apps que ya no están en el índice.
- `clon/`: el clon del catálogo, solo en la PC de quien publica.
- Instalar baja a la carpeta temporal de Windows (`%TEMP%\iridium-tienda\`) y borra el instalador después de correrlo.

No cambia el modelo general de datos.

## Procesos centrales
### Ver la Tienda
1. La sección pide el catálogo. Iridium baja `https://raw.githubusercontent.com/<catálogo>/main/catalogo.json` con su `ETag` (8 s como mucho, 1 MB como mucho). Si responde 304, usa el recordado.
2. Lo valida con el esquema y lo recuerda. Sin internet o con error, muestra el recordado y lo dice (Should); sin recordado, «No se pudo ver la Tienda: sin internet».
3. Baja los íconos que falten (de `raw.githubusercontent.com/<catálogo>/main/apps/<id>/…`) en segundo plano; las capturas, al abrir una ficha.
4. Para cada app mira si `%LOCALAPPDATA%\Programs\<instalada.carpeta>\<instalada.exe>` existe (**Instalada**) y, en tu PC, si es un proyecto tuyo que se arma acá (su carpeta de versiones de la receta, **La armás en esta PC**).
5. Al abrir una ficha, baja su `latest.yml` (versión, fecha, tamaño). Ningún paso usa la API de GitHub.

### Instalar
1. Con tu clic, Iridium baja `latest.yml` de `github.com/<versiones>/releases/latest/download/` y lee `version`, `path`, `sha512` y `size`. `path` tiene que ser un nombre de archivo `.exe` sin carpetas.
2. Baja `github.com/<versiones>/releases/latest/download/<path>`. Solo `https`; las redirecciones se siguen a mano y solo a `github.com`, `objects.githubusercontent.com` y `release-assets.githubusercontent.com`; corta si pasa de `size` (o de 1 GB sin `size`).
3. Calcula el SHA-512 mientras baja y lo compara con el de `latest.yml`. Si no coincide, borra el archivo y dice «El instalador no es el que publicó <quien>: no se instaló». Si se publicó una versión nueva justo en el medio, la diferencia de huella se reintenta una vez desde el paso 1.
4. **La marca de internet** (según decida la UX, `investigacion.md` › punto 6): si va, escribe el flujo `Zone.Identifier` (`ZoneId=3`, `HostUrl=` la dirección de bajada) y Windows hace su revisión de siempre; si no, corre como la actualización de cada app.
5. Lo corre (`spawn`, sin consola). El instalador de la receta es por usuario y de un clic: instala sin preguntar y abre la app. Iridium espera a que termine y mira si quedó el `.exe` de `instalada`: **Instalada**. Si el proceso termina sin el `.exe` (Smart App Control, un antivirus, lo cerraste), dice que no se instaló y por qué puede ser, en vez de fallar callado.
6. Desde ahí, la app se actualiza sola con su `electron-updater`, desde el mismo repo de versiones: la tienda no interviene.

### Publicar en la tienda (en un proyecto, solo para el dueño del catálogo)
1. **Qué se puede.** El botón aparece en un proyecto con `**Marca:** ejecutar · escritorio`. Iridium lee su `publish` de electron-builder: si no hay un repo de GitHub, o si `latest.yml` de su última versión no se puede bajar sin sesión (repo privado o sin versiones), no publica: dice qué falta y deja citado en la conversación del proyecto el pedido de aplicar `recetas/actualizacion-sola.md` con su repo `…-versiones` (D-196).
2. **El catálogo.** Si el repo del catálogo no existe, la primera vez lo crea público con `Github.crear` (tu ok va en la vista previa: «Se crea el repo público iridium-tienda»), con `LEEME.md` y `catalogo.json` vacío. Si ya existe, lo clona (o trae lo último) en `tienda/clon/`.
3. **Los datos.** Arma la ficha con la de `.proyecto.json`, el `id` (el de la ficha ya publicada si la hay), `versiones`, `instalada` y las capturas que elegís, achicadas a 1600 px de ancho (PNG, 2 MB como mucho cada una); el ícono, a 256 px si es una imagen, o el SVG tal cual si pesa menos de 200 KB.
4. **El repaso** (abajo), sobre la ficha, el texto de qué cambió, las capturas y el instalador de la última versión publicada (el que se va a ofrecer, bajado como en Instalar y con su huella comprobada).
5. **La vista previa** con la ficha como se va a ver, las capturas, la versión que se ofrece y el resultado del repaso. Si el repaso frena, Publicar no está; lo que solo avisa se muestra y no frena.
6. **Con tu ok:** escribe `apps/<id>/`, rehace `catalogo.json` y `LEEME.md`, un commit «Publicar <nombre> en la tienda» (o «Poner al día…») y `git push` con la sesión de git. Si el push choca (otro cambio en el medio, otra PC), trae lo del remoto, rehace el índice y prueba una vez más; si vuelve a chocar, dice que no se pudo y no deja nada a medias en el clon (vuelve a lo del remoto).
7. La ficha queda en el registro del proyecto: Iridium recuerda que esa app está en la tienda (para mostrar Poner al día y Sacar), leyéndolo del índice, no de un archivo del proyecto.

**Cómo quedó** (2026-12-08): `app/publicar-tienda.ts` (el bloque, la vista previa, el repaso por partes, Publicar y Sacar) e `infra/catalogo-tienda.ts` (el clon, el commit y el push con su reintento). Quién es el dueño sale de `git credential-manager github list`, que no abre ninguna ventana. El commit va con la cuenta y `<cuenta>@users.noreply.github.com`, no con el correo de git. Lo editado se guarda en `tienda/borradores/<proyecto>/`. Como `raw.githubusercontent.com` tarda hasta 5 minutos, lo recién publicado o sacado se recuerda 10 minutos para el bloque. Un `catalogo.json` que responde 404 es la Tienda vacía, y `existeCatalogo` dice si la primera app tiene que crear el repo.

### Sacar de la tienda
Con su cuadro: borra `apps/<id>/`, rehace el índice y `LEEME.md`, commit «Sacar <nombre> de la tienda» y push, con el mismo manejo de choques. Las versiones de la app siguen en su repo; lo instalado en otras PC no se toca. Las demás Iridium dejan de verla cuando bajan el índice (hasta 5 minutos por la caché de `raw.githubusercontent.com`).

### El repaso de privacidad (`core/repaso.ts`)
**Lo que se busca** (lo arma `app/tienda.ts` en cada repaso, y no sale de la PC ni se guarda):
| Tipo | Qué | Dónde frena |
|---|---|---|
| `carpeta-proyectos` | la carpeta de proyectos, con `\`, `/` y `\\` | en lo propio |
| `carpeta-usuario` | la carpeta del usuario de Windows y su nombre de usuario dentro de una ruta (`Users\<usuario>`) | en lo propio |
| `correo` | el correo de git (`git config user.email`) | en lo propio, la ficha y los cambios |
| `proyecto` | el nombre de cada otra carpeta de la carpeta de proyectos y su `nombre` de ficha, menos el propio; se saltan los de menos de 4 letras y los que aparecen también en lo de terceros del mismo instalador (palabras comunes) | en lo propio, la ficha y los cambios |
| `clave` | formas de clave: GitHub (`ghp_`, `github_pat_`, `gho_`), Anthropic y OpenAI (`sk-ant-`, `sk-`), AWS (`AKIA…`), bloques `BEGIN … PRIVATE KEY` con contenido | en lo propio, la ficha y los cambios |
| `archivo-sensible` | un archivo con nombre de clave (`tieneClaves` de `core/github.ts`: `.env`, `.pem`, `id_rsa`…) | en lo propio |

**Lo propio y lo de terceros** del instalador: propio es `resources/app.asar` sin `node_modules/` y lo que hay en `resources/` fuera de `app.asar` y de una carpeta de paquete (`app.asar.unpacked/node_modules/` es de terceros); el resto (los `.exe`, `.dll`, `.pak` de Electron y de las dependencias) es de terceros: se repasa y **solo avisa**. Cada archivo se busca como texto UTF-8 y UTF-16 (las rutas en binarios de Windows van en UTF-16); un archivo de lo propio de más de 50 MB se repasa en tramos.

**El resultado:** una lista de `{ tipo, archivo, veces, frena }` ordenada por lo que frena primero. Nunca guarda ni muestra el texto encontrado: dice «la carpeta de tu usuario, 3 veces, en `out/main/index.js`». Al registro va solo la cantidad de cada tipo. Para Iridium, el mismo `repasar` lo usa `tools/publicar.ts` sobre su instalador y sus notas de versión (T-205).

**Las capturas:** se leen con el OCR de Windows y su texto pasa por el mismo repaso con `frena: false` (el OCR se equivoca: avisa, no frena; S-12). Sin OCR (otro Windows, PowerShell 5.1 que no carga), se dice en la vista previa y se sigue.

**El 7-Zip:** Iridium lleva su propio `7za.exe` en los recursos de la app armada (`resources/tienda/`, con su licencia y el `ocr.ps1`): el mismo 7-Zip 24.09 que usa electron-builder, que `tools/armar-tienda.mjs` pide con la función de electron-builder (lo baja a su caché si no está) y copia a `out/tienda/` en cada `pnpm build`, `dist` y `e2e`; LGPL, como programa aparte. Así no depende de que la PC tenga la caché de electron-builder. `@electron/asar` pasa de `devDependencies` a `dependencies`.

**Cómo quedó** (`infra/repaso-instalador.ts`, 2026-12-07): lista el instalador con `7za l -slt` y frena antes de sacar nada si no es un 7z con `resources/app.asar`, si pasa de 4 GB desarmado o 50 000 archivos, o si una ruta sale de la carpeta. Repasa primero lo de terceros (y de paso saca los nombres de proyectos que aparecen ahí) y después lo propio, leyendo en tramos de 16 MB. Con el instalador de Iridium 1.9.97 (381 MB, 1,25 GB desarmado): 1368 archivos en 18 s (sin los nombres de proyectos, 15 s). El OCR (`infra/ocr.ts`) lee todas las capturas en una sola llamada a Windows PowerShell 5.1.

**En el script de publicar de cada app** (D-304, 2026-12-07): el comando `iridium-repaso <instalador> [--notas <texto>]` (`src/main/herramientas/iridium-repaso.ts`) corre el mismo `repasarInstalador` fuera de Iridium, con el Node del proyecto. `tools/armar-repaso.mjs` lo arma con esbuild en un solo `.mjs` (lleva adentro `@electron/asar`) en `out/tienda/`, y al arrancar Iridium lo copia con su 7-Zip y la licencia a `herramientas/repaso/` (`instalarRepaso` de `infra/numeros.ts`, solo lo que cambió), junto a `iridium-repaso.cmd`, `.ps1` y el de Git Bash, en el PATH de todo lo que corre Iridium. Lo privado lo arma igual que el de Iridium (`infra/privado-de-la-pc.ts`, que ahora usa también `tools/repaso.ts`), desde la raíz del repo de la carpeta donde corre (una app en `app/` es de su proyecto). Las notas de la versión frenan como lo propio. Sale con 0 (nada frena), 1 (frena) o 2 (no pudo repasar); con 1 o 2 el script no publica (la receta `recetas/actualizacion-sola.md` › 5, con su novedad del framework). Con el instalador de Iridium 1.9.97, corrido desde otra carpeta: lo mismo que adentro de Iridium, 1368 archivos en 18 s y nada que frene.

## Seguridad
Nivel **P2** (hereda), con las condiciones de `definicion.md` › Impacto en el perfil:
| Requisito | Cómo se cumple |
|---|---|
| Instalar baja solo de donde dice la ficha | `core/tienda.ts` arma la dirección con `versiones` de la ficha validado (`^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$`); solo `https` y los tres dominios de GitHub; redirecciones a mano |
| Comprobar la huella antes de correr | SHA-512 de `latest.yml` contra lo bajado; si no coincide, se borra sin correr. Protege del cambio en el camino, no de quien maneja el repo de versiones (que es el mismo autor que la ficha: riesgo aceptado, `investigacion.md` › punto 3) |
| Siempre con el clic de quien instala | No hay instalar ni actualizar desde la Tienda sin el botón; la ficha dice quién la publica y que no está firmada (los textos, en la UX) |
| Leer el catálogo sin sesión ni clave | `raw.githubusercontent.com` y `releases/latest/download`, sin API ni encabezados de sesión |
| Publicar sin guardar una clave | La sesión de git (`git credential fill`), como Publicar en GitHub (D-081): Iridium usa la clave en memoria solo para crear el repo; los push van con el Administrador de credenciales |
| Lo de afuera es dato | El índice y la ficha pasan por el esquema con largos máximos (nombre 60, descripción 300, cambios 2000); se muestran como texto, nunca como HTML; las imágenes se bajan con tope de tamaño y se muestran como `<img>` desde los datos de Iridium (un SVG en `<img>` no corre código) |
| La ventana no carga nada de internet | Todo lo baja el proceso principal; la política de contenido no cambia |
| Nada privado sale | El repaso frena por lo propio sin «publicar igual»; publicar es siempre tu botón (nunca el avance solo ni al armar: Won't) |
| Solo el dueño publica | Publicar aparece si la cuenta de la sesión de git es la dueña del catálogo; si no, la Tienda es solo para ver e instalar. GitHub igual rechazaría el push de otra cuenta |

**Lo que el repaso no ve** (se dice en la vista previa, una línea): el texto comprimido adentro de binarios de terceros y lo que la app baje después de instalada. Y **las versiones siguientes:** una versión nueva de la app sale sola por la receta, sin pasar por la Tienda; la cubre el mismo repaso en su script de publicar (D-304, abajo).

## Pruebas
- **Lógica del módulo** (Vitest, `tests/tienda/`): el esquema de la ficha y del índice (bien, campos de más, `version` nueva, largos); armar el índice con fichas buenas y rotas; leer `latest.yml` (con y sin comillas, con `files:`); las direcciones aceptadas y las redirecciones rechazadas (a la PC, a la red de la casa, a otro dominio, `http`); el `id`; el repaso con textos armados (cada tipo en lo propio frena, en terceros avisa, nombres comunes que se saltan, UTF-16, el texto nunca en el resultado); la huella buena y la mala con un servidor local; publicar y sacar contra un repo «bare» con un push que choca; el instalador chico armado en la prueba con `7za` (un 7z con un `app.asar` que lleva una ruta de muestra).
- **Con la app abierta** (Playwright, `tests/e2e/tienda.spec.ts`, con `IRIDIUM_TIENDA=falsa`: un catálogo de muestra servido en la PC, con dos apps de nombres neutros y un instalador de prueba que solo crea su `.exe`): ver la Tienda, sin internet con lo recordado, abrir una ficha, Instalar hasta **Instalada**, Publicar con un repaso que frena y con uno limpio, Sacar. Capturas para la prueba del usuario.
- **Que no rompa el resto de la app:** la sección se suma por el registro de secciones (B-11) sin tocar las otras; `pnpm test`, `pnpm e2e`, `pnpm typecheck` y `pnpm lint` completos; el control de estilos (`tests/estilos.test.ts`) con la sección nueva.
- **De verdad, una vez** (`tools/probar-tienda.ts`, sin la app de uso diario): crear un catálogo de prueba en una carpeta, publicar una app de prueba con instalador de verdad, instalarla en una carpeta temporal y desinstalarla.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `@electron/asar` a `dependencies` y `recursos/tienda/7za.exe` en el armado (`electron-builder.yml` › `extraResources`, copiado por `tools/armado.ts`) | El repaso del instalador corre en la app armada | D-295 |
| `05-arquitectura.md` › Integraciones y Seguridad: una fila para la Tienda (catálogo, instalar) | Es una integración nueva con GitHub y la primera vez que Iridium corre un instalador bajado | D-295 |
| `package.json` › `iridium.tienda` (`dueño/repo` del catálogo) y la variable `IRIDIUM_TIENDA` en `herramientas-ia.md` | La dirección del catálogo, sin escribirla en el código; las pruebas sin internet | D-295 |
| `tools/publicar.ts` usa `core/repaso.ts` sobre el instalador de Iridium | T-205: el mismo repaso para lo que ya se publica. Hecho el 2026-12-06: `src/main/core/repaso.ts` (`reglasDeRepaso`, `repasar`, `proyectosDistintivos`, `taparProyectos`) y `tools/repaso.ts` (lo privado de esta PC y `repasarApp` sobre `win-unpacked`); la Tienda le suma el instalador por dentro con 7-Zip, UTF-16, los archivos sensibles y los avisos de lo de terceros | T-205 |
