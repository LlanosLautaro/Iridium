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

## Lo público: el repo de instaladores, Android y privado o público (2026-12-11, T-237, D-335)
> Cambia lo de arriba en lo que pedía que cada app publique sus versiones en un repo público propio (D-303): ahora Iridium sube el instalador a un repo público solo de instaladores, y el código de cada app sigue privado. Lo demás (el catálogo, el repaso, la vista previa, Instalar con su huella y su marca de internet) queda como está y se reusa.

> **Construido en dos partes** (2026-12-13, T-257): primero lo de Android (la ficha 2, el repo de instaladores con su API, el repaso de un APK, Hacer pública, Poner al día y Volver a privada desde el bloque, y la app «para el celular» en la Tienda de otra PC, con «Ver dónde se publica» hacia la página de su versión de GitHub). Las apps de escritorio siguen publicándose con la ficha 1 hasta la segunda parte, que suma el instalador de escritorio a la misma ficha, Instalar y Actualizar desde el repo de instaladores y Mandar al celular. Un proyecto con APK usa el bloque nuevo aunque también tenga app de escritorio; la segunda parte junta las dos en la misma ficha. En el código de un APK, un nombre de proyecto solo avisa (D-345).

> **La segunda parte, de escritorio** (2026-12-15, T-237): Hacer pública sube el instalador de la carpeta de versiones de esta PC con su `latest.yml` (y el APK, si el proyecto también tiene app de Android) a la misma versión del repo de instaladores, y escribe la ficha 2 con `escritorio`, `android` o los dos. El repaso mira esos mismos archivos, sin bajar nada. Publicar con la ficha 1 (desde el repo de versiones de cada app) ya no se ofrece: no había ninguna publicada; la ficha 1 se sigue leyendo e instalando. En otra PC, Instalar y Actualizar bajan del repo de instaladores; la versión instalada sale del `ProductVersion` del `.exe` (`versionesDeLosExe`) y «abierta» es el `.exe` trabado, como lo mira la receta (`estaAbierta`). Una app que esta PC arma no se compara con la publicada (se pone al día por su receta). Falta **Mandar al celular**.

> **Mandar al celular** (2026-12-15, T-237): las mandadas viven en `tienda/apk/<id>/` (`infra/mandadas-tienda.ts`: el APK comprobado y `mandada.json`, que se escribe último; una carpeta sin él no cuenta). En Apps del celular su id no es `tienda:<id>` como decía abajo: es uno de 16 letras sacado de `tienda:<id>` (`idDeMandada`), como el de un proyecto, porque la app del celular guarda el APK como `app-<id>.apk` y solo acepta letras, números y guiones (hasta 40); así funciona con la app del celular que ya está instalada. Si una mandada es también de un proyecto de esta PC (el mismo `paquete`), Apps muestra la del proyecto, y la ficha no ofrece mandarla. Las versiones nuevas se bajan cuando la Tienda lee el catálogo de internet y un minuto después de abrir Iridium.

### En una frase
Cada app pública tiene en el repo `iridium-tienda-apps` una versión de GitHub (un *release*) con su nombre, que guarda solo el último instalador de escritorio y el último APK, cada uno con su archivo de datos; Iridium los sube desde lo que ya arma esta PC, después del repaso, y la Iridium de otra PC instala, pone al día y manda al celular desde ahí, sin sesión.

### Privado o público
- **Privada** es como está hoy cualquier app, sin hacer nada: la de escritorio se instala y se pone al día en esta PC (`recetas/actualizacion-en-esta-pc.md`) y la de Android llega al celular por la Wi-Fi de la casa (D-333). No sale nada a internet.
- **Pública** es la que está en el catálogo: la ven todas las Iridium y la bajan del repo de instaladores.
- El bloque **En la tienda** de Ajustes › Este proyecto (solo para la cuenta dueña) aparece en un proyecto con `ejecutar · escritorio` **o** con `.iridium/apk/apk.json`. Privada: «Privada: solo en esta PC y tu celular» con **Hacer pública** (abre la vista previa de Publicar de siempre). Pública: «Pública desde el 8 de diciembre · versión 1.4.27» con **Poner al día** (si esta PC armó una versión más nueva que la publicada, lo dice: «Armaste la 1.4.28») y **Volver a privada** (es Sacar de la tienda, con su cuadro de confirmación).
- Ya no hace falta que la app publique sus versiones en GitHub: alcanza con que se arme en esta PC. **Pedir a la IA que lo prepare** queda para el proyecto de escritorio sin carpeta de versiones (no aplicó `recetas/actualizacion-en-esta-pc.md`) o el de Android sin `apk.json` válido (`recetas/apk-al-celular.md`).

