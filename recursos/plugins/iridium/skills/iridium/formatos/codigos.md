# Códigos y citas

| Código | Qué es | Dónde nace |
|---|---|---|
| `D-n` | decisión | `decisiones.md` |
| `Q-n` | pregunta al usuario | `estado.md` › Preguntas abiertas |
| `T-n` | idea o pendiente de la IA | `trabajo.md` |
| `R-n` | comentario de la Revisión | `revision/R-n.md` |
| `H-n`, `F-n`, `W-n` | historia, flujo, pantalla | `04-ux.md` o `ux/` |
| `S-n` | spike | `03-investigacion.md` o `05-arquitectura.md` |
| `I-n` | iteración (en un frente, con su prefijo: `OR-I1`) | `07-construccion.md` o el `estado.md` del frente |

- La `n` es el número, sin ceros adelante. Un código **nace en un título que empieza por él** (`## D-4 — …`) o en la primera columna de una tabla; las `Q-n`, en su ítem. Así Iridium lo vuelve un enlace en todos lados. Otro prefijo del proyecto se declara antes en la tabla «Códigos» de `docs/README.md`. `P1`–`P5` son los niveles de protección: la P no se usa para otra cosa.
- En `estado.md`, cada código va con un nombre de 2 a 5 palabras la primera vez en cada sección: «D-42 (referencia del juego)». Una sección se cita `archivo.md` › Título.
- **Anotar con el conector.** Con el conector `iridium` (`SKILL.md` › La biblioteca), una `Q-n`, un `T-n` o una `D-n` nuevos se anotan con `anotar_pregunta`, `anotar_trabajo` y `anotar_decision`: les pasás sus partes (el título, el tipo, el contexto, las opciones o las casillas, el frente…) e Iridium les da el número y los escribe con su formato donde van (en una copia en paralelo, la pregunta va al `estado.md` del frente), sin pisar lo que escribe otra IA a la vez y solo si el control no tiene nada que decir; si algo falta o está mal, la herramienta dice qué y no escribe nada. Lo demás (la cita en el Próximo paso, el paso en la ruta del frente, cambiar o sacar algo) lo editás vos. Sin el conector, a mano, con el número de `iridium-numero`.
- **Los números.** Cada `Q-n`, `D-n` y `T-n` nuevo lo da Iridium: si tu instrucción nombra `iridium-numero`, corré `iridium-numero Q` (o `D`, o `T`) en la carpeta del proyecto y usá el que devuelve, aunque veas otro más alto + 1: puede haber otra IA trabajando en el mismo proyecto (`referencias/en-paralelo.md`) y así no se repiten. Pedilo recién al escribirlo, uno por código; uno pedido y no usado no se devuelve (queda un hueco, no importa). Sin el comando (fuera de Iridium), el más alto + 1. Una `Q-n` o una `D-n` repetidas las marca el control: la más nueva lleva otro número y se cambia donde se la cita.
