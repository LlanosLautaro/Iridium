# Estado del módulo: Revisión de la app

**Tipo:** producto hermano (extensión del navegador; la recibe Iridium)
**Última actualización:** 2027-01-02
**Toca:** `extension/` · `src/main/core/revision/` · `src/main/app/revision/` · `src/main/infra/revision/` · `src/compartido/revision.ts` · `src/renderer/secciones/proyecto/Revision.tsx`
**Nivel de protección:** hereda P2. Iridium escucha a la extensión solo en `127.0.0.1:47321` y solo con su origen (`diseno-tecnico.md` › Seguridad).

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (D-012, D-046) | `propuesta.md` |
| 2. Definición | hecho (D-047; aprobada en Q-68) | `definicion.md` |
| 3. Investigación | hecho (S-3) | `investigacion.md` |
| 4. UX | hecho (Q-69, D-049) | `ux.md` |
| 5. Diseño técnico | hecho (D-048) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (Q-69, D-049) | `ui/vista-revision.html` + `DESIGN.md` › Revisión de la app |
| 7. Construcción | hecho (R-I1 y R-I3 aprobadas en Q-70; R-I2 validada en Q-108) | este archivo; log en `07-construccion.md` › R-I1, R-I2 y R-I3 |
| 8. Calidad | hecho (con el hito 8, `08-calidad.md`; portón aprobado en Q-108) | este archivo |
| 9. Lanzamiento | hecho (con el hito 9, `09-lanzamiento.md`; portón aprobado en Q-111) | este archivo |

## En qué estamos ahora
Construcción y calidad completas: R-I2 quedó validada con tu recorrido (Q-108) y la prueba intermitente de Electron era un caso real, arreglado (Defecto 7: con la PC ocupada un comentario podía salir sin archivo ni línea). Lanzado con el hito 9 (Q-111, 2026-11-02): el módulo está en uso y sigue con la operación del proyecto (hito 10). 2026-11-05: tercer estado «anotado» para lo que queda en un plan sin hacer (R-9, D-088). 2026-11-20: la línea «Página» se guarda corta, sin las carpetas de la PC (T-34, D-082); los comentarios viejos de este repo, pasados. 2026-12-09: F8 en las apps Tauri 2 (D-320), probado por el usuario en una app suya (Q-469): todo anduvo. 2026-12-22: un comentario ya no guarda los nombres de tus otros proyectos ni la carpeta de proyectos en lo que copia de la pantalla (T-301, D-381); los 17 de este repo, limpiados. 2027-01-01: Iridium ya no se llena de memoria con varios frentes a la vez (T-455, `evidencia/T-455.md`): con cinco, lo que queda en uso bajó de más de 600 MB a unos 96. No se pudo probar que los cierres del 27 y del 31 fueran por esto, aunque el error y las cifras coinciden; si vuelve a pasar, lo dice el registro del día («Memoria alta»). 2027-01-01: con varias IA trabajando, la ventana ya no vuelve a pedir lo mismo con cada renglón (T-457, `evidencia/T-457.md`).

