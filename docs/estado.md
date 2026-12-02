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
| En paralelo (`modulos/paralelo/estado.md`) | sección | 7. Construcción de la parte 1 (PA-I1 hecha; sigue PA-I2) | en curso |

## En qué estamos ahora
**2026-12-02, Tipos de proyecto, cerrado** (1.7.0): TP-I2 probada (Q-344) y la calidad medida (dos arreglos: el lector de pantalla en Nuevo proyecto y el aviso del control con «Herramienta» en mayúscula). La variante del juego queda como T-154.
**Biblioteca (D-216, D-228):** definición aprobada en Q-350: una skill propia (una carpeta dentro de Iridium con su índice); verla desde Iridium con las maquetas vivas pasa a Should. Sigue armarla (PL-I3).
**Compartir:** la versión nueva entró a mano y anda (Q-336); las próximas traen el reintento de la ventanita y los registros.
**Git se sincroniza solo (T-153, D-222):** hecho y probado con repositorios de verdad; cada commit sube solo, lo de la otra PC baja solo y se junta lo que no choca, con Ajustes › Git nueva. Espera tu prueba (Q-345).
**Revisión, R-114 a R-133:** probada en Q-351, todo anduvo; la pestaña nueva ahora entra con un movimiento (lo pediste ahí). Tres anotados: T-160 (changelog), T-161 (aprobar mostrando lo que se aprueba) y T-162 (Continuar lento). R-134 (el ritmo de la semana) cerrado. Revisión del avance solo (2026-12-02): T-159 (cierres solos) y T-163 (ícono de más) evaluadas; T-160 a T-162 con tamaño, ninguno `sola`. El avance solo hizo además D-220 (cómo empiezan los proyectos nuevos, en Capacidades): se prueba en Q-353.
**En paralelo (D-224 a D-229):** PA-I1 hecha: el avance solo toma hasta 2 pasos a la vez (de 1 a 4, en Ajustes), cada uno en un proyecto distinto, también mientras usás Iridium y nunca en el proyecto que tenés abierto; 4 sesiones quietas ocupan unos 800 MB. Sigue PA-I2: lo que se ve en Inicio, Frenar y el aviso al volver.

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
- **Q-353 — Probá cómo empiezan los proyectos nuevos con el avance solo**
  Tipo: prueba · Frente: Frentes
  Contexto: D-220. Abrí la versión nueva (`scripts.md` › Armar la última versión). Fijate:
  - [ ] En Ajustes › Capacidades › Avance solo, debajo del interruptor, está «Los proyectos nuevos empiezan: prendidos / apagados», con «prendidos» elegido
  - [ ] Con «apagados», un proyecto creado con Nuevo proyecto aparece apagado en Ajustes › Este proyecto
  - [ ] Los proyectos que ya tenías siguen como estaban
- **Q-352 — ¿Cómo funciona «Aprobar por ahora» en las pruebas?**
  Tipo: decisión · Frente: Orden
  Contexto: T-164 (aprobar una prueba por ahora). En todas, la IA sigue como si anduviera todo (cierra la iteración o el frente) y la prueba queda plegada al final de la Bandeja, en «Para probar con el uso», sin contar ni frenar; cuando la probás, la contestás como siempre y lo que falle vuelve como trabajo del frente. Cambia cómo se anota: A) El botón manda una respuesta marcada «por ahora»; la IA la procesa, cierra lo que esperaba y deja la prueba abierta con la palabra `provisional` (la IA se entera enseguida, también el avance solo) · B) El botón solo le suma `provisional` a la prueba, sin respuesta; la IA lo ve recién cuando vuelve a ese proyecto (más simple, pero la iteración sigue esperando hasta entonces) · C) La prueba se cierra y pasa a un trabajo «Probar con el uso» en Ideas (sale de la Bandeja y se mezcla con las ideas)
  Opciones: A) Respuesta «por ahora» y la prueba sigue abierta como provisional (recomendada: la IA sigue enseguida y la prueba no se pierde) · B) Solo la palabra provisional en la prueba · C) Cerrarla y anotarla como trabajo

## Próximo paso
Construir PA-I2 de En paralelo (la tarjeta «▶ Avanzando sola», Frenar el avance y el aviso al volver). Después, o en otro chat, armar la biblioteca (PL-I3). Con Q-345, cerrar T-153. Con Q-352 (aprobar una prueba por ahora), sumar T-164 a la ruta de Orden.
**Leer antes:** `modulos/paralelo/estado.md` › Próximo paso (o `modulos/plantillas/estado.md` › Próximo paso para la biblioteca).

## Hitos con huecos aceptados
- Hito 9: sin versión etiquetada ni `CHANGELOG.md`, por ahora (D-077).
