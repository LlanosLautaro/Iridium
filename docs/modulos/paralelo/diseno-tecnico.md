# Diseño técnico del módulo: En paralelo (parte 1, varios pasos a la vez)

**Fecha:** 2026-12-02
**Estado:** cerrado (las decisiones, en D-229)
**Base:** `definicion.md` › Parte 1 (D-226), `ux.md` (D-227) y el motor del avance solo (`modulos/frentes/diseno-tecnico.md`, D-178; `src/main/app/avance.ts`, `src/main/core/avance.ts`).

## Las decisiones de este paso
1. **El mismo motor, con una lista en vez de uno.** `AvanceSolo` cambia `tomado` (uno) por `enCurso`: un mapa de proyecto a lo que tomó (cuándo, tamaño y el texto del paso). Cada mirada anota lo gastado de **cada** uno que terminó y toma **a lo sumo uno nuevo**: con «A la vez» en 2, el segundo entra a la mirada siguiente, un minuto después, con el uso ya leído de nuevo. Así no arranca dos de golpe con el mismo uso viejo, y la PC no abre dos Claude Code en el mismo segundo.
2. **Las condiciones baratas (`puedeMirar`)**, cambiadas:
   - Sale «ninguna IA trabajando»; entra «los pasos suyos en marcha son menos que **A la vez**».
   - Con **Solo cuando no uso Iridium** prendido, vuelve todo lo de hoy: los minutos sin usar **y** ninguna sesión tuya trabajando. Así, con «A la vez» en 1 y el interruptor prendido, se comporta exactamente como antes (criterio de la definición).
   - Apagado, los minutos sin usar no cuentan.
3. **Las reservas.** `reservado(enCurso)` suma lo que pide cada tamaño en marcha (chico 10, mediano 40, grande 70; la Bandeja y la revisión cuentan como chico) y `elegirPaso` recibe `libre − reservado`. Es conservador a propósito: el uso que se vuelve a leer ya incluye lo que esos pasos gastaron hasta ahí, así que se cuenta dos veces lo ya gastado. Con lo que se anota de cada paso (punto 7) se puede afinar después.
4. **Qué proyectos no se tocan.** La fila ya saca los proyectos con una sesión en marcha (cualquiera, mía o suya: uno por proyecto queda solo) y los usados en VS Code en los últimos 10 minutos (D-027). Se suma **«el proyecto que usás en Iridium»**: el que estaba abierto en pantalla la última vez que tocaste el teclado o el mouse, durante los 10 minutos siguientes. `UsoDeIridium.marcar()` pasa a anotar también el proyecto abierto en ese momento (el `abierto` de las preferencias, que la ventana ya guarda al cambiar de proyecto), y `usadoEnIridium(ruta, ahora)` responde por los últimos 10 minutos. Mirar Inicio o el chat general no aparta ningún proyecto.
5. **Los ajustes**, en `config.json` › `avanceSolo`: `aLaVez` (1 a 4; si falta, 2) y `soloSinUsar` (si falta, `false`). Los que ya lo tenían prendido pasan a lo aprobado en D-226 (2 a la vez, también mientras usás Iridium) sin tocar nada; un número fuera de rango vuelve al anterior, como los demás (FS-2).
6. **La tarjeta de Inicio y Frenar.** `FichaSesion` (lo que la ventana ya recibe de cada sesión) suma `avance: string | null`: el texto del paso («tus respuestas» para la Bandeja, «Revisar las ideas y los frentes» para la revisión). Lo pone `Conversaciones.seguir` con el `motivo: 'avance'` que ya recibe, más el texto que le pasa el motor. La tarjeta muestra «▶ Avanzando sola · <texto>» en vez de «● Trabajando» y su menú suma **Frenar el avance**, que es el detener de siempre. Un paso frenado queda anotado como tomado y no se repite en 12 horas (D-178 › 4), sin nada nuevo. La cabecera de Inicio cuenta las fichas con `avance`.
7. **El aviso al volver.** Cada renglón `avance` de `arranques.json` suma `termino` (cuándo terminó; se anota junto con el uso de después). Un renglón cuyo tiempo se cruzó con el de otro paso del avance lleva lo gastado como aproximado («aprox.»). Y la regla de qué entra al aviso (`paraElAviso`) deja de dejar pasar siempre los `avance`: entra uno que **empezó o terminó** con Iridium sin usar al menos los minutos del aviso, como los demás momentos; lo que pasó con vos delante ya lo viste en Inicio y queda en su conversación (PA-4). *Al construirlo:* el renglón anota `ausente` (al empezar) y `ausenteAlTerminar`: Iridium sin usar 5 minutos, o los minutos sin usar del avance si son menos; uno sin esas marcas (de antes) entra siempre. El «aprox.» espera a que el aviso muestre lo gastado (hoy no lo muestra).
8. **El arranque de cada sesión no cambia:** `sincronia.alDia(ruta)` y `Conversaciones.seguir` con conversación nueva. Cada proyecto tiene su propio repositorio, así que dos sesiones en proyectos distintos no se pisan en git; la sincronía con GitHub (D-222) ya sube lo de cada una al terminar.

