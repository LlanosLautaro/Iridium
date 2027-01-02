# Estado del módulo: Abrir

**Tipo:** sección (T-80)
**Última actualización:** 2027-01-02
**Nivel de protección:** hereda P2.
**Toca:** `src/main/app/abrir.ts` · `src/main/core/abrir.ts` · `src/main/infra/armados.ts` · `recursos/plugins/iridium/skills/biblioteca/recetas/` · `tests/ab2-armados.test.ts` · `tests/ab3-instalada.test.ts` · `tests/t193-armar-abierta.test.ts` · `tests/t238-armar-en-copia.test.ts` · `tests/t302-instaladas-al-dia.test.ts` · `tools/probar-actualizacion-en-esta-pc.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (aprobada en Q-208, D-148; pasada adelante en D-153) | `propuesta.md` |
| 2. Definición | hecho (aprobada en Q-216, D-154) | `definicion.md` |
| 3. Investigación | descartado (no hay dominio de terceros: lo que falta saber va al diseño técnico) | — |
| 4. UX | hecho (aprobada en Q-217, D-155) | `ux.md` |
| 5. Diseño técnico | hecho (D-156) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (el menú, la Señal, el Campo y el Aviso ya existen, D-156) | — |
| 7. Construcción | hecho (AB-I1, AB-I2 y AB-I3 probadas; T-86 probada en Q-308; T-87, la guía del framework, D-207) | este archivo |
| 8. Calidad | hecho (2026-11-26, el avance solo: los casos raros de Windows, con cinco arreglos; ver Calidad) | este archivo |
| 9. Lanzamiento | hecho (entra con Armar, como cada versión; 1.5.0, D-182) | este archivo |

## En qué estamos ahora
**2027-01-02, AB-I4 (E-223):** «Quiero probar» está construido: la PC se pide, se espera, se recibe y se suelta desde la barra de abajo, pregunta si te la olvidas y sobrevive a cerrar Iridium. El evaluador dio por buenos los 10 criterios (`evidencia/AB-I4.md`). Sigue AB-I5: que cada script diga si se puede abrir.

**2027-01-01, T-472 (E-217, E-220):** las reglas y las maquetas de un turno para ti están aprobadas (Q-607, D-490) y repasadas con lo que sumaste. Cada script dice si puedes abrirlo ahora o en cuánto se libera, según lo que necesita él y lo que corre. Se lee igual en Scripts, en un pendiente, en el chat y en el celular. Está todo en `turno-usuario.md`.

**2026-12-22, T-302 (D-386):** ninguna app instalada queda vieja sin avisar. Una fallaba siempre al armarse en la copia aparte porque ahí no estaban las dependencias de cada parte del proyecto ni lo que git ignora. Las dependencias las pone Iridium; lo demás lo dice el proyecto en `**Necesita:**`. La tarjeta dice qué espera la actualización. Ese proyecto ya se puso al día y su versión nueva llega sola (probado en Q-548).

**2026-12-09, T-238 (D-324), el avance solo:** la app que se usa instalada se arma sola en una copia aparte con el último commit, sin esperar a que la IA termine ni a que no haya cambios a medias: la versión nueva llega sin tocar Ejecutar, también con el avance solo y otra IA trabajando. Si en la copia falla, ese commit se arma en el proyecto como antes. El registro de Iridium dice qué espera frena un armado.

**2026-12-06, T-193 (D-282), el avance solo:** toda app de escritorio se pone al día sola como Iridium. La receta de la biblioteca «La app de escritorio se pone al día sola» (`recetas/actualizacion-en-esta-pc.md`), probada con una app de prueba instalada de verdad, con su novedad para tus proyectos; Iridium la arma aunque esté abierta y la tarjeta dice «Versión nueva lista». La probás en Q-430 (prueba de la actualización sola).

**Frente cerrado (2026-11-27, 1.5.0).** T-87 (Q-323, D-207): cómo una app instalada se pone al día sola en todas las PC quedó como guía del framework (`referencias/actualizacion-sola.md`), para cualquier app del usuario; cada una la suma cuando él lo pida en su conversación. En operación, con el hito 10.

Abierto el 2026-11-19, adelante de Diseño (D-153). Definición aprobada (D-154): dos partes, primero **Abrir** (AB-I1) y después la **actualización automática** de las apps de escritorio, sin IA, prendida de entrada y apagable por proyecto (AB-I2). UX aprobada (D-155): el botón es **Ejecutar Alfa**, con lo que hace al pasar el mouse. Diseño técnico cerrado (D-156). AB-I1 construida: la marca en `scripts.md` (lector, control y framework) y **Ejecutar Alfa** en el menú de la tarjeta y en la barra del proyecto, con el aviso de AB-2. La prueba (Q-218) no mostró el botón porque ningún proyecto tenía la marca; cómo marcarlos, Q-219. AB-I2 construida: las apps de escritorio se arman solas, de a una y escondidas, con la Señal en la tarjeta y Ajustes › Este proyecto. Tus proyectos marcados (D-157); las dos, probadas en Q-221. AB-I3 (D-158): la app que se usa instalada se abre y se actualiza sola, con la ruta de su `.exe` empezando por una variable de Windows; probada en Q-222: en esta PC se armó e instaló sola. Falta la otra PC, que no tiene el código: se va a actualizar sola desde sus versiones publicadas (D-160, T-87). **En pausa desde el 2026-11-20 (D-162):** vuelve Diseño, a pedido del usuario; el paso 8 y T-87 siguen al cerrar DI-I3.

## Ruta
- [x] Pensar qué resuelve y por qué va primero
- [x] Definir qué abre cada proyecto y cuándo se pone al día
- [x] Dibujar dónde está Abrir y cómo se ve una app al día
- [x] Decidir cómo se marca en `scripts.md` y cómo lo lee Iridium
- [x] Enseñarle a la IA a marcar lo que abre el proyecto, con su control (AB-I1)
- [x] Ejecutar el proyecto desde la tarjeta y desde el proyecto (AB-I1)
- [x] Armar solas las apps de escritorio con cambios, cuando están cerradas (AB-I2)
- [x] Marcar tus proyectos (D-157)
- [x] Probar Ejecutar y la actualización con una app tuya (Q-221)
  - [x] Avisar en «Mientras no estabas» las apps que se armaron de noche (T-86)
- [x] Abrir y actualizar sola tu app que se usa instalada (AB-I3)
  - [x] Ponerla al día también en la otra PC, desde sus versiones publicadas: la receta, en el framework (T-87, D-207)
- [x] Revisar que Ejecutar y la actualización sean confiables
- [x] Elegir cómo se ponen al día todas: en esta PC, sin GitHub (T-193, Q-411, D-282)
- [x] Todas las apps de escritorio se ponen al día solas: la receta de la biblioteca con su novedad, y Iridium arma aunque esté abierta y avisa «Versión nueva lista» (T-193, D-282)
- [x] Probar con una app tuya que se pone al día sola, abierta o cerrada (Q-430)
- [x] Armar las versiones nuevas solas, sin esperar a Ejecutar: en una copia aparte del último commit (T-238, D-324)
- [x] Que ninguna app instalada quede vieja sin avisar: ver por qué una falla al armarse en la copia, arreglarlo para todas y mostrar en la tarjeta qué espera (T-302, D-386)
- [x] Ver con tu app que la versión nueva llega aunque la IA trabaje (Q-548)
- [x] Las reglas y las maquetas de un turno para el usuario y de cuándo probar (T-472)
- [x] Repasar la idea con cuándo se libera cada script, también en los pendientes, y que la mire otra IA (T-472)
- [x] Pedir la PC con «Quiero probar», ver cuánto falta, recibir el aviso y soltarla, con la pregunta si te la olvidas (T-472, AB-I4, grande, sola)
- [ ] Que cada script diga si se puede abrir o en cuánto se libera, también en los pendientes y en el chat, con «Avísame cuando se pueda» y «Abrir igual» (T-472, AB-I5, grande, sola)
- [ ] Pedir y soltar la PC desde el celular, con sus avisos (T-472, AB-I6, mediano, sola)
- [ ] Que la PC se suelte sola al cerrar lo que abriste, también si lo abriste por fuera (T-472, AB-I7, mediano, sola)
- [ ] Separar en la Bandeja las pruebas que puedes hacer ya y hacer las otras seguidas en un turno (T-472, AB-I8, mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| El framework (`recursos/plugins/iridium`) | La marca de lo que abre el proyecto y de cómo se arma, en `SKILL.md` › Los scripts y en la plantilla, con su lector y su control | D-148, D-156 | sí (2026-11-19, AB-I1) |
| `02-definicion.md` › Glosario | «Lo que abre el proyecto» y «Actualización automática» | D-154 | sí (2026-11-19) |
| `04-ux.md` › W-2 y W-3 | El botón en el menú de la tarjeta y en la barra del proyecto; Ajustes del proyecto suma la actualización automática | D-155 | sí (2026-11-19) |
| `05-arquitectura.md` › Modelo de datos | `armados.json` y `armados/` en los datos de Iridium; `actualizacionApagada` en Preferencias | D-156 | sí (2026-11-19, AB-I2) |
| Scripts (`core/visor/scripts.ts`) | `**Abrir:**` acepta direcciones `http(s)://` (tipo página) | D-156 | sí (2026-11-19, AB-I1) |
| El framework y Scripts | Una ruta que empieza con una variable de Windows, para la app instalada; el control marca una ruta fija | D-158 | sí (2026-11-19, AB-I3) |
| El framework, la biblioteca y Scripts | La receta «La app de escritorio se pone al día sola», su novedad y la marca `armar · abierta` (lector y control) | D-282 | sí (2026-12-06, T-193) |
| El framework (`formatos/scripts.md`), su lector, su control y una novedad | La línea `**Para abrirlo:**` en cada script | Q-607 | no (AB-I5) |
| `../paralelo/encargos.md` › Dar los turnos | El turno del usuario, que va antes que todos | Q-607 | sí (2027-01-02, AB-I4) |
| `05-arquitectura.md` › Modelo de datos | `usuario` en `encargos.json` | Q-607 | sí (2027-01-02, AB-I4) |
| `04-ux.md` › la Bandeja y la barra de abajo | «Quiero probar» y los dos grupos de pruebas | Q-607 | «Quiero probar», sí (2027-01-02, AB-I4); los dos grupos, no (AB-I8) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| AB-I1 | Abrir: la marca en `scripts.md` (framework, lector y control) y el botón en la tarjeta y en el proyecto | hecho (probada en Q-221) |
| AB-I2 | Actualización automática: armar solas, sin IA, las apps de escritorio con cambios, cerradas y sin IA trabajando | hecho (probada en Q-221) |
| AB-I3 | La app que se usa instalada: abrirla y actualizarla sola, con la ruta de su `.exe` desde una variable de Windows | hecho (probada en Q-222; la otra PC, T-87) |
| AB-I4 | Quiero probar en la PC: pedirla, esperar, recibirla, soltarla y la pregunta si se olvida | hecho (2027-01-02, E-223) |
| AB-I5 | Cada script dice si se puede abrir o en cuánto se libera, en Scripts, en los pendientes y en el chat | pendiente |
| AB-I6 | El turno desde el celular | pendiente |
| AB-I7 | Se suelta sola al cerrar lo que se abrió, y se reconoce lo abierto por fuera | pendiente |
| AB-I8 | La Bandeja separa las pruebas y se hacen seguidas | pendiente |

