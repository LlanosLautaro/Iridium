# S-12 — Repasar un instalador por dentro y leer el texto de una captura (descartable)

T-182, frente Tienda, paso 3 (`docs/modulos/tienda/investigacion.md`). Preguntas: ¿se puede mirar adentro de un instalador de Electron (NSIS de electron-builder) sin instalarlo, cuánto tarda y qué encuentra un repaso de privacidad? ¿Windows lee el texto de una captura sin servicios de afuera? ¿La huella de `latest.yml` sirve para comprobar el instalador?

- `repaso.cjs` (`salida.json`, solo `app.asar`; `salida-todo.json`, con `--todo`, todo el instalador): abre el instalador con el 7-Zip que trae electron-builder (`7za.exe` de su caché), saca `resources/app.asar`, lo lee con `@electron/asar` y busca la carpeta de proyectos, la carpeta del usuario, otras carpetas de usuario, el correo de git, los nombres de las carpetas de proyectos (menos la propia) y claves (GitHub, Anthropic/OpenAI, AWS, claves privadas), además de archivos sensibles por su nombre. La salida dice el tipo, el archivo y cuántas veces, nunca el texto (D-082).
  Correr: `node spikes/S-12-tienda/repaso.cjs <instalador.exe> --proyectos <carpeta de proyectos> --propio <carpeta del proyecto> [--todo]`.
- `ocr.ps1`: el reconocimiento de texto de Windows (`Windows.Media.Ocr`) sobre una imagen, con Windows PowerShell 5.1 (con PowerShell 7 no carga).
  Correr: `powershell -NoProfile -File spikes/S-12-tienda/ocr.ps1 <imagen.png>`.

Resultado (2026-12-06, el instalador de Iridium 1.9.62, 399 MB, electron-builder 26.18):
- **El instalador se abre sin instalar:** electron-builder guarda la app como un 7z adentro del `.exe` de NSIS, y `7za` lo lista directo (aviso: «datos después del final», el resto de NSIS). Listar, 33–68 ms; sacar solo `app.asar` (guardado sin comprimir, 15 MB), 112 ms; sacar todo (1,25 GB), 3,3 s.
- **Repasar:** los 1186 archivos de `app.asar`, 0,3–0,5 s; los 182 de afuera (1,25 GB, con `claude.exe` y `codex.exe`), 3,5 s. Todo junto, menos de 8 s.
- **Lo que encontró:** ni la carpeta de proyectos, ni la carpeta del usuario, ni el correo, ni claves de verdad. Sí **dos nombres de proyectos del usuario en el código propio**, adentro de los mensajes de commit que la versión lleva para Novedades y de un comentario del código que quedó en lo armado (T-205). Falsos avisos: los nombres que son palabras comunes (carpetas llamadas como una palabra en inglés que también usa cualquier biblioteca), la «clave privada» en `claude.exe` (el texto que reconoce el formato, no una clave) y carpetas de usuario de las máquinas que armaron los `.exe` de terceros.
- **La huella:** el SHA-512 del instalador (806 ms para 399 MB) es igual al `sha512` de `latest.yml`, en base64.
- **El instalador no está firmado** (`Get-AuthenticodeSignature`: NotSigned). La Iridium instalada por la actualización (electron-updater) no tiene la marca de internet (`Zone.Identifier`): Windows no la pasó por SmartScreen. Smart App Control está apagado en esta PC.
- **OCR:** una captura de 1674×260, 0,25–0,3 s para cargar el motor y 27–32 ms para leer, en español, sin instalar nada. Lee bien pero no perfecto («El» sale «EI», «lo» sale «10»): sirve como segunda red, no como garantía.
