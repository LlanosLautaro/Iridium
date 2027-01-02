# Un turno para el usuario, y cuándo probar (T-472)

**Fecha:** 2027-01-01
**Estado:** aprobado (Q-607, D-490). Repasado el mismo día con lo que sumó el usuario: cuándo se libera cada script, también donde lo cita un pendiente o el chat (E-220)
**Maquetas, para tocarlas:** `diseno/pantallas/turno-usuario.html` (la PC) y `diseno/pantallas/movil-turno-usuario.html` (el celular). Abajo, cada una tiene una lista para elegir qué corre y de quién es el turno.
**Base:** los turnos de las IA (`../paralelo/encargos.md`, D-476, D-485 a D-488). Frentes › Ahora no se dibuja aquí: la cambia E-213.

## En pocas palabras
Tocas **Quiero probar** y la PC es la próxima cosa que queda para ti. Lo que corre termina, no empieza nada más y te avisa cuando está libre. Y cada script dice si puedes abrirlo ahora o en cuánto se libera, en Scripts y en cualquier pendiente o mensaje que lo cite. Depende de lo que necesita ese script y de lo que corre: unos se frenan y otros no.

## Cómo funciona

### Quiero probar
1. El botón está siempre abajo a la izquierda, en cualquier sección. Si la PC está ocupada, dice en cuánto te toca: «Quiero probar · te toca en unos 20 min». En el celular es un renglón arriba de Proyectos.
2. **Si está libre,** es tuya en el momento.
3. **Si está ocupada,** vas primero, antes que todos los encargos. La orden que corre termina; no se corta.
4. **Cuando se libera,** te avisan Iridium, Windows y el celular.
5. **Mientras es tuya,** en ningún proyecto empieza algo con el motor, unas pruebas (tampoco las cortas), el armado de una app ni una versión nueva de Iridium.
6. **Las IA siguen:** leen, escriben código, reciben la carpeta. Solo esperan lo pesado, y su lugar en la fila se conserva.

Abrir un script que dice que necesita la PC o el motor también te da el turno, sin tocar Quiero probar. Si no, lo que dice «Puedes abrirlo ahora» podría dejar de ser cierto diez segundos después.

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

| Valor | Cuándo | Con qué choca | Qué se te guarda al abrirlo |
|---|---|---|---|
| `nada` | Una página, un audio, una carpeta | Con nada | Nada |
| `PC tranquila` | El juego, o algo donde se juzga la fluidez | El motor, las mediciones, las pruebas, un armado | La PC entera |
| `motor libre` | Abrir el proyecto en el motor para mirar | El motor y las mediciones | El motor: las pruebas comunes y los armados pueden seguir |

- No se llama `**Necesita:**` porque esa línea ya existe y dice qué archivos hacen falta para armar.
- Un script con `**Abrir:**` y sin la línea cuenta como `nada`: abre una carpeta, un archivo o una página.
- Un script con `**Ejecutar:**` y sin la línea **no se adivina**: se lee «No dice qué necesita», también cuando la PC es tuya. Abrirlo no te da el turno, tampoco con **Abrir igual**.

### Qué frena a cada script
Cada uno mira solo lo que choca con él. Por eso, en el mismo momento, uno se puede abrir y otro no:

| Corre | `nada` | `motor libre` | `PC tranquila` | No lo dice |
|---|---|---|---|---|
| Nada | Ahora | Ahora | Ahora | «No dice qué necesita» |
| Unas pruebas comunes o un armado (faltan 6 min) | Ahora | **Ahora** | En unos 6 min; ahora irá lento | Dice qué corre y cuánto le falta |
| Algo con el motor (faltan 45 min) | Ahora | En unos 45 min; ahora lo interrumpe | En unos 45 min; ahora lo interrumpe | Lo mismo |
| Una medición (faltan 20 min) | Ahora | En unos 20 min; ahora la interrumpe | En unos 20 min; ahora la interrumpe | Lo mismo |
| El motor (5 min) y unas pruebas (25 min) | Ahora | **En unos 5 min** | **En unos 25 min** | Lo mismo, con los 25 |
| Otro programa carga la PC, también con la PC tuya | Ahora | Ahora | Puede ir lento | «No dice qué necesita» |
| Nada, y la PC es tuya | Ahora | Ahora | Ahora | «No dice qué necesita» |
| Unas pruebas, y tienes solo el motor | Ahora | Ahora | Cuando terminen las pruebas; ahora irá lento | Dice qué corre y cuánto le falta |

