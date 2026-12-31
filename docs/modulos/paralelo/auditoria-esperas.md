# Auditoría: quién trabaja, quién espera y dónde se van el tiempo y los tokens

**Fecha:** 2026-12-31, con lo que había en marcha a las 14:53
**Cómo:** se compararon la pantalla, lo que Iridium tiene guardado de cada encargo, los procesos de la PC, el registro de turnos del día y las conversaciones de los 62 encargos terminados desde E-100. Las soluciones de la cola se probaron volviendo a pasar los 71 encargos reales del 30 y el 31 por reglas distintas.
**Para qué:** la próxima versión de Iridium (T-440 a T-447).

## En corto
- **La pantalla mostraba 13 trabajando y había una sola IA encendida.** En toda la PC trabajaban el Director y un programa de otro proyecto. Los demás eran encargos en la fila de las pruebas, con su IA apagada.
- **El freno de verdad es la fila de las pruebas:** estuvo ocupada el 96 % del día. Iridium seguía abriendo encargos que terminaban en esa misma fila.
- **Dos de cada tres corridas de la suite entera fallan,** casi siempre por las mismas nueve pruebas y por tiempo, no por lo que cambió el encargo. Cada una despierta a una IA cargada y la manda otra vez al final de la fila.
- **Que el evaluador corrija ahorra poco** (0,7 %). Ahorran más resumir antes de llamarlo y no pedirle la segunda vuelta cuando una prueba automática ya cubre la falla.

## Quién trabajaba de verdad
| Lo que se ve | Lo que pasaba | Cuántos |
|---|---|---|
| Director, con ruedita verde | La IA estaba encendida | 1 |
| La pestaña de otro proyecto: «2 esperando» | Una es un programa que sí corría; la otra, un encargo en la fila | 1 y 1 |
| Frentes, Mapa, Pulido, Biblioteca, Agentes, Ideas, En paralelo, Android, Wiki de juegos y Compartir, con ruedita gris | Su IA estaba apagada. Esperaba Iridium, para darles las pruebas | 10 |
| Orden, con punto verde | Había terminado y faltaba leerlo | 1 |
| El robot verde de abajo: 13 | Sumaba la IA encendida, el programa y los 11 de la fila | 13 |

Compartir (E-173) estaba en la fila desde las 08:35. Una IA apagada no gasta mientras espera. Si al volver pasó más de una hora y su conversación pesa más de 100 mil tokens, Iridium ya la sigue en un chat nuevo con un resumen (D-422): pasó en 10 de los 62 encargos.

La pantalla de ese momento: `evidencia/auditoria-encargos/hoy.png`.

## Los problemas

### A. Una marca para cosas distintas
1. **La ruedita gira igual para una IA encendida y para una apagada.** Solo cambia el color (D-449, R-246). Se lee «está trabajando».
2. **«Esperando» junta cinco casos:** un programa propio corriendo, algo que la IA dejó de fondo, la fila de un turno, la cola sin empezar y un encargo frenado. Solo en los dos primeros algo avanza.
3. **El robot cuenta como encendido lo que está en la fila** y se pone verde si hay una sola IA trabajando.
4. **Un encargo en la fila sigue figurando «trabajando»** en lo guardado y en lo que `frentes_ver` le contesta al Director, así que el Director también se confunde al repartir.
5. **Nadie ve su lugar en la fila** ni cuánto suele tardar lo que corre.

### B. La fila crece sin tope
6. El 31 hubo 144 corridas y 183 pedidos. La espera del medio fue de 15 minutos, una de cada diez pasó de 47 y la peor llegó a 382. Sumadas, 88,8 horas.
7. **Cuando un encargo entra en la fila deja libre su lugar, e Iridium abre otro.** El nuevo termina en la misma fila. Por eso había diez a medias y ninguno avanzaba.
8. **Lo corto espera detrás de lo largo:** 65 de las 144 corridas duraron menos de 3 minutos y suman solo 82.
9. **El primero de la fila puede perder su turno** mientras Iridium le prepara la carpeta (T-438, E-186 en marcha).
10. **El Director no puede dirigir la cola.** Solo tiene «después de»: no puede ordenar, empezar uno a la fuerza ni dejar uno sin empezar.

### C. Pruebas que fallan solas
11. De 38 corridas de la suite entera, 13 salieron en verde. De las 84 corridas de cualquier tipo que fallaron, 51 fallaron por tiempo agotado.
12. Las que más fallan, y en cuántos encargos distintos:

