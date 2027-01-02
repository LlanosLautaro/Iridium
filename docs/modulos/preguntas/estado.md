# Estado del módulo: Preguntas

**Tipo:** sección (la tarjeta de una pregunta en la Bandeja y en el celular, y cómo la escribe la IA; R-188)
**Última actualización:** 2027-01-02
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/iridium/` · `movil/src/pantallas/Pregunta.tsx` · `src/main/app/celular.ts` · `src/main/core/visor/preguntas.ts` · `src/main/core/citas.ts` · `src/main/core/citado.ts` · `src/main/app/pendientes.ts` · `src/main/app/vista-de-sitio.ts` · `src/main/core/control/preguntas.ts` · `src/main/core/anotar.ts` · `src/renderer/secciones/pendientes/` · `src/main/core/comprobado.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (2026-12-09; elegida la A en Q-471, D-325) | `propuesta.md` |
| 2. Definición | descartado (la propuesta y D-325 alcanzan: es un formato y una tarjeta) | — |
| 3. Investigación | descartado (sin dominio propio) | — |
| 4. UX | descartado (la maqueta `pregunta-clara.html` es la UX) | — |
| 5. Diseño técnico | descartado (lo que toca está en `propuesta.md` › Qué toca construirlo) | — |
| 6. UI (solo si hay piezas nuevas) | hecho (2026-12-09: la pieza «Qué se decide» en `piezas.css`) | `diseno/piezas.css` |
| 7. Construcción | hecho (PR-I1 a PR-I6; PR-I4 probada en Q-494, PR-I5 en Q-496, PR-I6 en Q-507; PR-I1 a PR-I3 comprobadas por el evaluador en Q-481, Q-476 y Q-482) | este archivo |
| 8. Calidad | hecho (2026-12-14, › Calidad) | este archivo |
| 9. Lanzamiento | hecho (2026-12-14, 1.14.0) | este archivo |

## En qué estamos ahora
**2027-01-02, cada cosa junto a su casilla o su opción, y solo lo que la IA pone a propósito** (T-401, T-483, D-457, D-471, D-491; PR-I10, E-183): la IA escribe una línea `Muestra:` debajo de lo que ilustra, y eso es lo que se ve ahí, con su nombre: una imagen, una maqueta, un sitio, una sección, un script con su botón. Lo que solo nombra en el texto queda como enlace, y ya no aparecen dibujos adivinados. Al abrir una prueba, sus instrucciones están a la vista; lo que se aprueba va entero debajo de «Qué se decide». Lo que falta se dice («No está en esta PC»). Al anotar la pregunta, Iridium le contesta a la IA qué se va a ver, y el control le avisa si nombra algo que se mira y no lo muestra. Las preguntas ya abiertas se ven como antes hasta que se contesten. Un script nombrado en el chat también lleva su botón; en el celular dice «Esto se hace en la PC». Informe: `evidencia/PR-I10.md`. Lo del celular llega con la próxima versión de su app. Siguen el sonido y el video (PR-I11).

**2026-12-31, el diseño de la colección de piezas** (T-401, D-457, E-161): hay maquetas que se tocan (una prueba con todo en su lugar, una lámpara 3D por opción, sonidos y videos para comparar, qué pasa cuando algo falta, y el celular), la definición (`definicion-piezas.md`) y el diseño técnico (`diseno-tecnico-piezas.md`). Primero van modelo 3D, video, sonido y comparar, sin formato nuevo para la IA. Un modelo real de 17 MB se abre en 0,6 s y suelta la memoria al cerrar. Una pieza maliciosa de prueba no pudo leer el disco ni salir a la red; faltan casos, que se prueban al construir. Lo aprobaste en Q-596 (D-471).

**2026-12-30, un script nombrado lleva su botón** (T-400, E-160): la tarjeta lo muestra también cuando la IA escribe «Nombre» (`scripts.md`), Scripts › Nombre (`docs/scripts.md`) o Scripts › «Nombre», esté en el título, en «Qué se decide», en el contexto, en una casilla o en una opción. Solo con el nombre exacto de uno que se ejecuta o se abre. El control avisa del que no se reconoce y de la sección citada que no existe, y `anotar_pregunta` no escribe esa pregunta hasta que se corrige. Informe: `evidencia/T-400.md`.

**2026-12-30, que cada pregunta traiga lo que hace falta:** contaste que la IA nombra algo y tienes que ir a buscarlo. Se midió en 86 preguntas y la propuesta está en `propuesta-todo-a-mano.md`. El script sin botón ya está arreglado (T-400). En Q-593 elegiste una colección de piezas compartida en la Biblioteca, con menos botones y más ver (D-457); la diseña E-161 (T-401), con maquetas para que las apruebes.

**2026-12-28, un frente solo con preguntas en pausa también se filtra** (E-85; T-390, R-243): tiene su botón en la Bandeja, sin número porque no espera nada, y muestra solo las suyas; si el frente elegido se queda solo con las en pausa, el filtro sigue en él. Con y sin número, los botones quedan a la misma altura. Informe: `evidencia/E-85.md`, 4 de 4.

**2026-12-28, lo plegado del final, solo en su frente** (E-84; R-243): con un frente elegido en la Bandeja, «En pausa» y «Para probar con el uso» muestran solo las suyas, con su número, y no aparecen si no hay ninguna; en «Todos» salen todas. Un frente que solo tenía preguntas en pausa quedó sin filtro propio hasta E-85. Informe: `evidencia/E-84.md`, 4 de 4.

**2026-12-26, una pregunta muestra las imágenes que cita** (T-352, D-424; R-228, R-234): por su ruta con la carpeta, hasta seis, en la Bandeja y en el celular. El control marca la que no está y la prueba cuyo informe tiene capturas y no muestra ninguna. Informe: `evidencia/T-352.md`.

**2026-12-21, citar una pregunta** (T-296, R-216, avance solo): cada pregunta de la Bandeja, también una respondida sin procesar, tiene «Citar» arriba a la derecha; la deja citada en la conversación del proyecto, sin enviar (D-196), para hablarla antes de avanzar. Lo comprobó otra IA (`evidencia/T-296.md`, 5 de 6); se entiende (Q-534): T-296 hecha, R-216 cerrado.

**2026-12-15, el evaluador habla en el chat** (T-277, D-358; PR-I8, hecha en un avance solo): cuando la IA le pasa los criterios al evaluador, en la conversación aparece «Evaluador de Claude» en su propio recuadro, entre lo que la IA dice antes y después, con lo primero que dijo, su respuesta (✓ y ✕ por criterio), sus pasos plegados y cuánto tardó y gastó; mientras trabaja, la ruedita con su último paso. Iridium lo reconoce porque su pedido empieza con «Sos el evaluador» (lo dice `referencias/evaluador.md`). Los demás subagentes siguen como antes. Lo comprobó otra IA (`evidencia/PR-I8.md`, 6 de 7); si se lee bien, en Q-515.