Descartado: tomar varios en la misma mirada (dos lecturas de uso viejas y dos arranques juntos, para ganar un minuto); contar las reservas con lo realmente gastado de cada uno (el uso es uno solo para todos y no se puede separar mientras corren); un proceso aparte por paso (son las mismas sesiones de Claude Code que Iridium ya abre).

## Los datos
**`config.json` › `avanceSolo`:**
```
{ prendido, horario, minutosSinUsar, libre, semana, tamanos,
  aLaVez: 2,            // 1 a 4 (nuevo)
  soloSinUsar: false,   // nuevo; prendido, vuelve a pedir los minutos sin usar y ninguna sesión tuya trabajando
  nuevosApagados: false } // D-220 (frente Frentes): los proyectos nuevos empiezan apagados
```
**`arranques.json`**, renglón `avance` (sigue en `version: 1`):
```
uso?: { antes, despues }   // como hoy
termino?: number           // nuevo: cuándo terminó la sesión
```
**`FichaSesion`:** `avance?: string | null` (nuevo).

## Las piezas
- **`src/main/core/avance.ts`:** `LIMITES_AVANCE.aLaVez` (1 a 4) y los valores de entrada; `puedeMirar` con `enCursoSuyos`, `trabajandoTuyas` y `soloSinUsar`; `reservado(tamanos)`; `aproximado(renglon, otros)`.
- **`src/main/core/uso-iridium.ts`:** `marcar(ahora, abierto)` y `usadoEnIridium(ruta, ahora)`.
- **`src/main/app/avance.ts`:** `enCurso` en lugar de `tomado`; `terminado()` recorre todos; la fila saca lo usado en Iridium; `tomar()` con lo reservado.
- **`src/main/core/arranque.ts`:** `paraElAviso` con la regla nueva de los `avance`.
- **`src/main/app/conversacion.ts`:** el `avance` de la ficha.
- **`src/main/ipc/puente.ts` e `index.ts`:** pasar el proyecto abierto a `marcar` y lo de la ficha.
- **La ventana:** `marco/ajustes/AvanceSolo.tsx` (los dos ajustes), `secciones/proyectos/Tarjeta.tsx` (el pie y Frenar el avance), la cabecera de Inicio y `marco/Avisos.tsx` («aprox.»). Con piezas que ya existen (campo chico, interruptor, punto de estado): el paso 6 (UI) no hace falta.

## Probar sin esperar
- **Vitest:** `puedeMirar` con 0, 1 y 2 en marcha y el interruptor de las dos maneras (con 1 y prendido, igual que hoy); `reservado` con los ejemplos de la definición (dos chicos y un mediano entran; un grande y un mediano no); `usadoEnIridium` en el borde de los 10 minutos; `AvanceSolo` con reloj falso y carpetas temporales (Alfa, Beta y Gamma con pasos `sola`, Alfa abierta en pantalla): toma Beta, a la mirada siguiente Gamma, nunca Alfa, y con Beta terminada anota su uso; `paraElAviso` con un `avance` que pasó con Iridium en uso.
- **Playwright** con el motor falso y `IRIDIUM_AVANCE_SIN_USAR`: Ajustes con los dos ajustes; dos proyectos que avanzan a la vez con «▶ Avanzando sola» en sus tarjetas, mientras otro está abierto; Frenar el avance desde el menú.
- **Cuánto aguanta la PC:** antes de cerrar PA-I1, medir con `tools/` la memoria y el procesador con 1, 2 y 4 sesiones de Claude Code abiertas a la vez (sin gastar: el motor arrancado y quieto). Si 4 pesa, el tope baja.
- **El usuario**, con una `Q-n` de prueba al terminar PA-I2: una tarde trabajando en un proyecto con el avance prendido.

## Las iteraciones
| ID | Qué se construye | Cómo se prueba |
|---|---|---|
| PA-I1 | El motor con varios a la vez (puntos 1 a 5 y 8): las condiciones, las reservas, el proyecto que usás y los dos ajustes en Capacidades (PA-1, PA-2) | Vitest de las reglas y del caso de uso; Playwright de Ajustes y de dos a la vez; la medida de la PC |
| PA-I2 | Lo que se ve (puntos 6 y 7): la tarjeta y la cabecera de Inicio, Frenar el avance y el aviso al volver (PA-3, PA-4) | Vitest del aviso; Playwright de la tarjeta y de Frenar; la prueba del usuario como `Q-n` |

## Riesgos
- **Gastar más rápido de lo esperado:** dos pasos a la vez gastan el período al doble. Lo frenan las reservas, «Deja libre» y el tope de la semana, que siguen como hoy; si con el uso real se queda corto, se sube la reserva.
- **Una sesión tuya que empieza justo después de que el avance tomó dos:** gastás de lo mismo. Las reservas no te cuentan (gastás y se ve en el uso); si molesta, «Deja libre» es el ajuste para eso.
- **El proyecto «que usás» mal detectado:** si dejás un proyecto abierto en pantalla y no tocás Iridium durante 10 minutos (leyendo, por ejemplo), deja de contar como usado y puede tomarse; al volver, lo ves trabajar en su conversación y lo podés frenar.

# Parte 2 — Cada frente dice qué toca (T-158)

**Fecha:** 2026-12-02
**Estado:** cerrado (las decisiones, en D-233)
**Base:** `definicion.md` › Parte 2 y `ux.md` › Parte 2.

