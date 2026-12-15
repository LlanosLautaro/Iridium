# UX del módulo: Mascotas

**Fecha:** 2026-12-13
> Usa los principios de interacción y el design system generales (`04-ux.md`, `06-ui.md`). Alcance: `definicion.md` (D-336, D-337); cómo se muestra y se anima: `investigacion.md` (S-15).
> Las de Iridium están dibujadas en `diseno/pantallas/mascota-brote.svg`, `mascota-chispa.svg`, `mascota-nube.svg` y `mascota-tecla.svg`, y se ven juntas en `diseno/pantallas/mascotas-iridium.html`; Ajustes ya las usa. La mascota de muestra (`mascota-muestra.svg`) queda como la tuya de ejemplo (Pancho).

## Puntos de entrada y salida
- **La mascota se ve sola:** desde que se elige una, aparece en toda conversación de Iridium (la de cada proyecto, la general, la de Skills y las de las carpetas Tema y de mascotas), en el lugar de la ruedita de «Trabajando». No hay que abrir nada.
- **Se elige** en Ajustes › Apariencia › Mascota (⚙ o `Ctrl+,`), debajo de Tu tema. Viene en **Ninguna**.
- **Crear la mía** está en esa misma fila: cierra Ajustes y abre la carpeta de la mascota nueva en su pestaña, con la vista previa a la izquierda y su conversación a la derecha, como Tu tema. Se sale cerrando la pestaña; se vuelve con **Editar con la IA**.
- **Cómo se entera el usuario:** la versión que la trae lo cuenta en sus novedades (Ajustes › Acerca de), con el camino a Ajustes › Apariencia › Mascota.

## Historias de usuario
### MS-1 — Ver en qué anda la IA sin leer
Como usuario, quiero una mascota que cambie según lo que hace la IA, para saber de un vistazo si lee, escribe o prueba.
- [ ] Con una mascota elegida, la línea de lo que hace la IA («Trabajando», «Corriendo las pruebas»…) lleva la mascota en lugar de la ruedita, y cambia de animación en menos de un segundo cuando cambia el paso.
- [ ] Cada paso cae en su animación según `propuesta.md` › Lo que hace la mascota; uno que no está en la tabla, en Afuera.
- [ ] El texto de la línea queda donde estaba: la mascota no tapa nada ni corre los mensajes.
- [ ] Igual con Claude que con Codex, en la conversación de un proyecto, en la general y en la de Skills.

### MS-2 — Saber que me espera al volver
Como usuario, quiero que la mascota me diga cómo terminó el turno, para saber sin leer si hay algo para mí.
- [ ] Al terminar bien, festeja unos 3 segundos debajo de la respuesta y se duerme.
- [ ] Si el turno dejó una pregunta nueva, queda en **Te espera** (con su marca naranja) hasta que la respondas o empiece otro turno.
- [ ] Si el turno falló o lo detuviste, se duerme sin festejar.
- [ ] Sin nadie trabajando, está dormida al final de la conversación.

### MS-3 — Elegir una mascota, o ninguna
Como usuario, quiero ver las mascotas moverse antes de elegir, para quedarme con la que me guste.
- [ ] Ajustes › Apariencia › Mascota muestra **Ninguna**, las de Iridium, las mías y **Crear la mía**, cada una quieta (dormida) con su nombre.
- [ ] Al pasar el mouse o llegar con el teclado, una mascota recorre sus diez animaciones, una cada segundo y medio, con el nombre de la que muestra.
- [ ] Elegir una la pone en el chat en el acto; **Ninguna** la saca y Iridium se ve como hoy.

### MS-4 — Crear la mía
Como usuario, quiero contarle a la IA cómo quiero mi mascota y ver sus diez animaciones antes de usarla.
- [ ] **Crear la mía** abre la pestaña de la mascota nueva: la vista previa vacía a la izquierda y la conversación que saluda con «Cuéntame cómo quieres tu mascota: qué es, cómo se mueve y cómo se llama».
- [ ] Cada vez que la IA guarda el dibujo, la vista previa lo muestra al instante: las diez animaciones en su cuadro, con su nombre y cuándo se ve, y arriba cómo se ve en el chat, a su tamaño real.
- [ ] Una animación que falta se ve como un hueco con «Falta: se ve Pensando».
- [ ] **Usar esta mascota** la elige; hasta entonces el chat sigue con la que estaba. Ya elegida, el botón es la señal «En uso en el chat».
- [ ] Gasta uso solo esa conversación.

