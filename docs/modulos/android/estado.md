# Estado del módulo: Android

**Tipo:** producto hermano (Iridium en el celular, con el puente PC–celular)
**Última actualización:** 2026-12-06
**Nivel de protección:** hereda P2 (abrir la PC a la red se mide en la definición; la red de la casa, D-297)
**Toca:** `src/main/puente/` · `src/main/core/celular.ts` · `src/main/app/celular.ts` · `src/main/infra/celular.ts` · `src/main/infra/red-local.ts` · `src/compartido/celular.ts` · `src/renderer/marco/ajustes/Celular.tsx` · `tests/an1-celular.test.ts` · `tests/e2e/an1-celular.spec.ts` · `tests/e2e/an1-movil.spec.ts` · `movil/`

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | hecho (Q-358 B: una app Android propia, D-237) | `propuesta.md` |
| 2. Definición | hecho (Q-359 A, D-238) | `definicion.md` |
| 3. Investigación | hecho (T-13, 2026-12-03) | `investigacion.md` |
| 4. UX | hecho (las maquetas aprobadas en Q-371; sin la hora arriba, R-142) | `ux.md` |
| 5. Diseño técnico | hecho (D-255; la app con Capacitor, Q-382 A, D-260) | `diseno-tecnico.md` |
| 6. UI (solo si hay piezas nuevas) | pendiente | — |
| 7. Construcción | en curso (AN-I1 hecha por la Wi-Fi de la casa, D-297; se prueba en Q-437) | este archivo |
| 8. Calidad | pendiente | este archivo |
| 9. Lanzamiento | pendiente | este archivo |

## En qué estamos ahora
**El ícono de Iridium (2026-12-06, avance solo, T-210):** la app lleva la brújula de Iridium y arranca en negro; el APK es la versión 0.1.1. Se ve en la prueba de Q-437.
**La primera versión, por la Wi-Fi de la casa (2026-12-06, D-297):** el usuario pidió empezar sin Tailscale, como LocalSend. La PC escucha en su red y atiende solo direcciones privadas; el QR lleva su dirección. **La app del celular existe** (`movil/`, Capacitor 9): Emparejar (escanear o escribir el código y la dirección), Proyectos (cada uno con su hito o frente y lo que te espera) y un proyecto por dentro (Ahora y Te esperan), con lo último visto y «Tu PC no responde» sin la PC. **El primer APK está armado y firmado** (`movil/apk/Iridium.apk`), con Java y el SDK dentro de `movil/.herramientas/`. Lo probás en Q-437.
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
- [x] La parte de la PC: el servidor y Ajustes › Celular, con sus pruebas (AN-I1)
- [x] La primera versión por la Wi-Fi de la casa, sin Tailscale (D-297)
- [x] Emparejar y ver tus proyectos desde el celular: la app con Emparejar y Proyectos, un proyecto por dentro y el primer APK (AN-I1)
- [ ] Probar la app en tu celular, en tu Wi-Fi (AN-I1, chico, Q-437)
  - [ ] Respaldar la firma del APK (T-211, chico, Q-437)
- [ ] Responder preguntas, aprobar pruebas y anotar ideas con foto desde el celular (AN-I2, grande, sola)
  - [x] El ícono de Iridium en la app (T-210)
- [ ] Encontrar la PC sola en la red, aunque cambie de dirección (T-209, mediano, sola)
- [ ] Cifrar lo que viaja por la Wi-Fi, con un certificado propio de la PC (T-208, mediano, sola)
- [ ] Usar el celular fuera de casa, con Tailscale (T-207, mediano, depende; cuando quieras usarlo fuera de casa: pide instalar Tailscale en la PC y el celular)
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
| AN-I1 | Emparejar y ver tus proyectos (el servidor, Ajustes › Celular, la app con Emparejar y Proyectos, el primer APK) | en curso (hecha por la Wi-Fi de la casa, D-297; espera la prueba Q-437) |
| AN-I2 | La Bandeja, contestar y anotar ideas con foto, con En espera | pendiente |
| AN-I3 | Los avisos (T-14) | pendiente |

