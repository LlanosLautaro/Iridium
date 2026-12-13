# Comprobado — PR-I4 · Lo comprobado en la Bandeja
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-13
**Cómo:** la app armada en `out/` abierta con Playwright y el motor falso (ventana oculta), con una spec temporal propia y un proyecto de muestra con tres pruebas: informe de otra IA (5 criterios, 3 capturas), informe de la misma IA, y un `Comprobado:` a un informe que no existe
**Gasto:** sin medir (de antes de que el informe lo anotara)

- [x] Una prueba con `Comprobado:` muestra en su tarjeta, sin abrir «Mostrar detalles», «Lo comprobó otra IA» y «3 de 5» — `evidencia/PR-I4/tarjeta.png`
- [x] Cada criterio aparece con su marca (✓, ✕, ·) y el que falla y el que no se pudo dicen su porqué — `evidencia/PR-I4/tarjeta.png`
- [x] Las capturas se ven en chico con su criterio debajo; un clic agranda una sobre la Bandeja («1 de 3»), → pasa a la siguiente (2 de 3, 3 de 3; en la última se queda) y Esc cierra. Con tres capturas, la tercera queda cortada en la tarjeta y hay que desplazar a lo ancho para verla entera — `evidencia/PR-I4/grande.png`, `evidencia/PR-I4/grande-tercera.png`
- [x] «Ver el informe» abre el informe en Docs. Ahí el renglón `[-]` se ve como viñeta con «[-]» escrito, no como casilla como los `[x]` y `[ ]` — `evidencia/PR-I4/informe.png`
- [x] Un informe con `**Quién:** la misma IA …` se muestra como «Lo comprobó la misma IA que lo hizo» — `evidencia/PR-I4/misma-ia.png`
- [x] Un `Comprobado:` que cita un informe que no existe: la tarjeta dice «No se encontró el informe» y la ruta — `evidencia/PR-I4/falta.png`
- [-] Se entiende sin explicación qué ya está comprobado y qué te toca — necesita tu ojo: la separación existe (la lista con marcas y las casillas con «Nota, si falló»), pero no hay un título que diga «Te toca a vos», y un criterio `[-]` aparece dos veces (en lo comprobado y como tu casilla)
