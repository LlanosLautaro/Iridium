# La medición del evaluador

> Paso «Medir el evaluador» de la ruta de Agentes (`definicion.md` › La medición, D-342 › C). Primera medición: 2026-12-13, con los informes de `docs/evidencia/`. Se cierra cuando contestes las pruebas que esperan.

## Qué se midió
Los 17 informes de `docs/evidencia/` del 2026-12-13:
- **Seis iteraciones** que pasaron por el evaluador antes de dejarte su prueba: PR-I4, PR-I5, T-256, T-257, T-260 y T-264.
- **Once pruebas que ya te esperaban** y pasaron por él después (D-347 y D-348): Q-463, Q-466, Q-474, Q-475, Q-476, Q-478, Q-481, Q-492, Q-493, Q-501 y Q-503.
- **Tus respuestas** a pruebas con `Comprobado:`: Q-494 y Q-497.

## Lo que encontró antes que vos
| Informe | Criterios bien | Fallas que encontró | Qué eran | Lo que te dejó |
|---|---|---|---|---|
| PR-I4 | 6 | 2 | lo que no podía comprobar salía dos veces y sin rótulo «te toca»; `[-]` se veía escrito en Docs | si se entiende |
| PR-I5 | 6 | 0 | — | tu celular |
| T-256 | 8 | 0 (dos detalles para tu ojo) | «Solo lectura» chico; el reloj se ve apagado aunque ahora se puede tocar | si se entiende |
| T-257 | 9 | 1 | **privacidad**: con un APK nuevo, Poner al día subía sin repasarlo | tu cuenta de GitHub |
| T-260 | 6 | 2 (en la primera vuelta) | la papelera contaba la versión elegida; la dirección se nombraba distinto y dos avisos quedaban juntos | si se entiende |
| T-264 | 4 | 1 | sin «Usar la PC», la consola general de Codex todavía podía llegar a la PC | — |
| Q-466 | 5 | 1 | **publicar con un instalador real no terminaba nunca** (el `default_app.asar` de Electron) | tu cuenta de GitHub |
| Q-474 | 3 | 1 | el selector del avance solo mostraba el modelo del chat (T-268) | — (cerrada) |
| Q-475 | 6 | 1 | la pastilla «demo» cortada (T-269) | — (cerrada) |
| Q-463 | 3 | 0 | — | — (cerrada) |
| Q-476, Q-478, Q-481, Q-492, Q-493, Q-501, Q-503 | 26 | 0 | — | Q-492 y Q-501: tu juicio; Q-503: tu cuenta; las otras, cerradas (Q-476, después, con la app del celular) |
| Q-476 y Q-482, con la app del celular en un navegador de teléfono | 4 | 0 | — | — (cerradas; que un sitio abra el navegador de Android, a Q-496) |
| AN-I6 | 7 de 8 (los 8, en la segunda vuelta) | 1 (y dos detalles) | «Trabajando» del botón Conversación en celeste, no en verde; el cuadro con una Iridium vieja invitaba a escribir; tras mandar algo, hasta 6 s para ver lo siguiente | tu celular y si se lee cómodo |

- **9 fallas encontradas antes de que te llegaran**, todas arregladas en el mismo turno y vueltas a mirar. Dos eran serias: la de privacidad del APK y la de Publicar que no terminaba nunca con un instalador de verdad; ninguna la habían visto las pruebas automáticas.
- **De qué tipo:** 4 de funcionamiento (el APK sin repaso, el instalador, la cuenta de la papelera, la consola de Codex) y 5 de lo que se ve o se entiende (la pastilla cortada, el selector, el rótulo, el `[-]` escrito, el nombre de la dirección). El evaluador de hoy, con una sola lente, ya ve cosas de UI/UX porque mira capturas: la lente de UI/UX tiene con qué empezar.
- **Lo que no pudo comprobar** (`[-]`), 6 renglones, son todos de los que D-348 te deja: tu ojo (si se entiende), tu celular y tu cuenta de GitHub. Ninguno quedó por falta de herramientas.

