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
| Biblioteca (`modulos/plantillas/estado.md`) | plugin (el framework) | reabierto como Biblioteca (D-216); escrita la definición de la biblioteca (T-149; espera Q-349) | en curso |
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | en operación (con el hito 10; TP-I1 y TP-I2 probadas en Q-341 y Q-344, calidad el 2026-12-02; cerrado, 1.7.0) | hecho |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |
| En paralelo (`modulos/paralelo/estado.md`) | sección | 2. Definición (propuesta aprobada, D-225; espera Q-348) | en curso |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca (D-216, D-219):** escrita su definición (T-149): una skill propia con su índice, una entrada por tema con su fuente y para qué tipos vale; las recetas y el repaso de las maquetas, adentro. Espera Q-349.
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git se sincroniza solo (T-153, D-222):** hecho y probado con repositorios de verdad; cada commit sube solo, lo de la otra PC baja solo y se junta lo que no choca, con Ajustes › Git nueva. Espera tu prueba (Q-345).
**En paralelo (D-224, D-225):** propuesta aprobada en tres partes y en orden. Escrita la definición: el avance solo toma varios pasos a la vez en proyectos distintos, nunca en el que usás, con una reserva de uso por paso. Espera Q-348.

## Preguntas abiertas
- **Q-348 — ¿Aprobás la definición de En paralelo?**
  Tipo: decisión · frena · Frente: En paralelo
  Contexto: `modulos/paralelo/definicion.md` › Parte 1. El avance solo toma varios pasos a la vez en proyectos distintos (de entrada, 2; de 1 a 4 en Ajustes), nunca en el proyecto que estás usando, y cada paso en marcha reserva su parte del período para no dejarte sin uso. La duda es si trabaja también mientras usás Iridium.
  Opciones: A) Aprobada: trabaja también mientras usás Iridium, con «Solo cuando no uso Iridium» apagado de entrada (recomendada: es lo que pediste en Q-346 y donde más uso se pierde hoy) · B) Aprobada, pero de entrada solo cuando no usás Iridium (el interruptor prendido; lo apagás cuando quieras) · C) Cambiar algo de la definición (decí qué)
- **Q-349 — ¿Aprobás la definición de la Biblioteca?**
  Tipo: decisión · frena · Frente: Biblioteca
  Contexto: `modulos/plantillas/definicion-biblioteca.md`. Una enciclopedia propia para la IA (recetas, guías, catálogos y dónde buscar), leída por partes desde un índice; cada entrada dice para qué tipos vale, de dónde sale y cuándo se revisó. La duda es dónde vive.
  Opciones: A) Aprobada, como una skill propia en el mismo complemento de Iridium (recomendada: crece sin pesar en cada chat y sirve también fuera de un proyecto) · B) Aprobada, pero como una carpeta dentro del framework (más simple; el framework se agranda y solo la ven los proyectos con framework) · C) Cambiar algo de la definición (decí qué)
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
Esperan tus respuestas: Q-348 (En paralelo), Q-349 (Biblioteca) y la prueba Q-345. Con cada una, seguir su frente: la UX de la parte 1 de En paralelo, o armar la biblioteca (PL-I3).
**Leer antes:** las `respuestas/` que hayan llegado, y el `estado.md` › Próximo paso de su frente (`modulos/paralelo/` o `modulos/plantillas/`).

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
