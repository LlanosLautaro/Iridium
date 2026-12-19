# Estado del módulo: Mascotas

**Tipo:** sección (una mascota animada que acompaña el turno de la IA y se mueve según lo que hace; R-193)
**Última actualización:** 2026-12-19
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/` · `src/main/` · `tests/ms2-mascota-propia.test.ts` · `tests/e2e/ms2-mascota-propia.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-486 A, D-336; Q-487 A, D-337) | `propuesta.md` |
| 2. Definición | hecho (2026-12-13, con D-336 y D-337) | `definicion.md` |
| 3. Investigación | hecho (2026-12-13, S-15) | `investigacion.md` |
| 4. UX | hecho (2026-12-14: aprobada en Q-500 con las cuatro de Iridium, provisorias; D-351) | `ux.md` |
| 5. Diseño técnico | hecho (2026-12-14, D-352) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (2026-12-14: PZ-20 Mascota en la línea, PZ-21 Opción de mascota y PZ-22 Cuadro de animación, en las maquetas `mascotas-*.html`) | `docs/diseno/piezas.css` |
| 7. Construcción | hecho (MS-I1 probada en Q-508; MS-I2 en Q-511, 2026-12-19) | este archivo |
| 8. Calidad | hecho (2026-12-19, el avance solo) | este archivo › Calidad |
| 9. Lanzamiento | hecho (2026-12-19: va con la versión 1.15.0 de Iridium, que se pone al día sola) | este archivo |

