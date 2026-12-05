# Propuesta del módulo: Pantallas por hito

**Fecha:** 2026-12-05
**Tipo:** sección (vistas que se abren desde Docs y desde la Bandeja; no es una sección nueva de la barra)

> Paso 1 del frente (equivale a los hitos 0 y 1). Abierto con T-94 en la pasada por las ideas (D-272). Lo que tenés que elegir va en Q-410.

## Qué problema resuelve
Hoy, cuando la IA escribe una parte larga de un hito que tenés que revisar, la leés en Docs y la contestás con una pregunta. Con la clasificación MoSCoW del hito 2 se nota: son veinte o treinta casos repartidos en Must, Should, Could y Won't; para mover uno de columna tenés que escribirlo en «Otro» («pasá la exportación a Should y la sincronía a Won't»), la IA lo interpreta y lo reescribe. Es lento, se presta a malentendidos y no ves el tablero entero mientras decidís.

La idea del usuario (T-94): para algunas partes de algunos hitos, una pantalla hecha a medida, donde corregís con las manos (arrastrar un caso entre columnas) y lo que dejás queda escrito en el documento.

## Por qué ahora
- **Iridium ya lee las secciones de los documentos** (Docs, D-035) y escribe archivos del proyecto con formato (las respuestas, las ideas de `trabajo.md`): una vista que lee una sección y la escribe de vuelta usa lo mismo.
- **Cada proyecto nuevo pasa por el hito 2**, y ahí es donde más se corrige: es el primer lugar donde se nota.
- **No frena a nadie:** no toca lo que cambian otros frentes, salvo Docs y la Bandeja, donde se abre.

## Qué partes de los hitos ganan con una pantalla propia
Gana una pantalla cuando la sección es **una lista de cosas que el usuario reordena o reparte** (no un texto para leer) y cuando hoy la corrección se escribe a mano en «Otro». Las candidatas, de más a menos valor:

| # | Pantalla | Hito y sección | Qué hacés ahí | Valor | Tamaño |
|---|---|---|---|---|---|
| 1 | **Tablero MoSCoW** | 2 · `02-definicion.md` › Funcionalidades | Ves las columnas (Must, Should, Could, Won't y las que el proyecto sume) y arrastrás cada caso; uno en Won't pide su motivo; uno se puede mandar a Ideas como «para después» | Alto: se corrige en todos los proyectos y hoy es lo más incómodo | mediano |
| 2 | **Perfil del proyecto** | 2 · `perfil-proyecto.md` | El cuestionario como formulario: cada pregunta con sus opciones y «no sé todavía»; el nivel de protección se ve calculado al lado | Medio: hoy son varias `Q-n` sueltas; ya estaba pensado como «formulario de arranque» (D-010) | mediano |
| 3 | **Historias por prioridad** | 4 · `04-ux.md` › Historias de usuario | Las `H-n` en una lista que ordenás arrastrando, y cuáles entran en la primera versión | Medio: parecido al MoSCoW; reusa el tablero | chico, después del 1 |
| 4 | **Verificación de historias** | 8 · `08-calidad.md` › Verificación de historias | Cada `H-n` con su casilla y su nota, como una prueba | Bajo: la prueba de la Bandeja (W-6) ya hace casi esto | chico |
| 5 | **Métricas de rendimiento** | 8 y 10 · una tabla de mediciones | Gráficos de los tiempos medidos (arranque, cambio de sección) a lo largo de las versiones | Medio, pero distinto: solo mira, no corrige; necesita que las mediciones se guarden con un formato fijo, que hoy no existe | mediano |

**No ganan una pantalla:** la idea, la exploración, la arquitectura y los textos largos (se leen, Docs alcanza); el portón y las iteraciones (ya están en Frentes); las decisiones (ya tienen su `Q-n`).

Recomiendo **empezar por el tablero MoSCoW** y hacerlo de forma que el 3 (las historias) lo reuse. El perfil, después. Las métricas, como algo aparte, cuando haya mediciones con formato (T-187 está midiendo y puede dar ese formato).

## Cómo se ve el tablero MoSCoW (borrador)

```
02-definicion.md › Funcionalidades                    [Ver como texto] [Guardar]
┌ Must · 6 ──────────┬ Should · 4 ────────┬ Could · 3 ─────────┬ Won't · 2 ──────────┐
│ ▪ Ver proyectos    │ ▪ Exportar a PDF   │ ▪ Tema claro       │ ▪ Sincronía         │
│ ▪ Conversación     │ ▪ Atajos           │ ▪ Sonidos          │   motivo: el MVP es │
│ ▪ Preguntas Q-n    │ ▪ Buscar           │ ▪ …                │   local             │
│ ▪ …                │ ▪ …                │                    │ ▪ …                 │
│                    │                    │                    │                     │
└────────────────────┴────────────────────┴────────────────────┴─────────────────────┘
 Para después (va a Ideas): ▪ Plantillas por tipo                          [soltá acá]
 3 cambios sin guardar: Buscar → Should · Sincronía → Won't · Plantillas → Ideas
```

- Cada caso es una tarjeta con su primera frase; el resto (los códigos, las notas) se ve al pasar el mouse y se conserva tal cual al moverlo.
- Las columnas salen de los `###` de la sección, así un proyecto con una columna propia («Aparte, puede ir primero», como Iridium) la ve igual.
- Se mueve también con el teclado (elegir el caso y las flechas), no solo arrastrando.
- Abajo, la lista de cambios sin guardar: se ve qué vas a escribir antes de escribirlo, y se puede deshacer uno.

## Cómo se escribe de vuelta en el documento
Lo importante: que lo que dejás en el tablero quede en el documento, y que la IA se entere para poner al día lo que depende de eso (el párrafo del MVP, el fuera de alcance, las decisiones).

| | Cómo | A favor | En contra |
|---|---|---|---|
| **A) Iridium escribe el documento** | Al guardar, mueve las líneas entre los `###` de la sección, sin tocar el resto del archivo | Lo ves escrito al instante en Docs | La IA no se entera: el párrafo del MVP puede quedar diciendo otra cosa |
| **B) Solo como respuesta** | El tablero arma la respuesta de una `Q-n` («Buscar → Should; Sincronía → Won't, porque…») y la IA la aplica al procesarla | La IA hace todos los cambios juntos y los registra | El documento no cambia hasta que la IA trabaje; si cerrás el tablero, no ves lo que dejaste |
| **C) Las dos** (recomendada) | Iridium escribe el documento al guardar **y** deja la lista de cambios como respuesta (si vino de una `Q-n`) o la cita en la conversación (si lo abriste desde Docs, D-196) | Lo ves escrito enseguida y la IA se entera y pone al día lo que depende | Un poco más de trabajo: Iridium tiene que escribir una sección sin romper el formato (el control lo revisa) |

