# Definición del módulo: Agentes

**Fecha:** 2026-12-13
**Base:** `propuesta.md`, D-342 (un crítico con lentes, medido primero, sus críticas a la vista) y D-341 (el evaluador aparte). El evaluador de hoy está en `recursos/plugins/iridium/skills/iridium/referencias/evaluador.md`; desde el 2026-12-13 cada informe anota su `**Gasto:**`.

> **2026-12-24 (D-410):** no se construye. El evaluador sigue como está, sin lentes; esto queda como registro de lo que se pensó.

## Objetivo del módulo
Que lo que hizo la IA lo mire **otra IA con una lista escrita** antes de que llegue a tu Bandeja: no solo si anda (lo que ya hace el evaluador), también si se entiende y se ve bien, y si la próxima IA va a poder seguir el código. Que mire **solo cuando pasa algo que lo amerita**, para no gastar cuota de más, y que **veas lo que criticó** sin abrir archivos: qué miró, qué encontró, cuánto costó.

## El crítico y sus lentes
Es el evaluador de D-341, que crece: un solo agente nuevo (sin lo que sabe el que hizo el trabajo) que recibe una o más **lentes**, cada una una lista escrita de qué mirar. Lo que hace no cambia: recorre la app (o lee el código, en la lente de código), saca capturas y escribe su informe en `docs/evidencia/<ID>.md`. No arregla nada.

| Lente | Qué mira | Qué devuelve |
|---|---|---|
| **Funcional** | Los criterios de aceptación de la iteración, escritos antes de construir (lo de hoy). | Cada criterio `[x]`, `[ ]` o `[-]`, con capturas. |
| **Pruebas** | Una línea más de la funcional: ¿cada criterio tiene una prueba automática que fallaría si se rompe? | Por criterio, la prueba que lo cubre o «sin prueba». |
| **UI/UX** | Las pantallas que tocó la iteración, con la lista de UI/UX: se entiende sin explicación, un solo lugar para cada cosa, jerarquía clara, el color solo para lo que significa, los mismos nombres para lo mismo, los estados vacíos, de error y de carga, el teclado; contra el design system del proyecto (tokens y piezas) y, cuando exista, el repositorio de referencias de Diseño. | **Hallazgos**: qué vio, dónde (captura), qué pide (el renglón de la lista) y si es para arreglar ya o para después. |
| **Código** | El código del frente al cerrarlo: ¿la próxima IA lo entiende y lo puede cambiar sin romper? Nombres, archivos que crecieron de más, lógica repetida, lo de dominio separado de la interfaz, pruebas que se leen. | Hallazgos, como la de UI/UX. |

- La lente de UI/UX no reemplaza tu ojo: lo que solo vos podés decir (¿te gusta?, ¿es lo que pediste?) sigue en tu prueba. Lo que se puede revisar con una lista lo revisa el crítico antes.
- **Las listas**: las generales viven en el framework, una por lente, y valen para todos los proyectos; un proyecto suma las suyas en un archivo propio (lo que aprendió con sus pruebas). Dónde y con qué formato, en el diseño técnico.

## Cuándo se dispara cada lente
Por lo que pasa, nunca por reloj (D-342).

| Qué pasa | Lentes |
|---|---|
| Se cierra una iteración, un paso de la ruta o un `T-n` que deja **algo para ver o usar** en la app | Funcional + Pruebas |
| … y además **tocó una pantalla o una maqueta** (algo que el usuario ve: una pantalla, una pieza, un estilo, un texto de la interfaz) | + UI/UX, solo sobre lo que tocó |
| Se cierra un **frente** (su paso 8, Calidad) | Código, sobre lo que tocó el frente (su `**Toca:**`) |
| Toca la **ronda de UX** (`referencias/ronda-ux.md`) | UI/UX sobre todas las pantallas: es el paso 3 de la ronda hecho por el crítico |

- Una sola pasada por evento, con todas sus lentes juntas; si encontró algo para arreglar ya, una vuelta más después de arreglarlo. No más de dos, como hoy.
- Sin nada para ver (un documento, una investigación) no hay pasada, como hoy.
- **Quién lo abre:** la IA que hizo el trabajo, al cerrarlo, igual que hoy el evaluador. Iridium no lo dispara solo: así trabaja siempre una IA por vez y lo que falla se arregla en el mismo turno. Dónde corre: dentro de esa conversación, como subagente nuevo que no hereda nada (Q-498), con el pedido fijo del framework que la IA que trabajó completa solo con los criterios y las lentes, sin su relato (Q-499, D-344).

## Qué se ve de sus críticas
- **En el informe** (`docs/evidencia/<ID>.md`), lo de hoy más `**Lentes:**` (cuáles miró) y una sección de hallazgos por lente. La Bandeja lo sigue mostrando junto a la prueba.
- **En la conversación**: cada pasada es un bloque propio, con el chip del crítico, qué lentes, cuántos criterios pasaron, cuántos hallazgos y su gasto; al tocarlo, lo que hizo paso a paso y el informe. Hoy Iridium ya muestra cualquier subagente como un bloque (T-156): el crítico se distingue de los demás.
- **En el registro del avance solo**: una línea por pasada, también cuando la abrió una conversación tuya: «Crítico · PR-I4 · funcional, UI/UX · 7 de 8 · 2 hallazgos · 52 mil tokens en 9 min».
- **Lo que no se arregla ya**: cada hallazgo para después es un `T-n` `pendiente` del frente, con `Origen:` el informe. No se pierde en el informe.
- **El chip**: identifica al agente de revisiones, pruebas y críticas en la conversación, en el registro y en la Bandeja. Ojo: el design system de Iridium no lleva color fuera de las señales (D-103: ámbar y rojo); el color propio del chip se decide en el paso de UI con Diseño (o va en blanco y gris, con su nombre).

