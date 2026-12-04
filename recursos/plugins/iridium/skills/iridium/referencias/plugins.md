# Los plugins de un proyecto

Un plugin le suma a Iridium algo propio de un proyecto: una sección en la barra del proyecto con sus botones (correr las pruebas, abrir la página que se está armando, abrir un informe). Lo escribís vos cuando el usuario lo pide («haceme un botón que corra las pruebas»). Vive en el proyecto, en git: `.iridium/plugins/<carpeta>/`.

## Cómo se prende
- **Lo que escribís en esta PC se prende solo**: Iridium lo ve al instante, le suma su sección y avisa «Alfa sumó el plugin Pruebas», con **Apagar**.
- **Lo que llega por git desde otra PC espera** a que el usuario toque «Prender» en Ajustes › Este proyecto › Plugins, después de ver qué corre y qué puede tocar. Si después llega un cambio que pide más (un botón nuevo, otro comando, red, acceso completo), vuelve a esperar.
- Uno que el usuario apagó sigue apagado aunque lo cambies.
- Lo prendido es de cada PC: no se escribe en el proyecto.

## La carpeta
- `.iridium/plugins/<carpeta>/plugin.json`, la ficha. La carpeta va en minúsculas y guiones (`pruebas`, `vista-en-vivo`) y es su identidad: cambiarle el nombre es otro plugin (hay que prenderlo de nuevo).
- `plugin.js` al lado es su código: todavía no corre (llega en la próxima versión del contrato de esta Iridium); hoy, un plugin es su ficha y sus botones.

## La ficha (contrato 1)

```json
{
  "contrato": 1,
  "nombre": "Pruebas",
  "descripcion": "Corre las pruebas y muestra cómo salieron",
  "icono": "check",
  "botones": [
    { "id": "correr", "texto": "Correr las pruebas", "comando": "pnpm test" },
    { "id": "informe", "texto": "Abrir el informe", "abrir": "coverage/index.html" }
  ]
}
```

- `contrato`: `1`. Obligatorio, como `nombre` (el de la sección, corto: hasta 60 letras).
- `descripcion`: una línea, qué hace (hasta 200 letras). Se lee en Ajustes y al pasar el mouse por su sección.
- `icono`: uno de los de Iridium, por su nombre: `enchufe` (el de siempre), `check`, `play`, `scripts`, `docs`, `archivos`, `archivo`, `carpeta`, `git`, `mapa`, `diseno`, `ideas`, `idea`, `reloj`, `nube`, `pc`, `estrella`, `busca`, `sync`, `bajar`, `robot`, `atomo`, `info`, `ficha`, `imagen`, `revision`, `compartir`, `apagar`, `eliminar`, `skills`, `biblioteca`, `proyectos`, `pendientes`.
- `botones` (hasta 10): cada uno con `id` (minúsculas y guiones, sin repetir), `texto` (lo que dice el botón) y **uno** de:
  - `comando`: una línea de `cmd`, como en `docs/scripts.md`, que corre en la carpeta del proyecto, en la consola de abajo de Iridium, con Detener.
  - `abrir`: un archivo o carpeta del proyecto (relativo, sin `..`), que se abre con su programa, o una dirección `http(s)://`, que se abre en el navegador.
  El primero es el principal: va también arriba, al lado del nombre.
- Para el código (todavía no corre; escribilos solo si el plugin ya trae `plugin.js`): `avisa` (`true` si da avisos), `mira` (los archivos que lo despiertan al cambiar, patrones como `src/**`), `lee` (lo que puede leer; sin el campo, todo el proyecto menos `.git/`), `red` (orígenes a los que sale, como `http://localhost:5173`) y `acceso` (`proyecto`, o `completo`: corre comandos y lee y escribe en toda la PC; pedilo solo si el usuario lo pidió).
- Nada más: un campo que Iridium no conoce hace que la ficha no cargue.

## Antes de terminar
- Al terminar tu turno, el control revisa cada `plugin.json` como lo lee Iridium (el JSON, los campos, la carpeta, el ícono, los `id` repetidos, un `abrir` que sale del proyecto). Si te lo devuelve, corregí solo eso.
- Contale al usuario qué agregó en palabras: «En la barra de Alfa hay una sección Pruebas con un botón que corre las pruebas».
- Un comando que borra o cambia cosas va solo si el usuario lo pidió así; el botón corre cuando él lo toca, nunca solo.
