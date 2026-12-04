# UX del módulo: Plugins

**Fecha:** 2026-12-03 · **Decisiones:** D-257, D-262
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` (aprobada con la C de Q-383, D-262) e `investigacion.md` (D-256). Todo se arma con piezas que ya existen: no hay piezas nuevas ni maquetas propias; si al construir aparece una, va al paso 6.

**Con la C de Q-383 (D-262):** lo escrito en esta PC (la IA, vos o una copia de En paralelo) se prende solo y el aviso dice «Alfa sumó el plugin Pruebas» con **Apagar** y **Ver**; lo que pide se ve en Ajustes. Lo que llega por git desde otra PC sigue el camino de «Prender» de este documento. Un plugin puede pedir acceso completo a la PC y sus listas pueden tener acciones por fila.

## Puntos de entrada y salida
- **El panel de un plugin:** una sección más en la barra del proyecto, en el grupo de adentro, después de Scripts (antes de Skills del proyecto), con el ícono que elige su ficha y su nombre. Solo los prendidos; el orden, por nombre. Sale como cualquier sección.
- **Ajustes › Este proyecto › Plugins:** un bloque nuevo debajo de la actualización automática, en un proyecto y en una carpeta simple (D-262). Ahí se prenden, se apagan y se ve lo que falla.
- **Los avisos** (W-4): uno de plugin sumado en esta PC, con **Apagar** y **Ver**; uno de plugin llegado por git o que pide más, que lleva a Ajustes con su «Prender» abierto; los que da un plugin, que llevan a su panel.
- **La conversación del proyecto:** **Pedir arreglo** y **Pedir a la IA que lo ponga al día** dejan el pedido citado (D-196); lo mandás vos.

## Historias de usuario
- PG-H1: Como usuario, quiero que lo que pido acá ande enseguida y que lo que llega de otra PC espere a que lo vea.
  - [ ] Un plugin que la IA escribe en esta PC aparece prendido, con un aviso «Alfa sumó el plugin Pruebas» que tiene **Apagar**.
  - [ ] Uno que llega por git aparece en Ajustes › Este proyecto › Plugins como «Nuevo · sin prender», y un aviso lo dice una sola vez en esta PC.
  - [ ] **Prender** muestra antes su sección, sus botones con lo que corren, si avisa, qué lee y a qué red sale; recién con el segundo **Prender** corre.
  - [ ] Si lo que llega por git pide más (un botón nuevo, otro comando, red, acceso completo), queda apagado con «Pide más» y el nuevo **Prender** muestra solo lo nuevo; si lo cambia la IA en esta PC, sigue prendido.
  - [ ] Uno que apagué a mano sigue apagado aunque la IA lo cambie.
- PG-H2: Como usuario, quiero el panel del plugin en la barra del proyecto, para ver de un vistazo lo que me importa de ese proyecto.
  - [ ] Al abrirlo se ve al instante lo último que mostró, y se pone al día solo.
  - [ ] Se ve como el resto de Iridium: sus títulos, filas, estados y números son los de Iridium.
- PG-H3: Como usuario, quiero tocar un botón del plugin y ver qué pasa, como en Scripts.
  - [ ] El botón corre en una consola de adentro, con Detener; al terminar, el panel muestra el resultado.
  - [ ] Si el botón falla, la consola lo dice y el plugin sigue prendido.
- PG-H4: Como usuario, quiero que un plugin me avise cuando pasa algo, aunque no esté mirando su panel.
  - [ ] El aviso dice el plugin, el proyecto y qué pasó, y **Ver** abre su panel.
  - [ ] Un plugin roto no me llena de avisos.
- PG-H5: Como usuario, quiero que un plugin que falla lo diga y no frene nada, y poder pedirle el arreglo a la IA.
  - [ ] Su lugar dice qué pasó en una línea, con **Reintentar** y **Pedir arreglo**; el resto del proyecto y la conversación siguen.
  - [ ] Tres fallas seguidas lo apagan solo, con un aviso; cuando la IA lo arregla, vuelve solo.
- PG-H6: Como usuario, quiero apagar un plugin y que se vaya al instante, sin perder nada.
  - [ ] Apagar saca su sección y lo frena; Prender lo trae como estaba, con sus datos.
- PG-H7: Como usuario, quiero un plugin que vea y toque la PC (por ejemplo, las apps instaladas con **Desinstalar** en cada una), para ordenar la PC desde una carpeta simple sin armar una app.
  - [ ] Su panel muestra lo que trae corriendo comandos (PowerShell), con «Cargando…» mientras tanto.
  - [ ] Cada fila tiene sus acciones; una peligrosa pide confirmación con el cuadro de Iridium antes de hacerse, y al terminar el panel se pone al día.

## Flujos
```
Aparece  ─→ escrito en esta PC ─→ prendido + aviso «Alfa sumó el plugin Pruebas» ─→ [Ver] · [Apagar]
(por git) ─→ aviso «Alfa tiene un plugin nuevo: Pruebas» ─→ [Ver]
         ─→ Ajustes › Este proyecto › Plugins, con «Prender» abierto
         ─→ lo que agrega y puede tocar ─→ [Prender] ─→ su sección en la barra
                                        └→ [Cancelar] ─→ sigue sin prender

