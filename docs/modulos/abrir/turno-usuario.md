# Un turno para el usuario, y cuándo probar (T-472)

**Fecha:** 2027-01-01
**Estado:** para aprobar (Q-607)
**Maquetas, para tocarlas:** `diseno/pantallas/turno-usuario.html` (la PC) y `diseno/pantallas/movil-turno-usuario.html` (el celular). Abajo, cada una tiene una tira para pasar de un estado a otro.
**Base:** los turnos de las IA (`../paralelo/encargos.md`, D-476, D-485 a D-488). Frentes › Ahora no se dibuja aquí: la cambia E-213.

## En pocas palabras
Tocas **Quiero probar** y la PC es la próxima cosa que queda para ti. Lo que corre termina, no empieza nada más y te avisa cuando está libre. Y antes de abrir algo, su botón te dice si es buen momento o qué interrumpe.

## Cómo funciona

### Quiero probar
1. El botón está siempre abajo a la izquierda, en cualquier sección. Dice cuánto falta si la PC está ocupada. En el celular es un renglón arriba de Proyectos.
2. **Si está libre,** es tuya en el momento.
3. **Si está ocupada,** vas primero, antes que todos los encargos. La orden que corre termina; no se corta.
4. **Cuando se libera,** te avisan Iridium, Windows y el celular.
5. **Mientras es tuya,** en ningún proyecto empieza algo con el motor, unas pruebas (tampoco las cortas), el armado de una app ni una versión nueva de Iridium.
6. **Las IA siguen:** leen, escriben código, reciben la carpeta. Solo esperan lo pesado, y su lugar en la fila se conserva.

Abrir un script que necesita la PC también te da el turno, sin tocar Quiero probar. Si no, lo que dice «Puedes abrirlo ahora» podría dejar de ser cierto diez segundos después.

### Cómo se suelta
| Qué pasa | Qué hace Iridium |
|---|---|
| Tocas **Soltar la PC** | La suelta en el momento |
| Cierras todo lo que abriste | La suelta a los 5 minutos, que sirven para contestar o abrir lo siguiente. Lo dice, con **Soltarla ya** y **Sigo probando** |
| Te la dieron y no abriste nada en 10 minutos | Pregunta «¿Sigues probando?» |
| Hay algo abierto y nadie toca la PC hace 15 minutos | Pregunta lo mismo |
| No contestas en 10 minutos | La suelta. **Lo que dejaste abierto no se cierra nunca** |
| Contestas **Sigo probando** | No vuelve a preguntar en 30 minutos |

Solo pregunta si alguien espera la PC: sin nadie en la fila, el turno no molesta a nadie. Con un mando, Windows cree que nadie toca la PC; por eso pregunta antes de soltar. Si la suelta con tu programa abierto, sigue frenado lo que ese programa arruinaría: el motor y las mediciones.

### Lo que necesita cada script
Una línea nueva en `docs/scripts.md`, que escribe la IA:

```markdown
## Jugar la última versión
El juego armado, con los últimos cambios.
**Ejecutar:** `Alfa/Alfa.exe`
**Para abrirlo:** PC tranquila
```

| Valor | Cuándo | Con qué choca |
|---|---|---|
| `nada` | Una página, un audio, una carpeta | Con nada |
| `PC tranquila` | El juego, o algo donde se juzga la fluidez | El motor, las pruebas, un armado |
| `motor libre` | Abrir el proyecto en el motor para mirar | El motor y las mediciones |

- No se llama `**Necesita:**` porque esa línea ya existe y dice qué archivos hacen falta para armar.
- Un script con `**Abrir:**` y sin la línea cuenta como `nada`: abre una carpeta, un archivo o una página.
- Un script con `**Ejecutar:**` y sin la línea **no se adivina**: el botón dice «No dice qué necesita», también cuando la PC es tuya. No toma el turno.

### Qué dice el botón
Vale en todos los lugares donde se abre un script: Scripts, la Bandeja, el chat y **Ejecutar Alfa**.