## Log de iteraciones
### El ícono de Iridium en la app — 2026-12-06 (avance solo, T-210)
- **Hecho:** el ícono adaptable de Android con la brújula y el fondo de `.proyecto-icono.svg`, dibujados como vectores (nítidos en todo tamaño; la app pide Android 8 o más, así que no hacen falta las imágenes por densidad), con su versión de un color para los íconos temáticos de Android 13. El arranque, negro con la brújula al centro (`Theme.SplashScreen`), y el fondo de la app negro mientras carga. Se borraron los íconos y las imágenes de arranque de Capacitor. La app pasó a 0.1.1 y el APK se volvió a armar y firmar.
- **Pruebas:** dos en `tests/an1-celular.test.ts` (el ícono usa los colores de Iridium y no quedan las imágenes de Capacitor). El ícono redondo, el redondeado, el temático y el arranque, dibujados desde los archivos de Android en `test-results/an-icono-movil.png`; `aapt2` confirma que el APK los lleva.
- **Aprendido:** Gradle guardaba los recursos viejos: después de borrar los de Capacitor hubo que armar desde cero (`movil/android/app/build`).

### AN-I1, la app y la Wi-Fi de la casa — 2026-12-06 (D-297)
- **Hecho:** la PC sin Tailscale (`infra/red-local.ts`: las direcciones de la casa sin las redes virtuales; el servidor en `0.0.0.0` que rechaza toda dirección no privada; el QR con `ip:puerto`, el código y el nombre; Ajustes › Celular con «Esta PC no está en una red» y la dirección debajo del código, en español neutro). Un proyecto por dentro en el servidor (`GET /api/proyectos/:id`: el Próximo paso y las preguntas abiertas, sin las que están en pausa). La app (`movil/`: Capacitor 9, React, las mismas piezas y tokens con las medidas del dedo): Emparejar, Proyectos, un proyecto, lo último visto con su hora, la escucha en vivo y volver a Emparejar si la PC lo quitó. El APK (`movil/armar-apk.mjs`): firmado, apunta a Android 16 y declara el permiso de red local de Android 17.
- **Pruebas:** `tests/an1-celular.test.ts` (24: la red de la casa, direcciones públicas rechazadas, el QR nuevo, un proyecto por dentro), `tests/e2e/an1-celular.spec.ts` (2, con Iridium abierto) y `tests/e2e/an1-movil.spec.ts` (2: la app en Edge sin ventana, en tamaño de teléfono, contra el servidor de verdad: código equivocado, emparejar, Proyectos, un proyecto, sin la PC y quitado). Capturas en `test-results/an1-movil-*.png`. La firma del APK, verificada.
- **Aprendido:** Edge y Chrome piden permiso para que una página le hable a la red local (Local Network Access); el WebView de Android 16 no, y Android 17 lo pide como permiso de la app: por eso apunta a 16. `sdkmanager.bat` no anda con espacios en la ruta: se usa `android.exe sdk install`.
- **Queda:** la marca de lo que avanza solo en cada fila y «Avanzó solo» en un proyecto, con AN-I2.

### AN-I1, la parte de la PC — 2026-12-06 (avance solo, D-292)
- **Hecho:** las reglas de emparejar (`core/celular.ts`: el código de 32 caracteres sin O, 0, I ni 1, cinco minutos, cinco intentos; la huella de la clave; la cuenta de Tailscale; el freno de rechazos), Tailscale (`infra/tailscale.ts`: `status --json`, `serve --bg --https=443`, nunca `funnel`), `celular.json`, el servidor (`puente/servidor.ts`: `POST /api/emparejar`, `GET /api/yo`, `/api/proyectos` y `/api/eventos`), quien lo maneja (`puente/celular.ts`), la grilla sin rutas (`app/celular.ts`, `compartido/celular.ts`) y Ajustes › Celular, como las maquetas (sin Tailscale, el código con QR y cuenta atrás, el celular con Quitar y su confirmación).
- **Pruebas:** `tests/an1-celular.test.ts` (25, con pedidos reales: sin clave, quitada, sin Tailscale o con otra cuenta, código vencido, gastado o adivinado, otra página, de más, el freno) y `tests/e2e/an1-celular.spec.ts` (2, con la app abierta: sin Tailscale, y emparejar con un pedido real, ver el celular y quitarlo). El QR se leyó con otro lector. Capturas en `test-results/an1-celular-*.png`.
- **Queda para el paso siguiente:** un proyecto por dentro (`GET /proyectos/:id`: Ahora, Te esperan, Avanzó solo) y la marca de lo que avanza solo en cada fila, junto con la app que los muestra.

## Próximo paso
AN-I2: la Bandeja, contestar preguntas y aprobar pruebas, y anotar ideas con foto desde el celular, con En espera (puede ir solo); mientras tanto, probá la app en tu celular (Q-437).
**Leer antes:** `diseno-tecnico.md` › La primera versión, por la Wi-Fi de la casa y › Mirar y contestar, `ux.md` › Bandeja e Ideas, D-297.
