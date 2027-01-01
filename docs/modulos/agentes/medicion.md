# La medición del evaluador

> Paso «Medir el evaluador» de la ruta de Agentes (`definicion.md` › La medición, D-342 › C). Primera medición: 2026-12-13, con los informes de `docs/evidencia/`. Cerrada el 2026-12-15 con tus siete respuestas a pruebas que pasaron por él.

## Qué se midió
Los 17 informes de `docs/evidencia/` del 2026-12-13:
- **Seis iteraciones** que pasaron por el evaluador antes de dejarte su prueba: PR-I4, PR-I5, T-256, T-257, T-260 y T-264.
- **Once pruebas que ya te esperaban** y pasaron por él después (D-347 y D-348): Q-463, Q-466, Q-474, Q-475, Q-476, Q-478, Q-481, Q-492, Q-493, Q-501 y Q-503.
- **Tus respuestas** a pruebas con `Comprobado:`: Q-492, Q-494, Q-496, Q-497, Q-503, Q-505 y Q-507 (2026-12-15).

## Lo que encontró antes que vos
| Informe | Criterios bien | Fallas que encontró | Qué eran | Lo que te dejó |
|---|---|---|---|---|
| PR-I4 | 6 | 2 | lo que no podía comprobar salía dos veces y sin rótulo «te toca»; `[-]` se veía escrito en Docs | si se entiende |
| PR-I5 | 6 | 0 | — | tu celular |
| T-256 | 8 | 0 (dos detalles para tu ojo) | «Solo lectura» chico; el reloj se ve apagado aunque ahora se puede tocar | si se entiende |
| T-257 | 9 | 1 | **privacidad**: con un APK nuevo, Poner al día subía sin repasarlo | tu cuenta de GitHub |
| T-260 | 6 | 2 (en la primera vuelta) | la papelera contaba la versión elegida; la dirección se nombraba distinto y dos avisos quedaban juntos | si se entiende |
| T-264 | 4 | 1 | sin «Usar la PC», la consola general de Codex todavía podía llegar a la PC | — |
| Q-466 | 5 | 1 | **publicar con un instalador real no terminaba nunca** (el `default_app.asar` de Electron) | tu cuenta de GitHub |
| Q-474 | 3 | 1 | el selector del avance solo mostraba el modelo del chat (T-268) | — (cerrada) |
| Q-475 | 6 | 1 | la pastilla «demo» cortada (T-269) | — (cerrada) |
| Q-463 | 3 | 0 | — | — (cerrada) |
| Q-476, Q-478, Q-481, Q-492, Q-493, Q-501, Q-503 | 26 | 0 | — | Q-492 y Q-501: tu juicio; Q-503: tu cuenta; las otras, cerradas (Q-476, después, con la app del celular) |
| Q-476 y Q-482, con la app del celular en un navegador de teléfono | 4 | 0 | — | — (cerradas; que un sitio abra el navegador de Android, a Q-496) |
| AN-I6 | 7 de 8 (los 8, en la segunda vuelta) | 1 (y dos detalles) | «Trabajando» del botón Conversación en celeste, no en verde; el cuadro con una Iridium vieja invitaba a escribir; tras mandar algo, hasta 6 s para ver lo siguiente | tu celular y si se lee cómodo |

- **9 fallas encontradas antes de que te llegaran**, todas arregladas en el mismo turno y vueltas a mirar. Dos eran serias: la de privacidad del APK y la de Publicar que no terminaba nunca con un instalador de verdad; ninguna la habían visto las pruebas automáticas.
- **De qué tipo:** 4 de funcionamiento (el APK sin repaso, el instalador, la cuenta de la papelera, la consola de Codex) y 5 de lo que se ve o se entiende (la pastilla cortada, el selector, el rótulo, el `[-]` escrito, el nombre de la dirección). El evaluador de hoy, con una sola lente, ya ve cosas de UI/UX porque mira capturas: la lente de UI/UX tiene con qué empezar.
- **Lo que no pudo comprobar** (`[-]`), 6 renglones, son todos de los que D-348 te deja: tu ojo (si se entiende), tu celular y tu cuenta de GitHub. Ninguno quedó por falta de herramientas.