**2026-12-15, la maqueta del evaluador en el chat** (T-277, D-358, avance solo): `diseno/pantallas/conversacion-evaluador.html`. El evaluador es un tercer participante: ni a la derecha con fondo (tú) ni suelto (la IA), sino a la izquierda, con su línea alrededor y «Evaluador de Claude» arriba, con lo que tardó y gastó. Dice qué va a hacer, sus pasos van plegados («Usó 14 herramientas») y su respuesta trae los criterios con ✓ y ✕; si falla uno, la IA lo arregla y el evaluador vuelve, con la ruedita mientras trabaja. Al lado, la Bandeja con la prueba que queda: solo tus casillas. Sigue pasarlo a la app.

**2026-12-15, lo comprobado sale de la Bandeja y del celular** (T-277, D-356; PR-I7, hecha en un avance solo): una prueba que pasó por el evaluador muestra solo tus casillas, sin quién lo comprobó, sus criterios, sus capturas ni «Lo que te toca a ti». La línea `Comprobado:` y el informe en `docs/evidencia/` siguen (los lee el control y la segunda medición, D-354). Lo comprobó otra IA (`evidencia/PR-I7.md`, 4 de 4). En el celular entra con la próxima versión de su app. Sigue la otra mitad de T-277: el evaluador en el chat con su burbuja (D-358).

**2026-12-14, el frente cerrado** (1.14.0): lo probaste en tu celular (Q-496: se entiende quién lo comprobó y qué te toca, y un sitio citado abre el navegador) y miraste lo que se aprueba (Q-507: se entiende sin abrir nada). T-262 y T-161 quedaron hechos y se cerraron R-119 y R-207. De paso, tus R-208 y R-209 sobre la galería de lo comprobado: cada captura con su borde y un clic fuera de la imagen la cierra. Queda en operación: lo nuevo de una pregunta entra como trabajo del frente.

**Abierto el 2026-12-09 con R-188 (D-323, T-235).** Una pregunta de decisión tiene que entenderse sin abrir nada. La propuesta (`propuesta.md`, maqueta `diseno/pantallas/pregunta-clara.html`) pone arriba «Qué se decide» (una línea `Decide:`), cada opción con lo que cambia debajo, y lo citado plegado en una línea por cita (la `D-n` ya no se despliega con sus campos). De paso se arregló la letra repetida de R-188 («A) A)»): `anotar_pregunta` la quita si la IA ya la escribió y el control la marca. Elegiste en Q-471 la forma A (D-325). **Construida el 2026-12-09 (PR-I1):** la Bandeja y el celular muestran «Qué se decide» arriba y lo que cambia en cada opción; lo citado va en una línea por cita con «Ver». El framework, `anotar_pregunta` y el control lo piden en las decisiones nuevas; las de antes siguen valiendo hasta que cada proyecto se pone al día con su novedad. En la Bandeja y en el celular la comprobó el evaluador (Q-476, cerrada el 2026-12-13).

**2026-12-10, lo citado a la vista (Q-468 A, D-332; PR-I2, hecha):** sin formato nuevo, la pregunta muestra a la vista lo que ya cita: las maquetas de Diseño vivas y en chico (un clic las agranda, viva, con ← → y «Abrir en Diseño»), el diagrama o el dibujo en texto de una sección citada, y los sitios con su vista previa (bajada una vez, guardada en los datos de Iridium). El control marca una maqueta citada que no está. Falta que lo pruebes (Q-481) y el celular (T-250).

**2026-12-10, lo citado en el celular (T-250; PR-I3, hecha):** la pregunta en el celular muestra, debajo de «Mostrar detalles», las maquetas citadas por su nombre (la maqueta viva queda en la PC) y los sitios con la misma vista previa que guardó la PC; tocar un sitio lo abre en el navegador. Con esto T-222 quedó hecho y se cerró R-170. Va en la app 0.9.0, que trae también lo de PR-I1 (antes no había llegado al celular). La comprobó el evaluador con la app del celular (Q-482, cerrada el 2026-12-13); que un sitio abra el navegador de Android queda en Q-496.

**2026-12-13, el evaluador aparte (Q-491, D-341, T-262; PR-I4, hecha):** antes de dejarte una prueba, otra IA que no hizo el trabajo recorre la app con los criterios y deja su informe con capturas en `docs/evidencia/`; la prueba lo cita en `Comprobado:` y la Bandeja lo muestra, con tus casillas solo en lo que necesita tu ojo o tu mundo. Esta misma iteración pasó por el evaluador (`evidencia/PR-I4.md`). Lo probaste en Q-494 (2026-12-13): se entiende qué está hecho y qué te toca, y las capturas alcanzan para confiar.

**2026-12-13, lo comprobado en el celular (T-262; PR-I5, hecha):** la pregunta en el celular dice quién lo comprobó, cuántos criterios andan y cuántos te quedan, cada criterio con ✓ o ✕, y tus casillas con «Lo que te toca a ti»; las capturas siguen en la PC. Lo comprobó otra IA (`evidencia/PR-I5.md`, 6 de 6). Va en la app del celular 0.11.0, armada y publicada. Falta que lo mires en tu celular (Q-496).

**2026-12-14, lo que se aprueba a la vista (T-161, R-119, D-350; PR-I6, hecha en un avance solo):** una aprobación cita en «Qué se decide» la sección o el documento que se aprueba, y la tarjeta lo muestra entero debajo, en su forma: el texto, sus tablas y su diagrama dibujado, hasta una altura con «Mostrar todo» y «Abrir en Docs». Lo que ya elegiste (la `D-n`) sigue en una línea. En el celular va en texto, desde la app 0.14.0. Lo comprobó otra IA (`evidencia/PR-I6.md`, 7 de 8); si se entiende, en Q-507.

## Ruta
- [x] Escribir la propuesta: qué muestra la tarjeta para decidir sin abrir nada y cómo escribe la IA la pregunta, con maquetas (T-235)
- [x] Construir la pregunta que se entiende sola: el formato en el framework, el lector, el control, `anotar_pregunta`, la Bandeja y el celular, en un mismo cambio (T-235, PR-I1)
- [x] Probarla en el celular; en la Bandeja y en el celular la comprobó el evaluador (T-235, Q-476)
- [x] Mostrar en la pregunta lo que cita: maquetas, diagramas y sitios, sin formato nuevo (T-222, D-332, PR-I2)
  - [x] Probar lo citado a la vista en la Bandeja (la comprobó el evaluador)
- [x] Lo citado a la vista en el celular: los sitios con su vista previa y las maquetas por su nombre (T-222, T-250, PR-I3)
  - [x] Probar lo citado en el celular (lo comprobó el evaluador, Q-482)
- [x] El evaluador aparte: otra IA comprueba con la app y capturas antes de dejarte una prueba (T-262, D-341, PR-I4)
  - [x] Probar lo comprobado en la Bandeja (Q-494)
