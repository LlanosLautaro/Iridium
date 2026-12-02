# Estado del módulo: En paralelo

**Tipo:** sección (el avance solo y las sesiones), con su parte en el framework
**Última actualización:** 2026-12-02
**Nivel de protección:** hereda P2

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-347 A, D-225) | `propuesta.md` |
| 2. Definición | hecho (Q-348 A, D-226) | `definicion.md` |
| 3. Investigación | hecho (`research/subagentes-y-paralelo.md`; lo de dos IA en el mismo repositorio, en la definición) | `../../research/subagentes-y-paralelo.md` |
| 4. UX | hecho para la parte 1 (D-227) | `ux.md` |
| 5. Diseño técnico | hecho para la parte 1 (D-229) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado para la parte 1 (usa piezas que ya existen) | — |
| 7. Construcción | en curso (PA-I1 hecha; PA-I2 construida, espera Q-354) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Definición aprobada (Q-348, D-226):** el avance solo trabaja también mientras usás Iridium («Solo cuando no uso Iridium» apagado de entrada), hasta 2 pasos a la vez en proyectos distintos, nunca en el que usás. Términos sumados al glosario.
**UX y diseño técnico de la parte 1 (D-227, D-229):** el mismo motor con una lista de pasos en marcha, uno nuevo por minuto como mucho, las reservas restadas antes de elegir y el proyecto que usás apartado 10 minutos.
**PA-I1 hecha (2026-12-02):** el motor ya toma hasta «A la vez» pasos en proyectos distintos, también mientras usás Iridium, sin tocar el proyecto abierto; los dos ajustes en Capacidades.
**PA-I2 construida (2026-12-02):** la tarjeta de Inicio dice «▶ Avanzando sola · <el paso>», la cabecera cuenta cuántos, el menú de la tarjeta tiene **Frenar el avance** y el aviso al volver ya no cuenta lo que pasó con vos delante. Espera tu prueba de una tarde (Q-354).

## Ruta
- [x] Aprobar la propuesta y el orden de las tres partes (Q-347)
- [x] Aprobar la definición: si avanza solo mientras usás Iridium y cuántos a la vez (Q-348)
- [x] La UX de la parte 1: los ajustes, la tarjeta de Inicio y el aviso (D-227)
- [x] El diseño técnico de la parte 1: la cuenta de los pasos en marcha, las reservas y lo que cambia del motor (D-229)
- [x] El motor con varios a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155, PA-I1)
- [ ] Probar una tarde con el avance prendido: la tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155, PA-I2, Q-354)
- [ ] Que cada frente diga qué toca y la IA marque cuáles pueden ir a la vez (T-158, mediano)
- [ ] Decidir cómo dos IA no se pisan en el mismo proyecto: copias aparte y los documentos compartidos (T-157, mediano)
- [ ] Dos frentes del mismo proyecto a la vez, cada uno con su IA (T-157, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `02-definicion.md` › Glosario | A la vez, Reserva, Toca | D-226 | sí |
| `decisiones.md` › D-021 | Varias conversaciones en un mismo proyecto, una por frente (parte 3) | D-224 | no (al llegar a T-157) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PA-I1 | El motor con varios pasos a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155) | hecho |
| PA-I2 | La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155) | en curso (construida; espera Q-354) |

