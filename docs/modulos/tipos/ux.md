# UX del módulo: Tipos de proyecto

**Fecha:** 2026-11-28
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Base: `definicion.md` (D-212 a D-214, D-218).

## Puntos de entrada y salida
- **Nuevo proyecto** (W-2): el cuadro suma la elección del tipo debajo del nombre.
- **La tarjeta** (W-2): el tipo se ve junto al estado; su menú lo cambia.
- **El proyecto por dentro** (W-3) y **Frentes** antes del hito 10 (W-7, D-142): el hito 9 con el nombre de su tipo.
- **La conversación** (W-12): el usuario le pide a la IA que cambie el tipo y la IA escribe la ficha; la tarjeta lo muestra enseguida, como cualquier cambio de la ficha.
- No hay sección nueva ni pantalla propia: el tipo es un dato del proyecto.

## Historias de usuario
- **TP-H1.** Como usuario, quiero decir el tipo al crear un proyecto, para que la IA arranque con los hitos que le sirven.
  - [ ] Nuevo proyecto ofrece App, Herramienta personal y Juego, cada uno con una línea que dice qué es; App viene elegido.
  - [ ] Se elige con el mouse o con las flechas del teclado; Enter crea, como hoy.
  - [ ] El proyecto nuevo tiene `tipo` en su ficha; con App, la ficha no lleva el campo (un proyecto sin tipo es una app).
- **TP-H2.** Como usuario, quiero ver de un vistazo qué proyectos son herramientas o juegos, sin que la grilla se llene de rótulos.
  - [ ] La tarjeta de una herramienta dice «● en uso · herramienta»; la de un juego, «· juego»; la de una app, «· app» (D-408; antes no agregaba nada).
  - [ ] Al pasar el mouse por el nombre, junto al hito, el hito 9 de una herramienta dice «9 — Ponerla en uso».
- **TP-H3.** Como usuario, quiero cambiar el tipo cuando me doy cuenta de que lo elegí mal.
  - [ ] El menú de la tarjeta tiene el grupo «Tipo», como el de «Estado», con la marca en el actual.
  - [ ] Cambiarlo es inmediato y se puede deshacer eligiendo el anterior; no borra ni mueve documentos.
  - [ ] Si el proyecto ya pasó algún hito que cambia con el tipo (1, 2, 9 o 10), aparece el aviso con **Pedírselo a la IA**, que deja citado en la conversación del proyecto el pedido de revisar esos hitos con el tipo nuevo (D-196). No se manda solo.
- **TP-H4.** Como usuario, quiero ver en Frentes el hito 9 con su nombre, para saber qué me espera.
  - [ ] Antes del hito 10, el camino de los hitos de una herramienta muestra «Ponerla en uso» en el 9; el número no cambia.
  - [ ] En la tabla de hitos de Docs (`estado.md`) la IA escribe el mismo nombre; si escribiera «Lanzamiento», Frentes igual muestra el del tipo.

## Flujos
### TP-F1 — Crear una herramienta
```
[+ Nuevo proyecto] → Nombre: «Alfa» → Tipo: ○ App  ● Herramienta personal  ○ Juego → [Crear]
      → la carpeta con la plantilla básica y "tipo": "herramienta" en la ficha
      → se abre el proyecto; la tarjeta dice «● idea · herramienta»
      → en la conversación, la IA arranca por el hito 0 y lee las secciones «En una herramienta personal»
```
- **Error al crear** (ya existe la carpeta, el nombre no sirve): igual que hoy, el recuadro de error debajo del campo; la elección del tipo se conserva.

### TP-F2 — Cambiar el tipo desde la tarjeta
```
clic derecho en la tarjeta → Tipo › ● Herramienta personal
      → la ficha cambia; la tarjeta dice «· herramienta»
      → ¿pasó los hitos 1, 2, 9 o 10?
           no → nada más
           sí → aviso: «Alfa ahora es una herramienta personal. Sus hitos 1, 2, 9 y 10 cambian.»
                       [Pedírselo a la IA]  [Cerrar]
                → Pedírselo a la IA: se abre el proyecto con el pedido citado
                  «Alfa pasó a herramienta personal: revisá los hitos ya hechos con ese tipo
                   (el portón del 9, los huecos aceptados que ya no hagan falta)»
```
- **Ficha que no se puede escribir** (rota, sin permiso): el grupo «Tipo» queda deshabilitado con el motivo al pasar el mouse, como hoy «Cambiar el ícono».
- **Proyecto con la IA trabajando:** el cambio se escribe igual; la IA lo ve al releer la ficha.

### TP-F3 — La IA cambia el tipo en la conversación
```
usuario: «esto es una herramienta, no una app»
      → la IA relee la ficha, escribe "tipo": "herramienta" y lo dice en una línea
      → si ya pasó hitos que cambian, los revisa en el mismo chat (o deja una Q-n si necesita algo)
      → la tarjeta lo muestra al instante
```

