# El formato de `docs/estado.md`

- `**Última actualización:** AAAA-MM-DD`.
- `## Hito actual` y debajo **una línea** `N — Nombre — estado` (estado del vocabulario). Se ve en Frentes; la tarjeta del proyecto no lo dice: solo muestra la descripción, el estado y el tipo de la ficha (D-408).
- `## Progreso de hitos`: tabla `| # | Hito | Estado | Documento |`.
- `## Módulos`: tabla `| Frente | Tipo | Paso | Estado |`; el frente activo es el `en curso`. El paso y el próximo paso de cada uno salen de su propio `estado.md`.
- `## En qué estamos ahora`: hasta cinco renglones del presente, no un diario, y no más de unos 2500 caracteres: se lee al empezar cada chat y lo alarga todo (T-279). Lo que ya no es de hoy pasa al documento del hito (`10-operacion.md` › Lo hecho, o el log del hito) y queda un último renglón `**Antes:** en …` con el enlace, sin la lista de lo que hubo. El control marca el apartado largo.
- `## Preguntas abiertas`: las `Q-n`; sin preguntas, `(ninguna)`.
- `## Próximo paso`: la primera línea se ve al abrir el proyecto, una acción concreta; debajo, `**Leer antes:**` con las secciones necesarias (`archivo.md` › Título), no la carpeta entera.
- **Cabe en una pantalla.** No lleva lista de pendientes: eso es `trabajo.md`. Lo hecho va al documento del hito (el log de `07-construccion.md`, `10-operacion.md` o el del frente).

El `estado.md` de un frente (`plantillas/modulo/estado.md`) tiene `## Progreso` con sus pasos, `## Ruta`, `## Iteraciones` (`| ID | Objetivo | Estado |`), su log y su `## Próximo paso`; no lleva preguntas.
