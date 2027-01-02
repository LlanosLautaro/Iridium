# Trabajo

Las ideas y los pendientes de la IA, cada uno con su estado (framework de Iridium). Pasado al framework el 2026-11-06: juntó «Ideas para después» de `00-idea.md`, «Ideas del brainstorming» de `01-exploracion.md`, «Ideas nuevas» de `07-construccion.md`, el Backlog de `10-operacion.md` y los «Pendientes» de `estado.md` y de los frentes. La prioridad del Backlog (Must, Should, Could) va en el texto.

## T-1 — La guía según el tipo de proyecto (app, herramienta, juego)
Estado: hecho · Idea: IA · Frente: Tipos de proyecto · Fecha: 2026-10-21 · Origen: `00-idea.md`, Q-13, Q-80, Q-328
Evaluada el 2026-11-25: una variante del framework por tipo de proyecto (la herramienta personal sin lanzamiento, el juego con su propio flujo) y los formularios para contestar antes de hablar con la IA. Grande, del frente Plantillas (T-81), que ya arma piezas por tipo de app. No va directo: hace falta que elijas qué tipo va primero, y el del juego conviene escribirlo cuando haya un juego de verdad para probarlo.
Para juegos (historia, arte, música, mundo, motor propio) el flujo cambia desde la raíz; el framework preguntaría al empezar si es una app o un juego. Con formularios prearmados para contestar antes de hablar con la IA (Q-13; los formularios se verían en la Bandeja de entrada).
Lo de la conversación del 2026-10-30 (Q-80): una herramienta personal no tiene lanzamiento real; el hito 9 se vuelve «ponerla en uso» (instalar, actualizar, copias de seguridad) y el 10 casi no aplica. Un juego cambia desde la raíz (documento de diseño, prueba de una porción jugable, motor y contenido como frentes paralelos sobre un motor estable); conviene escribir esa variante cuando haya un juego de verdad para probarla. La otra mitad de esa idea, los frentes en paralelo, se decidió en D-063 (el núcleo con un portón «estable», hasta dos frentes activos, el Mapa y la Bandeja por frente) y la sigue el frente Orden. Que el framework venga con Iridium ya está (D-086).
Hecho el 2026-12-02: cada proyecto dice su tipo (app, herramienta personal o juego) al crearlo o desde el menú de la tarjeta, y el framework guía distinto a una herramienta personal en los hitos 1, 2, 9 («Ponerla en uso») y 10 (frente Tipos de proyecto, cerrado con 1.7.0). La variante propia del juego sigue como T-154.

## T-2 — Un canvas para pensar una idea con la IA
Estado: nueva · Fecha: 2026-10-21 · Origen: `00-idea.md`, D-008
Evaluada el 2026-11-25: un lienzo (Excalidraw) dentro de Iridium, con los dibujos como archivos del proyecto y la IA dibujando en vivo con el MCP de Excalidraw. Grande, cerca del frente Diseño o como sección propia. No va directo: D-008 lo postergó, y hace falta que digas si lo querés ahora y dónde va.
Recomendación: rechazar — lo absorbe la pizarra (T-300), que ya nació del uso, y los diagramas que escribe la IA ya se ven dibujados. Un lienzo entero adentro de Iridium es grande y repetiría eso.
Postergado por D-008. Candidato: Excalidraw dentro de la app, con los dibujos como archivos del proyecto. Variante del brainstorming: la IA dibuja en vivo en el canvas mientras se conversa (kit de agentes de tldraw, MCP de Excalidraw).

## T-3 — Vista del plan de cada proyecto
Estado: hecho · Fecha: 2026-10-21 · Origen: `00-idea.md`
Hitos, iteraciones, decisiones y módulos: es el Mapa (D-008, D-035). Lo que falta del plan completo, en T-31.

## T-4 — Bandeja única de pendientes del usuario
Estado: hecho · Fecha: 2026-10-21 · Origen: `00-idea.md`, D-010
Las `Q-n` de todos los proyectos: es Pendientes (D-010, D-022); pasa a llamarse Bandeja de entrada con el frente Orden (D-097).

## T-5 — Biblioteca de diseño local
Estado: hecho · Fecha: 2026-10-21 · Origen: `00-idea.md`, D-011 · Tamaño: grande
Design systems, patrones y capturas de páginas de referencia; prototipos con comentarios. Es el frente Diseño, activo desde el 2026-11-07 como un «Claude Design» local (D-102, `modulos/diseno/`). Del brainstorming: que la biblioteca arranque con los design systems de los proyectos propios, y perillas en vivo dentro de los prototipos (C-34).
Hecho el 2026-11-27: el frente Diseño quedó cerrado (1.4.0).

## T-6 — Revisión con comentarios sobre apps web y Electron
Estado: hecho · Fecha: 2026-10-21 · Origen: `00-idea.md`, D-012, D-046
Entró al MVP por D-046 (D-012, D-047): el frente Revisión de la app. Para Android, T-17.

## T-7 — Gestor de skills
Estado: hecho · Fecha: 2026-10-21 · Origen: `00-idea.md`, D-064
Las skills locales compartidas, verlas y administrarlas desde Iridium: el frente Skills (D-064, D-068). Elegir las skills de cada proyecto y adaptar las públicas siguen en T-33 (C-46 a C-48).

## T-8 — Puente PC–celular
Estado: pendiente · Frente: Android · Fecha: 2026-10-21 · Origen: `00-idea.md`, D-003, D-005
APKs, archivos, textos, notificaciones; quizás instalar desde la PC. Should: del celular a la PC y la misma pieza para otro proyecto y otra app (C-41, C-42).

## T-9 — Iridium en el celular (Android)
Estado: hecho · Frente: Android · Idea: IA · Fecha: 2026-10-21 · Origen: `00-idea.md`, Q-30
Pasada a frente el 2026-12-02 (D-234): el celular es el frente Android; Linux sigue aparte como T-167.
Evaluada el 2026-11-25: Linux es mediano (Electron arma para Linux, pero hay que revisar lo que hoy es de Windows: el instalador, las rutas con variables, la consola de abajo y Usar la PC) y necesita una PC con Linux para probarlo. El celular es otra app que habla con la PC: grande, va con el Puente (T-8). Necesita que digas si alguna de las dos te sirve hoy.
Linux sale casi gratis porque Electron es multiplataforma; el celular es otra app: pantalla chica y Claude Code no corre ahí, así que hablaría con la PC.
Hecho el 2026-12-23: la app del celular está en uso y le habla a tu PC; lo último fue compartir con Iridium desde otras apps. Registrarla ante Google sigue en T-331, y lo que falta del celular, en su ruta.

## T-10 — Las ideas técnicas del hito 0
Estado: hecho · Fecha: 2026-10-21 · Origen: `00-idea.md`
- Usar la suscripción y no la API (para uso personal Anthropic lo permite; la API hace falta solo si la app se distribuye a otros): D-006, D-025.
- Claude Code por debajo como motor; la app es la capa de gestión y de interfaz: D-006, D-007.
- Para el puente, mirar primero lo que existe (LocalSend, KDE Connect, Syncthing, Taildrop, ADB por Wi-Fi): D-005.

## T-11 — Tareas como tarjetas que un agente toma
Estado: hecho · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md` (idea de Vibe Kanban)
Hecho el 2026-11-25: es Frentes con el avance solo (FS-I1 a FS-I4): los pasos de cada frente son las tarjetas y la IA los toma sola por tamaño. Mover tarjetas a mano no se pidió; si hace falta, va como idea nueva.
Evaluada el 2026-11-25: buena parte ya está: Frentes muestra los pasos como tareas y el avance solo los toma por tamaño (FS-I1 a FS-I4). Lo que quedaría (mover las tareas a mano o dárselas a la IA desde el tablero) es mediano, del frente Frentes. Necesita que digas si falta algo o si se cierra como hecha.
Conectadas a las iteraciones del framework.

## T-12 — Un mod de Claude Code con el estado del proyecto al lado del chat
Estado: descartado · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md`
Aunque la app principal sea propia.

## T-13 — Mandar tareas desde el celular con Dispatch
Estado: hecho (2026-12-03, la investigación de Android: `modulos/android/investigacion.md`; Dispatch se está retirando, sigue la app propia, D-237) · Frente: Android · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md`
Evaluada el 2026-11-25: usar Dispatch (mandarle tareas a Claude desde el celular) en vez de construir algo propio. Investigar si esas tareas llegan a Claude Code en esta PC y cómo las vería Iridium es chico, del Puente (T-8); usarlo necesita tu cuenta y tu celular, así que no va directo.
Usar Dispatch en vez de construir algo propio para eso.

## T-14 — Puente: avisos y descargas de APK
Estado: hecho · Frente: Android · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md`
Evaluada el 2026-11-25: avisar con ntfy cuando se arma un APK y publicarlo en un lugar fijo para que Obtainium lo actualice en el celular. Mediano, del Puente (T-8), y se apoya en Abrir, que ya arma las apps solas. No va directo: necesita una app Android tuya que se arme y tu celular para probarlo.
Evaluada de nuevo el 2026-12-15: los APK ya llegan por Apps de la app del celular (D-333); queda avisar de una pregunta que frena, un paso terminado o un APK listo. Mediano; por dónde llegan los avisos se decide en Q-517 y después va sola.
Hecho el 2026-12-16: los avisos llegan por la app de Iridium con la app cerrada y la pantalla apagada, con el aviso fijo y sin gastar batería de más (AN-I3, probado en Q-518).
Decidido en Q-517 (D-360): los avisos los da la app de Iridium del celular, que escucha a la PC en segundo plano con un aviso fijo de Android; sin ntfy. Avisa una pregunta que frena, un paso terminado y un APK listo.

## T-15 — Puente: «Recibir por enlace» de LocalSend
Estado: descartado · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md`
Evaluada el 2026-11-25: «Recibir por enlace» es una función de LocalSend, casi no hay que construir: a lo sumo un acceso desde Iridium y explicar cómo se usa. Chico, del Puente (T-8). Necesita que tengas LocalSend y lo pruebes con un celular ajeno.
Recomendación: rechazar — LocalSend ya lo hace sin Iridium: no hay nada que construir. Mandar cosas entre tu celular y la PC sigue en la ruta de Android (T-8).
Para mandar algo desde un celular ajeno sin instalar nada.

## T-16 — Comentar un documento párrafo por párrafo
Estado: descartado · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md` (idea de Plannotator), C-20
Evaluada el 2026-11-25: hoy se comenta la app en Revisión, y los documentos solo se leen en Docs. Faltaría comentar un párrafo en Docs y que el comentario le llegue a la IA como los de Revisión. Mediano, del Núcleo (Docs, con la pieza de Revisión). Hace falta que apruebes dónde se ve el comentario; después puede ir sola.
Comentar un documento del plan y devolvérselo a la IA. Could en `02-definicion.md`.

## T-17 — Revisión para las apps Android
Estado: descartado · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md`, D-012
Evaluada el 2026-11-25: comentar capturas de una app Android como hoy se comenta Iridium en Revisión (subir la captura, o sacarla del celular conectado, y marcar sobre ella). Mediano a grande, del frente Revisión. No va directo: necesita una app Android tuya en uso y tu celular para probarlo.
Comentarios sobre capturas, más adelante.

## T-18 — Avisar cuando hay dos copias de la misma skill
Estado: hecho · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md` · Tamaño: chico, sola
Evaluada el 2026-11-25: en Skills, avisar cuando la misma skill está en dos lugares (la carpeta de Skills, un plugin, la configuración global). Chico, del frente Skills, junto con T-44 (sacar las copias dobles). Puede ir directo a hacerse.
En la sección Skills.
Hecho el 2026-11-26: el aviso ya estaba (la señal «doble» en las dos copias y, en el detalle, cuál sobra con Pedir que la saquen); faltaba que se viera con el grupo plegado: ahora la fila del grupo lleva la señal.

## T-19 — El Gestor como acceso rápido dentro de VS Code
Estado: descartado · Fecha: 2026-10-22 · Origen: `01-exploracion.md`
El Gestor se descontinuó (D-062).

## T-20 — Tareas de cada iteración como archivos con un tablero encima
Estado: descartado · Idea: IA · Fecha: 2026-10-22 · Origen: `01-exploracion.md` (idea de Backlog.md)
Para el hito 7. En parte lo cubre `trabajo.md` (D-094).

## T-21 — Una sección de aprobados provisionales
Estado: descartado · Idea: IA · Fecha: 2026-10-29 · Origen: Q-74
Could. Ver en Iridium, de todos los proyectos, lo que quedó aprobado provisional con sus pruebas a mano pendientes, y poder marcarlas cuando se hacen.

## T-22 — Un atajo a las ideas en la barra de la izquierda
Estado: hecho · Fecha: 2026-10-29 · Origen: Q-74
Hecho en D-089, «Ideas del proyecto». Con el frente Orden pasa a leer `trabajo.md` (OR-I3).

## T-23 — Compartir Iridium con conocidos, con actualizaciones
Estado: hecho · Fecha: 2026-10-29 · Origen: Q-72, D-054
El frente Compartir (D-069, D-070) y las versiones publicadas en GitHub (D-084, D-085). Falta solo invitar a la otra persona (Q-126), en pausa desde el 2026-11-16 a pedido del usuario. Lo que se anotó al principio:
- **GitHub:** el repo era solo local. Si el código es privado, los conocidos no pueden bajar las actualizaciones sin una clave; la salida habitual es un repo público solo con los instaladores, o hacer público el código.
- **Carpeta de proyectos:** estaba fija; hay que dejar elegirla al primer arranque.
- **La forma de trabajar:** sin la guía instalada, los proyectos de otros se ven casi vacíos: repartirla con Iridium o que Iridium la instale.
- **Claude Code:** la app trae el suyo y usa la sesión de cada uno; falta confirmar que las condiciones de uso lo permitan en una app repartida.
- **Perfil y protección:** la actualización automática es un canal para meter código en PCs ajenas, con una IA que ejecuta comandos sin pedir permiso (D-021): la cuenta de GitHub necesita doble factor, y el instalador sin firma muestra el aviso de SmartScreen.
- De paso, la actualización al cerrar resuelve «Armar Iridium no puede reemplazar la app abierta».

## T-24 — Postergar una prueba sin perderla
Estado: hecho · Fecha: 2026-10-30 · Origen: Q-81
El botón **Postergar**, en I-8 (D-063).

## T-25 — Ideas y Skills como paneles del inicio
Estado: hecho · Fecha: 2026-10-30 · Origen: D-068, D-079
Skills, en D-068; Ideas es el frente Inicio (D-079).

## T-26 — Temas
Estado: hecho · Fecha: 2026-10-30
Iridium y Carbón (D-066), en el frente Apariencia y ajustes.

## T-27 — Ajustes y perfil
Estado: hecho · Fecha: 2026-10-30
La ventana de Ajustes (D-065).

## T-28 — Más capacidades de Claude
Estado: hecho · Frente: Paridad · Fecha: 2026-10-30
Los complementos (plugins) de Claude Code, usar la PC (*computer use*) y el navegador desde las sesiones de Iridium. Era el frente Capacidades (D-102); desde D-166 es la segunda parte de Paridad.
2026-11-24: definición en borrador e investigación (S-8, `modulos/paridad/definicion.md` › Segunda parte). Se decide en Q-282 a Q-284.
2026-11-24: PA-I4 (ver y apagar los conectores) probada en Q-287; siguen PA-I5 (el navegador) y PA-I6 (la PC).
2026-11-24: PA-I5 (el navegador) probada en Q-288; sigue PA-I6 (la PC).
2026-11-24: PA-I6 (la PC, con Windows-MCP) construida; se prueba en Q-292.
Hecho el 2026-11-25: PA-I6 probada en Q-292 y la calidad (paso 8) hecha: Conectar con la lista de la última vez a la vista no hacía nada (arreglado), la PC y el navegador juntos, Windows-MCP roto o desinstalado, la accesibilidad de la sección y la seguridad de la PC (`modulos/paridad/estado.md` › Calidad). Paridad completa, 1.1.0.

## T-29 — Mantenimiento: subir los parches
Estado: hecho · Fecha: 2026-11-02 · Origen: `10-operacion.md` › Mantenimiento
Should. React 19.3.1, Zustand, Vitest, Playwright 1.64 y el SDK de Claude Code 0.3.316, con las pruebas completas y armar.
Hecho el 2026-11-26: subieron los parches y versiones menores (React, Zustand, Vitest, Playwright, Biome, Electron 44, Vite 7; el SDK ya estaba al día por T-79), con las pruebas completas y armar en verde. Sin cambios a la vista. Las versiones mayores (Electron 45, Vite 8) quedan para cuando hagan falta (`10-operacion.md` › Mantenimiento).

## T-30 — Lo del Gestor que falta en Iridium
Estado: pendiente · Origen: C-8, C-9 · Tamaño: grande
Should. Búsqueda entre proyectos, grupos y filtros. El menú del clic derecho y Nuevo proyecto ya están (D-089).

## T-31 — Plan completo
Estado: pendiente · Origen: C-15, C-16, C-18, C-19 · Tamaño: grande
Should. Decisiones, módulos como caja, todos los planes en una vista, diagramas.

## T-32 — Respaldo de `.iridium` en GitHub
Estado: pendiente · Fecha: 2026-11-04 · Origen: D-087 · Tamaño: mediano
Should. Un botón en Ajustes › Proyectos que publique Ideas y Skills como repos privados y los suba solo; hoy se hace con Abrir como proyecto › Git › Publicar en GitHub.

## T-33 — Las Could de la definición
Estado: pendiente · Origen: `02-definicion.md` › Funcionalidades · Tamaño: grande
Could. C-17, C-20, C-27, C-34, C-43, C-46 a C-48 (entre ellas, elegir las skills de cada proyecto y adaptar las públicas, D-064).

## T-34 — Revisión: la línea «Página» con la ruta relativa
Estado: hecho (2026-11-20) · Frente: Revisión de la app · Origen: D-082
Should. La línea «Página» de un comentario guarda la ruta entera de la app (con la carpeta de proyectos); en el repo de Iridium conviene que quede relativa al proyecto. Hecho el 2026-11-20: dentro del proyecto queda relativa (`docs/diseno/pantallas/grilla.html`); fuera, sin las carpetas de la PC (`…/app.asar/out/renderer/index.html`); los 94 comentarios de este repo, pasados.

## T-35 — Seguir a la IA, el cierre con comprobación y los avisos de Windows
Estado: pendiente · Origen: C-4, C-6, C-51 · Tamaño: mediano
Should.

## T-36 — Pendientes completos
Estado: pendiente · Origen: C-24 a C-26, C-28 · Tamaño: mediano
Should. Adjuntos, formulario de arranque, respuestas que la IA toma sola, preguntas del chat que pasan a `Q-n`.

## T-37 — El `.zip` de `pnpm publicar`, más chico
Estado: hecho · Frente: Compartir · Origen: D-085
Could. Pesa unos 280 MB: probar a comprimirlo más. Hecho el 2026-11-20 con D-161 (CO-I8): las copias bajan solo la pieza de la app (2 MB) cuando Electron y Claude Code no cambian; el `.zip` completo, 271 MB sin los idiomas que no se usan. La prueba al publicar, Q-225.

## T-38 — Número de versión y `CHANGELOG.md`
Estado: hecho · Frente: Compartir · Origen: D-077, Q-109
Hecho el 2026-11-25: la lista de cambios quedó resuelta de otra forma con D-192 (Q-290): cada versión nueva dice qué trae en el aviso de la esquina, sacado de sus commits, sin un `CHANGELOG.md` aparte.
Could. La opción A de Q-109, cuando quieras. El número ya está (T-121, D-182): queda la lista de cambios.

## T-39 — Defecto 1: una prueba que falla a veces en la tanda completa
Estado: hecho (2026-11-25, el avance solo) · Origen: `08-calidad.md` › Defectos · Tamaño: chico, sola
Las veces que volvió fueron las tres de `r3-electron` (Defecto 7), con dos causas. Una, de la prueba: la app de muestra «Luna» guardaba sus datos en una carpeta fija de Windows que pasaba de una tanda a otra (la extensión con el puerto y el código de cuando se guardó, y lo que recuerda) y usaba los mismos puertos que `r2-revision`, que corre justo antes; ahora tiene carpeta de datos por tanda y puertos propios, y las tres van en serie: si una falla, las otras no corren en vez de fallar con un número que no es el suyo (el «R-1 donde esperaba R-2»). La otra, **del ayudante de Electron, que va en las apps de tus proyectos**: si la extensión terminaba de cargar con la página de la app a mitad de carga, la página recibía la capa de comentar pero no la parte que lee los componentes, y el comentario salía sin «Dónde» ni componentes. Ahora el ayudante lo mira cuando la página termina de cargar y, si le falta, la recarga una vez. La tanda completa también encontró que `pa1-comandos` cerraba la app con la IA a mitad de un turno (Iridium pregunta antes de cerrar y la prueba se quedaba esperando): ahora espera a que la IA termine. La de `d060` (Defecto 1 original) no se repitió desde el 2026-11-01; si vuelve, va en un T-n nuevo con su `error-context`.

## T-40 — Defecto 4: `minimatch` vulnerable dentro de `electron-builder`
Estado: descartado · Origen: `08-calidad.md` › Defectos
Descartado el 2026-11-25: repetido, lo sigue T-79 (los avisos de `pnpm audit`, que incluyen este `minimatch`).
No viaja en la app. Se cierra cuando `electron-builder` lo actualice (se mira en cada mantenimiento).

## T-41 — Deuda: lo copiado del Gestor sin usar y la ventana sin minificar
Estado: hecho (2026-11-26) · Origen: `07-construccion.md` › Deuda técnica · Tamaño: chico, sola
Lo copiado se usa con C-9 y C-10, o se borra; la ventana se minifica si el arranque pasa de 2 s.
Hecho el 2026-11-26: se borró lo del Gestor que nada usaba (la lista por secciones, el formulario de edición, la última actividad vieja y sus pruebas; unas 800 líneas); los casos límite de la lista (nombres raros, fichas rotas, 300 proyectos en menos de 2 s) ahora prueban la lista de la grilla. El arranque tarda 1,1 s hasta ver las tarjetas: la ventana sigue sin minificar (`07-construccion.md` › Deuda técnica).

## T-42 — Sacar de `carpeta-iridium.ts` el nombre viejo de la carpeta de skills
Estado: hecho (2026-11-26) · Origen: D-082, Q-127 · Tamaño: chico, sola
Q-127 ya dio bien la mudanza.
Hecho el 2026-11-26: Iridium ya no busca las carpetas de Ideas y Skills de antes sueltas en la carpeta de proyectos (con su nombre viejo): se mudaron en Q-127. La mudanza desde otra carpeta de Iridium (D-087) sigue igual. De paso, una carpeta que se llame `Ideas` entre tus proyectos ahora sale como un proyecto más, en vez de tomarse por la de las ideas. Sin cambios a la vista.

## T-43 — El framework reemplaza a la guía y a `gestor-proyectos`
Estado: hecho (2026-11-20) · Frente: Skills · Origen: D-092, D-095
Lo pendiente de las dos (D-062, D-063, D-068, Defectos 13 y 14, Q-115) ya estaba en el framework, salvo cómo se llena la ficha y el repaso de todos los proyectos: pasaron a `referencias/ficha.md`. Se borraron las dos skills (de la carpeta Skills, con git) y sus enlaces en la carpeta de Claude, y el hook `comprobar-preguntas.mjs` de la configuración global (lo revisa el control). Las instrucciones globales y el `CLAUDE.md` de Ideas dicen que los proyectos se trabajan desde Iridium (D-093, D-095) y apuntan a la carpeta Skills, no a la vieja. Los `CLAUDE.md` de los demás proyectos se ponen al día con Pasar al framework, uno por uno.

## T-44 — Chat de Skills: traer las skills que la licencia permite
Estado: descartado (Q-420, D-305: no se trae ninguna; se mejora el diseño de Iridium, T-218) · Frente: Skills · Origen: D-014
Traer a la carpeta Skills las skills que la licencia permite y sacar las copias dobles.
El 2026-12-05 se repasó qué se puede traer, con su licencia (`modulos/skills/investigacion.md`).

## T-45 — Las rutas que nombran la carpeta vieja, después de Mover
Estado: hecho (2026-11-20, con T-43) · Origen: Q-127
Las instrucciones globales y el `CLAUDE.md` de Skills apuntan a la carpeta Skills de Iridium, y el de Ideas dice que la raíz está dos niveles arriba. En la configuración de Claude no quedan rutas a la carpeta vieja.

## T-46 — Un solo botón Actualizar
Estado: hecho · Frente: Orden · Fecha: 2026-11-06 · Origen: R-12
Arma y reinicia, con sus estados (W-1). Hecho en OR-I2 (2026-11-06); probado con la app de uso diario en Q-142 (2026-11-07), las cuatro casillas bien.

## T-47 — D-100 en el código
Estado: hecho · Frente: Orden · Fecha: 2026-11-06 · Origen: D-100
El botón primario claro y las cuentas en gris (OR-2, en OR-I2: hecho), y el ⚠ de Skills en gris (OR-I4, 2026-11-07: la cuenta de Framework, las dobles, el enlace roto y el aviso del detalle de una skill).

## T-48 — Tocar «! N avisos del framework» abre la lista
Estado: hecho · Frente: Orden · Fecha: 2026-11-06 · Origen: W-2
Hecho en OR-I4 (2026-11-07): tocar los avisos de la tarjeta (o «Ver los avisos del framework» en su menú) abre Skills › Framework con la lista de ese proyecto desplegada.

## T-49 — Pasar al framework desde Skills cita la referencia nueva
Estado: hecho · Frente: Orden · Fecha: 2026-11-06 · Origen: OR-I4
El pedido cita `referencias/pasar-al-framework.md` del framework en vez de `actualizar-formato.md` de la guía, y el motor falso lo reconoce (OR-I4, 2026-11-07).

## T-50 — Pasar Iridium al framework
Estado: hecho · Frente: Orden · Fecha: 2026-11-06 · Origen: OR-I1
Con `referencias/pasar-al-framework.md`, hasta que el control dio cero (`modulos/orden/estado.md` › OR-I1).

## T-51 — «Ver en Framework» en Ideas
Estado: hecho · Frente: Orden · Fecha: 2026-11-07 · Origen: W-10
La línea del final de Ideas («Las ideas de N proyectos no aparecen…») lleva **Ver en Framework**, que abre Skills › Framework. Hecho en OR-I4 (2026-11-07). Se fue con Ideas como bloc de notas (D-126, 2026-11-16).

## T-52 — Un sonido para cuando el agente termine de trabajar (cuidado de que no suene cuando el aente simplemente está esperando mientras hace pruebas)
Estado: hecho · Idea: IA · Fecha: 2026-11-07
Hecho el 2026-11-23 (D-183), a pedido del usuario al sacar el Claude Notifier (T-119): suena una vez cuando la IA terminó de verdad (después de lo de fondo y del control), no si se la detuvo o falló; sin avisos de Windows. Ajustes › Notificaciones: prendido, cuál de cuatro y si suena con el avance solo (apagado al principio). Pruebas: `tests/t52-sonido.test.ts`, `tests/e2e/t52-sonido.spec.ts`. Se prueba en Q-271.

## T-53 — La captura del detalle de Ideas no sale en auditoria-ux.ts
Estado: hecho · Frente: Diseño · Fecha: 2026-11-07 · Origen: DI-I1
`11-ideas-detalle` se queda esperando un clic (30 s) y no saca la pantalla, en los dos temas. Se arregla con la página de antes y después de DI-I1, que necesita las 30. Hecho el 2026-11-21 con la tanda 19: el detalle sale del proyecto y los selectores viejos de la herramienta, al día (31 pantallas sin fallas).

## T-54 — Cinco pruebas con la app abierta quedaron viejas
Estado: hecho · Frente: Orden · Fecha: 2026-11-08 · Origen: DI-I1 (`test-results/e2e-completo.log`)
Fallan igual en el commit anterior a DI-I1 (79d8c59), así que no son de Diseño (DI-I3 tanda 4: `r7-r8` y la primera de `in1-ideas` se pusieron al día y pasan; quedan las otras tres): `in1-ideas.spec.ts` (las dos: la línea de los que no pasaron ahora suma «Ver en Framework», T-51), `or4-mapa.spec.ts` › la tabla ancha en Docs no se desplaza en su recuadro (A-10), `r2-revision.spec.ts` › un proyecto Electron sin la línea (no encuentra el botón de Revisión) y `r7-r8-proyectos.spec.ts` › sus ideas y sus skills (no hay Trabajo en la barra). Ver en cada una si cambió la app a propósito (se corrige la prueba) o si es un error (se corrige la app); la de la tabla puede ser el criterio de Q-146.
Hecho el 2026-11-15 con DI-I3 tanda 7: dos pruebas al día (sin framework no hay Docs ni Revisión, D-095) y un error de la app corregido (las palabras de una tabla se cortaban por letra y la tabla nunca se desplazaba, A-10). Detalle en `modulos/diseno/estado.md` › tanda 7.

## T-55 — Diagramas que dibuja la IA, con recorrido paso a paso
Estado: descartado · Idea: IA · Frente: Paridad · Fecha: 2026-11-09 · Origen: Q-153, `research/referentes-agentes.md` (Beluga)
Evaluada el 2026-11-26: el bloque de datos (nodos, flechas, pasos) y el dibujo con el recorrido en el chat y en Docs. Grande, de Paridad (o un frente propio). No va directo: hace falta que elijas dónde se ve primero (el chat o los documentos) y si alcanza con un diagrama quieto antes del recorrido.
Recomendación: rechazar — lo principal ya está: los diagramas que escribe la IA se ven dibujados en el chat y en Docs (R-191). Lo que falta, el recorrido paso a paso, es grande para lo que suma.
La IA escribe un bloque de datos (nodos, flechas, pasos) y Iridium dibuja un diagrama: pasar el mouse resalta lo conectado, un clic muestra el detalle y un recorrido explica una cosa por vez. En el chat, en los documentos y en los resúmenes de hito. Solo datos, sin código.

## T-56 — La prueba visible de lo hecho
Estado: descartado · Idea: IA · Frente: Paridad · Fecha: 2026-11-09 · Origen: Q-153, `research/referentes-agentes.md` (Beluga)
Lo que la IA produce mientras trabaja (capturas, resultados de pruebas) aparece en vivo y lo mejor queda adjunto a la iteración o a la `Q-n` de prueba como evidencia.
Descartada el 2026-12-23 (Q-564): alcanza con las capturas del evaluador en `docs/evidencia/` y con ver en el chat la imagen que nombra la IA (T-322).

## T-57 — Dictado
Estado: descartado · Idea: IA · Frente: Paridad · Fecha: 2026-11-09 · Origen: Q-153, `research/referentes-agentes.md` (Orca)
Un atajo y se habla: el texto entra al mensaje para la IA. Para dirigir con ideas sueltas.

## T-58 — Lo que DI-I3 cambia en la app además de pasar las piezas
Estado: hecho · Frente: Diseño · Fecha: 2026-11-09 · Origen: R-28, R-29, R-38, D-108 a D-111
Sacar la sección Bandeja de todos (D-111; Skills pasa a Ctrl+2 e Ideas a Ctrl+3), la sección Trabajo de un proyecto, Ideas como bloc de notas (D-112) y «Guardar a medias» (lo escrito ya se guarda solo); pasar todos los textos de la app a español neutro, también los que no están en las maquetas (errores, avisos, cuadros; D-110); la barra de abajo sin Claude, sesiones ni hora (D-108). Va con DI-I3 porque ahí se rehacen esas pantallas. La barra de abajo quedó hecha en la tanda 3 (2026-11-14); la Bandeja de todos y Trabajo salieron en la tanda 4 (2026-11-14). «Guardar a medias» y «Se guarda en respuestas/…» salieron con la Bandeja en la tanda 6 (2026-11-15). Ideas como bloc de notas quedó en la tanda 8 (2026-11-16, D-126). Queda el español neutro, con la tanda de cada sección. De la grilla (tanda 17, 2026-11-21), lo que la maqueta suma y la app no tiene: el botón ⋯ de la tarjeta al pasar el mouse y «archivado el …» con la fecha. Hecho el 2026-11-21 con la tanda 19: el ⋯, «archivado el …» (con `archivadoEl` en la ficha) y el español neutro en los errores y avisos que faltaban.

## T-59 — Rehacer Trabajo e Ideas
Estado: hecho · Frente: Diseño · Fecha: 2026-11-09 · Origen: R-40, Q-155
La pestaña Trabajo es una lista larga de texto sin un uso claro. El usuario propone Ideas como un bloc de notas libre (pegar enlaces y lo que sea; después se pide en el chat) y algo gráfico para ver qué se está haciendo y qué está anotado. Q-155 (B, D-112): Trabajo sale de la vista e Ideas es un bloc de notas; maquetas hechas el 2026-11-09. En la app, con T-58.

## T-61 — Estilos de texto con nombre en el sistema
Estado: hecho · Frente: Diseño · Fecha: 2026-11-09 · Origen: Q-159, D-114
Título, cuerpo, rótulo, código…: cada estilo con tamaño, interlineado y peso, y un ejemplo en Diseño › Sistema. Definir cómo se escriben en `tokens.css` (o en `piezas.css`), con el lector, el control y las pruebas en el mismo cambio. Antes de DI-I3. Hecho el 2026-11-12 (D-116).

## T-62 — Una ficha por pieza en el sistema
Estado: hecho · Frente: Diseño · Fecha: 2026-11-09 · Origen: Q-159, D-114
Las piezas agrupadas (acciones, navegación, avisos, del dominio), cada una con para qué sirve, sus estados y qué tokens usa; Diseño › Sistema las muestra junto a `piezas.html`. Con el lector, el control y las pruebas. Antes de DI-I3. Hecho el 2026-11-12 (D-117).

## T-63 — Las medidas fijas como tokens
Estado: hecho · Frente: Diseño · Fecha: 2026-11-09 · Origen: Q-159, D-114
La altura de la barra, de los controles y de las filas, los anchos de los paneles: tokens con su uso en lugar de números sueltos en `piezas.css`. Sistema las muestra; el control puede avisar de una medida repetida escrita a mano. Antes de DI-I3. Hecho el 2026-11-12 (D-119).

## T-65 — Ver que la IA sigue trabajando aunque espere algo de fondo
Estado: hecho · Frente: Diseño · Fecha: 2026-11-14 · Origen: R-53
Cuando la IA deja algo corriendo de fondo (por ejemplo, las pruebas con la app abierta, que tardan diez minutos) y espera el aviso, la conversación se ve terminada: no hay nada que diga que sigue trabajando ni cuánto falta. El usuario pide un indicador de que está trabajando o esperando; un porcentaje sería ideal, pero alcanza con eso. Ver qué avisa Claude Code de las tareas de fondo y de las esperas, y mostrarlo en la cabecera de la conversación y en la pestaña del proyecto. Va con la tanda del marco de DI-I3. Hecho el 2026-11-14 (DI-I3, tanda 3): Claude Code avisa la lista de lo que corre de fondo, no cuánto falta; la conversación lo nombra con Detener, la pestaña dice «Esperando», la sesión queda abierta y la IA retoma sola (también arregló R-54).

## T-64 — Que un proyecto sepa cuándo el framework le pide algo
Estado: hecho · Frente: Orden · Fecha: 2026-11-12 · Origen: Q-160
Con D-115 el usuario tuvo que pedirle a mano a otro proyecto que pasara su design system: «ese proyecto no sabía que debía hacer eso». Propuso que Iridium le avise al proyecto (por ejemplo, con una línea en su `estado.md`). Cada proyecto ya tiene la fecha de su framework (`**Framework:** AAAA-MM-DD` en `docs/README.md`). Q-161 (A, D-118): novedades del framework con fecha, «N novedades» en la tarjeta y en Skills › Framework, y **Ponerse al día**. Detrás de Diseño; las primeras novedades, las fichas de las piezas (D-117) y las medidas fijas (D-119). Construida el 2026-11-26 (OR-I5, D-199).
Hecho el 2026-11-26: la tarjeta dice «N novedades del framework», Skills › Framework las lista con el filtro Con novedades y Ponerse al día deja el pedido citado en una conversación nueva; probado en Q-312.

## T-60 — Reciclar las guías de impeccable en el framework
Estado: hecho · Frente: Diseño · Fecha: 2026-11-09 · Origen: pregunta del usuario, Q-156
impeccable (licencia Apache 2.0) trae guías para limpiar una pantalla (quitar lo que sobra, bajar el ruido, aclarar los textos, la tipografía) y un piso de calidad con comprobaciones (contraste, espacios, letra). Se pueden pasar en nuestras palabras a `referencias/06-ui.md` del framework, con la atribución que pide la licencia. Q-156 (A, D-113): hecho el 2026-11-09 en `referencias/06-ui.md` › Repaso antes de mostrar una maqueta.

## T-66 — La ventana vuelve como quedó
Estado: hecho · Fecha: 2026-11-15 · Origen: pedido del usuario
Que Iridium recuerde si estaba maximizada o en ventana y vuelva así al abrir. Hecho el 2026-11-15: al cerrar se guardan en `config.json` (`ventana`) el lugar y el tamaño sin maximizar y si estaba maximizada; al abrir vuelve igual. Si ese lugar ya no se ve (se desconectó un monitor), abre con el tamaño de siempre, maximizada si lo estaba. Las pruebas (ventana oculta) no lo guardan ni lo usan. Pruebas: `tests/t66-ventana.test.ts`.

## T-67 — Actualizar solo, sin cortar a la IA
Estado: hecho · Fecha: 2026-11-15 · Origen: pedido del usuario
Que las actualizaciones locales sean automáticas, sin hacerse mientras la IA trabaja o espera. Hecho el 2026-11-15 (D-122): con commits sin armar, ningún archivo a medio cambiar y la IA de Iridium libre un minuto, arma sola; con la versión lista, se reinicia sola cuando ninguna IA trabaja ni espera lo que dejó de fondo y la PC lleva 3 minutos sin usarse. El botón sigue para hacerlo ya. No reintenta solo un armado que falló ni arma lo que `pnpm volver` dejó afuera (`release/retenido.json`) hasta que haya otro commit; una versión que no entró tampoco se reintenta sola. Pruebas: `tests/or2-actualizar.test.ts`, `tests/co6-sin-armar.test.ts` y `co6-sin-armar.spec.ts` › solo.
Q-167 (2026-11-15): la ventana y el reinicio con la PC quieta andan, pero tras un commit de la IA no apareció «Actualizando…» solo. El usuario pide que la espera sea por Iridium sin usar (minimizada, de fondo o sin actividad en su ventana) y no por la PC, porque la sigue usando para otras cosas. Se corrigen las dos cosas antes de la tanda 6 de Diseño; cambia D-122.
Corregido el 2026-11-15: el armado solo sí andaba (los registros muestran que cada commit posterior se armó solo entre 1 y 2 minutos después: 13:03→13:05, 13:22→13:24, 13:29→13:30); armar tarda unos 20 segundos y lo que no pasaba era el reinicio, que esperaba a la PC quieta. Ahora espera a Iridium sin usar 3 minutos y, si no estaba al frente, la versión nueva abre minimizada sin quitar el foco (D-122 al día). Pruebas: `or2-actualizar.test.ts` › Iridium sin usar y `co6-sin-armar.spec.ts` › solo. Q-169 (2026-11-15): probado por el usuario; arma solo tras el commit, no se reinicia mientras la usa, con 3 minutos sin usarla se reinicia y vuelve minimizada, en el mismo proyecto y maximizada si lo estaba.

## T-68 — Medir si conviene un chat nuevo o seguir en el mismo
Estado: hecho · Fecha: 2026-11-15 · Origen: pregunta del usuario, Q-168 · Tamaño: chico, sola
Tamaño sin «sola» hasta el 2026-11-29: antes no hay dos semanas para comparar. Desde el 2026-12-16, `sola`: ya pasaron.
Con los registros de Claude Code se midió cuánto cuesta arrancar un chat y cuánto cuesta cada paso según el contexto (`research/costo-de-contexto.md`). Chat nuevo conviene cuando el viejo pasó ~200 mil o la caché venció (más de una hora); no para tareas chicas. Volver a medir hacia el 2026-11-29 con el ajuste que elija el usuario en Q-168 y comparar el costo por iteración cerrada.
Q-168 (A, D-123): aplicada el 2026-11-15 la regla por tamaño y tiempo (framework e instrucciones globales) y el arranque liviano (`estado.md` corto, `CLAUDE.md` sin la lista de herramientas, que pasa a `herramientas-ia.md`). Para medir: `tools/medir-uso.ts`, que guarda el resumen en `research/uso/sesiones.json` (hecho el 2026-11-15, con la línea de base de las 115 conversaciones). Pendiente: correrlo hacia el 2026-11-29 (`--dias 14`); si el `estado.md` largo se repite, que el control marque «En qué estamos ahora» de más de cinco líneas o muy largo.
Hecho el 2026-12-16: la regla de chat nuevo anduvo y se sostiene (cada paso cuesta un 9 % menos, las conversaciones terminan más cortas y cada commit cuesta cerca de la mitad); lo que volvió a crecer es el arranque, por `estado.md` largo: se acortó y el control lo va a marcar (T-279). Detalle en `research/costo-de-contexto.md` › Segunda medición.

## T-69 — Un lugar donde anotar las ideas del proyecto sin salir de la tab del proyecto, ahora debo irme al panel general
Estado: hecho · Frente: Ideas · Fecha: 2026-11-15
Pasó a ser el frente Ideas (D-127): sumado a guardar enlaces de repos para revisar y a ver cada idea por separado. Forma elegida en D-128 (la C); se construye después de su UX.
Hecho el 2026-11-17: el frente Ideas terminó (ID-I1 a ID-I4 probadas, la última en Q-198; la calidad, en `modulos/ideas/estado.md` › Calidad).

## T-70 — es posible un "session usage starter"? es decir, una pequeña herramienta que inicie con casi 0 tokens el periodo de 5hs de uso, de este modo se podría iniciar siempre cada 5hs independientemente de si y escribí algo o no, para aprovechar mejor los periodos de tiempo de 5hs, creo que esto es similar a los caché warmers que según entiendo anthropic los permite, quizás deberíamos echar un ojo antes de hacerlo
Estado: hecho · Frente: Arranque · Idea: usuario · Fecha: 2026-11-15 · Origen: D-135
Decidido en Q-188 (D-135): con trabajo real y desde la misma Iridium abierta, a eso de las 3 y unos 5 minutos después de que venza cada ventana. Va después de Ideas.
Revisada con la IA el 2026-11-16 (espera Q-184):
- **Cómo anda el límite:** en Pro y Max, el período de 5 horas empieza con el primer mensaje (en claude.ai o en Claude Code, que comparten el uso) y se renueva 5 horas después; aparte está el límite semanal, que no cambia con esto.
- **Se puede:** una tarea programada de Windows que a la hora elegida corre `claude -p` con un mensaje mínimo (con Haiku: casi nada del límite semanal) abre el período aunque no estés. Es el Claude Code oficial, en su modo sin ventana, que Anthropic ofrece para automatizar; otros ya lo hacen («session warmer», «window primer»).
- **Qué gana y qué no:** no da más uso, solo mueve cuándo se renueva. Sirve si se alinea con tu día: por ejemplo, abrirlo a las 7 si arrancás a las 9 hace que se renueve a las 12, en medio de la mañana, y tenés dos períodos en vez de uno. Mal elegida la hora, empeora: si se abre y no llegás, se renueva cuando estás en lo mejor.
- **Lo de Anthropic:** las condiciones prohíben usar el servicio «por medios automáticos» salvo con clave de API o donde Anthropic lo permita; Claude Code sin ventana sí está pensado para eso, pero no hay nada escrito sobre arrancar el período a propósito. Riesgo bajo con un mensaje por día; no usar herramientas de terceros que imiten a Claude Code (eso sí lo cortaron). Los «cache warmers» son otra cosa: mantienen la caché de la API, que se paga por uso, y no aplican a la suscripción.
- **Cómo sería en Iridium:** en Ajustes, «Abrir el período de Claude a las HH:MM» (una o más horas, días de semana), que crea o borra la tarea de Windows; anda con Iridium cerrada y la PC prendida, y si falló (sin red, sesión vencida) lo dice la próxima vez que abras Iridium. Chico: una o dos iteraciones, después del frente Ideas.
- **Q-184, la propuesta del usuario (2026-11-16):** en vez de un mensaje vacío, arrancar el período con trabajo real: tocar solo «Continúa con el proyecto» en un proyecto con la Bandeja lista (respuestas sin procesar, que no dependen de él), a eso de las 3 si la PC está prendida y unos minutos después de que venza cada ventana; sin bandeja lista, no hace nada. Revisado: es mejor que el mensaje vacío (no hay nada que parezca abuso: es el uso normal de Claude Code, que Iridium ya hace) y Iridium ya sabe cuándo vence la ventana (la barra de uso la lee del motor). Cómo sería: uno solo por vez, el proyecto cuyas respuestas esperan hace más; en una conversación nueva (a esa hora la caché venció, y retomar una larga es lo más caro); no si ya hay una sesión trabajando en él; la Bandeja dice qué arrancó y cuándo. Necesita Iridium abierta (es la que corre las sesiones), salvo que una tarea de Windows la abra. Espera Q-188.

Hecho el 2026-11-21: es el frente Arranque (`modulos/arranque/estado.md`), construido, probado una noche (Q-227) y con su calidad medida. Quedó `en curso` al cerrar el frente; corregido el 2026-11-22 (T-117).

## T-71 — El Mapa como una red de pasos, uno por frente
Estado: hecho · Frente: Mapa · Fecha: 2026-11-15 · Origen: R-59, Q-171
El usuario quiere rehacer el Mapa como un frente propio: arriba, un mapa por frente, cada uno una red (un gráfico) de sus pasos, más fácil de leer, con un color por frente. Posibles motores: Mermaid, o un formato JSON propio con un motor a medida. Hay que pensarlo en el chat antes de construir (paso 1, Propuesta, del frente nuevo). Mientras tanto, lo que falla del Mapa de hoy no se pule (Q-171: el bloque del frente activo queda como está).
- **Repensado en el chat (2026-11-17):** el usuario se pregunta para qué es el Mapa. Lo que le falta no es ver los pasos de un frente sino **qué viene después de lo que hay en Pendientes**, sin leer texto, y saber si una idea suya ya está en el plan: una hoja de ruta (roadmap). No busca controlar a mano (mover tarjetas), sino ver. Tiene que servir en los hitos 0 a 9 (el camino son los hitos) y después del 10 (el camino son los frentes, y la app puede cambiar mucho). Hoy `trabajo.md` tiene 77 ítems, 45 abiertos (20 nuevas, 25 pendientes) y ningún orden entre ellos: por eso se pierde el foco.
- **Formas pensadas:** (A) **Ahora / Después / Más adelante** por frente: tres columnas, una fila por frente, cada cosa una línea con su título; las ideas aprobadas sin lugar caen en «Sin ubicar» hasta que la IA las ubica; la IA mantiene el orden y el usuario solo lo corrige si quiere; desde una cosa de «Más adelante», «Empezar este frente» le pide a la IA abrirlo. Antes del hito 10, «Ahora» es el hito en curso. Los pasos del frente activo se ven como una línea chica dentro de su fila (lo que pedía R-59, sin un gráfico aparte). (B) **La red de pasos por frente** (R-59): linda, pero responde «dónde estoy en este frente», no «qué viene»; con 45 cosas abiertas un gráfico se vuelve una maraña. (C) **Kanban** (nueva, pendiente, en curso, hecho): son los estados de hoy; muestra en qué estado está cada cosa pero no el orden, y pide mover tarjetas a mano. Recomendada: A. Espera Q-193.
- **Q-193 (2026-11-17) → D-137:** el kanban queda descartado; A y B siguen, en maquetas (`diseno/pantallas/mapa-a.html` y `mapa-b.html`). B es un camino de pasos por frente, con ramas y el foco cerca del último hecho. Espera Q-194.
- **Q-194 (2026-11-17) → D-138:** queda el camino por frente, un frente a la vez desde una barra arriba, con pasos concretos y sin ruido. Falta decidir cómo se escribe y mantiene la ruta de cada frente sin gastar de más (Q-195).
- **Q-195 (2026-11-17) → D-139:** la ruta de cada frente es una lista «Ruta» en su `estado.md`, un paso por línea (las ramas con sangría), que la IA escribe al abrir el frente y pone al día al cerrar cada iteración. La propuesta del Mapa queda cerrada; la construcción (el formato en el framework, su lector, el control y la pantalla) va después de Ideas.
- **2026-11-17:** se abrió el frente Mapa (`modulos/mapa/`, D-140); la definición espera Q-199 a Q-201.
- **2026-11-18:** hecho. El Mapa nuevo está en uso (probado en Q-203 y Q-204) y con su calidad (`modulos/mapa/estado.md` › Calidad).


## T-72 — La imagen y el color de cada IA en la conversación
Estado: hecho · Idea: IA · Fecha: 2026-11-15 · Origen: R-64 · Tamaño: mediano
Hecho el 2026-11-30: en Ajustes › IA eliges la imagen y el color de la IA (libre; el de Claude viene en naranja, D-223), y la conversación los muestra al lado de su nombre.
El nombre de la IA en la conversación («Claudio») llevaría una imagen de perfil por fuente de IA (Claude, en este caso), elegida por el usuario, y un color también a elección. Va con Ajustes › Perfil (AJ-2, donde ya se elige el nombre) y con el color donde informa (D-124): hay que decidir si el color es libre o de una lista acotada para que no choque con el verde, el ámbar y el rojo, que ya dicen algo. Es una función nueva, no un arreglo: después de DI-I3.

## T-73 — ckryptickunal/OpenDesigner
Estado: hecho · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/ckryptickunal/OpenDesigner
Evaluada el 2026-11-26: leer el repositorio y proponer qué ideas de diseño copiar al frente Diseño o al framework (06-ui) es chico. No va directo: según el método, lo que se saca de un enlace lo elegís vos en el chat; se hace en una conversación con vos.
Recomendación: aprobar — leerlo es chico y puede dar ideas para Diseño. Todavía no lo leí: lo que se saque lo eliges tú.
una skill de diseño para ver si podemos copiar ideas
Hecho el 2026-12-22: pasó a Enlaces.

## T-74 — Ver desde acá si la IA de la otra persona trabaja bien con Iridium
Estado: descartado · Idea: usuario · Fecha: 2026-11-16 · Origen: pedido del usuario al hacer público el repo (D-132)
Evaluada el 2026-11-26: lo más simple, «Mandar un informe» (versión, avisos del control y errores del registro, sin el contenido de los proyectos) que la otra persona envía, es mediano y de Compartir. El canal entre las dos IA o el acceso remoto de la nota es grande y toca la protección (P2). No va directo: hay que conversarlo y elegir el alcance.
Una forma de depurar la copia compartida: saber si su IA escribe los formatos que Iridium lee (lo que marca el control), si las sesiones fallan y con qué versión. Lo más simple y respetuoso: un botón en su Iridium, «Mandar un informe», que arma un resumen sin el contenido de sus proyectos (los avisos del control, los errores del registro y la versión) para que ella lo envíe; mandarlo solo, sin que lo pida, sería una conexión a un tercero que no eligió (P2) y necesita su permiso. Pensarlo en el chat antes de construir.

## T-75 — Un tema propio que no pisan las actualizaciones
Estado: hecho · Frente: Apariencia y ajustes · Idea: usuario · Fecha: 2026-11-16 · Origen: Q-187
Decidido en Q-187 (D-134): solo tokens, la guía dentro de la app y la IA desde Ajustes. Va después de Ideas.
Revisada con la IA el 2026-11-16:
- **Se puede, y sin tocar el código:** todos los colores, líneas y letras de Iridium salen de una lista de tokens (`docs/diseno/tokens.css`, D-104), y cada uno ya dice para qué se usa (D-114). Un tema propio es un archivo que pisa algunos de esos tokens; Iridium lo carga al abrir, después de los suyos.
- **Independiente de las actualizaciones:** una versión nueva reemplaza solo la carpeta de la app (`win-unpacked`, D-085); el archivo del tema vive en los datos de quien la usa (la carpeta Iridium, D-083), así que sobrevive. Si una versión suma un token nuevo, el tema no lo pisa y se ve el de siempre: no se rompe.
- **Por qué tokens y no CSS libre:** con reglas sueltas sobre las piezas, la IA podría cambiar cualquier cosa, pero cada versión que renombre una pieza rompería el tema en silencio. Con tokens, lo que puede salir mal es un color feo o poco legible, y eso se controla (contraste).
- **La guía para la IA:** mejor dentro de la app que solo en GitHub: anda sin internet, coincide con la versión instalada (en GitHub está la última de `dev`, que puede tener tokens que esa copia no tiene) y respeta lo local. La guía se arma sola de `tokens.css` al armar, así no queda vieja; el enlace a GitHub va igual, como referencia al código.
- **Cómo sería:** una carpeta `Tema` en la carpeta Iridium (como `Ideas` y `Skills`), con `tema.css`, la guía y un `CLAUDE.md` que le dice a la IA qué puede tocar. En Ajustes › Apariencia: «Tema propio: activo», **Editar con la IA** (abre su conversación ahí), **Quitar** (vuelve al negro) y un aviso si un color no pasa el contraste. El cambio se ve al guardar, sin reiniciar. Chico a mediano: una o dos iteraciones, en el frente Apariencia y ajustes, después de Ideas.

## T-76 — La miniatura del sitio en un enlace pegado
Estado: hecho · Frente: Ideas · Idea: usuario · Fecha: 2026-11-17 · Origen: Q-189
Al pegar una dirección en una idea (y en el campo de arriba), además de la Etiqueta de enlace, una tarjeta con la imagen, el título y la descripción del sitio, como en WhatsApp o Reddit. Para eso Iridium tiene que bajar la página que se pegó (su vista previa: `og:image`, `og:title`) y guardar la imagen con la idea, para que se vea sin internet. Es una conexión al sitio que el usuario pegó, nada más (P2). Una iteración, después de ID-I4.
Hecho el 2026-12-06 (D-293): al pegar una dirección en una idea abierta, debajo de la etiqueta aparece la tarjeta del sitio con su imagen, su título y su descripción; la imagen queda guardada con la idea, así que se ve sin internet, y un clic abre el enlace. Si el sitio no da nada, queda la etiqueta sola. En el campo de arriba, una dirección sola es un enlace para revisar, no una idea: su tarjeta queda como T-204. Se prueba en Q-429.

## T-77 — Los proyectos ordenados por el último cambio
Estado: hecho · Frente: Inicio · Fecha: 2026-11-17 · Origen: R-80
El usuario quiere la grilla de Proyectos ordenada por el último con cambios (hoy: por estado y, dentro de cada uno, por nombre; D-022). El último cambio sería el último commit o, sin git, lo último escrito en `docs/`. Espera Q-191 (si se sigue agrupando por estado). Chico.
Hecho el 2026-11-17 con Q-191 (A, D-136): todos juntos por el último cambio (lo más reciente entre el último commit y lo último escrito en `docs/`), los archivados al final; con sus pruebas (`tests/t77-ultimo-cambio.test.ts`, `tests/core-grilla.test.ts` y `tests/e2e/i1-esqueleto.spec.ts`).

## T-78 — un nuevo estado "implementada" para las ideas
Estado: hecho · Idea: usuario · Fecha: 2026-11-17
Hecho el 2026-11-22 (T-117, D-174): las ideas terminadas se ven como «Hechas» en Ideas, aparte de las aprobadas.

## T-79 — Paquetes con avisos de seguridad (hono, picomatch, minimatch)
Estado: hecho · Fecha: 2026-11-17 · Tamaño: chico, sola
Visto en el paso 8 de Ideas: `pnpm audit` da 10 avisos (1 alto): `hono` y `@hono/node-server` llegan con el SDK de Claude Code (0.3.309; hay 0.3.326) y `picomatch` y `minimatch`, con `electron-builder` (solo al armar). Ninguno en lo que Iridium expone. Subir el SDK con las pruebas completas y ver si `electron-builder` ya trae las versiones arregladas. Menor.
Hecho el 2026-11-26: el SDK de Claude Code pasó de 0.3.309 a 0.3.332 y `hono` (4.13.22) y `@hono/node-server` (2.1.11) quedaron en sus versiones arregladas; `picomatch` ya no aparece. Quedan 2 avisos moderados de `minimatch` dentro de `electron-builder` 26.18.0, que sigue siendo la última y no viaja en la app: es el Defecto 4 de `08-calidad.md`, que se cierra cuando lo actualicen. El motor real anda con el SDK nuevo (`tools/probar-motor.ts`: sesión, modelos, uso y estilos).

## T-80 — Mantener al día las apps de los proyectos
Estado: hecho · Frente: Abrir · Idea: usuario · Fecha: 2026-11-17 · Origen: Q-208
Evaluada el 2026-11-18; aprobada en Q-208 (D-148), frente Abrir, detrás de Arranque. Son dos problemas: **saber cómo se abre** lo que hace un proyecto (lo que hoy les cuesta a otras personas) y **mantenerlo al día**. El primero vale para casi todo (una app de escritorio se abre con su `.exe`, una página con su dirección, una herramienta de consola con un comando; un proyecto sin nada que usar no lleva botón); el segundo, solo para las apps de escritorio que se arman en la PC. Propuesta: que la IA declare en `scripts.md` cuál es el script que abre lo que el proyecto hace y de qué tipo es, y que Iridium lo muestre como **Abrir** en la tarjeta y la pestaña; después, para el tipo escritorio, armar solo cuando hay cambios y la app está cerrada, como Iridium hace consigo mismo (D-122). Es un cambio de formato: va con el lector, el control y el framework (D-086). Pasada adelante el 2026-11-19 (D-153): frente abierto en `modulos/abrir/`, definición esperando Q-216.
Hecho el 2026-11-27: **Ejecutar** abre lo que hace cada proyecto desde su tarjeta y su barra, las apps de escritorio se arman solas cuando hay cambios y están cerradas, la que usás instalada se instala sola en esta PC, y la receta para que se ponga al día en las otras PC quedó en el framework (D-207). Frente Abrir, cerrado (1.5.0).

## T-81 — Pruebas sin ventanas en todas las apps
Estado: hecho · Frente: Plantillas · Idea: usuario · Fecha: 2026-11-18 · Origen: Q-209
Hecho el 2026-11-27: la receta «Las pruebas no ocupan la pantalla del usuario» está en el framework para todas tus apps (página, Electron y consola); la IA la aplica al armar sus pruebas y a las que ya las tenían les llegó como novedad. Probada en tu app de Electron (Q-327): sus pruebas corren sin verse, sin quitarte el foco ni sonar.
Evaluada el 2026-11-18; aprobada en Q-209 (D-150): frente Plantillas, piezas modulares por tipo de app; la primera, las pruebas sin ventanas. Detrás de Arranque, antes de Abrir. La app de la que habla también es de Electron, como Iridium, y abre la ventana de cada prueba a la vista. Electron no tiene un modo «sin ventana»: lo que hace Iridium (D-072) es una receta en su propio código, que se prende solo durante las pruebas (`IRIDIUM_OCULTA`): la ventana fuera de la pantalla, sin botón en la barra de tareas y sin foco, y las consolas escondidas. Se puede llevar a cualquier proyecto, pero cambia según el tipo de app: una página que se prueba con Playwright ya corre sin ventana con solo pedirlo; una app de escritorio de Electron necesita la receta; una herramienta de consola no abre ventanas; otras apps de escritorio, lo que su motor permita. Propuesta: una regla en el framework («las pruebas no ocupan la pantalla del usuario») con la receta por tipo en `referencias/08-calidad.md` y `07-construccion.md`, que la IA aplica al armar las pruebas de cualquier proyecto y al retomar uno que ya las tiene. El tipo de app es el mismo dato que va a declarar el frente Abrir (D-148); unas plantillas por tipo de app son una idea más grande, aparte.

## T-82 — Una demo en vivo al instalar Iridium
Estado: hecho · Frente: Demo · Idea: usuario · Fecha: 2026-11-18
Sin `sola`: necesita que decidas qué muestra la demo, con qué proyecto de prueba y qué motores (cuesta uso de tu cuenta). Propuesta (Q-374 A, D-250), definición (Q-384, D-261) e investigación (D-258) hechas; las maquetas, el 2026-12-03, esperan Q-388.
Hecho el 2026-12-13: la demo anda en vivo y grabada, se retoma, se cambia el modelo y se borra desde Ajustes o la tarjeta; el frente Demo quedó cerrado en la 1.13.0. Las guías de cada sección siguen en T-216.

## T-83 — Enter guarda la nota de una idea y cierra el cuadro; Ctrl+Enter, salto de línea
Estado: hecho · Frente: Ideas · Fecha: 2026-11-18 · Origen: R-90
En las ideas de un proyecto, al escribir la nota de una idea: Enter guarda lo escrito y cierra el cuadro, sin cambiar el estado de la idea; Ctrl+Enter hace el salto de línea. Hoy Enter salta de línea.
Hecho el 2026-11-27: en la nota de una idea (de un proyecto o del inicio), Enter guarda y la cierra sin cambiar su estado; Ctrl+Enter o Shift+Enter bajan de renglón. Se prueba en Q-316.

## T-84 — La pestaña no muestra «esperando» mientras la IA espera algo de fondo
Estado: hecho · Fecha: 2026-11-19 · Origen: R-92 · Tamaño: mediano, sola
En la conversación de un proyecto, la IA terminó su turno con algo corriendo de fondo («Quedo a la espera del resultado de las pruebas») y la pestaña no la marcó «esperando lo que dejó de fondo» (T-65); al rato retomó sola. Parece que Iridium perdió el rastro de lo que corría de fondo. Reproducir con el motor falso («de fondo») y con un caso real: varias tareas de fondo, o una que se corta.
Hecho el 2026-11-27 (el avance solo): al salir del proyecto (o cerrar su pestaña) mientras la IA esperaba lo de fondo, Iridium daba la conversación por vista y borraba su estado, y con él el «Esperando»; ahora sigue hasta que la IA retoma. También, si la IA retomaba justo mientras corría el control, la pestaña decía «Terminada» con la IA trabajando: ahora sigue «Trabajando». Claude Code avisa la lista entera de lo de fondo cada vez, así que varias tareas o una que se corta no pierden el rastro. Pruebas nuevas en la conversación y con la app abierta (captura `t84-esperando-al-salir.png`); se prueba en Q-318.

## T-85 — «Respondida, sin procesar» en verde
Estado: hecho · Fecha: 2026-11-19 · Origen: R-93
En la Bandeja de entrada, la Señal «Respondida, sin procesar» de una pregunta va en verde (`--bien`), como lo que ya está hecho del lado del usuario. Revisar que no choque con D-108 (sin ruido) ni con la Señal en la tarjeta. Hecho el 2026-11-21: la Señal va en verde, también «Postergada, sin procesar» (el usuario ya hizo su parte); sin ruido, porque es una sola Señal por pregunta.

## T-86 — El aviso «Mientras no estabas» suma las apps que se armaron solas
Estado: hecho · Frente: Abrir · Fecha: 2026-11-19 · Origen: D-156
Lo que el diseño técnico dejó como «Should, más adelante»: al volver, el aviso del Arranque dice también qué apps se armaron de noche y cuáles fallaron.
Hecho el 2026-11-26: el aviso «Mientras no estabas» suma un renglón por app que se armó sola mientras no estabas («se actualizó» o, en rojo, «no se pudo actualizar» con el motivo al pasar el mouse); se prueba en Q-308.

## T-87 — Que la app instalada en otra PC también se ponga al día
Estado: hecho · Frente: Abrir · Fecha: 2026-11-19 · Origen: Q-222 · Idea: IA
La actualización automática arma e instala en la PC donde está el código; en otra PC sin el código la versión nueva se publicó y se bajó a mano. Aprobada en Q-223 (D-160): la app se actualiza sola al abrirse desde sus versiones publicadas en GitHub, como Iridium (D-085), y su armado la publica después de instalarla.
Hecho el 2026-11-27 (Q-323, D-207): la receta quedó en el framework (`referencias/actualizacion-sola.md`) para cualquier app tuya; tu app la suma cuando se lo pidas en su conversación.

## T-88 — Iridium al día con GitHub, y Commit y subir en Git
Estado: hecho · Fecha: 2026-11-20 · Origen: D-159
Pedido del usuario: un proyecto mostraba lo de antes de lo que se hizo en la otra PC, y Git no tenía cómo guardar y subir las respuestas. Iridium trae sola lo del remoto (al abrir, cada cinco minutos y al entrar a un proyecto) y Git suma Commit y subir y Sincronizar. Prueba en Q-224.

## T-89 — Subir solas las respuestas a las preguntas
Estado: hecho · Idea: IA · Fecha: 2026-11-20 · Origen: D-159 · Tamaño: mediano, sola
Al responder una `Q-n` desde Iridium, que la respuesta se guarde en un commit y se suba sola (si el proyecto está en GitHub y la IA no trabaja en él), para que la otra PC la vea sin tocar Commit y subir.
Hecho el 2026-11-27 (el avance solo, D-202): unos segundos después de responder, la respuesta va sola a GitHub en un commit «Respuesta a Q-n» con solo ella y sus imágenes; si no se puede (sin conexión, la IA trabajando, las PC separadas), lo reintenta después. Se prueba en Q-319.

## T-90 — Buscar un archivo en Archivos
Estado: hecho · Frente: Diseño · Fecha: 2026-11-20 · Origen: DI-I3 (tanda 12) · Idea: IA
La maqueta de Archivos (`docs/diseno/pantallas/archivos.html`) tiene una lupa en la cabecera: buscar un archivo del proyecto por su nombre. Es una función nueva (hoy no hay cómo buscar), así que la tanda 12 pasó la sección sin ella; va al cerrar DI-I3, con lo que el rediseño cambia además de las piezas (T-58). Hecho el 2026-11-21 con la tanda 19: la lupa cambia el árbol por la búsqueda.

## T-91 — Las pruebas corren solas después de cada turno
Estado: descartado (D-163: la verificación final encuentra algo casi la mitad de las veces) · Idea: usuario · Fecha: 2026-11-20 · Origen: el chat del 2026-11-20
Que Iridium corra las pruebas al terminar cada turno de la IA y solo le avise si algo falla, para ahorrar los pasos y la espera de la verificación final. Medido en `research/costo-de-pruebas.md`: las pruebas son el 14 % de los pasos, pero la verificación final encuentra algo casi la mitad de las veces. Decisión en Q-230.

## T-92 — Ordenar cómo corre las pruebas la IA
Estado: descartado · Idea: IA · Fecha: 2026-11-20 · Origen: D-163
Sin cambiar cuándo se verifica: un solo comando de cierre que corre todo y muestra solo lo que falla, Playwright nunca en segundo plano con sondeos, y probar si puede correr de a varias ventanas (hoy va de a una). Ahorra pasos y minutos de espera (`research/costo-de-pruebas.md`).

## T-93 — Guiar a quien no sabe nada de desarrollo
Estado: nueva · Idea: usuario · Fecha: 2026-11-20
Evaluada el 2026-11-26: dos partes: un recorrido guiado de la app (mediano, Inicio o Compartir) y que la IA guíe a alguien sin nociones técnicas con plantillas por requisitos (sincronía celular, web o escritorio), que es grande y va con Plantillas (T-81). No va directo: hay que decidir con vos cuánto se le explica y cuánto se le esconde a esa persona.
Revisada el 2026-12-04: la primera parte, el recorrido guiado, ya la hace la Demo como guía (D-269); queda la segunda, la IA que guía con plantillas, con T-81.
Recomendación: aprobar — es lo que más frena a quien recibe Iridium sin saber de desarrollo. La Demo ya cubre el recorrido; falta que la IA explique y elija por requisitos. Es grande: empezaría por una propuesta corta, para que decidas cuánto se le explica.

## T-94 — Pantallas a medida para algunas partes de los hitos
Estado: descartado · Idea: usuario · Frente: Pantallas por hito · Fecha: 2026-11-21 · Origen: una respuesta del usuario en otro proyecto
Evaluada el 2026-11-26: un frente nuevo de pantallas por hito; la primera, el tablero MoSCoW del hito 2 (arrastrar casos entre columnas y que quede escrito en 02-definicion.md), es mediana; el frente entero, grande. No va directo: necesita su propuesta y que elijas qué pantalla va primero.
Hoy un documento largo (como la clasificación MoSCoW de un hito 2) solo se puede leer y contestar con una pregunta: no hay forma cómoda de revisarlo y corregirlo. La idea es sumar cuestionarios o pantallas específicas para ciertas partes de ciertos hitos: por ejemplo, un tablero de decisiones del MVP con columnas (Must, Should, Could, Won't, postergar como idea) donde se arrastran los casos, o una pantalla de métricas para las fases de rendimiento. El usuario lo ve como un frente de mejora grande y casi sin costo.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272). Abre el frente Pantallas por hito, que empieza por la propuesta (el tablero MoSCoW, primero).
Descartada el 2026-12-10 en Q-410 (D-331): con lo citado a la vista en la pregunta (T-222, D-332) y «Qué se decide» (D-325), lo que había que revisar de un hito ya se ve al decidir; el frente se cierra.

## T-95 — plugins por proyecto, similares a los mods de claude desktop
Estado: hecho · Frente: Plugins · Idea: usuario · Fecha: 2026-11-21
Sin `sola`: es una función nueva grande que hay que definir con vos (qué puede hacer un plugin y dónde se ve) antes de construirla; conviene abrirla como frente.
Hecho el 2026-12-05: cada proyecto puede sumar a Iridium su propia sección con botones, un panel o su propia pantalla y avisos, encerrada y con tu «Prender» para lo que llega de otra PC (frente Plugins cerrado, 1.9.0).

## T-96 — una muestra de como se ve el chat de Claude desktop, el + despliega esas opciones, el resto nosotros lo tenemos parecido.
Estado: hecho · Frente: Paridad · Idea: usuario · Fecha: 2026-11-21 · Origen: D-165
Es la base del frente Paridad: el + del compositor con Agregar archivos o fotos (Ctrl+U) y Comandos de barra, y «/» para los comandos (`modulos/paridad/propuesta.md`).

Hecho el 2026-11-22: la primera parte de Paridad (PA-I1 a PA-I3, probadas en Q-250, Q-251 y Q-258): «/» con los comandos, el + con archivos y fotos, pegar fotos y el texto largo pegado como ficha. Lo que sigue del frente, Capacidades, es T-28. Quedó `pendiente` al cerrar esa parte; corregido el 2026-11-22 (T-117).

## T-97 — Mencionar un archivo con «@» en el chat
Estado: descartado · Frente: Paridad · Idea: IA · Fecha: 2026-11-21 · Origen: Q-238
Como en Claude para VS Code: escribir «@» abre la lista de archivos del proyecto y el elegido viaja con el mensaje. Quedó fuera de la primera parte de Paridad (D-166).

## T-98 — Dictar un mensaje con el micrófono
Estado: descartado · Frente: Paridad · Idea: IA · Fecha: 2026-11-21 · Origen: Q-238
Repetida: el dictado ya estaba como T-57 (de Capacidades, que ahora es Paridad, D-166).

## T-99 — La extensión de la Revisión, al negro
Estado: descartado · Frente: Diseño · Idea: IA · Fecha: 2026-11-21 · Origen: cierre de DI-I3
Lo que la extensión dibuja sobre otra app (el aviso del modo comentar, el resaltado, la tarjeta del comentario) sigue con el aspecto de antes: Chakra Petch, JetBrains Mono y el verde con tinte (`extension/src/selector/estilos.ts`, con las fuentes en `extension/fuentes/`). Pasarlo a los tokens del negro y a la letra del sistema, con el paso 8 de Diseño.

## T-100 — Ronda de UX al cerrar Arranque
Estado: hecho · Frente: Orden · Fecha: 2026-11-21 · Origen: D-096 (Arranque pasó a `hecho`)
Toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y los principios de `06-ui.md`, como dice `referencias/ronda-ux.md`. DI-I3 acaba de pasar cada pantalla al negro, así que la ronda mira sobre todo lo que no es aspecto: un solo lugar para cada cosa, los mismos nombres, avisos que se pisan (el de Arranque, el de Ejecutar y los de las conversaciones comparten la esquina). Va antes de construir Paridad (su definición y el spike pueden ir antes). Se registra en `10-operacion.md` › Rondas de UX.
Hecha el 2026-11-21 (ronda 1): T-101 a T-110; el aviso falso del chat general al arrancar se arregló en el momento.

## T-101 — El título de la conversación se corta
Estado: hecho · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
La cabecera del chat junta el título, el historial, Nueva y Continuar en 360 px: «Sin conversación todavía» queda «Sin conversaci…» y, en una ventana de 1024, «Sin c…». Se lee como algo roto. Que el título entre (otra línea, o sin título cuando no hay conversación, porque el cuerpo ya lo explica).

Hecho el 2026-11-21: sin conversación, la cabecera va sin título (el cuerpo ya explica qué hace Continuar). Bajar los botones a otra línea se probó y no va: la cabecera del chat tiene que medir lo mismo que la de la sección.

Q-248 pidió que diga «Nueva conversación» (2026-11-21): dice eso, y sin conversación no muestra el botón Nueva, que no hacía nada (el chat ya está en blanco); así el título entra entero a 1440 y a 1024.

## T-102 — El ancho de lectura, en un solo lugar
Estado: hecho · Idea: IA · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1) · Tamaño: chico
Desde PU-I2 (D-197) Ajustes › Apariencia tiene también el acento, así que ya no queda vacía: falta que decidas si el ancho sigue en los dos lugares o solo en Docs. Sin `sola` hasta entonces.
Angosto · Normal · Ancho está en la cabecera de Docs y en Ajustes › Apariencia, que queda con solo eso desde que hay un tema (D-104). Propuesta: dejarlo en Docs, donde se usa, y sacar Apariencia de Ajustes hasta que tenga algo propio.
Hecho el 2026-11-27 (Q-317 A, D-206): el ancho se elige solo arriba del documento en Docs; Ajustes › Apariencia queda con el acento. Prueba: `tests/e2e/ap1-ajustes.spec.ts`.

## T-103 — Git en blanco mientras lee
Estado: hecho · Frente: Orden · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
En un repo grande (este, unos 3 s) la sección Git queda vacía debajo del título hasta que llega todo. Las demás secciones muestran siluetas mientras cargan (W-2, W-5, W-13): Git también, con la forma de la rama, Cambios e Historial.

Hecho el 2026-11-21: mientras lee, la forma del panel (la rama, Cambios e Historial) con líneas grises, como las demás secciones.

## T-104 — Acerca de muestra el commit entero
Estado: hecho · Frente: Apariencia y ajustes · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
Ajustes › Acerca de copia el mensaje completo del último commit (doce líneas con códigos). CO-5 pide la versión, su commit y cuándo se armó: la fecha y la primera frase del mensaje, con el resto al pasar el mouse.

Hecho el 2026-11-21: la fecha y la primera frase del mensaje (cortada en una palabra si es muy larga); el mensaje entero, al pasar el mouse.

## T-105 — Docs: los archivos de la raíz mezclados con los de docs/
Estado: hecho · Idea: IA · Frente: Diseño · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
La lista de Docs pone `CLAUDE.md`, `DESIGN.md`, `PRODUCT.md` y el `README.md` de la raíz entre los de `docs/`: quedan dos «README.md» iguales. Además, unas carpetas tienen nombre para el usuario (Hitos, Frentes) y otras el de la carpeta (diseno, ideas, research, revision). Propuesta: los de la raíz en un grupo aparte («Del proyecto») y todas las carpetas con nombre (Diseño, Ideas, Investigación, Revisión).
Hecho el 2026-11-27 (paso 8 de Diseño): los de la raíz van al final en «Del proyecto» y las carpetas tienen nombre para el usuario; probado en Q-314.

## T-106 — «Este proyecto no marca cómo se arma»
Estado: hecho · Frente: Abrir · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
Ajustes › Este proyecto, en uno sin la marca `armar`, dice solo «Este proyecto no marca cómo se arma.»: es la palabra del framework, no la del usuario. Que diga para qué es la actualización automática (las apps de escritorio que la IA dejó listas para armarse solas) y que la IA del proyecto lo puede preparar.

Hecho el 2026-11-21: «Para las apps de escritorio: Iridium las arma solas cuando tienen cambios y están cerradas. Este proyecto todavía no está preparado; pídeselo a su IA».

## T-107 — 04-ux.md se quedó atrás de la app
Estado: hecho · Frente: Orden · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
Lo que el documento dice y la app ya no hace: W-1 (la barra de estado con la cuenta y el hito; hoy solo el uso, D-108), W-2 (los filtros por estado, Carpetas y Abrir como proyecto en la cabecera; la tarjeta con el hito), W-5 y W-12 con voseo y «Seguí» (hoy «Continuar», en español neutro, D-110), W-17 (Apariencia con los temas; hoy uno solo, D-104, y el ancho de lectura) y los atajos. Corregirlo desde lo construido, como se hizo con `06-ui.md` al cerrar DI-I3.

Hecho el 2026-11-21: `04-ux.md` corregido desde la app: W-1 (la barra sin ruido), W-2 (la cabecera, la tarjeta y el orden de D-136), W-4 (los avisos juntos), W-5, W-12 y W-14 en español neutro y con «Continuar», W-17 (Apariencia, Acerca de y Este proyecto) y los atajos que existen (`Ctrl+F` no estaba).

## T-108 — La Bandeja vacía empieza en otro lugar que la llena
Estado: hecho · Frente: Orden · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
Con preguntas, la lista de la Bandeja va en la columna centrada (como el Mapa y Scripts); vacía, «Nada en tu bandeja…» queda pegado a la izquierda, debajo del título. En Revisión, el vacío sí va en la columna. Que el vacío de la Bandeja use la misma columna.

Hecho el 2026-11-21: el vacío va en la columna de las preguntas, como el de Revisión.

## T-109 — «Rechazada» en rojo, que es el color de los errores
Estado: descartado (Q-315: «en rojo estaba bien», D-204) · Idea: IA · Frente: Ideas · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
En Ideas, una idea rechazada lleva «Rechazada» en rojo (Q-175). `06-ui.md` deja el rojo para un error, y en una lista larga las rechazadas llaman más la atención que las que esperan. Propuesta: la palabra en gris, con el título apagado como ahora; el verde de Aprobada queda.
Hecho el 2026-11-27: una idea rechazada lleva «Rechazada» y su ícono en gris, con el título apagado; Aprobada sigue en verde (D-201).
Deshecho el 2026-11-27: al probarlo en Q-315 pediste volver al rojo; «Rechazada» y su ícono van en rojo otra vez (D-204).

## T-110 — Mirar los avisos juntos en la esquina
Estado: hecho · Frente: Orden · Fecha: 2026-11-21 · Origen: T-100 (ronda de UX 1)
La ronda no pudo ver si los avisos de Arranque, de Ejecutar y de las conversaciones se pisan: `tools/auditoria-ux.ts` no los provoca. Sumarle un paso que los muestre a la vez (con el motor falso y `IRIDIUM_ARRANQUE_EN`) y mirar que se apilen sin taparse ni taparle el cuadro al chat.
Hecho el 2026-11-21: una prueba con la app abierta (`tests/e2e/t110-avisos-juntos.spec.ts`) provoca los tres a la vez y mide que no se pisen, entren en la ventana y no tapen la conversación, a 1440×900 y 1024×700. Se apilan bien. Encontró que los botones del aviso de una conversación caían uno debajo del otro (el estilo apuntaba a un nombre viejo): arreglado.

## T-111 — hay un problema gordo con la ultima actualizacion de iridium en la otra computadora que lo descarga del repo, se queda congelado en negro y solo carga los botones de control de pestaña, es de alta relevancia olucionar eso, quizas un instalador y gestor de actualizaciones real ¿? como un electron builder o algo de eso ¿? esto pasa a ser la prioridad numero 1.
Estado: hecho · Idea: usuario · Fecha: 2026-11-22 · Frente: Compartir
Hecho el 2026-11-24: la otra PC instaló Iridium 1.0.0 con el instalador y abre normal, con sus proyectos (Q-270); de acá en adelante se actualiza sola.
Antes, el 2026-11-22 (CO-I9, `modulos/compartir/estado.md`): la versión publicada (d1d1750) abre bien en esta PC, con datos limpios, con una copia de los datos de uso y con otro idioma, así que la ventana negra depende de esa PC y Iridium no dejaba rastro. Encontrado y arreglado: el actualizador de las copias compartidas no podía bajar una versión desde CO-I8 (veía adentro de `app.asar` y se trababa al borrar), así que esa copia ya no se actualiza sola; probado de punta a punta contra GitHub. Además, una falla de la ventana ahora queda en el registro del día y muestra «Iridium no pudo mostrar esta pantalla» con Volver a cargar en vez de quedar en negro. Con Q-255 (A, D-171), CO-I10 el 2026-11-22: Iridium se instala como una app y se actualiza solo con electron-updater, bajando solo lo que cambió; probado de punta a punta en esta PC con instaladores de verdad. Falta: instalarlo en la otra PC y ver que abre (Q-256, reemplaza a Q-254).

## T-112 — dejar tareas en cola ya sea para un chat o en un "pendientes"
Estado: hecho · Frente: Frentes · Idea: usuario · Fecha: 2026-11-22 · Origen: D-175
Pensada en el chat con T-113 el 2026-11-22: son una sola cosa, una fila de trabajo que la IA puede hacer sola (esta idea) y un motor que la consume cuando hay cuota que se perdería (T-113). Ver T-113; es el frente Frentes (D-175).
Hecho el 2026-11-22: la fila de lo que la IA puede hacer sola son los pasos marcados `sola` en la ruta de cada frente, y se ve en el tablero Frentes (una tarjeta por frente con lo que sigue y el robot; al centro, el camino con el tamaño y «sola»), probado en Q-267. El motor que la consume es T-113.

## T-113 — hacer que elsistema que activa el uso de cuota se pueda configurar más activo, por ejemplo ir atacando uno a uno los pendientes de todos los proyectos siempre que haya cuota disponible y no se esté usando, esto sería especiamente util durante la mañana, claro podria amancer con un 0% de mi cuota de 5hs pero habría obtenido progreso que en caso de no usarlo y llegar el reset semanal sería cuota de uso perdida
Estado: hecho · Frente: Frentes · Idea: usuario · Fecha: 2026-11-22 · Origen: D-175
Pensada en el chat con T-112 el 2026-11-22 (sin construir nada):
- **Qué falta no es un estado más:** de 117 ítems, 35 son `nueva` sin evaluar y 24 `pendiente`, pero ninguno dice si la IA puede hacerlo sola. Esa es la dimensión que falta. Mezclar ideas con pedidos y errores no es el problema (el framework ya anota los errores como `T-n`); el problema es que no hay una señal de «listo para que la IA siga sola». T-78 («implementada») ya quedó cubierta por `hecho` (T-117).
- **No es un Kanban:** mover tarjetas a mano ya se descartó (D-137), y lo que se busca es lo contrario, que la IA tome cosas sin que muevas nada.
- **La fila:** una marca en lo que ya existe, no una lista nueva. Un `T-n` `pendiente` o un paso de la `## Ruta` de un frente pueden marcarse «la IA puede seguir sola» (lo marca la IA al planear y vos lo ves y lo sacás si no querés). Cada frente chico (temas T-75, el instalador, esto mismo) aporta su próximo paso marcado; así no hace falta abrir 10 frentes «en curso» a la vez: quedan listos y la fila los va tomando.
- **La regla para frenar ya existe:** la IA trabaja hasta que necesita algo tuyo; ahí deja la `Q-n`, cierra la iteración y el motor pasa a lo siguiente de la fila (así se trabaja hoy desde Iridium sin nadie mirando).
- **El motor (el Arranque, más activo):** además de abrir el período, mientras no estés usando Iridium y quede cuota en las 5 horas, toma de a uno lo siguiente de la fila de cualquier proyecto, un proyecto a la vez (dos sesiones en el mismo repo se pisan) y esperando a GitHub (D-172).
- **La cuota semanal manda:** solo vale gastar la que se perdería. Regla propuesta: trabaja sola si el uso de la semana va por debajo de lo que pasó de la semana (ej. martes a la noche, 30 % usado de un 40 % transcurrido), con un margen y un tope que elegís; así nunca te come lo que vas a necesitar el viernes. La mañana con el período en 0 % es una elección tuya: un «hasta las HH:MM» o un «dejar al menos N % del período».
- **El cuello pasa a ser tuyo:** si trabaja toda la noche en 5 cosas, a la mañana tenés 5 pruebas y decisiones. El aviso «Mientras no estabas» (AR-4) es el lugar para eso, y la fila tendría que no tomar más de un frente nuevo si ya dejó muchas `Q-n` esperando.
Segunda vuelta en el chat (2026-11-22); Q-261 quedó sin responder y la reemplaza Q-262:
- **Lo que dijo el usuario:** el Mapa no cumple «ver qué sigue» (sigue costando entenderlo); que pase a ser **Frentes**, un tablero con todos los frentes (también los no empezados), su selector, sus pendientes y si puede seguir sola; Pendientes queda igual, como atajo a todo. Los frentes chicos se van haciendo apenas surgen y los muy chicos van al núcleo (la consola integrada, T-116, no sería un frente aparte). El uso, sin piedad: drenar la cuota, con las condiciones configurables. Cada frente (o su próximo paso) se estima a ojo en chico, mediano o grande, para no empezar uno grande con 10 % del período.
- **Evaluado:** el tablero vuelve a lo que pedía T-71 (la opción A de D-137, «qué viene») sin perder el camino de hoy (D-138), que pasa a ser el detalle al tocar un frente. Cada fila: el nombre, el próximo paso en una línea, el tamaño, «sigue sola» o «te espera» (con la `Q-n`) y cuántos pendientes tiene. Grupos: en curso, listos para seguir solos, te esperan, por empezar; los archivados, aparte como hoy. El núcleo es una fila más, con sus `T-n` sin frente.
- **Tamaño y cuota:** el tamaño es del próximo paso (una iteración), no del frente entero, porque eso es lo que se corta. Grande solo con el período recién abierto (o casi entero); mediano con la mitad; chico rellena lo que queda. Al terminar, Iridium anota cuánto del período gastó cada uno y avisa si la estimación anda mal, así deja de ser a ojo con el tiempo. Los chicos del mismo proyecto van juntos en una sesión: el arranque de cada sesión cuesta.
- **Si volvés mientras trabaja:** termina la iteración que tiene en la mano (cortarla a medias es lo más caro) y no toma otra hasta que dejes de usar Iridium.
- **Condiciones que se eligen:** horario (ej. de 1 a 9), minutos sin usar Iridium, cuánto del período deja (0 % si se drena), tope de la semana (100 % si se drena) y qué tamaños acepta.
- **A tener en cuenta:** usar Claude Code sin ventana para trabajo propio está previsto por Anthropic, pero el uso continuo toda la noche es justo lo que motivó el límite semanal; con trabajo real y dentro de los límites, el riesgo es bajo.
Q-262 respondida en el chat (D-175): se abre el frente Frentes antes de Capacidades; primero el motor, con la fila interna, y después las maquetas del tablero (tarjetas a la izquierda, el mapa de tareas al centro, las preguntas aparte), con interruptores por proyecto y por frente. Sigue en `modulos/frentes/`.
Construida el 2026-11-22 (FS-I1 y FS-I2, D-179): el motor toma de a un paso marcado `sola` mientras Iridium no se usa y queda cuota, y el aviso al volver cuenta qué avanzó. Se cierra con la prueba de una noche (Q-264).
Hecho el 2026-11-23: la primera noche tomó solo «Medir la calidad del motor» y «Medir la calidad del tablero» de Frentes (10 % del período cada uno, 1 % de la semana), los terminó, contó lo que hizo al volver y no pasó el tope de la semana (Q-264). Avisar si los tamaños no coinciden con lo gastado queda en T-122.

## T-114 — Otro problema es que la app al abrirse debe esperar a que los repos estén sincronizados, el stop puede hacerse global o por proyecto dependiendo el tiempo de espera, creo que por proyecto debería ser lo ideal
Estado: hecho · Idea: usuario · Fecha: 2026-11-22 · Origen: Q-257
Evaluada el 2026-11-22: hoy (D-159) la primera vuelta empieza a los 20 s de abrir y va de a un proyecto (unos 1,6 s cada uno; medido: 7 con remoto, 11 s en total), y nada frena mandarle algo a la IA antes: en la otra PC la IA puede trabajar sobre archivos viejos y después las dos PC quedan separadas. Arranque (y T-113) tiene el mismo hueco. Con Q-257 (A, D-172): por proyecto; con Q-259 (D-173), antes de Capacidades.
Hecha el 2026-11-22: la primera vuelta empieza a los 2 s de abrir y el proyecto al que se entra o al que se le manda algo pasa primero en la fila. Mandarle algo a la IA (también desde Revisión), Arranque y Commit esperan a que ese proyecto se haya mirado desde que abrió Iridium, hasta 15 s; lo ya mirado no espera. En el chat lo escrito queda en el cuadro con «Poniéndose al día con GitHub…» (en Git, el botón lo dice) y sale solo; sin conexión, sin sesión, con commits distintos de cada lado o pasados los 15 s, sale igual y una línea dice por qué. Pruebas: `tests/d172-al-dia.test.ts` y `tests/e2e/d172-al-dia.spec.ts`. Probada por el usuario en Q-260 (2026-11-23): todo bien, también sin internet.

## T-115 — Elegir el modo de permisos del SDK
Estado: descartado · Idea: usuario · Fecha: 2026-11-22
Evaluada el 2026-11-26: el SDK ya tiene el modo de permisos (hoy Iridium lo fija en «sin confirmaciones»); elegir entre ese y el de solo planificar es chico, pero los modos que piden permiso necesitan mostrar los pedidos en la conversación: mediano. De Paridad, junto con T-120. No va directo: elegí qué modos querés tener.
Recomendación: rechazar — es el mismo caso que /consulta, que descartaste (D-362): alcanza con pedirle a la IA que no edite nada. Los modos que piden permiso te frenarían a cada paso.
Se elige en Q-402, junto con las otras dos (T-115, T-120, T-133).
En Q-402 se eligió /consulta primero (D-280): esta queda en Ideas.

## T-116 — que las consolas vengan dentro de iridium, podríamos colocar un algo que la haga aparecer como hero o como colapsable en algún lugar que no ocupe espacio, admitiría multiples consolas como vscode, podría también estar en la barra inferior o allí simplemente poner el indicador de que está running. De este modo nos ahorramos también que los scripts de iridium estén desplegando consolas en nuevas ventanas
Estado: hecho · Idea: usuario · Fecha: 2026-11-22
Evaluada el 2026-11-23: se puede, y es lo que hace VS Code. Hoy cada **Ejecutar** de Scripts abre una ventana de consola aparte que queda abierta (D-043), igual que el inicio de sesión de Claude; Armar ya corre sin ventana y muestra su registro (D-122). Adentro iría un panel abajo, plegado por defecto, con una pestaña por consola, **Detener** y **Limpiar**, y en la barra de abajo «▶ 2 corriendo» que lo abre. Dos maneras: una consola de verdad (se le puede escribir, con colores, como la de VS Code, con la misma pieza que usa VS Code, que es nativa y hay que probar que arme bien) o solo la salida (se lee lo que imprime pero no se le escribe; sin piezas nativas, la mitad de trabajo). Límites de las dos: una consola de adentro muere al cerrar Iridium (un `pnpm dev` lanzado desde ahí se cierra con él), y Armar y Volver tienen que seguir corriendo aparte porque cierran y reemplazan Iridium: en el panel se ve su avance leyendo su registro. Tamaño: mediano (solo la salida) o grande (la consola de verdad); es más que «muy chico», así que no va al núcleo sin más. Se decide en Q-272.
Con Q-272 (A, D-184): la consola de verdad, como VS Code. Primero se prueba que la pieza nativa arme (la app, el instalador y la actualización); va después de la ronda de UX 2 (T-123) y antes de Capacidades (T-28). Grande.
2026-11-23: la pieza nativa arma (S-6: suelta, instalada y actualizada encima); la propuesta con el dibujo, en `cambios/consolas.md`, se aprueba en Q-276.
2026-11-23: I-9 hecha y probada (Q-277); I-10 hecha (el alto, `Ctrl+ñ`, la confirmación al cerrar, el armado sin lo que no es de Windows), se prueba en Q-279. Con eso queda hecha.
Hecha el 2026-11-24: Q-279, todo bien (`cambios/consolas.md`, hecho).
Con Q-276 (A, D-185): Armar y Volver corren adentro como cualquier script. I-9 hecha el 2026-11-23 (el panel, Scripts e Iniciar sesión adentro, el instalador probado); se prueba en Q-277. Falta I-10 (el alto recordado, `Ctrl+ñ`, la confirmación al cerrar, sacar lo que no es de Windows).

## T-117 — Parece que las Ideas anotadas aqui no siempre se mueven correctamente entre sus estados de "aprobada" y "implementada"
Estado: hecho · Idea: usuario · Fecha: 2026-11-22
Revisada el 2026-11-22: Iridium muestra bien el estado que lee; el problema era la IA. Aprobar pasa la idea a `pendiente` (Aprobada), pero nada le pedía a la IA pasarla a `hecho` (Hecha) al terminarla, y dos ideas tuyas ya construidas seguían como Aprobadas: T-70 (el Arranque, terminado el 2026-11-21) y T-96 (el + y los comandos del chat, la primera parte de Paridad). Ninguna idea perdió su marca de idea ni cambió sola de estado.
Hecho el 2026-11-22 (D-174): las dos pasan a Hechas, el framework dice cuándo se cierra una idea (al marcar hecho el último paso de la ruta que la nombra y al cerrar el frente que nació de ella) y el control lo avisa al terminar cada turno si la IA se olvida. Pruebas: `tests/ma1-ruta.test.ts`.

## T-118 — ¿Un MCP propio de Iridium?
Estado: hecho · Frente: Biblioteca · Idea: usuario · Fecha: 2026-11-22 · Origen: Q-380, D-259
Evaluada el 2026-11-26: un MCP de Iridium tendría sentido aunque todo sea local: le daría a la IA herramientas para leer y escribir preguntas, trabajos y rutas con el formato ya validado, en vez de editar los archivos y esperar al control. Mediano, del framework (Plantillas). La recomendación es esperar: el control ya corrige casi todo. Necesita tu decisión.
Elegido en Q-385 B (D-263): va, para Claude y Codex, después del paso a `AGENTS.md`.
El 2026-12-06 (PL-I6, D-290): el conector de Iridium, con buscar y leer la biblioteca y revisar con el control, para Claude y Codex; se mira en Q-425. Falta anotar preguntas, trabajos y decisiones con su número y su formato.
Hecho el 2026-12-06: Iridium tiene su conector para Claude y Codex: busca y lee la biblioteca, revisa los formatos (PL-I6, D-290) y anota preguntas, trabajos y decisiones con su número y su formato, sin pisar a otra IA (PL-I7, D-291). Se mira con el uso en Q-425 y Q-426.

## T-119 — actualmente creo que tenemos rastros de un "claude notifer" que suena cuando claude termina de trabajar, eso yo lo desinstalé, creo que quedo como vestigio de un complemento de vscode, deberíamos quitarlo ya que hay una idea para que Iridiuj tenga su propia implementación de ello con algo más de control para eviatar justamente esto de q queda como vestigio
Estado: hecho · Idea: usuario · Fecha: 2026-11-22
Hecho el 2026-11-23: la extensión de VS Code estaba desinstalada, pero dejó cinco hooks en la configuración de usuario de Claude Code (al terminar, al pedir permiso, al preguntar, al mandar un mensaje y al terminar un subagente) que seguían sonando en cada sesión, también en las de Iridium. Se sacaron, y sus archivos y lo que quedaba de la extensión se borraron del todo, sin respaldo, a pedido del usuario. El sonido propio de Iridium es T-52 (D-183).

## T-120 — Comandos de Iridium, como /consulta
Estado: descartado · Idea: usuario · Frente: Paridad · Fecha: 2026-11-22
Evaluada el 2026-11-26: se puede con los comandos del plugin de Iridium (los muestra la lista de «/» de PA-I1) y el modo de solo planificar del SDK: /consulta lee todo y escribe solo en trabajo.md y estado.md. Chico a mediano, de Paridad, junto con T-115 y T-133. No va directo: elegí qué comandos van primero.
Se elige en Q-402, junto con las otras dos (T-115, T-120, T-133).
Aprobada el 2026-12-05 en Q-402 (A, D-280): va primero y también sirve de sesión de dudas (T-133). En la ruta de Paridad.
Descartada el 2026-12-16 (Q-502, D-362): alcanza con pedirle a la IA que no edite nada.

## T-121 — cambiar como se nueran las versiones de iridium, usar 1.0.x etc en lugar de codigos alfanumericos
Estado: hecho · Idea: usuario · Fecha: 2026-11-23 · Frente: Compartir · Origen: D-171
Hoy la versión es la fecha y la hora del armado (`2026.1123.1404`) y Acerca de le suma el código del commit (`ef5ed5c`). Evaluada el 2026-11-23: se puede, y conviene antes de que la otra PC instale (Q-256), porque el actualizador solo baja números más altos y 1.0 es más bajo que 2026. Va con T-38 (el número y la lista de cambios). Se decide en Q-269.
Hecho el 2026-11-23: con Q-269 (A, D-182), cada versión se numera 1.0.x: el último número sube solo con cada cambio, el del medio al cerrar un frente y el primero con tu ok. Acerca de muestra el número y cuándo se armó, sin el código. La lista de cambios sigue en T-38.

## T-122 — Avisar si los tamaños estimados no coinciden con lo gastado
Estado: hecho · Frente: Frentes · Fecha: 2026-11-23 · Origen: D-175
El avance solo anota en `arranques.json` cuánto del período gastó cada paso (el uso de antes y de después). Con varias noches anotadas, avisar cuando un tamaño no se corresponde con lo gastado (un «mediano» que se come el período entero, un «grande» que gasta como uno chico), así la IA deja de estimar a ojo. La primera noche (Q-264): dos pasos medianos gastaron 10 % del período cada uno. Es la rama que quedó en la ruta de Frentes; espera más noches.
Hecho el 2026-12-06: Ajustes › Capacidades › Avance solo muestra cuánto gasta cada tamaño en la semana y avisa si no coincide (D-294). Los medianos gastan 3 % y los grandes 7 %: qué hacer con eso, en Q-431.

## T-123 — Ronda de UX al cerrar Frentes
Estado: hecho · Frente: Orden · Fecha: 2026-11-23 · Origen: D-096 (Frentes pasó a `hecho`)
Toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y los principios de `06-ui.md`, como dice `referencias/ronda-ux.md`. Desde la ronda 1 cambiaron sobre todo Frentes (el Mapa pasó a ser un tablero), Ajustes › IA › Avance solo, el + y los comandos del chat (Paridad), la Bandeja (R-104) y las pestañas que se arrastran (R-102): mirar que los nombres sean los mismos en todos lados («Frentes» y no «Mapa», «avance solo») y que el tablero y la Bandeja no repitan lo mismo de dos formas. Va antes de Capacidades. Se registra en `10-operacion.md` › Rondas de UX.
Hecha el 2026-11-23 (ronda 2): T-125 y T-126; `04-ux.md` puesto al día y dos arreglos chicos en el momento (`10-operacion.md` › Rondas de UX).

## T-124 — La notifiacion iridium sonó mientras claude estaba trabajando
Estado: hecho · Idea: usuario · Fecha: 2026-11-23
Hecho el 2026-11-23: no era la conversación. Sonó entre las 11:45 y las 11:47, mientras la IA corría las pruebas de los avisos (R-106): esas pruebas abren Iridium escondidas, con una IA de mentira que termina enseguida, y cada una tocaba la campana. Ahora las Iridium de las pruebas (y de las capturas) están mudas: el sonido se sigue probando, sin oírse. Probado en Q-274: no sonó mientras la IA corría las pruebas y sonó una sola vez al terminar.

## T-125 — En Frentes, la cuenta de preguntas en ámbar aunque no frene
Estado: hecho · Fecha: 2026-11-23 · Origen: T-123 (ronda de UX 2)
La tarjeta de un frente y su «Te espera» iban siempre en ámbar (D-180), aunque la pregunta no frenara (una tarea, una prueba): la grilla y las pestañas siguen «el amarillo es solo para lo que frena» (`04-ux.md` › Un número que manda) y Frentes decía otra cosa con el mismo número.
Hecho el 2026-11-23: en Frentes la cuenta va en gris y pasa a ámbar solo si alguna de esas preguntas frena, como en la grilla. Con su prueba (Playwright del tablero y del Mapa). Se mira en Q-275.

## T-126 — Un título corto para las ideas del usuario al evaluarlas
Estado: hecho · Idea: IA · Fecha: 2026-11-23 · Origen: T-123 (ronda de UX 2) · Tamaño: mediano, sola
Una idea que anotás queda con tu texto entero como título, y lo sigue teniendo al aprobarla: en Frentes, T-116 (las consolas adentro) ocupa cinco renglones en el Núcleo, y en Ideas varias se cortan a la mitad. Propuesta: al evaluarla, la IA le pone un título corto («Las consolas adentro de Iridium») y tu texto queda tal cual debajo, como «Tu idea: …», así no se pierde nada de lo que escribiste. Es un cambio del framework (cómo se escribe una idea evaluada) con su control; Iridium no cambia. Si no, se deja como está.
Hecho el 2026-11-27 (D-203): al evaluar una idea tuya con un párrafo de título, la IA le pone uno corto y tu texto pasa tal cual al principio de su nota (no a «Tu idea: …» en este archivo, porque Ideas no lo muestra); el control marca las que falten. Las nueve largas de este proyecto ya lo tienen.

## T-127 — Una segunda Iridium abierta trabó la actualización
Estado: hecho · Fecha: 2026-11-23 · Origen: el usuario en el chat («parece que ya no se actualiza»)
Desde las 15:41 había dos Iridium de uso diario abiertas: la segunda, sin conversaciones, quedó de un cambio de versión en el que el ayudante corrió dos veces y abrió Iridium dos veces (`release/actualizacion.log`). Con ella abierta, cada Actualizar terminaba en «Iridium sigue abierto» y volvía la versión vieja. Se cerró a mano el 2026-11-23. Falta: que el ayudante no abra Iridium si ya hay una abierta, averiguar por qué la segunda no se cerró sola (debería: una sola ventana) y que Actualizar diga por qué no entró en vez de volver callado.
Hecho el 2026-11-23: la causa fue que, al cerrar, corrieron dos ayudantes de cambio de versión a la vez; uno puso la versión y abrió Iridium, el otro no pudo mover la carpeta y abrió otra, y dos Iridium arrancando juntas se saltean la ventana única. Ahora el ayudante corre de a uno (el segundo espera su turno y no toca nada), nunca abre Iridium si ya hay una abierta, y si no entra por una Iridium abierta el aviso de Actualizar lo dice («¿otra ventana de Iridium?»). Probado con dos ayudantes juntos y con una Iridium abierta.

## T-128 — Ver el progreso al actualizar o instalar
Estado: hecho · Idea: usuario · Fecha: 2026-11-23 · Origen: el usuario en el chat, D-186
«¿Y si incluimos un instalador con interfaz? Aunque sea para ver el progreso, nada más.» Hoy la actualización corre escondida: Iridium se cierra y vuelve a abrir sin mostrar nada en el medio (en la app de uso diario y en las copias instaladas). Decidido en Q-278 (A, D-186): una ventanita «Actualizando Iridium…» con su barra, acá y en la otra PC.
Propuesta del 2026-11-24 (maqueta Diseño › Actualizando Iridium; se aprueba en Q-280). Hoy no se ve nada: en la app de uso diario el ayudante (`tools/cambiar-version.ps1`) corre escondido, y en las copias instaladas el instalador también (electron-updater lo corre callado). La ventanita es la misma en las dos: Iridium la lanza justo antes de cerrarse, va en el centro de la pantalla con el negro de Iridium y su ícono en la barra de tareas, y muestra tres pasos (Cerrando la versión de antes · Poniendo la versión nueva · Abriendo Iridium); se cierra sola cuando aparece la ventana de Iridium nueva, que le avisa. Si la versión no entra, lo dice unos segundos y abre la de antes. No se usa la ventana propia del instalador: es gris de Windows y no se parece a Iridium. Un límite: ni Windows ni el instalador dicen cuánto falta, así que la barra avanza por pasos (avanza sola dentro de cada uno y salta al terminarlo), no con un porcentaje real. Que se pueda se probó en S-7 (`spikes/S-7-ventana-actualizando/`): lanzada escondida como hoy el ayudante, se ve entera y sin minimizar. Tamaño: mediano.
Construida el 2026-11-24 (Q-280 A, D-187): la ventanita sale al actualizar y también al cerrar con la X (termina en «Lista: se abre la próxima vez»), en la app de uso diario y en las copias instaladas; si la versión no entra, lo dice. Probada con la ventanita de verdad y con instaladores de verdad; falta verla con tus ojos (Q-281).
Hecha el 2026-11-24: Q-281, todo bien (la ventanita con sus tres pasos al actualizar, «Lista: se abre la próxima vez» al cerrar con la X, y la versión nueva al abrir).

## T-129 — Las pruebas de git se pasan de 5 s con la suite completa
Estado: hecho · Idea: IA · Fecha: 2026-11-24 · Origen: T-128
Con toda la suite de Vitest corriendo, tres pruebas de repositorios de verdad (`git.test.ts` y `d159-sincronia.test.ts`) se pasan de los 5 s y fallan; solas, o con menos archivos a la vez, pasan. Pasó también sin los cambios de T-128. Darles más tiempo o correrlas sin tanto en paralelo.
Hecha el 2026-11-24: las pruebas con repositorios de verdad de esos dos archivos tienen 20 s; la suite entera pasó (1042).

## T-130 — Se retomó una sesión interrumpida porque se acabó la cuota, al retomarla manualmente esta hizo sonar el sonido de notifiacion de cuando termina de trabajar, pero estaba trabajando, además la tab de iridium no mostraba el texto de "trabajando"
Estado: hecho · Idea: usuario · Fecha: 2026-11-24
Hecho el 2026-11-25: ya resuelto, como confirmaste al revisar las ideas. Va con D-194: una sesión que se queda sin uso ya no se da por terminada ni fallada, se retoma cuando se libera el período, y Iridium espera a leer el registro de conversaciones antes de decidir cómo terminó.

## T-131 — Pruebas que se pasan de tiempo con la suite entera
Estado: pendiente · Frente: Núcleo · Idea: IA · Fecha: 2026-11-24
Con `pnpm test` entero y la PC ocupada, a veces fallan por tiempo `d081-github.test.ts` (publicar), `gestor/calidad-casos-limite.test.ts` (300 proyectos), `t128-ventana-actualizando.test.ts` (Reiniciar ahora) y, el 2026-11-25 y otra vez el 2026-11-27, `ar1-arranque.test.ts` (el arranque después del vencimiento: no arrancó a tiempo); solas pasan. Como T-129: darles el tiempo que necesitan o medir sin competir con el resto. Tamaño: chico.
El 2026-12-22, con la PC ocupada, también por tiempo `co6-sin-armar`, `q290-actualizaciones`, `t132-actualizaciones` y `t174-elegir-archivos` (solas tardan 15 s, con un tope de 20), y con la app abierta, una vez cada una de las dos de `pa10-enjambre.spec.ts` (después, 8 de 8 bien).

## T-132 — Las actualizaciones: el botón que seguía, «Actualizando…» antes de tiempo y la otra PC
Estado: hecho · Frente: Núcleo · Idea: usuario · Fecha: 2026-11-24 · Origen: el usuario en el chat
«Ahora supuestamente está actualizado pero aún aparece el botón de actualizar», «suele aparecer "actualizando" pero en realidad estaba esperando que yo deje de trabajar», «revisar si las actualizaciones llegarán bien a la otra computadora» y «que siempre se suba a GitHub lo último, tal como lo que yo uso».
Hecho el 2026-11-24:
- **El botón que seguía:** la versión armada a las 21:15 no entró dos veces («Windows no soltó la carpeta de la app») y quedó lista con el mismo commit que la que estaba en uso. Dos causas: con un solo proceso de Iridium terminando de cerrarse, el ayudante lo contaba como ninguno (una rareza de PowerShell) y movía la carpeta sin esperarlo; y la app armada arrancaba parada en su propia carpeta, así que un VS Code o una consola que abriera y siguiera abierta también la trababa. Ahora el ayudante espera de verdad y la app arranca parada en la carpeta del usuario. Si igual no entra, al lado del botón dice «la última vez no entró».
- **«Actualizando…»:** mientras Iridium prepara solo la versión nueva, la barra muestra **Actualizar** (tocarlo la pone apenas esté); «Actualizando…» sale solo al tocarlo o al reiniciarse.
- **El navegador (PA-I5) y las actualizaciones:** el puente de la extensión de Claude corre desde la carpeta de la app y sigue vivo con Brave abierto: habría trabado cada actualización acá («Iridium sigue abierto») y el instalador en la otra PC. Se cierra antes de poner la versión nueva (Brave lo vuelve a abrir cuando lo necesita).
- **La otra PC:** revisado el camino entero (el repo es público, `latest.yml` y los `.blockmap` responden, los números crecen); lo que faltaba es que se publicara: la publicada era la 1.0.14 y la tuya, la 1.0.24. Con D-191, la versión en uso se publica sola.
Pruebas nuevas en `t132-actualizaciones.test.ts` (las dos del ayudante fallan con el de antes) y la barra en `co6-sin-armar.spec.ts`. Se prueba en Q-289.
2026-11-24, probada en Q-289. Con Q-290 (D-192): en GitHub quedan las últimas 10 versiones y cada versión nueva dice qué trae en el aviso de la esquina. Y la publicación sola no había corrido nunca: los archivos de `docs/` sin commitear (tus respuestas) hacían que la versión se viera «con cambios sin commitear»; ya no cuentan. Se ve en Q-291.

## T-133 — Sesiones para resolver dudas, no para avanzar
Estado: descartado · Idea: usuario · Frente: Paridad · Fecha: 2026-11-24
Evaluada el 2026-11-26: un comando o modo de sesión que recorre los frentes y lo que viene, junta todas las dudas en una conversación y deja los pasos con tamaño y «sola» para que el avance solo siga horas. Mediano, de Frentes, junto con T-120 (/consulta). No va directo: hay que definir con vos cómo termina la sesión y qué deja escrito.
Se elige en Q-402, junto con las otras dos (T-115, T-120, T-133).
Aprobada el 2026-12-05 en Q-402 (A, D-280): se hace con /consulta (T-120), que también sirve de sesión de dudas. En la ruta de Paridad.
Descartada el 2026-12-16 con /consulta (Q-502, D-362): para resolver dudas alcanza con pedirle a la IA que no edite nada.

## T-134 — un modo de "apagar al finalizar". En configuraciones podríamos determinar una opcion que habilite el display o no de un botón en un chat, al tocar ese botón se configura que la computadora se apagará al terminar la tarea, esto sería independiente de la IA y podría reutilizar el mismo sistema de deteccion de tarea finalizada que usamos para las actualizaciones automáticas, de este modo podemos dejar a claude trabajando e irnos de la casa. Esto trae una ventaja, yo antes le pedía textualmente a claude que apague la pc al acabar cuando debía irme, pero si quería hacer que la apague y estaba a mitad de trabajo ya no tenía forma de hacerlo(ahora recuero que podemos añadir la funcionalidad de "en cola" para los mensajes, promts que van luego de que termine de hacer lo que est´ahora, es parte de paridad creo) e interrumpirla o pasarle otro prompt en cola pues cagaría contexto innecesario, esta funcionalidad evita todo eso, no gasta uso en lo más minimo tampoco
Estado: hecho · Idea: usuario · Fecha: 2026-11-24 · Origen: D-195
Construido el 2026-11-25 (D-195): el botón al lado de Enviar, la cuenta de un minuto con No apagar y el apagado sin pasar por la IA. Los mensajes «en cola», aparte en T-138.
Hecho el 2026-11-25: probado apagando de verdad (Q-296). Con lo que dijiste ahí, armado con la IA quieta ya no apaga al minuto: espera a que una IA trabaje y termine, así lo armás antes de escribir el pedido (se mira en Q-297).

## T-135 — que iridium le avice a claude cuando haya ideas nuevas ¿? si es que no lo hace ahora
Estado: hecho · Frente: Frentes · Idea: usuario · Fecha: 2026-11-25 · Origen: Q-293
Hecho el 2026-11-25: la revisión del avance solo le pasa a la IA las ideas nuevas y les deja «Evaluada el …» (FS-I4, probada una noche en Q-294).
Revisado el 2026-11-25: hoy no le avisa. Una idea que anotás queda en `trabajo.md` como `nueva` y la IA solo se entera si abre ese archivo o si una sesión anterior la sumó a mano a «Ideas sin evaluar» de `estado.md`; ni la conversación nueva, ni el Arranque, ni el avance solo nombran las ideas nuevas. Va junto con T-136 (Q-293): la revisión le pasa las ideas nuevas.

## T-136 — que así como claude ahora puede atacar algunos frentes cuando iridium está idle, pueda también revisar ideas, auditarlas, ver cuales pueden pasar directo a implemntación, anotarlo para no revisar las mismas una y otra vez, etc, lo mismo con los frentes, hay varios frentes que están algo estancados pero que la IA podría estarlos avanzando sola pero parece que no son candidatos pq no empiezan
Estado: hecho · Frente: Frentes · Idea: usuario · Fecha: 2026-11-25 · Origen: Q-293
Hecho el 2026-11-25: el avance solo revisa las ideas y los frentes una vez por día, les pone tamaño y `sola`, y después tomó pasos de esos frentes y del Núcleo (FS-I4, probada en Q-294).
Revisado el 2026-11-25. Por qué los frentes parados no son candidatos:
- El avance solo toma únicamente pasos marcados con su tamaño y `sola`, y de los 8 pasos que esperan en las rutas (Abrir, Apariencia, Compartir, Diseño, Orden con dos, Skills) **ninguno está marcado**. La regla de D-175 es marcarlos «al pasar», sin reescribir una ruta solo para eso: un frente que nadie toca nunca se marca y nunca se toma.
- Los 24 `T-n` pendientes del Núcleo (por ejemplo T-131, que ya dice «Tamaño: chico») no están en ninguna ruta, así que el motor no los ve.
- Lo mediano y lo grande solo se toma del frente en curso, y hoy no hay ninguno en curso (Orden, el Próximo paso, figura en pausa).
- Las ideas `nueva` no entran a la fila: nadie las evalúa sin vos (T-135).
La propuesta y sus opciones, en Q-293. Se relaciona con T-133 (sesiones para resolver dudas antes de que la IA trabaje sola).
Construido el 2026-11-25 (Q-293 A, D-193; FS-I4): con el avance solo prendido, una vez por día y proyecto, si hay ideas sin evaluar, pasos sin tamaño o trabajos del Núcleo sin tamaño, la IA los revisa sin hacer el trabajo: deja cada idea con «Evaluada el …» (qué haría falta, tamaño, si puede ir directo; aprobarla sigue siendo tuyo), marca los pasos y los trabajos del Núcleo que puede hacer sola y suma pasos a los frentes vacíos. Los trabajos del Núcleo con «Tamaño: chico, sola» ya entran al avance solo, lo mediano y lo grande sale de cualquier frente, y un frente en pausa es solo el que pausaste vos (Orden, Abrir y Diseño salieron de pausa). Se prueba en Q-294.

## T-137 — Iridium no arrancaba
Estado: hecho · Frente: Núcleo · Idea: IA · Fecha: 2026-11-24
Dos armados corrieron juntos en `release/nueva` y quedó puesta una app sin los archivos de Electron (Iridium.exe se cerraba al abrir). Ahora `actualizar.ps1` arma de a uno por carpeta y `cambiar-version.ps1` no pone una versión incompleta (sigue la de antes). En los commits del 2026-11-24 figura como T-133, número que ya tenía una idea tuya. El 2026-11-25, la suite entera mostró 10 pruebas de las actualizaciones en rojo por ese cambio (sus versiones de muestra no tenían los archivos de Electron): ahora los tienen, y una prueba nueva mira que una versión incompleta no se pone.

## T-138 — Mensajes en cola: lo que escribís mientras la IA trabaja sale cuando termina
Estado: hecho · Idea: IA · Frente: Paridad · Fecha: 2026-11-25 · Origen: T-134
Evaluada el 2026-11-26: lo escrito con la IA trabajando queda en el cuadro como «en cola» y sale solo al terminar el turno, con forma de sacarlo o editarlo antes. Mediano, de Paridad. Puede ir directo a hacerse una vez aprobada.
Lo mencionaste en T-134: escribir el próximo pedido con la IA a mitad de un trabajo y que Iridium lo mande solo al terminar el turno, sin interrumpirla. Sería parte de Paridad (Claude Code lo tiene).
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272). En la ruta de Paridad.
Hecho el 2026-12-05: lo que escribís con la IA trabajando queda en cola arriba del cuadro y sale solo cuando termina; se puede mandar ya, editar o quitar, y si la detenés queda sin mandar. Se prueba en Q-408.

## T-139 — Pasar al framework también queda citado en la conversación
Estado: hecho · Idea: IA · Fecha: 2026-11-25 · Origen: D-196 · Tamaño: chico, sola
Desde el menú de la tarjeta, Skills › Framework y Archivos, Pasar al framework todavía manda el pedido solo, en una conversación nueva. Con D-196 tendría que abrir el proyecto y dejar el pedido citado en su conversación, con «conviene una conversación nueva» dicho al lado.
Hecho el 2026-11-26: Actualizar al framework (menú de la tarjeta, Skills › Framework y el recuadro de una carpeta simple) ya no manda nada: abre el proyecto en una conversación nueva («Conversación nueva», con Volver a la anterior) y deja citado «Framework · Pasar al framework» arriba del campo; sale cuando lo mandás, solo o con lo que escribas. Mientras la IA lo pasa, Skills › Framework sigue diciendo «Actualizando…».

## T-140 — Los mensajes intermedios de la IA, con otra letra que la respuesta final
Estado: descartado · Frente: Paridad · Idea: usuario · Fecha: 2026-11-25 · Origen: R-110
Evaluada el 2026-11-27: chico, del Núcleo (la conversación). Primero una maqueta de la conversación con los mensajes intermedios más chicos y apagados, que tenés que mirar; con tu visto bueno, pasarla al código es chico y puede ir sola.
Elegido el 2026-11-30: va junto con T-141, en la misma maqueta de la conversación.
Descartada el 2026-12-03 (Q-360): el usuario quiere lo que la IA dice en el camino igual que la respuesta final, no apagado; queda como hoy. T-141 sigue.
Hoy lo que la IA dice mientras trabaja («Ahora edito…») se ve igual que su respuesta final. Como en Claude Code o Codex, los intermedios irían más chicos o apagados, como si fuera respondiendo a medida que avanza; la respuesta final queda como está. Se prueba primero en una maqueta de la conversación.

## T-141 — Decir en vivo qué hace la IA («Buscando», «Leyendo», «Editando código»)
Estado: hecho · Frente: Paridad · Idea: usuario · Fecha: 2026-11-25 · Origen: R-110
Evaluada el 2026-11-27: mediano, del Núcleo (la conversación). Las herramientas con nombre propio (buscar, leer, editar) ya dicen qué hacen y pueden tener su texto desde el primer día; el registro de unos días solo hace falta para los comandos de consola. El registro puede ir solo; los textos finales y cómo se ve el paso los mirás vos antes de pasarlos al código.
Elegido el 2026-11-30 (en el chat): sin el registro de unos días. Las herramientas con nombre propio tienen su texto fijo y los comandos de consola, una lista corta por cómo empiezan (`git` → «Guardando en Git», `pnpm test` → «Corriendo las pruebas», `grep` → «Buscando», `pnpm build` → «Armando la app»…); lo que no está en la lista dice «Usando la consola» y se suma cuando aparezca. No gasta uso: sale de lo que Iridium ya recibe de cada herramienta. Va junto con T-140: una sola maqueta de la conversación con las dos cosas, que mirás como `Q-n`; con tu visto bueno, al código.
Mientras la IA trabaja, el paso dice «Buscando» o «Editando código» en vez de «Usó N herramientas»; al terminar queda como hoy.
Hecho el 2026-12-03: el último grupo de herramientas dice qué hace la IA ahora («Corriendo las pruebas» `pnpm test` · 2 antes), con Claude y con Codex; se mira en Q-378.

## T-142 — El control avisa de una línea **Ejecutar:** que no se lee como script
Estado: hecho · Idea: IA · Fecha: 2026-11-25 · Origen: otro proyecto, su Q-1 · Tamaño: chico, sola
Evaluada el 2026-11-27: chico, del Núcleo (el framework y su control, D-086). Puede ir directo a hacerse, sin nada tuyo: la regla en el control con su prueba y la frase en `SKILL.md` › Los scripts. Lo de pedir permiso de administrador desde un botón es otra idea, aparte, y esa sí necesita que decidas si vale la pena.
En otro proyecto, `docs/scripts.md` tenía `**Ejecutar:** \`powershell … compactar-wsl.ps1\` (en una terminal de administrador)`: el texto después del comando hace que el lector no lo tome como script (pide que la línea termine en la comilla), y Scripts dijo «no tiene scripts con una línea Ejecutar:» sin que el control avisara. Fallé yo al escribirla (la explicación iba en la descripción), pero el framework no lo dice y el control solo revisa los scripts que ya se leyeron. Qué haría falta: que el control marque una línea que empieza con **Ejecutar:**/**Abrir:** y no se lee («lo que sigue al comando va en la descripción»), y una frase en `SKILL.md` › Los scripts: la línea de acción lleva solo el comando, nada después. Aparte: un script que necesita administrador no tiene forma de pedirlo desde el botón; allí lo resolví con un script que se vuelve a abrir pidiendo permiso.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).
Hecha el 2026-12-04: el control marca la línea **Ejecutar:**, **Abrir:** o **Carpeta:** que no se lee (con texto después del comando, o sin las comillas invertidas) y dice qué corregir; `SKILL.md` › Los scripts lo dice. Prueba en `tests/ab1-ejecutar.test.ts`. Lo del permiso de administrador desde un botón sigue siendo otra idea.

## T-143 — Un catálogo de estilos y de movimiento para los design systems
Estado: hecho · Idea: usuario · Frente: Biblioteca · Fecha: 2026-11-25 · Origen: Q-299, D-216
Evaluada el 2026-11-27: grande, del framework (`referencias/06-ui.md` y sus plantillas), partiendo de los tokens de Pulido. Necesita algo tuyo antes: qué estilos y movimientos van primero, y mirar una maqueta del catálogo; después cada tanda puede ir sola.
Hecho el 2026-12-19: la primera tanda está en la biblioteca, lista para cualquier proyecto: cuatro estilos para empezar una dirección (Negro de instrumento, Vidrio esmerilado, Papel y tinta, Consola de película), cada uno con sus colores, su letra, su forma y su contraste ya calculado, y seis movimientos que dicen algo (pulso, brillo, luz que cruza, entrada escalonada, barrido de radar, datos que corren), cada uno con su versión quieta (PL-I11, D-369, D-370). Los otros ocho de la maqueta quedan para cuando un proyecto los pida.
Una colección que crece con el tiempo y que cualquier proyecto puede usar: estilos visuales (vidrio esmerilado y sus variantes, entre otros) y un lenguaje de movimiento de interfaces futuristas (FUI): pulso, brillo, parpadeo, barrido de radar, luz que cruza, anillos que giran, líneas de pantalla, «glitch», datos que corren, entradas y salidas, como tokens y piezas reutilizables, no atados a un componente. Pulido (D-197) es el primer uso: sus tokens de acento, brillo y duraciones serían la base. Iría en el framework (`referencias/06-ui.md` y sus plantillas), para que la IA lo use en los otros proyectos.

## T-144 — La prueba de las tarjetas falla a veces al borrar sus datos
Estado: hecho · Fecha: 2026-11-26 · Origen: T-86 · Tamaño: chico, sola
Con la suite entera de Playwright, `r7-r8-proyectos.spec.ts` › el clic derecho en una tarjeta (R-7) falló una vez: al leer la ficha, el borrado de la carpeta de datos temporal chocó con un archivo que Electron todavía tenía abierto (EBUSY). Sola, pasa. Que la prueba espere a poder borrarla, como la del ayudante de CO-I2.
Hecho el 2026-11-26: al terminar, esta prueba y otras dos que borraban igual (la de seguridad y la del esqueleto) reintentan el borrado si Electron todavía tiene un archivo abierto, como las demás. Pasan las tres.

## T-145 — Una novedad del mismo día no llega a quien ya se puso al día ese día
Estado: hecho · Idea: IA · Fecha: 2026-11-27 · Origen: PL-I1 · Tamaño: chico, sola
Las novedades se comparan con la fecha `**Framework:**` del proyecto: una novedad con la misma fecha cuenta como vista. Si un proyecto se puso al día hoy y después se suma otra novedad de hoy, no la ve. Hoy no le pasa a nadie (el único con fecha de hoy es Iridium, que ya la cumple). Arreglo posible: que **Ponerse al día** escriba también la última novedad hecha, o que el lector cuente por título dentro del mismo día; va con el lector, el control y sus pruebas. Hecho (2026-11-27): **Ponerse al día** pide anotar la fecha y el título de la última (`**Framework:** 2026-11-27 · Las pruebas no ocupan la pantalla del usuario`) y las del mismo día que vienen después siguen siendo nuevas; sin título, como antes. El control marca dos novedades del mismo día con el mismo título.

## T-146 — Una sola fuente del design system, con o sin impeccable
Estado: hecho · Idea: IA · Frente: Biblioteca · Fecha: 2026-11-28 · Origen: Q-332
El framework se contradice: `SKILL.md` › Las maquetas y `06-ui.md` › Maquetas ponen el sistema en `docs/diseno/tokens.css` y `piezas.css` (lo que muestra Diseño), pero la nota «Con impeccable» de `06-ui.md` y `integraciones.md` dicen que, si impeccable está instalada, la fuente es un `DESIGN.md` en la raíz. Con impeccable, la IA puede armar los dos y Diseño muestra uno solo. Además, las skills de diseño de Anthropic (`design:*`) no se nombran. Decidido en Q-332 A (D-211): `docs/diseno/` es la única fuente; se reescriben `integraciones.md` y la nota de `06-ui.md`, con su novedad.
Cambia el 2026-11-28 (Q-333, D-219): sin skills de diseño de afuera, `integraciones.md` sale del framework y la nota «Con impeccable» de `06-ui.md` también (con lo que nombre impeccable en `SKILL.md`, las referencias de los hitos y lo que Iridium lea de eso); la novedad pide pasar un `DESIGN.md` que exista a `docs/diseno/` (D-115).
Hecho el 2026-11-28: el framework ya no tiene la guía de integraciones ni las notas «Con impeccable» de los hitos 4, 6, 7, 8 y 10 ni de la ronda de UX; solo queda la atribución del repaso de las maquetas. La novedad «El design system vive solo en docs/diseno, sin skills de afuera» les pide a los proyectos con `DESIGN.md`, `PRODUCT.md` o `.impeccable/` pasar lo suyo a `docs/` y quitarlos. Iridium ya lo hizo: las reglas de `DESIGN.md` están en `06-ui.md` › Design system.

## T-147 — Las skills de diseño, como requisito de Iridium
Estado: descartado (Q-333, D-219: Iridium tiene su propio sistema de diseño, sin skills de afuera) · Idea: usuario · Frente: Biblioteca · Fecha: 2026-11-28 · Origen: Q-332
Que quien instale Iridium tenga las skills de diseño importantes (la de diseño de Claude, la de frontend, impeccable): si le faltan, que se instalen. Cómo, en Q-333. Claude Code ya sabe instalar complementos de una tienda cuando la configuración se los pide, así que es posible sin copiar sus archivos.

## T-148 — Avisos para la IA al empezar un chat
Estado: hecho · Idea: usuario · Frente: Orden · Fecha: 2026-11-28 · Origen: D-215
Evaluada el 2026-11-28: es cierto que hoy depende de la disciplina de la IA: el framework le dice que mire las respuestas y los comentarios de la Revisión «al empezar», pero en la práctica lee `estado.md` y lo que pide su Próximo paso, y las ideas nuevas, las novedades del framework o una respuesta que llegó con la sesión abierta pueden quedar sin ver. Iridium ya cuenta todo eso para la Bandeja y la tarjeta: alcanza con sumar a la instrucción de cada chat de proyecto una línea con lo que hay (respuestas sin procesar, comentarios abiertos, ideas sin evaluar, novedades del framework), solo si hay algo, y la misma línea al final del turno si llegó algo nuevo mientras trabajaba. Es informar, no pedir trabajo, así que no choca con D-196. Mediano, del frente Orden; lo puede hacer sola una vez aprobada.

## T-149 — Una biblioteca propia de diseño y desarrollo para la IA
Estado: hecho · Idea: usuario · Frente: Biblioteca · Fecha: 2026-11-28 · Origen: Q-337
Hecho el 2026-12-23: la biblioteca está completa como la aprobaste: recetas, guías y catálogos de diseño, dónde buscar y, desde hoy, la parte de juegos (motor, mundo, historia, arte, sonido, guardado y pruebas).
Evaluada el 2026-11-28: grande, del framework; no va directo. Junta lo que piden T-143 (catálogo de estilos y movimiento), T-146 (una sola fuente del design system), T-147 (las skills de diseño) y las recetas de Plantillas, y sigue el camino de D-113 (lo de afuera, en nuestras palabras, con su fuente). Propuesta de cómo ordenarlo como frente, en Q-337.
Aprobada el 2026-11-28 (Q-337 A, D-216): Plantillas se reabre como Biblioteca, con esta idea como su eje; los tramos, en su ruta.
El texto completo está en su nota. Estaba escrito en la nota de T-148 y se separó en su propia idea el 2026-11-28.

## T-151 — Un commit solo de docs/ no arma ni reinicia Iridium
Estado: hecho · Frente: Compartir · Fecha: 2026-11-28 · Origen: lo reportó el usuario
Anotar, evaluar o aprobar una idea (y responder una pregunta o poner al día el estado) hace un commit que solo toca `docs/`, que no va en la app; igual contaba como «sin armar» y Actualizar solo armaba y reiniciaba Iridium (el 2026-11-28, a las 14:12 y a las 14:23, por los commits de T-148).
Hecho el 2026-11-28: lo que falta armar es el último commit que cambia algo fuera de `docs/`; y una idea anotada sin commitear ya no frena el armado de un cambio de código (como al publicar, D-192). Con su prueba en `co6-sin-armar`.

## T-152 — Git más claro y que se sincronice solo
Estado: hecho · Idea: usuario · Fecha: 2026-11-28 · Origen: idea anotada en otro proyecto y pasada acá a pedido del usuario · Tamaño: grande
Evaluada el 2026-11-29: las imágenes son el panel de Git de VS Code. Lo que Git de Iridium ya tiene: las flechas ↓↑ en Sincronizar, Commit y subir, y traer solo lo que se pone encima (D-159). Lo que falta, en dos partes: (1) **cómo se ve**: un botón grande arriba que es «Commit» con cambios y «Sincronizar ↓2 ↑1» sin ellos, los cambios en «Preparados» y «Cambios» con su número, y el número de cambios y un indicador de «sincronizando» en la pestaña Git; va primero en la maqueta `diseno/pantallas/git.html` y después al código. (2) **subir solo**: cambia D-159 («juntar se hace cuando el usuario lo pide»), así que espera Q-340. Núcleo, no un frente: es la sección Git.
Q-340 A (D-222): sube cada commit y baja solo, junta lo que no choca y avisa en la pestaña Git si choca; prendido de entrada y configurable por proyecto en una sección nueva de Ajustes, **Git**. Orden: primero la maqueta de Git (cómo se ve, la prueba con tus ojos) y después la sincronización sola, que puede ir sola.
Parte 1 hecha el 2026-11-30, a pedido del usuario, directo en la app (y la maqueta `diseno/pantallas/git.html` al día): arriba de los cambios, un botón grande que es «Commit y subir» con cambios (con Sincronizar chico al lado, con sus flechas) y «Sincronizar ↓2 ↑1» sin ellos, en el acento si hay algo para bajar o subir; la pestaña Git muestra el número de cambios sin guardar y unas flechas que giran mientras Iridium habla con GitHub (también cuando lo hace solo); al pasar el mouse, lo que falta sincronizar. Las cuentas de Preparados y Cambios siguen sin píldora (PZ-7). Prueba: `tests/e2e/i5-git.spec.ts` › T-152. Falta la parte 2: subir solo cada commit y la sección Ajustes › Git (D-222).
Hecho el 2026-11-30: Git se ve como en VS Code (el botón grande Commit y subir o Sincronizar ↓↑, el número de cambios y las flechas que giran en la pestaña Git), probado en Q-342. La sincronización sola sigue como trabajo aparte, T-153.

## T-153 — Git se sincroniza solo, con Ajustes › Git
Estado: hecho · Fecha: 2026-11-30 · Origen: T-152 (parte 2), D-222
Cada commit sube solo y lo del remoto baja solo; si las dos PC tienen commits distintos se juntan cuando no chocan y, si chocan, la pestaña Git lo avisa. Prendido de entrada y configurable por proyecto en una sección nueva de Ajustes, **Git**. Los cambios sin commit no se suben solos.
Hecho en el código el 2026-12-02: al abrir, cada cinco minutos, al entrar a un proyecto y al terminar la IA su turno, Iridium baja lo del remoto, junta los commits de las dos PC si no tocan las mismas líneas (lo pregunta a git antes de tocar nada) y sube los de esta PC. Si chocan, o lo que baja pisaría algo sin guardar, no toca nada: la pestaña Git se pone naranja y dice por qué. Ajustes › Git lista los proyectos en GitHub con cómo salió la última vez y un interruptor cada uno; apagado, vuelve a lo de antes (solo baja lo que se pone encima). Pruebas: `tests/t153-sincronia-sola.test.ts` y `tests/e2e/i5-git.spec.ts` › T-153. Falta tu prueba (Q-345).
Hecho el 2026-12-02: probado en Q-345, todo anduvo: los commits suben y bajan solos entre las dos PC, lo sin commit no se sube y cada proyecto se apaga en Ajustes › Git.

## T-154 — La variante del framework para un juego
Estado: hecho · Frente: Tipos de proyecto · Fecha: 2026-12-02 · Origen: T-1
Lo que T-1 dejó para cuando haya un juego de verdad: el juego cambia desde la raíz (documento de diseño, una porción jugable antes que nada, motor y contenido como frentes en paralelo). Hoy un juego sigue los hitos de una app. El juego para probarla ya existe y la parte de juegos de la Biblioteca está desde el 2026-12-23 (D-399).
El 2026-12-24 el usuario decidió que un juego no lleve hitos, solo frentes (D-403). La propuesta: `modulos/tipos/juego.md`. En lugar de los hitos se ven solo los frentes (D-406).
Hecho el 2026-12-24: un juego se trabaja solo por sus frentes, en la PC, en el celular y en el framework; a los juegos que ya existen les llega como novedad (TP-I5).

## T-155 — El avance solo en paralelo
Estado: hecho · Idea: IA · Frente: En paralelo · Fecha: 2026-12-02 · Origen: `research/subagentes-y-paralelo.md`
Hoy el avance solo toma un paso a la vez y solo si ninguna IA trabaja, así que mientras el usuario trabaja en cualquier proyecto queda quieto. Que tome hasta N pasos a la vez, en proyectos distintos, aunque haya otra sesión trabajando; N y el tope de la semana en Ajustes › Capacidades. Mediano.

## T-156 — Ver mejor los subagentes en la conversación
Estado: hecho · Idea: IA · Frente: Paridad · Fecha: 2026-12-02 · Origen: `research/subagentes-y-paralelo.md`, Q-346
Prioridad baja (Q-346): sin agentes propios; solo que la conversación muestre mejor cuando la IA delega en un subagente (qué hace y qué gastó), como un bloque propio. Hecho el 2026-12-03 (D-247; se prueba en Q-372). Lo de antes, como estaba:
El complemento de Iridium trae subagentes definidos: un verificador que prueba los criterios de aceptación con la suite entera (y un tope de vueltas) antes de pedir la prueba al usuario, y un investigador para el hito 3 y `research/`, varios en paralelo. La conversación muestra cada subagente con lo que hace y lo que gastó (hoy solo se ve la línea «Agent»). Mediano a grande.

## T-157 — Dos frentes del mismo proyecto a la vez
Estado: hecho · Idea: IA · Frente: En paralelo · Fecha: 2026-12-02 · Origen: `research/subagentes-y-paralelo.md`, D-224
Cada frente en su copia aislada del repositorio (worktree) con su propia conversación, y Iridium junta al terminar lo que no choca (como la sincronización de T-153). Cambia D-021 (una conversación por proyecto). Grande; conviene después de medir T-155 y T-156.
Definida el 2026-12-03 (`modulos/paralelo/definicion.md` › Parte 3): cómo no se repiten los números ni chocan los documentos de todos, en Q-368.
UX y diseño técnico el 2026-12-03 (D-254): Trabajar en paralelo en Frentes, el selector de conversaciones, copias con `git worktree`, `iridium-numero` para los números y juntar sin tocar el proyecto; se construye en PA-I4 a PA-I6.
PA-I4 hecha el 2026-12-03: los números los da Iridium (`iridium-numero`, también para sus ideas), el framework sabe trabajar en una copia y el control marca una `Q-n` o una `D-n` repetidas.
Hecho el 2026-12-06: dos frentes del mismo proyecto trabajan a la vez, cada uno en su copia, y se juntan solos al terminar; lo usan el avance solo y el enjambre (visto en Q-423).

## T-158 — Preparar los frentes para avanzar en paralelo
Estado: hecho · Idea: IA · Frente: En paralelo · Fecha: 2026-12-02 · Origen: `research/subagentes-y-paralelo.md`, D-224
Cambiado por Q-346: el framework dice qué toca cada frente (carpetas, archivos, documentos) y la IA marca cuáles pueden ir a la vez porque no chocan, para que Iridium los dé a IAs independientes. Lo de antes, como estaba:
Una sección corta en `SKILL.md`: dividir por contexto y no por rol, un verificador con criterios concretos y tope de vueltas para cerrar cada iteración, flujos dinámicos solo para auditorías grandes (calidad, el control en todos los proyectos), cada agente en paralelo dueño de sus archivos. Con su novedad. Chico.

## T-159 — La PC lenta e Iridium que se cierra solo
Estado: descartado · Idea: usuario · Fecha: 2026-12-02
Evaluada el 2026-12-02: el registro de hoy lo confirma: varios «Arranca Iridium» sin un «Cierra» antes (11:41, 13:27, 14:17, 14:39, 16:08), o sea cierres que no pasaron por el cierre normal, y no dice por qué ni qué quedaba corriendo. Primero, sumar al registro el motivo de cada caída (la ventana o un proceso que se cae, un error sin atrapar) y, cada pocos minutos con la PC cargada, cuántos procesos hijos siguen vivos (Claude Code, node, pruebas) y el procesador; con un par de casos se arregla la causa. Mediano, del núcleo; la parte de los registros puede ir sola, el arreglo espera esos casos.
Descartada el 2026-12-04: repetida. Los registros de cada caída se sumaron con T-184 (hecha) y lo lento con varias IA sigue en T-187.

## T-160 — Las novedades como changelog en Acerca de y en cada proyecto
Estado: hecho · Frente: Novedades · Idea: usuario · Fecha: 2026-12-02 · Origen: R-114
El aviso flotante «Iridium se actualizó a…» se reemplaza por un changelog: en Ajustes › Acerca de, plegado al final, con lo que trajo cada versión; y en cada proyecto, en su barra de la izquierda, el suyo, con lo no visto resaltado. No gasta uso de la IA: es leer lo que ya está (el texto de cada versión y los commits o el `estado.md` de cada proyecto), sin pedirle nada. Mediano, del núcleo; va primero en la maqueta (dónde va en la barra del proyecto y qué cuenta como «visto»).
Hecho el 2026-12-06: las novedades de Iridium en Acerca de y las de cada proyecto en su barra, probadas en Q-421 y Q-428. Lo que muestran las de cada proyecto cambia en T-214 (lo mismo que «Mientras no estabas»).

## T-161 — Aprobar una definición mostrando lo que se aprueba
Estado: hecho · Frente: Preguntas · Idea: usuario · Fecha: 2026-12-02 · Origen: R-119
«¿Aprobás la definición de…?» cita muchos documentos y confunde. La pregunta debería mostrar lo que se aprueba en su forma: el diagrama si es un diagrama, la maqueta (o su enlace) si es una maqueta, la definición entera si es texto. Pedido para resolverlo bien más adelante, no ahora. Toca el framework (cómo escribe la IA esas preguntas) y la Bandeja (cómo las muestra); va junto, como pide D-086.
Hecho el 2026-12-14: una pregunta para aprobar muestra entero lo que se aprueba, en su forma (el texto, sus tablas y su diagrama), en la Bandeja y en el celular; lo miraste en Q-507 y se entiende sin abrir nada.

## T-162 — «Continuar» tarda en arrancar la IA
Estado: pendiente · Fecha: 2026-12-02 · Origen: R-132 · Tamaño: chico
El 2026-12-02 a las 13:35 «Continuar» quedó apretado varios segundos antes de que la IA arrancara. Antes de mandar, Iridium espera a que el proyecto esté al día con GitHub (D-172, hasta 15 s) y en ese momento corrían la sincronización sola (T-153) y armados de otros proyectos; el registro no dice cuánto esperó ni dónde. Desde 1.7.x el registro anota cada espera de más de 2 s («Mandar: … esperó N s a ponerse al día»). Con un par de casos registrados se ve si es GitHub o el arranque de Claude Code y se arregla lo que sea.
Medido el 2026-12-25 en los registros del 11 al 25 de diciembre: cinco esperas de más de 2 s, la más larga de 3,8 s, así que ponerse al día con GitHub no explica «varios segundos» seguido. Falta medir el arranque de Claude Code, que el registro no anota.

## T-163 — Un ícono de más en la barra de tareas
Estado: hecho · Idea: usuario · Fecha: 2026-12-02 · Tamaño: chico, sola
Evaluada el 2026-12-02: el proceso principal no le dice a Windows con qué identidad corre (el «AppUserModelID», que tendría que ser el mismo `com.lautaro.iridium` del instalador), y Windows no junta la ventana con el ícono anclado. Chico, del núcleo; el arreglo puede ir solo, pero ver que quedó un solo ícono es una prueba del usuario con Iridium anclado.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272). El arreglo va solo; ver que quedó un solo ícono es una prueba tuya, con Iridium anclado.
Hecha el 2026-12-04: la causa era doble. El programa no decía su identidad, y el acceso anclado era el de octubre, que apunta a `release/win-unpacked` (abre la instalada y se cierra: otro programa). Ahora el programa armado dice `com.lautaro.iridium` y la instalada, al abrir, deja los accesos anclados de Iridium apuntando a ella y con esa identidad (`tests/t163-identidad.test.ts`; probado sobre una copia del acceso real). Se prueba en Q-403.

## T-164 — Aprobar una prueba provisionalmente
Estado: hecho · Idea: usuario · Frente: Orden · Fecha: 2026-12-02 · Origen: Q-352, D-230
Evaluada el 2026-12-02: un botón «Aprobar por ahora» en las pruebas de la Bandeja; la IA sigue como si anduviera todo y la prueba queda plegada al final («Para probar con el uso»), sin contar ni frenar, hasta que la contestes de verdad. Mediano, del frente Orden (la Bandeja) y del framework (una palabra nueva en `Tipo:`, su lector y el control). Necesita tu decisión: Q-352.
Decidido el 2026-12-02 (D-230): opción A, con el botón «Aprobar provisionalmente».

## T-165 — Que los proyectos abran frentes para el avance solo
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-02
Evaluada el 2026-12-03: hoy el framework abre frentes recién en operación (hito 10); antes, el camino son los hitos y el avance solo no tiene pasos `sola` que tomar. Haría falta una regla del framework (con su lector y su control) para proponer un frente apenas aparece una parte con vida propia (la versión de celular), o que el avance solo tome pasos de los hitos; mediano, del frente En paralelo (donde vive el avance solo). Necesita que elijas cuál de las dos.
Se elige en Q-400.
Aprobada el 2026-12-05 en Q-400 (C, las dos, D-278): el framework propone frentes en cualquier hito y el avance solo también toma trabajo de los hitos, frenando en los portones. En la ruta de En paralelo.
Escrito el 2026-12-08 en `modulos/paralelo/definicion.md` › Parte 6; quién abre los frentes antes de operación se elige en Q-460.
Construido el 2026-12-10 (D-330): la ruta del hito en curso en el framework, el Mapa, el avance solo, la revisión y el control, con su novedad. Espera tu prueba (Q-480).
Hecho el 2026-12-11: probado en un proyecto antes de operación (Q-480): la ruta del hito en Frentes, el avance solo tomando de ella y el visto bueno sin pasar el portón.

## T-166 — Varias IA usando la PC a la vez
Estado: hecho · Idea: usuario · Frente: Paridad · Fecha: 2026-12-02
Evaluada el 2026-12-03: es real: cada conversación con «Usar la PC» arranca su propio Windows-MCP y nada impide que dos (el avance solo, una copia en paralelo y tu chat) muevan el mouse y escriban a la vez. Haría falta que Iridium dé la PC a una sola por vez (la otra espera o se le avisa que está ocupada) y que se vea quién la tiene; mediano, del frente Paridad (Usar la PC), y cruza con En paralelo. Necesita que elijas qué pasa con la segunda: esperar, avisar o no prestarle la PC.
Se elige en Q-401: con el avance solo abriendo frentes en paralelo (D-271) va a pasar más seguido.
Aprobada el 2026-12-05 en Q-401 (A, D-279): la segunda IA espera su turno y sigue sola. En la ruta de Paridad.
Hecho el 2026-12-08: cada conversación de Claude con «Usar la PC» pide su turno antes de cada herramienta de la PC; si la tiene otra, espera y sigue sola cuando la otra termina su turno o deja de usarla 90 s. La que espera dice «Esperando la PC: la tiene Alfa» y Ajustes › Capacidades dice quién la usa y quién espera. Probado con el Claude Code real. Con Codex no todavía (T-234). Se prueba en Q-463.

## T-167 — Iridium para Linux
Estado: pendiente · Idea: IA · Fecha: 2026-12-02 · Origen: T-9, D-234 · Tamaño: mediano
La parte de Linux de T-9, separada al abrir el frente Android. Electron arma para Linux; hay que revisar lo que hoy es de Windows (el instalador, las rutas, la consola de abajo y Usar la PC) y probarlo en una PC con Linux.

## T-168 — Distinguir en el historial los chats que empezó Iridium solo
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-02 · Origen: Q-354
Pedido al probar el avance solo: «en el historial de chats algo que diferencie un chat empezado solo de uno empezado por el humano; el ícono del robotito estaría bien». Hecho el 2026-12-02: en Conversaciones anteriores, la que empezó el avance solo o el arranque del período dice «Empezada sola» con el robot, como Frentes.

## T-169 — Un script citado en una pregunta, como botón para correrlo
Estado: hecho · Idea: usuario · Fecha: 2026-12-02 · Origen: R-139 · Tamaño: chico, sola
Evaluada el 2026-12-02: chico, del Núcleo (la Bandeja). Cuando una pregunta dice «scripts.md › <nombre>» y ese nombre es un script de `docs/scripts.md` con su línea **Ejecutar:** o **Abrir:**, la Bandeja lo muestra como un botón que lo corre, como en Scripts; si el nombre no está, queda el texto. Puede ir sola una vez aprobada.
Comentado en la Revisión: «cuando lo que se cita es un script válido de la lista de scripts estaría bien que apareciera aquí como botón para simplificar las cosas».
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).
Hecha el 2026-12-04: la pregunta que cita, en el contexto o en una casilla (como en R-139), `scripts.md` › <nombre> de un script con **Ejecutar:** o **Abrir:** muestra, a la vista y sin abrir los detalles, un botón con el nombre que lo corre como en Scripts (en la consola de abajo, con cómo salió); una sección de `scripts.md` que no es un script queda como cita. `SKILL.md` › Los scripts lo cuenta. Pruebas en `tests/app-pendientes.test.ts` y `tests/e2e/t169-script-en-pregunta.spec.ts`.

## T-170 — Las miniaturas de Diseño, como capturas que se ponen al día solas
Estado: hecho · Idea: usuario · Frente: Diseño · Fecha: 2026-12-02 · Origen: R-140
Evaluada el 2026-12-02: mediano, del frente Diseño. Hoy cada miniatura es la maqueta viva achicada, y con muchas tardan en aparecer. La idea: Iridium saca una captura de cada maqueta y muestra la imagen; cuando cambia el archivo de la maqueta (o los tokens y las piezas), la vuelve a sacar. Lo agrandado sigue vivo. Hay que ver cuánto se gana con las maquetas reales antes de elegir; necesita tu visto bueno.
Comentado en la Revisión: «transformar las miniaturas en capturas normales… se renderiza la pantalla y se transforma a imagen, mostrando eso como miniatura, se actualizaría sola cuando cambie el código de la pantalla».
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272). En la ruta de Diseño: primero se mide cuánto se gana con las maquetas reales.
Hecho el 2026-12-05: medido con las 72 maquetas de Iridium, las capturas ganan por mucho (D-275). Cada miniatura es ahora la imagen de su maqueta, que Iridium saca de fondo y vuelve a sacar sola cuando la maqueta cambia; la primera vez se ve viva mientras se saca. Se prueba en Q-407.

## T-171 — Quedarme con lo de la nube, sin la IA
Estado: hecho · Fecha: 2026-12-02 · Origen: D-239
Pedido: «no tenemos forma manual de solucionar cuando hay conflictos de git… deberíamos poder cancelar los cambios locales para aceptar solo los de la nube; se usaría cuando la IA no está disponible».
Hecho el 2026-12-02: en Git, cuando esta PC tiene commits sin subir o algo que choca con lo que baja, aparece «Quedarme con lo de la nube». Con su confirmación, el proyecto queda igual que GitHub; lo de esta PC queda guardado aparte (una rama `iridium-respaldo-…` y un stash) por si la IA lo tiene que recuperar.

## T-172 — Descartar los cambios de un archivo
Estado: hecho · Idea: IA · Fecha: 2026-12-02 · Origen: T-171 · Tamaño: chico, sola
Evaluada el 2026-12-02: en Git › Cambios, al pasar el mouse por un archivo, «Descartar» (como VS Code), con confirmación: vuelve ese archivo a como está en el último commit, sin tocar los demás. Para cuando solo un archivo estorba. Chico, del Núcleo; puede ir solo una vez aprobada.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).
Hecho el 2026-12-04: en Git › Cambios, al pasar el mouse por un archivo aparece al lado el botón Descartar (la flecha que vuelve). Pide confirmar (el foco empieza en Cancelar) y vuelve ese archivo a como está en el último commit; uno nuevo se quita y uno borrado vuelve. Los demás no se tocan. Lo de antes queda guardado aparte (un stash con solo ese archivo), para T-173. Mientras trabaja la IA, o con el archivo a medio juntar, no deja.

## T-173 — Ver y recuperar lo descartado
Estado: hecho · Idea: IA · Fecha: 2026-12-02 · Origen: T-171 · Tamaño: chico, sola
Evaluada el 2026-12-02: Quedarme con lo de la nube guarda lo de esta PC aparte, pero hoy solo la IA lo encuentra. En Git, una lista «Guardado aparte» con cada respaldo (fecha y qué tenía), con «Recuperar» (lo vuelve a poner como cambios sin commit) y «Borrar». Chico, del Núcleo; puede ir solo una vez aprobada.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).
Hecho el 2026-12-05: en Git, el grupo «Guardado aparte» (solo si hay algo) con cada respaldo: qué fue, cuándo y sus archivos al abrirlo. Recuperar lo vuelve a poner como cambios sin commit sin pisar nada; Borrar, con confirmación, lo quita. Los commits de Quedarme con lo de la nube siguen en su rama de respaldo, para la IA.

## T-174 — Elegir, archivo por archivo, lo mío o lo de la nube
Estado: hecho · Idea: IA · Fecha: 2026-12-02 · Origen: T-171 · Tamaño: mediano, sola
Evaluada el 2026-12-02: cuando las dos PC cambiaron lo mismo, en vez de descartar todo, ver la lista de archivos que chocan y elegir en cada uno «el mío» o «el de la nube»; con todos elegidos, se junta y se sube. No hace falta leer código: se elige el archivo entero. Mediano, del Núcleo; puede ir solo una vez aprobada.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).
Hecho el 2026-12-05: en Git, cuando lo de esta PC choca con lo que baja, **Elegir archivo por archivo** (al lado de Quedarme con lo de la nube) lista los archivos que cambiaron los dos lados, cada uno con el último commit de cada lado y cuándo (o «Cambiado acá, sin commit», «Lo borraron en la otra PC»). Se elige el entero de un lado, o todos de una vez; **Juntar y subir** junta lo demás solo, hace el commit y lo sube, y lo del otro lado queda en el historial. Los cambios sin commit entran antes en un commit propio. Si algo nuevo choca desde que se abrió la lista, no toca nada. Pruebas: `tests/t174-elegir-archivos.test.ts` y `tests/e2e/i5-git.spec.ts` › T-174.

## T-175 — Trabajar con OpenAI (Codex) además de Claude
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-02 · Origen: pedido del usuario del 2026-12-02
Elegir Codex en un chat de proyecto con la cuenta de ChatGPT y que trabaje como Claude con Iridium: el framework, las `Q-n`, el control, el avance solo, los conectores y la PC. Para ya: el chat primero (OA-I1). Plan en `modulos/openai/estado.md`.
Hecho el 2026-12-03: Codex en el chat de cada proyecto, avanzando solo con el modelo que elegís, con sus conectores y su sesión desde Iridium (frente OpenAI cerrado, 1.8.0).

## T-176 — Que lo que sabe Iridium no dependa de una IA
Estado: hecho · Frente: Biblioteca · Fecha: 2026-12-02 · Origen: T-175
Pedido del usuario junto con T-175: reforzar la biblioteca para que Iridium sea más autosuficiente, use la IA que use. Con dos motores, lo que hoy da por sentado Claude (la skill que se carga sola, lo que sabe de diseño, las herramientas para escribir los formatos) tiene que venir de Iridium. Se mira después de OA-I2, junto con T-118 (las herramientas propias de Iridium para la IA). Elegido para seguir en Q-380 (D-259).
Propuesta escrita el 2026-12-03 (`modulos/plantillas/propuesta-cualquier-ia.md`): a Codex le faltan los dos `CLAUDE.md`; se elige en Q-385.
Elegido en Q-385 B (D-263): las instrucciones de cada proyecto pasan a `AGENTS.md`, que leen las dos IA; las tuyas, pegadas a Codex por Iridium; después, el MCP (T-118).
Hecho el 2026-12-06: con Codex, cada conversación tiene lo mismo que con Claude: las instrucciones (`AGENTS.md` y las tuyas), las skills de Iridium, tus skills propias y las del proyecto, el conector y el aviso de la PC (PL-I8, D-306). Solo de Claude, a propósito: el tono, las skills de afuera y su memoria. Se prueba en Q-441.

## T-177 — El avance solo con el modelo que elegís en Ajustes
Estado: hecho · Frente: OpenAI · Idea: usuario · Fecha: 2026-12-03 · Origen: Q-369
En Q-369 el usuario pidió elegir su modelo favorito para el avance solo, una vez, en las opciones (D-252): «Trabaja con» pasa de «Claude · la IA de cada proyecto» a un menú con los modelos de Claude y de Codex que hay en la PC. Chico a mediano: el ajuste, el menú, el avance y la conversación que abre.
Hecho el 2026-12-03 (OA-I2, D-252); se mira en Q-377.

## T-178 — Que el avance solo espere a que Iridium se actualice
Estado: hecho · Frente: Frentes · Idea: usuario · Fecha: 2026-12-03 · Origen: pedido del usuario del 2026-12-03
Pedido del usuario: el avance solo debería frenar cuando hay una actualización, para que Iridium se actualice, y seguir al volver a abrir. Hasta ahora, con varios pasos seguidos, Actualizar solo (que reinicia solo con ninguna IA trabajando) podía no encontrar nunca el momento.
Hecho el 2026-12-03: con una versión lista, commits para armar o un armado en curso, el avance solo no toma nada nuevo; lo que está en marcha termina, Iridium se reinicia con la versión nueva y el avance sigue solo. Lo que Actualizar solo no haría (cambios sin commitear, un armado que falló, una versión que no entró) no lo frena. Se mira en Q-379.

## T-179 — Que Frentes diga por qué un frente no avanza solo
Estado: hecho · Frente: Frentes · Idea: usuario · Fecha: 2026-12-03 · Origen: pregunta del usuario del 2026-12-03
Hoy una tarjeta sin preguntas ni robot se ve igual si el avance solo está apagado en Ajustes, si el paso que sigue te necesita (no está marcado `sola`) o si todavía no se evaluó. Elegida en el chat la opción C: un aviso en Frentes cuando está apagado en Ajustes («Avance solo apagado · Prender») y, al pasar el mouse por la tarjeta, el motivo («te necesita: …», «sin evaluar», «en pausa»).
Hecho el 2026-12-03 (el avance solo): al pasar el mouse por una tarjeta, debajo de lo que sigue, dice por qué no avanza sola: apagada en Ajustes, en el proyecto o en el frente, en pausa, lo que sigue te espera (Q-n), te necesita (sin `sola`), está sin evaluar (sin tamaño) o es de un tamaño que Ajustes no deja; el lector de pantalla también lo oye. Con el avance solo apagado en Ajustes o en el proyecto, arriba del frente un aviso «Avance solo apagado» con **Prender** y **Ajustes**, solo si prendido tomaría algo. Se mira en Q-381.

## T-180 — Que el control diga qué sobra en la línea de una pregunta
Estado: hecho · Idea: IA · Fecha: 2026-12-03 · Origen: investigación de la Demo (D-258) · Tamaño: chico, sola
Con `- **Q-1 — ¿La lista guarda lo anotado al cerrar?** (decisión)`, el control dice «el ítem no empieza con `**Q-n — título**`», que es cierto a medias: empieza bien y le sobra el «(decisión)» del final. Haiku lo recibió tres veces y no lo encontró. Que el aviso nombre lo que sobra o lo que falta («sobra «(decisión)» después de la negrita: el tipo va en la línea `Tipo:`») ayuda a cualquier modelo chico, no solo a la demo.
Evaluada el 2026-12-03: que el aviso del control de una pregunta mal escrita compare la línea con el formato y nombre lo que sobra o lo que falta, con sus pruebas (y lo mismo en los otros avisos de la forma «no empieza con…»). Chico, del Núcleo (el control); puede ir directo, sin nada tuyo.
Hecho el 2026-12-05: el aviso de una pregunta mal escrita ahora dice qué sobra o qué falta (lo que sobra después de la negrita y adónde va, la negrita que falta o cierra antes, la raya corta o los dos puntos en lugar de « — », el código sin guion, el título que falta), varios a la vez si hay más de uno; lo mismo el título de un trabajo de `trabajo.md`. Pruebas en t180-que-sobra.test.ts.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).

## T-181 — La ruedita de Trabajando en los frentes donde trabaja una IA
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-03 · Origen: R-147
Pedido del usuario en la Revisión: en Frentes, mostrar en la fila de cada frente que tiene una IA trabajando (el chat del proyecto, el avance solo o una copia en paralelo) el mismo ícono de Trabajando que tienen las pestañas. Útil con Trabajar en paralelo. Chico; va con PA-I6.
Hecho el 2026-12-03 (avance solo): la ruedita verde en la fila, con «Una IA trabaja en este frente» al pasar el mouse y para el lector de pantalla. El frente de cada IA: el de su copia en paralelo, el del paso del avance solo, o, en el chat del proyecto, el del último documento de un frente (`docs/modulos/<frente>/`) que abrió; se va al terminar.

## T-182 — Una tienda pública para las apps de Iridium
Estado: hecho · Idea: usuario · Frente: Tienda · Fecha: 2026-12-04
Evaluada el 2026-12-04: tiene sentido como un frente nuevo, cerca de Compartir: un repo público común donde cada proyecto publica su app (con su ficha, capturas y la versión para bajar) y una sección para verlas e instalarlas. Grande; antes necesita que elijas qué se publica (la app armada, el proyecto entero o también plugins), dónde vive el repo y quién puede subir, y cómo se cuida que no salga nada privado (D-082).
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272). Abre el frente Tienda, que empieza por una propuesta con opciones para lo que tenés que elegir.
Hecho el 2026-12-21: la Tienda está en tu Iridium y en la de otras PC; hiciste pública tu primera app, la instalaste y la pusiste al día desde otra PC (Q-512). Lo que queda del frente es bajar el APK de Iridium sin la app (T-282).

## T-183 — Que la IA de cada proyecto corra el control
Estado: hecho · Idea: usuario · Fecha: 2026-12-04 · Tamaño: mediano, sola
Evaluada el 2026-12-04: la IA de otro proyecto no pudo correr el control de Iridium a mitad del turno y revisó a mano. Haría falta un comando `iridium-control` junto a `iridium-numero`, que corra el mismo control de fin de turno sobre la carpeta y diga qué está mal, y que el framework lo nombre (sobre todo al pasar un proyecto al framework). Mediano, del Núcleo (el control y el framework); puede ir solo una vez aprobada.
Aprobada el 2026-12-04 en la pasada por las ideas que pediste (D-272).
Hecho el 2026-12-05: la IA de cada proyecto corre `iridium-control` en su terminal y ve en el momento lo que el control le devolvería al terminar el turno (con Iridium abierto; D-276). El framework se lo dice, sobre todo al pasar un proyecto al framework.

## T-184 — Iridium se cerró solo y cargó el procesador
Estado: hecho · Idea: usuario · Fecha: 2026-12-04 · Origen: R-151 · Tamaño: chico
Revisado el 2026-12-04 con el registro: el cierre de las 08:24 no fue una actualización ni un cierre normal (no quedó «Cierra Iridium»), y Windows no anotó un error de la app. El procesador alto sí se encontró: con varias IA escribiendo, Iridium releía todos los proyectos (y su git) en cada cambio sin esperar a que terminara la lectura anterior, y las lecturas se apilaban (el proceso principal, dos núcleos enteros). Arreglado: una lectura a la vez. Faltaban registros: ahora el arranque dice si el cierre anterior no fue normal y qué hacía Iridium en su último minuto, se anota el uso alto con lo que corre colgado de Iridium, los procesos internos que se caen, y Electron guarda un volcado si la app se cae entera. Lo de «se usó fuera de Iridium» al volver (R-151), arreglado. Espera Q-393: si se vuelve a cerrar, el registro ya dice por qué.
Hecho el 2026-12-04: probado en Q-393, con varias IA a la vez Iridium no se cerró solo, quedó por debajo del 80 % de procesador y no volvió el aviso falso. Lo que sigue lento con muchas IA va en T-187.

## T-185 — Avisar en el chat que el framework está desactualizado
Estado: hecho · Fecha: 2026-12-04 · Origen: R-150 · Tamaño: chico, sola
Las novedades del framework pasan desapercibidas en la tarjeta y en Skills. En el chat del proyecto, un aviso que diga que hay novedades sin aplicar, que conviene ponerse al día, y un botón que deje citado el pedido de **Ponerse al día** (D-196: no se manda solo).
Hecho el 2026-12-04: arriba del cuadro del chat del proyecto, un aviso «El framework tiene N novedades sin aplicar en este proyecto: conviene ponerse al día.» con el botón **Ponerse al día**, que deja el pedido citado en una conversación nueva. Se va con el pedido ya citado, mientras la IA trabaja y en las copias en paralelo (`or5-novedades.spec.ts`). Espera Q-395.
Probado en Q-395: el aviso sale, el botón deja el pedido citado y en un proyecto al día no aparece.

## T-186 — Cerrar Iridium cuando termine la IA
Estado: hecho · Idea: usuario · Fecha: 2026-12-04 · Origen: R-152 · Tamaño: chico, sola
En el cuadro «Iridium está trabajando» que sale al cerrar, además de Cancelar y Cerrar igual, una opción «Cerrar cuando termine»: Iridium espera a que terminen las IA que trabajan (sin dejar empezar otra, ni el avance solo) y se cierra solo; un aviso lo dice y deja deshacerlo.
Hecho el 2026-12-04: el botón **Cerrar cuando termine** sale en el cuadro cuando trabaja alguna IA (no cuando se reinicia por una versión nueva, que ya tiene Esperar). Usa lo mismo que Apagar al terminar: espera a todas las conversaciones de todos los proyectos, también lo que dejaron de fondo; el avance solo no empieza nada mientras tanto. Un aviso dice cuántas faltan, después cuenta 10 segundos y cierra; **No cerrar** lo deshace en cualquier momento. Si escribís otro pedido mientras espera, espera también a ese. Pruebas: `t134-apagar.test.ts` y `t186-cerrar-al-terminar.spec.ts`. Espera Q-396.

## T-187 — Iridium lento con varias IA
Estado: en curso · Idea: usuario · Fecha: 2026-12-04 · Origen: Q-393 · Tamaño: mediano
La fase de optimización con muchas IA a la vez. Primera tanda hecha el 2026-12-04 (D-270): la lista de proyectos relee solo los que cambiaron (tardaba de 5 a 25 s en cada cambio, con el proceso principal ocupado). Sigue, midiendo antes con varias IA a la vez: el control del proyecto más pesado en un proceso aparte si todavía pesa; lo que hace la ventana con muchas conversaciones en vivo (cada una manda cada paso); y la sospecha del usuario de procesos que quedan corriendo (Q-393): el 2026-12-04 no había ninguno huérfano, todos eran de IA en marcha o de un armado de Abrir.
Q-397 (2026-12-04): las tarjetas se ponen al día solas, bien; cambiar de sección o de proyecto sigue lento con varias IA, y al abrir Iridium cargar los proyectos también tarda. Sigue: medir el arranque y el cambio de sección con varias IA a la vez.
Segunda tanda, el arranque, hecha el 2026-12-07 (D-313): medido con `tools/medir-arranque.ts`. Las pestañas no cargaban nada de más. Lo que frenaba: lanzar `claude.exe` recién instalado trababa a Iridium hasta 6,7 s antes de crear la ventana (ahora sale de un hilo aparte, y Codex igual), y volver al proyecto abierto esperaba la lista entera (ahora vuelve con la recordada: su sección a la vista a los 1,8 s en vez de 3,5 a 10,7 s). El registro anota cada arranque («Arranque: …»). Se prueba en Q-453. Sigue: el cambio de sección y de proyecto con varias IA a la vez; del arranque, lo que queda es leer la lista entera (2 s, un solo hilo) y `git` del proyecto abierto (varias lecturas de 0,6 a 1,7 s al entrar).
Tercera tanda, con los datos reales, hecha el 2026-12-07 (D-314): el usuario contó que seguía lento, y en su app la lista llegaba a los 33 s. Medido con `tools/medir-instalada.ts` (la app instalada, una copia de los datos y los proyectos de verdad): «Mientras no estabas» pedía las preguntas del proyecto una vez por renglón (60 juntas) y cada pedido releía todos los documentos, unas 100 mil lecturas que dejaban todo lo demás en fila. Los pedidos juntos comparten una lectura: la conversación, de 20 s a 3,4 s; la Bandeja, de 19 s a 2,9 s; la lista, de 21,6 s a 5,2 s. Pasaba también durante el día, con cada cambio del avance solo. Se prueba en Q-453. Sigue lo mismo de antes, y medir de nuevo con la instalada cuando tenga el cambio.
Q-453 (2026-12-07): las seis casillas bien: abre en el proyecto en 2 o 3 s, la conversación y la Bandeja en 3 a 5 s, la lista en 5 a 8 s. Queda el cambio de sección y de proyecto con varias IA a la vez.

## T-188 — Ponerse al día, también en el avance solo
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-04
Evaluada el 2026-12-04: que el avance solo tome «Ponerse al día» en un proyecto con novedades del framework sin aplicar, como un paso más, cuando no hay nadie trabajando en él. Mediano, de En paralelo (donde vive el avance solo); va solo.
Hecho el 2026-12-05: el avance solo pone al día con el framework un proyecto con novedades sin aplicar, después de tus respuestas y antes de lo demás; en la tarjeta se ve «Avanzando sola · Ponerse al día con el framework» (D-273).

## T-189 — El avance solo abre frentes en paralelo
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-04 · Origen: Q-387, D-271
Tu nota en Q-387: que los frentes en paralelo arranquen solos durante el avance solo, sin abrirlos a mano ni vigilar que no choquen. Cuando un proyecto tiene pasos `sola` en frentes que no comparten nada (su «Toca»), el avance solo abre una copia por frente, hasta el máximo de «A la vez», y las junta al terminar. Primero la UX y el diseño técnico; la prueba de Q-387 se hace con esto.
Hecho el 2026-12-06: el avance solo abre por su cuenta un frente en una copia cuando no choca con el que trabaja, y se ve en la tarjeta, el selector y el aviso (PA-I8, PA-I9); sin prueba a mano (Q-405), se mira con el uso.

## T-190 — Textos de la demo, más cortos y claros
Estado: hecho · Idea: usuario · Frente: Demo · Fecha: 2026-12-04 · Origen: Q-394
Tu nota en Q-394: los globos tienen que ser más concisos y claros, sin mucho texto pero sin tratar a la persona como tonta. Investigar cómo se escriben las guías de primera vez (recorridos con globos) y reescribir el cartel y los once globos con eso; lo aprendido, en `research/`.
Hecho el 2026-12-05: el cartel, los once globos, los cortes, el cierre y la fila de Ajustes, reescritos más cortos (una acción por globo y como mucho una línea más), en las maquetas y en `modulos/demo/ux.md`; lo investigado, en `research/textos-de-guias.md`. Se miran con el resalte nuevo (T-191).

## T-191 — El resalte de la demo: una bolita con estela
Estado: hecho · Idea: usuario · Frente: Demo · Fecha: 2026-12-04 · Origen: Q-394
En lugar del borde que late, una bolita que recorre el borde de lo que hay que tocar, dejando una estela corta de bolitas. Primero en la maqueta; con «reducir movimiento» de Windows, queda quieto.
Hecho el 2026-12-05: en las maquetas de la demo, lo que hay que tocar lo recorre una bolita en el acento con una estela de cuatro bolitas más chicas que se apagan, sobre un borde tenue; con «reducir movimiento», quieto (el borde entero, sin bolitas). Sirve también para el campo del nombre del paso 2. Se mira en Q-406.

## T-192 — Apagar al terminar ofrece también cerrar Iridium
Estado: hecho · Idea: usuario · Fecha: 2026-12-04 · Origen: Q-396, T-186 · Tamaño: chico, sola
Tu nota en Q-396: «Cerrar cuando termine» tiene que ser una opción del botón de apagar al terminar de la conversación: al tocarlo aparecen las dos, Apagar la PC o Cerrar Iridium. Después se vuelve a probar lo de Q-396.
Hecho el 2026-12-05: el botón de apagar de la conversación abre un menú con las dos, **Apagar la PC** o **Cerrar Iridium**. Cerrar, elegido ahí, se comporta como apagar: si la IA está quieta espera a que le pidas algo y lo termine; un aviso abajo lo dice y el botón queda «Se cierra al terminar» (tocarlo lo deshace, igual que No cerrar). El botón del cuadro de cerrar sigue como estaba. Pruebas: `t134-apagar.test.ts`, `t134-apagar.spec.ts` y `t186-cerrar-al-terminar.spec.ts`. Se prueba en Q-404.

## T-193 — Todas las apps de escritorio se ponen al día solas
Estado: hecho · Frente: Abrir · Fecha: 2026-12-05 · Origen: pedido del usuario (2026-12-05), Q-411
Que toda app de escritorio de un proyecto, también las privadas de una sola PC, se actualice como Iridium. Cerrada, entra sola. Abierta, muestra «Versión nueva lista» con Reiniciar. Hoy solo las que se publican lo tienen fácil, y muchas piden correr un script a mano. La propuesta y sus opciones están en `modulos/abrir/actualizacion-de-todas.md`. Espera Q-411.
Hecho el 2026-12-06: la receta de la biblioteca «La app de escritorio se pone al día sola», probada con una app instalada de verdad, y su novedad para tus proyectos; Iridium arma la app aunque esté abierta y la tarjeta dice «Versión nueva lista», que entra al cerrarla o con Reiniciar ahora. Se prueba en Q-430.

## T-194 — El aviso de «Cerrar al terminar», más chico
Estado: hecho · Fecha: 2026-12-05 · Origen: R-153, R-154 · Tamaño: chico, sola
R-153: quitar el aviso flotante «Iridium se cierra cuando termine la IA…». R-154: el botón «Se cierra al terminar» lleva una X que lo deshace («Cerrar al terminar ✕»). Así basta el botón y no hace falta el aviso.
Hecho el 2026-12-05: mientras espera ya no hay aviso flotante; el botón dice «Cerrar al terminar ✕» (o «Apagar al terminar ✕») y tocarlo lo deshace. Cuando la IA termina sigue la cuenta con «No cerrar», para que no se cierre de sorpresa.

## T-195 — Corregir y borrar los comentarios de la Revisión
Estado: hecho · Fecha: 2026-12-05 · Origen: R-155, R-156 · Tamaño: chico, sola
En la sección Revisión de un proyecto, la nota de un comentario no se puede corregir (R-155) y un comentario no se puede borrar (R-156). Falta poder editar la nota y eliminar el comentario, este último con confirmación.
Hecho el 2026-12-05: en el detalle de un comentario, **Corregir** cambia la nota y la historia lo dice; **Eliminar**, en la fila o en el detalle, pregunta antes y lo manda con su captura a la papelera de Windows. El número del eliminado no se vuelve a usar (D-285).

## T-196 — Al abrir Iridium, las tarjetas con su nombre real
Estado: hecho · Fecha: 2026-12-05 · Origen: R-157, T-187 · Tamaño: mediano, sola
Al abrir, las tarjetas aparecen primero con el nombre de la carpeta y se reacomodan cuando se lee la ficha. Tienen que salir con el nombre de la ficha desde el primer cuadro (por ejemplo, recordando la última lista), sin saltos. Lo de acelerar el arranque sigue en T-187.
Hecho el 2026-12-06 (D-296): Iridium recuerda la última lista y al abrir la muestra enseguida, con el nombre, el ícono y el lugar de cada tarjeta y las pestañas con su nombre, mientras lee la de verdad (de 5 a 20 s), que la reemplaza al llegar. Se prueba en Q-436.

## T-197 — El enjambre: todos los proyectos a la vez
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-05
Evaluada el 2026-12-05: casi todo ya lo hace el avance solo (todos los proyectos, frentes en paralelo con copias, revisión de ideas y pasos, Ponerse al día, tus respuestas); lo nuevo es un botón **Enjambre ahora** que lo lanza en el momento sin esperar el horario, un tope más alto que el de hoy (4) y una pasada que propone a qué frente va cada idea suelta (sin aprobarlas: eso sigue siendo tuyo). Mediano, del frente En paralelo. 10 a la vez no conviene: el período de 5 horas del plan se gasta en minutos y con 2 copias la PC ya llegaba al máximo (PA-I5); se elige el tope en Q-416.
Aprobada el 2026-12-05 en Q-416 (A, D-284): botón **Enjambre ahora** con su tope de 1 a 6, de entrada 4. En la ruta de En paralelo.
Construido el 2026-12-05 (PA-I10, D-286): **Enjambre ahora** en Proyectos; espera tu prueba, Q-419.
Hecho el 2026-12-06: **Enjambre** lanza el avance solo en todos tus proyectos con su tope, con su cartel para lanzarlo y cerrarlo, sin revisar dos veces lo mismo; probado en Q-423.

## T-198 — «Poner en cola» como opción al escribir, con su ajuste
Estado: hecho · Frente: Paridad · Fecha: 2026-12-05 · Origen: Q-408
Hecho el 2026-12-05: con la IA trabajando, al escribir aparece la casilla «Poner en cola» arriba del cuadro; sin tocarla sale en el momento (o queda en cola, si lo elegís en Ajustes › IA). Probado con Claude y con Codex falsos (D-288). Se prueba en Q-422.
Lo pediste al probar los mensajes en cola: al empezar a escribir con la IA trabajando, sobre el cuadro aparece **Poner en cola**; si la tocás, el mensaje queda en cola; si no, sale en el momento, como antes. Lo que pasa sin tocarla se elige en Ajustes. Revisar que ande con Claude y con Codex.

## T-200 — La guía de la demo, un panel por vez
Estado: hecho · Frente: Demo · Fecha: 2026-12-05 · Origen: R-161, Q-406
En la vuelta por las secciones (`diseno/pantallas/demo-paso-8.html`), en vez de un globo que cuenta Frentes, Ideas y los demás juntos, uno por panel: Frentes, **Continuar**, Ideas, **Continuar**, y así; cada globo puede explayarse un poco más sobre su panel. Volver a mirar los textos con eso (los no tildados de Q-406).
Hecho el 2026-12-05: en la vuelta por las secciones, cada una tiene su globo con Continuar, que abre la siguiente; el globo apunta a su ícono en la barra y cuenta qué es y para qué sirve en tres líneas cortas. Se mira junto con T-201.

## T-201 — El resalte de la demo, en el borde del propio elemento
Estado: hecho · Frente: Demo · Fecha: 2026-12-05 · Origen: Q-406
La bolita con su estela recorre el borde que el elemento ya tiene, como si ese borde se encendiera, en lugar de dibujar un borde nuevo alrededor.
Hecho el 2026-12-05: la bolita y su estela corren sobre el borde propio de lo que hay que tocar, que se enciende un poco con el acento; sin borde a la vista, por su contorno sobre una pista tenue. Se mira en Q-424.

## T-202 — Iniciar sesión en Codex desde Ajustes › IA
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-05 · Origen: pedido del usuario en el chat
Una «Cuenta de Codex» en Ajustes › IA, como la de Claude, con Iniciar sesión y Cambiar de cuenta.
Hecho el 2026-12-05: debajo de la cuenta de Claude, la de Codex con su estado y el botón para entrar con ChatGPT o cambiar de cuenta; se prueba en Q-414.

## T-203 — El enjambre dice por qué no tomó lo que hay
Estado: descartado · Idea: IA · Frente: En paralelo · Fecha: 2026-12-05 · Origen: el enjambre del 2026-12-05 a las 23:12
Evaluada el 2026-12-06: es del frente En paralelo y tiene dos partes. Que el cartel cuente qué pasos dejó afuera por el uso y a qué hora se libera el período es mediano y va sola (el motor ya sabe cuánto pide cada tamaño: 10, 40 y 70 % libre). Que el enjambre se quede esperando y los tome al liberarse cambia cuánto dura y cuánto gasta: necesita que decidas si lo querés (una pregunta al aprobarla).
Recomendación: aprobar — hoy parece que el enjambre falla cuando en realidad espera uso. Haría solo el cartel que dice qué espera y hasta qué hora; que se quede esperando y gaste después, lo decides aparte.
Lanzado con el período de 5 horas al 65 %, tomó solo un paso chico de otro proyecto y dejó afuera los medianos y grandes de Iridium sin decir por qué (un mediano pide más del 40 % libre). El cartel del enjambre podría decir «N pasos esperan a que se libere el uso, a las HH:MM» y, si lo dejás, tomarlos solo cuando se libere.
Rechazada el 2026-12-27 por el usuario.

## T-204 — La vista previa en un enlace para revisar
Estado: hecho · Idea: IA · Frente: Ideas · Fecha: 2026-12-06 · Origen: T-76
Hecho el 2026-12-06 con T-215: el renglón de un enlace para revisar muestra la imagen y el título del sitio.
T-76 la trajo a la nota de una idea abierta. En el campo de arriba, una dirección sola no es una idea sino un enlace para revisar (un renglón, sin nota): podría llevar la imagen chica del sitio a la izquierda y su título en lugar del nombre sacado de la dirección. Chico a mediano; necesita ver cómo queda en la lista.

## T-205 — Los mensajes de commit publicados nombran otros proyectos
Estado: hecho · Fecha: 2026-12-06 · Origen: D-082 · Tamaño: chico, sola
Hecho el 2026-12-06: lo que se publica ya no nombra tus otros proyectos. Los mensajes de commit que lleva cada versión (Novedades y Acerca de) y sus notas en GitHub dicen «otro proyecto» donde decían el nombre de uno; el ejemplo del código usa un nombre neutro; y `pnpm publicar` (también el que corre solo) repasa lo armado antes de subirlo y no publica si lleva tu carpeta de proyectos, la de tu usuario, tu correo, el nombre de otro proyecto o una clave: dice qué y en qué archivo, nunca el texto. Es el mismo repaso que va a usar la Tienda (`src/main/core/repaso.ts`). Lo ya publicado queda como está (D-300).
Hallado en S-12 (frente Tienda, 2026-12-06): el instalador de Iridium que se publica (D-085, D-132) trae adentro los últimos 300 mensajes de commit enteros (`tools/armado.ts` › cambios, para Novedades y Acerca de) y el `latest.yml` lleva el último en `releaseNotes`. Dos de esos mensajes nombran proyectos del usuario (uno en `src/main/motor/sdk.ts` como ejemplo de «pasó a …», también en `tests/pa6-pc.test.ts`; otro en un mensaje viejo), en contra de D-082. Hace falta: cambiar el ejemplo por un nombre neutro, que `pnpm publicar` corra el mismo repaso de privacidad que va a usar la Tienda sobre lo que embebe (o frene si un mensaje nombra una carpeta de la carpeta de proyectos), Lo ya publicado (las versiones y la historia del repo, público desde D-132) espera Q-434; el arreglo de acá en adelante va solo. Los nombres no se escriben acá (D-082): el repaso de `spikes/S-12-tienda/repaso.cjs` los encuentra.

## T-207 — Tailscale para usar el celular fuera de casa
Estado: en pausa · Frente: Android · Fecha: 2026-12-06 · Origen: D-297
La primera versión anda solo en la Wi-Fi de la casa. Sumar Tailscale como segundo camino (D-255): la PC se publica con `tailscale serve` y la app prueba primero la casa y después la red de Tailscale. El código viejo de `infra/tailscale.ts` está en git (commit anterior a D-297).
En pausa desde el 2026-12-23, por elección del usuario (Q-563): primero cierra lo que ya espera del celular. No se le vuelve a preguntar; lo retoma si lo pide.

## T-208 — Cifrar lo que viaja por la Wi-Fi
Estado: hecho · Frente: Android · Fecha: 2026-12-06 · Origen: D-297
Como LocalSend: HTTPS con un certificado propio de la PC, cuya huella va en el QR y la app la fija. Hace falta un complemento nativo chico para que la app confíe en ese certificado. Hasta entonces, conviene usarlo solo en la Wi-Fi de casa.
Hecho el 2026-12-07 (D-308): la app habla cifrado con la PC y solo con la de su certificado; una app de antes se pone al día y desde ahí la PC no la atiende sin cifrar. App 0.6.0; se prueba en Q-444.

## T-209 — Encontrar la PC sola en la red
Estado: hecho · Frente: Android · Fecha: 2026-12-06 · Origen: D-297
Si el router le da otra dirección a la PC, hoy la app no la encuentra hasta escribir la nueva. Que la PC se anuncie en la red (como LocalSend, por multicast) y la app la busque sola, también al escribir el código sin la dirección.
Hecho el 2026-12-07 (D-307): la app pregunta por la Wi-Fi y la PC le contesta; la reconoce por una prueba con su clave y se queda con la dirección nueva. Al escribir el código, la dirección es opcional. App 0.5.0; se prueba en Q-443.

## T-210 — El ícono de Iridium en la app del celular
Estado: hecho · Frente: Android · Fecha: 2026-12-06 · Origen: AN-I1
El primer APK sale con el ícono de Capacitor y su pantalla de arranque. Pasar el ícono de Iridium a los tamaños de Android y una pantalla de arranque negra.
Hecho el 2026-12-06: la app del celular lleva la brújula de Iridium como ícono (también en un color, para los íconos temáticos) y arranca en negro con la brújula al centro; APK 0.1.1.

## T-211 — Respaldar la firma del APK
Estado: descartado · Frente: Android · Fecha: 2026-12-06 · Origen: AN-I1, Q-437
La firma está en `movil/.herramientas/firma/` (fuera del repo, dos archivos chicos). Sin ella, el celular no acepta una versión nueva encima de la vieja. Copiarla a un lugar seguro fuera de la PC, o guardarla junto con los datos de Iridium que ya se respaldan.
**Qué es, en simple (Q-437):** es el «sello» con el que tu PC firma cada versión de la app del celular. Android solo instala una versión encima de otra si trae el mismo sello: así sabe que la manda el mismo autor y no otro que se hace pasar. Si el disco de la PC se rompe o la carpeta se borra, Iridium haría un sello nuevo y el celular rechazaría las versiones nuevas: habría que desinstalar la app a mano una vez y volver a emparejar (un par de minutos, sin perder nada de tus proyectos, que viven en la PC). Pesa más si algún día registrás la app en Google (T-9): ahí la app queda atada a ese sello. Cómo se guarda, en Q-458.
Descartado el 2026-12-07 (Q-458, D-315): no se respalda; si se pierde, se desinstala la app y se vuelve a emparejar. Se revisa si se registra la app en Google (T-9).

## T-212 — Que lo que pide libre cada tamaño salga de lo medido
Estado: hecho · Frente: Frentes · Fecha: 2026-12-06 · Origen: Q-431
D-299: el doble del máximo medido de cada tamaño, nunca menos de 10 %; sin medidas, los números de hoy. El aviso de Ajustes queda.
Hecho el 2026-12-07 (D-310): con 3 pasos medidos, entre 10 y 90 %; Codex sigue con los números fijos; Ajustes muestra lo que pide cada tamaño. Se prueba en Q-447.

## T-213 — La previsión se adapta al plan de Claude
Estado: hecho · Frente: Frentes · Fecha: 2026-12-06 · Origen: Q-432
El usuario pasó al plan de 100 USD y probablemente vuelva al de 20 USD el mes que sigue. Lo medido de cada tamaño (y lo que pide libre, D-299) se guarda por plan: al cambiar de plan, la previsión usa lo de ese plan sin olvidar el otro. El plan se reconoce solo (por cuánto rinde el período de 5 horas o lo que diga Claude Code), sin pedírselo al usuario.
Hecho el 2026-12-07 (D-311): el plan sale de Claude Code; lo medido se recuerda por plan, los últimos 10 pasos de cada tamaño, sin vencer. Se prueba en Q-450.

## T-214 — Novedades igual al cartel «Mientras no estabas»
Estado: hecho · Frente: Novedades · Fecha: 2026-12-06 · Origen: Q-428
El usuario (Q-428): Novedades no debería ser un registro de commits (para eso está Git): tiene que mostrar exactamente lo mismo que el cartel «Mientras no estabas», pero quedarse y verse más cómodo por ser más ancho, útil cuando hubo mucho avance.
Hecho el 2026-12-07 (NV-I3, D-309): Novedades muestra lo del cartel de ese proyecto, de los últimos 7 días, sin irse al tocar Listo. Se prueba en Q-445.

## T-215 — La vista previa también en las ideas de enlace
Estado: hecho · Frente: Ideas · Fecha: 2026-12-06 · Origen: Q-429
El usuario (Q-429): al pegar un enlace, la idea pasa a «para revisar» (Idea: enlace) y no se ve la tarjeta con la miniatura. La vista previa de T-76 tiene que verse también en esas ideas. Después, volver a probar las otras tres casillas de Q-429 (sigue al reabrir, el clic abre el enlace, la ✕ la saca).
Hecho el 2026-12-06: al anotar un enlace en el campo de arriba, Iridium trae la vista previa del sitio y su renglón muestra la imagen, el título y la descripción; un clic sigue abriendo el enlace. Se prueba en Q-438, con las casillas que faltaban de Q-429.

## T-216 — Guías de cada sección desde Ajustes
Estado: hecho · Frente: Demo · Fecha: 2026-12-06 · Origen: Q-424
El usuario (Q-424) propuso una mini sección de guía en Ajustes que lance la demo de cada sección. Faltan guías de: Revisión (F8), Diseño, Novedades, Scripts, el botón Ejecutar, la Biblioteca, el framework (qué es una Q-n, un frente, el avance solo) y Ajustes. Opinión de la IA: va bien — un solo lugar, cada guía corta y por separado, la de primer uso sigue igual. Se diseña después de la demo en vivo (DE-I1).
Decidido el 2026-12-16 (Q-521, D-364): las ocho guías como en `modulos/demo/ux.md` › Las guías de cada sección, en una pestaña Ajustes › Guías con la demo arriba.
Construidas el 2026-12-17 (DE-I4, comprobadas por el evaluador en `evidencia/DE-I4.md`); espera tu mirada en Q-526.
Hecho el 2026-12-21: las ocho guías de Ajustes › Guías se entienden, el globo no tapa lo que explica y una sola burbuja en las secciones vacías te pareció bien (Q-526).

## T-217 — Los ajustes de la Revisión a las maquetas de la demo
Estado: hecho · Frente: Demo · Fecha: 2026-12-06 · Origen: R-163
Comentarios del usuario sobre las maquetas de la demo (2026-12-06): los textos en español neutro, sin voseo, en todos los globos y el cartel (R-163, R-165; D-110); el cartel de Inicio más simple: «Un tour por la app» y «Elige el modelo que vas a usar para la demo; se recomienda el más barato disponible» (R-164); en el paso 5 el globo queda tapado por el chat: moverlo donde se vea (R-166); en el paso 6, Continuar es para que la IA lea las preguntas contestadas y siga respondiendo, no para que arme la página: decirlo así (R-167).
Hecho el 2026-12-07: las maquetas de la demo y `ux.md` en español neutro; el cartel, «Un tour por la app» con una línea para elegir el modelo; el globo del paso 5, arriba de las preguntas; el del paso 6, «Toca Continuar: la IA lee lo que contestaste y sigue». R-163 a R-167 cerradas. El voseo que queda en el resto de la app, T-220.

## T-218 — Mejorar la skill y las guías de diseño
Estado: hecho · Frente: Biblioteca · Fecha: 2026-12-06 · Origen: Q-420
D-305: en vez de traer skills de afuera, mejorar lo que Iridium sabe de diseño (la parte de diseño del framework y las guías de la biblioteca), donde las IA vienen menos entrenadas. Arranca ya (Q-519, D-367): primero una propuesta del avance solo, que parte de los enlaces de diseño que el usuario juntó en Enlaces.
Hecho el 2026-12-19: la guía nueva para proponer direcciones que no sean las de siempre, el movimiento como parte del design system en el hito 6, un repaso de maquetas más firme (contraste en los tokens, esquinas anidadas, arreglar en el sistema, menos movimiento) y las galerías de diseño en «dónde buscar» (PL-I10, D-369). Sigue el catálogo (T-143).

## T-219 — Editar un enlace para revisar
Estado: hecho · Frente: Ideas · Fecha: 2026-12-06 · Origen: R-168
En Ideas, un enlace no se puede editar: el clic lo abre en el navegador. Sumar «Editar» en su menú (clic derecho) que despliegue el renglón con su título y lo que escribiste sobre él, como una idea tuya, sin perder la vista previa guardada en su nota.
Hecho el 2026-12-07: «Editar» en el menú del enlace lo abre en su lugar con el título en la primera línea y lo que escribiste debajo; Enter guarda y cierra. Lo que sumó la IA y la vista previa quedan como estaban; sin título, vuelve el del sitio. Se prueba en Q-446.

## T-220 — Sacar el voseo que queda en la app
Estado: hecho · Fecha: 2026-12-07 · Origen: R-163 · Tamaño: mediano, sola
Con T-217 apareció que el voseo sigue en textos de la app y de otras maquetas, pese a D-110 (R-29, R-163, R-165): unas 20 pantallas en src/renderer (Conversación, Paralelo, Enjambre, Diseño, Ajustes › IA, Capacidades, Avance solo, Notificaciones…) y maquetas como bandeja, ancho-chico, pulido, git y las del celular («probá», «arrastrás», «querés», «preferís»). Pasarlas a «tú» y sumar una prueba que marque las formas de voseo más comunes en los textos visibles (no en los comentarios), así no vuelve.
Hecho el 2026-12-07: unas 210 palabras en 48 archivos de la app (pantallas, avisos y errores, la extensión, y también los pedidos que Iridium cita o manda a la IA: avance solo, en paralelo, Diseño, Revisión, Ponerse al día) y 71 en 28 maquetas. Quedan a propósito «Escribí …» de la IA hablando de sí en pasado y dos ideas de muestra del usuario. Los mensajes de la Revisión ya mandados se siguen reconociendo con su «cerralo». La prueba `tests/t220-voseo.test.ts` recorre la app, el celular, la extensión y las maquetas sin los comentarios y marca el presente («podés»), los imperativos («probá») y los con pronombre («pedile»), y «vos».

## T-221 — Arreglar cuatro pruebas e2e que fallan desde antes
Estado: hecho · Fecha: 2026-12-07 · Origen: DE-I1 · Tamaño: mediano, sola
Fallan también en 2e81ba9, antes de DE-I1 (comprobado en una copia del repo): tp1-tipos «el menú cambia el tipo, avisa…» y «Nuevo proyecto y el grupo Tipo… (paso 8)» no ven el aviso al cambiar el tipo desde la tarjeta; t111-falla no encuentra «Ventana: … TypeError» en el registro del día; t172-descartar-archivo a veces deja `M docs/estado.md` después de descartar (inestable). Ver por qué y arreglar la app o la prueba.
Hecho el 2026-12-07: las dos de tp1-tipos eran un error de la app: al cambiar el tipo, el estado, archivar, el ícono o eliminar, la lista que volvía salía de las tarjetas recordadas (T-187) con la ficha de antes, y la grilla deshacía el cambio hasta que la vigilancia del disco avisaba (y el aviso del tipo no salía); ahora se olvida esa tarjeta antes de listar. t111 leía el último archivo de `registros/` y ahí también está la marca de la sesión: lee solo los del día. t172: Iridium corre git con lo de la PC (core.autocrlf=true) y el descartado volvía con CRLF, que la prueba, sin conversión, a veces veía modificado; el repo de muestra fija core.autocrlf=false. Las cuatro pasan (t172, 5 de 5 seguidas).

## T-222 — Mostrar en la pregunta lo que cita: maquetas, diagramas, sitios
Estado: hecho · Idea: usuario · Frente: Preguntas · Fecha: 2026-12-07 · Origen: R-170
Evaluada el 2026-12-07: lo que va solo primero es la propuesta, de tamaño mediano: el formato de la cita que Iridium sabe dibujar y las maquetas de la tarjeta con una maqueta, un diagrama y un sitio, con su `Q-n` para aprobarlas. Construirlo (el framework, el lector de citas, el control y la Bandeja, en un mismo cambio) es grande y espera esa respuesta.
Idea del usuario: que una Q-n muestre dentro de su tarjeta, cada cosa en su cuadro, lo que cita: las maquetas de Diseño (en chico, que se abren), los diagramas y maquetas en texto, y los sitios web (por ejemplo, de dónde bajar algo, con su vista previa). La IA solo agregaría una línea con la cita en un formato que Iridium sepa dibujar; casi no gasta más. Toca el framework (formato de la cita), el lector de citas, el control y la Bandeja.
Propuesta hecha el 2026-12-08: `modulos/orden/propuesta-lo-que-cita.md` y la maqueta `diseno/pantallas/pregunta-citas.html`. Lo que sigue es construirlo (grande), cuando contestes Q-468 (cómo lo escribe la IA).
Elegida la A en Q-468 el 2026-12-10 (D-332): sin formato nuevo, Iridium reconoce lo que ya se cita. En la ruta del frente Preguntas, va solo.
Avance del 2026-12-10 (PR-I2): en la Bandeja, cada pregunta muestra a la vista lo que cita: las maquetas de Diseño vivas y en chico (un clic las agranda, con «Abrir en Diseño»), el diagrama o el dibujo de una sección citada y los sitios con su vista previa. Falta el celular (T-250); con él pasa a hecho.
Hecho el 2026-12-10: la pregunta muestra lo que cita en la PC (las maquetas vivas, los diagramas y los sitios con su vista previa) y en el celular (las maquetas por su nombre y los sitios con su vista previa, app 0.9.0). Se prueba en Q-481 y Q-482.

## T-223 — El Proceso dice cuánto tiempo trabajó
Estado: hecho · Fecha: 2026-12-07 · Origen: R-172 · Tamaño: chico, sola
En la conversación, el renglón plegado «Proceso · N herramientas · N notas» de cada turno de la IA dice también cuánto tiempo estuvo trabajando (R-172).
Hecho el 2026-12-07 en la Revisión de R-172, antes de tomarlo: el proceso plegado dice cuánto trabajó la IA (`tests/r172-duracion-proceso.test.ts`).

## T-224 — La conversación dice si la sesión se cortó
Estado: hecho · Fecha: 2026-12-07 · Origen: R-173 · Tamaño: mediano, sola
Cuando Iridium se reinicia (Actualizar solo) o la sesión de la IA se corta en medio de un turno, la conversación queda sin decir nada: no dice que sigue trabajando, que espera ni que se interrumpió (R-173, 2026-12-07: pasó con un turno largo que tenía pruebas corriendo de fondo; Iridium se actualizó a las 12:04 y el turno quedó cortado sin aviso). Tiene que verse en el hilo que el turno se cortó, por qué (Iridium se reinició, la sesión falló) y cómo retomarlo; y revisar si Actualizar solo debería esperar a un turno que tiene algo corriendo de fondo.
Hecho el 2026-12-07 en la Revisión de R-173 y R-174, antes de tomarlo: una conversación que esperaba lo que dejó de fondo no contaba como en marcha y el avance solo le abrió otra encima; ahora cuenta, y la pantalla sigue diciendo «Esperando lo que dejó de fondo».

## T-225 — La ventana pide la conversación de una copia borrada
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-07 · Origen: T-187
Con una copia de En paralelo que quedó a medio borrar (paridad, 2026-12-07), cada arranque la ventana pide `conversacion:abrir` de esa carpeta, que ya no existe: el pedido espera 10 s y termina en «Ese proyecto no está en la carpeta de proyectos», sin atajar (queda en el registro como error de la ventana). Que la ventana no la pida, o que el pedido conteste enseguida que no hay conversación. Visto al medir el arranque (D-314).
Hecho el 2026-12-08 (avance solo): una copia anotada sin carpeta contesta enseguida; su conversación se lee y seguirla dice que ya no está. Detalle en `modulos/paralelo/estado.md`.

## T-226 — El celular le cuenta sus errores a la PC
Estado: hecho · Frente: Android · Fecha: 2026-12-07 · Origen: Q-440
Idea del usuario en Q-440: aprovechar la conexión con la PC para que la app mande lo que falla (el motivo y el detalle técnico) y quede en el registro de Iridium, así la IA lo lee sin pedir capturas. Un pedido nuevo del servidor solo para el celular emparejado, con un tope de tamaño.
Hecho el 2026-12-07 (avance solo, app 0.7.0): lo que falla en la app queda guardado en el celular y sale hacia la PC en cuanto responde; la PC lo anota en el registro del día («Celular: falló la app …»). Detalle en `modulos/android/estado.md`.

## T-227 — Lo medido del avance solo, también con Codex
Estado: hecho · Frente: Frentes · Fecha: 2026-12-07 · Origen: Q-450
Al aprobar Q-450 pediste «añadir compatibilidad con codex». Hoy lo que gasta cada tamaño y lo que pide libre se mide por plan de Claude (D-311); con el avance solo en un modelo de Codex, medir y guardar aparte lo que gasta cada tamaño en su período (el de Codex), con su propio texto en Ajustes › Capacidades › Avance solo, sin mezclarlo con lo de Claude.
Hecho el 2026-12-08 (D-319): lo de Codex se mide en su ventana y con su plan («codex:plus»), decide lo que pide libre con Codex y tiene su texto en Capacidades. Detalle en `modulos/frentes/estado.md`; probado en Q-467.

## T-228 — Codex sin Claude en la PC
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-07 · Origen: pedido del usuario
En una PC sin sesión de Claude Code no se podía iniciar sesión en Codex («Se sabe cuando Claude Code esté listo», sin botón) ni se veían sus modelos, y la fila no decía que Codex ya viene con Iridium: el estado de Codex iba dentro del de Claude.
Hecho el 2026-12-07: la cuenta y los modelos de Codex van con cualquier estado de Claude Code; sin Claude, una conversación nueva trabaja con Codex. Detalle en `modulos/openai/estado.md`.

## T-229 — Modelo preferido por proveedor en Ajustes
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-08 · Origen: R-184
Elegir Fable 5.2 para una tarea dejó ese modelo como el del proyecto, y el avance solo y los chats nuevos siguieron con él. En Ajustes › IA: un proveedor preferido (Claude o Codex) y un modelo preferido de cada uno. El avance solo y cada conversación nueva arrancan con el preferido; lo que se elige en el selector vale solo para esa conversación. Toca D-252 («Trabaja con») y el ajuste por proyecto.
Hecho el 2026-12-09: en Ajustes › IA, «Con qué empieza» elige Claude o Codex y el modelo y el esfuerzo de cada uno; Nueva vuelve al preferido, lo del chat vale para esa conversación y el avance solo trabaja con «el preferido» (D-326). Se prueba en Q-474.

## T-230 — El enjambre se trababa con una copia a medio borrar
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-08 · Origen: pedido del usuario
El enjambre tomaba un paso y no tomaba más, con seis frentes de Iridium listos para ir solos. La copia «paridad» de Iridium (del 5/12) había quedado a medio borrar con un solo archivo, el `default_app.asar` que trae Electron en `node_modules`; dentro de Iridium un `.asar` se lee como carpeta y su borrado no termina nunca. Cada vez que abría Iridium, la vuelta de las copias intentaba cerrarla y dejaba colgada la fila de copias de Iridium; el enjambre, al abrir la copia de un frente de Iridium, esperaba detrás para siempre.
Hecho el 2026-12-08: las carpetas enteras se borran y se copian sin la lectura de `.asar` (las copias, Eliminar, mover la carpeta de proyectos y el repaso del instalador), y si preparar una copia tarda más de 3 minutos el avance lo anota y sigue con otro paso.

## T-231 — Ronda de UX al cerrar Novedades
Estado: hecho · Fecha: 2026-12-08 · Origen: Novedades pasó a hecho · Tamaño: mediano, sola · Hecho: 2026-12-09 (ronda 3, `10-operacion.md` › Rondas de UX)
Toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y los principios de `06-ui.md`, como dice `referencias/ronda-ux.md`. Desde la ronda 2 (2026-11-23) se cerraron Diseño, Tipos de proyecto, Apariencia y ajustes y Novedades sin ronda: entran todos. Va antes de la próxima función nueva.
Hecho el 2026-12-13: la ronda 4, con 44 capturas a dos tamaños; tres cosas arregladas en el momento (el «dejó 1 pregunta» del aviso al volver con letra de código, el frente descartado que Frentes mostraba como «Todo hecho» y la lista larga de «Puede ir a la vez con…», ahora una cuenta), `04-ux.md` al día y T-266 para después. Detalle en `10-operacion.md` › Rondas de UX.

## T-234 — El turno de la PC también con Codex
Estado: hecho · Frente: Paridad · Fecha: 2026-12-08 · Origen: T-166
T-166 hace que las conversaciones de Claude esperen su turno antes de usar la PC (un hook antes de cada herramienta de Windows-MCP). Codex usa la PC con sus propios complementos (computer-use) y corre sin aprobaciones, así que Iridium no lo puede frenar: una conversación de Codex con la PC no espera ni hace esperar. Hay que ver si el app-server de Codex deja frenar una herramienta (una aprobación solo para las de la PC) o, si no, al menos marcar que la tiene para que Claude espere.
Hecho el 2026-12-13: una conversación de Codex con «Usar la PC» también espera su turno y hace esperar: antes de cada uso de la PC le pregunta a Iridium y, mientras espera, dice «Esperando la PC: la tiene …». Probado con el Codex real usando otra herramienta en lugar de la PC, que hoy no arranca desde Iridium (T-264).

## T-235 — Frente nuevo: preguntas que se entienden solas
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-08 · Origen: R-188
Pedido del usuario en R-188: una Q-n de decisión en la Bandeja («¿Va así la definición de la Taberna?», Q-149 de otro proyecto) no se termina de entender: el Contexto remite a un documento, la decisión citada (D-n) ocupa la tarjeta con su Contexto y sus Opciones consideradas, y no queda claro qué se decide ni qué cambia con cada opción. Lo que la IA contesta al final del turno suele explicarlo mejor. Abrirlo como frente: la propuesta (qué tiene que mostrar la tarjeta de una pregunta para decidir sin abrir nada: qué se decide en una línea, qué cambia con cada opción, lo citado plegado; y cómo la IA escribe la Q-n para eso), con maquetas de la tarjeta y su Q-n para aprobarla. Construirlo toca el formato del framework, el lector, el control y la Bandeja en un mismo cambio (D-086). Se junta con T-222 (mostrar lo que cita la pregunta).
Propuesta hecha el 2026-12-09, con el frente Preguntas abierto (D-323): `modulos/preguntas/propuesta.md` y la maqueta `diseno/pantallas/pregunta-clara.html`. De paso, la letra repetida de las opciones («A) A)») venía de `anotar_pregunta`; arreglada, con el control. Lo que sigue es construirlo (grande), cuando contestes Q-471.
Construida el 2026-12-09 (PR-I1, D-325): «Qué se decide» arriba y lo que cambia en cada opción, en la Bandeja y en el celular, con el framework, el control y `anotar_pregunta`. Espera tu prueba (Q-476).
Hecho el 2026-12-13: el evaluador lo comprobó en la Bandeja y en el celular (Q-476, `evidencia/Q-476.md`).

## T-236 — Bajar al celular los APK de los proyectos
Estado: hecho · Frente: Android · Idea: usuario · Fecha: 2026-12-08
Evaluada el 2026-12-08: es la puesta al día de la app del celular (AN-I4) para varias apps: la PC ofrece por la Wi-Fi el último APK de cada proyecto que arma uno y la app del celular los lista con Instalar o Actualizar, con la misma comprobación de huella. Hace falta que Iridium sepa qué proyectos arman un APK (hoy no lo sabe: Abrir no arma apps de celular), una pantalla «Apps» en el celular y que cada proyecto firme siempre con la misma firma. Mediano, del frente Android; se junta con la parte de los APK de T-14 (deja de hacer falta Obtainium). Necesita un proyecto tuyo que arme un APK y tu celular para probarlo. Lo de publicar en público o en privado en la Tienda quedó aparte: T-237.
Construido el 2026-12-10 (AN-I5, D-333): la pestaña Apps del celular, con el APK que cada proyecto deja en `.iridium/apk/` (la receta llega como novedad del framework). Espera tu prueba con un proyecto de verdad (Q-483). Deja de hacer falta Obtainium de T-14.
Hecho el 2026-12-11: probado con un proyecto tuyo (Q-483): instalar, abrir y actualizar encima desde Apps del celular.

## T-237 — Tienda: publicar en privado o en público
Estado: hecho · Idea: IA · Frente: Tienda · Fecha: 2026-12-08 · Origen: T-236
Evaluada el 2026-12-08: elegir privado o público al publicar; lo público suma que la Tienda acepte apps de celular y un repo público solo con los instaladores. Mediano, del frente Tienda; no va directo: depende de Q-466 y de T-236, crear el repo público es tuyo (sale a internet) y pide tu prueba.
Lo privado quedó resuelto con T-236 (D-333). El 2026-12-10 pediste que otra PC vea solo lo público y siempre la última versión de instaladores, sin código: dónde viven esos instaladores es Q-484.
Elegido el 2026-12-11 en Q-484 (A, D-335): un repo público solo de instaladores, con la última versión de escritorio o Android. En la ruta de Tienda.
Hecho el 2026-12-21: hiciste pública tu primera app de escritorio, la instalaste y la pusiste al día desde otra PC (Q-512), y mandaste una app de Android tuya al celular desde la Tienda de otra PC (Q-514).
Diseñado el 2026-12-11 (D-338): `modulos/tienda/diseno-tecnico.md` › Lo público; la construcción va sola, y las versiones nuevas suben solas con el repaso (Q-489, D-339).
Construida el 2026-12-13 la parte de Android (con T-257): `modulos/tienda/estado.md` › En qué estamos ahora. Falta la de escritorio, que va sola.
Segunda parte de la idea T-236. Al publicar una app, elegir entre privado (solo tu PC y tu celular por la Wi-Fi de la casa, que es lo de T-236) y público (el catálogo de la Tienda de hoy). Para lo público suma dos cosas: que la Tienda acepte apps de celular (hoy son solo de escritorio) y un repo público que tenga solo los instaladores, para apps cuyo código es privado (las versiones de un repo privado no se pueden bajar sin sesión). Después de Q-466 y de T-236; mediano, pide tu prueba.

## T-238 — Armar las versiones nuevas solas, sin esperar a Ejecutar
Estado: hecho · Idea: usuario · Fecha: 2026-12-08 · Tamaño: mediano, sola
Evaluada el 2026-12-08: el armado solo espera a que no haya cambios a medias en archivos del repo, a que la IA no esté trabajando y a que la app esté cerrada; Ejecutar se salta esas esperas. Con el avance solo y otra IA en paralelo casi nunca se dan, por eso la versión nueva llega recién al tocar Ejecutar. Arreglo: armar el último commit en una copia aparte (sin esperar a la IA ni a los cambios a medias) y ver en el registro de armados cuál espera lo frena. Puede ir solo.
Hecho el 2026-12-09 (D-324): la app que se usa instalada se arma en una copia aparte del último commit, sin esperar a la IA ni a los cambios a medias; si ahí falla, ese commit va en el proyecto como antes. El registro dice qué espera frena un armado.

## T-239 — Mascotas que se mueven según lo que hace la IA
Estado: hecho · Frente: Mascotas · Fecha: 2026-12-08 · Origen: R-193
Como las mascotas de Codex: una mascota animada junto al turno de la IA que cambia de animación según lo que está haciendo (leyendo, usando la consola, editando, pensando). Se gasta uso una sola vez para crear la mascota personalizada; después solo se reproducen sus animaciones según el paso del turno, sin IA. No aporta valor de fondo: hace la app más amigable. Pediste abrirlo como frente (R-193).
Hecho el 2026-12-19: la mascota acompaña el turno con las cuatro de Iridium o una tuya creada con la IA (MS-I1, MS-I2), con la calidad repasada; el frente cerró en 1.15.0. El diseño prolijo sigue aparte (T-273).

## T-240 — Mostrar en el celular los proyectos que estén trabajando, esto es un indicador en sus cards
Estado: hecho · Idea: usuario · Frente: Android · Fecha: 2026-12-09
Hecho el 2026-12-09: cada fila de Proyectos en el celular dice en verde «Trabajando» (o «2 trabajando» con copias en paralelo) mientras una IA tuya trabaja en el proyecto, como la tarjeta de la PC; lo del avance solo sigue con su «Avanza solo». El celular abierto se entera solo cuando una empieza o termina. App 0.8.0.

## T-241 — Ni se ven los iconos de los proyectos en el celular
Estado: hecho · Idea: usuario · Frente: Android · Fecha: 2026-12-09
Hecho el 2026-12-09: la PC no le mandaba el ícono al celular, solo la inicial. Ahora manda el de la ficha achicado (96 px; un SVG chico, tal cual) y la fila lo muestra como la tarjeta de la PC; sin ícono, sigue la inicial. App 0.8.0.

## T-242 — Capturas de Novedades y Acerca de con datos
Estado: hecho · Fecha: 2026-12-09 · Origen: T-231 · Tamaño: chico, sola
La herramienta de capturas (`tools/auditoria-ux.ts`) abre la app con una carpeta de datos vacía: Novedades dice que la IA no avanzó sola, Acerca de no muestra versiones anteriores y Codex figura como «no respondió». Copiar a esa carpeta el registro del avance solo y las versiones abiertas (como `medir-arranque.ts --datos`), para que la próxima ronda las vea con contenido.
Hecho el 2026-12-10: la herramienta copia de tus datos el registro del avance solo, las apps armadas, las versiones abiertas y las conversaciones; Novedades muestra lo que hizo la IA sola y cómo terminó, Acerca de las versiones con lo sin ver, y Codex figura con sesión (el falso). Además apaga la actualización automática de los proyectos mientras mira, para que no arme ninguno.

## T-243 — Dos pruebas que no pasan el typecheck
Estado: hecho · Fecha: 2026-12-09 · Origen: T-235 · Tamaño: chico, sola
`pnpm typecheck` falla en dos pruebas ya commiteadas: `tests/e2e/d320-tauri.spec.ts` (la carpeta opcional puede llegar como undefined) y `tests/r192-ritmo-ultimo-dia.test.ts` (importa un .tsx y la configuración de tipos de las pruebas no tiene JSX). Visto el 2026-12-09 al cerrar T-235; no rompe la app.
Hecho el 2026-12-09: la de Tauri guarda la carpeta solo cuando llega; la del ritmo pasó a `tests/interfaz/`, que se revisa con la configuración de la ventana (con JSX). `pnpm typecheck` pasa de nuevo.

## T-244 — pnpm lint falla con 66 errores viejos
Estado: hecho · Fecha: 2026-12-09 · Origen: T-238 · Tamaño: chico, sola
Visto el 2026-12-09 al cerrar T-238: `pnpm lint` da 66 errores en archivos que T-238 no tocó (useDomNodeTextContent en `tools/recorrido.ts` y `extension/src/selector/index.ts`, noDescendingSpecificity en `movil/src/celular.css`, y otros). Revisar cada uno: cambiar innerText por textContent cambia qué texto se lee, no va a ciegas.
Hecho el 2026-12-09: 63 de los errores eran solo finales de línea de Windows en la copia de trabajo (git los guarda bien); un `.gitattributes` fija LF para todo y CRLF para los scripts de Windows, sin cambiar el contenido de ningún archivo. Los otros 7, formato y orden de imports en pruebas. `innerText` queda donde se quiere el texto visible (las herramientas, la extensión y las pruebas e2e: el aviso se apagó ahí) y se arreglaron cuatro avisos chicos. `pnpm lint` pasa; quedan 47 avisos que no lo frenan: 45 de orden de reglas en el CSS (reordenarlas cambia qué estilo gana, no va a ciegas) y 2 en una prueba.

## T-245 — Poner al día dos pruebas e2e desactualizadas
Estado: hecho · Fecha: 2026-12-09 · Origen: DE-I3 · Tamaño: chico, sola
Hecho el 2026-12-10: el inicio cuenta 6 secciones con la Tienda; el modelo elegido en el chat se recuerda hasta Nueva, que vuelve al preferido (D-326); la de T-229 ya reintentaba al borrar. Visto en la calidad de DE-I3 (2026-12-09), fallan igual sin ese cambio: `i1-esqueleto.spec.ts:63` espera 5 secciones en el inicio y hay 6; `i6-uso.spec.ts:95` espera que el modelo elegido en el chat quede en `ajustesIa` del proyecto, y desde D-326 vale solo para esa conversación. Además `tests/t229-modelo-preferido.test.ts` falla a veces al borrar su carpeta temporal (ENOTEMPTY).

## T-246 — El enjambre usa lo medido desde 2 pasos
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-09 · Origen: Q-462
D-328: lo medido vale desde 2 pasos por tamaño; los pasos que corren a la vez se miden repartiendo lo gastado; el enjambre dice cuánto pide y cuánto queda.
Hecho el 2026-12-10: los pasos a la vez se reparten lo gastado según cuánto duró cada uno (de lo anotado salen 28 medidas en vez de 16); lo medido vale desde 2; el aviso del final dice «pide 26 % libre y quedan 13 %». Con tus números, pide libre chico 10 %, mediano 26 %, grande 36 %.

## T-247 — La prueba del robot rompe la verificación de tipos
Estado: hecho · Fecha: 2026-12-10 · Origen: R-196 · Tamaño: chico, sola
Visto al cerrar T-245 (2026-12-10): `pnpm typecheck` falla en `tests/r196-robot-tarjeta.test.ts`, que importa `Tarjeta.tsx` desde la configuración de Node (TS6142, `--jsx` sin poner). La prueba pasa en Vitest; hay que sacar `robotDe` a un archivo `.ts` o mover la prueba a donde se revisa con JSX.
Hecho el 2026-12-10: el robot de la tarjeta se calcula en un archivo aparte (`proyectos/robot.ts`), la prueba lo importa de ahí y `pnpm typecheck` vuelve a pasar entero.

## T-248 — El porqué de una idea rechazada
Estado: hecho · Idea: usuario · Frente: Ideas · Fecha: 2026-12-10
Evaluada el 2026-12-10: hoy «Rechazar» es un clic y no guarda nada más; haría falta que pida el motivo en una línea (en Ideas y desde el celular), lo guarde en la idea y lo muestre debajo de «Rechazada», solo para lo que se rechace desde ahora; y que las rechazadas de más de un mes pasen a un grupo «Archivadas» plegado al final. Mediano, del frente Ideas; antes necesita dos decisiones tuyas: si el motivo es obligatorio u opcional, y si archivar es solo plegarlas (siguen en el archivo) o sacarlas de la lista.
Recomendación: aprobar — el porqué te sirve a ti y evita que la IA vuelva a proponer lo mismo. Lo haría con el motivo opcional y las viejas plegadas al final, sin borrar nada; si lo quieres distinto, dilo al aprobarla.
Hecho el 2026-12-22: al rechazar una idea aparece un campo para decir por qué, sin obligar, y el porqué se lee en su renglón; las rechazadas hace más de un mes quedan plegadas al final de la lista (D-385). En el celular todavía no se ve el porqué.

## T-249 — El avance solo espera la respuesta procesada
Estado: hecho · Idea: IA · Frente: Frentes · Fecha: 2026-12-10 · Origen: Q-410
Evaluada el 2026-12-11: chico, del frente Frentes. Lo que lee el avance solo ya distingue «sin responder» de «respondida sin procesar» (`estadoDe` en `core/pendientes.ts`); hace falta que un paso libere su Q-n recién con la respuesta procesada, con una prueba del caso Q-410. Puede ir directo a hacerse una vez aprobada.
Recomendación: aprobar — es chica y evita que el avance solo gaste un turno en algo que acabas de cancelar. Hoy sigue pasando.
Un paso que nombra una Q-n se libera apenas hay respuesta (`preguntasSinResponder` en `core/pendientes.ts`), aunque nadie la procesó. El 2026-12-10 el avance solo lanzó «Escribir la definición de la primera pantalla» (Pantallas por hito) con Q-410 contestada «Otro: cancelado», que descartaba el frente: la copia gastó un turno en nada. Tendría que esperar la línea «> Procesada» (o que la Q-n salga de Preguntas abiertas), y una respuesta «Otro» siempre. Chico, sola una vez aprobada.
Hecho el 2026-12-22: contestar una pregunta ya no libera el paso que la nombra; el avance solo lo toma cuando la IA procesó tu respuesta. Mientras tanto, Frentes dice «Respondida, sin procesar · Q-n» en el paso.

## T-250 — Lo citado a la vista en el celular
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-10 · Origen: T-222
La pregunta en el celular muestra los sitios citados con su vista previa y las maquetas por su nombre, sin la miniatura (propuesta-lo-que-cita.md › Qué se muestra). En la PC ya está (PR-I2).
Hecho el 2026-12-10 (PR-I3): en el celular, debajo de «Mostrar detalles», las maquetas citadas por su nombre y los sitios con la misma vista previa que la PC ya guardó; tocar un sitio lo abre en el navegador. App 0.9.0; se prueba en Q-482.

## T-252 — Android en la Tienda de la PC
Estado: hecho · Frente: Tienda · Fecha: 2026-12-10 · Origen: T-236
Pedido del usuario el 2026-12-10: un proyecto publicó su app de Android (dejó su APK en .iridium/apk/) y no aparecía en la Tienda de la PC. Va en una sección Android de la misma Tienda, como «Archivada»: no se instala en la PC sino desde Apps del celular, y no sale a internet.
Hecho el 2026-12-11: la Tienda de la PC muestra tus apps de Android archivadas, con su versión y su tamaño, también sin internet; probado en Q-485.

## T-253 — El control marca dibujos con renglones desparejos
Estado: hecho · Fecha: 2026-12-11 · Origen: R-199 · Tamaño: mediano, sola
En R-199 el dibujo se veía roto y no era Iridium: la IA de ese proyecto escribió dentro de un marco renglones más anchos o más cortos que su borde (la letra y el alto de línea dibujan bien, comprobado). Pasa también en 6 documentos de este repo. Una regla del control (`core/control/dibujos.ts`): dentro de un marco ┌…┐, cada renglón tiene su borde derecho en la misma columna y el cierre └…┘ también; el aviso dice el renglón. El framework lo dice en «Los dibujos en texto», con su novedad (corregir los dibujos que marque), y se corrigen los de este repo.
Hecho el 2026-12-11: el control marca el renglón de un dibujo cuyo borde derecho no cae en la columna de su marco (desde que el proyecto se pone al día con la novedad «Los dibujos en texto tienen el marco parejo»); el framework lo dice y se corrigieron los dibujos de este repo (9 documentos, no 6: la primera cuenta no veía los renglones más cortos).

## T-254 — El enjambre toma los proyectos de una vez
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-11 · Origen: R-198
Tu R-198: el enjambre tarda tanto en armarse que es más rápido tocar Continuar a mano en cada proyecto con el robot. En el registro del 2026-12-11: tomó Iridium a las 13:58 y el siguiente proyecto recién a las 14:11; en el medio, leer la lista de proyectos tardó de 5 a 10 s cada vez (D-270 lo había bajado) y después del commit esperó a que Iridium se actualice. Medir con el enjambre lanzado qué lo frena entre uno y otro (la lista, la reserva de uso, la actualización) y que tome de una vez todo lo que entra.
Hecho el 2026-12-11: el cartel y cada vuelta del enjambre usan la lista de proyectos que Iridium ya tiene al día (antes la releían entera, de 5 a 20 s, dos veces por paso) y leen todos los proyectos a la vez; en una vuelta lee el uso una sola vez y no espera a que cada conversación arranque. El registro anota cuánto tardó cada vuelta y el cartel si pasa de 3 s. Se prueba en Q-492.

## T-255 — La revisión no pide pasos a un frente descartado
Estado: hecho · Frente: Frentes · Fecha: 2026-12-11 · Origen: T-249
La revisión del avance solo del 2026-12-11 recibió «Pantallas por hito» como frente sin nada por hacer, aunque está descartado (D-331): `estadoDe` en `app/mapa.ts` lee «descartado» como «otro» y `revisionDe` lo suma a `sinPasos`. Un frente descartado, como uno hecho, no tiene que pedir pasos. Arreglo acotado con su prueba.
Hecho el 2026-12-11: la revisión del avance solo ya no le pide pasos a un frente descartado (prueba `t255-revision-descartado.test.ts`).

## T-256 — Leer otra conversación mientras la IA trabaja
Estado: hecho · Frente: Paridad · Fecha: 2026-12-11 · Origen: R-200
Tu R-200: con la IA trabajando, el reloj (Conversaciones anteriores) deja las otras en gris. Que se puedan abrir para leer, sin cortar ni cambiar la que trabaja: una vista de solo lectura con «Volver a la que trabaja», y escribir ahí espera a que termine (o empieza una nueva al terminar). Hoy `elegir` cambia la sesión del proyecto, por eso se frena.
Hecho el 2026-12-13: con la IA trabajando, el reloj abre otra conversación para leer, sin cortar la que trabaja; «Volver a la que trabaja» vuelve, y si la IA termina mientras lees, «Seguir esta» la continúa. Se prueba en Q-501.

## T-257 — publicar iridium android en la tienda de iridium, en publico
Estado: hecho · Idea: usuario · Frente: Tienda · Fecha: 2026-12-13
Evaluada el 2026-12-13: es de la Tienda y va después de construir lo público (T-237, D-338), que ya sube APK, los repasa y los manda al celular de otra PC. Falta que el proyecto de Iridium deje el APK de su app del celular donde la Tienda lo lee (hoy se publica solo en los datos de Iridium, no en `.iridium/apk/`): chico y solo; publicarla pública (Hacer pública, que crea el repo la primera vez) la hacés vos.
Hecho el 2026-12-13 (lo de Iridium): lo público de Android está construido (Ajustes › Este proyecto › En la tienda: Hacer pública, Poner al día y Volver a privada; en la Tienda, «Para el celular»), el armado de la app del celular deja su APK en `.iridium/apk/` y el de la 0.11.0 ya está ahí; su repaso no frena (D-345). Falta que la hagas pública con tu cuenta (Q-503), que crea los repos públicos en tu GitHub.
Hecho el 2026-12-14: la hiciste pública con tu cuenta (Q-503); aparece en la Tienda «Para el celular» y el APK se baja sin iniciar sesión.

## T-258 — Lanzar el enjambre se salta los frenos redundantes
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-13
Una lanzada del 2026-12-13 no tomó nada: 7 cosas y el 100 % del período libre. Lanzar el enjambre es decir «tomá todo», así que los frenos que solo cuidan que no te pises con la IA no deberían frenarlo; los que evitan que dos IA se pisen, sí. (1) «Lo usaste en los últimos 10 minutos» (`usadoEnIridium`, dos proyectos): al lanzar no cuenta, y contestar Q-n ya marcaba el proyecto como usado y bloqueaba justo lo recién preparado. Solo frena un chat tuyo trabajando ahí (`enMarcha`); si volvés a tocar el proyecto después de lanzar, desde ahí lo suelta. (2) «Su frente ya tiene una copia en paralelo abierta» (`copia-abierta`: Paridad, En paralelo, Mascotas): si esa copia está quieta, sin IA trabajando, el paso sigue dentro de esa misma copia en vez de esperar; frena solo si una IA trabaja ahí o si choca. Ver si eran copias viejas sin cerrar. (3) «El avance solo está apagado ahí» (MI PC): se respeta; a lo sumo, una casilla en el cartel «incluir los apagados esta vez». Se mantienen: chocar con otro frente, cambios sin guardar, una IA ya trabajando y el uso que queda.
Hecho el 2026-12-13: al lanzar, «lo usaste hace poco» cuenta solo si tocaste el proyecto después; tu chat trabajando ahí sigue frenando. El frente con su copia abierta y quieta sigue su paso en esa copia; con su IA trabajando, o el que choca con ella, espera. El apagado se respeta (sin la casilla: no hizo falta). Las tres copias del freno eran una sola: la de Paridad del 2026-12-08, que no se puede juntar porque choca con `dev`. Se prueba en Q-493.

## T-259 — Maquetas vivas con color desde el hito de UX
Estado: hecho · Frente: Biblioteca · Fecha: 2026-12-13 · Origen: D-340
El framework: referencias 04 y 06, la dirección provisional al empezar la UX, las estructuras para elegir lado a lado, su novedad y el control, en el mismo cambio (D-086).
Hecho el 2026-12-13: desde el hito 4 la UX se dibuja en maquetas con color en Diseño, con una dirección provisional elegida al empezar y la estructura de la pantalla principal elegida entre dos o tres; el hito 6 pule las mismas. Su novedad y el control, mientras dura el hito 4 (PL-I9).

## T-260 — Una papelera para las maquetas viejas
Estado: hecho · Frente: Diseño · Fecha: 2026-12-13 · Origen: Q-490
Tu idea en Q-490: las maquetas y versiones que no se usan van solas a una papelera de Diseño y se borran al mes; se pueden recuperar mientras tanto.
Hecho el 2026-12-15: lo que Diseño saca queda un mes en «Papelera · N», de donde se recupera (D-343), y las versiones y direcciones sin abrir en 30 días llegan solas (D-353).

## T-261 — Elegir entre opciones creativas en Diseño
Estado: hecho · Frente: Diseño · Fecha: 2026-12-13 · Origen: Q-490
Tu idea en Q-490: mejorar las muestras de opciones (versiones de una maqueta, direcciones) para elegir entre varias propuestas distintas lado a lado, como hace impeccable.
Decidido el 2026-12-16 (Q-520, D-363): tres opciones de una pantalla, con Otras tres, Más como esta y Mezclar dos; las direcciones siguen de a una y sin perillas.
Hecho el 2026-12-21: en una maqueta agrandada, Tres opciones trae tres de verdad distintas con su apuesta, y mirarlas lado a lado con Más como esta o Mezclar dos te ayudó a elegir (Q-525).

## T-262 — El evaluador aparte antes de tu Bandeja
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-13 · Origen: D-341
Al cerrar una iteración, otra IA recorre la app con los criterios de aceptación y saca capturas; la prueba del usuario queda en lo que necesita su ojo o su mundo real, con la evidencia al lado. Framework (cerrar una iteración, escribir una prueba), su control y cómo Iridium muestra las capturas. Hecho en PR-I4 (2026-12-13): el framework, el control, la Bandeja con el informe y sus capturas; probado en Q-494 (2026-12-13). En el celular, PR-I5 (2026-12-13, app 0.11.0); falta probarlo ahí (Q-496).
Hecho el 2026-12-14: probado en tu celular en Q-496 (se entiende quién lo comprobó, qué anda y qué te toca; un sitio citado abre el navegador). El evaluador aparte queda en la Bandeja y en el celular.

## T-263 — El control lee mal el T-n de un anotado
Estado: hecho · Fecha: 2026-12-13 · Origen: control · Tamaño: chico, sola
El control pide cerrar R-200 porque T-166 está hecho, pero R-200 está anotado con T-256 («anotado por la IA: T-256 (… va sola en Paridad, después de T-166)»): toma cualquier T-n de la línea en vez del primero, el que va después de «anotado por la IA:». Arreglarlo en el lector del control y su prueba, con este caso.
Hecho el 2026-12-13: el control toma solo los T-n de antes del paréntesis del «anotado por la IA:»; los que nombra el porqué ya no cuentan. Y si la línea nombra su T-n, un T-n con «Origen: R-n» no se toma como el suyo (este mismo T-263 nació de R-200 sin ser el suyo). Casos R-15 y R-16 en `or1-control.test.ts`.

## T-264 — La PC de Codex no arranca desde Iridium
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-13 · Origen: T-234
Visto al hacer T-234 (2026-12-13, spike S-14): con el Codex que trae Iridium, la consola de JavaScript con la que Codex usa la PC (`node_repl`, y `cua_repl` del complemento nuevo) no arranca en esta PC: «MCP startup failed: El sistema no puede encontrar la ruta especificada». Así, con «Usar la PC» prendido, Codex no puede usar la PC desde Iridium. Averiguar qué ruta busca (probablemente el Node que trae la app de escritorio de Codex) y si se le puede dar. Cuando ande, probar con el real que el turno de la PC (T-234) frena su uso.
Hecho el 2026-12-13: la app de escritorio de Codex se había actualizado sin abrirse y su configuración nombraba la carpeta vieja. Iridium pone la consola al día en cada conversación y usa su propio ayudante, así Codex usa la PC con esa app cerrada y espera su turno de la PC (D-346). Comprobado por otra IA con el Codex real; tu prueba, Q-504.

## T-265 — Ronda de UX al cerrar En paralelo
Estado: hecho · Fecha: 2026-12-13 · Origen: En paralelo pasó a hecho · Tamaño: mediano, sola
Toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y los principios de `06-ui.md`, como dice `referencias/ronda-ux.md`. Desde la ronda 3 (2026-12-09) cambió sobre todo lo de En paralelo: el cartel del enjambre con lo que tomaría, la ruta del hito en el Mapa y lo que oye el lector de pantalla en el camino. Va antes de la próxima función nueva.

## T-266 — Los filtros de la Bandeja en una línea
Estado: hecho · Fecha: 2026-12-13 · Origen: T-265 · Tamaño: chico, sola
Ronda de UX 4: con la ventana angosta (1024) y nueve frentes con preguntas, los filtros de la Bandeja bajan a un segundo renglón y empujan las preguntas. Que queden en un renglón que se desplaza de costado, como las pestañas, con el elegido a la vista.
Hecho el 2026-12-13: con muchos frentes, los filtros de la Bandeja quedan en un renglón; la rueda del mouse los corre de costado, el lado con más filtros escondidos se desvanece y el elegido queda a la vista también al volver al proyecto. Es una variante de la pieza Filtros (PZ-6, «en una línea»), con su prueba en `tests/e2e/or2-bandeja.spec.ts`.

## T-267 — Avanzar en Agentes y después en Android
Estado: hecho · Tamaño: grande · Idea: usuario · Fecha: 2026-12-13
En curso desde el 2026-12-13: Agentes y Android van primero en el Próximo paso. En Agentes, medir el evaluador ya va solo (hay 6 iteraciones con informe); en Android, el chat de un proyecto desde el celular (ver y escribirle) va solo, primero su maqueta.
Hecho el 2026-12-15: el chat de un proyecto en el celular, con las conversaciones anteriores, anda y lo probaste (Q-505); la barra de abajo que pediste va como T-274. En Agentes, la medición del evaluador sigue en su ruta.

## T-268 — El selector del avance solo muestra el preferido
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-13 · Origen: Q-474
El evaluador (evidencia/Q-474.md): «Trabaja con» dice «el preferido (Ajustes › IA)», pero en la conversación que abre el avance solo el selector de abajo muestra el modelo elegido antes en el chat (Haiku) y no el preferido (Opus). Que el selector muestre con qué trabaja de verdad esa conversación.
Hecho el 2026-12-13: en la conversación del avance solo, el selector muestra el modelo con que trabaja de verdad (el preferido); si eliges otro ahí, vale desde el próximo mensaje y el selector lo sigue.

## T-269 — La pastilla «demo» se corta en la tarjeta
Estado: hecho · Frente: Demo · Fecha: 2026-12-13 · Origen: Q-475
El evaluador (evidencia/Q-475.md): en la tarjeta de «Proyecto de demo», con la ventana a 1440 × 900, la pastilla dice «de…». Tiene que leerse entera.
Hecho el 2026-12-13: el nombre se corta con «…» y la pastilla «demo» queda entera al lado.

## T-270 — La cuenta de tokens mientras la IA trabaja
Estado: hecho · Frente: Paridad · Fecha: 2026-12-13 · Origen: R-205
Tu R-205: la cuenta de tokens del turno se ve recién al final. Mostrarla lo antes posible y que suba mientras la IA trabaja, en el pie del cuadro de escribir (al lado del modelo y Detener).
Hecho el 2026-12-14: la cuenta de tokens del pie aparece con la primera respuesta de la IA y sube con cada una mientras trabaja, con Claude y con Codex; al terminar queda la del final con su detalle. Se mira en Q-506.

## T-271 — El evaluador saca los pendientes que pueda
Estado: hecho · Frente: Agentes · Idea: usuario · Fecha: 2026-12-13
Hecho el 2026-12-13 (D-348): la pasada del evaluador entra también a las tareas, te deja solo tu ojo, tu mundo fuera de esta PC y lo que se hace a tu nombre hacia afuera («en tu Iridium instalado» o «con la IA de verdad» ya no son motivo), y lo que falla y es chico se arregla en la misma pasada. Llega a todos los proyectos como novedad del framework. Aquí: T-268 y T-269 arreglados y Q-504 cerrada.

## T-272 — Leer otra conversación con algo de fondo
Estado: hecho · Frente: Paridad · Fecha: 2026-12-13 · Origen: Q-501
Hecho el 2026-12-13: era de la app. Mientras la IA esperaba lo de fondo, tocar otra conversación en el reloj la elegía y cortaba lo de fondo; ahora se abre para leer, como con la IA trabajando, y la IA retoma sola en la suya.
En la pasada del evaluador con el Claude de verdad (evidencia/Q-501.md), la IA dejó una espera corriendo de fondo («Esperando lo que dejó de fondo») y, en ese estado, abrir otra conversación desde el reloj trabó su recorrido. No se sabe si es de la app o del recorrido: reproducirlo con el motor falso («de fondo») y, si la app no lo cubre, que leer otra ande igual mientras la IA espera lo de fondo, con su prueba.

## T-273 — El diseño prolijo de las mascotas de Iridium
Estado: pendiente · Frente: Mascotas · Fecha: 2026-12-14 · Origen: Q-500
Pediste en Q-500 que, después de la primera versión con las cuatro provisorias, el diseño cuidado de las mascotas vaya como un frente aparte, quizás con algo tipo Live2D (todavía no lo sabes). Al llegar: investigar las técnicas (Live2D, Rive, Lottie, SVG cuidado) que corran en la PC y proponerlas con opciones.

## T-274 — Una barra de abajo dentro de un proyecto
Estado: hecho · Frente: Android · Fecha: 2026-12-15 · Origen: Q-505
Tu nota en Q-505: la disposición de la conversación no convence. Al entrar en un proyecto, una barra abajo como la de la lista de proyectos (Ideas, Bandeja…), con sus secciones: Pendientes, Chat, Ideas y Diseño. Primero la maqueta, después construirla.
Hecho el 2026-12-16: al entrar en un proyecto, la barra de abajo con Pendientes, Chat, Ideas y Diseño, y las maquetas se acercan con dos dedos (AN-I7, probado en Q-516).

## T-275 — El instalador se traba al cerrar Iridium
Estado: hecho · Fecha: 2026-12-15 · Origen: 2026-12-14, la versión 1.14.1 no entró · Tamaño: chico
El 2026-12-09 y el 2026-12-14, las dos veces después de «Cerrar cuando termine», el instalador silencioso siguió 15 minutos sin terminar, sin nada colgado de él ni corriendo desde la carpeta de Iridium; la versión entró después con Actualizar. Desde 1.14.3 el registro de la ventanita anota las ventanas del instalador («ventanas: …») cuando tarda: con la próxima vez que pase se ve si espera un cartel (electron-builder tiene dos sin respuesta automática: «uninstallFailed» y «decompressionFailed») y se arregla la causa.
Hecho el 2026-12-25: el registro mostró la causa (2026-12-16, 1.14.37): un archivo de la versión de antes seguía en uso y el instalador escondido esperaba que alguien aceptara «Fallo al desinstalar archivos antiguos de la aplicación». Ahora se contesta solo, termina en menos de un minuto con la versión de antes entera, y la ventanita reintenta (`build/instalador.nsh`). Probado con instaladores de verdad, con un archivo trabado (`tools/probar-instalador-trabado.ts`). La receta de la biblioteca también lo trae, para tus otras apps. No se sabe qué programa tenía el archivo.

## T-276 — Skye Dive de OpenAI: la IA que usa la PC en continuo
Estado: hecho · Idea: usuario · Fecha: 2026-12-15 · Tamaño: chico, sola
Evaluada el 2026-12-15: es una lectura, no un cambio: mirar la noticia de OpenAI y dejar una nota en `research/` con qué es (uso de la PC continuo, sin captura → acción), qué modelos lo traen, cuánto costaría hacerlo con Claude o Codex en Iridium y qué cambiaría en Iridium si se vuelve lo normal; sin tocar la app. Chica, del Núcleo, va sola; lo que proponga para Iridium, como idea nueva para que la apruebes.
Recomendación: aprobar — es una lectura corta que deja una nota y no toca la app. Sirve para saber a tiempo si cambia el rumbo de Iridium.
Hecho el 2026-12-22: la nota está en `research/uso-continuo-de-la-pc.md`. Se llama Skydive, ya está en Windows y solo anda dentro de la app de ChatGPT, así que Iridium no lo puede usar; imitarlo con Claude no conviene. No cambia el rumbo. Quedó T-315 (volver a mirarlo en marzo) para que la apruebes.

## T-277 — Lo comprobado por el evaluador, fuera de la Bandeja
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-15 · Origen: R-210
Tu R-210: lo que el evaluador comprobó pasa a ser trabajo interno y no se muestra en la pregunta de la Bandeja (queda solo lo tuyo); en cambio, lo que el evaluador hace se ve en el chat del proyecto mientras trabaja, como la otra IA, sin cambiar cómo trabaja ni lo que gasta. Cambia lo que se ve de D-341 (PR-I4); toca también el frente Agentes.
Evaluada el 2026-12-15: son dos partes. (1) El chat: ya muestra al evaluador como «Le pidió a un agente» con sus pasos, tiempo y tokens (T-156); falta lo que dice (su texto entre pasos) y su respuesta final, y nombrarlo «El evaluador». No cambia cómo trabaja ni lo que gasta: Iridium solo lee los mensajes que Claude Code ya manda; con Codex sin otro agente la recorrida ya se ve, porque la hace la misma IA. Mediano, sola. (2) La Bandeja y el celular dejan de mostrar el informe (criterios y capturas) y quedan tus casillas; el informe sigue en `docs/evidencia/` para la segunda medición (D-354). Chico a mediano, con el framework (`referencias/evaluador.md` y lo que dice el SKILL) en el mismo cambio; espera Q-513 (si queda una línea o nada).
Decidido el 2026-12-15: en la Bandeja, nada (Q-513, D-356); en el chat, el evaluador con su propia burbuja, «Evaluador de Claude» o «de Codex» (D-358).
La Bandeja y el celular, hechos el 2026-12-15 (PR-I7): la prueba muestra solo tus casillas. Falta el chat: su maqueta, hecha el 2026-12-15 (`diseno/pantallas/conversacion-evaluador.html`).
El chat, hecho el 2026-12-15 (PR-I8): el evaluador habla con su propio recuadro; falta que lo mires (Q-515).
Hecho el 2026-12-16: la Bandeja muestra solo tus casillas y el evaluador habla en el chat (Q-515). Lo que querías del chat, su burbuja como la de la IA con su nombre, lo que dice y sus comandos, sigue en T-281.

## T-278 — Un tipo de proyecto sin hitos
Estado: hecho · Idea: usuario · Frente: Tipos de proyecto · Fecha: 2026-12-15
Evaluada el 2026-12-16: un tipo nuevo (mantenimiento o espacio) sin hitos, perfil ni evaluador, con su estado.md, su README y su Mapa propios, el control que saltea esas reglas y las novedades que digan a qué tipos les tocan; grande (el framework, lo que Iridium lee, el control y sus pruebas en un mismo cambio, D-086), del frente Tipos de proyecto. Necesita al usuario antes: vos pediste hablarla, y el nombre del tipo y qué se muestra en la tarjeta y el Mapa son decisiones tuyas.
Recomendación: aprobar — hoy un proyecto que no es una app lleva hitos inventados y gasta sesiones en novedades que no le tocan. Es grande, y antes de construir necesita que elijas el nombre del tipo y qué muestra la tarjeta.
Hecho el 2026-12-23 (TP-I3): el tipo Espacio, sin hitos, con su sección Trabajo y «3 por hacer» en la tarjeta; las novedades de hitos ya no le llegan. Se prueba en Q-565.

## T-279 — El control marca «En qué estamos ahora» largo
Estado: hecho · Fecha: 2026-12-16 · Origen: T-68 · Tamaño: mediano, sola
La segunda medición (`research/costo-de-contexto.md` › Segunda medición) mostró que el arranque de cada chat volvió a crecer un 18 % porque `estado.md` se alarga: «En qué estamos ahora» con un renglón «Antes:» de decenas de cosas. El control avisa cuando esa sección pasa de cinco renglones o de unos 2500 caracteres, y el framework lo dice; en el mismo cambio, su lector, su prueba y la novedad del framework (D-086).
Hecho el 2026-12-16: el control avisa en el `estado.md` general (regla `presente`, con su prueba en `tests/or1-control.test.ts`); `SKILL.md`, la plantilla y la novedad «En qué estamos ahora» corto se marca lo dicen. El de este proyecto quedó en cinco renglones y unos 1600 caracteres; lo anterior pasó a `10-operacion.md` › Lo hecho, resumido.

## T-280 — El desglose de tokens mientras la IA trabaja
Estado: hecho · Frente: Paridad · Fecha: 2026-12-16 · Origen: Q-506
Tu nota en Q-506: la cuenta del pie sube en vivo y anda; «estaría cool sumar el desglose, si es posible». Hoy el detalle (entrada, salida, caché) se ve recién al final del turno: mostrarlo también mientras sube, si el motor lo da con cada respuesta (Claude y Codex).
Criterios (para el evaluador):
- En el primer mensaje de una conversación nueva, mientras la IA trabaja (Detener a la vista), tocar la cuenta del pie abre el detalle con el total y una nota que dice que el desglose llega al terminar el turno.
- En un segundo mensaje de la misma conversación, mientras la IA trabaja, el detalle muestra el desglose por partes (instrucciones del sistema, herramientas, instrucciones y memoria, la conversación, libre), y la conversación es más grande que al terminar el primero.
- Ese desglose suma el total que dice arriba (lo usado más lo libre llega al máximo) y lleva una nota que dice que el exacto llega al terminar el turno.
- Al terminar el turno, el detalle muestra el desglose del final y ya no la nota de «mientras la IA trabaja».
- Con Codex, mientras la IA trabaja, el detalle no inventa un desglose ni dice que la conversación siguió afuera.
- *(tu ojo)* Se entiende que lo que se ve mientras la IA trabaja es aproximado.
Hecho el 2026-12-16: mientras la IA trabaja, el detalle de la cuenta del pie trae el desglose del turno anterior con lo nuevo sumado a la conversación y una nota que dice que es aproximado; el exacto llega al terminar. Sin desglose anterior (el primer mensaje, Codex) se ve el total. Comprobado por otra IA (`evidencia/T-280.md`); probado en Q-523 (2026-12-16): anda.

## T-281 — El evaluador con su burbuja como la IA
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-16 · Origen: Q-515
Tu nota en Q-515: hoy el evaluador aparece en un recuadro único. Lo que querías: que tenga su burbuja como la IA principal, con su nombre arriba y debajo, en vivo, lo que va diciendo y los comandos que usa (sus pasos, como los de la IA). Por ahora reutiliza la mascota. Sigue a R-210 y D-358.
Construido el 2026-12-16 en PR-I9, comprobado por otra IA: falta que lo mires (Q-522).
Hecho el 2026-12-21: el evaluador habla en el chat con su burbuja como la de la IA, su nombre arriba y lo que dice y sus comandos debajo, con la mascota; lo miraste en Q-522.

## T-282 — Bajar el APK de Iridium sin celular emparejado
Estado: hecho · Frente: Tienda · Fecha: 2026-12-16
Hoy la ficha de Iridium en la Tienda solo ofrece «Mandar al celular», que pide un celular emparejado, y emparejar pide tener ya la app: quien no la tiene no puede conseguirla desde Iridium. El APK público existe (iridium-tienda-apps, tag iridium, Iridium-0.16.0.apk), pero nada en Iridium lleva a él. Cómo ofrecerlo, en la Q del mismo día.
Elegido el 2026-12-21 en Q-524 (A, D-372): un código QR en la ficha de Iridium y en Ajustes › Celular que baja el APK de la PC por la Wi-Fi de la casa.
Hecho el 2026-12-22: con la cámara de un celular sin la app, el QR baja Iridium, Android deja instalarla y se entiende sin explicación (Q-533).

## T-283 — Capturador de enlaces como plugin de Iridium
Estado: hecho · Frente: Plugins · Fecha: 2026-12-17 · Origen: pedido del usuario en el chat (2026-12-17)
Un plugin «Enlaces» del proyecto: mientras su sección está a la vista, cada enlace que copiás al portapapeles se anota en una lista, sin miniatura, para revisarlos de a uno, marcarlos vistos y clasificarlos por proyecto. Para eso los plugins suman dos permisos en su ficha: "portapapeles" (leer lo copiado solo mientras se ve su sección) y "navegador" (abrir una dirección web con $.abrir).
Hecho el 2026-12-21: lo probaste con tu navegador (Q-527): anota sin repetir, suena, clasifica por proyecto y abre de a uno.

## T-284 — El avance solo reconoce el plan real de Claude
Estado: hecho · Frente: Frentes · Fecha: 2026-12-17 · Origen: D-366
Claude Code seguía diciendo «pro» con la cuenta en Max 5x: todo lo medido quedaba como Pro. El plan sale de la cuenta y lo anotado con el plan viejo pasa al de hoy, una vez.
Hecho el 2026-12-17: el avance solo mide con el plan que dice tu cuenta (Max 5x hoy, Pro cuando vuelvas); lo medido hasta hoy pasó a Max 5x y queda guardado para cuando vuelvas a ese plan.

## T-285 — El avance retoma su copia que no se juntó
Estado: hecho · Frente: Frentes · Fecha: 2026-12-19 · Origen: chat del 2026-12-19
Pedido en el chat: un proyecto con el avance prendido no avanzó en toda la noche. Una copia que abrió el avance para un frente terminó su paso, pero el proyecto había cambiado los mismos archivos y no se pudo juntar; mientras tanto, su frente y los que chocan con él quedaban fuera del avance, sin decirlo. Ahora el avance la retoma con un paso chico en esa misma copia: trae lo del proyecto, resuelve lo que choca y la cierra.
Hecho el 2026-12-19: el avance junta solo una copia suya que chocó, antes que cualquier otro paso chico; mientras tanto, lo que chocaba con ella sigue esperando.

## T-286 — El aviso de los tamaños, según el plan
Estado: hecho · Frente: Frentes · Fecha: 2026-12-19 · Origen: chat del 2026-12-19
Pedido en el chat: con Max 5x seguía el aviso «los medianos gastan 4.6 % del período, como uno chico». Lo esperado de cada tamaño estaba en el período de Pro; con Max es unas 5 veces más grande (20 con Max 20x). Y el aviso solo dice lo que gasta de más.
Hecho el 2026-12-19: lo esperado va en el período de tu plan (D-368); con lo que gastan hoy los pasos, sin aviso.

## T-287 — Una mascota propia para el evaluador
Estado: descartado · Idea: IA · Frente: Mascotas · Fecha: 2026-12-19 · Origen: R-213
Evaluada el 2026-12-19: chica (elegir y aplicar cuál mascota lleva el cuadro del evaluador), del frente Mascotas. No va sola: al tomarla, primero una Q-n con las tres opciones; con tu respuesta, lo demás va solo.
Recomendación: rechazar — la mascota de ahora ya se entiende, y el diseño prolijo de las mascotas (T-273) es el momento de darle una propia. Hacerla antes sería hacerla dos veces.
En R-213 notaste que los cuadros del evaluador (PR-I9) reusan la mascota principal y quizás necesiten algo propio; dijiste que lo debatimos luego. Al tomarla: una Q-n con opciones (la misma, otra elegida aparte, o una fija del evaluador).
Rechazada el 2026-12-27 por el usuario.

## T-288 — Iridium con menos movimiento de Windows
Estado: descartado · Idea: IA · Frente: Pulido · Fecha: 2026-12-19 · Origen: D-369
Evaluada el 2026-12-19: mediana, del frente Pulido. Hoy solo la mascota mira «menos movimiento»; hay nueve hojas de estilo con animaciones que repasar con la regla del hito 6 (D-369), comprobado con capturas. Si la apruebas, va sola.
Recomendación: aprobar — le pedimos a tus proyectos algo que Iridium todavía no cumple. Va sola, y si no usas «menos movimiento» en Windows no cambia nada de lo que ves.
Las guías nuevas piden que con «menos movimiento» de Windows nada lata, gire ni se deslice. Iridium solo lo respeta en la mascota y algunas maquetas: el pulso del mapa, «corriendo», los menús y los paneles se siguen moviendo. Repasar sus piezas con la regla del hito 6.
Rechazada el 2026-12-30 por el usuario.

## T-289 — El catálogo vivo en la Biblioteca de Iridium
Estado: hecho · Idea: IA · Frente: Biblioteca · Fecha: 2026-12-19 · Origen: PL-I11
Evaluada el 2026-12-19: mediana, del frente Biblioteca. La maqueta ya existe; falta armar en la vista de la Biblioteca las muestras desde los archivos de cada estilo y movimiento, con «Verlo sin movimiento». Si la apruebas, va sola.
Recomendación: aprobar — un estilo o un movimiento se elige mirándolo, no leyéndolo. La maqueta ya existe y va sola.
Hecho el 2026-12-22: al abrir cada catálogo en la Biblioteca se ven los cuatro estilos sobre la misma tarjeta y los seis movimientos moviéndose, con «Verlo sin movimiento» (PL-I12).
Hoy, en Biblioteca, «Estilos para empezar una dirección» y «Movimientos que dicen algo» se leen como texto. La maqueta de la propuesta (`diseno/pantallas/catalogo-estilos-movimiento.html`) los muestra vivos: la misma tarjeta en cada estilo y cada movimiento moviéndose, con «Verlo sin movimiento». Mostrarlos así en Iridium (con las muestras armadas desde sus mismos archivos) es mediano y puede ir solo.

## T-290 — Ronda de UX al cerrar Mascotas
Estado: hecho · Fecha: 2026-12-19 · Origen: Mascotas pasó a hecho · Tamaño: mediano, sola
Toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y los principios de `06-ui.md`, como dice `referencias/ronda-ux.md`. Desde la ronda 4 (2026-12-13) se cerraron Mascotas y lo nuevo de Demo, Preguntas y Plugins: entran todos.

Hecho el 2026-12-19: la ronda 5, con 49 capturas a dos tamaños. Arreglado: «Proceso» ya no se parte en dos con el chat angosto, Tu primer proyecto en Guías queda como su maqueta (Cambiar al lado del modelo, los botones en una fila) y el plugin Pruebas habla de «tú»; `04-ux.md` suma Guías y lo que muestra Este proyecto, y ya no dice que la Bandeja muestra el informe del evaluador. Hallazgos: T-291 y T-292. Detalle en `10-operacion.md` › Rondas de UX.
## T-291 — El título de la conversación con el chat angosto
Estado: hecho · Fecha: 2026-12-19 · Origen: T-290 · Tamaño: chico, sola
Ronda de UX 5: con la ventana a 1024 (el chat en 300 px), el título de la conversación queda en «Mira…» porque el historial, «+ Nueva» y «Continuar» ocupan casi todo. Con el chat angosto, Nueva va solo con su ícono (con su nombre al pasar el mouse) y el título gana ese lugar.

Hecho el 2026-12-19: con el chat angosto (la ventana a 1024), Nueva queda solo con su «+», dice «Nueva: abrir una conversación en blanco…» al pasar el mouse y el título pasa de «Mira…» a «Mirar sin toca…». Con el chat de siempre (a 1440) sigue «+ Nueva». Comprobado con capturas a los dos tamaños.

## T-292 — Juntar los avisos de varios plugins sumados
Estado: descartado · Idea: IA · Frente: Plugins · Fecha: 2026-12-19 · Origen: T-290
Evaluada el 2026-12-19: chica, del frente Plugins (los avisos de plugins sumados). Juntar en un aviso los que llegan a la vez, con la lista y Ver. Aprobarla ya es decidir que vale; si la apruebas, va sola.
Recomendación: rechazar — pasa pocas veces y los avisos se van solos. No vale sumar una pieza por eso.
Ronda de UX 5: cuando llegan varios plugins a la vez (abrir Iridium con datos nuevos, o un proyecto que trae varios), van tres avisos «sumó el plugin…» apilados que tapan media pantalla hasta que se van solos. Podrían ir en uno solo («3 plugins nuevos», con la lista y Ver). Es raro en el uso diario: se decide si vale.

## T-293 — Que las secciones de Diseño se entiendan
Estado: hecho · Frente: Diseño · Fecha: 2026-12-21 · Origen: R-214
Las secciones de Diseño › Pantallas mezclan lugar de la app con frente que las propuso, y 118 maquetas en una tira larga no se recorren. Qué se arregla lo eliges en Q-532.
Hecho el 2026-12-21 (D-371): las pantallas de Iridium se agrupan por lugar de la app, con «Propuestas sin usar» aparte, y Diseño suma en todos tus proyectos la lista de secciones a la izquierda, plegar cada una y la marca «En la app» o «Propuesta» en cada miniatura.

## T-294 — Plugins con su parte de Node aparte
Estado: hecho · Frente: Plugins · Fecha: 2026-12-21 · Origen: Q-528
D-373: un plugin con acceso completo corre su parte de fondo en un proceso aparte con Node, y su pantalla sigue dentro de Iridium; las dos se hablan por mensajes.
Hecho el 2026-12-21: un plugin con acceso completo puede tener su `fondo.js` con Node entero, que vive con el plugin y se corta con lo que lanzó; «Sistema» de ejemplo y la guía del framework (PG-I4, D-375, `evidencia/PG-I4.md`).

## T-295 — Pedidos a Iridium desde otros proyectos
Estado: hecho · Idea: usuario · Frente: Ideas · Fecha: 2026-12-21 · Origen: D-374
Evaluada el 2026-12-21: la IA de otro proyecto usa una herramienta nueva del conector (pedir_a_iridium) y el pedido llega a las ideas sueltas de Ideas como «Pedido de …», con su filtro, sin nombrar otros proyectos en el repo (D-374). Mediano, del frente Ideas; va sola.
Hecho el 2026-12-21: la IA de cualquier proyecto le deja a Iridium un pedido con la herramienta pedir_a_iridium y llega a Ideas del inicio como «Pedido de <proyecto>», con el filtro Pedidos; se aprueba, se rechaza, se habla o se mueve a un proyecto como cualquier idea. Que lleguen al proyecto Iridium sigue en T-299.

## T-296 — Citar una pregunta en la conversación
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-21 · Origen: R-216
En la Bandeja, cada pregunta (también una respondida sin procesar) suma «Citar», que la deja citada en la conversación del proyecto como los otros pedidos (D-196), para hablarla con la IA antes de avanzar.
Hecho el 2026-12-21: «Citar» en cada pregunta de la Bandeja la deja en la conversación sin mandarla; se entiende (Q-534).

## T-297 — Los enlaces, una sección propia de Iridium
Estado: hecho · Frente: Enlaces · Fecha: 2026-12-21 · Origen: pedido del usuario en el chat (2026-12-21)
Lo que hoy hace el plugin «Enlaces» (T-283) pasa a ser una sección de Iridium para todos los proyectos: cada enlace con un resumen de mediana intensidad y etiquetas más precisas, asignado a uno o varios proyectos, que la IA de cualquier proyecto puede consultar con el conector. Los que se borran no se pierden: quedan en un historial (descartado o absorbido, con el porqué), y si un enlace vuelve a aparecer, se avisa. La propuesta, en `modulos/enlaces/propuesta.md`.
Hecho el 2026-12-22: Enlaces es una sección del inicio (Ctrl+6) para todos los proyectos, con sus fichas, su historial y tus 184 enlaces; la IA de cada proyecto ve los suyos.

## T-298 — Grabar ideas habladas desde el celular
Estado: en curso · Idea: usuario · Fecha: 2026-12-21 · Frente: Android
Evaluada el 2026-12-22: grande, del frente Android, en dos pasos. Primero, sola: averiguar cómo grabar un rato largo con el celular y pasarlo a texto en la PC, sin nube, y dibujar la pantalla. Después de tu visto bueno, construirla. No depende de la prueba de hablar con Claude (Q-543): es grabar y que la IA lo lea, no una charla.
El 2026-12-22 quedó averiguado cómo se pasa a texto en la PC (S-16) y las pantallas dibujadas; construirla espera Q-549.

## T-299 — Los pedidos llegan al proyecto Iridium
Estado: hecho · Frente: Ideas · Fecha: 2026-12-21 · Origen: T-295
Pedido del usuario en el chat (2026-12-21): los pedidos de otros proyectos van a las ideas del proyecto Iridium (su trabajo.md), no a las sueltas, para verlos en su chat y que la revisión del avance solo los evalúe y prepare. Cómo se trata el nombre del proyecto que pide (D-082), en Q-540. En una PC sin el repo de Iridium siguen yendo a las sueltas. Incluye pasar el pedido que ya está en las sueltas.
Hecho el 2026-12-22: los pedidos aparecen en las Ideas del proyecto Iridium con «Pedido de» y el nombre del que pidió, y el próximo llegó ahí (Q-541).

## T-300 — Comentar y mover nodos de una pizarra
Estado: en curso · Idea: pedido · Fecha: 2026-12-21 · Frente: Plugins
Evaluada el 2026-12-22: grande, del frente Plugins, en dos pasos: comentar un elemento de un plugin con el circuito de la Revisión (mediano) y que un plugin escriba en una carpeta acotada del proyecto (mediano; es un permiso nuevo, así que pide tu visto bueno). La sección Pizarra para todos los proyectos es otra idea, más grande.
Recomendación: aprobar — señalar algo en la pizarra es la forma natural de hablarle a la IA, y sirve para cualquier plugin. Haría los dos primeros puntos y dejaría la sección para todos hasta ver cuánto se usa.
Un proyecto tiene un plugin «Pizarra» de solo lectura que dibuja tableros tipo Miro desde `docs/pizarra/*.json`, que escribe la IA (nodos, flechas, grupos). El usuario quiere señalarle a la IA un nodo o un grupo para comentarlo, como hace con F8 sobre una maqueta. Le falta a Iridium:
1. Comentar desde un plugin como con F8: una función `$.comentar({ titulo, texto, ref, captura? })` (o que F8 funcione sobre la vista de un plugin) que deje un `docs/revision/R-n.md` con `**Plugin:** <carpeta>` y `**Elemento:** <ref del nodo>` en vez de `**Maqueta:**`, para procesarlo con el circuito de la Revisión que ya existe.
2. Que un plugin escriba solo en una carpeta acotada del proyecto (por ejemplo `"escribe": ["docs/pizarra/**"]` en la ficha, que habilite `$.escribir` ahí). Así el usuario mueve nodos, agrega una nota o une dos con una flecha y la IA lo lee del archivo (hoy `$.guardar` queda en la PC y la IA no lo ve).
3. (Opcional, mejor) una sección Pizarra de Iridium para todos los proyectos, como Diseño, con el formato `docs/pizarra/<nombre>.json` en el framework y su control.
Formato propuesto: `{ titulo, nodos: [{ id, texto, grupo?, x?, y?, nota? }], flechas: [{ de, a, texto? }], grupos: [{ id, texto }] }`; sin x/y la pizarra los ubica sola. Llegó a las ideas sueltas antes de D-378 y se pasó acá a mano.
El 2026-12-23 quedó hecho el punto 1: cualquier plugin con código se comenta con F8 o con su botón Comentar (D-387). Falta el 2.
El 2026-12-23 quedó la propuesta del punto 2; espera tu respuesta en Q-552 para construirse.

## T-301 — Los comentarios de la Revisión no guardan nombres de proyectos
Estado: hecho · Frente: Revisión de la app · Fecha: 2026-12-21 · Origen: D-082
Visto el 2026-12-21: el `**Elemento:**` de un R-n copia el texto de la pantalla, y en la app de uso diario ese texto trae nombres de otros proyectos del usuario (R-98, R-99, R-216), que quedan en el repo y rompen D-082. Habría que quitarlos al recibir el comentario (cambiar los nombres de la lista de proyectos por «un proyecto») y limpiar los que ya están.
Hecho el 2026-12-22: al recibir un comentario, los nombres de tus otros proyectos pasan a «un proyecto» y la carpeta de proyectos a «…» en lo que se copia de la pantalla; lo que escribes tú queda igual, y las palabras que Iridium ya usa (una sección que se llama como una carpeta) no se tocan (D-381). Los 17 comentarios del repo que los tenían, limpiados.

## T-302 — Que las apps instaladas se actualicen solas
Estado: hecho · Idea: usuario · Fecha: 2026-12-22 · Frente: Abrir
Evaluada el 2026-12-22: mediana, del frente Abrir. Visto en el registro: de las cinco apps instaladas, cuatro se arman solas con cada commit. La otra falla al armarse en la copia aparte y pasa a esperar que su carpeta no tenga archivos a medio cambiar; mientras tanto la tarjeta no dice que falló. Hace falta ver por qué falla en la copia, arreglarlo para todas y mostrar qué espera. Va sola.
Recomendación: aprobar — es una falla real: una app puede quedar vieja sin que Iridium te lo diga.
Hecho el 2026-12-22: la app que fallaba ya se arma en la copia aparte, sin esperar a la IA, cuando su proyecto anota qué necesita (lo pide una novedad del framework, D-386). Si la actualización de una app espera algo, su tarjeta dice qué.

## T-303 — Los plugins fluidos con Iridium ocupada
Estado: hecho · Idea: pedido · Fecha: 2026-12-22 · Frente: Plugins
Evaluada el 2026-12-22: mediana, del frente Plugins. Primero medir cuánto se traba el proceso principal mientras se usa un plugin; después sacar de ahí lo que pese (la lista de proyectos es la sospechosa: tardó 16 y 8 segundos). Va sola.
Recomendación: aprobar — si la causa es la que se sospecha, no sufren solo los plugins sino toda la ventana mientras la IA trabaja. Primero se mide, para no arreglar a ciegas.
El usuario siente «tremendamente lento» un plugin con vista propia (un tablero con zoom y arrastre). Medido aparte, en Edge con la misma placa, va fluido. Sospecha, sin medir dentro de Iridium: los clics, la rueda y cada pedido de `$` pasan por el proceso principal, que el 2026-12-22 con el avance solo trabajando llegó por momentos al 70 % de un núcleo, y en el registro leer la lista de proyectos tardó 16,1 s (10:46) y 8,3 s (10:48). Pedido: medir cuánto se traba el proceso principal mientras se usa un plugin y sacar de ahí el trabajo pesado (leer la lista de proyectos, por ejemplo).
Hecho el 2026-12-31: un plugin con zoom y arrastre ya no va a tirones mientras las IA trabajan. Lo trababa Iridium, que en el mismo lugar por donde pasan la rueda y los clics lanzaba `git`, revisaba los proyectos y releía todos sus documentos cada vez que una IA escribía uno; ahora eso corre aparte (D-454). El peor caso de la rueda pasó de entre 155 y 1.043 ms a entre 25 y 74 ms, y el de un pedido del plugin, de entre 144 y 1.050 ms a entre 7 y 64 ms.

## T-304 — «Predeterminado» dice el modelo que Claude Code usa de verdad
Estado: hecho · Fecha: 2026-12-22 · Origen: R-217 · Tamaño: chico, sola
Visto al resolver R-217: si no eliges modelo, Iridium muestra el que recomienda Claude Code (Opus 5.5), pero la conversación usa el que quedó guardado en los ajustes de Claude Code de la PC (`"model": "opus"`, que hoy es Opus 5.6). El selector y su «Predeterminado (…)» tienen que nombrar ese.
Hecho el 2026-12-22: sin elegir modelo, el selector del chat y Ajustes › IA nombran el que tienes guardado en Claude Code, con su esfuerzo. Y volver a «Predeterminado» en una conversación abierta, o cambiarle solo el esfuerzo, ya no la pasa al recomendado: sigue con el guardado. Se lee al abrir Iridium; un modelo propio de la carpeta de un proyecto se usa, pero el selector no lo nombra.

## T-305 — El contexto máximo de Opus 5.6
Estado: hecho · Idea: usuario · Fecha: 2026-12-22 · Tamaño: chico, sola
Evaluada el 2026-12-22: chica, del Núcleo. Iridium muestra el número que le da Claude Code. Preguntado hoy con la versión nueva (2.1.355), Opus 5.6 responde 1 millón, no 400 mil; falta ver de dónde salió el 400 mil en la app (una conversación abierta antes de actualizar, o un límite para resumir antes). Va sola.
Recomendación: aprobar — el número tiene que ser cierto, porque con él decides cuándo abrir un chat nuevo. Es chica, y quizás ya quedó bien con la actualización de hoy.
Hecho el 2026-12-22: lo encontró el usuario: Claude Code ahora resume solo a los 400 mil tokens aunque el modelo tenga más, y ese es el máximo que informa. El detalle del contexto lo explica (T-309).

## T-306 — El avance solo no pisa a la IA que retoma
Estado: hecho · Frente: Frentes · Fecha: 2026-12-22 · Origen: T-304
El 2026-12-22 a las 11:21 el aviso dijo que T-304 «falló»: no llegó a empezar. La otra conversación del proyecto esperaba unas pruebas de fondo; al terminar, por unos 2 segundos figuró libre y el avance tomó el proyecto.
Hecho el 2026-12-22: mientras la IA está por retomar, el proyecto sigue ocupado; el avance vuelve a mirar la carpeta justo antes de empezar, y si no pudo abrir la conversación, el paso no queda como tomado ni como fallado.

## T-307 — La recomendación de la IA en cada idea
Estado: hecho · Frente: Ideas · Fecha: 2026-12-22 · Origen: pedido del usuario en el chat (2026-12-22)
Que Ideas muestre, en las ya evaluadas, si la IA recomienda aprobar o rechazar y por qué.
Hecho el 2026-12-22: cada idea evaluada dice con una estrella si conviene aprobarla o rechazarla y, al abrirla, por qué. Las de ahora ya la tienen; las que se evalúen desde hoy la traen solas.

## T-308 — Ronda de UX al cerrar la Tienda
Estado: hecho · Fecha: 2026-12-22 · Origen: Tienda pasó a hecho · Tamaño: mediano, sola
Toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y los principios de `06-ui.md`, como dice `referencias/ronda-ux.md`. Desde la ronda 5 (2026-12-19) se cerró la Tienda y entró la sección Enlaces: entran las dos.
Hecho el 2026-12-22: la ronda 6 (`10-operacion.md` › Rondas de UX). Arreglado: en Ideas, los enlaces ya no dejan tus ideas abajo de todo; los filtros de Ideas, en un renglón; las filas de Enlaces no repiten el sitio; y textos cortados en Ajustes, Novedades y Frentes. Quedaron T-311 a T-313.

## T-309 — Resumir la conversación con un botón
Estado: hecho · Fecha: 2026-12-22 · Origen: T-305 · Tamaño: chico
Pedido del usuario en el chat (2026-12-22): Claude Code ahora resume solo a los 400 mil tokens y no había cómo hacerlo antes desde Iridium.
Hecho el 2026-12-22: «Resumir la conversación» en el detalle del contexto y «Resumir» en el aviso de contexto alto. Mientras resume lo dice, y al terminar queda una línea en el chat, también cuando Claude Code lo hace solo; el resumen interno en inglés ya no aparece como un mensaje del usuario. Con Codex no está.

## T-310 — Hablar con Claude y manejar Iridium por voz
Estado: pendiente · Idea: usuario · Fecha: 2026-12-22 · Frente: Android
Evaluada el 2026-12-22: grande, del frente Android, en dos pasos: el conector para la app de Claude (la voz la pone Claude) y, solo si no alcanza, una voz propia en la app de Iridium. Antes hacen falta tu prueba (Q-543) y tu visto bueno para que la PC reciba pedidos de internet, que hoy está descartado (D-255).
Recomendación: aprobar — hablas con la voz de Claude y la IA de cada proyecto hace el trabajo en la PC, sin construir la voz. Se empieza a construir solo si la prueba anda en tu celular.

## T-311 — Guías de Ideas, Enlaces y la Tienda
Estado: hecho · Idea: IA · Fecha: 2026-12-22 · Frente: Demo · Origen: T-308
Evaluada el 2026-12-22: chica, del frente Demo. En Ajustes › Guías hay una por casi cada sección, pero no de Ideas, de Enlaces ni de la Tienda, que son de las que más hacen. Van con la forma de las que ya hay; si la apruebas, va sola.
Recomendación: aprobar — son las secciones más nuevas y con más gestos que no se ven (copiar anota, el tilde, el historial).
Hecho el 2026-12-31: en Ajustes › Guías están las de Ideas (4 globos), la Tienda (2) y Enlaces (4). Cuentan lo que no se ve a simple vista: que copiar un enlace ya lo anota, el tilde, el historial, comentar una idea y citarla. Con la sección vacía, un globo dice qué va a haber.

## T-312 — La nota de una idea, con su formato y sin repetir el título
Estado: hecho · Idea: IA · Fecha: 2026-12-22 · Frente: Ideas · Origen: T-308
Al abrir una idea, la nota muestra los asteriscos de la negrita («**1. Que Claude…**») y, si empieza con el título de la idea, el título sale dos veces seguidas. Que se lea con su formato mientras no se edita, y que el título no se repita. No cambia lo escrito en el archivo.
También el texto de las ideas de la IA (ronda 7, T-316): se ven las comillas invertidas de un archivo («`research/…`»).
Hecho el 2026-12-22: la nota, el texto de la IA, su recomendación y los comentarios se leen con su formato; las marcas aparecen solo en el párrafo donde escribes. Con la idea abierta, el título sale una sola vez, en la nota, donde se edita. Leer no cambia el archivo.

## T-313 — Que los enlaces muestren su nombre y no su dirección
Estado: hecho · Idea: IA · Fecha: 2026-12-22 · Frente: Enlaces · Origen: T-308
Evaluada el 2026-12-22: chica, del frente Enlaces. Los 183 que llegaron del plugin no tienen título, porque Iridium solo lo busca al anotar uno nuevo: la lista son direcciones y hay que abrir cada una para saber qué es. Haría falta pedirle el título a cada sitio, de a pocos y una sola vez, al abrir Enlaces; el que no lo da queda como está. Va sola.
Recomendación: aprobar — es lo que más cuesta al mirar la lista, y no gasta uso de la IA: solo entra una vez a cada sitio que ya guardaste.
Hecho el 2026-12-30: al abrir Enlaces, los que no tienen nombre lo van mostrando solos, de a pocos y sin que la lista se mueva bajo el mouse. El sitio que no lo da queda con su dirección y no se le vuelve a pedir; sin internet, se prueba la próxima vez que entres. Lo que escribiste tú no cambia, y no gasta uso de la IA.

## T-315 — Volver a mirar el uso continuo de la PC
Estado: nueva · Idea: IA · Fecha: 2026-12-22 · Origen: T-276
Hacia marzo de 2027, repasar las tres señales de `research/uso-continuo-de-la-pc.md` › Cuándo volver a mirarlo: si OpenAI abrió Skydive a Codex o a la API, si Claude tiene algo parecido y si hay mediciones independientes. Si alguna se dio, proponer cómo probarlo en el evaluador, que es donde más serviría.
Evaluada el 2026-12-22: chica, del Núcleo; es otra lectura corta, sin tocar la app, y puede ir sola cuando llegue la fecha.
Recomendación: aprobar — cuesta poco y evita enterarse tarde si la IA pasa a usar la PC en vivo.

## T-316 — Ronda de UX por el cierre de Enlaces
Estado: hecho · Fecha: 2026-12-22 · Origen: T-297 · Tamaño: mediano, sola
Hecho el 2026-12-22: la ronda 7 (`10-operacion.md` › Rondas de UX); con la ventana angosta, el menú de un enlace ya no se corta, el buscador de Enlaces se lee entero y los filtros de Skills quedan en un renglón.
Toca al cerrar un frente (`referencias/ronda-ux.md`). La ronda 6, del mismo día, ya miró toda la app con Enlaces casi terminado: esta mira lo nuevo desde entonces (la ficha con Resumir de nuevo y otro enlace en el resumen, y los comentarios en las ideas) y que lo demás no haya cambiado.

## T-317 — Los enlaces por ver en la tarjeta, y renombrar etiquetas
Estado: hecho · Frente: Enlaces · Fecha: 2026-12-22 · Origen: T-297
Lo que quedó sin hacer de la definición de Enlaces (`modulos/enlaces/definicion.md` › Should): «3 enlaces por ver» en la tarjeta de un proyecto, que abre Enlaces filtrada por él, y renombrar una etiqueta o juntar dos en todos los enlaces.
Hecho el 2026-12-23: la tarjeta dice «3 enlaces por ver» y te lleva a ellos; en Enlaces, el lápiz al lado de las etiquetas abre Ordenar las etiquetas, para renombrar o juntar.

## T-318 — Usar un estilo del catálogo en un proyecto
Estado: hecho · Idea: IA · Frente: Biblioteca · Fecha: 2026-12-22 · Origen: PL-I12
En la Biblioteca los estilos y los movimientos ya se ven vivos. Falta lo otro que preveía la UX (`modulos/plantillas/ux-biblioteca.md` › BI-3): tocar uno para verlo grande y, con «Usar en un proyecto», elegir el proyecto y que el pedido quede citado en su conversación, para mandarlo tú.
Evaluada el 2026-12-23: mediano, del frente Biblioteca, y puede ir sola: la pantalla ya está pensada en la UX y dejar un pedido citado en otro proyecto ya se hace en otras secciones. Falta la muestra en grande y elegir el proyecto.
Recomendación: aprobar — hoy, si un estilo te gusta, tienes que acordarte del nombre y pedirlo a mano en el otro proyecto; así pasas de mirarlo a usarlo en dos toques.
Comentario el 2026-12-30: sí, pero no es tan forzoso como obligar a usar un estilo, pueden simplemente mencionarse en el chat uno o varios de ellos y la IA simplemente los tiene ahí a su alcance
Respuesta el 2026-12-30: de acuerdo, cambia lo que se construye: desde la Biblioteca mencionas uno o varios estilos en el chat del proyecto que elijas, y la IA los tiene a mano como referencia, sin obligación de usarlos. Ya no es un pedido de «usa este estilo».
Hecho el 2026-12-31: tocas un estilo o un movimiento de la Biblioteca y lo ves en grande; desde ahí lo mencionas en el chat del proyecto abierto o, desde el inicio, en los que elijas. Van uno o varios, sin enviar, y la IA los recibe como referencia a mano, sin que le pida usarlos (D-463).

## T-319 — F8 sin captura ni texto en apps Tauri
Estado: hecho · Idea: pedido · Fecha: 2026-12-22
El ayudante de la Revisión para Electron permite comentar sin captura y sin el texto del elemento (extension/electron/capacidades.json: «sin-captura», «sin-texto», y «detener» para apagarlo). El de Tauri (iridium_revision.rs, versión 1) no: siempre captura y manda el texto. Una app instalada con contenido privado, que pasó de Electron a Tauri, se quedó por eso sin F8. Hace falta: esas mismas opciones y poder prenderlo y apagarlo desde la app, un capacidades.json en extension/tauri/, y que tampoco quede el texto del elemento ni la captura en la cola que el selector guarda en localStorage cuando Iridium está cerrado. Estaba anotado el 2026-12-16 en el ideas.md viejo de la carpeta Ideas y no pasó al trabajo de Iridium.
Hecho el 2026-12-23: una app Tauri puede pedir que F8 no mande la captura ni el texto, tampoco en lo que espera con Iridium cerrado, y prenderlo o apagarlo desde sus ajustes sin reiniciar (D-400). Llega con la próxima versión.

## T-320 — Chats nuevos y más paridad en el celular
Estado: en curso · Idea: usuario · Frente: Android · Fecha: 2026-12-23
El 2026-12-23 quedaron abrir un chat nuevo (AN-I8), abrir y decidir una idea (AN-I9), las preguntas con maquetas y fotos y el chat con su formato (AN-I10), elegir el modelo, ver el uso y seguir otra conversación (AN-I11), frenar o apagar lo que avanza solo (AN-I12), los frentes con su camino (AN-I15), el chat general (AN-I16) y la lista de lo que falta, en orden, en `modulos/android/paridad.md`; sus pasos están en la ruta de Android. Leer documentos y comentar maquetas quedan en la PC (Q-554, D-433).

## T-321 — Que cada conversación recuerde su modelo
Estado: hecho · Idea: IA · Fecha: 2026-12-23 · Origen: D-391 · Tamaño: mediano, sola
Hoy el modelo elegido se guarda por proyecto: si empiezas una conversación nueva con otro modelo y después sigues la de antes desde el reloj, esa sigue con el modelo de la nueva, en la PC y en el celular. Lo encontró el evaluador de AN-I11.
Evaluada el 2026-12-23: mediano, del Núcleo, y puede ir sola. Hay que guardar el modelo con cada conversación y ponerlo de nuevo al volver a ella, en la PC y en el celular.
Recomendación: aprobar — hoy, al volver a una conversación, puede seguir con un modelo más caro o más flojo del que le habías puesto, sin avisarte.
Hecho el 2026-12-24: cada conversación guarda su modelo y su esfuerzo y vuelven con ella, desde el reloj, con «Volver a la anterior», desde el celular y al abrir Iridium (D-411). De paso, el reloj de la PC vuelve a abrir las conversaciones de Codex. Comprobado en `evidencia/T-321.md`.

## T-322 — Ver en el chat la imagen que nombra la IA
Estado: hecho · Fecha: 2026-12-23 · Origen: R-222 · Tamaño: mediano, sola
Cuando la IA cita una captura o una maqueta del proyecto en la conversación (`docs/research/capturas/s7-formas.jpg`), hoy se lee solo la ruta. Mostrarla ahí mismo: la imagen en chico debajo del renglón, que se agranda al tocarla, y la maqueta con su miniatura, como ya hace la Bandeja con lo que cita una pregunta. También en el Chat del celular. Una que no está, solo su ruta.
Criterios de aceptación:
1. En la PC, si la IA nombra en un renglón una captura del proyecto que existe, se ve en chico debajo de ese renglón; con varias en una lista, cada una debajo del suyo.
2. Tocarla (o Enter con el teclado) la abre en grande; Esc la cierra.
3. Si nombra una maqueta de `docs/diseno/`, se ve dibujada en chico; tocarla la abre viva, con Abrir en Diseño.
4. Una que no está, una de afuera del proyecto o una maqueta que no se puede dibujar: solo su ruta, sin un cuadro roto ni vacío.
5. La misma nombrada dos veces en un mensaje se ve una sola vez.
6. En el celular, lo mismo: en chico debajo del renglón, y tocarla la abre entera sobre el chat, para acercarla con dos dedos.
7. En el celular, Atrás desde la imagen vuelve al chat, en el mismo lugar y con lo escrito.
8. En el celular sin la PC, no queda un cuadro vacío; al volver la PC, aparece sola.
9. *(tu ojo)* El tamaño en chico alcanza para reconocerla sin que la conversación se haga larga.
Hecho el 2026-12-23: la captura o la maqueta que nombra la IA se ve en chico debajo de su renglón y se abre al tocarla, en la PC y en el celular (app 0.25.1, D-402); la que no está o está dañada queda como su ruta. De paso, las miniaturas de Diseño ya no salen a mitad de una animación de entrada. Comprobado por otra IA (`evidencia/T-322.md`); el tamaño lo miras en Q-567.

## T-323 — El teléfono emulado para tus otras apps
Estado: hecho · Idea: IA · Fecha: 2026-12-23 · Frente: Agentes
Hecho el 2027-01-02: la IA de cualquier proyecto prueba su app de Android en el teléfono emulado de esta PC, sin ventanas ni sonido, y te quedan menos pruebas en tu celular. Es uno solo para todos: si lo usa otro proyecto, espera (D-495). En una PC que no lo tiene, te pregunta antes de bajarlo. Comprobado por otra IA (`evidencia/T-323.md`).
Las apps de Android de otros proyectos también se prueban solo en el celular del usuario. Pasar `tools/telefono.ts` a una receta de la biblioteca, para que su evaluador use el mismo teléfono emulado de esta PC, y sumarlo a la guía del evaluador, que hoy da el celular por inalcanzable. Lleva su novedad del framework, solo para los proyectos que arman un APK.
Evaluada el 2026-12-23: mediano, del Núcleo (el framework y la biblioteca), y puede ir sola. El teléfono ya está armado y probado con Iridium; falta que sirva para cualquier APK.
Recomendación: aprobar — en Iridium encontró en su primer uso un error que cinco revisiones en el navegador no vieron, y a ti te quedan menos pruebas a mano.

## T-324 — El celular tarda en mostrar el modelo elegido
Estado: hecho · Frente: Android · Fecha: 2026-12-23 · Origen: Q-557
Lo vio el evaluador en el Android emulado. Al elegir otro modelo, la hoja se cierra y la línea del chat sigue diciendo el de antes unos 3 segundos: tiene que decir el nuevo enseguida, y volver al de antes si la PC no lo acepta. Y «Tu PC no responde» apareció un momento con la PC abierta, al volver de la cámara y recién reabierta Iridium: ver si es la lentitud del emulador o un aviso que sale antes de tiempo. Las dos, en `evidencia/Q-557.md` y `evidencia/Q-556.md`.
Hecho el 2026-12-23: el modelo elegido se ve al momento y vuelve al de antes si la PC no lo acepta; el aviso ya no sale por un pedido viejo ni por volver de otra app (AN-I14, app 0.21.2).

## T-325 — El tamaño del contexto cambia con el mismo modelo
Estado: hecho · Fecha: 2026-12-23 · Origen: Q-558 · Tamaño: chico, sola
Con Haiku 5.5, la PC muestra el contexto sobre 1M en una conversación del avance solo («37k/1M») y sobre 400k en una del chat («34k/400k»). Ver cuál es el cierto y mostrar siempre ese: de ahí sale cuándo conviene un chat nuevo. Se ve en `evidencia/Q-558.md`.
Hecho el 2026-12-23: el cierto con Haiku 5.5 es 400k, y es el que se muestra siempre; Opus y Sonnet siguen en 1M (D-394).

## T-326 — La prueba de la ventanita de actualización falla
Estado: hecho · Fecha: 2026-12-23 · Origen: D-393 · Tamaño: chico, sola
Desde el 2026-12-23, `tests/t128-ventana-actualizando.test.ts` › «si el instalador termina sin cambiar Iridium.exe» falla cada vez, también sola: la ventanita anota `instalador visto=False` con un instalador falso que dura 3 segundos. El procesador marcaba 100 % en las corridas. Falta medir si es solo la prueba, con la PC cargada, o si la ventanita puede no ver un instalador de verdad. Más tarde ese día falló con todas las pruebas a la vez y pasó con pocas (AN-I14): apunta a la carga.
Hecho el 2026-12-23: la ventanita anda bien y ve los instaladores de verdad, que según los registros tardan entre 20 y 30 s. Eran dos cosas. El instalador falso, de 3 s, terminaba antes de que ella empezara a mirar (tarda entre 1,5 y 2,5 s en arrancar, más con la PC cargada): ahora la prueba lo lanza cuando ya está mirando. Y la ventanita perdía renglones de su registro si alguien lo leía en ese momento: ahora escribe compartiendo el archivo y reintenta. Pasa sola y con todas las pruebas a la vez; las otras que fallan así, en T-327.

## T-327 — Pruebas que fallan solo con todas a la vez
Estado: hecho · Fecha: 2026-12-23 · Origen: T-326 · Tamaño: chico, sola
En tres corridas enteras del 2026-12-23 fallaron entre una y cuatro pruebas ajenas a la ventanita, y no siempre las mismas. Las que crean repositorios de git se pasan de tiempo: `t132-actualizaciones` («un archivo nuevo fuera de donde se arma la app no cuenta», las tres veces), `q290-actualizaciones` («cambios sin commitear») y `d081-github` («publica»). Esos tres archivos corridos aparte pasan. `en-paralelo` falló una vez al borrar su carpeta temporal (`ENOTEMPTY`), y no se corrió aparte. Falta medir qué las frena: cuántas corren a la vez, los muchos procesos de git o su límite de tiempo.
Hecho el 2026-12-23: eran tres cosas. Lo que más frenaba: armar la app busca los nombres de las carpetas de al lado, y en las pruebas eso era la carpeta temporal de Windows, con unas 12.000 entradas, casi todas restos de pruebas; ahora cada corrida usa la suya y la borra (los 8.615 restos viejos se borraron el 2026-12-23, Q-560). Había límites de tiempo y esperas muy cortos para una PC cargada. Y un error de Iridium: un pedido de número fallaba si otro soltaba el candado en ese instante; ahora espera. Correr menos archivos a la vez no ayudaba y tardaba más. Las dos últimas corridas enteras, sin fallas (2726 pruebas).

## T-328 — Una consola a la vista al probar la app del celular
Estado: hecho · Fecha: 2026-12-23 · Tamaño: chico, sola
Lo contó el usuario: al correr las pruebas de Android aparecía una consola en la pantalla y lo interrumpía.
Hecho el 2026-12-23: el teléfono emulado se prendía de una forma que en Windows le hacía abrir una consola propia; ahora usa una escondida. Con un vigía de ventanas prendido, encender el teléfono y sus 6 pruebas no mostraron ninguna consola; el modo viejo, repetido un instante, sí. La receta de las pruebas sin ventanas lo dice para los demás proyectos.

## T-329 — Escape no cierra Ajustes tras borrar una mascota
Estado: hecho · Fecha: 2026-12-23 · Origen: TP-I3 · Tamaño: chico, sola
Al borrar una mascota propia en Ajustes, Escape deja de cerrar el cuadro. Lo marca `tests/e2e/ms2-mascota-propia.spec.ts` (línea 168), que ya fallaba antes de TP-I3, también corrida sola: probablemente se pierde el foco con el botón que desaparece.
Hecho el 2026-12-23: Escape cierra Ajustes aunque el foco haya quedado fuera de la ventana, en cualquiera de sus secciones, no solo al borrar una mascota.

## T-330 — Usar el conector de Blender desde un proyecto
Estado: pendiente · Idea: pedido · Frente: Paridad · Fecha: 2026-12-23
Un juego necesita modelos 3D. El usuario instaló Blender y su conector en la app de escritorio de Claude, pero las conversaciones de Iridium no lo ven. Haría falta que Iridium permita prender para un proyecto un conector ya instalado en la app de Claude. No es urgente: mientras tanto se usa un Blender portable sin ventana.
Evaluada el 2026-12-23: mediano, del frente Paridad (Ajustes › Capacidades), y puede ir sola, salvo la prueba final con tu Blender. Iridium ya muestra y apaga los conectores de Claude Code, pero no lee los de la app de escritorio, que los guarda aparte. Lo primero es encontrar dónde los guarda en esta PC: no estaban en los dos lugares de costumbre. Tendría que venir apagado y prenderse por proyecto, porque un conector así puede ejecutar cosas en la PC.
Recomendación: aprobar — lo que ya instalaste en la app de Claude serviría también en Iridium, con Blender y con cualquier otro. No corre apuro: el juego ya puede hacer sus modelos de otra forma.

## T-331 — Registrar la app de Android
Estado: pendiente · Frente: Android · Fecha: 2026-12-23 · Origen: T-9
Cuando la verificación de Android llegue a Argentina («en 2027», sin fecha por país), la app instalada por fuera de Google Play necesita estar registrada para instalarse y ponerse al día como hoy. Es gratis y sin documento, con la cuenta de Google del usuario, así que ese paso es suyo. El detalle, en `modulos/android/investigacion.md` › La verificación de Android.

## T-332 — El aviso «La respuesta cambió fuera de Iridium» se va solo
Estado: hecho · Fecha: 2026-12-23 · Origen: T-322 · Tamaño: chico, sola
Si al enviar una respuesta en la Bandeja otro la escribió antes, el aviso con «Dejar la de afuera» y «Reemplazar con la mía» desaparece solo en menos de 4 segundos: Iridium se entera del archivo, la pregunta pasa a «Respondidas, sin procesar» y su tarjeta se arma de nuevo sin el aviso. Tiene que quedar hasta que elijas, con lo que habías escrito. Se ve siempre esperando 4 segundos en `tests/e2e/i3-pendientes.spec.ts` (la prueba «si la respuesta cambió afuera», que por eso falla a veces). Pasaba también antes de T-322.
Hecho el 2026-12-23: el aviso espera hasta que elijas, con lo que habías escrito, y la pregunta no se mueve de su lugar; sigue ahí al ir a otra sección o proyecto y volver, y también al responder desde Frentes. Enviar de nuevo no pisa la de afuera, y Reemplazar respeta «Aprobar provisionalmente».

## T-333 — Avisar también si la respuesta de afuera llega antes de Enviar
Estado: hecho · Fecha: 2026-12-23 · Origen: T-332 · Tamaño: chico, sola
Si otro responde la pregunta mientras escribes y pasan unos segundos, Iridium ya leyó el archivo cuando tocas Enviar: la pregunta pasa a «Corrigiendo, sin enviar» y tu respuesta reemplaza la otra sin preguntarte. Lo confirmó el evaluador de T-332 en la app. Tendría que salir el mismo aviso de T-332 en cuanto llega la de afuera, sin confundirla con la que acabas de enviar.
Hecho el 2026-12-23: junto con T-332. El aviso sale solo al llegar la otra respuesta, si tenías algo escrito, en la Bandeja y en Frentes; Enviar ya no la pisa sin preguntar.

## T-334 — El aviso no dice qué contestó el de afuera
Estado: hecho · Fecha: 2026-12-23 · Origen: T-332 · Tamaño: chico, sola
Si el archivo de la respuesta de afuera tiene un título que no coincide con la pregunta, el aviso «La respuesta cambió fuera de Iridium» sale sin mostrar qué dice, y «Dejar la de afuera» borra lo que habías escrito y deja la pregunta sin responder. Lo encontró el evaluador de T-332. Tendría que mostrar el texto del archivo tal cual, y no soltar lo escrito si la de afuera no cuenta como respuesta.
Hecho el 2026-12-24: el aviso dice por qué el archivo no cuenta como respuesta y lo muestra tal cual; «Dejar el archivo y seguir con lo mío» lo deja como está y conserva lo que habías escrito. Avisa también si lo tuyo venía a medias de antes de reabrir Iridium y el archivo llega después; si llega con Iridium cerrado, queda para T-335.

## T-335 — Avisar también al abrir Iridium si hay otra respuesta
Estado: hecho · Fecha: 2026-12-24 · Origen: T-334 · Tamaño: chico, sola
Si lo tuyo quedó a medias y el archivo de afuera, que no cuenta como respuesta, se escribió con Iridium cerrada, o cerraste Iridium con el aviso a la vista sin elegir, al abrir no hay aviso y Enviar pisa el archivo sin preguntar. Lo encontró el evaluador de T-334. Habría que guardar con lo que está a medias cómo estaba el archivo al escribirlo (y que «Dejar el archivo y seguir con lo mío» lo ponga al día, para no volver a preguntar). De paso: si el archivo se borra con el aviso a la vista, el aviso sigue mostrando el texto viejo.
Hecho el 2026-12-24: al abrir Iridium, si el archivo de la respuesta no es el que se veía cuando dejaste la tuya a medias, sale el aviso con las dos, también si la otra sí responde la pregunta. Cerrar sin elegir no lo pierde y, una vez que eliges, no vuelve a preguntar por ese archivo. Si el archivo se borra con el aviso a la vista, lo dice. Quedan T-336 y T-337.

## T-336 — Guardar la corrección sin enviar al cerrar
Estado: hecho · Fecha: 2026-12-24 · Origen: T-335 · Tamaño: chico, sola
Lo escrito al corregir una respuesta ya enviada no se guarda a medias: si cierras Iridium antes de Enviar, se pierde, y con ella el aviso de que otra persona cambió la respuesta. Lo encontró el evaluador de T-335. Habría que guardarla como lo demás y, al abrir, mostrarla como «Corrigiendo, sin enviar».

Criterios de aceptación:
1. Con una respuesta enviada y sin procesar, tocar Corregir, cambiarla y cerrar Iridium sin Enviar: al abrir, la pregunta dice «Corrigiendo, sin enviar» y el formulario trae lo corregido; el archivo de la respuesta sigue como estaba.
2. Enviar esa corrección, después de abrir, cambia el archivo; al cerrar y abrir otra vez queda «Respondida, sin procesar» con lo corregido.
3. Cancelar una corrección, antes o después de reabrir, vuelve a mostrar la respuesta enviada, y al cerrar y abrir otra vez no reaparece.
4. Si alguien cambia el archivo de la respuesta mientras hay una corrección sin enviar, con Iridium abierta o cerrada, sale el aviso con las dos; cerrar sin elegir no pierde ni el aviso ni la corrección.
5. Tocar Corregir sin cambiar nada y cerrar no deja nada: al abrir está respondida, como antes.
6. Lo que quedó a medias en una pregunta sin responder sigue andando igual: «A medias» al abrir.

Hecho el 2026-12-24: la corrección se guarda sola al escribirla y al abrir Iridium vuelve como «Corrigiendo, sin enviar», también si dejaste todo vacío. Si alguien cambió la respuesta mientras tanto, sale el aviso con las dos. Cancelar la borra. Comprobado en `evidencia/T-336.md`; el último arreglo (la corrección vacía cuando otro cambia el archivo), solo con una prueba automática.

## T-337 — Mostrar el archivo que no cuenta como respuesta
Estado: hecho · Fecha: 2026-12-24 · Origen: T-335 · Tamaño: chico, sola
Si no habías escrito nada y el archivo de la respuesta no cuenta (otro título, vacío), la pregunta se ve sin responder, sin decir que hay un archivo, y Enviar lo pisa sin preguntar. Pasa también si ya habías enviado la tuya y alguien la cambia después. De paso, una pregunta plegada con el aviso «La respuesta cambió fuera de Iridium» no da ninguna señal hasta desplegarla. Lo encontró el evaluador de T-335.

Criterios de aceptación:
1. Con una pregunta sin responder y sin nada escrito, si su archivo de respuesta tiene otro título o está vacío, la pregunta lo dice, con el motivo y el texto del archivo tal cual; al abrir Iridium y también si el archivo aparece con ella abierta.
2. Escribir la respuesta y tocar Enviar no pisa ese archivo: el aviso sigue y dice que para guardar la tuya hay que tocar «Reemplazar con la mía», que la guarda y deja la pregunta «Respondida, sin procesar».
3. Lo mismo si ya habías enviado la tuya y alguien la cambia después por algo que no cuenta.
4. Si ese archivo se borra o pasa a ser una respuesta válida sin que hayas escrito nada, el aviso se va solo y la pregunta queda sin responder o respondida. Si habías escrito algo y pasa a ser válida, sale el aviso con las dos.
5. Cerrar sin elegir, con algo escrito o sin nada, no pierde el aviso ni lo escrito al volver a abrir.
6. Una pregunta plegada con cualquiera de los dos avisos lo dice en su encabezado, sin desplegarla; al desplegarla se ve el aviso.
7. Una pregunta sin archivo, o con una respuesta que cuenta, no muestra nada de esto.

Hecho el 2026-12-24: sin nada escrito, la pregunta muestra el archivo que no cuenta y por qué; Enviar no lo pisa y «Reemplazar con la mía» guarda la tuya. Se va solo si el archivo se borra o pasa a responderla, y plegada la pregunta también lo dice. De paso, lo que escribes después de «Aprobar provisionalmente» es lo que se guarda al reemplazar. Comprobado en `evidencia/T-337.md`. El celular queda en T-338.

## T-338 — El celular también avisa del archivo que no cuenta
Estado: hecho · Idea: IA · Frente: Android · Fecha: 2026-12-24 · Origen: T-337
Evaluada el 2026-12-25: chico, del frente Android, y puede ir sola. Leído en el código: el celular manda la respuesta como si hubiera visto el archivo, así que la PC lo reemplaza sin preguntar. La PC ya sabe por qué no cuenta; falta pasárselo al celular, mostrarlo ahí y pedir «Reemplazar con la mía». Se comprueba en el Android emulado.
Recomendación: aprobar — hoy, al contestar desde el celular, puedes borrar sin enterarte algo que ya estaba escrito, y en la PC eso ya está cuidado.
Si una pregunta sin responder tiene un archivo de respuesta que no cuenta (otro título, vacío), la PC lo muestra desde T-337, pero el celular la enseña sin decir nada y, por lo que se lee en el código, contestarla desde ahí reemplaza ese archivo sin preguntar. Falta comprobarlo en el celular emulado y mostrar el mismo aviso.

Hecho el 2027-01-01: la pregunta en el celular muestra el archivo que no cuenta, por qué y lo que dice; Enviar no lo pisa y «Reemplazar con la mía» guarda la tuya. Si el archivo se borra o pasa a contar, el aviso se va solo y lo escrito queda. Si aparece mientras tu respuesta espera a la PC, tampoco se pisa: al tocarla en la Bandeja vuelve lo que escribiste, con sus fotos. La PC frena también a una app de antes, y el celular dice por qué. App 0.28.0. Comprobado en `evidencia/T-338.md`; lo que se vio de paso, en T-466.

## T-339 — El coordinador de los frentes de un proyecto
Estado: en curso · Frente: En paralelo · Fecha: 2026-12-24 · Origen: el chat del 2026-12-24
El chat del proyecto mira qué frentes tienen trabajo, arma sus encargos y los reparte para que no se pisen: a la vez, o por turnos si necesitan algo único, como un motor de juego. Incluye abrir un frente con solo un nombre y qué se busca. La solución, con el nombre de Director: `modulos/paralelo/director.md` (D-407).

## T-340 — Las copias cuidan lo que git no guarda
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-24 · Origen: T-154
Una copia en paralelo nace sin los archivos que git ignora (modelos, sonidos, niveles). Y lo que una IA fabrica ahí en una carpeta ignorada no se junta: por lo que se lee en `src/main/infra/copias.ts`, al cerrar la copia se borra sin avisar, porque `git status` no lo nombra. Primero, reproducirlo con una prueba y que cerrar una copia nunca borre algo ignorado que se hizo ahí sin decirlo (sin frenar por lo que se vuelve a generar, como `node_modules`). Después, proponer cómo los comparten las copias: una carpeta común o Git LFS, con lo que ocupa cada una. Base: `research/juegos-y-coordinador.md` › Lo que un juego le pide a las copias.
Reproducido el 2026-12-24 en un repositorio de prueba: un modelo ignorado, hecho en la copia, no figura en `git status`. La salida elegida es una papelera (`modulos/paralelo/director.md` › 5. Los archivos que git no guarda).
Hecho el 2026-12-24: al cerrar o descartar una copia, lo que git ignora va un mes a una papelera; se ve en Git, con Abrir (D-409). Traer y entregar archivos entre la copia y el proyecto llega con los encargos (T-339).

## T-341 — Codex se recupera solo y no se cambia por Claude
Estado: hecho · Frente: OpenAI · Fecha: 2026-12-24 · Origen: el chat del 2026-12-24, R-223, R-224
En otra PC se perdió la conexión con Codex y todo siguió con Claude. Leyendo el código aparecieron dos causas posibles: si Codex no terminaba de arrancar, Iridium se quedaba con esa conexión fallida hasta reabrirse; y si no contestaba una vez, sus modelos desaparecían sin decirlo y lo nuevo iba con Claude. El registro de esa PC no está acá: no se sabe cuál de las dos pasó.

Criterios de aceptación:
1. Con Codex preferido y sin contestar, el selector del chat sigue mostrando el modelo de Codex, no uno de Claude.
2. Ajustes › IA dice que Codex no contesta, con Reintentar, y «Con qué empieza» sigue en Codex.
3. Cuando Codex vuelve, con Reintentar o solo, la cuenta aparece con su sesión sin reabrir Iridium, y un mensaje nuevo va con Codex.
4. Si Claude pierde la sesión y Codex tiene la suya, el aviso ofrece «Seguir con Codex»: abre una conversación nueva con lo último que se escribió. Los botones entran en el cuadro.
5. El aviso de sesión no se acumula: queda uno solo y se va al mandar otro mensaje.
6. Con el contexto alto, el aviso es una frase corta, sin un «;» suelto.

Hecho el 2026-12-24: si Codex no contesta, Iridium lo dice, deja lo elegido y vuelve a probar solo o con Reintentar. Si Claude pierde la sesión, ofrece «Seguir con Codex». Los avisos de sesión no se acumulan y el del contexto es una frase. Comprobado en `evidencia/T-341.md`. Qué pasó en la otra PC se confirma con su registro (Q-570).

## T-342 — Lo que todavía depende de Claude
Estado: pendiente · Idea: IA · Frente: OpenAI · Fecha: 2026-12-24 · Origen: T-341
Evaluada el 2026-12-25: mediano, del frente OpenAI, y puede ir sola si se acota a dos cosas: «Seguir con Codex» cuando se agota el uso de Claude, y ese mismo botón en el celular, también si falta la sesión. En la PC el botón ya existe para la sesión perdida. Los estilos, los comandos con «/» y abrir el período con Codex quedan afuera: los dos primeros son de Claude Code, y del período falta saber si a Codex le sirve.
Recomendación: aprobar — quedarte sin uso de Claude es el caso más común, y hoy el aviso solo te dice que esperes aunque tengas Codex listo. El cambio lo haces tú con el botón, nunca Iridium solo.
Trabajando solo con Codex faltan cosas que hoy da Claude: seguir con Codex cuando se agota el uso de Claude (hoy el botón sale solo si falta la sesión), abrir el período a una hora, los estilos de respuesta y los comandos con «/». En el celular, el aviso de sesión no ofrece seguir con Codex. Falta ver cuáles tienen sentido con Codex y en qué orden.

## T-343 — La tarjeta sin hitos ni frentes
Estado: hecho · Frente: Tipos de proyecto · Fecha: 2026-12-24 · Origen: Q-572, Q-565
En todos los tipos de proyecto, la tarjeta lleva solo nombre, descripción, estado y tipo: se van el hito, el frente con su paso y «3 por hacer», en la PC y en la fila del celular. Las señales (preguntas, IA trabajando, avisos) quedan. En el mismo cambio, las maquetas de la grilla y lo que el framework dice que va a la tarjeta.
Hecho el 2026-12-24: la tarjeta y la fila del celular dicen el estado y el tipo («en desarrollo · app»), sin hito, frente ni «por hacer», tampoco al pasar el mouse. Comprobado en `evidencia/TP-I4.md`.

## T-344 — Un frente puede esperar a otro frente
Estado: pendiente · Idea: pedido · Frente: Frentes · Fecha: 2026-12-24
Evaluada el 2026-12-25: mediano, del frente Frentes, y puede ir sola. Ya está una parte: el control avisa si un `depende` espera un trabajo cerrado y la revisión vuelve a mirar los frentes quietos, pero lo suelta una IA, no Iridium. Falta mostrar «Espera a…» y «Lo esperan…» con enlace, soltarlo solo al cerrarse lo que faltaba y que la guía de los juegos admita frentes acotados que terminan (hoy D-403 los pide como áreas). El estado nuevo no hace falta: con «Espera a…» a la vista alcanza.
Recomendación: aprobar — con muchos frentes verías cuál destraba a los demás, y ninguno quedaría quieto después de que terminó lo que esperaba. Al aprobarla confirmas también que en un juego quieres poder tener frentes que terminan.
Un juego se partió en frentes chicos, como tareas asignadas (las armas, el cuerpo del jugador, las animaciones de las manos). Las animaciones no pueden empezar hasta que estén el arma y el cuerpo. Hoy se escribe con `depende` y el T-n del otro frente, y funciona a medias:
1) Frentes dice solo «depende de otra cosa». Tendría que decir «Espera a Armas y a Cuerpo del jugador», con enlace, y en cada uno de esos «Lo esperan: Manos». Con quince frentes, así se ve cuál conviene empujar.
2) Cuando se cierra lo que faltaba, el frente sigue quieto hasta que una IA le saca el `depende` a mano. Iridium ya sabe qué T-n nombra: podría soltarlo solo, y que el avance solo lo tome.
3) No hay un estado para «empezado y frenado porque espera a otro frente»: `en pausa` es solo si lo pide el usuario y `pendiente` quiere decir que no empezó.
4) La guía de los juegos dice que un frente es un área que no se termina y que las dependencias son la excepción. El usuario los quiere al revés: acotados, que terminen y que se esperen cuando haga falta. Convendría que la guía admita las dos formas.

## T-345 — Frentes que comparten un programa, de a uno
Estado: descartado · Idea: pedido · Frente: En paralelo · Fecha: 2026-12-24
Evaluada el 2026-12-25: no hace falta construirla: es del frente En paralelo y ya la cubre T-339 (el coordinador de los frentes). Cada encargo dice si usa el motor, Iridium da ese turno de a uno, y los que no lo usan siguen a la vez. Está construido y lo probaste en tu juego, todo bien (Q-579).
Recomendación: rechazar — la absorbe T-339, que ya hace esto con los turnos. Una marca aparte en cada frente sería una segunda forma de decir lo mismo.
`**Toca:**` compara archivos para saber qué frentes pueden ir a la vez. En un juego, dos frentes pueden no compartir ningún archivo y aun así no poder trabajar juntos, porque los dos abren el mismo motor, que ocupa la placa y no admite dos a la vez. Haría falta declarar en el frente (o en el paso) un recurso que se usa de a uno, por ejemplo `**Usa:** motor`, y que En paralelo y el avance solo lo respeten: un frente con el motor y otro de textos o maquetas sí pueden ir juntos.
Rechazada el 2026-12-26 por el usuario.

## T-346 — F8 para juegos y programas sin página web
Estado: pendiente · Idea: pedido · Frente: Revisión de la app · Fecha: 2026-12-24
Evaluada el 2026-12-25: mediano, del frente Revisión de la app, y puede ir sola. Hoy Iridium solo acepta comentarios que se presentan como su extensión del navegador, y no hay un campo para datos del programa. Haría falta una identificación propia para programas, que ninguna página web pueda imitar, ese campo, el pedido documentado y con pruebas que avisen si cambia, y la receta en la Biblioteca. La prueba con un juego de verdad queda para ti.
Recomendación: aprobar — comentar con F8 dentro de un juego seguiría andando cuando Iridium cambie, y cada comentario diría en qué lugar y momento pasó. El próximo juego no tendría que armarlo de cero.
La Revisión con F8 tiene ayudante para Electron, Tauri y páginas. Un juego hecho en Unreal no tiene ninguno y hubo que armarlo a mano, mandando el comentario al receptor local como lo hace el ayudante de Tauri. Haría falta: 1) documentar ese pedido (campos, tamaños, respuesta) como algo estable para programas nativos, porque hoy solo se entiende leyendo el código y un cambio lo rompería sin aviso; 2) una forma propia de identificarse, en lugar de usar el origen de la extensión del navegador; 3) un campo para datos del programa (lugar en el mapa, hora del juego, archivo para repetir la escena), que hoy van metidos en «Elemento». Después puede ser una receta de la biblioteca para juegos.

## T-347 — Las capturas del juego en Diseño
Estado: hecho · Frente: Diseño · Fecha: 2026-12-24 · Origen: R-226
En un juego la pantalla se hacía dos veces: en HTML y en el motor. El HTML queda para decidir y, al aprobar la pantalla en el motor, manda su captura. Criterios de aceptación:
1. En un juego, una pantalla con fecha en «En la app» y su captura en `app-hoy/` se ve en el lienzo con la captura y dice «En el juego» con la fecha.
2. Agrandada, muestra la captura; «Maqueta» lleva a la maqueta viva y «En el juego» vuelve a la captura.
3. Con captura pero sin fecha, el lienzo sigue con la maqueta y dice «Captura sin aprobar»; agrandada, se pueden ver las dos.
4. Una pantalla que solo tiene captura se ve en el lienzo y agrandada, sin «Tres opciones».
5. F8 sobre la captura agrandada deja un comentario en el proyecto que nombra la captura.
6. Una pregunta que cita la captura la muestra en la Bandeja.
7. Al reemplazar la captura, la miniatura cambia sola y lleva el punto.
8. En una app con los mismos archivos nada cambia: se ven las maquetas y dicen «En la app» o «Propuesta».
Hecho el 2026-12-24: en un juego, Diseño muestra la captura de la pantalla aprobada, con su fecha y la maqueta a un clic, y el framework pide el HTML solo para decidir. Comprobado en `evidencia/T-347.md`. Llega con la próxima versión, 1.18.0.

## T-348 — El programa de un encargo se ve en la pestaña y en la tarjeta
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-25 · Origen: tu mensaje en el chat
Al actualizar, Iridium decía que un proyecto estaba trabajando y no se veía en ningún lado. Era cierto: un frente había lanzado un programa largo (el juego sacando fotos) y su IA esperaba a que terminara, sin escribir. La pregunta de cierre lo contaba; la pestaña y la tarjeta solo miraban a las IA.
Hecho el 2026-12-25: mientras corre, la pestaña dice «Trabajando» y la tarjeta «Avanzando sola» con el título del encargo. «Esperar» y Actualizar solo también lo esperan, y la pregunta dice que sigue solo al volver a abrir. Llega con la próxima versión.

## T-349 — hacer que claude tenga su propio mouse
Estado: pendiente · Idea: usuario · Frente: Paridad · Fecha: 2026-12-25
Evaluada el 2026-12-26: mediano, del frente Paridad (Usar la PC); la primera parte, una prueba, puede ir sola. Windows tiene un solo mouse, y la herramienta con que Claude usa la PC mueve el tuyo: hoy Iridium solo evita que dos IA lo usen a la vez (T-166). Hay dos caminos por probar: tocar los botones de una app sin mover el mouse, que no va a servir en todas (un juego, por ejemplo), o darle a Claude un escritorio aparte, que pesa más y no ve tus ventanas abiertas. Según lo que dé la prueba, eliges cuál se construye.
Recomendación: aprobar — podrías seguir usando la PC mientras Claude prueba algo en ella. Se empieza por la prueba, que dice en qué apps anda, antes de construir nada.
Comentario el 2026-12-26: que cualquier IA usada aqui, no solo clude
Respuesta el 2026-12-26: de acuerdo, vale para cualquier IA que uses en Iridium, Claude o Codex. La prueba del principio mira las dos.

## T-350 — Los comandos del chat, plegados en el celular
Estado: hecho · Idea: usuario · Frente: Android · Fecha: 2026-12-25
Evaluada el 2026-12-26: chico, del frente Android, y puede ir sola. Leído en el código: el celular muestra cada comando en su renglón y nunca los junta; en la PC, al terminar la respuesta quedan plegados en «Proceso». Falta hacer lo mismo en el celular: a la vista mientras trabaja, y al terminar, en una línea que se abre al tocarla. Se comprueba en el Android emulado.
Recomendación: aprobar — en una pantalla chica molesta más que en la PC: hoy hay que pasar por todos los comandos para llegar a la respuesta.
Hecho el 2027-01-01: en el chat del celular los comandos se ven mientras la IA trabaja y, al terminar, quedan en una línea, «Proceso», que se abre y se cierra al tocarla. Si estabas leyendo más arriba, la pantalla no salta; una conversación vieja llega plegada; y si la IA falló o la frenaste sin respuesta, quedan a la vista. App 0.29.0; para ver enteros los trabajos largos hace falta también la próxima versión de Iridium en la PC. Informe: `evidencia/T-350.md`.

## T-351 — Ver en el celular todo lo que trabaja
Estado: hecho · Frente: Android · Fecha: 2026-12-25 · Origen: tu mensaje en el chat
En el celular faltaban señales de que la IA trabaja: el chat no decía que había frentes avanzando ni que la IA esperaba algo que dejó corriendo, los programas largos de un encargo no llegaban, y la app no se enteraba de que algo que avanza solo había empezado o terminado.
Hecho el 2026-12-25: el chat, un proyecto y la lista dicen todo lo que trabaja y lo que se espera, y se ponen al día solos (app 0.26.0, con la próxima versión de Iridium). Comprobado en `evidencia/AN-I18.md`; probado en Q-581, todo bien.

## T-352 — Una pregunta muestra lo que te pide mirar
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-25 · Origen: R-228
Q-547 te pidió mirar los estilos y los movimientos sin mostrarlos, y pensaste que hablaba de otra cosa. La tarjeta muestra las maquetas de Diseño que cita una pregunta, pero no una captura cualquiera del proyecto, como las del evaluador. Que las muestre en la Bandeja y en el celular; y que el framework pida citar lo que hay que mirar en toda prueba de algo que se ve, con su aviso en el control.
Hecho el 2026-12-26: la tarjeta muestra hasta seis imágenes citadas por su ruta, en la PC y en el celular (app 0.27.0), y un clic las abre en grande. El framework dice cómo citar cada cosa que se mira, y el control marca la imagen que no está y la prueba que no muestra ninguna de sus capturas (D-424).

## T-353 — No se ve qué encargos trabajan o esperan
Estado: hecho · Frente: En paralelo · Idea: pedido · Fecha: 2026-12-25
Reclamo del usuario: Iridium no le muestra en ningún lado que haya algo trabajando o esperando, y tuvo que preguntárselo a la IA en el chat.

Qué pasó (25/12/2026, 17:29): en un proyecto que trabaja por encargos había dos abiertos. Uno estaba trabajando, con el motor y la carpeta tomados y una prueba en marcha; el otro esperaba el motor. La herramienta frentes_ver del conector sí los devolvía bien, con su estado y qué esperaba cada uno. No se revisó la pantalla de Iridium: que no se ve es lo que cuenta el usuario, y falta averiguar si es una falla o si está en un lugar que no se encuentra.

Qué tendría que cambiar: que al abrir el proyecto se vea, sin preguntar, qué encargos hay abiertos, de qué frente es cada uno, si trabaja o espera, qué espera y quién lo tiene, y desde cuándo. También convendría una señal en la lista de proyectos cuando hay algo trabajando.

Hecho el 2026-12-25: era una falla. La IA del frente esperaba un programa, y Frentes solo contaba las IA que escriben; la cola no se mostraba en ningún lado. Ahora Frentes abre en «Ahora», con quién trabaja, qué espera cada uno y desde cuándo, y la tarjeta de Inicio también lo dice (PA-I22, Q-583).

## T-354 — El chat del proyecto con una pestaña por frente
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-25 · Origen: R-229
Reemplaza el selector de arriba de la conversación, y lo que PA-18 decía de él. El chat del proyecto va fijo; después, una pestaña por frente que trabaja o tiene algo sin leer, con su nombre, si trabaja o espera algo de fondo, y un ícono si falta leerlo. Van primero los que trabajan o acaban de terminar. Las leídas se quedan hasta que las cierras.

Hecho el 2026-12-25: las pestañas reemplazan al selector, y las que no entran bajan a otro renglón, como elegiste en Q-584. Un frente que termina y cierra su copia deja su pestaña para leerla (PA-I25, D-420, Q-585).

## T-355 — Pedir el motor por corrida, sin perder el lugar
Estado: hecho · Idea: pedido · Frente: En paralelo · Fecha: 2026-12-25
Evaluada el 2026-12-26: mediano, del frente En paralelo, y puede ir sola si se acota a dos cosas: pedir la carpeta y el motor para una sola orden, que se sueltan al terminar, y que un encargo devuelto conserve su lugar. Leído en el código: una orden ya puede pedir solo el motor, pero no junto con la carpeta, y al devolver un encargo su pedido se borra. La tercera, devolverlo solo si lo que cambió toca lo suyo, queda afuera: aflojaría la prueba de todo junto que pide D-415, y dos cambios en archivos distintos también pueden romperse entre sí.
Recomendación: aprobar — tus frentes pasaron más de la mitad del tiempo esperando, y estas dos cosas atacan esa espera sin dejar de probar lo que entra al juego.
En un juego con cuatro encargos en un día, los encargos pasaron más de la mitad del tiempo esperando turno (14 h 33 de 25 h 51 sumadas). Dos cosas lo alargan. Primero, la carpeta y el motor se toman para todo el encargo y no para una corrida: uno que necesitaba el motor 3 minutos esperó casi 3 horas. Segundo, cuando Iridium devuelve la carpeta para que el encargo rehaga algo porque el proyecto cambió, pierde el lugar y vuelve al final de la cola: pasó 12 veces, y casi siempre volvió a pedirla en pocos segundos. Qué serviría: poder pedir la carpeta y el motor para una sola orden de `correr`, que se suelten solos al terminar; que un encargo devuelto conserve su lugar; y que se lo devuelva solo si lo que cambió en el proyecto toca lo que él va a juntar.
Pasó a la ruta el 2026-12-27: el usuario pidió en el chat organizar los pedidos de este frente para que avance solo.
Hecho el 2026-12-27: un frente puede pedir la carpeta y el motor para una sola corrida, que se sueltan solos al terminar, y al que se le devuelve la carpeta conserva su lugar en la fila. Devolverla solo si toca lo suyo quedó afuera (D-415).

## T-356 — Avisarle al plugin que su sección se ocultó
Estado: hecho · Idea: pedido · Frente: Plugins · Fecha: 2026-12-25
Evaluada el 2026-12-26: chico, del frente Plugins, y puede ir sola. Leído en el código: Iridium ya sabe cuándo la sección de un plugin deja de verse, pero no se lo dice. Falta avisarle al ocultarse y al volver, y corregir la guía, que dice que la página se cierra. El freno del navegador no conviene: se sacó a propósito para que Enlaces siga andando con Iridium tapado por otra ventana (T-283).
Recomendación: aprobar — un plugin con dibujos en 3D dejaría de gastar la placa de video cuando no lo miras, y es un cambio chico.
Al pasar a otra sección, la página de una vista propia queda montada y oculta, pero no se entera: no le llega ningún evento, document.hidden sigue en falso y sus animaciones siguen corriendo, porque se abre con backgroundThrottling en falso. Un plugin que dibuja en 3D sigue usando la placa de video sin que se vea. La guía dice, además, que con la sección cerrada la página no existe. Haría falta un evento $.al('ocultar', …) (y que 'mostrar' llegue siempre al volver), o dejarle a la vista propia el freno normal del navegador. Visto el 2026-12-25 con la versión de ese día. Mientras tanto, el plugin adivina: frena si pierde el foco y nadie lo toca por 3 segundos.
Hecho el 2026-12-31: al pasar a otra sección, un plugin que escucha «ocultar» se entera y puede dejar de dibujar; al volver se entera otra vez y sigue donde estaba. Los plugins que ya tienes andan igual hasta que la IA de su proyecto les sume el aviso (lo pide la novedad del framework). La guía cuenta lo que pasa de verdad, también al minimizar.

## T-357 — Dos motores a la vez si son livianos
Estado: pendiente · Idea: pedido · Frente: En paralelo · Fecha: 2026-12-25
Evaluada el 2026-12-26: mediano, del frente En paralelo; conviene después de T-355, porque las dos cambian cómo se reparte el motor. Cambia una regla vigente: el motor es uno por vez en toda la PC (D-415). Primero hay que medir en tu PC cuánta memoria y placa piden dos proyectos chicos abiertos a la vez, porque Iridium hoy no mira ninguna de las dos; esa medición puede ir sola. Saber si estás jugando también falta: hoy solo reconoce un motor que abriste tú.
Recomendación: aprobar — dos partes del juego que no comparten nada dejarían de esperarse. Si la medición muestra que tu PC no aguanta dos, no se construye y el motor sigue de a uno.
Un juego empieza a trabajar cada parte en un proyecto chico de Unreal separado (solo manos, solo árboles). Hoy el motor es uno solo en toda la PC, así que dos frentes que no comparten nada se esperan igual. Haría falta que un encargo pueda pedir el motor como «liviano» y que Iridium deje hasta dos livianos juntos, sin ventanas a la vista; el pedido normal seguiría siendo exclusivo, para medir la fluidez o abrir el juego entero. Convendría frenar el segundo si queda poca memoria o de placa, o si el usuario está jugando.
Pasó a la ruta el 2026-12-27: el usuario pidió en el chat organizar los pedidos de este frente para que avance solo.

## T-358 — Que la noche avance en todos los proyectos
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-26 · Origen: PA-I21
El usuario esperaba que Iridium trabajara toda la noche en todos sus proyectos (chat, 2026-12-26), con el avance solo prendido y sin horario. Entre las 23 y las 7 el avance solo no tomó nada: solo siguió un proyecto por encargos, y otro recibió una respuesta por el Arranque. Dos frenos, los dos a la vez: 1) con una versión nueva lista, `esperaActualizar` frena el avance (T-178) y el reinicio espera a que nadie trabaje; con encargos toda la noche no llega nunca (en el registro, «espera a que Iridium se actualice» a las 21:38 y nunca «sigue»). 2) Con «Solo cuando no uso Iridium», `puedeMirar` cuenta las IA de los encargos como sesiones del usuario (`trabajandoTuyas`) y no toma nada. Falta: que los encargos no cuenten como sesiones del usuario, que la espera por la actualización tenga un límite, y que se vea en la app por qué el avance solo está frenado. Con sus pruebas.
Hecho el 2026-12-26: los encargos no cuentan como una IA tuya, la espera por una versión nueva dura media hora como mucho y se ve por qué no toma nada (D-425).

## T-359 — Ronda de UX por el cierre de Biblioteca
Estado: pendiente · Fecha: 2026-12-26 · Origen: PL-I13 · Tamaño: mediano, sola
Toca al cerrar un frente (`referencias/ronda-ux.md`). Mira lo nuevo desde la ronda 7: los catálogos vivos y la parte de juegos de la Biblioteca, Agentes (cerrado el 2026-12-24 sin ronda), «Ahora» en Frentes, las pestañas del chat y las capturas de un juego en Diseño. Ya visto: en la ventana de 1024 con la letra al 150 %, el botón «Abrir carpeta» de la cabecera de la Biblioteca queda cortado, más con el chat al máximo.

## T-360 — Los mensajes de Iridium a un frente, como líneas de Iridium
Estado: hecho · Idea: IA · Frente: En paralelo · Fecha: 2026-12-26 · Origen: PA-I26
En la pestaña de un frente, lo que le escribe Iridium («Terminó «…»», «No se te pudo dar la carpeta…», el encargo entero) se ve como un mensaje tuyo. Lo notó el evaluador de PA-I26. Solo el aviso de que ya puede entrar a la carpeta se ve como una línea de Iridium.
Evaluada el 2026-12-26: chico, del frente En paralelo, y puede ir sola. Iridium ya reconoce esos mensajes: falta mostrarlos como una línea, con el encargo plegado para leerlo entero.
Recomendación: aprobar — al abrir la pestaña de un frente distinguirías lo que escribiste tú de lo que le dijo Iridium, sin un encargo largo que tape lo demás.
Hecho el 2026-12-27: el encargo y cada aviso son una línea de Iridium que se toca para leerlos enteros. Informe: `evidencia/T-360.md`.

## T-361 — Guías detalladas para hacer videojuegos
Estado: hecho · Idea: pedido · Frente: Biblioteca · Fecha: 2026-12-26
Lo pidió el usuario desde un juego. La Biblioteca ya tiene seis guías de juegos y una receta de pruebas, pero le faltan temas enteros y por eso se saltean pasos: diseño de mapas y niveles según el tipo de juego, generar mundos (montañas, ríos, bosques, ciudades, y cómo cambia según la época), esqueletos y animaciones de personas, y manos y armas en primera persona. Qué tendría que cambiar: una guía por tema, con los pasos en orden, las reglas con su ejemplo y su fuente, y cómo se comprueba cada una; y que el framework de un juego diga cuál leer antes de empezar cada frente. Dos de esas guías (mapas, y esqueletos y animaciones) se están investigando ahora en un proyecto y se van a poder tomar de ahí.
Evaluada el 2026-12-26: grande, del frente Biblioteca, una guía por vez. Cada una es una investigación dedicada con sus fuentes; las dos que ya se investigan en un proyecto entran primero. Puede ir sola; si una guía sirve de verdad lo dices tú al usarla en un juego.
Recomendación: aprobar — son los temas donde hoy la IA improvisa o se saltea pasos. Conviene hacerlas a medida que un juego las necesita, no todas de una vez.
Hecho el 2026-12-27: las guías de mapas, esqueletos y animaciones, manos y armas, y generar mundos están en la Biblioteca, y el framework de un juego dice cuál leer antes de cada frente.

## T-362 — Que lo investigado sirva a otros proyectos
Estado: hecho · Idea: pedido · Frente: Biblioteca · Fecha: 2026-12-26
Lo pidió el usuario: lo que una IA investiga para un proyecto queda en su carpeta y el próximo proyecto lo vuelve a buscar en internet. Una búsqueda dedicada rinde mucho más que buscar en medio del trabajo, y se pierde. Qué tendría que cambiar: que desde un proyecto se pueda proponer una investigación para la Biblioteca (con su tema, sus fuentes, su fecha y qué tan probada está), que el usuario la apruebe, y que desde ahí la encuentren todos los proyectos con la misma búsqueda de hoy. Hoy la Biblioteca solo se puede leer desde un proyecto.
Evaluada el 2026-12-26: mediano a grande, del frente Biblioteca. Falta dónde guardar las guías propias (hoy la Biblioteca viaja dentro de la app y desde un proyecto solo se lee), que un proyecto pueda proponer una y tu visto bueno antes de que la usen los demás. Toca la pantalla de la Biblioteca, así que empieza por su definición.
Recomendación: aprobar — lo que se investiga una vez serviría en todos tus proyectos, y es la base para que la Biblioteca crezca con tu trabajo. Iría antes que T-361.
El 2026-12-27 quedó junto con la edición desde otros proyectos de T-372: es la misma pieza.
Hecho el 2026-12-28: la IA de cualquier proyecto suma a la Biblioteca lo que investigó, con sus enlaces y si ya se probó, y las de los demás proyectos lo encuentran en el momento. Entra directo, como elegiste en Q-587.

## T-363 — El framework, un índice que carga lo justo
Estado: hecho · Idea: usuario · Frente: Biblioteca · Fecha: 2026-12-26 · Origen: T-361, T-362
Contada en el chat (sus palabras, en `ideas/T-363.md`): que Iridium cargue menos y que su framework sea la puerta de entrada a la Biblioteca, un índice de guías de distinto tipo (los hitos de una app, un juego, diseño), y leer solo la que toca.
Medido el 2026-12-26: las guías de cada hito y las de la Biblioteca ya se leen de a una, pero el archivo principal del framework (77 mil caracteres, unos 20 a 25 mil tokens estimados) entra entero en cada conversación, con lo de juegos, espacios, el avance solo y todos los formatos, sea cual sea el proyecto. Lo propio de los otros tipos es solo una parte: un juego y un espacio, unos 8 mil caracteres; los hitos, unos 6 mil. Lo que más pesa son los formatos.
Qué cambiaría: el principal queda con lo que vale siempre (dónde estás, las reglas, cómo se cierra, el índice); el método de cada tipo (app y herramienta, juego, espacio) y los formatos largos pasan a archivos que se leen al usarlos. Los formatos y su control no cambian.
Evaluada el 2026-12-26: mediano, del Núcleo (el framework), y puede ir sola. El riesgo es que la IA no abra a tiempo lo que ya no tiene delante: se comprueba con un proyecto de prueba de cada tipo, antes y después, mirando que siga los formatos y cuánto carga al empezar.
Recomendación: aprobar — cada conversación empezaría más liviana y rendiría más tu uso, sin perder reglas.
Hecho el 2026-12-27: lo que el framework carga en cada conversación bajó de 78 a 27 mil caracteres. Es un índice: dice qué guía leer según el proyecto y lo que se va a hacer, y también manda a la Biblioteca. Tres IA lo usaron en una app, un juego y un espacio de prueba sin un solo error de formato.

## T-364 — Dos guías de juegos para la Biblioteca
Estado: hecho · Idea: pedido · Frente: Biblioteca · Fecha: 2026-12-26
Un juego hizo dos guías generales, que no lo nombran y pueden servir a otros: una de diseño de mapas (según el tipo de juego y cómo reparten las cosas varios mapas conocidos) y otra de esqueletos y animaciones (qué huesos hacen falta, qué se piensa antes y qué revisar). Están en la carpeta de investigación de ese proyecto. Las revisó otra IA; algunas fuentes no se pudieron abrir y van marcadas. Podrían sumarse a la parte de juegos de la Biblioteca.
Los archivos se llaman `diseno-de-mapas.md` y `esqueletos-y-animaciones.md`, en `docs/research/` del juego que está al lado de este proyecto: se leen, no se tocan. Entran con la forma de una entrada, sin nombrar el juego y con lo que no se pudo abrir marcado como está.
Hecho el 2026-12-27: están en Biblioteca › Juegos, «Diseñar un mapa, de lo grande a lo chico» y «Esqueletos y animaciones: qué se decide y en qué orden». La IA de un juego las encuentra al buscar, y el framework se las nombra.

## T-365 — La entrega de un encargo, ordenada y revisada
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-26 · Origen: T-339
Contada en el chat (sus palabras, en la nota). Hoy un encargo se cierra con un resumen libre y Iridium no mira si pasó por el evaluador.
Medido el 2026-12-26 en un juego: de 22 encargos cerrados, 20 pasaron por el evaluador; en al menos 8 de esos, lo último que se corrigió no lo volvió a mirar nadie, y el aviso queda perdido en un resumen de hasta 2600 letras.
Qué cambiaría: (1) `encargo_cerrar` pide partes fijas: qué quedó, el informe del evaluador o por qué no lleva, lo corregido que nadie volvió a mirar, lo que se probó y no anduvo, lo que falta con sus Q-n y lo que le toca al chat del proyecto. (2) Iridium revisa sin IA que el informe exista y esté bien escrito, que lo que falló ahí figure en la entrega y que las Q-n nombradas existan; si no, no deja cerrar y dice qué corregir. (3) Suma solo los archivos que se cambiaron fuera del encargo. (4) Al despertar, el chat del proyecto compara la entrega con lo que encargó antes de contarla. (5) Al dejar un encargo se dice si lleva evaluador.
Afuera: otro conector, un modelo que valide formatos, que Iridium lance al evaluador y un chat nuevo obligatorio (ya decide el costo, D-418).
Evaluada el 2026-12-26: mediano, del frente En paralelo, y puede ir sola. La contrastó otra IA y llegó a lo mismo.
Recomendación: aprobar — sabrías qué quedó sin comprobar en cada encargo, y ninguno se cerraría salteando al evaluador sin decirlo.
Hecho el 2026-12-26 (PA-I28, D-423), junto con T-366: cada encargo se entrega con partes fijas, Iridium no lo deja cerrar si falta algo, y el chat del proyecto compara lo entregado con lo que encargó y te cuenta qué quedó sin comprobar.

## T-366 — Instrucciones propias para la IA de un encargo
Estado: hecho · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-26 · Origen: T-363
Contada en el chat, junto con la entrega ordenada. Hoy la IA de un encargo recibe unas reglas propias, pero sumadas al framework entero (unas 78 mil letras, 20 a 25 mil tokens estimados), que en los 24 encargos mirados cargó siempre.
Qué cambiaría: recibe una guía corta con lo suyo (los documentos de su frente, cómo anotar preguntas y trabajo, las reglas de la copia, el evaluador, cómo entregar) y no los hitos, la ficha, el Mapa, los plugins ni cómo empezar un proyecto. Tiene que ser una parte del mismo framework, no una copia, para que no digan cosas distintas.
Evaluada el 2026-12-26: mediano, del frente En paralelo, y puede ir sola después de T-363, que parte el framework en pedazos. El riesgo es que escriba mal algún formato que ya no tiene delante: se comprueba con encargos de prueba, antes y después.
Recomendación: aprobar — cada encargo empezaría más liviano y con menos reglas que no son para él; conviene junto con T-363.
Hecho el 2026-12-26 (PA-I28, D-423), unida a T-365 y sin esperar a T-363: la IA de un encargo lee una guía corta y busca lo demás solo si lo necesita.

## T-367 — Reutilizar los chats según su tema
Estado: descartado · Idea: usuario · Frente: En paralelo · Fecha: 2026-12-26 · Origen: D-418
Contada en el chat (sus palabras, en la nota): si el tema es el mismo y la caché vive, seguir en ese chat; si el tema cambió, usar otro aunque la caché viva. El tema sería el frente del encargo.
Medido el 2026-12-26 en un juego. Chat del proyecto: hubo 2 despertares, con la caché vencida y con 2 y 4 frentes terminados juntos, así que la regla no habría actuado; con la caché viva y menos de 200 mil tokens, abrir otro cuesta más que seguir (unos 146 mil contra 79 mil, estimado). Frentes: 7 de 17 encargos seguidos empezaron con la caché viva, pero 6 venían de un chat de más de 200 mil tokens, y arrastrarlo en cada paso cuesta más que empezar.
Evaluada el 2026-12-26: mediano, del frente En paralelo; no necesita nada tuyo. La contrastó otra IA y llegó a lo mismo.
Recomendación: rechazar — gastaría más y el Director perdería la vista de conjunto; lo que buscas se logra mejor con un arranque más liviano (T-363, T-366) y con entregas que digan qué se probó (T-365). Valdría volver a mirarla si aparecen encargos cortos y seguidos sobre los mismos archivos, con el chat anterior liviano.
Rechazada el 2026-12-26 por el usuario.

## T-369 — Citar un modelo 3D de un plugin
Estado: hecho · Frente: Plugins · Fecha: 2026-12-26 · Origen: R-234
La IA nombra en una pregunta o en el chat un modelo 3D que muestra un plugin del proyecto, y no hay forma de verlo desde ahí. Un plugin tampoco sabe abrirse en algo puntual: hoy solo recibe que se abrió su sección.
Elegido el 2026-12-27 (Q-586, D-434): una captura del modelo y un botón que abre el plugin justo en él; en el celular se ve la captura.
Hecho el 2026-12-29: cuando la IA nombra algo de un plugin, en el chat o en una pregunta, se ve su captura con un botón que abre el plugin justo ahí. Sirve también para sonidos, mapas o pizarras. Si el plugin está apagado, no está o todavía no sabe abrirse ahí, lo dice. En el celular se ve la captura. Cada plugin que ya tengas necesita un cambio chico de su IA, una vez. Informe: `evidencia/E-97.md`.

## T-370 — Investigar cómo hacer sonidos realistas en un juego
Estado: hecho · Idea: pedido · Frente: Biblioteca · Fecha: 2026-12-26
Lo pidió el usuario para la biblioteca: una investigación profunda de cómo hacer que un juego en primera persona suene realista. La guía de hoy (sonido, clima y peligro) dice de dónde bajar sonidos y cómo sumar capas, pero no cómo se logra que suenen de verdad, y casi todo lo técnico es de Godot.
Tendría que cubrir: 1) cómo se arma un sonido creíble por capas (disparo, paso, golpe, puerta, roce de la ropa) y cómo evitar que se repita; 2) el espacio: eco según el lugar, paredes que tapan, distancia, adentro y afuera, cola del disparo en bosque y en cuarto; 3) la mezcla: volúmenes parejos, qué se baja para que se oiga lo importante, rango entre silencio y disparo; 4) cómo se hace en Unreal 5 con lo que ya trae, cuánto le cuesta a la PC, y qué cambia en Godot; 5) fuentes gratis revisadas por dentro, con licencia que permita publicar, y qué conviene grabar en casa; 6) cómo lo hicieron juegos de referencia (Metro Exodus, STALKER 2, Hunt: Showdown), con fuentes; 7) cómo trabaja una IA que no oye: qué puede medir (volumen, cortes, ruido, repetición) y cómo darle al usuario muestras para elegir de oído.
Hecho el 2026-12-27: está en Biblioteca › Juegos, «Sonidos que suenan de verdad». Cubre los siete temas; de Metro Exodus y STALKER 2 no hay fuentes que cuenten cómo lo hicieron, y lo dice. Trae un medidor que encuentra sonidos rotos y arma una página para elegir de oído, todo al mismo volumen.

## T-371 — Investigar cómo se siente el impacto de las balas
Estado: hecho · Idea: pedido · Frente: Biblioteca · Fecha: 2026-12-26
Lo pidió el usuario para la biblioteca: una investigación profunda de cómo lograr que un tiro se sienta al pegar, en un juego realista donde un par de balas matan. Hoy la biblioteca no tiene nada de esto.
Tendría que cubrir: 1) qué pasa en cada instante, del gatillo al golpe: retroceso, cámara, fogonazo, sonido, demora de la bala; 2) la bala contra madera, chapa, tierra, vidrio, agua y piedra: marca, polvo, astillas, rebote, atravesar y sonido de cada una; 3) la bala contra una persona: cómo reacciona según dónde pega, mezcla de animación y física, tropezar, caer, seguir herido, sin exagerar el empujón; 4) cómo se siente recibirla: pantalla, sonido, cuerpo, y saber de dónde vino; 5) lo mismo para golpes con cuchillo y hacha, contra personas y contra madera; 6) qué es realista, qué es arcade y qué ayuda aunque no sea real; 7) cómo se hace en Unreal 5 y cuánto cuesta; 8) cómo lo hicieron juegos de referencia, con fuentes; 9) cómo se prueba: qué mide una IA y qué solo puede decir el usuario jugando. Va junto con la de sonidos realistas: comparten el sonido del golpe.
Hecho el 2026-12-27: está en Biblioteca › Juegos, «Que un tiro o un golpe se sienta al pegar». Cubre los nueve temas; de cuchillo y hacha hay pocas fuentes, y lo dice. Trae un medidor que le muestra a la IA un tiro cuadro por cuadro, para corregir lo que llega tarde o tapa el blanco antes de pedirte que lo pruebes.

## T-372 — Una biblioteca aparte, editable y para publicar
Estado: hecho · Idea: pedido · Frente: Biblioteca · Fecha: 2026-12-26
Idea del usuario. Hoy la biblioteca viene dentro de Iridium: un proyecto puede leerla, pero para sumar o corregir algo hay que dejar un pedido y esperar una versión nueva. Lo que investiga un proyecto y serviría a todos queda guardado solo en ese proyecto.
Lo que pide: 1) evaluar si conviene que la biblioteca viva afuera de Iridium, para actualizarla sin actualizar la app (lo planteó como pregunta: que se le muestren las opciones); 2) que desde cualquier proyecto se pueda sumar o corregir una entrada; 3) poder publicar su biblioteca y que se actualice, junto con las releases, con algo sencillo como un zip.
A tener en cuenta al evaluarlo: dos proyectos que editan la misma entrada a la vez; poder volver a la versión anterior; que una actualización no pise lo que él cambió; y que nada privado (nombres de proyectos, rutas) salga en lo que se publica.
Comentario el 2026-12-27: En realidad a lo que yo me refería es a que la biblioteca de Iridum sea totalmente aparte, descargable o actualizable mediante iridium, publicada en las releases como un zip y ya, además al ahcerse aparte podría editarla desde otros proyectos creo ¿? o quizás simplemente con un MCP para que mis otras IAs la puedan editar desde otros proyectos ¿?
Respuesta el 2026-12-27: se puede, y las dos cosas van juntas: la biblioteca en su propia carpeta, fuera de la app, con su zip en las releases que Iridium baja y pone al día; y tus otras IA la editan con el conector (MCP) que Iridium ya les da para leerla, que cuida que dos no se pisen y guarda la versión anterior. La dejé en la ruta de Biblioteca y empieza por la definición; ahí te pregunto lo que es tuyo, como si lo que escribe una IA entra directo o espera tu visto bueno.
Partida el 2026-12-27 en definir, sacarla a su carpeta, editarla desde otros proyectos y el zip. Lo que escribe una IA entra directo y se puede deshacer (Q-587, D-435). El zip queda armado por Iridium; publicarlo pasa solo cuando el usuario toca Publicar (D-430).
Definida el 2026-12-27 en `modulos/plantillas/definicion-biblioteca-aparte.md` (D-429, D-430). Muda de carpeta las entradas: no se construye mientras corre un encargo de Wiki de juegos, y va antes de que esa wiki baje a los temas (D-438).
Primer paso hecho el 2026-12-27 (PL-I23, E-73): la biblioteca vive en su carpeta, con la versión anterior de cada entrada. Faltan las maquetas, que las IA la editen, y Publicar.
Las maquetas, hechas el 2026-12-28 (E-82), aprobadas en Q-589 (D-447): se construyen en dos encargos, Cambios con las versiones (E-112) y Publicar con el zip (E-113).
El 2026-12-28 (PL-I25, E-83) las IA de tus proyectos ya la editan con el conector, y dos Iridium abiertos no se pisan. Faltan ver los cambios en la sección y Publicar.
El mismo día (PL-I26, E-87) la lista se pone al día sola cuando una IA cambia algo, y el chat de la Biblioteca dice que se lo puedes pedir ahí.
El 2026-12-30 (PL-I29, E-112) la sección muestra los cambios y las versiones de cada entrada, y todo se deshace. Falta el zip con Publicar (E-113).
El mismo día (PL-I30, E-113) quedó Publicar: con tu clic la biblioteca sale a internet y las demás copias se ponen al día solas. Falta tu primer Publicar (Q-592) y, después, sacar del repositorio las entradas que trae la app.
Tu primer Publicar, hecho el 2026-12-30 (Q-592), también en tu otra PC. Queda sacar del repositorio las entradas que trae la app.
El 2026-12-31 (PL-I32, E-167) se vio que en GitHub la Biblioteca no está, así que las entradas no se sacaron: espera que publiques (Q-595). Todo lo que estaba solo en el repositorio ya está en tu Biblioteca.
El mismo día publicaste (Q-595) y las entradas salieron del repositorio (PL-I34, E-184): Iridium se arma con lo último que publicaste.
Hecho el 2026-12-31: la Biblioteca vive en su propia carpeta, aparte de Iridium. Las IA de cualquier proyecto la editan, ves cada cambio y vuelves atrás, y con Publicar llega a tus otras PC. Informe: `evidencia/E-184.md`.

## T-373 — Las IA que trabajan, en la barra de abajo
Estado: hecho · Fecha: 2026-12-26 · Origen: R-239 · Tamaño: chico, sola
En la barra de estado, un ícono con el total de IA trabajando que se despliega: cuántas y cuáles en cada proyecto (el Director, cada frente, el avance solo, los programas de los encargos), y un clic abre ese chat. Los datos ya los tiene la ventana: las fichas de las sesiones, los programas y las copias.
Hecho el 2026-12-27: el robot de la barra de abajo dice cuántas IA trabajan, y su lista, cuáles en cada proyecto; un clic abre ese chat. Informe: `evidencia/T-373.md`.
Criterios de aceptación (2026-12-27):
- Sin ninguna IA trabajando, la barra de abajo no muestra el ícono.
- Con IA trabajando, la barra muestra un robot con el total, contando los frentes y todos los proyectos, desde cualquier pantalla.
- Al tocarlo se abre hacia arriba una lista agrupada por proyecto, con cuántas trabajan en cada uno y cuáles: el Director o el frente por su nombre, y qué hace.
- Tocar un frente abre su proyecto con el chat de ese frente; tocar el Director, el del Director; el chat general, la pantalla con ese chat.
- El número baja solo cuando una termina y el ícono se va con la última.
- Se maneja con el teclado: Enter lo abre, las flechas recorren, Esc lo cierra; y con muchas IA la lista no se sale de la ventana.

## T-375 — Aclarar cinco huecos del framework
Estado: hecho · Idea: IA · Frente: Biblioteca · Fecha: 2026-12-27 · Origen: PL-I15
Los encontraron tres IA que usaron el framework en proyectos de prueba; ya estaban antes de T-363. Falta decir: qué lleva una pregunta de tipo consulta y una de tipo formulario; qué espera un paso cuando el usuario tiene que elegir entre muestras que todavía no existen, o cuando espera a otro paso de la misma ruta; dónde se guarda un script de uso frecuente y cómo corre el usuario uno de administrador desde la pregunta; qué etiquetas lleva un juego sin motor elegido; y que la plantilla de decisiones dice D-001 y el formato, D-n.
Evaluada el 2026-12-27: chico, de Biblioteca, y puede ir sola: son aclaraciones de texto en cinco lugares del framework.
Recomendación: aprobar — la IA deja de adivinar en esos casos, y dos de ellos te llegan a ti (las preguntas de consulta y los scripts de administrador).
Hecho el 2026-12-30: el framework dice los cinco casos, cada uno en un solo lugar. Lo que notas tú: un script que necesita administrador llega como un botón en la pregunta, y solo aceptas el cartel de Windows.

## T-376 — La Biblioteca como wiki y las investigaciones a fondo
Estado: hecho · Idea: usuario · Frente: Biblioteca · Fecha: 2026-12-27
Contada en el chat (sus palabras, en la nota): las investigaciones, con un modelo más chico y de verdad profundas; las entradas, de lo general a lo particular y enlazadas como una wiki; y comprobado con el evaluador.
Criterios de aceptación (2026-12-27, escritos con la pantalla ya construida):
- En Biblioteca, un enlace a otra entrada la abre en el mismo lugar, con el mouse y con Enter; una nombrada por su ruta se ve con su título.
- Se vuelve paso a paso a la anterior, y a la lista de una vez.
- Cada entrada dice cuáles la nombran; un enlace roto no se toca y se avisa.
- Una página general de los mundos de juego, que enlaza a las que ya estaban.
- Un encargo de investigación trabaja con Sonnet, sigue su método y siempre lleva evaluador; los demás no cambian.
Hecho el 2026-12-27: en la Biblioteca se va de una entrada a otra tocando, está la primera página general (los mundos de un juego) y las investigaciones por encargo van con Sonnet y evaluador. Informe: `evidencia/T-376.md`.

## T-377 — Las páginas generales que faltan en la Biblioteca
Estado: hecho · Idea: usuario · Frente: Wiki de juegos · Fecha: 2026-12-27 · Origen: T-376
Las guías de juegos entraron por casos (sonidos realistas, balas, armas en primera persona, el paisaje según la época). El usuario pidió el 2026-12-27 hacer la wiki en general, como quien cursa una carrera: todas las materias, sin saltarse disciplinas, y desglosarlas después. Las materias, sus bordes y cómo se hace cada página, en `modulos/wiki-juegos/plan.md` (D-438). Las guías que ya están quedan enlazadas. Cada página es un encargo de investigación con Sonnet y su evaluador.
Hecho el 2026-12-27: la Biblioteca tiene la página general de las 26 materias de hacer videojuegos, de la historia de los juegos a publicarlos; cada una termina con los temas que faltan desarrollar.

## T-378 — Los temas y los casos de la wiki de juegos
Estado: pendiente · Frente: Wiki de juegos · Fecha: 2026-12-27 · Origen: T-377
Pedido del usuario del 2026-12-27: con las materias hechas, desglosarlas. Primero los temas (animación de manos y de la cara, IA de combate, estilos de interfaz, viento y tormenta…) y después los casos, con entrevistas de quienes hicieron los juegos y datos medidos (tiempos de recarga, el retraso del trueno, el disparo y el impacto). La lista sale de «Temas que faltan» de cada materia y de `modulos/wiki-juegos/plan.md` › Lo que pidió el usuario, y de dónde sale. Va después de la biblioteca aparte (T-372).

## T-379 — La búsqueda de la Biblioteca confunde palabras parecidas
Estado: hecho · Frente: Biblioteca · Fecha: 2026-12-27 · Origen: T-377
Lo encontraron cuatro encargos de la wiki de juegos el 2026-12-27. `biblioteca_buscar` acepta un pedazo en el medio de una palabra («prueb» en «comprueba», «ríos» en «serios») y muestra ocho resultados con empates por orden del índice: cada página general nueva puede tapar la guía que hacía falta, y quien la escribe esquiva palabras en su línea del índice.
Hecho el 2026-12-27: buscar en la Biblioteca ya no confunde palabras parecidas; primero sale la entrada que trata de eso, con o sin tilde, y dice cuáles quedaron afuera.

## T-380 — Búsquedas de varias palabras en la Biblioteca
Estado: hecho · Idea: IA · Frente: Biblioteca · Fecha: 2026-12-27 · Origen: T-379
Lo encontró el evaluador de E-49. La búsqueda de la IA deja afuera una entrada a la que le falta una sola de las palabras: «paleta de colores» no trae la guía de estilos, que no dice «paleta». Podría mostrar primero las que tienen todas y después las que tienen casi todas. Además, en una app las entradas que son solo para juegos ocupan lugar entre las ocho primeras, marcadas «NO vale para este tipo»: con cien temas de juegos pueden tapar las que sí valen.
Hecho el 2026-12-29: al buscar en la Biblioteca con varias palabras, salen primero las entradas que las tienen todas y después, avisado, las que tienen casi todas. En una app, las de juegos ya no tapan a las que sirven: se nombran aparte. Informe: `evidencia/E-95.md`.

## T-381 — Borrar un enlace desde «Para revisar» de Ideas
Estado: hecho · Frente: Enlaces · Fecha: 2026-12-27 · Origen: R-240
El clic derecho de un enlace en «Para revisar» deja abrirlo, revisarlo con la IA, marcarlo visto y ver su ficha, pero no borrarlo: hoy hay que ir a Enlaces, abrir su ficha y buscarlo en «⋯». Va al final de ese menú, con la misma confirmación que en Enlaces.
Hecho el 2026-12-27: el clic derecho de un enlace en «Para revisar» termina en «Borrar del todo…», también en las Ideas del inicio; pide confirmar y, si el enlace está en varios proyectos, avisa que se borra para todos. Informe: `evidencia/E-56.md`.

## T-382 — La papelera llena frena los encargos sin avisar
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-27 · Origen: T-339
Encontrado el 2026-12-27 en el juego del usuario: ocho encargos esperaban la carpeta desde la noche anterior y solo lo decía el registro. Antes de darla, Iridium copia lo que git no guarda; esas copias llenaron los 20 GB en dos días y nada de menos de una semana se borra. Siete de ellas, 9,7 GB, eran iguales byte por byte a la que seguía. Hace falta no guardar dos veces lo mismo, hacer lugar primero con lo repetido y avisarle al usuario cuando algo queda frenado por esto.
Hecho el 2026-12-27: lo que está igual en dos copias de la papelera ocupa una sola vez, y lo repetido que ya hay se junta solo cuando falta lugar. Si aun así no entra, te llega un aviso y Frentes dice qué puedes borrar (D-439).
El 2026-12-27 el usuario pidió que vaya primero (Q-588). Las siete repetidas se borraron a mano y quedaron unos 9,7 GB libres: hasta que entre el arreglo se puede volver a llenar.

## T-383 — La Biblioteca, a mano desde cualquier proyecto
Estado: hecho · Frente: Biblioteca · Fecha: 2026-12-27 · Origen: R-241
Pedido del usuario en la Revisión: el ícono de la Biblioteca también en la barra de la izquierda de un proyecto, justo sobre el de Ajustes. Hoy solo está en la barra del inicio.
Hecho el 2026-12-27: dentro de cualquier proyecto, el ícono de la Biblioteca está justo encima de Ajustes. Se abre sin salir del proyecto, con su conversación al lado; «Citar» deja ahí la entrada que miras, sin enviarla, y al volver sigues donde estabas. Informe: `evidencia/T-383.md`.

## T-384 — Sumar a la biblioteca una guía de historias de referencia
Estado: hecho · Idea: pedido · Fecha: 2026-12-27 · Frente: Wiki de juegos
Un proyecto de juego investigó cómo cuentan su mundo y su historia Fallout 4, los STALKER, los Metro, Chernobylite, Green Hell y otras obras. Quedó una guía general, que no nombra al juego: una ficha por obra con sus fuentes, una tabla que las compara y los pasos para armar una historia, de la premisa al papel sobre una mesa. Otra IA comprobó las citas. Avisa que cuenta los finales. Sirve para cualquier juego con historia: conviene sumarla a la biblioteca, en lo de juegos. El archivo es la guía «historias de referencia» de la carpeta de investigación del proyecto que hace este pedido.
Hecho el 2026-12-31: la Biblioteca tiene una página nueva, «Mundos arruinados: quince historias comparadas»: una ficha por obra (qué pasó, quién eres, el misterio, la vuelta, los finales y qué se criticó), una tabla que las compara y qué ficha mirar según lo que buscas. Avisa arriba que cuenta los finales. Los pasos para armar una historia ya estaban en otra página de la Biblioteca y se enlazan. Informe: `evidencia/T-384.md`.

## T-385 — Al juntar copias no se dupliquen las listas
Estado: hecho · Idea: pedido · Fecha: 2026-12-27 · Frente: En paralelo
El 2026-12-27, al juntar la copia de un frente, la lista de trabajo quedó entera dos veces y el control marcó más de 100 códigos repetidos. Las dos versiones tenían distinto final de línea (Windows y Unix), así que ninguna línea coincidía y se conservaron las dos completas. Haría falta igualar el final de línea antes de unir los documentos, y no entregar la unión si aparecen códigos repetidos que antes no estaban.
Hecho el 2026-12-31: las listas de trabajo y de decisiones se unen bien aunque un lado use el final de línea de Windows y el otro el de Unix, y cada ítem nuevo entra entero. Si la unión dejaría códigos repetidos que antes no estaban, no entra nada al proyecto: Iridium los nombra y le dice a la IA de la copia cómo seguir (D-465). Informe: `evidencia/T-385.md`.

## T-386 — Sumar a la biblioteca una guía de IA creíble
Estado: hecho · Idea: pedido · Fecha: 2026-12-27 · Frente: Wiki de juegos
Un proyecto de juego terminó una guía general sobre cómo hacer creíble a la gente de un juego: percibir, decidir, pelear, actuar en grupo, la vida cuando no pelean, cómo se nota lo que piensan y los errores que las hacen parecer tontas. No nombra al proyecto, enlaza 26 fuentes y marca qué es deducción. Otra IA abrió las fuentes y la dio por buena; después se suavizaron dos frases. Le serviría a cualquier juego con personajes. Si se aprueba, Iridium puede pedirle el documento a ese proyecto.

Hecho el 2026-12-30: la Biblioteca tiene una página nueva, «Qué nota un personaje, y que se le note»: cómo se dan cuenta de las cosas de a poco, qué gesto o frase muestra cada idea, lo que los hace parecer tontos y qué trae Unreal 5.9. Lo demás de la guía pasó a las páginas de la IA, el combate, la vida diaria y los golpes, y lo que ya estaba no se repitió. A dónde fue cada parte: `modulos/wiki-juegos/reparto-personajes-creibles.md`. Informe: `evidencia/T-386.md`.

## T-387 — Entregar una carpeta no debe reemplazarla entera
Estado: hecho · Idea: pedido · Fecha: 2026-12-27 · Frente: En paralelo
El 27/12/2026, un encargo decía entregar una carpeta que solo se puede armar en el proyecto (la versión jugable, de 7 GB). Iridium no da la carpeta del proyecto si eso no existe en la copia, tampoco nombrándola en «seQuedan» ni con «entrega» vacía. Con un archivo suelto en la copia, el pedido quiso mandar la del proyecto entera a la papelera; la frenó solo la falta de lugar. Hace falta: que un encargo pueda decir «esto se arma en el proyecto», que entregar una carpeta sume archivos en vez de reemplazarla (o avise antes), y poder cancelar un pedido que quedó en espera.
Hecho el 2026-12-31: entregar una carpeta suma y cambia los archivos que trae la copia, y la papelera guarda solo los que se pisan. Para borrar uno hay que nombrarlo. Un encargo puede decir que algo se arma en el proyecto, y entonces no se le exige en la copia. Un pedido en espera se corrige sin perder el lugar, o se cancela (D-464). Informe: `evidencia/T-387.md`.

## T-388 — Guía de balanceo y movilidad en primera persona
Estado: hecho · Idea: pedido · Fecha: 2026-12-27 · Frente: Wiki de juegos
Lo pidió el usuario para la biblioteca. En un juego en primera persona ya quedó escrita una guía general, lista para sumar como entrada de juegos: cuánto mover la vista y cuánto las manos, por qué conviene regularlos por separado, qué marea y qué opciones darle al jugador; saltar, agacharse, tirarse cuerpo a tierra y asomarse, con alturas, tiempos y teclas de otros juegos; el aliento, la carga y cómo se prueba. Completa la guía de manos y armas sin repetirla.

Cada dato lleva su enlace o dice que es deducido o estimado. Otra IA abrió las fuentes: encontró dos citas mal y algunos detalles menores, ya corregidos. Los valores de balanceo son estimados: ningún juego actual publica los suyos, y todavía no se probaron en un motor. Está en el documento de investigación «Balanceo y movilidad en primera persona» del proyecto que hace este pedido, en su «Parte general», que no nombra el proyecto.
Hecho el 2026-12-31: la guía completa está en la Biblioteca, «Moverse en primera persona: balanceo, posturas y asomarse», enlazada desde las de manos, disparos, controles y cámara. Había una versión corta, que quedó reemplazada. Avisa arriba que los valores de balanceo son estimados, que ningún juego actual publica los suyos y que no se probaron en un motor. Informe: `evidencia/T-388.md`.

## T-389 — Informe de avance desde el último que pediste
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-28 · Origen: chat del 2026-12-28
Pedido del usuario: con el Director se trabaja mucho mientras no está, y no queda anotado cuándo recibió el último informe ni qué pasó desde entonces. Quiere pedirlo con un botón, para que no dependa de que la IA se acuerde, y que quede registrado, como en un trabajo real. Iridium junta lo que pasó desde el último informe, la IA lo cuenta y la marca avanza solo cuando el informe terminó de escribirse.
Hecho el 2026-12-28: arriba del chat del proyecto, «Pedir informe» dice de cuándo es el último y si hay novedades, y deja el pedido citado para que lo envíes. Iridium junta la lista; al terminar la respuesta queda anotado que lo recibiste y el próximo empieza ahí. Pedirlo escribiendo sirve igual, y los anteriores se vuelven a leer (D-441). Informe: `evidencia/T-389.md`; probado en Q-590, todo bien.

## T-390 — Filtro para un frente solo con preguntas en pausa
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-28 · Origen: R-243
Lo que faltó de R-243: el usuario quiere ver las preguntas en pausa solo en su frente o en «Todos», pero un frente que solo tiene preguntas en pausa, o para probar con el uso, no tiene botón de filtro y las suyas se ven solo en «Todos». Lo vio el evaluador de E-84.
Hecho el 2026-12-28: un frente que solo tiene preguntas en pausa, o para probar con el uso, tiene su filtro en la Bandeja y muestra solo las suyas. Va sin número, porque no espera nada. Si el frente elegido se queda sin preguntas abiertas pero con alguna en pausa, el filtro se queda en él. Informe: `evidencia/E-85.md`.

## T-391 — El chat dice cuando espera un programa que corre
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-28 · Origen: R-244
Pedido del usuario en la Revisión (R-244 y R-245): la pestaña dice que hay una IA trabajando, pero en el chat parece que terminó y la mascota duerme. Pasa cuando la IA lanzó un programa largo con `correr` y espera a que termine: la pestaña, la tarjeta y la barra de abajo lo cuentan, y el chat no. Hace falta que el chat, la mascota y los demás lugares digan lo mismo: que espera, y qué.
Hecho el 2026-12-28: mientras corre un programa que lanzó la IA de un chat, ese chat dice al final «Esperando que termine un programa», cuál es y que sigue sola, con la mascota despierta. Si todavía espera su turno, dice qué espera y quién lo tiene. La pestaña, las pestañas del chat, la tarjeta, la barra de abajo y Frentes dicen también «Esperando» (D-445). Llega con la próxima versión. Informe: `evidencia/T-391.md`.

## T-393 — Volver al chat donde estabas leyendo
Estado: pendiente · Frente: En paralelo · Fecha: 2026-12-28 · Origen: T-391
Lo vio el evaluador de T-391 una vez: en el chat del proyecto, si subes a leer con los avisos del framework desplegados, sales y vuelves, el chat queda al final. Los avisos vuelven plegados, la conversación es más corta y el lugar guardado ya no existe. En el chat de un frente, sin nada desplegado, quedó donde estaba. Falta comprobar si ya pasaba antes de T-391 y si pasa sin avisos desplegados. Arreglo posible: recordar qué estaba desplegado, o guardar el mensaje que se leía y no los puntos.

## T-392 — Guía: a qué velocidad dispara una persona
Estado: hecho · Idea: pedido · Fecha: 2026-12-28 · Frente: Wiki de juegos
Para la biblioteca, sección de juegos. Un juego en primera persona quiere que la velocidad de disparo con armas semiautomáticas dependa de la experiencia del personaje, dentro de lo humano. Hace falta una guía con fuentes: cuánto tarda entre tiro y tiro alguien sin experiencia, alguien entrenado y un experto; cuánto cambia si además tiene que acertar; cuánto tarda en volver la mira después del retroceso; y cómo se mejora con la práctica. Por dónde empezar: un trabajo forense de 2010 que midió a tiradores con y sin experiencia (https://www.aafs.org/sites/default/files/media/documents/AAFS-2010-D22.pdf) y las marcas de competencia (https://www.speer.com/speer-stories/improving-split-times.html).
Hecho el 2027-01-01: la Biblioteca tiene la página «A qué velocidad dispara una persona», en la sección de juegos: cuánto tarda entre tiro y tiro según la experiencia, cuánto cambia al tener que acertar, qué cambia con el cansancio, el susto y una herida, cómo lo resolvieron otros juegos y cómo pasarlo a valores de un juego. Ya la leen los proyectos. Informe: `evidencia/T-392.md`.

## T-394 — El ícono de espera, igual en las pestañas del chat
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-29 · Origen: R-246
Pedido del usuario en la Revisión (R-246): las pestañas del chat muestran un reloj cuando su IA espera algo. Tiene que ser el mismo ícono que usan las pestañas de los proyectos, arriba.
Hecho el 2026-12-29: la pestaña del chat que espera lleva el mismo ícono que gira de las pestañas de los proyectos, en gris, y la que trabaja lo lleva en verde. Llega con la próxima versión. Informe: `evidencia/T-394.md`.

## T-395 — Decir qué quedó de fondo en las pestañas
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-29 · Origen: T-394
Lo vio el evaluador de T-394; ya pasaba antes. Cuando la IA deja algo de fondo (no un programa de Iridium), la pestaña del chat dice al pasar el mouse «espera algo que dejó en marcha», sin decir qué, aunque el chat, abajo, sí lo dice. Y si es la de un frente, la pestaña del proyecto, arriba, dice «Terminada» en vez de «Esperando». Informe: `evidencia/T-394.md`.
Hecho el 2026-12-30: si una IA termina su turno y deja algo de fondo, su pestaña del chat dice qué espera, y la del proyecto, la tarjeta de Inicio, la barra de abajo y Frentes dicen «Esperando», también si es de un frente (D-449). Llega con la próxima versión. Informe: `evidencia/T-395.md`.

## T-396 — La ruedita verde de un encargo que espera un programa
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-30 · Origen: T-395
Lo vio el evaluador de T-395; ya pasaba antes. En Frentes, al abrir un frente cuyo encargo solo espera que termine un programa, su parte («Prepararlo en su copia») sigue con la ruedita verde de trabajar. Con algo de fondo ya lleva el reloj. Informe: `evidencia/T-395.md`.
Hecho el 2026-12-30: al abrir un frente cuyo encargo solo espera que termine un programa, su parte lleva el reloj gris; cuando el programa termina y la IA sigue, vuelve la ruedita verde. Con un turno ya estaba bien. Llega con la próxima versión. Informe: `evidencia/T-396.md`.

## T-397 — Los estados de las IA al recargarse la ventana
Estado: pendiente · Frente: En paralelo · Fecha: 2026-12-30 · Origen: T-395
Lo vio el evaluador de T-395; ya pasaba antes. Si la ventana de Iridium se recarga sola tras una falla, las pestañas, las tarjetas y la barra de abajo no dicen que una IA trabaja o espera hasta que esa IA hace algo nuevo: la ventana no pide los estados al arrancar. Informe: `evidencia/T-395.md`.

## T-398 — Un paréntesis dentro de otro borra las marcas
Estado: hecho · Idea: IA · Frente: En paralelo · Fecha: 2026-12-30 · Origen: E-124
Un paso de una ruta con un paréntesis dentro del de las marcas, «(chico, depende; después de T-7 (el plano) y T-8)», pierde su tamaño y su `depende`, y el control no avisa: la lista dice que nadie anotó el tamaño. Conviene que el control lo marque; leerlo igual cambiaría lo que toma el avance solo. De paso, en Frentes esos pasos se ven cortados, «Paso 1 (después de y)», porque se les sacan los códigos. Se ve en `evidencia/E-124.md` › Fuera de los criterios.
Hecho el 2026-12-31: si un paso pierde su tamaño, su `sola` o su `depende` por un paréntesis dentro de otro, el control lo avisa y le muestra a la IA cómo escribirlo. En Frentes, los nombres que nombran otros trabajos se leen enteros. El avance solo toma lo mismo que antes. Llega con la próxima versión. Informe: `evidencia/T-398.md`.

## T-399 — En las pestañas del chat, trabajar y esperar se ven siempre
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-30 · Origen: R-247
Hoy, si una pestaña espera algo y además tiene cosas sin leer, gana el puntito verde y no se sabe si sigue en marcha. El ícono de trabajar o esperar tiene que ganar siempre; el puntito queda para la que terminó y tiene algo nuevo.
Hecho el 2026-12-31: en las pestañas del chat, la que trabaja o espera lleva siempre su ícono; el puntito queda solo para la que ya no hace nada y tiene algo sin leer. Que además hay algo nuevo lo dice al pasar el mouse, y no se cierra sin leerlo. Llega con la próxima versión. Informe: `evidencia/T-399.md`.

## T-400 — Un script nombrado, siempre con su botón
Estado: hecho · Frente: Preguntas · Fecha: 2026-12-30 · Origen: D-332
Lo contaste en el chat el 2026-12-30: la IA nombra un script y tienes que ir a buscarlo a Scripts. El botón ya existe (T-169), pero sale solo si la IA lo escribe de una forma exacta: en un proyecto, 3 de las 22 preguntas que nombran uno quedaron sin él, y el control no avisa. Leer también las otras formas en que lo escribe, y que el control marque un script que no se reconoce y una sección citada que no existe. Lo medido, en `modulos/preguntas/propuesta-todo-a-mano.md`.
Hecho el 2026-12-30: el botón sale con todas las formas en que la IA lo escribía, y si nombra uno que no existe, Iridium se lo dice para que lo corrija.

## T-401 — Cada pregunta trae lo que hace falta
Estado: en curso · Frente: Preguntas · Fecha: 2026-12-30 · Origen: D-332
Lo pediste en el chat el 2026-12-30: que la IA controle mejor lo que se ve en Pendientes, sin que vayas a buscar lo que nombra. Las instrucciones de una prueba a la vista, cada botón y cada imagen junto a su casilla o su opción, el nombre de cada imagen, el botón también en el chat, el aviso en el celular de lo que se hace en la PC, y después videos y sonidos. La propuesta, en `modulos/preguntas/propuesta-todo-a-mano.md`.
En Q-593 elegiste además una colección de piezas compartida en la Biblioteca, con el modelo 3D que se abre dentro de la pregunta (D-457). El diseño y las maquetas están hechos (E-161) y aprobados (Q-596, D-471): `modulos/preguntas/definicion-piezas.md`.

## T-402 — Un solo visor para ver en grande
Estado: hecho · Frente: Pulido · Fecha: 2026-12-30 · Origen: el chat del 2026-12-30
Lo pediste en el chat el 2026-12-30: hay muchos componentes que muestran una imagen y hacen lo mismo, verla grande al tocarla, rehechos en distintos lugares. Que haya uno solo, con lo mejor de cada uno: acercar con la rueda y arrastrar, maximizar, pasar con ← y → cuando hay varias, Esc o un clic afuera para cerrar, y que el foco vuelva. Sirve para una imagen o una maqueta viva y queda listo para un video o un modelo 3D (T-401).
Hecho el 2026-12-31: Docs, la Bandeja, el chat, Ideas, Archivos, la Tienda, la vista previa de Publicar y el detalle de un comentario de la Revisión abren lo mismo, con zoom, maximizar, ← y → y «2 de 3». Las maquetas siguen vivas, y Esc cierra también después de tocarlas.
## T-404 — La pestaña del proyecto dice si espera un turno
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-30 · Origen: T-399
Lo vio el evaluador de T-399; no lo causó ese cambio. Si lo único que espera una IA es su turno (la carpeta, el motor o las pruebas), su pestaña del chat dice que espera, pero la del proyecto, arriba, no: muestra solo la cuenta de preguntas o nada. La cuenta común (`compartido/avanzando.ts`) suma los programas y lo de fondo, no los turnos; hay que sumarlos ahí para que la pestaña, la tarjeta de Inicio y la barra de abajo digan lo mismo (D-445, D-449). Informe: `evidencia/T-399.md`.
Hecho el 2026-12-31: si una IA solo espera su turno, la pestaña del proyecto, su tarjeta y la barra de abajo dicen «Esperando» y qué, con las palabras de su chat, aunque haya preguntas o algo sin ver. Se va solo cuando el turno llega. Informe: `evidencia/T-404.md`.
## T-403 — Prender la sincronización de Git la mira siempre
Estado: pendiente · Fecha: 2026-12-30 · Origen: T-303 · Tamaño: chico, sola
Al prender la sincronización sola de un proyecto (Ajustes › Git) que se miró hace menos de 5 s, Iridium no lo vuelve a mirar: un commit recién hecho no sube hasta la próxima vuelta. Visto en E-145: `tests/e2e/i5-git.spec.ts` › T-153 falla siempre por eso (3 de 3, también con la versión anterior a T-303) y pasa si se esperan 5,5 s antes de prenderla. Decidir si prenderla se salta el margen (`mirarYa` en `src/main/app/sincronia.ts`) y dejar la prueba pasando.

## T-405 — El evaluador de fondo no queda vacío
Estado: hecho · Frente: Paridad · Fecha: 2026-12-30 · Origen: R-249
Al abrir una conversación guardada, un subagente que trabajó de fondo (el evaluador casi siempre) sale solo con su nombre: ni lo que dijo, ni sus pasos, ni su respuesta. Claude Code guarda su final en un aviso aparte y no en el resultado de la herramienta, que es lo único que lee Iridium.
Hecho el 2026-12-31: al abrir una conversación guardada, el evaluador que trabajó de fondo muestra lo que dijo, sus comandos, su respuesta, cuánto tardó y cuánto gastó, y si la IA lo volvió a llamar, las dos vueltas. Los otros agentes de fondo muestran sus pasos y cómo terminaron. El que se cortó dice que se detuvo o que no se sabe, y el que no dejó nada lo dice. En vivo, su respuesta también queda. En algunas conversaciones resumidas todavía no se ve nada de lo anterior al resumen: es T-406. Informe: `evidencia/T-405.md`.

## T-406 — Lo hablado antes del resumen se pierde
Estado: hecho · Frente: Paridad · Fecha: 2026-12-30 · Origen: T-405
Al reabrir algunas conversaciones que Claude Code resumió, se ve solo desde el resumen: lo de antes no aparece, aunque está guardado. Pasa cuando al resumir conserva el último mensaje de la IA: `antesDelResumen` (`src/main/motor/sdk.ts`) se encuentra con ese, que ya está en el historial, y deja de buscar hacia atrás. Visto en dos conversaciones reales (E-168). El arreglo: seguir de largo por los que ya están, con una prueba en `tests/t309-resumir.test.ts`.
Hecho el 2026-12-31: al reabrir una conversación resumida, una o varias veces, se ve todo lo de antes, en orden y una sola vez, con sus evaluadores y agentes de fondo. También lo que escribiste con la IA trabajando. La línea «Conversación resumida» queda donde pasó, aunque la IA estuviera a mitad de un pedido. Llega con la próxima versión. Informe: `evidencia/T-406.md`.


## T-407 — La papelera llena se vacía sola
Estado: hecho · Idea: pedido · Fecha: 2026-12-30 · Frente: Frentes
Hecho el 2026-12-31: cuando falta lugar, Iridium borra solo las copias más viejas, las que hagan falta, y el encargo sigue sin esperarte. Nunca borra solas las 3 últimas de cada proyecto ni las de encargos abiertos (D-459). Frentes › Ahora dice qué borró, cuándo y cuánto liberó. Si ni así alcanza, te avisa con cuántos encargos están frenados, y figuran así. Llega con la próxima versión. Informe: `evidencia/T-407.md`.
Qué pasó: el 30 de diciembre de 2026 la papelera se quedó sin lugar para la copia de seguridad que se guarda antes de que un encargo cambie el proyecto. Ese encargo se frenó y otros diez quedaron en la cola detrás, directamente o en cadena. Nada avanzaba, y el usuario se enteró porque preguntó. Para seguir hay que borrar a mano las 48 copias más viejas, o esperar hasta el 4 de enero.

Qué tendría que cambiar: que cuando falte lugar, Iridium borre solo las copias más viejas, las justas para que entre la nueva, y el encargo siga sin esperar al usuario.

Propuesta de la IA para que sea seguro: conservar siempre las copias más recientes de cada proyecto y las de encargos abiertos, y dejar dicho en Frentes qué se borró y cuándo. Si aun así no entra, avisar enseguida al usuario, con cuántos encargos están frenados por eso.

También ayudaría que un encargo frenado por la papelera no figure como «trabajando», sino como frenado.

## T-408 — Una corrida de pruebas colgada no frena todo
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-30
Hecho el 2026-12-31: unas pruebas que pasan 20 minutos sin escribir nada se cortan solas con todo lo que abrieron, el turno pasa al que sigue, su IA recibe qué pasó y a ti te llega un aviso. Si el mismo encargo se cuelga otra vez, queda frenado. El motor de un juego nunca se corta: se avisa. También vale para lo que ya estaba colgado al abrir Iridium, y Frentes dice desde cuándo corre lo que tiene el turno (D-462). Llega con la próxima versión. Informe: `evidencia/T-408.md`.
El 2026-12-30 una corrida de E-145 retuvo el turno de las pruebas más de diez horas (13:12 a 23:40) y nueve encargos quedaron esperándola como «trabajando», sin aviso. El guion de su evaluador (`tools/salida/ev-app.ts`) abrió la app de prueba por segunda vez, no vio la tarjeta en 60 segundos y no cerró esa segunda app: node la esperó para siempre. La salida no cambió desde las 13:15. Tiene que quedar: que Iridium note una corrida que no avanza (sin salida nueva por mucho tiempo, sin confundirla con una prueba lenta), la corte con todo lo que abrió, libere el turno, se lo diga al encargo y le avise al usuario; y que Frentes muestre desde cuándo corre. Al evaluador, que sus guiones cierren también la app que no terminó de abrir y tengan un tope de tiempo.

## T-409 — La prueba del programa del chat falla a veces
Estado: pendiente · Frente: En paralelo · Fecha: 2026-12-31 · Origen: T-391
`tests/e2e/t391-espera-programa.spec.ts`, «el programa del chat del proyecto se dice en su chat y no en el de un frente», falla de a ratos en `dev`: 2 de 3 veces el 2026-12-31. A veces encuentra dos veces «Listo: dejé el estado al día.» (línea 358). Otras, el hilo queda a 95 px del final después de esperar (línea 380): puede ser que lo último del chat quede tapado de verdad, así que hay que mirarlo antes de aflojar la prueba. Lo encontró E-169.
Corregida con T-442 el 2027-01-01, la prueba y lo que quedaba tapado: pasó entera una vez (8 de 8). Falta verla pasar cinco veces seguidas para cerrarlo.

## T-410 — Una imagen citada que falla una vez reintenta
Estado: pendiente · Idea: IA · Fecha: 2026-12-31 · Origen: T-402
En una pregunta de la Bandeja, las dos imágenes que citaba no aparecieron una vez (una de diez corridas parecidas, con la PC cargada). Sospecha sin confirmar: `Capturas` en `Citado.tsx` esconde la imagen hasta volver a abrir la tarjeta si su carga falla una sola vez. Antes de esconderla, tendría que reintentar.
## T-411 — Guardar el arreglo de un plugin quita su error
Estado: pendiente · Frente: Plugins · Fecha: 2026-12-31 · Origen: T-356
Si un plugin con vista propia no carga (un error en su código), guardar el arreglo no quita el cartel ni lo vuelve a montar: hay que tocar Reintentar. Lo vio el evaluador de T-356. Leído en el código: al cambiar su carpeta, Iridium solo vuelve a montar la vista si la página estaba despierta, y una que no cargó ya está cerrada (`Plugins.revisar`, `recargar`).

## T-412 — Las versiones de Iridium no salen a GitHub
Estado: hecho · Frente: Compartir · Fecha: 2026-12-31 · Origen: Q-592
Urgente. Desde el 2026-12-27 ninguna versión sube: la última en GitHub es la 1.19.13, y tu otra PC no puede tener nada posterior. El repaso de `tools/publicar.ts` frena siempre por cuatro guías de la Biblioteca (`estudio-de-juegos`, `graficos`, `ia-de-personajes` y `mundos`): toma palabras comunes de su texto por nombres de otros proyectos. Nada lo avisa: solo queda en `release/publicar.log`. Hay que hacer que una palabra común no frene (el repaso de la Biblioteca ya lo resuelve con sus palabras de siempre), con su prueba, y que Iridium avise cuando una versión no pudo salir. Sin esto las otras PC no reciben Publicar ni la Biblioteca publicada, aunque la publiques.
Hecho el 2026-12-31: una palabra común ya no frena una versión, y un nombre de proyecto de verdad la sigue frenando. También se arregló otro freno que venía después, por el mensaje de la versión. Si una versión no puede salir, Iridium te avisa una vez, con el motivo y qué hacer, y el aviso se va cuando una sale. Un ensayo completo, sin subir nada, terminó bien (`evidencia/T-412.md`). La primera de verdad sale sola unos minutos después de que Iridium se actualice.
## T-413 — Al juntar dos PC, sin listas duplicadas
Estado: pendiente · Idea: IA · Frente: En paralelo · Fecha: 2026-12-31 · Origen: T-385
T-385 arregló las listas que quedaban dos veces al juntar la copia de un frente (D-465). Al juntar con GitHub lo de dos PC (`src/main/infra/sincronia.ts`), `trabajo.md` y `decisiones.md` se siguen uniendo con el `merge=union` de git, sin igualar el final de línea ni frenar los códigos repetidos. Leído en el código, sin reproducirlo: si una PC guarda con el final de línea de Windows y la otra con el de Unix, podría pasar lo mismo. Haría falta reproducirlo y, si pasa, usar ahí la misma unión.

## T-414 — Nombres de pasos cortados fuera de Frentes
Estado: pendiente · Frente: En paralelo · Fecha: 2026-12-31 · Origen: T-398
El cartel «Mientras no estabas» y la lista de lo que se podría repartir todavía cortan el nombre de un paso que nombra otros trabajos: «Paso A (después de y)». T-398 lo arregló solo en Frentes. Usan el texto con que el avance solo reconoce cada paso, que no se puede cambiar: hay que mostrar `entero` (`src/main/core/ruta.ts`), que ya trae el nombre completo, y seguir reconociendo con el de siempre. Se ve en `evidencia/T-398.md` › Fuera de los criterios.

## T-415 — El pie del visor sale con letra de código
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: T-402
Visto al hacer las maquetas de E-161, en `docs/diseno/piezas.css`: el visor con varias imágenes o con una maqueta lleva la clase `.fija` (T-402), y esa clase ya era la letra de código (`code, .fija`). Por eso su pie sale en letra de código y un poco más chico. Darle otro nombre a una de las dos en `piezas.css` (la de la app también) y en `src/renderer/ui/Visor.tsx`; en `pantallas/pregunta-piezas.css` hay un arreglo provisorio que se saca entonces.

## T-416 — Un plugin no puede mostrar un sonido
Estado: pendiente · Frente: Plugins · Fecha: 2026-12-31 · Origen: T-401
El framework dice que un plugin puede mostrar un sonido (`referencias/plugins.md` › Mostrar lo que nombra la IA), pero su página no lo deja: `src/main/plugins/pagina.ts` no entrega archivos de audio ni de video (no están en `TIPOS`) y su política no tiene `media-src`. Sumar los tipos y `media-src` solo para su propio protocolo, con lectura por partes, y una prueba con un sonido de verdad.

## T-417 — La conversación larga no se dibuja entera
Estado: hecho · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Cada mensaje vuelve a dibujar todos los anteriores, y el trabajo de la ventana crece con el largo de la charla (números en `modulos/pulido/auditoria.md` › Lo lento). En `Conversacion.tsx`, `enTurnos` arma objetos nuevos cada vez y `TurnoIa` y `MensajePropio` no están memorizados: conservar los turnos que no cambiaron y memorizar los dos. Se comprueba con `evidencia/E-163/medir.ts conversacion`: con 500 turnos tiene que costar parecido a con 20.
Hecho el 2026-12-31: mandar un mensaje en una charla larga ya no vuelve a dibujar lo anterior. Con 500 turnos, cada mensaje cuesta 196 ms en lugar de 717; sigue siendo 2,4 veces lo que cuesta con 20 (antes, 7).

## T-418 — Los errores se leen sin texto de máquina
Estado: hecho · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Cuando un pedido falla, 21 archivos de la ventana muestran «Error invoking remote method 'revision:eliminar': Error: R-1 ya no está» en vez de «R-1 ya no está». Otros cuatro lo limpian, cada uno con su copia. Limpiarlo una sola vez donde sale todo pedido (`src/preload`), sacar esas cuatro copias y sumar una prueba. La lista, en `modulos/pulido/auditoria.md` › Lo repetido, 2.
Hecho el 2026-12-31: cuando algo falla, se lee solo el motivo, en toda la app y también al responder en la Bandeja.

## T-419 — Git se consulta una vez y a la vista
Estado: hecho · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Después de abrir Archivos una vez, sigue consultando git cada 4 segundos aunque mires otra sección (`useMarcasGit` llama a `useGit(ruta, true)` en `Archivos.tsx`), y la barra y la sección Git consultan cada una por su lado. Que haya un solo lector por proyecto, que lo compartan los tres, y que Archivos deje de pedir cuando no se ve. Se comprueba con `evidencia/E-163/medir.ts disco`, parte `quieta15s`.
Hecho el 2026-12-31: la barra, Archivos y Git comparten una sola consulta, y lo que no se ve no consulta: en 15 segundos, 1 en lugar de 6.

## T-420 — Un cambio ajeno no relee tu Bandeja
Estado: hecho · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Cuando cambia otro proyecto, el que tienes abierto relee y vuelve a dibujar todas sus preguntas; si además abriste Frentes, las lee dos veces. `useLeerPendientes` (`Pendientes.tsx`) depende de la lista entera de proyectos: que dependa solo de lo suyo, que Bandeja y Frentes compartan la lectura y que `Pendiente` no se redibuje si su pregunta no cambió. Se comprueba con `evidencia/E-163/medir.ts bandeja` y `disco`.
Hecho el 2026-12-31: un cambio de otro proyecto ya no relee ni redibuja tus preguntas, y uno de este las lee una sola vez aunque estén abiertas la Bandeja y Frentes.

## T-421 — Una sola pieza para los cuadros
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Hay 23 cuadros que tapan la ventana y cada uno rehace el foco, Esc y el pie: en 17, Tab se sale del cuadro y recorre lo de atrás, y los dos de la demo no se cierran con Esc. Hacer `ui/Cuadro.tsx` (con `useFocoEnVentana`, Esc, el pie y los botones de `Confirmar` de `PanelPlugin.tsx`) y pasar los 23, sin cambiar sus palabras ni el clic afuera. El visor y Ajustes siguen aparte. La lista, en `modulos/pulido/auditoria.md` › Lo repetido, 1.

## T-422 — Los cuadros se cierran y nombran igual
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Con la pieza única hecha, unificar en ella lo que hoy cambia de un cuadro a otro: si un clic afuera cancela, las palabras de los botones y el color del que borra. Va como lo elija el usuario en su pregunta.

## T-423 — Pegar una imagen anda igual siempre
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
En Ideas y en su nota, si el pegado no trae la imagen, Iridium la busca en el portapapeles de Windows (Q-189); en el chat y en la Bandeja no, y no pasa nada. Además el chat toma solo la primera imagen. Un solo `usePegarImagenes` para los cuatro lugares (`Conversacion.tsx`, `Pendiente.tsx`, `IdeasProyecto.tsx`, `NotaDeIdea.tsx`), con un solo paso a base64, el de `ui/hoja.ts`.

## T-424 — Sacar lo que nadie usa
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Dos canales sin nadie que los llame, cuatro clases de estilo y doce declaraciones, cada uno comprobado: la lista está en `modulos/pulido/auditoria.md` › Lo que sobra. `.bloque.con-linea` sale también de `docs/diseno/piezas.css`. Lo que solo usan sus pruebas se mira caso por caso al hacerlo.

## T-425 — Las funciones chicas, en un solo lugar
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Contar en singular o plural está escrito 7 veces, quitar acentos 18, la mayúscula inicial unas 20, la cuenta atrás, 3, y leer un archivo si existe, 5. Llevarlas a `src/compartido/texto.ts`; la cuenta atrás, a `src/renderer/ui/tiempo.ts`. Los lugares, en `modulos/pulido/auditoria.md` › Lo repetido, 5. Quitar acentos no es igual en todos: unos además recortan o sacan símbolos, y eso se conserva.

## T-426 — Un índice de piezas y su aviso
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Para que no se repita: una tabla corta, `docs/piezas-de-codigo.md`, con «para esto, usa esto» (cuadro, menú, visor, pegar imágenes, errores, textos, git), y una sola línea en `AGENTS.md` que la nombra al construir. Una prueba avisa si aparece un `velo` fuera de las piezas, un `normalize('NFD')`, un `plural` propio o un `Error invoking` fuera de su lugar, y si la tabla nombra un archivo que no existe.

## T-427 — Una lectura de git colgada se corta
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Correr git está hecho en 9 archivos, y los que leen (`git.ts`, `sin-armar.ts`, `armados.ts`, `numeros.ts`, `privado-de-la-pc.ts`) no tienen tope de tiempo. Leído en el código, sin reproducirlo: si una lectura se cuelga, la sección Git de ese proyecto espera para siempre, porque las siguientes esperan a esa (`sinApilar`). Un solo `correrGit` en `src/main/infra`, con tope siempre y las opciones que hoy difieren con motivo (escribir, pedir la cuenta de GitHub, clonar) como parámetros.

## T-428 — Las fechas se escriben igual en todos lados
Estado: pendiente · Frente: Pulido · Fecha: 2026-12-31 · Origen: E-163
Los nombres de los meses están escritos en 9 archivos y «hoy, ayer, 5 nov» se arma aparte en unas siete funciones, con diferencias que se ven: «sep» en el celular y en Diseño y «sept» en el resto, «hoy 14:32» en la Revisión y «hoy a las 14:32» en el resto. Llevarlas a `src/compartido/fechas.ts`, que ya usan la PC y el celular; lo mismo con el día en `AAAA-MM-DD` (a mano en 14, con `diaDe` ya hecho) y la duración corta (3). El tamaño de un archivo («3 MB»), hecho en 7, queda en `tamanoLegible` (`src/compartido/tamanos.ts`). De paso, `infra/diseno/papelera.ts:161` usa la hora universal y puede decir el día siguiente: comprobarlo. Los lugares, en `modulos/pulido/auditoria.md` › Lo repetido, 6.

## T-429 — Un encargo abierto no llena la papelera solo
Estado: hecho · Frente: Frentes · Fecha: 2026-12-31 · Origen: D-459
Hecho el 2026-12-31: si falta lugar, Iridium borra solo también las copias del medio de un encargo abierto; la primera y las 2 últimas se quedan siempre (D-467). El aviso de esa noche sí salió, a las 02:26 y una sola vez. Ahora se repite cada 2 horas mientras siga el freno y al reabrir Iridium, y llega al celular. Llega con la próxima versión. Informe: `evidencia/T-429.md`.
El usuario avisó el 2026-12-31 que la papelera se llenó otra vez y que nadie avisa. Un juego estuvo parado de 02:26 a 08:48 con la versión vieja y siguió solo con la 1.20.126, que trae T-407. Queda un hueco: las copias de un encargo abierto no se borran nunca solas, y las nueve de E-134 ocupan unos 11,6 de los 20 GB. Cada vez que vuelve a empaquetar el juego puede sumar 3,5 GB. Falta que las intermedias de un encargo abierto se puedan borrar, y comprobar que el aviso llega.

## T-430 — Una versión lista entra siempre en un plazo
Estado: hecho · Frente: Orden · Fecha: 2026-12-31 · Origen: D-122
El usuario avisó el 2026-12-31 que a veces Iridium nunca se actualiza porque hay IA esperando, y pidió una solución definitiva. Mirado con un evaluador: una IA que solo espera no frena el reinicio; lo frenan los programas de los encargos (casi siempre hay uno; uno colgado estuvo 10 h 34 min) y los commits nuevos, que tapan la versión ya lista. Los encargos no le ceden el paso. Una versión esperó 10 h 46 min y las siguientes, 7 h 36 min. El arreglo de la papelera (T-407) estaba en esa espera, con un encargo frenado por lo que arreglaba.
Hecho el 2026-12-31: una versión lista entra sola aunque haya una corrida de un encargo, que sigue y se retoma. Si en 30 minutos no encontró lugar, nada nuevo empieza hasta que entre. Si en una hora no pudo, un aviso nombra qué falta, con «Actualizar ahora», y los encargos siguen un rato antes de volver a probar. No se reinicia dos veces en menos de 2 horas ni mientras usas Iridium, y la barra de abajo dice qué espera. Informe: `evidencia/T-430.md`.

## T-431 — La papelera no guarda lo que se rehace
Estado: hecho · Frente: Frentes · Fecha: 2026-12-31 · Origen: D-464
Hecho el 2026-12-31: si un encargo va a copiar en cada turno una carpeta pesada que git ignora, Iridium le dice a la IA cuál es, cuánto pesa y cuándo pasarla a lo que se arma, y desde el turno siguiente no se copia más, también con el encargo ya trabajando. Cerca del tope, Frentes › Ahora dice qué encargo ocupa más. Iridium avisa y decide la IA (D-469). Llega con la próxima versión. Informe: `evidencia/T-431.md`.
El usuario preguntó el 2026-12-31 qué sentido tiene la papelera. Lo tiene para lo que git no guarda y una entrega pisa; no para una versión armada, que se vuelve a armar. Un encargo de un juego nombró sus versiones armadas en `cambia` y no en `arma`, y se copiaron 10,9 GB por turno, diez veces, también con T-407. Falta que Iridium lo note y se lo diga a la IA.

## T-432 — Los guiones que abren Iridium terminan siempre
Estado: hecho · Frente: Agentes · Fecha: 2026-12-31 · Origen: T-408
Novedad del framework del 2026-12-31. Al repasar los guiones guardados en git: la mayoría de los que abren la app en `tools/` no la cierran si fallan a mitad o no tienen un tope de tiempo, y unas 80 pruebas de `tests/e2e` no anotan la app apenas se lanza, así que una que no termina de abrir queda viva. Tiene que quedar como `referencias/evaluador.md` › Sus guiones terminan siempre.
Hecho el 2026-12-31: los guiones y las pruebas que abren Iridium cierran siempre todo lo que abrieron, también uno que no terminó de abrir o que no se deja cerrar, y no tocan un Iridium que no es suyo. Cada guion tiene un tope de tiempo: al cumplirse dice en qué paso estaba, cierra y sale con error. Un control avisa si alguien agrega uno que no cumple.

## T-433 — En tu PC, tu Biblioteca es la oficial
Estado: hecho · Frente: Biblioteca · Fecha: 2026-12-31 · Origen: R-251
El cartel «Hay una versión nueva» aparece seguido en la PC desde la que se publica la Biblioteca, y ahí no tendría que aparecer nunca: lo que suma cualquier proyecto de esa PC es la versión oficial. Compara con las entradas que trae la app, que son más viejas que la carpeta.
Hecho el 2026-12-31: en la PC desde la que publicas, el cartel no sale más. Tu carpeta manda: lo que trae Iridium nunca reemplaza ni borra una entrada tuya, y solo suma una que no tuviste nunca. Las que esperaban dejan de esperar solas y su texto queda guardado. En otra PC todo sigue igual.

## T-434 — Correr una medida sin otras pruebas al lado
Estado: hecho · Idea: pedido · Fecha: 2026-12-31
El turno del motor y el de las pruebas pesadas van por separado, así que una medida de fluidez o de tirones de un juego puede correr a la vez que la tanda pesada de otro proyecto. El 2026-12-31, entre las 11:41 y las 11:44, falló así una prueba de tiempo real y frenó una publicación: hubo que repetir media hora de pruebas. Haría falta que `correr` pueda pedir que no haya otra tanda pesada al lado mientras mide (por ejemplo «sola: true»), o que al terminar diga qué otras órdenes corrieron a la vez, para saber si la medida vale.
Hecho con T-464: `correr` con `sola: true` (D-486).

## T-435 — Un pedido anotado no frena los encargos
Estado: hecho · Frente: Ideas · Fecha: 2026-12-31 · Origen: E-181
Lo que Iridium escribe en docs/trabajo.md (un pedido, una idea tuya, aprobar, rechazar, comentar) quedaba sin guardar en git y frenaba los encargos ya terminados. Se guarda solo, y si un juntado espera por cambios sin guardar, el motivo nombra el archivo.
Hecho el 2027-01-01: lo que anotas, apruebas, rechazas o comentas en Ideas, y los pedidos de otros proyectos, quedan guardados solos en git y ya no frenan los encargos. Si Iridium se cierra antes, lo guarda al volver a abrir; si otro descarta sus cambios, la idea vuelve. Llega con la próxima versión. Informe: `evidencia/T-435.md`.

## T-436 — Avisar cuando un juntado queda frenado
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-31
El 2026-12-31 un cambio sin guardar en git frenó hora y media la entrega de dos encargos terminados y solo quedó en el registro. Si un frente lleva más de 10 minutos sin poder juntarse por algo que no se resuelve solo, y nadie trabaja en la carpeta, Iridium avisa en Windows y en el celular, y se ve frenado en Frentes (E-185).
Hecho el 2026-12-31: si un frente lleva más de 10 minutos sin poder juntarse y nadie trabaja en la carpeta, sale un aviso en Windows y en el celular con el porqué, el archivo y cuántos encargos frena. Se repite cada 2 horas y al reabrir Iridium, y se va al resolverse. Mientras tanto se ve frenado en Frentes. Al anotar algo, la IA recibe el recordatorio de guardarlo en git. Llega con la próxima versión. Informe: `evidencia/T-436.md`.

## T-456 — El panel del frente dice qué lo frena
Estado: nueva · Idea: IA · Frente: En paralelo · Fecha: 2026-12-31 · Origen: T-436
En un proyecto que no trabaja por encargos, un frente frenado dice «Frenado: no se puede juntar» en la lista, pero el porqué y el archivo salen solo al pasar el mouse. Al abrir el frente podrían leerse en su panel, como en Frentes › Ahora. Lo vio el evaluador de T-436 (`evidencia/T-436.md`).

## T-451 — Cortar un programa podría llevarse uno ajeno
Estado: nueva · Idea: IA · Fecha: 2026-12-31 · Origen: T-432
Windows guarda el número del padre de cada programa aunque ese padre ya haya terminado, y después reusa el número. Al cortar un programa «con todo lo que abrió» solo por ese dato, uno ajeno puede parecer suyo. Se vio el 2026-12-31 en el guion de un evaluador, que cortó así (probablemente) un proceso de OneDrive. No está comprobado que le pase a `taskkill /T`, que usan la app (consolas, plugins, armados) y `tools/guion.ts`. Hay que mirarlo; si pasa, comparar también la hora en que empezó cada uno, un dato que `src/main/infra/programas.ts` ya lee.
## T-437 — Ver el progreso de lo que corre cada IA
Estado: pendiente · Idea: usuario · Fecha: 2026-12-31

## T-438 — El primero de la fila pierde su turno
Estado: hecho · Frente: Frentes · Fecha: 2026-12-31 · Origen: T-412
Quien pide la carpeta y las pruebas juntas puede esperar horas: E-173 pidió el 2026-12-31 a las 08:35 y a las 14:40 seguía esperando, con unas 40 tandas de otros por delante. Al liberarse las pruebas, Iridium lo elige y empieza a prepararle la carpeta, pero no le reserva las pruebas: si vuelve a mirar en ese rato, se las da a otro, y él no recibe nada ni queda anotado. Comprobado con la fila real sobre `queToca` y `empezarADar`.
Hecho el 2027-01-01: el primero de la fila recibe la carpeta y las pruebas juntas, y mientras Iridium le prepara la carpeta nadie le quita el turno. También lo conserva hasta 5 minutos si solo falta que el chat del proyecto o su propia IA terminen de responder. Si algo sale mal, sigue el próximo. Ya está en tu versión instalada. Por tu pedido se cerró sin la última tanda: tres escenas quedaron sin repetir (2c, 6a y 6b). Informe: `evidencia/T-438.md`.

## T-439 — En Frentes, el ícono de los que esperan
Estado: hecho · Frente: Mapa · Fecha: 2026-12-31 · Origen: R-252
En la lista de Frentes, el que trabaja lleva su ícono y los que esperan no llevan ninguno: «mostrar el icono de espera en las que estén en espera». Además, que al pasar el mouse se entienda que la IA no está corriendo ni gasta: espera Iridium, y la despierta cuando toca.
Lo hace E-190 junto con T-440: E-187, que lo hacía aparte, se canceló en Q-602 y no entró a la app.
Hecho el 2027-01-01: en la lista de Frentes cada uno lleva su marca: la ruedita si su IA trabaja, la consola con sus minutos si corre un programa y su lugar si está en la fila. Al pasar el mouse dice que la IA está apagada y vuelve sola.

## T-440 — Una marca distinta para cada espera
Estado: hecho · Frente: Mapa · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
Solo gira la IA encendida. Un programa corriendo, el que está en la fila y el que no empezó llevan cada uno su marca quieta, en las pestañas, Frentes, el robot, el celular y lo que contesta `frentes_ver`. Detalle: `modulos/paralelo/auditoria-esperas.md` › 1. Que cada marca diga la verdad.
Hecho el 2027-01-01 (E-190): lo único que gira es una IA encendida, en las pestañas, las tarjetas, Frentes, el chat y el celular. El robot cuenta y lista solo esas; los programas y la fila van al lado, en gris. Los de la fila van juntos en el botón «En la fila 3», cada uno con su lugar. Informe: `evidencia/T-440.md`.

## T-441 — La cola del Director: tope, orden y condiciones
Estado: hecho · Frente: En paralelo · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
El Director empieza un encargo ya o lo deja en la cola, la ordena y le pone condiciones; Iridium no abre otro mientras haya varios a medias en la fila. Detalle: `modulos/paralelo/auditoria-esperas.md` › 2. Una cola que se dirige.
Hecho el 2027-01-01 (D-485): la IA del proyecto dirige la cola, y tú también desde Frentes › Ahora. Ahí ves cada fila en el orden en que les toca, cambias el lugar de uno, lo empiezas ya y sueltas lo que esté detenido. Informes: `evidencia/T-441.md` y `evidencia/E-213.md`.

## T-442 — Las pruebas que fallan solas
Estado: hecho · Frente: Orden · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
Solo 13 de 38 corridas de la suite entera salieron en verde; casi siempre fallan las mismas nueve pruebas, por tiempo. Detalle: `modulos/paralelo/auditoria-esperas.md` › 3. Pruebas en las que se puede confiar.
Hecho el 2027-01-01: las pruebas ya no fallan por la carga de la PC; las que miden tiempo van aparte (`pnpm velocidad`) y las largas, en partes. Sin comprobar, por pedido del usuario: las cinco vueltas finales de la suite y la última `pnpm velocidad`. Informe: `evidencia/T-442.md`.

## T-443 — Las pruebas cortas, sin hacer la fila larga
Estado: hecho · Frente: Frentes · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
Hecho el 2027-01-01: unas pruebas que suelen tardar menos de 3 minutos ya no esperan detrás de unas largas: entran al lado, de a una. No entran mientras se mide algo ni con el motor de un juego en uso. Las que abren la app siguen en la fila. Medido, no hacen fallar a las largas, aunque las demoran un poco. Además, si a la copia le falta instalar lo que usa la prueba, la IA se entera antes de esperar (D-488, `evidencia/T-443.md`).
65 de 144 corridas de un día duraron menos de 3 minutos y esperaron detrás de las largas. Un segundo lugar solo para ellas, que se cierra cuando corre una medida (T-434) o el motor. Además, avisar antes de entrar en la fila si a la copia le falta instalar lo que usa la prueba («vitest not found», cinco encargos). Detalle: `modulos/paralelo/auditoria-esperas.md` › 2. Una cola que se dirige.

## T-444 — Resumir antes de llamar al evaluador
Estado: pendiente · Frente: Agentes · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
Con todo guardado en git, la IA de un encargo resume su conversación antes de abrir al evaluador y no a mitad del trabajo: ahorra un 3,7 % medido. Detalle: `modulos/paralelo/auditoria-esperas.md` › 4. Menos tokens por encargo.

## T-445 — Un frente arranca con lo justo
Estado: pendiente · Frente: Agentes · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
Cada encargo nace con unos 46 mil tokens y unos 11 mil son skills, agentes y conectores que su frente no usa. Darle solo los de su trabajo. Detalle: `modulos/paralelo/auditoria-esperas.md` › 4. Menos tokens por encargo.

## T-446 — La segunda vuelta del evaluador, cuando hace falta
Estado: hecho · Frente: Agentes · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
Hecho el 2026-12-31: la otra IA vuelve a mirar una corrección solo si es grande, si ninguna prueba automática la cubre o si cambió datos o fuentes. El informe dice qué se arregló y con qué prueba.
26 de 37 segundas vueltas miraron una corrección de 20 líneas de código o menos. Con una prueba automática que cubra la falla, alcanza con esa prueba. Detalle: `modulos/paralelo/auditoria-esperas.md` › 4. Menos tokens por encargo.

## T-447 — Medir un evaluador más chico en lo chico
Estado: pendiente · Idea: IA · Frente: Agentes · Fecha: 2026-12-31 · Origen: la auditoría de las esperas del 2026-12-31
El evaluador es el 35 % del gasto de los encargos y casi siempre usa el modelo grande. Probar uno más chico en diez encargos chicos, contra el grande, y contar qué deja pasar antes de decidir.
Comentario el 2026-12-31: podemos usar sonnet, el más nuevo es bastante capaz, solo ajustar el modo de razonamiento para las pruebas, creo que podemos conseguir un buen resultado a bajo costo
Respuesta el 2026-12-31: sí, la medición se hace con el Sonnet más nuevo y con más de un nivel de razonamiento, en los mismos diez encargos y contra el modelo grande; con lo que deje pasar y lo que cueste cada nivel, se elige.

## T-448 — Usar la memoria completa en auditorías profundas
Estado: hecho · Idea: usuario · Frente: Paridad · Fecha: 2026-12-31
Hecho el 2027-01-01: al tocar la cuenta de tokens de una conversación está «Memoria completa». Prendida, esa conversación se resume recién cerca del millón en vez de a los 400 mil, desde el próximo mensaje, y la cuenta lo muestra («410k/1M»). Queda con esa conversación al reabrir Iridium; las nuevas, los frentes y el avance solo van siempre con lo normal. Si tu plan no deja pasar de 400 mil, vuelve sola a lo normal y te lo dice. Informe: `evidencia/T-448.md`.
Evaluada el 2026-12-31: chica, del frente Paridad, y va directo a hacerse. El límite de 400 mil no es de Opus: es cuándo resume solo Claude Code, y se puede fijar en cada conversación. Queda un interruptor «Memoria completa», apagado de entrada, sin tocar la configuración de Claude (D-481, E-192).

## T-449 — Que un tropiezo al armar se reintente solo
Estado: pendiente · Fecha: 2026-12-31 · Origen: aviso del usuario en el chat (2026-12-31) · Tamaño: chico, sola
El 2026-12-31 a las 14:48 no se armó la versión nueva: el programa que convierte el ícono (`icon-tool.js`, de electron-builder) se cayó al cerrarse (3221225477), con el ícono ya hecho. Repetido 12 veces, salió bien las 12. Iridium no reintenta un commit que falló hasta que llegue otro. Que vuelva a probar una vez si la falla es de un programa que se cayó y no del código, y dejar el `.ico` ya hecho para no convertirlo en cada armado.

## T-450 — Pedir el informe de avance desde el celular
Estado: pendiente · Frente: Android · Fecha: 2026-12-31 · Origen: aviso del usuario en el chat (2026-12-31)
El usuario pidió el informe desde el celular y el botón «Pedir informe» del chat (T-389, D-441) no está ahí. Sumarlo al chat del proyecto en la app, con de cuándo es el último y si hay novedades. Mientras tanto, pedirlo escribiendo sirve igual. Va después de E-155, que cambia la misma pantalla.

## T-452 — Medidor de contexto en mobile
Estado: nueva · Idea: usuario · Fecha: 2026-12-31

## T-457 — La ventana pide las copias con cada renglón
Estado: hecho · Fecha: 2027-01-01 · Origen: T-455 · Tamaño: mediano, sola
Hecho el 2027-01-01: con varias IA trabajando, la ventana ya no vuelve a pedir lo mismo con cada renglón que escriben. Con cinco a la vez hacía unos 9.600 pedidos por minuto de los encargos, las copias y los chats terminados; ahora solo relee los encargos cada 30 segundos y cuando algo cambia de verdad. Los cambios se ven tan rápido como antes y, si un documento cambia el nombre de un frente, su pestaña se entera sola (`evidencia/T-457.md`).
Con cada renglón de cada IA en paralelo, Iridium avisa y cada parte de la ventana que muestra los frentes vuelve a pedir las copias y los chats terminados (`useParalelo` en `Paralelo.tsx`, `alCambio` en `puente.ts`). T-455 hizo que esos pedidos compartan la lectura y ya no llenan la memoria; falta que no se pidan de más: avisar solo si cambió lo que se muestra y que la ventana junte los suyos.

## T-458 — Que JavaScript limpie antes del techo
Estado: pendiente · Fecha: 2026-12-31 · Origen: T-455 · Tamaño: mediano, sola
El proceso principal cree que puede usar 4,2 GB o más y su memoria real termina en 4 GB: con mucha basura limpia tarde y se cierra. Bajar ese límite con la app andando no hace efecto (medido); solo al abrirla con `--js-flags=--max-old-space-size=…`. Falta ver cómo pasarlo desde los accesos directos, el arranque con Windows y la actualización. No reemplaza a T-455: si lo que llena la memoria está en uso, se cierra igual, antes.
## T-453 — pregunat, los worktrees actuales copian todo el proyecto entero o copian un original y luego hacen delibery de los archivos originales que pide ese agente?
Estado: nueva · Idea: usuario · Fecha: 2026-12-31

## T-454 — f8 dejó de funcionar, dice que iridium no está conectado o algo así
Estado: pendiente · Idea: usuario · Fecha: 2026-12-31
Mirado el 2026-12-31 a las 18:27: Iridium escucha en 127.0.0.1:47321 desde que se reabrió a las 18:20:17. Falta saber si el aviso salió durante el cierre (T-455) o sigue; si sigue, revisar la extensión.

## T-455 — Iridium se cierra solo por falta de memoria
Estado: hecho · Frente: Revisión de la app · Fecha: 2026-12-31
Hecho el 2027-01-01: con varios frentes trabajando, Iridium ya no junta en la memoria las mismas lecturas una y otra vez. Con cinco a la vez quedaban más de 600 MB en uso y ahora quedan unos 96. El cierre se reprodujo con la versión de antes, con el mismo error. Si la memoria vuelve a subir mucho, el registro dice cuánta es y qué se estaba haciendo (`evidencia/T-455.md`).
El 2026-12-31 a las 18:20:11 el proceso principal se cayó por falta de memoria de JavaScript («MarkCompactCollector: young object promotion failed», volcado 7ba401c6), con cinco frentes trabajando. La misma falla está en el volcado del 2026-12-27 a las 13:54 (0ea7922c). En los dos, 1,3 a 1,4 GB eran objetos grandes, de 1,7 a 1,9 GB usados. Falta encontrar qué los llena.

## T-459 — Que las IA no llenen el disco C
Estado: pendiente · Fecha: 2026-12-31 · Origen: T-407 · Tamaño: mediano
El 2026-12-31 el usuario avisó que C se llenaba: 22 GB libres de 446. Temp tenía 43,5 GB en 6827 entradas, 38,7 sin cambios hace más de un día: capturas y copias que dejan las IA y sus evaluadores (`dxjuego` 9,7, `luz_*` unos 17, 686 `playwright-artifacts`). La papelera está bien: 191 GB aparentes, unos 19 reales por los enlaces. Las copias en paralelo no tienen tope: 25,3 GB las de un juego (21,5 una sola) y 11,1 reales las de Iridium. Falta: que cada conversación tenga su carpeta temporal y Iridium la borre al terminar, que avise cuando quede poco lugar y diga qué ocupa, y ver si copias y papelera pueden ir en el disco del proyecto (los enlaces piden que estén en el mismo).

## T-460 — Un Enter rápido al mencionar envía el mensaje
Estado: pendiente · Frente: Biblioteca · Fecha: 2026-12-31 · Origen: T-318
Con un estilo en grande y el teclado, «Mencionar en el chat» lleva el cursor al cuadro de escribir y enseguida lo devuelve al botón. Si en ese instante llega otro Enter, el chat envía lo citado, y nada debería enviarse solo (D-196). Lo mostró `tests/e2e/t318-mencionar-estilos.spec.ts` («con el teclado») el 2026-12-31: falló 1 de 8 veces, con la cita ya enviada en la conversación. Arreglo posible: que citar con el teclado no lleve el cursor al cuadro (`Mencionar.tsx` y el efecto de las citas en `Conversacion.tsx`), en vez de llevarlo y traerlo. Se comprueba con esa prueba repetida.

## T-461 — Un archivo nuevo no aparece en Archivos
Estado: pendiente · Fecha: 2027-01-01 · Origen: E-182 · Tamaño: chico, sola
En la sección Archivos, un archivo creado en una carpeta que ya está desplegada no apareció en el árbol en 12 segundos, así que tampoco su letra de Git. En una carpeta que se despliega después sí está, y la sección Git y el número de la barra lo cuentan. Lo vio el evaluador de E-182 (`evidencia/E-182.md`). Releer las carpetas desplegadas cuando cambia el proyecto, sin plegar nada, con una prueba.

## T-462 — La charla larga todavía cuesta más que una corta
Estado: pendiente · Frente: Pulido · Fecha: 2027-01-01 · Origen: T-417
Después de T-417, con 500 turnos cada mensaje cuesta 196 ms y con 20, 80: 2,4 veces más, y se había pedido parecido. Lo anterior ya no se redibuja, y `contain` y `content-visibility` no sirvieron (log de E-182). Buscar en qué se va la diferencia y decidir si vale la pena. Conviene junto con la tanda 3, que también cambia `Conversacion.tsx`.

## T-463 — El Director conduce los encargos en marcha
Estado: hecho · Frente: En paralelo · Fecha: 2027-01-01 · Origen: D-477
El 2026-12-31 tres arreglos listos pasaron horas en la fila y el chat del proyecto no podía hacer nada: cambiar un encargo no le llegaba a su IA. Primera parte, pedida por el usuario el 2027-01-01 y hecha por el chat del proyecto: la herramienta `encargo` suma escribirle a un frente (y retirar lo que espera), cerrar uno ya juntado y ordenar la fila; y `frentes_ver` dice desde cuándo espera cada uno y cuántas corridas fallaron. Detener la cola, empezar a la fuerza, las condiciones y el tope son de T-441 (E-189).
Hecho el 2027-01-01: si un encargo espera más de una hora o falla dos veces seguidas, Iridium se lo cuenta al chat del proyecto, que decide qué hacer. La corrida que sigue lo espera hasta 10 minutos y después corre sola. El chat también puede pedir unas pruebas sin frenar a los demás. Informe: `evidencia/T-463.md`.

## T-464 — Las pruebas pesadas, de a una por proyecto
Estado: hecho · Frente: Frentes · Fecha: 2027-01-01 · Origen: D-486
Las pruebas de un proyecto dejan de esperar las de otro: cada uno tiene su turno, con un tope de dos proyectos a la vez, y una medida corre sin nada al lado (cubre T-434).
Hecho el 2027-01-01: las pruebas de un proyecto ya no esperan las de otro; corren hasta dos proyectos a la vez. Falta verlo con dos proyectos de verdad: si vuelven las fallas por tiempo, se baja a uno.

## T-465 — Una prueba de conversaciones que falla siempre
Estado: hecho · Frente: Revisión de la app · Fecha: 2027-01-01 · Origen: T-441
Hecho el 2027-01-01: la prueba pasa de nuevo, 10 de 10. Iridium andaba bien: en la app no se podía notar nada. Al volver de un cierre a mitad de turno nunca dijo «usada afuera», y guardaba enseguida que ese turno ya no seguía. Lo roto era la prueba: miraba el archivo antes de que se terminara de escribir (`evidencia/T-465.md`).
E-189 vio el 2027-01-01 que «si Iridium se cierra a la mitad de un turno, al volver la conversación no es usada afuera» (`tests/app-conversacion.test.ts`, de T-184) falla siempre, también en `dev` sin sus cambios. E-188 la había arreglado el 2026-12-31 (T-442) y después entraron los cambios de memoria de E-193 (T-455) en el mismo código. Falta saber si se rompió la prueba o lo que mira.

## T-466 — Ver lo escrito si la PC ganó
Estado: pendiente · Idea: IA · Frente: Android · Fecha: 2027-01-01 · Origen: T-338
Evaluada el 2027-01-01: chico, del frente Android, y puede ir sola. Falta que la pregunta abierta diga que ya se respondió en la PC y que la fila de la Bandeja se abra con lo escrito; el título que asoma se arregla en el mismo paso. Se comprueba en el Android emulado.
Recomendación: aprobar — hoy no se pierde lo que escribiste, pero nada te dice que sigue ahí y parece perdido.
Encontrado al comprobar T-338. En el celular, si mientras escribes una respuesta la pregunta queda contestada en la PC, la pantalla no lo dice. Al tocar Enviar no se pisa nada y la Bandeja avisa «Ya la contestaste en la PC: quedó lo de la PC», pero esa fila no se puede tocar: lo que escribiste vuelve a verse recién después de «Descartar», y nada lo cuenta. Propuesta: que la pregunta abierta diga que ya está respondida y que esa fila se abra con lo escrito. De paso, con la Bandeja desplazada asoma un pedacito de su título sobre el encabezado (también en la 0.27.0).

## T-467 — Las medidas, sin pruebas ajenas al lado
Estado: pendiente · Idea: IA · Frente: Frentes · Fecha: 2027-01-01 · Origen: E-194
Evaluada el 2027-01-01: chico, del frente Frentes, y puede ir sola. Conviene la primera opción: que el resultado de la medida diga cuánto tiempo hubo otras pruebas al lado. Frenar a quien corre por fuera no se puede asegurar.
Recomendación: aprobar — sin ese dato se puede decidir con una medida que salió lenta por otra cosa.
Una medida pedida con `sola: true` solo frena lo que pasa por `correr`. Si otra IA corre pruebas o arma la app por su cuenta, la medida sale más lenta y nadie se entera. En las medidas de T-443 pasó el 26 % y el 8 % del tiempo de dos corridas. Opciones: que Iridium avise en el resultado cuánto tiempo hubo algo por fuera, o que se lo diga a quien lo corre.
## T-468 — Las marcas de espera en los Frentes del celular
Estado: pendiente · Idea: IA · Frente: Android · Fecha: 2027-01-01 · Origen: T-440
Evaluada el 2027-01-01: chico, del frente Android, y puede ir sola. La PC ya sabe cómo está cada uno; falta pasárselo al celular y mostrar la misma marca.
Recomendación: aprobar — desde el celular verías de un vistazo si un frente espera su turno o está quieto de verdad.
En los Frentes del celular, el que trabaja lleva su ruedita, pero el que corre un programa y el que está en la fila no llevan ninguna marca. En la PC sí, desde T-440. Lo vio el evaluador (`evidencia/T-440.md`).

## T-469 — Lo que faltó mirar al guardar ideas
Estado: hecho · Frente: Ideas · Fecha: 2027-01-01 · Origen: T-435
Los dos últimos arreglos de T-435 (la idea repetida si otro le cambia el título antes de guardarse y la perdida si otro usa su mismo número sin guardarlo) tienen pruebas, pero nadie más los miró. Quedan además casos raros: otro trabajo con el mismo número y el mismo título pisa la nota ajena; un corte justo al cambiar el número deja sueltas la nota y las imágenes viejas; y una idea borrada a mano antes de guardarse vuelve a aparecer.
Hecho el 2027-01-02: si de otra PC llega otro trabajo con el mismo número, no se pierde la nota de nadie; un corte al cambiar el número no deja restos; y una idea vuelve aunque otro haya usado su número con un título parecido sin guardarlo. Borrar a mano una idea recién anotada sigue sin alcanzar: se borra desde Ideas (D-496). Informe: `evidencia/T-469.md`.

## T-470 — Correr avisa cuando una orden no anda
Estado: pendiente · Frente: Frentes · Fecha: 2027-01-01 · Origen: E-181
Dos fallas de `correr` que vio la IA de E-181, sin reproducir todavía: una orden que empieza con «(» falla sin avisar, y pedir el resultado mientras otra orden espera muestra el de la corrida anterior sin decirlo. Con lo segundo una IA puede dar por buena una prueba que no corrió. De paso, a la segunda corta se le dice que espera a la larga, cuando también entra si termina la otra corta (T-443).

## T-471 — Tres pruebas de ventana que ya fallaban
Estado: pendiente · Fecha: 2027-01-01 · Origen: T-457 · Tamaño: chico, sola
Vistas el 2027-01-01 al hacer T-457: fallan igual con la versión de antes. `tests/e2e/t382-papelera-llena.spec.ts:213` espera «1 te necesita» y la tarjeta de Inicio dice «Un encargo te necesita»: parece la prueba, que quedó vieja. `tests/e2e/pa9-avance-se-ve.spec.ts:141` espera «2 avanzando solas» y la tarjeta muestra una sola durante 20 segundos: falta saber si el avance solo ya no empieza dos pasos a la vez o si cambió lo que la prueba prepara. Y `tests/e2e/pa8-avance-copias.spec.ts:134` falla de a ratos con la PC cargada, 2 de 5 veces en las dos versiones: el segundo frente empieza en la carpeta y no en su copia.

## T-472 — Un turno para el usuario, y cuándo probar
Estado: en curso · Idea: pedido · Frente: Abrir · Fecha: 2027-01-01
Evaluada el 2027-01-01: grande, del frente Abrir, con cambios en los turnos, el formato de los scripts, la Bandeja y el celular. Va por partes: primero las reglas y las maquetas, que pide ver el usuario antes de construir; después, la construcción. Las reglas y las maquetas quedaron el 2027-01-01 (`modulos/abrir/turno-usuario.md`); la construcción, en cinco pasos, está aprobada (Q-607, D-490). El mismo día se repasaron con lo que sumó el usuario: cada script dice en cuánto se libera, también donde lo cita un pendiente o el chat (E-220).
Recomendación: aprobar — sabrías cuándo probar sin arruinar una corrida de una hora, y la PC quedaría libre para ti cuando la pidas.
El usuario pregunta cómo saber cuándo puede correr sus pruebas y scripts sin interrumpir el trabajo, y cómo pedir un turno para él. Hoy los turnos (carpeta, motor, pruebas pesadas) son solo de las IA: el usuario no puede ponerse en la fila, y el botón de un script no dice si es buen momento.

Por qué importa: en un juego, si abre la versión jugable mientras corre una medición o una publicación, esa corrida se descarta o se niega y hay que repetirla (algunas duran cerca de una hora). Al revés, él prueba con la PC al 100 % y juzga mal la fluidez.

Qué tendría que cambiar:
1. «Quiero probar»: el usuario pide la PC y va primero. Lo que corre termina, no empieza nada pesado de ningún proyecto, y le avisa (también en el celular) cuando está libre, con un tiempo estimado mientras espera. Lo suelta con un botón o al cerrar lo que abrió; si se lo olvida, Iridium le pregunta.
2. Cada script dice qué necesita: nada (una página, un audio), la PC tranquila, o que nadie use el motor. Una línea nueva en el formato de scripts, que escribe la IA.
3. El botón del script lo muestra en el momento: «Podés abrirlo ahora» o «Ahora interrumpe una medición, faltan unos 20 min», con «Avisame cuando se pueda» y «Abrir igual».
4. En la Bandeja, las pruebas que se pueden hacer ya, separadas de las que necesitan la PC libre, para hacer varias seguidas en un mismo turno.

Detener la cola no alcanza: vale para un solo proyecto, lo tiene que pedir por chat y no le avisa a él.

## T-473 — Actualizar Iridium no recrea su acceso directo
Estado: hecho · Idea: pedido · Frente: Compartir · Fecha: 2027-01-01
Hecho el 2027-01-01: si guardas el acceso de Iridium en una carpeta o lo borras, actualizar ya no lo vuelve a poner suelto en el escritorio. Los proyectos con Tauri reciben una novedad para hacer lo mismo.
Evaluada el 2027-01-01: chico, del frente Compartir, y puede ir sola. Mirado en el instalador: con Iridium ya puesto y sin su acceso en el escritorio, lo vuelve a crear salvo que se le diga que es una actualización. La novedad para los proyectos con Tauri va incluida: la falla ya les pasa a tres apps.
Recomendación: aprobar — es un arreglo chico y tu escritorio queda como lo ordenaste.
Si el usuario guarda el acceso de Iridium en una carpeta del escritorio, puede volver a aparecer suelto cuando la versión nueva se instala con Iridium cerrado. Visto en el código, todavía no ocurrido: `tools/actualizar.ps1` corre el instalador con `/S` sin `--updated`, y `electron-builder.yml` tiene `createDesktopShortcut: always`, que lo recrea si falta. Tendría que pasar `--updated` cuando Iridium ya está instalado. Además, la receta «La app de escritorio se pone al día sola» no cubría Tauri: a tres apps les reaparece el acceso en cada actualización porque falta `/UPDATE`. La receta ya se corrigió; falta decidir si va una novedad del framework para los proyectos con Tauri.

## T-474 — Quien mide solo no retiene el motor esperando
Estado: hecho · Idea: pedido · Frente: Frentes · Fecha: 2027-01-01
Hecho el 2027-01-01: una orden que mide sola recibe la carpeta y el motor recién cuando puede arrancar. Mientras espera, los demás los usan; cuando le toca, no empieza otra orden y arranca apenas termina la que corre (D-489).
Evaluada el 2027-01-01: chico o mediano, del frente Frentes, y puede ir sola. La regla ya existe para la orden que espera sin nada en la mano; falla cuando además pide la carpeta. Falta reproducirlo para confirmar por dónde se escapa.
Recomendación: aprobar — ya dejó un motor parado 20 minutos con tres encargos esperando.
Una orden de `correr` con `sola: true` recibió la carpeta y el motor, pero no pudo arrancar porque todavía corrían pruebas pesadas de otro. Se quedó con los dos turnos sin usarlos unos 20 minutos (1/1/2027, de 11:17 a 11:37), con otros tres encargos esperando ese motor desde hacía más de dos horas. Se destrabó cuando el Director retiró el pedido a mano.

Qué tendría que cambiar: que una orden que mide sola reciba la carpeta y el motor recién cuando puede arrancar. Mientras espera a que no corra nada, los demás usan el motor. Para que no quede relegada siempre, cuando le toca por orden no se empiezan otras órdenes pesadas, y arranca apenas termina lo que ya corre.

## T-475 — Que una sección no falle si Iridium está ocupado
Estado: pendiente · Idea: pedido · Fecha: 2027-01-01
Varias secciones de plugins fallan a veces con «no terminó de cargar en 5 s» o «No respondió en 5 s». Del 26/12 al 1/1 el registro lo anota en cuatro plugins distintos, también en livianos. Los 5 segundos parecen contar también lo que tarda Iridium en entregarles los archivos: el proceso principal es el que los lee y los entrega, y el que lleva el reloj.

Medido en un Iridium escondido, con un plugin que trae un archivo de 764 KB: con el procesador al 100 % queda listo en menos de 1,3 s, siempre. Con el proceso principal trabado de a 600 ms tarda de 2,5 a 3,2 s, y una de cinco veces falló con ese mismo mensaje. No está demostrado que sea la causa de las fallas reales, pero el 27/12, unos 20 segundos antes de una, leer la lista de proyectos tardó 8,9 s; y el 1/1, 10 segundos antes de otra, el registro avisó memoria alta (1100 MB).

Qué tendría que cambiar: que el reloj de la carga no cuente el tiempo en que Iridium mismo estuvo trabado, o que reintente solo una vez antes de mostrar la falla y de contarla para apagar el plugin. Y que el registro anote cuánto estuvo trabado el proceso principal cuando un plugin falla por tiempo, para confirmar la causa.

## T-476 — Soltar la carpeta contesta aunque tarde
Estado: pendiente · Idea: pedido · Fecha: 2027-01-01
El 2027-01-01, un encargo que había entregado una carpeta de unos 14 mil archivos pidió soltar la carpeta del proyecto y la herramienta agotó su tiempo sin contestar, cinco veces. Mientras tanto seguía trabajando: un par de minutos después la carpeta ya estaba suelta. Sin respuesta, la IA no sabe si la soltó y vuelve a pedirlo. Tendría que contestar enseguida «se está soltando, termina tu respuesta» y avisar al terminar, como ya hace al pedirla.

## T-477 — No nombrar otros proyectos en documentación compartida
Estado: nueva · Idea: pedido · Fecha: 2027-01-01
Un proyecto cuyo repo va a GitHub tenía en docs/ nombres, carpetas y descripciones de otros proyectos locales del usuario. Para compartirlo hubo que limpiar los documentos y, como el historial conserva las versiones viejas, armar una copia sin historial. Pedido del usuario: que el framework diga, para todos los proyectos, que la documentación que va al repo (docs/, README, AGENTS.md, la ficha) y los mensajes de commit no nombran otros proyectos del usuario, ni sus carpetas ni lo que guardan; si hace falta, «un intento anterior» u «otra herramienta». Así GitHub nunca se entera de los demás proyectos locales. Excepción: Iridium sí se puede nombrar, porque es el marco de trabajo (como nombrar React). Ayudaría que el control avise cuando un documento del repo nombra otra carpeta de PROYECTOS, sin escribir esa lista dentro del repo, y que la regla valga también para las respuestas del usuario que se guardan en docs/respuestas/. Los chats no van al repo: ahí se puede hablar de todo.

## T-478 — «Esperar» no trae otra vez el cartel
Estado: hecho · Frente: Compartir · Fecha: 2027-01-01 · Origen: R-256
Hecho el 2027-01-02: al tocar Esperar, el cartel se cierra y no vuelve. Abajo dice qué falta que termine, e Iridium se reinicia solo cuando no se corta nada. El cartel aparece únicamente si tocas Actualizar o cierras.
El cartel «… están trabajando. Reiniciar las frena» aparece a veces solo y tocar Esperar hace que vuelva a salir; hay que tocar Cancelar. Por confirmar: la ventana cree que ya no trabaja nadie y pide reiniciar, pero el proceso principal cuenta otras conversaciones y pregunta de nuevo. Con Esperar elegido no tiene que volver a preguntar: reinicia cuando de verdad no se corta nada.

## T-479 — Al compartir, elegir a dónde va
Estado: pendiente · Frente: Android · Fecha: 2027-01-01 · Origen: Q-566
Compartir desde otra app es más rápido que anotar a mano, pero no se entiende a dónde fue lo guardado. El usuario lo quiere como WhatsApp: al compartir se abre la app, muestra qué tienes en la mano y te deja elegir a quién enviarlo: un proyecto, o algo general, como el repositorio de enlaces para revisar.

## T-480 — Una prueba del aviso que a veces se cuelga
Estado: pendiente · Fecha: 2027-01-01 · Origen: E-192 · Tamaño: chico, sola
El 2027-01-01, en E-192, la prueba de `tests/e2e/i6-uso.spec.ts` «un proyecto que no está a la vista avisa cuando termina» (H-13) se colgó una vez al correr con otras, sin que fallara ninguna comprobación. Repetida tres veces, pasó. No se encontró la causa. Puede ir en el mismo encargo que T-471.

## T-482 — El otro proyecto pierde un lugar al ordenar
Estado: pendiente · Frente: En paralelo · Fecha: 2027-01-01 · Origen: D-484
Visto en E-213. Al pasar primero un encargo, el reparto le da el lugar del que estaba antes; cuando ese recibe su turno, los demás se vuelven a acomodar por hora de llegada. Así, en la fila del motor uno de otro proyecto puede quedar un lugar más atrás, y lo mismo la corrida que pidió el chat. D-484 dice que ordenar no le quita el lugar a otro proyecto. La pantalla y `frentes_ver` ya muestran el orden en que de verdad les toca; falta que el reparto respete el lugar. Está en `pedidos` y `conPrioridad`, de `core/encargos.ts`.
## T-481 — El gesto Atrás que a veces no vuelve
Estado: pendiente · Frente: Android · Fecha: 2027-01-01 · Origen: E-155
En el teléfono emulado, el primer gesto Atrás después de emparejar no volvió a la lista dos veces el 2027-01-01 (12:22 y 16:35). A las 16:35 Android aceptó el gesto y la app siguió en el proyecto. Después, 88 gestos seguidos anduvieron. Falta saber si el gesto llegó a la app (`handleOnBackPressed`) o se perdió en el emulador: si llegó, también puede pasar en el celular del usuario. Lo medido, en `modulos/android/estado.md` › Log de iteraciones.

## T-483 — La IA decide qué muestra un pendiente
Estado: hecho · Idea: usuario · Frente: Preguntas · Fecha: 2027-01-01
Evaluada el 2027-01-02: mediano, del frente Preguntas, y conviene hacerlo dentro de PR-I10 (E-183), que ya empezó por lo que no depende de esto. Cambia D-332 y D-424, por eso la forma se elige en Q-609. Lo medido y las reglas de hoy, en su nota.
Recomendación: aprobar — en el pendiente sale lo que la IA eligió, en su lugar y con su nombre, y deja de aparecer lo que Iridium adivina mal.
Hecho el 2027-01-02: la IA dice qué se ve arriba, en cada casilla y en cada opción, y solo eso aparece; al anotarla, Iridium le contesta qué se va a ver y qué no encontró. Las preguntas ya abiertas se ven como antes hasta que las contestes (PR-I10).

## T-484 — Frenar tras una nota no pliega los comandos
Estado: pendiente · Frente: Paridad · Fecha: 2027-01-01 · Origen: T-350
Visto el 2027-01-01 en E-155: en la PC, si frenas a la IA justo después de una nota y sin que haya respondido, los comandos igual quedan plegados en «Proceso». En el celular ya quedan a la vista. Que la PC haga lo mismo.

## T-485 — El color de acento, también en el celular
Estado: nueva · Idea: IA · Frente: Android · Fecha: 2027-01-01 · Origen: T-350
El acento que eliges en Ajustes de la PC no llega al celular, que siempre usa el celeste de fábrica. Visto el 2027-01-01 al comparar los dos chats.

## T-486 — Una carpeta temporal para cada frente
Estado: pendiente · Frente: Frentes · Fecha: 2027-01-02 · Origen: E-213
Visto en E-213 el 2027-01-01: dos IA usaron los mismos nombres de archivo en la carpeta temporal y un guion de un frente corrió en la copia de otro; se deshizo sin que quedara nada. Que cada copia abra su IA con una carpeta temporal propia. Además, el 2027-01-02 un cierre anormal dejó viva unos 10 minutos la prueba que un evaluador había lanzado directo desde su consola, al lado de una medida de otro proyecto: al reabrir, cerrar lo que quedó huérfano en las copias.

## T-487 — Una prueba que también pide elegir
Estado: pendiente · Frente: Preguntas · Fecha: 2027-01-02 · Origen: R-257
Hoy una Q-n es una prueba (solo casillas) o una decisión (solo opciones). Si hay que probar algo y después elegir, la IA escribe la elección como una casilla («¿lo prefieres con o sin cada uno?»), que solo se puede marcar o no. Que una misma pregunta lleve las casillas de lo que se prueba y, aparte, lo que se elige o se cuenta, en la PC y en el celular.

## T-488 — Quién encierra el mouse
Estado: pendiente · Fecha: 2027-01-02 · Origen: el chat del 2027-01-02 · Tamaño: chico
A veces el mouse queda atrapado en un cuadrado invisible. En el código de Iridium no hay nada que lo encierre; la sospecha, sin confirmar, es un programa que se abre sin verse, como el motor de un juego. Hay una trampa (`tools/trampa-mouse.ps1`) que anota quién es en `tools/salida/trampa-mouse.log`. Cuando haya un caso, leer ese registro y arreglar la causa.

## T-489 — Una prueba puede mezclar opciones, casillas y notas
Estado: pendiente · Idea: pedido · Frente: Preguntas · Fecha: 2027-01-02
Evaluada el 2027-01-02: mediano, del frente Preguntas. Es lo mismo que T-487, que salió de tu R-257, más la escala de 1 a 5 y elegir varias. Va en el mismo encargo, E-242.
Recomendación: aprobar — hoy contestas en una nota lo que debería ser un clic. Aprobada por la IA, con tu permiso del chat.
Hoy una prueba solo lleva casillas. Cuando lo que se pregunta es «¿con cuál de las cuatro te quedas?», la IA escribe «Una me gusta: ¿cuál?» y el usuario contesta en una nota. Haría falta que cada punto elija su forma: sí o no, una de varias, varias, una escala de 1 a 5 («le falta» a «le sobra») o texto. Ya hay trabajo en marcha sobre qué muestra un pendiente; esto es lo que le falta a un proyecto con cosas que se ven y se oyen.

## T-490 — Videos y sonidos a la vista en un pendiente
Estado: pendiente · Idea: pedido · Frente: Preguntas · Fecha: 2027-01-02
Evaluada el 2027-01-02: mediano, del frente Preguntas. Casi todo ya estaba aprobado en Q-596 (T-401). Lo nuevo: repetir y pasar cuadro por cuadro, que va en E-241 (PR-I11), y las versiones de un sonido al mismo volumen, que va con Comparar (PR-I12).
Recomendación: aprobar — suma poco a lo que ya se construye y es lo que hace falta para juzgar una animación o un sonido. Aprobada por la IA, con tu permiso del chat.
La IA cita un video y el usuario tiene que ir a buscarlo. Que se vea en la tarjeta, al lado del punto que lo nombra, con repetir, cámara lenta y cuadro por cuadro. Dos videos a la vez, sincronizados, para comparar. Un sonido, con su botón, y las versiones de un mismo sonido al mismo volumen.

## T-491 — Comentar un segundo de un video
Estado: pendiente · Idea: pedido · Frente: Revisión de la app · Fecha: 2027-01-02
Evaluada el 2027-01-02: mediano, del frente Revisión. Necesita que los videos se vean en Iridium, así que va detrás de E-241. Encargada en E-245.
Recomendación: aprobar — un comentario con el momento exacto le ahorra a la IA adivinar de qué cuadro hablas. Aprobada por la IA, con tu permiso del chat.
Con F8 sobre un video, que el comentario lleve el segundo y el cuadro, y una marca sobre la imagen. «Acá la muñeca se quiebra» vale mucho más con el momento exacto.

## T-492 — Los plugins leen modelos, sonidos y videos
Estado: pendiente · Idea: pedido · Frente: Plugins · Fecha: 2027-01-02
Evaluada el 2027-01-02: mediano, del frente Plugins. No es un permiso nuevo: lee solo lo que ya aprobaste en su ficha. Incluye T-416. Encargada en E-244.
Recomendación: aprobar — partir un modelo en veinte textos es un rodeo por un límite de Iridium, y el framework ya prometía mostrar un sonido. Aprobada por la IA, con tu permiso del chat.
Un plugin solo lee textos de hasta 2 MB. Un modelo 3D de 30 MB se parte en veinte textos para poder mostrarlo, y un sonido no se puede mostrar. Que lea archivos de cualquier tipo del proyecto, dentro de lo que el usuario aprobó, y que su página reproduzca audio y video.

## T-493 — Un plugin abre otro y contesta un pendiente
Estado: pendiente · Idea: pedido · Frente: Plugins · Fecha: 2027-01-02
Evaluada el 2027-01-02: mediano, del frente Plugins. Con un límite (D-494): el plugin deja marcada la opción y la respuesta la envías tú. Va detrás de E-242 y E-244. Encargada en E-246.
Recomendación: aprobar — eliges donde estás mirando, sin buscar el mismo nombre en otra pantalla. Aprobada por la IA con ese límite, con tu permiso del chat.
Una galería de fichas quiere abrir el modelo en la sección que lo muestra en 3D. Y cuando el pendiente dice «elige una», que el botón esté en la galería y deje la respuesta escrita.

## T-495 — Abrir en el celular lo que nombra una pregunta
Estado: nueva · Idea: IA · Frente: Preguntas · Fecha: 2027-01-02 · Origen: PR-I10
En la PC, lo que nombra el texto de una pregunta (un documento, una imagen, un sitio) es un enlace que se abre. En el celular es texto, hasta un sitio. Lo vio el evaluador de PR-I10; antes tampoco se abría.
## T-496 — Cerrar un encargo se cuelga con muchos archivos ignorados
Estado: en curso · Frente: En paralelo · Fecha: 2027-01-02 · Origen: E-183
Visto el 2027-01-02: con E-183 terminado, `turno` y `encargo_cerrar` no contestaron en el minuto que espera la herramienta (al menos seis veces cada una), e Iridium quedó usando unos 4 núcleos, con la memoria de 1 a 2 GB. Causa, confirmada al cerrar E-183 (sin esa carpeta contestó al primer intento), y encargado en E-253: los dos llaman a `sinNombrar` (`src/main/infra/pesados.ts`), que compara de a uno con el proyecto cada archivo que git ignora en la copia; ahí había unos 62 mil en `movil/.herramientas` (Gradle, el SDK de Android y Java), que hacen falta para armar la app del celular. Lo nombrado en `seQuedan` se filtra recién después de comparar, y un intento nuevo no corta el anterior. Arreglarlo: saltear antes lo que se queda, no comparar herramientas que se bajan, no sumar intentos del mismo encargo y contestar antes del minuto diciendo qué falta. Conviene antes de E-221 y E-228, que también arman la app del celular en su copia.

## T-497 — Los tipos del celular dan un error
Estado: pendiente · Frente: Android · Fecha: 2027-01-02 · Origen: E-183
Lo vio E-183 el 2027-01-02: los tipos de `movil/` dan un error en `src/compartido/biblioteca.ts`, línea 4, que importa `./buscar-palabras.ts` con la extensión. `pnpm typecheck` del proyecto no lo marca. Ver si se saca la extensión (las herramientas que corren con `--experimental-strip-types` pueden necesitarla) o si se permite en la configuración de `movil/`, y que una prueba o el control lo mire.
