# UX del módulo: En paralelo (parte 1)

**Fecha:** 2026-12-02
**Estado:** escrita por la IA con lo aprobado en la definición (D-226); las decisiones chicas, en D-227. Se ve funcionando en la prueba de la parte 1 y se ajusta ahí.
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`) y la UX del avance solo (`modulos/frentes/ux.md`, FS-1 a FS-5), que sigue valiendo salvo lo que cambia acá. Alcance: `definicion.md` › Parte 1. Las partes 2 y 3 tendrán su UX cuando les toque.

## Puntos de entrada y salida
- **Elegir cuántos a la vez y si trabaja mientras usás Iridium:** Ajustes › Capacidades › Avance solo, los dos ajustes nuevos arriba de las condiciones de hoy.
- **Ver qué avanza solo ahora:** Inicio, en la tarjeta de cada proyecto y en la cabecera; adentro de un proyecto, la pestaña y la conversación como hoy.
- **Frenar un paso en marcha:** el menú de la tarjeta (**Frenar el avance**) o el botón de detener de la conversación, como cualquier sesión.
- **Ver lo que hizo:** el aviso «Mientras no estabas» y la conversación de cada paso, como hoy. No hay pantalla propia.

## Historias de usuario
### PA-1 — Elegir cuántos a la vez y cuándo
Como usuario quiero decir cuántos pasos puede trabajar el avance solo a la vez y si lo hace mientras uso Iridium.
- [ ] En Ajustes › Capacidades › Avance solo, arriba de «Cuándo», está **A la vez [2]**, un número de 1 a 4 con la nota «pasos a la vez, cada uno en un proyecto distinto».
- [ ] Debajo, **Solo cuando no uso Iridium**, un interruptor apagado de entrada. Prendido, aparece debajo «Después de [10] minutos sin usar Iridium» (el ajuste de hoy); apagado, ese renglón se ve en gris y no se toca.
- [ ] La explicación de la sección cambia a: «Toma los pasos que la IA marcó para seguir sola, hasta [2] a la vez y cada uno en un proyecto distinto: primero tus respuestas, después lo chico más viejo, después el frente en curso. No toca el proyecto que estás usando. Un paso grande solo con el período recién abierto. Necesita Iridium abierta.»
- [ ] Un número fuera de 1 a 4 no se guarda: vuelve al anterior.
- [ ] Con «A la vez» en 1 y el interruptor prendido, todo se comporta como hoy.

### PA-2 — Que trabaje sin pisarse conmigo
Como usuario quiero que el avance solo use lo que sobra mientras trabajo en otra cosa, sin meterse en lo que estoy haciendo.
- [ ] Mientras hablo con la IA en un proyecto, el avance solo puede tomar pasos de otros proyectos, hasta el número elegido.
- [ ] Nunca toma un paso en el proyecto donde trabaja otra IA (la mía o una suya), ni en uno que miré en Iridium o usé en VS Code en los últimos 10 minutos.
- [ ] Nunca hay dos pasos en el mismo proyecto.
- [ ] Antes de tomar otro, cuenta lo que reservan los que están en marcha (chico 10, mediano 40, grande 70 del período): si no cabe, espera a que alguno termine.
- [ ] Nada de lo que hace se siente en lo que estoy usando: no cambia de pestaña, no abre el proyecto, no suena. Lo nuevo aparece solo en Inicio y en la pestaña de su proyecto.
- [ ] Si abro un proyecto mientras su paso trabaja, lo veo trabajar en su conversación y lo dejo terminar (o lo freno); al terminar, ese proyecto ya no se toma mientras lo esté usando.

### PA-3 — Ver de un vistazo qué avanza solo
Como usuario quiero ver en Inicio qué proyectos están avanzando sin mí y en qué.
- [ ] La tarjeta de un proyecto con un paso del avance en marcha dice al pie **«▶ Avanzando sola · Cargar el tema propio»** (el paso, cortado con «…» si no entra; entero al pasar el mouse) en lugar de «● Trabajando».
- [ ] Una sesión que abrí yo sigue diciendo «● Trabajando»: se distingue lo mío de lo suyo.
- [ ] La cabecera de Inicio suma «2 avanzando solas» al lado de la cuenta de proyectos, solo cuando hay alguno.
- [ ] El menú de esa tarjeta suma **Frenar el avance**: lo detiene como el botón de detener (lo hecho queda; el paso no se vuelve a tomar en 12 horas, FS-4).

### PA-4 — El aviso al volver con varios
Como usuario quiero que el aviso al volver cuente todos los pasos, aunque hayan sido varios a la vez.
- [ ] «Mientras no estabas» (AR-4) muestra un renglón por paso, como hoy, ordenados por cuándo terminaron.
- [ ] Lo gastado por cada uno, si se muestra, dice «aprox.» cuando hubo otro trabajando al mismo tiempo (el uso es uno solo para todos).
- [ ] Si estuve usando Iridium todo el tiempo, el aviso no aparece: lo hecho ya se vio en Inicio; queda en la conversación de cada proyecto.

## Las formas
Tarjeta de Inicio (W-2), solo cambia el pie:
```
┌────────────────────────┐ ┌────────────────────────┐
│ ◈ Alfa              2! │ │ ◈ Beta               1 │
│ ● en desarrollo        │ │ ● en uso               │
│ Una línea: qué es…     │ │ Una línea: qué es…     │
│ Orden · 4. UX          │ │ Apariencia · 7. Constr…│
│ ▶ Avanzando sola · Ca… │ │ ● Trabajando           │
└────────────────────────┘ └────────────────────────┘
```
Ajustes › Capacidades › Avance solo:
```
Avance solo                                   [●  ]
  A la vez            [ 2 ]  pasos a la vez, cada uno en un proyecto distinto
  Solo cuando no uso Iridium                  [  ○]
    Después de [10] minutos sin usar Iridium        (gris)
  Cuándo              (Siempre) (De [23:00] a [07:00])
  Deja libre [0] % del período · Hasta el [100] % de la semana
  Tamaños             [x] Chicos [x] Medianos [x] Grandes
