# Estado del módulo: Agentes

**Tipo:** sección (el agente que revisa, prueba y critica lo que hizo la IA, y cómo se ven sus críticas; D-342)
**Última actualización:** 2027-01-02
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/iridium/referencias/evaluador.md` · `docs/evidencia/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (2026-12-13; elegidas A y C en el chat, D-342) | `propuesta.md` |
| 2. Definición | hecho (2026-12-13; el pedido fijo, D-344) | `definicion.md` |
| 3. Investigación | descartado (ya está en `research/desarrollo-con-agentes-2026.md` y `research/subagentes-y-paralelo.md`) | — |
| 4. UX | descartado (sin lentes no hay nada que diseñar, D-410) | `ux.md` |
| 5. Diseño técnico | descartado (sin lentes no hay nada que diseñar, D-410) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (D-410) | — |
| 7. Construcción | descartado (D-410) | este archivo |
| 8. Calidad | descartado (D-410) | este archivo |
| 9. Lanzamiento | descartado (D-410) | este archivo |

## En qué estamos ahora
**2027-01-02, T-323 hecha (D-495):** las apps de Android de tus otros proyectos ya se prueban en el teléfono emulado de esta PC, sin ventanas ni sonido. La receta está en la Biblioteca y la guía del evaluador la usa. Es un solo teléfono para todos: si lo tiene otro proyecto, no se lo apaga. No te pide ninguna prueba.
**2026-12-31, T-446 hecha (D-480):** el evaluador vuelve a mirar una corrección solo si pasa de 20 líneas de código, si ninguna prueba automática la cubre o si cambió datos o fuentes. Falta medir qué deja pasar, en los diez informes siguientes (`medicion.md` › La segunda vuelta, cuando hace falta). No te pide ninguna prueba.
**2026-12-31, T-432 hecha:** los guiones y las pruebas que abren Iridium cierran siempre lo que abrieron, y cada guion tiene un tope de tiempo. No te pide ninguna prueba.
**2026-12-31, T-408 hecha (D-462):** unas pruebas que pasan 20 minutos sin escribir nada se cortan solas, el turno pasa al que sigue y te llega un aviso. Si se cuelgan otra vez, ese encargo queda frenado. El motor de un juego nunca se corta, solo se avisa. No te pide ninguna prueba.
**2026-12-24, cerrado (tu Q-571, D-410):** el evaluador sigue como está, sin lentes. Lo que quedaba por construir (las lentes, sus críticas a la vista, calibrarlo) se descarta. Cada informe sigue anotando su gasto, por si hay que volver a medir.
**2026-12-24, la segunda medición (`medicion.md`):** de tus 18 pruebas nuevas falló 1, ninguna escapada; el evaluador encontró algo en 30 de 48 iteraciones, pero su costo subió de un quinto a la mitad de la iteración. Ninguna falla tuya pide las lentes. Lo decides en Q-571.
**2026-12-15, tu Q-509 (D-354):** el evaluador sigue como está; las lentes esperan. Cuando haya diez respuestas más a pruebas con `Comprobado:`, vuelvo a medir y te traigo los números.
**2026-12-15, la medición cerrada (`medicion.md` › El resultado):** de tus siete pruebas que pasaron por el evaluador falló 1 casilla de 14 (la barra de abajo en el celular, T-274), ninguna que él hubiera dado por buena; por prueba fallan casi igual que antes (14 % contra 15 %). El evaluador cuesta cerca de un quinto de la iteración. Seguir con él, sí; sumar las lentes, lo decidís en Q-509.
**Abierto el 2026-12-13 (D-342)**, después del evaluador aparte (PR-I4 en Preguntas). Un solo crítico con lentes según lo que se tocó, disparado por lo que pasa y no por reloj; primero se mide el evaluador de hoy. Sus críticas se verán como el avance solo: en su conversación y en el registro, con un chip de color propio.
Desde el 2026-12-13 cada informe del evaluador anota su `**Gasto:**` (tokens y minutos de cada pasada); Iridium lo lee y el control lo pide (novedad del framework del mismo día).
**2026-12-13, el evaluador saca todo lo que puede (tu T-271, D-348):** la pasada por lo que te espera entra también a las tareas y te deja solo tu ojo, tu mundo fuera de esta PC y lo que se hace a tu nombre hacia afuera; lo que falla y es chico se arregla en la misma pasada. En `referencias/evaluador.md` y como novedad del framework. Ya hay seis iteraciones con informe (PR-I4, PR-I5, T-256, T-257, T-260, T-264): medir va solo.
**2026-12-13, la primera medición (`medicion.md`):** en 17 pasadas el evaluador encontró 9 fallas antes que vos, todas arregladas en el mismo turno; dos serias (Publicar con un instalador real no terminaba; con un APK nuevo, Poner al día subía sin repasarlo). Cerró 7 pruebas sin que las toques y gasta unos 40 mil tokens y 5 minutos por pasada. Falta lo principal, si tus pruebas fallan menos: de las tuyas con `Comprobado:` solo contestaste dos (Q-494 y Q-497, sin fallas); se cierra con cinco.
**Definición escrita (2026-12-13, `definicion.md`):** cuatro lentes (funcional, pruebas, UI/UX, código), qué evento dispara cada una, qué ves de cada pasada (informe, bloque con chip en la conversación, línea en el registro, hallazgos como `T-n`), con qué números se sigue o se frena después de medir y cómo se calibra. Tu Q-498 eligió el cerebro limpio; como dentro de la conversación el crítico también arranca vacío, en Q-499 elegiste que va dentro con un pedido fijo que no escribe la IA que trabajó (D-344, ya en `referencias/evaluador.md`); lo que sigue es medir, cuando haya 5 iteraciones con evaluador.