## Log de iteraciones
### AB-I1 — Ejecutar — 2026-11-19
- **Leer antes:** `diseno-tecnico.md` (todo), `ux.md` › AB-1 y AB-2.
- **Hecho:** `core/visor/scripts.ts` lee `**Marca:**` (sin comillas; `página` con o sin acento) y la saca de la descripción, y `**Abrir:**` acepta una dirección `http(s)://`, que abre el navegador (también desde Scripts). `core/abrir.ts`: qué ejecuta el proyecto y su detalle («Abre la app.» + la descripción, sin Markdown) y si puede armarse. La regla `scripts` del control (`core/control/scripts.ts`): una marca que no se entiende o en una sección sin acción, más de un `ejecutar` o `armar`, el tipo que no va con su acción, una dirección con **Ejecutar:** y `armar` sin un `ejecutar · escritorio`. La tarjeta suma `ejecutar`; **Ejecutar Alfa** en el menú de la tarjeta (debajo de Abrir la carpeta, como dice AB-1) y en la barra del proyecto (abajo, encima de Ajustes), con el detalle al pasar el mouse; `proyecto:ejecutar` y `proyecto:armar-ahora`. AB-2 sin el armado solo: el aviso «Alfa todavía no está armada» con **Armar ahora** (corre su script de armar en una consola a la vista) o «Pedile a la IA del proyecto que la arme». El framework: `SKILL.md` › Los scripts y El control, la plantilla `scripts.md`, `referencias/07-construccion.md` y `pasar-al-framework.md` piden escribir la marca una vez.
- **Arreglado de paso:** los avisos de abajo a la derecha se corren a la izquierda del chat general y del de Skills (solo lo hacían dentro de un proyecto) y ya no tapan su cuadro para escribir.
- **Criterios verificados:** AB-1 (los cuatro) y AB-2 (el primero) con Vitest (`tests/ab1-ejecutar.test.ts`, 11) y Playwright (`tests/e2e/ab1-ejecutar.spec.ts`, 3, con capturas `ab1-menu.png`, `ab1-sin-armar.png`, `ab1-barra.png`); abrir un programa de verdad queda para tu prueba. El segundo criterio de AB-2 (abre al terminar de armarse) es de AB-I2. `pnpm test` (857), `pnpm typecheck`, `pnpm lint` y `pnpm e2e` (141), sin errores; el control sobre este repo, 0 avisos.
- **Prueba:** Q-218 (2026-11-19): no se vio el botón en ningún lado. La causa: ningún proyecto tenía la marca, tampoco este. Marcado «Abrir Iridium» (`ejecutar · escritorio`) y comprobado en la app con los proyectos reales: el menú de su tarjeta muestra «Ejecutar Iridium» debajo de Abrir la carpeta. Cómo se marcan los demás, Q-219: desde acá, una vez (D-157). Marcada la app de escritorio que se arma en su carpeta (control: 0 avisos; el lector da «Ejecutar» con su detalle y que se arma sola); la prueba otra vez, junto con AB-I2, en Q-221: bien.

