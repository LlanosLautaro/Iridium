# Estado del módulo: Demo

**Tipo:** sección (la primera vez que se abre Iridium)
**Última actualización:** 2026-12-07
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/secciones/demo/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-374 A, D-250) | `propuesta.md` |
| 2. Definición | hecho (Q-384, D-261) | `definicion.md` |
| 3. Investigación | hecho (D-258) | `investigacion.md` |
| 4. UX | hecho (rehecha como guía con Q-388, D-269; aprobada en Q-424; con los ajustes de la Revisión, T-217) | `ux.md` |
| 5. Diseño técnico | hecho (D-264, ajustado por D-269) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (el Globo de guía, PZ-18, con DE-I1) | `docs/diseno/piezas.css` |
| 7. Construcción | en curso (DE-I1 probada en Q-448; sigue DE-I2) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-07, probaste la demo en vivo (Q-448): todo bien,** y dejaste tres comentarios en la Revisión, resueltos. **R-177:** durante la demo, Nuevo proyecto es el cuadro de la demo: el tipo Demo solo y el nombre «Proyecto de demo» ya puesto y seleccionado (se puede cambiar; si ya hay uno, «Proyecto de demo 2»). **R-180:** el cuadro final tiene **Borrar**, que manda el proyecto a la papelera de Windows (como Eliminar en Proyectos), termina la demo y vuelve a Proyectos; Quedármelo sigue siendo el principal. **R-178:** a Haiku no le faltó nada: la respuesta estaba en el disco, pero contestó de memoria con lo que había visto al empezar. Ahora Continuar, en una conversación ya abierta, le nombra a la IA las respuestas sin procesar (Q-1) para que las lea del disco; vale para todos los proyectos. Pruebas: `de1-demo.spec.ts` (4, una nueva para Borrar) y `app-conversacion.test.ts`.
**2026-12-07, DE-I1: la demo en vivo** (avance solo, T-82): la guía anda sobre la app de verdad. En una PC sin proyectos, Proyectos muestra el cartel «Un tour por la app» con el modelo barato y lo que gasta (Cambiar elige otro); con proyectos, se ve desde Ajustes › Capacidades › Demo (sumé ahí Ver la demo, para que puedas probarla ya). La demo adopta el proyecto que creás con Nuevo proyecto (la marca `"demo": true` en su ficha, con su lector y su control, y el modelo solo para él), cita la ficha Demo en el chat, mira el turno, las preguntas y las respuestas y avanza los once globos; cada uno junto a su marca, con la bolita sobre el borde de lo que hay que tocar, y el del paso 5 dentro de la Bandeja, arriba de las preguntas. El paso 7 trae Abrir la página; Terminar o Saltar, Quedármelo. El globo es una pieza nueva (PZ-18). La prueba con la app abierta recorre la demo entera con una IA falsa que hace lo que pide la ficha, y falla con el nombre de la marca que falte. Lo que quedó distinto del diseño, en `diseno-tecnico.md` › Al construir DE-I1. Falta (DE-I2): la versión grabada, los cortes, retomar con el cartel y Borrar. Lo probás en Q-448.
**2026-12-07, los ajustes de la Revisión** (avance solo, T-217, R-163 a R-167): las maquetas de la demo hablan en español neutro, de «tú» (D-110): «Toca Nuevo proyecto», «Elige una opción», «Cuéntale tu idea»; la regla de `ux.md` decía voseo y la corregí. El cartel de Inicio es ahora «Un tour por la app», con una sola línea («Elige el modelo que vas a usar para la demo; se recomienda el más barato disponible.»), la fila del modelo y los botones. El globo del paso 5 va arriba de las preguntas, en la página, así la conversación no lo tapa en una ventana angosta. El del paso 6 dice para qué es Continuar: «la IA lee lo que contestaste y sigue». Probado en Edge a 1100 y 1440 de ancho. Con esto la UX queda hecha. De paso vi que el voseo sigue en otras pantallas de la app: T-220, va sola.
**2026-12-05, el resalte en el borde del propio elemento** (avance solo, T-201, Q-406): la bolita con su estela ya no corre por un borde nuevo alrededor de lo que hay que tocar, sino justo sobre el borde que ya tiene (Nuevo proyecto, el campo del nombre, el cuadro de la conversación, Continuar), con su redondeo; ese borde se enciende un poco, mezclado con el acento, como activo. Las bolitas son más finas, del ancho de un borde. Si lo señalado no tiene borde a la vista (la línea «Escribiendo la propuesta» del paso 4, la pregunta del paso 5), la bolita va por su contorno sobre una pista tenue, como antes. Con movimiento reducido, el borde entero en el acento. En `pantallas/demo.js` y `demo.css`, `ux.md` y el diseño técnico; probado en Edge con las maquetas 1, 2, 3, 4, 5 y 8. Se mira con lo de T-200 en Q-424.
**2026-12-05, la vuelta por las secciones, un panel por vez** (avance solo, T-200, R-161): en «Conocer Iridium» cada sección tiene su globo con **Continuar**, que abre la que sigue (Frentes, Ideas, Docs y Git; el último, **Terminar**), en lugar de pedir tocar la siguiente en la barra. El globo apunta al ícono de la sección, que queda punteado, y cada uno se explaya un poco más (qué es y, debajo, dos líneas de para qué sirve). En las maquetas 8 a 11, en `ux.md` › Parte 2 y en el diseño técnico. Se mira junto con el resalte en el borde del propio elemento (T-201).
**2026-12-05, el resalte nuevo** (avance solo, T-191): lo que hay que tocar ya no late: una bolita en el acento da vueltas por su borde dejando una estela corta de bolitas que se apagan, sobre un borde tenue; con «reducir movimiento» de Windows queda quieto, el borde entero en el acento. Va en una capa encima de la pantalla, así sirve también para el campo del nombre (paso 2). En las maquetas de la demo (`pantallas/demo.js` y `demo.css`), en `ux.md` y en el diseño técnico. Se miran los textos y el resalte en Q-406.
**2026-12-05, los textos de la guía, más cortos** (avance solo, T-190): busqué cómo se escriben estas guías (`research/textos-de-guias.md`: un globo, una acción de hasta unas 10 palabras y como mucho una línea más; explicar de más hace que la app parezca difícil) y reescribí el cartel, los once globos, los cortes, el cierre y la fila de Ajustes con eso, en las maquetas y en `ux.md`. Ejemplo: el paso 6 pasó de «Ya contestaste. Tocá **Continuar**, arriba de la conversación, para que la IA siga con lo que elegiste» más dos frases a «Tocá **Continuar** para que la IA arme la página» · «Tarda uno o dos minutos y te deja una prueba». En la vuelta por las secciones, el «Tocá …» que sigue va resaltado. Se miran junto con el resalte nuevo (T-191).
**2026-12-04, tu mirada a la guía (Q-394):** la vuelta por Frentes, Ideas, Docs y Git sirve. Los textos tienen que ser más concisos y claros, sin tratar a la persona como tonta, investigando cómo se escriben estas guías (T-190), y el resalte pasa a una bolita que recorre el borde con su estela (T-191). Las demás casillas se vuelven a mirar con eso.
**2026-12-04, la corrida con ideas libres** (avance solo, D-269 › 7): la ficha Demo ya está escrita (`core/demo-pedidos.ts`, la que usará la app) y corrió de verdad con tres ideas (panadería, banda, recetas) en Haiku y en Luna: las seis al primer intento, sin un aviso del control; preguntas sobre la idea con su formato, y con Continuar la página según lo elegido y la prueba con casillas. Haiku, hasta 94 s y casi nada del período de 5 horas; Luna, hasta 111 s y 1 % del mes gratis por corrida. Una vez Luna hizo una sola pregunta: el globo del paso 6 dice «Ya contestaste» en vez de «Contestaste las dos». La corrida de la panadería con Haiku queda para la grabada (`corrida/libres/`).
**2026-12-04, la demo como guía** (Q-388, R-148, R-149, D-269): las maquetas confundían, así que la demo pasó a ser una guía que va diciendo qué tocar, en dos partes. «Tu primer proyecto»: la persona crea su proyecto con Nuevo proyecto, le cuenta su idea a la IA en el chat (con la ficha Demo adjunta, que le pide algo chico), ve a la IA trabajar, contesta las preguntas sobre su idea, toca Continuar y prueba la página. «Conocer Iridium»: toca Frentes, Ideas, Docs y Git, y en cada una el globo dice para qué sirve. Lo que hay que tocar late en el acento. La grabada usa una idea de ejemplo (una panadería). `ux.md` y las once maquetas rehechas; el diseño técnico, ajustado. Se miran en Q-394.
**2026-12-03, el diseño técnico** (avance solo, D-264): la demo es un guía que mira lo que ya pasa en Iridium (el proyecto creado con Nuevo proyecto, la pregunta en `estado.md`, la respuesta en `docs/respuestas/`) y mueve el globo; no tiene un camino propio para conversar ni contestar. La versión grabada es un tercer motor detrás del repartidor (`grabada:`, como `codex:`) que escribe los archivos de la corrida de Haiku; el Claude falso de las pruebas usa el mismo guion, así la prueba automática recorre la demo entera sin gastar y falla con el nombre de la marca `data-demo` que falte. El estado va en `demo.json` (de cada PC) y la marca del proyecto en su ficha (`"demo": true`). Tres iteraciones: DE-I1 en vivo, DE-I2 la grabada y los cortes, DE-I3 Capacidades y lo que falta. De paso, las historias de `ux.md` pasan a `DE-H`, el prefijo del frente.
**2026-12-03, las maquetas** (avance solo): en Diseño, el grupo «Demo (propuesta)», diez maquetas: el cartel de Inicio en una PC vacía, los seis pasos con su globo, los cortes, el cierre y Ajustes › Capacidades › Demo. El globo, la marca de lo señalado y el cartel, en `diseno/pantallas/demo.css`; cada lugar que señala lleva una marca fija (`data-demo`) para la prueba automática. Un cambio a la definición: **Abrir la lista** del paso 5 va en el globo. Se miran en Q-388 (`ux.md`).
**Definición aprobada (Q-384, D-261, 2026-12-03):** se ofrece sola una vez en una PC con la carpeta de proyectos vacía; fuera de eso no aparece sin pedirla, y se repite desde una capacidad propia, Ajustes › Capacidades › Demo. Siguen la UX y las maquetas.
**2026-12-03, la investigación** (avance solo, D-258): la demo corrió de verdad del paso 1 al 5 con Haiku 5.5 y con GPT-6-Luna en Bajo. Con el formato de la pregunta y de la prueba escrito en el pedido, las dos acertaron al primer intento y dejaron una lista de compras que anda (agrega, tacha y guarda); sin él, Haiku escribió mal la pregunta y el control no lo corrigió. Haiku tardó 67 s de IA y no movió el período de 5 horas; Luna, 99 s y cerca del 1 % del mes gratis. De paso: Codex rompía los acentos de los documentos al editarlos con PowerShell, en cualquier proyecto; arreglado en el motor. Lo que dejó cada paso, para la versión grabada, en `corrida/`.
**Propuesta elegida (Q-374 A, D-250, 2026-12-03):** en vivo con la IA real y, sin sesión o si se corta, grabada sin IA. Pediste que el modelo no quede escrito fijo: la demo lista los modelos que hay en la PC y recomienda el más barato, así un modelo retirado no la rompe. Sigue la definición.

