# Diseño técnico del módulo: Novedades

**Fecha:** 2026-12-03 · **Decisiones:** D-192 (lo nuevo de una versión), D-251 (qué cuenta como visto), D-253 (de quién es cada commit y las versiones de esta PC)
> Base: `ux.md` y las maquetas `novedades-acerca` y `novedades-proyecto` (Q-375 C). No gasta uso de la IA: todo sale de git y de lo que Iridium ya anota.

## De dónde sale cada lista

### Las novedades de Iridium (Acerca de)
- **Los cambios:** los trae la versión armada, como hoy (`__ARMADO__.cambios`, `tools/armado.ts`), para que la copia instalada de la otra PC, sin el repositorio, también los sepa. Cambia qué lleva:
  - los últimos **300** commits (hoy 40), con el mensaje entero (`%B`, no solo la primera línea), para que alcance para «Versiones anteriores»;
  - solo los que cambian algo fuera de `docs/` (`git log -- . ":(exclude)docs"`): las respuestas y lo que solo toca el plan no entran (NV-H1);
  - el **número de versión** de cada commit, con la misma cuenta de `tools/version.ts` (`numeroDeVersion`): los commits desde el último que cambió el `version` del `package.json`. Se calcula al armar, recorriendo los cambios del `version` (`git log -G'"version":' -- package.json`).
- **El frente de cada cambio:** lo que va antes de «:» en la primera línea, si son una o dos palabras («OpenAI:», «En paralelo:»); si no, sin frente. La primera frase y el mensaje entero, con `primeraFrase` como hoy.
- **Las versiones:** son las que se abrieron en esta PC (la maqueta: «1.8.0 · hoy · 5»). `novedades.json` pasa a guardar, además del último commit visto, la lista de las versiones abiertas acá (`{ version, commit, fecha }`, la más nueva primero, las últimas 100). Cada cambio va en la primera versión abierta que lo trae (la de su commit o una posterior). Los commits más viejos que la primera versión anotada se agrupan por el número de su commit en una sola fila por línea (1.7, 1.6…), plegadas, bajo «Versiones anteriores» (D-253 › 3). Una versión sin cambios propios (la armaron de nuevo, o solo trajo documentos) no aparece.
- **Lo no visto:** como hoy (D-192): lo más nuevo que el último commit visto. Abrir Acerca de lo marca visto al salir (vale la A de Q-375: nada de una versión nueva pasó delante tuyo).

### Las novedades de un proyecto (su sección)
- **Los cambios:** `git log` de la rama actual, en el proceso principal (`infra/git.ts`, como el historial de Git): los últimos 200 con hash, fecha, mensaje entero y los archivos (`--name-only`). No entran los commits que solo tocan `docs/respuestas/` (las respuestas, las haya subido Iridium con `subirRespuestas` o la IA): las escribiste vos (NV-H2). A diferencia de Iridium, lo que toca documentos sí entra: en un proyecto, el plan también es una novedad.
- **El frente:** como en Iridium, del «Frente:» de la primera línea.
- **Ir a la pregunta o al documento:** si el mensaje nombra una `Q-n`, un `D-n` o una ruta de `docs/` que existe, el botón para ir (los mismos lectores que ya enlazan esos códigos en la conversación). **Ver en Git** abre ese commit en la sección Git.
- **Sin git o sin commits:** la sección no está en la barra (como Ejecutar sin `.proyecto.json`). Se sabe con lo que la tarjeta ya lee de git.

## De quién es cada commit (D-253 › 1)
Tres orígenes, de lo que esta PC ya sabe, sin escribir nada en el repositorio:
1. **Hecho en esta PC:** el `reflog` de la rama (`git reflog --format=%H%x09%gs`) tiene, para cada commit hecho acá, una entrada `commit…` (también `commit (amend)`, `commit (merge)`, `cherry-pick`, `rebase`). Lo que llegó de GitHub entra por `merge`, `pull` o `reset` (lo que usa la sincronización, D-159 y D-222), sin esa entrada. El reflog dura 90 días; un commit más viejo ya está visto.
2. **El avance solo:** al terminar un turno del avance solo (`alTerminar` ya recibe «lo tomó el avance solo»), Iridium anota los commits que ese turno hizo: las entradas `commit…` del reflog desde que empezó el turno. Se guardan en la lista `sola` del proyecto (abajo). Si en ese rato también trabajaba un chat tuyo en el mismo proyecto (En paralelo), sus commits cuentan como del avance solo: sobra un resaltado, no falta.
3. **La otra PC:** lo que no se hizo acá (no tiene su entrada en el reflog). Se muestra como **«Otra PC»**, sin su nombre: git no guarda en qué PC se hizo un commit y Iridium no lo escribe en el repositorio (D-253 › 2). Lo que hizo el avance solo en la otra PC también es «Otra PC».

Lo que se ve en la lista: el robot y «sola» (2), «Otra PC» (3), nada (1, tu chat o vos a mano).