### MS-5 — Arreglar o borrar la mía
Como usuario, quiero cambiar o sacar una mascota mía cuando quiera.
- [ ] Con una mía marcada en Ajustes, **Editar con la IA** abre su pestaña con su última conversación.
- [ ] **Borrar** pide confirmar ahí mismo, sin otra ventana («¿Borrar a Pancho? Se borran su dibujo y su conversación.»); si era la elegida, el chat vuelve a Ninguna.
- [ ] Si el dibujo trae algo que no es dibujo (un programa, algo de internet), Iridium no lo muestra, dice qué sobra y ofrece **Pedirle a la IA que lo saque** (queda citado en su conversación, D-196).

### MS-6 — Sin movimiento si lo pedí
Como usuario con «menos movimiento» prendido en Windows, quiero que la mascota no se anime.
- [ ] Cada estado es una pose quieta, en el chat, en Ajustes y en la vista previa; cambiar de estado cambia la pose.

## Flujos
### MS-7 — La mascota durante un turno
```
nadie trabaja ─────────────────► Dormida (al final de la conversación)
empieza el turno ──────────────► Pensando, en la línea «Trabajando»
llega un paso ─────────────────► su animación; un paso que no está en la tabla, Afuera
espera la PC (otra IA la usa) ─► Pensando, con el reloj y «Esperando la PC…»
reintenta (no llega a Claude) ─► Pensando
termina bien ──────────────────► Festeja, unos 3 s, debajo de la respuesta → Dormida
termina con una pregunta nueva ► Te espera → al responderla o al empezar otro turno → Dormida / Pensando
falla o se detiene ────────────► Dormida, sin festejar
```
- La línea de lo que hace la IA es una sola por conversación: la del grupo en marcha («Corriendo las pruebas», T-141) o, sin herramienta, «Trabajando». La mascota va en la que se vea.
- Un subagente que trabaja dice cómo va en su bloque; mientras tanto la mascota está en Delegando.
- Al terminar, la línea deja de decir qué hace y la mascota queda sola, debajo de la última respuesta, del mismo tamaño: no salta ni cambia de lugar.

### MS-8 — Elegir
```
[Ajustes] o Ctrl+, → Apariencia › Mascota
   ├─ pasar el mouse / el foco por una → recorre sus diez animaciones
   ├─ tocar una → elegida (borde verde) → el chat la usa en el acto
   ├─ tocar Ninguna → el chat sin mascota, como hoy
   └─ una mía marcada → Editar con la IA · Borrar (confirma en la misma fila)
```
- **No se pudo guardar** (la carpeta de datos no se puede escribir): como el resto de Ajustes, «No se pudo guardar; sigue como antes», y vuelve a marcarse la que estaba.

### MS-9 — Crear la mía
```
Ajustes › Mascota › Crear la mía
   → Iridium crea la carpeta de la mascota con su guía para la IA
   → se cierra Ajustes y se abre su pestaña («Mascota nueva» hasta que tenga nombre)
   → la conversación saluda; el usuario cuenta cómo la quiere
   → la IA guarda el dibujo → la vista previa lo muestra al instante
   → el usuario pide cambios ↺
   → Usar esta mascota → elegida; en Ajustes aparece marcada, con «tuya»
```
- **No se pudo crear la carpeta:** en la fila de Ajustes, en rojo, «No pude crear la carpeta de la mascota. Revisa que la carpeta de datos de Iridium se pueda escribir.»; no se abre nada.
- **El dibujo trae algo que no es dibujo:** la vista previa no lo muestra (MS-W4); el chat sigue con la que estaba (si era la elegida, con su última versión limpia).
- **El dibujo no se puede leer** (quedó a medio escribir): un recuadro de error, «El dibujo no se puede leer: quedó a medio escribir», con **Pedirle a la IA que lo arregle**; el chat sigue igual que arriba.
- **Falta una animación:** se ve el resto y el hueco dice «Falta: se ve Pensando» (si falta Pensando también, Dormida). Se puede usar igual.
- **El nombre:** el que el usuario le dé en la conversación; la IA lo guarda con el dibujo. Sin nombre, «Mi mascota».