## En qué estamos ahora
**2026-12-19, la calidad y el cierre** (el avance solo): el frente queda en operación con la versión 1.15.0. El repaso encontró un caso raro: un dibujo con miles de grupos uno dentro de otro (pesando menos del límite) rompía la lista de mascotas y los nombres de las pestañas; ahora ese dibujo no se muestra y dice «un dibujo con demasiados niveles». Ajustes con doce mascotas tuyas abre en medio segundo, se maneja con el teclado y todos los textos se leen bien sobre el negro. Detalle en › Calidad. Sigue la ronda de UX (T-290); el diseño prolijo, al final (T-273).
**2026-12-19, tu prueba de Crear la mía** (Q-511): anduvo. Pediste usarla desde su conversación: al pie del chat de una mascota tuya con el dibujo limpio y sin elegir aparece «Pancho ya se puede usar en el chat» con **Usar esta mascota**. Y la mascota también va en «Esperando lo que dejó de fondo», en la consola, en lugar de la ruedita (R-213). Una mascota propia del evaluador, para debatir (T-287). Sigue la calidad.
**2026-12-15, Crear la mía** (MS-I2): en Ajustes › Apariencia › Mascota, «Crear la mía» abre la carpeta de tu mascota (solo Mascota y Archivos) con su conversación; cada vez que la IA guarda el dibujo, la vista previa muestra las diez y cómo se ve en el chat, y **Usar esta mascota** la elige. Lo que no es dibujo no se muestra: se dice qué sobra y se le pide a la IA que lo saque. Tus mascotas tienen **Editar con la IA** y **Borrar**. Otra IA lo comprobó (`evidencia/MS-I2.md`): Borrar fallaba (la nueva heredaba la conversación de la borrada), se arregló y lo volvió a mirar. Te queda crearla con la IA de verdad, en Q-511.
**2026-12-14, la mascota en el turno** (MS-I1): en Ajustes › Apariencia › Mascota eliges Ninguna (como viene) o una de las cuatro de Iridium, que recorren sus animaciones al pasar el mouse. Elegida, va en lugar de la ruedita de «Trabajando» y cambia con lo que hace la IA; al terminar queda sola debajo de la respuesta: festeja y se duerme, o te espera si dejó una pregunta. Con «menos movimiento» de Windows queda quieta. Otra IA lo comprobó entero (`evidencia/MS-I1.md`); la miraste en Q-508 (bien) y, a tu pedido (R-211), en el chat va al doble de grande. Sigue Crear la mía (MS-I2), sola.
**2026-12-14, el diseño técnico** (`diseno-tecnico.md`, D-352): la mascota se muestra siempre como imagen desde un protocolo propio que le pone los colores del tema y la deja quieta con «menos movimiento». **Los dibujos de Iridium quedan fáciles de cambiar:** cada uno es un archivo de Diseño (`mascota-brote.svg`…), el mismo que ven las maquetas; cambiarlo, sumar uno o sacarlo es cambiar ese archivo, sin tocar código, y una prueba frena el que no cumple. Las tres piezas nuevas ya están en el sistema (Diseño › Sistema: Mascota en la línea, Opción de mascota y Cuadro de animación) y las maquetas las usan. Sigue la construcción, sola.
**2026-12-14, la UX aprobada** (Q-500, D-351): entran las cuatro mascotas de Iridium (Brote, Chispa, Nube y Tecla) de forma provisoria, y la UX va como está. Pediste que el diseño prolijo y cuidado de las mascotas (quizás algo tipo Live2D) sea después un trabajo aparte: T-273, al final de la ruta. Los cambios de la UX ya están en `04-ux.md` › W-12 y W-17 y en `modulos/apariencia/ux.md`. Sigue el diseño técnico, solo: tiene que dejar cambiar los dibujos de Iridium sin tocar lo demás.
**2026-12-13, las mascotas de Iridium** (`diseno/pantallas/mascotas-iridium.html`): cuatro, cada una un solo dibujo con sus diez animaciones como pide S-15: **Brote** (una semilla con dos hojas que se mecen y se caen cuando duerme), **Chispa** (una llamita que se aviva y queda en brasa), **Nube** (flota de lado a lado) y **Tecla** (una tecla con cara que se aprieta al escribir). Llenan su cuadro y se leen a 32 px; ya están en la maqueta de Ajustes. Los colores del personaje son del dibujo; el tilde, el aviso y los ojos usan los del tema. Eliges cuáles entran y das el visto bueno de la UX en Q-500.
**2026-12-13, la UX** (`ux.md`; maquetas en Diseño › Mascotas (propuesta)): la mascota va en lugar de la ruedita de «Trabajando», a 32 px; al terminar queda sola debajo de la respuesta: festeja unos segundos y se duerme, o se queda en «Te espera» hasta que respondas la pregunta. En Ajustes › Apariencia › Mascota se elige entre Ninguna (como viene), las de Iridium y las tuyas, que se mueven al pasar el mouse; «Crear la mía» abre su pestaña con la vista previa de las diez animaciones y su conversación, y **Usar esta mascota** la pone en el chat. Lo que no es dibujo no se muestra y se le pide a la IA que lo saque. Lo que elegí sin preguntarte está en `ux.md` › Lo que elegí y se repasa con la maqueta. Sigue dibujar las de Iridium, solo.
**2026-12-13, la investigación** (`investigacion.md`, spike S-15): la mascota es un solo dibujo con sus diez animaciones que Iridium muestra como imagen y cambia de animación en 7 a 15 ms, sin que se note en la PC (0,6 % de CPU). Como imagen no puede ejecutar nada ni pedir nada a internet, aunque la IA escriba algo malo; limpiarlo y ponerlo en la página dejó pasar tres pedidos, así que se descarta. Menos movimiento y los colores del tema los agrega Iridium al mostrarla (dentro de una imagen no se ven). Sigue la UX, sola.
**2026-12-13, la definición** (`definicion.md`): lo que trae la primera versión es la mascota en el turno del chat con sus diez animaciones, tres o cuatro de Iridium, Ajustes › Apariencia › Mascota (apagada hasta elegirla) y «Crear la mía» como el tema propio: su conversación y la vista previa de las diez animaciones. Lo que escribe la IA se muestra como dibujo, sin poder ejecutar nada. Sigue la investigación de cómo animar el SVG liviano y mostrarlo seguro, que va sola.
**2026-12-11, elegiste:** unas pocas mascotas de Iridium y la tuya dibujada por la IA, con cada estado a la vista antes de guardarla (Q-486 A, D-336); se ve en el turno del chat, junto al «Trabajando» (Q-487 A, D-337). Sigue la definición, que va sola.
**2026-12-10, la propuesta escrita** (`propuesta.md`): diez animaciones que salen de los nombres de paso que Iridium ya tiene (pensando, leyendo, escribiendo, en la consola, probando, afuera, delegando, festeja, te espera, dormida); moverla no gasta uso, solo crear una propia. Esperan dos elecciones: cómo se crea (Q-486) y dónde se ve (Q-487). Se prende en Ajustes › Apariencia › Mascota, apagada hasta que la elijas.
Abierto el 2026-12-08 con R-193, a pedido tuyo (D-321, T-239).

