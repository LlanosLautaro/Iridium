# Estado del módulo: Novedades

**Tipo:** sección (el changelog de Iridium y de cada proyecto)
**Última actualización:** 2026-12-05
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/marco/Avisos.tsx` · `src/renderer/marco/ajustes/AcercaDe.tsx` · `src/renderer/marco/ajustes/novedades.ts` · `src/compartido/novedades.ts` · `src/main/infra/novedades.ts` · `tools/armado.ts` · `tests/q290-actualizaciones.test.ts` · `tests/e2e/q290-novedades.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (la idea T-160, con su evaluación) | `../../trabajo.md` › T-160 |
| 2. Definición | hecho (lo dice T-160: sin gastar uso, lo no visto resaltado) | `../../trabajo.md` › T-160 |
| 3. Investigación | descartado (no hace falta) | — |
| 4. UX | hecho (Q-375 C, D-251; Novedades debajo de Diseño, R-141) | `ux.md` |
| 5. Diseño técnico | hecho (D-253) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (usa piezas que ya hay; si al construir aparece una, se suma) | — |
| 7. Construcción | en curso (NV-I1 hecha, espera Q-421; sigue NV-I2) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-05, Q-421:** NV-I1 probada, las cinco casillas bien. Sigue NV-I2, va sola.
**2026-12-05, NV-I1** (lo tomó el avance solo): se fue el aviso flotante «Iridium se actualizó a…». Ahora, si hay novedades sin ver, el ⚙ de Ajustes lleva el punto del acento y abre directo en **Acerca de**, que muestra lo que trajo cada versión abierta en esta PC (la más nueva abierta, las demás plegadas; lo de antes, por línea, en «Versiones anteriores»), con el frente a la izquierda y lo no visto resaltado. Al salir de Acerca de queda visto. Se prueba en Q-421.
**2026-12-03, aviso de En paralelo (PA-I6):** `copias.json` (datos de Iridium) ya guarda en `hechos` de cada copia, abierta o terminada, los commits que se juntaron con el proyecto: son de esta PC aunque el reflog de la base los muestre como `merge`. NV-I2 los lee de ahí (`core/paralelo.ts` › `Copia.hechos`, `CopiaTerminada.hechos`), además del `reflog` de las ramas `paralelo/…` mientras existan.
**2026-12-03, el diseño técnico** (lo tomó el avance solo, D-253): las novedades de Iridium salen de la versión armada (sus commits fuera de `docs/`, con su número) agrupadas por las versiones abiertas en esta PC; las de un proyecto, de su `git log`, sin las respuestas. De quién es cada commit sale del reflog de esta PC y de lo que anota el avance solo al terminar cada turno; lo de la otra PC dice «Otra PC», sin su nombre. Lo visto se guarda por PC en los datos de Iridium. Sigue NV-I1.
**Maquetas miradas (Q-375 C, D-251, 2026-12-03):** cuenta como visto lo que viste pasar: abrir la sección marca todo, y lo que hizo la IA en un chat tuyo en esta PC entra ya visto; resaltado queda lo del avance solo y lo de la otra PC. Por la Revisión (R-141), Novedades va debajo de Diseño en la barra del proyecto. Sigue el diseño técnico.
**Abierto el 2026-12-02 (D-234)** con T-160: el aviso flotante «Iridium se actualizó a…» pasa a ser un changelog en Ajustes › Acerca de, y cada proyecto tiene el suyo en su barra, con lo no visto resaltado. Va primero en maqueta.
**2026-12-03, las maquetas** (lo tomó el avance solo): en Diseño, el grupo «Novedades (propuesta)». Acerca de muestra las versiones con sus cambios (las nuevas abiertas, las demás plegadas) y el punto del acento en Ajustes avisa que hay algo sin ver, en lugar del aviso flotante. Cada proyecto con git suma la sección Novedades después de Frentes: un bloque por día, quién lo hizo (la IA sola, la otra PC) y lo no visto resaltado. Qué cuenta como visto se elige en Q-375 (`ux.md`).

## Ruta
- [x] Las maquetas: el changelog en Acerca de y el de cada proyecto, y qué cuenta como visto (T-160, mediano, sola)
- [x] Mirar las maquetas (T-160; Q-375 C, D-251; R-141)
- [x] El diseño técnico: de dónde sale cada lista, de quién es cada commit y dónde se guarda lo visto (T-160, chico, sola; D-253)
- [x] El changelog de Iridium en Acerca de, en lugar del aviso flotante (T-160, NV-I1, probada en Q-421)
- [ ] El changelog de cada proyecto en su barra, con lo no visto resaltado (T-160, NV-I2, mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| NV-I1 | El changelog de Iridium en Acerca de, con el punto, sin el aviso flotante | hecho (probada en Q-421, 2026-12-05) |
| NV-I2 | El changelog de cada proyecto, con lo no visto resaltado y su punto en la barra; los commits de las copias de En paralelo cuentan como de esta PC (por el `reflog` de las ramas `paralelo/…` y `copias.json`, D-254 › 11) | pendiente |

## Log de iteraciones
### NV-I1 — El changelog de Iridium en Acerca de (2026-12-05)
- **Armado** (`tools/armado.ts`): la versión lleva los últimos 300 commits fuera de `docs/`, con el mensaje entero y el número de versión de cada uno (la cuenta de `tools/version.ts`, sacada del diff del `version` del `package.json` en una sola llamada a git).
- **Reglas** (`compartido/novedades.ts`): el frente de un mensaje (lo de antes de «:», una o dos palabras; un código delante, como «T-202:», no es frente y se saca), las versiones abiertas con sus cambios y lo no visto. Ajuste al construir: un cambio más nuevo que todas las versiones abiertas (una versión armada con un número viejo, como en modo desarrollo) va en la más nueva, no en «anteriores».
- **Disco** (`infra/novedades.ts`): `novedades.json` v2 con las versiones abiertas (las últimas 100); el v1 se lee con la lista vacía.
- **Ventana:** el punto en el ⚙ y en la pestaña Acerca de; el ⚙ con algo sin ver abre en Acerca de. Lo visto se anota al salir de Acerca de. El aviso flotante se borró de `Avisos.tsx`.
- **Pruebas:** reglas y disco en `tests/q290-actualizaciones.test.ts` (15); de punta a punta en `tests/e2e/q290-novedades.spec.ts` (el punto, Acerca de con 3 sin ver, plegar, al salir queda visto, la primera vez nada). Capturas: `test-results/nv1-punto-ajustes.png` y `nv1-acerca-de.png`.


## Próximo paso
NV-I2: el changelog de cada proyecto en su barra, como dice `diseno-tecnico.md` › Las novedades de un proyecto (el reflog para saber de quién es cada commit, lo del avance solo anotado al terminar su turno, `novedades-proyectos.json` y la sección debajo de Diseño con su punto).
**Leer antes:** `diseno-tecnico.md`; D-251, D-253; este archivo › En qué estamos ahora (el aviso de PA-I6 sobre `copias.json`).