## Las decisiones
1. **El formato:** una línea `**Toca:**` en la cabecera del `estado.md` del frente (antes del primer `##`), con rutas relativas a la carpeta del proyecto entre comillas invertidas y separadas por ` · `, o «nada fuera de su carpeta». Una ruta vale por todo lo que tiene adentro: sin comodines.
2. **Qué no va:** los documentos generales (los tocan todos; su reparto es de la parte 3), la carpeta del propio frente y lo que todo cambio atraviesa sin ser del frente (el puente entre procesos, los tipos compartidos). Lo último no lo puede saber el control en cada proyecto: lo dice el framework, porque si se nombra, todos chocan con todos y la línea no sirve.
3. **Qué choca:** dos frentes chocan si una ruta de uno es igual a una del otro o la contiene (`src/core` con `src/core/fotos.ts`; `src/core` no contiene `src/core-viejo`). Lo que se muestra es la ruta más precisa de cada par. Lo calcula `core/toca.ts` al armar el mapa y va en cada `FrenteMapa` (`toca`, `choques`); la pantalla solo elige qué decir entre los frentes con algo por hacer (no archivados, R-91).
4. **El control** (`control/toca.ts`) marca lo mal escrito (con su línea) en todos los frentes y la falta de la línea solo en el frente `en curso` o con un paso `[ ]` en su ruta (o en una rama): los demás la reciben cuando se vuelva a trabajar en ellos, como la ruta (D-139).
5. **La novedad** «Cada frente dice qué toca» (`Solo si: docs/modulos`) se la pide a los proyectos con frentes; Iridium se puso al día en el mismo cambio.

Descartado: que la IA escriba también con qué frentes puede ir cada uno (dos lugares que se desfasan, D-175); leer lo que toca del historial de git (cambia con cada commit y no dice lo que va a tocar); contar los documentos generales como choque (todos chocarían con todos).

## Las piezas
- **`src/main/core/toca.ts`:** `leerToca(texto, carpeta)`, `compartido(a, b)` y `choquesDeFrentes(frentes)`.
- **`src/main/core/control/toca.ts`:** la regla `toca`.
- **`src/main/app/mapa.ts`:** `toca` y `choques` en cada frente.
- **`src/renderer/secciones/proyecto/Mapa.tsx`:** `ALaVez`, debajo de la cabecera del frente.
- **El framework:** `SKILL.md` › La ruta de un frente (Lo que toca), `referencias/modulos.md`, `plantillas/modulo/estado.md` y `novedades.md`.

# Parte 3 — Dos frentes del mismo proyecto a la vez (T-157)

**Fecha:** 2026-12-03
**Estado:** cerrado (las decisiones, en D-254)
**Base:** `definicion.md` › Parte 3 y D-248 (la A de Q-368), `ux.md` › Parte 3, D-021, D-222 y D-224; `src/main/infra/sincronia.ts` y `src/main/app/conversacion.ts`.

## Las decisiones
1. **La copia es un `git worktree`** en `<datos de Iridium>/copias/<proyecto>/<frente>` (los nombres hechos seguros para carpeta), con la rama `paralelo/<frente>` salida de la rama actual del proyecto, que se anota como su **base**. Lo de las copias se guarda en `copias.json` de los datos de Iridium (proyecto, frente, carpeta, rama, base, cuándo, último resultado de juntar); al abrir Iridium se compara con `git worktree list` y una copia que ya no está se muestra como «La copia ya no está» (PA-9). La rama `paralelo/…` no se sube a GitHub: lo que sube es la base después de juntar (D-222).
2. **Una conversación por carpeta, como hoy.** `Conversaciones` ya lleva una sesión por ruta: la de la copia es su carpeta, así que la conversación del frente sale sin cambiar el motor (Claude guarda su historial por carpeta; Codex, también). Lo que cambia es saber de qué proyecto es una ruta: `copias.deQuien(ruta)` lo responde, y lo usan el avance solo (un proyecto con la IA de una copia trabajando cuenta como «con una sesión en marcha»), la tarjeta de Inicio («2 trabajando») y la Bandeja (los puntos del selector). La ventana le pasa a `Conversacion` la ruta elegida en el selector; las secciones siguen con la del proyecto.
3. **Lo que se le dice a la IA de la copia.** `instruccion(ruta)` suma, para una copia: «Trabajás en una copia del proyecto para el frente <F>, en paralelo con otras IA» y la regla del framework que eso activa (punto 6). El primer mensaje, al abrirla: «En paralelo: seguí con el Próximo paso del frente <F> (`docs/modulos/<f>/estado.md`). Es una copia nueva: si el proyecto usa dependencias, instalalas primero (`scripts.md`).» Continuar en esa conversación manda lo mismo sin lo de las dependencias.
4. **Los números los da Iridium** (ajustado en PA-I4: un script de PowerShell, no Node; el candado, un archivo; ver D-254 › Ajuste) con un comando que cualquier IA corre desde la terminal: `iridium-numero D` (o `Q`, `T`) devuelve el siguiente, `D-255`, y lo anota. Es un script chico que Iridium deja en sus datos (`herramientas/iridium-numero.cmd` y su `.mjs`, corrido con el ejecutable de Iridium como Node solo dentro del `.cmd`, para no tocar el entorno de la sesión, que puede abrir otra app de Electron en sus pruebas). La sesión recibe la carpeta en el `PATH` y la línea exacta en su instrucción. El script:
   - identifica el proyecto por su repositorio común (`git rev-parse --git-common-dir`), así el proyecto y sus copias comparten la cuenta; sin git, por la carpeta;
   - toma un candado (una carpeta `numeros/<id>.lock`, creada o esperada hasta 5 s; uno de más de 10 s se considera abandonado);
   - el siguiente es el mayor entre lo ya dado (`numeros/<id>.json`) y lo que hay escrito en el proyecto y en cada copia (`estado.md` y los de los frentes, `respuestas/`, `decisiones.md`, `trabajo.md`), más uno. Leer también lo escrito cubre lo que alguien numeró a mano o desde otra PC.
   Lo usan **todas** las sesiones de Iridium, no solo las de una copia (la del proyecto podría sacar el mismo número que una copia sin juntar), y también Iridium cuando escribe una idea en `trabajo.md` (`ideas.ts`). Sin el comando (una sesión fuera de Iridium), la regla de siempre: el más alto + 1.
