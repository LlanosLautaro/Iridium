# Diseño técnico de los encargos y los turnos (parte 7, etapa 3)

**Fecha:** 2026-12-24
**Estado:** cerrado (las decisiones, en D-414)
**Base:** `director.md` (D-407, D-409), `ux.md` › Parte 7 y el ensayo de la Colt 1911 (Q-577). Sobre `src/main/app/paralelo.ts`, `src/main/infra/copias.ts`, `src/main/infra/papelera.ts` y `src/main/infra/mcp-iridium.ts`.

## Qué queda al terminar
Le pides al chat de tu proyecto varias cosas para frentes distintos. Él deja un encargo por cada una e Iridium los hace avanzar: abre las copias, da los turnos, lleva los archivos pesados y junta. Se prende por proyecto y empieza en el juego. Todavía no hay pantallas nuevas ni un Director que se despierte solo: eso es la etapa 4.

## Lo que dejó el ensayo
| Pasó | Qué cambia en el diseño |
|---|---|
| Preparar llevó 15 minutos y nunca necesitó Unreal | Confirma las dos partes: preparar va a la vez que lo demás |
| Se volvió dos veces a Blender después de verla en el juego | Preparar y meter en el juego **no son dos pasos fijos**: se va y se vuelve las veces que haga falta, soltando los turnos en el medio |
| Los mismos 11 archivos se llevaron tres veces, a mano | Entregar se repite sin costo: lleva solo lo que cambió |
| De 27 minutos con Unreal ocupado, 19 fueron pruebas y fotos | El turno del motor es lo escaso: se pide con todo listo y se suelta para corregir |
| Hizo falta una copia de antes, hecha a mano | La hace Iridium antes de dar la carpeta |
| Otra IA habría necesitado los ejes, los agarres y los nombres | El encargo que entrega archivos lleva una **hoja de datos**, y sin ella no se da el turno |
| La fila de importar, compilar, armar y probar se escribió a mano | Es un script de cada proyecto, no de Iridium. Iridium lo corre y dice cómo terminó |
| Los tiempos se anotaron a mano | Salen de los cambios de estado, que Iridium ya anota con su hora |
| La luz y la vista del juego solo se conocieron al final | No lo resuelve un turno: queda en la Biblioteca (`juegos/arte.md`) |

## Las decisiones
1. **Un solo archivo, `encargos.json`,** en los datos de Iridium, con los encargos, los turnos y los programas lanzados. Van juntos porque cambian juntos: con dos archivos, un corte en el medio dejaría un turno sin dueño.
2. **La regla se calcula aparte de lo que se hace.** `core/encargos.ts` recibe cómo está todo y contesta qué toca: abrir, dar un turno, despertar, cerrar. `app/encargos.ts` lo hace y vuelve a preguntar. Se corre al terminar un turno de IA, al cambiar un encargo, al terminar un programa y en la vuelta de 45 s que ya existe.
3. **Cuatro estados guardados y un motivo calculado.** Se guarda `cola`, `trabajando`, `hecho`, `frenado` o `cancelado`. «Esperando el motor» no se guarda: se calcula cada vez, así nunca queda viejo.
4. **Pedir un turno se contesta en el acto.** Mientras la IA espera la respuesta de la herramienta está quieta, así que Iridium puede juntar su copia, llevar los archivos y darle la carpeta ahí mismo. Si no se puede, contesta qué falta, la IA termina de responder e Iridium la despierta cuando le toca. Nada queda esperando con una herramienta abierta.
5. **Un programa que usa un turno lo lanza Iridium,** con la herramienta `correr`. Sirve para el motor y para las pruebas pesadas: el turno de pruebas dura lo que dura el programa y no hay que soltarlo. Si termina en menos de 45 s, contesta con el resultado; si no, despierta al frente al terminar.
6. **Lo que se copia, se copia de verdad.** La papelera de hoy enlaza los archivos, y está bien porque la copia se borra después. Acá los dos siguen vivos: con un enlace, cambiar uno cambiaría el otro y **la copia de antes se arruinaría sola**. Vale para la copia de antes, para traer y para entregar.
7. **Una copia con encargo no la toca nadie más.** Lleva `encargo` en `copias.json`. La vuelta que hoy junta toda copia quieta, el cierre del avance solo y «escribirle la hace tuya» no valen para ella: la junta solo quien lleva los encargos, con su turno. Quieta no ocupa lugar, tampoco para el avance de otros proyectos, y se abre sin pedir que el frente diga qué toca: lo dice el encargo.
8. **El framework no cambia todavía.** Cómo trabajar un encargo se lo dice el propio mensaje y el texto de las herramientas, que solo ven los proyectos con esto prendido. Pasa al framework cuando valga para todos.

