# La ficha: `.proyecto.json` y su ícono

La tarjeta sale de `.proyecto.json` en la raíz. Sin ficha o con el JSON roto, dice «sin clasificar».

```json
{
  "version": 1,
  "nombre": "Alfa",
  "descripcion": "Una línea: qué es el proyecto.",
  "estado": "en-desarrollo",
  "tipo": "herramienta",
  "etiquetas": [],
  "icono": ".proyecto-icono.svg",
  "archivado": false,
  "reemplazadoPor": null
}
```

- Obligatorios: `version` (1) y `estado`, uno de `idea`, `en-desarrollo`, `en-uso`, `pausado`, `descontinuado`, `en-rescate`, `para-eliminar` (decide el grupo de la grilla). `nombre` es opcional: el nombre visible si no es el de la carpeta.
- `tipo`: `herramienta` (la usa solo el usuario, para una tarea suya), `juego` (solo frentes, sin hitos) o `espacio` (trabajos sueltos, sin hitos); sin el campo es una app, y una app no lo escribe. Lo elige el usuario en **Nuevo proyecto** y lo cambia desde el menú de la tarjeta; vos lo cambiás solo si te lo pide. Cambia algunos hitos (`referencias/app.md` › El tipo del proyecto); cómo se elige, en `referencias/ficha.md` › El tipo.
- `icono`: ruta relativa dentro del proyecto (svg, png, jpg, webp, gif, ico), nunca absoluta ni con `..`; `null` es el genérico. De costumbre, un `.proyecto-icono.svg` con el estilo de `referencias/iconos.md`.
- `reemplazadoPor`: la carpeta del proyecto que lo reemplaza, o `null`. `archivadoEl` (opcional, `AAAA-MM-DD`) lo escribe Iridium al archivar y lo saca al desarchivar: no lo escribas vos; `demo` (`true`) también, en el proyecto que crea la demo de Iridium. Los campos que no conozcas, dejalos como están.
- `pruebas` (opcional, solo en un proyecto que trabaja por encargos y si el usuario lo eligió): Iridium corre sola las pruebas completas cada tantos encargos juntados, y cada encargo prueba solo lo que tocó. Si algo falla y vuelve a fallar repetido solo, busca qué encargo lo rompió y le deja el arreglo a su frente. Sin el campo no cambia nada.
  ```json
  "pruebas": {
    "completa": "pnpm test",
    "cada": 5,
    "repetir": "npx vitest run {pruebas}",
    "antes": ["pnpm-lock.yaml", "tests/preparar"]
  }
  ```
  `completa` es la orden que corre todas, en una línea, y `cada`, un entero. `repetir` corre solo las que fallaron (`{pruebas}` son sus archivos; los reconoce en lo que escriben Vitest y Jest): sin ella se repite todo. `antes` son las rutas que usa toda la app: al juntarse un encargo que cambió alguna, corre sin esperar a los demás. Cómo elige cada encargo lo que prueba va en el `AGENTS.md` del proyecto.
- El usuario cambia `estado`, `tipo`, `archivado` e `icono` desde el menú de la tarjeta: releé la ficha antes de tocarla. Al cerrar un hito, revisá que el estado y la descripción sigan siendo ciertos.
- Cómo se llena cada campo (la descripción, las etiquetas, qué estado sigue al hito y cuáles decide el usuario) y el repaso de todos los proyectos: `referencias/ficha.md`.