| Prueba | Fallas | Encargos |
|---|---|---|
| `tests/tienda/publicar-tienda.test.ts`, «si el push choca con otro cambio…» | 12 | 10 |
| `tests/pa16-encargos.test.ts`, «dos frentes preparan a la vez…» | 11 | 9 |
| `tests/e2e/t391-espera-programa.spec.ts` (T-409 y la de T-404) | 10 | — |
| `tests/or-calidad.test.ts`, pide menos de 500 ms y tarda de 713 a 875 | 7 | 6 |
| `tests/gestor/calidad-casos-limite.test.ts`, 300 proyectos en 2 s | 6 | 5 |
| `pa10-enjambre`, `pa26-entre-partes`, `e83-biblioteca-guardar`, `pa20-donde-sigue` | 4 o 5 cada una | — |

13. En cinco encargos de la Wiki de juegos la copia no tenía instalado lo que hace falta para probar («vitest not found»), y lo descubrieron después de hacer la fila.

### D. Dónde se van los tokens
Todo en «tokens equivalentes», que pesan distinto lo que se relee, lo nuevo y lo que escribe la IA. Los 62 encargos gastaron 214,6 millones.

| Parte | Cuánto |
|---|---|
| La IA, hasta llamar al evaluador | 44 % |
| El evaluador | 35 % |
| La IA, desde el último veredicto hasta cerrar | 10 % |
| La IA, mientras se evalúa y corrige | 9 % |
| Otros ayudantes | 2 % |

14. **Se resume en 30 de los 62 encargos.** De las 35 veces que se resumió el último chat de un encargo, 21 fueron automáticas y a mitad del trabajo, con unos 365 mil tokens. Más de la mitad de lo que gasta la IA lo gasta con más de 200 mil encima.
15. **Es cierto que las correcciones son chicas:** 26 de 37 segundas vueltas del evaluador miraron un cambio de 20 líneas de código o menos, y 21 de esas no tocaron código. Esas 26 costaron 5 de los 77,9 millones del 30 y el 31.
16. **El control de formatos** devuelve el trabajo a una IA cargada: 31 veces, alrededor del 2 % de lo que gasta la IA.
17. **Cada encargo nace con unos 46 mil tokens,** el 17 % de lo que gasta la IA. Unos 11 mil son skills, agentes y conectores de otros temas.

## Las soluciones

### 1. Que cada marca diga la verdad
T-440. Una marca por estado, la misma en las pestañas de los proyectos, las del chat, Frentes, el robot y el celular. **Lo único que gira es una IA encendida.**

| Estado | Marca | Qué dice al pasar el mouse |
|---|---|---|
| Trabajando | Ruedita verde que gira | La IA está trabajando |
| Corre un programa | La consola, quieta, con sus minutos | Corren sus pruebas hace 6 min; suelen tardar 8. La IA está apagada y vuelve sola |
| En la fila | Su lugar: «3.º» | 3.º en la fila de las pruebas. La IA está apagada y vuelve sola cuando le toque |
| Por empezar | Nada; en Ahora, su número en la cola | Qué condición le falta |
| Te necesita o frenado | Como hoy | Como hoy |

- El robot cuenta solo las IA encendidas. Los programas y la fila van al lado, en gris y con su propio número.
- «En la fila» pasa a ser un estado de verdad en lo guardado y en `frentes_ver`, no un «trabajando» con una aclaración.
- «Suelen tardar» sale de las corridas anteriores de la misma orden, que Iridium ya guarda. Es la primera parte de T-437.
- Reemplaza la ruedita gris de R-246 y D-449, y lo que E-187 está por sumar a la lista de Frentes.
- Cómo se ve: `diseno/pantallas/esperas.html`, la fila en un botón (elegida, D-479). La otra, cada uno en su pestaña, quedó en `diseno/pantallas/esperas-b.html`.

### 2. Una cola que se dirige
T-441, T-443 y T-438. «El trabajo solo» de antes sí sirve: la lista de lo que se puede repartir (PA-I21, D-448) alimenta la cola, y el Director manda sobre ella.

- **El Director elige al dejar un encargo:** empezar ya, a la fuerza, o a la cola. Puede ordenarla, dejar uno para empezar a mano y poner condiciones: después de otro, a partir de una hora, con la fila libre, con uso disponible. El usuario puede hacer lo mismo desde Frentes › Ahora.
- **A la fuerza no salta los turnos:** dos no cambian la carpeta ni usan el motor a la vez.
- **Un tope de encargos a medias:** con 3 en la fila no se abre otro, salvo a la fuerza (elegido, D-478). El número se puede cambiar, y queda registrado cómo anda para subirlo a 4, 5 o 6.
- **Sin turno para lo que no puede correr:** una copia sin sus herramientas instaladas se detecta antes de entrar en la fila (T-443).
- **Lo corto por un lugar aparte:** lo que suele tardar menos de 3 minutos no espera a lo largo. Se cierra cuando corre una medida que tiene que ir sola (T-434) o el motor.

