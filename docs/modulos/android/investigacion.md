# Investigación del módulo: Android

**Fecha:** 2026-12-03 · **Base:** `definicion.md` › Preguntas abiertas para investigar; T-13.
Notas propias con enlaces, sin copiar texto. Lo que viene de blogs y foros se marca; lo demás, de la documentación oficial leída hoy.

## Resumen
| Pregunta | Respuesta corta | Qué cambia en el plan |
|---|---|---|
| La verificación de Android | En Argentina todavía no rige; llega «en 2027» sin fecha por país. El APK propio se instala con ADB o con el «flujo avanzado», o se registra gratis con una cuenta de distribución limitada (sin documento, hasta 50 celulares) | Registrar el nombre de la app antes de 2027, si no **las actualizaciones fallan** (T-9). Es un paso tuyo, con tu cuenta de Google, cuando haya APK |
| Remote Control y Dispatch | Remote Control muestra y maneja desde la app de Claude una sesión de Claude Code de la PC, con avisos; solo para sesiones abiertas desde la terminal, Desktop o VS Code. **Dispatch se está retirando** | No cubre la Bandeja, las `Q-n`, Ideas ni el avance solo: la app propia sigue haciendo falta. T-13, tal como está escrita («usar Dispatch»), queda vieja |
| Tailscale fuera de casa | `tailscale serve` publica Iridium con HTTPS solo dentro de tu red privada; funciona con datos móviles. Gasta batería en algunos celulares (problema conocido, sin números oficiales) | Tailscale no está instalado en esta PC: es un paso tuyo, en la PC y en el celular. La app no necesita estar conectada todo el tiempo: los avisos van aparte |
| Los avisos | ntfy sirve. Sin los servidores de Google, el aviso llega al instante pero ntfy queda con una notificación fija; con UnifiedPush, una sola conexión sirve para todas las apps | Tres caminos para el diseño técnico (abajo); recomendado: el servidor de avisos en la PC, por Tailscale |
| Con qué se escribe la app | Capacitor (la pantalla web de Iridium adentro de una app) reusa React, los tokens y las piezas; nativa (Kotlin) obliga a rehacer cada pantalla | Recomendado Capacitor; se decide en el diseño técnico con su `Q-n`. Armar un APK pide instalar Java y el SDK de Android en la PC (hoy no están) |

## 1. La verificación de desarrolladores de Android
- **Cuándo y dónde.** Desde el 30-09-2026 rige solo en Brasil, Indonesia, Singapur y Tailandia, y solo para lo que se instala desde las tiendas participantes (Play, Samsung, Xiaomi y otras cuatro) en celulares certificados. Google dice que sigue «en 2027» por el resto del mundo; Argentina no tiene fecha. Un medio (heise, nov. 2026) habla de enero de 2027, por etapas.
- **Tu propio APK, en tu celular, tiene tres salidas:**
  1. **ADB** (la herramienta de desarrollo, por cable o Wi-Fi): queda afuera de la verificación y de la espera. Google lo dice para ADB en general; Wi-Fi no se nombra aparte.
  2. **El flujo avanzado**, en el celular: activar el modo desarrollador, confirmar que nadie te está guiando, reiniciar, esperar **un día una sola vez**, confirmar con huella o PIN, y elegir dejarlo activo 7 días o siempre. Cada instalación muestra un aviso con «Instalar igual».
  3. **Registrar la app** con una **cuenta de distribución limitada**: gratis, sin documento (pide una cuenta de Google con verificación en dos pasos y un perfil de pagos con nombre y dirección), para estudiantes y aficionados, hasta **50 celulares** (antes decía 20; la FAQ del 30-11-2026 dice 50). Se comparte con un código QR o un enlace.
- **Lo que importa para Iridium:** una app sin registrar **solo se actualiza con ADB o con el flujo avanzado activo; si no, la actualización falla**. Como la app tiene que actualizarse sola (T-9), lo cómodo es registrarla con la cuenta limitada antes de que rija en Argentina. Hasta entonces se instala como cualquier APK.

## 2. Remote Control y Dispatch de Claude
- **Remote Control** (Claude Code 2.1.324): la app de Claude del celular (pestaña Code) se conecta a una sesión que corre en la PC; el trabajo y los archivos siguen en la PC, la conversación pasa por los servidores de Anthropic mientras está conectada. Se abre con `claude remote-control` o `/remote-control` desde la terminal, Claude Desktop o la extensión de VS Code. Pide la cuenta de claude.ai (Pro, Max, Ultra…). Manda **avisos al celular** cuando termina algo largo o cuando Claude necesita una decisión. Desde el celular no se puede elegir el permiso total (*bypass*).
- **Con Iridium:** la documentación no dice que una sesión abierta desde el Agent SDK (como las de Iridium) pueda usar Remote Control; solo lo nombra al decir que esas sesiones no se pueden bifurcar desde el navegador. **Sin documentar:** se probaría con un spike chico si alguna vez el chat del celular (Should) quiere apoyarse en esto. No hay forma documentada de que otra app mande avisos por la app de Claude.
- **Dispatch:** una conversación de Cowork a la que le mandás tareas y abre sesiones de Code para lo que es programar. **Se está retirando** y no se ofrece a usuarios nuevos.
- **Conclusión:** Remote Control resuelve «ver y empujar una conversación», no lo que es de Iridium (la Bandeja, contestar `Q-n` con sus casillas, Ideas, el avance solo, los proyectos). Confirma la opción B (D-237) y sirve de referente para el chat del celular: código QR para conectar, punto verde de «en línea», reconexión sola cuando la PC despierta.