5. **Juntar, sin tocar la carpeta del proyecto mientras haya algo que resolver.** Al terminar un turno de la IA de la copia (y en cada vuelta de la vigía de D-222, para lo que quedó esperando):
   1. En la copia, `git merge <base>`: trae lo del proyecto. `decisiones.md` y `trabajo.md` se juntan **sumando** (`merge=union`, escrito en `.git/info/attributes` del proyecto: vale para sus copias y no se commitea ni cambia el proyecto). Si choca otra cosa, `merge --abort` y queda «No se pudo juntar» con los archivos (PA-8).
   2. En el proyecto, `git merge --ff-only paralelo/<frente>`: como la copia ya tiene todo lo del proyecto, es solo avanzar. Se hace solo con la IA del chat del proyecto quieta; si git no puede (lo que trae pisaría cambios sin commit), no toca nada y vuelve a probar en la próxima vuelta. Si la base se movió entre los dos pasos, se repite el 1.
   3. La sincronía de D-222 sube la base como siempre. Lo juntado se anota en `copias.json` (cuándo, cuántos commits) para Git y para el punto 7.
   Antes de cada turno de la IA de la copia se hace solo el paso 1, para que vea las respuestas y lo nuevo del proyecto.
6. **El framework** (en el mismo cambio que su lector y su control, D-086), una sección «En una copia en paralelo» de `SKILL.md`:
   - los números, siempre con `iridium-numero` si la instrucción lo nombra;
   - en una copia: el `estado.md` general no se toca; las `Q-n` van a «Preguntas abiertas» del `estado.md` del frente (con `Frente:`), y lo hecho, a su «En qué estamos»; en `decisiones.md` y `trabajo.md` solo se agrega al final y se cambian los `T-n` del frente; cada turno cierra con un commit (sin él no hay qué juntar);
   - en el chat del proyecto, al empezar, si la instrucción dice que se juntaron frentes en paralelo, pasar a «En qué estamos» general lo que cerraron y ponerlos al día en «Módulos».
   La Bandeja y la tarjeta ya leen las `Q-n` de los `estado.md` de los frentes (`esDocumentoDeEstado`); lo nuevo del lector es que **un mismo número en dos documentos** hoy se esconde (se muestra el primero): el control lo marca (regla `preguntas`, «Q-n repetida en …») y también una `D-n` repetida (regla nueva en `decisiones`), como ya hace con los `T-n`. Novedad: «Los números los da Iridium», `Solo si:` nada (vale para todos).
7. **El chat del proyecto se pone al día.** Mientras haya juntados que el `estado.md` general todavía no cuenta (juntados después del último commit que lo cambió), `instruccion(ruta)` del proyecto suma: «Se juntaron los frentes en paralelo Biblioteca y Avisos: pasá a `estado.md` general lo que cerraron (su `estado.md` › En qué estamos)».
8. **Trabajar en paralelo, cuándo se ofrece** (PA-6): lo calcula `core/paralelo.ts` con lo que ya da el mapa (`toca`, `choques`, D-233) más las copias abiertas y «A la vez» (`config.json` › `avanceSolo.aLaVez`, el mismo número: es cuántas IA trabajan a la vez sin vos). Los cambios sin commit se miran con `git status` contra lo que toca el frente; los documentos generales con cambios no frenan (se juntan sumando o no los toca la copia).
9. **Terminar** (PA-9): con la IA de la copia quieta, sin cambios sin commit y la rama ya contenida en la base (`merge-base --is-ancestor`), Iridium borra la carpeta (`rm` de Node), `git worktree prune` y `git branch -d`; no `git worktree remove`, que en Windows entra en los enlaces de carpeta de `node_modules` y borra lo del otro lado (PA-I5). Si no, dice qué falta. **Descartar la copia** usa `--force` y `-D`, con confirmación. La conversación queda en Anteriores del proyecto: `lista(ruta)` del proyecto suma las de sus copias terminadas, que se anotan en `copias.json` al terminar (Claude las guarda por la carpeta de la copia, que ya no existe; se abren igual, solo para leer).
10. **El avance solo** no toma un frente con copia abierta ni uno que choca con él (la fila los saca), y trata como «con una sesión en marcha» al proyecto mientras trabaja la IA de alguna de sus copias. Que tome frentes en paralelo él mismo es la parte 4 (D-271, D-274).
11. **Novedades (D-253):** los commits de una copia se hicieron en esta PC, pero en el `reflog` de la base entran por el avance rápido (`merge`), no como `commit`. Lector de Novedades: suma el `reflog` de las ramas `paralelo/…` mientras existan y lo anotado en `copias.json` al juntar. Se avisa en `modulos/novedades/estado.md`.