## Los datos
```
encargos.json  { version: 1, encargos: Encargo[], turnos: Turno[], programas: Programa[],
                 tope?, detenidas?, registroFila?, versionPedida?, porContar? }   (la cola, T-441)

Encargo   id · proyecto · frente · titulo
          lograr · sabe · comprobar · noTocar       (texto)
          cambia[] · trae[] · entrega[{de, a}]      (rutas relativas)
          arma[]? · borra[]?                        (lo que se arma en el proyecto; lo que hay que borrar de él; D-464)
          hoja?                                     (el documento con los datos de lo que entrega)
          motor: sí/no · tamano · despuesDe[]       (otros encargos)
          estado · orden · copia? · huellas{}       (cómo estaba cada destino)
          pide?  { turnos, desde, orden? }          (la orden, si la pidió `correr`)
          frenos: número · frenadoPor?  tú / sin cerrar / error
          arranque?  ya / mano · condiciones? { desde, filaLibre, uso } · detenido? { desde, por } · enFila?
          resumen? · juntado? · historia[{ cuando, que }]
Turno     que: carpeta / motor / pruebas · proyecto? · encargo o «chat» · desde · paso: dando / dado / retenido
Programa  pid · nacio · hijos[] · orden · carpeta · encargo · turno · salida (archivo) · termino? · codigo?
```
- **Rutas:** relativas, sin `..`, fuera de `.git` y sin pasar por un enlace que salga del proyecto. Una que no cumple rechaza el encargo y dice cuál es.
- **Lo que cambia un encargo incluye los destinos de `entrega` y lo de `arma`,** aunque no se repitan. La copia de antes, no: ver T-387, abajo.
- **Un programa se reconoce por su número y su hora de nacimiento:** Windows vuelve a usar los números. Mientras corre se anotan también los que lanzó: si un `.bat` termina y deja Unreal abierto, ese Unreal sigue siendo del encargo.
- **Los terminados** quedan 30 días.

## Las reglas

### Cuándo arranca uno de la cola
Por orden. Pasa el primero que cumple todo; los que no, no frenan a los de atrás:
- lo que tiene en `despuesDe` está **juntado**;
- su frente no tiene otro sin terminar, ni una copia abierta por otra vía;
- lo que `cambia` no comparte con uno en marcha nada que no se pueda mezclar: niveles, modelos, texturas, sonidos o lo que uno de los dos entrega. El código compartido no frena (D-415);
- hay lugar en «A la vez», contando lo que trabaja del avance solo en otros proyectos;
- queda uso. No mira el horario ni lo que dejas libre: lo pediste tú.

Va con la IA y el modelo del avance solo, en un chat nuevo por encargo. Pasa a `trabajando` recién cuando la conversación empezó de verdad: hoy, sin sesión de Claude, mandar un mensaje vuelve sin decir que no salió, y eso se corrige.

### El ida y vuelta
```
cola → preparar (copia) → pide turno → meter en el juego (carpeta) → cerrar
            ↑                                   │
            └────────── suelta el turno ────────┘
```
**Al pedir la carpeta.** Primero se comprueba todo, sin tocar nada:
1. La copia no tiene cambios sin guardar y, si entrega archivos, están su hoja y todos los archivos.
2. Nadie tiene la carpeta, el chat del proyecto no está respondiendo y, si `cambia` cae en la carpeta de un motor abierto por ti, se espera a que lo cierres.
3. Con `motor`, está libre también. Se dan los dos o ninguno.
4. Ningún destino cambió por otro lado (la tabla de abajo) y hay lugar en el disco y en la papelera.

Después se anota el turno como **dando**, y recién ahí se hace:

5. Se guarda **la copia de antes:** de lo que nombra `cambia`, lo que git ignora o está sin guardar; de lo que entrega, solo lo que se pisa o se borra (D-464). Los niveles del proyecto, siempre.
6. Se junta la copia. Si choca, la carpeta no cambió: el turno se devuelve y el frente lo resuelve en su copia.
7. Se llevan los archivos, anotando la huella de cada uno al terminarlo. El turno queda **dado**.

Un corte entre el 5 y el 7 deja el turno en «dando», con dueño: al volver, sigue desde el que faltaba.

La copia tiene que estar quieta, salvo que sea su propia IA la que espera la respuesta. Si justo le estás escribiendo a ese frente, el turno espera a que termine. Al chat del proyecto, cuando pide él, no se le exige estar callado.

**Con la carpeta,** el frente trabaja en ella por su ruta, solo sobre lo que dijo, y guarda en git nombrando sus archivos. Sus documentos los escribe después, en su copia.

**Al soltarla,** Iridium comprueba que no quede nada suyo sin guardar ni un programa suyo abierto, compara lo que cambió con lo que decía, renueva las huellas (el frente pudo cambiar en el juego lo que había entregado) y trae todo a la copia. Si quedó algo, no la suelta y dice qué.

### Llevar un archivo
| En el destino | Qué hace |
|---|---|
| No hay nada | Lo copia |
| Es igual | Nada |
| Es como estaba al abrir el encargo, o como lo dejó la entrega anterior | Lo manda a la papelera y lo reemplaza |
| Cambió por otro lado | No lo toca. Los dos quedan, el turno no se da y lo dice |

Copia a un nombre provisorio al lado, comprueba la huella y recién ahí lo cambia de nombre: un corte nunca deja uno a medias. Primero compara tamaño y fecha, y lee el archivo entero solo si difieren. Si uno falla, el turno sigue en «dando»: se reintenta una vez y, si no, queda retenido y pasa al chat del proyecto, con la copia de antes a mano.

### Dar los turnos
- **El del usuario va antes que todos (T-472, D-490).** Con «Quiero probar» pide la PC: lo que corre termina y desde ahí no empieza nada con el motor ni unas pruebas, tampoco las cortas, en ningún proyecto ni pedidas por un chat (`trabaPorElUsuario`, en `core/turno-usuario.ts`).
  - **Lo que sigue:** la carpeta sola se da como siempre, y nadie pierde su lugar en la fila. Quien la recibió para una orden pesada la suelta y vuelve a la fila (`vuelveALaFila`).
  - **La única excepción:** mientras espera, si a lo que corre le falta más de media hora, entra la orden que por sus corridas anteriores termina antes que eso.
  - **Un motor que quedó abierto:** se le pide una vez a su IA que guarde y lo cierre (`cerrar-motor`). Hasta entonces la PC no es del usuario.
  - **También esperan** lo que se arma solo, la versión nueva de Iridium, con su plazo quieto, y la que se publica.
  - Ese rato no cuenta como espera: no hace a nadie estancado (D-487) ni apura a una medida. Las reglas completas, en `../abrir/turno-usuario.md`.
