# Estado del módulo: Android

**Tipo:** producto hermano (Iridium en el celular, con el puente PC–celular)
**Última actualización:** 2026-12-06
**Nivel de protección:** hereda P2 (abrir la PC a la red se mide en la definición)
**Toca:** `src/main/puente/` · `src/main/core/celular.ts` · `src/main/app/celular.ts` · `src/main/infra/celular.ts` · `src/main/infra/tailscale.ts` · `src/compartido/celular.ts` · `src/renderer/marco/ajustes/Celular.tsx` · `tests/an1-celular.test.ts` · `tests/e2e/an1-celular.spec.ts` · `movil/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-358 B: una app Android propia, D-237) | `propuesta.md` |
| 2. Definición | hecho (Q-359 A, D-238) | `definicion.md` |
| 3. Investigación | hecho (T-13, 2026-12-03) | `investigacion.md` |
| 4. UX | hecho (las maquetas aprobadas en Q-371; sin la hora arriba, R-142) | `ux.md` |
| 5. Diseño técnico | hecho (D-255; la app con Capacitor, Q-382 A, D-260) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | en curso (AN-I1: la parte de la PC hecha; la app espera Q-413) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**La parte de la PC, hecha (2026-12-06, avance solo, D-292):** Ajustes › Celular dice si falta Tailscale; con él, **Emparejar un celular** abre el servidor solo en la PC, lo publica en tu red y muestra el QR y el código por cinco minutos, con el nombre de la PC debajo. Un celular se empareja con el código y recibe su clave (la PC guarda solo su huella); ya puede pedir `yo`, la grilla y los eventos en vivo. **Quitar** le corta el acceso al instante. Probado con pedidos reales y con la app abierta; lo mirás en Q-427. Sigue la app del celular, que espera Q-413.
**La app, con Capacitor (Q-382 A, D-260, 2026-12-03):** las pantallas del celular usan las mismas piezas de Iridium. Sigue AN-I1.
**Diseño técnico hecho (2026-12-03, D-255, `diseno-tecnico.md`):** la PC abre un servidor solo para ella misma que Tailscale publica solo en tu red; el celular le habla con una clave que recibe al emparejar (Quitar la borra al instante) y todo pasa por los mismos casos de uso de la pantalla. Los avisos, con ntfy dentro de Iridium y la app ntfy del celular (UnifiedPush). La app, con Capacitor (recomendado): se elige en Q-382, que también avisa que escribir el código a mano la primera vez pide el nombre de la PC. Tres iteraciones: AN-I1 a AN-I3.
**Maquetas aprobadas (Q-371, 2026-12-03):** las cinco casillas bien. Por la Revisión (R-142) se sacó la hora de arriba de cada celular: el teléfono ya la muestra. Sigue el diseño técnico.
**Abierto el 2026-12-02 (D-234)** con T-9, T-8, T-13 y T-14. **Propuesta decidida (Q-358, D-237):** una app Android propia que le habla a la Iridium de tu PC por la red privada; la IA sigue en la PC. **Definición escrita** (`definicion.md`): lo primero es emparejar, Inicio, la Bandeja, anotar ideas con foto y los avisos; el chat del proyecto, Compartir y el APK, después. **Aprobada en Q-359 (D-238)**; los términos ya están en el glosario. Lo que toca es provisional: se fija en el diseño técnico. **Investigación hecha (2026-12-03, `investigacion.md`):** en Argentina la verificación de Android todavía no rige; el APK se instala como siempre y conviene registrarlo gratis (cuenta limitada, sin documento) antes de 2027 para que se pueda actualizar solo. Remote Control no cubre la Bandeja ni las ideas, y Dispatch se está retirando: la app propia sigue haciendo falta. Tailscale publica Iridium solo en tu red con `tailscale serve`; los avisos, recomendado un servidor propio en la PC con UnifiedPush; la app, recomendada con Capacitor (reusa las piezas). En la PC faltan Tailscale, Java y el SDK de Android: pasos tuyos antes de emparejar. **UX hecha (2026-12-03, `ux.md`):** seis maquetas en Diseño › Celular (propuesta): emparejar (en el celular y en Ajustes › Celular de la PC), Proyectos, la Bandeja (una decisión y una prueba, cada una en su pantalla) e Ideas (anotar con foto), cada una con el estado sin la PC; tres pestañas abajo (Proyectos, Bandeja, Ideas) y las medidas del dedo con los mismos tokens. Espera Q-371.

## Ruta
- [x] Elegir cómo llega Iridium al celular: una app Android propia (Q-358, D-237)
- [x] Escribir qué se ve y qué se puede hacer desde el celular (`definicion.md`)
- [x] Aprobar la definición y qué entra primero (Q-359, D-238)
- [x] Investigar lo que ya existe y lo que frena: Remote Control y Dispatch de Claude, Tailscale fuera de casa, los avisos y la verificación de Android de 2027 (T-13, `investigacion.md`)
- [x] Las maquetas en pantalla chica: emparejar, Inicio, la Bandeja e Ideas (`ux.md`, Diseño › Celular)
- [x] El diseño técnico: con qué se escribe la app y cómo la PC ofrece Iridium a tu red privada, con emparejamiento (`diseno-tecnico.md`, D-255)
- [x] La parte de la PC: el servidor solo para tu red y Ajustes › Celular, con sus pruebas (AN-I1, Q-427)
- [ ] Emparejar y ver tus proyectos desde el celular: la app con Emparejar y Proyectos, un proyecto por dentro y el primer APK (AN-I1, grande, Q-413)
- [ ] Responder preguntas, aprobar pruebas y anotar ideas con foto desde el celular (grande)
- [ ] Avisos al celular: una pregunta que frena, un paso terminado, un APK listo (T-14, mediano)
- [ ] Seguir el chat de un proyecto y mandarle algo desde el celular (grande)
- [ ] La app se actualiza sola y Compartir con Iridium (T-9, grande)
- [ ] Mandar archivos y textos entre el celular y la PC (T-8, grande)

## Cambios requeridos en documentos generales
| Documento general | Cambio | Decisión | Aplicado |
|---|---|---|---|
| `05-arquitectura.md` | Las funciones de la pantalla, también por la red: el servidor del celular, Tailscale y su seguridad | D-255 | sí |

## Iteraciones
| ID | Objetivo | Estado |
|---|---|---|
| AN-I1 | Emparejar y ver tus proyectos (el servidor, Ajustes › Celular, la app con Emparejar y Proyectos, el primer APK) | en curso (la parte de la PC hecha, Q-427; la app espera Q-413) |
| AN-I2 | La Bandeja, contestar y anotar ideas con foto, con En espera | pendiente |
| AN-I3 | Los avisos (T-14) | pendiente |

## Log de iteraciones
### AN-I1, la parte de la PC — 2026-12-06 (avance solo, D-292)
- **Hecho:** las reglas de emparejar (`core/celular.ts`: el código de 32 caracteres sin O, 0, I ni 1, cinco minutos, cinco intentos; la huella de la clave; la cuenta de Tailscale; el freno de rechazos), Tailscale (`infra/tailscale.ts`: `status --json`, `serve --bg --https=443`, nunca `funnel`), `celular.json`, el servidor (`puente/servidor.ts`: `POST /api/emparejar`, `GET /api/yo`, `/api/proyectos` y `/api/eventos`), quien lo maneja (`puente/celular.ts`), la grilla sin rutas (`app/celular.ts`, `compartido/celular.ts`) y Ajustes › Celular, como las maquetas (sin Tailscale, el código con QR y cuenta atrás, el celular con Quitar y su confirmación).
- **Pruebas:** `tests/an1-celular.test.ts` (25, con pedidos reales: sin clave, quitada, sin Tailscale o con otra cuenta, código vencido, gastado o adivinado, otra página, de más, el freno) y `tests/e2e/an1-celular.spec.ts` (2, con la app abierta: sin Tailscale, y emparejar con un pedido real, ver el celular y quitarlo). El QR se leyó con otro lector. Capturas en `test-results/an1-celular-*.png`.
- **Queda para el paso siguiente:** un proyecto por dentro (`GET /proyectos/:id`: Ahora, Te esperan, Avanzó solo) y la marca de lo que avanza solo en cada fila, junto con la app que los muestra.

## Próximo paso
Cuando respondas Q-413 (Tailscale en la PC y el celular, y el permiso para Java 21 y el SDK de Android): la app del celular con Emparejar y Proyectos, un proyecto por dentro en el servidor y el primer APK. Mientras tanto, mirá Ajustes › Celular (Q-427).
**Leer antes:** `diseno-tecnico.md` › La app del celular y › Armar el APK, `ux.md` › Emparejar y Proyectos, D-260 y D-292.
