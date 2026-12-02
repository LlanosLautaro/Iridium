# Estado del módulo: Android

**Tipo:** producto hermano (Iridium en el celular, con el puente PC–celular)
**Última actualización:** 2026-12-02
**Nivel de protección:** hereda P2 (abrir la PC a la red se mide en la definición)
**Toca:** `src/main/puente/` · `movil/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-358 B: una app Android propia, D-237) | `propuesta.md` |
| 2. Definición | en curso (escrita, espera Q-359) | `definicion.md` |
| 3. Investigación | pendiente | `investigacion.md` y `../../research/` |
| 4. UX | pendiente | `ux.md` |
| 5. Diseño técnico | pendiente | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | pendiente | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**Abierto el 2026-12-02 (D-234)** con T-9, T-8, T-13 y T-14. **Propuesta decidida (Q-358, D-237):** una app Android propia que le habla a la Iridium de tu PC por la red privada; la IA sigue en la PC. **Definición escrita** (`definicion.md`): lo primero es emparejar, Inicio, la Bandeja, anotar ideas con foto y los avisos; el chat del proyecto, Compartir y el APK, después. Espera Q-359. Lo que toca es provisional: se fija en el diseño técnico.

## Ruta
- [x] Elegir cómo llega Iridium al celular: una app Android propia (Q-358, D-237)
- [x] Escribir qué se ve y qué se puede hacer desde el celular (`definicion.md`)
- [ ] Aprobar la definición y qué entra primero (Q-359)
- [ ] Investigar lo que ya existe y lo que frena: Remote Control y Dispatch de Claude, Tailscale fuera de casa, los avisos y la verificación de Android de 2027 (T-13, mediano, sola)
- [ ] Las maquetas en pantalla chica: emparejar, Inicio, la Bandeja e Ideas (grande)
- [ ] El diseño técnico: con qué se escribe la app y cómo la PC ofrece Iridium a tu red privada, con emparejamiento (mediano)
- [ ] Emparejar y ver tus proyectos desde el celular (grande)
- [ ] Responder preguntas, aprobar pruebas y anotar ideas con foto desde el celular (grande)
- [ ] Avisos al celular: una pregunta que frena, un paso terminado, un APK listo (T-14, mediano)
- [ ] Seguir el chat de un proyecto y mandarle algo desde el celular (grande)
- [ ] La app se actualiza sola y Compartir con Iridium (T-9, grande)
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
Con Q-359, cerrar la definición (y sumar los términos al glosario de `02-definicion.md`); mientras tanto, la investigación (T-13, puede ir sola): la verificación de Android de 2027, Tailscale fuera de casa, los avisos y lo que ya hacen Remote Control y Dispatch.
**Leer antes:** `definicion.md` › Preguntas abiertas para investigar; `../../01-exploracion.md` › Área: Puente PC–celular.