- Por orden de llegada; el que no puede recibir todo no frena a los demás. Al que se le devuelve para que arregle algo conserva la hora de su primer pedido (D-432).
- **Lo que pidió con la carpeta se le guarda (D-476).** Mientras Iridium se la prepara, el motor o las pruebas son suyos (hasta 10 minutos), y también si solo le falta terminar de responder, que el chat del proyecto calle o que termine una sincronización (hasta 5 minutos seguidos). Vive en memoria (`Situacion.apartados`, `anotarReservas`): si la preparación se niega, espera o se corta, se suelta sola y sigue el próximo. Quien espera algo largo no guarda nada. Si no se le da lo que le tocaba, el registro dice por qué.
- **Carpeta** y **pruebas:** uno por proyecto; con las pruebas, hasta dos proyectos a la vez (D-486, `PRUEBAS_A_LA_VEZ`). **Motor:** uno en toda la PC.
- **Una medida corre sola (T-464).** Con `sola: true` en `correr`, la orden espera a que no corra ninguna otra de ningún proyecto, y mientras corre no empieza otra. Cómo espera (T-474, D-489):
  - **Recibe la carpeta y el motor recién cuando puede arrancar.** Espera también a quien ya recibió la carpeta para su orden y está por correrla.
  - **Cuándo le toca:** si solo le falta que terminen las pruebas que ya corren. Ahí no empieza otra orden, del motor ni de pruebas (`leTocaMedir`). La carpeta y el motor se siguen prestando a quien trabaja a mano; pasada una hora de espera, también se le guardan (`apartarParaMedir`).
  - **Si corre una orden del motor,** que puede seguir horas, espera sin frenar a los demás, y le toca cuando esa termina.
  - **Elegida, nadie se cuela** hasta que corre, ni los que estaban antes en la fila. Si la preparación pasa los 10 minutos y empieza otra orden, al recibir la carpeta la suelta y vuelve a la fila en su lugar (`vuelveALaFila`).
  - **Con la carpeta ya en la mano** no se le quita: `correr` le dice que la suelte y pida la medida con `carpeta: true`.
  - `frentes_ver` y Frentes › Ahora dicen qué espera, quién lo corre y si mientras tanto los demás siguen.
- **Las cortas, por un lugar aparte (T-443, D-488).** Una sola en toda la PC, fuera del tope de las largas (`hayLugarCorto`, `core/cortas.ts`).
  - **Cuál entra:** la misma orden, en ese proyecto, terminó bien al menos dos veces y ninguna de sus últimas cinco corridas llegó a 3 minutos. Solo lo que no abre ventanas: Vitest, los tipos y el formato. Un `.bat` o algo que no se reconoce va por la fila.
  - **Cuándo se cierra:** con una medida corriendo o por correr, y con el motor en uso, también si lo abriste tú. Ahí una corta va por la fila como cualquiera.
  - **Si se alarga:** a los 3 minutos pasa a contar como larga (`anotarAlargadas`) y no se corta. Ninguna otra larga de su proyecto empieza hasta que terminen las dos, y nunca corren más de tres en la PC. Esa corrida queda en la historia, así que la próxima vez va por la fila.
- **Antes de entrar en la fila de las pruebas** se mira si a la carpeta donde va a correr le falta instalar lo que usa la orden (`infra/instalado.ts`). Si falta, `correr` dice qué y con qué se instala, sin tomar turno. Solo avisa de lo que pide su `package.json`.
- **Motor ajeno:** un Unreal o un Godot abierto que no salió de `correr` se toma por tuyo y nadie lo cierra. Se busca cuando alguien quiere el motor o la carpeta y, mientras un frente los tiene, en cada vuelta. Si abres el tuyo en ese rato, Iridium te avisa y le pide al frente que guarde y suelte.
- Un encargo que se corta conserva la carpeta, y el motor solo si el programa sigue abierto. El chat del proyecto también puede pedir la carpeta para construir él, y usar `correr` mientras la tiene.
- **Una carpeta nunca queda sin salida.** Si el encargo se cancela o se frena dos veces, el turno pasa al chat del proyecto, que ordena y lo suelta. Si lo detuviste tú, queda retenido hasta que le escribas o lo canceles; el chat del proyecto también lo puede tomar si se lo pides.
- **`correr` con el turno ocupado** guarda la orden y contesta que espera. Cuando toca, Iridium la lanza y despierta al frente al terminar.
- **Lo que se cuelga no frena la fila (T-408, D-462).** Avanza lo que escribe en su salida o cambia un archivo de su carpeta. Unas pruebas que pasan 20 minutos sin nada de eso se cortan con todo lo que abrieron, su turno pasa al que sigue, a su IA se le dice por qué con lo último que escribió y a ti te llega un aviso. Ante la duda (sus procesos se mueven, o escribe y no termina) primero se avisa. Lo que corre con el motor nunca se corta: se avisa. La segunda vez que se cuelga, el encargo queda frenado.

### Cuando la IA termina de responder
| Cómo terminó | Qué pasa |
|---|---|
| Cerró el encargo | Si le falta juntar o llevar algo, Iridium pide la carpeta por él, con las mismas reglas. Ya juntado, sigue el próximo del frente; sin otro, se cierra la copia |
| Pidió un turno o tiene un programa corriendo | Espera, sin ocupar lugar |
| Dejó algo suyo trabajando de fondo | Sigue trabajando: se mira al terminar |
| Nada de eso | Se le pide una vez que cierre o diga qué espera. Si tampoco, queda frenado |
| La detuviste tú | Frenado, sin escribirle. Tu próximo mensaje ahí lo retoma |
| Un corte: se acabó el uso, sin conexión, Iridium cerrado | Primero en la cola, con su chat y su carpeta. No cuenta como freno |
| Otro error, o el chat ya no existe | Frenado. Se prueba una vez más; con el chat perdido, en uno nuevo |
| Frenado dos veces sin que lo detengas tú | No se lanza una tercera |