| Ahora | Se lee | Se puede |
|---|---|---|
| No choca con nada | «Puedes abrirlo ahora» | Abrir |
| Corre una medición o algo con el motor | «Ahora interrumpe una medición de Beta. Faltan unos 20 min» | **Avísame cuando se pueda** · **Abrir igual** |
| Corren pruebas comunes o un armado | «Ahora irá lento: corren las pruebas de Beta. Faltan unos 6 min» | Lo mismo |
| La PC está cargada con algo que Iridium no lanzó | «Puede ir lento: la PC está al 82 % con algo que no lanzó Iridium» | **Abrir igual** |
| Ya la pediste y esperas | «Ahora interrumpe una medición de Beta. Te toca en unos 20 min» | **Abrir igual** |
| No dice qué necesita y corre algo | «Corre una medición de Beta. Este script no dice si eso lo afecta» | **Avísame cuando se pueda** · **Abrir igual** |

- **Interrumpir y andar lento son cosas distintas.** Lo primero arruina el trabajo de una IA; lo segundo, solo tu prueba. Se dicen distinto para que decidas bien.
- **Avísame cuando se pueda** es Quiero probar desde ese botón: también te guarda la PC. Un aviso que no la guardara llegaría cuando ya la tiene el siguiente. Al tocar el aviso, el script queda a la vista para abrirlo.
- **Abrir igual** lo abre y te da el turno. Si arruinó una corrida, Iridium se lo dice a la IA de ese encargo, que la repite cuando sueltas la PC en vez de creerle al resultado.

### La Bandeja
- Las pruebas se separan en dos grupos: **Pruebas que puedes hacer ya** y **Pruebas con la PC libre**. Sale solo, del script que cita cada una. Con dos scripts, cuenta el que más pide. Una prueba sin script (la del celular, mirar una captura) va en «ya».
- Arriba va el grupo que puedes hacer en ese momento. La que frena conserva su seña y va primera en su grupo.
- **Probar las 3 seguidas** pide el turno una sola vez. Al enviar una se abre la siguiente, y la PC no se suelta entre una y otra.
- Sin ninguna prueba que necesite la PC, la Bandeja queda como hoy. Adentro de cada tarjeta nada cambia: la hace PR-I10.
- El turno vale para todos los proyectos: el panel dice si hay pruebas de otro.

### El celular
Se pide la PC, se ve cuánto falta, se deja de esperar, se contesta «¿Sigues probando?» y se suelta. Abrir el script se hace en la PC. Los avisos llegan por la app de Iridium (AN-I3), así que fuera de la Wi-Fi de tu casa no llegan hasta que sumes Tailscale; en la PC llegan siempre.

## De dónde sale el tiempo
Es lo que esa misma orden suele tardar en ese proyecto (la del medio de sus últimas nueve corridas, lo que ya usa Frentes › Ahora), menos lo que lleva. Si corren varias, cuenta la que más falta.

| Caso | Se lee |
|---|---|
| Hay corridas anteriores | «Faltan unos 20 min», redondeado a 5 |
| Más de una hora | «Faltan unas 3 h» |
| Nunca corrió | «No se sabe cuánto falta: es la primera vez que corre, lleva 12 min». Si la pediste, «Te toca cuando termine» |
| Ya pasó lo que suele tardar | «Tarda más de lo normal: suele tardar 20 min, lleva 35» |
| Corren varias y una no se sabe | «No se sabe cuánto falta» |

Nunca hay un número que no salga de corridas de verdad.

