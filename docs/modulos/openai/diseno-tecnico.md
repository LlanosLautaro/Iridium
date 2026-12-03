# Diseño técnico del módulo: OpenAI

**Fecha:** 2026-12-03 · **Decisiones:** D-240, D-241, D-242

## Estructura
| Pieza | Qué hace |
|---|---|
| `src/main/motor/codex.ts` | La frontera con Codex: abre `codex.exe app-server` (paquete `@openai/codex`, versión fija), habla JSON-RPC por línea, reparte los avisos por conversación y traduce todo a los tipos de `Motor` (mensajes, herramientas, turno, contexto, fallas). Ofrece la cuenta (plan, uso, modelos), abrir una sesión, las conversaciones de una carpeta y sus mensajes |
| `src/main/motor/repartidor.ts` | Un `Motor` hecho de dos: lo de una conversación va a su IA (por el prefijo `codex:` de su id, o el del modelo si es nueva); lo demás, a Claude. Sin Codex, devuelve el de Claude tal cual. `codexDesdeMotor` arma un Codex con el motor falso para las pruebas |
| `src/main/index.ts` | Arma el repartidor: con el motor real, Codex si el paquete trae su programa; con `IRIDIUM_FALSO_CODEX=1`, un Codex falso. Cierra Codex al salir |
| `src/compartido/puente.ts` | `ModeloIa.motor`, `PREFIJO_CODEX`, `esDeCodex` y `EstadoMotor.listo.codex` (plan y uso) |
| `AjustesIa.tsx`, `Conversacion.tsx` | El selector con Claude y «OpenAI · Codex»; elegir la otra IA abre una conversación nueva; el subtítulo «con Codex» |

## Contrato con el núcleo
- No cambia la interfaz `Motor`: Codex entra por debajo, y las secciones no saben con qué IA hablan salvo por el prefijo del id.
- Una sesión de Codex: `thread/start` o `thread/resume` con la carpeta, *bypass* y la instrucción de Iridium; `turn/start` con el modelo y el esfuerzo; lo que llega mientras trabaja, `turn/steer`; Detener, `turn/interrupt` (también si llega mientras arranca). Se cierra al terminar el turno, como la de Claude (D-037).
- Un pedido de permiso de Codex no se contesta con un sí: en *bypass* no llega (S-10).
- Las fotos van como `data:` dentro del mensaje; vuelven así al leer la conversación.

## Pendiente para las iteraciones siguientes
- **OA-I2:** el avance solo y En paralelo eligen la IA; el control al terminar el turno con Codex (ya pasa: es por archivos) probado con el Codex falso; lo que Codex dice en el camino, apagado (T-140).
- **OA-I3:** con Codex, los comandos con «/» siguen siendo los de Claude (las capacidades son globales): esconderlos en una conversación de Codex. El uso de Codex se lee al verificar y no después de cada turno. Los conectores y el uso de la PC de Codex en Ajustes; iniciar sesión con ChatGPT desde Iridium (`account/login/start`).

## Pruebas
- `tests/motor-codex.test.ts`: la frontera contra un App Server simulado (la cuenta, una conversación, retomar, Detener en marcha y al arrancar, el uso agotado, Codex que se cae, lo guardado) y el repartidor.
- `tests/e2e/oa1-codex.spec.ts`: con la app abierta y el Codex falso.
- `tools/probar-codex.ts`: el Codex real, a mano (D-242).
