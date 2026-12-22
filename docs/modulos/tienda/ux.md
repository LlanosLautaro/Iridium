# UX del módulo: Tienda

**Fecha:** 2026-12-07 · **Decisiones:** D-281, D-295, D-303, D-304
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` (aprobada en Q-433, D-303) y `diseno-tecnico.md` › Procesos centrales. Casi todo se arma con piezas que ya existen; la única nueva es la tira de capturas (abajo), que va al paso 6.

## Puntos de entrada y salida
- **La sección Tienda,** en la vista general (la del botón de inicio), quinta en la barra después de Biblioteca, con `Ctrl+5`. Se ve en la Iridium de todos (D-303). Si la Iridium armada no tiene catálogo (`iridium.tienda` vacío), la sección no aparece.
- **Publicar en la tienda,** en **Ajustes › Este proyecto**, en un bloque «En la tienda» debajo de la actualización automática, porque las dos hablan de las versiones de la app. Aparece solo en un proyecto con la marca `ejecutar · escritorio` y solo para la cuenta dueña del catálogo (para los demás, el bloque no está).
- **Desde la Tienda a tu proyecto:** en una app tuya, el `…` de su ficha tiene **Poner al día** (abre Ajustes › Este proyecto en ese proyecto, con la vista previa) y **Sacar de la tienda**.
- **La conversación del proyecto:** si el proyecto no publica sus versiones, o si el repaso frena, el pedido a la IA queda citado y lo mandás vos (D-196).
- **Salir:** la Tienda es una sección como las otras; una app instalada se abre con **Abrir** y queda como cualquier programa de Windows.

## Historias de usuario
- TI-H1: Como quien usa Iridium, quiero ver las apps de la tienda y saber de qué se trata cada una, para elegir cuál probar.
  - [ ] La Tienda lista cada app con su ícono, nombre, descripción y estado («Instalada», «La armás en esta PC» o nada).
  - [ ] Al abrir una, veo sus capturas, la última versión con su fecha y tamaño, quién la publica, qué cambió y el aviso de que no está firmada.
  - [ ] Sin internet, veo lo último que vi y lo dice («Sin internet: lo que viste el 5 de diciembre»).
- TI-H2: Como quien usa Iridium, quiero instalar una app con un clic, sin terminal ni GitHub, y saber qué me va a mostrar Windows.
  - [ ] **Instalar** dice antes, en la misma ficha, que Windows va a mostrar «Windows protegió su PC» y qué tocar.
  - [ ] Mientras baja se ve «Bajando 42 %», después «Comprobando…» e «Instalando…»; al terminar, «Instalada» y **Abrir**.
  - [ ] Si la huella no coincide, no se instala y lo dice con quién la publica; si Windows o un antivirus la frenan, lo dice en vez de quedarse callada.
- TI-H3: Como dueño del catálogo, quiero publicar mi app en menos de un minuto viendo exactamente lo que sale.
  - [ ] **Publicar en la tienda** abre la vista previa: a la izquierda lo que edito (nombre, descripción, capturas, qué cambió) y a la derecha la ficha tal como se va a ver en la Tienda.
  - [ ] El repaso corre solo al abrir la vista previa y dice en qué va; el botón **Publicar** se habilita cuando termina limpio o solo con avisos.
  - [ ] Si es la primera app, la vista previa dice «Se crea el repo público iridium-tienda en tu GitHub».
- TI-H4: Como dueño del catálogo, quiero que nada privado salga, y saber qué hacer si el repaso lo encuentra.
  - [ ] Lo que frena se ve primero, con qué es, dónde y cuántas veces, nunca el texto encontrado («La carpeta de tu usuario · 3 veces · out/main/index.js»).
  - [ ] Con algo que frena no hay **Publicar** ni «publicar igual»: hay **Pedir a la IA que lo saque** (cita el pedido en la conversación del proyecto) y **Repasar de nuevo**.
  - [ ] Lo que solo avisa (lo de terceros, el texto de las capturas) se ve aparte, plegado, y no frena.
- TI-H5: Como dueño del catálogo, quiero poner al día o sacar una app sin buscarla en GitHub.
  - [ ] Con la app ya publicada, el bloque dice «En la tienda desde el 5 de diciembre» con **Poner al día** y **Sacar de la tienda**.
  - [ ] Sacar pide confirmación y explica que lo ya instalado en otras PC no se borra.

## Flujos
```
Ver        Tienda ─→ (índice recordado al instante) ─→ se pone al día solo
                  ─→ una app ─→ su ficha (capturas y última versión se bajan al abrirla)
           sin internet ─→ lo recordado + «Sin internet: lo que viste el …»
           sin recordado ─→ «No se pudo ver la Tienda: sin internet» [Reintentar]