Cerrar con la carpeta sin soltar se rechaza. Al cerrar Iridium se detienen todas las IA por el mismo camino que cuando la detienes tú: se anota antes que es un cierre, para no confundirlos.

**Si le escribes a un frente sin encargo abierto,** se le abre uno tuyo con ese mensaje, que va antes que la cola. No lleva archivos: si los necesita, lo dice y lo completa el chat del proyecto.

Un encargo cerrado cuya copia choca al juntar no cuenta como hecho: el mismo frente lo resuelve en su copia.

**Cancelar** pregunta si lo hecho se conserva. Si no, la rama queda guardada con otro nombre, lo ignorado va a la papelera y la copia vuelve a lo último juntado. Lo que ya estaba en la carpeta principal no vuelve solo: con el turno pasa al chat del proyecto, que lo deshace con la copia de antes.

### Qué cuenta como carpeta ocupada
Hoy cada parte pregunta si la IA trabaja en esa carpeta (`conversaciones.enMarcha`). Pasan a ser dos preguntas:

| Pregunta | Quién la hace | Un turno retenido, sin nadie trabajando |
|---|---|---|
| **¿Se puede tocar la carpeta?** | Juntar, sincronizar con GitHub, los botones de Git, Diseño (elegir, descartar, recuperar), eliminar o mudar el proyecto, el avance solo y el Arranque | **No** |
| **¿Hay alguien trabajando?** | Cerrar, actualizar y apagar la PC | No cuenta: el turno está en disco |

Un programa que un frente espera cuenta en las dos. Armar la app no cambia: se hace en una copia aparte.

## Las herramientas
En el conector que ya tienen todas las conversaciones; Iridium sabe quién llama por su carpeta. Solo aparecen en un proyecto con encargos.

| Herramienta | Quién | Qué hace |
|---|---|---|
| `frentes_ver` | El chat del proyecto | Los encargos, qué espera cada uno y desde cuándo, sus corridas y cuántas fallaron, los turnos y los últimos resúmenes |
| `encargo` | El chat del proyecto | Dejar, cambiar o cancelar uno; rechaza el incompleto y dice qué falta. En marcha (T-463): escribirle a su IA y, si se pide, sacar de la fila lo que esperaba; cerrar uno cuyo trabajo ya está en el proyecto; ordenar cuáles van primero, sin quitarle el lugar a otro proyecto; dejar que siga corriendo uno con dos corridas con error (D-487). Uno que no empezó se empieza ya, va a la cola o queda para empezar a mano (T-441) |
| `cola` | El chat del proyecto | Detener y soltar la cola o encargos sueltos, poner la versión nueva de Iridium, cambiar el tope y llenar la cola con la lista (T-441) |
| `turno` | Los dos | Pedir o soltar la carpeta, sola o con el motor |
| `correr` | Quien tiene el encargo o la carpeta; el chat del proyecto sin ella, solo pruebas, sobre una foto de lo guardado en git (D-487) | Lanzar un programa con el turno del motor o el de pruebas; con `carpeta: true`, el frente recibe la carpeta solo para esa orden y se suelta sola (D-432). Con `minutos`, cuánto puede tardar algo largo a propósito (D-462); con `sola`, mide sin nada al lado (D-486) |
| `encargo_cerrar` | El frente | Qué quedó, el informe del evaluador o por qué no lleva, lo corregido sin volver a mirar, lo que no anduvo, lo que falta y lo que le toca al chat del proyecto (D-423) |

Las notas entre frentes y pausar uno llegan con la etapa 4.

**Lo que el chat del proyecto tiene que saber** (uno que terminó, uno frenado) le llega delante de tu próximo mensaje. No va en la instrucción: un chat retomado no la vuelve a leer (`director.md` › [M5]).

## Prenderlo
En el menú de la tarjeta, debajo de «Avanza sola»: **Trabaja por encargos (en prueba)**. Al prenderlo, el avance solo de ese proyecto se apaga, y al sacarlo vuelve como estaba. Se cambia con todo quieto y sin copias abiertas; si no, dice qué falta, queda en espera y cambia solo al terminar (D-415).

## Las piezas
- **`src/main/core/encargos.ts`** (nuevo, sin disco): leer y escribir el archivo, qué falta en un encargo, los choques, los turnos y qué toca hacer.
- **`src/main/infra/encargos.ts`** (nuevo): `encargos.json`, escrito entero o nada.
- **`src/main/infra/pesados.ts`** (nuevo): la copia de antes, traer y entregar.
- **`src/main/infra/papelera.ts`:** la copia de antes, con un nombre por entrega (el de hoy es uno por copia: la segunda vuelta pisaría la primera), sin saltear lo que el proyecto «ya tiene» y sin el aviso de que nadie llevó esos archivos.
- **`src/main/infra/programas.ts`** (nuevo): lanzar, seguir y cerrar un programa, y encontrar un motor ajeno.
- **`src/main/app/encargos.ts`** (nuevo): el que hace.
- **`src/main/core/encargos-textos.ts`** (nuevo): lo que se le escribe a cada frente y al chat del proyecto.
- **`src/main/core/mcp-encargos.ts`** (nuevo): cómo se presentan las herramientas.
- **`src/main/app/paralelo.ts`:** abrir y cerrar una copia para un encargo, y juntar a pedido.
- **`src/main/core/mcp-iridium.ts`, `src/main/app/mcp-iridium.ts`:** las herramientas, según el proyecto.
- **`src/main/app/conversacion.ts`:** mandar por un encargo (con el modelo del avance, sin contar como tuyo), avisar cómo terminó el turno y sumar las novedades a tu mensaje.
- **`src/main/ipc/puente.ts`:** las dos preguntas sobre la carpeta y el interruptor.

