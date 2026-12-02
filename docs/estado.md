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
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | 7. Construcción (TP-I1 probada; TP-I2 espera Q-344) | en curso |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto:** TP-I1 probada (Q-341). Hecha TP-I2: el framework dice cómo recorre los hitos 1, 2, 9 y 10 una herramienta personal (su 9 es «Ponerla en uso»), y la novedad «Cada proyecto dice su tipo» les pide a tus proyectos declararlo. Espera tu prueba (Q-344).
**Biblioteca, sin skills de afuera (D-219):** hecho T-146 (avance solo). Sigue definir la biblioteca (T-149).
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**La imagen y el color de la IA (T-72, D-223):** probados (Q-343). La sincronización sola de Git sigue como T-153.
**Avance solo:** el interruptor general está en Ajustes › Capacidades (D-217); la calidad de Tipos puede ir sola.

## Preguntas abiertas
- **Q-344 — Probá que tus proyectos declaren su tipo**
  Tipo: prueba · Frente: Tipos de proyecto
  Contexto: entra en tu Iridium cuando se actualice solo (o con **Actualizar**). Detalle en `modulos/tipos/estado.md` › TP-I2. Fijate:
  - [ ] Las tarjetas de tus proyectos con framework dicen «1 novedad del framework» (o una más que antes), y Skills › Framework la muestra como «Cada proyecto dice su tipo»
  - [ ] En una herramienta tuya, **Ponerse al día** deja citado el pedido, y al mandarlo la IA deja una pregunta «¿Qué tipo de proyecto es …?» con Herramienta personal recomendada
  - [ ] Al responder Herramienta personal, su tarjeta dice «· herramienta» y, si ya había pasado el hito 9, en su tabla de hitos se llama «Ponerla en uso»
  - [ ] En un proyecto que usan otras personas, la IA se pone al día sin preguntarte el tipo

## Próximo paso
Calidad de Tipos de proyecto (paso 8): los casos raros del tipo, el teclado y el lector de pantalla en Nuevo proyecto y en el grupo «Tipo» del menú. Con Q-344 respondida, cerrar TP-I2. Después, T-153 (Git se sincroniza solo, D-222).
**Leer antes:** `modulos/tipos/estado.md` y `modulos/tipos/diseno-tecnico.md` › Riesgos y › Pruebas.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
