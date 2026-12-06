# Investigación del módulo: Tienda

**Fecha:** 2026-12-06
**Base:** las preguntas abiertas de `definicion.md`; S-12 (`spikes/S-12-tienda/`, medido en esta PC con el instalador de Iridium); notas generales en `research/tienda-catalogos-e-instaladores.md`.

## Preguntas y respuestas
| Pregunta (de la definición) | Respuesta | Fuente | Estado |
|---|---|---|---|
| Cómo guardan sus fichas otros catálogos en GitHub, cómo se validan y cómo se leen sin la API | winget, Scoop y Homebrew guardan una ficha chica por app con la dirección del instalador y su huella, y nunca el instalador. Se validan con un esquema y una revisión al subir. Los clientes no usan la API: Scoop clona el repo y Homebrew baja **un solo archivo con todo el catálogo**. La API sin sesión da 60 pedidos por hora y en esta PC estaba en 0; `raw.githubusercontent.com` sirve un archivo sin la API (se ve un cambio en hasta 5 minutos), y `releases/latest/download/latest.yml` da la última versión de una app sin la API | winget, Scoop, Homebrew, GitHub | resuelta |
| Cómo mirar adentro de un instalador (NSIS con `app.asar`): qué se lee sin instalarlo, cuánto tarda y qué escapa | El instalador de electron-builder es un 7z adentro de NSIS: el `7za` que ya baja electron-builder lo abre sin instalar, y `app.asar` se lee con `@electron/asar`. El de Iridium (399 MB): `app.asar` repasado en menos de 1 s, todo en unos 7 s. Escapa el texto comprimido adentro de binarios de terceros; lo que escribió el proyecto se lee entero | S-12 | resuelta |
| El texto de las capturas: ¿se lee en la PC, o alcanza con datos de muestra? | El OCR de Windows lee una captura en 30 ms, sin instalar nada, pero se equivoca en letras («El» → «EI»): sirve como aviso, no como garantía. Lo que protege son las capturas con datos de muestra | S-12 | resuelta |
| La huella del instalador: ¿se comprueba con la de `latest.yml`? | Sí: el `sha512` de `latest.yml` es el del instalador, en base64 (0,8 s para 399 MB). Protege del cambio en el camino, no de quien maneja el repo de versiones | S-12 | resuelta |
| SmartScreen: qué ve quien instala una app sin firma bajada desde Iridium | SmartScreen solo mira lo que tiene la marca de internet, que pone el navegador. Bajado por Iridium no la tiene y no sale el cartel, igual que con la actualización de cada app (la Iridium instalada no la tiene). Smart App Control, si está prendido, bloquea lo no firmado igual | S-12, MOTW | resuelta |

## Lo que se recomienda para el diseño técnico
1. **El catálogo como Homebrew:** una carpeta por app (`apps/<id>/ficha.json` y sus capturas) que se escribe al publicar, y un **índice de una pieza** (`catalogo.json` en la raíz, con todas las fichas sin las capturas) que Publicar rehace en el mismo commit. Iridium baja solo el índice al abrir la Tienda, de `raw.githubusercontent.com`, con su `ETag`; sin internet, el último que vio (el Should). Sin la API de GitHub en ningún paso.
2. **La ficha:** nombre, descripción, ícono, capturas, el repo de versiones (`dueño/repo`), quién la publica y el texto aprobado de qué cambió. **No** guarda la versión ni la huella: se leen de `releases/latest/download/latest.yml` de su repo al abrir la ficha o al instalar, para que una versión nueva no obligue a publicar otra vez (criterio de éxito). Se revisa con `zod`, el mismo esquema en Publicar, en la Tienda y en el control.
3. **Instalar:** baja `latest.yml` y el instalador que nombra, solo de `github.com/<repo de la ficha>/releases/…` (la condición de la definición), comprueba el `sha512` y recién ahí lo corre con tu clic. El repo de versiones es del mismo autor que la ficha, así que la huella de `latest.yml` alcanza; guardar la huella en la ficha obligaría a publicar en cada versión.
4. **El repaso de privacidad** sobre el instalador, con el `7za` de electron-builder (si falta, el que trae Iridium) y `@electron/asar`:
   - **Frena** con lo que aparezca en **lo propio** (`app.asar` sin `node_modules` y los recursos que no vienen de un paquete): la carpeta de proyectos, la carpeta del usuario, el correo de git, el nombre de otro proyecto y las claves con forma de clave. Lo mismo en la ficha y el texto de qué cambió.
   - **Avisa sin frenar** de lo de las dependencias y los binarios de terceros (ahí hay rutas de quien los armó y palabras comunes).
   - **Los nombres de otros proyectos** se buscan solo si no son una palabra común: uno que aparece también en las dependencias (como «Tests» o «Scripts») no sirve para frenar y se salta.
   - Dice qué encontró, en qué archivo y cuántas veces, sin copiar el texto a ningún registro.
