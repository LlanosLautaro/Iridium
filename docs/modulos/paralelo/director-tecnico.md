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
| PA-I26 | La regla de PA-I20 para la conversación de un frente, entre una parte y otra de su encargo | Cambia sin perder el encargo ni lo que se probó |
| PA-I27 | Con la caché vencida, un frente cambia vuelva por lo que vuelva (D-422) | Ninguna espera larga vuelve a pagar una conversación pesada |
| PA-I29 | Un encargo pide la carpeta y el motor para una sola orden de `correr`, que se sueltan al terminar, y uno devuelto conserva su lugar en la cola (T-355) | Quien necesita el motor tres minutos no lo tiene tomado todo el encargo, y al ser devuelto no vuelve al final. La prueba de todo junto que pide D-415 sigue igual |
| PA-I28 | La entrega con partes fijas y la guía corta de un encargo (D-423) | Nadie cierra salteando algo sin decirlo, y cada encargo empieza más liviano |

**Cambio de orden (2026-12-25):** PA-I22 va antes que PA-I21, porque hoy no se ve qué trabaja (T-353, R-229).

**PA-I21, en dos partes (2026-12-27):** primero la lista de candidatos, con el motivo de los que no entran, sin lanzar nada; después, repartir de ella. La primera se comprueba contra lo que hoy elige el avance solo.

**PA-I24, en dos partes:** primero ver y frenar; después hablarle a un frente y pausarlo.

La prueba larga en tu juego va después de PA-I21, cuando ya se puede mirar qué hizo.

## PA-I22 — Ver qué trabaja
- **De dónde sale.** `verAhora` lee `encargos.json` con las reglas de `queToca` y `queEspera`: un motivo de espera nuevo en la cola se ve solo. Un encargo trabaja si su IA responde; con solo un programa suyo corriendo (`soloPrograma`) sigue en `trabajando`, pero se muestra «Esperando» (T-391, D-445).
- **Cuándo se actualiza.** Con cada cambio de los encargos, junto en 200 ms. El motor abierto se toma de la última pasada: preguntarle a Windows por cada dibujo sería caro.
- **Frenar todo** (D-419) guarda el proyecto en `frenadas`. Lo que trabajaba queda «a medias» y vuelve primero.
- **Detener uno** lo deja frenado por el usuario, también si su IA está quieta con un programa corriendo o si justo se le estaba escribiendo.

## PA-I21, primera parte — La lista de lo que podría repartir (D-448)
**De dónde sale.** `AvanceSolo.paraRepartir` usa la misma cuenta con que el avance solo elige (`elegirPaso`, `fila`): el primero es lo que tomaría, el segundo lo que tomaría sin ese, y así. Los pasos los da `pasosMirados` (`app/mapa.ts`), que recorre la ruta una vez y dice por qué no se puede tomar cada uno; `pasosSolos`, lo de siempre, se queda con los que sí. `core/repartir.ts` suma los encargos.

**Un solo motivo por cosa,** el que más explica, en este orden:

| Mira | Dice |
|---|---|
| Sus documentos | espera una `Q-n` o que se procese su respuesta, depende de otra cosa (o eso ya pasó y falta anotarlo), va después de otro paso, su frente está en pausa, no le toca todavía por el hito, es tu visto bueno, le falta el tamaño, necesita algo de ti |
| Los encargos | ya tiene uno, falló dos veces, lo detuviste, su frente trabaja aparte, choca con lo que trabaja, no dice qué toca, espera la carpeta |
| El uso | no entra en lo que queda, ese tamaño no lo elegiste, se intentó hace poco |
| Lo que frena a todo | la cola frenada, el avance solo apagado, el horario, usas el proyecto, una versión nueva, sin uso, sin sesión, sin lugar, apagar al terminar |