Usar     ─→ su sección ─→ el panel (lo último, y se pone al día)
         ─→ un botón ─→ la consola de adentro ─→ al terminar, el panel cambia
                                                 y, si lo pide, un aviso

Falla    ─→ el panel dice qué pasó ─→ [Reintentar] · [Pedir arreglo]
         ─→ tres seguidas ─→ se apaga solo + aviso ─→ la IA lo arregla
                                                   ─→ vuelve solo

Cambia   ─→ en esta PC, o pide lo mismo o menos ─→ se recarga solo
         ─→ por git y pide más ─→ apagado, «Pide más: …» ─→ [Prender] con solo lo nuevo

Acción   ─→ una fila ─→ [Desinstalar] ─→ (peligrosa) «¿Desinstalar Gamma?» ─→ [Desinstalar]
         ─→ el plugin la hace ─→ el panel se pone al día
```
- **Aparece:** Iridium lo ve solo. Si se escribió en esta PC, se prende solo; si llegó por git, espera. El aviso sale una vez por plugin y por PC; si ya lo viste y no lo prendiste, queda en Ajustes sin volver a avisar. En la otra PC, el mismo plugin llega por git: allá hay que prenderlo (lo prendido es de cada PC).
- **Pedir arreglo:** cita en la conversación del proyecto el plugin, qué pasó y el error, para que la IA lo lea y lo arregle; lo mandás vos (D-196). Desde un aviso de apagado solo, el aviso lleva a su fila en Ajustes.
- **Se recarga solo:** un cambio en su carpeta lo recarga sin que toques nada; mientras, el panel sigue mostrando lo último. Si lo había apagado él solo, una recarga lo vuelve a probar.
- **Quitar** (Should): en el menú `…` de su fila en Ajustes; confirma («Borra la carpeta .iridium/plugins/pruebas del proyecto. Queda en el historial de git.») porque borra archivos del proyecto.

## Pantallas

### Ajustes › Este proyecto › Plugins
- Propósito: ver todos los plugins del proyecto, prenderlos y apagarlos, y saber cuál falla.
- Wireframe:
```
 Plugins
 Lo que este proyecto suma a Iridium. Los escribe su IA.
 ┌──────────────────────────────────────────────────────────────┐
 │ ● Pruebas            Prendido                    [■ ]  …     │
 │   Corre las pruebas y muestra cómo salieron                  │
 ├──────────────────────────────────────────────────────────────┤
 │ ○ Vista en vivo      Nuevo · sin prender         [Prender]   │
 │   La página del proyecto corriendo en la PC                  │
 ├──────────────────────────────────────────────────────────────┤
 │ ✕ Despliegue         Se apagó: falló 3   [Pedir arreglo]     │
 │   No respondió en 5 s al mostrar el panel                    │
 └──────────────────────────────────────────────────────────────┘
