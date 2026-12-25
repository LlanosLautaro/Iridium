# Diseño técnico del Director (parte 7, etapa 4)

**Fecha:** 2026-12-25
**Base:** `director.md` (D-407, D-409), `encargos.md` (D-414, D-415) y `ux.md` › Parte 7. Los encargos ya andan en tu juego (Q-579).

## Las iteraciones
Cada una sirve sola, y todas valen solo en los proyectos que trabajan por encargos.

| ID | Qué se construye | Se da por buena si |
|---|---|---|
| PA-I19 | Despertar al chat del proyecto cuando sus encargos terminan o se frenan | Pides varias cosas, te vas y al volver ya te contó qué quedó y siguió con lo que faltaba |
| PA-I20 | Seguir en su conversación, resumirla o abrir una nueva (`director.md` › 7. Los chats y la caché) | Con la tabla como pruebas; un chat nuevo se ve como una línea y sabe qué hay en marcha |
| PA-I21 | Repartir solo: los candidatos que hoy calcula el avance solo, tus respuestas y tus comentarios, con su horario y su uso | Una noche avanza sin que lo pidas y respeta lo que dejas libre |
| PA-I22 | Frentes: Ahora, la cola, los turnos, Te necesita y Frenar todo (PA-16, PA-17, PA-19, PA-20) | Se ve quién trabaja y qué espera sin preguntárselo al chat |
| PA-I23 | Las notas de un frente a otro y un solo interruptor, activo o en pausa (PA-18) | Un frente avisa algo de otro y el chat del proyecto lo resuelve |
| PA-I24 | Lo mismo en el celular (PA-21) | Se frena, se pausa y se habla desde ahí |

La prueba larga en tu juego va después de PA-I22, cuando ya se puede mirar qué hizo.

## PA-I19 — Despertarlo
**Cuándo.** Se mira en cada pasada de los encargos, con lo que el chat todavía no sabe (`sinContarAlChat`):

| Pasó | Cuándo se despierta |
|---|---|
| Terminaron encargos y están juntos | Cuando en el proyecto no queda ninguno en marcha ni en la cola que pueda seguir solo; a la media hora, igual, por si otro espera tu motor |
| Uno se frenó y no sigue solo | A los dos minutos, para juntar varios; enseguida si no hay otro en marcha |
| La carpeta quedó en sus manos y nadie la usa | Igual que uno frenado, una sola vez por turno |
| Lo detuviste tú | No se despierta: ya lo sabes |

**Cuándo no,** aunque haya pasado algo: está respondiendo, lo detuviste, no hay uso, Iridium se va a cerrar o a apagar la PC. Lo que pasó no se pierde: va con tu próximo mensaje o la próxima vez que se pueda.

**Qué recibe.** Un mensaje corto que nombra los encargos y le dice qué hacer, con el detalle delante, por el mismo camino que ya lleva las novedades a tu mensaje. Así, lo contado queda anotado una sola vez aunque justo le escribas. Va con el modelo que elegiste en ese chat.

**El freno.** Se cuentan las veces seguidas que se lo despertó sin que hubiera un encargo terminado. A la tercera se detiene y Windows te avisa. Queda en `encargos.json`, para que reabrir Iridium no lo reinicie.

**Lo que precisó la construcción**
- **La línea de Iridium va aparte,** sin el nombre de nadie: dentro de la burbuja de la IA parecía dicha por ella.
- **Que lo detuviste se anota al tocar Detener,** no al terminar el turno, y queda en `encargos.json`. Si solo esperaba algo de fondo no hay turno que termine, y en memoria se perdía al cerrar Iridium.
- **El aviso de Windows «quedó frenado» ya no sale** si el chat se va a despertar: lo cuenta él.
- **El título de una conversación que empezó así** dice qué pasó, no el texto interno.
- **Sigue en la conversación que está a la vista en el proyecto.** Si dejaste abierta una vieja, se despierta esa.

**Lo que no hace todavía:** elegir trabajo que no pediste (PA-I21) ni cambiar de conversación cuando la suya pesa (PA-I20). Hasta entonces, despertarlo con un chat largo de más de una hora cuesta lo mismo que escribirle tú.