## Ruta
- [x] Que cada pasada del evaluador anote cuánto gastó y cuánto tardó, para poder medirlo
- [x] La definición: el crítico con lentes, cuándo se dispara cada una y qué se ve de sus críticas (D-342)
- [x] Que la pasada del evaluador saque todo lo que una IA puede sacar, no solo casillas (T-271, D-348)
- [x] Medir el evaluador con sus informes: qué encontró antes que vos y cuánto gasta (`medicion.md`)
- [x] Cerrar la medición con tus respuestas y mostrarte los números para decidir si sigue (Q-509)
- [x] Volver a medir con diez pruebas más y traerte los números (D-354)
- [x] Lo que elegiste para el evaluador: sigue como está (Q-571, D-410)
- [-] Sus críticas a la vista: una conversación propia y el registro del avance solo, con su chip de color
- [-] La lista de UI/UX, apoyada en el design system y en las referencias de Diseño
- [-] Calibrarlo con tus pruebas: lo que dejó pasar vuelve a su lista
- [x] El teléfono emulado para probar las apps de Android de tus otros proyectos (T-323, D-495, mediano, sola)
- [x] Que los guiones y las pruebas que abren Iridium lo cierren siempre y tengan un tope de tiempo (T-432, mediano, sola)
- [ ] Que la IA resuma su conversación antes de llamar al evaluador, y no a mitad del trabajo (T-444, chico, sola)
- [x] Que la segunda vuelta del evaluador sea solo cuando hace falta (T-446, D-480, chico, sola)
- [ ] Que un frente arranque solo con las skills y los conectores de su trabajo (T-445, mediano, sola)
- [ ] Medir a Sonnet, ajustando cuánto razona, como evaluador de los encargos chicos (T-447, mediano, depende; después de medir T-444 y T-446)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | Crítico, Lente, Hallazgo y Calibración (`definicion.md` › Términos nuevos) | D-342 | no hace falta: las lentes se descartaron (D-410) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
- **2027-01-02 — T-323, el teléfono emulado para las otras apps (E-149).** Criterios, los del encargo:
  1. En una carpeta vacía fuera del repo, siguiendo solo la receta, se prende el teléfono, se instala un APK de muestra, se lo toca, se saca una captura que muestra el cambio y se lo apaga.
  2. Mientras tanto no aparece ninguna ventana ni consola, y al apagar no queda ningún proceso suyo.
  3. Con el teléfono prendido por otra carpeta, la receta lo dice, no lo usa y no lo apaga.
  4. En una carpeta donde el teléfono no está, dice cuánto baja y cuánto ocupa, y no baja nada sin pedírselo.
  5. La guía del evaluador dice cuándo y cómo usarlo, y qué sigue siendo del celular de verdad.
  6. La novedad les toca solo a los proyectos que arman un APK.

  **Cómo quedó:** la receta es `recetas/telefono-emulado.md` de la biblioteca, con su script, y la enlaza `recetas/apk-al-celular.md`. `tools/telefono.ts` respeta la misma marca de quién lo usa (`tools/telefono-uso.ts`). El evaluador (`evidencia/T-323.md`) comprobó los cinco primeros. El sexto fallaba: la novedad le llegaba a un programa de escritorio en Java y no a una app en una subcarpeta; ahora busca el `AndroidManifest.xml`, y lo cubre `tests/or-novedades.test.ts`. Una app en una carpeta con otro nombre la recibe recién cuando tiene `.iridium/apk`. Las 17 pruebas del teléfono de Iridium pasaron, en dos corridas: la primera vez, emparejar en `archivo.spec.ts` falló con «No encuentro tu PC», no se encontró la causa y no volvió a pasar. Lo que no anduvo: borrar el teléfono en cada arranque suma de 2 a 3 minutos, así que solo se sacan las apps. Sin probar: un APK solo para ARM.