## Log de iteraciones
### PA-I1 — El motor con varios a la vez (2026-12-02)
- **Hecho:** `AvanceSolo` lleva una lista de pasos en marcha (uno por proyecto) en vez de uno; cada mirada anota lo gastado de cada uno que terminó y toma a lo sumo uno nuevo. `puedeMirar` cuenta los suyos contra «A la vez»; con «Solo cuando no uso Iridium» vuelve a pedir los minutos sin usar y ninguna sesión del usuario. `reservado()` resta lo de los que están en marcha antes de elegir. «El proyecto que usás»: `UsoDeIridium` anota el proyecto abierto en pantalla (el `abierto` de las preferencias, y el de al abrir Iridium) cada vez que se toca el teclado o el mouse, y la fila lo saca por 10 minutos; también saca todo proyecto con una sesión en marcha. Ajustes › Capacidades › Avance solo: «A la vez» (1 a 4) y «Solo cuando no uso Iridium», con los minutos sin usar colgando de él; la explicación nueva. Un `config.json` de antes toma 2 y apagado sin tocar lo demás.
- **Pruebas:** Vitest `tests/en-paralelo.test.ts` (15: los ajustes de entrada y su rango, las condiciones con 0, 1 y 2 en marcha y el interruptor de las dos maneras, las reservas con los ejemplos de la definición, el borde de los 10 minutos, y el motor con Alfa abierta: toma Beta, a la mirada siguiente Gamma, nunca Alfa; con un grande en marcha el mediano espera; con 1 y el interruptor prendido, como antes); las de antes (`fs2-avance`, `fs4-revision`) corren con «1 a la vez, solo sin usar» y pasan igual. Playwright `tests/e2e/en-paralelo.spec.ts` (los dos ajustes, y Beta y Gamma «Trabajando» a la vez con Alfa abierta y el mouse moviéndose), más `fs1` y `fs2` del avance solo: 6/6.
- **La PC** (`tools/medir-paralelo.ts`, sesiones reales quietas, sin gastar): 1 sesión ≈ 260 MB, 2 ≈ 400 MB, 4 ≈ 780 MB (unos 200 MB cada una) y casi nada de procesador (1 s de procesador cada 10 s con las 4). En esta PC (32 GB, 16 procesadores) 4 no pesa: el tope queda en 4. No cuenta lo que gasta una sesión trabajando (las herramientas que corre), que es el trabajo mismo.
- **Visto en la prueba:** con dos a la vez y el usuario delante, el aviso «Mientras no estabas» aparece igual: lo arregla PA-I2 (D-229 › 7).

### PA-I2 — Lo que se ve (2026-12-02)
- **Hecho:** `FichaSesion.avance` con el texto del paso («tus respuestas» para la Bandeja), que pone `Conversaciones.seguir` con el `paso` que le pasa el motor y se va cuando el usuario le escribe a esa conversación. La tarjeta muestra «▶ Avanzando sola · …» (cortado con «…», entero al pasar el mouse y para el lector de pantalla) en vez de «Trabajando»; la cabecera de Inicio, «N avanzando solas»; el menú de la tarjeta, **Frenar el avance** (el detener de siempre). `arranques.json` anota `termino`, `ausente` y `ausenteAlTerminar`; el aviso al volver deja afuera lo del avance que empezó y terminó con el usuario delante (los renglones de antes entran como antes).
- **Cambios contra el diseño:** si estabas se anota como dos marcas, con 5 minutos o los minutos sin usar del avance si son menos (con «sin usar» en 2 minutos, lo tomado en tu ausencia no quedaba afuera); el «aprox.» espera a que el aviso muestre lo gastado, que hoy no muestra; el aviso sigue ordenado por cuándo empezó cada paso (D-229, ajuste).
- **Pruebas:** Vitest `tests/pa2-en-paralelo.test.ts` (9: la ficha con el paso mientras trabaja, sin él al terminar, en una sesión tuya o cuando le escribís; el texto que le pasa el motor; lo que anota al terminar; cuándo estás ausente; qué entra al aviso, con los renglones de antes y el Arranque como antes). Playwright `en-paralelo.spec.ts` suma Inicio con dos «Avanzando sola», la cabecera, Frenar el avance desde el menú y ningún aviso con el usuario delante (captura `test-results/pa2-inicio.png`); `fs2-avance.spec.ts` corre ahora con «1 a la vez, solo sin usar», lo que prueba. Con `fs1`, `fs3` y `pa4-capacidades`: 15/15. Vitest completo: 1255 en verde; la de T-128 falla con todo junto y pasa sola.

## Próximo paso
Esperar Q-354 (la prueba de una tarde con el avance prendido). Con la respuesta: PA-I2 a `hecho`, T-155 a `hecho`, y la calidad de la parte 1 (paso 8) antes de seguir con T-158.
**Leer antes:** `docs/respuestas/Q-354.md` y este archivo › Log de iteraciones › PA-I2.