## Dónde se guarda lo visto
- **Iridium:** `novedades.json` en los datos de Iridium (el de D-192), ahora `version: 2`: `{ commit, fecha, versiones: [{ version, commit, fecha }] }`. El de `version: 1` se lee igual, con la lista vacía (la versión de ahora queda como la primera anotada).
- **Cada proyecto:** `novedades-proyectos.json` en los datos de Iridium, de esta PC (no viaja: lo visto es de cada PC):
  `{ version: 1, proyectos: { [ruta]: { visto: { commit, fecha }, sola: [hash…] } } }`, con `sola` limitado a los últimos 500. Se escribe con `escribirAtomico`, como los demás.
- **La primera vez** que un proyecto aparece (sin entrada): se anota su último commit como visto, sin resaltar nada (como D-192 hace con Iridium). Un proyecto que se borra o se mueve deja su entrada; se limpia al leer si la carpeta ya no está.
- **Qué está sin ver** (regla pura, `compartido/novedades.ts`): los commits más nuevos que `visto` (por su lugar en la lista; si `visto` ya no está —un `reset`, otra rama—, por fecha) que **no** son de esta PC fuera del avance solo, es decir: los de la lista `sola` y los de la otra PC. Los de tu chat en esta PC entran vistos (D-251).
- **Al abrir la sección:** se lee la lista con lo no visto resaltado y se anota como visto el commit más nuevo; mientras estás ahí sigue resaltado y la próxima vez ya no (la A, con la C de D-251).

## El punto del acento
- **Ajustes y Acerca de:** al arrancar, `novedades.pendientes()` (ya existe) dice si hay algo sin ver; el marco pone el punto en el ícono de Ajustes y en la pestaña en vez del aviso flotante (`AvisoNovedades` se borra de `Avisos.tsx`).
- **Novedades en la barra del proyecto:** el proceso principal cuenta lo sin ver del proyecto abierto al abrirlo, al terminar un turno del avance solo y cuando la sincronización trae commits (los mismos momentos en que Git ya se refresca) y lo manda a la ventana. Solo el proyecto abierto: no se lee git de todos los proyectos para la barra.

## Estructura
| Pieza | Qué hace |
|---|---|
| `tools/armado.ts` | Los 300 commits fuera de `docs/`, con el mensaje entero y el número de versión de cada uno |
| `src/compartido/novedades.ts` | Reglas puras: el frente de un mensaje, las versiones con sus cambios (lo abierto en esta PC y las líneas anteriores), lo sin ver de un proyecto según `visto`, `sola` y el reflog; los tipos que ve la ventana |
| `src/main/core/git.ts` | Leer el reflog (`commit…` y lo demás) y el log con archivos |
| `src/main/infra/novedades.ts` | `novedades.json` v2 (las versiones abiertas) y `novedades-proyectos.json` (visto y `sola` por proyecto) |
| `src/main/app/novedades.ts` | Arma las dos listas; anota lo del avance solo al terminar su turno; avisa a la ventana cuánto hay sin ver del proyecto abierto |
| `src/main/ipc/puente.ts`, `src/preload/index.ts` | `novedadesIridium()`, `novedadesProyecto(ruta)`, `novedadesVistas(ruta?)` y el aviso de lo sin ver |
| `src/renderer/marco/ajustes/AcercaDe.tsx` | La lista de versiones (NV-H1) y el punto; `Avisos.tsx` deja el aviso flotante |
| `src/renderer/secciones/novedades/` | La sección del proyecto (NV-H2), debajo de Diseño en la barra (R-141) |

Piezas de UI: las de las maquetas usan lo que ya hay (filas plegables, el punto del acento, la pastilla del robot de Frentes); si al construir aparece una pieza nueva, el paso 6 la suma a `piezas.css`.

## Pruebas
- **Reglas** (`tests/q290-actualizaciones.test.ts`, se amplía): el frente de un mensaje; versiones abiertas con sus cambios, una sin cambios que no aparece, los anteriores por línea; lo sin ver con commits de los tres orígenes, `visto` que ya no está, la primera vez.
- **Disco** (repositorio de prueba en una carpeta temporal): un commit hecho acá y otro traído de un remoto falso con `merge --ff-only` se distinguen por el reflog; el turno del avance solo anota los suyos; `novedades.json` v1 se lee como v2.
- **E2E** (`pnpm e2e`, motor falso): Acerca de con versiones y el punto en Ajustes sin el aviso flotante; un proyecto con commits del avance solo resaltados, abrir la sección los deja vistos la próxima vez.

## Iteraciones
- **NV-I1 — El changelog de Iridium en Acerca de** (chico): `armado.ts`, `novedades.json` v2, Acerca de y el punto; se va el aviso flotante.
- **NV-I2 — El changelog de cada proyecto** (mediano): el reflog, lo del avance solo, `novedades-proyectos.json` y la sección con su punto en la barra.
