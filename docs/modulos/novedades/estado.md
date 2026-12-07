# Estado del módulo: Novedades

**Tipo:** sección (el changelog de Iridium y de cada proyecto)
**Última actualización:** 2026-12-07
**Nivel de protección:** hereda P2
**Toca:** `src/renderer/marco/Avisos.tsx` · `src/renderer/marco/ajustes/AcercaDe.tsx` · `src/renderer/marco/ajustes/novedades.ts` · `src/compartido/novedades.ts` · `src/main/infra/novedades.ts` · `src/main/infra/novedades-proyectos.ts` · `src/compartido/novedades-proyecto.ts` · `src/renderer/secciones/proyecto/Novedades.tsx` · `src/renderer/secciones/proyecto/sin-ver-novedades.ts` · `tools/armado.ts` · `tests/q290-actualizaciones.test.ts` · `tests/t214-novedades-proyecto.test.ts` · `tests/e2e/q290-novedades.spec.ts` · `tests/e2e/t214-novedades-proyecto.spec.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (la idea T-160, con su evaluación) | `../../trabajo.md` › T-160 |
| 2. Definición | hecho (lo dice T-160: sin gastar uso, lo no visto resaltado) | `../../trabajo.md` › T-160 |
| 3. Investigación | descartado (no hace falta) | — |
| 4. UX | hecho (Q-375 C, D-251; Novedades debajo de Diseño, R-141) | `ux.md` |
| 5. Diseño técnico | hecho (D-253) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | descartado (usa piezas que ya hay; si al construir aparece una, se suma) | — |
| 7. Construcción | hecho (NV-I1, NV-I2 y NV-I3 probadas; NV-I3 en Q-445) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**2026-12-07, NV-I3** (lo tomó el avance solo, T-214, D-309): Novedades de cada proyecto ya no muestra commits. Muestra lo mismo que el cartel «Mientras no estabas», pero de ese proyecto, con todo el ancho y sin irse al tocar Listo: lo que la IA avanzó sola (el frente, el paso, «en paralelo», lo que dejó) y las veces que la app se armó sola, de los últimos 7 días, un día por bloque. Lo que el cartel todavía muestra sale resaltado y con el punto; un paso con preguntas tiene «Ver en la Bandeja». Está en todos los proyectos. Se prueba en Q-445.
**2026-12-06, NV-I2** (lo tomó el avance solo): cada proyecto con commits tiene la sección Novedades debajo de Diseño, con el punto del acento mientras haya algo sin ver. Lo del avance solo (el robot y «sola») y lo de la otra PC («Otra PC») salen resaltados; lo de tu chat en esta PC entra visto. Un cambio se abre con su mensaje entero y Ver en Git. Abrir la sección deja todo visto para la próxima vez. Se prueba en Q-428.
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
- [x] El changelog de cada proyecto en su barra, con lo no visto resaltado (T-160, NV-I2)
- [x] Probar el changelog de cada proyecto (T-160, Q-428: anda, pero tiene que mostrar otra cosa)
- [x] Novedades muestra lo mismo que el cartel «Mientras no estabas», persistente y más ancho, no los commits (T-214, mediano, sola; NV-I3, D-309)
- [x] Probar Novedades con lo del cartel (T-214, Q-445: todo bien)
- [ ] La calidad del frente (paso 8): el repaso de `08-calidad.md` sobre Novedades (mediano, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| NV-I1 | El changelog de Iridium en Acerca de, con el punto, sin el aviso flotante | hecho (probada en Q-421, 2026-12-05) |
| NV-I2 | El changelog de cada proyecto, con lo no visto resaltado y su punto en la barra; los commits de las copias de En paralelo cuentan como de esta PC (por el `reflog` de las ramas `paralelo/…` y `copias.json`, D-254 › 11) | hecho (probada en Q-428; su contenido lo reemplaza NV-I3) |
| NV-I3 | Novedades de cada proyecto con lo del cartel «Mientras no estabas», persistente y ancho (T-214, D-309) | hecho (probada en Q-445, 2026-12-07) |

## Log de iteraciones
### NV-I3 — Lo del cartel «Mientras no estabas», en Novedades (2026-12-07)
- **Reglas** (`compartido/novedades-proyecto.ts`): del arranque, los momentos que abrieron una conversación en el proyecto y sus armados, del más nuevo al más viejo; sin ver, lo que el cartel todavía muestra (`aviso`, `armados`) más nuevo que lo visto en la sección.
- **Proceso principal:** el estado del arranque suma `armadosSemana` (todos los de los 7 días). `novedades-proyectos.json` pasa a v2: hasta cuándo se vio cada proyecto (el v1 se lee vacío). Se borró lo de NV-I2: el `git log`, el reflog y lo que anotaba el avance solo al terminar (`FinDeTrabajo.desde`).
- **Ventana:** la sección con la hora, quién (el robot del avance solo, el reloj del arranque, ▷ para un armado), el frente y el paso, «en paralelo», lo que dejó a la derecha y «Ver en la Bandeja» si dejó preguntas; el motivo de un armado fallido se lee entero. El punto de la barra se cuenta con el arranque que la ventana ya tiene. Novedades está en todos los proyectos.
- **Pruebas:** `tests/t214-novedades-proyecto.test.ts` (5: reglas y disco); de punta a punta `tests/e2e/t214-novedades-proyecto.spec.ts` (2). Captura: `test-results/t214-novedades.png`.

### NV-I2 — El changelog de cada proyecto (2026-12-06)
- **Reglas** (`compartido/novedades.ts`): de quién es cada commit (`aca`, `sola`, `otra-pc`), lo sin ver (lo más nuevo que lo visto que no es `aca`; si lo visto ya no está, por fecha), sin los commits que solo traen `docs/respuestas/`, y los días.
- **Disco y git** (`infra/novedades-proyectos.ts`): el `git log` (200, con archivos); lo hecho acá, del reflog de HEAD, de las ramas `paralelo/…` y de `copias.json` › `hechos`; `novedades-proyectos.json` con `visto` y `sola` por proyecto (la primera vez, lo de ahora visto; lo de un proyecto que ya no está se limpia).
- **El avance solo:** al terminar su turno (`FinDeTrabajo.desde`, cuando empezó su conversación) anota sus commits del reflog de la carpeta donde trabajó; en una copia, van al proyecto. El reflog guarda segundos: cuenta desde el segundo en que empezó.
- **Ventana:** la sección (`secciones/proyecto/Novedades.tsx`), los últimos 7 días y «Días anteriores»; el punto de la barra se cuenta al entrar, al cambiar el último commit (cuando Git se relee) y cuando el avance solo anota los suyos (`novedades-proyecto:cambio`). Sin git o sin commits, no está en la barra.
- **Ajuste al construir:** las preguntas y los documentos que nombra un cambio van como enlaces dentro de su mensaje (el mismo HTML de la conversación), no como botones aparte: así sirven todos los códigos y citas, no solo uno. Ver en Git abre el Historial con ese commit desplegado.
- **Pruebas:** `tests/nv2-novedades-proyecto.test.ts` (11: reglas y un repositorio de verdad con un remoto, el avance solo y una copia); de punta a punta `tests/e2e/nv2-novedades-proyecto.spec.ts`. Capturas: `test-results/nv2-punto-barra.png` y `nv2-novedades.png`.

### NV-I1 — El changelog de Iridium en Acerca de (2026-12-05)
- **Armado** (`tools/armado.ts`): la versión lleva los últimos 300 commits fuera de `docs/`, con el mensaje entero y el número de versión de cada uno (la cuenta de `tools/version.ts`, sacada del diff del `version` del `package.json` en una sola llamada a git).
- **Reglas** (`compartido/novedades.ts`): el frente de un mensaje (lo de antes de «:», una o dos palabras; un código delante, como «T-202:», no es frente y se saca), las versiones abiertas con sus cambios y lo no visto. Ajuste al construir: un cambio más nuevo que todas las versiones abiertas (una versión armada con un número viejo, como en modo desarrollo) va en la más nueva, no en «anteriores».
- **Disco** (`infra/novedades.ts`): `novedades.json` v2 con las versiones abiertas (las últimas 100); el v1 se lee con la lista vacía.
- **Ventana:** el punto en el ⚙ y en la pestaña Acerca de; el ⚙ con algo sin ver abre en Acerca de. Lo visto se anota al salir de Acerca de. El aviso flotante se borró de `Avisos.tsx`.
- **Pruebas:** reglas y disco en `tests/q290-actualizaciones.test.ts` (15); de punta a punta en `tests/e2e/q290-novedades.spec.ts` (el punto, Acerca de con 3 sin ver, plegar, al salir queda visto, la primera vez nada). Capturas: `test-results/nv1-punto-ajustes.png` y `nv1-acerca-de.png`.


## Próximo paso
La calidad del frente (paso 8): NV-I3 probada en Q-445, todo bien (va sola).
