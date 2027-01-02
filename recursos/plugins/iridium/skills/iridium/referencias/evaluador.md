# El evaluador aparte

Antes de dejarle una prueba al usuario, **otra IA que no hizo el trabajo** recorre la app con los criterios de aceptación y saca capturas (D-341). Lo que ella comprueba no se le pide al usuario: queda como evidencia en `docs/evidencia/`, que la Bandeja no muestra (D-356), y las casillas del usuario son solo lo que necesita su ojo (¿se entiende?, ¿te gusta?) o su mundo real (su cuenta, otra PC, lo que solo tiene su celular: › Una app de Android). Un agente que juzga lo suyo tiende a darlo por bueno; uno con ojos limpios encuentra lo que el que lo hizo ya no ve.

## Cuándo

- Al cerrar una iteración (o un paso de la ruta, o un `T-n`) que deja algo para ver o usar en la app, **antes** de escribir su `Q-n` de prueba.
- No hace falta cuando no hay nada que mirar (un documento; una investigación sí lleva, con los criterios de `investigar.md` › El evaluador) ni cuando todo lo que queda es del mundo del usuario: ahí la prueba va como siempre, sin `Comprobado:`.

## Los criterios, antes de construir

Al empezar la iteración, escribí sus criterios de aceptación en su log (o en el `estado.md` del frente), uno por renglón, con lo que tiene que pasar en la app: «Al tocar Publicar, la ficha dice "Publicada el …"». Son los que va a comprobar el evaluador: se escriben antes de construir para que no se ajusten a lo que salió. Marcá con *(tu ojo)* o *(tu mundo)* los que solo puede comprobar el usuario.

## Cómo se abre

- **Con Claude:** la herramienta de subagentes (`Agent`), con un agente nuevo, nunca una copia de la conversación (`fork`): tiene que empezar sin lo que vos sabés. Pasale el pedido de abajo.
- **Con Codex:** si tiene cómo abrir otro agente, lo mismo. Si no, hacé vos la recorrida con el pedido de abajo, como si no conocieras el código, y el informe lo dice: `**Quién:** la misma IA (no se pudo abrir otra)`, para que se sepa cuánto confiar al medir el evaluador.
- Una sola vez por iteración. Si encontró algo, una segunda vuelta solo cuando hace falta (› Si algo falló), y nunca una tercera.

## Sus guiones terminan siempre

Un guion que abre la app y se queda esperándola no termina nunca, y frena a los demás: ocupa el turno de las pruebas (T-408). Lo pide el pedido de abajo, y vale igual para la IA que hace la recorrida por su cuenta:

- **Cierra todo lo que abrió, también la app que no terminó de abrir.** Anotá cada app apenas se lanza, antes de esperar nada de ella (`abiertas.push(app)` en la línea siguiente a `electron.launch`), y en el `finally` cerrá todas las de la lista, no la última que quedó en una variable: si al reabrir falla la espera, la variable sigue siendo la anterior y la nueva queda viva. Si cerrar por las buenas tarda más de unos segundos, cortá su proceso (`app.process().kill()`).
- **Tiene un tope de tiempo propio,** el doble de lo que tendría que tardar: al cumplirse, cierra lo que abrió, dice en qué estaba y sale con error (`process.exit(1)`). Cada espera lleva también el suyo.
- **Escribe por dónde va,** una línea por paso, en su salida o en un archivo de la carpeta donde corre. Lo que pasa 20 minutos sin escribir nada, Iridium lo da por colgado y lo corta. Si algo tarda más a propósito, se dice al lanzarlo (`correr` con `minutos`).
- **Cierra solo lo suyo,** nunca procesos por su nombre: pueden ser del usuario o de otra IA.

## Una app de Android

Si el proyecto arma un APK, el evaluador lo usa en el **teléfono emulado de esta PC**: un Android de verdad, sin ventana ni sonido, que se prende, se toca y se fotografía por comandos. Cómo, en la receta de la biblioteca `recetas/telefono-emulado.md` (`biblioteca_leer`), que trae su script. «Necesita un celular» ya no es motivo para dejarle una prueba al usuario.

