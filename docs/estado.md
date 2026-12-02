# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-12-02
**Nivel de protección:** P2 — personal conectado (ver `perfil-proyecto.md`)

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 0 | Idea cruda | hecho | `00-idea.md` |
| 1 | Exploración | hecho | `01-exploracion.md` |
| 2 | Definición y alcance | hecho | `02-definicion.md` |
| 3 | Investigación de dominio | hecho | `03-investigacion.md` |
| 4 | UX | hecho | `04-ux.md` |
| 5 | Arquitectura técnica | hecho | `05-arquitectura.md` |
| 6 | UI | hecho | `06-ui.md` |
| 7 | Construcción | hecho | `07-construccion.md` |
| 8 | Pruebas y calidad | hecho (portón aprobado en Q-108, 2026-11-02) | `08-calidad.md` |
| 9 | Lanzamiento | hecho (portón aprobado en Q-111, 2026-11-02) | `09-lanzamiento.md` |
| 10 | Operación | en curso | `10-operacion.md` |

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Revisión de la app (`modulos/revision/estado.md`) | producto hermano | en operación (con el hito 10) | hecho |
| Skills (`modulos/skills/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Compartir (`modulos/compartir/estado.md`) | sección | en operación (con el hito 10; CO-I11, tu Iridium instalado, probada en Q-306) | hecho |
| Apariencia y ajustes (`modulos/apariencia/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Inicio (`modulos/inicio/estado.md`) | sección | en operación (con el hito 10) | hecho |
| Diseño (`modulos/diseno/estado.md`) | sección | en operación (con el hito 10; lo nuevo probado en Q-314, el borde como hueco aceptado en Q-313; cerrado el 2026-11-27, 1.4.0) | hecho |
| Ideas (`modulos/ideas/estado.md`) | sección | en operación (con el hito 10; ID-I4 probada en Q-198, calidad el 2026-11-17) | hecho |
| Orden (`modulos/orden/estado.md`) | sección | en operación (con el hito 10; OR-I6, el aviso a la IA, y OR-I7, Aprobar provisionalmente, construidas, esperan Q-356) | hecho |
| Mapa (`modulos/mapa/estado.md`) | sección | en operación (con el hito 10; los frentes archivados, R-91, probados en Q-215) | hecho |
| Arranque (`modulos/arranque/estado.md`) | sección | en operación (con el hito 10; probada en Q-227, calidad el 2026-11-21) | hecho |
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I3 construida (la skill, D-231), espera Q-355; la vista desde Iridium, propuesta, espera Q-357 | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 7. Construcción de las partes 1 y 2 (PA-I1 hecha; PA-I2 y PA-I3 construidas, esperan Q-354) | en curso |
| Android (`modulos/android/estado.md`) | producto hermano | 1. Propuesta (escrita, espera Q-358) | en curso |
| Plugins (`modulos/plugins/estado.md`) | sección | 1. Propuesta | pendiente |
| Demo (`modulos/demo/estado.md`) | sección | 1. Propuesta | pendiente |
| Novedades (`modulos/novedades/estado.md`) | sección | 4. UX (las maquetas del changelog) | pendiente |

## En qué estamos ahora
**2026-12-02, las ideas aprobadas, en frentes (D-234):** cuatro frentes nuevos con su ruta: **Android** (Iridium en el celular, con el puente; su propuesta está escrita y espera Q-358), **Plugins** (T-95), **Demo** (T-82) y **Novedades** (T-160). T-140 y T-141 fueron a la ruta de Paridad y T-161 a la de Orden; Linux se separó como T-167. Las propuestas y las maquetas de los frentes nuevos pueden ir solas.
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca (D-228, D-231):** PL-I3 construida: la skill `biblioteca` con su índice, las dos recetas, el repaso de las maquetas y dónde buscar, con su control. Probada con Haiku: al pedirle una maqueta la cargó solo y leyó solo el repaso. Espera Q-355. **Verla desde Iridium, propuesta:** `modulos/plantillas/ux-biblioteca.md` con tres maquetas en Diseño (grupo «Biblioteca (propuesta)»); espera Q-357.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Orden (2026-12-02):** OR-I6 construida: al abrir un chat, la IA recibe lo que la espera (respuestas sin procesar, comentarios, ideas nuevas, novedades del framework) y, si respondés algo mientras trabaja, Iridium se lo avisa al terminar. OR-I7 construida: **Aprobar provisionalmente** reemplaza a Postergar y la prueba queda en «Para probar con el uso» (D-232). Esperan Q-356.
**Revisión, R-114 a R-133:** probada en Q-351, todo anduvo; la pestaña nueva ahora entra con un movimiento (lo pediste ahí). Tres anotados: T-160 (changelog), T-161 (aprobar mostrando lo que se aprueba) y T-162 (Continuar lento). R-134 (el ritmo de la semana) cerrado. Revisión del avance solo (2026-12-02): T-159 (cierres solos) y T-163 (ícono de más) evaluadas; T-160 a T-162 con tamaño, ninguno `sola`. D-220 (cómo empiezan los proyectos nuevos) probado en Q-353. R-135 y R-136 cerrados: el avance solo apagado muestra solo su interruptor y el ajuste del botón se llama «Mostrar el botón de apagar la PC». R-137 cerrado: la pestaña Frentes lleva el robot cuando el avance solo tiene algo para tomar en el proyecto.
**En paralelo (D-224 a D-229):** PA-I1 hecha: el avance solo toma hasta 2 pasos a la vez (de 1 a 4, en Ajustes), cada uno en un proyecto distinto, también mientras usás Iridium y nunca en el proyecto que tenés abierto; 4 sesiones quietas ocupan unos 800 MB. PA-I2 construida: la tarjeta de Inicio dice «▶ Avanzando sola · <el paso>», su menú tiene Frenar el avance y el aviso al volver ya no cuenta lo que pasó con vos delante; espera Q-354 (tu prueba de una tarde). **Parte 2, PA-I3 construida (D-233):** cada frente dice qué toca (`**Toca:**`, con su control y su novedad) y Frentes muestra debajo del nombre con cuáles puede ir a la vez y con cuáles no; entra en Q-354.

## Preguntas abiertas
- **Q-354 — Probá una tarde con el avance solo prendido mientras trabajás**
  Tipo: prueba · Frente: En paralelo
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), el avance solo prendido y algún paso marcado para seguir solo en otros proyectos. Trabajá en un proyecto como siempre. Detalle: `modulos/paralelo/ux.md` › PA-3 y PA-4.
  - [ ] En Inicio, la tarjeta de un proyecto que avanza solo dice «▶ Avanzando sola · <el paso>» (entero al pasar el mouse), y la cabecera, «N avanzando solas»
  - [ ] Una conversación que abriste vos sigue diciendo «Trabajando»
  - [ ] Nunca toma un paso del proyecto que tenés abierto
  - [ ] El menú de esa tarjeta tiene Frenar el avance, y lo detiene
  - [ ] Si estuviste delante todo el tiempo, al volver no aparece «Mientras no estabas»; si te fuiste un rato, aparece con lo que hizo
  - [ ] En un proyecto con algo para avanzar solo, la pestaña Frentes de la izquierda tiene el robotito abajo a la derecha (R-137)
  - [ ] En Frentes de Iridium, debajo del nombre de En paralelo dice con cuáles puede ir a la vez y con cuáles no («los dos tocan …», la lista entera al pasar el mouse) (PA-I3)
