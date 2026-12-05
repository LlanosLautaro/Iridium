# Estado del módulo: Novedades

**Tipo:** sección (el changelog de Iridium y de cada proyecto)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/marco/Avisos.tsx` · `src/renderer/marco/ajustes/AcercaDe.tsx`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (la idea T-160, con su evaluación) | `../../trabajo.md` › T-160 |
| 2. Definición | hecho (lo dice T-160: sin gastar uso, lo no visto resaltado) | `../../trabajo.md` › T-160 |
| 3. Investigación | descartado (no hace falta) | — |
| 4. UX | hecho (Q-375 C, D-251; Novedades debajo de Diseño, R-141) | `ux.md` |
| 5. Diseño técnico | hecho (D-253) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (usa piezas que ya hay; si al construir aparece una, se suma) | — |
| 7. Construcción | en curso | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-03, aviso de En paralelo (PA-I6):** `copias.json` (datos de Iridium) ya guarda en `hechos` de cada copia, abierta o terminada, los commits que se juntaron con el proyecto: son de esta PC aunque el reflog de la base los muestre como `merge`. NV-I2 los lee de ahí (`core/paralelo.ts` › `Copia.hechos`, `CopiaTerminada.hechos`), además del `reflog` de las ramas `paralelo/…` mientras existan.
**2026-12-03, el diseño técnico** (lo tomó el avance solo, D-253): las novedades de Iridium salen de la versión armada (sus commits fuera de `docs/`, con su número) agrupadas por las versiones abiertas en esta PC; las de un proyecto, de su `git log`, sin las respuestas. De quién es cada commit sale del reflog de esta PC y de lo que anota el avance solo al terminar cada turno; lo de la otra PC dice «Otra PC», sin su nombre. Lo visto se guarda por PC en los datos de Iridium. Sigue NV-I1.
**Maquetas miradas (Q-375 C, D-251, 2026-12-03):** cuenta como visto lo que viste pasar: abrir la sección marca todo, y lo que hizo la IA en un chat tuyo en esta PC entra ya visto; resaltado queda lo del avance solo y lo de la otra PC. Por la Revisión (R-141), Novedades va debajo de Diseño en la barra del proyecto. Sigue el diseño técnico.
**Abierto el 2026-12-02 (D-234)** con T-160: el aviso flotante «Iridium se actualizó a…» pasa a ser un changelog en Ajustes › Acerca de, y cada proyecto tiene el suyo en su barra, con lo no visto resaltado. Va primero en maqueta.
**2026-12-03, las maquetas** (lo tomó el avance solo): en Diseño, el grupo «Novedades (propuesta)». Acerca de muestra las versiones con sus cambios (las nuevas abiertas, las demás plegadas) y el punto del acento en Ajustes avisa que hay algo sin ver, en lugar del aviso flotante. Cada proyecto con git suma la sección Novedades después de Frentes: un bloque por día, quién lo hizo (la IA sola, la otra PC) y lo no visto resaltado. Qué cuenta como visto se elige en Q-375 (`ux.md`).

## Ruta
- [x] Las maquetas: el changelog en Acerca de y el de cada proyecto, y qué cuenta como visto (T-160, mediano, sola)
- [x] Mirar las maquetas (T-160; Q-375 C, D-251; R-141)
- [x] El diseño técnico: de dónde sale cada lista, de quién es cada commit y dónde se guarda lo visto (T-160, chico, sola; D-253)
- [ ] El changelog de Iridium en Acerca de, en lugar del aviso flotante (T-160, NV-I1, chico, sola)
- [ ] El changelog de cada proyecto en su barra, con lo no visto resaltado (T-160, NV-I2, mediano)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| NV-I1 | El changelog de Iridium en Acerca de, con el punto, sin el aviso flotante | pendiente |
| NV-I2 | El changelog de cada proyecto, con lo no visto resaltado y su punto en la barra; los commits de las copias de En paralelo cuentan como de esta PC (por el `reflog` de las ramas `paralelo/…` y `copias.json`, D-254 › 11) | pendiente |

## Log de iteraciones

## Próximo paso
NV-I1: el changelog de Iridium en Ajustes › Acerca de, como dice `diseno-tecnico.md` › Las novedades de Iridium (`tools/armado.ts` con 300 commits fuera de `docs/` y su número, `novedades.json` v2 con las versiones abiertas, la lista con el punto en Ajustes), y se va el aviso flotante.
**Leer antes:** `diseno-tecnico.md`; D-192, D-253.