## Los casos raros
| Caso | Qué pasa |
|---|---|
| **Lo que corre dura horas** | No se corta. Ves cuánto falta antes de pedirla, y puedes **Abrir igual** sabiendo qué se repite. Si falta más de media hora, no se frena a todos por gusto: puede empezar solo lo que, por sus corridas anteriores, termina antes que eso. Sin corridas anteriores, no empieza |
| **Un encargo encadena varias órdenes** | Termina la que corre, no el encargo. Él conserva su lugar y sigue cuando sueltas |
| **Un encargo dejó el motor abierto** | Se le pide que guarde y lo cierre, como hoy cuando abres el tuyo. Hasta entonces, dice «Beta está cerrando el motor» |
| **Se cierra Iridium con el turno tomado** | El turno está en disco. Mientras está cerrado nada pesado empieza, porque lo lanza él. Al abrirlo, si lo que abriste sigue abierto el turno sigue; si no, se suelta |
| **Se cierra mientras esperabas** | Conservas el primer lugar si vuelve antes de 2 horas. Si no, se retira y lo dice |
| **Se apaga o se duerme la PC** | Al apagarse se suelta. Al despertar, el rato dormido no cuenta y, si alguien espera, pregunta |
| **Abres el juego sin pedir turno, desde Iridium** | Te da el turno solo |
| **Lo abres por fuera** (un acceso directo) | Iridium reconoce un motor, como hoy, y el `.exe` de un script que diga qué necesita. Lo cuenta como tu turno en la vuelta siguiente, de hasta 45 segundos. Si no llegó a tiempo, le avisa a la IA que esa corrida puede estar mal |
| **Lo abre un `.bat`, o no está en Scripts** | No se puede reconocer. La corrida sigue como hoy |
| **El script no dice qué necesita** | Lo dice, no toma el turno y deja elegir. El control se lo pide a la IA |
| **Una página o un archivo** | Iridium no sabe cuándo lo cierras: se suelta con el botón o con la pregunta |
| **Había una versión nueva de Iridium por entrar** | Vas primero. Entra cuando sueltas; sus 40 minutos de plazo no corren mientras tanto |
| **La cola está frenada o detenida** | Tu turno anda igual, y al soltarlo la cola sigue detenida |
| **Una medida estaba por correr sola** | Vas antes. Conserva su lugar |
| **Falla el aviso del celular** | El de Windows llega igual |
| **Trabajas con dos PC** | El turno es de la PC donde lo pides. El celular muestra la que tiene emparejada |

**Lo que no puede prometer.** Iridium frena lo que pasa por él. Una IA de un proyecto sin encargos puede correr pruebas por su cuenta, igual que otro programa. Por eso además mira cuánto trabaja la PC y lo dice, aunque no sepa quién es.

## Lo que elegí por ti
1. «Avísame cuando se pueda» te guarda la PC; no es solo un aviso.
2. Abrir un juego desde Iridium te da el turno sin pedirlo.
3. Los tiempos: 5 minutos al cerrar, pregunta a los 10 o 15, se suelta a los 10 sin respuesta.
4. Si lo que corre tiene para más de media hora, mientras esperas entra lo que termina antes. Es la única excepción a «no empieza nada».
5. Con tu turno tampoco entran las pruebas cortas: duran menos de 3 minutos, pero cargan la PC justo cuando juzgas la fluidez.

## Diseño técnico

### Las piezas
- **`core/turno-usuario.ts`** (nuevo, sin disco): en qué está el turno, cuánto falta, con qué choca cada valor y qué se lee. Recibe los datos y la hora, así cada caso de arriba es una prueba.
- **`core/encargos.ts`:** `queToca` y `trabaDelPedido` suman un motivo, «Espera a que el usuario termine de probar», para `motor` y `pruebas`; la `carpeta` sola sigue. Va en el mismo lugar que `porEntrar`, que ya frena toda la PC. Lo apartado para otro (D-476) no le gana al usuario.
- **`app/turno-usuario.ts`** (nuevo): pedir, dar, soltar, preguntar, y avisar por la ventana, Windows y el celular.
- **`app/encargos.ts`:** la orden que se arruinó con Abrir igual lleva su aviso a la IA, por el mismo camino que `motor-abierto`.
- **Los que también esperan:** `VigiaArmados` (`app/abrir.ts`), el armado de Iridium (D-122) y `EntradaVersion`. Hoy no miran los turnos: es una condición nueva en cada uno.
- **Estancados (D-487):** el rato de tu turno no cuenta como espera; si no, despertaría al Director sin motivo.
- **`core/visor/scripts.ts` y `core/control/scripts.ts`:** leen `**Para abrirlo:**`, la sacan de la descripción y marcan un valor que no existe. Que falte en un `**Ejecutar:**` se pide desde que el proyecto pasó por la novedad, como se hizo con `Decide:`.
- **Lo que abriste:** se lanza como los programas de los encargos (`infra/programas.ts`), que siguen a lo que abre un `.bat` aunque termine antes. No se corta nunca ni ocupa un turno de IA. Una consola de Iridium termina con su comando.
- **Cuánto trabaja la PC:** la diferencia de `os.cpus()` en 10 segundos, solo con Scripts, la Bandeja o el panel a la vista. Cargada, desde 70 %. Sin tocar la PC: `powerMonitor.getSystemIdleTime()`. Los dos números se afinan al probar.