- **Q-355 — Mirá la biblioteca en Iridium y pedí una maqueta en un proyecto**
  Tipo: prueba · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/plantillas/estado.md` › PL-I3.
  - [ ] En Ajustes › Capacidades › Complementos, Iridium dice «2 skills» (antes, 1)
  - [ ] En el chat de un proyecto con maquetas, al pedir una pantalla nueva, la IA lee la biblioteca (se ve en sus pasos) antes de escribirla

- **Q-356 — Probá el aviso a la IA y Aprobar provisionalmente**
  Tipo: prueba · Frente: Orden
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/orden/estado.md` › OR-I6 y OR-I7.
  - [ ] En un proyecto con una respuesta tuya sin procesar, al tocar Continuar la IA la procesa sin que se lo pidas
  - [ ] Si respondés una pregunta mientras la IA trabaja, al terminar aparece la línea «Iridium le avisó que llegó Q-n mientras trabajaba» y la IA la procesa
  - [ ] Una prueba tiene el botón Aprobar provisionalmente; al tocarlo dice «Aprobada provisionalmente, sin procesar»
  - [ ] Cuando la IA la procesa, la prueba pasa al final, plegada en «Para probar con el uso», y no cuenta en la Bandeja
  - [ ] Contestada de verdad desde ahí, la IA la procesa y desaparece
- **Q-357 — ¿Dónde va la biblioteca en Iridium?**
  Tipo: decisión · Frente: Biblioteca
  Contexto: `modulos/plantillas/ux-biblioteca.md` › Dónde va. Las maquetas, en Diseño › «Biblioteca (propuesta)»: la lista por áreas con buscador, una entrada abierta y un catálogo de muestra. Comentá con F8 lo que cambiarías de ellas.
  Opciones: A) En Skills, debajo de Framework (recomendada: es de toda la PC como las skills, y el chat de Skills sirve para preguntar sobre una entrada) · B) Un ícono propio en la barra de la izquierda · C) Dentro de Diseño de cada proyecto

- **Q-358 — ¿Cómo llega Iridium al celular?**
  Tipo: decisión · Frente: Android
  Contexto: `modulos/android/propuesta.md`. En todas, la IA sigue trabajando en la PC y el celular es una ventana a ella: ve tus proyectos, la Bandeja, las ideas y el chat, y manda lo tuyo. Con la PC apagada, el celular no tiene a quién hablarle.
  Opciones: A) Primero en el navegador del celular por tu red privada (Tailscale), después como APK (recomendada: reusa casi toda la pantalla de hoy y anda en semanas) · B) Directo una app Android propia (la mejor integración, pero otra app entera que mantener y más larga) · C) Iridium entero en el celular, sin la PC (no depende de la PC, pero pierde Claude Code y la API se paga aparte) · D) Por ahora alcanza con Remote Control de Claude (gratis y ya existe, pero solo el chat)

## Próximo paso
Procesar Q-354 (cerrar PA-I2 y PA-I3 y medir la calidad de las partes 1 y 2 de En paralelo), Q-355 (cerrar PL-I3), Q-356 (cerrar OR-I6 y OR-I7) Q-357 (dónde va la biblioteca; planear PL-I4) y Q-358 (cerrar la propuesta de Android y escribir su definición) cuando lleguen. Si no llegó ninguna, tomar de la ruta de un frente en curso algo que no dependa de ellas (las ideas nuevas de `trabajo.md` las evalúa la revisión del avance solo).
**Leer antes:** el Próximo paso del `estado.md` del frente de cada respuesta que llegó (`modulos/paralelo/`, `modulos/plantillas/`, `modulos/orden/`, `modulos/android/`).

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
