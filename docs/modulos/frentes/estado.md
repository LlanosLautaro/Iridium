# Estado del módulo: Frentes

**Tipo:** sección (el Mapa pasa a ser Frentes y el Arranque suma el avance solo; T-112, T-113)
**Última actualización:** 2027-01-01
**Nivel de protección:** hereda P2.
**Toca:** `src/main/core/avance.ts` · `src/main/app/avance.ts` · `src/main/core/ruta.ts` · `src/renderer/secciones/proyecto/Mapa.tsx` · `src/compartido/frentes.ts` · `src/renderer/marco/ajustes/AvanceSolo.tsx` · `src/main/core/tamanos.ts` · `src/compartido/juntar.ts`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (pensada en el chat; Q-262, D-175) | `propuesta.md` |
| 2. Definición | hecho (aprobada en Q-263, D-176) | `definicion.md` |
| 3. Investigación | descartado (lo del límite y Anthropic ya se revisó en T-70) | — |
| 4. UX | hecho (el motor, D-177; el tablero, D-180, con las maquetas) | `ux.md` |
| 5. Diseño técnico | hecho (D-178) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | hecho (vistas las cinco, la B, Q-266, D-181) | `diseno/pantallas/frentes-b.html` |
| 7. Construcción | hecho (FS-I1 a FS-I3: el tablero, probado en Q-267; el motor, una noche en Q-264) | este archivo |
| 8. Calidad | hecho (la del motor y la del tablero, el 2026-11-23, las dos por el avance solo: ver Calidad) | este archivo |
| 9. Lanzamiento | hecho (entra con Armar, como cada versión) | este archivo |

## En qué estamos ahora
**2027-01-01, T-474 hecha (D-489, E-215):** una orden que mide sola recibe la carpeta y el motor recién cuando puede arrancar. Mientras espera, los demás los usan; cuando le toca, no empieza otra orden y arranca apenas termina la que corre. La causa: al elegirla, en la misma vuelta se lanzaron otras pruebas, y entraron más en la media hora que tardó en prepararse la carpeta. No te pide ninguna prueba. Llega con la próxima versión.

**2027-01-01, T-443 hecha (D-488, E-194):** unas pruebas que suelen tardar menos de 3 minutos entran al lado de unas largas, de a una en toda la PC. No entran mientras se mide algo ni con el motor de un juego en uso, y las que abren la app siguen en la fila. Medido, no hacen fallar a las largas, pero las demoran entre un 14 y un 20 %, y más con la PC cargada. Si a una copia le falta instalar lo que usa la prueba, la IA se entera antes de esperar. No te pide ninguna prueba. Llega con la próxima versión.

**2027-01-01, T-438 hecha (D-476, E-186):** el primero de la fila recibe la carpeta y las pruebas juntas, y nadie le quita el turno mientras Iridium le prepara la carpeta. También lo conserva hasta 5 minutos si solo falta que el chat del proyecto o su propia IA terminen de responder. Ya está en la versión instalada. Se cerró sin la última tanda, por pedido tuyo: las escenas 2c, 6a y 6b no se repitieron y no se dan por comprobadas (`evidencia/T-438.md`).

**2026-12-31, T-431 hecha (D-469, E-176):** si un encargo copia en cada turno una carpeta pesada que se vuelve a armar, Iridium se lo dice a la IA, que la pasa a lo que se arma y deja de copiarse, también con el encargo trabajando. Cerca del tope, Frentes › Ahora dice qué encargo ocupa más. No te pide ninguna prueba. Llega con la próxima versión.

**2026-12-31, T-429 hecha (D-467, E-174):** un encargo abierto ya no puede llenar la papelera solo: de sus copias quedan siempre la primera y las 2 últimas, y las del medio se borran solo si hace falta lugar. El aviso del freno se repite cada 2 horas y al reabrir Iridium, y llega también al celular. No te pide ninguna prueba. Llega con la próxima versión.

**2026-12-31, T-407 hecha (D-459):** la papelera llena ya no frena a los encargos: Iridium borra solo las copias más viejas que hagan falta y Frentes › Ahora dice cuáles. Si ni así alcanza, avisa con cuántos encargos están frenados. No te pide ninguna prueba. Llega con la próxima versión.

Abierto el 2026-11-22 (D-175), antes de Capacidades, para usar la cuota que queda de la semana. Primero el motor con la fila interna; después las maquetas y el tablero. Definición aprobada (Q-263, D-176). UX (D-177) y diseño técnico (D-178) del motor escritos. **FS-I1 hecha** (2026-11-22): las marcas en la ruta, el Mapa que las muestra, Ajustes › IA › Avance solo y los interruptores por proyecto y por frente. **FS-I2 hecha** (2026-11-22): el motor toma pasos solo y el aviso al volver cuenta qué avanzó; los detalles, en D-179. Se prueba de noche en Q-264, y el paso que la prueba deja tomar es la calidad del motor. **Parte 2:** la UX del tablero (D-180) y dos maquetas para elegir la forma del recorrido, A (columnas Hecho · Ahora · Después) y B (el camino de hoy con el tamaño y «sola»); no convencieron (Q-265) y se dibujaron tres formas nuevas: C (una fila por frente), D (por quién lo hace, con los frentes como filtro) y E (grilla de frentes); vistas las cinco, ganó la B (Q-266, D-181). **FS-I3 hecha** (2026-11-22): el Mapa pasa a ser Frentes, con las tarjetas a la izquierda y el camino del elegido al centro; probada en Q-267 (el robot, que necesita el avance solo prendido, se mira con Q-264). Con R-105, las preguntas de cada frente se responden ahí mismo, como en la Bandeja (se prueba en Q-268). **La calidad del motor, hecha** (2026-11-23, la tomó el avance solo): encontró que sin nada para tomar releía el uso cada minuto, abriendo Claude Code cada vez; arreglado (ver Calidad). **La del tablero, también** (2026-11-23, el avance solo): el robot de la tarjeta prometía pasos que el motor no toma, y un frente de carpeta `nucleo` se pisaba con el Núcleo; arreglados (ver Calidad del tablero). **Frente completo (2026-11-23):** la noche del 23 el avance solo tomó la calidad del motor y la del tablero, las terminó (10 % del período cada una), lo contó al volver y no pasó el tope de la semana; probado en Q-264. El paso 9 es el de siempre: entra con Armar. Queda la rama de los tamaños (T-122), que espera más noches, y la ronda de UX que toca al cerrar un frente (T-123).

