# Estado del módulo: Mascotas

**Tipo:** sección (una mascota animada que acompaña el turno de la IA y se mueve según lo que hace; R-193)
**Última actualización:** 2026-12-13
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/` · `src/main/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-486 A, D-336; Q-487 A, D-337) | `propuesta.md` |
| 2. Definición | hecho (2026-12-13, con D-336 y D-337) | `definicion.md` |
| 3. Investigación | hecho (2026-12-13, S-15) | `investigacion.md` |
| 4. UX | en curso (2026-12-13: `ux.md`, cinco maquetas y las cuatro de Iridium dibujadas; espera Q-500) | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente (tres piezas nuevas: `ux.md` › Piezas de UI nuevas) | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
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
- [ ] Elegir las mascotas de Iridium y repasar la UX con su maqueta (T-239, Q-500, chico)
- [ ] El diseño técnico, con las tres piezas nuevas en el sistema (T-239, mediano, depende; después de tu elección)
- [ ] La construcción: la mascota en el turno, Ajustes › Apariencia › Mascota y Crear la mía (T-239, grande, depende; después del diseño técnico)

## Próximo paso
Con la respuesta a Q-500 (qué mascotas entran y el visto bueno de la UX): sacar las que no entren de las maquetas, aplicar los cambios a los documentos generales (la tabla de abajo), cerrar la UX y seguir con el diseño técnico.
**Leer antes:** `docs/respuestas/Q-500.md`, `ux.md` › Lo que elegí y se repasa con la maqueta y › Para el diseño técnico.

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `04-ux.md` › W-12 | La mascota en la línea de lo que hace la IA y sola al terminar el turno (MS-W1) | D-337 | no (con tu visto bueno de la UX) |
| `04-ux.md` › W-17 y `modulos/apariencia/ux.md` › AJ-W1 | Apariencia suma Mascota (MS-W2) | D-336 | no (con tu visto bueno de la UX) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones
