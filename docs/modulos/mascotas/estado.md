# Estado del módulo: Mascotas

**Tipo:** sección (una mascota animada que acompaña el turno de la IA y se mueve según lo que hace; R-193)
**Última actualización:** 2026-12-14
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/` · `src/main/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-486 A, D-336; Q-487 A, D-337) | `propuesta.md` |
| 2. Definición | hecho (2026-12-13, con D-336 y D-337) | `definicion.md` |
| 3. Investigación | hecho (2026-12-13, S-15) | `investigacion.md` |
| 4. UX | hecho (2026-12-14: aprobada en Q-500 con las cuatro de Iridium, provisorias; D-351) | `ux.md` |
| 5. Diseño técnico | hecho (2026-12-14, D-352) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (2026-12-14: PZ-20 Mascota en la línea, PZ-21 Opción de mascota y PZ-22 Cuadro de animación, en las maquetas `mascotas-*.html`) | `docs/diseno/piezas.css` |
| 7. Construcción | en curso (MS-I1 hecha, espera tu ojo en Q-508; sigue MS-I2, sola) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-14, la mascota en el turno** (MS-I1): en Ajustes › Apariencia › Mascota eliges Ninguna (como viene) o una de las cuatro de Iridium, que recorren sus animaciones al pasar el mouse. Elegida, va en lugar de la ruedita de «Trabajando» y cambia con lo que hace la IA; al terminar queda sola debajo de la respuesta: festeja y se duerme, o te espera si dejó una pregunta. Con «menos movimiento» de Windows queda quieta. Otra IA lo comprobó entero (`evidencia/MS-I1.md`); te queda mirarla, en Q-508. Sigue Crear la mía (MS-I2), sola.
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
- [ ] Crear la mía: su carpeta y su conversación, la vista previa de las diez, Usar esta mascota, Editar con la IA y Borrar (MS-I2, T-239, grande, sola)
- [ ] Mirar la mascota en el chat (Q-508)
- [ ] El diseño prolijo de las mascotas de Iridium, quizás tipo Live2D (T-273, grande, depende; después de la primera versión)

## Próximo paso
MS-I2, Crear la mía: la carpeta `Mascotas` con su guía y su conversación, la vista previa de las diez (MS-W3, MS-W4), Usar esta mascota, Editar con la IA y Borrar en Ajustes; con sus criterios escritos antes. Va sola.
**Leer antes:** `diseno-tecnico.md` › Crear la mía y editarla, El repaso de lo que sobra y Datos; `ux.md` › MS-9, MS-W2, MS-W3 y MS-W4; el log de MS-I1 (lo que ya está hecho).

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `04-ux.md` › W-12 | La mascota en la línea de lo que hace la IA y sola al terminar el turno (MS-W1) | D-337 | sí (2026-12-14, D-351) |
| `04-ux.md` › W-17 y `modulos/apariencia/ux.md` › AJ-W1 | Apariencia suma Mascota (MS-W2) | D-336 | sí (2026-12-14, D-351) |
| `05-arquitectura.md` › Modelo de datos, Seguridad y Stack | `mascota` en `config.json`, la carpeta `Mascotas`, el protocolo `mascota://` y `@xmldom/xmldom` declarada | D-352 | en parte (2026-12-14, MS-I1: `mascota`, el protocolo y la librería; la carpeta `Mascotas`, con MS-I2) |
| `modulos/diseno/ux.md` › Las piezas | PZ-20 a PZ-22 | D-351 | sí (2026-12-14) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| MS-I1 | La mascota en el turno, con las cuatro de Iridium, y elegirla en Ajustes › Apariencia › Mascota | en curso (hecha y comprobada por otra IA; espera tu ojo, Q-508) |
| MS-I2 | Crear la mía: su carpeta y su conversación, la vista previa de las diez, Usar esta mascota, Editar con la IA y Borrar | pendiente |

## Log de iteraciones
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
- **Queda:** tu ojo (Q-508); Crear la mía (MS-I2).