- [x] Lo comprobado en el celular: quién lo comprobó y cuántos criterios andan (PR-I5)
  - [x] Probar lo comprobado en el celular (T-262, Q-496)
- [x] Que una pregunta para aprobar muestre lo que se aprueba (T-161, D-350, PR-I6)
  - [x] Mirar si se entiende lo que se aprueba (T-161, Q-507)
- [x] Lo comprobado sale de la Bandeja y del celular: quedan solo tus casillas (T-277, D-356, PR-I7)
- [x] La maqueta del evaluador como tercer participante del chat, con su burbuja (T-277, D-358)
- [x] El evaluador habla en el chat con su burbuja: lo que dice, su respuesta y sus pasos plegados (T-277, D-358, PR-I8)
  - [x] Mirar si se lee como una conversación (T-277, Q-515: se lee; falta su burbuja como la de la IA)
- [x] El evaluador con su burbuja como la IA: su nombre arriba, lo que dice y sus comandos debajo, con la mascota (T-281, PR-I9)
  - [x] Mirar si se lee como la burbuja de la IA (T-281, Q-522)
- [x] Citar una pregunta de la Bandeja en la conversación del proyecto, para hablarla antes de avanzar (T-296, R-216)
  - [x] Mirar si se entiende «Citar» (T-296, Q-534)
- [x] Que una pregunta muestre las capturas de lo que te pide mirar, en la Bandeja y en el celular (T-352, D-424)
- [x] Que un frente que solo tiene preguntas en pausa, o para probar, también se pueda filtrar (T-390, R-243)
- [x] Que un script nombrado en una pregunta tenga siempre su botón, y que el control avise cuando no se reconoce (T-400, chico, sola)
- [x] Diseñar la colección de piezas y la pregunta con todo a mano, con maquetas y el modelo 3D medido (T-401, D-457, grande, sola)
  - [x] Aprobar las maquetas y la primera colección (Q-596)
- [x] Cada cosa junto a su casilla o su opción, con su nombre; las instrucciones a la vista; el script también en el chat y en el celular; y que solo salga lo que la IA pone a propósito (T-401, T-483, PR-I10, grande, sola)
- [ ] Sonido y video, en la tarjeta y en grande, con repetir y cuadro por cuadro (T-401, T-490, PR-I11, mediano, sola)
- [ ] Una prueba que también pide elegir o contar algo, con una escala de 1 a 5 (T-487, T-489, mediano, sola)
- [ ] Comparar: en columnas, todas juntas, los sonidos al mismo volumen y elegir desde el visor (T-401, T-490, PR-I12, mediano, depende; cuando esté PR-I11)
- [ ] La página aislada de una pieza, con los intentos de salir que faltan probar (T-401, PR-I13, mediano, sola)
- [ ] Modelo 3D: su foto, abrirlo, girarlo y soltarlo (T-401, PR-I14, mediano, depende; cuando estén PR-I12 y PR-I13)
- [ ] La colección en la Biblioteca, con su muestra viva y «Usar» (T-401, PR-I15, mediano, depende; cuando esté PR-I14)
- [ ] En el celular: videos, sonidos y el modelo que se gira con el dedo (T-401, PR-I16, mediano, depende; cuando esté PR-I14)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PR-I1 | La pregunta que se entiende sola: «Qué se decide», lo que cambia en cada opción y lo citado en una línea (T-235, D-325) | hecho (comprobada por el evaluador en la Bandeja y en el celular, Q-476, 2026-12-13) |
| PR-I2 | Lo citado a la vista: maquetas, diagramas, dibujos y sitios en la tarjeta, sin formato nuevo (T-222, D-332) | hecho (comprobada por el evaluador en Q-481, 2026-12-13) |
| PR-I3 | Lo citado en el celular: las maquetas por su nombre y los sitios con su vista previa (T-250) | hecho (comprobada por el evaluador en Q-482, 2026-12-13) |
| PR-I4 | El evaluador aparte: otra IA comprueba antes de la prueba y la Bandeja muestra su informe (T-262, D-341) | hecho (probada en Q-494, 2026-12-13) |
| PR-I5 | Lo comprobado en el celular: quién, cuántos andan y lo que te toca (T-262) | hecho (probada en Q-496, 2026-12-14) |
| PR-I6 | Lo que se aprueba, a la vista: la sección o el documento que cita «Decide:», entero y en su forma (T-161, D-350) | hecho (mirada en Q-507, 2026-12-14) |
| PR-I8 | El evaluador habla en el chat con su burbuja (T-277, D-358) | hecho (comprobada por el evaluador, `evidencia/PR-I8.md`; mirada en Q-515, sigue en T-281) |
| PR-I9 | El evaluador con su burbuja como la de la IA: lo que dice y sus comandos en orden, con la mascota (T-281) | hecho (comprobada por el evaluador, `evidencia/PR-I9.md`; la miraste en Q-522) |
| PR-I7 | Lo comprobado sale de la Bandeja y del celular: quedan solo las casillas del usuario (T-277, D-356) | hecho (comprobada por el evaluador, `evidencia/PR-I7.md`, 2026-12-15) |
| PR-I10 | Cada cosa junto a su casilla o su opción, con su nombre; las instrucciones a la vista; el script en el chat y en el celular; solo lo que dice `Muestra:` (T-401, T-483) | hecho (mirada dos veces por el evaluador, `evidencia/PR-I10.md`: 14 de 16; un enlace se corrigió después, 2027-01-02) |

## Log de iteraciones