### Criterios de T-429 (E-174), escritos antes de la mirada del evaluador
- Con un encargo abierto con nueve copias que ocupan más de la mitad del tope, uno que pide otra que no entra la recibe: Iridium borra solo copias del medio, las justas, y conserva la primera y las 2 últimas de ese encargo.
- Lo que solo estaba en una copia del medio borrada (el original de un archivo que el encargo tocó más tarde) no se pierde: queda en la primera.
- Si ni así entra, no se borra nada y sale un aviso de Windows con cuántos encargos frena, con Iridium abierto o minimizado.
- Volver a intentar no repite el aviso; si el freno sigue, se recuerda cada dos horas.
- Al reabrir Iridium con el encargo ya frenado, se avisa otra vez, una sola.
- El mismo aviso llega a la lista de avisos del celular, también cuando se recuerda.
- Los textos de Frentes › Ahora dicen qué se cuida ahora, y siguen valiendo las reglas de T-407 (las 3 últimas de cada proyecto y la semana de lo que quedó al cerrar una copia).

### Criterios de T-431 (E-176), escritos antes de construir
- Al dejar un encargo que nombra en `cambia` una carpeta pesada que git ignora, y también al cambiarlo, la respuesta dice qué carpeta es, cuánto pesa y cuándo corresponde pasarla a `arma`.
- Al darle la carpeta del proyecto, la IA del frente recibe lo mismo, también si la recibe después de esperar o solo para una orden; de cada carpeta se lo dice una vez.
- Una carpeta chica, una que guarda git o una que ya está en `arma` no avisa.
- Con el encargo trabajando, pasarla a `arma` desde el chat del proyecto, esté en `cambia` o en `entrega`, o al pedir el turno, vale desde el turno siguiente: la papelera ya no la copia.
- Un nivel que está dentro de lo que se arma se sigue copiando.
- Sin pasarla a `arma`, se sigue copiando igual que antes: Iridium avisa y no decide solo.
- Con la papelera cerca de su tope, Frentes › Ahora dice qué encargo ocupa más, cuánto, y qué se puede hacer; lejos del tope no dice nada.

### Criterios de T-438 (E-186), escritos antes de construir
- Uno que pide la carpeta y las pruebas juntas y es el primero de la fila recibe las dos y corre su orden, aunque mientras Iridium le prepara la carpeta otro pida solo las pruebas; el otro corre después.
- Si la preparación termina sin darle la carpeta (la copia tiene cambios sin guardar, el proyecto cambió por otro lado, el proyecto tiene algo sin guardar), el que sigue corre enseguida y ningún turno queda tomado por nadie.
- Si Iridium se cierra mientras prepara la carpeta, al reabrir la fila sigue y todos corren.
- Si las pruebas se liberan mientras el chat del proyecto responde, quien pidió la carpeta y las pruebas conserva su lugar y las recibe apenas el chat termina.
- Si el chat sigue respondiendo más del tope (5 minutos), el que sigue corre igual.
- Si las pruebas se liberan mientras la IA del primero todavía termina de responder, conserva su lugar y las recibe apenas termina, con el mismo tope de 5 minutos. *(Sumado después de la primera vuelta del evaluador, que encontró que fallaba.)*
- Quien espera algo largo (la carpeta que tiene otro) no frena a quien pide solo las pruebas.

### Criterios de T-443 (E-194), del encargo, escritos antes de la medida y de la mirada del evaluador
- Con unas pruebas largas corriendo, una orden que suele tardar menos de 3 minutos entra enseguida; una segunda corta y una segunda larga del mismo proyecto esperan.
- Mientras corre una medida, o está por correr, y mientras se usa el motor del juego, no entra ninguna al lado de una larga.
- Una orden sin historial suficiente, o con una corrida larga entre las últimas cinco, va por la fila de siempre.
- Una que entró como corta y pasa los 3 minutos sigue hasta terminar, cuenta como larga y no deja empezar otra larga; la próxima vez va por la fila.
- A una copia sin lo que usa la prueba se le dice qué falta y cómo se instala, sin tomar turno ni lugar en la fila.
- Quien espera la carpeta y las pruebas juntas no pierde su lugar porque entre una corta.
- `frentes_ver` y Frentes › Ahora muestran las dos corridas, cuál es la corta, quién sigue y si se alargó.
- Medido con la suite de verdad, varias veces: una corta al lado no hace fallar a la larga.

### Criterios de T-474 (E-215), del encargo, escritos antes de la mirada del evaluador
- Una orden que mide sola y pide la carpeta y el motor no recibe ninguno de los dos mientras corre algo de otro.
- Mientras espera, quien trabaja a mano recibe la carpeta y el motor; si lo que corre es una orden del motor, las pruebas de los demás siguen empezando.
- Cuando le toca por orden, no empieza ninguna otra orden pesada, y arranca apenas termina la que corre.
- Mientras Iridium le prepara la carpeta, nadie empieza otra orden.
- Si aun así, al recibir la carpeta ya corre otra orden, suelta la carpeta y el motor, conserva su lugar y corre después.
- `frentes_ver` y Frentes › Ahora dicen qué espera la medida.
- Sin `sola`, una orden con la carpeta y el motor se da y corre igual que antes, también con pruebas de otro al lado.

## Ruta
- [x] Pensar cómo la IA trabaja sola y cómo se ve qué sigue
- [x] Aprobar qué hace el avance solo y qué muestra el tablero (Q-263)
- [x] Marcar en la ruta de cada frente el tamaño y si la IA sigue sola (FS-I1)
- [x] Apagar el avance solo por proyecto y por frente (FS-I1)
- [x] Elegir en Ajustes cuándo avanza sola (FS-I1)
- [x] Que el Arranque tome pasos solo mientras haya cuota, según su tamaño (T-113, FS-I2, grande)
- [x] Contar al volver lo que hizo sola y lo que te espera (FS-I2, chico)
- [x] Probar el avance solo una noche (T-113, Q-264)
- [x] Medir la calidad del motor
- [x] Dibujar el tablero Frentes: las tarjetas a la izquierda y el mapa de tareas al centro (Q-266)
- [x] Construir el tablero, con las preguntas de cada frente en su lugar (FS-I3)
- [x] Probar el tablero con los frentes de verdad (T-112, Q-267)
  - [x] Avisar si los tamaños estimados no coinciden con lo gastado, con las noches ya anotadas (T-122, Q-432)
  - [x] Que lo que pide libre cada tamaño salga de lo medido (T-212, D-299, Q-447)
  - [x] Que la previsión se adapte al plan de Claude y recuerde el anterior (T-213, D-311, Q-450)
  - [x] Lo medido del avance solo, también con Codex: su período, aparte de lo de Claude (T-227, D-319, Q-467)
