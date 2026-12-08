# UX del módulo: Novedades

**Fecha:** 2026-12-03 · al día con NV-I3 el 2026-12-07 (D-309)
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `../../trabajo.md` › T-160.

Las maquetas están en Diseño, grupo **Novedades (propuesta)**: `novedades-acerca` (Ajustes › Acerca de, con lo que trajo cada versión) y `novedades-proyecto` (la sección nueva de un proyecto). Se miraron en Q-375. La de un proyecto muestra todavía los commits de NV-I2: desde Q-428 la sección muestra lo del cartel «Mientras no estabas» (D-309), como dice NV-H2.

## Puntos de entrada y salida
- **Iridium:** Ajustes › Acerca de. Cuando hay una versión con cambios sin ver, el ícono de Ajustes (abajo a la izquierda) y la pestaña Acerca de llevan el punto del acento. Ya no aparece el aviso flotante «Iridium se actualizó a…».
- **Un proyecto:** la sección Novedades de su barra, debajo de Diseño (R-141), con el mismo punto mientras haya algo sin ver. Está en todos los proyectos, con o sin git (D-309).
- **Salida:** como cualquier sección; no hay nada que cerrar ni confirmar.

## Historias de usuario
- NV-H1: Como usuario, quiero ver qué trajo cada versión de Iridium cuando quiero, sin que un aviso me tape la pantalla.
  - [ ] Acerca de muestra, debajo de la versión, las versiones de la más nueva a la más vieja; las que tienen algo sin ver, abiertas, y las demás plegadas en una línea con su número, su día y cuántos cambios trae.
  - [ ] Cada cambio es una línea: su frente en gris y la primera frase de su commit; el mensaje entero, al pasar el mouse.
  - [ ] No entran las respuestas a preguntas ni lo que solo cambia documentos: un changelog de la app, no de su plan.
- NV-H2: Como usuario, quiero ver en cada proyecto lo que pasó mientras no estaba, lo mismo que el cartel «Mientras no estabas», sin que se vaya al tocar Listo (Q-428, D-309; antes mostraba los commits).
  - [ ] Un bloque por día (Hoy, Ayer, 1 dic…) de los últimos 7 días, con cada momento en una línea: la hora, quién lo hizo (el robot si fue el avance solo, el reloj si lo abrió el arranque, ▷ si la app se armó sola), el frente y el paso, «en paralelo» si trabajó en una copia, y a la derecha lo que dejó (terminó, dejó preguntas, falló, se quedó sin uso).
  - [ ] Un paso que dejó preguntas tiene «Ver en la Bandeja»; un armado que falló dice el motivo entero.
  - [ ] Sin nada en la semana, la sección lo dice en una línea.
- NV-H3: Como usuario, quiero distinguir lo nuevo de lo que ya vi sin tener que marcarlo.
  - [ ] Lo no visto va en blanco con el punto del acento a la izquierda; lo visto, en gris. Arriba, «N sin ver». Un lector de pantalla lo oye como «Sin ver».
  - [ ] Qué cuenta como visto: en Acerca de, la C de Q-375 (D-251). En un proyecto, sin ver queda lo que el cartel todavía muestra y no se miró en la sección: tocar Listo en el cartel también cuenta como visto (D-309).

## Qué cuenta como visto (Q-375: la C, D-251)
- **A) Al abrirlo:** entrar a Acerca de o a Novedades marca todo como visto. Mientras estás ahí sigue resaltado; la próxima vez, ya no. Lo más simple, pero en un proyecto que usás todo el día el punto se prende con cada commit de tu propio chat.
- **B) Uno por uno:** cada cambio queda sin ver hasta que lo abrís, con «Marcar todo como visto» arriba. Más control, pero es una tarea más.
- **C) Como A, y lo que pasó delante tuyo ya cuenta como visto** (la recomendada): lo que hizo la IA en un chat tuyo, en esta PC, entra visto; resaltado queda lo que hizo el avance solo y lo que vino de la otra PC, que es lo que no viste pasar. En Acerca de vale A (nada de una versión nueva pasó delante tuyo).

## Flujos
1. Iridium se actualiza → al abrirla, el ícono de Ajustes tiene el punto → Ajustes › Acerca de (también con el punto) → la versión nueva abierta con sus cambios resaltados → al cerrar, quedan vistos y los puntos se apagan.
2. Volvés a la PC después de una noche de avance solo → la barra del proyecto tiene el punto en Novedades → la abrís: lo de la noche, resaltado, con el robot → «Ver en la Bandeja» te lleva a la pregunta que dejó.

## Estados
- **Con algo sin ver:** el de las dos maquetas.
- **Todo visto:** la misma lista, toda en gris y sin «N sin ver» ni puntos.
- **Una versión sin cambios propios** (la armaron de nuevo sin commits): no aparece en la lista.
- **Un proyecto donde la IA no avanzó sola en la semana:** la sección está y lo dice en una línea.
- **Mucho historial:** en Acerca de se muestran las versiones abiertas en esta PC y, al final, «Versiones anteriores» trae las demás, plegadas. En un proyecto se ven los últimos 7 días, que es lo que se guarda.
