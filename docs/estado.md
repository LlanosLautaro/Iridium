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
| Orden (`modulos/orden/estado.md`) | sección | en operación (con el hito 10; OR-I5, las novedades del framework, probada en Q-312; cerrado el 2026-11-26, 1.3.0) | hecho |
| Mapa (`modulos/mapa/estado.md`) | sección | en operación (con el hito 10; los frentes archivados, R-91, probados en Q-215) | hecho |
| Arranque (`modulos/arranque/estado.md`) | sección | en operación (con el hito 10; probada en Q-227, calidad el 2026-11-21) | hecho |
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); PL-I3 construida (la skill, D-231), espera Q-355 | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 7. Construcción de la parte 1 (PA-I1 hecha; PA-I2 construida, espera Q-354) | en curso |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca (D-228, D-231):** PL-I3 construida: la skill `biblioteca` con su índice, las dos recetas, el repaso de las maquetas y dónde buscar, con su control. Probada con Haiku: al pedirle una maqueta la cargó solo y leyó solo el repaso. Espera Q-355; después, verla desde Iridium.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git se sincroniza solo (T-153, D-222):** hecho y probado por vos (Q-345). **Aprobar provisionalmente (T-164, D-230):** decidido en Q-352, entra a la ruta de Orden (mediano, sola).
**Revisión, R-114 a R-133:** probada en Q-351, todo anduvo; la pestaña nueva ahora entra con un movimiento (lo pediste ahí). Tres anotados: T-160 (changelog), T-161 (aprobar mostrando lo que se aprueba) y T-162 (Continuar lento). R-134 (el ritmo de la semana) cerrado. Revisión del avance solo (2026-12-02): T-159 (cierres solos) y T-163 (ícono de más) evaluadas; T-160 a T-162 con tamaño, ninguno `sola`. D-220 (cómo empiezan los proyectos nuevos) probado en Q-353. R-135 y R-136 cerrados: el avance solo apagado muestra solo su interruptor y el ajuste del botón se llama «Mostrar el botón de apagar la PC».
**En paralelo (D-224 a D-229):** PA-I1 hecha: el avance solo toma hasta 2 pasos a la vez (de 1 a 4, en Ajustes), cada uno en un proyecto distinto, también mientras usás Iridium y nunca en el proyecto que tenés abierto; 4 sesiones quietas ocupan unos 800 MB. PA-I2 construida: la tarjeta de Inicio dice «▶ Avanzando sola · <el paso>», su menú tiene Frenar el avance y el aviso al volver ya no cuenta lo que pasó con vos delante; espera Q-354 (tu prueba de una tarde).

## Preguntas abiertas
- **Q-354 — Probá una tarde con el avance solo prendido mientras trabajás**
  Tipo: prueba · Frente: En paralelo
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión), el avance solo prendido y algún paso marcado para seguir solo en otros proyectos. Trabajá en un proyecto como siempre. Detalle: `modulos/paralelo/ux.md` › PA-3 y PA-4.
  - [ ] En Inicio, la tarjeta de un proyecto que avanza solo dice «▶ Avanzando sola · <el paso>» (entero al pasar el mouse), y la cabecera, «N avanzando solas»
  - [ ] Una conversación que abriste vos sigue diciendo «Trabajando»
  - [ ] Nunca toma un paso del proyecto que tenés abierto
  - [ ] El menú de esa tarjeta tiene Frenar el avance, y lo detiene
  - [ ] Si estuviste delante todo el tiempo, al volver no aparece «Mientras no estabas»; si te fuiste un rato, aparece con lo que hizo
- **Q-355 — Mirá la biblioteca en Iridium y pedí una maqueta en un proyecto**
  Tipo: prueba · Frente: Biblioteca
  Contexto: con la versión nueva (`scripts.md` › Armar la última versión). Detalle: `modulos/plantillas/estado.md` › PL-I3.
  - [ ] En Ajustes › Capacidades › Complementos, Iridium dice «2 skills» (antes, 1)
  - [ ] En el chat de un proyecto con maquetas, al pedir una pantalla nueva, la IA lee la biblioteca (se ve en sus pasos) antes de escribirla

## Próximo paso
Procesar Q-354 (cerrar PA-I2 y medir la calidad de la parte 1 de En paralelo) y Q-355 (cerrar PL-I3) cuando lleguen; mientras tanto, definir cómo se ve la biblioteca desde Iridium (D-228, Should).
**Leer antes:** `modulos/paralelo/estado.md` › Próximo paso si llegó Q-354; `modulos/plantillas/estado.md` › Próximo paso.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