## Lo que te ahorró
- **9 pruebas cerradas sin que las toques:** Q-463, Q-474, Q-475, Q-476, Q-478, Q-481, Q-482, Q-493 y Q-504.
- **En las que quedan**, solo lo tuyo: Q-466 y Q-503 pasaron de recorrer la app a lo que se hace con tu cuenta; Q-492 y Q-501, a una casilla de juicio.
- **82 casillas** comprobadas por otra IA (39 de las iteraciones y 43 de las pruebas que esperaban).
- **Lo del celular que se ve se puede comprobar** (2026-12-13): la app del celular abierta en un navegador del tamaño de un teléfono, como en AN-I6, alcanza para lo que muestra una pantalla; al usuario le queda su celular de verdad (instalar, abrir otra app) y su ojo.

## Tus pruebas después del evaluador
| Prueba | Comprobada en | Casillas | Fallaron |
|---|---|---|---|
| Q-492 (el enjambre que toma de una vez) | `evidencia/Q-492.md` | 1 | 0 |
| Q-494 (lo comprobado en la Bandeja) | `evidencia/PR-I4.md` | 2 | 0 |
| Q-496 (lo comprobado en el celular) | `evidencia/PR-I5.md` | 2 | 0 |
| Q-497 (la papelera de Diseño) | `evidencia/T-260.md` | 2 | 0 |
| Q-503 (la app del celular, pública) | `evidencia/T-257.md` | 3 | 0 |
| Q-505 (la conversación en el celular) | `evidencia/AN-I6.md` | 3 | 1 |
| Q-507 (lo que se aprueba a la vista) | `evidencia/PR-I6.md` | 1 | 0 |

- **1 casilla de 14 falló, en 1 prueba de 7** (14 %). Antes del evaluador fallaban 16 de 108 (15 %): **por prueba, casi igual**. La muestra es chica, pero no hay señal de que baje.
- **En qué falló:** Q-505, «se lee cómodo en el celular»: querés una barra abajo dentro de un proyecto, como la de la lista (T-274). Es de las que el evaluador **no podía ver** (la dejó a tu juicio, `[-]` en su informe) y es **de las que una lente de UI/UX quizás habría visto**: la lista de proyectos tiene esa barra y la pantalla de un proyecto no, una falta de coherencia que una lista de UI/UX puede marcar. Una sola, no «un par».
- **Se le escapó (marcó bien y estaba mal): ninguna.** Ninguna casilla tuya falló en algo que el evaluador había dado por bueno.
- **Lo que cambió es qué te llega:** las 16 de antes fallaban casi todas por entender o gustar, o por tu mundo real (`research/desarrollo-con-agentes-2026.md`); ahora te llega solo eso, porque lo demás ya lo miró él. Las 9 fallas que encontró (dos serias) habrían sido casillas tuyas.

## Cuánto gasta
| Pasada | Gasto | Por prueba o iteración |
|---|---|---|
| Ocho pruebas que esperaban (D-347) | 251 mil tokens en 29 min | unos 31 mil y 4 min |
| Cuatro pruebas con la regla nueva (D-348), con el Claude de verdad | 188 mil tokens en 23 min | unos 47 mil y 6 min |
| T-264, con el Codex de verdad | 88 mil tokens en 6 min | 88 mil |
| Segunda vuelta de Q-466 | 13 mil tokens en 3 min | — |
| AN-I6 (la conversación en el celular, con la Iridium de verdad y el motor falso) | 121 mil tokens en 8 min · 75 mil en 3 min (segunda vuelta) | 196 mil |
| Q-476 y Q-482 (con la app del celular) | 63 mil tokens en 2 min | unos 32 mil y 1 min |
| PR-I4, PR-I5, T-256, T-257, T-260 | sin medir (anteriores al `**Gasto:**`) | — |

- En total, **540 mil tokens en 61 minutos** para 13 pruebas o iteraciones: **unos 40 mil tokens por pasada**. Las que usan la IA de verdad (Claude o Codex) cuestan más, y la segunda vuelta de lo que falló es barata.
- **Frente a la iteración misma** (2026-12-15, de los registros de Claude de cada turno, ponderando cada tipo de token por lo que cuesta de la cuota: leer de la caché vale un décimo, escribir un cuarto más, la respuesta cinco veces):

