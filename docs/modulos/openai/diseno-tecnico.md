# Diseño técnico del módulo: OpenAI

**Fecha:** 2026-12-03 · **Decisiones:** D-240, D-241, D-242, D-244, D-245, D-246

## Estructura
| Pieza | Qué hace |
|---|---|
| `src/main/motor/codex.ts` | La frontera con Codex: abre `codex.exe app-server` (paquete `@openai/codex`, versión fija), habla JSON-RPC por línea, reparte los avisos por conversación y traduce todo a los tipos de `Motor` (mensajes, herramientas, turno, contexto, fallas). Ofrece la cuenta (plan, uso, modelos), abrir una sesión, las conversaciones de una carpeta y sus mensajes |
| `src/main/motor/repartidor.ts` | Un `Motor` hecho de dos: lo de una conversación va a su IA (por el prefijo `codex:` de su id, o el del modelo si es nueva); lo demás, a Claude. Sin Codex, el de Claude con lo que quedó de Codex resuelto (`soloClaude`, OA-I4). `codexDesdeMotor` arma un Codex con el motor falso para las pruebas |
| `src/main/index.ts` | Arma el repartidor: con el motor real, Codex si el paquete trae su programa; con `IRIDIUM_FALSO_CODEX=1`, un Codex falso. Cierra Codex al salir |
| `src/compartido/puente.ts` | `ModeloIa.motor`, `PREFIJO_CODEX`, `esDeCodex` y `EstadoMotor.listo.codex` (plan y uso) |
| `AjustesIa.tsx`, `Conversacion.tsx` | El selector con Claude y «OpenAI · Codex»; elegir la otra IA abre una conversación nueva; el subtítulo «con Codex» |
| `app/avance.ts`, `core/avance.ts` (OA-I2) | El avance solo con dos IA (D-244): `iaDelProyecto` (por el modelo guardado) y `usoCodex` (la cuenta, sin gastar); `disponibleCodex` y lo libre de cada proyecto en `elegirPaso`; reserva y espera por IA; `arrancar` recibe la IA y la conversación la respeta (`iaAvance`) |
| `marco/ajustes/AvanceSolo.tsx` (OA-I2) | «Trabaja con»: un menú con los modelos de Claude y de Codex (D-252; antes, Claude o la IA de cada proyecto, D-244) |
| `codex.ts` (OA-I3) | `capacidades` (los conectores, sin los complementos que trae Codex), `conectar` e `iniciarSesion` (abren el navegador y esperan el aviso de Codex), `configDeSesion` (la PC, el navegador y los conectores apagados en Iridium, por conversación) |
| `repartidor.ts`, `ipc/puente.ts` (OA-I3) | Los conectores de las dos IA juntos, cada uno a la suya; `codexSinSesion`; el uso de Codex leído de nuevo al terminar su turno (`refrescarCodex`); `iniciarSesionCodex` |
| `codex.ts`, `repartidor.ts` (OA-I4) | `perdida` (la conversación que Codex ya no tiene) y `sin-codex`; sin sesión al no arrancar, si la cuenta ya no es de ChatGPT; cuándo se libera el uso agotado; un modelo que ya no se ofrece, por el de la cuenta; sin Codex, `soloClaude` |
| `compartido/puente.ts › ajusteVigente`, `ipc/puente.ts`, `Conversacion.tsx`, `app/conversacion.ts` (OA-I4, D-246) | Un modelo de Codex guardado que no se ofrece cuenta como sin elegir; los avisos de las fallas de Codex con su nombre y sin tocar la sesión de Claude |
| `infra/codex-escritorio.ts`, `codex.ts` › `consolasDeSesion` (T-264, D-346) | La consola de la PC de Codex al día en cada conversación: la carpeta de la app de escritorio de hoy (del registro de Windows) y, con «Usar la PC», su propio ayudante; sin la PC, la consola general sin ayudante |
| `marco/ajustes/Capacidades.tsx`, `Conversacion.tsx`, `app/conversacion.ts` (OA-I3) | La fila Codex y «Conectores de Codex»; sin «/» en una conversación de Codex (la ventana y el proceso principal) |

## Contrato con el núcleo
- No cambia la interfaz `Motor`: Codex entra por debajo, y las secciones no saben con qué IA hablan salvo por el prefijo del id.
- Una sesión de Codex: `thread/start` o `thread/resume` con la carpeta, *bypass* y la instrucción de Iridium, con una línea más solo para Codex: editar con apply_patch y nunca con `Get-Content`/`Set-Content` de PowerShell, que rompen los acentos (D-258); `turn/start` con el modelo y el esfuerzo; lo que llega mientras trabaja, `turn/steer`; Detener, `turn/interrupt` (también si llega mientras arranca). Se cierra al terminar el turno, como la de Claude (D-037).
- Un pedido de permiso de Codex no se contesta con un sí: en *bypass* no llega (S-10).
- Las fotos van como `data:` dentro del mensaje; vuelven así al leer la conversación.

## Pendiente para las iteraciones siguientes
- **OA-I2 (hecha):** el avance solo y En paralelo con Codex (D-244); el control, probado con el Codex falso; lo que Codex dice en el camino ya llega como el de Claude: lo apagado es T-140, para las dos IA a la vez.
- **OA-I3 (hecha, D-245):** sin «/» con Codex; el uso al día; los conectores, la PC y el navegador de Codex según los interruptores de Iridium, por conversación (`config` de `thread/start`, sin escribir `config.toml`); iniciar sesión con ChatGPT (`account/login/start`).
- **OA-I4 (hecha, D-246):** sin Codex, sin sesión, el uso agotado, una conversación vieja; si Codex cambia su protocolo, la versión está fija y lo que no se conoce se deja pasar.

## Pruebas
- `tests/motor-codex.test.ts`: la frontera contra un App Server simulado (la cuenta, una conversación, retomar, Detener en marcha y al arrancar, el uso agotado, Codex que se cae, lo guardado) y el repartidor.
- `tests/e2e/oa1-codex.spec.ts`: con la app abierta y el Codex falso.
- `tests/oa2-codex-solo.test.ts`: el avance solo con dos IA y la conversación con el Codex falso detrás del repartidor (la IA elegida, el control). `tests/e2e/oa2-codex-solo.spec.ts`: el ajuste y un paso con Codex, con la app abierta.
- `tests/oa3-codex-capacidades.test.ts`: la configuración por conversación, los conectores, Conectar e iniciar sesión contra el App Server simulado; el repartidor; «/» como texto con Codex. `tests/e2e/oa3-codex.spec.ts`: sin «/», el uso al día, Capacidades y el inicio de sesión, con la app abierta (`IRIDIUM_FALSO_CODEX=sin-sesion`).
- `tests/oa4-codex-calidad.test.ts`: la calidad contra el App Server simulado, el repartidor sin Codex, `ajusteVigente` y los avisos de la conversación con el Codex falso. `tests/e2e/oa4-codex-calidad.spec.ts`: el uso agotado y sin sesión de Codex, y su modelo guardado sin Codex, con la app abierta.
- `tests/t264-pc-codex.test.ts`: las consolas al día, la app de escritorio y la conversación con sus consolas. `spikes/S-15-pc-codex/cadena.test.ts`: el Codex real usa la PC desde el motor y espera su turno (gasta un turno chico).
- `tools/probar-codex.ts`: el Codex real, a mano (D-242); sin gastar también lista sus conectores. `spikes/S-10-codex/capacidades.mjs` y `apagar.mjs`: lo que dice Codex de sus conectores y complementos, y apagar por conversación; `viejas.mjs`, lo que dice de una conversación que no tiene y de un modelo que no existe.
