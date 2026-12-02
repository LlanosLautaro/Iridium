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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); hecha la fuente única del design system (T-146, PL-I2); sigue definir la biblioteca (T-149) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 1. Propuesta (una IA por frente, D-224; espera Q-347) | en curso |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca, sin skills de afuera (D-219):** hecho T-146 (avance solo). Sigue definir la biblioteca (T-149).
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git se sincroniza solo (T-153, D-222):** hecho y probado con repositorios de verdad; cada commit sube solo, lo de la otra PC baja solo y se junta lo que no choca, con Ajustes › Git nueva. Espera tu prueba (Q-345).
**En paralelo, frente nuevo (D-224):** una IA independiente por frente, no subagentes; el avance solo trabajará aunque haya otra IA trabajando. La propuesta espera Q-347.

## Preguntas abiertas
- **Q-347 — ¿Aprobás la propuesta del frente En paralelo?**
  Tipo: decisión · frena · Frente: En paralelo
  Contexto: `modulos/paralelo/propuesta.md`. Lo que pediste en Q-346 (D-224): una IA independiente por frente, no subagentes. Tres partes: 1) el avance solo trabaja aunque haya otra IA trabajando, en otro proyecto; 2) cada frente dice qué toca y la IA marca cuáles pueden ir a la vez; 3) dos frentes del mismo proyecto a la vez, cada uno con su IA y su copia del proyecto. El riesgo de la 3: dos IA escribiendo `estado.md` y numerando lo mismo; se resuelve en la definición.
  Opciones: A) Aprobada, en ese orden (recomendada: la 1 sirve sola enseguida y la 2 prepara la 3) · B) Aprobada, pero solo la 1 y la 2 por ahora; la 3 se decide después de usarlas · C) Empezar por la 2 y la 3 (un proyecto grande en dos frentes), y la 1 después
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
Procesar Q-347 (la propuesta de En paralelo) y escribir su definición; Q-345 (la prueba de Git solo) cuando llegue; mientras, T-149 (definir la Biblioteca).
**Leer antes:** `respuestas/Q-347.md` y `modulos/paralelo/estado.md` › Próximo paso; `respuestas/Q-345.md` si está; para T-149, `modulos/plantillas/estado.md` y `trabajo.md` › T-149.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