### PR-I10 — Cada cosa junto a su casilla (E-183, 2027-01-02)
**Criterios** (escritos antes de construir; con D-491 cambiaron el 1, el 5, el 6, el 9 y el 10, y se sumaron del 11 al 16, antes de rehacerlo):
1. En una prueba con una línea `Muestra:` debajo de sus casillas, cada imagen o maqueta se ve debajo de la suya, con su nombre al pie, y la línea no aparece como texto. Nada se repite arriba.
2. En una decisión, lo de cada opción se ve debajo de ella. Tocar la miniatura la abre en grande y no marca la opción.
3. Las instrucciones de una prueba están a la vista al abrirla, con sus pasos numerados; si pasan de 8 renglones se recortan, con «Mostrar todo». En una decisión, el contexto de hasta 3 renglones está a la vista debajo de las opciones; uno más largo sigue en «Mostrar detalles».
4. Una imagen o una maqueta que no está dice «No está en esta PC», con su nombre y su ruta. En ningún lugar queda un hueco ni una imagen rota.
5. Más de cuatro cosas en una casilla o una opción, o más de seis arriba: se ven las del tope y el control lo avisa. También avisa de la que no está y de la que no se entiende. Una pregunta bien escrita no da avisos.
6. Un script puesto en una casilla o una opción tiene su botón ahí mismo, y uno de toda la pregunta, arriba. Uno que no está lo dice.
7. En el chat, un script nombrado por la IA lleva su botón debajo del renglón, que lo corre o lo abre; si no se puede, lo dice. Repetido en el mismo mensaje, un solo botón.
8. En el celular, las instrucciones, cada miniatura debajo de su casilla u opción a todo el ancho y con su nombre, y un script con su nombre y «Esto se hace en la PC», sin botón.
9. Lo que se marca llena la respuesta y no la envía, y el archivo de la respuesta dice la opción como está escrita, sin lo que muestra.
10. Una pregunta de antes (sin ninguna línea `Muestra:`, o con `Muestra: como antes`) se ve como siempre, en la PC y en el celular: lo que cita, arriba; sus dibujos; y los pasos `1.` como casillas.
11. En una pregunta con `Muestra:`, una imagen, una maqueta, un script, un código o una sección que solo nombra el texto queda como enlace: no sale ninguna miniatura, botón ni dibujo por nombrarla. Con `Muestra: nada` no sale nada.
12. Lo que se aprueba (`Muestra:` debajo de `Decide:`) se ve entero, debajo de «Qué se decide».
13. `anotar_pregunta` recibe la lista (arriba, por casilla, por opción y lo que se aprueba), escribe las líneas y contesta qué se va a ver. Si algo de la lista no está, dice qué y no escribe la pregunta.
14. El control avisa si el texto nombra una imagen, una maqueta o un script que la pregunta no muestra y, en un proyecto al día con la novedad, si una pregunta no dice qué muestra.
15. La tecla F8 (y de F1 a F24) no se lee como un código; F-8, H15 o R-39 sí.
16. El formato se entiende leído sin Iridium, en el `.md`; y sumar un modelo, un video o un sonido no lo cambia.

- **Formato y lectura:** `Muestra:` con `Nombre: cita`, separadas por ` · ` (`formatos/preguntas.md` › Lo que se muestra). `core/muestra.ts` la lee; `app/lo-que-se-muestra.ts` arma la lista con lo que está y lo que no; la tarjeta (`Junto.tsx`, `Citado.tsx`) y el celular (`Lugar.tsx`) la muestran y no miran el texto. Las de antes tienen su propio lector, igual al que había (D-493).
- **No anduvo:** primero se construyó reconociendo la ruta escrita entre paréntesis en la casilla, sin formato nuevo; D-491 lo cambió antes de que saliera.
- **Evaluador** (`evidencia/PR-I10.md`): en la primera vuelta fallaron el 3, el 5, el 11, el 12 y el 13. En la segunda andan el 3, el 5 y el 13 (los renglones se cuentan de verdad; un documento que no está se avisa y frena la pregunta). El 11 seguía mal (el enlace de una imagen no abría nada): se corrigió después, con su prueba, y nadie más lo miró. En el celular lo nombrado sigue como texto (T-495). El 12 queda como se aprobó en T-161: lo largo se recorta con «Mostrar todo» y, pasadas 200 líneas, sigue en Docs.
- **Novedad del framework:** «Una pregunta muestra solo lo que dice «Muestra:»», del 2027-01-02. A las preguntas ya abiertas se les agrega `Muestra: como antes`.

### E-161 — El diseño de la colección de piezas (2026-12-31)
Criterios, escritos antes de diseñar:
- De ocho o más preguntas reales del historial, de tipos distintos, la definición dice con cuál pieza se contesta cada una sin salir de la tarjeta, y cuál no.
- Cada maqueta se abre sin errores en la consola, en ancho de PC y de celular, y sus piezas se usan con el mouse y con el teclado.
- En cada tarjeta, ningún botón abre algo que se podría ver ahí mismo: los que quedan corren un programa.
- La miniatura de un modelo se abre en grande con un clic, en el visor común, y ahí se gira; Esc lo cierra y el foco vuelve a la miniatura.
- Lo que se marca en una pieza llena la respuesta y nunca la envía.
- El diseño técnico dice por qué una pieza maliciosa bajada de internet no puede leer un archivo del usuario ni mandarlo afuera, camino por camino, y qué queda por probar.
- Los números de la prueba 3D dicen cómo se midieron: cuánto tarda, cuánta memoria usa, si la suelta al cerrar y qué pasa con tres a la vez.
- `revisar_formatos` no da avisos de lo nuevo.

- **Lo comprobó otra IA** (`evidencia/E-161.md`): 5 de 8 en la primera vuelta y 8 de 8 en la segunda. Encontró que en el celular el teclado quedaba detrás de lo abierto, que «Todas juntas» repetía una casilla y un botón que abría un solo renglón: corregidos.
- **Queda por probar al construir la página aislada (PR-I13):** WebRTC, DNS, navegar, portapapeles, los datos por número, un modelo dañado y el gasto de la PC.

### T-400 — Un script nombrado, siempre con su botón (E-160, 2026-12-30)
- **Criterios** (escritos antes de construir), con un script «Jugar el borrador» que existe: 1) la pregunta muestra su botón a la vista cuando lo nombra como «Jugar el borrador» (`scripts.md`); 2) también como Scripts › Jugar el borrador (`docs/scripts.md`); 3) también como Scripts › «Jugar el borrador», sin nombrar el archivo; 4) también con `scripts.md` › «Jugar el borrador», y con mayúsculas distintas; 5) el botón lo corre en la consola de adentro; 6) una frase parecida («jugar el borrador viejo», Scripts › Jugar) o una sección de `scripts.md` que no se ejecuta no lleva botón; 7) el control avisa del script que no se reconoce y de la sección citada que no existe, dice la forma correcta y no avisa de lo bien citado.
- **Lector** (`core/citas.ts`): el script se reconoce por su nombre entero, sin distinguir mayúsculas. Sin comillas, después del nombre va un signo o una palabra que corta («y», «para», «cuando»…); si sigue otra palabra, es otro nombre y no lleva botón, porque correría lo que no es. Un título con aclaración entre paréntesis vale también sin ella (R-169).
- **Una sección se cita por el comienzo de su título** si es el de uno solo: «Etapa 3» por «Etapa 3. Aguantar…», «Log» por «Log de iteraciones» (`core/visor/markdown.ts`; también en Docs). Un script, no.
- **Control:** mira los mismos textos que la tarjeta (`textosConScripts`). No avisa de un documento que no está en `docs/` (puede ser de la raíz) ni de un código que está en el documento citado. Sobre los proyectos reales de la PC dio un solo aviso, y era justo.
- **No anduvo:** exigir el título completo, sin aceptarlo sin su aclaración, le sacaba el botón a scripts que ya lo tenían.
- **Framework:** el script en `formatos/preguntas.md` › Lo que se mira, y su novedad del 2026-12-30.
- **Lo comprobó otra IA** (`evidencia/T-400.md`): en la primera vuelta el control callaba si había otro script bien nombrado, y con «Scripts › » y una sección que no se ejecuta; se arregló y lo volvió a mirar.
- **Pruebas:** `core-citas`, `app-pendientes`, `t400-control-citas`, `t118-anotar` y, con la app abierta, `t400-script-nombrado.spec.ts`.