### Los datos
En `encargos.json`, porque cambia junto con los turnos:
```
usuario?  { pidio, dio?, toma: 'pc' | 'motor', para?: { proyecto, script },
            abiertos: [{ pid, nacio, proyecto, script }], cerro?, pregunto?, sigueHasta?, arruino?: [encargo] }
```
Con `toma: 'motor'` (abriste un script `motor libre` con la PC libre), las pruebas comunes siguen: no le molestan. Quiero probar toma siempre la PC entera. Una versión anterior de Iridium no conoce el campo: lo ignora y los turnos andan como hoy.

### Los estados
```
libre ── abrir o pedir ──────────────→ tuyo ── cierra todo ──→ cerrado ── 5 min ──→ libre
ocupada ── pedir ──→ esperando ── termina ──→ tuyo             cerrado ── abre otra ──→ tuyo
ocupada ── abrir igual ─────────────→ tuyo (anota lo que arruinó)
esperando ── dejar de esperar ──→ ocupada
tuyo ── nadie la toca y alguien espera ──→ pregunta ── sigo ──→ tuyo
                                           pregunta ── soltar, o 10 min ──→ libre
```
Libre y ocupada no se guardan: se calculan, como «esperando el motor» en los encargos.

### Cómo se prueba
Las reglas con Vitest y un reloj de mentira: cada fila de las tablas de arriba. La app abierta con el motor falso y un programa de prueba que se abre y se cierra. El celular, en el teléfono emulado.

## Los pasos
Cada uno sirve solo, en este orden:

| ID | Qué queda al terminar | Se da por bueno si |
|---|---|---|
| AB-I4 | **Quiero probar en la PC:** el botón, el tiempo, el aviso de Windows, soltarla y la pregunta si te la olvidas. Sobrevive a cerrar Iridium | Con dos proyectos corriendo, al pedirla no empieza nada más, te avisa al liberarse y al soltarla la fila sigue en su orden |
| AB-I5 | **El botón dice si es buen momento:** la línea en Scripts, el framework con su novedad y su control, Avísame y Abrir igual, y la PC cargada | Cada valor contra cada estado dice lo de la tabla, y lo que Abrir igual arruina se repite |
| AB-I6 | **Desde el celular:** pedirla, ver cuánto falta, el aviso, contestar y soltarla | En el teléfono emulado, los dos avisos llegan con la app cerrada |
| AB-I7 | **Se suelta sola al cerrar lo que abriste,** y se reconoce lo que abres por fuera | Cerrar el juego la suelta a los 5 minutos; abrirlo desde su acceso directo cuenta como tu turno |
| AB-I8 | **La Bandeja separa las pruebas** y las haces seguidas en un turno | Tres pruebas seguidas con un solo turno; sin pruebas que necesiten la PC, la Bandeja queda como hoy |

AB-I4 va primero porque resuelve sola la mitad del pedido, sin esperar a que los proyectos escriban nada. Hasta AB-I7, la PC se suelta con el botón o con la pregunta. AB-I8 necesita AB-I5 y conviene después de PR-I10, que cambia la misma tarjeta.

## Descartado
- **Cortar lo que corre para darte la PC:** puede dejar una publicación a medias. Abrir igual ya cubre la prisa.
- **Detener la cola por ti:** vale para un proyecto, no avisa y alguien la tiene que soltar.
- **Que Iridium adivine qué necesita un script por su nombre:** si se equivoca, arruina una corrida diciendo que no pasa nada.
- **Soltar la PC apenas cierras el juego:** entre dos pruebas seguidas se la llevaría un encargo de una hora.
- **Frenar también a las IA que escriben:** casi no usan la PC y perderías ese rato de trabajo.