### AB-I2 — Actualización automática — 2026-11-19
- **Leer antes:** `diseno-tecnico.md` › Las decisiones (3 a 8), Datos y Procesos centrales; `ux.md` › AB-3, AB-4 y Ajustes del proyecto.
- **Hecho:** `core/abrir.ts` suma `porQueNoArma` (la regla de D-156 › 5, cada condición como dato) y `armadoSupuesto` (la primera vez, el `.exe` más nuevo que el último commit cuenta como armado). `infra/armados.ts`: `armados.json` (roto, vacío), el `.exe` trabado (`abiertaAhora`), el último commit y si hay cambios a medias, y el armado escondido y suelto: un `armar.cmd` en `armados/<carpeta>-<hash>/` corre el comando con `call`, escribe `armado.log` y deja la marca de fin; lo abre `Start-Process` con la ventana escondida, así lo que lance comparte esa consola y no aparece ninguna. `app/abrir.ts` › `VigiaArmados`: mira cada minuto (cada 3 segundos mientras arma, solo la marca de fin), al terminar un turno de la IA y cuando cambia la lista de proyectos; arma de a uno, primero lo pedido a mano; cierra el que terminó (`ok` guarda el commit; `falla` no se reintenta con ese commit; `falla` con la app abierta es `ocupada` y se reintenta al cerrarla; sin proceso ni marca, «se cortó»; a los 10 minutos lo corta); la carpeta del código de Iridium queda afuera (D-122). En la ventana: la Señal «Actualizando…» y «No se pudo actualizar» (con el motivo al pasar el mouse) en el pie de la tarjeta; Ejecutar mientras se arma responde `esperando`, avisa «Alfa se está armando: abre en cuanto termine» y la abre al terminar (si falló, la versión anterior); Armar ahora arma escondido y la abre al terminar. **Ajustes del proyecto** es la sección **Este proyecto** de la ventana de Ajustes, primera y solo dentro de un proyecto (el ⚙ de la barra del proyecto abre ahí): el interruptor (en `config.json` › `actualizacionApagada`), la última vez («Actualizada hoy a las 14:02», «Falló… · Ver la consola», «Actualizándose…») y **Actualizar ahora**; sin script de armar, la línea gris. La actualización viaja a la ventana con su propio evento (`actualizacion:cambio`), no dentro de la tarjeta: cambia sin releer los proyectos.
- **Criterios verificados:** AB-2 (el segundo), AB-3 (los cuatro) y AB-4 (los cuatro) con Vitest (`tests/ab2-armados.test.ts`, 16: las reglas, el vigía con un disco de mentira, el `.exe` trabado con un programa que corre y un armado escondido de verdad que termina bien y mal) y Playwright (`tests/e2e/ab2-actualizacion.spec.ts`, 2, con repos git y armados de prueba: las Señales de a una, el interruptor que se recuerda al reabrir y la línea gris; capturas `ab2-actualizando.png`, `ab2-fallo.png`, `ab2-ajustes.png`). Una app de verdad armándose sola queda para tu prueba. `pnpm test` (873), `pnpm typecheck`, `pnpm lint` y `pnpm e2e` (143; `ap1-ajustes` ahora espera que el ⚙ del proyecto abra en Este proyecto), sin errores; el control, 0 avisos.
- **Prueba:** Q-221 (2026-11-19), junto con la de AB-I1, con tu app de escritorio: las seis casillas bien (Ejecutar desde la tarjeta y la barra, «Actualizando…» sin consola, Ajustes › Este proyecto, Ejecutar mientras se arma y el interruptor que se recuerda).