## Ruta
- [x] Escribir la propuesta: los estados de la mascota según lo que hace la IA, cómo se crea la personalizada y cuánto uso gasta, dónde se ve y cómo se apaga, con opciones (T-239)
- [x] Elegir con la propuesta cómo se crea y dónde se ve (T-239, D-336, D-337)
- [x] La definición: qué trae la primera versión, con lo que elegiste (T-239, D-336, D-337)
- [x] Investigar cómo animar un SVG liviano, cambiar de animación al instante y mostrar seguro el que dibuja la IA, con un spike (T-239, S-15)
- [x] La UX: dónde va en el turno, Ajustes › Apariencia › Mascota y Crear la mía, con su maqueta (T-239)
- [x] Dibujar las mascotas de Iridium en una maqueta con sus diez animaciones (T-239)
- [x] Elegir las mascotas de Iridium y repasar la UX con su maqueta (T-239, Q-500, D-351)
- [x] El diseño técnico, con las tres piezas nuevas en el sistema y los dibujos de Iridium fáciles de cambiar (T-239, D-352)
- [x] La mascota en el turno y elegirla en Ajustes › Apariencia › Mascota, con las cuatro de Iridium (MS-I1, T-239)
- [x] Crear la mía: su carpeta y su conversación, la vista previa de las diez, Usar esta mascota, Editar con la IA y Borrar (MS-I2, T-239)
- [x] Mirar la mascota en el chat (Q-508; anduvo el 2026-12-15, y al doble de tamaño desde R-211)
- [x] Crear la tuya con la IA (Q-511; anduvo el 2026-12-19, y se puede usar desde su conversación)
  - [x] La mascota al esperar lo que dejó de fondo (R-213)
- [x] La calidad del frente y cerrarlo (T-239; 2026-12-19, 1.15.0)
- [ ] El diseño prolijo de las mascotas de Iridium, quizás tipo Live2D (T-273, grande, depende; al final de la ruta de Iridium, como pediste en Q-500)

## Próximo paso
Frente cerrado (2026-12-19, 1.15.0). Lo que salga del uso va a `trabajo.md` con `Frente: Mascotas`; el diseño prolijo (T-273) espera el final de la ruta y la mascota del evaluador (T-287) es una idea sin evaluar.
**Leer antes:** nada.

## Calidad (paso 8, 2026-12-19, el avance solo)
**Historias.** Cada criterio de MS-I1 y MS-I2 tiene su prueba con la app abierta (`tests/e2e/ms1-mascota.spec.ts`, 5; `tests/e2e/ms2-mascota-propia.spec.ts`, 2) y lo comprobó otra IA (`evidencia/MS-I1.md`, `evidencia/MS-I2.md`); tu ojo, en Q-508 y Q-511. Los pedidos de después (el doble de grande, R-211; Usar desde su conversación, Q-511; la mascota al esperar lo de fondo, R-213) también tienen la suya.

**Casos raros.** Encontrado y arreglado:
- **Un dibujo con miles de grupos uno dentro de otro** (unos 140 KB, dentro del límite de 256 KB) desbordaba el repaso: la lista de mascotas de Ajustes no llegaba y el nombre de las pestañas fallaba. Ahora el repaso no se desborda nunca y un dibujo con más de 64 niveles no se muestra, con «un dibujo con demasiados niveles»; la guía de la IA lo dice. Los de Iridium usan 5 o 6.
- Probado y bien: con la marca de UTF-8 al principio (la que deja PowerShell), con la declaración XML o con renglones de Windows se lee igual; un programa escrito en otro espacio de nombres (`<h:script>`) sobra igual; una entidad que lee un archivo de la PC no se lee; 5.500 figuras se repasan en 37 ms; un nombre de 40 letras no desarma la fila; un archivo vacío o cortado es «no se puede leer».
- Lo que quedó como está: `<filter>` (un brillo o un desenfoque) no se acepta. Es dibujo y sería seguro, pero animado gasta más que lo medido en S-15 y la guía ya le dice a la IA qué vale; si una tuya lo pide, se decide con el diseño prolijo (T-273).

