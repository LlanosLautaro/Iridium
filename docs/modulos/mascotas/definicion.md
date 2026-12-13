# Definición del módulo: Mascotas

**Fecha:** 2026-12-13 (con la propuesta aprobada: D-336, D-337)

## Objetivo del módulo
Una mascota chica que acompaña el turno de la IA en el chat del proyecto y cambia de animación según lo que la IA está haciendo (lee, escribe, corre pruebas, festeja, te espera). No resuelve un problema de fondo: hace que el rato en que la IA trabaja se sienta acompañado y deja ver de un vistazo, sin leer, en qué anda. El usuario elige una de las que trae Iridium o crea la suya contándole a la IA cómo la quiere.

## Criterios de éxito
- Con una mascota elegida, mientras la IA trabaja, la mascota cambia de animación cuando cambia el paso del turno (por ejemplo, de «Leyendo» a «Editando código») en menos de un segundo, igual con Claude que con Codex.
- Al terminar el turno festeja (o te espera, si dejó una pregunta) y después se duerme; sin nadie trabajando, está dormida.
- Moverla no gasta uso: el turno con mascota y sin mascota gasta lo mismo.
- El usuario crea su mascota describiéndola en una conversación, ve cada una de las diez animaciones antes de quedársela y puede pedir cambios ahí mismo.
- Con «menos movimiento» de Windows prendido, la mascota cambia de pose sin animarse.
- Con la mascota apagada (como viene), Iridium se ve y se comporta como hoy.

## Funcionalidades
### Must (MVP del módulo)
- **La mascota en el turno del chat (D-337):** chica, al lado de la línea que dice qué hace la IA («Trabajando», «Leyendo»…), en el chat del proyecto y en el chat general. No tapa nada ni corre el texto. Se duerme al terminar el turno.
- **Las diez animaciones** de la propuesta (`propuesta.md` › Lo que hace la mascota): Pensando, Leyendo, Escribiendo, En la consola, Probando, Afuera, Delegando, Festeja, Te espera y Dormida. Cada nombre de paso que ya da Iridium cae en una; uno que no está en la tabla, en Afuera.
- **Las mascotas de Iridium (D-336):** tres o cuatro listas para elegir, dibujadas en el estilo plano del design system y con los colores del tema (se ven bien con el negro y con el tema propio).
- **Ajustes › Apariencia › Mascota:** prenderla y apagarla (viene apagada), elegir cuál entre las de Iridium y las propias, con cada una en movimiento al pasar el mouse.
- **Crear la mía (D-336):** como el tema propio (AP-I2): crea su carpeta en los datos de Iridium con una guía para la IA (qué animaciones lleva, qué colores puede usar, qué no puede tener) y abre su conversación, que saluda con «Cuéntame cómo quieres tu mascota». Lo que la IA guarda se ve en el momento en una vista previa con las diez animaciones una al lado de la otra. Gasta uso solo esa conversación.
- **Editar con la IA** una mascota propia (vuelve a su conversación) y **Borrarla**.
- **Lo que no se puede ejecutar no entra:** la mascota es un dibujo con animaciones; si el archivo trae código, enlaces de afuera o algo que no sea dibujo, Iridium no lo muestra y dice qué sobra, para pedirle a la IA que lo saque.
- **Menos movimiento:** con el ajuste de Windows prendido, cada estado es una pose quieta.

### Should
- Que la mascota «Te espera» se note distinto de «Festeja», para que sin leer se sepa que hay algo para contestar.
- Un repaso de la mascota propia como el del tema (contraste del dibujo sobre el fondo del chat), con «Pedirle a la IA que lo arregle» citado en su conversación (D-196).

### Could
- La mascota en el celular, junto al «Trabajando» que ya muestra.
- Una mascota por proyecto (cada proyecto con la suya).

### Won't (por ahora)
- La mascota en la tarjeta del proyecto o flotando en la ventana — elegiste el turno del chat (D-337).
- Crear la mascota desde una imagen o una foto — sale irregular y gasta más (D-336, opción C).
- Animaciones ricas con librerías (Lottie, Rive) — la IA no las dibuja bien y suman peso (`propuesta.md` › Alternativas).
- Sonidos — no se pidieron; Iridium ya avisa con su sonido al terminar.

## Fuera de alcance
- Cambiar lo que dice la línea del «Trabajando» o los nombres de los pasos: la mascota los lee como están (T-141).
- La conversación de Crear la mía usa el mismo motor y la misma ventana de conversación que la del tema; no es un chat nuevo de Iridium.

## Impacto en el perfil
Nada sale de la PC: las mascotas se guardan en la carpeta de datos de Iridium y se dibujan en la ventana. Lo nuevo es mostrar un dibujo que escribió la IA: se muestra como imagen, sin poder ejecutar nada ni pedir nada a internet (ver Must › Lo que no se puede ejecutar no entra). Sigue en P2.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Mascota | El dibujo animado que acompaña el turno de la IA en el chat y cambia según lo que hace |
| Animación de la mascota | Cada uno de sus diez estados (Pensando, Leyendo… Dormida), que junta varios pasos del turno |

## Preguntas abiertas para investigar
- Cómo se dibuja y se anima un SVG liviano con CSS para que cambiar de animación sea instantáneo: un archivo con las diez y la que se ve elegida desde afuera, o un archivo por animación.
- Cómo mostrar un SVG escrito por la IA sin que pueda ejecutar nada (como imagen, o limpiándolo antes de ponerlo en la página) sin perder sus animaciones.
- Cuánto pesa en la ventana tener la mascota animada todo un turno largo (que no se note en el resto de la app).
- Cómo respeta «menos movimiento» de Windows lo que dibuja la IA (la guía se lo pide; Iridium lo asegura).
