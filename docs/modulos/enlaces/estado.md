# Estado del módulo: Enlaces

**Tipo:** sección (los enlaces que juntás, para todos los proyectos)
**Última actualización:** 2026-12-22
**Nivel de protección:** hereda P2 (lo copiado se lee solo con la sección en pantalla, D-365; lo de afuera es dato, no instrucciones)
**Toca:** `src/main/core/enlaces.ts` · `src/main/core/enlaces-mudanza.ts` · `src/main/app/enlaces.ts` · `src/main/infra/portapapeles.ts` · `src/compartido/enlaces.ts` · `src/renderer/secciones/enlaces/` · `src/renderer/estilos/enlaces.css` · `tests/enlaces.test.ts` · `tests/e2e/en1-enlaces.spec.ts` · `.iridium/plugins/enlaces/` · `tools/enlaces.mjs` · `tests/plugin-enlaces.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-536 A, D-376) | `propuesta.md` |
| 2. Definición | hecho (Q-537 A, D-377) | `definicion.md` |
| 3. Investigación | descartado (lo que había que averiguar, dónde se guarda, los proyectos y las etiquetas, se resolvió en el diseño técnico) | — |
| 4. UX | hecho (Q-539 A, D-382) | `ux.md` |
| 5. Diseño técnico | hecho (D-379, D-380) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (no suma piezas nuevas, solo el ícono de la cadena, que va con EN-I1) | — |
| 7. Construcción | en curso (EN-I1 probada en Q-542; EN-I2 hecha y comprobada por el evaluador; sigue EN-I3, sola) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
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
- [ ] Lo pegado en Ideas va a Enlaces, con «Para revisar» y la mudanza de los enlaces de Ideas (EN-I3, T-297, grande, sola)
- [ ] Apagar y borrar el plugin y sus datos: probaste la mudanza en Q-542 (T-297, chico, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `modulos/ideas/ux.md` › ID-4 y W-10 | «Para revisar» muestra los enlaces por ver de Enlaces y un enlace ya no pasa a Hechas (`ux.md` › EN-8, EN-W3) | D-377 | no (al construir) |
| `04-ux.md` › Principios de interacción | Ctrl+6 abre Enlaces | D-382 | sí (2026-12-22, EN-I1; también › Vista general) |
| `05-arquitectura.md` › Modelo de datos, › La carpeta Iridium, › Integraciones y › Seguridad | La entidad Enlace en `Ideas\enlaces.json` y el conector que también escribe ahí (`diseno-tecnico.md` › Cambios requeridos en el núcleo) | D-379 | sí (2026-12-22, EN-I1 y EN-I2) |
| `modulos/ideas/diseno-tecnico.md` › Cómo escribe Iridium | Pegar un enlace ya no crea un `T-n`; los `Idea: enlace` pasan a hecho con «pasó a Enlaces» | D-380 | no (en EN-I3) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| EN-I1 | La sección con su guardado, la captura, la ficha, los estados, el historial y la mudanza del plugin | hecho (probada en Q-542) |
| EN-I2 | Las herramientas del conector, Resumir los nuevos y los cambios del framework | hecho (`evidencia/EN-I2.md`) |
| EN-I3 | Ideas a Enlaces: pegar, «Para revisar», Revisar con la IA y la mudanza de los `Idea: enlace` | pendiente |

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

## Próximo paso
Construir EN-I3 (va sola): lo pegado en Ideas va a Enlaces, «Para revisar» con los enlaces por ver del proyecto, Revisar con la IA con `enlace_marcar` y la mudanza de los `Idea: enlace`; después, apagar y borrar el plugin. Primero, sus criterios de aceptación en el log.
**Leer antes:** `diseno-tecnico.md` › La mudanza (paso 2) y › Contrato con el núcleo; `ux.md` › EN-8 y EN-W3; `src/main/app/ideas.ts`.