```
- Cada fila: el estado con símbolo y palabra, el nombre, la frase de su ficha y, a la derecha, lo que se puede hacer: el interruptor (prendido o apagado), **Prender** (nuevo o que pide más), **Pedir arreglo** (falló o no carga) o **Pedir a la IA que lo ponga al día** (otra versión del contrato). El `…` tiene **Ver qué puede tocar**, **Abrir su carpeta** y **Quitar** (Should).
- **Prender** abre debajo de la fila lo que pide, y recién ahí se confirma:
```
 Prender «Pruebas»
 Agrega    una sección «Pruebas» en la barra del proyecto
 Botones   Correr las pruebas → pnpm test
 Avisa     sí, cuando termina una corrida
 Lee       todo el proyecto
 Red       nada
 Acceso    solo este proyecto
                                        [Cancelar] [Prender]
```
  Con acceso completo, la línea dice «Acceso  **toda la PC**: corre comandos y lee y escribe fuera del proyecto», con el símbolo de advertencia. Este cuadro aparece para lo que llegó por git; lo escrito en esta PC lo muestra en **Ver qué puede tocar**.
  Si pide más, el mismo cuadro con el título «Pruebas pide más» y solo lo nuevo (lo ya aprobado, plegado en «y lo que ya tenía»).
- Estados:
  - **Vacío:** «Este proyecto no tiene plugins. Pedile uno a su IA, por ejemplo: «haceme un botón que corra las pruebas y me muestre cómo salieron».»
  - **Cargando:** las filas aparecen al leer las fichas (es un archivo chico por plugin: no hay espera visible).
  - **Con datos:** prendido (● verde, «Prendido»), apagado (○, «Apagado»), nuevo (○, «Nuevo · sin prender»), pide más (◆ en amarillo, «Pide más: un botón nuevo»), falló (✕ rojo, «Se apagó: falló 3 veces» o «No carga: la ficha dice …»), otra versión (◆, «Pide la versión 2 del contrato; esta Iridium tiene la 1»).
  - **Extremos:** un nombre o una frase largos se cortan con «…» y se leen enteros al pasar el mouse; muchos plugins, la lista crece y se desplaza con los Ajustes; dos carpetas con el mismo nombre en la ficha, las dos se ven con su carpeta debajo.
  - **Carpeta simple:** el mismo bloque, en sus Ajustes (D-262).

### El panel de un plugin
- Propósito: lo que el plugin muestra, con sus botones a mano.
- Wireframe (el de «Pruebas»):
```
 [Pruebas]  Pruebas                          [▶ Correr las pruebas]
 ──────────────────────────────────────────────────────────────────
  Última corrida
  ✕ Falla · 42 de 43                                  hace 5 min
  ┌───┐
  │ 1 │ fallan
  └───┘
  ✕ ideas › lee una fecha vacía          tests/ideas.test.ts
  ✕ …
