# UX del módulo: Novedades

**Fecha:** 2026-12-03
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `../../trabajo.md` › T-160.

Las maquetas están en Diseño, grupo **Novedades (propuesta)**: `novedades-acerca` (Ajustes › Acerca de, con lo que trajo cada versión) y `novedades-proyecto` (la sección nueva de un proyecto). Se miran en Q-375.

## Puntos de entrada y salida
- **Iridium:** Ajustes › Acerca de. Cuando hay una versión con cambios sin ver, el ícono de Ajustes (abajo a la izquierda) y la pestaña Acerca de llevan el punto del acento. Ya no aparece el aviso flotante «Iridium se actualizó a…».
- **Un proyecto:** la sección Novedades de su barra, debajo de Diseño (R-141), con el mismo punto mientras haya algo sin ver. Solo en los proyectos con git.
- **Salida:** como cualquier sección; no hay nada que cerrar ni confirmar.

## Historias de usuario
- NV-H1: Como usuario, quiero ver qué trajo cada versión de Iridium cuando quiero, sin que un aviso me tape la pantalla.
  - [ ] Acerca de muestra, debajo de la versión, las versiones de la más nueva a la más vieja; las que tienen algo sin ver, abiertas, y las demás plegadas en una línea con su número, su día y cuántos cambios trae.
  - [ ] Cada cambio es una línea: su frente en gris y la primera frase de su commit; el mensaje entero, al pasar el mouse.
  - [ ] No entran las respuestas a preguntas ni lo que solo cambia documentos: un changelog de la app, no de su plan.
- NV-H2: Como usuario, quiero ver en cada proyecto lo que cambió desde la última vez que lo miré, sobre todo lo que hizo la IA sola o la otra PC.
  - [ ] Un bloque por día (Hoy, Ayer, 1 dic…), con cada cambio en una línea: el frente, la primera frase, quién lo hizo (el robot y «sola» si fue el avance solo; el nombre de la otra PC si vino de ahí) y la hora.
  - [ ] Un cambio se abre en su lugar con el mensaje entero y, si nombra una pregunta o un documento, con el botón para ir a él, y Ver en Git.
  - [ ] Las respuestas a preguntas no aparecen: las escribiste vos.
- NV-H3: Como usuario, quiero distinguir lo nuevo de lo que ya vi sin tener que marcarlo.
  - [ ] Lo no visto va en blanco con el punto del acento a la izquierda; lo visto, en gris. Arriba, «N sin ver».
  - [ ] Qué cuenta como visto: la C de Q-375 (D-251).

## Qué cuenta como visto (Q-375: la C, D-251)
- **A) Al abrirlo:** entrar a Acerca de o a Novedades marca todo como visto. Mientras estás ahí sigue resaltado; la próxima vez, ya no. Lo más simple, pero en un proyecto que usás todo el día el punto se prende con cada commit de tu propio chat.
- **B) Uno por uno:** cada cambio queda sin ver hasta que lo abrís, con «Marcar todo como visto» arriba. Más control, pero es una tarea más.
- **C) Como A, y lo que pasó delante tuyo ya cuenta como visto** (la recomendada): lo que hizo la IA en un chat tuyo, en esta PC, entra visto; resaltado queda lo que hizo el avance solo y lo que vino de la otra PC, que es lo que no viste pasar. En Acerca de vale A (nada de una versión nueva pasó delante tuyo).

## Flujos
1. Iridium se actualiza → al abrirla, el ícono de Ajustes tiene el punto → Ajustes › Acerca de (también con el punto) → la versión nueva abierta con sus cambios resaltados → al cerrar, quedan vistos y los puntos se apagan.
2. Volvés a la PC después de una noche de avance solo → la barra del proyecto tiene el punto en Novedades → la abrís: lo de la noche, resaltado, con el robot → abrís un cambio y vas a la pregunta que dejó.

## Estados
- **Con algo sin ver:** el de las dos maquetas.
- **Todo visto:** la misma lista, toda en gris y sin «N sin ver» ni puntos.
- **Una versión sin cambios propios** (la armaron de nuevo sin commits): no aparece en la lista.
- **Un proyecto sin git o sin commits:** la sección no aparece en la barra.
- **Mucho historial:** se muestran las últimas versiones o los últimos días y, al final, «Versiones anteriores» o «Días anteriores» trae más.