## Pantallas
### MS-W1 — La mascota en el turno (en `04-ux.md` › W-12)
- Propósito: ver en qué anda la IA sin leer (MS-1, MS-2).
- Maqueta: `diseno/pantallas/mascotas-turno.html` (recorre un turno: los pasos, el final que festeja y el que te espera).
- Wireframe (la conversación, 360 px):

```
┌──────────────────────────────────────┐
│ El armado tarda mucho    ◔  + Nueva  │
│                                      │
│          Baja la compresión y prueba.│
│ IA                                   │
│ Bajo la compresión y corro las       │
│ pruebas antes de armar.              │
│ ◉  Corriendo las pruebas             │
│ ┌──────────────────────────────────┐ │
│ │ Escribe a la IA…                 │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```
  Al terminar, con una pregunta nueva:

```
┌──────────────────────────────────────┐
│ IA                                   │
│ Las pruebas pasan. ¿Publico la       │
│ versión o la dejo en esta PC?        │
│ Q-12 te espera en la Bandeja         │
│ ◉                                    │
└──────────────────────────────────────┘
```
- La mascota (◉) mide **64 px** (era 32; el doble desde R-211), en el lugar de la ruedita: la línea pasa de un renglón a unos cuatro de alto, el texto queda donde estaba. Es decorativa para el lector de pantalla: lo que hace la IA lo dice el texto, como hoy.
- Estados:
  - **Sin mascota (Ninguna):** como hoy, con la ruedita.
  - **Trabajando:** la animación del paso, a la izquierda del texto.
  - **Esperando la PC:** el reloj y «Esperando la PC…» siguen; la mascota en Pensando a su izquierda.
  - **Terminado:** sola debajo de la respuesta: Festeja y después Dormida, o Te espera.
  - **Conversación vacía:** dormida debajo del texto de **Continuar**.
  - **Menos movimiento:** las mismas poses, quietas.
  - **La mascota elegida no se puede mostrar** (se borró la carpeta a mano, dibujo roto sin versión limpia): la ruedita de siempre, sin aviso en el chat; el aviso está en Ajustes.

### MS-W2 — Ajustes › Apariencia › Mascota (en `04-ux.md` › W-17 y `modulos/apariencia/ux.md` › AJ-W1)
- Propósito: elegir la mascota, o ninguna, viéndolas moverse; crear, editar y borrar las propias (MS-3, MS-5).
- Maqueta: `diseno/pantallas/mascotas-ajustes.html` (con el mouse encima, cada una recorre sus animaciones; Borrar muestra la confirmación).
- Wireframe (la columna derecha de Apariencia, debajo de Tu tema):

```
┌──────────────────────────────────────────────────────────────────┐
│ Mascota           ┌──────┐┌──────┐┌──────┐┌──────┐┌──────┐       │
│ Te acompaña en el │  ✕   ││  ◉   ││  ◉   ││  ◉   ││  ◉   │       │
│ chat mientras la  │Ningu.││Brote ││Chispa││ Nube ││Pancho│       │
│ IA trabaja y      │      ││      ││      ││      ││ tuya │       │
│ cambia según lo   └──────┘└──────┘└──────┘└──────┘└──────┘       │
│ que hace. Moverla ┌──────┐                                       │
│ no gasta uso.     │  +   │                                       │
│                   │Crear │                                       │
│                   └──────┘                                       │
│                   [Editar con la IA]  Borrar                     │
│                   Al pasar el mouse por una, recorre sus         │
│                   animaciones.                                   │
└──────────────────────────────────────────────────────────────────┘
```
- Cada opción: la mascota dormida a **48 px**, su nombre y, si es tuya, «tuya» debajo. La elegida, con el borde verde de lo prendido. Es una sola elección (como opciones de radio): las flechas del teclado pasan de una a otra.
- El orden: Ninguna, las de Iridium, las tuyas (la más nueva al final) y **Crear la mía**, con el borde punteado.
- **Editar con la IA** y **Borrar** aparecen solo con una tuya marcada.
- Estados:
  - **Primera vez:** Ninguna marcada; nada más cambia.
  - **Con una tuya elegida:** lo de arriba.
  - **Confirmar Borrar:** en la misma fila, «¿Borrar a Pancho? Se borran su dibujo y su conversación.» con **Borrar a Pancho** (en rojo) y **Cancelar**.
  - **Una tuya con algo que no es dibujo o rota:** su opción muestra el hueco con el ícono de aviso y «no se muestra»; al marcarla, el recuadro de aviso con lo que sobra y **Pedirle a la IA que lo saque** (MS-W4). No se puede elegir hasta que se arregle.
  - **Error al crear la carpeta:** el texto rojo debajo de las opciones (MS-9).
  - **Muchas tuyas:** las opciones bajan en renglones; la fila crece, la ventana se desplaza.
  - **Nombre largo:** se corta con «…» y se lee entero al pasar el mouse.
  - **Menos movimiento:** al pasar el mouse cambia de pose cada segundo y medio, sin animarse.

