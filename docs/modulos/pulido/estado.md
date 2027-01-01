# Estado del módulo: Pulido

**Tipo:** sección (atraviesa toda la app)
**Última actualización:** 2027-01-01
**Nivel de protección:** hereda P2.
**Toca:** `src/renderer/ui` · `src/renderer/marco` · `src/renderer/estilos` · `docs/diseno/piezas.css` · `docs/diseno/tokens.css`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (D-197) | `propuesta.md` |
| 2. Definición | hecho (Q-302) | `definicion.md` |
| 3. Investigación | descartado (no hay dominio de terceros) | — |
| 4. UX | hecho | `ux.md` |
| 5. Diseño técnico | hecho | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (la maqueta viva, probada en Q-302; el naranja, Q-303) | `docs/diseno/pantallas/pulido.html` |
| 7. Construcción | hecho (PU-I1 y PU-I2, probadas en Q-307, todo bien) | este archivo |
| 8. Calidad | hecho (2026-11-26: el movimiento no pone lenta la app; Q-307, nada se siente lento) | este archivo |
| 9. Lanzamiento | hecho (entra con Armar, como cada versión; 1.2.0, D-182) | este archivo |

## En qué estamos ahora
La primera tanda de la auditoría está hecha (E-182, 2026-12-31): la conversación larga va más liviana, los errores se leen sin texto de máquina, git se consulta una sola vez y un cambio de otro proyecto no relee tu Bandeja (T-417 a T-420).

Antes: auditoría hecha (E-163, 2026-12-31): qué hay repetido, qué sobra y qué es lento en toda la app, con doce arreglos en tandas chicas (`auditoria.md`).

Antes: toda la app usa un solo visor para ver en grande una imagen o una maqueta, en lugar de los tres que había (T-402, E-162, 2026-12-31, 1.20.0). Lo anterior, el acento, los colores y el movimiento, se probó en Q-307 (2026-11-26, 1.2.0).

## Ruta
- [x] Decidir cuánto color y cuánto movimiento lleva, y qué entra (Q-299, Q-300, Q-301)
- [x] Ver las animaciones y los colores en una maqueta viva, antes de pasarlos a la app (Q-302)
- [x] Elegir el color de lo que te espera: naranja (Q-303)
- [x] Color y movimiento en toda la app: el acento en lo activo, las tarjetas, el mapa que late, «corriendo», las casillas y lo que entra (PU-I1)
- [x] Elegir el acento en Ajustes y las pestañas que se corren al arrastrar una (PU-I2)
- [x] Probarlo en la app (Q-307)
- [x] Medir la calidad: la app no se pone lenta con el movimiento
- [x] Un solo visor para ver en grande en toda la app (T-402)
- [x] Buscar lo repetido, lo que sobra y lo lento en toda la app (E-163)
- [ ] Que el pie del visor no salga con letra de código (T-415, chico, sola)
- [x] Que una conversación larga no ponga pesada la app (T-417)
- [x] Leer los errores sin texto de máquina (T-418)
- [x] Que un cambio de otro proyecto no relea tu Bandeja (T-420)
- [x] Consultar git una sola vez, y solo lo que se ve (T-419)
- [ ] Una sola pieza para los 23 cuadros: Tab y Esc andan igual en todos (T-421, mediano, sola)
- [ ] Sacar lo que nadie usa (T-424, chico, sola)
- [ ] Pegar una imagen anda igual en el chat, la Bandeja e Ideas (T-423, mediano, sola)
- [ ] Ver por qué una charla larga todavía cuesta más que una corta (T-462, chico, sola)
- [ ] Que la sección Git no quede esperando para siempre (T-427, mediano, sola)
- [ ] Las funciones chicas repetidas, en un solo lugar (T-425, chico, sola)
- [ ] Que las fechas y los tamaños se escriban igual en la PC y en el celular (T-428, mediano, sola)
- [ ] Un índice de piezas y una prueba que avisa de lo repetido (T-426, chico, sola)
- [ ] Que los cuadros se cierren y nombren sus botones igual (T-422, chico, depende; cuando esté la pieza de los cuadros, T-421)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `decisiones.md` | una decisión nueva que corrige D-100, D-103 y D-108 en lo que toque | D-197 | sí |
| `docs/diseno/tokens.css`, `DESIGN.md`, `06-ui.md` | el acento, los colores de estado y las duraciones como tokens | D-197 | sí (2026-11-26, con PU-I2; también `04-ux.md` › Ajustes) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PU-I1 | Color y movimiento en las piezas y las secciones: el acento en lo activo, lo hecho apagado, el naranja, las tarjetas, el mapa que late, «corriendo», las casillas, lo que entra y el hover; sin seguir las animaciones apagadas de Windows | hecho (2026-11-25; probada en Q-307) |
| PU-I2 | El acento en Ajustes › Apariencia y las pestañas de la barra que se corren al arrastrar | hecho (2026-11-26; probada en Q-307) |

