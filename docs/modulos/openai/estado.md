# Estado del módulo: OpenAI

**Tipo:** sección (un segundo motor, Codex, detrás de la frontera D-025)
**Última actualización:** 2026-12-02
**Nivel de protección:** hereda P2
**Toca:** `src/main/motor/` · `tests/motor-codex.test.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | en curso (espera Q-363) | `propuesta.md` |
| 2. Definición | en curso (espera Q-364) | `definicion.md` |
| 3. Investigación | hecho (S-10) | `../../research/codex-app-server.md` |
| 4. UX | pendiente (solo el selector con las dos IA) | `ux.md` |
| 5. Diseño técnico | pendiente (con OA-I1) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-02** con T-175, para ya. **S-10 hecho:** desde la PC, sin la app de Codex, se abrió una conversación con la cuenta de ChatGPT, creó un archivo, corrió un comando y respondió en 10 s sin pedir permisos; las skills de Iridium cargaron. Plan rápido en cuatro iteraciones; la primera deja el chat andando. Espera Q-363 (el camino) y Q-364 (dónde se elige).

## Ruta
- [x] Probar que Codex trabaja desde Iridium con la cuenta de ChatGPT (S-10)
- [ ] Aprobar el camino y dónde se elige la IA (Q-363, Q-364)
- [ ] Chatear con Codex en un proyecto: elegirlo, mandar, ver lo que hace, frenar, sus conversaciones y su uso (T-175, OA-I1, grande, sola)
- [ ] Probar el chat con Codex en un proyecto
- [ ] Que Codex trabaje solo como Claude: el avance solo, En paralelo, el control y lo que dice en el camino (OA-I2, mediano, sola)
- [ ] Los conectores, el uso de la PC, las fotos e iniciar sesión con ChatGPT desde Iridium (OA-I3, mediano, sola)
- [ ] La calidad: sin Codex, sin sesión, uso agotado, una conversación vieja (OA-I4, chico, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Dos motores detrás de la frontera; cómo cubre Codex cada operación | — | no (con OA-I1) |
| `02-definicion.md` y glosario | El motor como algo que se elige | — | no (al aprobar) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| OA-I1 | Chatear con Codex en un proyecto (el MVP) | pendiente (espera Q-363 y Q-364) |
| OA-I2 | Codex trabaja solo como Claude | pendiente |
| OA-I3 | Conectores, PC, fotos e iniciar sesión | pendiente |
| OA-I4 | Calidad | pendiente |

## Log de iteraciones

### OA-I1 — Chatear con Codex en un proyecto (plan)
- Un motor Codex en `main/motor/` que habla con `codex app-server` (el `codex.exe` del paquete `@openai/codex-sdk`, versión fija) y cumple la interfaz `Motor`; un motor que reparte entre Claude y Codex según la conversación.
- La instrucción de Iridium como instrucción de la sesión, en *bypass* (`never` + `danger-full-access`) y las skills del framework (`skills/extraRoots/set`).
- Las conversaciones filtradas por la carpeta del proyecto; el uso y el contexto de Codex.
- Pruebas: la frontera contra un App Server simulado, el motor falso con dos IA en las pruebas de la app abierta, y un turno real a mano con un modelo barato.

## Próximo paso
Con Q-363 y Q-364 respondidas, OA-I1: el diseño técnico corto (`diseno-tecnico.md`) y el motor Codex.
**Leer antes:** `../../research/codex-app-server.md`; `../../05-arquitectura.md` › La interfaz Motor.