## La medición, antes de crecer (D-342 › C)
Antes de sumar lentes se mide el evaluador de hoy en 5 a 10 iteraciones con informe:
- Cuántas de tus pruebas con `Comprobado:` fallan, y en qué: lo que el evaluador marcó `[x]` y estaba mal (se le escapó), lo que no podía ver (tu ojo, tu mundo) y lo que una lente de UI/UX hubiera visto.
- Cuánto gasta cada pasada (`**Gasto:**`), y cuántas casillas te ahorra frente a las pruebas de antes (Q-491: 108 pruebas, 92 pasaron enteras).
- **Para seguir**: que tus pruebas fallen menos que antes del evaluador (hoy, 16 de 108) y que al menos un par de las fallas sean de las que la lista de UI/UX hubiera visto. **Para frenar**: que no baje o que el gasto por pasada pase lo que cuesta la iteración misma. Los números finales se ajustan al terminar de medir y se te muestran en una pregunta.

## La calibración
Cuando una prueba tuya falla en algo que el crítico dio por bueno (o no miró y su lente cubría), la IA que procesa tu respuesta suma ese renglón a la lista que correspondía: la del proyecto si es propio de él, la general si vale para cualquiera. El informe de esa iteración lo cita, para medir cuántas se le escapan con el tiempo.

## Criterios de éxito
- Tus pruebas con `Comprobado:` fallan menos que las de antes del evaluador, y las que fallan son por cosas que solo vos podés ver.
- Ninguna pasada se dispara sin un evento de la tabla; ninguna corre más de dos vueltas.
- De cada pasada ves, sin abrir archivos, qué lentes miró, qué encontró y cuánto gastó.
- Lo que el crítico encontró y no se arregló está como `T-n`, no solo en el informe.
- Una falla tuya que el crítico dejó pasar termina en su lista.

## Funcionalidades
### Must (MVP del módulo)
- **La medición** del evaluador de hoy (el paso que sigue de la ruta), con sus números en `estado.md` del frente.
- **Las lentes en el framework**: la de Pruebas como línea de la funcional; la de UI/UX con su lista general; la tabla de cuándo va cada una; el informe con `**Lentes:**` y los hallazgos; el control que lo lee (D-086: el formato va con su lector y su control).
- **Sus críticas a la vista**: el bloque del crítico en la conversación con su chip, la línea en el registro del avance solo y los hallazgos para después como `T-n`.
- **La calibración**: el renglón que vuelve a la lista al procesar una prueba que falló.
### Should
- La lente de Código en el paso 8 de cada frente.
- La lista de UI/UX apoyada en el repositorio de referencias de Diseño, cuando exista.
- Una cuenta del crítico en el frente: pasadas, hallazgos, gasto del mes.
### Could
- Que la ronda de UX la haga el crítico entera (capturas y hallazgos), no solo su paso 3.
### Won't (por ahora)
- Críticos separados, uno por lente — D-342 › B: más caros y se pisan.
- Dispararlo por reloj o en cada turno — gasta cuota sin un evento que lo justifique.
- Que el crítico arregle — mira y cuenta; arregla la IA que hizo el trabajo.
- Que Iridium lo lance solo, sin la IA que trabajó — dos IA a la vez sobre lo mismo y otro arranque por pasada (D-344).

## Fuera de alcance
- Repartir el trabajo entre agentes (el crítico no orquesta: trabaja una IA por vez).
- Medir o criticar el trabajo de los otros proyectos del usuario desde acá (el framework les llega como a cualquiera).
- El repositorio de referencias de Diseño: es del frente Diseño; acá solo se usa.

## Impacto en el perfil
No maneja datos nuevos ni se expone a internet: el crítico corre con la misma cuenta y la misma IA que la conversación, y escribe en `docs/evidencia/` del proyecto. Sube el gasto de cuota, que es lo que mide el frente. El perfil sigue en P2.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Crítico | La otra IA que mira lo que hizo la IA antes de tu prueba, con una o más lentes; el evaluador de D-341 es el crítico con la lente funcional. |
| Lente | Una lista escrita de qué mirar (funcional, pruebas, UI/UX, código) que el crítico recibe según lo que se tocó. |
| Hallazgo | Algo que el crítico encontró con una lente que no es un criterio: qué vio, dónde, qué renglón pide y si es para ya o para después. |
| Calibración | Sumar a la lista de una lente lo que el crítico dejó pasar y tu prueba encontró. |

## Preguntas abiertas para investigar
- Q-499: respondida (D-344): la IA que trabajó, con el pedido fijo del framework y sin su relato.
- Cómo reconoce Iridium que un subagente es el crítico (su tipo, un agente propio del plugin `iridium`, el pedido) — diseño técnico.
- Cómo detecta la IA que la iteración «tocó una pantalla» en un proyecto cualquiera (archivos de la interfaz, maquetas) — diseño técnico.
- El color del chip frente a D-103 — paso de UI, con Diseño.
