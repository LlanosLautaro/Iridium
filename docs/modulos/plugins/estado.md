# Estado del módulo: Plugins

**Tipo:** sección (el sistema de plugins de cada proyecto)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2 (código de terceros lo subiría: se ve en la propuesta)
**Toca:** `src/main/plugins/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-373 A, D-249) | `propuesta.md` |
| 2. Definición | en curso (escrita; espera Q-383) | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Definición escrita (2026-12-03, `definicion.md`), espera Q-383:** un plugin es una carpeta del proyecto (en git) con su ficha; su panel es una sección más en la barra del proyecto, sus botones corren en la consola de adentro y sus avisos son los de Iridium. Se prende y se apaga en Ajustes del proyecto › Plugins; corre aparte, sin ver otros proyectos ni los datos de Iridium; si falla dice qué pasó con **Pedir arreglo** (D-196) y, tres veces seguidas, se apaga solo. El contrato va con versión desde el primero. En Q-383 elegís si un plugin nuevo se prende solo o espera tu «Prender».
**Propuesta elegida (Q-373 A, D-249, 2026-12-03):** plugins propios de Iridium que muestran, hacen y avisan (un panel o una tarjeta en el proyecto, botones, avisos), con Claude y con Codex, escritos por la IA para cada proyecto; las reglas y vigilar a la IA, más adelante. Sigue la definición.
**Abierto el 2026-12-02 (D-234)** con T-95: plugins por proyecto, parecidos a los mods de Claude Desktop. La propuesta está escrita (2026-12-03, `propuesta.md`): lo que hacen los mods de Claude, cinco cosas que podría hacer un plugin (mostrar, hacer, avisar, darle contexto a la IA, vigilarla) con ejemplos por tipo de proyecto, y la recomendación de empezar por plugins propios de Iridium que muestran, hacen y avisan. Espera tu elección en Q-373.

## Ruta
- [x] Escribir la propuesta: qué hacen los mods de Claude Desktop y qué podría hacer un plugin en un proyecto, con ejemplos (T-95, mediano, sola)
- [x] Elegir qué puede hacer un plugin y dónde se ve (T-95, Q-373 A, D-249)
- [x] Definir el sistema: cargar, apagar y qué pasa si un plugin falla (T-95, `definicion.md`)
- [ ] Aprobar la definición y si un plugin nuevo se prende solo (T-95, Q-383)
- [ ] Investigar cómo se aíslan y cómo dibujan (T-95, mediano, sola)
- [ ] La UX y el diseño técnico del sistema (T-95, mediano, sola)
- [ ] Construir el sistema y un primer plugin de ejemplo (T-95, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Puntos de extensión: el sistema de plugins | — | no (en el diseño técnico) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones

## Próximo paso
Con Q-383 respondida: registrar la decisión (aprobar la definición, el glosario con sus términos) y seguir con la investigación (`investigacion.md`): cómo se aísla un plugin y cómo dibuja (las preguntas abiertas de la definición).
**Leer antes:** `definicion.md` y la respuesta de Q-383.