### AB-I3 — La app que se usa instalada — 2026-11-19
- **Leer antes:** D-158; `diseno-tecnico.md` › Las decisiones.
- **Hecho:** `core/visor/scripts.ts` reconoce una ruta que empieza con una variable de Windows (`rutaConVariable`) y una ruta fija (`esRutaFija`); `app/visor.ts` › `rutaDeScript` da la ruta completa (la variable, sin distinguir mayúsculas, o la carpeta del proyecto) y la usan Scripts, Ejecutar y el plan de armado (`app/abrir.ts`), así la actualización vigila el `.exe` instalado. El control avisa una ruta fija en `ejecutar · escritorio`. El framework (`SKILL.md` › Los scripts) dice cómo se marca una app instalada y su `armar` (armar el instalador y correrlo con `/S`). Marcada tu app instalada (en su repo, solo `docs/scripts.md`, con su commit): «Abrir» con la ruta instalada y «Actualizar» que arma el instalador y lo instala sin ventanas; quedaron ocho scripts (los dos que hacían la mitad de eso se sacaron). El lector, con los archivos reales, da el `.exe` instalado de esta PC y el comando.
- **De paso:** **Abrir:** con una variable (la carpeta de una extensión instalada) decía «No se encuentra»; ahora abre.
- **Criterios verificados:** `tests/ab3-instalada.test.ts` (8: la variable, la ruta fija, la ruta completa, el control, el plan de armado con el `.exe` instalado, Ejecutar sin instalar y ya instalada, Abrir con variable). `pnpm test` (881), `pnpm typecheck`, `pnpm lint` y `pnpm e2e` (143) sin errores; el control, 0 avisos aquí y en los dos proyectos marcados. Instalar de verdad queda para tu prueba.
- **Prueba:** Q-222 (2026-11-19): Ejecutar, Abrir la carpeta de la extensión y la versión nueva con los datos y la extensión, bien. «Actualizando…» quedó sin marcar: la versión nueva se publicó y se bajó a mano en la otra PC. En esta PC sí anduvo: el registro de armados dice que Iridium armó el instalador y lo instaló sin ventanas de 19:46 a 19:50, dos minutos después del commit de las 19:44, y Windows tiene instalada esa versión. El instalador tiene siempre el mismo nombre, así que acá no se acumulan copias. Lo que falta es la otra PC, que no tiene el código: T-87, con la decisión en Q-223.
- **Arreglado de paso:** con un comando encadenado (`armar el instalador && correrlo`), `armado.log` guardaba solo la salida del último; ahora el comando va en su propio `comando.cmd` y el log tiene todo (`tests/ab2-armados.test.ts`, que falla sin el arreglo).