```
- Arriba, la cabecera de una sección (W-9) con el nombre del plugin y sus botones; el primero de la ficha es el principal. Los botones están siempre ahí, aunque el código del plugin falle: corren lo que dice la ficha.
- Debajo, lo que el plugin muestra con las ocho piezas (`investigacion.md` › Las piezas): título, texto, estado, número, lista, botón, hace y bloque. Una fila de una lista puede abrir un archivo del proyecto (en Archivos) si el plugin lo dice, y tener acciones a la derecha (botones chicos, como los de una fila de Scripts); una peligrosa abre el cuadro de confirmación de Iridium («¿Desinstalar Gamma?», con el botón en rojo) y, mientras el plugin la hace, la fila dice «Desinstalando…».
- **La vista propia** (D-268): con `"vista": "propia"`, debajo de la cabecera va la pantalla del plugin, a todo el ancho y el alto de la sección, con su propio desplazamiento. La dibuja el plugin con las clases de Iridium (se ve igual que el resto) e imágenes o íconos propios. Los menús, avisos y cuadros de Iridium quedan encima. Mientras carga (la primera vez de cada visita), el fondo de la sección sin nada; si tarda más de medio segundo, «Cargando…». Una acción peligrosa desde su pantalla abre el mismo cuadro de confirmación de Iridium (`$.confirmar`). La línea de error, Reintentar y Pedir arreglo van arriba de su pantalla, como con las piezas.
- **Un plugin sin código:** su panel es la lista de sus botones como en Scripts (W-16): cada uno con **Ejecutar**, lo que corre y su frase.
- **Un botón:** abre la consola de adentro (W-18) con la pestaña «Pruebas › Correr las pruebas»; mientras corre, el botón dice «Corriendo…» con **Detener** al lado; al terminar, el panel cambia solo. Uno que abre algo (un archivo, una carpeta, una dirección) lo abre como Scripts.
- Estados:
  - **Vacío:** el plugin no mostró nada todavía: «Pruebas todavía no mostró nada» y sus botones arriba.
  - **Cargando:** la primera vez, sin nada guardado, «Cargando…» después de medio segundo. Las siguientes, lo último que mostró al instante y se reemplaza cuando contesta (sin parpadeo; «hace 5 min» se mantiene al día solo).
  - **Con datos:** sus piezas.
  - **Error:** una línea arriba del contenido («No respondió en 5 s» o el error), con **Reintentar** y **Pedir arreglo**; si había algo guardado se sigue viendo debajo, atenuado. Una pieza mal formada no se dibuja: en su lugar, «Pieza mal formada: una lista sin filas»; las demás sí.
  - **Se apagó solo o pide más:** la sección deja la barra (si estabas en ella, vuelve a la Bandeja) y lo dice el aviso.
  - **Extremos:** una lista de cientos de filas se corta en 200 con «y 340 más»; un texto muy largo se parte en líneas; un número enorme se escribe con puntos de miles.

### Los avisos
- **Sumado en esta PC** (W-4, se va solo): «Alfa sumó el plugin Pruebas», con su frase, **Ver** y **Apagar**.
- **Llegado por git o que pide más** (W-4, hasta tocarlo o cerrarlo, como el de Ejecutar):
```
 ┌ Alfa tiene un plugin nuevo ─────────┐
 │ Pruebas: corre las pruebas y muestra│
 │ cómo salieron                       │
 │                        [Ver] [×]    │
 └─────────────────────────────────────┘
```
- **El de un plugin:** «Pruebas · Alfa» como título y su texto («Fallan 2 pruebas»), con el símbolo de su estado; **Ver** abre su panel. Se va solo como los de una sesión (W-4) y espera a que vuelvas si Iridium está atrás (R-106). Sin aviso de Windows ni sonido (D-183): los avisos de Iridium, como los demás.
- **Se apagó solo:** «Pruebas se apagó: falló 3 veces seguidas», con **Pedir arreglo** y **Ver**.
- **Tope:** un plugin da hasta 3 avisos por minuto; los de más no se muestran y quedan en el registro.

## Piezas de UI nuevas
Ninguna: el bloque de Ajustes usa `Ajuste`, las filas y el interruptor; las acciones de una fila, los botones chicos de las filas de Scripts y el cuadro de confirmación de siempre; el panel, la cabecera (W-9), `.bloque`, `.filas`, `.senal`, `.punto`, `.cuenta` y `.boton`; los avisos, los de W-4. El ícono de la sección sale de los de Iridium (la ficha elige uno por su nombre).

| Pieza | Por qué hace falta | Agregada al sistema |
|---|---|---|
| — | — | — |