## Las iteraciones
| ID | Qué se construye | Se da por buena si |
|---|---|---|
| PA-I13 | La cola y los turnos, sin tocar nada: `core/encargos.ts` y su archivo | Con cada caso de «Las reglas» como prueba: tres encargos arrancan juntos, el que se pisa espera, carpeta y motor se dan juntos, una carpeta nunca queda sin salida, y al reabrir todo sigue donde estaba |
| PA-I14 | Los archivos pesados: la copia de antes, traer y entregar | Cambiar el archivo del juego no cambia la copia de antes; un corte a mitad de una entrega sigue donde quedó; tres entregas seguidas dejan tres copias de antes; uno que cambió por otro lado no se pisa |
| PA-I15 | Los programas: lanzarlos, seguirlos al reabrir Iridium y encontrar un motor ajeno | Un programa sigue vivo al cerrar Iridium y se reconoce al volver; ninguna ventana a la vista; uno ajeno nunca se cierra |
| PA-I16 | Los encargos andando: quien los hace, las herramientas, la carpeta ocupada y el interruptor | Con el motor falso, dos frentes preparan a la vez y entran de a uno; con esto apagado, todo sigue igual que hoy |
| PA-I17 | La prueba entera, con IA de verdad en un proyecto de prueba y un motor de mentira; después, tu juego | Tres frentes a la vez y ninguno pisa a otro, comprobado por el evaluador antes de pedirte nada |

Las tres primeras no cambian nada de lo que usas hoy.

## Lo que precisó la construcción
### PA-I13 (2026-12-24)
- **Lo que pide el chat del proyecto** se guarda en `pedidosChat`: no tiene un encargo donde anotarlo. El número de los encargos (`E-1`, `E-2`…) también se guarda, así no se repite al borrar los viejos.
- **Lo que hay que decirle a un frente quieto** (le tocó el turno, terminó su programa, tiene que cerrar) queda anotado en el encargo hasta que su conversación empieza de verdad: un corte en el medio no lo pierde.
- **Nadie tiene el motor esperando la carpeta.** El motor se pide con la carpeta o teniéndola. El que da `correr` sin la carpeta dura lo que dura el programa, y mientras tanto la carpeta no se puede pedir: si no, dos frentes se podrían esperar para siempre.
- **Uno cerrado que choca al juntar vuelve a su frente hasta tres veces;** a la cuarta queda frenado y no se lanza más.
- **Cancelar conservando** junta lo hecho como si hubiera cerrado. Si choca, se aparta con su rama: nadie lo va a resolver.
- **Si la entrega falla dos veces,** el encargo queda frenado sin otro intento, además de pasar la carpeta al chat.
- **Tu motor abierto no le frena la carpeta al chat del proyecto,** que no dice qué cambia: ahí estás tú. El motor, sí.
- **Con el uso agotado no se le da la carpeta a un frente,** que la tendría sin poder seguir. Juntar uno cerrado sí se hace: no gasta.

### PA-I14 (2026-12-24)
- **Lo que el frente no cambió no se lleva,** aunque en el proyecto sea otro: si entrega una carpeta que también usa otro frente, lo del otro queda y no choca. Vale también para uno que el proyecto borró: no se vuelve a poner, y se dice.
- **Si uno choca, no se lleva ninguno.** Después de resolverlo, el del proyecto se da por visto (`mirarDestinos`) y la próxima entrega lo reemplaza. Quién lo da por visto lo define PA-I16.
- **Al soltar, no se pisa lo que el frente cambió en su copia mientras tenía la carpeta:** queda el suyo, se dice, y en la próxima entrega choca en vez de perderse el del proyecto.
- **De un destino se trae solo lo que cambió:** la carpeta puede ser enorme.
- **La copia de antes guarda también lo que la entrega pisa aunque git lo tenga,** así todo lo reemplazado está en un solo lugar. Se hace aunque quede vacía, para saber que se hizo. De los niveles, los que git no tiene, estén o no en `cambia`; los autoguardados de Unreal, no.
- **Hasta que está entera lleva otro nombre;** si se corta, se hace de nuevo, y la que nadie retomó se borra al día siguiente.
- **No se ve en Git del proyecto** ni se le cuenta a la IA como algo que nadie llevó. Mostrarla es de la etapa 4.
- **En el disco tiene que sobrar 1 GB** después de copiar; si no, el turno espera y lo dice.
- **Lo que ya no está en la copia no se borra del proyecto:** se borra solo lo que se nombra en `borra` (D-464). Un enlace dentro de lo que se entrega se rechaza.