```
El `▶` va en el color de lo activo, donde va el punto de «● Trabajando»: no hace falta una pieza nueva.

## Estados
- **Avance solo apagado:** «A la vez» y el interruptor en gris, como las demás condiciones.
- **Todo ocupado:** con «A la vez» pasos en marcha, no toma más y no lo avisa (sería ruido); se ve en Inicio.
- **Sin uso para otro:** las reservas no dejan lugar; espera sin avisar.
- **Uso agotado a mitad de un paso:** como hoy (D-194): ese paso queda «se quedó sin uso, sigue cuando se libere» en ámbar en el aviso, y no se toma nada hasta que se libere.

## Lo que no entra
- Elegir a mano qué proyectos puede tomar a la vez: alcanza con los interruptores por proyecto y por frente de hoy (FS-3).
- Ver la fila de lo que tomaría después (Could del avance solo, va con el tablero).
- Lo de las partes 2 y 3 (qué toca cada frente, dos frentes del mismo proyecto).

# Parte 2 — Cada frente dice qué toca (T-158)

**Fecha:** 2026-12-02
**Estado:** escrita por la IA con lo aprobado en la definición (D-226 › Parte 2); las decisiones chicas, en D-233. Se ve en la prueba de Q-354.

## Puntos de entrada
- **Ver con qué frentes puede ir a la vez uno:** Frentes, debajo del nombre del frente elegido. No hay pantalla ni ajuste propio.
- **Cambiar lo que toca un frente:** lo escribe la IA en el `estado.md` del frente (`**Toca:**`); el usuario no lo edita.

### PA-5 — Saber qué frentes pueden avanzar juntos
Como usuario quiero ver, en cada frente, con cuáles otros puede trabajar una IA al mismo tiempo sin pisarse.
> Sacado de Frentes el 2026-12-13 (R-204): Iridium lo decide solo y no lo muestra. Queda como historia.

- [ ] Debajo del nombre del frente, en letra chica: **«Puede ir a la vez con Búsqueda y Notas»** (los frentes con algo por hacer que no comparten nada que no se pueda mezclar: niveles, modelos, texturas; el código no frena, D-415). Con más de cuatro, la cuenta: «Puede ir a la vez con 10 frentes», y la lista al pasar el mouse (T-265, ronda de UX 4).
- [ ] Por cada uno con el que choca: **«No va a la vez con Avisos: los dos tocan `src/core/fotos.ts`»** (lo primero que comparten y «y N más»; la lista entera al pasar el mouse).
- [ ] Los que todavía no dicen qué tocan: **«Sin saber qué toca: Notas»**, en gris.
- [ ] Si el frente elegido no dice qué toca, una sola línea gris: «Todavía no se sabe con qué frentes puede ir a la vez: la IA escribe lo que toca la próxima vez que trabaje en él.»
- [ ] Un frente archivado (sin nada por hacer) no lo dice ni cuenta para los demás; si es el único con algo por hacer, tampoco aparece.
- [ ] Los documentos generales (`estado.md`, `trabajo.md`, `decisiones.md`, los de los hitos) no cuentan como choque.

## La forma
```
Galería   En curso                                  [● ] Avanza sola
Puede ir a la vez con Búsqueda
No va a la vez con Avisos: los dos tocan src/core/fotos.ts y 1 más
Sin saber qué toca: Notas
◯ Ver las fotos en una grilla                                 mediano
```
Usa las letras y grises de la cabecera del frente: no hace falta una pieza nueva.

## Lo que no entra
- Elegir a mano dos frentes y mandarlos a la vez: es la parte 3 (T-157).
- Que el avance solo tome dos frentes del mismo proyecto: Could, después de la parte 3.

# Parte 3 — Dos frentes del mismo proyecto a la vez (T-157)

**Fecha:** 2026-12-03
**Estado:** escrita por la IA con lo aprobado en la definición (`definicion.md` › Parte 3, D-248); las decisiones chicas, en D-254. Se ve en la prueba de la construcción.

## Puntos de entrada y salida
- **Empezar un frente en paralelo:** lo hace el avance solo (D-271, Parte 4). El botón **Trabajar en paralelo** de la cabecera del frente se quitó (R-159, D-277); queda **Ver en paralelo** cuando el frente trabaja en una copia.
- **Ir y volver entre las conversaciones del proyecto:** el selector arriba de la conversación, a la izquierda del título («Chat del proyecto ▾»).
- **Ver qué trabaja:** la tarjeta de Inicio, el selector (un punto en cada una que trabaja) y la pestaña Git del proyecto, que dice qué se juntó.
- **Terminar:** en el selector, **Terminar en paralelo** junto a la conversación del frente. Borra la copia si todo está juntado.

## Historias de usuario
### PA-6 — Empezar un frente en paralelo
> Desde D-277 (R-159) ya no se empieza a mano: lo que sigue quedó como historia de PA-I5; hoy de la cabecera solo queda **Ver en paralelo**.
Como usuario quiero mandar a otra IA a trabajar en un frente mientras sigo con el chat del proyecto.
- [ ] En la cabecera de un frente que dice «Puede ir a la vez con …» (PA-5) y tiene algo por hacer, al lado de «Avanza sola», está **Trabajar en paralelo**.
- [ ] No está, y en su lugar dice por qué en gris, cuando: el frente no dice qué toca («Para ir en paralelo, primero tiene que decir qué toca»); choca con un frente que ya trabaja en paralelo («Choca con Avisos, que ya trabaja en paralelo»); ya hay tantos frentes en paralelo como «A la vez» de Ajustes («Ya trabajan 2 en paralelo: es el máximo de Ajustes › Capacidades»); el proyecto no tiene git («Hace falta git: lo prepara Publicar en GitHub») o tiene cambios sin commit en los archivos que toca el frente («Hay cambios sin guardar en lo que toca el frente: hacé Commit primero»).
- [ ] Al tocarlo, Iridium prepara la copia («Preparando la copia…», unos segundos), abre la conversación del frente en el panel de la derecha y la IA empieza sola con el Próximo paso del frente. Mi chat del proyecto queda como estaba, con lo que estaba haciendo.
- [ ] Ya en paralelo, el botón pasa a **Ver en paralelo**, que abre su conversación.

### PA-7 — Ir de una conversación a otra
Como usuario quiero ver y escribirle a cada IA del proyecto sin perder la otra.
- [ ] Con al menos un frente en paralelo, arriba de la conversación aparece el selector: **Chat del proyecto** y debajo **En paralelo: Biblioteca**, **En paralelo: Avisos**. Sin frentes en paralelo no aparece: se ve como hoy.
- [ ] Cada una con su punto: verde si trabaja, ámbar si dejó algo para mí (una `Q-n` sin responder de su frente), nada si está quieta.
- [ ] Cambiar de conversación no corta ninguna: la otra sigue trabajando y su punto lo muestra.
- [ ] La conversación de un frente es como cualquier otra (Continuar, Nueva, Anteriores, el modelo), solo que debajo del título dice «En paralelo · Biblioteca» y Continuar sigue el Próximo paso **de ese frente**.
- [ ] Las secciones de la izquierda (Docs, Frentes, Git…) muestran siempre el proyecto, no la copia: lo de la copia aparece cuando se junta.
- [ ] Con el teclado: el selector se abre con Enter o con Alt+↓, se recorre con las flechas y el lector de pantalla dice el nombre y el estado de cada una («En paralelo: Biblioteca, trabajando»).

### PA-8 — Que lo hecho se junte solo
Como usuario quiero que lo que hace cada IA termine en el proyecto sin que yo junte nada.
- [ ] Cuando la IA del frente termina su turno con un commit, Iridium lo junta con el proyecto en menos de un minuto; las `Q-n` que dejó aparecen en la Bandeja con su frente.
- [ ] Si mi chat del proyecto está trabajando o hay cambios sin guardar en lo que toca juntar, espera y lo junta cuando termina; no me interrumpe.
- [ ] Si no se puede juntar solo (las dos cambiaron lo mismo), no toca nada y lo dice en Git y en el selector, en ámbar: «Biblioteca no se pudo juntar: las dos cambiaron `docs/trabajo.md`», con **Juntar con la IA**, que le pide a la IA del frente resolverlo en su copia.
- [ ] Antes de cada turno del frente, su copia recibe lo nuevo del proyecto (mis respuestas, lo que hizo mi chat): la IA del frente ve la respuesta que di en la Bandeja.
- [ ] El próximo turno de mi chat del proyecto pone en «En qué estamos» lo que cerraron los frentes en paralelo.

### PA-9 — Terminar
Como usuario quiero cerrar un frente en paralelo sin dejar copias olvidadas.
- [ ] En el selector, cada frente tiene **Terminar en paralelo**. Con todo juntado y la IA quieta, borra la copia y su conversación pasa a Anteriores del proyecto, marcada «En paralelo · Biblioteca».
- [ ] Si quedó algo sin juntar o sin commit, no borra: dice qué falta («Quedan 2 commits sin juntar» o «Hay cambios sin guardar en la copia») y ofrece **Juntar con la IA** o **Descartar la copia** (con confirmación que dice qué se pierde).
- [ ] Un frente que pasa a `hecho` y tiene todo juntado ofrece terminar en su conversación («El frente está hecho: Terminar en paralelo»), sin hacerlo solo.
- [ ] Cerrar Iridium no borra nada: al volver, el selector muestra los frentes en paralelo como estaban.

## Las formas
Frentes, cabecera del frente elegido:
```
Biblioteca   En curso                [Trabajar en paralelo]  [● ] Avanza sola
Puede ir a la vez con Avisos
```
El selector, arriba de la conversación (PZ-8, el menú que ya usan el modelo y Anteriores):
```
┌────────────────────────────────────────────────────────────────────┐
│ [Chat del proyecto ▾]  Título…  [Anteriores]  + Nueva  ▶ Continuar │
└────────────────────────────────────────────────────────────────────┘
   ┌─────────────────────────────────┐
   │ ✓ Chat del proyecto           ● │
   │   En paralelo: Biblioteca     ● │
   │   En paralelo: Avisos         ● │   (ámbar: te dejó una pregunta)
   │ ─────────────────────────────── │
   │   Terminar en paralelo ›        │
   └─────────────────────────────────┘
