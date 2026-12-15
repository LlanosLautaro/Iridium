# Diseño técnico del módulo: Mascotas

**Fecha:** 2026-12-14
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`. Alcance: `definicion.md` (D-336, D-337); cómo se muestra y se anima: `investigacion.md` (S-15); pantallas: `ux.md` (MS-W1 a MS-W4), aprobadas con las cuatro mascotas de Iridium provisorias (D-351).

## En una frase
La mascota es **un archivo SVG con sus diez animaciones** que la ventana muestra **como imagen** desde un protocolo propio (`mascota://`), eligiendo la animación con el final de la dirección (`#leyendo`). Iridium le agrega al servirla los colores del tema y, con «menos movimiento», la regla que la deja quieta. Las de Iridium son archivos sueltos en `docs/diseno/pantallas/` (los mismos que usan las maquetas): cambiar un dibujo es cambiar ese archivo, sin tocar código.

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| Lo que hace la IA ahora (`compartido/en-vivo.ts`, T-141): el `ahora` de cada herramienta | Elegir la animación mientras trabaja |
| El fin del turno (`app/conversacion.ts`): el resultado (`ok`, `detenida`, falla) y las preguntas nuevas (`preguntasNuevas`, la entrada `preguntas` que ya llega a la ventana) | Festeja, Te espera o Dormida |
| La lista de preguntas abiertas del proyecto (la que lee la Bandeja) | Salir de Te espera cuando el usuario responde |
| El turno de la PC (T-166) y el reintento (Defecto 10) | Pensando mientras espera la PC o reintenta |
| `config.json` (`infra/config.ts`) | Guardar la mascota elegida, con «roto o faltante = Ninguna» |
| La carpeta Iridium y su vigilancia (D-083; como `Tema`, D-134) | Las mascotas propias y ver al instante lo que guarda la IA |
| Abrir una carpeta de Iridium como conversación (como `Tema`: su tarjeta en la lista, su instrucción, sin control) | Crear la mía y Editar con la IA |
| `docs/diseno/tokens.css` (`?raw`) y el tema propio limpio (`core/tema.ts`) | Los colores que se le agregan al dibujo |
| Citar en la conversación (`citar`, D-196) | Pedirle a la IA que saque lo que sobra o arregle el dibujo |
| Las piezas PZ-20, PZ-21 y PZ-22 (`piezas.css`) | El chat, Ajustes y la vista previa |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| El protocolo `mascota://` | La conversación, Ajustes y la vista previa (como `<img>`) |
| `mascotas()` por IPC: las de Iridium y las propias, cada una con su nombre, si se puede mostrar y lo que sobra | Ajustes › Apariencia › Mascota y la vista previa |
| `crearMascota()`, `borrarMascota(id)` por IPC | Ajustes |
| El evento `mascotaCambio` (la carpeta de una propia cambió) | Ajustes y la vista previa, que se ponen al día solas |
| `<Mascota animacion tamano />` (renderer) | La línea de lo que hace la IA, Ajustes y la vista previa |
| `animacionDelTurno(…)` (regla pura, `compartido/mascotas.ts`) | La conversación |

### Para plugins
- No aplica: la mascota no se ofrece a los plugins en esta versión.

## Estructura interna
- **`compartido/mascotas.ts`** (reglas puras, sin disco): los diez ids (`pensando`, `leyendo`, `escribiendo`, `consola`, `probando`, `afuera`, `delegando`, `festeja`, `espera`, `dormida`) con su nombre y su «cuándo» en corto (los de MS-W3); la tabla de los pasos de T-141 a su animación (`propuesta.md` › Lo que hace la mascota; lo que no está, Afuera); `animacionDelTurno`.
- **`main/core/mascota.ts`** (puro, con pruebas): el **repaso** de un SVG (lo que sobra, las animaciones que faltan, el nombre) y **servir**: el texto del SVG con los colores del tema y, si corresponde, la regla quieta, agregados antes del cierre `</svg>`.
- **`main/infra/mascotas.ts`**: la carpeta `Mascotas` en la de Iridium (crear una, listarlas, borrar una, guardar la última versión limpia), la guía y las reglas de la IA, y las de Iridium (› Los dibujos de Iridium).
- **`main/infra/mascota-protocolo.ts`**: el `protocol.handle('mascota', …)`, como `maqueta://` (`infra/diseno/protocolo.ts`).
- **`renderer/ui/Mascota.tsx`**: la imagen (`img.mascota`, `alt=""`) con su dirección; recibe la mascota elegida del estado, la animación y el tamaño (32, 48 o 72, de los tokens).
- **La conversación** (`secciones/proyecto/Conversacion.tsx`): con una mascota elegida, la línea «Trabajando» (`.ahora`) y la del grupo en marcha (`EnMarcha`) usan la Mascota en la línea (PZ-20) en lugar de la ruedita; al terminar, la línea queda `.sola` debajo de la última respuesta. Sin mascota, todo como hoy.
- **Ajustes** (`marco/ajustes/Apariencia.tsx`): la fila Mascota con las opciones (PZ-21), **Editar con la IA**, **Borrar** con su confirmación en la fila y el error de crear.
- **La vista previa** (`secciones/mascota/VistaMascota.tsx`): la sección **Mascota** de la carpeta de una mascota, con «En el chat» (PZ-20) y las diez (PZ-22); la otra sección es **Archivos**, la de siempre.