### MS-W3 — La carpeta de una mascota: la vista previa
- Propósito: ver cada una de las diez animaciones mientras la IA la dibuja, y quedársela (MS-4).
- Maqueta: `diseno/pantallas/mascotas-crear.html` (tocar una animación la muestra arriba, como en el chat; **Usar esta mascota** pasa a «En uso»).
- Wireframe (la sección; la conversación a la derecha, como siempre):

```
┌──────────────────────────────────────────────────────────────────┐
│ Pancho  tu mascota                          [✓ Usar esta mascota]│
├──────────────────────────────────────────────────────────────────┤
│ ┌───────────────────────────────┐                                │
│ │ En el chat   ◉ Leyendo        │                                │
│ └───────────────────────────────┘                                │
│ ┌──────────┐┌──────────┐┌──────────┐┌──────────┐┌──────────┐     │
│ │    ◉     ││    ◉     ││    ◉     ││    ◉     ││    ◉     │     │
│ │ Pensando ││ Leyendo  ││Escribien.││En la con.││ Probando │     │
│ │ razona   ││ lee, bus.││ edita    ││ comandos ││ pruebas  │     │
│ └──────────┘└──────────┘└──────────┘└──────────┘└──────────┘     │
│ ┌──────────┐┌──────────┐┌──────────┐┌──────────┐┌──────────┐     │
│ │    ◉     ││  Falta   ││    ◉     ││    ◉     ││    ◉     │     │
│ │  Afuera  ││Delegando ││ Festeja  ││Te espera ││ Dormida  │     │
│ │ navegad. ││se ve Pen.││ termina  ││ pregunta ││ nadie    │     │
│ └──────────┘└──────────┘└──────────┘└──────────┘└──────────┘     │
│ Cada vez que la IA guarda el dibujo, se ve acá.                  │
└──────────────────────────────────────────────────────────────────┘
```
- La pestaña de arriba lleva el nombre de la mascota; la barra de secciones, solo **Mascota** (esta vista) y **Archivos**: no es un proyecto, como la carpeta Tema.
- Cada animación a **72 px**, sobre el negro del chat, con su nombre y cuándo se ve (los pasos que la disparan, en corto). Tocar una la pone en «En el chat», a 64 px junto a su texto, para ver cómo se lee a su tamaño real.
- Estados:
  - **Vacía** (la IA todavía no guardó nada): en lugar de la grilla, el recuadro punteado «Todavía no hay dibujo. Cuéntale a la IA cómo la quieres; cada vez que lo guarde, se ve acá.»; **Usar esta mascota** apagado.
  - **Con dibujo:** lo de arriba; se pone al día solo cada vez que la IA guarda.
  - **En uso:** el botón es la señal «✓ En uso en el chat».
  - **Falta una animación:** su cuadro, punteado, con «Falta» y «Falta: se ve Pensando» en naranja.
  - **Trae algo que no es dibujo o no se puede leer:** MS-W4.
  - **Menos movimiento:** las diez, quietas, cada una en su pose.