### PA-I15 (2026-12-24)
- **Un acompañante corre la orden** (un PowerShell escondido) y la mete en un grupo de procesos de Windows. Por quién lanzó a quién no alcanza: un `.bat` que abre algo y termina enseguida lo dejaba sin dueño, y pasó en la primera prueba. El acompañante anota quiénes están en el grupo cada segundo y al final, y se va cuando termina la orden.
- **Cada programa tiene su carpeta** en `programas/` de los datos: la orden, lo que escribió, quién es, los de su grupo y cómo terminó. Si Iridium se corta entre lanzarlo y anotarlo, `sinAnotar` lo encuentra al volver. Va antes de `limpiarProgramas`.
- **La orden terminada y el programa cerrado son dos cosas** (`ordenTermino`, `abierto`): el turno se suelta con el segundo, y `quedan` dice qué dejó abierto. `esperarPrograma` vuelve al terminar la orden; PA-I16 tiene que mirar las dos.
- **Lo que queda de fondo para la próxima no cuenta ni se cierra:** `zenserver` y `UnrealTraceServer` de Unreal, los de compilar (`mspdbsrv`, MSBuild) y `adb`. Si contaran, el turno del motor no se soltaría nunca.
- **Si Windows no contesta qué corre, tira:** con una lista a medias, un programa abierto parecería terminado. Quien pregunta deja todo como estaba y vuelve a mirar.
- **Mirar todo lo que corre tarda entre medio segundo y uno:** una sola lista sirve para todos los programas y para el motor ajeno.
- **De un motor ajeno se sabe el proyecto solo si se abrió con la ruta entera.** Si no, frena el motor pero no la carpeta.
- **Escondida va la consola.** La ventana propia de lo que abra (el editor, el juego) la esconde el script del proyecto, como ya hacen sus pruebas.

### PA-I16 (2026-12-24)
- **Uno cuya copia se está abriendo ya cuenta como en marcha:** si no, dos que cambian lo mismo arrancaban a la vez en esos segundos. También cuenta uno que terminó pero cuya IA sigue escribiendo.
- **El chat del proyecto no espera la carpeta en la cola.** Si no se le puede dar ahora, se le dice por qué y el pedido se retira: nadie lo despertaría para usarla.
- **Quién da por visto un archivo que cambió por otro lado:** el frente, al volver a pedir la carpeta con esos archivos en `vistos`. Si cambiaron otra vez desde que se le avisó, no vale y se le dice.
- **Escribirle a un frente** retoma su encargo. Si ya había terminado y todavía no se juntó, lo reabre; si ya está junto, abre otro con ese mensaje.
- **Cancelar espera a que termine de darse la carpeta.** A mitad de eso, se juntaba igual lo que se quería descartar.
- **Un merge sin terminar no se guarda ni se junta:** metería las marcas del choque en el proyecto. El frente lo resuelve; si se canceló, todo se aparta en su rama. Y al volver a escribirle no se le deshace.
- **Una copia que quedó de un encargo ya terminado se recoge en cada vuelta** (se canceló mientras se abría, o Iridium se cortó), y una a medio borrar se termina de borrar en vez de trabar al frente.
- **Si se le niega la carpeta siempre por lo mismo, se frena:** a la cuarta vez, o si termina sin cerrar después de que se lo pidieron. Antes podía dar vueltas sin fin gastando uso.
- **Si su conversación ya no existe al volver,** sigue en una nueva, en la misma copia: recibe el encargo entero y mira en git qué quedó hecho.
- **El uso agotado se cuenta por IA:** que se acabe el de Claude no frena a los frentes que van con Codex, ni al revés.
- **El Arranque y las respuestas de la Bandeja** esperan a que un frente suelte la carpeta.

### PA-I17 (2026-12-24)
- **El chat del proyecto necesita que se le diga que reparta.** Ve las herramientas del conector solo por su nombre, y sin eso hacía él todo lo que se le pedía. Va en su instrucción, solo en un proyecto por encargos; la de un frente no cambia.
- **Y que guarde en git lo que cambia él,** también los documentos generales, que no piden turno. Lo que dejaba sin guardar no se perdía ni frenaba a nadie, pero quedaba suelto en la carpeta.
- **Lo que git no guarda y el encargo no nombra, se pregunta.** Si el chat no decía qué modelo se entrega, Iridium no lo llevaba y el frente lo copiaba a mano: sin la copia de antes y pudiendo pisar lo de otro. Ahora, al pedir la carpeta o al cerrar, Iridium mira qué hizo o cambió en su copia y no deja seguir hasta que lo nombre en `entrega` (lo lleva Iridium, con sus reglas) o en `seQuedan`. Uno que ya estaba en el proyecto y el frente no vio, choca.
- **Si el motor falla con la carpeta en la mano, el resultado le dice que la suelte** y corrija en su copia. Sin eso, a veces corregía ahí mismo y los demás esperaban de más.

### PA-I18 (2026-12-25)
- **El que cerró y todavía no entró se mira otra vez:** si el proyecto ganó código mientras esperaba, vuelve a su frente a probar. Con las vueltas agotadas entra igual, para no frenar algo terminado.
- **También se prueba antes de recibir la carpeta,** no solo al cerrar: la primera versión lo dejaba para cuando ya estaba adentro, y el evaluador mostró que se podía soltar y cerrar sin probar nada. Lo que necesita el motor se prueba igual con la carpeta en la mano.
- **Con el modo en espera de apagarse, el chat no puede dejar encargos nuevos:** si no, no terminaría nunca.
- **Solo documentos no piden prueba:** `docs/` y los `.md` no cuentan.