**Accesibilidad.** `tests/e2e/ms-calidad.spec.ts`: la fila Mascota es un grupo de opciones con su nombre; las flechas pasan de una a otra y la eligen, y el foco se ve; los dibujos son decorativos (el lector oye el nombre de la opción, no la imagen); en la vista previa, cada animación es un botón que dice si es la que está «En el chat» y se elige con Enter. Contraste: 0 textos por debajo de 4,5:1 (34 medidos en la fila con doce tuyas y más de 20 en la vista previa). Capturas: `test-results/msc-ajustes-doce.png` y `msc-vista-previa.png`.

**Seguridad (P2).** Por lectura y con las pruebas: la mascota se muestra siempre como imagen (no corre nada ni pide nada afuera, S-15) desde `mascota://`, con su política sin red; el protocolo sirve solo las de Iridium por su nombre exacto y las tuyas por el nombre de su carpeta (`Mascota N`), sin poder salir de `Mascotas`; lo que no pasa el repaso no se sirve, y el chat sigue con la última versión limpia. Borrar va a la papelera de Windows.

**Rendimiento.** Ajustes con las cuatro de Iridium y doce tuyas abre en medio segundo (471 y 645 ms en dos vueltas); cambiar de animación no vuelve a pedir la imagen (S-15: 7 a 15 ms, 0,6 % de CPU).

**Verificado:** `pnpm typecheck`; Vitest de mascotas 44 (`mascotas.test.ts`, con tres casos raros nuevos, y `ms2-mascota-propia.test.ts`); Vitest entero 2.518 (fallaron por tiempo tres de actualizaciones con la PC cargada, `q290`, `t128` y `t132`, que solas pasan: 35/35); Playwright de mascotas 8/8 con lo último armado; biome sin errores en lo tocado.

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `04-ux.md` › W-12 | La mascota en la línea de lo que hace la IA y sola al terminar el turno (MS-W1) | D-337 | sí (2026-12-14, D-351) |
| `04-ux.md` › W-17 y `modulos/apariencia/ux.md` › AJ-W1 | Apariencia suma Mascota (MS-W2) | D-336 | sí (2026-12-14, D-351) |
| `05-arquitectura.md` › Modelo de datos, Seguridad y Stack | `mascota` en `config.json`, la carpeta `Mascotas`, el protocolo `mascota://` y `@xmldom/xmldom` declarada | D-352 | sí (2026-12-14, MS-I1: `mascota`, el protocolo y la librería; 2026-12-15, MS-I2: la carpeta `Mascotas`) |
| `modulos/diseno/ux.md` › Las piezas | PZ-20 a PZ-22 | D-351 | sí (2026-12-14) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| MS-I1 | La mascota en el turno, con las cuatro de Iridium, y elegirla en Ajustes › Apariencia › Mascota | hecho (probada en Q-508, 2026-12-15) |
| MS-I2 | Crear la mía: su carpeta y su conversación, la vista previa de las diez, Usar esta mascota, Editar con la IA y Borrar | hecho (probada en Q-511, 2026-12-19) |

