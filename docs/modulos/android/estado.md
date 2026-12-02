# Estado del módulo: Android

**Tipo:** producto hermano (Iridium en el celular, con el puente PC–celular)
**Última actualización:** 2026-12-02
**Nivel de protección:** hereda P2 (abrir la PC a la red se mide en la definición)
**Toca:** `src/main/puente/` · `movil/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | en curso (escrita, espera Q-358) | `propuesta.md` |
| 2. Definición | pendiente | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` y `../../research/` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-02 (D-234)** con T-9, T-8, T-13 y T-14. La propuesta está escrita: la IA sigue en la PC y el celular es una ventana a ella; recomienda empezar por Iridium en el navegador del celular, por la red privada de Tailscale, y después envolverlo como APK. Espera Q-358. Lo que toca es provisional (las carpetas nuevas del puente y de la app del celular): se fija en el diseño técnico.

## Ruta
- [ ] Elegir cómo llega Iridium al celular (Q-358)
- [ ] Investigar lo que ya existe y lo que frena: Remote Control y Dispatch de Claude, Tailscale fuera de casa y la verificación de Android de 2027 (T-13, mediano, sola)
- [ ] Definir qué se ve y qué se puede hacer desde el celular (mediano)
- [ ] Las maquetas en pantalla chica: Inicio, la Bandeja, Ideas y el chat (grande)
- [ ] El diseño técnico: la PC sirve Iridium a tu red privada, con emparejamiento (mediano)
- [ ] Ver Iridium en el celular, solo para mirar (grande)
- [ ] Responder preguntas, aprobar pruebas y anotar ideas desde el celular (grande)
- [ ] Seguir el chat de un proyecto y mandarle algo desde el celular (grande)
- [ ] Avisos al celular: una pregunta nueva, un paso terminado, un APK listo (T-14, mediano)
- [ ] Iridium como app Android que se actualiza sola (T-9, grande)
- [ ] Mandar archivos y textos entre el celular y la PC (T-8, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Las funciones de la pantalla, también por la red | — | no (en el diseño técnico) |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|

## Log de iteraciones

## Próximo paso
Con Q-358 respondida, cerrar la propuesta y escribir la definición; mientras tanto, la investigación (puede ir sola).
**Leer antes:** `propuesta.md`; `../../01-exploracion.md` › Área: Puente PC–celular.
