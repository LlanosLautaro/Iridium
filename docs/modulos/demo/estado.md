# Estado del módulo: Demo

**Tipo:** sección (la primera vez que se abre Iridium)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/secciones/demo/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-374 A, D-250) | `propuesta.md` |
| 2. Definición | hecho (Q-384, D-261) | `definicion.md` |
| 3. Investigación | hecho (D-258) | `investigacion.md` |
| 4. UX | en curso (las maquetas hechas, esperan Q-388) | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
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
- [ ] Mirar las maquetas (T-82, Q-388)
- [ ] El diseño técnico: el globo y sus marcas, la versión grabada con el motor falso, el modelo entre los disponibles y la prueba automática (T-82, mediano, sola)
- [ ] Construir la demo y el proyecto de prueba (T-82, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones

## Próximo paso
Con Q-388 contestada, procesarla en `ux.md` y seguir con el diseño técnico (`diseno-tecnico.md`): el globo como pieza, las marcas `data-demo`, la versión grabada sobre el motor falso con `corrida/haiku/`, cómo se elige el modelo y la prueba automática.
**Leer antes:** `respuestas/Q-388.md`, `modulos/demo/ux.md`, `modulos/demo/definicion.md`, D-258 y D-261.
