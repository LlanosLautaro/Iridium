# Estado del módulo: Preguntas

**Tipo:** sección (la tarjeta de una pregunta en la Bandeja y en el celular, y cómo la escribe la IA; R-188)
**Última actualización:** 2026-12-10
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/iridium/` · `src/main/core/visor/preguntas.ts` · `src/main/core/citas.ts` · `src/main/core/control/preguntas.ts` · `src/main/core/anotar.ts` · `src/renderer/secciones/pendientes/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (2026-12-09; elegida la A en Q-471, D-325) | `propuesta.md` |
| 2. Definición | descartado (la propuesta y D-325 alcanzan: es un formato y una tarjeta) | — |
| 3. Investigación | descartado (sin dominio propio) | — |
| 4. UX | descartado (la maqueta `pregunta-clara.html` es la UX) | — |
| 5. Diseño técnico | descartado (lo que toca está en `propuesta.md` › Qué toca construirlo) | — |
| 6. UI (solo si hay piezas nuevas) | hecho (2026-12-09: la pieza «Qué se decide» en `piezas.css`) | `diseno/piezas.css` |
| 7. Construcción | en curso (PR-I1 hecha; espera Q-476, la prueba) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-09 con R-188 (D-323, T-235).** Una pregunta de decisión tiene que entenderse sin abrir nada. La propuesta (`propuesta.md`, maqueta `diseno/pantallas/pregunta-clara.html`) pone arriba «Qué se decide» (una línea `Decide:`), cada opción con lo que cambia debajo, y lo citado plegado en una línea por cita (la `D-n` ya no se despliega con sus campos). De paso se arregló la letra repetida de R-188 («A) A)»): `anotar_pregunta` la quita si la IA ya la escribió y el control la marca. Elegiste en Q-471 la forma A (D-325). **Construida el 2026-12-09 (PR-I1):** la Bandeja y el celular muestran «Qué se decide» arriba y lo que cambia en cada opción; lo citado va en una línea por cita con «Ver». El framework, `anotar_pregunta` y el control lo piden en las decisiones nuevas; las de antes siguen valiendo hasta que cada proyecto se pone al día con su novedad. Falta que lo pruebes (Q-476).

**2026-12-10, lo citado a la vista (Q-468 A, D-332):** T-222 pasa a este frente. Sin formato nuevo: Iridium reconoce en la pregunta las maquetas, diagramas y enlaces que ya se citan y los muestra en su cuadro (hasta 4). Va solo, grande.

## Ruta
- [x] Escribir la propuesta: qué muestra la tarjeta para decidir sin abrir nada y cómo escribe la IA la pregunta, con maquetas (T-235)
- [x] Construir la pregunta que se entiende sola: el formato en el framework, el lector, el control, `anotar_pregunta`, la Bandeja y el celular, en un mismo cambio (T-235, PR-I1)
- [ ] Probarla en la Bandeja y en el celular (T-235, Q-476, chico)
- [ ] Mostrar en la pregunta lo que cita: maquetas, diagramas y sitios, sin formato nuevo (T-222, D-332, grande, sola)
- [ ] Que una pregunta para aprobar muestre lo que se aprueba (T-161, grande, depende; con lo citado a la vista, T-222)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| PR-I1 | La pregunta que se entiende sola: «Qué se decide», lo que cambia en cada opción y lo citado en una línea (T-235, D-325) | en curso (hecha; espera Q-476) |

## Log de iteraciones

### PR-I1 — La pregunta que se entiende sola (2026-12-09)
- **Formato** (`SKILL.md` › Las preguntas, y su novedad del 2026-12-09): una decisión lleva `Decide:` debajo de `Tipo:` (qué se elige, por qué ahora, qué frena; en una aprobación, lo nuevo) y sus opciones una por renglón, `A) Texto (recomendada: por qué) — lo que cambia`. El título nombra lo que se elige. `pasar-al-framework.md` lo pide también.
- **Lector:** la opción separa lo que va después de la raya (`cambia`); el contexto separa `Decide:`. Las preguntas de antes se leen igual (una opción vieja con raya muestra lo de después como «lo que cambia»).
- **Control:** con `Decide:`, o en un proyecto al día con la novedad, pide `Decide:` en toda decisión, lo que cambia en cada opción, un título que no sea solo «¿Va así…?» y ninguna opción que repita Otro; marca un `Decide:` vacío. Lee las opciones de una por renglón (antes las daba por mal escritas). Las preguntas de los proyectos que no se pusieron al día no se marcan (D-325: las viejas siguen valiendo).
- **`anotar_pregunta`:** campos `decide` (obligatorio en una decisión) y `cambia` en cada opción (también acepta la raya en el texto); rechaza «¿Va así…?» solo y «cuéntalo en Otro». Escribe las opciones una por renglón.
- **Bandeja:** «Qué se decide» arriba (pieza nueva del sistema, `piezas.css` › Qué se decide), lo que cambia debajo de cada opción y en lo respondido; lo citado en «Mostrar detalles», una línea por cita (código, nombre y «Ver»), sin desplegar la `D-n`.
- **Celular:** lo mismo: «Qué se decide» bajo el título y lo que cambia en cada opción.
- **Pruebas:** lector, control, conector, respuesta y celular (Vitest), y de punta a punta la Bandeja (`i3-pendientes`, `t169`) y el celular (`an1-movil`, `an2-movil`), con capturas.
- La versión del `package.json` no sube: el frente no cierra (sigue T-161).

## Próximo paso
Construir lo citado a la vista (T-222, D-332), que va solo; con la prueba Q-476, pasar T-235 a `hecho`. Después, T-161.
**Leer antes:** `modulos/orden/propuesta-lo-que-cita.md`, la maqueta `diseno/pantallas/pregunta-citas.html` y D-332.

## Preguntas abiertas
- **Q-476 — Probá la pregunta que se entiende sola**
  Tipo: prueba · Frente: Preguntas
  Contexto: Entra con la próxima versión armada (`scripts.md` › Armar la última versión). Se ve en las decisiones nuevas que escriba la IA; las de antes siguen como estaban. Lo que se cambió, en `modulos/preguntas/estado.md` › Log de iteraciones.
  - [ ] En la Bandeja, una decisión nueva muestra «Qué se decide» debajo del título, sin abrir nada
  - [ ] Cada opción dice debajo, en gris, qué cambia si la elegís
  - [ ] En «Mostrar detalles», cada cita es una sola línea con «Ver», y «Ver» abre el documento
  - [ ] En el celular, la misma decisión muestra «Qué se decide» y lo que cambia en cada opción