## Los dibujos de Iridium: fáciles de cambiar (D-351)
- **Viven en un solo lugar:** `docs/diseno/pantallas/mascota-<id>.svg` (hoy Brote, Chispa, Nube y Tecla). Las maquetas de Diseño los muestran desde ahí y la app los trae al armarse con `import.meta.glob('…/mascota-*.svg', { query: '?raw', eager: true })`, como ya trae `tokens.css`. No hay una copia en el código ni una lista que mantener: **cambiar un dibujo es reemplazar su archivo**; sumar uno, agregar `mascota-<id>.svg`; sacarlo, borrarlo. `mascota-muestra.svg` (Pancho, la tuya de ejemplo de las maquetas) queda afuera por nombre.
- **El mismo contrato que las propias:** un SVG con los diez grupos (`<g class="estado" id="…">`), su nombre en `<title>` y nada que no sea dibujo. Su orden en Ajustes es el alfabético del nombre. En la construcción se les suma `<title>` a los cuatro.
- **Una prueba los cuida** (`tests/mascotas.test.ts`): cada una pasa el mismo repaso que una propia, tiene las diez y su nombre. Un dibujo nuevo que falla no entra a la app y la prueba dice qué.
- **Para el diseño prolijo (T-273):** si el dibujo nuevo sigue siendo un SVG, se reemplazan los archivos y nada más. Si cambia de formato (algo tipo Live2D), lo que cambia es el interior de `<Mascota>` y lo que sirve el protocolo; la elección, los estados del turno y las pantallas siguen igual.

## Datos
**`config.json`** suma (opcional, con `.catch` como el resto):
| Campo | Tipo | De siempre |
|---|---|---|
| `mascota` | `null` (Ninguna), `{ de: 'iridium', id }` o `{ de: 'propia', id }` | `null` |

Si la elegida ya no está o no se puede mostrar, la conversación muestra la ruedita (MS-W1) y Ajustes, el aviso en su opción; el campo no se borra solo (si la carpeta vuelve, vuelve la mascota).

**La carpeta `Mascotas`** en la carpeta Iridium (al lado de `Tema`; no se crea sola):
```
Mascotas\
├── Mascota 1\
│   ├── mascota.svg     lo que escribe la IA (el nombre, en su <title>)
│   ├── limpia.svg      la última versión que pasó el repaso (la escribe Iridium)
│   ├── GUIA.md         cómo se dibuja (la escribe Iridium, al día con la versión)
│   └── AGENTS.md       las reglas de la IA en esa carpeta (como Tema)
└── Mascota 2\
```
- El nombre de la carpeta es fijo (`Mascota N`, el primer número que no se usó nunca, anotado en `Mascotas\.ultima`: las conversaciones se guardan por carpeta y una nueva con el número de una borrada abriría con su conversación; lo encontró el evaluador en MS-I2) y no cambia con el nombre de la mascota: así la elegida no se pierde si la IA la renombra. Sin `<title>`, se llama «Mi mascota».
- **Su conversación** es la de esa carpeta, como la de `Tema`: Borrar borra la carpeta (a la papelera de Windows) y sus conversaciones se olvidan de `sesiones.json`.

