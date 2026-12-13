# Estado del módulo: Preguntas

**Tipo:** sección (la tarjeta de una pregunta en la Bandeja y en el celular, y cómo la escribe la IA; R-188)
**Última actualización:** 2026-12-13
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
| 7. Construcción | en curso (PR-I1 a PR-I5 hechas; PR-I4 probada en Q-494; esperan Q-476, Q-481, Q-482 y Q-496) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-09 con R-188 (D-323, T-235).** Una pregunta de decisión tiene que entenderse sin abrir nada. La propuesta (`propuesta.md`, maqueta `diseno/pantallas/pregunta-clara.html`) pone arriba «Qué se decide» (una línea `Decide:`), cada opción con lo que cambia debajo, y lo citado plegado en una línea por cita (la `D-n` ya no se despliega con sus campos). De paso se arregló la letra repetida de R-188 («A) A)»): `anotar_pregunta` la quita si la IA ya la escribió y el control la marca. Elegiste en Q-471 la forma A (D-325). **Construida el 2026-12-09 (PR-I1):** la Bandeja y el celular muestran «Qué se decide» arriba y lo que cambia en cada opción; lo citado va en una línea por cita con «Ver». El framework, `anotar_pregunta` y el control lo piden en las decisiones nuevas; las de antes siguen valiendo hasta que cada proyecto se pone al día con su novedad. Falta que lo pruebes (Q-476).

**2026-12-10, lo citado a la vista (Q-468 A, D-332; PR-I2, hecha):** sin formato nuevo, la pregunta muestra a la vista lo que ya cita: las maquetas de Diseño vivas y en chico (un clic las agranda, viva, con ← → y «Abrir en Diseño»), el diagrama o el dibujo en texto de una sección citada, y los sitios con su vista previa (bajada una vez, guardada en los datos de Iridium). El control marca una maqueta citada que no está. Falta que lo pruebes (Q-481) y el celular (T-250).

**2026-12-10, lo citado en el celular (T-250; PR-I3, hecha):** la pregunta en el celular muestra, debajo de «Mostrar detalles», las maquetas citadas por su nombre (la maqueta viva queda en la PC) y los sitios con la misma vista previa que guardó la PC; tocar un sitio lo abre en el navegador. Con esto T-222 quedó hecho y se cerró R-170. Va en la app 0.9.0, que trae también lo de PR-I1 (antes no había llegado al celular). Falta que lo pruebes (Q-482).

**2026-12-13, el evaluador aparte (Q-491, D-341, T-262; PR-I4, hecha):** antes de dejarte una prueba, otra IA que no hizo el trabajo recorre la app con los criterios y deja su informe con capturas en `docs/evidencia/`; la prueba lo cita en `Comprobado:` y la Bandeja lo muestra, con tus casillas solo en lo que necesita tu ojo o tu mundo. Esta misma iteración pasó por el evaluador (`evidencia/PR-I4.md`). Lo probaste en Q-494 (2026-12-13): se entiende qué está hecho y qué te toca, y las capturas alcanzan para confiar.

**2026-12-13, lo comprobado en el celular (T-262; PR-I5, hecha):** la pregunta en el celular dice quién lo comprobó, cuántos criterios andan y cuántos te quedan, cada criterio con ✓ o ✕, y tus casillas con «Lo que te toca a ti»; las capturas siguen en la PC. Lo comprobó otra IA (`evidencia/PR-I5.md`, 6 de 6). Va en la app del celular 0.11.0, armada y publicada. Falta que lo mires en tu celular (Q-496).

## Ruta
- [x] Escribir la propuesta: qué muestra la tarjeta para decidir sin abrir nada y cómo escribe la IA la pregunta, con maquetas (T-235)
- [x] Construir la pregunta que se entiende sola: el formato en el framework, el lector, el control, `anotar_pregunta`, la Bandeja y el celular, en un mismo cambio (T-235, PR-I1)
- [ ] Probarla en la Bandeja y en el celular (T-235, Q-476, chico)
- [x] Mostrar en la pregunta lo que cita: maquetas, diagramas y sitios, sin formato nuevo (T-222, D-332, PR-I2)
  - [ ] Probar lo citado a la vista en la Bandeja (Q-481, chico)
- [x] Lo citado a la vista en el celular: los sitios con su vista previa y las maquetas por su nombre (T-222, T-250, PR-I3)
  - [ ] Probar lo citado en el celular (Q-482, chico)
