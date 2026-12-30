# El método de una app o una herramienta

Los hitos, su protocolo y cómo se corrige el rumbo. Para un proyecto sin `tipo` en la ficha o con `"tipo": "herramienta"`.

## Los hitos
| # | Hito | Pregunta central | Entregable en `docs/` | Referencia |
|---|---|---|---|---|
| 0 | Idea cruda | ¿Qué tengo en la cabeza? | `00-idea.md` | `referencias/00-idea.md` |
| 1 | Exploración | ¿Ya existe? ¿Vale la pena? | `01-exploracion.md` | `referencias/01-exploracion.md` |
| 2 | Definición y alcance | ¿Qué es y qué no es? | `02-definicion.md`, `perfil-proyecto.md` | `referencias/02-definicion.md` |
| 3 | Investigación de dominio | ¿Cómo funciona el mundo de la app? ¿Qué reutilizo? | `03-investigacion.md`, `research/` | `referencias/03-investigacion.md` |
| 4 | UX | ¿Cómo la usa una persona? | `04-ux.md`, `ux/` | `referencias/04-ux.md` |
| 5 | Arquitectura técnica | ¿Cómo se construye? | `05-arquitectura.md` | `referencias/05-arquitectura.md` |
| 6 | UI | ¿Cómo se ve? (design system → pantallas) | `06-ui.md` | `referencias/06-ui.md` |
| 7 | Construcción | — | `07-construccion.md` + código | `referencias/07-construccion.md` |
| 8 | Pruebas y calidad | ¿Funciona y es confiable? | `08-calidad.md` | `referencias/08-calidad.md` |
| 9 | Lanzamiento | ¿Cómo llega a sus usuarios? | `09-lanzamiento.md` | `referencias/09-lanzamiento.md` |
| 10 | Operación | ¿Qué aprendimos y qué sigue? | `10-operacion.md` | `referencias/10-operacion.md` |

- El 3 se descarta solo si el dominio es trivial; si la app trabaja con formatos, APIs o reglas de terceros, es obligatorio.
- El 5 y el 6 pueden ir en paralelo; el 6 empieza por el design system.
- 7, 8 y 10 forman un ciclo: cada iteración construye, prueba y aprende.
- **No escribas código de producto antes del hito 7.** Sí *spikes*: prototipos descartables para una duda técnica (hitos 3 y 5), fuera del código principal, con la conclusión en `research/` o `decisiones.md`.

**Leé solo la referencia del hito en curso** (y la del anterior si hace falta contexto). Las demás referencias: `modulos.md` (frentes), `perfil-proyecto.md` (protección), `ronda-ux.md` (operación) y `pasar-al-framework.md`.

## El tipo del proyecto
El campo `tipo` de la ficha dice para quién se hace. Una **app** (sin el campo) recorre los hitos como están. Una **herramienta personal** (`"tipo": "herramienta"`) cambia los hitos 1, 2, 9 y 10: en esos, leé además la sección «En una herramienta personal» de su referencia, que manda sobre lo que diga el resto. Su hito 9 se llama **Ponerla en uso**: escribilo así en la tabla de hitos de `estado.md` (la fila sigue siendo la 9). La herramienta se ahorra lanzamiento y operación, no definición, diseño ni pruebas: el principio 3 no cambia. Un **juego** (`"tipo": "juego"`) y un **espacio** (`"tipo": "espacio"`) no tienen hitos: `referencias/juego.md` y `referencias/espacio.md`.

- Si el perfil (hito 2) termina con más de un usuario o publicado, no es una herramienta: proponé cambiar el tipo con una `Q-n`.
- Una herramienta sin ventana (una consola, un bot) tiene UX igual: sus comandos, sus mensajes y sus errores; el hito 6 se descarta con ese motivo.
- Si el usuario cambia el tipo de un proyecto que ya pasó alguno de esos hitos, revisalos con el tipo nuevo: el portón del 9 y los huecos aceptados que ya no hagan falta.

## Protocolo de cada hito
1. **Contexto:** `estado.md`, `perfil-proyecto.md`, los documentos anteriores que hagan falta y la referencia del hito.
2. **Preguntar:** de a 3–5 preguntas, las de más impacto primero, como `Q-n`. Omití las ya respondidas.
3. **Escribir la ruta del hito** al empezarlo (› La ruta de un hito), **hacer el trabajo** que pide la referencia y **redactar el entregable** con su plantilla.
4. **Portón:** el documento termina con `## Portón`, la checklist de salida de la referencia como `- [ ]`, que se marca `- [x]` a medida que se cumple. Con todo marcado, el visto bueno del usuario es una `Q-n` de tipo decisión.
5. Con el visto bueno: el hito pasa a `hecho`, el siguiente a `en curso` (con su ruta), y se registran las decisiones. Nunca antes: un hito no pasa a `hecho` con su visto bueno sin responder.

## La ruta de un hito
Del hito 1 al 9, el documento del hito en curso (`03-investigacion.md`, `04-ux.md`…) lleva `## Ruta` arriba, después del encabezado, con el formato de la ruta de un frente (`formatos/ruta.md`: casillas, ramas, códigos, tamaño, `sola`, `depende`); el `## Portón` sigue al final como está. Es lo que el Mapa muestra como camino del hito y de donde el avance solo toma trabajo antes de operación.

