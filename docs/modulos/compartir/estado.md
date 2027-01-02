# Estado del módulo: Compartir

**Tipo:** sección
**Última actualización:** 2027-01-02
**Nivel de protección:** hereda P2; el repo es público desde el 2026-11-16 (D-132).
**Toca:** `tools/publicar.ts` · `tools/repaso.ts` · `tools/instalador.ts` · `src/main/core/repaso.ts` · `src/main/infra/publicar-sola.ts` · `src/main/infra/actualizador.ts` · `src/compartido/actualizar.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-90: A, D-069) | `propuesta.md` |
| 2. Definición | hecho | `definicion.md` |
| 3. Investigación | hecho (Q-91: A, D-070) | `investigacion.md` |
| 4. UX | hecho (CO-1, CO-2 y CO-4) | `ux.md` |
| 5. Diseño técnico | hecho (CO-I1, CO-I2, CO-I4, CO-I5 y CO-I6) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (CO-I1, CO-I2, CO-I4, CO-I5 y CO-I6 usan el chip, el aviso, la fila de Ajustes y los botones que ya existen) | — |
| 7. Construcción | hecho (CO-I1, CO-I2, CO-I4, CO-I5 y CO-I6 aprobadas; CO-I3 hecha) | este archivo |
| 8. Calidad | hecho (con el hito 8, `08-calidad.md`; portón aprobado en Q-108) | este archivo |
| 9. Lanzamiento | hecho (con el hito 9, `09-lanzamiento.md`; portón aprobado en Q-111) | este archivo |

## En qué estamos ahora
2027-01-02, T-478 hecho: tocar Esperar en el cartel de reiniciar ya no lo trae otra vez, y el cartel no sale solo. La barra dice qué falta e Iridium se reinicia cuando no se corta nada. Vale desde el próximo armado.

2027-01-01, T-473 hecho: actualizar con Iridium cerrado ya no vuelve a crear su acceso directo en el escritorio; en una instalación de cero se sigue creando. La novedad del framework se lo pide a los proyectos con Tauri. Vale desde el próximo armado.

2026-12-31, T-412 hecho: el repaso de lo privado ya no toma palabras comunes por nombres de proyectos (D-466) e Iridium avisa si una versión no pudo salir. Ya salen de verdad: la primera fue la 1.20.126 y el 2027-01-01 GitHub ofrece la 1.20.270 como última. Se comprueba en las versiones del repo en GitHub, con `noSalio: null` en `release/publicar-resultado.json` o con «Listo:» al final de `release/publicar.log`.

La construcción y la calidad (hito 8) están completas. Lanzado con el hito 9 (Q-111, 2026-11-02): el módulo está en uso y sigue con la operación del proyecto (hito 10). Con Q-103, la versión de Iridium pasó a su propia sección, Ajustes › Acerca de, al final.

2026-11-04, a pedido del usuario: las copias compartidas se actualizan solas desde GitHub (D-085, CO-I7). Publicada la primera versión (`aca3668`) y probada de punta a punta con `tools/probar-compartida.ts`. Con Q-123 (A): repo privado y la otra persona como colaboradora; la copia avisa si falta iniciar sesión en GitHub. Publicada `c012989` y probada de nuevo.

2026-11-16, a pedido del usuario: el repo pasó a público (D-132), así que la otra persona no necesita invitación (Q-126 sin efecto) y la copia del usuario sigue sin actualizarse desde GitHub. Con Q-185 (2026-11-19) se publicó una versión al día y la otra persona la abrió sin avisos de GitHub.

2026-11-22, T-111: CO-I9 arregló el actualizador trabado y dejó rastro de lo que le pasa a la ventana. Con Q-255 (A, D-171), CO-I10: Iridium se instala como una app y se actualiza con electron-updater; el actualizador propio de las copias compartidas se fue. El 2026-11-24 la otra PC lo instaló y abre normal (Q-270): CO-I10 y T-111, hechos.

2026-11-20, a pedido del usuario: CO-I8 (D-161, T-37). Cada versión publicada trae sus piezas y las copias bajan solo la app (unos 2 MB) cuando Electron y Claude Code no cambiaron. Probado publicando dos versiones (Q-225): la otra PC bajó solo la app.

## Ruta
- [x] Armar una copia de Iridium para otra persona
- [x] Hacer público el repo para que se actualice sola
- [x] Publicar una versión al día (Q-185)
- [x] Achicar el .zip de cada versión (T-37, CO-I8; probado en Q-225)
- [x] Que la otra PC no quede en negro (T-111, CO-I9)
- [x] Instalar Iridium como una app que se actualiza sola (T-111, CO-I10; Q-270)
- [x] Numerar las versiones 1.0.x (T-121, D-182)
- [x] La lista de cambios de cada versión (T-38, D-192)
- [x] Tu Iridium instalado como el de la otra PC (CO-I11, D-198; Q-306)
- [x] Que las versiones vuelvan a salir a GitHub, y que avise si una no pudo (T-412)
- [x] Que actualizar Iridium no vuelva a crear su acceso directo, y avisar a los proyectos con Tauri (T-473)
- [x] Ver que tu otra PC se actualice sola (Q-606)
- [x] Que tocar Esperar no traiga otra vez el cartel de reiniciar (T-478)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| CO-I1 | Iniciar sesión en Claude desde Iridium (el aviso de la conversación, el del marco y Ajustes › IA) | hecho, aprobada (Q-94, 2026-10-31) |
| CO-I2 | Versión nueva lista: se arma con Iridium abierto y entra al cerrar o con Reiniciar ahora; mueve `main` | hecho, aprobada (Q-97, 2026-11-01) |
| CO-I3 | GitHub privado con `dev` y `main` | hecho (2026-10-31, D-070) |
| CO-I4 | Elegir la carpeta de proyectos en Ajustes | hecho, aprobada (Q-98, 2026-11-01) |
| CO-I5 | La versión de Iridium y cuándo se armó, en Ajustes › Acerca de (Q-103) | hecho, aprobada (Q-102, 2026-11-01) |
| CO-I7 | Versiones para compartir: `pnpm publicar` y la copia compartida que las baja y las pone al cerrar (D-085); con el repo privado, el aviso para iniciar sesión en GitHub (Q-123) | hecho, probada con GitHub (2026-11-04); con el repo público (D-132) no hace falta invitar |
| CO-I6 | Hay cambios sin armar: Iridium ofrece Armar (Q-99 B, D-071) | hecho, aprobada (Q-102, 2026-11-01) |
| CO-I8 | Achicar lo que se baja en cada versión: las piezas (D-161, T-37) | hecho (probada publicando, Q-225) |
| CO-I9 | La otra PC en negro (T-111): el actualizador que se trababa con `app.asar` y las fallas de la ventana, al registro y a una pantalla | hecho (el instalador, Q-255, pasó a CO-I10; la prueba en la otra PC va con Q-256) |
| CO-I10 | Iridium instalado: el instalador y electron-updater (D-171, T-111) | hecho, aprobada (Q-270, 2026-11-24: la otra PC lo instaló y abre normal) |
| CO-I11 | El Iridium de esta PC instalado, con el instalador de cada armado (Q-304 A, D-198) | hecho, aprobada (Q-306, 2026-11-26: abre instalado, con sus datos, se actualiza y el navegador anda) |

## Log de iteraciones
### T-478 — «Esperar» no trae otra vez el cartel (E-222, 2027-01-02)
**Criterios de aceptación** (escritos antes de construir):
1. Con frentes trabajando y una versión lista, Actualizar muestra el cartel; al tocar Esperar se cierra y no vuelve a salir por esa espera, aunque una IA termine su turno y deje algo de fondo, o termine una y empiece otra.
2. Iridium se reinicia solo, con la versión nueva, cuando ninguna IA trabaja ni espera algo de fondo y no corre ninguna consola; antes no, y no corta nada.
3. Mientras espera, la barra de abajo dice que se reinicia solo y qué falta que termine.
4. El cartel no sale sin que el usuario toque algo: si pidió Actualizar y la versión queda lista un rato después con una IA trabajando, la espera sin preguntar.
5. Cancelar sigue como hoy: cierra el cartel y no reinicia. Después de Esperar, Actualizar vuelve a preguntar, y Cancelar ahí deja de esperar.
6. Cerrar con la X con una IA trabajando pregunta como siempre.

**La causa** (reproducida con el código de antes): la ventana pedía reiniciar cuando ninguna IA escribía, pero el proceso principal contaba además lo que dejaron de fondo y las consolas, y volvía a preguntar. El que salía solo era ese mismo, un rato después de Esperar, o el de una versión pedida con Actualizar que quedaba lista minutos más tarde.
**Hecho:** la espera la lleva `src/main/app/reinicio-esperado.ts` en el proceso principal, con la lista de lo que se cortaría de Actualizar solo; la versión pedida usa la misma. Los plazos de T-430 no cambian.
**Queda así:** con una consola que no termina nunca, espera hasta que la cierres; la barra la nombra.
**Probado:** `tests/t478-esperar.test.ts` (6) y `tests/e2e/t478-esperar.spec.ts` (4): el caso de los frentes, el de la consola y el de la versión pedida fallan con el código de antes, con el cartel de más. Las de cerrar, las consolas, actualizar y los plazos de T-430 pasan. Un evaluador aparte: `docs/evidencia/T-478.md`.

### T-473 — Actualizar no recrea el acceso directo (E-216, 2027-01-01)
**Criterios de aceptación** (escritos antes de construir):
1. Con Iridium ya instalado y cerrado, `tools/actualizar.ps1` le pasa `--updated` y `/S` al instalador.
2. Sin Iridium instalado, le pasa solo `/S`, y el acceso directo del escritorio se crea.
3. Con un instalador de verdad: si el acceso se guardó en una carpeta del escritorio, actualizar con Iridium cerrado pone la versión nueva, no lo vuelve a crear suelto y deja el guardado como estaba.
4. Los otros caminos que ponen una versión sobre otra (cerrar Iridium, «Actualizar», el reintento de la ventanita, la otra PC) también le dicen al instalador que es una actualización.
5. La novedad del framework para Tauri le toca a un proyecto con `tauri.conf.json` (en la raíz o en sus variantes de carpeta) y no a uno sin Tauri, y se entiende qué hay que hacer sin leer otra cosa que la receta que cita.

**Hecho:** `tools/actualizar.ps1` le pasa `--updated` al instalador si Iridium ya está instalado. Era el único camino sin él: al cerrar, con «Actualizar» y en la otra PC lo pasa electron-updater, y el reintento de la ventanita ya lo llevaba; `cambiar-version.ps1` mueve carpetas, no instala. La novedad alcanza a seis lugares de `tauri.conf.json`; en otra carpeta no llega (`Solo si:` no admite comodines).
**Queda así:** abrir a mano el instalador sobre una versión ya puesta vuelve a crear el acceso.
**Probado:** un evaluador aparte (`docs/evidencia/T-473.md`); `tests/t473-acceso-directo.test.ts`, que falla sin el arreglo; `tools/probar-acceso-directo.ts`, con instaladores de verdad y un escritorio de prueba: con `/S` solo el acceso vuelve, con `--updated` no.
**No anduvo:** correr ese ensayo desde la copia de un frente (rutas de más de 260 letras): va con `correr` y `carpeta: true`.

### T-412 — Las versiones vuelven a salir a GitHub (E-173, 2026-12-31)
**Criterios de aceptación** (escritos antes de construir):
1. Con un proyecto cuyo nombre es una palabra común («Mi Faro», «Cebra»), una guía de la Biblioteca que la usa como palabra («mi faro», «CEBRA») no frena la publicación.
2. Un nombre distintivo dentro de una guía frena, igual que la carpeta de proyectos, la del usuario, el correo y una clave.
3. El repaso sobre la app armada en esta PC, con sus proyectos reales, termina sin nada que frene; con un dato privado agregado en una copia temporal, frena.
4. El camino completo de publicar, contra un GitHub de mentira, termina bien y dice qué versión y qué archivos salen, sin subir nada a internet.
5. Con la app abierta, una publicación frenada muestra un solo aviso, en palabras simples, con el motivo y qué hacer, sin nombrar el proyecto ni mostrar lo privado.
6. Cerrado el aviso, no vuelve para esa versión, tampoco al abrir Iridium de nuevo; con otra versión frenada, aparece otra vez.
7. El aviso se quita solo cuando una versión sale.

**Hecho:** la causa eran nombres de proyectos que son palabras del diccionario. `core/repaso.ts` los cuenta solo escritos como nombre; el diccionario es aparte del texto que se repasa. Después había otro freno: el repaso del instalador miraba las notas sin descartar las palabras de las dependencias (frenó tres publicaciones); las notas las mira ahora solo el repaso de la app. `publicar.ts` deja cómo terminó y `VigiaPublicar` lo avisa. Si el instalador no se arma, el registro dice por qué.
**Probado:** los siete criterios, por un evaluador aparte (`docs/evidencia/T-412.md`); Vitest 4096, typecheck, lint y `tests/e2e/t412-no-salio.spec.ts`. El ensayo con lo armado ese día y los proyectos reales diría v1.20.0 con el instalador (503 MB), su `.blockmap` y `latest.yml`. Repetido el 2027-01-01 en la carpeta del proyecto: v1.20.316, con esos tres y los dos de la Biblioteca.
**No anduvo:** aplicar la regla nueva también al guardar en la Biblioteca (dejaba pasar un nombre en la ruta de una entrada): ahí sigue la de antes. Armar el instalador desde la copia de un frente: la ruta pasa de 260 letras y Windows no abre un archivo de electron-builder; se ensaya desde la carpeta del proyecto o un clon de ruta corta con el `origin` de GitHub (sin él no se escribe `latest.yml`).

### Arreglo y registros (2026-11-28)
- **La publicación sola (D-191) no corría nunca:** cada armado traía `sinGuardar: true`. **Causa:** electron-vite deja `electron.vite.config.<hora>.mjs` en la raíz mientras carga la configuración, y `tools/armado.ts` mira `git status` justo en ese momento. **Arreglo:** el archivo va en `.gitignore`; prueba en `t132-actualizaciones` (falla sin el arreglo). El arreglo anterior del mismo día (Rollup) no alcanzaba: la regla quedaba en «nunca» porque `sinGuardar` era siempre verdadero.
- **La 1.6.7 no entró al cerrar (12:38):** el instalador no la puso y no quedó rastro. **Registros nuevos:** el cierre se escribe antes de salir (se perdía), la ventanita anota en `registros/ventanita-<día>.log` y, si la versión no entra, qué seguía corriendo desde la carpeta de Iridium; cada armado guarda su log en `release/armados/` (20), `publicar.log` se suma y el registro dice por qué no se publica. Dónde mirar: `herramientas-ia.md` › Registros. La causa del cierre se ve con la próxima versión (Q-334).
- **Q-334, no anduvo:** la 1.6.9 tampoco entró, ni al cerrar ni con Actualizar (13:46 y 13:52); Iridium volvió a abrir la 1.6.4. La 1.6.4 no tiene los registros nuevos, así que la causa no quedó escrita. `tools/probar-instalador.ts` con instaladores de prueba en una carpeta aparte puso la versión nueva al cerrar y con Actualizar (solo falló su chequeo de «se abre sola»): el mecanismo anda y lo que traba es propio de esta instalación. Sin eventos de Windows (Defender, Code Integrity) que lo expliquen. **Arreglo:** si la versión no entró, la ventanita cierra lo que siga corriendo desde la carpeta de Iridium, corre ella misma el instalador bajado (`--updated /S`, y `--force-run` con Actualizar) y anota cómo terminó; recién si tampoco entra dice que no entró (prueba en `t128`). La 1.6.4 no lo trae: una instalación a mano (Q-336). La instalación de NSIS se rinde sola si en unos siete segundos sigue viendo algo corriendo desde su carpeta; con la ventanita, el reintento ya es con todo cerrado.
- **Q-336, todo bien (2026-11-28):** instalada a mano, el instalador terminó sin mensajes y Acerca de muestra una versión más alta que la 1.6.9. Desde esta, las versiones nuevas traen el reintento de la ventanita y los registros.
- De paso: dos rutas con `\a` en `tools/actualizar.ps1` estaban rotas (salían «releasectualizacion.log»).

### CO-I11 — El Iridium de esta PC, instalado (2026-11-26, Q-304 A, D-198)
- **Por qué:** la app de uso diario corría desde `release/win-unpacked` y cualquier cosa abierta desde ahí trababa la versión nueva (seis arreglos de lo mismo). Q-305: el arreglo del 2026-11-25 entró bien dos veces.
- **Hecho:** cada armado arma también el instalador en `release/instalador` y anota dónde está el código; con Iridium cerrado lo instala en el acto, abierto lo baja Iridium de esa carpeta (servida por él mismo) y entra al cerrar o con Actualizar, como en la otra PC. La app de `win-unpacked` abre la instalada y se cierra; publicar sola sube solo la versión en uso. Se va `pnpm acceso-directo`. Detalle en `diseno-tecnico.md` › Iridium instalado en esta PC.
- **Pruebas:** `tests/d198-instalada-aca.test.ts` (7); Vitest 1151 (1 omitida), typecheck y lint en verde.
### CO-I10 — Iridium instalado (2026-11-22, T-111, D-171)
- **Cerrada el 2026-11-24 (Q-270):** la otra PC instaló la `v1.0.0` con el instalador, abre normal con sus proyectos, tiene el acceso en el escritorio y en el menú Inicio, y se borró la carpeta vieja. Desde acá se actualiza sola. Con T-128 (D-187), al actualizar se ve la ventanita «Actualizando Iridium…» (`diseno-tecnico.md` › La ventanita).
- **Q-255:** A, el instalador con el actualizador estándar. Diseño en `diseno-tecnico.md` › Iridium instalado.
- **Hecho:** cada armado lleva un número (la fecha y la hora, `2026.1122.1700`). `pnpm publicar` arma el instalador desde la app ya armada (unos 45 s, 218 MB), le pone de dónde se actualiza y sube el instalador, su `.blockmap` y `latest.yml` (como borrador, y se publica al final). La copia instalada (la que trae `app-update.yml`, nunca la del usuario) mira a los 20 s y cada seis horas, baja sola solo lo que cambió y muestra el **Actualizar** de siempre; entra al cerrar, o en el acto con Actualizar, y se vuelve a abrir. Se fueron `version-github.ts`, las piezas, el aviso «Iniciá sesión en GitHub» y sus pruebas.
- **Probado de punta a punta** (`tools/probar-instalador.ts`, con otro nombre interno para no chocar con un Iridium instalado): instaló la versión A en una carpeta temporal, la abrió con datos aparte, bajó la B de un servidor de prueba (0,4 MB de 218: el `.blockmap` de la A sirvió), la puso al cerrar; después, de vuelta en la A, Actualizar la puso y la abrió sola. El instalador cierra solo los Iridium de su propia carpeta (no la app de uso diario). Desinstalada sin dejar nada en «Aplicaciones instaladas».
- **Pruebas:** `tests/d171-instalador.test.ts` (el número y que crece, `app-update.yml`, `latest.yml`, el número de un `app.asar` de verdad y el actualizador con un electron-updater falso).
- **Publicada** `v2026.1122.1004` (107f5f2), armada aparte sin tocar la app de uso diario: el instalador (218 MB), su `.blockmap` y `latest.yml` se bajan desde GitHub sin sesión. Q-256: instalarla en la otra PC.
- **Publicada** `v1.0.0` (da7a783, 2026-11-23), la primera con el número de D-182, armada aparte igual: como 1.0 es más bajo que 2026, reemplaza a la de arriba para instalar. Q-270 (en lugar de Q-256): instalar esa en la otra PC.
### CO-I9 — La otra PC en negro (2026-11-22, T-111)
- **Repetido acá:** la versión publicada (d1d1750) bajada de GitHub abre bien con datos limpios, con una copia de los datos de uso y con Chromium en otro idioma. La ventana negra depende de esa PC, y no quedaba rastro: Iridium no anotaba nada de lo que le pasa a la ventana.
- **Encontrado al simular la actualización:** desde CO-I8 una copia compartida no podía bajar ninguna versión. Dentro de Electron, el `fs` de Node trata cada `.asar` como una carpeta: al listar la versión armada contaba 922 archivos de adentro de `app.asar`, la huella nunca daba la publicada, y al pasar al `.zip` completo no podía borrar la carpeta a medio bajar (EBUSY: el propio listado dejó el `.asar` abierto). Cada intento siguiente fallaba igual. Las pruebas no lo veían porque Vitest corre en Node, sin esa capa. (Q-225 se probó con una copia ya armada; la otra PC no pudo haber tomado la pieza así.)
- **Arreglo:** las piezas y el actualizador usan `original-fs`, el `fs` sin esa capa, dentro de Electron (`piezas.ts` › fsReal); fuera de Electron, el de siempre.
- **Lo que le pasa a la ventana, al registro del día:** los errores de su consola (hasta cien por sesión), una carga fallida, un preload que falla, que no responda y que se caiga su proceso (en ese caso se vuelve a cargar una vez). Y si algo se rompe al dibujar, en vez de negro muestra «Iridium no pudo mostrar esta pantalla» con el error y **Volver a cargar** (`ui/FallaPantalla.tsx`, con el mensaje de error de siempre).
- **Verificado:** una copia armada con el arreglo, con un commit viejo, bajó de GitHub solo la pieza de la app de d1d1750, se reinició sola, el ayudante la puso, quedó idéntica a la publicada (las cuatro huellas) y abrió. La misma simulación con la versión publicada falla como se describe arriba.
- **Pruebas:** `tests/t111-asar.test.ts` (corre las piezas con el Electron del repo sobre una versión con un `.asar` de verdad: la lista como está en el disco y la borra entera; el `fs` de Electron sí ve adentro) y `tests/e2e/t111-falla.spec.ts` (una lista de proyectos rota: la pantalla de falla, el error en el registro y Volver a cargar; captura `t111-falla.png`).
- **Publicada** a2b8991 (2026-11-22), armada aparte sin tocar la app de uso diario.
- **La otra PC no se arregla sola:** su versión trae el actualizador trabado, así que la versión con el arreglo se instala a mano una vez (Q-254).
### CO-I8 — Las piezas de cada versión (2026-11-20)
- **Medido:** el `.zip` pesaba 296 MB; el código de Iridium son 11 MB y el resto es Electron y el Claude Code que viaja adentro. Comprimir con xz lo dejaba en 215 MB, tardando cuatro minutos y sin abrirse en el Explorador de algunas PC: descartado.
- **Hecho (D-161):** `pnpm publicar` sube, además del `.zip`, `piezas.json` (las huellas de Electron, Claude Code y la app) y la pieza de la app sola. La copia compartida con el mismo Electron y Claude Code baja solo eso, copia lo demás de la versión que usa y le escribe al programa la huella de la app nueva (electron-builder la graba en `Iridium.exe` en cada armado); si las huellas no dan, baja el `.zip` completo. La app trae solo los idiomas de Chromium en español y el inglés (45 MB menos).
- **Verificado:** dos armados reales seguidos (fuera de la app de uso diario) dieron la misma huella de Electron y de Claude Code. Empaquetados como `pnpm publicar` sin subir: el `.zip`, 271 MB; la pieza, 2,3 MB. Una copia instalada con el primero bajó solo la pieza del segundo desde un GitHub falso en 1,4 s y quedó idéntica byte a byte a la publicada. La app armada abre en español (`es-419`) sin errores.
- **Pruebas:** `tests/d161-piezas.test.ts` (las piezas, la huella del programa y cuatro casos con un GitHub falso: solo la app, Claude Code cambiado, una copia sin huellas y una pieza rota) y `d085-versiones-github.test.ts` al día.
- **Probado (Q-225):** publicadas dos versiones; la consola dijo «Completa: unos 271 MB · solo la app: unos 2 MB» y la otra PC tomó la segunda enseguida, bajando solo la app.
### CO-I1 — Iniciar sesión desde Iridium (2026-10-31)
- El motor suma `iniciarSesion`: abre `claude auth login --claudeai` del Claude Code que trae Iridium en una consola a la vista (si pide un código, se ve; si falla, queda abierta con el error) y, al cerrarse, Iridium vuelve a verificar. El motor falso «inicia sesión» en dos pasos.
- El chip de la barra es un botón, «Sin sesión de Claude · Iniciar sesión»; el aviso de la conversación tiene **Iniciar sesión** y Reintentar. Mientras tanto los dos dicen «Esperando el navegador…»; con sesión, el aviso pasa a verde («Ya tenés sesión en Claude») y Reintentar queda como principal.
- `pnpm claude …` corre ese Claude Code (para cerrar la sesión y probar).
- Verificado: la consola arranca el Claude Code de Iridium con la cuenta real (`auth status`); el login real queda para Q-93. Una prueba e2e nueva en `i6-uso.spec.ts` (chip, aviso, espera, sesión iniciada y Reintentar, con capturas `co1-*.png`); pasan las 433 de Vitest y las 49 de Playwright.

- **Q-93 (prueba):** con la sesión cerrada, Iridium seguía diciendo «Claude», los mensajes fallaban y el aviso no ofrecía Iniciar sesión (lo mismo que R-5); `/login` en el chat no anda (el SDK no tiene comandos) y el usuario prefiere el botón en la configuración. **Causa:** sin sesión, Claude Code seguía dando el email de la cuenta, y eso alcanzaba para «listo»; un turno fallido no cambiaba el estado del marco. **Arreglo:** la verificación pregunta también `claude auth status` (manda lo que dice), un turno sin sesión pone el chip y el aviso en «sin sesión» en el acto, y Ajustes › IA suma «Cuenta de Claude» con Iniciar sesión (o Cambiar de cuenta). Pruebas nuevas en Vitest y en `i6-uso.spec.ts`; verificado con el Claude Code real y una carpeta de cuenta vacía (da «sin sesión»). Pasan 434 de Vitest y 50 de Playwright.
- **Q-94 (prueba):** el usuario cerró la sesión, volvió a entrar desde Iridium y respondió desde la app: funcionó. CO-I1 aprobada.

### CO-I2 — Versión nueva lista (2026-11-01)
- `pnpm actualizar` arma en `release/nueva` sin tocar la app y la marca con `lista.json` al final; mueve `main` al commit armado y lo sube. Con Iridium cerrado la pone en el acto; abierto, la deja lista; con un Iridium anterior a CO-I2, lo cierra y reabre como antes.
- `tools/cambiar-version.ps1` (también dentro de la app armada) cambia las carpetas cuando nada corre desde la app y, con Reiniciar ahora, la abre. Anota en `release/actualizacion.log`.
- Iridium mira `lista.json` cada 5 s y muestra «Versión nueva lista · entra al cerrar» con **Reiniciar ahora** en la barra de estado; al salir lanza el ayudante. Reiniciar ahora pasa por F-6 («Reiniciar la frena», **Reiniciar igual**); Cancelar no reinicia.
- **Hallazgo:** lanzado directo, PowerShell muere con Iridium (Node ata los procesos hijos al suyo), y suelto, sin consola, no arranca: el ayudante se lanza con `cmd /c start` y la consola escondida.
- Verificado: con la app armada de verdad en una carpeta de prueba (otros datos, motor falso), armar con Iridium cerrado la puso en 31 s; con Iridium abierto, el aviso apareció solo y Reiniciar ahora la puso y la reabrió en un segundo (`actualizacion.log`). Pruebas nuevas: `co2-version-nueva.test.ts` (lectura de `lista.json`, el ayudante de verdad y el lanzamiento suelto) y `co2-version-nueva.spec.ts` (el aviso, Reiniciar ahora y F-6 con Cancelar; capturas `co2-*.png`). Pasan 455 de Vitest y 57 de Playwright (`r3-electron` falló una vez en la tanda completa; pasó sola y en la tanda siguiente).

### CO-I4 — Elegir la carpeta de proyectos (2026-11-01)
- Ajustes suma la sección **Proyectos** (después de Apariencia): «Carpeta de proyectos» con la ruta de ahora y **Cambiar…**. Usa el cuadro y el canal que ya tenía la grilla cuando la carpeta falta; no hizo falta nada nuevo del lado del proceso principal.
- Si la carpeta no está, la fila lo dice en rojo y Cambiar… pasa a principal; con la IA trabajando en algún proyecto, el botón se desactiva (una sesión de la carpeta anterior ya no podría recibir mensajes).
- Las pestañas de proyectos de la carpeta anterior quedan con el aviso de siempre («ya no está en la carpeta de proyectos»).
- Verificado con `co4-carpeta.spec.ts` (el cuadro de Windows reemplazado desde la prueba): ver la carpeta, Cancelar, cambiarla y que quede al volver a abrir; la carpeta que falta; el botón desactivado mientras la IA trabaja. Capturas `co4-*.png`. Pasan 455 de Vitest y 60 de Playwright.

- **Q-97 (reporte, 2026-11-01):** «no apareció nada». **Qué pasó:** el primer «Armar…» (09:46) funcionó (cerró, puso CO-I2, reabrió y movió `main`, `release/actualizacion.log`), pero CO-I2 no muestra nada hasta que hay una versión más nueva, y después de CO-I4 nadie volvió a armar: Iridium no se entera de los commits por sí solo. La prueba no lo dejaba claro. **Hecho:** armé con tu Iridium abierto (10:06): no lo cerró, movió `main` a a01b1b6 y tu Iridium registró «Versión nueva lista» a los dos segundos. Q-97 reescrita desde ahí; que Iridium arme solo queda para Q-99.

- **Q-97 (prueba, 2026-11-01):** el aviso, el commit con el mouse encima, Reiniciar ahora y armar desde Scripts con Iridium abierto: todo bien, sin cambios pedidos. CO-I2 aprobada.
- **Q-98 (prueba, 2026-11-01):** ver la carpeta, Cancelar y cambiarla de ida y vuelta: todo bien, sin cambios pedidos. CO-I4 aprobada.

### CO-I6 — Hay cambios sin armar (2026-11-01)
- **Q-99:** B, que Iridium lo ofrezca con un botón (D-071).
- `infra/sin-armar.ts` compara cada 10 s el último commit del código con `main` y con la versión lista; `actualizar.ps1` deja `release/armando.json` mientras arma (cuenta mientras su proceso vive). Armar corre `pnpm actualizar` en la consola de Scripts.
- La barra de estado muestra «Hay cambios sin armar» con **Armar**, «Armando la versión nueva…» mientras arma, y nada mientras la IA de ese proyecto trabaja.
- Verificado: contra el repo real detecta el commit que falta (2ddf210 contra `main` en a01b1b6). Pruebas nuevas: `co6-sin-armar.test.ts` (un repo de muestra de verdad: `main`, la versión lista, sin repo, y la marca con un proceso vivo y uno muerto) y `co6-sin-armar.spec.ts` (aparece al commitear, Armar, Armando, el paso a Versión nueva lista y que se esconde con la IA trabajando; capturas `co6-*.png`). Pasan 460 de Vitest y 62 de Playwright (una tanda de Vitest falló una vez sin poder reproducirlo: pasó en las cuatro siguientes).
- Armada a las 11:02 (a9d0601, `main` movida): tu Iridium la avisa abajo. Después commiteé el cierre de la sesión, que es lo que la versión nueva ofrece armar (Q-100).

- **Q-100 (prueba, 2026-11-01):** el aviso al reiniciar, Armar, Armando, el paso a Versión nueva lista y que se esconde con la IA trabajando: todo bien, sin cambios pedidos. CO-I6 aprobada.

### CO-I5 — La versión a la vista (2026-11-01)
- Al armar la ventana (`electron.vite.config.ts`) queda escrito con qué se armó: la hora, el commit, su primera línea y si había cambios sin commitear. Ajustes › Proyectos lo muestra en «Versión de Iridium», debajo de la carpeta; en modo desarrollo dice «los cambios en vivo, sin armar».
- Verificado con una prueba nueva en `co4-carpeta.spec.ts` (el número, el commit y la fecha de hoy en la app que arma `pnpm e2e`; captura `co5-version.png`). Pasan 460 de Vitest y 63 de Playwright.
- **El fallo intermitente de Vitest** (anotado en CO-I6) era la prueba del ayudante de CO-I2: borraba su carpeta temporal mientras el ayudante, que corre desde ahí, seguía unos segundos más (EBUSY). La prueba ahora espera a poder borrarla; la app no cambia (pasó tres tandas seguidas).
- **Acentos rotos en el aviso (encontrado al armar, de CO-I2):** el mensaje del commit que guarda `lista.json` (el que se ve al pasar el mouse por «Versión nueva lista») salía «versi├│n». **Causa:** PowerShell leía la salida de git con la página de códigos de la consola. **Arreglo:** `actualizar.ps1` la lee en UTF-8; la versión ya armada (18fdadb) quedó corregida a mano. **Prueba:** Q-101.
- Armada a las 11:21 (18fdadb, `main` movida).
- **Q-101 (reporte, 2026-11-01):** «no puedo actualizar ni desde el botón ni desde el script, ni reiniciándolo; solo cierra Iridium». **Qué pasaba:** armar andaba (la versión de las 11:33 estaba lista), pero el ayudante que la pone se cortaba al empezar, sin anotar ni volver a abrir Iridium; desde las 10:43 no entró ninguna versión (la app seguía en a01b1b6, CO-I4; Q-100 se marcó sin poder verse). **Causa:** al cerrarse el Iridium de las 09:46 quedó vivo un proceso interno suyo (el servicio de red de Electron), sin ruta legible para Windows, así que el ayudante no lo veía; cuando a las 10:43 esa versión pasó a `release/anterior`, ese proceso siguió trabando su `Iridium.exe`, y cada cambio posterior fallaba al borrar `anterior` (con «Stop», sin anotar). **Arreglo:** cerré ese proceso (de una versión cerrada hacía dos horas) y borré `anterior`; el ayudante ahora reconoce los procesos también por la línea de comando, cierra los internos que quedaron sin su Iridium, lleva la versión vieja a una carpeta `anterior-<fecha>` nueva cada vez (una trabada no frena), borra las viejas cuando puede y anota cualquier falla (y abre Iridium igual si correspondía). **Prueba:** dos nuevas en `co2-version-nueva.test.ts` (un proceso suelto corriendo desde la versión anterior; un archivo trabado por otro programa) y Q-102. Pasan 462 de Vitest y 63 de Playwright (`d060` falló una vez en la tanda completa y pasó tres veces sola: anotado para el hito 8). Armada a las 11:46 (5c2ab65).
- **Q-102 (prueba, 2026-11-01):** el commit y los acentos en el aviso, Reiniciar ahora (cerró y volvió a abrir sola), la versión en Ajustes › Proyectos, y «Hay cambios sin armar» con Armar hasta «Versión nueva lista»: todo bien. CO-I5 y CO-I6 aprobadas (CO-I6 se vio recién acá). La pregunta sobre dónde va la versión quedó sin responder: pasa a Q-103.
- **Q-103 (consulta, 2026-11-01):** «"Acerca de" estaría bien»; sobre el nombre «Proyectos» no dijo nada, así que queda. **Hecho:** Ajustes suma al final la sección **Acerca de** (con un ícono de información) y «Versión de Iridium» se mudó ahí; en Proyectos queda solo la carpeta. La prueba de CO-I5 en `co4-carpeta.spec.ts` la busca en Acerca de (captura `co5-version.png`). Se ve en tu Iridium cuando armes la versión que lo trae; lo mirás en el recorrido de la tanda 7.

### CO-I3 — GitHub privado (2026-10-31)
- `master` pasó a `dev` y `main` nació en el mismo commit; las dos están en `LlanosLautaro/Iridium`, que sigue privado (desde afuera da 404). Git ya tenía guardada la cuenta: no hizo falta el paso a mano.

## Próximo paso
Nada en curso: el frente sigue en operación y recibe lo que aparezca.