### Qué dice el botón
Las mismas palabras en todos los lugares. Primero, en fuerte, si se puede o cuándo; después, por qué:

| Ahora | Se lee | Se puede |
|---|---|---|
| No choca con nada | «**Puedes abrirlo ahora**» | Abrir |
| Corre una medición o algo con el motor | «**Libre en unos 20 min** si lo pides. Ahora interrumpe una medición de Beta» | **Avísame cuando se pueda** · **Abrir igual** |
| Corren pruebas comunes o un armado | «**Libre en unos 6 min** si lo pides. Ahora irá lento: corren las pruebas de Gamma» | Lo mismo |
| Corren las dos cosas | «**Libre en unos 25 min** si lo pides. Ahora interrumpe lo que Beta hace con el motor; también corren las pruebas de Gamma» | Lo mismo |
| No se sabe cuánto falta | «**No se sabe cuándo se libera**: es la primera vez que corre, lleva 12 min. Ahora interrumpe…» | Lo mismo |
| Ya la pediste y esperas | «**Te toca en unos 20 min**. Ahora interrumpe una medición de Beta» | **Abrir igual** |
| La PC está cargada con algo que Iridium no lanzó | «**Puede ir lento**: la PC está al 82 % con algo que no lanzó Iridium» | **Abrir igual** |
| No dice qué necesita y corre algo | «**No dice qué necesita**. Corre una medición de Beta: faltan unos 20 min» | **Avísame cuando se pueda** · **Abrir igual** |
| No dice qué necesita y no corre nada | «**No dice qué necesita**» | Abrir |
| Ya lo abriste | «**Abierto**». Uno de `nada`, «**Se abrió**», y se puede abrir otra vez | — |

- **«Si lo pides» es a propósito.** Ese tiempo es el que te toca a ti, porque vas primero. Si no lo pides, al terminar lo que corre puede empezar otra orden, y el número vuelve a subir. Por eso va también en lo corto.
- **Interrumpir y andar lento son cosas distintas.** Lo primero arruina el trabajo de una IA; lo segundo, solo tu prueba. Se dicen distinto para que decidas bien. Con las dos a la vez, va primero lo que se arruina.
- **Avísame cuando se pueda** es Quiero probar desde ese botón: también te guarda la PC. Un aviso que no la guardara llegaría cuando ya la tiene el siguiente. Guarda lo que ese script necesita: para uno de `motor libre`, solo el motor, y por eso puede tocarte antes. Para uno que no dice qué necesita, la PC entera. Al tocar el aviso, el script queda a la vista para abrirlo.
- **Abrir igual** lo abre y te da el turno, salvo uno que no dice qué necesita. Lo que corría sigue hasta terminar. Si se arruinó, Iridium se lo dice a la IA de ese encargo, que la repite cuando sueltas la PC en vez de creerle al resultado.
- **Lo que ya se arruinó no se interrumpe dos veces.** Mientras termina, a los demás scripts solo los hace andar lento: «Ahora irá lento: sigue una medición de Beta, que ya se va a repetir». A los de `motor libre` no los frena. Si la PC ya es tuya, en vez de «Libre en…» dice «**Irá lento unos 20 min más**».
- **Se actualiza solo** mientras lo miras, sin volver a entrar.

### Dónde se ve
| Lugar | Cómo |
|---|---|
| **Scripts** | Un renglón en cada script, sin abrirlo ni pasar el mouse. El orden no cambia: es el de `scripts.md` |
| **Un pendiente que cita un script** (prueba, tarea, decisión) | Al lado de su botón. Si cita dos, cada uno dice lo suyo. Plegado, la versión corta junto a su código: «Ahora», «Libre en unos 20 min si lo pides», «Te toca en unos 20 min», «Te toca cuando termine», «No se sabe cuándo se libera», «Irá lento unos 20 min más», «Puede ir lento», «No dice qué necesita», «Abierto». Con dos, cuenta el que no se puede abrir y, de esos, el que más tarda |
| **El chat** | Al lado del botón del script citado |
| **El celular** | En el pendiente y en el chat, las mismas palabras, con «Esto se hace en la PC» y **Avísame cuando se pueda**. No ofrece abrirlo ni **Abrir igual** |
| **Ejecutar Alfa** (la tarjeta y la barra del proyecto) | No hay lugar para el renglón: lo dice al pasar el mouse. Si no es buen momento, al tocarlo sale un aviso con lo mismo y los dos botones, en vez de abrir |

