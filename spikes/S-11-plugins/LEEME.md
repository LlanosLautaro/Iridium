# S-11 — Cómo se aísla un plugin en Electron 44 (descartable)

T-95, frente Plugins, paso 3 (`docs/modulos/plugins/investigacion.md`). Pregunta: ¿dónde corre el código de un plugin para que no vea nada fuera de su proyecto, no tumbe Iridium y se pueda frenar si se cuelga? ¿Cuánto tarda en cargar cada forma?

- `main.cjs` (`salida.json`): un proceso aparte por plugin (`utilityProcess`): arranque en frío y en tibio, cinco a la vez, memoria, un plugin colgado y `kill()`, y el permiso `--permission` de Node pasado por `execArgv`. Además, la forma «comando» (Iridium corre el plugin y lee su salida) con el node de la PC y con PowerShell.
- `main2.cjs` (`salida-2.json`): tres maneras de cerrarle el paso: `NODE_OPTIONS=--permission` en el proceso aparte, el node de la PC con `--permission`, el código en un contexto `vm` sin `require` ni `process`, y una página escondida con el sandbox de Chromium, una sesión propia que corta la red y un puente mínimo (`preload-plugin.cjs`).
- `main3.cjs` (`salida-3.json` con el Electron de desarrollo, `salida-3-fusibles.json` con una copia con los fusibles de Iridium, `fusibles.cjs`): `NODE_OPTIONS=--permission` dejando leer solo el proyecto y el plugin.
- Correr: `../../node_modules/electron/dist/electron.exe .` (o `main2.cjs`, `main3.cjs`) desde esta carpeta.

Resultado (2026-12-03, Electron 44.11.6, Node 24.22.3):
- Proceso aparte: 115 ms en frío, ~80 ms después, cinco a la vez en 172 ms, ~105 MB cada uno (lo que muestra el Administrador de tareas, con lo compartido). Un plugin colgado en un bucle se frena con `kill()` en 3 ms e Iridium sigue.
- Pero el proceso aparte **ve todo**: lee fuera del proyecto, escribe, lanza procesos y sale a la red. `execArgv: ['--permission']` se ignora sin aviso. `NODE_OPTIONS` sí activa el permiso con el Electron de desarrollo (y falla al arrancar si no se le deja leer lo de Electron), pero **con los fusibles de Iridium** (`enableNodeOptionsEnvironmentVariable: false`) se ignora: en la app armada no hay permisos de Node.
- `vm`: corta el bucle (`timeout`) y no da `require` ni `process`, pero el código **se escapa** en una línea (`this.constructor.constructor('return process')()`, también desde una función de `$`). No es un encierro.
- Node de la PC con `--permission`: bloquea leer fuera y lanzar procesos (la red no: Node 24 no la corta), 320 ms; depende de que la PC tenga Node.
- **Página escondida con sandbox:** sin `require`, sin `process`, la red y `file://` bloqueados por su sesión, solo el puente; 134 ms hasta el primer pedido, ~105 MB, y colgada se frena con `forcefullyCrashRenderer()` en 6 ms. Es la única que cierra todo en la app armada.
- Comando: node de la PC 91 ms, PowerShell 1,25 s por corrida; corre con todos tus permisos.