## Log de iteraciones
### E-182: primera tanda de la auditoría (T-417 a T-420) — 2026-12-31
**Criterios, escritos antes de construir:**
1. En una conversación de 200 turnos o más, mandar un mensaje no vuelve a dibujar los turnos anteriores, y la conversación se ve y se usa igual: desplegar el proceso o las herramientas de un turno viejo, ver los mensajes anteriores y seguir pegada al final.
2. Cuando un pedido falla, el cuadro o la sección dice solo el motivo: ni «Error invoking remote method» ni «Error:» adelante, tampoco al enviar una respuesta en la Bandeja.
3. Con Archivos ya abierto y otra sección a la vista, git se consulta solo al ritmo de la barra (cada 10 s); con Archivos o Git a la vista, cada 4 s y una sola consulta por vez para todos.
4. Las letras de Git en Archivos, la lista de la sección Git y el número de la barra siguen al día: al cambiar un archivo, al guardar un commit y al volver a la sección.
5. Cuando cambia otro proyecto, el que está abierto no relee sus preguntas ni las vuelve a dibujar, con la Bandeja o con Frentes abiertos.
6. Cuando cambia este proyecto (una pregunta nueva, una respuesta escrita afuera), la Bandeja y Frentes se ponen al día con una sola lectura, y lo que se estaba escribiendo no se pierde.

**Medido, antes y después** (`docs/evidencia/E-182/datos/`):

| Qué | Antes | Después |
|---|---|---|
| Trabajo por mensaje con 20 turnos | 103 ms | 80 ms |
| Trabajo por mensaje con 500 turnos | 717 ms | 196 ms |
| Consultas a git en 15 s, con todo abierto | 6 | 1 |
| Lecturas de la Bandeja cuando otro proyecto cambia 5 veces | 5 | 0 |
| Lo mismo, con Frentes también abierto | 10 | 0 |
| Lecturas cuando cambia este proyecto 5 veces, con las dos abiertas | 10 | 5 |

**Cómo quedó:** los turnos que no cambiaron se conservan (`turnos.ts`) y la hora de cada mensaje se arma de una forma más liviana (`ui/tiempo.ts`); los errores se limpian una sola vez (`src/preload/errores.ts`); un solo lector de git por proyecto (`lectorGit.ts`); y lo que no cambió de la lista y de las preguntas conserva su objeto (`conservar.ts`).

**No sirvió:** aislar cada mensaje (`contain`) ni saltear los que no se ven (`content-visibility`): las posiciones que recalcula el navegador son 19 de los 339 ms por mensaje que quedaban. Lo caro era escribir la hora de toda la charla.

**Pruebas:** las cuatro de `tests/e2e/e182-menos-trabajo.spec.ts` fallan con el código de antes y pasan con los arreglos. La de T-153 en `i5-git` fallaba 2 de 3 veces también en `dev`: prendía el interruptor antes de los 5 s que Iridium espera para volver a mirar; ahora los espera.

