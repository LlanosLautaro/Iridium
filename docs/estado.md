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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); definición aprobada (Q-350, D-228); sigue armarla (PL-I3) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 7. Construcción de la parte 1 (PA-I1; diseño técnico en D-229) | en curso |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca (D-216, D-228):** definición aprobada en Q-350: una skill propia (una carpeta dentro de Iridium con su índice); verla desde Iridium con las maquetas vivas pasa a Should. Sigue armarla (PL-I3).
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git se sincroniza solo (T-153, D-222):** hecho y probado con repositorios de verdad; cada commit sube solo, lo de la otra PC baja solo y se junta lo que no choca, con Ajustes › Git nueva. Espera tu prueba (Q-345).
**Revisión, R-114 a R-133 (2026-12-02):** 17 cerrados (la Bandeja: opciones que no se marcaban, la pregunta que se iba al final mientras escribías, Enter envía, el texto citado en blanco y desplegado de una; Ideas: Aprobar/Rechazar que se notan e imágenes que se agrandan; consolas: ruedita, aviso de otro proyecto y su borde; el botón de inicio resaltado; la ruedita del mouse en las tarjetas; Frentes precargado; el verbo cortado del chat). Tres anotados: T-160 (changelog), T-161 (aprobar mostrando lo que se aprueba) y T-162 (Continuar lento, con registro nuevo). Espera Q-351. R-134 (el ritmo de la semana parecía desfasado) cerrado: el promedio va por los días de la semana ya empezados, con el de hoy entero («día 1 de 7»).
**En paralelo (D-224 a D-229):** definición aprobada (Q-348), UX y diseño técnico de la parte 1 escritos: el mismo motor con varios pasos en marcha, uno nuevo por minuto como mucho, las reservas y el proyecto que usás apartado. Sigue construir PA-I1.

## Preguntas abiertas
- **Q-345 — Probá que Git se sincroniza solo**
  Tipo: prueba
  Contexto: T-153 (Git se sincroniza solo, D-222). Abrí la versión nueva (`scripts.md` › Armar la última versión) y usá dos PC o un proyecto en GitHub. Fijate:
  - [ ] En Ajustes › Git están tus proyectos de GitHub, cada uno con un interruptor prendido y cómo salió la última vez («Subió 1 commit hace…», «Trajo…», «Revisado…»)
  - [ ] Después de que la IA hace un commit y termina su turno, en unos segundos el commit está en GitHub sin tocar Sincronizar
  - [ ] Un commit hecho en la otra PC aparece en esta solo (al entrar al proyecto o en unos cinco minutos), aunque esta también tenga commits propios
  - [ ] Los cambios sin commit no se suben
  - [ ] Si apagás el interruptor de un proyecto, sus commits ya no suben solos (Sincronizar los sube)
  - [ ] Se entiende qué hace la sección y qué pasa si las dos PC cambian lo mismo

- **Q-351 — Probá los arreglos de la Revisión (R-114 a R-133)**
  Tipo: prueba
  Contexto: 17 comentarios cerrados el 2026-12-02 (detalle en cada `revision/R-n.md`). Abrí la versión nueva (`scripts.md` › Armar la última versión). Fijate:
  - [ ] En una pregunta con opciones, la elegida se marca (círculo verde con un golpe y la fila resaltada), también con el mismo proyecto abierto en Frentes
  - [ ] Al escribir una nota o elegir una opción sin enviar, la pregunta se queda en su lugar (con «A medias») y no perdés el foco
  - [ ] Enter envía la respuesta y Shift+Enter baja de renglón
  - [ ] «Mostrar detalles» muestra el contexto y lo citado enteros, en el blanco del chat
  - [ ] En Ideas, Aprobar y Rechazar cambian a «Aprobada»/«Rechazada» con su color al tocarlos
  - [ ] Un clic en una imagen de una idea la abre grande
  - [ ] La pestaña de una consola que corre tiene una ruedita que gira; dentro de otro proyecto, la barra de abajo dice «1 corriendo en otro proyecto»; la consola no tapa la línea de la barra de abajo
  - [ ] El botón de inicio (arriba a la izquierda) se ve resaltado en Proyectos, Ideas y Skills
  - [ ] El clic con la ruedita del mouse en una tarjeta suma su pestaña sin salir de Proyectos
  - [ ] Frentes aparece enseguida al entrar
  - [ ] En el chat, «Ejecutó» y los demás verbos se leen enteros

## Próximo paso
Construir PA-I1 de En paralelo (el motor con varios a la vez y los dos ajustes). Después, o en otro chat, armar la biblioteca (PL-I3). Con Q-345, cerrar T-153; con Q-351, nada más que procesarla (si algo falla, reabrir su R-n).
**Leer antes:** `modulos/paralelo/estado.md` › Próximo paso (o `modulos/plantillas/estado.md` › Próximo paso para la biblioteca).

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
