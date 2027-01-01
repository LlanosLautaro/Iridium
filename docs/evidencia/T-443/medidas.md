# T-443 · Una corta al lado de una larga: las medidas

Medido el 2027-01-01 con `tools/medir-al-lado.mjs`, lanzado con `correr` y `sola: true`. Cada renglón de `medidas.jsonl` es una corrida. Al lado de la larga van cortas **una detrás de otra, sin pausa**: es peor que lo que pasa de verdad, que es una cada tanto.

## La larga es la suite entera de Vitest
| Vuelta | Caso | Tardó | Fallas | Otros corriendo por fuera |
|---|---|---|---|---|
| 1 | sola | 500 s | 4 de 4239 | no se medía |
| 1 | con cortas | 555 s | 4 de 4239 | no se medía |
| 2 | con cortas | 312 s | 1 de 4272 | 26 % del tiempo |
| 2 | sola | 176 s | 1 de 4272 | 8 % |
| 3 | sola | 218 s | 0 de 4272 | 27 % |
| 3 | con cortas | 249 s | 0 de 4272 | 18 % |

- **Vueltas 2 y 3: ninguna falla nueva al lado de las cortas, y las 8 cortas pasaron.** La falla de la vuelta 2 es la misma en los dos casos: la prueba de T-184, que estaba mal escrita y arregló T-465.
- **Vuelta 1: no sirve para comparar.** La suite sola ya fallaba cuatro, tres de ellas con la PC muy cargada, y tardó el doble de lo normal. Con cortas fallaron dos que sola no habían fallado, y en la corta `pa16-encargos` fallaron dos por tiempo. No se repitió en las vueltas siguientes. La causa exacta no se confirmó.
- **Cuánto frena:** un 14 % en la vuelta 3 y un 77 % en la 2, donde además hubo más carga de otros.

## La larga abre la app (Playwright, 23 pruebas de 4 archivos)
| Orden | Caso | Tardó | Fallas | Otros corriendo por fuera |
|---|---|---|---|---|
| 1 | sola | 288 s | 0 | 21 % del tiempo |
| 2 | con cortas | 208 s | 0 | 21 % |
| 3 | con cortas | 193 s | 0 | 8 % |
| 4 | sola | 161 s | 0 | 0 % |
| 5 | sola | 161 s | 0 | 0 % |
| 6 | con cortas | 194 s | 0 | 8 % |

- **Ninguna falla en las seis, y las 16 cortas pasaron.**
- **Cuánto frena:** cerca de un 20 % (de 161 a 194 s). La primera tardó más que todas sin tener cortas al lado; no se sabe por qué.

## Por qué las que abren la app no entran como cortas
Se pasó la regla por todo el historial de encargos del 2027-01-01, en el orden en que corrieron:

| Qué corre | Corridas | De menos de 3 minutos | Habrían entrado | Se habrían alargado |
|---|---|---|---|---|
| Sin ventana (Vitest, tipos, formato) | 100 | 89 | 69 | 0 |
| Abre la app (Playwright) | 148 | 74 | 0 | 0 |
| Lo demás (el motor, scripts) | 598 | 175 | no se permite | — |

Son 138 órdenes distintas en 148 corridas: casi nunca se repite la misma, así que nunca juntan las dos corridas buenas que pide la regla. Permitirlas no ahorraría nada hoy. Lo que no se midió es una corta que abre la app al lado de una larga.