Instalar   ficha ─→ [Instalar] ─→ Bajando N % ─→ Comprobando… ─→ Instalando…
                                                                 ─→ Windows: «Windows protegió su PC»
                                                                    ─→ Más información › Ejecutar de todas formas
                                                                 ─→ Instalada [Abrir]
           huella distinta ─→ reintenta una vez ─→ «El instalador no es el que publicó <cuenta>: no se instaló»
           Windows o antivirus lo frenan ─→ «No se instaló: Windows lo bloqueó» + por qué puede ser
           [Cancelar] mientras baja ─→ borra lo bajado, vuelve a [Instalar]

Publicar   Ajustes › Este proyecto › En la tienda ─→ [Publicar en la tienda]
           ─→ ¿publica sus versiones en un repo público?
                no ─→ «Para estar en la tienda, Alfa tiene que publicar sus versiones» [Pedir a la IA que lo prepare]
                sí ─→ vista previa (ventana) + el repaso corriendo
                       ─→ frena ─→ [Pedir a la IA que lo saque] · [Repasar de nuevo]
                       ─→ limpio o solo avisos ─→ [Publicar] ─→ «Subiendo…» ─→ «Alfa está en la tienda» (aviso)
                       ─→ el push choca dos veces ─→ «No se pudo publicar: otro cambio en el catálogo» [Reintentar]

Sacar      En la tienda ─→ [Sacar de la tienda] ─→ «¿Sacar Alfa de la tienda?» ─→ [Sacar] ─→ «Alfa ya no está en la tienda»
```
- **Lo que frena se arregla en la app, no en la tienda:** el instalador que se repasa es el de la última versión publicada. El pedido a la IA dice qué se encontró y dónde (sin el texto) y que hay que publicar una versión nueva; cuando llega, **Repasar de nuevo** vuelve a bajar y repasar. Con D-304, el script de publicar de la app ya no deja subir una versión que frena, así que esto pasa sobre todo la primera vez.
- **Lo editado no se pierde:** si cerrás la vista previa sin publicar, lo que escribiste (nombre, descripción, qué cambió, las capturas elegidas) queda para la próxima vez en esta PC.
- **Publicar es solo tu botón:** nunca lo hace el avance solo ni el armado (Won't de la definición).

## Pantallas

### La Tienda (vista general)
- Propósito: ver las apps del catálogo y su estado en esta PC.
- Wireframe:
```
 Tienda · 3
 ──────────────────────────────────────────────────────────────────
 ┌──┐ Alfa                                              Instalada
 │◆ │ Ordena las fotos de la cámara por fecha y lugar
 └──┘
 ┌──┐ Beta                                        La armás en esta PC
 │▲ │ Un temporizador para trabajar en tandas
 └──┘
 ┌──┐ Gamma
 │● │ Convierte documentos a PDF sin internet
 └──┘
                                   Sin internet: lo que viste el 5 de diciembre
```
- Cabecera (W-9) con título y cuenta; sin acciones. Una fila (PZ-2) por app, con el ícono de la app a 40 px, nombre, descripción en una línea y su estado a la derecha como `.senal` con palabra. Clic o `Enter` abre la ficha. El orden: la última publicada primero.
- Estados:
  - **Vacío:** «Acá van las apps hechas con Iridium. Todavía no hay ninguna.» Para el dueño, suma: «Publica una desde un proyecto: Ajustes › Este proyecto › En la tienda.»
  - **Cargando:** con algo recordado, se ve al instante y se reemplaza sin parpadeo. Sin nada recordado, «Cargando la Tienda…» después de medio segundo. Los íconos que faltan llegan solos; mientras, la inicial de la app en su lugar.
  - **Con datos:** como arriba.
  - **Error:** sin internet con lo recordado, la línea gris de abajo; sin recordado, «No se pudo ver la Tienda: sin internet» con **Reintentar**. Una ficha rota no aparece (las demás sí).
  - **Extremos:** un nombre o una descripción largos se cortan con «…» y se leen enteros en la ficha; muchas apps, la lista se desplaza (buscar y ordenar son un Could); una app con esquema más nuevo, en la lista con «Necesita una Iridium más nueva».

### La ficha de una app
- Propósito: decidir si instalarla e instalarla.
- Wireframe:
```
 ← Tienda
 ┌────┐ Alfa                                         [Instalar]  […]
 │ ◆  │ Ordena las fotos de la cámara por fecha y lugar
 └────┘ Versión 1.3.0 · 2 de diciembre · 84 MB · la publica usuario
 ──────────────────────────────────────────────────────────────────
 ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────
 │  captura 1   │ │  captura 2   │ │  captura 3   │ │  …     (tira de capturas)
 └──────────────┘ └──────────────┘ └──────────────┘ └─────

 Qué cambió
 Ahora agrupa por lugar aunque la foto no tenga fecha.

 ! No está firmada. Al instalarla, Windows muestra «Windows protegió su PC»:
   tocá «Más información» y «Ejecutar de todas formas». Se instala solo para
   tu usuario y se pone al día sola.