Descartado: que Iridium junte en la carpeta del proyecto (con un choque a medias quedaría el proyecto roto mientras el usuario trabaja); un driver de juntar propio para `estado.md` (la copia no lo toca, así no hace falta); un servidor MCP para los números (es lo que se elige en Q-380 con T-118: si sale, el comando pasa a ser una de sus herramientas y la regla del framework no cambia); bloques de números por frente (la B de Q-368); subir las ramas `paralelo/…` (es trabajo de esta PC; con dos PC, cada una tiene sus copias).

## Los datos
**`copias.json`** (datos de Iridium, `version: 1`):
```
{ version: 1, copias: [{ proyecto, frente, carpeta, rama, base, desde,
    juntado?: { cuando, commits }, choca?: { cuando, archivos[] } }],
  terminadas: [{ proyecto, frente, carpeta, cuando, conversaciones[] }] }
```
**Ajuste (PA-I6):** cada copia y cada terminada suman `hechos: string[]` (los commits juntados, para Novedades) y las terminadas guardan su `juntado` (para el punto 7 después de terminar).
**`numeros/<id>.json`:** `{ Q: 381, D: 254, T: 179 }`, lo último dado. **`.git/info/attributes`** del proyecto: `docs/decisiones.md merge=union` y `docs/trabajo.md merge=union`.

## Las piezas
- **`src/main/core/paralelo.ts`:** `nombreDeCopia`, `puedeIrEnParalelo(frente, mapa, copias, aLaVez, sucios)` con su motivo, `siguienteNumero(dados, escritos, tipo)` y `mayoresEscritos(textos)`.
- **`src/main/infra/copias.ts`:** crear, listar y borrar la copia (`git worktree`), `copias.json`, `info/attributes` y `juntar(copia)` (los pasos 1 y 2).
- **`recursos/herramientas/iridium-numero.mjs`** y su `.cmd`, que Iridium copia a sus datos al abrir; `src/main/infra/numeros.ts`, lo mismo para lo que numera Iridium.
- **`src/main/app/paralelo.ts`:** `Paralelo` (empezar, terminar, descartar, juntar al terminar un turno y en la vigía, `deQuien(ruta)`), el IPC y la instrucción de cada sesión.
- **`src/main/app/conversacion.ts`:** `lista` con las terminadas; `instruccion` con los puntos 3 y 7. **`src/main/app/avance.ts`:** el punto 10. **`src/main/app/ideas.ts`:** el número de Iridium.
- **El control:** `preguntas` (repetida) y `decisiones` (nueva). **El framework:** `SKILL.md`, `referencias/modulos.md` y `novedades.md`.
- **La ventana:** `secciones/proyecto/Mapa.tsx` (Trabajar en paralelo y su motivo), `Conversacion.tsx` y `VistaProyecto.tsx` (el selector y la ruta elegida), `Git.tsx` (lo juntado y lo que choca), `proyectos/Tarjeta.tsx` («2 trabajando»). Con piezas que ya existen (PZ-8, el punto de estado, los botones): el paso 6 (UI) no hace falta.

## Probar sin esperar
- **Vitest:** `puedeIrEnParalelo` con cada motivo; `siguienteNumero` con lo dado, lo escrito y lo de una copia más alto; el script con dos procesos pidiendo a la vez (diez pedidos, diez números distintos y seguidos) y un candado abandonado; con repositorios temporales (Alfa con una copia): crear, que el proyecto no cambie, juntar con `decisiones.md` y `trabajo.md` agregados en las dos (quedan las dos entradas), un choque de verdad (el proyecto intacto y el motivo), el avance rápido que espera a un cambio sin commit, terminar (borra) y con algo sin juntar (no borra); el control con una `Q-n` y una `D-n` repetidas.
- **Playwright** con el motor falso: Trabajar en paralelo en Frentes, el selector con las dos conversaciones, una que trabaja mientras la otra se ve, la `Q-n` del frente en la Bandeja después de juntar y Terminar en paralelo.
- **Las pruebas de dos copias a la vez** (pregunta abierta de la definición): correr `pnpm test` y `pnpm e2e` en el proyecto y en una copia al mismo tiempo, con Iridium como proyecto; si se molestan (puertos, carpetas temporales), se dice en la instrucción de la copia qué no correr a la vez.
- **El usuario**, con una `Q-n` de prueba al terminar: un frente en paralelo de un proyecto de prueba mientras usa el chat del proyecto.