### La Bandeja
- Las pruebas se separan en dos grupos: **Pruebas que puedes hacer ya** y **Pruebas con la PC libre**. Sale solo, del script que cita cada una. Con dos scripts, cuenta el que más pide. Una prueba sin script (la del celular, mirar una captura) va en «ya». La de un script que no dice qué necesita va con las de la PC libre, que es lo prudente.
- El grupo dice qué pide la prueba y no cambia con lo que corre, para que no salte de lugar mientras la lees. Lo del momento lo dice cada script: con unas pruebas comunes corriendo, la de mirar algo en el motor sigue en el grupo de la PC libre y dice «Puedes abrirlo ahora».
- Arriba va el grupo que puedes hacer en ese momento. La que frena conserva su seña y va primera en su grupo.
- **Probar las 3 seguidas** pide el turno una sola vez. Al enviar una se abre la siguiente, y la PC no se suelta entre una y otra.
- Sin ninguna prueba que necesite la PC, la Bandeja queda sin grupos, como hoy. Si las terminaste en este turno, el grupo se queda con «Hiciste las 3» y **Soltar la PC** hasta que la sueltas. Adentro de la tarjeta solo se suma el renglón del script; lo demás lo hace PR-I10.
- El turno vale para todos los proyectos: el panel dice si hay pruebas de otro.

### El celular
Se pide la PC, se ve cuánto falta, se deja de esperar, se contesta «¿Sigues probando?» y se suelta. Abrir el script se hace en la PC. Cuando cierras el juego, la pantalla «La PC» dice que se suelta en 5 minutos, sin un aviso aparte: estás en la PC, que ya te lo dice. Los avisos llegan por la app de Iridium (AN-I3), así que fuera de la Wi-Fi de tu casa no llegan hasta que sumes Tailscale; en la PC llegan siempre.

## De dónde sale el tiempo
Es lo que esa misma orden suele tardar en ese proyecto (la del medio de sus últimas nueve corridas, lo que ya usa Frentes › Ahora), menos lo que lleva. Si corren varias, cuenta la que más falta. En Quiero probar entran todas; en un script, solo las que chocan con él: por eso uno puede decir 5 minutos y otro 25.