En las tres, **Iridium solo mueve líneas** entre columnas y agrega el motivo de un Won't: no reescribe el texto de un caso. Si el documento cambió afuera mientras tenías el tablero abierto, avisa y no pisa nada (como la Bandeja hoy).

## Cómo encaja con Docs y la Bandeja

| | Dónde se abre | A favor | En contra |
|---|---|---|---|
| **A) Desde la Bandeja** | La IA deja una `Q-n` («Revisá la clasificación») y el tablero es su formulario | Se usa justo cuando la IA lo pide; la respuesta llega por el camino de siempre | Si querés corregir otro día, sin pregunta, no hay cómo |
| **B) Desde Docs** | En la sección Funcionalidades de `02-definicion.md`, un botón **Abrir como tablero** | Siempre a mano | La IA no lo pide: tenés que acordarte de que existe |
| **C) Los dos** (recomendada) | El mismo tablero: en la Bandeja como formulario de la `Q-n`; en Docs, el botón en la sección | Lo pide la IA cuando hace falta y lo tenés siempre | Nada importante: es la misma pantalla en dos lugares |

En la Bandeja, el tablero no entra en el renglón de la pregunta: la pregunta muestra un resumen («15 casos en 4 columnas») y **Abrir el tablero**, que lo abre grande; al guardar, la pregunta queda respondida.

## Lo que cambia en el framework
Por la regla de este proyecto (D-086, D-092), el formato nuevo va en el mismo cambio que el lector, el control y sus pruebas:
- **Una línea nueva en una `Q-n`** para pedir una pantalla: por ejemplo `Pantalla: tablero · 02-definicion.md › Funcionalidades`. El control la revisa (que la sección exista y tenga el formato del tablero).
- **El formato de la sección**, que ya existe en la plantilla del hito 2 (un `###` por columna, un `-` por caso, el Won't con ` — motivo`): queda escrito como el formato que lee el tablero, y el control avisa si un `02-definicion.md` no lo cumple.
- **La referencia del hito 2** dice que, al terminar la clasificación, la IA deja la `Q-n` con el tablero en vez de pedir la corrección en texto. Va con su novedad del framework.

## Por qué es un módulo y no una funcionalidad
- [ ] Dominio propio que requiere investigación (poco: cómo se arrastra con teclado y cómo hacen los tableros conocidos, nada de terceros)
- [x] Flujos de UX propios (el tablero, el perfil como formulario, cómo se guarda y cómo se entera la IA)
- [x] Ritmo de avance propio (una pantalla por vez, cuando la pidas)
- [ ] Se activa, instala o distribuye por separado

Es un frente porque son varias pantallas con una misma forma de leer y escribir los documentos; la primera es una funcionalidad mediana.

## Alternativas
- **No hacer pantallas:** seguir corrigiendo con «Otro». Cero trabajo; el hito 2 sigue siendo lento de revisar.
- **Una `Q-n` por caso dudoso:** la IA pregunta solo los casos en duda, como decisiones. Sirve para pocos casos, no para ver el tablero entero.
- **Un plugin del proyecto** (`.iridium/plugins/`, D-262): un plugin puede tener su propia pantalla, pero sería uno por proyecto y no tiene la Bandeja; las pantallas por hito son de todos los proyectos, así que van en Iridium.
- **Editar el documento a mano en Docs:** Docs es para leer (W-8); hacerlo editor es otro frente, más grande, y no da el tablero.

## Lo mínimo (si elegís lo recomendado)
1. El **tablero MoSCoW**, que lee `02-definicion.md` › Funcionalidades, se usa con mouse y teclado, y muestra los cambios sin guardar.
2. **Guardar** escribe la sección y avisa a la IA (respuesta de la `Q-n` o cita en la conversación).
3. Se abre desde la **Bandeja** (una `Q-n` con `Pantalla:`) y desde **Docs** (el botón en la sección).
4. El framework, su control y su novedad, en el mismo cambio.

## Riesgos
- **Escribir un documento de la IA desde Iridium:** si el archivo cambió mientras tanto, se pierde algo. Se evita como en la Bandeja: avisa y no pisa.
- **Documentos viejos con otro formato** (casos en una tabla, columnas con otros nombres): el tablero no los puede leer. Muestra «Esta sección no tiene el formato del tablero» y **Ver como texto**; el control le pide a la IA que la pase al formato.
- **Que la IA no ponga al día lo que depende:** por eso guardar siempre deja los cambios a la vista de la IA (opción C).

## Decisión
Seguir, empezando por el tablero MoSCoW — lo elegís en Q-410; con eso escribo la definición.