```markdown
## Ruta
- [x] Las preguntas del hito (Q-12)
- [ ] Elegir la dirección provisional entre dos o tres (Q-13)
- [ ] Las historias de usuario de lo Must (mediano, sola)
- [ ] Los flujos principales y sus errores (mediano, sola)
  - [ ] Investigar cómo resuelven el vacío otras apps parecidas (chico, sola)
- [ ] Las maquetas de cada pantalla principal, con la dirección provisional (UX-I1, Q-13, grande)
- [ ] Repasar con vos los flujos y las maquetas (chico, depende; cuando estén las maquetas, UX-I1)
- [ ] El visto bueno del portón
```

- **Qué lleva:** las actividades de la referencia del hito, en el orden en que se pueden hacer, partidas en pasos de una iteración. Lo que no depende de las respuestas del usuario puede ir antes (investigar alternativas en la exploración, el dominio en la investigación, un spike en la arquitectura); lo que sí, nombra su `Q-n`. Un borrador del entregable es trabajo del hito y puede ir `sola`, pero lo que en él sea una decisión del usuario (qué entra en el MVP, qué pantalla va primero) va como `Q-n`, nunca decidido en silencio. En el hito 7, la ruta nombra las iteraciones de `07-construccion.md` (`- [ ] El editor de notas (I-2, grande, sola)`), que siguen con su tabla.
- **El último paso es siempre el visto bueno del portón**, nunca `sola`; cuando llega su turno (todo lo demás hecho y el portón marcado), dejá su `Q-n` de tipo decisión y nombrala en el paso. Lo que sale como frente no va en la ruta del hito: va en la suya.
- **Quién la escribe:** vos, al empezar el hito, con lo que se sabe; y la ponés al día al cerrar cada sesión de ese hito, como la de un frente. El hito 0 es del usuario (la idea la cuenta él) y no lleva ruta; desde el 1, con la idea escrita, ya tiene pasos `sola`.
- **El avance solo toma de ella** el primer paso `sola` del camino (con sus ramas), en la carpeta del proyecto (toca los documentos de todos, como el Núcleo), y **nunca pasa un hito**: en esa sesión podés marcar `[x]` las casillas del portón que se cumplen y, con todas marcadas, dejar la `Q-n` del visto bueno, pero el hito pasa a `hecho` y el siguiente empieza recién cuando el usuario contesta.

## Corregir el rumbo
Cuando algo grande cambia (una función nueva obliga a cambiar la arquitectura, el dominio resultó distinto, cambia el objetivo), no se parcha el código: se vuelve al hito donde nace el cambio (2 qué es, 3 su mundo, 4 cómo se usa, 5 cómo se construye, 6 cómo se ve). Se miden los documentos y el código afectados, se le explican las consecuencias al usuario con opciones (una `Q-n`), y el hito de origen vuelve a `en curso`; se corrigen sus documentos en orden, con el portón revisado. Si el cambio tiene vida propia, conviene abrirlo como frente. En operación, los cambios grandes van como propuesta (`referencias/10-operacion.md`).

## Frentes (módulos)
Una parte con vida propia (una sección grande, un plugin, una app hermana) es un **frente**: recorre un ciclo reducido de pasos en `docs/modulos/<nombre>/`, hereda del proyecto el perfil, el glosario, el design system, la arquitectura y las decisiones, y documenta solo lo propio. Nunca contradice los documentos generales: lo que necesite del núcleo se cambia ahí y se registra. Detalle en `referencias/modulos.md`; plantillas en `plantillas/modulo/`.

- **Se abre en el hito en que aparece**, no recién en operación (D-278): los «Módulos previstos» con vida propia clara en la definición, la investigación de una función con su propio dominio en el 3, una superficie grande con sus propios flujos (un tablero, un editor) en la UX, un plugin en la arquitectura. Lo que puede trabajarse en paralelo con el resto ya cuenta como otro ritmo. Una pantalla más dentro de un flujo sigue siendo parte del hito.
- **Lo abrís vos y lo contás en una línea** (D-327): creás su carpeta con la propuesta y su ruta, su fila en `## Módulos`, y lo decís en «En qué estamos ahora» y en tu respuesta. Si al usuario no le convence, se cierra y vuelve a ser parte del hito.
- **Un frente no se adelanta al proyecto:** cada paso de su ciclo espera a que el proyecto llegue a su hito (su diseño técnico, el 5; su construcción, el 7). En su ruta esos pasos van `depende` con el hito que esperan: `- [ ] El diseño técnico del tablero (mediano, depende; cuando el proyecto llegue al hito 5)`. Cuando el proyecto llega, la revisión del avance solo les saca el `depende` y les pone `sola` si corresponde.
- **Los hitos no esperan a los frentes**, salvo en lo que necesitan de los documentos generales: el portón pide que los frentes abiertos tengan su fila en Módulos al día y sus cambios en los documentos generales aplicados.