## Procesos centrales
### Servir una mascota (`mascota://`)
1. La dirección: `mascota://iridium/<id>.svg` o `mascota://propia/<carpeta>.svg`, con `?t=<huella del tema>` y, con menos movimiento, `&quieta=1`; la animación va al final (`#leyendo`). Sin nada al final, Dormida (regla del dibujo).
2. Las de Iridium salen de lo que trae la app; las propias, de `limpia.svg`. Con `?actual=1` (solo la vista previa) sale `mascota.svg`, y solo si pasa el repaso; si no, 404 y la vista previa muestra MS-W4.
3. Antes del cierre `</svg>` se agregan `<style>:root{…}</style>` con los tokens del tema actual (los de `tokens.css`, el acento elegido y, si está prendido, el tema propio limpio) y, con `quieta`, `*{animation:none!important;transition:none!important}`. La pose quieta es la del dibujo sin animar (la guía pide que lo sea).
4. Respuesta `image/svg+xml`, `cache-control: no-store` y una política sin red (`default-src 'none'; style-src 'unsafe-inline'`).
5. La política de la ventana (`index.html`) suma `mascota:` a `img-src`. El esquema se registra en el único `registerSchemesAsPrivileged` de `main/index.ts`.
6. **Al cambiar el tema o el acento** cambia la huella y la imagen se pide de nuevo: se ve con los colores nuevos al instante. **Menos movimiento** sale de `matchMedia('(prefers-reduced-motion: reduce)')` en la ventana, que escucha su cambio.

### Qué animación va (`animacionDelTurno`)
| Lo que pasa | Animación |
|---|---|
| Trabajando, sin herramienta, esperando la PC o reintentando | Pensando |
| Una herramienta en marcha | la de su `ahora` según la tabla (`Leyendo` → Leyendo, `Corriendo las pruebas` → Probando…); lo que no está, Afuera |
| Un subagente trabajando | Delegando |
| Terminó bien, visto en vivo | Festeja 3 s → Dormida |
| Terminó y dejó una pregunta nueva que sigue sin responder | Te espera, hasta que se responde (sale de la lista del proyecto) o empieza otro turno |
| Falló, se detuvo, o la conversación se abre ya terminada | Dormida |

Cambiar de animación es cambiar el `#…` de la misma imagen (7 a 15 ms, S-15). Es la misma regla con Claude y con Codex: las dos ya dan el mismo `ahora`.

### Elegir (MS-8)
1. Ajustes pide `mascotas()`: las de Iridium y las propias con su repaso. Cada opción a 48 px (PZ-21), dormida.
2. Al pasar el mouse o con el foco, la opción cambia su `#…` cada 1,5 s por las diez y dice cuál muestra; con menos movimiento, igual pero quietas.
3. Elegir guarda `mascota` en `config.json` y el estado de la ventana: el chat la usa en el acto. Si no se pudo guardar, «No se pudo guardar; sigue como antes» y vuelve la que estaba.

### Crear la mía y editarla (MS-9, MS-5)
1. **Crear la mía** (`crearMascota`): crea `Mascotas\Mascota N\` con `GUIA.md` y `AGENTS.md` (sin `mascota.svg`), cierra Ajustes y abre la carpeta como conversación, con su instrucción (`INSTRUCCION_MASCOTA`, que saluda «Cuéntame cómo quieres tu mascota…») y la sección Mascota. Si no se puede crear, el error rojo de la fila y no se abre nada.
2. **La guía** (`GUIA.md`, armada por Iridium con la versión instalada): un solo archivo `mascota.svg`; los diez grupos con esos ids y la regla de la plantilla (`.estado{display:none} .estado:target{display:inline}`, Dormida sin nada); el nombre en `<title>`; `viewBox` cuadrado y el cuerpo llenando al menos la mitad del alto; solo animaciones CSS, y una pose quieta que se lea; los colores que dicen algo, con `var(--bien)`, `var(--espera)`… y su color de reserva; nada de afuera. Trae como ejemplo una de las de Iridium.
3. Iridium vigila la carpeta: cada vez que la IA guarda `mascota.svg`, lo repasa; si pasa, lo copia a `limpia.svg` y avisa `mascotaCambio`; la vista previa y Ajustes se ponen al día.
4. **Usar esta mascota** la elige (como en Ajustes). **Editar con la IA** abre la carpeta con su última conversación. **Borrar** (con la confirmación en la fila) la manda a la papelera; si era la elegida, vuelve a Ninguna.

### El repaso de lo que sobra (`core/mascota.ts`)
Con `@xmldom/xmldom` (MIT; ya viene entre las librerías de Iridium sin declarar: se declara), por **lista de lo permitido**, no de lo prohibido: lo que no está en la lista sobra.
- **Elementos:** `svg`, `g`, `defs`, `symbol`, `use`, `title`, `desc`, `style`, `path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, `text`, `tspan`, `linearGradient`, `radialGradient`, `stop`, `clipPath`, `mask`. Lo demás (`script`, `foreignObject`, `image`, `iframe`, `a`, `animate`…) sobra.
- **Atributos:** ninguno que empiece con `on`; `href` y `xlink:href`, solo `#…`.
- **Estilos** (en `<style>` y en `style="…"`): sin `@import` ni `url(` que no empiece con `#`.
- **Tamaño:** hasta 256 KB; más es «demasiado grande».
- **Lo que devuelve:** si se puede leer, lo que sobra en palabras del usuario («un programa», «un enlace a una página de afuera», «una imagen de afuera», «una animación que no es CSS») con la lista exacta para la cita a la IA, las animaciones que faltan y el nombre.
- Es para **avisar**, no la defensa (S-15): aunque se le escapara algo, como imagen no corre nada ni pide nada afuera.

