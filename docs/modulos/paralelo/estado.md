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
| 7. Construcción | en curso (PA-I1 hecha; sigue PA-I2) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Definición aprobada (Q-348, D-226):** el avance solo trabaja también mientras usás Iridium («Solo cuando no uso Iridium» apagado de entrada), hasta 2 pasos a la vez en proyectos distintos, nunca en el que usás. Términos sumados al glosario.
**UX y diseño técnico de la parte 1 (D-227, D-229):** el mismo motor con una lista de pasos en marcha, uno nuevo por minuto como mucho, las reservas restadas antes de elegir y el proyecto que usás apartado 10 minutos.
**PA-I1 hecha (2026-12-02):** el motor ya toma hasta «A la vez» pasos en proyectos distintos, también mientras usás Iridium, sin tocar el proyecto abierto; los dos ajustes en Capacidades. Sigue PA-I2: la tarjeta de Inicio, Frenar y el aviso al volver (hoy el aviso sale aunque hayas estado delante).

## Ruta
- [x] Aprobar la propuesta y el orden de las tres partes (Q-347)
- [x] Aprobar la definición: si avanza solo mientras usás Iridium y cuántos a la vez (Q-348)
- [x] La UX de la parte 1: los ajustes, la tarjeta de Inicio y el aviso (D-227)
- [x] El diseño técnico de la parte 1: la cuenta de los pasos en marcha, las reservas y lo que cambia del motor (D-229)
- [x] El motor con varios a la vez, las reservas, el proyecto que usás y los dos ajustes (T-155, PA-I1)
- [ ] La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155, PA-I2, mediano)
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
| PA-I2 | La tarjeta de Inicio, Frenar el avance y el aviso al volver (T-155) | en curso |

## Log de iteraciones
### PA-I1 — El motor con varios a la vez (2026-12-02)
- **Hecho:** `AvanceSolo` lleva una lista de pasos en marcha (uno por proyecto) en vez de uno; cada mirada anota lo gastado de cada uno que terminó y toma a lo sumo uno nuevo. `puedeMirar` cuenta los suyos contra «A la vez»; con «Solo cuando no uso Iridium» vuelve a pedir los minutos sin usar y ninguna sesión del usuario. `reservado()` resta lo de los que están en marcha antes de elegir. «El proyecto que usás»: `UsoDeIridium` anota el proyecto abierto en pantalla (el `abierto` de las preferencias, y el de al abrir Iridium) cada vez que se toca el teclado o el mouse, y la fila lo saca por 10 minutos; también saca todo proyecto con una sesión en marcha. Ajustes › Capacidades › Avance solo: «A la vez» (1 a 4) y «Solo cuando no uso Iridium», con los minutos sin usar colgando de él; la explicación nueva. Un `config.json` de antes toma 2 y apagado sin tocar lo demás.
- **Pruebas:** Vitest `tests/en-paralelo.test.ts` (15: los ajustes de entrada y su rango, las condiciones con 0, 1 y 2 en marcha y el interruptor de las dos maneras, las reservas con los ejemplos de la definición, el borde de los 10 minutos, y el motor con Alfa abierta: toma Beta, a la mirada siguiente Gamma, nunca Alfa; con un grande en marcha el mediano espera; con 1 y el interruptor prendido, como antes); las de antes (`fs2-avance`, `fs4-revision`) corren con «1 a la vez, solo sin usar» y pasan igual. Playwright `tests/e2e/en-paralelo.spec.ts` (los dos ajustes, y Beta y Gamma «Trabajando» a la vez con Alfa abierta y el mouse moviéndose), más `fs1` y `fs2` del avance solo: 6/6.
- **La PC** (`tools/medir-paralelo.ts`, sesiones reales quietas, sin gastar): 1 sesión ≈ 260 MB, 2 ≈ 400 MB, 4 ≈ 780 MB (unos 200 MB cada una) y casi nada de procesador (1 s de procesador cada 10 s con las 4). En esta PC (32 GB, 16 procesadores) 4 no pesa: el tope queda en 4. No cuenta lo que gasta una sesión trabajando (las herramientas que corre), que es el trabajo mismo.
- **Visto en la prueba:** con dos a la vez y el usuario delante, el aviso «Mientras no estabas» aparece igual: lo arregla PA-I2 (D-229 › 7).

## Próximo paso
Construir PA-I2: el `avance` de `FichaSesion` (el texto del paso, desde `Conversaciones.seguir`), el pie «▶ Avanzando sola · …» y **Frenar el avance** en la tarjeta de Inicio, «N avanzando solas» en la cabecera, `termino` y «aprox.» en `arranques.json` y la regla nueva de `paraElAviso` (solo lo que empezó o terminó con Iridium sin usar). Al terminar, la prueba del usuario (una tarde con el avance prendido) como `Q-n`.
**Leer antes:** `diseno-tecnico.md` › Las decisiones de este paso (puntos 6 y 7); `ux.md` › PA-3 y PA-4; `src/main/core/arranque.ts` (`paraElAviso`); `src/renderer/secciones/proyectos/Tarjeta.tsx`.