**Queda:** con 500 turnos cada mensaje cuesta 2,4 veces lo que con 20 (antes, 7). T-417 pedía que fuera parecido.

**Informe del evaluador:** `docs/evidencia/E-182.md`. Andaban 5 de 6. Falló el 2: en Nuevo proyecto el motivo salía con «Error:» en el medio. Está arreglado en `src/main/app/creacion.ts` y lo cubre `tests/t418-nuevo-proyecto.test.ts`, sin otra mirada (D-480). De paso vio que un archivo nuevo no aparece en Archivos (T-461).

### E-163: auditoría de lo repetido y lo lento — 2026-12-31
**Criterios, escritos antes de empezar:**
1. Diez hallazgos de `auditoria.md` tomados al azar son ciertos al abrirlos en el código: están donde dice, y la diferencia entre los repetidos está bien contada.
2. Lo que figura como «nadie lo usa» no se usa de verdad: tampoco por nombre, desde las pruebas, el celular, la extensión, las herramientas o los plugins.
3. Dos mediciones repetidas como dice el documento dan un número parecido.
4. Buscando por su cuenta, el evaluador no encuentra un repetido importante que la auditoría no nombre.
5. Cada arreglo propuesto como trabajo tiene su `T-n`, su paso en la ruta de su frente y su tamaño, y las tandas no cambian los mismos archivos a la vez.
6. Arriba de todo está lo más importante, en palabras del usuario, y la tabla va ordenada por lo que gana él contra el riesgo y el tamaño.
7. `revisar_formatos` no da avisos, y el código de la app y sus dependencias quedan como estaban.

**Informe del evaluador:** `docs/evidencia/E-163.md`. Dos vueltas: 6 de 7 andan. El 1 terminó fallando por dos cuentas cortas (tamaños y fechas), que se corrigieron después sin otra mirada. La primera encontró que faltaban las fechas (T-428).

### T-402: un solo visor para ver en grande — 2026-12-30 (E-162)
**Criterios, escritos antes de construir:**
1. Un clic abre la imagen en el mismo visor desde cada lugar: un documento de Docs, el chat (lo que nombra la IA, y la foto adjunta antes y después de mandarla), la Bandeja (la imagen que cita una pregunta y la pegada en una respuesta), Ideas (la pegada en el campo y la de la nota), Archivos, la Tienda, la vista previa de Publicar en la tienda y el detalle de un comentario de la Revisión.
2. En el visor, la rueda acerca hacia el mouse, acercada se arrastra, y Maximizar la lleva a toda la ventana y Achicar la vuelve.
3. Con varias, las franjas de los costados y las teclas ← y → pasan de una a otra, el pie dice «2 de 3», y en la primera y la última la franja que no tiene a dónde ir se apaga sin cerrar nada.
4. Esc cierra solo el visor (lo que está debajo sigue abierto) y un clic fuera de la imagen también; el foco vuelve a la imagen que se tocó o, si se pasó a otra, a la última que se miró.
5. Una maqueta citada en la Bandeja o nombrada en el chat se abre viva en ese mismo visor (se puede tocar), con acercar y maximizar, y «Abrir en Diseño» la abre en Diseño.
6. Un texto pegado y un informe de avance se siguen leyendo en el visor, sin botones de acercar.

**Los lugares, con lo que usaba cada uno y lo que usa ahora:**

| Lugar | Antes | Ahora |
|---|---|---|
| Imágenes de un documento (Docs, Bandeja, chat, Biblioteca), las que cita una pregunta, la captura de un plugin, las pegadas en una respuesta o en Ideas, Archivos | el visor de los adjuntos, de a una | el visor, con ← y → entre las del mismo texto o fila |
| Fotos adjuntas en el chat, antes y después de mandarlas; imágenes de la nota de una idea | el visor de los adjuntos, de a una | el visor, con ← y → |
| Texto pegado, cita mandada, informe de avance | el visor de los adjuntos | el visor (se lee, sin zoom) |
| Maquetas citadas en la Bandeja y nombradas en el chat | `MaquetaGrande`, aparte y sin zoom | el visor, vivas, con acercar y maximizar |
| Capturas de una app en la Tienda | `CapturaGrande`, aparte y sin zoom | el visor |
| Vista previa de Publicar en la tienda | no se agrandaba | el visor |
| Detalle de un comentario de la Revisión | no se agrandaba | el visor |