## Las iteraciones
| ID | Qué se construye | Cómo se prueba |
|---|---|---|
| PA-I4 | Los números (punto 4) y el framework (punto 6): el comando, Iridium numerando sus ideas con él, la sección de `SKILL.md`, el control de lo repetido y la novedad | Vitest del script y de las reglas; el control sobre este repo |
| PA-I5 | Las copias (puntos 1, 2, 3, 5, 8 y 9): Trabajar en paralelo, el selector, juntar y terminar (PA-6 a PA-9) | Vitest con repositorios temporales; Playwright; las pruebas de dos copias a la vez |
| PA-I6 | Lo que se pone al día (puntos 7, 10 y 11) y la calidad de la parte 3; la `Q-n` de prueba | Vitest; Playwright; la prueba del usuario |

## Riesgos
- **`merge=union` en un cambio en el medio:** si dos IA cambian el mismo `T-n` (no debería: cada una cambia los de su frente), quedan las dos versiones de la línea. El control lo ve como un `T-n` con dos `Estado:` y lo marca.
- **El `.cmd` desde las terminales de cada IA:** Git Bash (Claude) y PowerShell (Codex) lo corren por su nombre si está en el `PATH`; se comprueba en PA-I4 con las dos IA. Si una no puede, la instrucción da la ruta entera.
- **Disco:** cada copia es el proyecto entero sin `.git` (en Iridium, unos MB) más sus dependencias; con pnpm, enlaces. Se mide en PA-I5.
- **Una sesión que no usa el comando:** saca el más alto + 1 de su carpeta y puede repetir uno de otra copia; el control lo marca al juntar y la regla de siempre lo arregla (se renumera el más nuevo).

# Parte 4 — El avance solo abre frentes en paralelo (T-189)

**Fecha:** 2026-12-05
**Estado:** cerrado (las decisiones, en D-274)
**Base:** D-271, `ux.md` › Parte 4; el motor de las partes 1 y 3 (D-229, D-254): `src/main/app/avance.ts`, `src/main/core/avance.ts`, `src/main/app/paralelo.ts`, `src/main/core/paralelo.ts`.

## Las decisiones
1. **Dónde va cada paso.** El motor deja de pensar en «un paso por proyecto» y piensa en **lugares**: la carpeta del proyecto o una copia nueva. Un paso va:
   - **en la carpeta**, como hoy, si no trabaja nada ahí (ni una sesión tuya ni una suya). Si el proyecto tiene copias trabajando, solo un paso de un frente con «Toca» que no choca con ellas (ya lo filtra `frentesFueraDelAvance`); la Bandeja, ponerse al día, la revisión y el Núcleo esperan a que el proyecto quede sin copias trabajando, porque tocan lo de todos;
   - **en una copia nueva** si en la carpeta trabaja un paso **del avance** de un frente F con «Toca», el paso es de otro frente G con «Toca», G no choca con F ni con las copias abiertas del proyecto, y `puedeIrEnParalelo(G, …)` dice `puede` (git, sin cambios sin commit en lo que toca G, el tope de copias). Una sesión tuya en la carpeta no deja abrir copias: no se sabe qué toca.
   Nunca dos pasos en el mismo lugar. El proyecto que usás en Iridium (D-229 › 4) sigue afuera entero, con copias o sin ellas.