### T-387 (2026-12-31, D-464)
- **Nunca se borró nada del proyecto por entregar una carpeta:** lo que pesaba era la copia de antes, que guardaba el destino entero. Ahora guarda solo lo que se pisa.
- **`cambia` se sigue guardando entero.** Un encargo que nombra la misma carpeta en `cambia` y en `entrega` la guarda toda: es lo que protege lo que se cambia ahí con el motor.
- **Lo que va en `arma`** no se mira al abrir, no se lleva, no se trae al soltar y no se guarda antes, salvo los niveles. Puede estar dentro de una carpeta que se entrega o que el encargo trae.
- **Uno que otro borró del proyecto y el frente cambió en su copia también choca:** antes reaparecía sin avisar. Mirado y nombrado en `vistos`, se lleva.
- **`borra` nombra archivos, no carpetas,** de una carpeta que se entrega y ya borrados de la copia. Si el del proyecto cambió por otro lado, choca como los demás. Hecho una vez, se olvida: si alguien lo vuelve a poner, no se borra.
- **Corregir es volver a pedir.** `seQuedan` saca una entrega solo si la nombra tal cual: con la carpeta de arriba habla de lo demás que hay ahí. Sin nada que entregar, la hoja deja de pedirse.
- **Cancelar a mitad de dar la carpeta espera a que termine** y dice que la suelte: cortarlo la dejaría a medias.

### T-441 — La cola que dirige el Director (2027-01-01, D-485)
Las reglas están en `core/encargos.ts`; lo que se lee y se dice, en `core/cola.ts`; lo que se ejecuta, en `app/encargos.ts` › `cola`.

**Para arrancar,** además de lo de «Cuándo arranca uno de la cola»: que no esté para empezar a mano, que se cumplan sus condiciones y que haya menos encargos a medias en la fila que el tope. Uno `ya` va antes que los demás y salta el tope y las condiciones, nada más.

**El tope** (3 al empezar) cuenta a los que ya empezaron y esperan un turno: los del motor, de cualquier proyecto; los de las pruebas y la carpeta, solo del propio (D-486). El número vale para toda la PC. No cuenta al que tiene el turno, a los detenidos ni a los que ya cerraron y esperan juntarse.

**En la fila** es la marca `enFila`, aparte de `estado`, que sigue en `trabajando`: una versión anterior no conoce otro estado y perdería el encargo al leerlo. Lo que se dice sale de `comoEsta` (trabajando, programa, fila, sigue, cola…) y de `lugarEnLaFila`. Las pantallas (T-440) pueden usar las dos.

**Detenida** (`detenidas`, por proyecto, o `detenido` en el encargo): `queToca` no da turnos, no despierta ni abre. Hay una excepción: la orden que ya tiene todos sus turnos se lanza, porque si no los tendría tomados sin usarlos. Al chat se lo despierta una vez, cuando no corre nada (`porContar`). Un mensaje del usuario a un frente detenido lo hace seguir.

**La versión pedida** usa el mecanismo de T-430: `EntradaVersion.pedir` adelanta su plazo y `porEntrar` frena toda la PC.
- No espera los 30 minutos ni las dos horas entre reinicios. Espera que termine lo que se cortaría y 20 segundos sin tocar la ventana de Iridium; usar la PC para otra cosa no la frena.
- Los programas de los encargos no se cortan: siguen y se retoman al abrir.
- Se suelta a los 40 minutos, al minuto sin una versión lista o si falla al entrar. Lo dicen Windows, el celular y el chat.
- `versionPedida` se guarda antes de pedirla: al abrir, se compara con la que corre y se cuenta si entró.

**El registro** (`registroFila`) suma, por día y por encargo, las esperas, su tiempo y las de más de una hora, con los topes que hubo. Se cierra al recibir el turno y queda 30 días.

**La lista de repartir** (PA-I21) entra por `cola` › `llenar`, con los mismos motivos que la lista. Repartir sola puede usar `dejarEnLaCola` tal como está.

**Desde Frentes › Ahora** (E-213) el usuario dirige la misma cola: `conducir` (canal `encargos:conducir`) mueve, empieza ya, deja para después y suelta con las reglas que usa el chat del proyecto, sin otras propias. Si «Empezar ya» no puede, responde por qué con el mismo texto y el encargo queda primero.
- Lo que se ve sale de `core/ahora.ts` (`verFilas`, `losTurnos`) y viaja en `verAhora`. Cada fila trae también a los de otro proyecto, a la corrida del chat y a las pruebas completas (E-195), en su lugar.
- El orden que se muestra es `filaComoSeDa`: simula dar el turno al primero que puede recibirlo y volver a acomodar a los demás. El detenido y el que espera otro turno guardan su lugar y cuentan al acomodar, como en el reparto: por eso se pide por turno. El de una sola foto (`pedidos`) no alcanza, porque `conPrioridad` acomoda en cada vuelta y el segundo podía no ser el que seguía. Lo usan la pantalla y `lugarEnLaFila`. Lo que eso le cuesta a otro proyecto es T-482.
- `seOrdenaEn` dice si uno se mueve en la fila, en la cola o en ninguna; `moverEnLaFila` nombra lo mínimo para dejarlo antes o después de otro.
- Una IA abierta a mano en un frente, sin encargo, sale de `abiertasAMano` (`compartido/estado-ia.ts`). La de un encargo que ya terminó y todavía escribe va con `cerrado`, y lo dice.

### T-463, segunda parte — Que nada se estanque sin aviso (2027-01-01, D-487)
Cuándo se avisa está en `core/director.ts` › `estancados`; el límite y la corrida del chat, en `core/encargos.ts`; lo que se lee, en `core/encargos-textos.ts` › `detalleDeEstancado`.

**Estancado** es el que espera el mismo turno hace más de una hora (desde `pidio`, no desde el lugar que conserva) o el que lleva dos corridas seguidas con error. Lo que ya se dijo queda en el encargo (`dicho`), así que reabrir no lo repite. Estos avisos despiertan enseguida y no tocan la cuenta de D-416.