- [x] Medir la calidad del tablero
- [x] Que el avance solo revise ideas y frentes, y tome el Núcleo (T-135, T-136, FS-I4)
- [x] Probar la revisión una noche (T-135, T-136, Q-294)
- [x] El interruptor general del avance solo, en Ajustes › Capacidades (D-217)
- [x] Elegir en Capacidades si los proyectos nuevos empiezan con el avance solo prendido o apagado (D-220, Q-353)
- [x] Que el avance solo espere a que Iridium se actualice (T-178, chico)
- [x] Que Frentes diga por qué un frente no avanza solo: el aviso si está apagado y el motivo en cada tarjeta (T-179, chico)
- [x] Que la revisión no le pida pasos a un frente descartado (T-255)
- [x] Que el avance solo reconozca el plan real de Claude, también Max 5x y 20x (T-284, D-366)
- [x] Que el avance solo junte una copia suya que chocó con el proyecto, en vez de dejar fuera a los frentes que chocan con ella (T-285)
- [x] Que el aviso de los tamaños use el período del plan y avise solo lo que gasta de más (T-286, D-368)
- [x] Que el avance solo no tome un proyecto cuya IA está por retomar, ni diga «falló» si no empezó (T-306)
- [x] Que un paso espere a que tu respuesta esté procesada, no solo contestada (T-249)
- [x] Que ningún frente quede quieto sin que alguien vuelva a mirar por qué (D-398)
- [x] Que la papelera llena se vacíe sola y los encargos sigan (T-407, D-459)
- [ ] Que un frente pueda esperar a otro, a la vista (T-344, mediano, sola)
- [x] Que un encargo abierto no llene la papelera solo, y que el aviso llegue (T-429, D-467)
- [x] Que la papelera no guarde en cada turno lo que se vuelve a armar (T-431, D-469)
- [x] Que el primero de la fila no pierda su turno mientras Iridium le prepara la carpeta (T-438, D-476)
- [x] Las pruebas pesadas, de a una por proyecto (T-464, chico)
- [x] Que las pruebas cortas no esperen detrás de las largas (T-443, D-488)
- [ ] Que `correr` avise si una orden no anda o si el resultado es de otra corrida (T-470, chico, sola)
- [x] Que una medida no retenga la carpeta ni el motor mientras espera (T-474, D-489)
- [ ] Una carpeta temporal para cada frente, y cerrar lo huérfano tras un corte (T-486, mediano, sola)
- [ ] Que el resultado de una medida diga cuánto tiempo hubo otras pruebas al lado (T-467, chico, sola)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `recursos/plugins/iridium` (framework) › La ruta | el tamaño y `sola` entre los códigos de un paso | D-175 | sí (FS-I1) |
| `05-arquitectura.md` › Modelo de datos | los ajustes y los interruptores (FS-I1); la fila y lo gastado en `arranques.json` (FS-I2) | D-175, D-178 | sí (FS-I1, FS-I2) |
| `04-ux.md` | el Mapa pasa a llamarse Frentes | D-175, D-181 | sí (FS-I3) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| FS-I1 | Las marcas en la ruta, el Mapa que las muestra, los ajustes y los interruptores (FS-1 a FS-3) | hecho |
| FS-I2 | El motor que toma pasos y el aviso al volver (FS-4, FS-5) | hecho (probado una noche en Q-264) |
| FS-I3 | El tablero Frentes con la forma B (FS-6 a FS-8) | hecho (probado en Q-267) |
| FS-I4 | La revisión de ideas y frentes, el Núcleo y los frentes en pausa (D-193) | hecho (probado una noche en Q-294) |

## Log de iteraciones
### FS-I1 — Las marcas, los ajustes y los interruptores (2026-11-22)
- El framework explica el tamaño (`chico`, `mediano`, `grande`) y `sola` entre los códigos de un paso; el lector los lee solo del paréntesis final (una «grande» en el texto sigue siendo texto) y los saca del texto que se muestra; el control avisa una palabra parecida (`chica`, `solo`), dos tamaños o `sola` sin tamaño.
- El Mapa muestra «mediano · sola» al lado de cada paso que viene, y un interruptor «Avanza sola» en la cabecera de cada frente que no está hecho.
- Ajustes › IA › Avance solo, apagado al principio, con sus condiciones (siempre o de una hora a otra, minutos sin usar, % libre del período, % de la semana, tamaños); un número fuera de rango vuelve al anterior. Ajustes › Este proyecto › Avance solo.
- Pruebas: Vitest (lector y control), Playwright `fs1-avance.spec.ts` (el Mapa y Ajustes, con capturas).

### FS-I2 — El motor y el aviso al volver (2026-11-22)
- `core/avance.ts`: lo disponible del período (menos lo que deja libre; nada con una ventana agotada o la semana en su tope), si un tamaño cabe, el horario (también cruzando la medianoche), las condiciones baratas y la fila: la Bandeja, lo chico del frente más viejo, el frente en curso; nada repetido en 12 horas.
- `app/avance.ts` (`AvanceSolo`): mira cada minuto; con todo listo lee el uso, arma la fila, anota en `arranques.json` (momento `avance`, el paso, el uso de antes) y abre la conversación como el Arranque. Al terminar la sesión anota el uso de después y mira si sigue con otro. `app/mapa.ts` › `pasosSolos` saca de cada proyecto sus pasos `sola`.
- La conversación guarda `motivo: "avance"` y dice «la empezó Iridium a las … para avanzar sola»; el aviso «Mientras no estabas» dice «Alfa · avanzó «…» · terminó». El framework (`SKILL.md` › Cómo empezar) dice qué hace la IA con ese mensaje: solo ese paso, la `Q-n` si necesita algo, y las marcas al día al cerrar.
- Los detalles que el diseño no decía, en D-179. `IRIDIUM_AVANCE_SIN_USAR` para las pruebas.
- Pruebas: Vitest `fs2-avance.test.ts` (19: las reglas, los pasos de un proyecto, el motor con reloj falso, el aviso), Playwright `fs2-avance.spec.ts` (toma el paso de Alfa, la conversación y el aviso, con capturas; con el frente apagado no toma nada).

### FS-I3 — El tablero Frentes (2026-11-22)
- Q-266: la B (D-181). La sección se llama Frentes (antes Mapa), mismo ícono y lugar.
- `app/mapa.ts`: cada frente suma sus preguntas abiertas (por la línea `Frente:`, con el nombre de la tabla o la carpeta) y su fecha de `**Última actualización:**`; cada paso, su código (la iteración o el primer `T-n`); el mapa suma `nucleo`, las preguntas sin frente o con uno que no está; las de un frente por empezar van a él.
- `Mapa.tsx`: la columna de tarjetas (pestañas, con las flechas), el que cambió último arriba y el Núcleo debajo; el robot solo si la IA va a tomar algo de ese frente, «apagada» con el frente apagado; al centro, la cabecera con el interruptor, «Te esperan N» y el camino con el código, el tamaño y «sola» al pie. El resaltado del camino es el mismo paso que dice la tarjeta (el primero que la IA puede hacer, camino o rama). Con la sección de menos de 900 px, las tarjetas son una barra arriba con los nombres. `frentes.ts`: lo que sigue, sin la interfaz.
- Pruebas: Vitest `fs3-tablero.test.ts` (4), Playwright `fs3-tablero.spec.ts` (3, con capturas) y las del Mapa pasadas a las tarjetas (`ma2-mapa`, `fs1-avance`, `i8-frentes` y los nombres de la sección en las demás).
- Q-267: probado, salvo el robot (necesita el avance solo prendido; pasa a Q-264). R-105: «Te esperan N» muestra cada pregunta como en la Bandeja (opciones o casillas, nota, Enviar), la más nueva arriba y sin repetir el frente; mientras la Bandeja no se leyó, las filas de antes.