**Lo que hay que saber**
- **Un frente con un encargo abierto queda afuera entero:** los encargos no se enlazan con los pasos de la ruta. Una respuesta, un comentario o un trabajo del Núcleo queda afuera si un encargo lo nombra en su título o en lo que hay que lograr.
- **Lo que un paso `depende` espera** lo decide `mirarEspera` (`core/ruta.ts`), la misma regla para la lista y para el control (E-124): los dos dicen siempre lo mismo de un paso. Ya no espera nada solo si está todo lo que nombra y no pide nada más.
  - **Está:** un trabajo hecho o descartado, una iteración hecha o descartada en la ruta de cualquier frente o de un hito, un hito al que se llegó («después del hito 5», cuando se lo pasó) y una `Q-n` procesada. Con «T-7 o T-8» alcanza una.
  - **No está:** una iteración con un paso hecho y otro por hacer, que se muestra «hecha solo en parte».
  - **Otra cosa dicha en palabras** Iridium no la puede comprobar. Si lo que nombra ya está, la lista contesta «puede que todavía espere algo» (`sin-saber`) y el control no avisa: ninguno afirma lo que no sabe. Ante la duda se elige eso, porque sacar un `depende` de más haría empezar un paso antes de tiempo. Las palabras que son el título o el frente de lo nombrado («el cielo, CL-I1») no cuentan como otra cosa.
  - **Una iteración sin paso propio** se busca en la tabla de iteraciones de su frente. Si solo la menciona un paso hecho, queda en duda.
  - **De los dos lados de la marca** se lee todo. Los códigos sueltos de antes son los del paso.
  - **En el nombre del paso,** fuera del paréntesis, no es como lo pide el formato. Si nombra algo («La torre, después de T-8») se lee igual; si no («Un sonido, tras cada partida»), puede ser lo que hace el paso, y queda en duda.
- **Un frente sin `Toca:` espera también a un encargo detenido o que falló:** lo que cambió sigue en su copia, sin juntar.
- **Que se usó el proyecto hace poco se mira al final:** pedir la lista en el chat ya cuenta como usarlo, y taparía los demás frenos.
- **Un comentario no dice su frente.** Se lo pone si el archivo que señala lo toca uno solo; si no, va «sin frente».
- **Solo mira:** no lee el uso de nuevo, no pone la cola en marcha y no anota nada.

**Quién la ve.** El chat del proyecto, con `frentes_ver` y `repartir`. Le dice que es para contarla.

**Dónde se vería (propuesta, sin dibujar).** En Frentes › Ahora, debajo de la cola y plegada: «Podría seguir con 3 cosas». Desplegada, los renglones de la cola con su frente y su tamaño, y al final «12 esperan otra cosa», cada una con su motivo. Si algo frena a todo, lo dice una sola línea arriba. En el camino de cada frente, el motivo iría en su paso.

**Por dónde entra a la cola (T-441, 2027-01-01):** `encargoDeLaLista` (`core/cola.ts`) hace de un paso de la lista un encargo de su frente. Hoy lo pide el usuario y lo hace el chat con `cola` › `llenar`; un comentario, una idea o un trabajo sin frente no entran. La segunda parte, repartir sola, usa esa misma entrada: el tope, las condiciones y lo detenido ya valen para lo que deje.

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

**Lo que no hace todavía:** elegir trabajo que no pediste (PA-I21).

## PA-I20 — Dónde sigue
**La regla** es la tabla de `director.md` › 7 (`core/relevo.ts`), con lo que Iridium ya sabe de cada conversación: cuánto ocupa, cuándo fue el último pedido y cuánto dura su caché. Si la caché dura cinco minutos, el límite baja en proporción. Si falta un dato, o el último turno se cortó, sigue en la misma.

**Solo cuando despierta Iridium.** Lo que escribes tú va a la conversación que estás mirando, pese lo que pese: cambiarla sin que lo pidas te sorprendería.

**La que se resume** recibe primero el pedido de resumir y, al terminar, lo que pasó. Si la detienes en el medio, lo que pasó queda para la próxima vez; si le escribes, va con tu mensaje.