| Caso | Se lee |
|---|---|
| Hay corridas anteriores | «Faltan unos 20 min», redondeado a 5. Con menos de 10, el minuto: «unos 6 min». En el último, «1 min» |
| Más de una hora | «Faltan unas 3 h» |
| Nunca corrió | «No se sabe cuánto falta: es la primera vez que corre, lleva 12 min». Si la pediste, «Te toca cuando termine». Un script: «No se sabe cuándo se libera» |
| Ya pasó lo que suele tardar | «No se sabe cuánto falta: suele tardar 20 min, lleva 35» |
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
| **El script no dice qué necesita** | Lo dice, no toma el turno y deja elegir. Si lo abres mientras corre algo, Iridium le avisa a esa IA que la corrida puede estar mal. El control le pide la línea a la IA del proyecto |
| **Tienes el motor y quieres jugar** | El juego dice cuándo terminan las pruebas que siguen. **Avísame** te guarda la PC entera sin soltar el motor |
| **La pides con la PC cargada por otro programa** | Es tuya, pero tu turno no frena a ese programa: el juego sigue diciendo «Puede ir lento» hasta que la PC se alivia |
| **Esperas la PC entera y abres uno de `motor libre`** | Si dice «Puedes abrirlo ahora», se abre y conservas tu lugar: la PC entera te toca igual cuando termine lo demás. Con **Abrir igual**, también |
| **Lo que corre termina mientras miras** | El renglón pasa a «Puedes abrirlo ahora». Si nadie la pidió y entra otra orden, vuelve a decir cuánto falta |
| **Una prueba corta (D-488)** | Cuenta como cualquier prueba: frena a los de `PC tranquila` ese rato, con su tiempo |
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
- **`core/turno-usuario.ts`** (nuevo, sin disco): en qué está el turno, cuánto falta, con qué choca cada valor y qué se lee. Recibe los datos y la hora, así cada caso de arriba es una prueba. Una sola función arma el texto de un script (`decide` en las maquetas: lo fuerte, el resto, lo corto y qué se puede tocar), y la usan Scripts, los pendientes, el chat, Ejecutar Alfa y el celular, para que nunca digan cosas distintas.
- **Un solo renglón en la ventana** (`Momento`, la pieza nueva): en `Scripts.tsx`, en `ScriptsCitados` de `Pendiente.tsx` y en el script citado del chat, que llega con PR-I10. Escucha un solo evento con lo que corre; no pregunta cada uno por su cuenta. El celular recibe el texto ya armado.
- **`core/encargos.ts`:** `queToca` y `trabaDelPedido` suman un motivo, «Espera a que el usuario termine de probar», para `motor` y `pruebas`; la `carpeta` sola sigue. Si tomaste o pediste solo el motor, frena `motor` y las medidas (`sola`), no las pruebas. Va en el mismo lugar que `porEntrar`, que ya frena toda la PC. Lo apartado para otro (D-476) no le gana al usuario.
- **`app/turno-usuario.ts`** (nuevo): pedir, dar, soltar, preguntar, y avisar por la ventana, Windows y el celular.
- **`app/encargos.ts`:** la orden que se arruinó con Abrir igual lleva su aviso a la IA, por el mismo camino que `motor-abierto`.
- **Los que también esperan:** `VigiaArmados` (`app/abrir.ts`), el armado de Iridium (D-122) y `EntradaVersion`. Hoy no miran los turnos: es una condición nueva en cada uno.
- **Estancados (D-487):** el rato de tu turno no cuenta como espera; si no, despertaría al Director sin motivo.
- **`core/visor/scripts.ts` y `core/control/scripts.ts`:** leen `**Para abrirlo:**`, la sacan de la descripción y marcan un valor que no existe. Que falte en un `**Ejecutar:**` se pide desde que el proyecto pasó por la novedad, como se hizo con `Decide:`.
- **Lo que abriste:** se lanza como los programas de los encargos (`infra/programas.ts`), que siguen a lo que abre un `.bat` aunque termine antes. No se corta nunca ni ocupa un turno de IA. Una consola de Iridium termina con su comando.
- **Cuánto trabaja la PC:** la diferencia de `os.cpus()` en 10 segundos, solo con Scripts, la Bandeja o el panel a la vista. Cargada, desde 70 %. Sin tocar la PC: `powerMonitor.getSystemIdleTime()`. Los dos números se afinan al probar.

### Los datos
**Lo que guarda AB-I4,** en `encargos.json`, porque cambia junto con los turnos:
```
usuario?   { pide?: 'pc', toma?: 'pc', pidio, dio?, abrio?, pregunto?: { cuando, por }, sigueHasta?, visto }
pausas?    [{ desde, hasta }]     los últimos ratos del usuario con la PC: no cuentan como espera de los demás
tardaron?  [{ clave, ms: [] }]    lo que tardaron los últimos armados de cada app, que no pasan por los encargos
```
`pide` es la espera y `toma`, el turno: nunca los dos. `visto` es la última vez que Iridium estuvo abierto, para las 2 horas. Cuándo se apagó la PC va aparte (`pc-apagada`), porque Windows no espera a que se guarde lo demás. Las pruebas acortan los tiempos con `IRIDIUM_TURNO_RAPIDO` (60: diez minutos son diez segundos).

Hasta AB-I7 no se sabe qué abriste ni cuándo lo cierras:
- **La pregunta de los 10 minutos** mira solo lo abierto desde Iridium. Si juegas desde un acceso directo y alguien espera, pregunta igual. Desde que abres algo en Iridium, pregunta a los 15 minutos sin tocar la PC.
- **Al reabrir Iridium** con el turno tomado, el turno sigue, sin mirar si lo que abriste sigue abierto.

**Lo que suman los pasos que siguen:**
```
usuario?  { pidio?, dio?, toma?: 'pc' | 'motor', pide?: 'pc' | 'motor', para?: { proyecto, script },
            abiertos: [{ pid, nacio, proyecto, script }], cerro?, pregunto?, sigueHasta?, arruino?: [orden] }
```
`toma` es lo que ya tienes y `pide`, lo que esperas: con el motor en la mano puedes pedir la PC entera, y esperándola puedes abrir algo en el motor. Con `toma: 'motor'` (abriste un script `motor libre`, o lo pediste con **Avísame**), las pruebas comunes siguen: no le molestan. Quiero probar toma siempre la PC entera. `arruino` nombra la orden y no solo el encargo, para no contarla como algo que todavía se puede interrumpir. Una versión anterior de Iridium no conoce el campo: lo ignora y los turnos andan como hoy.