2. **La fila.** `fila()` ya no saca un proyecto por tener una sesión: arma, por proyecto, qué lugar tiene libre y con qué condición (`LugarLibre`: `carpeta`, `carpeta-sin-chocar` o `copia` con los frentes con que no puede chocar, o ninguno), con una regla pura nueva `lugarDe(proyecto, enMarcha, copias, frentes)` en `core/avance.ts`. Los candidatos que no entran en su lugar se sacan antes de elegir: `elegirPaso` no cambia (el orden de siempre, PA-10). El paso elegido lleva `enCopia: boolean`.
3. **A la vez, uno solo para todo.** `enCurso` pasa a ir por **lugar** (la carpeta del proyecto o la de la copia) y guarda su proyecto: `puedeMirar` cuenta todos los suyos contra «A la vez», y las reservas suman todos. Las copias abiertas a mano ya cuentan en el tope de copias (`puedeIrEnParalelo`); además, su IA trabajando cuenta como «sesión tuya» (como hoy, por `fueraDelAvance › trabajando`). Una mirada sigue tomando a lo sumo uno nuevo (D-229 › 1): el segundo frente de un proyecto entra a la mirada siguiente, con el uso releído.
4. **Abrir la copia.** `Paralelo.abrirParaElAvance(proyecto, frente, frentes)`: lo mismo que `empezar` (la misma fila por proyecto, los mismos controles, `crearCopia`) sin mandar mensaje, y con `porAvance: true` en `copias.json`. El motor arranca la sesión en la carpeta de la copia con el mensaje del paso (`textoDe(e)`) más la línea de las dependencias de `mensajeDeCopia` (es una copia nueva); la instrucción de la copia sale sola (`instruccion(ruta)` la reconoce por `deQuien`). Antes de arrancar no hace falta `sincronia.alDia` ni `antesDeTurno`: la copia sale de la base recién. Si crearla falla, el paso queda anotado como tomado (no se insiste en 12 horas) con `resultado: 'fallo'`, y no entra al aviso.
5. **El renglón del avance.** En `arranques.json`, `proyecto.ruta` sigue siendo la del proyecto (así la clave de «no repetir en 12 horas», la tarjeta y el aviso no cambian) y suma `copia?: string`, la carpeta de la copia. Lo terminado se busca por `cuando`, como hoy.
6. **Cerrarla sola.** Al terminar la sesión de una copia `porAvance` (en `terminado()`), el motor llama a `Paralelo.cerrarDelAvance(carpeta)`: junta (`juntarUna`, que ya corre al terminar el turno; espera a que termine) y, si `faltaParaTerminar` da `null`, `terminar(carpeta)`, que deja la conversación en Anteriores (ya marcada «Empezada sola» por el `motivo: 'avance'`). Si falta algo, no hace nada: queda ámbar con lo de PA-9. La vigía de cada minuto (`vuelta()`) prueba lo mismo con las copias `porAvance` quietas, para lo que esperaba a tu chat o quedó de antes de cerrar Iridium. Si le escribiste a la conversación de la copia (la ficha pierde `avance`, PA-I2), `porAvance` pasa a `false`: la copia es tuya y se cierra con Terminar.
7. **El ajuste.** `config.json` › `avanceSolo.frentesEnParalelo` (si falta, `true`: D-271 lo pidió así). Apagado, `lugarDe` solo da `carpeta` (como hoy).
8. **Lo que se ve.** `FichaSesion` ya trae `avance` por sesión y la tarjeta ya junta las de las copias (`deQuien`): la tarjeta suma el caso «todas del avance» (`▶ N avanzando solas · a, b`) y el título con una línea por sesión; la cabecera de Inicio ya cuenta fichas con `avance`. El selector suma el robot de T-168 a una copia `porAvance`. El aviso al volver suma «en paralelo» con `copia` en el renglón y «no se pudo juntar» si `copias.json` la tiene con `choca`. **Frenar el avance** detiene todas las sesiones del avance del proyecto (la carpeta y sus copias).
9. **Las pruebas de dos IA a la vez.** En PA-I5 se vio que dos suites de Vitest enteras a la vez fallan por tiempo, no por pisarse. Con dos IA del avance en el mismo proyecto va a pasar: la instrucción de las sesiones de un proyecto con otra IA trabajando (la carpeta o una copia) suma «Otra IA trabaja en paralelo en este proyecto: si una prueba falla por tiempo, volvé a correr solo esa antes de buscar el error». Si con eso no alcanza, se ve en la prueba (un turno para las pruebas enteras).
10. **No espera Q-401.** Que dos IA quieran la PC a la vez ya puede pasar con dos proyectos (parte 1); con esto pasa más seguido, pero lo resuelve Paridad (T-166) para todas las sesiones. La construcción no la espera.

Descartado: que todo paso de un frente vaya siempre en una copia, aun con la carpeta libre (cada paso pagaría crear la copia e instalar las dependencias, y la carpeta quedaría sin usar); preferir otros proyectos antes que abrir una copia (con varios proyectos con pasos, las copias casi no se abrirían, y D-271 las pidió justo para el proyecto con mucho por hacer); guardar la copia para el próximo paso del frente (copias olvidadas ocupando disco; se mide en la prueba cuánto cuesta crearla); abrir copias en el proyecto que usás.

## Los datos
**`config.json` › `avanceSolo`:** `frentesEnParalelo: true` (nuevo).
**`copias.json`:** cada copia suma `porAvance?: boolean`.
**`arranques.json`**, renglón `avance`: `copia?: string` (nuevo).

## Las piezas
- **`src/main/core/avance.ts`:** `LugarLibre` y `lugarDe(…)`; `PasoSolo.enCopia` (lo pone la fila); el ajuste `frentesEnParalelo` en los valores de entrada.
- **`src/main/app/avance.ts`:** `enCurso` por lugar con su proyecto; `fila()` con `lugarDe` y los frentes de cada proyecto (con `toca` y `choques`, de `frentesDelMapa`); `empezar()` con la copia (dependencias nuevas `abrirCopia` y `cerrarCopia`); `terminado()` cierra las copias del avance; **Frenar** por proyecto.
- **`src/main/app/paralelo.ts`:** `abrirParaElAvance`, `cerrarDelAvance`, `porAvance` en la vuelta y al escribirle el usuario; la línea de la instrucción del punto 9. **`src/main/core/paralelo.ts`:** `porAvance` al leer y escribir `copias.json`.
- **`src/main/ipc/puente.ts`:** pasar al motor las copias y los frentes del mapa; Frenar el avance por proyecto.
- **La ventana:** `marco/ajustes/AvanceSolo.tsx` (el interruptor y la nota de «A la vez»), `secciones/proyectos/Tarjeta.tsx` (el pie con varias), `Conversacion.tsx` (el robot en el selector), `marco/Avisos.tsx` («en paralelo»).