## Pantallas
### Nuevo proyecto (el cuadro de W-2)
- Propósito: crear la carpeta con el tipo dicho desde el principio.
- Wireframe:
```
┌─ Nuevo proyecto ─────────────────────────────────────────────┐
│ Se crea la carpeta en tu carpeta de proyectos con la         │
│ plantilla básica. Después le cuentas a la IA de qué se       │
│ trata, en la conversación.                                   │
│                                                              │
│ Nombre                                                       │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Alfa                                                     │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                              │
│ Tipo                                                         │
│  ● App                                                       │
│    Algo que se usa y llega a otros, aunque sean pocos.       │
│  ○ Herramienta personal                                      │
│    La usás solo vos, para una tarea tuya.                    │
│  ○ Juego                                                     │
│    Historia, arte y mundo. Por ahora, los hitos de una app.  │
│                                                              │
│                                       [Cancelar]  [Crear]    │
└──────────────────────────────────────────────────────────────┘
```
- La elección es la misma que el Tono de Ajustes › IA (la opción con su explicación debajo): no hace falta una pieza nueva.
- **Juego** se ofrece desde ya y dice que, por ahora, sigue los hitos de una app: el dato queda escrito y, cuando exista su variante, la novedad del framework se lo dice a esos proyectos. Así no hay que volver a preguntar.
- Estados:
  - **Con datos:** el de arriba.
  - **Creando:** el botón dice «Creando…» y la elección queda quieta, como el nombre.
  - **Error:** el recuadro de error debajo del nombre, como hoy; el tipo elegido no se pierde.
  - **Extremos:** la ventana angosta pone cada explicación en dos líneas; el cuadro crece hacia abajo, nunca corta texto.

### La tarjeta (W-2)
- Propósito: que el tipo se vea sin cargar la tarjeta.
- Wireframe:
```
┌────────────────────────┐ ┌────────────────────────┐ ┌────────────────────┐
│ ◈ Alfa              2! │ │ ◈ Beta               1 │ │ ◈ Gamma          ○ │
│ ● en desarrollo        │ │ ● en uso · herramienta │ │ ● idea · juego     │
│ Una línea: qué es el   │ │ Una línea: qué es el   │ │ Una línea: qué es  │
│ proyecto…              │ │ proyecto…              │ │ el proyecto…       │
│ Orden · 4. UX          │ │                        │ │                    │
└────────────────────────┘ └────────────────────────┘ └────────────────────┘
```
- El tipo va en la línea del estado, después de « · », con el color tenue del texto secundario: es un dato, no un aviso. Una app no agrega nada (es lo de siempre).
- **Menú de la tarjeta:** debajo del grupo «Estado», el grupo «Tipo» con App, Herramienta personal y Juego, con la marca en el actual (en una ficha sin `tipo`, la marca está en App).
- Estados:
  - **Ficha rota:** sin tipo (dice «sin clasificar», como hoy) y el grupo «Tipo» deshabilitado.
  - **Carpeta simple** (sin framework): sin tipo y sin el grupo «Tipo»: el tipo cambia los hitos, y una carpeta simple no los tiene. Al **Pasar al framework**, la IA pregunta el tipo.
  - **Un valor que Iridium no conoce** en la ficha (escrito a mano): se trata como app y el control lo marca.
  - **Extremos:** con un estado largo («descontinuado · herramienta») y la tarjeta angosta, se corta con «…» y se ve entero al pasar el mouse.

### El aviso al cambiar el tipo
- Propósito: no dejar documentos que contradicen el tipo sin que nadie lo sepa.
- Es uno de los avisos que ya usa la app (los de «Beta terminó y dejó 2 preguntas», con sus botones), no un cuadro que frena: el cambio ya está hecho.
- Texto: «Alfa ahora es una herramienta personal. Sus hitos 1, 2, 9 y 10 cambian.» (o «ahora es una app», «ahora es un juego»), con **Pedírselo a la IA** y cerrar.
- Solo aparece si el hito actual del proyecto pasó alguno de los que cambian; un proyecto en el hito 0 o 1 no lo muestra.

### El hito 9 en Frentes y en la tarjeta
- Antes del hito 10, el camino de los hitos (`modulos/mapa/ux.md` › W-7, D-142) de una herramienta dice «9 Ponerla en uso»; su portón, debajo, es el de la variante (lo escribe la IA en `09-lanzamiento.md`).
- En la tarjeta no se ve ningún hito, tampoco al pasar el mouse (D-408).
- En operación (hito 10) no cambia nada que se vea: el camino son los frentes.

## Lo que la IA ve
- La ficha dice el tipo; el framework (`SKILL.md`) dice dónde se lee y que, en los hitos 1, 2, 9 y 10, se lee la sección «En una herramienta personal» de su referencia.
- Al **Ponerse al día** con la novedad del tipo (D-214), la IA de cada proyecto deja una `Q-n` de decisión: «¿Alfa es una app o una herramienta personal?», con la recomendada según lo que ve (lo usa solo el usuario, no se publica).

## Piezas de UI nuevas
| Pieza | Por qué hace falta | Agregada al sistema |
|---|---|---|
| — | La elección con explicación ya existe (el Tono de Ajustes › IA) y el tipo en la tarjeta es texto secundario. Al construir, la elección pasa a `piezas.css` como pieza, porque ahora la usan dos lugares. | al construir |