- **2026-12-31 — T-446, la segunda vuelta cuando hace falta (E-191).** La regla, en `referencias/evaluador.md` › Si algo falló, con su novedad del framework. En el informe, lo que se cerró sin segunda vuelta va `[x]` con `arreglado: …; lo cubre` y su prueba, o `arreglado sin código: …`; lo lee `core/comprobado.ts` (`leerArreglo`) y el control marca el que no nombra la prueba. Una nota que habla de una vuelta no cuenta como esta forma: así los informes de antes siguen sin avisos. El control no puede saber cuántas líneas tocó la corrección ni si la prueba fallaba antes: eso lo mira la medición. Sin evaluador aparte, como decía el encargo. Pruebas en `tests/t262-comprobado.test.ts`.
- **2026-12-31 — T-432, los guiones que abren Iridium terminan siempre (E-177).** Criterios, los del encargo:
  1. Ningún `electron.launch` ni `chromium.launch` de `tools/`, `docs/evidencia/` y `tests/e2e` queda sin anotar antes de la primera espera, con la cuenta de cuántos se miraron.
  2. Un guion y una prueba de Playwright a los que les falla la espera después de lanzar la segunda app no dejan ningún proceso suyo vivo, y otro Iridium que no es suyo sigue abierto.
  3. Un guion con el tope acortado se corta, dice en qué paso estaba y sale con error.
  4. Las pruebas de `tests/e2e` que se cambiaron siguen pasando.

  **Cómo quedó:** `electron` y `chromium` salen de `tools/abiertas.ts`, que anota lo que abre apenas se lanza; el tope, los pasos y el cierre son de `tools/guion.ts`, y cómo se usan está en `docs/herramientas-ia.md`. `tests/t432-guiones-terminan.test.ts` marca al que abra una app por otro lado: ya encontró tres pruebas nuevas que llegaron de `dev` (T-430, T-431 y T-433). El evaluador (`evidencia/T-432.md`) contó 220 lanzamientos en 209 archivos. Los 15 navegadores de `tests/e2e` (`*-movil`, `r1-revision` y `r2-revision`) quedan en una variable que su `afterAll` cierra, y el control lo mira. `i5-git` sigue fallando en «Git se sincroniza solo»: ya fallaba antes (T-153). Lo que quedó anotado: T-451.
