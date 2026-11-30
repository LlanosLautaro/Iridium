# Estado del proyecto

> Este archivo es lo primero que lee la IA en cada sesión. Cabe en una pantalla: el historial va al documento del hito.

**Proyecto:** Iridium (carpeta «Centro de Desarrollo», D-033)
**Última actualización:** 2026-11-30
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
| Tipos de proyecto (`modulos/tipos/estado.md`) | plugin (el framework) | 7. Construcción (TP-I1 espera Q-341) | en curso |
| Abrir (`modulos/abrir/estado.md`) | sección | en operación (con el hito 10; T-87, la guía del framework, D-207; cerrado el 2026-11-27, 1.5.0) | hecho |
| Paridad (`modulos/paridad/estado.md`) | sección | en operación (con el hito 10; las dos partes probadas y con su calidad, la última el 2026-11-25) | hecho |
| Frentes (`modulos/frentes/estado.md`) | sección | en operación (con el hito 10; FS-I4, la revisión del avance solo, probada en Q-294; D-194 confirmado en Q-298) | hecho |
| Pulido (`modulos/pulido/estado.md`) | sección | en operación (con el hito 10; PU-I1 y PU-I2 probadas en Q-307, cerrado el 2026-11-26, 1.2.0) | hecho |

## En qué estamos ahora
**2026-11-29, Tipos de proyecto:** construida TP-I1: el tipo se elige en Nuevo proyecto, se ve y se cambia en la tarjeta (con el aviso que cita el pedido a la IA) y el hito 9 de una herramienta se llama «Ponerla en uso». Espera tu prueba (Q-341); sigue TP-I2, el framework.
**Biblioteca, sin skills de afuera (D-219):** hecho T-146 (avance solo): el framework ya no nombra impeccable ni tiene `integraciones.md`; una novedad pide a los proyectos con `DESIGN.md`, `PRODUCT.md` o `.impeccable/` pasarlos a `docs/`. Iridium ya lo hizo (las reglas, en `06-ui.md`). Sigue definir la biblioteca (T-149).
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**La imagen y el color de la IA (T-72, D-223):** hecho (2026-11-30): en Ajustes › IA se eligen la imagen y el color (libre; Claude viene en naranja Anthropic) y la conversación los muestra junto al nombre. Espera tu prueba (Q-343). La sincronización sola de Git sigue como T-153.
**Avance solo:** el interruptor general está en Ajustes › Capacidades (D-217); los proyectos nuevos empezarán como digas ahí (Q-338 A, D-220: paso chico, sola). TP-I1 y TP-I2 de Tipos también pueden ir solos.

## Preguntas abiertas
- **Q-341 — Probá el tipo de proyecto**
  Tipo: prueba · Frente: Tipos de proyecto
  Contexto: entra en tu Iridium cuando se actualice solo (o con **Actualizar**). Detalle en `modulos/tipos/estado.md` › TP-I1. Fijate:
  - [ ] **Nuevo proyecto** muestra Tipo con App, Herramienta personal y Juego, cada uno con su explicación, y App viene elegido
  - [ ] Un proyecto creado como Herramienta personal dice «idea · herramienta» en su tarjeta; una app no agrega nada
  - [ ] Clic derecho en una tarjeta: el grupo «Tipo» cambia el tipo al instante, y volver a App lo deja como estaba
  - [ ] En un proyecto que ya pasó el hito 1, al cambiar el tipo sale el aviso, y **Pedírselo a la IA** abre el proyecto con el pedido citado, sin mandarlo
  - [ ] Una carpeta simple (sin framework) no tiene el grupo «Tipo» en su menú
- **Q-343 — Probá la imagen y el color de la IA**
  Tipo: prueba
  Contexto: entra en tu Iridium cuando se actualice solo (o con **Actualizar**). Detalle en `decisiones.md` › D-223. Fijate:
  - [ ] Sin tocar nada, el nombre de la IA en la conversación sale en naranja con su inicial en un círculo naranja
  - [ ] Ajustes › IA › Imagen › **Elegir imagen…** abre Windows, y la imagen elegida aparece ahí y al lado del nombre en la conversación
  - [ ] Ajustes › IA › Color cambia el color del nombre y del borde de la imagen, y **Volver al naranja de Claude** lo deja como estaba
  - [ ] **Quitar** saca la imagen y vuelve la inicial
  - [ ] Al cerrar y abrir Iridium, la imagen y el color siguen

## Próximo paso
TP-I2 de Tipos de proyecto: el campo `tipo` en el framework (`SKILL.md` › La ficha), las secciones «En una herramienta personal» de las referencias 01, 02, 09 y 10, y la novedad para los proyectos. Con Q-341 respondida, cerrar TP-I1. Después, T-153 (Git se sincroniza solo, D-222).
**Leer antes:** `modulos/tipos/estado.md`, `modulos/tipos/definicion.md` › Hito por hito y `modulos/tipos/diseno-tecnico.md` › Lo que ve la IA.

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