### MS-W4 — La vista previa con algo que no es dibujo
- Propósito: decir qué sobra para que la IA lo saque, sin mostrar lo que no se puede mostrar (MS-5).
- Maqueta: `diseno/pantallas/mascotas-crear-aviso.html`.
- Un recuadro de aviso: «Pancho trae algo que no es dibujo», qué sobra en palabras del usuario (un programa, un enlace a una página de afuera, una imagen de afuera) y que Iridium no lo muestra hasta que la IA lo saque; **Pedirle a la IA que lo saque** deja el pedido citado en su conversación, con la lista exacta de lo que sobra (D-196). Debajo, el recuadro punteado «Las diez animaciones se ven acá cuando el dibujo esté limpio.» y **Usar esta mascota** apagado.
- Si el dibujo no se puede leer: el recuadro es de error, «El dibujo no se puede leer: quedó a medio escribir», con **Pedirle a la IA que lo arregle**.

## Accesibilidad
- La mascota es decorativa: lo que hace la IA lo dice el texto de la línea, que ya se anuncia como estado; la mascota no suma anuncios.
- «Te espera» no depende solo del dibujo: la pregunta sigue en la Bandeja y en el final del turno, como hoy.
- En Ajustes, las opciones son una sola elección con nombre (Ninguna, Brote, Pancho, tuya…), se recorren con las flechas y animan también con el foco del teclado.
- Menos movimiento de Windows: poses quietas en todos lados (lo asegura Iridium al servir el dibujo, S-15).
- La guía para la IA pide que el dibujo llene su cuadro (el cuerpo, al menos la mitad del alto) y se lea sobre el negro: en el chat un dibujo chico no se distingue.

## Piezas de UI nuevas
| Pieza | Por qué hace falta | Agregada al sistema |
|---|---|---|
| La mascota en la línea de lo que hace la IA (32 px, en lugar de la ruedita; sola al terminar) | No había un dibujo animado en la conversación | no (paso 6, con el visto bueno de la UX) |
| Opción de mascota (el dibujo a 48 px, nombre y «tuya»; elegida con el borde verde; la punteada de Crear la mía) | Elegir viendo el dibujo, como una tarjeta de tema chica | no (paso 6) |
| Cuadro de animación de la vista previa (72 px, nombre, cuándo; el hueco «Falta») | Ver las diez a la vez | no (paso 6) |

## Lo que elegí y se repasa con la maqueta
Lo decidido acá sin preguntar, para el repaso de la UX con las mascotas de Iridium dibujadas (el paso «Elegir las mascotas de Iridium y repasar la UX»):
- La mascota **en lugar de la ruedita**, a 64 px (no al lado de ella): una sola cosa que se mueve por línea.
- **Te espera se queda** hasta que respondas o empiece otro turno; Festeja dura unos 3 s.
- **Ninguna** es una opción más en lugar de un interruptor aparte: una sola elección.
- **Usar esta mascota** es explícito en la vista previa: crear una no cambia la del chat hasta que la elijas.
- Lo que no es dibujo **no se muestra en ningún lado** (ni en la vista previa) hasta que la IA lo saque.
- **Cuatro de Iridium** (Brote, Chispa, Nube y Tecla), con caracteres bien distintos; con las cuatro, en Ajustes las tuyas bajan a un segundo renglón.
- En las de Iridium, **los colores del personaje son del dibujo** (no cambian con el acento); lo que dice algo usa los del tema: el tilde de Probando en el verde de lo que funciona, el aviso de Te espera en el naranja de lo que espera.
- Lo que acompaña a cada animación (los puntos de Pensando, las líneas de Leyendo, el «>_» de la consola, el tilde, la flecha, la copia chica que sale al delegar, las chispas, el «!» y las «z») es **el mismo en las cuatro**, para que una animación se reconozca igual con cualquier mascota.

## Para el diseño técnico
- Qué animación va sale del nombre del paso que Iridium ya muestra (T-141) con la tabla de `propuesta.md`; «Te espera» necesita saber que el turno dejó una pregunta nueva, y salir de ahí al responderla.
- La mascota elegida se guarda en las preferencias; las propias, en carpetas dentro de la de Iridium (como `.iridium\Tema`), con su dibujo, su nombre, la guía y las reglas para la IA. De la elegida se guarda la última versión limpia, para seguir mostrándola si la IA la deja con algo que no es dibujo.
- La carpeta de una mascota abre una vista propia (Mascota y Archivos), que se pone al día al guardar el dibujo.
- Los tamaños: 64 px en el chat (R-211), 48 en Ajustes y 72 en la vista previa; el mismo dibujo en todos, servido como imagen (S-15).
