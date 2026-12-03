# Estado del módulo: OpenAI

**Tipo:** sección (un segundo motor, Codex, detrás de la frontera D-025)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2
**Toca:** `src/main/motor/codex.ts` · `src/main/motor/repartidor.ts` · `src/renderer/secciones/proyecto/AjustesIa.tsx` · `tests/motor-codex.test.ts` · `tests/e2e/oa1-codex.spec.ts` · `tools/probar-codex.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-363 A, D-240) | `propuesta.md` |
| 2. Definición | hecho (Q-364 A, D-241; Q-365 A, D-242) | `definicion.md` |
| 3. Investigación | hecho (S-10) | `../../research/codex-app-server.md` |
| 4. UX | hecho (el selector con las dos IA, D-241; sin maqueta: usa las piezas del menú) | `definicion.md` |
| 5. Diseño técnico | hecho | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (no hay piezas nuevas) | — |
| 7. Construcción | en curso (OA-I1 hecha, espera Q-366) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**OA-I1 hecha (2026-12-03):** en el selector de modelo del chat, debajo de los de Claude, «OpenAI · Codex» con el plan y el uso; elegir uno abre una conversación nueva que trabaja con Codex («con Codex» debajo del título). Probado con el Codex falso y con el real (un turno, 1 % del uso gratis). Espera tu prueba (Q-366).

## Ruta
- [x] Probar que Codex trabaja desde Iridium con la cuenta de ChatGPT (S-10)
- [x] Aprobar el camino y dónde se elige la IA (Q-363, Q-364, Q-365)
- [x] Chatear con Codex en un proyecto: elegirlo, mandar, ver lo que hace, frenar, sus conversaciones y su uso (OA-I1)
- [ ] Probar el chat con Codex en un proyecto (T-175, Q-366)
- [ ] Que Codex trabaje solo como Claude: el avance solo, En paralelo, el control y lo que dice en el camino (OA-I2, mediano, sola)
- [ ] Sin los comandos de Claude en una conversación de Codex, su uso al día, los conectores, la PC e iniciar sesión con ChatGPT desde Iridium (OA-I3, mediano, sola)
- [ ] La calidad: sin Codex, sin sesión, uso agotado, una conversación vieja (OA-I4, chico)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Dos motores detrás de la frontera; cómo cubre Codex cada operación | D-240, D-241 | sí |
| `02-definicion.md` › Glosario | Motor | D-241 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| OA-I1 | Chatear con Codex en un proyecto (el MVP) | en curso (hecha, espera Q-366) |
| OA-I2 | Codex trabaja solo como Claude | pendiente |
| OA-I3 | Comandos, uso al día, conectores, PC e iniciar sesión | pendiente |
| OA-I4 | Calidad | pendiente |

## Log de iteraciones

### OA-I1 — Chatear con Codex en un proyecto
**Leer antes:** `diseno-tecnico.md`; `../../research/codex-app-server.md`.
**Hecho:** la frontera con Codex (`codex.ts`, con el `codex.exe` de `@openai/codex` 0.173.0) y el repartidor entre las dos IA (`repartidor.ts`); el selector con «OpenAI · Codex», el plan y el uso; elegir la otra IA abre una conversación nueva, con esfuerzo Bajo al pasar a Codex (D-242); «con Codex» en el subtítulo; las conversaciones de Codex en la lista del proyecto y su historial; el contexto al terminar cada turno; Detener también mientras arranca (salió de las pruebas). La versión armada lleva Codex fuera del archivo comprimido.
**Criterios verificados:**
- Con la cuenta real, sin gastar: plan free, el uso y los dos modelos (GPT-6-Luna y GPT-5.6-Luna), también en la versión armada abierta.
- Un turno real con GPT-6-Luna y esfuerzo Bajo (`tools/probar-codex.ts`): creó el archivo, dijo que tiene las skills `iridium` y `biblioteca`, la conversación quedó en la lista de la carpeta y se lee con sus mensajes; 12 s y 1 % del uso.
- Con la app abierta y el Codex falso: elegir Codex, mandar, «con Codex», volver a Claude con otra conversación; sin cuenta, el selector de siempre.
**Pruebas:** `tests/motor-codex.test.ts` (14), `tests/e2e/oa1-codex.spec.ts` (2); `pnpm test` entero pasa (las de instalador y GitHub fallaron una vez por tiempos con todo junto y pasan solas), `pnpm typecheck` y `pnpm lint` sin errores.

## Próximo paso
Con Q-366, cerrar OA-I1; después OA-I2 (puede ir sola, con el Codex falso). Al terminar OA-I3, marcá OA-I4 `sola` (se le sacó el 2026-12-03 para que el motor de antes de D-243 no tomara la calidad primero).
**Leer antes:** `diseno-tecnico.md` › Pendiente para las iteraciones siguientes.