## Seguridad
P2 sin cambios: nada sale de la PC. Lo nuevo es mostrar un dibujo que escribió la IA:
- **Siempre como imagen** (`<img>` desde `mascota://`), nunca dentro de la página: no corre código ni pide nada a internet (S-15). La política del protocolo además no deja pedir nada.
- **El protocolo sirve solo** las de Iridium y los `mascota.svg`/`limpia.svg` de las carpetas de `Mascotas`, por nombre de carpeta (sin `..`, sin rutas): nada más del disco.
- **Lo que no pasa el repaso no se muestra** en ningún lado (MS-W4) y la elegida sigue con su última versión limpia.
- El nombre (`<title>`) se muestra como texto, nunca como HTML, cortado a 40 letras.

## Pruebas
- **Lógica (Vitest):** `animacionDelTurno` con cada fila de la tabla y un paso desconocido (Afuera); el repaso con el SVG malo de S-15 (script, `onload`, `@import`, imagen y enlace de afuera, `iframe`), uno roto, uno sin dos animaciones y uno limpio; servir agrega el tema y la regla quieta y no toca el resto; `config.json` con `mascota` rota vuelve a Ninguna.
- **Los dibujos de Iridium** (`tests/mascotas.test.ts`): pasan el repaso, tienen las diez y su nombre.
- **Las piezas:** el control de estilos (`tests/estilos.test.ts`) ya compara PZ-20 a PZ-22 entre las maquetas y la app.
- **Con la app abierta (Playwright, motor falso):** elegir Brote y verla en «Trabajando» con el mensaje «en vivo» (cambia de animación con cada paso); terminar con `IRIDIUM_FALSO_PREGUNTA=1` y verla en Te espera; Ninguna deja la ruedita; Crear la mía abre la carpeta, un `mascota.svg` escrito por la prueba aparece en la vista previa, uno con `<script>` muestra el aviso y Usar esta mascota la pone en el chat; Borrar vuelve a Ninguna; con `reducedMotion: 'reduce'` la dirección lleva `quieta`.
- **Que no rompa:** sin mascota elegida, las pruebas de la conversación de hoy pasan igual (la ruedita y sus textos no cambian).

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `config.json` suma `mascota` (`05-arquitectura.md` › Modelo de datos › Preferencias) | Guardar la elegida | D-336 |
| La carpeta Iridium suma `Mascotas` (`05-arquitectura.md` › Modelo de datos › La carpeta Iridium) | Las propias, como `Tema` | D-336 |
| El protocolo `mascota://` y `mascota:` en `img-src` de la ventana (`05-arquitectura.md` › Seguridad) | Mostrarla como imagen, con el tema y quieta | S-15 |
| `@xmldom/xmldom` pasa a dependencia declarada (`05-arquitectura.md` › Stack) | El repaso de lo que sobra | D-352 |
| Las piezas PZ-20 a PZ-22 en `docs/diseno/piezas.css` y `src/renderer/estilos/piezas.css`, con `--alto-mascota`, `--alto-mascota-opcion`, `--alto-mascota-vista` y `--ancho-opcion-mascota` | Las tres piezas de `ux.md` | D-351 |