```
La tarjeta de Inicio, con dos IA en el mismo proyecto: «● 2 trabajando» en el pie; «▶ Avanzando sola · …» sigue para el avance solo (PA-3).

## Estados
- **Preparando la copia:** el botón dice «Preparando la copia…» con la ruedita; si falla (sin disco, git roto), un aviso rojo con el motivo y nada a medias.
- **Primera vez con dependencias:** la IA del frente las instala al empezar (se ve en sus pasos); tarda un minuto más.
- **Juntando:** nada que mirar; en Git aparece después «Se juntó Biblioteca · 3 commits».
- **No se pudo juntar:** ámbar en el selector y en Git, con **Juntar con la IA** (PA-8).
- **Copia que falta** (borrada a mano): el selector la muestra en gris, «La copia ya no está», con **Quitar**; lo juntado sigue en el proyecto.

## Lo que no entra
- Que el avance solo tome frentes en paralelo del mismo proyecto: pasó a la parte 4 (D-271).
- Ver o editar los archivos de la copia desde Docs: se ven al juntarse.
- Mandar dos frentes con un solo botón: uno por vez.

# Parte 4 — El avance solo abre frentes en paralelo (T-189)

**Fecha:** 2026-12-05
**Estado:** escrita por la IA con lo elegido en Q-387 (D-271); las decisiones chicas, en D-274. Se ve en la prueba de la construcción.
> Junta la parte 1 (varios pasos a la vez, cada uno en un proyecto distinto) con la 3 (las copias): el avance solo ya no se limita a un paso por proyecto. Lo que no cambia: qué paso elige (D-176, D-193, D-273), las reservas y «A la vez» (PA-1, PA-2), y cómo se juntan y se terminan las copias (PA-8, PA-9).

## Puntos de entrada y salida
- **Prenderlo o apagarlo:** Ajustes › Capacidades › Avance solo, un interruptor nuevo debajo de «A la vez». No hay botón propio: lo hace solo.
- **Ver qué hace:** la tarjeta de Inicio, el selector de la conversación (cada copia, con su punto) y Frentes (la ruedita de T-181), como hoy.
- **Frenarlo:** **Frenar el avance** del menú de la tarjeta frena todo lo del avance en ese proyecto; el detener de cada conversación, solo esa.
- **Ver lo que hizo:** el aviso al volver, un renglón por paso; Git, «Se juntó Biblioteca · 3 commits».

## Historias de usuario
### PA-10 — Que avance en varios frentes de un proyecto sin vigilarlo
Como usuario quiero que, si un proyecto tiene mucho por hacer en frentes que no se pisan, el avance solo trabaje en más de uno a la vez, sin que yo abra nada ni mire qué choca.
- [ ] Con el avance trabajando un paso de un frente en la carpeta del proyecto, a la mirada siguiente puede tomar un paso `sola` de **otro** frente del mismo proyecto: lo trabaja en una copia aparte, como **Trabajar en paralelo**.
- [ ] Solo cuando los dos frentes dicen qué tocan y no comparten un nivel, un modelo o una textura (PA-5, D-415), ni con otra copia abierta del proyecto. Las respuestas de la Bandeja, ponerse al día, la revisión y los trabajos del Núcleo nunca van en una copia: tocan los documentos de todo el proyecto.
- [ ] Al revés también: con una copia trabajando y la carpeta del proyecto libre, puede tomar ahí un paso de un frente que no choca con ella.
- [ ] Todo cuenta contra **A la vez**: con 2, a lo sumo dos IA del avance en total, en uno o en varios proyectos; las copias abiertas a mano también cuentan. Las reservas de cada tamaño, como siempre.
- [ ] Elige el paso con el orden de siempre: que vaya en una copia no lo adelanta ni lo atrasa.
- [ ] No abre una copia en el proyecto que estoy usando (PA-2), en uno con mi chat trabajando, en uno sin git o con cambios sin commit en lo que toca ese frente: ahí sigue como hoy, un paso por proyecto.
- [ ] Con el interruptor **Frentes en paralelo** apagado, todo es como hoy: un paso por proyecto.

### PA-11 — Que la copia se cierre sola
Como usuario quiero que las copias que abrió el avance no queden olvidadas ocupando disco.
- [ ] Al terminar el paso, Iridium junta lo de la copia con el proyecto (PA-8) y, si quedó todo juntado y sin cambios sin commit, la borra. Su conversación pasa a Anteriores del proyecto, marcada «En paralelo · Biblioteca» y «Empezada sola».
- [ ] Si no se pudo juntar o la IA dejó algo sin commit, la copia queda, en ámbar en el selector y en Git, con lo de siempre (**Juntar con la IA**, **Descartar la copia**). Mientras esté, el avance no toma pasos de ese frente ni de los que chocan con él, y la copia cuenta contra «A la vez».
- [ ] Al cerrar Iridium con una copia del avance trabajando, se frena como cualquier sesión; al volver, si todo está juntado, se borra en la primera vuelta.
- [ ] Una copia abierta a mano nunca la cierra el avance, aunque esté quieta.

### PA-12 — Ver de un vistazo cuántas avanzan en un proyecto
Como usuario quiero ver en Inicio que un proyecto avanza en varios frentes y en cuáles.
- [ ] La tarjeta, con dos pasos del avance en el mismo proyecto: «▶ 2 avanzando solas · Cargar el tema propio, Pegar imágenes» (cortado con «…»; entero, uno por línea, al pasar el mouse y para el lector de pantalla). Con uno, como hoy.
- [ ] Con una IA mía y una del avance: «● 2 trabajando», y al pasar el mouse cuál es cuál.
- [ ] La cabecera de Inicio cuenta los pasos, no los proyectos: «2 avanzando solas» aunque sean del mismo.
- [ ] En el selector de la conversación, la copia del avance dice «En paralelo: Biblioteca» con el robot de «Empezada sola» (T-168) y su punto verde mientras trabaja. Puedo abrirla y mirarla como cualquier otra; si le escribo, deja de ser del avance (como hoy con una conversación del avance) y la copia ya no se cierra sola.
- [ ] El aviso al volver muestra un renglón por paso; el de una copia suma «en paralelo» después del frente, y «no se pudo juntar» en ámbar si quedó así.

## Las formas
Ajustes › Capacidades › Avance solo (lo nuevo, debajo de «A la vez»):
```
Avance solo                                   [●  ]
  A la vez            [ 2 ]  pasos a la vez, cada uno en un proyecto distinto
  Frentes en paralelo                         [●  ]
    Dos frentes del mismo proyecto que no se pisan, cada uno en su copia
  Solo cuando no uso Iridium                  [  ○]