### FS-I4 — La revisión, el Núcleo y lo en pausa (2026-11-25, D-193)
- `core/avance.ts`: la fila suma la revisión de un proyecto (después de la Bandeja, antes de lo chico, como un paso chico) si tiene ideas `nueva` sin evaluar, pasos `[ ]` sin tamaño o `T-n` del Núcleo sin tamaño; lo mediano y lo grande sale de cualquier frente (el en curso primero). Una revisión lleva hasta 10 ideas y 10 trabajos del Núcleo (con los 36 y 16 de este proyecto, era demasiado para algo chico). El mensaje: «Avance solo: revisión. Revisá, sin hacer el trabajo, …» con lo que hay.
- `app/mapa.ts`: `revisionDe` lee lo que hay para revisar (una idea con «Evaluada el AAAA-MM-DD» ya está revisada; un paso con tamaño, también); `pasosSolos` y `revisionDe` no tocan un frente en pausa y sí uno hecho al que le queda algo en la ruta (Apariencia, Compartir, Skills) y suma los `T-n` del Núcleo con `Tamaño: …, sola` («seguí con T-n «…» del Núcleo»).
- `app/avance.ts`: la revisión se anota en `arranques.json` como un paso «Revisar las ideas y los frentes» sin carpeta, y no se repite en el día. El tablero no muestra el robot en un frente en pausa.
- `core/trabajo.ts` y el control: `Tamaño:` en la línea de datos de un `T-n` (`chico`, `mediano, sola`…); el control avisa uno mal escrito y uno con `Frente:` (va en su ruta). El framework explica la revisión, el `Tamaño:` del Núcleo y que solo el usuario pausa un frente.
- Pruebas: Vitest `fs4-revision.test.ts` (11) y `fs2-avance.test.ts` al día.

### Arreglo: las sesiones que fallaban sin uso (2026-11-25, D-194)
- Visto la noche del 2026-11-25: con el período al 95 y 99 %, el avance solo abrió tres pasos chicos que fallaron por el uso agotado; uno, 21 segundos después de la falla anterior (al terminar una sesión mira enseguida, y el uso leído seguía diciendo 99 %, no agotado). Los tres quedaban «tomados» por 12 horas y el aviso decía «falló».
- `core/avance.ts`: lo chico pide más de 10 libre. `app/avance.ts`: `sinUso(ruta, libera)` frena el motor hasta que se libera y marca el renglón `agotado`; la fila no lo cuenta como tomado. `conversacion.ts` avisa en `alTerminar` si el turno se cortó por el uso.
- Encontrado al probar: al abrir Iridium, el registro de conversaciones (`infra/sesiones.ts`) le contestaba vacío a las que se pedían mientras se leía; el aviso al volver podía decir «falló» de una sesión terminada. Ahora esperan la misma lectura.
- R-108: la lista de «Mientras no estabas» se desplaza cuando no entra.
- Pruebas: Vitest `fs2-avance.test.ts` (2 nuevas y el límite de lo chico), `ar2-arranque.test.ts` (1); Playwright `ar2-arranque.spec.ts` (1).

### El interruptor general, en Capacidades (2026-11-28, D-217)
- Pedido del usuario: en Ajustes › Capacidades, una opción para que la IA no se ponga a trabajar sola, apagada de entrada, sin tocar la de cada proyecto. Ya existía en Ajustes › IA: se mudó a Capacidades, lo primero de la sección, con sus condiciones; el texto dice que vale para todos los proyectos, y el de Este proyecto, que con el general apagado no avanza en ninguno.
- Capacidades aparece siempre; el navegador, la PC y los conectores, solo si el motor los dice (PA-6).
- Pruebas: Playwright `fs1-avance.spec.ts` (busca el interruptor en Capacidades), `pa4-capacidades.spec.ts` (sin conectores, Capacidades trae solo el avance solo), `pa-capacidades-calidad.spec.ts` (un control con nombre por su `label` cuenta).

### Cómo empiezan los proyectos nuevos (2026-12-02, D-220)
- La tomó el avance solo. Ajustes › Capacidades › Avance solo suma, debajo del interruptor general, «Los proyectos nuevos empiezan: prendidos / apagados» (de entrada, prendidos, como antes). Se elige aunque el avance solo esté apagado: decide cómo arranca cada proyecto cuando lo prendas.
- Con «apagados», Nuevo proyecto suma el proyecto a los apagados (`config.json` › `avanceApagado`), y Ajustes › Este proyecto lo muestra apagado; los que ya existían no cambian. `config.json` › `avanceSolo.nuevosApagados` (si falta, `false`); `core/avance.ts` › `alCrearProyecto`.
- Solo cuenta lo que se crea con Nuevo proyecto: una carpeta que aparece por otro lado (copiada, clonada) empieza prendida, como hasta ahora.
- Pruebas: Vitest `fs-nuevos.test.ts` (3) y `en-paralelo.test.ts` al día; Playwright `fs1-avance.spec.ts` (elegir «apagados», crear Delta y verlo apagado, con Alfa sin cambiar; capturas `fs1-nuevos-apagados.png` y `fs1-nuevo-apagado.png`). Probado en Q-353 (2026-12-02), todo anduvo. Desde R-135, con el avance solo apagado solo se ve el interruptor.

### El robot en la pestaña Frentes (2026-12-02, R-137)
- La barra de secciones del proyecto muestra el robot abajo a la derecha de la pestaña Frentes cuando el avance solo tiene algo para tomar en ese proyecto: la misma cuenta que el robot de las tarjetas (prendido en Ajustes, en el proyecto y en el frente, con un paso `sola` de un tamaño permitido). Al pasar el mouse dice «la IA avanza sola en un frente» (o en N); el lector de pantalla oye «Frentes, la IA avanza sola». Con el avance solo apagado no lee nada.
- `frentes.ts` › `avanceDelFrente` y `frentesConAvance` (la regla, ahora compartida con el Mapa); `Mapa.tsx` › `useFrentesConAvance`.
- Pruebas: Vitest `fs3-tablero.test.ts` (la cuenta, con cada forma de apagarlo); Playwright `fs3-tablero.spec.ts` (el robot en la pestaña y que se va al apagar el único frente que avanza solo; captura `fs3-robot-barra.png`).

