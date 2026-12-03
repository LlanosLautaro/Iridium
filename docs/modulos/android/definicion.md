# Definición del módulo: Android

**Fecha:** 2026-12-02
**Estado:** aprobada (Q-359 A, D-238): primero el Must; el chat del proyecto, después.
**Base:** `propuesta.md`; D-237 (una app Android propia, Q-358); D-005 (el puente PC–celular); `../../01-exploracion.md` › Área: Puente PC–celular.

## Objetivo del módulo
Que lejos de la PC puedas seguir dirigiendo tus proyectos desde el celular: ver qué hace Iridium, contestar lo que te espera y anotar una idea en el momento, con una app Android propia que le habla a la Iridium de tu PC. La IA sigue trabajando en la PC; el celular es una ventana a ella.

## Criterios de éxito
- Desde el celular, fuera de casa, ves tus proyectos y lo que espera de vos en menos de 5 segundos desde que abrís la app (con la PC prendida).
- Una pregunta contestada en el celular llega a la PC como si la hubieras contestado en Iridium: la Bandeja de la PC la muestra respondida y la IA la procesa igual.
- Una idea anotada en el celular (con foto o sin) aparece en Ideas de la PC sin pasos de más.
- Un aviso llega al celular cuando aparece una pregunta que frena o termina un paso del avance solo, aunque la app esté cerrada.
- Con la PC apagada o sin conexión, la app lo dice en una línea y muestra lo último que vio, sin perder lo que escribiste: lo manda cuando vuelve.
- Nadie más que tu celular emparejado puede hablarle a tu PC.

## Cómo funciona (lo que no cambia)
- **La PC manda.** Los proyectos, los archivos, Claude Code y la suscripción siguen en la PC. La app no tiene una base de datos propia: lo que ve se lo da la Iridium de la PC, que lo lee de los mismos archivos de siempre.
- **Por tu red privada.** El celular y la PC se hablan por Tailscale, nunca abiertos a internet. La primera vez se emparejan: la PC muestra un código y el celular lo escanea o lo escribe.
- **Lo que mandás desde el celular es tuyo, como en la PC.** Una respuesta escribe `respuestas/Q-n.md`, una idea va a `trabajo.md` o a Ideas, un mensaje va a la conversación del proyecto: los mismos caminos de la pantalla de la PC, para que el framework y el control no cambien.

## Funcionalidades
### Must (MVP del módulo)
- **Emparejar** el celular con la PC (una vez) y ver si la PC está disponible.
- **Inicio:** tus proyectos con su tarjeta (hito, frente activo, qué espera de vos) y qué avanza solo.
- **La Bandeja:** las preguntas de todos los proyectos; contestar decisiones (con sus opciones y Otro), pruebas (las casillas y sus notas) y aprobar provisionalmente.
- **Anotar una idea** en un proyecto o suelta, con foto de la cámara o la galería.
- **Avisos** al celular: una pregunta nueva que frena y un paso del avance solo que terminó; tocar el aviso abre esa pregunta o ese proyecto.
- **Sin la PC:** lo último que vio, en solo lectura, y lo que escribas queda en espera hasta que la PC vuelva.

### Should
- **El chat de un proyecto:** ver lo que hace la IA y mandarle un mensaje o Continuar (con fotos).
- **Frenar el avance** de un proyecto desde el celular.
- **Un APK listo:** cuando la IA arma un APK de un proyecto, el aviso lo trae para instalarlo (T-14).
- **Compartir con Iridium:** desde otra app del celular (una foto, un enlace, un texto), mandarlo como idea a un proyecto.
- **La app se actualiza sola** cuando la PC tiene una versión nueva (T-9).

### Could
- **Archivos y textos** de un lado al otro, fuera de un proyecto (T-8).
- **El Mapa** de un proyecto, solo para mirar.
- **Despertar la PC** a distancia si está dormida.

### Won't (por ahora)
- Diseño, Revisión, Docs, Archivos, Git, Scripts y Ajustes — son para la pantalla grande; desde el celular se miran poco y cuestan mucho de adaptar.
- La IA corriendo en el celular — la suscripción y Claude Code viven en la PC (D-237, opción C descartada).
- iPhone — el usuario usa Android; se vuelve a mirar si cambia.
- Publicar en Google Play — es una app personal; se instala como APK (ver la verificación de desarrolladores en Preguntas abiertas).

## Fuera de alcance
- Usar el celular con otra cuenta o con la PC de otra persona: un celular, una PC, la tuya.
- Lo de la PC que no es Iridium (el escritorio, otras apps): eso sigue siendo Remote Control o «Usar la PC».

## Impacto en el perfil
Sigue **P2 (personal conectado)**, con una condición que se cumple en el diseño técnico: la PC ofrece sus funciones solo dentro de la red privada de Tailscale y solo al celular emparejado (una clave por celular, que se puede revocar desde Ajustes de la PC). Lo que viaja (tus proyectos, tus respuestas, tus ideas) no pasa por servidores de terceros más allá de Tailscale, que lo lleva cifrado de punta a punta. Si algún día la app se abre a internet sin Tailscale, se vuelve a medir el perfil.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Emparejar | Darle permiso a un celular para hablarle a tu Iridium, una vez, con un código que muestra la PC |
| La app del celular | Iridium para Android: la ventana del celular a la Iridium de tu PC |
| En espera | Lo que escribiste en el celular sin la PC disponible: se manda solo cuando vuelve |

## Preguntas abiertas para investigar
- **La verificación de desarrolladores de Android** (desde 2027 en Argentina): cómo instalar y actualizar tu propio APK sin Play (la cuenta gratis para aficionados, ADB, el «flujo avanzado»). Va a la investigación (T-13).
- **Tailscale fuera de casa:** que el celular encuentre la PC con datos móviles y que no gaste batería de más.
- **Los avisos sin Google:** si alcanza con ntfy (que ya estaba en los planes) o conviene el servicio de avisos de Android.
- **Remote Control y Dispatch de Claude:** qué hacen hoy, para no repetir lo que ya está (T-13).
- **Con qué se escribe la app** (nativa de Android o con la pantalla web de Iridium adentro): lo decide el diseño técnico con su `Q-n`, con lo que salga de la investigación.
