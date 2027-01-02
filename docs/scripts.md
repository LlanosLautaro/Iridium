# Scripts

> Lo que el usuario ejecuta a mano. Lo mantiene la IA (ver la skill › Scripts del usuario). Cada script: título `##`, una línea de para qué sirve y una línea **Ejecutar:** (un comando, en la raíz del proyecto salvo que una línea **Carpeta:** diga otra, o un instalador o programa del proyecto, que se ejecuta con Windows) o **Abrir:** (una carpeta o un archivo para ver, relativa a la raíz). Lo más usado primero.

## Abrir Iridium
La app de uso diario, instalada como en la otra PC (D-198), con su acceso en el escritorio y en el menú Inicio.
**Ejecutar:** `%LOCALAPPDATA%\Programs\iridium\Iridium.exe`
**Marca:** ejecutar · escritorio

## Armar la última versión
Pone los últimos cambios en la app de uso diario (tarda un par de minutos: arma la app y su instalador, en `release/instalador`). Sirve con Iridium cerrado o abierto, también desde su sección Scripts. Con Iridium cerrado, la instala en el acto; abierto, no lo cierra: Iridium la baja de esa carpeta, abajo aparece **Actualizar**, y la versión entra la próxima vez que lo cerrás o ya, tocándolo (D-198). Lo más simple es no correr esto a mano: cuando hay commits sin armar, Iridium arma solo (D-122) en cuanto la IA de Iridium queda libre, en segundo plano: abajo dice «Preparando la versión nueva» con cuánto lleva, y cuando está lista aparece **Actualizar**, que solo reinicia (D-316). Si no lo tocás, se reinicia solo cuando ninguna IA trabaja y no usás Iridium unos minutos. «Actualizando…» aparece solo al reiniciarse. Con Iridium cerrado, la pone en el acto. También mueve `main` en GitHub a lo que se armó. Lo que pasó al armar queda en `release/armado.log` (**Ver la consola**, si falla) y lo de poner la versión en `release/actualizacion.log`.
**Ejecutar:** `pnpm actualizar`
**Marca:** armar · abierta

## Publicar la versión para compartir
Iridium lo hace solo (D-191): cinco minutos después de abrir, sube a GitHub la versión que tenés en uso si todavía no está, y las copias instaladas (la otra PC) la bajan solas y entra cuando cierran Iridium (D-171); lo que pasó queda en `release/publicar.log`; en GitHub quedan las últimas 5 versiones (D-192, Q-291). Esto es para hacerlo ya. Armá antes si hay cambios sin armar; una versión armada con cambios sin commitear no se publica. Tarda unos minutos (sube unos 220 MB; las copias bajan solo lo que cambió, casi siempre unos MB). Si dice que esa versión ya está publicada, no hay nada nuevo que mandar; si dice que se armó sin número, armala de nuevo. Antes de subir repasa lo armado y el instalador (D-304): si dice «No se publica: lo armado lleva algo privado», lleva tu carpeta de proyectos, la de tu usuario, tu correo, el nombre de otro proyecto o una clave (dice qué y en qué archivo); pedile a la IA que lo saque. Lleva también tu última Biblioteca publicada, y solo esa: lo que cambiaste después sale cuando tocás **Publicar** en la sección Biblioteca.
**Ejecutar:** `pnpm publicar`

## Volver a la versión anterior
Si una versión nueva falla, pone la que estaba antes (D-078). Dice cuál va a poner y espera un Enter; tarda unos minutos, porque la arma de nuevo. Como Armar la última versión: con Iridium abierto entra al cerrarlo, cerrado entra en el acto. Lo que quedó afuera no se arma solo hasta que haya un commit nuevo (D-122). Si Iridium no abre, ejecutalo desde una terminal en la carpeta del proyecto (o la de VS Code). Para volver a una versión precisa, agregá `-Commit` y el commit (el que muestra Acerca de).
**Ejecutar:** `pnpm volver`

## Ver el APK del celular
La app de Iridium para Android (`Iridium.apk`), armada por la IA. Pasala al celular por cable o por tu nube y abrila; Android pide permitir instalar desde esa app. La app se pone al día sola desde tu PC (te ofrece la versión nueva en Proyectos) desde la 0.6.1: las de antes no podían, así que esa se instala a mano una vez desde acá («Iridium 0.6.1 (instalar a mano).apk»), encima de la que tengas y sin perder el emparejamiento; también si la borraste.
**Abrir:** `movil/apk`

## Instalar dependencias
Hace falta una vez, o cuando la IA lo pida.
**Ejecutar:** `pnpm install`

## Ver los instaladores de Iridium
Los instaladores que deja cada armado. Con Iridium cerrado, el más nuevo se instala con doble clic: sirve si la versión nueva no entra sola.
**Abrir:** `release/instalador`

## Instalar la extensión de Revisión
Una vez, en Edge o Chrome. Deja la extensión al día en su carpeta, la abre y copia su ruta. En Edge escribí `edge://extensions` en la barra de direcciones (Edge no deja abrirla desde un script), prendé **Modo de desarrollador**, tocá **Cargar descomprimida** y pegá la ruta o elegí la carpeta que se abrió. Edge avisa que puede leer datos de todos los sitios: lo pide solo para la captura y solo corre en las apps de tu PC (D-050). Si un día Iridium dice «Hay una versión nueva de la extensión», ejecutá esto otra vez y tocá **Recargar** en esa página. Las apps Electron (Iridium, otras apps) la cargan solas en modo desarrollo.
**Ejecutar:** `pnpm extension`

## Poner la trampa del mouse
Anota qué programa encierra el mouse en una parte de la pantalla (T-488). Queda esperando sin ventana hasta que apagues la PC; si ya estaba puesta, no hace nada. Con ella puesta, **Ctrl+Alt+M** suelta el mouse y anota el momento.
**Ejecutar:** `powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File tools/trampa-mouse.ps1'"`
