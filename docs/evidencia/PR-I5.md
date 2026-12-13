# Comprobado — PR-I5 · Lo comprobado en el celular
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-13
**Cómo:** la app del celular ya armada (`movil/dist`) en un Edge sin ventana del tamaño de un teléfono, contra el servidor del celular de verdad y un proyecto en una carpeta temporal (Playwright, con la preparación de `tests/e2e/an2-movil.spec.ts` en una prueba temporal ya borrada); el informe citado tenía 2 `[x]`, 1 `[ ]` y 2 `[-]`. También pasa la prueba existente de T-262 en `an2-movil.spec.ts`.
**Gasto:** sin medir (de antes de que el informe lo anotara)

- [x] Arriba dice quién lo comprobó y cuántos andan y cuántos quedan para el usuario: «Lo comprobó otra IA · 2 de 3 andan · 2 quedan para ti», y con `**Quién:** la misma IA (…)` dice «Lo comprobó la misma IA que lo hizo» — `evidencia/PR-I5/otra-ia.png` `evidencia/PR-I5/misma-ia.png`
- [x] Cada criterio comprobado con ✓ (verde) si anda y ✕ (rojo) si falla; el porqué del que falla («falla: salen por nombre») va debajo, en gris — `evidencia/PR-I5/otra-ia.png`
- [x] Lo que el evaluador no pudo comprobar (`[-]`, dos criterios) no aparece en la lista de lo comprobado: va solo en las casillas, debajo de «Lo que te toca a ti» — `evidencia/PR-I5/otra-ia.png`
- [x] Dice la fecha y cuántas capturas hay, y que se ven en la PC («2026-12-11 · 2 capturas, en la Bandeja de la PC»); no manda las imágenes: la página no tiene ninguna imagen ni las pide, y con dos capturas de 400 KB en el proyecto el celular recibió menos de 4 KB en total al abrir la pregunta — `evidencia/PR-I5/otra-ia.png`
- [x] Si el informe citado no existe dice «Lo comprobado · No se encontró el informe» y la pregunta sigue entera, con sus casillas, la nota y Enviar — `evidencia/PR-I5/sin-informe.png`
- [x] Una prueba sin `Comprobado:` se ve como antes: ni lo comprobado ni el rótulo «Lo que te toca a ti», solo las casillas — `evidencia/PR-I5/sin-comprobado.png`
- [-] Se entiende en el celular de verdad, con la app instalada — necesita tu celular
