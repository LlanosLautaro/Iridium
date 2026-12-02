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