## 3. Tailscale fuera de casa
- **Publicar Iridium solo en tu red privada:** `tailscale serve <puerto>` deja la dirección `https://<pc>.<tu-red>.ts.net` con certificado propio, visible solo para tus dispositivos de Tailscale (lo público es otra cosa, Funnel, que no se usa). Pide MagicDNS y HTTPS activados en tu red (vienen activados en las nuevas). Iridium puede escuchar solo en la PC y dejar que Tailscale ponga el HTTPS, sin abrir puertos.
- **Con datos móviles** anda igual: el celular encuentra la PC por Tailscale desde cualquier red.
- **Batería:** Tailscale reconoce el gasto en celulares como problema conocido (#3363) y no publica mediciones; en foros hay de todo (de nada a mucho, según la versión). Se reduce dejando que por Tailscale vaya solo la app de Iridium (túnel dividido). Como la app solo necesita la conexión cuando está abierta, y los avisos pueden ir por otro lado, no hace falta dejarla conectada todo el día.
- **En esta PC hoy no hay Tailscale** (ni ADB, ni Java, ni el SDK de Android): instalar Tailscale en la PC y en el celular con tu cuenta es un paso tuyo, antes de la iteración de emparejar.

## 4. Los avisos
- **ntfy** (ya estaba en T-14): la PC publica un aviso y la app ntfy del celular lo muestra. Detalles que pesan:
  - Con el servidor público `ntfy.sh` y la app de Play, el aviso pasa por los servidores de Google y **puede tardar minutos u horas** si no se activa la entrega al instante; además el texto pasaría por un tercero (choca con la definición: nada pasa por terceros salvo Tailscale).
  - Con un **servidor propio** (o la versión de F-Droid), siempre es al instante, a cambio de una **notificación fija** de ntfy y de sacarla del ahorro de batería.
  - **UnifiedPush**: un estándar para que cualquier app reciba avisos sin Google; ntfy hace de distribuidor y mantiene **una sola conexión** para todas las apps. La app de Iridium se registra ahí y recibe sus avisos sin un servicio propio en segundo plano.
- **Tres caminos para el diseño técnico:**
  - **A) ntfy.sh público, con un tema secreto** — lo más rápido de armar; el texto pasa por ntfy.sh y puede llegar tarde. Solo serviría con avisos sin contenido («Hay algo para vos en Iridium»).
  - **B) El servidor de avisos en la PC, por Tailscale, con UnifiedPush** (recomendado) — nada sale de tu red, llega al instante; pide Tailscale conectado en el celular (el gasto de batería del punto 3) y la app ntfy instalada. Falta confirmar en el diseño técnico si el servidor de ntfy corre en Windows o si Iridium sirve los avisos por su cuenta con el mismo formato.
  - **C) El servicio de avisos de Google (Firebase)** — sin apps de más y sin gasto propio, pero pide un proyecto en Firebase, el texto pasa por Google y suma una dependencia que la definición evita.

## 5. Con qué se escribe la app
| Opción | Ventajas | Desventajas |
|---|---|---|
| **Capacitor** (la pantalla web de React adentro de una app Android) | Reusa React, TypeScript, los tokens y las piezas de Iridium: las pantallas del celular se parecen a las de la PC sin rehacer el diseño. Tiene complementos para la cámara, compartir hacia la app y los avisos | Se siente un poco menos nativa (gestos, transiciones); lo nativo va por complementos |
| **React Native** | Interfaz nativa y el mismo lenguaje | Las piezas de Iridium no sirven tal cual: cada pantalla se rehace |
| **Nativa (Kotlin con Compose)** | Lo más nativo y liviano | Otro lenguaje y otro diseño para mantener; nada se reusa |

Recomendado **Capacitor**, por reusar el diseño y las piezas. Se decide en el diseño técnico con su `Q-n`. Para cualquiera de las tres, armar un APK pide **Java y el SDK de Android** en la PC (se pueden instalar solo con la línea de comandos, sin Android Studio).

## Lo que no se pudo confirmar
- Si una sesión del Agent SDK (las de Iridium) puede abrir Remote Control.
- La fecha en que la verificación llega a Argentina.
- Si el servidor de ntfy corre en Windows (va al diseño técnico).
- Cuánta batería gasta Tailscale en tu celular: se mide con el uso.

## Fuentes
- [Android developer verification](https://developer.android.com/developer-verification), su [FAQ](https://developer.android.com/developer-verification/guides/faq) y [distribución limitada](https://developer.android.com/developer-verification/guides/limited-distribution) — fechas, ADB, flujo avanzado, 50 celulares, actualizaciones.
- [Android Developers Blog, 19-03-2026](https://android-developers.googleblog.com/2026/03/android-developer-verification.html) y [18-06-2026](https://android-developers.googleblog.com/2026/06/android-developer-verification.html).
- [heise: la verificación en todo el mundo desde enero de 2027](https://www.heise.de/en/news/Starting-January-2027-Google-expands-Android-developer-verification-worldwide-11534186.html) (secundaria).
- [Claude Code en el celular](https://code.claude.com/docs/en/mobile), [Remote Control](https://code.claude.com/docs/en/remote-control) y [Desktop › Dispatch](https://code.claude.com/docs/en/desktop).
- [Tailscale Serve](https://tailscale.com/docs/features/tailscale-serve), [`tailscale serve`](https://tailscale.com/docs/reference/tailscale-cli/serve), [Batería en celulares](https://tailscale.com/docs/reference/troubleshooting/mobile/battery-drains).
- [ntfy en el celular](https://docs.ntfy.sh/subscribe/phone), [UnifiedPush (F-Droid)](https://f-droid.org/es/2022/12/18/unifiedpush.html).
- [Expo: elegir cómo hacer una app](https://expo.dev/articles/choosing-a-mobile-stack/cross-platform-mobile-development), [Kotlin Multiplatform y React Native](https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-react-native.html).
