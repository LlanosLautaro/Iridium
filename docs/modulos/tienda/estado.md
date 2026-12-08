# Estado del módulo: Tienda

**Tipo:** sección (una tienda pública para las apps hechas con Iridium; T-182)
**Última actualización:** 2026-12-08
**Nivel de protección:** hereda P2 (puede subir: publica hacia afuera; se ve en la propuesta)
**Toca:** `src/main/core/tienda.ts` · `src/main/core/repaso.ts` · `src/main/herramientas/iridium-repaso.ts` · `src/main/infra/privado-de-la-pc.ts` · `recursos/herramientas/` · `tools/armar-repaso.mjs` · `src/main/app/tienda.ts` · `src/main/infra/tienda.ts` · `src/main/infra/repaso-instalador.ts` · `src/main/infra/ocr.ts` · `src/renderer/secciones/tienda/` · `recursos/tienda/` · `tests/tienda/` · `tests/e2e/tienda.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (D-281) | `propuesta.md` |
| 2. Definición | hecho (Q-433 A, D-303) | `definicion.md` |
| 3. Investigación | hecho (S-12) | `investigacion.md` |
| 4. UX | hecho (Q-451, D-312: como está, con la marca de internet) | `ux.md` |
| 5. Diseño técnico | hecho (D-295; las versiones nuevas, D-304) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (la Tira de capturas, PZ-19; las maquetas `tienda-*.html`) | `docs/diseno/piezas.css` |
| 7. Construcción | en curso (el repaso, la lectura del catálogo, el repaso del instalador y el de cada app al publicar; la sección para ver e Instalar, hechos; siguen Publicar y Sacar) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-04 (D-272)** con T-182: un lugar público donde cada proyecto hecho con Iridium publica su app (su ficha, capturas y la versión para bajar) y una sección para verlas e instalarlas. Empieza por la propuesta.

**2026-12-05, la propuesta** (avance solo): escrita en `propuesta.md`, con cuatro cosas para elegir: qué se publica (la app armada, también el proyecto o también plugins), dónde vive (un repo público que es solo el catálogo, todo en ese repo o adentro del de Iridium), quién sube (solo el usuario, otros con su visto bueno o cualquiera) y cómo se cuida lo privado (nada sale solo, vista previa y un repaso automático que frena si encuentra rutas, nombres de otros proyectos o claves). Recomendado: la app armada, un repo-catálogo y solo el usuario. Espera Q-409.

**2026-12-05, el avance solo tomó la definición antes de Q-409**: el paso no nombraba la pregunta y por eso parecía libre. No la escribí (el alcance es tuyo); ahora el paso cita Q-409 y espera tu respuesta: con ella, va solo.

**2026-12-06, la definición** (avance solo): escrita en `definicion.md` con el mínimo de D-281. Must: el repo-catálogo público (se crea una vez, con tu ok), **Publicar en la tienda** desde cada app de escritorio que ya publica sus versiones (si no, cita el pedido a la IA del proyecto), con vista previa y el repaso de privacidad que frena sin «publicar igual»; la sección **Tienda** con **Instalar** (comprueba la huella del instalador) y **Sacar de la tienda**. Sigue P2, con condiciones para Instalar. Tres términos nuevos al glosario. Falta tu visto bueno y quién ve la sección: Q-433.

**2026-12-06, la investigación** (avance solo, S-12): en `investigacion.md` y `research/tienda-catalogos-e-instaladores.md`. El catálogo va como Homebrew: una ficha por app y un índice de una pieza que Iridium baja sin la API de GitHub (que sin sesión da 60 pedidos por hora); la versión y la huella se leen del `latest.yml` de cada app. El instalador se repasa por dentro sin instalarlo, con el 7-Zip que ya trae electron-builder: el de Iridium, en unos 7 s; el repaso frena por lo propio y solo avisa por lo de terceros. Las capturas, con datos de muestra; el OCR de Windows avisa. Al probarlo con el instalador de Iridium encontró dos nombres de tus proyectos en lo que ya se publica: T-205.

**2026-12-06, el diseño técnico** (avance solo, D-295): en `diseno-tecnico.md`. El catálogo es un repo público con una carpeta por app y un índice que Iridium baja sin la API y recuerda para verlo sin internet; la versión y la huella de cada app salen de su `latest.yml`, así una versión nueva no pide publicar otra vez. Instalar baja solo de GitHub, comprueba la huella y espera tu clic. Publicar trabaja sobre un clon del catálogo con tu sesión de git y solo lo ve la cuenta dueña. El repaso es una pieza propia que frena por lo propio y avisa por lo de terceros, sin guardar nunca lo encontrado, y la usa también `pnpm publicar` (T-205); Iridium lleva su propio 7-Zip. Queda para vos cómo se repasan las versiones siguientes de una app: Q-435.

**2026-12-06, tus respuestas:** la definición va así y la Tienda se ve en la Iridium de todos (Q-433, D-303); cada versión nueva de una app de la tienda pasa el repaso en su script de publicar y no sube si frena (Q-435, D-304). Sigue solo el diseño de cómo se publica y cómo se ve.

**2026-12-07, la UX** (avance solo): en `ux.md`. La Tienda es la quinta sección del inicio (`Ctrl+5`): una fila por app con su estado («Instalada», «La armás en esta PC») y, al abrirla, su ficha con las capturas, la versión, quién la publica y el aviso de lo que va a mostrar Windows antes de **Instalar**. Publicar va en Ajustes › Este proyecto › En la tienda (solo para el dueño y en apps de escritorio): una ventana con lo que editás a la izquierda, la ficha como se va a ver a la derecha y el repaso abajo, que frena sin «publicar igual» y ofrece pedirle el arreglo a la IA. Recomendé que Iridium le ponga la marca de internet al instalador; lo decidís en Q-451. Hace falta una pieza nueva, la tira de capturas (paso 6).

**2026-12-07, las maquetas y la tira de capturas** (avance solo): en Diseño, cuatro pantallas de la Tienda (`tienda.html`, `tienda-vacia.html`, `tienda-app.html` y `tienda-publicar.html`), con la Tienda como quinta sección del inicio. En la ficha de una app, la tira de capturas se desplaza de costado y un clic abre la grande sobre la app oscurecida, con ← y → para pasar y Esc para cerrar; **Instalar** recorre «Bajando N %», «Comprobando…», «Instalando…» e «Instalada» con **Abrir**, y el `…` tiene Poner al día y Sacar de la tienda con su confirmación. Publicar se ve con el instalador que frena: Publicar apagado con la razón al lado, **Pedir a la IA que lo saque** y los avisos plegados. La tira es una pieza nueva del sistema (PZ-19, en las dos hojas de piezas, con `--alto-captura` y `--alto-captura-chica`); su versión chica, la de Publicar, se ordena arrastrando y saca con la ✕. «Instalada» y «La armás en esta PC» van en gris, no en verde: el color queda para lo que espera o falla. Las mirás junto con la UX en Q-451.

**2026-12-07, el repaso y el catálogo sin pantallas** (avance solo): Iridium ya sabe leer la Tienda, aunque todavía no se ve. Baja el índice del catálogo sin sesión ni la API de GitHub, lo recuerda para mostrarlo sin internet (con el día que lo viste) y no lo pisa si llega roto; trae la ficha entera de una app y su última versión de su `latest.yml`, sin seguir una redirección fuera de GitHub; baja los íconos y las capturas solo si son imágenes de verdad y de hasta 2 MB, y borra las de las apps que salieron; y dice qué apps están instaladas en la PC. Las fichas pasan por su esquema con los largos máximos; una de una Iridium más nueva se ve sin Instalar. El repaso de privacidad suma lo que pide la Tienda: las rutas en UTF-16 de los `.exe` y `.dll`, los archivos con nombre de clave, qué es propio y qué de terceros en una app armada (lo de terceros solo avisa) y al registro solo la cantidad de cada tipo. 36 pruebas con un GitHub falso (`tests/tienda/`), sin pedidos afuera.

**2026-12-07, el repaso del instalador por dentro** (avance solo): Iridium abre el instalador de una app con 7-Zip en una carpeta temporal, sin instalarlo, y repasa cada archivo: los sueltos y los de adentro de `app.asar`. Lo que escribió el proyecto frena; lo de las dependencias y los binarios de Electron solo avisa, y los nombres de tus proyectos que aparecen ahí son palabras comunes y no se buscan. No acepta un instalador con rutas que salen de su carpeta, de más de 4 GB desarmado o sin `app.asar`, y borra la temporal siempre. Con el de Iridium 1.9.97 (381 MB): 1368 archivos en 18 s, nada que frene y cuatro avisos de rutas de otras PC en binarios de terceros. El OCR de Windows lee todas las capturas en una llamada y lo que encuentra solo avisa; sin OCR se dice y se sigue. La app armada lleva su 7-Zip (el de electron-builder, con su licencia) en `resources/tienda/`, y `@electron/asar` pasó a las dependencias. 14 pruebas nuevas: un instalador chico armado en la prueba y capturas dibujadas con texto.

**2026-12-07, el repaso en el script de publicar de cada app** (avance solo, D-304): cada app que publica sus versiones en GitHub corre, antes de subir una, el mismo repaso que la Tienda con el comando `iridium-repaso`, que Iridium deja en su carpeta de herramientas con su 7-Zip (al lado de `iridium-numero`). Corre con el Node del proyecto, sin Iridium: abre el instalador, frena por lo que escribió el proyecto o por las notas de la versión, avisa por lo de las dependencias y dice qué y dónde, nunca lo encontrado. Si frena o no pudo repasar, la app no se publica y el armado lo muestra; la de la PC ya quedó al día. La receta `actualizacion-sola.md` suma el paso con el código para el script, y la novedad del framework del 2026-12-07 se lo pide a cada proyecto que ya publica. Con el instalador de Iridium, desde otra carpeta: lo mismo que adentro, 18 s y nada que frene. 7 pruebas nuevas, con una app de muestra en una carpeta de proyectos de prueba.

**2026-12-07, la sección Tienda para ver** (avance solo): en la vista general, la quinta sección (`Ctrl+5`, ícono de bolsa), solo si esta Iridium tiene catálogo (`package.json` › `iridium.tienda`; hoy no tiene: el catálogo se crea al publicar la primera app, así que todavía no se ve en tu Iridium). La lista trae cada app con su ícono (o su inicial mientras llega), nombre, descripción y «Instalada» o «Necesita una Iridium más nueva», la última publicada primero; sin internet, lo último que viste con «Sin internet: lo que viste el 5 de diciembre»; sin nada visto, el aviso con **Reintentar**. La ficha: el ícono grande, la versión con su día, tamaño y quién la publica, la tira de capturas (un clic la amplía; ← y → pasan, Esc cierra y el foco vuelve a la captura), «Qué cambió», el aviso de que no está firmada y el `…` con **Ver dónde se publica**. Sin versiones publicadas, la ficha se ve con «No se encontró la última versión de …». Esc o **‹ Tienda** vuelven a la lista con el foco en la app. Las imágenes las baja el proceso principal y la ventana las recibe como `data:`. Instalar llegó el 2026-12-08 (abajo). Pruebas: `tests/tienda/seccion-tienda.test.ts` (7) y `tests/e2e/tienda.spec.ts` (4, con una Tienda de muestra en una carpeta, `IRIDIUM_TIENDA_MUESTRA`); `pnpm test` entero pasa salvo las lentas de siempre, que solas pasan, y `t128` › «sin cambiar Iridium.exe», que falla igual sin este cambio.

**2026-12-08, Instalar desde la ficha** (avance solo, D-312): en la ficha, **Instalar** (si no está instalada y tiene versión publicada) lee la última versión de su `latest.yml`, baja el instalador siguiendo a mano las redirecciones de GitHub (solo sus tres dominios) y calcula el SHA-512 mientras baja; corta si pasa del tamaño que dice la versión o si pasan 30 s sin que llegue nada. Si la huella no coincide, lo borra sin correrlo y reintenta una vez desde la versión (por si se publicó otra en el medio); la segunda vez, «El instalador no es el que publicó <cuenta>: no se instaló». Le escribe la marca de internet (`Zone.Identifier`, zona Internet y la dirección de GitHub) y lo corre con `Start-Process` (por el Shell de Windows: sin eso SmartScreen no mira la marca), espera a que termine y mira si quedó el `.exe` de la ficha; si no, «No se instaló: Windows o un antivirus la frenó…» con lo de Smart App Control. El instalador bajado (en `%TEMP%\iridium-tienda\<id>\`) se borra siempre. El botón se vuelve la señal de en qué va («Bajando 42 %», «Comprobando…», «Instalando…», con **Cancelar** mientras baja), sigue aunque cambies de sección y termina en «Instalada» con **Abrir** (el foco va ahí); si no mirabas la ficha, el aviso «Alfa quedó instalada» con **Abrir**. Cada error queda en la ficha con **Reintentar**; cerrar Iridium corta las bajadas. Al registro, solo qué app y cómo terminó. Pruebas: `tests/tienda/instalar-tienda.test.ts` (12: la bajada con redirección, la huella mala dos veces, la versión nueva en el medio, lo que frena Windows, sin internet, lo que pesa de más, la redirección afuera, Cancelar, la marca escrita en el archivo y los textos) y `tests/e2e/tienda.spec.ts` (2 más: Instalar hasta Abrir, y el aviso al irse de la ficha), con un instalador de muestra que no es un programa (`IRIDIUM_TIENDA_MUESTRA`). Una vez de verdad, con una copia de un programa de Windows: corre por el Shell, espera a que termine, y Windows consume la marca al revisarlo. El cartel con una app sin firma se prueba con la primera app publicada (con Publicar). `pnpm test` pasa salvo las lentas de siempre (solas pasan) y `t128` › «sin cambiar Iridium.exe», como antes.

## Ruta
- [x] Escribir la propuesta: qué se publica (la app armada, el proyecto o también plugins), dónde vive, quién sube y cómo se cuida que no salga nada privado (D-082), con opciones (T-182)
- [x] Elegir el alcance de la tienda: el mínimo (T-182, Q-409, D-281)
- [x] Escribir la definición con el alcance elegido (T-182, Q-409)
- [x] Investigar cómo guardan sus fichas otros catálogos y cómo revisar un instalador por dentro (T-182, S-12)
- [x] Aprobar la definición: la Tienda se ve en la Iridium de todos (T-182, Q-433, D-303)
- [x] Diseñar cómo se publica con vista previa y cómo se ve la Tienda (T-182)
- [x] Aprobar la UX y si Iridium le pone la marca de internet al instalador (T-182, Q-451, D-312)
- [x] La maqueta de la Tienda y la tira de capturas, la pieza nueva (T-182, mediano, sola)
- [x] Escribir el diseño técnico: la ficha del catálogo, el repaso y la instalación (T-182, D-295)
- [x] Elegir cómo se repasan las versiones nuevas: en el script de publicar de cada app (T-182, Q-435, D-304)
- [x] Construir el repaso de privacidad y el catálogo sin pantallas: core/repaso.ts, core/tienda.ts y su lectura, con sus pruebas (T-182, grande, sola)
- [x] El repaso del instalador por dentro: 7-Zip en el armado, infra/repaso-instalador.ts y el OCR de las capturas, con sus pruebas (T-182, D-295, mediano, sola)
- [x] La sección Tienda para ver: la lista, la ficha y las capturas, sin internet con lo recordado, con sus pruebas (T-182, D-312)
- [x] Instalar desde la ficha: bajar, comprobar la huella, la marca de internet, correrlo y Abrir, con sus pruebas (T-182, D-312, mediano, sola)
- [ ] Publicar y Sacar en Ajustes › Este proyecto, con la vista previa y el repaso, y «La armas en esta PC» en la lista (T-182, D-312, grande, sola)
- [x] El repaso también en el script de publicar de cada app: la receta de la biblioteca y su novedad (T-182, D-304, mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Tienda, Ficha de la tienda, Repaso de privacidad | D-281 | sí (2026-12-06) |
| `05-arquitectura.md` › Integraciones y Seguridad | El catálogo de la Tienda y lo que se instala desde ella | D-295 | sí (2026-12-06) |
| `package.json`, `electron-builder.yml` | `@electron/asar` a dependencias y `7za.exe` en el armado (`tools/armar-tienda.mjs` › `out/tienda/`) | D-295 | sí (2026-12-07) |
| `package.json`, `herramientas-ia.md` | `iridium.tienda` (el catálogo) e `IRIDIUM_TIENDA` | D-295 | no (con la sección) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones

## Próximo paso
Instalar está hecho. Sigue, sola, Publicar y Sacar en Ajustes › Este proyecto, con la vista previa y el repaso, y «La armas en esta PC» en la lista (grande); con la primera app publicada, la prueba de verdad de Instalar con el cartel de Windows (`tools/probar-tienda.ts`, `diseno-tecnico.md` › Pruebas).
**Leer antes:** `ux.md` › En la tienda, La vista previa de Publicar y Sacar de la tienda; `diseno-tecnico.md` › Publicar en la tienda, Sacar de la tienda y Pruebas; `src/main/app/tienda.ts` e `infra/tienda.ts`.