**2026-12-03, la definición** (avance solo): seis pasos con un globo que avanza cuando pasa lo esperado; los pedidos a la IA van cerrados y los manda la persona (D-196). Si falta sesión, se corta, se acaba el uso o la IA se traba 4 minutos, sigue con la versión grabada desde ese mismo paso (respetando lo que ya contestó). Se vuelve a ver en Ajustes › Acerca de. El modelo: la primera IA con sesión (Claude, después Codex) y en ella la primera familia barata que aparezca entre sus modelos (haiku; luna, mini, nano); si ninguna, el predeterminado con aviso. Espera Q-384 (aprobarla y cuándo se ofrece sola).
**Abierto el 2026-12-02 (D-234)** con T-82: una demo en vivo la primera vez que se instala Iridium, paso a paso, con un proyecto chico de prueba y un modelo barato (la nota, `docs/ideas/T-82.md`). Se apoya en Compartir (quien instala tu Iridium) y en Arranque (cómo empieza un proyecto).

**2026-12-03, la propuesta** (lo tomó el avance solo): seis pasos en vivo con un proyecto de prueba que se arma en el momento (una lista de compras en una página de un solo archivo): anotar la idea, la IA propone y pregunta, contestar en la Bandeja, la IA construye, probar con casillas y ver lo que sigue. Con Claude Haiku 5.5 o, sin Claude, GPT-6-Luna en Bajo. Estimado: la demo entera pesa como uno o dos pasos de un chat con Opus (Haiku es 40 veces más barato por la API); con Codex gratis, del 3 al 5 % del mes. Respaldo sin IA, grabado con el motor falso. Se elige en Q-374.