### T-86 — Las apps armadas de noche en el aviso al volver — 2026-11-26 (avance solo)
- **Hecho:** cuando un armado termina bien o falla con Iridium sin usar 5 minutos o más (la misma regla del aviso, D-149 › 8), se anota en `arranques.json` (`armados`, 7 días). El aviso «Mientras no estabas» suma un renglón por app, la última vez de cada una: «Alfa  04:10  se actualizó  Abrir» o, en rojo, «no se pudo actualizar» con el motivo al pasar el mouse (como la Señal de la tarjeta), ordenados por hora con lo del arranque y el avance solo. Sale aunque esa noche no haya arrancado nada; un armado fallado lo pone en rojo; Listo los da por vistos junto con lo demás. «Ocupada» (la abriste mientras se armaba) se reintenta y no se cuenta. `05-arquitectura.md` › Arranques al día.
- **De paso:** en el aviso, lo de ayer dice «ayer 23:50» en vez de «ayer a las 23:50»: la hora larga le dejaba al texto una columna angosta.
- **Criterios verificados:** `tests/t86-armados-al-volver.test.ts` (5: qué armado cuenta, la última de cada app, un `arranques.json` de antes o roto, los 7 días, lo que va a la ventana y Listo), `tests/ab2-armados.test.ts` (el vigía avisa cada armado al terminar) y Playwright (`tests/e2e/ar2-arranque.spec.ts`: los dos renglones, el rojo, el motivo, Abrir y Listo; captura `t86-aviso-armados.png`). Una noche de verdad queda para tu prueba (Q-308). Vitest 1157 (1 omitida), Playwright 198 (una de las tarjetas falló una vez por un archivo trabado al borrar sus datos y sola pasa: T-144), typecheck, lint y control en verde.

### T-193 — Todas las apps de escritorio se ponen al día solas — 2026-12-06 (avance solo)
- **Leer antes:** `actualizacion-de-todas.md`, D-282.
- **Hecho:** la receta nueva de la biblioteca, `recetas/actualizacion-en-esta-pc.md`, que vale siempre para una app de escritorio: instalada por usuario (NSIS), con el número que crece con los commits, y dos piezas que se copian tal cual. `scripts/actualizar.mjs` arma el instalador, lo deja con un `lista.json` en `%LOCALAPPDATA%\<name>-versiones` sin tocar la instalada y, si la app está cerrada, lo instala. `actualizacion.mjs`, en la app, mira esa carpeta al abrir y cada 30 segundos, avisa «Versión nueva lista · entra al cerrar» con Reiniciar ahora y pone la versión al cerrarse (o al reiniciar, y la vuelve a abrir). `recetas/actualizacion-sola.md` va ahora sobre esta (publicar para otras PC). `SKILL.md` › Los scripts, la plantilla de `scripts.md`, `07-construccion.md`, `09-lanzamiento.md` y la novedad «Toda app de escritorio se pone al día sola» (`Solo si: docs/scripts.md`; la que no tiene app de escritorio lo dice y no cambia nada). En Iridium: la marca `armar · abierta` (lector y control: el control la marca si la app no se usa instalada); el vigía la arma aunque la app esté abierta; al terminar con la app abierta queda `lista` (cuenta como armada) y, cuando la cierran, pasa a `ok`; si falla abierta es una falla, no «ocupada». La tarjeta dice «Versión nueva lista» (y el lector de pantalla, «entra cuando cierres la app»), Ajustes › Este proyecto dice «Versión nueva lista hoy a las…» y que se arma aunque esté abierta, y el aviso al volver, «versión nueva lista».
- **Criterios verificados:** la receta, de punta a punta con instaladores de verdad (`tools/probar-actualizacion-en-esta-pc.ts`, las dos piezas copiadas de la receta): cerrada se instala la 1.0.1; abierta, la 1.0.2 no toca la instalada y la app avisa; al cerrarla entra la 1.0.2 con los datos; Reiniciar ahora pone la 1.0.3 y la abre sola; al final desinstala sin dejar nada. Vitest: `tests/t193-armar-abierta.test.ts` (12: la marca, el control, la regla, el vigía abierta y cerrada, un commit nuevo encima, la falla, sin la marca, la receta y su novedad) y las de AB, la biblioteca, el conector y las novedades al día. Playwright: `ab2-actualizacion` suma una app «abierta» de verdad (un `.exe` corriendo) con la Señal y Ajustes (capturas `t193-version-lista.png`, `t193-ajustes.png`).
- **Prueba:** Q-430, con una app tuya, después de Ponerse al día.