| Iteración | La iteración | El evaluador | Proporción |
|---|---|---|---|
| MS-I1 (la mascota en el turno) | 45 min, unos 2,5 millones | 16 min, unos 520 mil | 21 % |
| PR-I6 (lo que se aprueba a la vista) | 26 min, unos 2 millones | 3 min, unos 290 mil | 14 % |
| AN-I6, el reloj (Android) | 20 min, unos 1,5 millones | 7 min, unos 390 mil | 26 % |

  **El evaluador cuesta cerca de un quinto de la iteración**, muy lejos de la regla de frenar (que pase lo que cuesta la iteración). El `**Gasto:**` de los informes (unos 40 mil por pasada) es más chico porque cuenta los tokens del final de la pasada, no todo lo que leyó.

## El resultado (2026-12-15)
- **Para seguir con el evaluador, sí:** encontró 9 fallas reales antes que vos (dos serias), no se le escapó ninguna, te cerró 9 pruebas y 82 casillas, y cuesta un quinto de la iteración.
- **Para sumar las lentes, todavía no:** tus pruebas fallan casi igual que antes (14 % contra 15 %) y solo una de las fallas es de las que una lente de UI/UX hubiera visto; la regla pedía un par. Lo que queda fallando es gusto y coherencia de la interfaz, justo lo que apuntaría a la lente de UI/UX.
- **La decisión es tuya:** Q-509.

## La segunda medición (2026-12-24)
> La que pediste en Q-509 (D-354). La decisión que sale de acá: Q-571.

### Tus pruebas
Dieciocho respuestas a pruebas con `Comprobado:` desde el cierre de la primera: Q-501, Q-506, Q-508, Q-511, Q-512, Q-514, Q-515, Q-516, Q-518, Q-522, Q-523, Q-525, Q-526, Q-533, Q-534, Q-535, Q-542 y Q-548.

| Pruebas | Cuántas | Fallaron |
|---|---|---|
| Antes del evaluador (Q-300 a Q-489) | 108 | 16 (15 %) |
| — de esas, las últimas (Q-452 a Q-489) | 17 | 0 |
| Primera medición | 7 | 1 (14 %) |
| **Segunda medición** | **18** (37 casillas) | **1 (6 %)** |
| Sin evaluador, en estos mismos días (Q-527, Q-531 y Q-541) | 3 | 0 |

- **La que falló, Q-535** (los pedidos de otros proyectos): el pedido se veía bien en Ideas del inicio, como decían los criterios, pero lo buscaste en las Ideas del proyecto Iridium. Fue una decisión de dónde ponerlo (D-378), no un error que él diera por bueno ni algo de la lente de UI/UX.
- **Otra pasó con un «no era esto», Q-515:** la marcaste bien, pero tu nota pedía que el evaluador tuviera su propia burbuja, y hubo que rehacerlo (T-281). Contándola como falla serían 2 de 18 (11 %).
- **Ninguna escapada** en tus casillas: nada que él marcó bien falló después en una prueba tuya.
- **No se puede decir que falles menos gracias a él.** Con 18 pruebas, pasar de 15 % a 6 % puede ser casualidad (cerca de 1 en 4), las 17 últimas de antes tampoco fallaron, y tus casillas de ahora no son las mismas: solo llevan lo que él no puede comprobar.

### Tus comentarios con F8
De los 14 desde el cierre (R-211 a R-224), encontré dos sobre algo que él había recorrido, los dos de la mascota (MS-I1): la querías al doble (R-211) y faltaba mientras se espera (R-213). El tamaño lo había dejado a tu ojo; la espera no estaba en sus criterios. Los errores a la vista que marcaste (la tabla cortada, R-212; el comando entero, R-215; los avisos acumulados, R-223; el «;» suelto, R-224) son de partes de la app que no encontré entre los criterios de esas iteraciones; una lente que solo mira lo que tocó cada iteración probablemente tampoco los hubiera visto.

### Lo que encontró él
Cuarenta y ocho informes de iteraciones que la primera medición no había contado en su tabla de fallas (del 2026-12-13 al 2026-12-24; sin los cinco de las pruebas del celular que esperaban, que no encontraron nada).

