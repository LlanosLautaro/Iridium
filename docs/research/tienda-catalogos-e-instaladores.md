# Catálogos de apps en GitHub y cómo revisar un instalador por dentro

**Fecha:** 2026-12-06 · **Versiones:** electron-builder 26.18 (NSIS), `@electron/asar` 3.4.1, 7-Zip 24.09 (el `7za` de la caché de electron-builder), Windows 11 Pro 26300 · **Para:** frente Tienda (`modulos/tienda/investigacion.md`), y cualquier lugar donde Iridium publique algo hacia afuera (`pnpm publicar`, T-205).
**Fuentes:** S-12 (`spikes/S-12-tienda/`, medido en esta PC con el instalador de Iridium 1.9.62); la documentación de winget sobre manifiestos y el repositorio ([learn.microsoft.com/windows/package-manager/package/manifest](https://learn.microsoft.com/windows/package-manager/package/manifest), [/repository](https://learn.microsoft.com/windows/package-manager/package/repository)); la wiki de Scoop sobre manifiestos y `autoupdate` ([github.com/ScoopInstaller/Scoop/wiki/App-Manifest-Autoupdate](https://github.com/lukesampson/scoop/wiki/App-Manifest-Autoupdate)); la API de Homebrew ([formulae.brew.sh/docs/api](https://formulae.brew.sh/docs/api/)); los límites de GitHub ([docs.github.com › rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), [changelog del 2025-05-08](https://github.blog/changelog/2025-05-08-updated-rate-limits-for-unauthenticated-requests/)); la marca de internet y SmartScreen ([textslashplain.com, 2016](https://textslashplain.com/2016/04/04/downloads-and-the-mark-of-the-web/), [2023](https://textslashplain.com/2023/08/23/smartscreen-application-reputation-in-pictures), [learn.microsoft.com › smartscreen-reputation](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation)); el OCR de Windows ([learn.microsoft.com/uwp/api/windows.media.ocr](https://learn.microsoft.com/uwp/api/windows.media.ocr)). Notas propias, sin copiar texto.

## Cómo guardan sus fichas otros catálogos
| Catálogo | Dónde y cómo | La ficha | Cómo se valida | Cómo lo lee el cliente |
|---|---|---|---|---|
| **winget** (`microsoft/winget-pkgs`) | Un repo con una carpeta por app y por versión (`manifests/<letra>/<Editor>/<App>/<versión>/`) | YAML: la versión, el instalador (URL, `InstallerSha256`, tipo) y los textos por idioma; un solo archivo («singleton») si hay un instalador y un idioma | Cada *pull request* pasa una revisión automática (el esquema, baja el instalador y compara la huella, lo pasa por antivirus) y a veces una persona | No lee el repo: Microsoft arma un índice aparte (un paquete descargable) con todo el catálogo |
| **Scoop** (los *buckets*) | Un repo por bucket, un `.json` por app en `bucket/` | JSON: `version`, `url`, `hash` (SHA-256 sin prefijo), `bin`, y `checkver` + `autoupdate` para que un robot suba las versiones nuevas | `checkver`/`checkhashes` en el bucket; el esquema `schema.json` | Clona el repo con git y lee los archivos: no usa la API |
| **Homebrew** | `homebrew-core` (un `.rb` por fórmula) | Ruby, con la URL y su SHA-256 | Pruebas en cada *pull request* | Desde 2023 no clona: baja **un solo JSON con todo el catálogo** de `formulae.brew.sh` (un sitio estático) |

**Lo que comparten:** una ficha por app, chica y escrita a mano o por un robot; la huella del instalador al lado de su dirección; y un índice que se baja de una vez, sin la API. Ninguno guarda los instaladores en el repo del catálogo (apuntan a donde los publica cada app), que es lo que eligió D-281.

**Lo que no sirve para la Tienda:** el YAML de winget pide un editor, un identificador global y una revisión ajena; Scoop instala sin instalador (copia carpetas). La forma de Homebrew (fichas sueltas para escribir, un índice de una pieza para leer) es la que encaja.

## Leer un catálogo de GitHub sin sesión
- La **API de GitHub** sin sesión da **60 pedidos por hora por dirección de internet** (`X-RateLimit-Limit: 60`). En esta PC, el 2026-12-06, estaba en 0: lo gastan otras herramientas. Listar carpetas o leer la última versión de cada app por la API no va.
- **`raw.githubusercontent.com`** sirve un archivo del repo sin la API, con `Cache-Control: max-age=300` (un cambio se ve en hasta 5 minutos). Desde mayo de 2025 también tiene límites sin sesión, sin número publicado; para un archivo cada tanto no pesa.
- **`github.com/<dueño>/<repo>/releases/latest/download/<archivo>`** redirige al archivo de la última versión publicada sin pasar por la API (probado: 302 a la versión de ese momento). Con `latest.yml` da la versión, el nombre del instalador, su tamaño y su `sha512`.
- jsDelivr (`cdn.jsdelivr.net/gh/…`) sirve lo mismo con caché de 12 horas: muy lento para «saqué una app de la tienda».

**Para la Tienda:** el catálogo tiene un **índice de una pieza** (`catalogo.json` en la raíz, con todas las fichas) que Iridium baja de `raw.githubusercontent.com` al abrir la sección, con su `ETag` para no bajarlo si no cambió; las capturas se bajan al abrir una ficha. La última versión de cada app se lee de su `releases/latest/download/latest.yml`, solo al abrir su ficha o al instalar. Ningún paso usa la API, así que no hay límite que se gaste con el uso normal.

## Mirar adentro de un instalador de Electron
- electron-builder arma el instalador de NSIS con **un 7z adentro** (la app entera: el `.exe`, `resources/app.asar`, lo desempacado y los recursos). El `7za` que electron-builder ya baja en su caché lo **lista y lo saca sin instalar nada** (avisa «datos después del final»: es el resto del NSIS). No hace falta el 7-Zip completo.
- `resources/app.asar` va **sin comprimir** adentro del 7z y se lee con `@electron/asar` (`listPackage`, `extractFile`), que Iridium ya tiene.
- Medido con el de Iridium (399 MB; 1,25 GB desarmado): listar, menos de 0,1 s; sacar `app.asar`, 0,1 s; repasarlo entero (1186 archivos, 15 MB), 0,3–0,5 s; sacar y repasar todo lo demás, unos 7 s. Una app chica tarda mucho menos.
- **Qué escapa:** el texto comprimido adentro de un binario (un `.exe` de terceros, un `.pak` de Chromium) no se ve; lo que el instalador baja después de instalar, tampoco. Lo que importa (lo que escribió el proyecto) está en `app.asar` y en los recursos sueltos, legible.
- **Ruido:** buscar en las dependencias y en los binarios de terceros da falsos avisos (rutas de las máquinas que armaron esos `.exe`, el texto «BEGIN PRIVATE KEY» de quien sabe leer claves, palabras comunes que coinciden con el nombre de una carpeta). El repaso que frena tiene que mirar **lo propio** (`app.asar` sin `node_modules`, y los recursos que no vienen de un paquete) y solo avisar de lo demás.

## La huella del instalador
- `latest.yml` (el de electron-updater) lleva el `sha512` del instalador en base64. Calculado en esta PC sobre el de Iridium, coincide (0,8 s para 399 MB).
- Protege contra un instalador cambiado o roto **en el camino** o en otro lugar; no contra quien controla el repo de versiones, que escribe los dos. Para eso la ficha del catálogo podría guardar la huella de la versión que se publicó, a costa de tener que volver a publicar en cada versión (lo contrario de lo que pide la definición).

## SmartScreen y la marca de internet
- Windows marca lo que baja un navegador con un flujo oculto `Zone.Identifier` (la «marca de la web»), y **SmartScreen solo mira lo marcado**. Un programa que baja un archivo por su cuenta (como Steam, itch.io o electron-updater) no lo marca: el instalador corre sin el cartel. La Iridium instalada por su actualización no tiene la marca.
- Un instalador sin firma y con la marca muestra «Windows protegió su PC» con **Ejecutar de todas formas** escondido en «Más información». Con firma, el aviso sigue hasta que el certificado gana reputación.
- **Smart App Control** (Windows 11, apagado en esta PC) bloquea lo no firmado sin reputación aunque no tenga la marca; si alguien lo tiene prendido, una app sin firma de la Tienda no corre.
- **Para la Tienda:** que Iridium baje sin la marca es lo mismo que hace la actualización de cada app; la definición ya pide decir «no está firmada» antes de instalar. Si se quiere que Windows haga su revisión de siempre, Iridium puede escribir la marca él mismo (`Zone.Identifier` con `ZoneId=3` y la dirección de origen) antes de correrlo.

## El texto de las capturas
- `Windows.Media.Ocr` lee una imagen en la PC, sin instalar nada, desde Windows PowerShell 5.1 (con PowerShell 7 no carga): unos 0,3 s la primera vez y 30 ms por captura, en el idioma de Windows.
- Lee bien pero no perfecto (confunde «El» con «EI» y «lo» con «10»): no alcanza como garantía. Microsoft no dice que no salga a internet; la documentación lo da como parte de Windows y en la prueba respondió en 30 ms, pero no se midió con la red cortada.
- **Lo que protege de verdad** son las capturas con **datos de muestra** (de maquetas o de la app abierta con datos de prueba, como `tools/capturas.ts`); el OCR queda como segunda red que avisa.