### T-238 — Armar las versiones nuevas solas, sin esperar a Ejecutar — 2026-12-09 (avance solo)
- **Leer antes:** D-156 › 5, D-282.
- **Hecho:** para la app con `armar · abierta`, el vigía prepara una copia aparte (`armados/<proyecto>/copia` en los datos de Iridium: un clon `--shared` puesto en el último commit, con cada `node_modules` del proyecto enlazado) y corre ahí el script de armar; no espera a la IA ni a los cambios a medias. Si la copia no se puede preparar o el armado falla ahí, queda anotado `enCopia` (sin la Señal roja ni el aviso al volver) y ese commit se arma en el proyecto con las esperas de antes; el commit siguiente vuelve a la copia. Ejecutar y Actualizar ahora siguen armando en el proyecto. El registro anota, cuando cambia, qué espera frena a un proyecto con commits sin armar («espera que la IA termine», «…que no haya archivos a medio cambiar», «…que cierren la app»).
- **Criterios verificados:** `tests/t238-armar-en-copia.test.ts` (10: la regla, el vigía en la copia, la falla en la copia y luego en el proyecto, la copia que no se prepara, lo pedido a mano, el registro, y la copia con git de verdad: sin lo a medias, con node_modules enlazado, sin tocar el proyecto, en una subcarpeta y con eñe). Una vez, con electron-builder de verdad: la app de prueba de la receta armada en la copia se instaló con lo commiteado (1.0.1), sin el cambio a medias y sin `dist/` en el proyecto. `pnpm test` (lo de Abrir al día), `pnpm typecheck`.
- **Prueba:** ninguna a mano; se ve con la próxima versión: con una IA trabajando en un proyecto con app instalada, cada commit llega a la app solo.

### T-302 — Que ninguna app instalada quede vieja sin avisar — 2026-12-22
- **Leer antes:** D-324, D-386.
- **La causa:** en la copia aparte solo se enlazaba el `node_modules` de la raíz. Un proyecto con partes (`workspaces`) tiene otros en cada una, y usaba además tres cosas que git ignora (un programa que se baja, un APK y una biblioteca que se compila una vez). Fallaba en segundos y el armado siguiente, en el proyecto, pisaba el log: por eso no se veía.
- **Hecho:** `prepararCopia` enlaza el `node_modules` de cada carpeta con `package.json`; si adentro hay partes del mismo proyecto, enlaza cada dependencia por separado y esas partes apuntan a la copia (antes se armaban con lo que estaba a medio cambiar en el proyecto). `**Necesita:**` en el script `armar · abierta` (lector, control, framework, receta y novedad) dice qué más hace falta: se copia, solo lo que cambió. En la copia el límite es de 30 minutos. El log de un armado que falló queda en `armado-fallado.log`. La tarjeta y Ajustes › Este proyecto dicen qué espera la actualización.
- **Criterios:** los nueve de `evidencia/T-302.md`, con R-220 (las imágenes en grande) y R-221 (las franjas para pasar de maqueta), que fueron en la misma tanda. El evaluador encontró la imagen de un enlace que se presentaba como botón, la de una casilla que no se abría, el foco que salía del visor y la consola tapada por Ajustes: arreglados.
- **Verificado:** `tests/t302-instaladas-al-dia.test.ts` (7, con git y enlaces de verdad) y `tests/e2e/r220-imagen-en-grande.spec.ts` (2). La app que fallaba, armada entera en una copia temporal con sus tres `**Necesita:**`: su instalador salió completo, sin instalarlo. `pnpm test`: cuatro de otras partes se pasaron de tiempo con la PC cargada (T-131) y solas pasan. Typecheck y lint, sin errores.
- **Prueba:** Q-548.

### T-472 — Un turno para el usuario: reglas y maquetas — 2027-01-01 (E-217)
- **Criterios** (escritos antes de dibujar; las maquetas son `diseno/pantallas/turno-usuario.html` y `diseno/pantallas/movil-turno-usuario.html`):
  1. En la PC se puede pedir la PC con «Quiero probar» desde cualquier sección, y se ve cuánto falta mientras espera.
  2. Mientras espera, se lee qué está terminando y que no empieza nada más; se puede dejar de esperar.
  3. Cuando le toca, se entera en la PC y en el celular, y suelta la PC con un botón.
  4. Al cerrar lo que abrió, la PC se suelta sola, avisando antes y con cómo seguir.
  5. Si se lo olvida, Iridium pregunta, en la PC y en el celular, y dice qué pasa si no contesta.
  6. En Scripts, cada uno dice si se puede abrir ahora; si interrumpe algo, qué y cuánto falta, con «Avísame cuando se pueda» y «Abrir igual».
  7. Un script que no dice qué necesita, y una corrida sin con qué estimarla, lo dicen sin inventar.
  8. En la Bandeja, las pruebas que se pueden hacer ya están separadas de las que necesitan la PC libre, y estas se hacen seguidas en un mismo turno.
  9. Cada estado (libre, ocupada, esperando, tu turno, olvidado) se ve en la PC a 1440×900 y en el celular a 360×780, sin nada cortado ni encimado.
  10. Los textos van de tú, sin nombres de proyectos reales.
  11. Del encargo: `turno-usuario.md` responde qué pasa si lo que corre dura horas, si se cierra Iridium con el turno tomado, si abre el juego sin pedir turno, si un script no dice qué necesita, y de dónde sale el tiempo estimado.
  12. Del encargo: los pasos de la ruta cubren los cuatro puntos de T-472, y cada uno sirve solo.
