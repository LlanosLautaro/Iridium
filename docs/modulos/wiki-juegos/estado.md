# Estado del módulo: Wiki de juegos

**Tipo:** plugin (el framework)
**Última actualización:** 2026-12-27
**Nivel de protección:** hereda P2
**Toca:** `recursos/plugins/iridium/skills/biblioteca/juegos/` · `recursos/plugins/iridium/skills/biblioteca/SKILL.md`

Lo que la Biblioteca sabe de hacer videojuegos: el contenido. Cómo se muestra, se guarda y se publica es del frente Biblioteca (`../plantillas/estado.md`).

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (el pedido del usuario del 2026-12-27) | `plan.md` › Qué pidió el usuario |
| 2. Definición | hecho (D-437, D-438) | `plan.md` |
| 3. Investigación | descartado (cada página es una investigación) | — |
| 4. UX | descartado (se ve en la sección Biblioteca) | — |
| 5. Diseño técnico | descartado (sin código) | — |
| 6. UI (solo si hay piezas nuevas) | descartado | — |
| 7. Construcción | en curso (la primera tanda) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
El frente se abrió el 2026-12-27 con el plan de una carrera: 26 materias, una ya hecha (los mundos). La primera tanda son tres, por encargos de investigación con Sonnet y su evaluador; van de a una. Ya están las tres: el mapa (`juegos/disciplinas.md`), el diseño de juegos (`juegos/diseno-de-juegos.md`) y el sonido (`juegos/sonido.md`); sigue el repaso.

## Ruta
- [x] El plan: las materias, sus bordes y de dónde sale cada cosa que pediste, comparado con cinco carreras (D-438)
- [x] El mapa: cómo se hace un videojuego y qué disciplinas tiene (T-377, mediano, sola)
- [x] El diseño de juegos en general: sus reglas, marcos, dificultad y equilibrio, con casos de juegos (T-377, mediano, sola)
- [x] El sonido en general: qué hace, sus familias, cómo responde y cómo se comprueba, también para quien no oye (T-377, mediano, sola)
- [ ] Repasar la primera tanda, corregir el plan y encargar la que sigue (T-377, chico, sola)
- [ ] Qué es jugar: la historia de los juegos, el jugador, los controles y la sensación (T-377, grande, sola)
- [ ] El relato y el lugar: la narrativa, los personajes, los niveles (T-377, grande, sola)
- [ ] Lo que se ve: dirección de arte, hacer el arte, entornos, luz y cámara, animación, efectos (T-377, grande, sola)
- [ ] La música, la interfaz, el combate, la IA de los personajes, el clima y los sistemas (T-377, grande, sola)
- [ ] Cómo se hace: programar, gráficos, jugar con otros, producción, publicar (T-377, grande, sola)
- [ ] Desglosar las materias en sus temas y, al final, los casos con entrevistas y datos medidos (T-378, grande, depende; cuando estén las materias y la biblioteca aparte, T-372)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| WJ-I1 | La primera tanda: el mapa, el diseño de juegos y el sonido (T-377) | en curso |

## Log de iteraciones
### WJ-I1 — La primera tanda
**Criterios de cada página, para su evaluador** (además de los de `referencias/investigar.md` › El evaluador):
- Los diez a quince conceptos centrales de la materia, según dos manuales y una carrera que la página nombra, están explicados; ninguno que se repita entre esas listas queda sin nombrar.
- Respeta su fila de `plan.md` › Las materias: no desarrolla lo que es de otra ni deja afuera lo que abarca.
- Lo que pidió el usuario y le toca a esa materia está en «Temas que faltan».
- Da ejemplos de juegos distintos: 2D y 3D, chicos y grandes, de varios géneros; no se inclina a uno.
- Alguien que no sabe del tema la entiende sin buscar palabras afuera.
- Hasta 300 líneas; `pnpm vitest run tests/pl-biblioteca.test.ts` pasa.

**Además, los del mapa** (`juegos/disciplinas.md`, E-40):
- Toda disciplina que aparece en dos o más de las carreras o marcos consultados está en la página.
- Cada disciplina dice qué hace, qué necesita de otras y qué les entrega.
- Dice en qué momento del desarrollo entra cada una, en qué orden conviene aprenderlas, qué cambia entre una persona, un equipo chico y uno grande, y en qué no se ponen de acuerdo carreras y estudios.
- Se entiende por dónde empezar según lo que uno quiera hacer.
- Cada disciplina con página la enlaza; las que no la tienen van en «Temas que faltan».

**El diseño de juegos (E-41, 2026-12-27):** `juegos/diseno-de-juegos.md`, con su evaluador (`docs/evidencia/E-41.md`, dos vueltas); `tests/pl-biblioteca.test.ts` pasó (33 de 33).

**Además, los del diseño de juegos** (`juegos/diseno-de-juegos.md`, E-41):
- Contesta: qué es un juego y qué es diseñarlo (con las definiciones que se discuten); los marcos y sus críticas; reglas, objetivos, decisiones con peso, bucles, sistemas y realimentación; progresión, dificultad, equilibrio y economía de adentro; qué cambia según el género; en qué orden se diseña y se prueba; qué sale mal, con casos de juegos de verdad; cómo se comprueba; en qué no están de acuerdo.
- Cada marco dice quién lo propuso y al menos una crítica.
- Hay ejemplos de juegos de al menos seis géneros.

**Además, los del sonido** (`juegos/sonido.md`, E-42):
- Contesta: qué hace el sonido (informar, dar peso, emocionar, situar) y su teoría (dentro o fuera del mundo, escucha, percepción, silencio); las familias (ambiente, clima, pasos, objetos, armas, interfaz, voces) y qué pide cada una; de dónde salen y cómo se diseñan; cómo responde al juego; la mezcla; el orden; qué sale mal; cómo se comprueba, también para quien no oye; en qué no están de acuerdo.
- En «Temas que faltan», cada familia y los casos que le cuelgan (el trueno, un disparo, los pasos).
- No repite lo que ya explican `sonido-y-tension.md` y `sonidos-realistas.md` y las enlaza donde toca; la música, una frase.
- Vale igual para un juego que no es realista.

**El sonido (E-42, 2026-12-27):** `juegos/sonido.md`, con su evaluador (`docs/evidencia/E-42.md`, dos vueltas; lo último que marcó, el 11, se corrigió después y no se volvió a mirar); `tests/pl-biblioteca.test.ts` pasó (33 de 33).

**El mapa (E-40, 2026-12-27):** `juegos/disciplinas.md`, con su evaluador (`docs/evidencia/E-40.md`, dos vueltas).

## Próximo paso
Con las tres de la primera tanda hechas, el chat del proyecto repasa y encarga la tanda que sigue (`plan.md` › En qué orden y cuántas a la vez).
**Leer antes:** `plan.md`.
