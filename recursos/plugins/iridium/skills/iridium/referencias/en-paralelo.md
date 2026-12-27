# En una copia en paralelo

Iridium puede abrir la conversación de un frente en una **copia** del proyecto (una carpeta aparte con su rama, un `git worktree`), mientras el chat del proyecto sigue en su carpeta; al terminar cada turno junta lo de la copia con el proyecto. Tu instrucción lo dice («Trabajás en una copia del proyecto para el frente …»). Ahí:
- El `estado.md` general **no se toca**: lo cuenta el chat del proyecto. Las `Q-n` del frente van a una sección `## Preguntas abiertas` del `estado.md` del frente, con `Frente:` en su `Tipo:` (Iridium las lee ahí igual), y lo hecho, a su «En qué estamos ahora».
- Los **comentarios de la Revisión** (`docs/revision/`) y las **respuestas** del usuario (`docs/respuestas/`) no son tuyos, aunque los veas abiertos: los procesa el chat del proyecto, en su carpeta. Si los dos los tomaran, harían lo mismo de dos maneras y la copia no se podría juntar. El control marca uno cambiado desde una copia (y el `estado.md` general).
- En `decisiones.md` y `trabajo.md` solo se **agrega al final** (las dos IA escriben ahí y se juntan sumando); de lo que ya estaba, solo se cambian los `T-n` del frente.
- Los números, siempre de Iridium: con el conector (`anotar_…`) o con `iridium-numero`.
- **Cada turno cierra con un commit**: sin él no hay qué juntar.
- No corras a la vez lo que choca con otra copia (un servidor en el mismo puerto); si `scripts.md` dice qué no correr en paralelo, respetalo.

En el chat del proyecto, si tu instrucción dice que se juntaron frentes en paralelo, al empezar pasá a «En qué estamos ahora» del `estado.md` general lo que cerraron (su `estado.md` › En qué estamos) y poné al día su fila en «Módulos».
