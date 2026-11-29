# Diseño técnico del módulo: Tipos de proyecto

**Fecha:** 2026-11-29
> Hereda la arquitectura general (`05-arquitectura.md`): la lógica pura en `src/main/core/`, lo que toca el disco en `src/main/infra/` y `src/main/app/`, el puente en `src/compartido/puente.ts`. Base: `definicion.md` (D-212 a D-214, D-218) y `ux.md` (Q-339 A, D-221).

## Contrato con el núcleo
### Qué usa del núcleo
- **La ficha** (`core/metadatos.ts`): se lee y se escribe como hoy; el tipo es un campo más.
- **Nuevo proyecto** (`core/creacion.ts` › `plantillaProyectoNuevo`) y su cuadro.
- **El menú de la tarjeta** (`estadoProyecto`, D-089) y los avisos de la app (los de H-13, con botones).
- **La cita** (`citas.ts`, D-196): el aviso deja el pedido citado en la conversación del proyecto; no se manda solo.
- **Los hitos** (`core/mapa.ts` › `leerHitos`, `core/guia.ts` › `nombreHito`): el camino de Frentes antes del hito 10 y el hito al pasar el mouse por la tarjeta.
- **El control** (`core/control/`): una regla nueva para la ficha.

### Qué expone
- `tipo` en la tarjeta (`TarjetaProyecto.tipo: 'app' | 'herramienta' | 'juego'`) y en lo que ve el Mapa.
- `tipoProyecto(ruta, tipo)` en el puente, al lado de `estadoProyecto`.
- `nombreDelHito(numero, tipo, escrito)`: el nombre que se muestra de un hito según el tipo.

### Para plugins
Nada: el tipo es un dato de la ficha que lee cualquiera.

## Estructura interna
| Dónde | Qué |
|---|---|
| `core/tipos-proyecto.ts` (nuevo, puro) | `TIPOS` con su nombre y su explicación (los textos de `ux.md`), `leerTipo(valor)` (sin campo o desconocido → `app`), `nombreDelHito`, `hitosQueCambian = [1, 2, 9, 10]` y `avisoAlCambiar(nombre, tipoNuevo, hitoActual)` (el texto, o null si no pasó ninguno de esos hitos). |
| `core/metadatos.ts` | `tipo` pasa a campo conocido; `Metadatos.tipo: Tipo | null` (null = no está escrito). Un valor desconocido **no daña** la ficha: se lee como app y queda en `tipoEscrito` para el control. Al guardar, una app no escribe el campo (TP-H1). |
| `core/creacion.ts` | `plantillaProyectoNuevo(nombre, fecha, p, tipo)`: la ficha con `"tipo"` si no es app. |
| `core/control/ficha.ts` (nuevo) | Avisa si `.proyecto.json` tiene un `tipo` que no es `herramienta` ni `juego` (ni `app`): «el tipo «x» no existe: es `app`, `herramienta` o `juego`». Solo en proyectos con framework, como las demás reglas. |
| `app/` (la escritura de la ficha) | `tipoProyecto`: relee la ficha, cambia el campo y la guarda conservando los demás (RNF-3), como `estadoProyecto`. Devuelve el aviso si corresponde. |
| `renderer` | El cuadro de Nuevo proyecto con la elección; la línea del estado de la tarjeta; el grupo «Tipo» del menú; el aviso con **Pedírselo a la IA**. La elección con explicación pasa a `piezas.css` como pieza (la usan Ajustes › IA y Nuevo proyecto). |

## Datos
- **`.proyecto.json`:** `"tipo": "herramienta"` o `"juego"`; sin el campo es una app. No cambia `version`: un Iridium viejo lo conserva como campo desconocido (ya lo hace con `otros`).
- **Hito 9:** se llama «Ponerla en uso» en una herramienta; en una app y en un juego, «Lanzamiento». Los demás hitos no cambian de nombre. `nombreDelHito` manda sobre lo que diga la tabla de `estado.md` (TP-H4: si la IA escribió «Lanzamiento», igual se ve «Ponerla en uso»).
- Nada más se guarda: ni la historia de los cambios de tipo ni una marca de «revisado» (el aviso sale cada vez que se cambia y pasó esos hitos).

