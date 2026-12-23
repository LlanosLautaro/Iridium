# Comprobado — AN-I8 · Un chat nuevo desde el celular
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-23
**Cómo:** la app del celular en un navegador sin ventana (Edge, 390×844), emparejada con la Iridium de verdad armada en `out/`, abierta escondida con el motor falso y carpetas temporales con dos proyectos de muestra; un spec propio y temporal (ya borrado). Además, las pruebas de `conversacion-movil` y `an1-celular`: pasan las 8
**Gasto:** 115 mil tokens en 5 min

- [x] En Chat de un proyecto con conversación, arriba está «Conversación nueva» (＋), al lado del reloj. Tocarlo deja el hilo vacío, con «Conversación nueva» debajo del nombre, y no le manda nada a la IA — sin mensajes en el hilo, solo la explicación y «Volver a la de antes»; en 3 segundos no salió ningún pedido a la PC — `evidencia/AN-I8/1-antes.png`, `evidencia/AN-I8/1-nueva.png`
- [x] Desde ahí, «Volver a la de antes» muestra otra vez la conversación que estaba, sin haber mandado nada — `evidencia/AN-I8/2-volver.png`
- [x] Enviar un mensaje (también con una foto) empieza una conversación nueva: se ve solo ese mensaje y la IA trabajando, y la de antes queda en el reloj — con texto, con texto y foto, y con una foto sola; la de antes está en el reloj y se abre para leerla — `evidencia/AN-I8/3-trabajando.png`, `evidencia/AN-I8/3-foto.png`, `evidencia/AN-I8/3-reloj.png`
- [x] Con el cuadro vacío, Continuar empieza una nueva que sigue con el proyecto — el hilo queda solo con «Continúa con el proyecto.» y lo que hace la IA — `evidencia/AN-I8/4-continuar.png`
- [x] Con la IA trabajando, tocar «Conversación nueva» no corta nada y dice que se puede cuando termine o con Detener — «La IA está trabajando. Abre una nueva cuando termine, o toca Detener.»; el turno siguió hasta el final. También probé Detener y abrir la nueva — `evidencia/AN-I8/5-trabajando.png`, `evidencia/AN-I8/5-tras-detener.png`
- [x] Si la IA empieza a trabajar mientras escribes la nueva, el celular vuelve a la conversación que trabaja y lo escrito sigue en el cuadro — la puse a trabajar desde la ventana de la PC: el celular volvió solo a los 6 segundos, con el texto y la foto en el cuadro. Si tocas Enviar en esos segundos, no sale, lo dice y tampoco se pierde lo escrito — `evidencia/AN-I8/6-vuelve.png`, `evidencia/AN-I8/6-carrera.png` (en esta demoré la conexión a propósito)
- [x] Sin la PC, «Conversación nueva» está apagado. En un proyecto sin conversaciones no aparece: Continuar ya la empieza — cerré la Iridium de la PC; en el proyecto sin conversaciones, Continuar la empezó y recién ahí apareció el ＋ — `evidencia/AN-I8/7-sin-pc.png`, `evidencia/AN-I8/7-sin-pc-en-blanco.png`, `evidencia/AN-I8/7-sin-conversaciones.png`
- [-] (tu mundo) En tu celular, con la IA de verdad, la conversación nueva aparece también en la ventana de la PC — necesita tu celular y tu cuenta. Con el motor falso y el celular simulado sí aparece en la ventana, sola y sin la de antes — `evidencia/AN-I8/8-ventana-motor-falso.png`

## Visto de paso, fuera de los criterios
Arreglado después de esta recorrida, con su prueba automática en `conversacion-movil.spec.ts`:
- Si tocas Enviar justo cuando la IA empezó a trabajar, el aviso en rojo «No salió: la IA empezó a trabajar en este proyecto; la nueva se puede cuando termine.» no se va: sigue ahí cuando la IA ya terminó, y también al abrir otra conversación nueva, cuando ya no es cierto — `evidencia/AN-I8/aviso-viejo.png`
