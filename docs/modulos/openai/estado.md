# Estado del módulo: OpenAI

**Tipo:** sección (un segundo motor, Codex, detrás de la frontera D-025)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2
**Toca:** `src/main/motor/codex.ts` · `src/main/motor/repartidor.ts` · `src/renderer/secciones/proyecto/AjustesIa.tsx` · `tests/motor-codex.test.ts` · `tests/e2e/oa1-codex.spec.ts` · `tools/probar-codex.ts` · `src/main/app/avance.ts` · `src/main/core/avance.ts` · `src/renderer/marco/ajustes/AvanceSolo.tsx` · `tests/oa2-codex-solo.test.ts` · `tests/e2e/oa2-codex-solo.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-363 A, D-240) | `propuesta.md` |
| 2. Definición | hecho (Q-364 A, D-241; Q-365 A, D-242) | `definicion.md` |
| 3. Investigación | hecho (S-10) | `../../research/codex-app-server.md` |
| 4. UX | hecho (el selector con las dos IA, D-241; sin maqueta: usa las piezas del menú) | `definicion.md` |
| 5. Diseño técnico | hecho | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (no hay piezas nuevas) | — |
| 7. Construcción | en curso (OA-I1 y OA-I2 hechas, esperan Q-366 y Q-369) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**OA-I2 hecha (2026-12-03):** en Ajustes › Capacidades › Avance solo, «Trabaja con» Claude (como siempre) o la IA de cada proyecto; con la segunda, los proyectos con un modelo de Codex avanzan solos con Codex y miran su uso, cada IA por su lado (D-244). El control al terminar el turno le devuelve a Codex lo mal escrito, igual que a Claude. Lo que Codex dice en el camino ya viene marcado como el de Claude: se verá apagado cuando entre T-140 (Q-360). Espera tu prueba (Q-369).
**OA-I1 hecha (2026-12-03):** en el selector de modelo del chat, debajo de los de Claude, «OpenAI · Codex» con el plan y el uso; elegir uno abre una conversación nueva que trabaja con Codex («con Codex» debajo del título). Probado con el Codex falso y con el real (un turno, 1 % del uso gratis). Espera tu prueba (Q-366).

## Ruta
- [x] Probar que Codex trabaja desde Iridium con la cuenta de ChatGPT (S-10)
- [x] Aprobar el camino y dónde se elige la IA (Q-363, Q-364, Q-365)
- [x] Chatear con Codex en un proyecto: elegirlo, mandar, ver lo que hace, frenar, sus conversaciones y su uso (OA-I1)
- [ ] Probar el chat con Codex en un proyecto (T-175, Q-366)
- [x] Que Codex trabaje solo como Claude: el avance solo, En paralelo, el control y lo que dice en el camino (OA-I2, mediano, sola)
- [ ] Probar el avance solo con Codex (Q-369)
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
| OA-I2 | Codex trabaja solo como Claude | en curso (hecha, espera Q-369) |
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

### OA-I2 — Codex trabaja solo como Claude
**Leer antes:** `diseno-tecnico.md`; D-244.
**Hecho:** el ajuste «Trabaja con» del avance solo (Claude o la IA de cada proyecto; solo se ve con Codex en la PC). Con la IA de cada proyecto, el avance solo elige de cada proyecto con el uso de su IA (`disponibleCodex`: la ventana principal de Codex como período y tope), reserva lo que está en marcha de cada IA por separado, espera por separado cuando una se queda sin uso, no le pide a Codex la sesión de Claude y anota `ia: "codex"` con el uso de Codex. Con Claude, un modelo de Codex del proyecto no cuenta. El aviso de uso agotado dice de qué IA era.
**Criterios verificados:**
- Con el ajuste en Claude, todo va con Claude y no se lee el uso de Codex; con la IA de cada proyecto, dos a la vez: uno con cada IA, cada uno con su uso anotado.
- Sin uso de Claude, lo de Codex sigue; sin el de Codex, lo de Claude; lo de Codex no necesita la sesión de Claude.
- Con el Codex falso detrás del repartidor: el avance con Codex abre con Codex y el control le devuelve a Codex la pregunta mal escrita, que corrige; con Claude, abre con Claude aunque el proyecto tenga un modelo de Codex.
- Con la app abierta: el ajuste aparece con Codex y se guarda; el paso de Alfa avanza solo con Codex y la conversación dice «con Codex».
- Lo que Codex dice en el camino sale sin `final` y la respuesta, con `final` (ya en `tests/motor-codex.test.ts`): igual que Claude para T-140.
- Sin turno real de Codex: el avance solo arma el mismo turno que OA-I1 ya probó con la cuenta (D-242).
**Pruebas:** `tests/oa2-codex-solo.test.ts` (10), `tests/e2e/oa2-codex-solo.spec.ts` (2).

## Próximo paso
Con Q-366, cerrar OA-I1; con Q-369, OA-I2. Sigue OA-I3 (puede ir sola, con el Codex falso). Al terminar OA-I3, marcá OA-I4 `sola` (se le sacó el 2026-12-03 para que el motor de antes de D-243 no tomara la calidad primero).
**Leer antes:** `diseno-tecnico.md` › Pendiente para las iteraciones siguientes.