- **En 30 de 48 encontró al menos una falla** que se arregló o quedó anotada, contando lo que vio de paso. En las otras 18, nada o solo detalles.
- **Las más serias son de perder o pisar lo tuyo:** Enviar pisaba una respuesta escrita desde otro lado (T-332, T-334 y T-337), la corrección vacía borraba la de otro (T-336), el motivo de un rechazo se perdía al cerrar la pestaña (T-248) y lo decidido en el celular sin la PC no salía solo (AN-I9).
- **La segunda vuelta sirve a veces:** en 7 de 26 encontró algo más (AN-I10, AN-I17, EN-I2, EN-calidad, TI-calidad, PL-I13 y T-336).
- **También estira el trabajo:** de T-332 salieron, una tras otra, T-334, T-335, T-336 y T-337, sobre casos cada vez más raros del mismo aviso.

### Cuánto cuesta
Con la misma cuenta que la primera vez, de los registros de Claude de 43 iteraciones con evaluador desde el 2026-12-15 (repetida sobre MS-I1, PR-I6 y el reloj de AN-I6, da los mismos números de entonces):

| Iteraciones | Cuántas | La iteración (promedio) | El evaluador (promedio) | Proporción |
|---|---|---|---|---|
| Del 15 al 22 de diciembre, hasta EN-I1 | 17 | 2,28 millones | 470 mil | 21 % |
| Desde EN-I2 (22 al 24 de diciembre) | 26 | 1,41 millones | 700 mil | **50 %** |

- **Subió de un quinto a la mitad**, por los dos lados: construir gasta un 38 % menos y él gasta un 50 % más. El cambio coincide con el paso a Opus 5.6, con el celular emulado y con que casi siempre hay segunda vuelta (22 de 26, contra 4 de 17); no se midió cuánto pesa cada cosa.
- **Una sola pasó lo que costó la iteración** (AN-I14, 141 %); T-334 y T-337 quedaron cerca (92 % y 88 %).

### El resultado
- **Frenarlo, no:** encuentra fallas de verdad y, en conjunto, no llega a la regla de freno (que cueste más que la iteración).
- **Sumar las lentes, tampoco:** la regla pedía un par de fallas tuyas que la lista de UI/UX hubiera visto, y en estas 18 no hay ninguna.
- **Lo que cambió es el costo**, y por eso se decide de nuevo: Q-571.

## La segunda vuelta, cuando hace falta (desde el 2026-12-31)
> T-446, D-480. Todavía sin números: se mide con los diez primeros informes que cerraron algo sin segunda vuelta.

**Qué se quiere saber:** si lo que se cierra sin que el evaluador vuelva a mirar queda bien de verdad, y cuánto se ahorra.

1. **Qué informes cerraron así.** Los que tienen un criterio `arreglado` sin hablar de una vuelta; los de antes siempre la nombran, o no empiezan así la nota:
   `rg -n "^- \[x\].* — arreglado(:| sin código:)" docs/evidencia -g "*.md"`
2. **Si la regla se cumplió.** En los commits del encargo: cuántas líneas de código tocó la corrección (20 o menos, sin las pruebas) y si la prueba que nombra es nueva o cambió ahí. Uno que no la cumple se cuenta aparte.
3. **Qué se encontró después.** Por cada criterio arreglado, si falló más tarde: los `T-n` que nombran ese informe o ese trabajo en su `Origen:` o su texto (`rg -n "<ID>" docs/trabajo.md`), las respuestas a su `Q-n` y los comentarios de la Revisión sobre esa pantalla. Cuenta como **escapada** solo lo que la segunda vuelta habría visto: el mismo criterio, o algo que rompió la corrección.
4. **Cuánto se ahorró.** El `**Gasto:**` de esos informes tiene una sola pasada. Se compara con lo que costaron las segundas pasadas de los informes que sí la tuvieron.

| Informe | Criterios arreglados | Líneas de código | Prueba que lo cubre | Se encontró después |
|---|---|---|---|---|

**Cómo se decide:** ninguna escapada en diez, la regla queda. Una, se mira por qué pasó y se corrige la regla. Dos o más, vuelve la segunda vuelta para lo que toca código y se le cuenta al usuario. Para comparar: antes, 7 de 26 segundas vueltas encontraron algo más.
