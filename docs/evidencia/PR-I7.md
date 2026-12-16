# Comprobado — PR-I7 · Lo comprobado sale de la Bandeja y del celular
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-15
**Cómo:** la app ya armada (`out/`) abierta con Playwright y el motor falso, oculta: `pnpm exec playwright test tests/e2e/t262-comprobado.spec.ts tests/e2e/an2-movil.spec.ts tests/e2e/t161-se-decide.spec.ts` (9 de 9 pasan) y `pnpm vitest run tests/t262-comprobado.test.ts` (11 de 11); más un spec temporal (ya borrado) que abrió en la PC una prueba con `Comprobado:` con sus detalles desplegados, una prueba sin `Comprobado:` y una decisión
**Gasto:** 64 mil tokens en 2 min

- [x] En la Bandeja de la PC, la prueba con `Comprobado:` muestra su título, «Mostrar detalles» y sus casillas, y nada del informe (ni «Lo comprobó otra IA», ni los criterios, ni capturas, ni «Lo que te toca a ti»); con los detalles abiertos solo aparece el contexto — `evidencia/PR-I7/pc-solo-casillas.png`, `evidencia/PR-I7/pc-detalles-abiertos.png`
- [x] En el celular (la app web de `movil/`), la prueba con `Comprobado:` muestra su título, «Mostrar detalles» y su casilla, y nada del informe — `evidencia/PR-I7/movil-solo-casillas.png`
- [x] Una prueba sin `Comprobado:` y una decisión se ven como antes: casillas con «Nota, si falló»; opciones con «Qué se decide», la recomendada marcada y «Otro», en la PC y en el celular — `evidencia/PR-I7/pc-decision.png`, `evidencia/PR-I7/movil-prueba.png`, `evidencia/PR-I7/movil-decision.png`
- [x] El control sigue marcando un `Comprobado:` cuyo informe no está («Q-2: «Comprobado:» cita `evidencia/borrado.md`, que no está en `docs/`…»): lo cubre la prueba automática `tests/t262-comprobado.test.ts` › «el control marca el informe que no está», que pasa — es lógica, sin captura