### El repo de instaladores
Público, en la misma cuenta que el catálogo, con el nombre del catálogo más `-apps` (`dueño/iridium-tienda-apps`): sale de `package.json` › `iridium.tienda`, sin otra configuración (las pruebas, con `IRIDIUM_TIENDA` como siempre). Tiene un solo archivo en git, `LEEME.md` («Los instaladores de la Tienda de Iridium; el código de cada app no está acá»), y una **versión de GitHub por app**, con la etiqueta igual al `id` de la ficha (`alfa`), marcada para no ser «la última» del repo (`make_latest: false`), con estos archivos:

| Archivo | Qué es |
|---|---|
| `<Nombre>-Setup-<versión>.exe` | el último instalador de escritorio, el mismo que armó esta PC |
| `latest.yml` | su versión, su nombre, su SHA-512, su tamaño y la fecha, en el formato de electron-updater (lo escribe Iridium) |
| `<archivo>.apk` | el último APK, el mismo de `.iridium/apk/` |
| `android.json` | `{ paquete, version, codigo, archivo, sha256, bytes }`: lo de `apk.json` más el tamaño y la huella, que calcula Iridium |

Se baja sin sesión de `https://github.com/<dueño>/iridium-tienda-apps/releases/download/<id>/<archivo>`, que redirige a `release-assets.githubusercontent.com` (ya está entre los tres dominios aceptados). Los archivos de una versión de GitHub pueden pesar hasta 2 GB y no engordan el repo, por eso no van en git (D-335, opción C descartada).

**Subir una versión** (Publicar o Poner al día), con la sesión de git en memoria (`git credential fill`, como al crear un repo, D-081) y la API de subida de GitHub (`uploads.github.com`), que es la única forma de subir archivos a una versión:
1. Si la versión `<id>` no existe, la crea (y la etiqueta, sobre el commit del `LEEME.md`).
2. Sube el instalador (o el APK) nuevo con su nombre con versión; si ya está con ese nombre y la misma huella, no lo sube otra vez.
3. Sube el archivo de datos nuevo como `latest.yml.nuevo`, borra el viejo y le cambia el nombre al nuevo (`PATCH` del archivo): el hueco es de un segundo, y Instalar reintenta una vez si lo encuentra en ese momento.
4. Borra los instaladores y APK viejos de esa versión. Así siempre hay uno de cada uno, y el archivo de datos nunca nombra uno que no está.
5. Pone la versión publicada en la ficha (`ultima`, abajo) con el commit del catálogo de siempre.

Si algo falla en el medio, lo que queda arriba sigue siendo coherente (el archivo de datos apunta al instalador viejo o al nuevo, los dos están) y la próxima vez se retoma desde el paso 2. Al registro: qué app, qué versión y cómo terminó.

**Volver a privada** borra la ficha del catálogo (Sacar, como hoy) y después la versión `<id>` del repo de instaladores con su etiqueta. Lo instalado en otras PC no se toca, pero deja de ponerse al día.

### Lo que se sube y de dónde sale
- **Escritorio:** de la carpeta de versiones de esta PC (`%LOCALAPPDATA%\<name>-versiones`, la de la receta), el instalador que nombra su `lista.json`. Iridium calcula su SHA-512 y su tamaño y escribe el `latest.yml`. Si la app además publica en su propio repo de versiones (la receta `actualizacion-sola.md`), no importa: la Tienda usa el de esta PC.
- **Android:** el APK de `.iridium/apk/` con su `apk.json`, leído con el lector de D-333 (`infra/apk-proyectos.ts`, que ya calcula el SHA-256).
- **El repaso** corre sobre lo que se va a subir, como hoy. El instalador, igual que antes (7-Zip y `app.asar`). El APK es un zip que 7-Zip también abre: es **propio** lo de `assets/` (las apps hechas con web llevan ahí su código) y `res/`; los `classes*.dex` son propios para las rutas, el correo y las claves (frenan) y avisan por los nombres de proyectos (llevan también el código de las bibliotecas, con palabras comunes); `lib/`, `kotlin/` y `META-INF/` son de terceros (solo avisan). Un APK sin `AndroidManifest.xml` o que no abre no se repasa ni se sube.