- Q-481 cerrada por el evaluador el 2026-12-13 (evidencia/Q-481.md). Q-476: lo de la Bandeja lo comprobó el evaluador (evidencia/Q-476.md); queda el celular.
- Q-476 cerrada por el evaluador el 2026-12-13 (evidencia/Q-476.md, segunda recorrida, con la app del celular).
- Q-482 cerrada por el evaluador el 2026-12-13 (evidencia/Q-482.md). Instalar la app del celular ya va en Q-505 (0.12.0) y que un sitio abra el navegador de Android pasó a Q-496.

### PR-I1 — La pregunta que se entiende sola (2026-12-09)
- **Formato** (`SKILL.md` › Las preguntas, y su novedad del 2026-12-09): una decisión lleva `Decide:` debajo de `Tipo:` (qué se elige, por qué ahora, qué frena; en una aprobación, lo nuevo) y sus opciones una por renglón, `A) Texto (recomendada: por qué) — lo que cambia`. El título nombra lo que se elige. `pasar-al-framework.md` lo pide también.
- **Lector:** la opción separa lo que va después de la raya (`cambia`); el contexto separa `Decide:`. Las preguntas de antes se leen igual (una opción vieja con raya muestra lo de después como «lo que cambia»).
- **Control:** con `Decide:`, o en un proyecto al día con la novedad, pide `Decide:` en toda decisión, lo que cambia en cada opción, un título que no sea solo «¿Va así…?» y ninguna opción que repita Otro; marca un `Decide:` vacío. Lee las opciones de una por renglón (antes las daba por mal escritas). Las preguntas de los proyectos que no se pusieron al día no se marcan (D-325: las viejas siguen valiendo).
- **`anotar_pregunta`:** campos `decide` (obligatorio en una decisión) y `cambia` en cada opción (también acepta la raya en el texto); rechaza «¿Va así…?» solo y «cuéntalo en Otro». Escribe las opciones una por renglón.
- **Bandeja:** «Qué se decide» arriba (pieza nueva del sistema, `piezas.css` › Qué se decide), lo que cambia debajo de cada opción y en lo respondido; lo citado en «Mostrar detalles», una línea por cita (código, nombre y «Ver»), sin desplegar la `D-n`.
- **Celular:** lo mismo: «Qué se decide» bajo el título y lo que cambia en cada opción.
- **Pruebas:** lector, control, conector, respuesta y celular (Vitest), y de punta a punta la Bandeja (`i3-pendientes`, `t169`) y el celular (`an1-movil`, `an2-movil`), con capturas.
- La versión del `package.json` no sube: el frente no cierra (sigue T-161).

### PR-I2 — Lo citado a la vista (2026-12-10)
- **Lector** (`core/citado.ts`): reconoce las maquetas por su ruta (`diseno/pantallas/…`, `diseno/versiones/…`, con o sin `docs/`), los enlaces enteros `https://` y, en cada sección citada, su primer bloque `mermaid` (o que empieza como un diagrama) o con líneas de cuadro. Topes: 4 maquetas, 2 dibujos, 3 sitios. Lee el título, `Decide:`, el contexto, las casillas y las opciones.
- **Bandeja** (`Citado.tsx`, pieza «Lo citado a la vista» en `piezas.css`): entre «Mostrar detalles» y las opciones. Las maquetas vivas en la Tira de capturas con su nombre del índice (la que falta: «No se encontró la maqueta…»); un clic la agranda viva sobre la Bandeja, con ← →, Esc y «Abrir en Diseño». El diagrama se dibuja con los colores del tema; el dibujo, tal cual; los dos con «Ver entero». Los sitios con la Vista previa de un enlace; sin ella, la dirección.
- **Vista previa de un sitio** (`app/vista-de-sitio.ts`): se baja una vez y se guarda en los datos de Iridium (`sitios/`), no en el proyecto; sin vista previa se reintenta al otro día. Nunca la red de la casa ni `http`.
- **Control:** una maqueta citada que no está en `docs/diseno/` se marca. **Framework:** la regla «Lo que se mira, citalo para que se vea» en `SKILL.md` › Las preguntas (sin novedad: no pide nada a los proyectos).
- **Pruebas:** `t222-lo-citado.test.ts` (lector, tarjeta, control, vista previa) y de punta a punta `t222-lo-citado.spec.ts`, con capturas (`test-results/t222-*.png`).
- El celular queda para T-250. La versión no sube: el frente no cierra.

### PR-I3 — Lo citado en el celular (2026-12-10)
- **La PC** (`app/celular.ts`, `puente/celular.ts`): cada pregunta que va al celular lleva `citado` (solo si cita algo que se mira): las maquetas por su nombre del índice (y si falta) y los sitios con la vista previa de la Bandeja (`VistasDeSitios`, la misma guardada). Una vista previa que la PC todavía no tiene espera hasta 2,5 s; si tarda más, va la dirección sola y llega en la próxima lectura. Los diagramas y dibujos no van.
- **El celular** (`Pregunta.tsx`, `celular.css`): debajo de «Mostrar detalles», la lista de maquetas («se ve viva en Diseño, en la PC»; la que falta, avisada) y los sitios con la Vista previa de un enlace (PZ-17), que se abren en el navegador. Imagen de 88 px.
- **App 0.9.0**, armada y publicada en la PC: trae también «Qué se decide» de PR-I1, que no había salido en un APK.
- **Pruebas:** `t250-citado-celular.test.ts` (lo que arma la PC y la espera de la vista previa) y de punta a punta en `an2-movil.spec.ts`, con la captura `test-results/t250-movil-citado.png`.