Lo que habría cambiado con los 71 encargos reales del 30 y el 31:

| Regla | Horas de espera sumadas | Esperas de más de 55 min | Duración del medio |
|---|---|---|---|
| Hoy, con T-438 arreglado | 73 | 28 | 1,0 h |
| Tope de 3 en la fila | 50 | 5 | 1,0 h |
| Tope de 2 | 45 | 4 | 1,0 h |
| Lugar aparte para lo corto | 60 | 17 | 0,9 h |
| Sin fallas falsas | 65 | 24 | 0,9 h |
| Tope de 3 y lugar aparte | 43 | 8 | 0,9 h |
| **Las tres juntas** | **38** | **8** | **0,7 h** |

La simulación tiene límites. Supone que dos de cada tres fallas son falsas, y no cuenta que una corrida corta frena un poco a la larga que va al lado. El lugar aparte se prueba primero con las pruebas sin ventana, y se mide si hace fallar a otras.

### 3. Pruebas en las que se puede confiar
T-442, en marcha en E-188. Va primero: no necesita ninguna decisión y sin esto lo demás rinde menos.

- Arreglar las nueve que fallan solas sin aflojar lo que comprueban: cada una, con menos trabajo o sin depender de cuánto tarda la PC.
- Las que miden velocidad van aparte, en una orden que corre sola, y no frenan el juntado de un encargo.
- Queda listo si la suite entera pasa cinco veces seguidas, dos de ellas con otra tanda pesada al lado.

Después, con números nuevos, se mira si conviene correr la suite entera una vez por tanda de encargos juntados y no en cada uno: hoy es el 37 % del tiempo de la fila.

### 4. Menos tokens por encargo
| Solución | Ahorro | Riesgo |
|---|---|---|
| Resumir justo antes de llamar al evaluador, con todo en git (T-444) | 3,7 %, y evita resumir a mitad del trabajo | Bajo: lo hecho ya está escrito y guardado |
| Segunda vuelta solo si la corrección pasa de 20 líneas o no tiene una prueba automática que la cubra (T-446, elegido, D-480) | Hasta 6 % | Medio: hay que medir qué deja pasar en los diez siguientes |
| Un frente nace solo con las skills y conectores de su trabajo (T-445) | Hasta 4 % de lo que gasta la IA | Bajo: puede pedir lo que le falte |
| Sonnet para evaluar lo chico, ajustando cuánto razona (T-447, idea que el usuario aprobó) | Puede ser el mayor, sin medir | Alto hasta medirlo: diez encargos chicos con los dos, y se compara qué deja pasar cada uno |

Los porcentajes salen de períodos distintos y no se suman tal cual.

## Lo que se miró y no conviene
- **Que corrija el evaluador:** ahorra unos 1,6 millones, el 0,7 %. Al terminar, ya lleva unos 196 mil tokens encima, casi lo mismo que la IA que hizo el trabajo (224 mil). Y quien corrige deja de ser quien mira con ojos limpios (D-341). Lo caro es la segunda mirada completa, y eso lo resuelve T-446.
- **Pasar primero lo corto, sin lugar aparte:** baja la espera de 73 a 69 horas y nada más.
- **Más IA a la vez:** hoy pueden trabajar 4. Con la fila de las pruebas al 96 %, sumar IA solo la alarga.
- **Dos tandas largas a la vez:** en E-179 hizo fallar nueve pruebas por tiempo.
- **Mantener caliente la conversación de quien espera:** cuesta más que seguir en un chat nuevo (`research/costo-de-contexto.md`).

## El orden
1. **Ya:** las pruebas que fallan solas (T-442), con el turno del primero de la fila (T-438, E-186).
2. **Enseguida:** la cola con su tope (T-441, E-189) y las marcas (T-440, E-190), con la fila en un solo botón (D-479).
3. **Después:** el lugar para lo corto (T-443), resumir antes del evaluador (T-444), la segunda vuelta (T-446) y el arranque liviano (T-445).
4. **Se vuelve a medir** a los 30 encargos, con las mismas cuentas de este documento, antes de tocar el modelo del evaluador (T-447).

Se da por bueno si, en ese segundo repaso, la suite entera sale en verde 9 de cada 10 veces, ninguna espera pasa de una hora con la PC prendida y la pantalla cuenta las mismas IA que procesos hay.