## Ruta
- [x] Comentar la app con F8 y recibirlo en Iridium
- [x] Guardar la página del comentario con su ruta corta (T-34)
- [x] F8 en las apps Tauri (D-320; probado en una app tuya, Q-469)
- [x] F8 en apps Tauri con datos privados: sin captura, sin texto y con interruptor (T-319, D-400)
- [x] Que un comentario no guarde nombres de tus otros proyectos, y limpiar los que ya están (T-301, D-381)
- [x] Que Iridium no se cierre solo por falta de memoria (T-455)
- [x] La prueba de conversaciones que fallaba siempre (T-465, E-212)
- [x] Que la ventana no pida de más con varias IA trabajando (T-457, E-208)
- [ ] F8 en juegos y programas sin página web (T-346, mediano, sola)
- [ ] Comentar un segundo de un video, con una marca sobre la imagen (T-491, mediano, depende; cuando esté PR-I11 de Preguntas, E-241)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` | C-36 a C-39 pasan a *Must* | D-046 | sí |
| `07-construccion.md` | El módulo va antes de I-5 | D-046 | sí |
| `02-definicion.md` | C-36: web o Electron; dos términos nuevos en el glosario | D-047 | sí |
| `00-idea.md` | Electron deja de ir a «Ideas para después» | D-047 | sí |
| `05-arquitectura.md` | Spike S-3; requisito de seguridad del puerto | D-047 | sí |
| `04-ux.md` | Ícono Revisión en la barra del proyecto | D-046 | sí |
| `05-arquitectura.md` | Comentario y `revision.json` en el modelo; `docs/revision/` en Seguridad; `extension/` en el repo; `trace-mapping` en el stack | D-048 | sí |
| `ux.md` (del módulo) | H-R6: la IA se entera por la instrucción y la guía, no por el `CLAUDE.md` | D-048 | sí |
| `ux.md`, `diseno-tecnico.md`, `DESIGN.md` (del módulo) | Sin barra; F8; aviso al entrar | D-049 | sí |
| `diseno-tecnico.md` (del módulo) | Permiso de la extensión sobre todos los sitios, solo para la captura; `/estado` por `POST` | D-050 | sí |
| Guía `hitos-desarrollo-app` | Regla y línea de `CLAUDE.md` sobre `docs/revision/` | D-048 | sí (2026-10-29) |
| Guía `hitos-desarrollo-app` | La línea del ayudante en las apps Electron, desde el hito 7 | D-051 | sí |
| otras apps | La línea en su proceso principal (D-085 y D-056 de cada uno) | D-051 | sí |
| otra app, guía, `diseno-tecnico.md` › Seguridad | La línea también en la versión armada (D-057 de otra app) | D-052 | sí |
| `diseno-tecnico.md` (del módulo) | R-I2: el mensaje en `compartido/`, con la línea de cómo cerrarlo; «enviado» antes de mandarlo; contador sin evento propio; volver a preguntar a Iridium al abrir la tarjeta | — (precisiones) | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| R-I1 | Comentar en el navegador: extensión, receptor, `R-n` con archivo, línea y captura, proyecto, cola | hecho, aprobada (2026-10-29, Q-70) |
| R-I2 | Revisión en Iridium (con la detección y Pedírselo a la IA de R-I3), Enviar ahora, mensaje en la conversación, instrucción a la IA | hecho, validada (2026-11-02, Q-108) |
| R-I3 | Electron: ayudante, captura, proyecto y la línea en las apps (adelantada, D-051) | hecho, aprobada (2026-10-29, Q-70) |

## E-193: Iridium no se cae por memoria (T-455)
Criterios, escritos antes de arreglar (2026-12-31):
1. Hay una medición que se puede repetir (`docs/evidencia/T-455/`): la app con cinco frentes trabajando a la vez y documentos del tamaño de los de este repo dice la memoria de JavaScript del proceso principal antes y después del arreglo, con su pico y si vuelve a bajar.
2. Con el arreglo, en esa misma medición, el pico queda muy lejos del techo de 4 GB y no crece con la cantidad de avisos que llegan juntos.
3. Una prueba automática falla si se vuelven a apilar las lecturas que causaban el pico.
4. Con la app abierta, cuando la memoria del proceso principal sube mucho, el registro lo dice con la de JavaScript, la de objetos grandes y la total, y con lo que se estaba leyendo y qué IA trabajaban; al bajar y volver a subir lo dice de nuevo, y no llena el registro.
5. Las preguntas sin responder, las pestañas de los frentes y el Mapa siguen mostrando lo mismo, también justo después de responder una pregunta.
6. Lo que no se pudo demostrar está dicho en `docs/evidencia/T-455.md`.

## E-212: la prueba de conversaciones que falla siempre (T-465)
Criterios, escritos antes de arreglar (2027-01-01):
1. La prueba «si Iridium se cierra a la mitad de un turno…» falla antes del arreglo y pasa diez veces seguidas después.
2. Conserva todas sus comprobaciones, y sigue fallando si Iridium deja de guardar que el turno cortado ya no está en curso.
3. Pasan enteros `tests/app-conversacion.test.ts`, `tests/t455-memoria.test.ts` y `tests/t184-salud.test.ts`; `pnpm typecheck` y `pnpm lint`, bien.
4. El arreglo de memoria de T-455 queda igual: `src/` no cambia.
5. Está dicho si el usuario podía notar la falla en la app.

**Resultado (2027-01-01):** estaba mal la prueba, no Iridium; `src/` no cambió. La ayuda `escrito()` esperaba un campo privado de `ArchivoSesiones` (`escribiendo`) que T-455 quitó; como lo leía salteando los tipos, nada avisó: no esperaba y leía el disco antes de tiempo. Ahora la prueba usa `RegistroQueSeEspera`, que recuerda cada guardado sin mirar adentro. **En la app no se podía notar:** la comprobación de «usada afuera» siempre pasó, y el cambio llega al disco un instante después. Informe: `evidencia/T-465.md`.

## E-208: la ventana no pide de más (T-457)
Criterios, escritos antes de arreglar (2027-01-01):
1. Una medición que se puede repetir (`docs/evidencia/T-457/medir.mjs`) cuenta los pedidos por minuto de «Ahora», de las copias y de los chats terminados, con la app abierta en Frentes y cinco IA de mentira escribiendo, antes y después.
2. Mientras las cinco escriben y nada más cambia, esos pedidos no crecen con los renglones: quedan los del reloj de «Ahora» y los de un cambio real.
3. La conversación, las pestañas y el Mapa del mismo proyecto comparten un solo pedido y un solo reloj.
4. Un cambio real (una IA que empieza o termina, un encargo nuevo, un documento que cambia el nombre de un frente) se ve sin tocar nada, tan rápido como antes.
5. Una prueba automática falla si vuelven a pedirse de más, y otra muestra que un cambio real llega a la pantalla.
6. Las marcas, las pestañas y Frentes se ven igual que antes.

**Resultado (2027-01-01):** los seis, comprobados por otra IA. La conversación, las pestañas y Frentes comparten una lectura por proyecto (`lectura.ts`), e Iridium avisa de las copias y de los encargos solo si cambió lo que se muestra (`puente.ts`). Con cinco IA escribiendo, de unos 9.600 pedidos por minuto a ninguno fuera del reloj de 30 segundos. Salvedad: el nombre nuevo de un frente tarda unos 0,3 s en verse; con las cinco escribiendo sin parar antes tardaba 0,1, y sin nadie escribiendo no llegaba a la pestaña. De paso aparecieron tres pruebas de ventana que ya fallaban (T-471). Informe: `evidencia/T-457.md`.

## Próximo paso
Lo que sigue en la Ruta: F8 en juegos y programas sin página web (T-346).
**Leer antes:** T-346 en `trabajo.md`.