**Lo que queda distinto, y por qué:** la maqueta grande de Diseño es una sección, con versiones, dirección y comentarios (F8); la captura en la lista de la Revisión y en la tarjeta del chat es parte del botón que abre el comentario; la tira chica de Publicar se ordena arrastrando, y al lado está la vista previa que sí se agranda; la imagen de un sitio citado o de un enlace lleva al sitio; el «Visor» de Git y el de Archivos son el panel donde se lee un archivo; los íconos, los perfiles y la mascota no son para mirar en grande. El celular sigue con el suyo, con gestos.

**Cómo quedó:** `ui/Visor.tsx` (el visor y `useVisor`), `ui/zoomDelVisor.tsx` (acercar) y `ui/MaquetaViva.tsx`; la pieza «El visor» está en el design system. Un video o un modelo 3D (T-401) es un tipo más de contenido. `tests/t402-un-solo-visor.test.ts` falla si una pantalla vuelve a mostrar algo en grande por su cuenta: probado con los dos visores viejos.

**Comprobado** por otra IA en dos vueltas (`evidencia/T-402.md`). Lo que encontró: con varias fotos del chat, el foco volvía a la primera; arreglado. En la nota de una idea, el foco vuelve a la hoja y no a la imagen, a propósito: la hoja es lo que se escribe, y el cursor sigue donde estaba. En la segunda vuelta vio que, en una nota larga, la imagen quedaba fuera de la vista al cerrar: arreglado después, con su prueba en `id1-ideas-proyecto` (nadie más lo volvió a mirar).

**Para probar Esc sobre una maqueta viva:** el Esc de Playwright va directo a la página de la maqueta y no pasa por Iridium, y `getAllWindows()[0]` puede ser la ventana escondida que dibuja las miniaturas. Se manda con `sendInputEvent` a `app.browserWindow(win)`, como en `t222`.

### Cierre — 2026-11-26
- Q-307 volvió con todo marcado: el acento y su brillo, los colores de las tarjetas, el radar de Frentes, «corriendo», lo que entra, elegir el acento y las pestañas que se corren; nada se siente lento ni recargado. Con la calidad ya medida, el frente queda `hecho` y la versión sube a 1.2.0 (D-182).

### Calidad: el movimiento no pone lenta la app — 2026-11-26 (el avance solo)
- **Herramienta nueva, `tools/medir-movimiento.ts`:** abre la app de `pnpm build` con el motor falso y una carpeta armada en una temporal (los docs de Iridium como Alfa y doce proyectos de muestra) y mide cada pantalla con el movimiento y sin él: cuadros por segundo, el cuadro más largo y el procesador de toda la app; anota qué animaciones corren y qué mueven.
- **Antes del arreglo:** los cuadros, iguales con y sin movimiento (144–145 por segundo, el peor de 7 ms) en el inicio, Frentes con el paso que late, Frentes con un script corriendo y Docs desplazándose. El procesador en reposo: 0 % quieta, 1 % con el radar del Mapa, 2,4–2,9 % con «corriendo». Una de las cuatro animaciones que no paran, la luz que cruza «corriendo», movía el fondo y redibujaba la barra en cada cuadro.
- **Arreglo:** la luz es ahora una franja que se corre y se desvanece (solo `transform` y `opacity`, como el radar y el punto que late), en la app y en la pieza del design system; se ve igual. Con «corriendo», el procesador bajó a 1,2 %; los cuadros, iguales.
- El radar del Mapa no corre fuera de Frentes (lo que no se ve no late). La ventana escondida o minimizada la frena Chromium.
- **Prueba nueva** en `tests/estilos.test.ts`: lo que late sin parar mueve solo `transform` y `opacity` (falla con la luz vieja). Vitest 1120 (1 omitida), Playwright de las consolas y de Frentes, typecheck y lint en verde.