- **2026-12-30 — T-408, una corrida colgada se corta sola (E-170).** Criterios, escritos antes de construir (con programas falsos y tiempos cortos):
  1. Un programa colgado que dejó un hijo gastando procesador, con el padre del medio ya muerto, se corta entero, y otro igual que no es suyo sigue vivo.
  2. Al cortarlo, el turno de las pruebas pasa al que sigue, el encargo recibe qué pasó con el final de lo que escribió, y al usuario le llega un aviso.
  3. Uno lento que avanza no se corta, tampoco si escribe solo en su propio archivo.
  4. Uno que ya estaba colgado cuando se abre Iridium se corta también.
  5. Si el mismo encargo se cuelga otra vez, queda frenado y Frentes lo dice; no vuelve a empezar solo.
  6. Con el turno del motor nunca se corta: se avisa.
  7. Frentes › Ahora › Turnos y `frentes_ver` dicen desde cuándo corre lo que tiene el turno.

  **2026-12-31, cerrada:** el evaluador comprobó los siete (`evidencia/T-408.md`). El aviso de Windows se leyó en lo que manda la app: con datos de prueba el cartel no se muestra. Una app abierta y quieta escribe menos de 3 KB por minuto, contra los 64 KB que cuentan como movimiento: la corrida de E-145 se habría cortado a los 20 minutos. Lo que no anduvo: reemplazar `process.env` en la app recién abierta para ver sus avisos la deja sin proyectos.
- **2026-12-24 — Cerrado.** Q-571: sigue como está. Los pasos de las lentes, descartados (D-410).
- **2026-12-24 — La segunda medición (avance solo).** `medicion.md` › La segunda medición: 18 respuestas (a las quince previstas se sumaron Q-501, Q-506 y Q-508, contestadas después del cierre de la primera), 48 informes y el gasto de 43 iteraciones, con la misma cuenta que la primera vez. Decisión en Q-571.
- **2026-12-15 — La medición, cerrada.** Las siete respuestas con `Comprobado:` (Q-492, Q-494, Q-496, Q-497, Q-503, Q-505, Q-507): 1 casilla de 14 falló, de juicio (Q-505), ninguna escapada. El gasto de la iteración misma, sacado de los registros de Claude de MS-I1, PR-I6 y AN-I6 (el reloj) con cada tipo de token ponderado por lo que cuesta: el evaluador, entre el 14 % y el 26 % de la iteración. Resultado y decisión en Q-509.
- **2026-12-13 — La primera medición.** `medicion.md`: los 17 informes de `docs/evidencia/` (6 iteraciones y 11 pruebas que esperaban), qué fallas encontró y de qué tipo (4 de funcionamiento, 5 de lo que se ve), lo que no pudo comprobar (todo de lo que D-348 deja al usuario), las pruebas cerradas sin el usuario, sus respuestas (2, sin fallas) y el gasto medido (540 mil tokens en 61 min, unos 40 mil por pasada). El paso se partió: cerrarla espera las respuestas del usuario.
- **2026-12-13 — T-271 (D-348).** `referencias/evaluador.md` › Las pruebas que ya esperaban: entran pruebas y tareas; lo que se le deja al usuario, con lo que no es motivo; lo chico que falla se arregla en la pasada y se vuelve a mirar. Novedad «El evaluador saca todo lo que una IA puede sacar». Aplicado aquí: T-268 y T-269 arreglados, Q-504 cerrada con `evidencia/T-264.md`.
- **2026-12-13 — El gasto del evaluador.** El informe (`docs/evidencia/<ID>.md`) lleva `**Gasto:** 52 mil tokens en 9 min`, una pasada por « · », o `sin medir` y por qué; lo escribe la IA que abrió al evaluador con lo que dice el resultado del subagente (`referencias/evaluador.md`). Iridium lo lee (`core/comprobado.ts`, `leerGasto`: las pasadas y la suma) y el control marca uno que no se entiende y, en un proyecto al día con la novedad «El informe del evaluador anota cuánto gastó», uno que falta. PR-I4 y PR-I5 quedaron `sin medir`. Sin nada para ver en la app: no pasó por el evaluador. Pruebas en `tests/t262-comprobado.test.ts`.

## Próximo paso
Lo que queda en la ruta: T-444, que baja lo que cuesta el evaluador, y T-445. T-447 espera a que se midan T-444 y T-446: la de T-446, con diez informes que tengan un `arreglado` (`medicion.md` › La segunda vuelta, cuando hace falta).
**Leer antes:** `medicion.md` › La segunda medición (2026-12-24).