### La ficha, versión 2
Publicar escribe desde ahora `version: 2`. Lo que cambia respecto de la versión 1:

| Campo | Qué es |
|---|---|
| `versiones` | ya no está: lo reemplaza `instaladores` |
| `instaladores` | `dueño/repo` del repo de instaladores (el patrón de siempre) |
| `escritorio` | opcional: `{ instalada: { carpeta, exe } }`, como antes |
| `android` | opcional: `{ paquete }`, el id de Android, para saber si ya está en el celular y para juntarla con la de esta PC |
| `ultima` | `{ escritorio?: "1.4.27", android?: "1.0.27" }`: la versión publicada, para la lista y para avisar que hay una nueva sin bajar nada; quien instala la vuelve a leer del archivo de datos |

Tiene que tener `escritorio`, `android` o los dos: un proyecto con las dos apps es una sola ficha con las dos. El índice lleva `escritorio`, `android` y `ultima` de cada app. Una Iridium que solo entiende la versión 1 la muestra con «Esta app necesita una Iridium más nueva», sin Instalar (está pensado así desde el principio). La versión 1 se sigue leyendo; todavía no hay ninguna publicada (Q-466).

### En la Iridium de otra PC
- **Instalar (escritorio)**: lo de siempre, con la dirección del repo de instaladores en vez de la del repo de versiones: lee `latest.yml`, baja, comprueba el SHA-512, le pone la marca de internet y lo corre por el Shell de Windows.
- **Ponerse al día (escritorio)**: la Tienda lee la versión de la app instalada del `.exe` (su `ProductVersion`, que electron-builder escribe con la versión de la app; una sola llamada a PowerShell para todas, recordada mientras el `.exe` no cambie) y, si `ultima.escritorio` es mayor, la lista dice «Versión nueva» y la ficha cambia Instalar por **Actualizar**, que hace lo mismo que Instalar (el instalador de la receta se instala encima y guarda los datos). Si la app está abierta, dice «Cerrá Alfa para actualizarla» y espera. El actualizador propio de la app (electron-updater) no sirve en otra PC si su repo es privado: falla callado (la receta lo anota en su registro sin molestar), así que la pone al día la Tienda. En la PC que la arma, sigue como siempre su receta.
- **Android**: la PC no instala APK. La ficha de una app de Android dice «Se instala desde el celular» y tiene **Mandar al celular** (con un celular emparejado; sin él, cómo emparejarlo): la PC baja el APK a sus datos (`tienda/apk/<id>/`), comprueba el SHA-256 de `android.json` y lo suma a lo que ofrece al celular (`GET /api/apps`), con la misma forma que las apps de los proyectos y un id que empieza por `tienda:`, así la app del celular lo muestra en **Apps** con Instalar, Actualizar o Abrir sin cambiar. Mientras esté mandada, cada vez que la Tienda ve una versión nueva en el índice, la PC baja la nueva sola (es de una app que ya elegiste) y el celular muestra Actualizar. **Dejar de mandar** la saca de Apps y borra el APK de la PC.
- **En la PC que la arma**, una app pública aparece una sola vez: en el catálogo, con «La armas en esta PC» (la de escritorio por su carpeta de versiones, la de Android por su `paquete` igual al de un proyecto). El bloque Android (D-334) sigue mostrando solo las privadas.

### Las versiones nuevas
Cada versión nueva que arma esta PC de una app pública **sale sola** (Q-489, D-339): Iridium la sube después de cada armado que termina bien (`armar · abierta`) y al terminar cada turno de la IA (el APK lo arma el script de la receta de Android, que corre la IA), en segundo plano, y avisa solo si el repaso frena.
- **Cuándo sube:** la ficha del catálogo es la 2, la versión de esta PC es mayor que su `ultima` (la de escritorio o la de Android, cada una por su lado) y la cuenta de git es la dueña del catálogo. Una app que la ficha no trae no se suma sola: sumarla es Poner al día.
- **Qué sube:** el instalador o el APK nuevo, como en Subir una versión; en la ficha cambia solo `ultima` y vacía `cambios` (hablaba de la versión de antes). El nombre, la descripción, el ícono y las capturas no se tocan, ni lo editado sin publicar en esta PC. El commit: «Versión 2.0.1 de Gamma en la tienda».
- **Si frena** (o no se pudo repasar): no sube nada, lo anota en el registro (qué y dónde, nunca lo encontrado), muestra un aviso de Windows y el bloque de Ajustes dice «la 2.0.2 no subió sola: el repaso frena»; Poner al día muestra el repaso. Si falla en el medio, lo de arriba queda coherente y se retoma en el próximo intento.
- Una sola subida a la vez por proyecto.

