# Propuesta del módulo: Preguntas

**Fecha:** 2026-12-09
**Tipo:** sección (la tarjeta de una pregunta en la Bandeja y en el celular, y cómo la escribe la IA)
**Origen:** R-188 (T-235). Se junta con T-222 (lo que cita, a la vista: `modulos/orden/propuesta-lo-que-cita.md`) y con T-161 (aprobar mostrando lo que se aprueba).
**Maqueta:** `diseno/pantallas/pregunta-clara.html` (en Diseño › Preguntas): la tarjeta de hoy y la propuesta, una al lado de la otra, con una decisión, una aprobación y una prueba.

## Qué problema resuelve
Una `Q-n` de decisión no se entiende sin abrir otra cosa. El caso de R-188, una aprobación de una definición en otro proyecto, junta los cinco problemas:

1. **El título no dice qué se decide.** «¿Va así la definición de Alfa?» pide un sí sin decir sobre qué: lo nuevo, lo que cambia y lo que queda afuera están en otro documento.
2. **El Contexto cuenta lo hecho, no lo que está en juego.** Es un resumen apretado de la definición y termina en «Detalle en `definicion.md`», que va plegado con «Ver entero».
3. **Lo citado tapa la tarjeta.** La `D-n` citada (lo que el usuario ya eligió) se despliega entera con Fecha, Ámbito, Hito, Estado, Contexto y Opciones consideradas: es lo más grande de la tarjeta y es el pasado, no lo que se decide.
4. **Las opciones no dicen qué cambia.** «A) Va así: seguir con la investigación…» mezcla la respuesta con el paso siguiente; «C) Va, sumando o sacando algo (contalo en Otro)» repite Otro. No se ve qué pasa con el proyecto en cada caso.
5. **La respuesta de la IA al final del turno lo explicaba mejor**, porque ahí escribe para el usuario: qué hizo, qué necesita y qué pasa según lo que elija. En la pregunta escribe para el formato: el framework le pide «acortar el contexto, nunca el formato» y citar el detalle en vez de copiarlo (SKILL.md › Las preguntas), y eso, en una decisión, deja afuera justo lo que hace falta para decidir.

## Qué tiene que mostrar la tarjeta
La regla: **se decide sin abrir nada**. De arriba abajo:

| Lugar | Qué va | De dónde sale |
|---|---|---|
| Título | la pregunta concreta, con lo que se elige: «¿La primera versión trae importar tarjetas o espera?», no «¿Va así la definición?» | el título de la `Q-n` |
| **Qué se decide** | una o dos frases, en el blanco del texto: qué se elige, por qué ahora y qué frena mientras no se conteste | la línea nueva `Decide:` |
| Lo que se mira | la maqueta, el diagrama o el sitio citados, a la vista (lo de T-222) | lo que reconoce el lector de citas |
| Opciones | cada una con **qué cambia** debajo, en gris: lo que hace la IA después y lo que el usuario se gana o se pierde | cada opción en su línea, con `—` antes de lo que cambia |
| Mostrar detalles | el Contexto (el cómo se llegó) y las citas de texto, plegados | el `Contexto:` de hoy y lo que cita |
| Lo citado | cada `D-n` o documento citado en **una línea**: su código, su título y **Ver**; la `D-n` ya no se despliega con sus campos | el lector de citas |

- **Una aprobación** («¿va así?», como los portones y las definiciones, T-161) dice en `Decide:` lo que se aprueba en una frase y, con la sangría de las opciones, **lo nuevo respecto de lo que el usuario ya eligió**: lo que agregó la IA y lo que dejó afuera. Lo que ya eligió no se repite: es la `D-n` citada, en una línea.
- **Una prueba o una tarea** no cambia: sus casillas ya dicen qué hacer. Puede llevar `Decide:` cuando la prueba cierra algo («Si anda, el frente cierra y entra con el próximo Armar»), y entonces va igual arriba.
- **Las respondidas sin procesar** muestran el `Decide:` y lo elegido, sin las otras opciones, como hoy.
- **En el celular** (frente Android) va lo mismo: título, `Decide:`, las opciones con lo que cambia y los detalles plegados. Cabe: es texto.
- **La letra repetida** («A) A) Va así», en la captura de R-188) era un error aparte, ya arreglado (2026-12-09): `anotar_pregunta` le pone la letra a cada opción y la IA se la había puesto también. Ahora la herramienta la quita si viene, y el control marca una opción escrita con la letra dos veces.

## Cómo lo escribe la IA
Las tres formas se diferencian en cuánto cambia el formato de la `Q-n`. Es la decisión de esta propuesta.