### Por qué un frente no avanza solo (2026-12-03, T-179)
- La tomó el avance solo. Opción C del chat: al pasar el mouse por una tarjeta, debajo de lo que sigue, el motivo: «No avanza sola: …» apagada en Ajustes, en el proyecto o en el frente, en pausa, «…» espera tu respuesta a Q-n, te necesita (sin `sola`), está sin evaluar (sin tamaño) o es de un tamaño que Ajustes no deja. El lector de pantalla lo oye con el resto de la tarjeta. Con robot o sin nada por hacer, no dice nada.
- Con el avance solo apagado en Ajustes o en el proyecto, arriba del frente elegido: «Avance solo apagado en Ajustes» (o «en este proyecto») y cuántos frentes seguiría sola, con **Prender** (lo prende ahí mismo) y **Ajustes** (Capacidades o Este proyecto). Solo si prendido tomaría algo: con todo apagado a propósito y nada `sola`, no molesta.
- `frentes.ts` › `motivoSinAvance` y `frentesSiPrendiera` (la regla del robot, sin la interfaz); `Mapa.tsx` › `AvisoApagado`.
- Pruebas: Vitest `fs3-tablero.test.ts` (2: cada motivo y la cuenta del aviso); Playwright `fs3-tablero.spec.ts` (el motivo en la tarjeta, el aviso y Prender, capturas `fs3-avance-apagado.png` y `fs3-motivo.png`). De paso, `fs1-avance.spec.ts` esperaba el `ia` de antes de D-252 (ahora `modelo`).

### Los tamaños contra lo gastado (2026-12-06, T-122, D-294)
- La tomó el avance solo. Ajustes › Capacidades › Avance solo, debajo de los tamaños: cuánto gasta un paso chico, uno mediano y uno grande en los últimos 7 días (la mediana, con cuántos pasos) y, si no coincide con el framework, el recuadro «Los tamaños no coinciden con lo gastado: los medianos gastan 3 % del período, como uno chico (se esperaba de 25 a 50 %)». Un chico o mediano que se pasa de su tope se nombra debajo. Qué tomas cuentan, en D-294.
- Con la semana real (147 tomas, unas 60 sirven): chico 1–2 %, mediano 3 %, grande 7 %. El orden lo estima bien la IA; la escala del framework y lo que reserva el motor (10/40/70 %) quedan unas 8 veces arriba: frena medianos y grandes que entrarían. Qué hacer, en Q-431.
- `core/tamanos.ts` › `gastoDeLosTamanos`; `app/arranque.ts` lo suma al estado del arranque (`tamanos`); `AvanceSolo.tsx` › `GastoDeTamanos`.
- Pruebas: Vitest `t122-tamanos.test.ts` (12); Playwright `fs1-avance.spec.ts` (el recuadro en Capacidades, captura `t122-tamanos.png`). `pnpm test` (1819 pasan), typecheck, y Playwright `fs1-avance`, `fs2-avance`, `ar2-arranque` (11 pasan). Se prueba en Q-432.

### Lo que pide libre cada tamaño, de lo medido (2026-12-07, T-212, D-299, D-310)
- La tomó el avance solo. El motor ya no pide 10, 40 y 70 % libre fijos: con 3 pasos medidos de un tamaño (los mismos de T-122, últimos 7 días), pide el doble del que más gastó, entre 10 y 90 %, y nunca menos que un tamaño más chico medido. Sin medidas, lo de antes. Los proyectos con Codex siguen con los números fijos; lo que reservan los pasos en marcha usa los mismos números. Los detalles, en D-310.
- Ajustes › Capacidades › Avance solo, debajo de lo que gasta cada tamaño: «Para empezar uno, pide que quede libre del período: chicos 10 % (sin medidas) · medianos 10 % · grandes 70 % (sin medidas)».
- `core/tamanos.ts` › `reservasDe` (y `reserva`, `medida` en cada tamaño); `core/avance.ts` › `RESERVA_SIN_MEDIDAS`, `cabe`, `reservado` y `elegirPaso` con las reservas; `app/avance.ts` las calcula al armar la fila.
- Pruebas: Vitest `t122-tamanos.test.ts` (3 nuevas) y `fs2-avance.test.ts` (3: sin medidas un mediano con 30 % libre no arranca; con medianos de hasta 5 % sí; con uno de 20 % no); Playwright `fs1-avance.spec.ts` (la línea en Capacidades, captura `t122-tamanos.png`). `pnpm test` (1896 pasan; las 3 que fallaron por tiempo pasan solas), typecheck, y Playwright `fs1-avance`, `fs2-avance`, `ar2-arranque`. Se prueba en Q-447.

### Lo medido por plan de Claude (2026-12-07, T-213, D-311)
- La tomó el avance solo. El plan sale de lo que dice Claude Code de la cuenta («pro», «max»; Max de 100 y 200 USD cuentan como uno); mientras no lo dice, el del último paso anotado. Cada paso con Claude anota su plan en `arranques.json`; al terminar, lo que gastó un paso limpio queda en `medidas`, que no vence a los 7 días: los 10 más nuevos de cada plan y tamaño.
- Lo medido y lo que pide libre cada tamaño usan solo el plan de hoy: con Max no cuenta lo de Pro, y al volver a Pro se usa lo recordado de Pro aunque sea de hace un mes. Los pasos de antes, sin plan, no cuentan para un plan conocido: hasta 3 pasos con Max, pide 10, 40 y 70 %.
- Ajustes › Capacidades › Avance solo: «Lo que gasta un paso solo, con tu plan Max (los últimos 10 de cada tamaño; lo de otro plan queda guardado)».
- `core/tamanos.ts` › `planDeClaude`, `recordarMedidas`, `planParaMedir` y `gastoDeLosTamanos` con el plan; `infra/arranques.ts` › `plan` y `medidas`; `app/avance.ts` y `app/arranque.ts` con `plan`; `ipc/puente.ts` › `planDelMotor`.
- Pruebas: Vitest `t122-tamanos.test.ts` (7 nuevas), `fs2-avance.test.ts` (2: lo de Pro no cuenta con Max y lo recordado sí; anota el plan y lo recuerda al terminar), `ar1-arranque.test.ts` al día; Playwright `fs1-avance.spec.ts` (el texto del plan, con lo recordado de Pro sin contar; captura `t122-tamanos.png`). `pnpm test` (1937 pasan; las 3 que fallaron por tiempo pasan solas), typecheck, y Playwright `fs1-avance`, `fs2-avance`, `ar2-arranque` (11 pasan). Se prueba en Q-450.

