# Estado del módulo: Enlaces

**Tipo:** sección (los enlaces que juntás, para todos los proyectos)
**Última actualización:** 2026-12-30
**Nivel de protección:** hereda P2 (lo copiado se lee solo con la sección en pantalla, D-365; lo de afuera es dato, no instrucciones)
**Toca:** `src/main/core/enlaces.ts` · `src/main/core/enlaces-mudanza.ts` · `src/main/app/enlaces.ts` · `src/main/app/enlaces-de-ideas.ts` · `src/main/infra/portapapeles.ts` · `src/compartido/enlaces.ts` · `src/renderer/secciones/enlaces/` · `src/renderer/secciones/proyecto/ParaRevisar.tsx` · `src/renderer/estilos/enlaces.css` · `tests/enlaces.test.ts` · `tests/e2e/en1-enlaces.spec.ts` · `tests/e2e/en2-enlaces.spec.ts` · `tests/e2e/en3-ideas.spec.ts` · `tests/e2e/en4-etiquetas.spec.ts` · `tests/e2e/en5-titulos.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-536 A, D-376) | `propuesta.md` |
| 2. Definición | hecho (Q-537 A, D-377) | `definicion.md` |
| 3. Investigación | descartado (lo que había que averiguar, dónde se guarda, los proyectos y las etiquetas, se resolvió en el diseño técnico) | — |
| 4. UX | hecho (Q-539 A, D-382) | `ux.md` |
| 5. Diseño técnico | hecho (D-379, D-380) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (no suma piezas nuevas, solo el ícono de la cadena, que va con EN-I1) | — |
| 7. Construcción | hecho (EN-I1 probada en Q-542; EN-I2 y EN-I3 comprobadas por el evaluador; el plugin viejo, borrado) | este archivo |
| 8. Calidad | hecho (2026-12-22, `evidencia/EN-calidad.md`) | este archivo |
| 9. Lanzamiento | hecho (2026-12-22: va con la versión 1.17.0 de Iridium, que se pone al día sola) | este archivo |

## En qué estamos ahora
**2026-12-30, los enlaces muestran su nombre** (T-313): al abrir Enlaces, los que solo mostraban su dirección se completan solos con el título del sitio, de a pocos y una sola vez, sin que la lista se mueva bajo el mouse. El que no lo da queda como estaba; sin internet, se prueba la próxima vez que entres. El evaluador comprobó 8 de 9; lo que faltaba (la red colgada), arreglado después con su prueba automática (`evidencia/T-313.md`). No queda nada por hacer en el frente.
**2026-12-27, borrar desde Ideas** (T-381, R-240): el clic derecho de un enlace en «Para revisar» termina en **Borrar del todo…**, también en las Ideas del inicio, con el mismo cuadro que en Enlaces. Si el enlace está en varios proyectos, el cuadro avisa que se borra para todos. Comprobado por el evaluador, 8 de 8 (`evidencia/E-56.md`). No queda nada por hacer en el frente.
**2026-12-23, EN-I4: los por ver en la tarjeta y ordenar las etiquetas** (T-317): la tarjeta de cada proyecto dice «3 enlaces por ver» y un clic los abre en Enlaces. Al lado del selector de etiquetas, un lápiz abre **Ordenar las etiquetas**, para renombrar una o juntar dos en todos los enlaces; la IA no trae de vuelta la vieja. Comprobada por el evaluador (`evidencia/EN-I4.md`). No queda nada por hacer en el frente.
**2026-12-22, el frente cerrado** (T-297, 1.17.0): el repaso de calidad encontró y arregló varias cosas chicas: escribirle una nota a uno descartado lo pasaba a «hoy» en el historial, un filtro podía dejar la lista vacía sin que se viera por qué, y un repetido no aparecía si había algo buscado. También llegaron dos partes de la UX que faltaban: tocar otro enlace dentro de un resumen y **Resumir de nuevo**. Quedan para después los enlaces por ver en la tarjeta y renombrar etiquetas (T-317).
**2026-12-22, el plugin viejo, borrado** (T-297): antes comparé los 184 enlaces del plugin con los de la sección: están todos, con sus resúmenes. Se fueron el plugin, sus datos y su herramienta; quedó una copia en `Documentos\Respaldos de Iridium`. La construcción está terminada; sigue la calidad, sola.
**2026-12-22, EN-I3: Ideas y Enlaces, un solo lugar** (T-297): lo que pegas en Ideas va a Enlaces con su proyecto, y «Para revisar» muestra los que tienes por ver: abrirlos o el tilde los marca vistos, y **Revisar con la IA** deja citado el pedido. Uno que ya estaba no se repite, y uno del historial avisa. Los que ya había en Ideas pasan solos al abrir la versión nueva; en cada proyecto quedan cerrados con «pasó a Enlaces», sin borrar nada. Otra IA comprobó las 12 cosas (`evidencia/EN-I3.md`).
**2026-12-22, EN-I2: la IA ve los enlaces** (T-297): **Resumir los nuevos** deja citado el pedido en el chat de al lado y la IA escribe cada ficha, sin pisar lo tuyo; la IA de cada proyecto ve solo los suyos y marca los que usó, con a dónde fue. Comprobada por el evaluador, 9 de 10; lo que faltaba, arreglado después con su prueba automática (`evidencia/EN-I2.md`). Tu prueba de EN-I1 (Q-542), toda bien. Sigue EN-I3 (lo pegado en Ideas va a Enlaces), sola.
**2026-12-22, EN-I1: la sección** (T-297, D-382): Enlaces está en el inicio con Ctrl+6. Con la sección a la vista lo que copiás se anota (con su sonido y el título del sitio); uno que ya estaba se resalta con «Ya estaba»; uno del historial avisa con su porqué y Volver a mirarlo. Cada enlace se abre con su ficha (tipo, temas, proyectos, nota), sus estados y el historial por mes. La primera vez llegan los enlaces del plugin con su aviso y sus etiquetas ordenadas en tipos y temas. Todo en `enlaces.json` de la carpeta Ideas. Otra IA lo comprobó: 14 de 16 (`evidencia/EN-I1.md`); lo tuyo, en Q-542. Sigue EN-I2 (la IA ve los enlaces y Resumir los nuevos), sola.
**2026-12-22, la UX aprobada (Q-539 A, D-382):** Enlaces va al final de la barra del inicio con Ctrl+6, como en las maquetas. Empieza la construcción, sola, en tres iteraciones: primero la sección con su guardado y la mudanza del plugin (EN-I1).
**2026-12-22, el diseño técnico (D-379, D-380):** los enlaces van en un solo archivo, `enlaces.json`, en la carpeta Ideas (fuera de todo repo y con tu respaldo de la carpeta Iridium); lo escribe solo Iridium, y la IA, por tres herramientas del conector, sin pisar lo que pusiste vos. La IA de un proyecto ve solo los suyos. La mudanza trae los 184 del plugin (64 con proyecto) y los `Idea: enlace` de Ideas, que no se borran: pasan a hecho con «pasó a Enlaces». Las 71 etiquetas quedan en 9 tipos y 31 temas. La construcción, en tres iteraciones, espera tu visto bueno a la UX (Q-539).
**2026-12-21, la UX escrita (espera Q-539):** `ux.md` con nueve historias, los flujos (copiar, del por ver al historial, resumir, la mudanza, los errores) y cinco maquetas en `diseno/pantallas/` (`enlaces*.html` e `ideas-proyecto-enlaces.html`). Enlaces va al final de la barra del inicio con Ctrl+6; un campo busca o anota; cada enlace se abre en su lugar con su ficha. No suma piezas nuevas, solo el ícono de la cadena. Sigue el diseño técnico, que va solo; la construcción espera tu visto bueno en Q-539.
**2026-12-21, la definición aprobada (Q-537 A, D-377):** un enlace vive en un solo lugar: lo que pegás en Ideas de un proyecto va a Enlaces, asignado a ese proyecto, y «Para revisar» de Ideas muestra los enlaces por ver de ese proyecto; los que ya hay se mudan. Sigue la UX con su maqueta, que va sola.
**2026-12-21, la definición escrita (espera Q-537):** elegiste la sección propia (Q-536 A, D-376). La definición dice qué tiene cada enlace (resumen, tipo y temas, varios proyectos, nota), sus cinco estados con el historial, cómo se reconoce uno que vuelve, la herramienta del conector para la IA de cada proyecto y la mudanza de los 184 enlaces del plugin. En Q-537 la aprobás y elegís si lo que pegás en Ideas también va a Enlaces.
**2026-12-21, abierto con tu idea (T-297):** lo que hace el plugin «Enlaces» pasaría a ser una sección de Iridium para todos los proyectos, con una ficha más precisa por enlace, un historial de lo descartado y lo absorbido, y una herramienta del conector para que la IA de cada proyecto lea los suyos. La propuesta está escrita (`propuesta.md`); elegís el camino en Q-536.

## Ruta
- [x] Escribir la propuesta: qué cambia respecto del plugin, cómo encaja con Ideas y la Biblioteca, y las alternativas (T-297)
- [x] Elegir si va como sección propia, como herramienta sobre el plugin o dentro de Ideas (T-297, Q-536 A, D-376)
- [x] Definir la sección: los estados de un enlace, las etiquetas, qué ve la IA de cada proyecto y la mudanza (T-297, `definicion.md`)
- [x] Aprobar la definición y elegir si lo pegado en Ideas va a Enlaces (T-297, Q-537 A, D-377)
- [x] La UX y la maqueta de la sección: la lista, la ficha, el historial y el aviso de uno que vuelve, y «Para revisar» de Ideas con los enlaces del proyecto (T-297, D-377)
- [x] El diseño técnico: dónde se guarda, la herramienta del conector y la mudanza del plugin y de los enlaces de Ideas (T-297, D-379, D-380)
- [x] Aprobar la UX y sus maquetas (T-297, Q-539 A, D-382)
- [x] La sección: guardar, anotar lo copiado, la ficha, los estados, el historial y la mudanza del plugin (EN-I1, T-297)
  - [x] Probar la sección con tus enlaces de verdad (EN-I1, Q-542)
- [x] Que la IA de cada proyecto vea sus enlaces y Resumir los nuevos (EN-I2, T-297)
- [x] Lo pegado en Ideas va a Enlaces, con «Para revisar» y la mudanza de los enlaces de Ideas (EN-I3, T-297)
- [x] Apagar y borrar el plugin viejo y sus datos, con la mudanza ya probada (T-297, Q-542)
- [x] El repaso de calidad de la sección y el cierre del frente: las historias con su prueba, los errores, el teclado y con muchos enlaces (T-297)
- [x] Cuántos enlaces por ver tiene cada proyecto en su tarjeta, y renombrar o juntar etiquetas (EN-I4, T-317)
- [x] Borrar un enlace con el clic derecho en «Para revisar» de Ideas (T-381, R-240)
- [x] Que los enlaces muestren su nombre y no su dirección (T-313)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `modulos/ideas/ux.md` › ID-4 y W-10 | «Para revisar» muestra los enlaces por ver de Enlaces y un enlace ya no pasa a Hechas (`ux.md` › EN-8, EN-W3) | D-377 | sí (2026-12-22, EN-I3) |
| `04-ux.md` › Principios de interacción | Ctrl+6 abre Enlaces | D-382 | sí (2026-12-22, EN-I1; también › Vista general) |
| `05-arquitectura.md` › Modelo de datos, › La carpeta Iridium, › Integraciones y › Seguridad | La entidad Enlace en `Ideas\enlaces.json` y el conector que también escribe ahí (`diseno-tecnico.md` › Cambios requeridos en el núcleo) | D-379 | sí (2026-12-22, EN-I1 y EN-I2) |
| `modulos/ideas/diseno-tecnico.md` › Cómo escribe Iridium | Pegar un enlace ya no crea un `T-n`; los `Idea: enlace` pasan a hecho con «pasó a Enlaces» | D-380 | sí (2026-12-22, EN-I3) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| EN-I1 | La sección con su guardado, la captura, la ficha, los estados, el historial y la mudanza del plugin | hecho (probada en Q-542) |
| EN-I2 | Las herramientas del conector, Resumir los nuevos y los cambios del framework | hecho (`evidencia/EN-I2.md`) |
| EN-I3 | Ideas a Enlaces: pegar, «Para revisar», Revisar con la IA y la mudanza de los `Idea: enlace` | hecho (`evidencia/EN-I3.md`) |
| EN-I4 | Los enlaces por ver en la tarjeta del proyecto, y renombrar o juntar etiquetas | hecho (`evidencia/EN-I4.md`) |

## Log de iteraciones
- 2026-12-22 — **EN-I1: la sección** (T-297, D-379, D-382). Criterios de aceptación (escritos al terminar de construir y antes de la comprobación: otra vez no antes de construir):
  1. Con Ctrl+6 se abre Enlaces, al final de la barra del inicio, con el chat general a la derecha.
  2. La primera vez, con el plugin «Enlaces» en un proyecto, arriba de la lista dice «Llegaron N enlaces del plugin…» con **Ver los cambios de etiquetas** (cada etiqueta vieja → la nueva) y **Entendido**; Entendido lo cierra y no vuelve a salir.
  3. Los enlaces mudados conservan su resumen, su tipo y sus temas sacados de las etiquetas, y el proyecto emparejado («Beta · El tablero»); el que estaba visto queda en Vistos.
  4. Con la sección a la vista y Anotando prendido, copiar un texto con una dirección la anota primera en Por ver, con su sonido, y en unos segundos muestra el título del sitio; lo que ya estaba copiado al abrir la sección no se anota.
  5. Copiar una dirección que ya está (con `http`, `www.`, la barra o `?utm_` distintos) no anota otra: suena el «toc», su fila se resalta con «Ya estaba» y se abre su ficha.
  6. La ficha muestra el resumen (o «Todavía no tiene resumen»), la dirección, el tipo, los temas, los proyectos, la nota y las fechas; cambiar el tipo, sumar y sacar temas y proyectos y escribir la nota se guarda solo y sigue igual al salir y volver a la sección.
  7. **En uso** lo pasa a En uso (otra vez, lo vuelve a visto); **Absorbido…** y **Descartar…** abren una línea que pide a dónde fue o por qué; al confirmar pasa al Historial, que lo muestra por mes con «Descartado: <porqué>» o «Absorbido en …».
  8. Copiar una dirección del historial muestra «Ya lo tuviste: …, descartado <fecha>: «<porqué>»» con **Volver a mirarlo** (lo pasa a Por ver) y **Dejarlo así**.
  9. **Abrir el siguiente** abre en el navegador el más viejo de Por ver (con los filtros de ahora) y lo marca visto; sin ninguno por ver, está apagado.
  10. Los filtros Por ver, Vistos, En uso, Todos e Historial muestran su cuenta; el campo busca en el título, el resumen, la nota y la dirección; los selectores de proyecto (con Sin proyecto) y de etiqueta filtran; con texto buscado y resultados en el historial, dice «Hay N más en el historial · Ver».
  11. Con Anotando apagado dice «En pausa: lo que copies no se anota» y no anota; en otra sección tampoco se anota lo copiado.
  12. Pegar una dirección en el campo de arriba la anota; **Borrar del todo…** pide confirmación en el cuadro del centro y lo saca.
  13. Sin enlaces, la sección dice «Todavía no hay enlaces…», con el campo y sin filtros, y Abrir el siguiente apagado.
  14. Todo queda en `enlaces.json` de la carpeta Ideas; un `enlaces.json` dañado no se pisa: queda aparte y la sección lo dice en un recuadro.
  15. *(tu ojo)* Se entiende cómo se usa sin explicación.
  16. *(tu mundo)* La mudanza con tus enlaces de verdad del plugin, en tu Iridium.

  Lo hecho: `compartido/enlaces.ts` (el enlace, la clave de una dirección, los filtros, la búsqueda y cómo se dice cada cosa), `core/enlaces.ts` (leer con tolerancia, anotar sin repetir, los estados con su historia, lo que toca el usuario, emparejar proyectos renombrados y juntar dos copias), `core/enlaces-mudanza.ts` (el plugin a Enlaces con la tabla de etiquetas y juntando repetidos), `app/enlaces.ts` (el único que escribe `Ideas\enlaces.json`: guarda un momento después del último cambio y antes de cerrar, se entera si otro cambió el archivo, aparta uno dañado y muda el plugin la primera vez que se lee). Lo copiado lo lee `infra/portapapeles.ts` solo cuando la sección lo pide (cada segundo, a la vista y sin pausa); la misma lectura usan los plugins. La sección, `secciones/enlaces/`, al final de la barra del inicio con Ctrl+6 y el chat general al lado. «Resumir los nuevos» y el ícono de la tarjeta quedan para EN-I2. La mudanza corre al abrir la sección por primera vez (no al arrancar): da lo mismo para el usuario y no suma nada al arranque. El evaluador encontró «Anotado el hoy», un título de aviso que no decía lo que pasó con un archivo dañado, temas sin enlaces en el selector y una prueba vieja que contaba los botones de la barra: arreglados. Pruebas: `tests/enlaces.test.ts` (25), `tests/e2e/en1-enlaces.spec.ts`; `pnpm test`, `pnpm typecheck` y `pnpm lint` (sin errores nuevos). Informe: `evidencia/EN-I1.md`.

- 2026-12-22 — **EN-I2: la IA ve los enlaces y Resumir los nuevos** (T-297, D-379). Criterios de aceptación (escritos antes de construir):
  1. Con enlaces sin resumen, la cabecera de Enlaces muestra **Resumir los nuevos** con cuántos son; sin ninguno, el botón no está. Los que la IA no pudo leer y los del historial no cuentan.
  2. Tocarlo deja el pedido citado arriba del campo de la conversación de al lado, sin mandarlo.
  3. La IA del inicio pide los que faltan y escribe cada ficha: el resumen, el tipo, los temas y, si no tiene proyecto, el que propone; la sección abierta se completa sola, sin recargar, y la cuenta del botón baja.
  4. Lo que tocó el usuario (tipo, temas, resumen) no cambia aunque la IA mande otra cosa; un proyecto propuesto que el usuario sacó no vuelve, y otro distinto sí se pone.
  5. Uno que la IA no pudo leer muestra «No se pudo leer: <por qué>» en el lugar del resumen, con la nota del usuario intacta.
  6. La IA de un proyecto ve solo los enlaces de ese proyecto, sin los nombres de los otros a los que están asignados; con uno de otro proyecto, le dice que no hay.
  7. La IA de un proyecto marca uno en uso o absorbido con a dónde fue: la ficha lo muestra con su fecha. No puede descartar ni sacar uno del historial.
  8. En la conversación, los pasos se leen en palabras («Miró los enlaces», «Resumió github.com/…», «Pasó a en uso github.com/…»), no con el nombre de la herramienta.
  9. En una copia en paralelo de un proyecto, la IA ve los enlaces de ese proyecto.
  10. Con la IA de verdad: el pedido de Resumir deja las fichas escritas.

  Lo hecho: las reglas de lo que pide la IA en `core/enlaces.ts` (buscar con el alcance de la conversación, la ficha sin pisar lo del usuario, dónde se usa uno), `Enlaces.paraIa` en `app/enlaces.ts`, las tres herramientas en `core/mcp-iridium.ts` y el alcance en `ipc/puente.ts` (Ideas ve todos; un proyecto o su copia, los suyos). «En uso» guarda su fecha en la historia. La instrucción del chat del inicio y el framework (SKILL.md › La biblioteca) dicen cuándo mirarlos. Que `Idea: enlace` es de antes se dice en EN-I3, cuando sea cierto. El evaluador encontró que la lista no se ponía al día con el cursor en el chat, que un proyecto sacado podía volver después de otra propuesta, que «Pasó … a en uso» se cortaba y que se perdía dónde se usa uno que ya estaba en uso: arreglados. En la segunda vuelta quedó uno: marcar sin dirección se leía como hecho; ahora dice «Intentó marcar» (con prueba automática, sin otra pasada). Pruebas: `tests/enlaces.test.ts`, `tests/e2e/en2-enlaces.spec.ts` y, con Haiku, `tools/probar-conector.ts --resumir`.

- 2026-12-22 — **EN-I3: lo pegado en Ideas va a Enlaces** (T-297, D-377, D-380). Criterios de aceptación (escritos antes de construir):
  1. En Ideas de un proyecto, pegar una dirección y Enter la anota en Enlaces con ese proyecto, aparece primera en «Para revisar» y no se crea ningún `T-n` en su `trabajo.md`; lo escrito además de la dirección queda como su nota.
  2. «Para revisar» muestra los enlaces por ver de ese proyecto (no los de otros), lo más nuevo arriba, con el tipo y el comienzo del resumen, o la nota si no tiene resumen; el título del grupo lleva «Los N de <proyecto> en Enlaces», que abre Enlaces filtrada por ese proyecto.
  3. Pegar uno que ya estaba en Enlaces no lo repite: le suma el proyecto y se ve en «Para revisar» con «Ya estaba»; uno ya visto vuelve a por ver; uno del historial avisa «Ya lo tuviste: …» con **Volver a mirarlo** y **Dejarlo así**.
  4. El tilde (**Ya lo vi**) lo marca visto: la cuenta baja, la fila sigue a la vista hasta salir de Ideas y al volver ya no está; tocarlo otra vez lo deshace. No aparece en Hechas.
  5. Un clic en la fila abre el enlace en el navegador y, como en Enlaces, lo marca visto.
  6. **Revisar con la IA** (el botón de enviar de la fila o el clic derecho) cita el pedido en la conversación de al lado, sin mandarlo; cuando la IA lo marca absorbido con las ideas que anotó, sale solo de «Para revisar» y en el Historial de Enlaces dice en qué quedó.
  7. Sin enlaces por ver, el grupo no se muestra; el filtro «Para revisar» dice «No hay enlaces por ver.» y, si el proyecto tiene otros, lleva a ellos.
  8. En Ideas del inicio, «Para revisar» muestra los que no tienen proyecto; pegar uno lo anota sin proyecto, o en el elegido en el selector de al lado (con «Anotado en Alfa · Ver»).
  9. Los `Idea: enlace` que ya había en un proyecto y en las ideas sueltas pasan solos a Enlaces: los nuevos y aprobados, por ver; los hechos, vistos; los rechazados, descartados con su motivo; con su título, su nota y su proyecto.
  10. En `trabajo.md`, los que estaban abiertos quedan `hecho` con «Hecho el AAAA-MM-DD: pasó a Enlaces.»; no se borra ninguno y lo demás del archivo no cambia. Abrir Iridium otra vez no duplica nada.
  11. La primera vez, Enlaces avisa cuántos llegaron de Ideas; **Entendido** lo cierra y no vuelve.
  12. Desde el celular, un enlace anotado en un proyecto va a Enlaces y se ve en sus ideas como «para revisar».

  Lo hecho: `app/enlaces.ts` lee y muda (`deIdeas`, `anotarDeIdeas`), `core/enlaces-mudanza.ts` › `mudarIdeas` tiene las reglas y `app/enlaces-de-ideas.ts` lee los `T-n` y los cierra, siempre después de guardar en Enlaces: si algo falla en el medio, se cierran la próxima vez sin repetirse. Corre al abrir Enlaces (todos los proyectos) y al abrir Ideas (el suyo). En la pantalla, `ParaRevisar.tsx`; el aviso «Ya lo tuviste» es el mismo de Enlaces (`AvisoVuelve.tsx`). Se van de Ideas la miniatura (T-215) y Editar un enlace (T-219): los reemplaza la ficha, en el clic derecho › **Ver su ficha en Enlaces**. El framework (SKILL.md › El trabajo) y la guía de la carpeta Ideas dicen que `Idea: enlace` es de antes. Las pruebas encontraron que uno visto seguía en la lista al volver a Ideas; el evaluador, que con texto en el mismo renglón de la dirección quedaba como idea: arreglados (empezar con la dirección es un enlace y lo que sigue, su nota; una frase que la nombra sigue siendo una idea). Uno rechazado antes de la mudanza dice «descartado» con el día de la mudanza: `trabajo.md` no guarda cuándo se rechazó. Pruebas: `tests/enlaces.test.ts`, `tests/id1-ideas.test.ts` y `tests/e2e/en3-ideas.spec.ts`.

- 2026-12-22 — **El plugin viejo, borrado** (T-297). Comparados por su dirección el archivo del plugin y `enlaces.json`: 184 de 184 están (dos eran el mismo enlace, por eso la mudanza contó 183) y ningún resumen se perdió. Respaldo de la lista y los resúmenes en `Documentos\Respaldos de Iridium\plugin-enlaces-2026-12-22-antes-de-borrarlo`. Borrados `.iridium/plugins/enlaces/`, lo guardado en `plugins-datos`, `tools/enlaces.mjs` y `tests/plugin-enlaces.test.ts`; los respaldos diarios de `respaldos-plugins` quedan. La mudanza sigue en el código, por si otra copia todavía tiene el plugin. Los permisos `portapapeles` y `navegador` siguen para cualquier plugin: su prueba con la app abierta usa ahora uno de muestra (`tests/e2e/t283-portapapeles.spec.ts`). Pasan esa, las de Enlaces y las de la vista propia (9 de 9), `pnpm typecheck` y `pnpm lint` (sin errores). En `pnpm test` con todo junto fallaron siete archivos la primera vez y seis la segunda, ninguno de Enlaces ni de plugins; esos seis pasan solos (`q290`, con más tiempo que sus 20 s).

- 2026-12-23 — **EN-I4: los por ver en la tarjeta y ordenar las etiquetas** (T-317). Criterios de aceptación (escritos antes de construir):
  1. La tarjeta de un proyecto con enlaces por ver dice al pie «3 enlaces por ver» («1 enlace por ver» con uno). Los vistos, en uso y del historial no cuentan; sin ninguno por ver, o archivado, no dice nada.
  2. Tocar esa línea abre Enlaces en Por ver, filtrada por ese proyecto y sin otra búsqueda; tocar el resto de la tarjeta abre el proyecto, como siempre.
  3. Con el teclado se llega igual: el menú de la tarjeta tiene **Ver los 3 enlaces por ver**.
  4. Al marcar uno visto en Enlaces y volver a Proyectos, la cuenta bajó.
  5. En Enlaces, al lado del selector de etiquetas, un botón abre **Ordenar las etiquetas**: los tipos y los temas, cada uno con cuántos enlaces tiene (también los del historial).
  6. **Renombrar** una etiqueta la cambia en todos sus enlaces y en el selector; si estaba elegida como filtro, el filtro sigue en ella con el nombre nuevo.
  7. Escribir el nombre de otra que ya existe (sin mirar mayúsculas ni tildes) o elegirla en **Juntar con…** avisa antes cuántos enlaces pasan y que no se puede deshacer; al confirmar, la vieja desaparece y ningún enlace queda con la misma dos veces.
  8. Vacío o con el mismo nombre, no se puede confirmar. Esc cancela lo que se escribe sin cerrar la ventana; otro Esc la cierra, y el foco vuelve al botón.
  9. Lo cambiado sigue así al cerrar y volver a abrir Iridium.
  10. Si después la IA propone una etiqueta que ya se renombró o se juntó, queda la nueva: la vieja no vuelve sola. Si la escribe el usuario, sí.
  11. Con cuarenta etiquetas y nombres largos, la ventana entra también angosta y su lista se desplaza.

  Lo hecho: `core/enlaces.ts` › `renombrarEtiqueta` cambia todos los enlaces y guarda la de antes en `vocabulario.antes`, que miran la ficha de la IA y `juntar` (otra PC). `app/enlaces.ts` › `porVer` solo lee: la mudanza se separó de la lectura, para que la grilla no la corra al arrancar; y si la carpeta Ideas todavía no estaba, se vuelve a buscar. En la pantalla, `OrdenarEtiquetas.tsx` y el pie y el menú de la tarjeta. El evaluador encontró que en la última fila de una lista larga el aviso de juntar quedaba tapado: ahora la lista se corre sola, con su prueba. Pruebas: `tests/enlaces.test.ts` y `tests/e2e/en4-etiquetas.spec.ts`; pasan también las de Enlaces, Ideas, las tarjetas y el framework con la app abierta. En `pnpm test` con todo junto fallaron por tiempo tres de las actualizaciones (`q290`, `t128`, `t132`); con la PC libre pasan.

- 2026-12-27 — **T-381: borrar un enlace desde «Para revisar» de Ideas** (R-240, E-56). Criterios de aceptación (escritos antes de la comprobación):
  1. En Ideas de un proyecto, el clic derecho sobre un enlace de «Para revisar» termina en **Borrar del todo…**, con el mismo aspecto que el Borrar del menú de una idea; las otras cuatro opciones siguen igual.
  2. Tocarlo abre «¿Borrar este enlace del todo?» con el foco en **No**; Tab no sale del cuadro.
  3. **No** y Esc lo cierran sin cambiar nada: el enlace sigue en la lista, en la cuenta y en Enlaces, y el foco vuelve a su fila.
  4. **Sí, borrar** lo saca en el momento de «Para revisar» (no queda a la vista como uno visto), baja la cuenta y tampoco está en Enlaces, en ningún filtro; el foco queda en el campo de arriba, también si era el último.
  5. Si está en más de un proyecto, el cuadro los nombra y dice que se borra para todos; al confirmar, sale también de las Ideas del otro. Con uno solo, no lo dice.
  6. En las Ideas del inicio, con un enlace sin proyecto, anda igual.
  7. En la sección Enlaces, **⋯ › Borrar del todo…** muestra el mismo cuadro, con el mismo aviso.
  8. Si borrar falla, el cuadro se cierra, el enlace sigue y un recuadro de error dice «No se pudo borrar el enlace».

  Lo hecho: el cuadro salió de `Enlaces.tsx` a `secciones/enlaces/CuadroBorrar.tsx` y lo usan los dos lugares; `ParaRevisar.tsx` suma la opción. El evaluador encontró, fuera de los criterios, que el recuadro de error mostraba un texto técnico en inglés y que en Enlaces no tenía **Entendido**: arreglados después, con su prueba. Si el archivo no se puede escribir, el enlace sale igual y el borrado se guarda cuando se pueda, como los demás cambios (EN-14). Prueba: `tests/e2e/en3-ideas.spec.ts`. Informe: `evidencia/E-56.md`.

- 2026-12-30 — **T-313: los enlaces muestran su nombre** (E-147). Criterios de aceptación (escritos antes de construir):
  1. Al abrir Enlaces con muchos enlaces sin título, sus filas pasan solas de la dirección al título del sitio, de a pocos: nunca más de tres sitios a la vez, ni dos pedidos juntos al mismo.
  2. Uno que falla, uno que tarda demasiado y uno que no tiene título quedan con su dirección, sin aviso, y no frenan a los demás.
  3. Al cerrar y volver a abrir Iridium y Enlaces, no se le pide nada otra vez a ningún sitio, tampoco a esos tres.
  4. Sin internet no se marca ninguno como pedido: al volver la conexión y abrir Enlaces de nuevo, se completan.
  5. El título que escribió el usuario no cambia, y si lo dejó vacío tampoco se pide.
  6. Si se cierra Iridium a la mitad, al volver sigue con los que faltaban, sin repetir los que ya estaban guardados.
  7. Mientras llegan los títulos, la lista no salta: con el mouse sobre una fila y la lista desplazada, esa fila sigue en su lugar; tampoco se mueve con una ficha abierta ni con algo buscado mientras el mouse está encima.
  8. Mientras llegan, la lista responde: abrir una ficha, buscar y cambiar de filtro andan sin trabas, también con cientos de enlaces.
  9. El estado, las etiquetas, el resumen y la nota de los enlaces no cambian.

  Lo hecho: cada enlace recuerda cuándo se le pidió el título (`tituloPedido`), y `app/enlaces.ts` › `completarTitulos` pide los que faltan (`diseno-tecnico.md` › Datos y › los pasos de la captura). Con algo buscado y el mouse sobre la lista, lo que llega espera a que el mouse salga; una ficha abierta no suma el renglón del título largo ni cambia el nombre de los enlaces que nombra su resumen hasta reabrirla. Al sitio que no contesta habiendo internet se le prueba una vez más, y nunca más. El evaluador encontró, en la primera vuelta, que volver a entrar antes de 5 segundos sin internet no pedía nada y que la ficha crecía con los nombrados: arreglados y vueltos a mirar. En la segunda, que con la red colgada (no contesta en vez de cortar) tres quedaban como pedidos o los pedidos viejos frenaban a los nuevos: arreglado después, con su prueba en `tests/enlaces.test.ts`, sin otra vuelta. Lo que no anduvo: mirar si Windows dice que hay red no alcanza (una red virtual la da por conectada), por eso se le pregunta a GitHub. Pruebas: `tests/enlaces.test.ts` › los títulos que faltan, `tests/e2e/en5-titulos.spec.ts`; informe, `evidencia/T-313.md`.

## Calidad (paso 8, 2026-12-22)
**Historias.** EN-1 a EN-9 ya tenían sus pruebas (`tests/enlaces.test.ts`, `tests/e2e/en1-enlaces.spec.ts`, `en2` y `en3`), sus informes (`evidencia/EN-I1.md` a `EN-I3.md`) y tu prueba (Q-542). Este repaso suma `tests/e2e/en-calidad.spec.ts` (6); otra IA lo comprobó: `evidencia/EN-calidad.md`. Faltaban dos cosas de `ux.md`, hechas ahora: el otro enlace guardado que nombra un resumen, como etiqueta que abre su ficha (EN-3), y **Resumir de nuevo** en «…» (EN-5).

**Casos raros.** Encontrado y arreglado:
- **La fecha del historial:** cambiar cualquier cosa de un descartado o absorbido lo movía a hoy. Ahora cuenta el día en que pasó al historial.
- **Un filtro que no se ve:** al sacar el último enlace de la etiqueta o el proyecto elegidos, la lista quedaba vacía con el selector en «Todas».
- **Un repetido con algo buscado** no se mostraba, ni uno pegado con un proyecto elegido.
- **No se pudo guardar:** el aviso esperaba a que salieras de la nota, y solo se volvía a intentar con otro cambio; ahora prueba solo cada 5 segundos.
- **Un cambio hecho mientras se escribía el archivo** podía no guardarse nunca. Encontrado leyendo; tiene su prueba.
- **Más de 16 temas** no se guardaban y no decía nada: ahora + Tema se apaga con el motivo.
- **Textos sin espacios y direcciones muy largas** ensanchaban la ficha, el aviso «Ya lo tuviste», «Nada con «…»» y el cuadro de borrar (los tres últimos, arreglados después de la segunda vuelta del evaluador, con su prueba).

**Accesibilidad.** Esc cierra la ficha también desde la nota y desde el selector, y el menú + Tema desde su campo; Esc en la línea de Descartar… solo la cancela, y con un menú abierto cierra solo el menú (en toda la app); el foco se ve también en Tipo; al cerrar, sacar una etiqueta, descartar o borrar, el foco va a un lugar útil; Tab no sale del cuadro de Borrar. Contraste: ningún texto por debajo de 4,5:1.

**Rendimiento.** Con mil enlaces de textos al máximo, la lista abre en alrededor de un segundo y medio, la ficha en un cuarto de segundo y buscar en una décima (con otras pruebas corriendo a la vez).

**Verificado (2026-12-22).** Las seis pruebas de la sección con la app abierta, los tipos y el estilo, bien. De las 2650 y pico pruebas de reglas y disco, una sola no pasó en la tanda grande, por tiempo (`d081-github`, publicar en GitHub); se la repitió sola.

## Próximo paso
Nada por hacer: lo que surja con el uso entra como un trabajo nuevo.
**Leer antes:** `definicion.md` › Could, si se quiere sumar algo.