### Estructura
| Pieza | Capa | Qué suma |
|---|---|---|
| `core/tienda.ts` | reglas puras | La ficha y el índice versión 2; escribir `latest.yml` y `android.json`; si una versión es mayor que otra; qué archivo viejo se borra |
| `core/repaso.ts` | reglas puras | Lo propio y lo de terceros de un APK |
| `infra/instaladores-tienda.ts` (nuevo) | red | La API de versiones de GitHub para el repo de instaladores: crear la versión, subir, renombrar y borrar archivos, borrar la versión con su etiqueta, crear el repo la primera vez |
| `infra/repaso-instalador.ts` | disco | Abrir un APK con 7-Zip |
| `infra/tienda.ts` | disco y red | Bajar `latest.yml`, `android.json` y el APK del repo de instaladores; la versión de los `.exe` instalados |
| `app/publicar-tienda.ts` | casos de uso | El bloque con privada o pública, la vista previa con Android, Publicar, Poner al día y Volver a privada con el repo de instaladores |
| `app/tienda.ts` | casos de uso | Actualizar, Mandar al celular y Dejar de mandar; juntar lo publicado con lo que arma esta PC |
| `puente/servidor.ts` | puente | Las apps mandadas desde la Tienda en `GET /api/apps` y su APK |
| `renderer/secciones/tienda/` y Ajustes › Este proyecto | ventana | Los textos y botones de arriba, con las piezas que ya están (no hay pieza nueva) |

### Seguridad
Sigue **P2**. Lo nuevo:
- **La sesión de GitHub sube archivos**: la clave sale del Administrador de credenciales, se usa en memoria solo para la API de subida del repo de instaladores y nunca se guarda ni va al registro, como al crear un repo (D-081).
- **Lo que se baja** del repo de instaladores pasa por lo mismo que antes: solo `https`, los tres dominios de GitHub, el tope de tamaño del archivo de datos y su huella comprobada antes de correrlo o mandarlo al celular. El `archivo` de `android.json` y el `path` de `latest.yml` tienen que ser un nombre sin carpetas.
- **Al celular** solo llega lo que elegiste mandar, por el canal cifrado de siempre (D-333), con su huella.
- **Nada privado sale**: el repaso corre sobre cada instalador y cada APK antes de subir, también en Poner al día y, si sale sola, en cada versión nueva.

### Pruebas
- **Vitest** (`tests/tienda/`): la ficha y el índice versión 2 (con escritorio, con Android, con los dos, sin ninguno, una versión 1 que se sigue leyendo); `latest.yml` y `android.json` que se escriben y se vuelven a leer; comparar versiones; el repaso de un APK armado en la prueba (una ruta en `assets/` frena, en `lib/` avisa); subir a un GitHub falso (la versión que no existe, el archivo que ya está, el hueco del renombre, lo que falla en el medio y se retoma, borrar lo viejo, Volver a privada); Actualizar con una versión mayor y con la app abierta; Mandar al celular con la huella buena y la mala, y lo que ve `/api/apps`.
- **Playwright** (`tests/e2e/tienda.spec.ts`, con `IRIDIUM_TIENDA_MUESTRA`): el bloque privado y Hacer pública hasta Volver a privada; una app de Android en el catálogo con Mandar al celular; Actualizar en la lista y en la ficha.
- **De verdad** (con tu primera publicación, Q-466): crear los dos repos, publicar una app y bajarla desde otra PC.

### Cambios en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `05-arquitectura.md` › Integraciones y Seguridad: el repo de instaladores, la API de subida y lo que se manda al celular desde la Tienda | Una integración nueva con GitHub (subir archivos) | D-338 |
| `puente/servidor.ts`: las apps de la Tienda en Apps del celular | Mandar al celular | D-338 |