### Lo medido con Codex (2026-12-08, T-227, D-319)
- La tomó el avance solo. Los pasos del avance con Codex ya no se descartan al medir: se miden en su ventana principal (la que hace de período, D-244), con las mismas reglas que los de Claude, y lo que pide libre un paso con Codex sale de lo medido con Codex (antes, siempre 10, 40 y 70 %; D-310 › 4, reemplazado).
- Cada paso con Codex anota el plan de su cuenta con prefijo («codex:plus»): lo recordado de Codex no se mezcla con el de Claude, y al cambiar de plan de Codex se recuerda lo del otro, como con Claude. Un paso de Codex a la vez que uno de Claude no lo pisa (gastan de períodos distintos).
- Ajustes › Capacidades › Avance solo, debajo de lo de Claude y solo con algún paso de Codex medido: «Con Codex, lo que gasta un paso solo, con tu plan Free de Codex (…): medianos 12 % (3 pasos) del período de Codex», lo que pide libre del período de Codex y su aviso si los tamaños no coinciden.
- `core/tamanos.ts` › `planDeCodex`, `iaDelPlan`, `planParaMedir` y `gastoDeLosTamanos` con `ia`; `app/avance.ts` › `planCodex` y `reservasCodex`; `app/arranque.ts` › `tamanosCodex`; `ipc/puente.ts` (el plan de la cuenta de Codex); `AvanceSolo.tsx` (el bloque de Codex, `data-ia`).
- Pruebas: Vitest `t122-tamanos.test.ts` (4 nuevas: el plan de Codex, cada IA mide lo suyo, Claude y Codex a la vez no se pisan, lo recordado por plan de Codex) y `oa2-codex-solo.test.ts` (1: con medianos de Codex medidos arranca con 40 % libre y anota «codex:plus»; con solo medidas de Claude, no); Playwright `fs1-avance.spec.ts` (el texto de Codex en Capacidades, captura `t122-tamanos.png`). Probado en Q-467 (2026-12-08), todo bien.

### La revisión y los frentes descartados (2026-12-11, T-255)
- La tomó el avance solo. La revisión del avance solo le pedía pasos a un frente descartado (Pantallas por hito, D-331) como si no estuviera terminado; ahora uno descartado, como uno hecho, no pide pasos (`app/mapa.ts` › `revisionDe`).
- Pruebas: Vitest `t255-revision-descartado.test.ts` (falla sin el arreglo: pedía pasos a «Pantallas»).

### T-407 — La papelera llena se vacía sola (2026-12-30, E-169)
Los criterios, del encargo:
- Con la papelera llena de copias de esta semana, un encargo que pide la carpeta la recibe sin que nadie toque nada: se borran solas las más viejas, solo las que hacen falta.
- Siguen las 3 últimas de cada proyecto, las de encargos abiertos y lo que quedó esta semana al cerrar una copia. Al cerrar una copia vale el mismo criterio.
- Si ni así entra, no se borra nada y «Te necesita» dice con cuántos encargos frena, contando los que esperan detrás, también en cadena.
- Ahí mismo dice qué puede borrar el usuario; borrado eso, el encargo sigue solo.
- El encargo figura «Frenado», no «Trabajando», en Frentes y en `frentes_ver`.
- Un encargo que ya esperaba lugar antes de abrir Iridium sigue solo si ahora alcanza borrando.
- Frentes › Ahora dice qué se borró solo: proyecto, copia, fecha y cuánto liberó de verdad, también con archivos compartidos; sigue ahí al reabrir.

- **Hecho:** qué se borra y en qué orden, `core/papelera.ts` › `seBorranSolas` y `hacerLugar`; lo borrado, en `papelera-borradas.json` (`infra/papelera.ts`); a cuántos frena, `core/encargos.ts` › `frenadosPorPapelera`. Una copia de encargo que no se pudo cerrar ahora también lo dice en Git y avisa.
- **Lo que se vio al probarlo:** si el usuario borra las últimas de un proyecto, las que siguen pasan a serlo y ya no se van solas. Lo que se le pide borrar lo tiene en cuenta: si no, borraba y seguía frenado.
- **Pruebas:** `t407-papelera-sola.test.ts`, `pa16-encargos.test.ts` (los dos de la papelera) y `e2e/t407-papelera-sola.spec.ts`. En `t340` y `t382` cambió a propósito lo que fijaba la semana.
- **Comprobado por otra IA** (`evidencia/T-407.md`): los 7 criterios andan, en una vuelta. «Solo las que hacen falta» manda sobre «las más viejas»: si dos viejas y chicas no alcanzan y una más nueva sí, se va esa sola y las otras quedan.

## Calidad del motor (paso 8, 2026-11-23)
La tomó el avance solo. Cubre el motor (FS-1 a FS-5); el tablero (FS-6 a FS-8) tiene su paso aparte.

**Historias.** Cada criterio de FS-1 a FS-5 tiene su prueba: las marcas en la ruta y en Frentes (`fs1-avance`, Vitest del lector y del control), los ajustes y los interruptores (`fs1-avance.spec.ts`), la fila, el horario, lo disponible y el motor con reloj falso (`fs2-avance.test.ts`), y la conversación y el aviso al volver (`fs2-avance.spec.ts`, `ar2-arranque.spec.ts`). Lo que solo se ve con el uso real (que tome de verdad de noche y el robot en la tarjeta) lo prueba el usuario en Q-264.

**Encontrado y arreglado (grave).** Prendido, sin usar Iridium y sin nada para tomar (todo hecho, apagado o tomado hace menos de 12 horas), el motor releía el uso **cada minuto**, y cada lectura abre un proceso de Claude Code y consulta la cuenta: toda una noche, unas 60 por hora. Ahora arma primero la fila con el uso que ya conoce (Iridium lo relee sola cada tanto y cuando se libera una ventana) y solo relee el uso si hay algo para tomar; el uso releído sigue mandando antes de arrancar.

**Casos raros.** `tests/fs2-avance.test.ts` › los casos raros (paso 8) suma ocho: sin nada para tomar no lee el uso (falla sin el arreglo: 5 lecturas en 5 minutos); sin el uso conocido lo lee una vez y arranca; si el uso no se puede leer, no toma ni anota nada y prueba al minuto siguiente; si el uso releído está más gastado de lo que se sabía, lo mediano no arranca; si el usuario vuelve mientras arma la fila, no arranca; tres miradas a la vez abren una sola conversación; si abrir la conversación falla, lo dice el registro, el aviso lo cuenta como «falló» y no insiste con ese paso (sigue con otro); la semana que llega a su tope mientras trabaja frena el siguiente; y con el horario de 23:00 a 7:00, a las 7 no toma otro.

**Menor, queda así.** Si se cierra Iridium mientras trabaja un paso, lo gastado de ese paso queda sin anotar (`despues: null`): para comparar los tamaños (la rama de la ruta) cuenta como desconocido, no como cero.