## Log de iteraciones
### MS-I2, Crear la mía — 2026-12-15 (avance solo, T-239)
- **Criterios de aceptación** (de `ux.md` › MS-4, MS-5, MS-9, MS-W2 a MS-W4; escritos al cerrar la construcción y antes de pasárselos al evaluador, no al empezarla):
  1. En Ajustes › Apariencia › Mascota, después de las mascotas va «Crear la mía», con el borde punteado.
  2. Crear la mía cierra Ajustes y abre la carpeta nueva en su pestaña («Mascota nueva»): la barra de secciones tiene solo Mascota y Archivos; la vista previa vacía dice «Todavía no hay dibujo…» con Usar esta mascota apagado, y la conversación saluda «Cuéntame cómo quieres tu mascota: qué es, cómo se mueve y cómo se llama».
  3. Cuando la IA guarda el dibujo (`mascota.svg` en esa carpeta), la vista previa lo muestra sola, sin recargar: las diez animaciones en su cuadro con su nombre y cuándo se ve, y arriba «En el chat» a su tamaño real; tocar una la pone en «En el chat». La pestaña pasa a llevar el nombre de la mascota.
  4. Una animación que falta se ve como un hueco «Falta» con «Falta: se ve Pensando».
  5. Un dibujo con algo que no es dibujo (un programa, una imagen de afuera): la vista previa no lo muestra, dice qué sobra y Usar esta mascota queda apagado; «Pedirle a la IA que lo saque» deja el pedido citado en su conversación.
  6. Un dibujo que no se puede leer: el recuadro de error «El dibujo no se puede leer: quedó a medio escribir» con «Pedirle a la IA que lo arregle».
  7. Usar esta mascota la elige: el botón pasa a «En uso en el chat» y, mientras la IA trabaja, la mascota va en el chat; hasta elegirla, el chat sigue con la que estaba.
  8. En Ajustes, la tuya aparece con «tuya» debajo; con una tuya marcada aparecen Editar con la IA y Borrar; Editar con la IA cierra Ajustes y abre su carpeta con su conversación.
  9. Borrar pide confirmar en la misma fila («¿Borrar a Pancho? Se borran su dibujo y su conversación.») con «Borrar a Pancho» y «Cancelar»; al borrarla desaparece de la lista y, si era la elegida, el chat vuelve a Ninguna.
  10. Una tuya que no se puede mostrar se ve en Ajustes con el hueco y «no se muestra», no se puede elegir y, al marcarla, muestra su aviso con el pedido a la IA.
  11. Con una tuya elegida, si la IA la deja con algo que no es dibujo, el chat sigue mostrando su última versión limpia.
  12. Con «menos movimiento» de Windows, la vista previa muestra las diez quietas, cada una en su pose.
  13. *(tu ojo)* Crear una mascota con la IA de verdad: se entiende el camino y la vista previa ayuda a decidir.
