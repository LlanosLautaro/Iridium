# Los comentarios de la Revisión: `docs/revision/R-n.md`

El usuario comenta la interfaz de una app con F8 y llega `R-n.md` (con su captura `R-n.png`, el archivo y la línea). Si trae `**Maqueta:**`, se hizo sobre una maqueta de `docs/diseno/`: corregí la maqueta, no el código; si lo que nombra es una captura del juego (`docs/diseno/app-hoy/…`), corregí la pantalla en el juego y reemplazá la captura. Si trae `**Plugin:**` con una carpeta, se hizo sobre un plugin del proyecto (`.iridium/plugins/<carpeta>/`) y su `**Elemento:**` puede decir `ref` con el nombre que el plugin le da a lo señalado: corregí el plugin o, si lo señalado es contenido (el nodo de una pizarra), el archivo del proyecto que muestra. Leelos al empezar, resolvelos y cerralos: `**Estado:** abierto` pasa a `**Estado:** cerrado` y se agrega al final de `## Historia`:

```markdown
- AAAA-MM-DD HH:MM — cerrado por la IA: qué hiciste
```

**Cerrado es solo lo hecho de verdad.** Si no lo resolvés ahora, creá su `T-n` y poné `**Estado:** anotado` con la línea `- AAAA-MM-DD HH:MM — anotado por la IA: T-n (por qué después)`. Iridium no te lo vuelve a pedir: **cuando pases el `T-n` a `hecho`, cerrá en el mismo cambio los `R-n` que lo citan** (los de su `Origen:` y los anotados con ese `T-n`). Los anotados para la ronda de UX la disparan al juntarse cinco (`referencias/ronda-ux.md`).