## Lo que te ahorró
- **9 pruebas cerradas sin que las toques:** Q-463, Q-474, Q-475, Q-476, Q-478, Q-481, Q-482, Q-493 y Q-504.
- **En las que quedan**, solo lo tuyo: Q-466 y Q-503 pasaron de recorrer la app a lo que se hace con tu cuenta; Q-492 y Q-501, a una casilla de juicio.
- **82 casillas** comprobadas por otra IA (39 de las iteraciones y 43 de las pruebas que esperaban).
- **Lo del celular que se ve se puede comprobar** (2026-12-13): la app del celular abierta en un navegador del tamaño de un teléfono, como en AN-I6, alcanza para lo que muestra una pantalla; al usuario le queda su celular de verdad (instalar, abrir otra app) y su ojo.

## Tus pruebas después del evaluador
| Prueba | Casillas | Fallaron |
|---|---|---|
| Q-494 (lo comprobado en la Bandeja) | 2 | 0 |
| Q-497 (la papelera de Diseño) | 2 | 0 |

Antes del evaluador fallaban 16 de 108 pruebas (Q-491, 15 %). Con dos respuestas no se puede decir si bajó: con ese 15 % lo esperable en dos es ninguna falla. Hacen falta al menos cinco: esperan Q-466, Q-492, Q-496, Q-501, Q-503 y Q-505.

## Cuánto gasta
| Pasada | Gasto | Por prueba o iteración |
|---|---|---|
| Ocho pruebas que esperaban (D-347) | 251 mil tokens en 29 min | unos 31 mil y 4 min |
| Cuatro pruebas con la regla nueva (D-348), con el Claude de verdad | 188 mil tokens en 23 min | unos 47 mil y 6 min |
| T-264, con el Codex de verdad | 88 mil tokens en 6 min | 88 mil |
| Segunda vuelta de Q-466 | 13 mil tokens en 3 min | — |
| AN-I6 (la conversación en el celular, con la Iridium de verdad y el motor falso) | 121 mil tokens en 8 min · 75 mil en 3 min (segunda vuelta) | 196 mil |
| Q-476 y Q-482 (con la app del celular) | 63 mil tokens en 2 min | unos 32 mil y 1 min |
| PR-I4, PR-I5, T-256, T-257, T-260 | sin medir (anteriores al `**Gasto:**`) | — |

- En total, **540 mil tokens en 61 minutos** para 13 pruebas o iteraciones: **unos 40 mil tokens por pasada**. Las que usan la IA de verdad (Claude o Codex) cuestan más, y la segunda vuelta de lo que falló es barata.
- **Lo que falta para la regla de frenar** (que el gasto no pase lo que cuesta la iteración): Iridium no guarda cuánto gastó el turno que hizo la iteración, así que no hay con qué comparar. Al cerrar la medición se compara con lo que marque el pie de la conversación (y con T-270, que lo muestra mientras trabaja).

## Por ahora
- **Encuentra cosas de verdad, y antes que vos:** 9 fallas en 17 pasadas, dos serias. Es la parte de «para seguir» que ya se ve.
- **Cuesta poco frente a una iteración:** unos 40 mil tokens y 5 minutos por pasada.
- **Falta lo principal:** si tus pruebas fallan menos. Se cierra con tus respuestas y te muestro los números en una pregunta para decidir si se sigue con las lentes.

## Para cerrar la medición
1. Con al menos cinco respuestas de las pruebas con `Comprobado:`, contar cuántas casillas tuyas fallaron y en qué: lo que el evaluador marcó bien y estaba mal (se le escapó), lo que no podía ver y lo que una lente de UI/UX hubiera visto.
2. El gasto de la iteración misma, para la regla de frenar.
3. Una `Q-n` de decisión con los números: seguir con las lentes (`definicion.md` › Funcionalidades) o frenar.