### PR-I4 — El evaluador aparte (2026-12-13)
- **Framework** (`referencias/evaluador.md`, nuevo; `SKILL.md` › Las preguntas y › Reglas para la IA; `referencias/07-construccion.md` › Ciclo de cada iteración): los criterios se escriben antes de construir; al cerrar, un subagente nuevo (con Claude, `Agent` sin `fork`; con Codex, otro agente o, si no puede, la misma IA y el informe lo dice) recorre la app como sus pruebas automáticas, sin ocupar la pantalla, y deja `docs/evidencia/<ID>.md` con sus capturas en `docs/evidencia/<ID>/`. Lo que falla lo arregla quien hizo el trabajo (hasta una vuelta más). La prueba lleva ``Comprobado: `evidencia/<ID>.md` `` y casillas solo para lo que necesita el ojo o el mundo del usuario. Sin novedad: no pide nada a los proyectos que ya existen.
- **Lector** (`core/comprobado.ts`): el informe (`**Quién:**`, `**Fecha:**`, `**Cómo:**`, criterios `[x]` anda, `[ ]` falla, `[-]` no se pudo, con sus capturas entre comillas invertidas). `partesDelContexto` saca la línea `Comprobado:` del contexto.
- **Bandeja** (`Comprobado.tsx`, pieza «Lo comprobado» en `piezas.css`): debajo de lo citado, «Lo comprobó otra IA» (o «la misma IA que lo hizo»), cuántos andan y cuántos quedan para el usuario, «Ver el informe», los criterios comprobados con ✓ o ✕ y hasta seis capturas en la Tira de capturas, que se agrandan con ← →. Lo que no pudo comprobar no se repite: va en las casillas, con el rótulo «Lo que te toca a ti». Un informe que no está: «No se encontró el informe».
- **Control:** un `Comprobado:` sin ruta o con un informe que no está; en `docs/evidencia/*.md`, sin `**Quién:**`, sin criterios, un `[ ]` o `[-]` sin su porqué o una captura que no está. **`anotar_pregunta`:** campo `comprobado`. **Docs:** `- [-]` se dibuja como casilla punteada (también en las rutas).
- **Lo comprobó otra IA** (`evidencia/PR-I4.md`): 6 de 7 andan con la app y el motor falso; el 7 (si se entiende) queda para Q-494. Encontró dos cosas, arregladas después: lo que no podía comprobar salía dos veces (arriba y en las casillas) y faltaba un rótulo para lo del usuario; y `[-]` se veía escrito en Docs. Por eso su informe dice «3 de 5» y la marca «·», como era antes del arreglo.
- **R-202, después:** las capturas en un mosaico chico, como un álbum en un chat (hasta cuatro, la última con «+N»), sin el criterio debajo (se lee al agrandarla); cada criterio con captura tiene su ícono para abrirla.
- **De paso:** `claseDelTipo` (R-201) pasó a `filtros.ts`: su prueba importaba la tarjeta entera y rompía `pnpm typecheck`.
- **Pruebas:** `t262-comprobado.test.ts` (lector, control, conector, tarjeta) y de punta a punta `t262-comprobado.spec.ts`, con las capturas `test-results/t262-comprobado.png` y `t262-captura-grande.png`.
- La versión no sube: el frente no cierra (sigue T-161). Falta el celular (en la ruta).

### PR-I5 — Lo comprobado en el celular (2026-12-13)
- **Criterios** (escritos al empezar, antes de construir): 1) arriba, quién lo comprobó («otra IA» o «la misma IA que lo hizo»), cuántos andan y cuántos quedan para el usuario; 2) cada criterio comprobado con ✓ o ✕ y el porqué del que falla en gris; 3) lo que no pudo comprobar va solo en las casillas, bajo «Lo que te toca a ti»; 4) la fecha y cuántas capturas, que se ven en la PC, sin mandar las imágenes; 5) un informe que falta se dice sin romper la pregunta; 6) una prueba sin `Comprobado:` se ve como antes; 7) se entiende en el celular de verdad *(tu mundo)*.
- **La PC** (`app/celular.ts`, `comprobadoCelular`): cada pregunta que cita un informe lleva `comprobado` (quién, la fecha, los criterios comprobados con su marca y su porqué, cuántos quedan para el usuario y cuántas capturas). Las imágenes no van: pesan, y el celular no las necesita para confiar.
- **El celular** (`Pregunta.tsx`, `celular.css`): debajo de lo citado, la pieza «Lo comprobado» del sistema (la misma de la PC), y el rótulo «Lo que te toca a ti» sobre las casillas.
- **App del celular 0.11.0**, armada y publicada en la PC (se ofrece sola al abrirla).
- **Lo comprobó otra IA** (`evidencia/PR-I5.md`): del 1 al 6 andan (con dos capturas de 400 KB en el proyecto, el celular recibió menos de 4 KB); el 7 queda para Q-496.
- **Pruebas:** `t250-citado-celular.test.ts` (lo que arma la PC) y de punta a punta en `an2-movil.spec.ts`, con la captura `test-results/t262-movil-comprobado.png`. De paso, el formato de `t262-comprobado.spec.ts`, que rompía `pnpm lint`.

### PR-I6 — Lo que se aprueba, a la vista (2026-12-14)
- **Criterios** (escritos al terminar de construir y antes de la comprobación; al empezar no los escribí): 1) con una sección citada en `Decide:`, la tarjeta muestra debajo de «Qué se decide», sin abrir nada, su título, el documento y el texto en su forma (párrafos, tablas, el diagrama dibujado); 2) con un documento entero, sin repetir su título adentro; 3) lo largo hasta una altura con «Mostrar todo» y «Mostrar menos», lo corto entero sin el botón; 4) «Abrir en Docs» lleva a la sección; 5) una `D-n` en `Decide:` no se despliega y una decisión sin documento se ve como antes; 6) el diagrama no se repite en lo citado; 7) en el celular, en texto, con las tablas en renglones y el diagrama «se ve en la PC»; 8) se entiende de un vistazo *(tu ojo)*.
- **Sin formato nuevo** (D-350, como D-332): la primera cita de un documento o de una sección en `Decide:` es lo que se decide (`core/citado.ts` › `loQueSeDecide`); las `D-n`, `Q-n`, `T-n` y `R-n` no cuentan. `core/citas.ts` marca el código de las citas por código. Hasta 400 líneas (`recortarParaVer`, que cierra un bloque de código cortado); lo demás, en Docs.
- **Bandeja** (`SeDecide.tsx`, pieza «Lo que se decide» en `piezas.css`, token `--alto-se-decide`): el título y el documento arriba, con «Abrir en Docs»; el cuadro hasta la altura, con «Mostrar todo» solo si no entra. Lo citado a la vista no repite su diagrama.
- **Celular** (`app/celular.ts` › `seDecideCelular`, `Pregunta.tsx`): en texto, las filas de las tablas en renglones, el diagrama como «(Un diagrama: se ve en la PC.)», hasta 6000 letras. App del celular 0.14.0, armada y publicada en la PC.
- **Framework** (`SKILL.md` › Las preguntas y la descripción de `decide` en el conector): lo que se aprueba va citado en `Decide:`, y solo eso. Sin novedad: no pide nada a los proyectos que ya existen.
- **Lo comprobó otra IA** (`evidencia/PR-I6.md`): del 1 al 7 andan; el 8 queda para Q-507. Anotó que en el celular la fila de los títulos de una tabla se ve igual que las demás (no lo hace fallar).
- **Pruebas:** `t161-se-decide.test.ts` (lector, tarjeta y celular) y de punta a punta `t161-se-decide.spec.ts` y `an2-movil.spec.ts`, con las capturas `test-results/t161-se-decide.png`, `t161-se-decide-entero.png` y `t161-movil-se-decide.png`.
- La versión no sube: el frente cierra con Q-496 y Q-507.