**Accesibilidad y UI.** Ajustes › IA › Avance solo: el interruptor es un `switch` con nombre, cada campo dice qué es para el lector («Minutos sin usar Iridium», «Desde qué hora»…), las condiciones se apagan juntas con el interruptor y todo se usa con Tab. El aviso al volver es el del Arranque, ya revisado en su paso 8.

**Seguridad (P2).** Nada nuevo sale de la PC: la cuenta y el motor de siempre; los ajustes que llegan de la ventana pasan por su esquema estricto y un `config.json` roto vuelve a «apagado».

**Verificado:** `pnpm test` (1009 pasan), `pnpm typecheck`, `pnpm lint` y Playwright de lo tocado (`fs1-avance`, `fs2-avance`, `ar2-arranque`: 7 pasan).

## Calidad del tablero (paso 8, 2026-11-23)
La tomó el avance solo. Cubre el tablero (FS-6 a FS-8).

**Historias.** FS-6: las tarjetas, su orden, lo que sigue, el robot, «apagada» y las preguntas (`fs3-tablero.spec.ts`), «Por empezar», los archivados y la elegida que se recuerda (`ma2-mapa.spec.ts`), y ahora sí diez frentes, el Núcleo y uno por empezar a 1440×900 sin desplazar (antes la prueba tenía cinco tarjetas y lo decía en un comentario). FS-7: el interruptor, «Te esperan N» para responder ahí, el camino con código, tamaño y «sola» (`fs3-tablero.spec.ts`), lo hecho plegado, la rama y lo descartado tachado (`ma2-mapa.spec.ts`). FS-8: el Núcleo y Empezar este frente (`ma2-mapa.spec.ts`, `fs3-tablero.spec.ts`). Lo que sigue en la tarjeta y las preguntas de cada frente, en `fs3-tablero.test.ts`.

**Encontrado y arreglado.** (1) El robot aparecía con un paso `sola` que el motor no toma: uno sin tamaño o de un tamaño que Ajustes › Avance solo no deja (por ejemplo, solo «chico» y el paso es mediano). Contradecía D-181 › 4 («solo si la IA de verdad va a tomar algo»). Ahora la tarjeta usa la misma regla que el motor (`frentes.ts` › `tieneParaSola`). (2) Un proyecto con un frente en `modulos/nucleo/` (o `hitos/`) tenía dos tarjetas con la misma clave que el Núcleo: tocar una elegía las dos y ese frente no se podía ver. Las claves del Núcleo y de los Hitos llevan ahora «:», que una carpeta no puede tener. (3) `ux.md` › FS-8 decía que el Núcleo tiene interruptor; D-181 › 3 dice que no (el avance solo no toma nada de él): corregido el documento.

**Accesibilidad.** El lector de pantalla solo oía el nombre de cada tarjeta: ahora oye también lo que sigue, cuántas preguntas te esperan y si la IA avanza sola o está apagada; el centro es el panel de la tarjeta elegida. Las flechas, el interruptor con nombre y Tab ya estaban probados. **Menor, queda así:** los títulos «Por empezar» y «Archivados» quedan dentro de la lista de pestañas; el lector los lee, pero no son pestañas.

**Seguridad (P2).** El tablero solo lee los documentos del proyecto y guarda la tarjeta elegida y los interruptores, como el Mapa.

**Verificado:** `pnpm test` (1010 pasan), `pnpm typecheck`, `pnpm lint`, el control (0 avisos) y Playwright de lo tocado (`fs3-tablero`, con la prueba nueva y su captura `fs3-muchos.png`; `ma2-mapa`, `fs1-avance`, `i8-frentes`, `or4-mapa`: 17 pasan).

### El plan real de Claude (2026-12-17, T-284, D-366)
- Pedido en el chat: el avance solo no se ajustaba al plan de 100 USD. Claude Code guardó «pro» al iniciar sesión y no lo cambió al pasar a Max: las 30 medidas y los 149 pasos de la semana estaban anotados como Pro, aunque eran de Max 5x.
- Ahora el plan sale de la cuenta (`infra/plan-cuenta.ts`, cada media hora como mucho; si no se puede, lo de Claude Code): «pro», «max-5x», «max-20x». La primera vez, lo anotado con el plan viejo pasa al de la cuenta (`arranques.json` › planCuenta). Ajustes dice «con tu plan Max 5x».
- De Pro no queda nada medido (lo de antes de T-213 no decía su plan): al volver al de 20 USD, los primeros pasos piden 10, 40 y 70 % libre hasta tener 2 de cada tamaño.
- Pruebas: Vitest `d366-plan-cuenta.test.ts` (5) y la lectura real de la cuenta devolvió «max-5x». `pnpm test`: las 4 que fallaron por tiempo pasan solas.

### La copia que no se juntaba y el aviso de los tamaños (2026-12-19, T-285, T-286, D-368)
- Pedido en el chat: un proyecto con el avance prendido no avanzó en toda la noche, y con Max 5x seguía el aviso de los tamaños.
- **La copia (T-285).** El 15/12 el avance abrió una copia para un frente; mientras trabajaba, el chat del proyecto hizo lo mismo en la carpeta del proyecto. La copia no se pudo juntar (las dos cambiaron los mismos archivos) y quedó abierta. Desde ahí, su frente y el que chocaba con él (el único con un paso `sola`) quedaron fuera del avance (D-254 › 10), sin nada en el registro: el avance de siempre no anota por qué no toma. Ahora `Paralelo.fueraDelAvance` da también las copias del avance que chocan (`chocan`) y el avance las retoma antes que todo lo chico: un paso «Juntar la copia de … con el proyecto» en esa misma copia, con el pedido de «Juntar con la IA» (`compartido/juntar.ts`, el mismo que el botón). Al cerrar su turno, Iridium la junta y la cierra como siempre; si vuelve a chocar, se reintenta a las 12 horas.
- **Los tamaños (T-286, D-368).** Lo esperado de cada tamaño se divide por el período del plan (`escalaDelPlan`: Max 5x ÷5, Max 20x ÷20) y el aviso solo dice lo que gasta de más. Con lo medido (medianos 4.6 %, grandes 8 % con Max 5x), sin aviso.
- Pruebas: Vitest `t285-juntar-copia-del-avance.test.ts` (4: sin el arreglo no toma nada; la retoma en su copia con el pedido; no dos veces; con el frente apagado, no), `t122-tamanos.test.ts` (3 nuevas con Max 5x y 20x; la de «gastan como uno chico» ya no avisa), `pa6-al-dia.test.ts` al día; Playwright `fs1-avance.spec.ts` (4 pasan). `pnpm test`: 2507 pasan; las 2 que fallan miran los cambios sin commit del repo y pasan solas. typecheck y lint, limpios.