```
La nota de «A la vez» pasa a «IA a la vez, contando las copias»; con «Frentes en paralelo» apagado vuelve a «pasos a la vez, cada uno en un proyecto distinto».

La tarjeta de Inicio, dos pasos del avance en el mismo proyecto:
```
┌────────────────────────┐
│ ◈ Alfa              2! │
│ ● en desarrollo        │
│ Una línea: qué es…     │
│ Galería · 7. Constr…   │
│ ▶ 2 avanzando solas ·… │
└────────────────────────┘
```
El selector, con una copia del avance:
```
   ┌─────────────────────────────────┐
   │ ✓ Chat del proyecto           ● │
   │   En paralelo: Biblioteca  ▲  ● │   (▲ el robot de «Empezada sola»)
   └─────────────────────────────────┘
```
Con piezas que ya existen (el interruptor, el punto, el robot de T-168): la UI no hace falta.

## Estados
- **Preparando la copia:** nada que mirar; la tarjeta pasa a «▶ 2 avanzando solas» cuando la IA empieza.
- **No se pudo crear la copia** (sin disco, git roto): no toma ese paso en 12 horas, como un paso que no arrancó, y lo anota en el registro; el aviso al volver no lo cuenta.
- **No se pudo juntar:** ámbar, como en PA-8; el aviso al volver lo dice.
- **Interruptor apagado con copias del avance abiertas:** las que trabajan terminan su paso y se cierran como siempre; no abre más.

## Lo que no entra
- Seguir un paso en una copia abierta a mano y quieta: la copia es del usuario.
- Abrir una copia en el proyecto que estás usando, aunque no tocaría tu carpeta: si se junta mientras trabajás, cambian archivos debajo tuyo. Se puede ver después de probarlo.
- Guardar la copia para el próximo paso del mismo frente (se ahorraría instalar las dependencias): se mide en la prueba cuánto tarda.

# Parte 5 — El enjambre (T-197, D-284)

> **Cambiado por D-289 (Q-419, 2026-12-05):** el botón se llama **Enjambre** y no tiene ✕. Al tocarlo, un cartel en el centro («¿Lanzar el enjambre?») dice qué hace, con el tope, y se confirma o se cancela. Mientras corre, el botón late («Enjambre · 2 de 4») y tocarlo abre «¿Cerrar el enjambre?»: **Seguir**, **Que terminen lo suyo** o **Cerrar todas** (detiene sus sesiones). La revisión no vuelve a mandar lo que ya mandó. Donde lo de abajo diga otra cosa, manda esto.

Lo que pidió el usuario: un botón que lance de una vez, en todos los proyectos, lo que el avance solo ya sabe hacer, con un tope de IA para no trabar la PC. No agrega trabajo que no exista.

## Puntos de entrada y salida
- **Entra:** **Enjambre ahora**, en la cabecera de Proyectos, al lado de Nuevo proyecto (secundario: el principal sigue siendo Nuevo proyecto).
- **Sale:** solo, cuando no queda nada que pueda ir solo y no trabaja ninguna; o con la ✕ del mismo botón, que deja de tomar y no corta lo que trabaja (para cortar, **Frenar el avance** en cada tarjeta, como siempre).

### PA-13 — Lanzar el enjambre
Como usuario, quiero que todos mis proyectos avancen ya, sin esperar el horario del avance solo, para aprovechar un período de uso ocioso.
- [x] **Enjambre ahora** abre un cuadro que dice qué hace y qué respeta, con «Hasta [4] IA a la vez» (de 1 a 6); fuera de rango, **Lanzar** queda apagado.
- [x] **Lanzar** guarda el tope y lo lanza aunque el avance solo esté apagado, fuera de horario o con Iridium en uso.
- [x] Toma hasta el tope enseguida, no uno por minuto: tus respuestas, ponerse al día, la revisión (que no espera el día) y los pasos `sola`, con frentes en copias donde no chocan.
- [x] Respeta el uso que dejás libre, el tope de la semana, las reservas por tamaño, lo apagado y Cerrar o Apagar al terminar. En el proyecto que estás usando no toca tu carpeta: sus frentes van en copias aparte (D-287).

### PA-14 — Ver cómo va y cómo terminó
- [x] Mientras dura, el botón dice «Enjambre · 2 de 4 ✕» (cuántas trabajan del tope) y las tarjetas, como siempre, «Avanzando sola · …».
- [x] Al terminar, un aviso arriba de la grilla: «El enjambre terminó: tomó N pasos…»; si no había nada, «no encontró nada que pueda ir solo ahora…»; con Cerrar o Apagar armado, en rojo, por qué no tomó nada; con la ✕, «Terminaste el enjambre…».

### PA-15 — Saber qué va a tomar antes de lanzarlo (D-329)
- [x] El cartel de lanzar muestra «Qué tomaría ahora»: por proyecto, cada cosa con una tilde, su frente y su tamaño (y «en una copia»), o con una cruz y debajo su porqué.
- [x] Arriba, lo que frena a todos (sin uso, sin la sesión de Claude, Cerrar o Apagar al terminar) y cuánto del período queda para tomar; abajo, los proyectos que no se miran.
- [x] Mientras corre, el cartel muestra «Qué le queda por tomar», al día.
- [x] Una versión nueva de Iridium lista no frena al enjambre.

## La forma
```
 Proyectos 12                [▶ Enjambre ahora] [+ Nuevo proyecto]

 ┌ Enjambre ahora ──────────────────────────────┐
 │ Lanza ya el avance solo en todos tus         │
 │ proyectos, sin esperar a «Cuándo»: …         │
 │ Respeta lo que dejás libre del uso, …        │
 │ Hasta [ 4 ] IA a la vez                      │
 │ De 1 a 6. Con más, el período se gasta …     │
 │                       [Cancelar] [▶ Lanzar]  │
 └──────────────────────────────────────────────┘

 Lanzado:                     [▶ Enjambre · 2 de 4 ✕] [+ Nuevo proyecto]
