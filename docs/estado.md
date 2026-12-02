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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); escrita la definición de la biblioteca (T-149; espera Q-350) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 4. UX hecha para la parte 1 (D-226, D-227); sigue el diseño técnico | en curso |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca (D-216, D-219):** escrita su definición (T-149). Tu duda de Q-349 (cómo se verían en Iridium el CSS y las maquetas si viven en una skill) está aclarada en la definición: una skill es una carpeta dentro de Iridium con un índice, e Iridium la muestra. Espera Q-350.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git se sincroniza solo (T-153, D-222):** hecho y probado con repositorios de verdad; cada commit sube solo, lo de la otra PC baja solo y se junta lo que no choca, con Ajustes › Git nueva. Espera tu prueba (Q-345).
**En paralelo (D-224 a D-227):** definición aprobada (Q-348): el avance solo trabaja también mientras usás Iridium, hasta 2 pasos a la vez en proyectos distintos, nunca en el que usás. Escrita la UX de la parte 1 (`modulos/paralelo/ux.md`): los dos ajustes, «Avanzando sola» en la tarjeta de Inicio con Frenar, y el aviso con todos los pasos. Sigue el diseño técnico.

## Preguntas abiertas
- **Q-350 — ¿Aprobás la definición de la Biblioteca, ahora que está claro qué es una skill?**
  Tipo: decisión · frena · Frente: Biblioteca
  Contexto: `modulos/plantillas/definicion-biblioteca.md` › Qué es una skill. Una skill es una carpeta común dentro de Iridium con un índice que Claude lee; lo que planteaste en Q-349 (una carpeta en Iridium y una skill que da la ruta) es eso mismo en un solo lugar. Su CSS y sus maquetas son archivos que Iridium lee: hoy ya se ven en Skills con el visor de Archivos, y con «Ver la biblioteca desde Iridium» se abrirían vivas para elegir un estilo. La duda que queda es cuándo hacer esa vista.
  Opciones: A) Aprobada como skill propia, y «Ver la biblioteca desde Iridium» (buscar y abrir las maquetas vivas) pasa a Should, después de mudar lo que hay (recomendada: es lo que te hace falta para elegir estilos con T-143) · B) Aprobada como skill propia, y esa vista queda para más adelante (Could) · C) La carpeta aparte en Iridium y una skill chica que solo da la ruta (dos lugares; Iridium pasa la ruta a cada sesión)
- **Q-345 — Probá que Git se sincroniza solo**
  Tipo: prueba
  Contexto: T-153 (Git se sincroniza solo, D-222). Abrí la versión nueva (`scripts.md` › Armar la última versión) y usá dos PC o un proyecto en GitHub. Fijate:
  - [ ] En Ajustes › Git están tus proyectos de GitHub, cada uno con un interruptor prendido y cómo salió la última vez («Subió 1 commit hace…», «Trajo…», «Revisado…»)
  - [ ] Después de que la IA hace un commit y termina su turno, en unos segundos el commit está en GitHub sin tocar Sincronizar
  - [ ] Un commit hecho en la otra PC aparece en esta solo (al entrar al proyecto o en unos cinco minutos), aunque esta también tenga commits propios
  - [ ] Los cambios sin commit no se suben
  - [ ] Si apagás el interruptor de un proyecto, sus commits ya no suben solos (Sincronizar los sube)
  - [ ] Se entiende qué hace la sección y qué pasa si las dos PC cambian lo mismo

## Próximo paso
Escribir el diseño técnico de la parte 1 de En paralelo (no espera nada tuyo). Con Q-350, armar la biblioteca (PL-I3); con Q-345, cerrar T-153.
**Leer antes:** `modulos/paralelo/estado.md` › Próximo paso (y, si llegó, `respuestas/Q-350.md` con `modulos/plantillas/estado.md` › Próximo paso).

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