```
- La cabecera es la de una sección (W-9) con **← Tienda** arriba; `Esc` también vuelve. El principal es **Instalar**; si ya está, **Abrir**; si es una app que armás vos, ningún botón y la señal «La armás en esta PC». El `…`: **Ver dónde se publica** (abre el repo de versiones en el navegador), y para el dueño **Poner al día** y **Sacar de la tienda**.
- Las capturas, en la tira (pieza nueva): clic en una la abre grande sobre la app oscurecida, con `←`/`→` para pasar y `Esc` para cerrar.
- **Instalando:** el botón se vuelve la señal de en qué va («Bajando 42 %», «Comprobando…», «Instalando…») con **Cancelar** al lado mientras baja; se puede cambiar de sección y volver (no se corta). Al terminar, «Instalada» con **Abrir**, y un aviso (W-4) «Alfa quedó instalada» si no estás mirando.
- Estados:
  - **Cargando:** la ficha sale del índice al instante; la versión dice «Buscando la última versión…» y las capturas son recuadros vacíos hasta que llegan.
  - **Error:** sin `latest.yml` («No se encontró la última versión de Alfa»: sin **Instalar**); huella distinta («El instalador no es el que publicó usuario: no se instaló»); bloqueada («No se instaló: Windows o un antivirus la frenó. Si tenés Smart App Control prendido, Windows no deja instalar apps sin firma»); sin internet («Sin internet: para instalarla hace falta conexión»). Cada error deja **Reintentar**.
  - **Extremos:** sin capturas, la tira no está; sin «qué cambió», tampoco su bloque; una app que necesita una Iridium más nueva, el texto en lugar de **Instalar**; una descripción de 300 letras, entera.

### En la tienda (Ajustes › Este proyecto)
- Propósito: publicar, poner al día y sacar la app de este proyecto.
- Wireframe, según el caso:
```
 En la tienda
 Que otras personas con Iridium vean Alfa y la instalen.        [Publicar en la tienda]

 En la tienda
 Publicada el 5 de diciembre · la ven todas las Iridium.   [Poner al día]  [Sacar de la tienda]

 En la tienda
 Para estar en la tienda, Alfa tiene que publicar sus versiones en un repo
 público (como Iridium). Su IA lo puede preparar.        [Pedir a la IA que lo prepare]
```
- Es un `Ajuste` como la actualización automática. **Pedir a la IA que lo prepare** cita en la conversación del proyecto el pedido de aplicar la receta de actualización sola con su repo `…-versiones` (D-196).

### La vista previa de Publicar
- Propósito: ver exactamente lo que sale y que el repaso diga si se puede.
- Una ventana (PZ-8, `.ventana`) sobre la app oscurecida:
```
 Publicar Alfa en la tienda                                              ✕
 ┌─ Lo que sale ────────────────┐  ┌─ Así se ve en la Tienda ───────────────┐
 │ Nombre      [Alfa         ]  │  │ ┌──┐ Alfa                  [Instalar]  │
 │ Descripción [Ordena las …  ] │  │ │◆ │ Ordena las fotos de la cámara …   │
 │ Capturas  ■ ■ ■ [+ Agregar ▾]│  │ └──┘ Versión 1.3.0 · 2 de diciembre    │
 │ Qué cambió  [              ] │  │ ■ ■ ■                                  │
 │ (opcional; no los commits)   │  │ Qué cambió …                           │
 └──────────────────────────────┘  └────────────────────────────────────────┘
 Repaso de privacidad
 ✓ La ficha y qué cambió          sin nada
 ✕ El instalador 1.3.0            frena · la carpeta de tu usuario · 3 veces · out/main/index.js
 ! Las capturas (texto leído)     avisa · un nombre de proyecto · captura-2.png       ▸
 ! Lo de terceros (2)             avisa · rutas de quien armó las dependencias        ▸
 No ve: el texto comprimido en programas de terceros ni lo que la app baje después.

        [Pedir a la IA que lo saque]  [Repasar de nuevo]           [Cancelar] [Publicar]