- [x] El evaluador aparte: otra IA comprueba con la app y capturas antes de dejarte una prueba (T-262, D-341, PR-I4)
  - [x] Probar lo comprobado en la Bandeja (Q-494)
- [x] Lo comprobado en el celular: quién lo comprobó y cuántos criterios andan (PR-I5)
  - [ ] Probar lo comprobado en el celular (T-262, Q-496, chico)
- [ ] Que una pregunta para aprobar muestre lo que se aprueba (T-161, grande, depende; espera que pruebes lo citado a la vista, Q-481 y Q-482)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PR-I1 | La pregunta que se entiende sola: «Qué se decide», lo que cambia en cada opción y lo citado en una línea (T-235, D-325) | en curso (hecha; espera Q-476) |
| PR-I2 | Lo citado a la vista: maquetas, diagramas, dibujos y sitios en la tarjeta, sin formato nuevo (T-222, D-332) | en curso (hecha; espera Q-481) |
| PR-I3 | Lo citado en el celular: las maquetas por su nombre y los sitios con su vista previa (T-250) | en curso (hecha; espera Q-482) |
| PR-I4 | El evaluador aparte: otra IA comprueba antes de la prueba y la Bandeja muestra su informe (T-262, D-341) | hecho (probada en Q-494, 2026-12-13) |
| PR-I5 | Lo comprobado en el celular: quién, cuántos andan y lo que te toca (T-262) | en curso (hecha; espera Q-496) |

## Log de iteraciones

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

## Próximo paso
Esperar las pruebas (Q-476, Q-481, Q-482 y Q-496, lo comprobado en el celular): con ellas, pasar T-235 y T-262 a `hecho` y cerrar PR-I1 a PR-I3 y PR-I5; después, T-161 (que una pregunta para aprobar muestre lo que se aprueba).
**Leer antes:** este archivo › Log de iteraciones y `trabajo.md` › T-161.

## Preguntas abiertas
- **Q-476 — Probá la pregunta que se entiende sola**
  Tipo: prueba · Frente: Preguntas
  Contexto: Entra con la próxima versión armada (`scripts.md` › Armar la última versión). Se ve en las decisiones nuevas que escriba la IA; las de antes siguen como estaban. Lo que se cambió, en `modulos/preguntas/estado.md` › Log de iteraciones.
  - [ ] En la Bandeja, una decisión nueva muestra «Qué se decide» debajo del título, sin abrir nada
  - [ ] Cada opción dice debajo, en gris, qué cambia si la elegís
  - [ ] En «Mostrar detalles», cada cita es una sola línea con «Ver», y «Ver» abre el documento
  - [ ] En el celular, la misma decisión muestra «Qué se decide» y lo que cambia en cada opción
- **Q-481 — Probá lo citado a la vista en la Bandeja**
  Tipo: prueba · Frente: Preguntas
  Contexto: Entra con la próxima versión armada (`scripts.md` › Armar la última versión). Se ve en las preguntas que citan una maqueta por su ruta, una sección con un diagrama o un dibujo, o un enlace entero; lo que se hizo, en `modulos/preguntas/estado.md` › PR-I2. Las capturas de la prueba automática están en `test-results/t222-lo-citado.png`, `t222-maqueta-grande.png` y `t222-sitio.png`.
  - [ ] Una pregunta que cita una maqueta la muestra viva y en chico, con su nombre debajo, sin abrir los detalles
  - [ ] Al tocarla se agranda sobre la Bandeja, se puede usar, y «Abrir en Diseño» la abre en Diseño
  - [ ] Un diagrama citado se ve dibujado, y «Ver entero» abre su sección
  - [ ] Un sitio citado se ve con su imagen, título y descripción, y al tocarlo se abre en el navegador
- **Q-496 — Probá lo comprobado en el celular**
  Tipo: prueba · Frente: Preguntas
  Contexto: Va en la app del celular 0.11.0, que ya está armada en la PC: el celular la ofrece solo la próxima vez que lo abras. Se ve en una prueba que cite lo que comprobó otra IA (por ejemplo, esta misma). Lo que se hizo, en `modulos/preguntas/estado.md` › PR-I5.
  Comprobado: `evidencia/PR-I5.md`
  - [ ] En el celular, se entiende de un vistazo quién lo comprobó, qué anda y qué te toca a ti