## Probar sin esperar
- **Vitest:** `lugarDe` con cada caso (carpeta libre; un paso del avance de F en la carpeta y G que no choca → copia; G que choca, G sin «Toca», la Bandeja o el Núcleo → nada; tu sesión en la carpeta → nada; una copia trabajando y la carpeta libre → solo un frente que no choca; el interruptor apagado → como hoy). `AvanceSolo` con reloj falso, carpetas temporales y un `Paralelo` falso: Alfa con Galería y Avisos que no chocan, «A la vez» en 2: toma Galería en la carpeta, a la mirada siguiente Avisos en una copia; con 1, no abre la copia; al terminar Avisos, cierra la copia; con la copia que no se pudo juntar, no la cierra ni toma Avisos. Con repositorios temporales: `abrirParaElAvance` y `cerrarDelAvance` de verdad (se junta y se borra; con un cambio sin commit, queda).
- **Playwright** con el motor falso: Ajustes con el interruptor; Alfa con «▶ 2 avanzando solas» y el selector con la copia y su robot; al terminar, la copia en Anteriores.
- **El usuario**, con la `Q-n` de prueba (el paso de la ruta «Probar el avance solo con frentes en paralelo»): una noche con el avance prendido en un proyecto con dos frentes `sola` que no chocan.

## Las iteraciones
| ID | Qué se construye | Cómo se prueba |
|---|---|---|
| PA-I8 | El motor (puntos 1 a 7, 9 y 10): dónde va cada paso, abrir y cerrar la copia del avance, el ajuste (PA-10, PA-11) | Vitest de `lugarDe`, del motor y de las copias con repositorios temporales |
| PA-I9 | Lo que se ve (punto 8): el interruptor, la tarjeta con varias, el robot en el selector, el aviso y Frenar por proyecto (PA-12) | Playwright; la `Q-n` de prueba |

## Riesgos
- **Más uso de golpe en un solo proyecto:** lo frenan las mismas reservas y topes de la parte 1; nada nuevo.
- **Juntar mientras la carpeta trabaja:** el paso de la carpeta no deja avanzar el proyecto (`--ff-only` espera a que la carpeta quede quieta, D-254 › 5): lo de la copia llega al proyecto cuando termina el paso de la carpeta. La copia se cierra recién ahí; mientras, ocupa un lugar de «A la vez». Si molesta, el motor puede no abrir otra copia en un proyecto con una esperando.
- **Las dependencias en cada copia:** cada paso en una copia instala las suyas (en Iridium, un minuto y unos 400 MB, que se borran al cerrar). Se mide en la prueba; si pesa, se guarda la copia (lo de «Lo que no entra»).
- **Dos IA que cambian el mismo `T-n`:** la de la carpeta puede cambiar un `T-n` del frente de la copia (en la revisión no, porque no va con copias trabajando; en un paso de su frente, no debería). `merge=union` deja las dos líneas y el control lo marca, como en la parte 3.

# Parte 5 — El enjambre (T-197, D-284, D-286)

## Las decisiones
1. **Es el mismo motor** (`AvanceSolo`) en otro modo, no un motor aparte: `enjambre(true)` anota desde cuándo y mira enseguida; `enjambre(false)` lo termina. Mientras dura, `tomar()` decide con `ajusteDelEnjambre(ajuste)` (`core/avance.ts`): prendido, sin horario, sin «Solo cuando no uso Iridium», «A la vez» = el tope del enjambre y, sin ningún tamaño elegido, todos. Lo demás (lo libre del período, la semana, las reservas, los apagados, el proyecto que usás, `quieto`, el modelo) no cambia.
2. **Toma hasta llenar el tope en una mirada**: con el enjambre, `mirar()` repite `tomar()` mientras tome algo (`tomar` devuelve si tomó). Sin él, uno por minuto como siempre.
3. **Termina solo**: una mirada del enjambre que no tomó nada y sin pasos suyos trabajando lo termina, con el motivo (`listo`, `nada`, `quieto`) y cuántos tomó; la ✕ (`a-mano`) no corta lo que trabaja.
4. **La revisión no espera el día** mientras dura: cuenta como hecha solo la de este enjambre. Sigue yendo solo si hay algo para revisar.
5. **Las copias en paralelo** usan el tope del enjambre en vez de «A la vez» mientras dura (`Paralelo.aLaVez`).
6. **El tope** es `avanceSolo.enjambre` en `config.json` (1 a 6, de entrada 4; un archivo de antes toma 4). Se elige en el cuadro de **Enjambre ahora**, no en Ajustes.
7. **El proyecto que usás** (D-287): con el enjambre, `lugarDe` le da una copia (`ocupa` vacío) en vez de nada, así solo van sus frentes que dicen qué toca y no chocan con una copia abierta; y `leerParaElAvance` lee también el proyecto con tu chat trabajando.
8. **Las miradas no se pisan**: `mirar()` devuelve la mirada en curso si ya hay una (antes salía sin esperar).

## Las piezas
- `core/avance.ts`: `ajusteDelEnjambre`, `LIMITES_AVANCE.enjambre`, `AJUSTE_AVANCE_INICIAL.enjambre`.
- `app/avance.ts`: `enjambre()`, `estadoEnjambre()`, `enjambreActivo`, el aviso `alEnjambre`.
- `ipc/puente.ts`: los canales `enjambre:leer`, `enjambre:poner` y `enjambre:cambio`; el tope de las copias.
- `renderer/secciones/proyectos/Enjambre.tsx`: el botón y el cuadro, con piezas que ya existen (botón, cuadro, campo).

## Las iteraciones
- **PA-I10:** todo lo anterior, con sus pruebas (`tests/pa10-enjambre.test.ts`, `tests/e2e/pa10-enjambre.spec.ts`).
