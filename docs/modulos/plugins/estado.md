# Estado del módulo: Plugins

**Tipo:** sección (el sistema de plugins de cada proyecto)
**Última actualización:** 2026-12-03
**Nivel de protección:** hereda P2 (código de terceros lo subiría: se ve en la propuesta)
**Toca:** `src/main/plugins/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | en curso | `propuesta.md` |
| 2. Definición | pendiente | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-02 (D-234)** con T-95: plugins por proyecto, parecidos a los mods de Claude Desktop. La propuesta está escrita (2026-12-03, `propuesta.md`): lo que hacen los mods de Claude, cinco cosas que podría hacer un plugin (mostrar, hacer, avisar, darle contexto a la IA, vigilarla) con ejemplos por tipo de proyecto, y la recomendación de empezar por plugins propios de Iridium que muestran, hacen y avisan. Espera tu elección en Q-373.

## Ruta
- [x] Escribir la propuesta: qué hacen los mods de Claude Desktop y qué podría hacer un plugin en un proyecto, con ejemplos (T-95, mediano, sola)
- [ ] Elegir qué puede hacer un plugin y dónde se ve (T-95, chico)
- [ ] Definir el sistema: cargar, apagar y qué pasa si un plugin falla (T-95, mediano)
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
Con Q-373, registrar la decisión, cerrar el paso 1 (Propuesta) y escribir `definicion.md`: el alcance del sistema según lo elegido, y su primera versión.
**Leer antes:** la respuesta de Q-373, `propuesta.md` y `recursos/plugins/iridium/skills/iridium/referencias/modulos.md` › Plugins: el sistema y cada plugin.
