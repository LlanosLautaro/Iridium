# Definición del módulo: En paralelo

**Fecha:** 2026-12-02
**Estado:** aprobada en Q-348 (D-226).
**Base:** `propuesta.md` (aprobada en Q-347, D-225), D-224, `research/subagentes-y-paralelo.md` y el avance solo (`modulos/frentes/diseno-tecnico.md`, D-176 a D-178, D-194).

## Objetivo del módulo
Aprovechar el uso de la suscripción que hoy se pierde: que el avance solo trabaje varios pasos a la vez en proyectos distintos, aunque estés usando Iridium (parte 1); que cada frente diga qué toca, para saber cuáles pueden ir juntos (parte 2); y, al final, que dos frentes del mismo proyecto avancen a la vez, cada uno con su IA (parte 3). Siempre **una IA independiente por paso**, con su conversación, nunca subagentes (D-224).

## Criterios de éxito
- Mientras trabajás con la IA en un proyecto, el avance solo toma pasos de otros proyectos, hasta el número elegido, y no se ve ni se siente en lo que estás haciendo.
- Nunca toma un paso en el proyecto que estás usando (con la IA trabajando, abierto en pantalla en los últimos 10 minutos o en VS Code, D-027).
- No te deja sin uso: lo que reservan los pasos en marcha cuenta antes de tomar otro, y los topes de «Deja libre» y «Hasta el … % de la semana» siguen valiendo.
- Cada paso tomado se ve como hoy: su conversación en el proyecto, la línea «para avanzar sola» y el renglón en el aviso al volver; con varios, se ven todos.
- Con el número en 1 y «Solo cuando no uso Iridium» prendido, se comporta exactamente como hoy.
- (Parte 2) Cada frente en curso dice qué carpetas y documentos toca, y el Mapa muestra qué frentes del mismo proyecto pueden ir a la vez.
- (Parte 3) Dos frentes del mismo proyecto avanzan a la vez sin pisarse los documentos ni los números, y lo hecho se junta solo cuando no choca.

## Parte 1 — El avance solo en paralelo entre proyectos (T-155)

### Cómo decide, cambiado
Hoy (D-178): mira cada minuto; toma **un** paso solo si Iridium lleva los minutos elegidos sin usarse **y ninguna IA trabaja**. Pasa a:

| Condición | Hoy | Con En paralelo |
|---|---|---|
| Ninguna IA trabajando | obligatorio | **sale**: cuentan solo los pasos del avance en marcha, hasta «A la vez» |
| Minutos sin usar Iridium | obligatorio | solo si prendés **«Solo cuando no uso Iridium»** (apagado de entrada, D-226) |
| Proyecto con la IA trabajando | no se toma | igual |
| Proyecto abierto en pantalla | (no hacía falta: no trabajaba mientras usabas Iridium) | **no se toma** si lo miraste en los últimos 10 minutos, como VS Code (D-027) |
| Dos pasos en el mismo proyecto | (uno solo en total) | **nunca**, hasta la parte 3 |
| El uso | el paso cabe en lo que queda del período | el paso cabe en lo que queda **menos lo que reservan los pasos en marcha** |

### Cuánto reserva cada paso
Cada paso en marcha reserva lo mismo que hoy pide que quede para empezarlo: chico 10, mediano 40, grande 70 (D-178 › 3, D-194). Un paso nuevo se toma si lo disponible (lo que queda del período menos «Deja libre») menos la suma de las reservas en marcha es mayor que lo que pide su tamaño. Ejemplos con el período entero: dos chicos y un mediano entran (60); un grande y un chico entran (80); un grande y un mediano, no (110). Tus propias sesiones no reservan: gastan, y el uso que se vuelve a leer antes de cada paso ya lo muestra.

Con los datos de lo gastado (`arranques.json`, D-178 › 6) se puede ajustar después; con varios pasos a la vez, lo gastado por cada uno pasa a ser aproximado (el uso es uno solo para todos), y el aviso lo dice así.

### Lo que se ve
- **Ajustes › Capacidades › Avance solo** suma dos ajustes: **A la vez** (de 1 a 4; de entrada, 2) y **Solo cuando no uso Iridium** (interruptor). «Minutos sin usar» solo cuenta con ese interruptor prendido.
- **Inicio:** la tarjeta de cada proyecto con un paso del avance en marcha dice cuál («Avanzando sola: …»), para que veas de un vistazo qué está trabajando sin vos.
- **El aviso al volver** junta todos los pasos que se tomaron, como hoy.
- Si un paso necesita algo tuyo, deja la `Q-n` y cierra, como hoy: aparece en la Bandeja.