- **Hecho:** la carpeta `Mascotas` en la de Iridium, una `Mascota N` por mascota con un número que no se usó nunca (`.ultima`), con `GUIA.md` (las diez, las reglas, lo que no se puede y de ejemplo una de las de Iridium) y `AGENTS.md` (`core/mascota.ts`, `infra/mascotas.ts`); `INSTRUCCION_MASCOTA`; el repaso al guardar guarda `limpia.svg` y el protocolo sirve las propias solo por el nombre de su carpeta (`?actual=1` para la vista previa). Cada carpeta es una conversación como la del tema (`deIridiumAparte` en `ipc/puente.ts`), con la pestaña con el nombre de la mascota, y la vigilancia avisa `mascotaCambio`. En la ventana, la sección Mascota (`secciones/proyecto/VistaMascota.tsx`, MS-W3 y MS-W4) y en Ajustes las tuyas, la rota, Crear la mía, Editar con la IA y Borrar con su confirmación (que cierra su pestaña y olvida sus conversaciones, `sesiones.olvidarRuta`).
- **Pruebas:** `tests/ms2-mascota-propia.test.ts` (14) y `tests/e2e/ms2-mascota-propia.spec.ts` (2, con capturas `ms2-*.png`); las de MS-I1, el tema y Ajustes siguen pasando.
- **Comprobado:** `evidencia/MS-I2.md`, por otra IA: 11 de 13 a la primera; Borrar falló (la mascota nueva reusaba la carpeta de la borrada y abría con su conversación, y la pestaña quedaba abierta), se arregló y en la segunda vuelta anduvo. Anotó dos detalles, también arreglados: el aviso al no poder borrar con la IA trabajando decía otro motivo, y Escape dejaba de cerrar Ajustes después de borrar.
- **Queda:** nada. Tu ojo, bien en Q-511 (2026-12-19). Tu pedido ahí, hecho: al pie de la conversación de una mascota tuya con el dibujo limpio y sin elegir, «Usar esta mascota» (`UsarDesdeConversacion` en `VistaMascota.tsx`; `tests/e2e/ms2-mascota-propia.spec.ts`, captura `q511-usar-desde-chat.png`). Y R-213: la línea «Esperando lo que dejó de fondo» lleva la mascota en la consola (`tests/e2e/ms1-mascota.spec.ts`, captura `r213-esperando-fondo.png`).
### MS-I1, la mascota en el turno — 2026-12-14 (avance solo, T-239)
- **Criterios de aceptación** (de `ux.md` › MS-W1 y MS-W2, escritos antes de mostrarlo al evaluador):
  1. En Ajustes › Apariencia, debajo de Tu tema, la fila Mascota ofrece Ninguna, Brote, Chispa, Nube y Tecla, cada una con su dibujo y su nombre; de entrada está marcada Ninguna.
  2. Al pasar el mouse (o con el foco) por una mascota, recorre sus animaciones, una cada segundo y medio, y dice debajo cuál muestra; al salir vuelve a dormida.
  3. Las flechas del teclado pasan de una opción a otra y la eligen.
  4. Elegir una la marca con el borde de lo prendido y queda guardada: al cerrar y abrir Iridium sigue elegida.
  5. Con una elegida, mientras la IA trabaja, la mascota va en la línea de lo que hace la IA, en lugar de la ruedita, con el texto al lado, y cambia de animación según el paso (Leyendo, Probando…).
  6. Al terminar dejando una pregunta, la mascota queda sola debajo de la respuesta en «Te espera».
  7. Al terminar bien sin pregunta, festeja unos segundos y se duerme; una conversación abierta ya terminada la muestra dormida.
  8. Con «menos movimiento» de Windows, la mascota se ve quieta, en su pose.
  9. Ninguna vuelve a la ruedita de siempre, sin mascota en el chat.
  10. *(tu ojo)* Se ve bien a su tamaño en el chat y acompaña sin distraer.
- **Hecho:** las reglas puras en `compartido/mascotas.ts` (las diez, qué paso de T-141 va a cuál, `animacionDelTurno`); el repaso por lista de lo permitido y servir con el tema y quieta en `main/core/mascota.ts` (`@xmldom/xmldom` 0.8.15 declarada); las de Iridium salen solas de `docs/diseno/pantallas/mascota-*.svg` (`infra/mascotas.ts`, sin lista; se les sumó `<title>`); el protocolo `mascota://` (`infra/mascota-protocolo.ts`, registrado en `main/index.ts`, atendido en `ipc/puente.ts` con los colores del tema actual) y `mascota:` en `img-src`; `mascota` en `config.json` (rota, Ninguna). En la ventana, `ui/Mascota.tsx` (la imagen, la huella del tema y «menos movimiento») y en `Conversacion.tsx` la línea «Trabajando», la del grupo en marcha y la que queda sola al terminar (`useFinDeTurno`: Festeja 3 s si se vio terminar, Te espera mientras la pregunta nueva siga sin responder, si no Dormida); Ajustes › Apariencia › Mascota en `marco/ajustes/AjusteMascota.tsx` (PZ-21, radios con flechas, recorre al pasar el mouse o con el foco).
- **Pruebas:** `tests/mascotas.test.ts` (27: la tabla de pasos, cada momento del turno, el SVG malo de S-15, uno roto, uno sin dos animaciones, el nombre largo, servir, el protocolo, las cuatro de Iridium y `config.json` roto) y `tests/e2e/ms1-mascota.spec.ts` (4, con capturas `ms1-*.png`); `tests/di1-diseno.test.ts` cuenta ahora 22 piezas. `pnpm test` entero pasó (2402).
- **Comprobado:** `evidencia/MS-I1.md`, por otra IA: 9 de 9 bien a la primera; lo que anotó (la línea va centrada, como la ruedita de siempre) no viene de la mascota.
- **Queda:** nada; tu ojo, bien en Q-508 (2026-12-15). Después, a tu pedido (R-211), la mascota del chat va al doble: 64 px.