## Procesos centrales
### Crear con tipo
El cuadro manda `{ nombre, tipo }`; `plantillaProyectoNuevo` escribe la ficha con el tipo. Si la creación falla, el cuadro conserva el tipo elegido (es estado del cuadro, no se borra con el error).

### Cambiar el tipo
1. Menú › Tipo › Herramienta personal → `tipoProyecto(ruta, 'herramienta')`.
2. Relee la ficha (el usuario o la IA pudo cambiarla); si está rota o no se puede escribir, no hace nada y el grupo ya estaba deshabilitado con el motivo.
3. Escribe el campo (lo saca si es app) y la vigilancia redibuja la tarjeta.
4. Si el hito actual (de `estado.md`) es mayor que 1, devuelve el aviso: «Alfa ahora es una herramienta personal. Sus hitos 1, 2, 9 y 10 cambian.» **Pedírselo a la IA** cita en la conversación del proyecto: «Alfa pasó a herramienta personal: revisá los hitos ya hechos con ese tipo (el portón del 9, los huecos aceptados que ya no hagan falta).»
- Una carpeta simple no tiene el grupo «Tipo» (no tiene hitos).

### Lo que ve la IA
El framework (`SKILL.md` › La ficha) suma el campo `tipo`, y en los hitos 1, 2, 9 y 10 la IA lee la sección «En una herramienta personal» de su referencia. Eso es la parte 2 (TP-I2), con su novedad (D-214).

## Seguridad
Sin superficie nueva: el valor del tipo nunca se usa como ruta ni como comando, solo se compara con la lista. La escritura de la ficha es la de siempre (en la carpeta del proyecto, conservando lo que no conoce).

## Pruebas
- **Puras** (`tests/tipos-proyecto.test.ts`): `leerTipo` (sin campo, vacío, desconocido, mayúsculas), `nombreDelHito` (9 en cada tipo; otro hito no cambia; manda sobre lo escrito), `avisoAlCambiar` (hito 0 y 1 sin aviso; 2, 9, 10 con él; el texto de cada tipo), la ficha que conserva lo demás y no escribe `"tipo": "app"`, la plantilla nueva con y sin tipo, y la regla del control.
- **Con la app abierta** (`tests/e2e/tp1-tipos.spec.ts`, motor falso): crear una herramienta y ver «● idea · herramienta»; cambiar a juego desde el menú; en un proyecto en el hito 3, el aviso y la cita en la conversación; el hito 9 «Ponerla en uso» en el camino de Frentes.

## Cambios requeridos en el núcleo
| Documento | Cambio |
|---|---|
| `05-arquitectura.md` › Modelo de datos (la ficha) | el campo `tipo` |
| `04-ux.md` › W-2 | la elección en Nuevo proyecto y el grupo «Tipo» del menú (cita a `modulos/tipos/ux.md`) |
| `02-definicion.md` › Glosario | Tipo de proyecto, Herramienta personal, Ponerla en uso |
| `docs/diseno/piezas.css` y `src/renderer/estilos/piezas.css` | la elección con explicación, como pieza |

## Iteraciones
| ID | Objetivo | Tamaño |
|---|---|---|
| TP-I1 | Iridium: el tipo en la ficha, Nuevo proyecto, la tarjeta y su menú, el aviso, el hito 9 con su nombre y la regla del control | grande |
| TP-I2 | El framework: el campo en `SKILL.md` › La ficha, las secciones «En una herramienta personal» de las referencias 1, 2, 9 y 10, y la novedad para tus herramientas | grande |

TP-I1 va primero: sin el campo en Iridium, la novedad le pediría a la IA algo que la tarjeta no muestra.

## Riesgos
- **Un Iridium viejo en la otra PC** borra el campo al cambiar el estado: no, ya conserva los campos que no conoce (`otros`, RNF-3). Probado en las pruebas puras.
- **La tabla de `estado.md` dice «Lanzamiento»** en una herramienta: se ve el nombre del tipo igual (TP-H4), y la IA lo corrige en TP-I2.