- **Cuándo:** cuando la iteración tocó algo que es de Android: el gesto Atrás, los permisos, la cámara, abrir otra app o volver de ella, compartir, los avisos, instalar, o el arranque del APK. Lo que es solo una pantalla se mira en el navegador o con las pruebas del proyecto, que es más rápido, si la app puede abrirse así.
- **Antes de abrir al evaluador,** la IA que trabaja arma el APK y deja el script en el proyecto; en el pedido, «cómo se abre» es la receta, el script y la ruta del APK.
- **Es uno solo para todos los proyectos.** Si dice `OCUPADO`, lo está usando otro: no se apaga ni se corta. Se mira lo demás y se prueba más tarde; lo que no llegó a mirarse va `[-]` con ese motivo, y no pasa al usuario: lo comprueba una IA cuando se libere. Al terminar se apaga siempre, también si algo falló.
- **Si esta PC no lo tiene,** el script dice cuánto baja. Bajarlo lo decide el usuario, con una `Q-n`; mientras tanto, sus pruebas del celular van como siempre.
- **Sigue siendo del celular de verdad** *(tu mundo)*: lo que depende de su marca (el ahorro de batería), su Wi-Fi o estar fuera de casa, el Bluetooth, los sensores, la huella, sus fotos y sus cuentas, la fluidez, actualizar encima de la versión que ya tiene, y su gusto.

## El pedido

Pasale esto, completado solo con los criterios (copiados tal cual de donde los escribiste antes de construir) y cómo se abre la app (del `AGENTS.md` o de `scripts.md`). **No le agregues nada más** (D-344): ni qué hiciste, ni dónde está el código, ni qué te preocupa o qué mirar primero. Lo único que sabe es el pedido; si le contás tu versión, mira con tus ojos. **Empezalo tal cual, con «Sos el evaluador»:** es la marca con la que Iridium lo reconoce entre los subagentes y lo muestra en la conversación con su propia burbuja, «Evaluador de Claude» (D-358).

> Sos el evaluador de una iteración que hizo otra IA: no la hiciste vos y no la defiendas. Comprobá con la app de verdad, no leyendo el código, cada uno de estos criterios: <los criterios>. Abrí la app como la abren sus pruebas automáticas (<cómo: `pnpm e2e`, Playwright, la consola…>), sin ocupar la pantalla del usuario ni robarle el foco. Por cada criterio que se ve en la app, sacá una captura de la parte que lo muestra en `docs/evidencia/<ID>/` (PNG, de la ventana o la zona, no de toda la pantalla) con un nombre corto. Escribí `docs/evidencia/<ID>.md` con el formato de abajo: `[x]` lo que anda, `[ ]` lo que falla con qué pasó, `[-]` lo que no podés comprobar con por qué (necesita el ojo del usuario, algo que solo tiene su celular, su cuenta). Si escribís un guion que abre la app, que cierre siempre todas las que abrió, también una que no terminó de abrir, y que tenga un tope de tiempo que lo corte. No arregles nada ni cambies otro archivo: solo comprobá y contá. Si un criterio es ambiguo, comprobá la lectura más exigente y decilo en su nota. Al terminar, respondé en pocas líneas: cuántos andan, dónde está el informe y un renglón por criterio que empiece con ✓, ✕ o –.

## El informe: `docs/evidencia/<ID>.md`

`<ID>` es la iteración (`PR-I4`, `I-7`) o el `T-n`. Las capturas, en `docs/evidencia/<ID>/`.

```markdown
# Comprobado — PR-I4 · Lo comprobado en la Bandeja
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-13
**Cómo:** `pnpm e2e tests/e2e/t262-comprobado.spec.ts`, con el motor falso
**Gasto:** 52 mil tokens en 9 min · 18 mil tokens en 3 min (segunda vuelta)

- [x] La tarjeta muestra lo comprobado — `evidencia/PR-I4/tarjeta.png`
- [x] Una captura se agranda al tocarla — `evidencia/PR-I4/grande.png`
- [ ] El informe se abre en Docs — falla: abre Docs vacío
- [x] La tarjeta dice la fecha — arreglado: salía la de ayer; lo cubre `tests/fecha.test.ts` › «la fecha de hoy»
- [x] La guía nombra los tres pasos — arreglado sin código: faltaba el tercero; releído contra el criterio
- [-] Se entiende sin explicación — necesita tu ojo: va en la prueba
```