### Los estados
```
libre ── abrir o pedir ──────────────→ tuyo ── cierra todo ──→ cerrado ── 5 min ──→ libre
ocupada ── pedir ──→ esperando ── termina ──→ tuyo             cerrado ── abre otra ──→ tuyo
ocupada ── abrir igual ─────────────→ tuyo (anota lo que arruinó)
esperando ── dejar de esperar ──→ ocupada     esperando ── abrir igual ──→ tuyo
tuyo (solo el motor) ── pedir la PC ──→ esperando, sin soltar el motor ──→ tuyo
esperando la PC ── abrir uno de motor libre ──→ sigue esperando, con el motor
tuyo ── nadie la toca y alguien espera ──→ pregunta ── sigo ──→ tuyo
                                           pregunta ── soltar, o 10 min ──→ libre
```
Libre y ocupada no se guardan: se calculan, como «esperando el motor» en los encargos.

### Cómo se prueba
Las reglas con Vitest y un reloj de mentira: cada fila de las tablas de arriba, y cada valor contra cada cosa que puede correr. La app abierta con el motor falso y un programa de prueba que se abre y se cierra. El celular, en el teléfono emulado.

## Los pasos
Cada uno sirve solo, en este orden:

| ID | Qué queda al terminar | Se da por bueno si |
|---|---|---|
| AB-I4 | **Quiero probar en la PC:** el botón, el tiempo, el aviso de Windows, soltarla y la pregunta si te la olvidas. Sobrevive a cerrar Iridium | Con dos proyectos corriendo, al pedirla no empieza nada más, te avisa al liberarse y al soltarla la fila sigue en su orden |
| AB-I5 | **Cada script dice si se puede abrir o en cuánto se libera:** en Scripts, al lado del botón en un pendiente y en el chat, y en Ejecutar Alfa. El framework con su línea, su novedad y su control; Avísame y Abrir igual; la PC cargada | Cada valor contra cada cosa que corre dice lo de las tablas, igual en todos esos lugares; con el motor y unas pruebas a la vez, cada script da su propio tiempo; lo que Abrir igual arruina se repite |
| AB-I6 | **Desde el celular:** pedirla, ver cuánto falta, el aviso, contestar y soltarla. Un pendiente o un mensaje que cita un script dice lo mismo que en la PC | En el teléfono emulado, los dos avisos llegan con la app cerrada, y un script citado dice lo mismo que en la PC |
| AB-I7 | **Se suelta sola al cerrar lo que abriste,** y se reconoce lo que abres por fuera | Cerrar el juego la suelta a los 5 minutos; abrirlo desde su acceso directo cuenta como tu turno |
| AB-I8 | **La Bandeja separa las pruebas** y las haces seguidas en un turno. Plegadas, dicen en corto si se puede | Tres pruebas seguidas con un solo turno; sin pruebas que necesiten la PC, la Bandeja queda como hoy |

AB-I4 va primero porque resuelve sola la mitad del pedido, sin esperar a que los proyectos escriban nada. Hasta AB-I7, la PC se suelta con el botón o con la pregunta. AB-I5 necesita AB-I4 (Avísame guarda la PC con él) y conviene después de PR-I10, que cambia la tarjeta del pendiente y pone en el chat y en el celular el botón o el nombre del script citado. Si PR-I10 no está, AB-I5 entra en Scripts, en los pendientes y en Ejecutar Alfa, y el chat se suma al llegar. AB-I6 y AB-I8 necesitan AB-I5.

## Descartado
- **Cortar lo que corre para darte la PC:** puede dejar una publicación a medias. Abrir igual ya cubre la prisa.
- **Detener la cola por ti:** vale para un proyecto, no avisa y alguien la tiene que soltar.
- **Ordenar los scripts por los que se pueden abrir:** cambiarían de lugar justo cuando vas a tocar uno.
- **Decir solo «Libre en 20 min», sin «si lo pides»,** ni siquiera en corto: sin pedirla, a los 20 minutos puede haber empezado otra cosa, y habrías esperado para nada.
- **Que Iridium adivine qué necesita un script por su nombre:** si se equivoca, arruina una corrida diciendo que no pasa nada.
- **Soltar la PC apenas cierras el juego:** entre dos pruebas seguidas se la llevaría un encargo de una hora.
- **Frenar también a las IA que escriben:** casi no usan la PC y perderías ese rato de trabajo.