**La nueva** recibe tus últimos cuatro mensajes con lo que contestó, aunque estén varias conversaciones atrás, y los encargos abiertos con sus turnos. Los documentos los lee ella, como en cualquier sesión.

**Para ti es una sola:** `sesiones.json` guarda de cuál viene cada una (`sigueDe`) y al abrirla se muestra también lo anterior. En Conversaciones anteriores siguen siendo dos.

**Lo que apareció al construirlo:** al reabrir una conversación resumida ya no se veía lo hablado antes del resumen, también en las que resumías tú. Claude Code lo guarda pero no lo devuelve; Iridium lo lee de su archivo.

## PA-I26 — La conversación de un frente
La misma tabla, solo cuando el frente recibe la carpeta del proyecto que esperaba (D-421): ahí terminó una parte. El aviso lleva esa marca (`parte`, en `encargos.json`) y `entrePartes` (`core/encargos.ts`) decide.

**La nueva** recibe el aviso, su encargo entero y lo último que se habló, sin lo que le escribió Iridium, y sigue con el modelo del avance solo. Al resumir se pide conservar el encargo, lo que se probó y lo que falta.

## PA-I27 — Con la caché vencida, siempre en otra
Todo lo que Iridium le escribe a un frente lleva su encargo entero (`mensajeParaSeguir`: con los turnos y los programas que tiene) y si terminó una parte (`entrePartes`). `dondeSigue` (`core/relevo.ts`) cambia de conversación si está vencida y pasa de 100 mil tokens, también si se cortó; `entrePartes` solo decide si se resume con la caché viva. La nueva recibe hasta seis respuestas de la IA, de 3.000 letras, y el encargo le pide a cada frente decir qué probó antes de esperar.

## PA-I28 — La entrega y la guía
**Las partes** están en `core/cierre.ts`: `leerCierre` dice las que faltan, `conInforme` lee el informe con el mismo control que la Bandeja (`core/comprobado.ts`) y `cierreEnTexto` arma lo que recibe el chat del proyecto. `app/encargos.ts` › `revisarCierre` mira los archivos en la copia. En `encargos.json`, `cierre` y `fuera` se suman a `resumen`, que sigue siendo lo corto que muestra «Ahora».

**Lo que cambió de más** (`anotarFuera`) sale de git, en dos renglones: lo que trajo su copia cada vez que se junta, que es suyo, y lo guardado en el proyecto mientras tenía la carpeta, que puede ser suyo o de otro porque git no lo distingue. No cuentan los documentos de su frente, la evidencia, `trabajo.md` ni `decisiones.md`.

**La guía** (`referencias/encargo.md`) es parte del framework y cita sus secciones por título; `instruccionDeCopia` le da la ruta y le pide no cargar la skill entera.

## PA-I29 — La carpeta para una sola orden y el lugar del devuelto (D-432)
**La orden** es un pedido con la carpeta y el motor (o las pruebas) y su `orden`. Se da con las comprobaciones de siempre; al quedar dada, el turno de la carpeta lleva `porOrden` y el pedido pasa a ser solo la orden, que `queToca` lanza. Así un corte en cualquier punto se retoma con lo que hay en `encargos.json`.

**Soltarla** no depende de la IA: `porSoltar` dice qué carpetas quedaron de una orden terminada, o que no se llegó a lanzar, y `app/encargos.ts` › `soltarSola` la suelta con las mismas reglas que `turno`. Cómo quedó se guarda en el programa (`solto`) y se le dice al leer el resultado. Si no se puede soltar, o si el frente pide la carpeta mientras tanto, `seQuedaConElla` la vuelve una común.

**El lugar** (`lugar`) es la hora del pedido que se le devolvió. Vale al volver a pedir la carpeta, al cerrar y para una orden; se borra al recibirla, al frenarse o al cancelarlo.
