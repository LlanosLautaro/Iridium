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
- [ ] Debajo del nombre del frente, en letra chica: **«Puede ir a la vez con Búsqueda y Notas»** (los frentes con algo por hacer que no comparten nada de lo que tocan).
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