- **Hecho:** `turno-usuario.md` (las reglas, los casos raros, el diseño técnico y los cinco pasos) y las dos maquetas. `**Necesita:**` ya existe en los scripts y dice otra cosa: la línea nueva es `**Para abrirlo:**`.
- **Evaluador** (`evidencia/T-472.md`): en la primera vuelta fallaron dos criterios. Al esperar, el botón no decía qué interrumpía, y la espera sin estimación inventaba 20 minutos. Corregidos y vueltos a mirar: los doce andan.
- **Aprobado:** Q-607, D-490.

### T-472 — La idea repasada: cuándo se libera cada script — 2027-01-01 (E-220)
- **Criterios** (escritos antes de dibujar; los doce de E-217 se vuelven a mirar enteros, porque lo pidió el usuario):
  13. En Scripts, sin abrir nada, cada uno de los cinco dice si se puede abrir ahora o en cuánto se libera. Se distinguen el que no choca con nada, el que pide la PC tranquila, el que pide el motor libre y el que no dice qué necesita.
  14. Con cada cosa que puede estar corriendo (nada, unas pruebas comunes, algo con el motor, una medición, el motor y unas pruebas a la vez, la PC cargada por otro programa), lo que dice cada script coincide con las tablas de `turno-usuario.md`.
  15. Cuando corren varias cosas, el tiempo de cada script sale solo de lo que lo frena a él: el del motor puede liberarse antes que el juego.
  16. En la Bandeja, donde un pendiente cita un script, al lado de su botón se lee lo mismo que en Scripts, con las mismas palabras; también si el pendiente cita dos, si es una tarea y si está plegado (en corto).
  17. Un script citado en el chat dice lo mismo que en Scripts, en la PC y en el celular.
  18. En el celular, un pendiente que cita un script dice lo mismo, sin ofrecer abrirlo desde ahí.
  19. El tiempo que se promete es cierto: se entiende que es el que te toca si lo pides, y no que la PC quedará libre sola a esa hora.
  20. `turno-usuario.md` no se contradice: reglas, tablas, casos raros, diseño técnico y pasos dicen lo mismo entre sí y que las maquetas.

- **Hecho:** la primera palabra de cada script es la respuesta («Puedes abrirlo ahora», «Libre en unos 20 min si lo pides») y después va el porqué. El tiempo de cada uno sale solo de lo que lo frena a él. Las maquetas calculan el texto con las mismas reglas en la PC y en el celular, y suman el motor con unas pruebas a la vez, los pendientes con dos scripts, la tarea, el chat del celular y las tres pruebas seguidas.
- **Cambió al repasar:** «Avísame» en un script de `motor libre` guarda solo el motor, para que el tiempo prometido sea cierto; un script que no dice qué necesita no da el turno ni con «Abrir igual»; lo que ya se arruinó no cuenta como interrumpible otra vez.
- **Evaluador** (`evidencia/T-472.md`): 19 de 20. En la primera vuelta, lo corto prometía una hora sin «si lo pides» y el documento chocaba con las maquetas en tres cosas. En la segunda, faltaba decir qué se lee con la PC tuya y cargada por otro programa. Está corregido, sin otra mirada.

### AB-I4 — Quiero probar en la PC — 2027-01-01 (E-223)
- **Leer antes:** `turno-usuario.md` entero, D-476, D-485 a D-490 y las dos maquetas.
- **Criterios** (escritos antes de construir):
  1. «Quiero probar» está abajo a la izquierda, primero en la barra, en Inicio, en un proyecto y en las demás secciones.
  2. Con la PC libre, pedirla la da en el momento: el botón dice «Tu turno».
  3. Con dos proyectos corriendo, el botón dice en cuánto te toca y el panel, qué corre en cada uno y cuánto le falta. Lo que nunca corrió lo dice sin inventar un número.
  4. Al pedirla ocupada, lo que corre termina y no empieza nada más en ningún proyecto, tampoco unas pruebas cortas. El botón dice cuándo te toca y se puede dejar de esperar.
  5. Al terminar lo que corría, la PC es tuya sola, con un aviso en Iridium y otro de Windows.
  6. Mientras es tuya, una IA recibe la carpeta; el motor y las pruebas esperan y dicen que te esperan a ti.
  7. Al soltarla, la fila sigue en el orden que tenía.
  8. A los 10 minutos sin abrir nada, si alguien espera, sale «¿Sigues probando?» en la barra, en un aviso y en Windows. Sigo probando la conserva; Soltar la PC la suelta; sin respuesta en 10 minutos se suelta y lo dice. Sin nadie en la fila, no pregunta.
  9. Cerrar y abrir Iridium conserva el turno, y también el lugar si estabas esperando.
  10. A 1440×900 y a 1024×700, la barra y el panel se leen enteros, sin nada cortado ni encimado, también con el teclado.