### PU-I2 — 2026-11-26
- **El acento en Ajustes › Apariencia**, arriba del ancho de lectura: Cian (el que viene), Verde, Azul y Violeta, cada uno con su muestra de color (la muestra es un estado nuevo de los Filtros, PZ-6, en la maqueta y en la app). Cambia en el momento en toda la app y se recuerda (la preferencia `acento`; una rota vuelve a cian). La app pone `--acento` en la raíz; el brillo y el fondo tenue salen de ahí.
- **Las pestañas de la barra de proyectos se corren** al arrastrar una, como en la maqueta: la arrastrada sigue al mouse en el acento con su brillo, sin salirse de la barra; las que pasa se corren a dejarle lugar; al soltar queda ahí y el orden se guarda como antes (R-102). Escape la vuelve a su lugar. Arrastra recién pasados 5 px, así un clic sigue eligiendo la pestaña, y el clic al soltar no la abre. Reemplaza al arrastre de Windows, que mostraba una copia fantasma y una raya.
- `DESIGN.md`, `06-ui.md` y `04-ux.md` › Ajustes, al día con el acento, los estados, el naranja y el movimiento.
- **Pruebas:** dos de Playwright nuevas o ampliadas (`ap1-ajustes`: elegir Violeta cambia el color de la sección elegida y sigue al volver a abrir; `r102-r104-bandeja`: mientras arrastrás la otra se corre, Escape la vuelve, y un clic sigue eligiendo). Capturas `pu2-acento.png` y `pu2-pestanas-arrastrando.png`.

### PU-I1 — 2026-11-25 (el avance solo)
- **Piezas** (`docs/diseno/piezas.css` y la copia de la app, iguales): el punto en el acento (`.punto.acento`) y el naranja con brillo; `.punto.del-color` para el estado de una tarjeta; la casilla con su golpe y `.casilla.por-hacer`, que apaga el texto al marcarla (las casillas de la Bandeja); el menú, el cuadro y la ventana entran en un cuarto de segundo; filas, botones, pestañas y menús cambian de fondo con `--dur-hover`; en el Camino, lo hecho en verde apagado (R-111) y el paso que sigue en el acento con su radar.
- **Marco:** la sección elegida en el acento con su brillo (también la rayita); el punto de la Bandeja y el del inicio en el acento si algo espera sin frenar, naranja si frena; el de la Revisión sigue gris (espera a la IA).
- **Tarjetas:** el estado y su punto en su color (en uso, en desarrollo, idea, en rescate, para eliminar); pausado, descontinuado y archivado en gris. En rescate ahora también lleva su punto.
- **«▶ N corriendo»** en el acento; con las consolas plegadas, el punto que late y la luz que cruza y se desvanece (R-112). Los avisos de la esquina entran desde la derecha.
- **Sin seguir las animaciones apagadas de Windows:** fuera los cinco `prefers-reduced-motion`. Dos pruebas nuevas en `tests/estilos.test.ts`: ninguna hoja lo vuelve a poner y ninguna escribe una duración a mano.
- La maqueta `pulido.html` usa ahora las piezas (solo le queda lo propio de la muestra). En `.impeccable/config.json`, el brillo, el pulso y la luz quedan permitidos en las piezas, el marco y las consolas, como en la maqueta (Q-299, Q-300).

## Preguntas abiertas
Ninguna.

## Próximo paso
La ruta, en orden: el pie del visor (T-415) y después la tanda 2 de `auditoria.md` › Los arreglos, en orden, desde la pieza única de los cuadros (T-421). La tanda 1 está hecha (E-182). T-422 va como dice D-472.
**Leer antes:** este archivo y, de `auditoria.md`, la tabla de los arreglos y lo que nombra el trabajo que toque.