```

## La pasada de las ideas
La revisión del avance solo ya evalúa cada idea nueva y dice de qué frente es. Con el enjambre, además, escribe `Frente: <nombre>` en la línea de datos de la idea cuando es de un frente que existe, sin cambiarle el estado: así, si el usuario la aprueba, ya va a la ruta de ese frente. Aprobarla sigue siendo del usuario. Como esto sirve igual sin el enjambre, va en toda revisión.

## Lo que no entra
- Más de 6 a la vez (D-284: el período de 5 horas y la PC).
- Auditorías o trabajo que no esté en las rutas, la Bandeja, las ideas o las novedades.
- Un horario propio del enjambre: para eso está el avance solo.

# Parte 7 — El Director y los frentes (T-339)

**Fecha:** 2026-12-24
**Estado:** pantallas aprobadas en Q-575, con el nombre de siempre, Frentes (D-412). Lo de los hitos, en maquetas nuevas. Sale de `director.md` (D-407, D-409).

## Puntos de entrada y salida
- **Frentes**, la misma sección de hoy, abre en «Ahora». En el celular se entra desde Pendientes › Ver los frentes.
- **El chat** abre en el Director. Con quién hablas se elige arriba de la conversación, donde hoy está el selector de las copias (PA-7), o con **Hablarle** en un frente.

## Historias de usuario
### PA-16 — Ver qué pasa sin preguntarlo
Maqueta: `diseno/pantallas/hilos.html`
- [ ] «Ahora» muestra lo que trabaja (el encargo, su frente, en qué parte va y hace cuánto) y la cola en orden, cada uno con lo que espera: un turno, otro encargo, un lugar libre o a ti.
- [ ] «Turnos» muestra solo los que están en uso: quién lo tiene, desde cuándo y quién sigue. Sin ninguno en uso, no aparece.
- [ ] Lo terminado hoy va plegado, con el resumen de una línea que dejó cada frente.
- [ ] Citar en el chat, en un encargo, lo deja citado en el chat del Director sin mandarlo (D-196). Detener lo frena y no lo borra.

### PA-17 — Entender un frente
Maqueta: `diseno/pantallas/hilos-hilo.html`
- [ ] Arriba, qué busca, **Hablarle** y un solo interruptor, Activo o En pausa. Reemplaza a «Avanza sola» y a la pausa de hoy.
- [ ] Su encargo de ahora, con sus partes y qué espera la que sigue; entero (cómo se comprueba, qué no toca, qué entrega), al desplegarlo.
- [ ] Su camino es el de Frentes, con «en cola» en lo que ya tiene encargo. «Lo que sabe este frente» abre su documento.

### PA-18 — Hablar con el Director o con un frente
- [ ] Con quién hablas se elige en las pestañas de PA-23, que reemplazan al selector (T-354, D-420).
- [ ] Una novedad de Iridium es una línea gris con su ícono: no parece un mensaje tuyo ni de la IA.
- [ ] La nota de un frente lleva su nombre y, debajo, qué hizo el Director con ella.
- [ ] Un chat nuevo del Director se ve como una línea que lo dice, con el modelo con el que sigue; lo anterior queda arriba.

### PA-19 — Saber cuándo hago falta
Maqueta: `diseno/pantallas/hilos-te-necesita.html`
- [ ] «Te necesita» va primero en «Ahora», solo si hay algo que nadie más puede resolver: tu motor abierto, un encargo que detuviste con la carpeta a medias, uno que falló dos veces.
- [ ] Cada uno dice qué pasa, qué frena y, si se resuelve ahí, su botón. Una pregunta normal sigue en la Bandeja y se ve en su encargo.

### PA-20 — Frenar todo y volver
Maqueta: `diseno/pantallas/hilos-frenado.html`
- [ ] **Frenar todo** no pide confirmación, porque no pierde nada: lo que trabajaba queda primero en la cola, «a medias».
- [ ] El botón pasa a **Reanudar la cola** y Continuar no se muestra hasta reanudarla.

### PA-21 — Desde el celular
Maqueta: `diseno/pantallas/movil-hilos.html`
- [ ] Ahora, un frente y el chat del Director, con lo mismo que la PC. Desde ahí se frena, se pausa y se habla.

### PA-22 — Una app conserva sus hitos
Maquetas: `diseno/pantallas/hilos-hito.html`, `diseno/pantallas/hilos-visto-bueno.html` y `diseno/pantallas/hilos-operacion.html`
- [ ] Hasta la operación, el hito en curso va debajo de «Ahora», con su camino, lo que falta para cerrarlo y los demás hitos plegados. Lo trabaja el Director: no lleva interruptor ni **Hablarle**.
- [ ] Lo que un frente no puede hacer todavía dice «espera el hito 5» en su camino, y no entra en la cola.
- [ ] Tu visto bueno va en «Te necesita», con lo que frena y su botón.
- [ ] En operación el hito no se muestra. En su lugar, si lo hay, va «Sin frente»: lo que no es de ninguno.
- [ ] Un juego no lleva la fila del hito (D-406). Un espacio conserva Trabajo (D-395).

### PA-23 — Una pestaña por frente en el chat
Maqueta: `diseno/pantallas/chat-pestanas.html`. Sale de R-229 (T-354); aprobada en Q-584, en dos renglones (D-420).
- [ ] Arriba de la conversación, el Director va primero y no se cierra. Después, una pestaña por frente que trabaja, espera algo de fondo o tiene algo sin leer, solo con su nombre. Sin ninguna, la fila no se ve.
- [ ] A la derecha del nombre, una sola marca: la ruedita si trabaja, el punto si falta leerlo, la misma ruedita en gris si espera algo que dejó en marcha, como la pestaña de un proyecto (R-246). Trabajar o esperar manda siempre: el punto queda para la que ya no hace nada (R-247, T-399). Al pasar el mouse dice qué espera, con las palabras de su chat (T-395), y si además hay algo sin leer.
- [ ] Abrirla la da por leída. Leída, lleva la ×, también si espera algo (Q-585); se queda hasta que la cierras. Cerrarla no borra nada: vuelve sola cuando el frente trabaja o termina, o con **Hablarle**.
- [ ] La que empieza o termina pasa a ser la primera después del Director. No se corren con el mouse encima, para no tocar otra sin querer.
- [ ] Las que no entran bajan a otro renglón: se ven todas, sin una lista aparte.
- [ ] Si el frente cierra su copia al terminar, como en un encargo, su pestaña se queda hasta que la cierras. Se lee, no se sigue: lo que falte se le pide al Director. Si lo terminas tú, su pestaña se va.
- [ ] El Director también lleva su marca, si trabaja o si dijo algo mientras mirabas otra.
- [ ] Con clic derecho: Ver en Frentes, Cerrar, Cerrar las leídas y, en una copia que lo permite, Terminar en paralelo o Quitar. La copia de un encargo se cierra sola y no lo ofrece.
- [ ] El reloj muestra solo las conversaciones del chat que se ve y no lleva a otro (D-426). La de un frente cuya copia terminó se abre desde Frentes, con **Leer su conversación**.
- [ ] Con el teclado: las flechas pasan de una a otra y Supr cierra la leída. El lector de pantalla dice el nombre y cómo está.

## Estados
- **Sin frentes todavía** (`diseno/pantallas/hilos-vacia.html`): invita a contarle al Director qué se quiere lograr.
- **Dirigido desde otra PC** (`diseno/pantallas/hilos-otra-pc.html`): los frentes se ven y se puede hablar; «Ahora» ofrece **Dirigir desde esta PC**.

## Lo que elegí
- La cola no se ordena a mano ni se cancela desde la fila: se le pide al Director, que sabe qué depende de qué.
- Elegir un frente en la lista no cambia el chat: puedes mirar uno mientras hablas con otro.
- «Reanudar la cola» en vez de «Seguir» (`director.md` › 10. Los frenos), que se confundía con Continuar.

## Lo que falta dibujar
- La lista de lo que Iridium podría repartir solo y por qué no lo demás (PA-I21): por ahora la cuenta el chat. La propuesta, en `director-tecnico.md` › PA-I21.
- La prioridad entre proyectos y el cartel nuevo del Enjambre: llegan con la etapa 6.
