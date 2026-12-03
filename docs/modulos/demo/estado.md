# Estado del módulo: Demo

**Tipo:** sección (la primera vez que se abre Iridium)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/secciones/demo/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-374 A, D-250) | `propuesta.md` |
| 2. Definición | en curso | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Propuesta elegida (Q-374 A, D-250, 2026-12-03):** en vivo con la IA real y, sin sesión o si se corta, grabada sin IA. Pediste que el modelo no quede escrito fijo: la demo lista los modelos que hay en la PC y recomienda el más barato, así un modelo retirado no la rompe. Sigue la definición.
**Abierto el 2026-12-02 (D-234)** con T-82: una demo en vivo la primera vez que se instala Iridium, paso a paso, con un proyecto chico de prueba y un modelo barato (la nota, `docs/ideas/T-82.md`). Se apoya en Compartir (quien instala tu Iridium) y en Arranque (cómo empieza un proyecto).

**2026-12-03, la propuesta** (lo tomó el avance solo): seis pasos en vivo con un proyecto de prueba que se arma en el momento (una lista de compras en una página de un solo archivo): anotar la idea, la IA propone y pregunta, contestar en la Bandeja, la IA construye, probar con casillas y ver lo que sigue. Con Claude Haiku 5.5 o, sin Claude, GPT-6-Luna en Bajo. Estimado: la demo entera pesa como uno o dos pasos de un chat con Opus (Haiku es 40 veces más barato por la API); con Codex gratis, del 3 al 5 % del mes. Respaldo sin IA, grabado con el motor falso. Se elige en Q-374.

## Ruta
- [x] Escribir la propuesta: qué muestra la demo, con qué proyecto de prueba y con qué modelos, y cuánto uso cuesta (T-82, mediano, sola)
- [x] Elegir qué muestra y con qué modelo (T-82; Q-374 A, D-250)
- [ ] La definición: los seis pasos, qué pasa si se corta o falta sesión, cómo se vuelve a ver y cómo se elige el modelo entre los que hay (T-82, mediano, sola)
- [ ] Las maquetas de la demo, paso a paso (T-82, mediano)
- [ ] Construir la demo y el proyecto de prueba (T-82, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones

## Próximo paso
Escribir la definición (`definicion.md`) con D-250: los seis pasos, qué pasa si se corta o falta sesión, cómo se vuelve a ver y cómo se elige el modelo recomendado entre los disponibles. La investigación mide una corrida real con Haiku en una carpeta descartable (cuánto gasta y si escribe bien las preguntas).
**Leer antes:** `modulos/demo/propuesta.md` y D-250.