### La respuesta sin procesar frena el paso (2026-12-22, T-249)
- Un paso (de un frente, de la ruta del hito o del Núcleo) que nombra una `Q-n` espera hasta que su respuesta tenga la línea «> Procesada» o la pregunta salga de Preguntas abiertas. Antes se liberaba al contestar: con Q-410 («Otro: cancelado») el avance solo gastó un turno en algo cancelado.
- No se traba: el avance solo toma primero las respuestas sin procesar y después los pasos.
- Frentes lo muestra en gris, «Respondida, sin procesar · Q-n» (espera a la IA, no al usuario), sin el robot; la tarjeta dice el motivo al pasar el mouse. En el camino de un hito que sale de su tabla de iteraciones (sin `## Ruta`) no se muestra: esos pasos no los toma el avance solo.
- Pruebas: Vitest con el caso de Q-410 (sin responder, contestada con «Otro», procesada, fuera de la lista) y Playwright `fs3-tablero.spec.ts` con la app abierta.

### Un encargo abierto no llena la papelera solo (2026-12-31, T-429, D-467)
- **El aviso de esa noche salió.** Windows tiene anotado el último aviso de Iridium a las 02:26:59, cuando se frenó el juego. Era uno solo por freno, de madrugada; reabrir no lo repetía y el celular no recibía ninguno de este tipo. Sale igual con la ventana abierta o minimizada, porque no depende de ella.
- **Lo que mostraron las nueve copias reales** (solo leyendo): cada una del medio trae algún archivo que las anteriores no tienen, casi todos registros chicos. Cuidarlas por eso no liberaba nada, y borrarlas sin más perdía ese original: por eso pasa a la primera copia antes de borrarla.
- El aviso se arma en `app/encargos.ts` (`avisarPapelera`), sale por `infra/aviso-windows.ts` y queda en el registro («se avisó: …»), también si Windows no lo pudo mostrar. Con `IRIDIUM_DATOS` no se muestra: las pruebas lo leen en `globalThis.avisosDeWindows`.
- Sin comprobar: el cartel de esta versión en la pantalla y que suene en un teléfono de verdad.
- Pruebas: Vitest `t407-papelera-sola`, `pa16-encargos` y `avisos-celular`; Playwright `t429-encargo-abierto.spec.ts`. Informe del evaluador: `evidencia/T-429.md` (los 7 criterios andan).

### La papelera no guarda lo que se rehace (2026-12-31, T-431, D-469)
- **Qué se podía antes:** pasar algo a `arma` al pedir el turno ya andaba. Desde el chat fallaba si estaba en `entrega`, y otro encargo en marcha que cambiara lo mismo lo frenaba.
- **Dónde está:** `core/pesadas.ts` (qué carpetas y qué se dice), `infra/pesados.ts` › `lasPesadas`, `infra/papelera.ts` › `quienOcupaMas`. Lo que falta decirle a un frente queda en su encargo (`pesado`), así no se pierde si espera, corre una sola orden o se cierra Iridium.
- **Queda así:** si el chat cambia el encargo en el mismo instante en que el frente pide la carpeta, el aviso puede llegarle en un mensaje aparte, después.
- **Los encargos que ya están abiertos** reciben el aviso en su próximo turno con la versión nueva; nadie los corrige solo.
- Pruebas: Vitest `t431-pesadas.test.ts`; Playwright `t431-pesadas.spec.ts` y `t407-papelera-sola.spec.ts` al día. Informe del evaluador: `evidencia/T-431.md` (los 7 criterios andan). Después de su mirada, las copias vacías dejaron de contarse en Ahora.

### El primero de la fila no pierde su turno (2026-12-31, T-438, D-476)
- **Qué pasaba:** mientras Iridium le preparaba la carpeta al primero, otra vuelta de la fila le daba las pruebas a otro, sin decirlo. Lo mismo si en ese momento respondía el chat del proyecto o su propia IA.
- **Dónde está:** `estorboCorto` y `apartarle` en `core/encargos.ts`; quién lo usa, en `app/encargos.ts`. Si no se le da lo que le tocaba, el registro del día dice por qué.
- **Cerrado sin la tanda final, por decisión del usuario:** no se repitieron las escenas 2c (el proyecto tiene algo sin guardar), 6a y 6b (la IA del primero sigue respondiendo), ni `pnpm test` entero después de unir con lo de otros encargos.
- **Si alguien vuelve a mirarlo:** en 2c el que sigue tardó 29 s contra los 20 que pedía el guion, con git bloqueado (`index.lock`); se cree que por el freno que el guion le pone a git, sin confirmar. En 6a y 6b, la IA de mentira da 11 pasos si el encargo nombra «evaluador», y el guion cortaba antes de que terminara.
- Pruebas: Vitest `pa13-encargos` y `pa16-encargos`; Playwright `t438-primero-de-la-fila.spec.ts`. Informe: `evidencia/T-438.md`.

### Las pruebas cortas, por un lugar aparte (2027-01-01, T-443, D-488)
- **Dónde está:** qué orden es corta, en `core/cortas.ts`; el lugar, `hayLugarCorto`, `vaPorLasCortas` y `anotarAlargadas` en `core/encargos.ts`; lo que falta instalar, en `infra/instalado.ts`. El detalle, en `../paralelo/encargos.md`.
- **Lo que encontró el evaluador:** una medida que esperaba a una larga de su mismo proyecto no cerraba el lugar, y las cortas se le adelantaban. El mismo error venía de T-464: tampoco frenaba a las largas de otro proyecto. Corregido en `repartir`.
- **Sin medir:** dos largas de proyectos distintos con una corta al lado, y una corta que abre la app.
- **Detalle menor:** a la segunda corta se le dice que espera a la larga, cuando entra también si termina la otra corta.
- **Para medir de nuevo:** `tools/medir-al-lado.mjs`, con `correr` y `sola: true`. Lo que otra IA corre sin `correr` también carga la PC (T-467).
- Pruebas: Vitest `pa13-encargos`, `pa16-encargos`, `pa22` y `t443-instalado`. Informe: `evidencia/T-443.md`; las medidas, `evidencia/T-443/medidas.md`.

## Próximo paso
Queda en la ruta T-344, que un frente pueda esperar a otro, a la vista. T-467 (las medidas, sin pruebas ajenas al lado) es una idea sin evaluar.
T-285 y T-286 hechas (2026-12-19). Se ven con la próxima versión de Iridium: la primera noche, el avance junta la copia que quedó abierta y vuelve a tomar los frentes que chocaban con ella; lo mira el usuario en Q-531. Lo que falle del avance solo o del tablero se anota como `T-n` con `Frente: Frentes`.
**Leer antes:** `modulos/frentes/estado.md` › La copia que no se juntaba y el aviso de los tamaños; D-368.