```
- **+ Agregar** captura: **Desde un archivo…** o **Desde una maqueta de Diseño** (Iridium la captura, como las de la Revisión). Hasta 6; se ordenan arrastrando (con el teclado, ← y → en su ×) y se sacan con su ×. Un recordatorio gris: «Mejor con datos de muestra, sin tus cosas».
- La ficha de la derecha es la misma que muestra la Tienda (no una copia), y cambia mientras escribís.
- **El repaso** arranca solo al abrir y dice en qué va («Bajando el instalador 1.3.0…», «Mirando adentro del instalador…», «Leyendo el texto de las capturas…»); al cambiar el texto o las capturas, repasa solo eso de nuevo. Lo que frena va primero, en rojo con ✕ y la palabra «frena»; lo que avisa, con ! y plegado.
- **Publicar** está deshabilitado mientras repasa o si algo frena (con la razón al pasar el mouse); sin nada que frena, se habilita. La primera vez suma arriba del botón: «Se crea el repo público iridium-tienda en tu GitHub».
- **Pedir a la IA que lo saque** cita en la conversación del proyecto qué encontró y dónde (sin el texto) y que hace falta una versión nueva; la ventana queda abierta.
- Estados:
  - **Repasando:** las líneas aparecen a medida que terminan; el resto, «…».
  - **Sin OCR:** la línea de las capturas dice «No se pudo leer el texto de las capturas en esta PC» y no frena.
  - **Sin internet o sin sesión de git:** «No se pudo bajar el instalador» o «Falta la sesión de GitHub» (con **Iniciar sesión**, que abre la de git, como Publicar en GitHub).
  - **Publicando:** «Subiendo a la tienda…»; al terminar, se cierra y sale el aviso «Alfa está en la tienda». Si choca dos veces: «No se pudo publicar: el catálogo cambió en el medio» con **Reintentar**, y el catálogo queda como estaba.
  - **Extremos:** un nombre de más de 60 letras o una descripción de más de 300 no se dejan escribir (la cuenta, gris); una captura de más de 2 MB se achica sola; un ícono SVG grande se pasa a imagen.

### Sacar de la tienda
El cuadro de confirmación de siempre (PZ-8, el botón en rojo):
```
 ¿Sacar Alfa de la tienda?
 Deja de verse en todas las Iridium en unos minutos. Quien ya la
 instaló la conserva; sus versiones siguen en su repo.
                                         [Cancelar] [Sacar]
```

## La marca de internet (`investigacion.md` › punto 6)
Recomendado: **Iridium le pone la marca de internet al instalador que baja**, con la dirección de donde salió, antes de correrlo. Así Windows hace su revisión de siempre (SmartScreen y el antivirus) y quien instala ve el mismo aviso que si lo bajara con el navegador: un paso más (**Más información › Ejecutar de todas formas**) la primera vez, pero Iridium no se salta la protección de Windows con apps que no están firmadas. Por eso la ficha avisa antes de Instalar qué va a ver y qué tocar. Sin la marca, la instalación no muestra el cartel y es un clic menos, pero Iridium pasaría a ser un camino para correr programas sin firma sin que Windows los mire. Lo confirmás en la pregunta de este paso.

## Principios de interacción del módulo
- **Nada sale ni se instala sin tu clic:** Publicar, Sacar e Instalar son botones; Sacar se confirma; Publicar se confirma con la vista previa misma.
- **Lo privado nunca se muestra:** el repaso dice qué tipo de cosa encontró y dónde, no el texto.
- **Instalar no corta nada:** cambiar de sección o de proyecto sigue bajando; cerrar Iridium a mitad de una bajada la cancela y borra lo bajado.
- **El estado va con palabra:** «Instalada», «La armás en esta PC», «frena», «avisa».

## Accesibilidad
- Todo con teclado: la lista con flechas y `Enter`; en la ficha, `Esc` vuelve; en la tira, `←`/`→` y `Esc`.
- Las capturas llevan como texto alternativo «Captura 2 de Alfa».
- El resultado del repaso nunca va solo por color: ✓, ✕ y ! con su palabra.

## Piezas de UI nuevas
| Pieza | Por qué hace falta | Agregada al sistema |
|---|---|---|
| Tira de capturas (PZ-19): imágenes en fila con desplazamiento horizontal, y la ampliada sobre la app oscurecida con `←`/`→` | Ninguna pieza muestra varias imágenes grandes para mirar; las capturas de la Revisión son propias de su sección | sí (2026-12-07: `docs/diseno/piezas.css`, `--alto-captura` y `--alto-captura-chica` en los tokens) |

Lo demás sale de lo que hay: la lista con `.filas`, la cabecera W-9, el estado con `.senal`, la ventana y el cuadro de PZ-8, los campos de PZ-5, `Ajuste` y los avisos de W-4.