5. **Las capturas:** salen con datos de muestra (de las maquetas o de la app con datos de prueba). El OCR de Windows las lee antes de publicar y avisa si encuentra algo de la lista; no frena solo por el OCR, que se equivoca.
6. **SmartScreen:** para que Windows haga su revisión de siempre, Iridium escribe la marca de internet al instalador que baja (con la dirección de origen) antes de correrlo; así quien instala ve el mismo aviso que si lo bajara del navegador. Si Smart App Control lo bloquea, la ficha lo dice en vez de fallar callada.
7. **El mismo repaso para Iridium:** `pnpm publicar` debería pasarlo por su propio instalador y sus notas de versión (T-205).

## Recursos reutilizables
| Recurso | Qué resuelve | Licencia | Actividad | Uso decidido |
|---|---|---|---|---|
| `7za` (7-Zip) | Abrir el instalador sin instalarlo | LGPL (con unRAR aparte) | 24.09, viene con electron-builder | Se usa como programa aparte (no se enlaza: la LGPL no condiciona) |
| `@electron/asar` | Leer `app.asar` | MIT | 3.4.1, ya en Iridium | Se usa |
| `zod` | Revisar la ficha | MIT | Ya en Iridium | Se usa |
| `Windows.Media.Ocr` | Leer el texto de las capturas | parte de Windows | Windows 10 y 11 | Se usa como segunda red, por Windows PowerShell 5.1 |
| `latest.yml` de electron-updater | La versión y la huella de cada app | MIT (electron-builder) | Ya lo escribe la receta | Se usa |
| winget / Scoop / Homebrew | Formas de catálogo | abiertos (código libre) | Activos | Solo referencia (la forma de Homebrew) |

## Spikes realizados
| ID | Pregunta | Resultado | Ubicación |
|---|---|---|---|
| S-12 | ¿Se repasa un instalador de Electron por dentro sin instalarlo, cuánto tarda y qué encuentra? ¿Windows lee el texto de una captura? ¿La huella de `latest.yml` es la del instalador? | Sí, con el `7za` de electron-builder: `app.asar` en menos de 1 s, todo en unos 7 s para 399 MB. Encontró dos nombres de proyectos del usuario en lo armado de Iridium (T-205). El OCR lee en 30 ms pero se equivoca. La huella coincide | `spikes/S-12-tienda/` |

## Impacto en la definición
- **Nada de lo prometido cambia.** El repaso del instalador por dentro, la huella y leer el catálogo sin sesión se pueden hacer; S-12 los midió.
- **Se precisa:** el repaso frena por lo propio y solo avisa por lo de terceros (si frenara por todo, ninguna app de Electron pasaría); las capturas se protegen con datos de muestra y el OCR avisa.
- **Se suma para decidir en la UX:** que Iridium ponga la marca de internet al instalador, para que quien instala vea el aviso de Windows (lo que la definición da por hecho en Won't › Firmar).
- **Hallazgo fuera del frente:** el instalador de Iridium que ya se publica lleva dos nombres de proyectos del usuario (T-205).