## Parte 2 — Cada frente dice qué toca (T-158)
- El `estado.md` de cada frente suma un campo `**Toca:**` con las carpetas y archivos del código y los documentos propios que suele cambiar (`src/main/core/avance.ts`, `src/renderer/secciones/proyecto/Mapa.tsx`, `docs/modulos/paralelo/`). Lo escribe la IA al definir o diseñar el frente y lo pone al día al cerrar una iteración si tocó algo nuevo.
- **Iridium calcula** qué frentes en curso del mismo proyecto chocan (comparten algo de lo que tocan) y el Mapa lo muestra: «Puede ir a la vez con: Biblioteca». Lo calcula Iridium y no lo escribe la IA en otro lado, para no tener dos lugares que se desfasan (D-175).
- Los documentos generales (`estado.md`, `trabajo.md`, `decisiones.md`, los del hito) los tocan todos: no cuentan como choque; su reparto es de la parte 3.
- El formato va en el framework junto con su lector, el control y sus pruebas (D-086), con su novedad para los otros proyectos.

## Parte 3 — Dos frentes del mismo proyecto a la vez (T-157)
Se define en detalle después de usar las partes 1 y 2 (el orden aprobado en Q-347). Lo que ya se sabe:
- Cada frente trabaja en **su copia aparte del proyecto** (un worktree de git, en una rama propia), con su conversación; Iridium junta lo hecho al terminar con lo que ya hace la sincronía de dos PC (T-153, D-222): si no chocan las mismas líneas, se junta solo; si chocan, no toca nada y lo avisa.
- Cambia que un proyecto tiene una sola conversación: pasa a una por frente en paralelo.
- **El riesgo principal**, a resolver en su definición: dos IA escriben `estado.md`, `trabajo.md` y `decisiones.md`, y numeran `Q-n`, `D-n` y `T-n` mirando el más alto. Las salidas posibles, a comparar entonces: (a) la sesión de un frente escribe solo en los documentos de su frente y deja lo general en una «bandeja» que Iridium junta; (b) números reservados por frente; (c) que Iridium dé el número al pedírselo.

## Funcionalidades
### Must (MVP del módulo)
- Parte 1 completa: el motor con varios pasos a la vez, las reservas, las exclusiones (el proyecto que usás, uno por proyecto), los dos ajustes nuevos y la tarjeta de Inicio con lo que avanza solo.
- Parte 2: el campo `**Toca:**` en el framework (lector, control, pruebas, novedad) y lo que puede ir a la vez en el Mapa.
- Parte 3: dos frentes del mismo proyecto a la vez, cada uno en su copia, con lo general sin pisarse.

### Should
- Lo gastado por cada paso, comparado con su tamaño, para ajustar las reservas con datos.
- Un botón en la tarjeta de Inicio para frenar un paso del avance en marcha (entra en la parte 1, D-227).

### Could
- Que el avance solo tome dos frentes del mismo proyecto que no chocan (parte 3 aplicada al avance solo, no solo a mano).

### Won't (por ahora)
- Subagentes u orquestador — descartados (D-224); verlos mejor en la conversación es T-156, de Paridad.
- Equipos de agentes de Claude Code — no andan desde Iridium (piden la pantalla interactiva).
- Más de 4 a la vez — cada sesión es un proceso de Claude Code y la PC lo siente; se sube si hace falta.

## Fuera de alcance
- Qué paso se elige (la fila de D-176 y D-193): no cambia, solo que puede tomar más de uno.
- La sincronía con GitHub: la de T-153 ya sube lo de cada sesión al terminar.

## Impacto en el perfil
Ninguno: todo local, en las sesiones que Iridium ya abre con tu cuenta. Sigue P2. Lo que sube es el gasto de uso, que regulan los mismos topes de hoy.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| A la vez | cuántos pasos del avance solo pueden estar trabajando al mismo tiempo, en proyectos distintos. |
| Reserva | lo que aparta del período cada paso del avance en marcha, según su tamaño, antes de tomar otro. |
| Toca | las carpetas, archivos y documentos que suele cambiar un frente; con eso Iridium sabe qué frentes pueden ir a la vez. |

## Preguntas abiertas para investigar
- Cuánto aguanta la PC con varias sesiones de Claude Code a la vez (memoria y procesador): se mide en la construcción de la parte 1, antes de fijar el tope de 4.
- La parte 3: cómo no se pisan los documentos generales y los números (arriba, «El riesgo principal»), y qué hace la ventana con varias conversaciones del mismo proyecto.
