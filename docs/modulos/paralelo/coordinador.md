# El coordinador

> **Reemplazado por `director.md`** (D-407). Queda como la primera propuesta.

**Fecha:** 2026-12-24
> Propuesta de la parte 7 de En paralelo. Base: el chat del 2026-12-23 y 24 y `../../research/juegos-y-coordinador.md`. Nada se construye hasta que se conteste su pregunta.

## Para qué
Un proyecto puede tener muchos frentes con trabajo a la vez. Hoy el usuario decide cuáles abrir, recuerda qué toca cada uno y cuida que no se pisen. El coordinador es el chat del proyecto haciendo ese trabajo, para cualquier tipo de proyecto.

## Qué hace
1. **Mira qué hay para hacer** en los frentes y qué puede ir a la vez.
2. **Arma los encargos:** qué se busca, qué archivos son de cada uno, cómo se sabe que está bien y qué no tocar.
3. **Reparte:**

| Lo que hay | Cómo se hace |
|---|---|
| Un solo frente con trabajo | Lo hace el mismo chat, como hoy |
| Varios que no se pisan | Una conversación por frente, a la vez |
| Varios que necesitan algo único (un editor, un motor) | Lo preparan en paralelo y lo usan por turnos |
| Algo corto (investigar, revisar) | Un subagente |

4. **Junta** lo que termina, avisa los choques y dice qué sigue.
5. **Le trae al usuario solo lo que necesita su ojo o su decisión**, en la Bandeja de siempre.

## Cómo se comporta
- **No está prendido todo el tiempo:** actúa cuando se le habla o cuando un frente termina. Recibe el resumen de cada frente, no sus detalles: así su conversación queda liviana.
- **Al frente se le habla directo.** Un frente es una conversación que queda abierta, no un subagente que informa y termina (sigue D-224).
- **Respeta lo de siempre:** el tope de «A la vez», el uso que queda y un solo dueño para las respuestas y los comentarios (D-318).

## Lo que ya existe y se usa
Las copias por frente y cómo se juntan (D-254), qué toca cada frente (D-233), los números únicos, el motor del avance solo y el enjambre, que ya arrancan varias IA midiendo el uso. El coordinador se apoya en ellos; no suma otra forma de abrir conversaciones.

## Lo que falta
- **Los encargos:** hoy el avance solo toma un paso de la ruta tal cual, sin nadie que lo prepare mirando el conjunto.
- **Los turnos:** «Toca» habla de archivos. Falta decir que un frente necesita algo de lo que hay uno solo, y que el siguiente espere.
- **Los archivos que git no guarda:** las copias nacen sin ellos y lo que se fabrique ahí se puede perder al cerrarlas. Se resuelve antes que el resto, porque puede borrar trabajo.
- **Abrir un frente sin trámite:** un nombre y qué se busca alcanzan para empezar.

## Lo que falta elegir: cuánto decide solo
| Opción | Qué pasa | A favor | En contra |
|---|---|---|---|
| **A · Propone y tú los activas** (recomendada para empezar) | Deja los frentes listos con su encargo; tú tocas cuáles arrancan | Ves el reparto antes de gastar uso; se corrige barato | Si no estás, espera |
| **B · Los activa él y te cuenta** | Reparte y arranca dentro del tope | Avanza sin ti | Un mal reparto gasta uso en varias IA a la vez |
| **C · Depende de si estás** | Contigo, propone; con el avance solo prendido, los activa | Junta las dos | Dos comportamientos para entender, y hay que probar los dos |

A no cierra la puerta a B: es la misma pieza con un permiso más.

## Lo que sigue
1. Cuidar los archivos que git no guarda (no espera la respuesta).
2. Con la respuesta, la UX en maquetas: cómo se ve el reparto y cómo se activa cada frente.
3. El diseño técnico, con los turnos, y la construcción.