- **Hecho:** el botón es lo primero de la barra de abajo, con su panel: qué corre en cada proyecto, cuánto le falta y quién espera. Las reglas están en `core/turno-usuario.ts`, sin disco, y quien las hace andar en `app/turno-usuario.ts`; lo guardado va en `encargos.json` (`usuario`, `pausas`, `tardaron`). Frena en el mismo lugar que `porEntrar`, y esperan también los armados de las apps y la versión nueva de Iridium.
- **Se encontró al probar:** si tomabas la PC justo cuando a un encargo se le preparaba la carpeta, ese encargo se quedaba con el turno de las pruebas. Corregido, con su prueba en `tests/pa16-encargos.partes.ts`.
- **Queda para otros pasos:** si abres un juego por fuera de Iridium y alguien espera, a los 10 minutos pregunta igual; reconocerlo es de AB-I7.
- **Evaluador** (`evidencia/AB-I4.md`): los 10 criterios andan. Para tener en cuenta: con Ajustes abierto el botón se ve pero no se toca; si a lo que corre le falta más de media hora, entra lo que termina antes, como dicen las reglas; y al contestar «Sigo probando» con Enter se pierde el foco, aunque el Tab siguiente cae bien.
- **Con «Esperar» de Actualizar (T-478):** si elegiste que Iridium se reinicie solo apenas no se corte nada, lo hace también con la PC tuya: lo pediste tú, y el turno sigue al volver a abrir.
- **Para repetir la prueba con la app abierta:** `tests/e2e/abi4-quiero-probar.spec.ts`. `IRIDIUM_TURNO_RAPIDO=60` hace de 10 minutos, 10 segundos. La IA de mentira termina enseguida y su encargo queda frenado: el programa se pide apenas el encargo tiene su copia.

## Calidad (paso 8, 2026-11-26, el avance solo)
**Historias.** Cada criterio de AB-1 a AB-4 tiene su prueba (`tests/ab1-ejecutar.test.ts`, `ab2-armados.test.ts`, `ab3-instalada.test.ts` y los Playwright `ab1-ejecutar` y `ab2-actualizacion`); lo que solo se ve con tus apps lo probaste en Q-221 y Q-222.

**Casos raros, probados en Windows de verdad.** Encontrados y arreglados:
- **Un proyecto con eñe o acento en la carpeta no se actualizaba nunca.** El archivo que lanza el armado cambia a mitad de camino cómo Windows lee las letras y, con una «ñ» en la ruta, leía las líneas corridas: el armado no dejaba su marca de fin y quedaba como «se cortó». Ahora ese archivo no lleva ninguna letra fuera del inglés y las rutas le llegan aparte.
- **Una app instalada en Archivos de programa (o de solo lectura) contaba como abierta para siempre**: no se actualizaba nunca y no lo decía. Windows da otro aviso para «sin permiso» que para «en uso»; ahora solo «en uso» es abierta, y si no puede escribirla falla con su log a la vista.
- **La PC dormida mientras arma:** al despertar el reloj saltó y lo cortaba por «más de 10 minutos», como falla, sin reintentar hasta el próximo commit. Ahora los 10 minutos cuentan solo el tiempo que corrió.
- **La PC apagada a mitad de un armado:** al volver, ese número de proceso podía ser de otro programa, que Iridium esperaba y, a los 10 minutos, cerraba a la fuerza. Ahora mira cuándo arrancó: si es posterior al armado, no es suyo. Y un armado que se cortó así se intenta una vez más sola, sin ponerse en rojo; si se corta de nuevo, sí es una falla.
- **Ejecutar dos veces mientras se arma** abría la app dos veces al terminar; ahora una.
- De paso: si Iridium hereda una variable de Windows que no deja correr un programa de la carpeta por su nombre solo (la tiene una terminal de Claude Code), el armado la saca.

**Accesibilidad.** Ejecutar Alfa tiene su nombre para el lector en la barra y en el menú; Ajustes › Este proyecto se usa con el teclado. **Arreglado:** el motivo de «No se pudo actualizar» se leía solo al pasar el mouse; ahora también lo lee el lector de pantalla (Playwright `ab2-actualizacion`).

**Seguridad (P2).** Nada nuevo sale de la PC. El comando de armar es el que escribió la IA del proyecto en su `scripts.md`, como antes; el número de proceso que se consulta va como número.

**Verificado:** `tests/ab2-armados.test.ts` suma cinco pruebas (la PC dormida, el corte con su reintento, el número de otro programa, cuándo arrancó un proceso y un armado de verdad en una carpeta con eñe, que falla sin el arreglo) y el `.exe` de solo lectura en la del `.exe` trabado. Vitest 1125 (1 omitida; tres de otras secciones fallaron una vez con la PC cargada y solas pasan), Playwright de Abrir, Arranque y la actualización de Iridium (14), typecheck y lint en verde.

## Preguntas abiertas
Ninguna.

## Próximo paso
Construir AB-I5 (cada script dice si se puede abrir o en cuánto se libera, con «Avísame cuando se pueda» y «Abrir igual»), cuando el chat del proyecto lo encargue. Leer `turno-usuario.md` entero, sus dos maquetas y el registro de AB-I4 en este archivo.