### PR-I7 — Lo comprobado sale de la Bandeja y del celular (2026-12-15)
- **Criterios** (escritos antes de la comprobación): 1) en la Bandeja, una prueba con `Comprobado:` muestra su título, los detalles y sus casillas, y nada del informe (ni quién, ni criterios, ni capturas, ni «Lo que te toca a ti»); 2) lo mismo en el celular; 3) una prueba sin `Comprobado:` y una decisión se ven como antes; 4) el control sigue marcando un `Comprobado:` cuyo informe no está.
- **Se quitó lo que lo mostraba:** en la PC, la tarjeta «Lo comprobado» (`Comprobado.tsx`, borrado), su lectura en `app/pendientes.ts` y el campo `comprobado` de la pregunta (`ComprobadoVista`); en el celular, lo que armaba la PC (`comprobadoCelular`, `ComprobadoCelular`) y la pieza en `Pregunta.tsx` y `celular.css`. La pieza «Lo comprobado» y su token `--ancho-galeria` salen del sistema (`piezas.css`, `tokens.css`). Siguen el lector del informe (`core/comprobado.ts`), la línea `Comprobado:` en la pregunta, `anotar_pregunta` y el control.
- **Framework:** `SKILL.md` › Las preguntas y `referencias/evaluador.md` dicen que la Bandeja y el celular no muestran el informe. Sin novedad: no les pide nada a los proyectos.
- **Lo comprobó otra IA** (`evidencia/PR-I7.md`): 4 de 4 andan.
- **Pruebas:** `t262-comprobado.test.ts` y `t250-citado-celular.test.ts` (la pregunta no lleva el informe), y de punta a punta `t262-comprobado.spec.ts` y `an2-movil.spec.ts`, con las capturas `test-results/t277-solo-casillas.png` y `t277-movil-solo-casillas.png`. La prueba de punta a punta de la captura ampliada (R-209: un clic fuera la cierra) era de la galería quitada: el mismo visor sigue en la Tienda y en las maquetas citadas, sin una prueba propia de ese clic.
- **El celular:** no se armó un APK aparte (el frente Android tiene cambios sin commitear en la app del celular); entra con su próxima versión.
- La versión no sube: no cierra un frente.

### PR-I8 — El evaluador habla en el chat con su burbuja (2026-12-15)
- **Criterios** (escritos antes de construir): 1) en la conversación, el subagente cuyo pedido empieza con «Sos el evaluador» sale en su propia burbuja, aparte de la IA (lo que la IA dice antes y después queda en burbujas suyas), con «Evaluador de Claude» arriba; 2) la burbuja muestra lo primero que dijo el evaluador y su respuesta final, en la letra de la conversación (listas, negritas, código); 3) sus pasos van plegados en «Usó N herramientas» y un clic los despliega; 4) arriba a la derecha, cuánto tardó y cuánto gastó; mientras trabaja, la ruedita con su último paso; 5) al reabrir la conversación guardada se ve igual, con la respuesta; 6) los demás subagentes siguen como el bloque «Le pidió a un agente»; 7) se lee como una conversación *(tu ojo)*.
- **Reconocerlo** (`compartido/agentes.ts` › `esPedidoDeEvaluador`): el pedido del subagente empieza con «Sos el evaluador» o «Eres el evaluador»; el framework (`referencias/evaluador.md` › El pedido) dice que se empieza así, tal cual, y pide que responda con un renglón por criterio con ✓, ✕ o –.
- **El motor** (`motor/sdk.ts`): en vivo, guarda lo primero que escribe el evaluador y su respuesta final (la que Claude Code guarda limpia en el resultado, sin el marco que le agrega para la IA); al reabrir, lo mismo desde lo guardado (`toolUseResult` y la subconversación). Los demás subagentes no guardan su texto. En la conversación pasan a HTML como el texto de la IA (`app/conversacion.ts` › `agenteParaVer`).
- **El chat** (`Conversacion.tsx` › `Evaluador`): el turno de la IA se corta donde habla el evaluador, que va con su recuadro; pieza nueva «El evaluador en la conversación» en `piezas.css` (las dos copias); la maqueta usa la pieza.
- **Motor falso:** un mensaje con «evaluador» lanza uno que dice, da dos pasos y responde.
- **Lo comprobó otra IA** (`evidencia/PR-I8.md`): 6 de 7; el 7 queda para Q-515. Anotó que, con el motor falso, el evaluador llega ya reconocido: reconocerlo por el pedido de Claude de verdad lo cubre la prueba automática (esta misma conversación tiene un evaluador real para verlo).
- **Pruebas:** `t277-evaluador-chat.test.ts` (reconocerlo, en vivo, al reabrir y en la app) y de punta a punta `pa-subagentes.spec.ts`, con las capturas `test-results/t277-evaluador-trabajando.png`, `t277-evaluador-burbuja.png` y `t277-evaluador-conversacion.png`. `pnpm test` (2452) y `pnpm typecheck` limpios; `pnpm lint` solo marca el formato de `tests/e2e/proyecto-movil.spec.ts`, del frente Android, sin commitear.
- Codex no muestra subagentes todavía: «Evaluador de Codex» queda listo para cuando los muestre.
- La versión no sube: no cierra un frente.

### PR-I9 — El evaluador con su burbuja como la de la IA (2026-12-16)
- **De dónde:** tu nota en Q-515: el recuadro único no era lo que querías; la burbuja como la de la IA, con su nombre y debajo lo que va diciendo y los comandos que usa, con la mascota por ahora (T-281).
- **Criterios:** 1) burbuja como la de la IA, sin recuadro: perfil con el robot, «Evaluador de Claude» y lo que tardó y gastó; 2) debajo, en orden, lo que dice y sus comandos con el comando a la vista, varios seguidos plegados en «Usó N herramientas»; 3) mientras trabaja, la mascota (o la ruedita) con el comando en marcha; 4) la respuesta al pie, sin repetir su último texto; 5) igual al reabrir; 6) los demás subagentes, igual que antes; 7) se lee como lo pediste *(tu ojo)*.
- **El motor** (`motor/sdk.ts` › `pasosDeMensaje`): del evaluador guarda también lo que dice entre sus herramientas, como un paso con `dice`, en vivo y al reabrir; no cuenta como herramienta (`pasosDeAgente`). Los demás subagentes no lo guardan. En la conversación pasa a HTML (`agenteParaVer`).
- **El chat** (`Conversacion.tsx` › `Evaluador`): la burbuja usa las clases de la IA (`mensaje-ia`), con su perfil gris con el robot; la pieza «El evaluador en la conversación» cambió en las dos copias de `piezas.css`, y la maqueta con ella. Una conversación guardada antes queda con lo primero que dijo.
- **Lo comprobó otra IA** (`evidencia/PR-I9.md`): 6 de 6 y el 7 para tu ojo (Q-522). No se gastó uso en ver al Claude Code de verdad: lo cubre la prueba automática.
- **Pruebas:** `t277-evaluador-chat.test.ts` (lo que dice entre pasos, en vivo y en HTML; otro subagente no lo guarda) y `pa-subagentes.spec.ts`. `pnpm test` (2466; dos de Git fallaron por tiempo con todo a la vez y pasan solas), `pnpm typecheck` y `pnpm lint` limpios.
- La versión no sube: no cierra un frente.