- `**Quién:**` es obligatorio: otra IA (cuál) o `la misma IA` y por qué. `**Fecha:**` y `**Cómo:**` (con qué abrió la app), también.
- `**Gasto:**` es obligatorio (frente Agentes, D-342): lo que costó cada pasada, para medir si el evaluador rinde. Lo escribís vos, no el evaluador, cuando termina: con Claude, el resultado del subagente dice sus tokens (`total_tokens`) y cuánto tardó (`duration_ms`); va redondeado, `52 mil tokens en 9 min`. Si hubo una segunda vuelta, se suma a la misma línea después de « · ». Si no se puede saber (Codex sin otro agente, que no los dice), `sin medir` y por qué.
- Un criterio por renglón: `[x]` anda, `[ ]` falla, `[-]` no se pudo comprobar. Después de la raya, sus capturas entre comillas invertidas, relativas a `docs/` (`evidencia/PR-I4/tarjeta.png`, varias separadas por comas); un `[ ]` o un `[-]` dice además qué pasó o por qué.
- Lo que falló y se cerró sin segunda vuelta lo anotás vos, no el evaluador: `[x]` con `arreglado: qué fallaba; lo cubre` y la prueba entre comillas invertidas, o `arreglado sin código: qué fallaba; releído contra el criterio` (› Si algo falló). Con esas palabras, porque así se cuentan después. Un criterio que el evaluador miró en la segunda vuelta no las lleva: su nota dice qué vio en ella.
- El control marca un informe sin `**Quién:**`, sin `**Gasto:**` (o con uno que no se entiende) o sin criterios, un `[ ]` o `[-]` sin su porqué, un `arreglado` sin la prueba que lo cubre y una captura que no está.

## Si algo falló

**Lo arreglás vos,** nunca el evaluador: quien corrige deja de mirar con ojos limpios. Después, según lo que tocó la corrección (D-480):

| La corrección | Qué hacés |
|---|---|
| **Toca 20 líneas de código o menos, y la cubre una prueba automática que fallaba antes del arreglo** | Se cierra sin llamarlo otra vez. El criterio pasa a `[x]` con `arreglado: …; lo cubre` y su prueba |
| **No toca código** (una página, una guía, un documento) | Releés lo que falló contra su criterio, entero y no solo lo que cambiaste, y pasa a `[x]` con `arreglado sin código: …`. Si cambió datos o fuentes, va a la segunda vuelta |
| **Es más grande, o ninguna prueba la cubre** | Segunda vuelta, una sola |

- **Las líneas** son las que suma o cambia en el código todo lo que corregiste, sin contar las pruebas (`git diff --stat`). Varias fallas se cuentan juntas: tres arreglos de diez líneas son uno de treinta.
- **La prueba** se corre sin el arreglo y falla, y con el arreglo pasa. Una que ya pasaba antes no cubre la falla: el evaluador la encontró a pesar de ella. Lo que solo se ve (un color, algo cortado) y ninguna prueba mira va a la segunda vuelta.
- **En la segunda vuelta,** un evaluador nuevo con el mismo pedido, y como criterios solo los que fallaron y los que la corrección pudo tocar, copiados tal cual. El informe queda con todos los criterios: si al reescribirlo faltan los que no volvió a mirar, los ponés de nuevo tal como estaban.
- Si después de la segunda sigue fallando, queda `[ ]` en el informe y decilo en la prueba: el usuario no tiene que encontrarlo. Lo que corrijas después de ella tampoco lo mira nadie más.
- En un encargo, lo que cerraste sin segunda vuelta va también en `sinVolverAMirar` al cerrar.

## Después

1. **Lo que falló** está resuelto como dice › Si algo falló, y el informe lo muestra.
2. **La prueba** (`Q-n` de tipo prueba) lleva debajo del `Contexto:` la línea ``Comprobado: `evidencia/<ID>.md` `` (con el conector, el campo `comprobado` de `anotar_pregunta`). Sus casillas son solo lo `[-]` y lo que marcaste *(tu ojo)* o *(tu mundo)*: nada de lo que ya está `[x]`. En el `Contexto:`, citá por su ruta una o dos capturas del informe que muestren lo que tiene que mirar (`evidencia/<ID>/tarjeta.png`): el informe no se ve en la Bandeja, ellas sí (`formatos/preguntas.md` › Lo que se mira). Si no queda nada para el usuario, no hay prueba: la iteración cierra con el informe.
3. **El log** de la iteración nombra el informe.
4. El informe y sus capturas se commitean con la iteración: son la evidencia de lo que se entregó.

## Las pruebas que ya esperaban

Lo que espera al usuario y una IA puede sacar se le pasa al evaluador una vez, cuando lo pide la novedad del framework o el usuario (D-347, D-348). No se trata de sacar casillas: se trata de que al usuario le quede en la Bandeja solo lo que es suyo.