## Ruta
- [x] Escribir la propuesta: qué muestra la demo, con qué proyecto de prueba y con qué modelos, y cuánto uso cuesta (T-82, mediano, sola)
- [x] Elegir qué muestra y con qué modelo (T-82; Q-374 A, D-250)
- [x] La definición: los seis pasos, qué pasa si se corta o falta sesión, cómo se vuelve a ver y cómo se elige el modelo entre los que hay (T-82)
- [x] La investigación: una corrida real con Haiku y otra con GPT-6-Luna en una carpeta descartable, cuánto gasta y si sigue el guion (T-82, mediano, sola; D-258)
- [x] Aprobar la definición y cuándo se ofrece sola (Q-384, D-261)
- [x] Las maquetas de la demo, paso a paso, con el cartel de Inicio y la capacidad en Ajustes › Capacidades (T-82, mediano, sola)
- [x] Mirar las maquetas (T-82, Q-388: rehacerlas como guía, D-269)
- [x] Mirar las maquetas de la guía (T-82, Q-394: la vuelta por las secciones, bien; los textos, más cortos, y otro resalte)
- [x] Rehacer los textos de la guía, más cortos y claros, con lo que se sabe de escribir estas guías (T-190; `research/textos-de-guias.md`)
- [x] El resalte: una bolita que recorre el borde con su estela (T-191)
- [x] Mirar los textos y el resalte nuevos (T-82, Q-406: la grabada con la panadería, bien; lo demás vuelve con T-200 y T-201)
- [x] La vuelta por las secciones, un panel por vez con Continuar (T-200)
- [x] El resalte en el borde del propio elemento (T-201)
- [x] Mirar de nuevo la guía con esos dos cambios (T-82, Q-424: todo bien)
- [x] Los ajustes de la Revisión a las maquetas: español neutro, el cartel más simple, el globo del paso 5 a la vista y qué hace Continuar en el paso 6 (T-217, mediano, sola)
- [x] La corrida con ideas libres: la ficha Demo con Haiku y con Luna, tres ideas (T-82, mediano, sola; `diseno-tecnico.md` › Ajustes de D-269; `investigacion.md` › La corrida con ideas libres)
- [x] El diseño técnico: el globo y sus marcas, la versión grabada con el motor falso, el modelo entre los disponibles y la prueba automática (T-82, mediano, sola; D-264)
- [x] DE-I1: la demo en vivo, con el cartel, el globo y sus marcas, y su prueba con el motor falso (T-82, grande, sola)
- [x] Probar la demo en vivo (T-82, Q-448: bien; R-177, R-178 y R-180 resueltos)
- [ ] DE-I2: la versión grabada, los cortes y retomar; Borrar en el cuadro final ya está (R-180) (T-82, grande, sola)
- [ ] DE-I3: Ajustes › Capacidades › Demo, Borrar desde la tarjeta y la calidad (T-82, mediano)
- [ ] Guías de cada sección desde Ajustes: Revisión, Diseño, Novedades, Scripts, Ejecutar, la Biblioteca, el framework y Ajustes (T-216, grande, depende; después de DE-I1, con su diseño)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` › Datos del Centro | `demo.json` | D-264 | sí (DE-I1) |
| `05-arquitectura.md` › La interfaz `Motor` | El motor grabado (`grabada:`) en el repartidor | D-264 | al construir (DE-I2) |
| `referencias/ficha.md` del framework y su control | El campo `demo` de la ficha | D-264 | sí (DE-I1) |
| `docs/diseno/piezas.css` y `06-ui.md` | El globo como pieza (PZ-18); el cartel quedó en `proyectos.css`, es solo de Proyectos | D-264 | sí (DE-I1) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| DE-I1 | La demo en vivo: el modelo, el cartel en una PC vacía, adoptar el proyecto que crea la persona, los once pasos con el globo y sus marcas, la ficha Demo y Abrir la página; e2e en vivo con el motor falso | hecha (2026-12-07), probada en Q-448 |
| DE-I2 | La versión grabada con la idea de ejemplo (el motor grabado), los cortes y «tardando», retomar después de cerrar, Terminar con Borrar o Quedármelo; e2e del corte | pendiente |
| DE-I3 | Ajustes › Capacidades › Demo, Borrar desde la tarjeta, la línea en las novedades; la calidad del frente | pendiente |

## Log de iteraciones
- **DE-I1 (2026-12-07):** `core/demo.ts` (el modelo y la máquina de pasos), `infra/demo.ts` (`demo.json`), `app/demo.ts` (adoptar, mirar, avanzar, Abrir la página), la marca `demo` en la ficha (lector, `referencias/ficha.md`, `SKILL.md` y el control), el cartel, el globo (PZ-18), el cuadro final, la fila de Capacidades y las marcas `data-demo`; la IA falsa de la demo (`motor/demo-falsa.ts`). Pruebas: `tests/demo.test.ts` (16) y `tests/e2e/de1-demo.spec.ts` (3).

## Próximo paso
DE-I2, la versión grabada y los cortes: el motor grabado con el guion de la panadería (grabarlo de nuevo con Haiku sobre la panadería), pasar a la grabada desde los pasos 4 y 6, los tres cortes y «tardando», el cartel «Dejaste la demo en el paso N» al abrir y Ver la versión grabada en el cartel (T-82, grande). Borrar en el cuadro final ya está (R-180).
**Leer antes:** `modulos/demo/diseno-tecnico.md` (› Al construir DE-I1, › El motor grabado, › Cortes y «tardando»), `modulos/demo/ux.md` › Estados y `investigacion.md` › La corrida con ideas libres.