### T-296 — Citar una pregunta de la Bandeja en la conversación (2026-12-21, avance solo)
- **De dónde:** tu R-216: querías hablar de Q-53 con la IA antes de avanzar, y la Bandeja no tenía cómo.
- **Criterios:** 1) en la Bandeja de un proyecto, cada pregunta tiene «Citar» en su cabecera; 2) al tocarlo, la pregunta queda citada arriba del campo de la conversación del proyecto («Pregunta» y su título), sin enviarse; 3) citarla otra vez no la repite y otra pregunta se suma; 4) al enviar, sale con lo escrito, se ve en el hilo como una ficha corta y el campo queda sin citas; 5) una respondida sin procesar también se cita; 6) se entiende qué hace el botón *(tu ojo)*.
- **Hecho:** `compartido/citas.ts` › `citaPregunta` (clave `pregunta:Q-n`, tipo «Pregunta», el título; a una respondida le suma dónde está su respuesta) y el botón en la cabecera de `Pendiente.tsx`, a la derecha (al lado del frente si lo tiene).
- **Lo comprobó otra IA** (`evidencia/T-296.md`): 5 de 6; el 6 en Q-534.
- **Pruebas:** `core-citas.test.ts` y de punta a punta `i3-pendientes.spec.ts`, con `test-results/t296-citar-pregunta.png`. `pnpm typecheck` y `pnpm lint` limpios; `pnpm test` (2533) con fallas por tiempo con todo a la vez, que pasan solas.
- La versión no sube: no cierra un frente.

### E-84 — Lo plegado del final, solo en su frente (2026-12-28)
- **De dónde:** tu R-243: con un frente elegido en la Bandeja, «En pausa» mostraba también las de los otros.
- **Criterios** (escritos antes de la comprobación): 1) con un frente elegido, «En pausa» muestra solo las de ese frente, con su número; 2) en un frente sin preguntas en pausa, o en el Núcleo si no tiene, el grupo no aparece; 3) en «Todos» salen todas, con el total; 4) «Para probar con el uso» se comporta igual en los tres casos.
- **Hecho:** el filtro (`filtros.ts` › `delFiltro`) se aplica antes de armar los grupos, así vale para todos; antes, los dos plegados lo salteaban.
- **Lo comprobó otra IA** (`evidencia/E-84.md`): 4 de 4.
- **Pruebas:** `or2-bandeja.spec.ts` › R-243, que falla sin el arreglo (en el Núcleo salían los dos grupos); con él pasan esa y las de `i3-pendientes.spec.ts` (25).
- La versión no sube: no cierra un frente.

### E-85 — Un frente solo con preguntas en pausa también se filtra (2026-12-28)
- **De dónde:** lo que faltó de tu R-243 (T-390), que encontró el evaluador de E-84.
- **Criterios** (escritos antes de la comprobación): 1) En un proyecto con un frente con preguntas abiertas, otro solo con preguntas en pausa y otro solo con preguntas para probar con el uso, los tres tienen su filtro, y elegir cada uno muestra solo lo suyo. 2) El filtro de un frente que no espera ninguna respuesta va sin número: no parece un pendiente. «Todos» y los demás cuentan solo lo que espera respuesta. 3) En un proyecto con preguntas abiertas en un solo frente y en pausa en otro, aparecen los filtros y se puede elegir cada uno. 4) Con un frente elegido que se queda sin preguntas abiertas pero con alguna en pausa, el filtro se queda en ese frente, no vuelve a «Todos».
- **Hecho:** `filtros.ts` › `filtrosPorFrente` arma los filtros con todas las preguntas y cuenta solo las que esperan respuesta; sin ninguna, el botón va sin número (también el de un frente con todo respondido, que antes decía 0).
- **Lo comprobó otra IA** (`evidencia/E-85.md`): 4 de 4. Vio que los botones sin número quedaban 1,8 px más abajo: corregido después en `piezas.css` (PZ-6), con su medida en la prueba.
- **Pruebas:** `or2-bandeja.test.ts` y `or2-bandeja.spec.ts` › T-390; las primeras fallan sin el arreglo. `pnpm typecheck` limpio; `pnpm test`: 3175 bien y una falla ajena, `t220-voseo`, por «Pedí» en dos maquetas de la Biblioteca (E-82).
- La versión no sube: no cierra un frente.

## Calidad (paso 8, 2026-12-14)
- **Pruebas:** `pnpm test` con 2376 pruebas, todas bien (siete que fallaron por tiempo con el armado corriendo a la vez pasaron solas); `pnpm typecheck` y `pnpm lint` limpios; de punta a punta, `t262-comprobado.spec.ts` con lo nuevo de R-208 y R-209.
- **Lo probado por el usuario:** Q-494 (lo comprobado en la Bandeja), Q-496 (en el celular) y Q-507 (lo que se aprueba); lo demás, por el evaluador (Q-476, Q-481, Q-482).
- **Encontrado en la calidad:** en la galería de lo comprobado las capturas oscuras se mezclaban con el fondo negro (R-208: ahora cada una tiene su borde) y la captura ampliada no se cerraba al tocar el vacío alrededor de una captura angosta (R-209: ahora cualquier clic fuera de la imagen la cierra, también en la Tienda y en las maquetas citadas).

## Preguntas abiertas
- **Q-610 — Reiniciar Iridium para poder cerrar el encargo E-183**
  Tipo: tarea · frena · Frente: Preguntas
  Contexto: PR-I10 (cada cosa junto a su casilla) está terminada y probada, pero Iridium no contesta cuando pido la carpeta ni cuando cierro el encargo, y por eso no llega al proyecto. No encontré la causa; reiniciar es lo primero para probar. El trabajo está guardado en git en la copia y no se pierde.
  - [ ] Cuando no haya pruebas corriendo, cierra Iridium y vuelve a abrirlo: el encargo E-183 sigue en Frentes › Ahora
  - [ ] Escríbele «sigue» a la conversación del encargo E-183: el encargo se cierra y PR-I10 queda en el proyecto

## Próximo paso
Construir PR-I11 (T-401: sonido y video en la tarjeta y en grande) o PR-I13 (la página aislada de una pieza), que no dependen una de la otra; PR-I10 está hecha; si E-183 sigue abierto, primero cerrarlo con `encargo_cerrar` (Q-610). Lo que salga del uso va a `trabajo.md` con `Frente: Preguntas`.
**Leer antes:** este archivo; `definicion-piezas.md`; `diseno-tecnico-piezas.md`; `src/main/core/muestra.ts` y `src/main/app/lo-que-se-muestra.ts` (qué se muestra y dónde: una clase nueva de cosa se suma en `cosaDe`), `src/renderer/secciones/pendientes/Junto.tsx` y `movil/src/pantallas/Lugar.tsx` (cómo se muestra).