| | A) `Decide:` y las opciones con lo que cambia (recomendada) | B) Reglas, sin formato nuevo | C) Un resumen libre, como al final del turno |
|---|---|---|---|
| Qué escribe la IA | una línea `Decide:` y `Opciones:` con una opción por renglón: `A) Texto (recomendada: por qué) — qué cambia` | lo de hoy, con reglas: el título nombra lo que se elige; la primera frase del Contexto dice qué se decide; cada opción, «texto: qué cambia» | una línea `Resumen:` con lo que diría al usuario al terminar el turno |
| Qué ve el usuario | «Qué se decide» arriba y cada opción con lo que cambia debajo, en gris | la primera frase del Contexto arriba; lo demás plegado. Las opciones, como hoy | el resumen arriba; las opciones, como hoy |
| Las preguntas que ya están | mejoran en lo citado (una línea por `D-n`); lo demás, cuando la IA las reescriba; el control no marca las viejas | mejoran solo en lo citado (una línea por `D-n`) | mejoran solo en lo citado |
| El control | `Decide:` falta en una decisión nueva; una opción sin lo que cambia | casi nada: no puede saber si una frase «dice qué se decide» | `Resumen:` falta |
| Lo que gasta | dos o tres líneas más por decisión | nada más | un párrafo más por pregunta |
| Contras | un formato más para el framework, el lector y el control (en un mismo cambio, D-086) | depende de que la IA se acuerde; el control no la ayuda | el resumen tiende a crecer y repite el Contexto; las opciones siguen sin decir qué cambia |

**Recomendada: A.** Es lo único que el control puede cuidar, y las dos cosas que faltan en R-188 (qué se decide, qué cambia con cada opción) quedan escritas donde se leen. Una opción por renglón ya la acepta el lector desde antes; lo nuevo es la raya y lo que va detrás.

El framework, en A, suma a `SKILL.md` › Las preguntas:
- `Decide:` en toda decisión: qué se elige, por qué ahora y qué frena. Una aprobación dice lo nuevo respecto de lo que el usuario ya eligió.
- El título nombra lo que se elige; «¿Va así…?» solo, no.
- Cada opción, en su renglón, con `—` y lo que cambia: qué hace la IA después y qué gana o pierde el usuario. «Contalo en Otro» no es una opción: Otro ya está.
- El Contexto sigue siendo corto y cita el detalle: ahora es el cómo se llegó, no lo que se decide.

```markdown
- **Q-7 — ¿La primera versión trae importar tarjetas o espera?**
  Tipo: decisión · frena
  Decide: si importar tarjetas de otro programa entra en la primera versión. Lo demás de la definición ya lo elegiste (D-29); esto es lo único que agregué. Frena la investigación.
  Contexto: la definición está en `modulos/alfa/definicion.md`; importar quedó como Should.
  Opciones:
  A) Espera (recomendada: lo demás no lo necesita) — sigo con la investigación y la UX; las fichas se escriben a mano hasta que se use
  B) Entra ahora — la primera versión tarda una iteración más; no escribís las fichas de cero
```

## Qué toca construirlo
Un solo cambio, como pide D-086: la regla y el formato en `SKILL.md` (y `novedades.md`, para los proyectos que ya usan el framework), el lector de preguntas (`core/visor/preguntas.ts`: `Decide:` y la raya de cada opción), el lector de citas (la `D-n` en una línea), el control (`core/control/preguntas.ts`), `anotar_pregunta` del conector (los campos `decide` y `cambia`), la Bandeja (`secciones/pendientes/Pendiente.tsx`) y el celular, con sus pruebas. Una pieza nueva del sistema, «Qué se decide» y la opción con lo que cambia, en `piezas.css`. Tamaño: grande. Se puede construir antes o después de T-222: los cuadros de lo citado van en su lugar de la tarjeta, sea cual sea su orden.

## Por qué es un módulo y no una funcionalidad
- [ ] Dominio propio que requiere investigación
- [x] Flujos de UX propios (cómo se lee y se contesta una pregunta)
- [x] Ritmo de avance propio (lo pidió el usuario como frente en R-188)
- [ ] Se activa, instala o distribuye por separado

## Alternativas
- **Solo arreglar la Bandeja** (mostrar la `D-n` en una línea, el Contexto arriba): saca el ruido, pero la pregunta sigue sin decir qué se decide ni qué cambia, porque eso no está escrito en ninguna parte. Es la parte de B que va en cualquier caso.
- **Que la Bandeja muestre la respuesta del final del turno**: se pierde cuando hay varias preguntas por turno, y en el celular no está.

## Decisión
Seguir — lo pidió el usuario (R-188) y toca lo que más se usa: la Bandeja. Falta elegir cómo lo escribe la IA: Q-471.