**El límite** son las `fallas` del encargo y `decide`, desde cuándo espera lo que quiere correr. Mientras no pasen 10 minutos, `trabaDelPedido` lo frena y el turno lo usa otro. Retirarlo y pedirlo otra vez no reinicia el plazo. Borran las fallas una corrida bien, `seguir`, un mensaje del Director o del usuario, y la corrida que sigue sola al vencer. Una corrida sin código (colgada, cerrada a mano) ni suma ni borra.

**La corrida del chat** es otro dueño de turnos, `corrida`, aparte de `chat`: por eso el chat puede pedir y soltar la carpeta mientras la suya espera o corre. Solo pide pruebas.
- La foto la hace `prepararCopia` (la de armar la app): un clon que comparte los objetos de git, con los `node_modules` enlazados. Una por proyecto, en `fotos/` de los datos de Iridium.
- Se saca aparte, cuando le toca el turno, y mientras tanto las pruebas quedan guardadas para ella hasta 10 minutos. Si no sale, se hace de cero una vez; si tampoco, sale de la fila y se le cuenta al chat.
- Con la cola detenida por el Director corre igual; con Frenar todo o una versión por entrar, espera.
- No cuenta como carpeta ocupada, pero sí como algo trabajando al cerrar Iridium.
- Cómo terminó va por `porContar`, con `corrida: true`. Si el chat ya lo leyó con `correr`, no se lo despierta.

## Riesgos
- **Dos IA guardan en git a la vez en la misma carpeta** (el chat del proyecto y el frente con el turno): si git está ocupado, se reintenta, y cada una nombra sus archivos. Se prueba en PA-I17.
- **Un frente escribe en la carpeta principal sin turno.** Nada se lo impide por dentro. Se ve al soltar o juntar, porque queda algo cambiado que nadie dijo, y se avisa. Impedirlo de verdad se mira si pasa.
- **Un programa que lanza otro y termina muy rápido** se escapaba de la lista de hijos: resuelto en PA-I15 con el grupo de Windows. Queda uno que se abra cuando la orden ya terminó, desde otro que también se cerró: quedaría como tuyo, y nadie lo cerraría.
- **La copia de antes ocupa disco:** cuenta en los 20 GB de la papelera (D-409). Lo que ya está igual en otra copia no ocupa de nuevo (D-439). Si no entra, Iridium borra solo las más viejas que hagan falta, con los cuidados de D-459; si ni así, el encargo queda frenado y lo dice. Si es el disco el que no tiene lugar, el turno espera.
- **Lanzar un programa suelto y sin ventana en Windows** puede mostrar una consola: probado en PA-I15, ni la suya ni la de lo que abre se ven.

## Descartado
- **Dejar la herramienta esperando** hasta que llegue el turno: puede tardar una hora, y las dos IA cortan antes.
- **Guardar los encargos en los documentos del proyecto:** otra lista que se desfasa, y chocaría al juntar.
- **Git LFS o una carpeta común para los pesados:** el primero cambia el repositorio y ocupa el doble; con la segunda, dos frentes se pisan sin que nadie lo vea.
- **Que Iridium sepa importar o compilar en cada motor:** cambia con cada proyecto y cada versión.

## La crítica
Otra IA lo contrastó con el código antes de cerrarlo: 5 fallas graves, 7 medias y 3 menores, todas corregidas arriba. Las graves: un corte a mitad de la entrega dejaba la carpeta sin dueño; la segunda copia de antes pisaba la primera; una carpeta retenida podía quedar trabada para siempre; cerrar Iridium se confundía con detener un frente; y un error que no se arregla solo se reintentaba sin fin. No hubo otra vuelta sobre los arreglos: cada uno es una prueba de su iteración.

## Las pruebas completas (E-195, D-483)
Un proyecto que trabaja por encargos puede pedir en su ficha (`pruebas`, `formatos/ficha.md`) que Iridium corra sola todas sus pruebas cada tantos encargos juntados. Sin el campo, nada cambia. Las reglas están en `core/completa.ts`, sin disco; `app/encargos.ts` las corre.

- **La cuenta** está en `encargos.json` (`completas`): el commit de la última, los encargos juntados desde ahí y qué cambio de git hizo cada uno. Empieza al aparecer la regla: lo juntado antes no cuenta.
- **Cuándo toca:** al llegar a `cada`, o apenas se junta un encargo que cambió una ruta de `antes`. La tanda se cierra en ese momento, con el commit del proyecto: lo que se junte mientras corre es de la próxima.
- **Dónde corre:** como `completa`, aparte del chat y de su corrida, en su propia foto de git y en la fila de las pruebas como cualquiera. Con la cola frenada o detenida, o una versión por entrar, espera.
- **En rojo:** se repite una vez, sola, lo que falló. Si pasa, la falla no es de nadie. Si vuelve a fallar, se busca por mitades entre los commits de la tanda: con cinco encargos, unas tres corridas cortas más. El punto de partida ya se sabe bueno si la anterior salió bien; si no, también se prueba.
- **A quién se le encarga:** al frente del encargo que la rompió. Lo que ya fallaba antes, o entró por algo guardado fuera de los encargos, se le cuenta al chat del proyecto, que decide. Mientras el arreglo sigue abierto, la próxima no lo encarga otra vez.
- **Cortada** (colgada, o no se pudo lanzar) dos veces seguidas: los juntados no se pierden, y se intenta de nuevo cuando entra otro.
- **Qué usa toda la app, en Iridium:** lo que, al romperse, rompe casi todo y casi nunca cambia. No están `puente.ts`, `preload` ni `index.ts`: los tocan casi todos los encargos (48, 29 y 20 veces en 10 días), la completa correría en cada uno, y lo que se rompe ahí lo ven los tipos. Tampoco `package.json`, que cambia con cada número de versión; las dependencias están en `pnpm-lock.yaml`.