1. **Qué entra:** cada `Q-n` de tipo prueba o tarea de «Preguntas abiertas», en `estado.md` y en los `estado.md` de los frentes, también las `provisional`. Una que ya tiene `Comprobado:` entra con las casillas que le quedan, que se miran de nuevo con el punto 2. Las decisiones, las consultas y los formularios no entran: son del usuario.
2. **Lo que se le deja, y nada más:** las casillas que piden su ojo o su gusto (¿se entiende?, ¿te gusta?, ¿es más rápido para vos?), su mundo que la IA no alcanza desde esta PC (lo que solo tiene su celular, otra PC, su cuenta en un servicio de afuera), lo que se hace a su nombre hacia afuera (publicar, crear algo público, pagar) o lo que las reglas del proyecto (`AGENTS.md`, `perfil-proyecto.md`) no dejan a la IA. **No son motivo** para dejárselo: «en tu versión instalada» o «con la versión nueva» (se comprueba con el código de hoy), «con la IA de verdad» (el evaluador la usa con su modelo más barato, si el proyecto tiene cómo, y anota el gasto) ni «en tu PC» (es esta, sin ocupar su pantalla) ni «en un celular» (está el emulado: › Una app de Android). Tampoco «necesita una ventana de verdad»: la barra de una ventana sin marco se comprueba sin mover el mouse ni robar el foco (abrila como la abren las pruebas automáticas, si hace falta fuera de la pantalla y sin activarla). Minimizar, maximizar, restaurar, cerrar y el color al pasar el mouse se tocan desde la prueba y se lee el estado de la ventana; arrastrar, el doble clic que maximiza y agrandar desde los bordes los decide Windows con la pregunta de qué hay en cada punto (`WM_NCHITTEST`: barra de título donde se arrastra, borde o esquina donde se agranda, contenido sobre los botones), y acomodarla con Win + flechas o contra el borde de la pantalla, con los estilos de la ventana (borde que se agranda y botón de maximizar). Solo queda del usuario lo que es su ojo, como la sombra. Una tarea que la IA puede hacer (correr un script, bajar algo, ordenar una carpeta del proyecto) la hace la IA que trabaja, no el evaluador, y sale de la pregunta. Una prueba que es toda del usuario no se toca.
3. **Una sola recorrida:** un evaluador nuevo para todas las pruebas del proyecto, con el pedido de arriba. Sus criterios son las casillas que quedan, copiadas tal cual y agrupadas por su `Q-n`; el `<ID>` de cada informe es su `Q-n` (`docs/evidencia/Q-466.md`, sus capturas en `docs/evidencia/Q-466/`): decíselo en el pedido junto con los criterios. Comprueba con el código de hoy, como lo abren las pruebas automáticas, no con la versión instalada. El `**Gasto:**` de la recorrida va en cada informe, igual, con las pruebas que cubrió: `90 mil tokens en 14 min (una recorrida para Q-466, Q-474 y Q-478)`. Si un informe de antes ya comprobó una casilla (el de la iteración, citado en `Comprobado:`), no se vuelve a mirar: sale citando ese informe.
4. **Después, por cada prueba:**
   - `[x]`: la casilla sale de la prueba, que suma ``Comprobado: `evidencia/Q-n.md` ``.
   - `[ ]`: si es chico y no necesita al usuario, **se arregla en la misma pasada**: la IA que trabaja lo arregla con una prueba automática que falla sin el arreglo, y el evaluador lo vuelve a mirar solo si hace falta (› Si algo falló); si anda, sale como comprobado y el informe lo dice. Lo que es más grande, o necesita al usuario, va a un `T-n` `pendiente` de su frente, con la `Q-n` en su `Origen:` y lo que pasó, y la casilla sale de la prueba: el usuario no tiene que encontrar lo que ya se sabe roto; cuando el `T-n` se haga, lleva su propia prueba.
   - `[-]`: queda en la prueba.
   - **Sin casillas, se cierra:** sale de «Preguntas abiertas» y lo que esperaba (el paso de la ruta, la iteración, el frente, el `T-n`) se cierra como si el usuario la hubiera aprobado, con una línea en su log: `Q-466 cerrada por el evaluador el AAAA-MM-DD (evidencia/Q-466.md)`. La ruta puede seguir nombrándola en su paso `[x]`: su informe alcanza para el control. Un paso `[ ]` que la nombraba deja de nombrarla (ya no espera nada).
5. **Lo que se cuenta:** una línea en «En qué estamos ahora» con cuántas se cerraron, cuántas quedan (y por qué son del usuario), qué se arregló en la pasada y qué falló, con sus `T-n`; y lo mismo en el Próximo paso, donde se nombran las pruebas que esperan.

Sin forma de abrir la app sin ocupar la pantalla del usuario (no tiene pruebas automáticas que la abran), no hay recorrida: decilo y las pruebas quedan como están.
