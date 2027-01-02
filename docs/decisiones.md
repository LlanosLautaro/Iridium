# Registro de decisiones

> Cada decisión relevante, con su contexto y su porqué. Las decisiones no se borran: si una cambia, se agrega una nueva que la reemplaza y se marca la anterior como "reemplazada por D-XXX".

> **Ámbito:** "general" si afecta al proyecto completo, o el nombre del módulo. Una decisión de un módulo que cambia algo del núcleo (design system, arquitectura, perfil) es de ámbito general.

## Índice
| ID | Fecha | Ámbito | Hito/paso | Decisión | Estado |
|---|---|---|---|---|---|
| D-001 | 2026-10-21 | general | 0 | Consolidar en este proyecto las ideas de desarrollo con IA | vigente |
| D-002 | 2026-10-21 | general | 0 | "Centro de Desarrollo" queda como nombre provisorio | reemplazada por D-033 |
| D-003 | 2026-10-21 | general | 0 | El puente PC–celular es un módulo de este proyecto, para que lo usen otros | reemplazada por D-005 |
| D-004 | 2026-10-21 | general | 0 | Plan de desarrollo propio: exploración y definición más a fondo | vigente |
| D-005 | 2026-10-21 | general | 1 | El puente PC–celular es LocalSend más un envío automático desde la PC | vigente |
| D-006 | 2026-10-21 | general | 1 | El Centro es una app propia para dirigir, con Claude Code (Agent SDK) como motor | vigente (ajustada por D-015) |
| D-007 | 2026-10-21 | general | 1 | El Agent SDK se usa directo, pero aislado en un solo lugar de la app | vigente |
| D-008 | 2026-10-21 | general | 1 | El plan se ve como un gráfico de fases y pasos leído de `docs/`; sin kanban ni canvas por ahora | vigente |
| D-009 | 2026-10-21 | general | 1 | La guía de hitos suma las mejoras 1 a 6 tomadas de otros métodos | vigente |
| D-010 | 2026-10-21 | general | 1 | Bandeja propia de pendientes; las `Q-n` suman tipo y si frenan; pruebas y tareas como listas | vigente (ajustada por D-022) |
| D-011 | 2026-10-21 | general | 1 | Diseño: lienzo y biblioteca propios sobre `DESIGN.md`, armados con lo que ya existe | vigente |
| D-012 | 2026-10-21 | general | 1 | Revisión de la app: extensión del navegador, comentarios en archivos planos | vigente |
| D-013 | 2026-10-22 | general | 1 | El gestor anterior queda solo con mantenimiento hasta que el Centro lo cubra | vigente |
| D-014 | 2026-10-22 | general | 1 | Skills locales donde la licencia lo permite; las de Anthropic que no se pueden copiar, desde la cuenta | vigente |
| D-015 | 2026-10-22 | general | 2 | Una sesión de IA por proyecto; varios proyectos trabajando a la vez | vigente (ajustada por D-021) |
| D-016 | 2026-10-22 | general | 2 | El MVP es dirigir proyectos conversando con la IA: cinco funcionalidades, once casos | vigente |
| D-017 | 2026-10-22 | general | 2 | El Centro y el Gestor conviven hasta que el Centro lo cubra | vigente |
| D-018 | 2026-10-22 | general | 2 | El Centro también edita las skills y la guía de hitos | vigente |
| D-019 | 2026-10-22 | general | 3 | Formato de `docs/` para el Centro: portón como lista, estados con palabras fijas, `Tipo:` en las `Q-n` y pruebas con casillas | vigente |
| D-020 | 2026-10-22 | general | 4 | Marco de la app: barra lateral de íconos, barra de sesiones arriba, conversación al centro y «Seguí» para arrancar | vigente (ajustada por D-022) |
| D-021 | 2026-10-23 | general | 4 | La IA trabaja sin pedir permisos ni quedarse esperando: lo que necesita del usuario lo deja como `Q-n` y cierra | vigente |
| D-022 | 2026-10-23 | general | 4 | Pendientes por proyecto con el contexto completo, avisos dentro de la app y Proyectos en una sola grilla | vigente (ajustada por D-034) |
| D-023 | 2026-10-23 | general | 4 | El uso de la suscripción y el contexto de cada sesión, siempre a la vista | vigente |
| D-024 | 2026-10-23 | general | 4 | El botón «Detener» la IA entra al MVP | vigente |
| D-025 | 2026-10-23 | general | 5 | La frontera con el motor: una interfaz propia, sesiones en *bypass* con la instrucción del Centro, y Detener que no cuenta como error | vigente |
| D-026 | 2026-10-23 | general | 5 | El código del Gestor se copia al Centro, no se comparte como paquete | vigente |
| D-027 | 2026-10-23 | general | 5 | Una conversación usada hace poco fuera del Centro se avisa antes de retomarla | vigente |
| D-028 | 2026-10-23 | general | 5 | El Centro se construye con Electron, TypeScript y React | vigente |
| D-029 | 2026-10-23 | general | 6 | Dirección visual: cálida y tranquila, solo tema oscuro, design system propio con `impeccable` | vigente |
| D-030 | 2026-10-23 | general | 6 | Mundo visual «Manual con pestañas»: el color es del hito y el estado se marca con la forma de la línea | reemplazada por D-031 |
| D-031 | 2026-10-23 | general | 6 | La forma de VS Code con grises cálidos; la conversación sola y el mapa en un panel desplegable | vigente (colores reemplazados por D-032) |
| D-032 | 2026-10-23 | general | 6 | Estilo «F4 Tarjetas»: casi negro con verde de fósforo, Chakra Petch y tarjetas suaves | vigente |
| D-033 | 2026-10-23 | general | 6 | La app se llama «Iridium» | vigente |
| D-034 | 2026-10-23 | general | 6 | En Proyectos, el estado de cada tarjeta va con ícono y palabra, sin color propio | vigente |
| D-035 | 2026-10-23 | general | 6 | El Mapa muestra el estado del proyecto y Docs es un lector liviano | vigente |
| D-036 | 2026-10-23 | general | 7 (I-1) | La app de uso diario es una carpeta con el ejecutable y un acceso directo, sin instalador | vigente |
| D-037 | 2026-10-24 | general | 7 (I-2) | Cada sesión de la IA se cierra al terminar su turno y se reabre con la misma conversación | vigente |
| D-038 | 2026-10-24 | general | 7 (I-2) | Sin rechazo automático de permisos: en *bypass* el SDK no los consulta | vigente |
| D-039 | 2026-10-25 | general | 7 (I-3) | Lo guardado «a medias» queda en los datos de Iridium, fuera del proyecto | vigente |
| D-040 | 2026-10-28 | general | 7 (I-3) | Nueva abre una conversación en blanco; no arranca Seguí sola | vigente |
| D-041 | 2026-10-28 | general | 7 (entre I-3 e I-4) | Tres paneles: secciones del proyecto, vista principal y conversación; barra de título propia | vigente |
| D-042 | 2026-10-28 | general | 7 (I-4) | Archivos colorea el código con un lector propio y un color nuevo del design system para las cadenas | vigente |
| D-043 | 2026-10-28 | general | 7 (I-4) | Un proyecto abre en sus pendientes y scripts; los scripts son botones (C-11 entra al MVP); las pestañas de los proyectos abiertos quedan | vigente |
| D-044 | 2026-10-28 | general | 7 (I-4) | Los scripts van en lista después de los pendientes y vuelven a tener su sección; los detalles de una pregunta, plegados | vigente (los scripts de la entrada, reemplazados por D-125) |
| D-045 | 2026-10-28 | general | 7 | La conversación muestra el contexto y elige el modelo y el esfuerzo; el uso queda en la barra de estado | vigente |
| D-046 | 2026-10-28 | general | 7 | La Revisión de la app entra al MVP, antes de I-5 e I-6, como módulo | vigente |
| D-047 | 2026-10-28 | Revisión | 7 (módulo, pasos 2 y 3) | La Revisión sirve en web y en Electron desde el principio, con la misma extensión | vigente |
| D-048 | 2026-10-28 | Revisión | 7 (módulo, paso 5) | Los comentarios viven en `docs/revision/`; la IA se entera por la instrucción y la guía | vigente |
| D-049 | 2026-10-29 | Revisión | 7 (módulo, paso 6) | El modo comentar se prende con F8, sin barra sobre la app | vigente |
| D-050 | 2026-10-29 | Revisión | 7 (R-I1) | La extensión pide permiso sobre todos los sitios, solo para la captura | vigente |
| D-051 | 2026-10-29 | Revisión | 7 (entre R-I1 y R-I2) | La Revisión es la norma en las apps Electron; el ayudante se adelanta | vigente |
| D-052 | 2026-10-29 | Revisión | 7 (después de R-I3) | La Revisión también en las versiones armadas de Iridium y otra app | vigente (punto 5, cerrado por D-053) |
| D-053 | 2026-10-29 | general | 7 (Q-70, Q-71) | otra app instalada sin Revisión; una pregunta acepta una sola opción y pasos numerados | vigente |
| D-054 | 2026-10-29 | general | 7 (Q-72) | Iridium se prepara para compartir en una iteración corta después de I-6 | vigente |
| D-055 | 2026-10-29 | general | 7 | La guía `hitos-desarrollo-app` pasa al formato 2026-10-29 con las mejoras pendientes | vigente |
| D-056 | 2026-10-29 | general | 7 (Q-74) | «Aprobada provisional»: se sigue como si funcionara y la prueba a mano queda anotada | vigente |
| D-057 | 2026-10-29 | general | 7 (Q-73) | El código de Iridium va público en GitHub, con `docs/` hablando solo de Iridium | vigente |
| D-058 | 2026-10-29 | general | 7 (Q-75) | Git como el control de código de VS Code, y si el repositorio está en GitHub | vigente |
| D-059 | 2026-10-29 | general | 7 (I-6) | El contexto de una conversación guardada se lee de su historial; el uso, el modelo, los avisos y el cierre, como se construyeron | vigente |
| D-060 | 2026-10-30 | general | 7 (Q-77, R-3) | Lo escrito no se pierde, se vuelve al último proyecto, el contexto como círculo y un chat en la vista de Proyectos | vigente |
| D-061 | 2026-10-30 | general | 7 | El chat se lee de un vistazo: lo tuyo en burbuja, el proceso de la IA aparte de su respuesta | vigente |
| D-062 | 2026-10-30 | general | 7 | Ajustes del uso diario: Responder dentro del proyecto, el nombre de la ficha, las pruebas sin quitar el foco y el Gestor descontinuado | vigente |
| D-063 | 2026-10-30 | general | 7; al procesar Q-79, Q-80 y Q-81 | Frentes en paralelo después del núcleo, y Postergar una prueba con un botón | vigente |
| D-064 | 2026-10-30 | Skills | módulo Skills, paso 2; al procesar Q-83 | Skills: ver, editar con la IA y poner al día proyectos; elegir por proyecto, después | vigente |
| D-065 | 2026-10-30 | Apariencia y ajustes | módulo Apariencia, paso 2; al procesar Q-84 | Ajustes como ventana flotante con nombre, IA, tono y tema | vigente |
| D-066 | 2026-10-30 | general | módulo Apariencia, paso 6; al procesar Q-85 y Q-86 | Dos temas oscuros: Iridium (el de siempre) y Carbón | reemplazada por D-104 (con DI-I1) |
| D-067 | 2026-10-31 | Apariencia y ajustes | módulo Apariencia, paso 7 (AP-I1) | Cómo se construyó AP-I1: los ajustes viajan con las preferencias y «Normal» es el estilo de Claude Code | vigente |
| D-068 | 2026-10-31 | Skills | módulo Skills, pasos 4 y 5; al procesar Q-89 | Skills: el chat de `Skills` al lado, y los atrasados por la fecha de formato que ya anota cada proyecto | vigente |
| D-069 | 2026-10-31 | general | módulo Compartir, paso 1; al procesar Q-90 | Compartir, por ahora solo para el usuario: GitHub privado, actualización al cerrar e iniciar sesión desde Iridium | vigente |
| D-070 | 2026-10-31 | general | módulo Compartir, paso 3; al procesar Q-91 y Q-92 | Las versiones se arman en la PC y GitHub guarda el código: `dev` para trabajar, `main` para lo que está en uso | vigente |
| D-071 | 2026-11-01 | Compartir | módulo Compartir, paso 7; al procesar Q-99 | Iridium ofrece armar la versión nueva cuando hay commits sin armar; no arma solo | vigente |
| D-072 | 2026-11-01 | general | 7, entre iteraciones; a pedido del usuario | Las pruebas abren Iridium fuera de la pantalla | vigente |
| D-073 | 2026-11-01 | Revisión | 8, entre tandas; pedido de otra app (D-086 y Q-70 A), hecho desde el proyecto de otra app a pedido del usuario | El ayudante de la Revisión entra también en una interfaz propia, sin captura ni texto si la app lo pide | vigente |
| D-074 | 2026-11-01 | general | 8, entre tandas; pedido del usuario | Una copia de prueba a mano para un conocido, sin esperar a Compartir | vigente |
| D-075 | 2026-11-01 | general | 8, tanda 6 (Defecto 20, Q-107 A) | Los radios y las sombras sueltos pasan a los tokens del design system | vigente |
| D-076 | 2026-11-02 | general | 8, tanda 6 (Defecto 6, Q-107 A) | Los fusibles de Electron: sin correr como Node ni `NODE_OPTIONS`; `--inspect` queda para las pruebas | vigente |
| D-077 | 2026-11-02 | general | 9 (Q-109) | Iridium sigue sin número de versión por ahora: fecha y commit | vigente |
| D-078 | 2026-11-02 | general | 9 (Q-110) | Volver atrás es armar la versión anterior, con `pnpm volver` | vigente |
| D-079 | 2026-11-02 | general | 10 (Q-112) | Los frentes que siguen: Inicio, después Diseño y Capacidades | vigente |
| D-080 | 2026-11-04 | general | 10 (Q-116) | La carpeta para compartir explica Iridium por dentro e instala el comprobador de preguntas | vigente |
| D-081 | 2026-11-04 | general | 10 (Q-117) | La sección Git crea el repositorio y lo publica en GitHub, con la sesión de GitHub de git | vigente |
| D-082 | 2026-11-04 | general | 10 (Q-119) | El repo de Iridium no nombra los otros proyectos del usuario | vigente |
| D-083 | 2026-11-04 | general | 10 (Q-120) | Ideas y Skills viven en una carpeta «Iridium» aparte de los proyectos | reemplazada en parte por D-087 (dónde) |
| D-084 | 2026-11-04 | general | 10 (Q-121) | Al terminar la limpieza, el repo empieza de nuevo con un solo commit | vigente |
| D-085 | 2026-11-04 | general (Compartir) | 10, a pedido del usuario | Las copias compartidas se actualizan solas desde las versiones publicadas en GitHub | vigente |
| D-087 | 2026-11-04 | general | 10 (Q-125) | Ideas y Skills viven en `.iridium`, dentro de la carpeta de proyectos, como un vault | vigente |
| D-086 | 2026-11-04 | general | 10 (Q-124) | Una skill «iridium» viaja con Iridium y se carga solo en sus conversaciones, con la guía de hitos si falta | vigente |
| D-088 | 2026-11-05 | Revisión | 10 (R-9) | Un comentario de la Revisión se cierra solo cuando está hecho; lo que queda para después es «anotado» | vigente |
| D-089 | 2026-11-05 | general | 10 (R-7, R-8), a pedido del usuario | El menú del clic derecho en la tarjeta, Nuevo proyecto, y las ideas y las skills de cada proyecto | vigente (el punto 3, reemplazado por D-101) |
| D-090 | 2026-11-05 | general | 10 (R-10) | Eliminar un proyecto desde el menú de la tarjeta, con confirmación y a la papelera | vigente |
| D-091 | 2026-11-05 | general | 10, a pedido del usuario (y Q-131) | Un frente «Orden» con prioridad máxima: auditoría, un solo modelo y la UX rehecha; las funciones nuevas esperan | vigente |
| D-092 | 2026-11-05 | general | 10, a pedido del usuario | La guía de hitos y la skill de Iridium se funden en un solo marco, el de Iridium, con un control de formato | vigente |
| D-093 | 2026-11-05 | general | 10, frente Orden (Q-132) | El marco de Iridium vive solo dentro de Iridium; afuera no hay marco | vigente |
| D-094 | 2026-11-06 | general | 10, frente Orden, paso 2 (Q-133) | Las ideas y los pendientes de la IA van en una sola lista, «Trabajo» | vigente |
| D-095 | 2026-11-06 | general | 10, frente Orden, paso 2 (Q-134) | Siguen el marco las carpetas con `docs/estado.md`; las demás son carpetas simples hasta que se sumen | vigente |
| D-096 | 2026-11-06 | general | 10, frente Orden, paso 2 (Q-135) | La ronda de UX se hace al terminar cada frente y cada cinco comentarios de la Revisión juntados | vigente |
| D-097 | 2026-11-06 | general | 10, frente Orden, paso 4 (Q-137) | Lo que espera del usuario se llama «Bandeja de entrada» | vigente |
| D-098 | 2026-11-06 | general | 10, frente Orden, paso 4 (Q-136) | La conversación queda siempre a la vista, más angosta | vigente |
| D-099 | 2026-11-06 | general | 10, frente Orden, paso 4 (Q-139) | El marco se llama «framework» | vigente |
| D-100 | 2026-11-06 | general | 10, frente Orden, paso 6 (Q-140) | El ámbar es solo para lo que frena y el botón principal es claro | reemplazada en parte por D-197 (el color ya no es solo para avisar) |
| D-101 | 2026-11-07 | general | 10 (R-14) | Nuevo proyecto arma la plantilla básica, sin la IA | vigente |
| D-102 | 2026-11-07 | general | 10, a pedido del usuario | Diseño pasa adelante, como un «Claude Design» dentro de Iridium, y la dirección visual cambia a negro | vigente |
| D-103 | 2026-11-07 | general | 10, frente Diseño, paso 1 (Q-147 y Q-148) | El mínimo de Diseño empieza por las piezas compartidas, y el negro va sin acento | reemplazada en parte por D-197 (el negro lleva un acento elegible) |
| D-104 | 2026-11-07 | general | 10, frente Diseño, paso 4 (Q-149) | Un solo tema: el negro reemplaza a Iridium y Carbón | vigente |
| D-105 | 2026-11-07 | general | 10, frente Diseño, paso 4 (Q-150) | Las pantallas de Diseño son maquetas HTML que escribe la IA, y se comentan con F8 | vigente |
| D-106 | 2026-11-08 | general | 10, frente Diseño, pasos 4 y 5 (Q-151) | Primero la sección, después el rediseño de Iridium en maquetas; miniaturas en un iframe aislado y la grande en un webview | vigente |
| D-107 | 2026-11-08 | Diseño | 10, frente Diseño, paso 7 | DI-I1 se prueba sobre las maquetas de Iridium (DI-I2), no en un proyecto aparte; el marco de las maquetas lo arma `piezas.js` | vigente |
| D-108 | 2026-11-09 | Diseño | 10, frente Diseño, paso 7 (DI-I2) | Diseño: sin ruido; lo que anda no se anuncia | reemplazada en parte por D-197 (los estados de las tarjetas, con color) |
| D-109 | 2026-11-09 | Diseño | 10, frente Diseño, paso 7 (DI-I2) | Diseño: el botón principal es verde | vigente (cambia el punto «sin acento» de D-103 y D-104; ajustada por D-120) |
| D-110 | 2026-11-09 | producto | 10, frente Diseño, paso 7 (DI-I2) | Los textos de la app en español neutro | vigente |
| D-111 | 2026-11-09 | producto | 10, frente Diseño, paso 7 (DI-I2) | Sin la Bandeja de todos | vigente (deja sin efecto la vista general de D-010 y D-022) |
| D-112 | 2026-11-09 | producto | 10, frente Diseño, paso 7 (DI-I2) | Sin la sección Trabajo; Ideas es un bloc de notas | vigente |
| D-113 | 2026-11-09 | framework | 10, frente Diseño, paso 7 (DI-I2) | Las guías de impeccable, en el framework | vigente |
| D-114 | 2026-11-09 | framework | 10, frente Diseño, paso 7 (DI-I2) | Cada token con su uso, y tres ideas más del design system de claude.ai | vigente |
| D-115 | 2026-11-09 | framework | 10, frente Diseño, paso 7 (DI-I2) | Un design system guardado en otro lado pasa a `docs/diseno/` al pasar al framework | vigente |
| D-116 | 2026-11-12 | framework | 10, frente Diseño, paso 7 (T-61) | Los estilos de texto son tokens `--estilo-*` con el atajo `font` | vigente |
| D-117 | 2026-11-12 | framework | 10, frente Diseño, paso 7 (T-62) | La ficha de cada pieza va en el comentario que la encabeza en `piezas.css` | vigente |
| D-118 | 2026-11-12 | framework | 10, frente Orden (T-64) | Novedades del framework: los cambios que les piden algo a los proyectos, con fecha | vigente |
| D-119 | 2026-11-12 | framework | 10, frente Diseño, paso 7 (T-63) | Las medidas fijas son tokens `--alto-*` y `--ancho-*`, y el control avisa de una repetida a mano | vigente |
| D-120 | 2026-11-12 | Diseño | 10, frente Diseño, paso 7 (R-49) | Los botones principales van delineados: fondo negro, letra y borde en color | vigente (ajusta D-109) |
| D-121 | 2026-11-13 | Diseño | 10, frente Diseño, paso 7 (DI-I3) | La app y las maquetas comparten un solo `tokens.css`; las piezas entran a la app sección por sección | vigente |
| D-122 | 2026-11-15 | producto | 10, operación (T-67) | Actualizar arma y reinicia solo, cuando ninguna IA trabaja e Iridium no se usa | vigente (ajusta R-12 y CO-I6; ajustada por Q-167 y D-468) |
| D-123 | 2026-11-15 | proceso | 10, operación (T-68) | Chat nuevo por tamaño y tiempo, y arranque liviano | vigente |
| D-124 | 2026-11-15 | Diseño | 10, frente Diseño, paso 7 (Q-171, R-56 a R-58) | Vuelve el color donde informa: medidores en verde, ámbar y rojo, enlaces azules, el código con colores y Ejecutar en verde | vigente (ajusta D-103 y D-108) |
| D-125 | 2026-11-15 | Diseño | 10, frente Diseño, paso 7 (R-62, R-65 a R-68, R-70) | La Bandeja del proyecto es solo bandeja (los scripts, en su sección); el proyecto sin cabecera propia ni el hito repetido; el inicio lleva siempre a Proyectos | vigente (ajusta D-044) |
| D-126 | 2026-11-16 | Diseño | 10, frente Diseño, paso 7 (DI-I3, tanda 8) | La hoja de Ideas es `notas.md` de la carpeta Ideas, con las imágenes en `notas/`; fuera anotar sin la IA | vigente (ajusta W-10 y H-18) |
| D-127 | 2026-11-16 | Ideas | 10, frente Ideas, paso 1 (T-69) | Las ideas de un proyecto se piensan como frente propio, con su UX y sus maquetas antes de construir | vigente |
| D-128 | 2026-11-16 | Ideas | 10, frente Ideas, paso 1 (Q-175 a Q-177) | Ideas es una lista de ideas con estado y enlaces para revisar, igual en cada proyecto y en el inicio | vigente (reemplaza a D-112 y D-126 al construirse) |
| D-129 | 2026-11-16 | Ideas | 10, frente Ideas, paso 2 (Q-179) | Aprobar una idea la pasa al trabajo de la IA como pendiente; rechazarla, a descartado | vigente |
| D-130 | 2026-11-16 | Ideas | 10, frente Ideas, paso 5 | Cada idea es un `T-n` de `trabajo.md` con el campo `Idea:`; la nota del usuario va aparte | vigente |
| D-131 | 2026-11-16 | Ideas | 10, frente Ideas, paso 7 (ID-I2, Q-182) | Revisar con la IA y Hablar de esta idea citan en la conversación, sin enviar | vigente |
| D-132 | 2026-11-16 | general (Compartir) | 10, a pedido del usuario | El repo de Iridium es público: las copias compartidas se actualizan desde GitHub sin invitación, y la del usuario sigue sin actualizarse desde ahí | vigente (precisa D-085) |
| D-133 | 2026-11-16 | Orden (Skills › Framework) | 10, a pedido del usuario | Actualizar al framework va siempre en una conversación nueva del proyecto, y el botón se llama Actualizar | vigente (precisa F-9) |
| D-134 | 2026-11-16 | Apariencia y ajustes | 10, a pedido del usuario (T-75, Q-187) | El tema propio son solo tokens, en un archivo fuera de la app, con la guía dentro de Iridium y la IA desde Ajustes | vigente |
| D-135 | 2026-11-17 | Inicio (Bandeja) y Ajustes | 10, a pedido del usuario (T-70, Q-188) | El período de 5 horas se arranca con trabajo real: Iridium abierta toca «Continúa con el proyecto» en un proyecto con respuestas sin procesar, a las 3 y al vencer cada ventana | vigente |
| D-136 | 2026-11-17 | Inicio (la grilla de Proyectos) | 10, a pedido del usuario (R-80, T-77, Q-191) | Los proyectos van por el último cambio, sin agrupar por estado | vigente; reemplaza el orden por estado de D-022 (opción 1) y de H-1 |
| D-137 | 2026-11-17 | Mapa (T-71) | 10; frente Mapa, paso 1 (Propuesta), Q-193 | El Mapa se elige entre una hoja de ruta y un camino de pasos por frente, sin kanban | vigente |
| D-138 | 2026-11-17 | Mapa (T-71) | 10; frente Mapa, paso 1 (Propuesta), Q-194 | El Mapa es un camino de pasos concretos por frente, un frente a la vez | vigente; deja atrás la hoja de ruta (opción A de D-137) |
| D-139 | 2026-11-17 | Mapa (T-71) y el framework (el estado de un frente) | 10; frente Mapa, paso 1 (Propuesta), Q-195 | La ruta de cada frente es una lista corta en su estado.md, que la IA mantiene al cerrar cada iteración | vigente |
| D-140 | 2026-11-17 | el orden de los frentes | 10, Q-197 | Después de Ideas se construye el Mapa | vigente |
| D-141 | 2026-11-17 | Mapa (T-71) | 10; frente Mapa, paso 2 (Definición), Q-199 | La definición del Mapa va como se escribió | vigente |
| D-142 | 2026-11-17 | Mapa (T-71) | 10; frente Mapa, paso 2 (Definición), Q-200 | Antes del hito 10 el camino del Mapa son los hitos | vigente |
| D-143 | 2026-11-17 | Mapa (T-71) | 10; frente Mapa, paso 2 (Definición), Q-201 | «Por empezar» sale solo de trabajo.md | vigente |
| D-144 | 2026-11-17 | Mapa (T-71) | 10; frente Mapa, paso 4 (UX), Q-202 | La UX del Mapa queda como se escribió, sin color por frente | vigente |
| D-145 | 2026-11-17 | Mapa (T-71) y el framework (el `estado.md` de un frente) | 10; frente Mapa, paso 5 (Diseño técnico) | La ruta: casillas con tres marcas, los códigos escondidos y «Por empezar» calculado al leer | vigente |
| D-146 | 2026-11-18 | Arranque (T-70), con Apariencia y ajustes (el ajuste) e Inicio (el detalle del uso) | 10; frente Arranque, paso 2 (Definición) | La definición del Arranque va como se escribió | vigente |
| D-147 | 2026-11-18 | Arranque (T-70), con Apariencia y ajustes e Inicio | 10; frente Arranque, paso 4 (UX) | La UX del Arranque, con un aviso al volver | vigente |
| D-148 | 2026-11-18 | frente nuevo Abrir (T-80), con el framework e Inicio | 10 | Abrir lo que hace cada proyecto, y después mantener al día las apps de escritorio | vigente |
| D-149 | 2026-11-18 | Arranque (T-70) | 10; frente Arranque, paso 5 (Diseño técnico) | El arranque: un temporizador recalculado, la Bandeja como fuente y lo que pasó en arranques.json | vigente |
| D-150 | 2026-11-18 | frente nuevo Plantillas (T-81), con el framework | 10 | Plantillas por tipo de app: piezas modulares que crecen, empezando por las pruebas sin ventanas | vigente |
| D-151 | 2026-11-18 | frentes Diseño, Orden y Plantillas | 10 | Primero se terminan Diseño y Orden; Plantillas espera | vigente (Abrir pasa adelante, D-153) |
| D-152 | 2026-11-18 | Mapa | 10 (R-91) | El Mapa archiva los frentes en uso sin nada por hacer | vigente |
| D-153 | 2026-11-19 | frentes Abrir, Diseño, Orden y Plantillas | 10, a pedido del usuario | Abrir pasa adelante: se hace ahora y Diseño espera | vigente (cambia el orden de D-148 y D-151; Diseño vuelve antes, D-162) |
| D-154 | 2026-11-19 | Abrir (T-80), con el framework | 10; frente Abrir, paso 2 (Definición) | La definición de Abrir va como se escribió; la actualización automática arranca prendida y se apaga por proyecto | vigente |
| D-155 | 2026-11-19 | Abrir (T-80) | 10; frente Abrir, paso 4 (UX) | La UX de Abrir va como se escribió, con el botón «Ejecutar» y el nombre del proyecto | vigente |
| D-156 | 2026-11-19 | Abrir (T-80), con el framework | 10; frente Abrir, paso 5 (Diseño técnico) | Abrir: la marca en scripts.md, el .exe trabado como app abierta y lo armado en armados.json | vigente |
| D-157 | 2026-11-19 | Abrir (T-80) | 10; frente Abrir, paso 7 (Construcción) | Los proyectos del usuario se marcan desde acá, una vez | vigente |
| D-158 | 2026-11-19 | Abrir (T-80), con el framework | 10; frente Abrir, paso 7 (Construcción) | La app que se usa instalada se abre y se actualiza sola, con una ruta que empieza con una variable de Windows | vigente |
| D-159 | 2026-11-20 | general (Git, H-16) | 10, a pedido del usuario | Iridium se mantiene al día con GitHub sola, y Git hace Commit y subir y Sincronizar | vigente |
| D-160 | 2026-11-20 | Abrir (T-87) | 10; frente Abrir, paso 7 (Q-223) | La app instalada se pone al día en la otra PC desde sus versiones publicadas | vigente |
| D-161 | 2026-11-20 | Compartir (T-37) | 10; frente Compartir, a pedido del usuario | Cada versión publicada trae sus piezas: las copias bajan solo la app si Electron y Claude Code no cambiaron | vigente |
| D-162 | 2026-11-20 | frentes Diseño y Abrir | 10, a pedido del usuario | Diseño vuelve antes del paso 8 de Abrir | vigente (cambia el orden de D-153) |
| D-163 | 2026-11-21 | general | 10, Q-230 | Las pruebas no corren solas después de cada turno | vigente |
| D-164 | 2026-11-21 | frentes Arranque y Diseño | 10, R-99 y R-100 | El detalle del uso es solo el uso | vigente |
| D-165 | 2026-11-21 | general (Paridad) | 10, a pedido del usuario (T-96) | El frente Paridad: el chat de Iridium como el de Claude, sin atarlo a Claude | vigente |
| D-166 | 2026-11-21 | Paridad, Orden, Abrir, Plantillas | 10, Q-237 a Q-239 | Paridad va después de DI-I3, con los cuatro pedidos y Capacidades como su segunda parte | vigente |
| D-167 | 2026-11-21 | Paridad | 10, Q-243 y Q-244 | La lista de «/» esconde los comandos que pisan a Iridium y los de la terminal | vigente |
| D-168 | 2026-11-21 | Paridad | 10, Q-246 y Q-247 | La UX de Paridad, aprobada: un comando escondido escrito a mano no se manda y dice dónde está en Iridium | vigente |
| D-169 | 2026-11-21 | general (Paridad) | 10; Paridad, paso 5 | Paridad: el motor dice qué sabe hacer, los adjuntos van con marcas de Iridium y las fotos pegadas en los datos | vigente |
| D-170 | 2026-11-21 | general (Paridad) | 10; Paridad, paso 6 | La Ficha (PZ-16) y el menú arriba del compositor entran al design system | vigente |
| D-171 | 2026-11-22 | Compartir | 10; CO-I10, Q-255 | Iridium se instala como una app y se actualiza con electron-updater | vigente |
| D-172 | 2026-11-22 | general (Git, T-114) | 10, Q-257 | Lo que cambia archivos espera a que su proyecto esté al día con GitHub | vigente |
| D-173 | 2026-11-22 | Paridad, general (T-114) | 10, Q-259 | T-114 va antes de Capacidades, la segunda parte de Paridad | vigente |
| D-174 | 2026-11-22 | general (framework y control; T-117) | 10, a pedido del usuario (T-117) | Lo terminado se cierra en el mismo cambio, y el control avisa del trabajo hecho en la ruta o del frente hecho que sigue abierto | vigente |
| D-175 | 2026-11-22 | Frentes (T-112, T-113), Arranque y Mapa | 10, Q-262 | Se abre el frente Frentes antes de Capacidades: primero la IA avanzando sola por tamaño con la fila interna, después el Mapa rediseñado como Frentes | vigente |
| D-176 | 2026-11-22 | Frentes | 10; frente Frentes, paso 2 (Definición), Q-263 | La definición de Frentes queda aprobada, con la Bandeja primero, después lo chico más viejo y después el frente en curso | vigente |
| D-177 | 2026-11-22 | Frentes | 10; Frentes, paso 4 | La UX del motor de Frentes: dónde se prende, dónde se apaga y qué cuenta | vigente |
| D-178 | 2026-11-22 | Frentes | 10; Frentes, paso 5 | El diseño técnico del motor de Frentes | vigente |
| D-179 | 2026-11-22 | Frentes | 10; Frentes, paso 7 | Los detalles del motor de Frentes al construirlo | vigente |
| D-180 | 2026-11-22 | Frentes | 10; Frentes, paso 4 | Lo que el tablero Frentes muestra en cada tarjeta y en el centro | vigente |
| D-181 | 2026-11-22 | Frentes | 10; Frentes, pasos 6 y 7 | El tablero Frentes con la forma B, y lo que se decidió al construirlo | vigente |
| D-182 | 2026-11-23 | Compartir | 10, Q-269 | Las versiones de Iridium se numeran 1.0.x | vigente |
| D-183 | 2026-11-23 | general (la conversación y Ajustes; T-52, T-119) | 10 | Iridium suena cuando la IA terminó su trabajo, no en cada turno | vigente |
| D-184 | 2026-11-23 | general (Scripts y la barra de abajo; T-116) | 10, Q-272 | Las consolas van adentro de Iridium, como en VS Code | vigente (el punto 3, cambiado por D-185) |
| D-185 | 2026-11-23 | general (Scripts y la barra de abajo; T-116) | 10, Q-276 | Cómo se construyen las consolas adentro, y Armar y Volver corren ahí | vigente |
| D-186 | 2026-11-23 | general (Actualizar; T-128) | 10, Q-278 | Al actualizar, una ventanita con el progreso | vigente |
| D-187 | 2026-11-24 | general (Actualizar y el cierre; T-128) | 10, Q-280 | La ventanita también al cerrar con la X, y cómo sabe en qué paso va | vigente |
| D-188 | 2026-11-24 | Paridad (Capacidades, T-28) | Paridad, paso 2; Q-282 a Q-284 | Capacidades: el navegador es el del usuario con la extensión de Claude, y la definición queda aprobada | vigente |
| D-189 | 2026-11-24 | Paridad (Capacidades, T-28) | Paridad, pasos 4 y 5; Q-285, Q-286 | La PC con Windows-MCP, y cómo se construyen las Capacidades | vigente (Conectar, cambiado por D-190) |
| D-190 | 2026-11-24 | Paridad (Capacidades, T-28) | Paridad, paso 7 (PA-I4) | Conectar con `claude mcp login`, y los conectores sin configurar | vigente |
| D-191 | 2026-11-24 | general (Compartir) | 10, a pedido del usuario (T-132) | La versión en uso se publica sola en GitHub | vigente (precisa D-085 y D-171) |
| D-192 | 2026-11-24 | general (Compartir) | 10 (Q-290) | En GitHub quedan las últimas 5 versiones (10 hasta Q-291) y cada versión nueva dice qué trae | vigente (precisa D-191) |
| D-193 | 2026-11-25 | Frentes (T-135, T-136) | 10 (Q-293) | El avance solo revisa ideas y frentes, y un frente solo se pausa si lo pide el usuario | vigente (precisa D-175, D-176 y D-166) |
| D-194 | 2026-11-25 | Frentes | 10 (lo que reportó el usuario) | El avance solo no arranca lo chico con el período casi gastado y espera si se queda sin uso | vigente (precisa D-178) |
| D-195 | 2026-11-25 | Apariencia y ajustes (T-134) | 10 (T-134) | Apagar la PC al terminar: un botón en la conversación que no pasa por la IA | vigente |
| D-196 | 2026-11-25 | general | 10 (Q-295) | Los pedidos a la IA desde una sección quedan citados en la conversación | vigente |
| D-197 | 2026-11-25 | general | 10, frente Pulido, paso 1 (Q-299 a Q-301) | Pulido: un aire de instrumento sobre el negro, con acento, colores de estado y movimiento sutil | vigente (corrige en parte D-100, D-103 y D-108) |
| D-198 | 2026-11-26 | Compartir | 10, frente Compartir (Q-304 A) | El Iridium de esta PC también va instalado, con el mismo instalador que la otra | vigente |
| D-199 | 2026-11-26 | general (Orden, T-64) | 10, frente Orden, OR-I5 (Q-311 A) | Las novedades del framework, como en las maquetas | vigente |
| D-200 | 2026-11-26 | general (Frentes) | 10 (lo reportó el usuario) | Lo aprobado de un frente va en su ruta, y el control lo marca | vigente |
| D-201 | 2026-11-27 | Ideas | 10, frente Ideas (T-109) | Una idea rechazada se muestra en gris, no en rojo | reemplazada por D-204 |
| D-202 | 2026-11-27 | general (Git y la Bandeja) | 10 (T-89) | Las respuestas a las preguntas se suben solas a GitHub | vigente |
| D-203 | 2026-11-27 | general (el framework) | 10 (T-126) | Una idea del usuario lleva un título corto al evaluarla | vigente |
| D-204 | 2026-11-27 | Ideas | 10 (Q-315) | Una idea rechazada vuelve al rojo | vigente (reemplaza D-201) |
| D-205 | 2026-11-27 | general (design system) | 10, frente Diseño, paso 8 (Q-313 B) | El borde de los controles queda a 1,9:1, como hueco aceptado | vigente |
| D-206 | 2026-11-27 | Apariencia y ajustes | 10 (Q-317 A, T-102) | El ancho de lectura se elige solo en Docs | vigente |
| D-207 | 2026-11-27 | framework (Abrir, T-87) | 10; frente Abrir, paso 7 (Q-323) | La actualización sola de una app instalada en varias PC es una guía del framework | vigente (precisa D-160) |
| D-291 | 2026-12-06 | Biblioteca | PL-I7 | La IA anota preguntas, trabajos y decisiones con el conector, sin pisar a otra IA | vigente |
| D-292 | 2026-12-06 | frente Android | AN-I1 (la parte de la PC) | Android: la parte de la PC — Quitar deja el servidor contestando «no emparejado» hasta cerrar Iridium, y el QR con qrcode-generator | vigente |
| D-293 | 2026-12-06 | Ideas | 10; Ideas, T-76 | La vista previa de un enlace pegado: una cita en la nota y la imagen guardada con la idea | vigente |
| D-294 | 2026-12-06 | Frentes | 10; frente Frentes, T-122 | Cómo se mide lo que gasta cada tamaño de paso del avance solo | vigente |
| D-295 | 2026-12-06 | Tienda | Tienda, paso 5 (diseño técnico) | Tienda: el diseño técnico — catálogo con índice de una pieza, versión de latest.yml, publicar con un clon y el repaso con su propio 7-Zip | vigente |
| D-296 | 2026-12-06 | general | 10 | Al abrir, la grilla y las pestañas muestran la última lista recordada | vigente |
| D-297 | 2026-12-06 | Android | frente Android, AN-I1 | La primera versión del celular va por la Wi-Fi de la casa, sin Tailscale | vigente |
| D-298 | 2026-12-06 | Apariencia y ajustes | 10; frente Apariencia y ajustes, T-75 | El tema propio se prende y se apaga con un interruptor, sin Quitar | vigente |
| D-299 | 2026-12-06 | Frentes | 10; frente Frentes, T-122 | Lo que el avance solo pide libre para cada tamaño sale de lo medido | vigente |
| D-300 | 2026-12-06 | general | 10 | Lo publicado que nombra dos proyectos se arregla de acá en adelante | vigente |
| D-301 | 2026-12-06 | Android | AN-I2 | Contestar y anotar desde el celular: todo pasa por la cola En espera, y las fotos por la cámara de Android sin complemento | vigente |
| D-302 | 2026-12-06 | Android | AN-I4 | La app del celular se pone al día desde la PC, por la Wi-Fi de la casa | vigente |
| D-303 | 2026-12-06 | Tienda | Tienda — 2. Definición | La definición de la Tienda va así, y la sección se ve en la Iridium de todos | vigente |
| D-304 | 2026-12-06 | Tienda | Tienda — 5. Diseño técnico | Cada versión nueva de una app de la Tienda pasa el repaso de privacidad antes de subir | vigente |
| D-305 | 2026-12-06 | Skills | Skills — operación | No se traen skills de afuera a la carpeta Skills; lo que se mejora es lo de diseño de Iridium | vigente |
| D-306 | 2026-12-06 | Biblioteca | 10 (T-176) | Codex recibe las skills propias del usuario, las del proyecto y el aviso de la PC, como Claude | vigente |
| D-307 | 2026-12-07 | Android | 7. Construcción | La app encuentra la PC sola en la Wi-Fi: pregunta por UDP y la reconoce por una prueba con su clave | vigente |
| D-308 | 2026-12-07 | Android | 10 | La app del celular habla con la PC por HTTPS con un certificado propio de la PC, fijado por su huella | vigente |
| D-309 | 2026-12-07 | Novedades | NV-I3 | Novedades de cada proyecto sale del cartel «Mientras no estabas», no de los commits | vigente |
| D-310 | 2026-12-07 | Frentes | 10; frente Frentes, T-212 | Cómo sale de lo medido lo que pide libre cada tamaño: con 3 pasos, de 10 a 90 %, sin bajar de un tamaño menor, y Codex con los números fijos | reemplazada en parte por D-319 |
| D-311 | 2026-12-07 | Frentes | 10; frente Frentes, T-213 | Lo medido de cada tamaño se guarda por plan de Claude: el plan lo dice Claude Code y se recuerdan los últimos 10 pasos de cada tamaño, sin vencer | vigente |
| D-312 | 2026-12-07 | Tienda | Tienda, 4. UX | La Tienda va como su UX, con la marca de internet en el instalador | vigente |
| D-313 | 2026-12-07 | Núcleo, el arranque (T-187) | 10 | Al abrir, nada espera a Claude Code ni a la lista de proyectos | vigente |
| D-314 | 2026-12-07 | Núcleo, el arranque (T-187) | 10 | El arranque se mide sobre la app instalada con los datos reales, y los pedidos juntos de los documentos comparten una lectura | vigente |
| D-315 | 2026-12-07 | Android | AN-I4 | La firma de la app del celular no se respalda | vigente |
| D-316 | 2026-12-07 | Orden | 10 | Actualizar arma en segundo plano y el botón aparece solo cuando falta reiniciar | vigente |
| D-317 | 2026-12-07 | OpenAI | 10 | Codex no depende de Claude Code: sin Claude, Iridium trabaja con Codex | vigente |
| D-318 | 2026-12-08 | En paralelo | 10 | Lo pendiente del usuario lo procesa solo la carpeta: las copias trabajan su frente | vigente |
| D-319 | 2026-12-08 | Frentes | 10; frente Frentes, T-227 | Lo medido del avance solo con Codex se guarda aparte, por plan de Codex, y decide lo que pide libre con Codex | vigente |
| D-320 | 2026-12-08 | Revisión | 10, a pedido del usuario | F8 en las apps Tauri: un archivo de Rust que la app suma con dos líneas mete el modo comentar y le pasa los comentarios a Iridium, que saca la captura | vigente |
| D-321 | 2026-12-08 | Mascotas | 10 | Abrir el frente Mascotas | vigente |
| D-322 | 2026-12-09 | general | 10, a pedido del usuario | Una app abierta por una prueba se cierra sola si quien la abrió ya no está, y cada tanda de pruebas empieza cerrando las que quedaron | vigente |
| D-323 | 2026-12-09 | Preguntas | 10 | Abrir el frente Preguntas | vigente |
| D-324 | 2026-12-09 | Abrir | 10 | La app instalada se arma en una copia aparte del último commit, sin esperar a la IA ni a los cambios a medias | vigente |
| D-325 | 2026-12-09 | Preguntas | Preguntas (paso 1, Propuesta) | Una decisión dice arriba qué se decide y cada opción, lo que cambia | vigente |
| D-326 | 2026-12-09 | frente OpenAI | 10 (T-229) | La IA y el modelo preferidos en Ajustes › IA; lo elegido en el chat vale para esa conversación | vigente |
| D-327 | 2026-12-09 | En paralelo | 10 | La IA abre un frente antes de operación y lo cuenta en una línea | vigente |
| D-328 | 2026-12-09 | En paralelo | 10 | El avance solo usa lo medido desde 2 pasos y mide también los que corren a la vez | vigente |
| D-329 | 2026-12-09 | En paralelo | PA-I11 | El enjambre muestra qué tomaría antes de lanzarse y no espera la actualización de Iridium | vigente (ajustada por D-468) |
| D-331 | 2026-12-10 | Pantallas por hito | 10 | Se descarta el frente Pantallas por hito | vigente |
| D-332 | 2026-12-10 | Preguntas | 10 | La pregunta muestra lo que ya cita, sin formato nuevo | vigente |
| D-333 | 2026-12-10 | Android | 10 | Las apps de Android de los proyectos llegan al celular por Apps, con su APK en .iridium/apk/ | vigente |
| D-334 | 2026-12-10 | Tienda | 10 | Las apps de Android de tus proyectos se ven en la Tienda de la PC, archivadas | vigente |
| D-335 | 2026-12-11 | Tienda | 10 | Los instaladores de las apps públicas viven en un repo público solo de instaladores | vigente |
| D-336 | 2026-12-11 | Mascotas | MA-1 | La mascota: unas pocas de Iridium y la tuya dibujada por la IA | vigente |
| D-337 | 2026-12-11 | Mascotas | MA-1 | La mascota se ve en el turno del chat, junto al «Trabajando» | vigente |
| D-338 | 2026-12-11 | Tienda | Tienda — 5. Diseño técnico (T-237) | Lo público de la Tienda: una versión de GitHub por app en el repo de instaladores, ficha 2 y Android al celular | vigente |
| D-339 | 2026-12-11 | Tienda | 10 | Las versiones nuevas de una app pública suben solas al repo de instaladores, con el repaso | vigente |
| D-340 | 2026-12-13 | general | 10 | Las maquetas vivas empiezan en el hito de UX, con color | vigente |
| D-341 | 2026-12-13 | general | 10 | Otra IA comprueba el trabajo antes de que llegue una prueba a tu Bandeja | vigente |
| D-342 | 2026-12-13 | general | 10 | Un crítico con lentes, medido primero, y sus críticas a la vista como el avance solo | reemplazada en parte por D-410 |
| D-343 | 2026-12-13 | Diseño | T-260 | La papelera de Diseño: en los datos de Iridium, un mes, y la maqueta de antes vuelve como versión | vigente |
| D-344 | 2026-12-13 | Agentes | 10 | El crítico va dentro de la conversación que trabajó, con un pedido fijo que no escribe esa IA | vigente |
| D-345 | 2026-12-13 | Tienda | Tienda — 7. Construcción (T-237, T-257) | En un APK, un nombre de proyecto en el código solo avisa | vigente |
| D-346 | 2026-12-13 | OpenAI | 10 (T-264) | La consola de la PC de Codex, al día con su app de escritorio y con su propio ayudante | vigente |
| D-347 | 2026-12-13 | Biblioteca | 10 | Las pruebas que esperan pasan una vez por el evaluador, en todos los proyectos | vigente |
| D-348 | 2026-12-13 | Agentes | 10 | El evaluador saca todo lo que una IA puede sacar de lo que espera al usuario, no solo casillas | vigente |
| D-349 | 2026-12-13 | Android | AN-I6 | La conversación en el celular: la app la pide seguido y la cola vive en la PC | vigente |
| D-350 | 2026-12-14 | Preguntas | PR-I6 | Lo que se aprueba se cita en «Decide:» y la tarjeta lo muestra entero | vigente |
| D-351 | 2026-12-14 | Mascotas | Mascotas, paso 4 (UX) | Las cuatro mascotas de Iridium entran como provisorias y la UX de Mascotas queda aprobada | vigente |
| D-352 | 2026-12-14 | Mascotas | Mascotas, paso 5 (diseño técnico) | Mascotas: se muestran como imagen desde mascota://, las de Iridium salen de sus archivos de docs/diseno y el repaso va por lista de lo permitido | vigente |
| D-353 | 2026-12-15 | Diseño | 10 | La papelera de Diseño junta sola las versiones y direcciones sin abrir en 30 días | vigente |
| D-354 | 2026-12-15 | Agentes | 10 | El evaluador sigue como está; las lentes esperan una segunda medición con diez pruebas más | reemplazada por D-410 |
| D-355 | 2026-12-15 | Android | AN-I6 (T-274) | En el celular, un proyecto abre en Pendientes, con la barra de abajo propia | vigente |
| D-356 | 2026-12-15 | Preguntas | 10 | Lo que comprobó otra IA no se muestra en la Bandeja: quedan solo las casillas del usuario | vigente |
| D-358 | 2026-12-15 | Preguntas | 10 | El evaluador habla en el chat con su propia burbuja, como un tercer participante | vigente |
| D-359 | 2026-12-15 | Android | AN-I7 (T-274) | En el celular, una maqueta se mira como imagen que dibuja la PC | vigente |
| D-360 | 2026-12-16 | Android | AN-I3 (T-14) | Los avisos al celular llegan por la app de Iridium, sin ntfy | vigente |
| D-363 | 2026-12-16 | Diseño | 10 | Elegir entre tres opciones de una pantalla en Diseño, sin direcciones de a tres ni perillas | vigente |
| D-364 | 2026-12-16 | Demo | 10 | Las guías de cada sección van en una pestaña Guías de Ajustes, con la demo arriba | vigente |
| D-365 | 2026-12-17 | Plugins | 10 | Los plugins pueden pedir el portapapeles y el navegador | vigente |
| D-366 | 2026-12-17 | Frentes | 10 | El plan de Claude sale de la cuenta, no de lo que guardó Claude Code, y distingue Max 5x de Max 20x | vigente |
| D-367 | 2026-12-18 | Biblioteca | 10 | El diseño de Iridium arranca ya, con una propuesta de la IA que parte de los enlaces de diseño que juntó el usuario | vigente |
| D-368 | 2026-12-19 | Frentes | 10 | Los tamaños se miden en el período de Pro y el aviso solo dice lo que gasta de más | vigente |
| D-369 | 2026-12-19 | Biblioteca | 10 | El diseño de Iridium va en dos tandas: primero las guías, después el catálogo | vigente |
| D-370 | 2026-12-19 | Biblioteca | PL-I11 | Una entrada de la biblioteca lleva sus archivos al lado, en la carpeta con su nombre | vigente |
| D-371 | 2026-12-21 | Diseño | Diseño, después de DI-I5 | Las pantallas de Diseño se ordenan por lugar de la app y Diseño suma una lista de secciones a la izquierda | vigente |
| D-372 | 2026-12-21 | Tienda | 10 | Un celular sin la app de Iridium la baja de la PC con un código QR, por la Wi-Fi de la casa | vigente |
| D-373 | 2026-12-21 | Plugins | 10 | Un plugin con acceso completo corre su parte de Node aparte, y su pantalla sigue en Iridium | vigente |
| D-374 | 2026-12-21 | Ideas | 10 | Los pedidos a Iridium llegan como ideas sueltas de tipo «pedido», fuera del repo | vigente |
| D-375 | 2026-12-21 | Plugins | PG-I4 | PG-I4 construida: la parte de fondo con Node de los plugins, con «Sistema» de ejemplo | vigente |
| D-376 | 2026-12-21 | Enlaces | 10 | Los enlaces pasan a ser una sección de Iridium para todos los proyectos, con historial | vigente |
| D-377 | 2026-12-21 | Enlaces | 2. Definición (Enlaces) | Enlaces: la definición aprobada, y lo pegado en Ideas va a Enlaces | vigente |
| D-378 | 2026-12-21 | Ideas | 10 | Los pedidos llegan al proyecto Iridium, sin el nombre del que pide en el repo | vigente |
| D-379 | 2026-12-22 | Enlaces | 10 | Enlaces se guarda en la carpeta Ideas, con Iridium como único escritor | vigente |
| D-380 | 2026-12-22 | Enlaces | 10 | Los enlaces de Ideas se mudan sin borrar su T-n | vigente |
| D-381 | 2026-12-22 | Revisión de la app | 10 | Un comentario de la Revisión no guarda nombres de otros proyectos ni la carpeta de proyectos | vigente |
| D-382 | 2026-12-22 | Enlaces | 4. UX del frente Enlaces | La UX de Enlaces, aprobada como está: al final de la barra del inicio con Ctrl+6 | vigente |
| D-383 | 2026-12-22 | Ideas | 10 | Una idea evaluada lleva la recomendación de la IA: aprobar o rechazar, con su porqué | vigente |
| D-385 | 2026-12-22 | Ideas | 10 | El porqué de un rechazo es opcional y las rechazadas viejas se pliegan, no se borran | vigente |
| D-386 | 2026-12-22 | Abrir | 10 | El script de armar dice qué necesita de lo que git ignora, e Iridium lo lleva a la copia | vigente |
| D-388 | 2026-12-23 | Android | AN-I8 | Una conversación nueva desde el celular pasa a ser la de la PC también | vigente |
| D-389 | 2026-12-23 | Android | AN-I9 | Las ideas se abren y se deciden también desde el celular; si cambiaron en la PC, queda lo de la PC | vigente |
| D-390 | 2026-12-23 | Android | AN-I10 | Una respuesta del celular lleva fotos y corregirla no pierde las que ya tenía; el chat llega con su formato hecho en la PC | vigente |
| D-391 | 2026-12-23 | Android | AN-I11 | En el celular se elige el modelo, se ve el uso y se sigue una conversación anterior o la de un frente; la que se sigue pasa a ser la de ahora también en la PC | vigente |
| D-392 | 2026-12-23 | Android | AN-I12 | Desde el celular se frena lo que avanza solo y se apaga el avance de un proyecto: es el mismo interruptor de la PC, y apagar no corta lo que ya trabaja | vigente |
| D-393 | 2026-12-23 | Android | 10 | Lo del celular se comprueba en un Android emulado en la PC, y al usuario le queda solo lo que es su ojo o su teléfono | vigente |
| D-394 | 2026-12-23 | general | 10 | El tamaño del contexto es la ventana con la que Claude Code resume, aprendida de cada modelo cuando contesta | vigente |
| D-395 | 2026-12-23 | Tipos de proyecto | 7 | El tipo de proyecto sin hitos se llama Espacio y muestra primero lo que falta | vigente |
| D-396 | 2026-12-23 | Android | AN-I15 | Los frentes en el celular van dentro de Pendientes, solo para mirar, y salen de la misma lista que la PC | vigente |
| D-397 | 2026-12-23 | Android | AN-I16 | El chat general se abre desde Proyectos en el celular y es la misma pantalla del chat de un proyecto, sin Continuar | vigente |
| D-398 | 2026-12-23 | Frentes, framework y control | 10 | Ningún frente queda quieto sin que alguien vuelva a mirar por qué | vigente |
| D-399 | 2026-12-23 | Biblioteca | PL-I13 | La parte de juegos son ocho entradas por tema, solo para juegos, con lo que ya se midió y diciendo lo que no se probó | vigente |
| D-400 | 2026-12-23 | Revisión | 10 | Una app Tauri con datos privados elige qué manda F8 y puede apagarlo | vigente |
| D-401 | 2026-12-23 | Android | AN-I17 | Lo que se comparte desde otra app abre Anotar ya lleno, y nada se guarda hasta tocar Guardar la idea | vigente |
| D-403 | 2026-12-24 | Tipos de proyecto | 10 | Un juego no lleva hitos: se trabaja por frentes que avanzan a la vez | vigente |
| D-404 | 2026-12-24 | En paralelo | 10 | El chat del proyecto coordina los frentes para que no se pisen | vigente |
| D-405 | 2026-12-24 | OpenAI | 10 | Si Codex no contesta, Iridium lo dice y vuelve a probar: no sigue con Claude | vigente |
| D-406 | 2026-12-24 | Tipos de proyecto | 10 | Un juego muestra solo sus frentes, sin nada en lugar de los hitos | vigente |
| D-407 | 2026-12-24 | En paralelo | 10 | El Director dirige el proyecto: reparte encargos entre hilos y los arranca solo | vigente |
| D-408 | 2026-12-24 | general | 10 | La tarjeta de un proyecto dice solo qué es, su estado y su tipo, sin hito, frente ni «por hacer» | vigente |
| D-409 | 2026-12-24 | En paralelo | 10 | La solución del Director va por etapas, y la papelera de las copias guarda un mes y hasta 20 GB | vigente |
| D-410 | 2026-12-24 | Agentes | 2 | El evaluador sigue como está, sin lentes, y Agentes se cierra | vigente |
| D-411 | 2026-12-24 | general | 10 | Cada conversación recuerda su modelo y su esfuerzo, y vuelven con ella | vigente |
| D-412 | 2026-12-24 | En paralelo | 10 | La sección del Director se sigue llamando Frentes, y las apps conservan sus hitos a la vista hasta la operación | vigente |
| D-413 | 2026-12-24 | Diseño | 10 | En un juego, el HTML es para decidir y la captura del motor manda al aprobarse | vigente |
| D-414 | 2026-12-24 | En paralelo | 10 | Los encargos van y vuelven entre su copia y la carpeta, y Iridium lleva los archivos y lanza el motor | vigente |
| D-415 | 2026-12-25 | En paralelo | PA-I18 | Compartir código no frena a los frentes: se une y se prueba junto | vigente |
| D-416 | 2026-12-25 | En paralelo | PA-I19 | Iridium despierta al chat del proyecto cuando terminan o se frenan sus encargos, y por ahora solo sigue con lo que pediste | vigente |
| D-418 | 2026-12-25 | En paralelo | PA-I20 | Al despertar al chat del proyecto, Iridium sigue en su conversación, la resume o abre otra según lo que cueste; lo que escribe el usuario no cambia de conversación | vigente |
| D-419 | 2026-12-25 | En paralelo | PA-I22 | Frenar todo vale para un proyecto, dura hasta que lo reanudas y no cierra programas | vigente |
| D-420 | 2026-12-25 | En paralelo | PA-I25 | El chat del proyecto lleva una pestaña por frente, en los renglones que hagan falta | vigente |
| D-421 | 2026-12-26 | En paralelo | PA-I26 | La conversación de un frente cambia solo cuando terminó una parte: al recibir la carpeta del proyecto que esperaba | reemplazada en parte por D-422 |
| D-422 | 2026-12-26 | En paralelo | PA-I27 | Con la caché vencida y la conversación pesada, un frente sigue siempre en otra, vuelva por lo que vuelva | vigente |
| D-423 | 2026-12-26 | En paralelo | PA-I28 | Un encargo se entrega con partes fijas que Iridium revisa sin IA, y su IA lee una guía corta en lugar del framework entero | vigente |
| D-424 | 2026-12-26 | Preguntas | 10 | Una pregunta muestra las imágenes que cita, y cada cosa que se mira se cita de una sola forma | vigente |
| D-425 | 2026-12-26 | En paralelo | T-358 | El avance solo no espera sin límite: ni a los encargos ni a una versión nueva, y dice qué lo frena | vigente (ajustada por D-468) |
| D-426 | 2026-12-26 | En paralelo | 10 | El reloj del chat muestra solo las conversaciones del hilo que se ve | vigente |
| D-427 | 2026-12-26 | Enlaces | 10 | Un enlace sin proyecto es general: lo ven todos los proyectos | vigente |
| D-428 | 2026-12-27 | general | 10 (T-373) | La barra de abajo dice cuántas IA trabajan, con la lista por proyecto | vigente |
| D-429 | 2026-12-27 | Biblioteca | 10 (T-372) | La biblioteca vive en la carpeta Iridium, con Iridium como único escritor, y las IA la corrigen con el conector | vigente |
| D-430 | 2026-12-27 | Biblioteca | 10 (T-372) | El zip de la biblioteca sale solo con el clic en Publicar, y ponerla al día no toca lo que cada uno cambió | vigente |
| D-431 | 2026-12-27 | Biblioteca | PL-I15 | El framework es un índice: carga lo que vale siempre y lo demás se lee al usarlo | vigente |
| D-433 | 2026-12-27 | Android | 10 | Leer documentos y comentar maquetas quedan en la PC | vigente |
| D-434 | 2026-12-27 | Plugins | 10 | Un modelo 3D que nombra la IA se ve con su captura y un botón que abre el plugin en él | vigente |
| D-435 | 2026-12-27 | Biblioteca | 10 | Lo que una IA escribe en la biblioteca entra directo y se puede deshacer | vigente |
| D-438 | 2026-12-27 | Wiki de juegos | 10 (T-377) | La wiki de juegos se arma como una carrera: materias, temas y casos, de a una página y en tandas | vigente |
| D-439 | 2026-12-27 | En paralelo | 10 (T-382) | Las copias de la papelera comparten lo que tienen igual, con enlaces duros solo entre ellas | vigente |
| D-441 | 2026-12-28 | En paralelo | 10 (T-389) | El informe de avance lo junta Iridium y la marca avanza solo si la respuesta termina bien | vigente |
| D-440 | 2026-12-27 | Biblioteca | PL-I23 | Las herramientas en Python de la biblioteca viajan con lo publicado, y una IA no las escribe con el conector | vigente |
| D-442 | 2026-12-28 | Biblioteca | PL-I25 | Dos Iridium escriben en la Biblioteca de a uno, con un candado que Windows suelta solo | vigente |
| D-443 | 2026-12-28 | Biblioteca | PL-I25 | Una entrada escrita por una IA no lleva ninguna ruta ni ningún correo, y lo investigado dice si se probó | vigente |
| D-444 | 2026-12-28 | Biblioteca | PL-I26 | Una clave se reconoce por su nombre y su valor, y la de solo letras en una frase entra | vigente |
| D-445 | 2026-12-28 | En paralelo | T-391 | Un programa que corre con su IA quieta se dice «Esperando» en todos lados | vigente |
| D-446 | 2026-12-29 | plugins | T-369 | Lo que la IA nombra de un plugin se cita con un enlace, y el plugin no declara que sabe recibirlo | vigente |
| D-448 | 2026-12-30 | En paralelo | PA-I21 | La lista de lo que se podría repartir sale del cálculo del avance solo, y por ahora la ve solo el chat del proyecto | vigente |
| D-447 | 2026-12-30 | Biblioteca | T-372 | Cambios, las versiones y Publicar de la Biblioteca se construyen como en sus maquetas | vigente |
| D-449 | 2026-12-30 | En paralelo | T-395 | Lo que una IA dejó de fondo también se dice «Esperando» en todos lados | vigente |
| D-450 | 2026-12-30 | Biblioteca | PL-I30 | Publica la Biblioteca la PC donde se arma Iridium, con la cuenta dueña de su repositorio | vigente |
| D-451 | 2026-12-30 | Biblioteca | PL-I30 | Lo que salió con Publicar le gana siempre a las entradas del repositorio | vigente |
| D-452 | 2026-12-30 | Biblioteca | PL-I30 | Al publicar la Biblioteca, la duda frena; al guardar, no | vigente |
| D-453 | 2026-12-30 | En paralelo | PA-I21 | Lo que un paso espera se decide con una sola regla, y lo que no se puede comprobar se dice así | vigente |
| D-454 | 2026-12-30 | Plugins | T-303 | Lo pesado no corre en el proceso principal: git, las tarjetas y el control van en hilos aparte | vigente |
| D-455 | 2026-12-30 | Biblioteca | PL-I30 | Una palabra que la biblioteca ya usa no cuenta como clave al guardar; al publicar, la duda sigue frenando | vigente |
| D-456 | 2026-12-30 | Biblioteca | PL-I25 | Dos entradas de la Biblioteca se parecen por todo lo que dicen su título y su resumen, no por el título solo | vigente |
| D-457 | 2026-12-30 | Preguntas | 10 | Una pregunta se arma con piezas de una colección compartida en la Biblioteca, y lo que hay que mirar se ve en ella | vigente |
| D-458 | 2026-12-30 | En paralelo | PA-I21 | Lo que Iridium podría hacer solo se pregunta en el chat, sin pantalla propia | vigente |
| D-462 | 2026-12-30 | agentes | T-408 | Una corrida de pruebas sin nada escrito en 20 minutos se corta; el motor nunca | vigente |
| D-463 | 2026-12-31 | Biblioteca | PL-I31 | Los estilos de la Biblioteca se mencionan en el chat como referencia, no se piden | vigente |
| D-459 | 2026-12-30 | Frentes | 10 (T-407) | La papelera llena borra sola las copias viejas que hacen falta, también las de esta semana | vigente |
| D-461 | 2026-12-30 | Frentes | 10 (T-407) | La papelera llena borra sola las copias viejas que hacen falta, también las de esta semana | reemplazada por D-459 (es la misma, anotada dos veces) |
| D-464 | 2026-12-31 | En paralelo | 10 (T-387) | Entregar una carpeta suma y cambia; se borra solo lo que se nombra, y lo que se arma en el proyecto se dice aparte | vigente |
| D-465 | 2026-12-31 | En paralelo | T-385 | Al juntar una copia, las listas se unen sin mirar el final de línea y no entra una unión que suma códigos repetidos | vigente |
| D-466 | 2026-12-31 | Compartir | T-412 | Un proyecto que se llama como una palabra común solo frena la publicación escrito como nombre | vigente |
| D-468 | 2026-12-31 | Orden | 10 (T-430) | Una versión lista de Iridium entra en un plazo: a los 30 minutos nada nuevo empieza solo hasta que entre | vigente |
| D-467 | 2026-12-31 | Frentes | 10 (T-429) | De un encargo abierto se cuidan la primera copia y las 2 últimas, y el freno por la papelera se recuerda | vigente |
| D-474 | 2026-12-31 | ideas | T-435 | Lo que Iridium escribe en las ideas se guarda solo en git, T-n por T-n | vigente |
| D-470 | 2026-12-31 | Biblioteca | T-433 | En la PC que publica la Biblioteca, la carpeta manda: nada espera, nada la cambia ni le borra | vigente |
| D-469 | 2026-12-31 | Frentes | 10 (T-431) | Iridium avisa qué carpeta pesada se copia antes de cada turno, y la IA decide si pasa a lo que se arma | vigente |
| D-471 | 2026-12-31 | Preguntas | PR-I10 | Las preguntas con sus piezas se construyen como en las maquetas, las cuatro y en ese orden | vigente |
| D-472 | 2026-12-31 | Pulido | 10 (T-422) | Un clic afuera cierra los cuadros que solo preguntan, no los que tienen algo escrito | vigente |
| D-476 | 2026-12-31 | Frentes | T-438 | Al primero de la fila se le guarda el motor o las pruebas mientras recibe la carpeta o espera algo corto | vigente |
| D-475 | 2026-12-31 | Biblioteca | PL-I34 | Las entradas de la Biblioteca no están en el repositorio: Iridium se arma con lo último publicado | vigente |
| D-473 | 2026-12-31 | En paralelo | 10 (E-185) | Un juntado frenado más de 10 minutos se avisa, y Iridium no lo resuelve por su cuenta | vigente |
| D-477 | 2026-12-31 | En paralelo | 10 (T-441) | El Director manda sobre la cola: empieza ya, ordena y pone condiciones | vigente |
| D-478 | 2026-12-31 | En paralelo | 10 (T-441) | Con tres encargos en la fila, no se abre otro | vigente |
| D-479 | 2026-12-31 | Mapa | 10 (T-440) | Los que están en la fila van en un solo botón del chat | vigente |
| D-480 | 2026-12-31 | Agentes | 10 (T-446) | La segunda vuelta del evaluador, solo cuando hace falta | vigente |
| D-481 | 2026-12-31 | Paridad | 10 (T-448) | La memoria completa se prende por conversación; lo normal sigue en 400 mil | vigente |
| D-482 | 2026-12-31 | Orden | T-442 | Las pruebas que miden tiempo van en `pnpm velocidad`, y las largas en partes | vigente |
| D-483 | 2026-12-31 | Orden | 10 (Q-603) | Cada encargo prueba lo que tocó; la suite completa corre cada 5 | vigente |
| D-484 | 2027-01-01 | En paralelo | T-463 | El Director conduce los encargos en marcha, y primero va lo que mejora la forma de trabajar | vigente |
| D-485 | 2027-01-01 | En paralelo | T-441 | La cola del Director: qué salta «empezar ya», qué frena detenerla y cómo entra una versión pedida | vigente |
| D-486 | 2027-01-01 | Frentes | T-443 | Las pruebas pesadas van de a una por proyecto, hasta dos proyectos a la vez | vigente |
| D-488 | 2027-01-01 | Frentes | T-443 | Las pruebas cortas van por un lugar aparte, una sola en toda la PC | vigente |
| D-487 | 2027-01-01 | En paralelo | T-463 | Lo estancado despierta al Director, la tercera corrida con error lo espera 10 minutos y su corrida usa una foto de git | vigente |
| D-489 | 2027-01-01 | Frentes | T-474 | Una medida recibe la carpeta y el motor recién cuando puede arrancar, y a su turno nadie empieza otra orden | vigente |
| D-490 | 2027-01-01 | Abrir | AB-I4 | «Quiero probar» se construye como en las maquetas, tras otra mirada del evaluador | vigente |
| D-493 | 2027-01-02 | preguntas | PR-I10 | Lo que se muestra va en una línea «Muestra:» debajo de lo que ilustra, y una pregunta sin ella se lee como antes | vigente |
| D-491 | 2027-01-02 | Preguntas | PR-I10 | Un pendiente muestra solo lo que la IA pone a propósito, en una lista por casilla, por opción y arriba | vigente |
| D-495 | 2027-01-02 | Agentes | 10 (T-323) | Un solo teléfono emulado en la PC para todos los proyectos | vigente |
| D-492 | 2027-01-02 | Compartir | 10 (T-478) | Después de «Esperar», Iridium se reinicia solo cuando no se corta nada, sin volver a preguntar; el cartel aparece únicamente al tocar algo | vigente |
| D-494 | 2027-01-02 | Plugins | 10 (T-493) | Un plugin puede marcar la respuesta de un pendiente, nunca enviarla | vigente |
| D-496 | 2027-01-02 | ideas | T-469 | Ante la duda, una idea de más antes que una perdida | vigente |

---

## D-001 — Consolidar en este proyecto las ideas de desarrollo con IA

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 0
- **Estado:** vigente

**Contexto:** en `Ideas/ideas.md` se acumularon varias ideas sobre cómo desarrollar con IA (app propia sobre Claude Code, comentarios sobre la app en desarrollo, preguntas estandarizadas, Claude Design propio), que ya apuntaban a un proyecto común de "herramientas de desarrollo". El usuario pidió juntarlas en un proyecto y sumar el puente PC–celular.

**Decisión:** crear el proyecto (nombre provisorio "Centro de Desarrollo") con esas ideas en `00-idea.md`, y explorarlas antes de construir nada.

**Motivo:** pedido del usuario; las ideas se cruzan entre sí y conviene pensarlas juntas.

**Consecuencias:** las ideas pasan a "Integradas" en `Ideas/ideas.md`. Las de otra app y otro proyecto que usan el celular quedan en sus proyectos, pero dependen de lo que se decida sobre el puente (Q-3).

---

## D-002 — "Centro de Desarrollo" queda como nombre provisorio

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 0
- **Estado:** reemplazada por D-033

**Contexto:** el proyecto necesitaba una carpeta para existir; el nombre salió de las palabras del usuario (Q-2).

**Opciones consideradas:**
1. Dejarlo provisorio y decidir más adelante — no frena nada; cambiarlo es renombrar la carpeta.
2. Elegir un nombre definitivo ahora — sin información suficiente sobre qué termina siendo.

**Decisión:** queda "Centro de Desarrollo" como provisorio.

**Motivo:** el nombre se elige mejor cuando el alcance esté claro.

**Consecuencias:** revisar el nombre al cerrar el hito 2 (o el 6, con la identidad visual). Al cerrar el hito 2, el usuario eligió decidirlo en el hito 6, con la identidad visual (Q-32).

---

## D-003 — El puente PC–celular es un módulo de este proyecto, para que lo usen otros

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 0
- **Estado:** reemplazada por D-005

**Contexto:** el puente lo necesitan este proyecto, otro proyecto y otra app (Q-3).

**Opciones consideradas:**
1. Módulo de este proyecto, pensado para que lo usen otros y construible antes que el resto — hereda la documentación y las decisiones del proyecto; sale rápido.
2. Proyecto propio aparte — más independiente, pero duplica perfil, design system y decisiones.
3. Parte de otro proyecto — otro proyecto todavía está en exploración y su alcance es mucho más grande; el puente quedaría esperando.

**Decisión:** opción 1.

**Motivo:** es una herramienta de desarrollo (llevar al celular lo que se construye en la PC) y es la base que otros proyectos van a usar.

**Consecuencias:** el módulo puede empezar su ciclo reducido apenas cierre el hito 2 general (`plan-desarrollo.md` › El puente PC–celular puede ir primero). En el hito 5 se diseña con una interfaz que otro proyecto y otra app puedan usar. Si en el hito 1 aparece algo existente que alcanza, se reconsidera.

---

## D-004 — Plan de desarrollo propio: exploración y definición más a fondo

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 0
- **Estado:** vigente

**Contexto:** el proyecto es una plataforma de largo plazo con varias áreas, y el usuario quiere explorar todo antes de construir (Q-4).

**Opciones consideradas:**
1. Plan propio, como el de otro proyecto (D-003 de otro proyecto) — más trabajo en los hitos 1 a 5, menos riesgo de una base que no aguanta.
2. La guía de hitos normal — más rápido, pero pensada para apps con un caso de uso central.

**Decisión:** opción 1, en `plan-desarrollo.md`.

**Motivo:** el riesgo principal es construir una base equivocada o algo que ya existe.

**Consecuencias:** el hito 1 explora alternativas por área y repasa las herramientas propias; el hito 2 arma un catálogo de casos de uso.

---

## D-005 — El puente PC–celular es LocalSend más un envío automático desde la PC

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (reemplaza a D-003)

**Contexto:** la exploración del puente (`01-exploracion.md` › Área: Puente PC–celular) mostró que LocalSend ya resuelve el envío, y desde la 1.18 tiene línea de comandos. El usuario ya lo usa y le alcanza (Q-5); lo único que falta es que los archivos lleguen al celular sin mandarlos a mano desde la PC; no hace falta instalar solo (Q-6).

**Opciones consideradas:**
1. Usar LocalSend tal cual y agregar solo el envío automático: que la IA o un proyecto mande un archivo al celular sin intervención — mínimo trabajo, aprovecha lo que ya funciona.
2. Módulo propio con app en el celular (D-003) — mucho más trabajo para algo que ya existe.
3. ADB por Wi-Fi para instalar solo — el usuario no lo necesita y la conexión es frágil.

**Decisión:** opción 1. El puente deja de ser un módulo: es una funcionalidad chica del Centro, que cualquier proyecto (otra app, otro proyecto) puede usar para mandar archivos al celular.

**Motivo:** lo que existe alcanza; construir solo lo que falta.

**Consecuencias:** desaparece el módulo "Puente PC–celular" previsto. En el hito 3 se hace un spike: probar que la línea de comandos de LocalSend manda un archivo sin interacción y que el celular lo acepta solo (dispositivo favorito). Si funciona, se puede usar enseguida, antes de construir el resto. Quedan para el hito 3 la verificación de desarrolladores de Android (que el APK se pueda instalar) y si hace falta Tailscale fuera de casa.

---

## D-006 — El Centro es una app propia para dirigir, con Claude Code (Agent SDK) como motor

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (ajustada por D-015: una sesión por proyecto, varios proyectos a la vez)

**Contexto:** ninguna interfaz existente organiza el trabajo por proyecto y plan (`01-exploracion.md` › Área: Motor y marco). El usuario probó Claude Code Desktop: organiza por sesiones, y no deja ver sobre qué se trabaja, ni los docs, ni el design system sin ir al navegador (Q-8).

**Opciones consideradas:**
1. App propia para dirigir, con Claude Code como motor — un solo lugar con el proyecto, sus docs, el diseño y la conversación; más trabajo.
2. Paneles propios dentro de Claude Code Desktop (mods) — menos trabajo, pero algo muy nuevo y no resuelve ver docs y diseño al lado.
3. Hacer crecer el gestor anterior en VS Code — atado a lo que VS Code permite mostrar.

**Decisión:** opción 1 (Q-7). La conversación con la IA vive **dentro** de la app, al lado de los docs y el diseño del proyecto, usando el Agent SDK (que es el motor de Claude Code empaquetado para usarlo desde otra app). No se copian las funciones de Claude Code Desktop que no hacen falta para dirigir (sesiones en la nube, Dispatch, muchas sesiones en paralelo): para eso se sigue usando Desktop o la CLI.

**Motivo:** lo que le falta al usuario no es el chat, sino ver el proyecto mientras conversa. El Agent SDK da lo mismo que Claude Code (herramientas, skills, conectores, permisos) y deja la interfaz libre.

**Consecuencias:** la app tiene que dibujar la conversación, los pedidos de permiso y los cambios de la IA (el SDK no trae interfaz). Se usa la suscripción, no la API (ver `01-exploracion.md` › Usar la suscripción y no la API), a confirmar en el hito 3. En el hito 5 se hace un spike: una conversación con el Agent SDK dentro de una ventana propia. Si Anthropic cambia la política, la app debe poder abrir Claude Code en lugar de manejarlo.

---

## D-007 — El Agent SDK se usa directo, pero aislado en un solo lugar de la app

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (completa a D-006)

**Contexto:** Claude Code y su SDK van a cambiar, y mañana el mejor motor puede ser otro (Codex, modelos locales). El usuario planteó que, si la IA hace la adaptación, quizás no haga falta independizarse de antemano (Q-9, Q-10). Análisis en `01-exploracion.md` › Cuánto cuesta de verdad cambiar de motor, si la IA hace la adaptación.

**Opciones consideradas:**
1. Agent SDK directo, aislado en un solo lugar ("frontera") — todas las funciones de Claude, rápido de construir; cambiar de motor es que la IA reescriba esa pieza.
2. Capa intermedia con ACP desde el principio — cambiar de motor es elegir otro, pero se pierden funciones de Claude y depende de adaptadores de terceros.
3. Agent SDK directo sin cuidar dónde se usa — lo más rápido, lo más caro de cambiar.
4. Motor propio que llama a cualquier modelo — rehacer Claude Code; descartado.

**Decisión:** opción 1.

**Motivo:** el costo de cambiar de motor es parecido en 1 y 2, y lo difícil de un cambio (funciones exclusivas, historial, comportamiento de la IA) pesa igual en las dos. La 1 da más hoy con menos piezas de terceros.

**Consecuencias:**
- En el hito 5 la arquitectura define la frontera: el único lugar de la app que habla con el SDK. Ninguna otra parte lo usa.
- Las funciones exclusivas de Claude (modos de permiso, plan, subagentes, hooks) se pueden usar, pero se listan en la arquitectura y el centro de la app no depende de ellas.
- La app guarda su propio resumen de cada sesión; no depende del historial interno de Claude.
- Si ACP madura o hace falta usar varios motores, se agrega detrás de la misma frontera.

---

## D-008 — El plan se ve como un gráfico de fases y pasos leído de `docs/`; sin kanban ni canvas por ahora

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente

**Contexto:** ninguna herramienta conoce el ciclo completo de la guía de hitos; las que funcionan guardan el plan en archivos y dibujan una vista encima (`01-exploracion.md` › Área: Proyectos y plan). El usuario respondió Q-11 y Q-12.

**Opciones consideradas:**
1. Mapa de hitos como gráfico de fases con sus pasos, cada uno enlazado a su documento — muestra dónde se está y qué falta.
2. Tablero kanban de tareas — descartado: es la IA quien interpreta lo que quiere el usuario y ubica cada tarea; al usuario no le sirve moverlas.
3. Gestor externo (Linear, Plane) — descartado: duplica el plan fuera del repo.
4. Canvas para pensar las ideas (Excalidraw, tldraw, Miro) — postergado: el usuario todavía no sabe cómo lo estructuraría.

**Decisión:** opción 1. La verdad del plan sigue en `docs/` (estado, hitos, áreas, iteraciones, decisiones, `Q-n`); el Centro la lee y la dibuja como **fases (hitos) con sus pasos** (áreas, iteraciones, pasos de un módulo), marcando lo hecho, lo que está en curso y lo pendiente. Cada fase y cada paso abre el documento o la sección que lo detalla. Los diagramas sueltos (arquitectura, flujos) los arma la IA en Mermaid dentro de los docs. No hay canvas por ahora.

**Motivo:** el usuario quiere ver con claridad dónde está y bajar al detalle cuando lo necesita; no quiere administrar tareas, porque eso lo hace la IA.

**Consecuencias:**
- La forma exacta del gráfico se elige en los hitos 4 y 6; hay una prueba con tres variantes (Q-13). El usuario prefiere cajas dentro de cajas (opción A): los módulos van como otra caja y los hitos reabiertos se marcan. Mermaid alcanza para probar; en la app puede dibujarse con componentes propios (React Flow) si hace falta tocar cada paso.
- La guía de hitos tiene que dejar los pasos de cada hito en un formato que el Centro pueda leer (tablas con estado); se revisa en el hito 3 (formato de la documentación).
- El canvas queda en "Ideas para después" de `00-idea.md`, con Excalidraw como candidato (libre, se mete en la app).

---

## D-009 — La guía de hitos suma las mejoras 1 a 6 tomadas de otros métodos

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente

**Contexto:** se comparó la guía con Spec Kit, BMAD, Kiro, OpenSpec, Task Master y Backlog.md (`01-exploracion.md` › Guía de hitos frente a otros métodos). La guía es mejor en alcance, en cómo trata a alguien que no programa y en el cuidado del contexto, pero confía en que se noten los huecos en vez de tener pasos que los busquen. El usuario respondió Q-14.

**Opciones consideradas:**
1. Las de valor alto y medio (1 a 6).
2. Solo las dos de valor alto (revisión de coherencia y verificación de iteraciones).
3. Todas, incluidas escenarios, retrospectiva y dependencias entre tareas — descartado: suma peso sin uso claro todavía.
4. Ninguna por ahora.

**Decisión:** opción 1. Se agregan a la guía: revisión de coherencia al cerrar el hito 6, verificación al cerrar cada iteración, procedimiento para corregir el rumbo, cambios como propuestas después del lanzamiento, pista corta para errores y cambios chicos, y contexto por iteración.

**Motivo:** las dos de valor alto atacan los errores más caros (plan mal armado, iteración dada por buena sin funcionar); las cuatro medias resuelven huecos que ya aparecieron en proyectos reales, como volver atrás sin saber cómo.

**Consecuencias:**
- El trabajo se hace en el proyecto `Skills`, en una sesión aparte; desde acá no se toca.
- La mejora 3 incluye el caso de Q-13: una funcionalidad que obliga a cambiar el motor y volver a un hito anterior (típico en juegos y en proyectos que pasan a plugins).
- Las mejoras 7 a 9 quedan como posibles; la 9 (dependencias entre tareas) se revisa si el Centro corre varios agentes a la vez.

---

## D-010 — Bandeja propia de pendientes; las `Q-n` suman tipo y si frenan; pruebas y tareas como listas

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (ajustada por D-022)

**Contexto:** ninguna herramienta junta lo que espera del usuario entre proyectos; las bandejas que existen son para aprobar acciones de agentes (`01-exploracion.md` › Área: Pendientes del usuario). El usuario respondió Q-16 y Q-17, contó que la IA sigue preguntando en el chat lo que debería ser una `Q-n`, y pidió listas con un campo de texto por punto para pruebas y tareas.

**Opciones consideradas:**
1. Bandeja propia que lee los archivos de cada proyecto, con un formato de `Q-n` más rico.
2. Bandeja de terceros (Agent Inbox, HumanLayer) — descartado: son para aprobar acciones, atadas a otro marco o a la nube.
3. Seguir con el visor del Gestor, proyecto por proyecto — se queda corto: no junta todos los proyectos.

**Decisión:** opción 1.
- La verdad queda en `estado.md` y `respuestas/` de cada proyecto; el Centro los junta. Muestra primero lo que frena a un proyecto y después el resto (Q-16).
- Cada `Q-n` dice su **tipo** (decisión, consulta, prueba, tarea, formulario) y si **frena** el próximo paso.
- Pruebas y tareas son **listas**: cada punto se marca y lleva un campo de texto.
- Los formularios se usan para **arrancar un proyecto**: tipo (app, juego), plataformas y los datos del perfil; opcionales, por partes y con "no sé todavía" en cada campo (Q-17). Su forma se toma de la elicitación de MCP, escrita en los archivos: no se agrega ningún MCP ni skill.
- Las preguntas del chat que no se contestan en el momento pasan a `Q-n` (el Centro lo hace solo; mientras tanto, lo dice la guía).

**Motivo:** el usuario quiere un solo lugar donde ver qué espera de él y saber qué es urgente; las listas con nota evitan que varios problemas se mezclen en un "Otro"; y cuidar el contexto descarta un MCP o skill extra.

**Consecuencias:**
- Cambios de la guía, en `Skills`: tipos y "frena" en el formato de `Q-n`, listas con nota, regla de las preguntas del chat y formulario de arranque. El visor del gestor anterior tiene que entender el formato nuevo (proyecto aparte).
- Los formatos exactos (cómo se escribe una lista o un formulario en markdown) se fijan en el hito 3 (formato de la documentación).

## D-011 — Diseño: lienzo y biblioteca propios sobre `DESIGN.md`, armados con lo que ya existe

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (responde Q-18 y Q-19)

**Contexto:** hoy se diseña en Claude Design, en la nube. Las alternativas locales (Open Design, Open CoDesign) generan diseños pero no tienen el lienzo con versiones lado a lado y comentarios que sirvió en otra app; las que lo tienen están en la nube. `DESIGN.md` ya es un formato abierto y es el que usa `impeccable` (`01-exploracion.md` › Área: Diseño).

**Opciones consideradas:**
1. Lienzo y biblioteca propios en el Centro; el diseño lo hace la IA con skills.
2. Usar Open Design tal cual — sin lienzo, telemetría siempre encendida, datos fuera del proyecto.
3. Seguir con Claude Design en la nube y que el Centro guarde solo la biblioteca — no es local y el producto cambia sin aviso.

**Decisión:** opción 1, elegida por el usuario, **sin construir desde cero**:
- El formato es `DESIGN.md` en cada proyecto. La biblioteca es una carpeta local: por cada estilo guardado, su captura y su `DESIGN.md` extraído de la página (Q-19).
- Los prototipos son HTML dentro del proyecto; el Centro los muestra en un lienzo, lado a lado, con comentarios pegados a elementos y guardados en archivos. La pieza de comentarios es la misma que usará Revisión de la app.
- Se toma código de Open Design (Apache-2.0) y Open CoDesign (MIT) donde sirva y la licencia lo permita, con aviso de autoría. De `impeccable` y de los tipos de Claude Design se toman las ideas y las instrucciones; el código del lienzo de Anthropic no es abierto y no se copia.
- El diseño lo sigue haciendo Claude con skills (`impeccable` y un extractor de estilos adaptado); se refinan juntando lo mejor de las que existen.

**Motivo:** el usuario quiere todo local y no reinventar lo que ya existe; lo que falta no es quién diseñe sino dónde ver, comparar, comentar y guardar.

**Consecuencias:**
- Hito 3: estudiar el código de Open Design y Open CoDesign, las skills de diseño y los tipos de Claude Design (`01-exploracion.md` › Pistas para la investigación técnica (hito 3)).
- Las skills de diseño que se adapten viven en `Skills`, como el resto (idea 7).
- Claude Design en la nube queda como respaldo mientras el Centro no exista.

---

## D-012 — Revisión de la app: extensión del navegador, comentarios en archivos planos

- **Fecha:** 2026-10-21
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (responde Q-20 y Q-21); lo de «solo web» lo cambia D-047

**Contexto:** señalar un elemento y pasárselo a la IA ya existe (panel de Claude Code Desktop, `impeccable live`, Agentation, React Grab), pero ninguna herramienta guarda el comentario en el proyecto para la sesión siguiente (`01-exploracion.md` › Área: Revisión de la app).

**Opciones consideradas:**
1. Pieza dentro del Centro, que abre la app desde afuera (web y Electron) y suma variantes en vivo con `impeccable` — más grande; depende de que el Centro exista.
2. Agentation dentro de cada app — solo React, hay que tocar cada proyecto, notas fuera de los archivos.
3. Panel de Claude Code Desktop con `impeccable live` — no guarda nada.
4. Extensión del navegador, solo web, sin variantes — propuesta del usuario.

**Decisión:** opción 4, propuesta por el usuario:
- Una extensión del navegador: se selecciona un elemento como en Claude Design y se **deja** el comentario o se **envía en el momento** a la sesión abierta. Sin variantes.
- Solo apps web en desarrollo (y los prototipos HTML de Diseño). Sirve con cualquier framework.
- Cada comentario es un archivo plano en una carpeta del proyecto: texto, página, selector, texto visible, captura recortada y, cuando el framework lo marca en modo desarrollo, archivo y línea de origen. El `CLAUDE.md` del proyecto dice dónde están.
- Un programa chico en la PC recibe los comentarios de la extensión y los escribe en el proyecto que corresponde; cuando exista el Centro, lo hace el Centro.
- Ciclo (Q-21): la IA lo cierra al resolverlo y queda en el historial; se puede reabrir o dejar uno nuevo.

**Motivo:** más simple que la opción 1 y sirve desde ya, sin esperar al Centro; el modo desarrollo da gratis la ubicación en el código.

**Consecuencias:**
- Electron y Android quedan fuera por ahora (`00-idea.md` › Ideas para después).
- `impeccable live` sigue disponible por su cuenta; el Centro no lo integra.
- Hito 3: extensión y programa local, marcas de origen por framework, cómo llega "enviar ahora" a la sesión (`01-exploracion.md` › Pistas para la investigación técnica (hito 3)).
- El selector es el mismo que usará el lienzo de Diseño (D-011).

---

## D-013 — El gestor anterior queda solo con mantenimiento hasta que el Centro lo cubra

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (responde Q-22)

**Contexto:** el Gestor (extensión de VS Code, 1.2.0) ya resuelve parte del Centro y su código, salvo una capa chica, no depende de VS Code (`01-exploracion.md` › Repaso de lo propio › el gestor anterior y su visor).

**Opciones consideradas:**
1. Solo mantenimiento — no se duplica trabajo; lo nuevo va al Centro.
2. Seguir sumándole funciones — mejor mientras tanto, pero es trabajo que el Centro rehace.
3. Congelarlo — dejaría de entender los formatos nuevos de la guía.

**Decisión:** opción 1, elegida por el usuario: arreglos y lo necesario para entender los formatos nuevos de la guía (D-010). Las funciones nuevas se piensan para el Centro.

**Motivo:** el Gestor es el primer pedazo del Centro; crecer en los dos lados es hacer dos veces lo mismo.

**Consecuencias:**
- La relación definitiva (incorporarlo, reemplazarlo o convivir) se decide en el hito 2; todo apunta a que el Centro lleve su código.
- Las funciones pendientes del Gestor (búsqueda, grupos, abrir en ventana nueva) pasan a ser casos de uso a considerar para el Centro en el hito 2.
- Los cambios al Gestor se hacen en su proyecto, cuando el usuario lo abra.

---

## D-014 — Skills locales donde la licencia lo permite; las de Anthropic que no se pueden copiar, desde la cuenta

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 1
- **Estado:** vigente (responde Q-23)

**Contexto:** de la cuenta de claude.ai bajan una segunda copia de `impeccable` (más nueva que la local), los plugins `design` y `engineering` y las skills de Anthropic. Las de Word, PDF, PowerPoint, Excel, navegador y control de la PC prohíben por licencia sacar copias fuera de los servicios de Anthropic (`01-exploracion.md` › Repaso de lo propio › Skills).

**Opciones consideradas:**
1. Local todo lo que la licencia permite; las que no, desde la cuenta como excepción; el resto se quita.
2. Todo local sin excepción — se pierden las skills de documentos.
3. Dejar todo como está — siguen las copias dobles.

**Decisión:** opción 1, elegida por el usuario:
- A `Skills`, con una sola copia: `impeccable` (la versión más nueva), `skill-creator` y lo que sirva de los plugins `design` y `engineering`, una vez confirmada su licencia.
- Quedan desde la cuenta, como excepción: las de documentos (Word, PDF, PowerPoint, Excel) y las del navegador y el control de la PC, que tampoco se pueden copiar.
- Se quita de la cuenta lo demás: lo que se trajo a local y lo que sin conectores no sirve en la PC (investigación, docs, Google Workspace, resumen de la mañana, importar memoria).

**Motivo:** respeta la preferencia de tener todo en la PC (`00-idea.md`, idea 7) sin perder lo que no tiene reemplazo.

**Consecuencias:**
- Trabajo en una sesión de `Skills`: traer las skills, sacar la copia vieja de `impeccable` y decidir qué de `design` y `engineering` no choca con la guía de hitos.
- Después, el usuario quita de su cuenta lo que ya no tiene que bajar.
- El gestor de skills del Centro muestra de dónde viene cada una y avisa de las copias dobles.

---

## D-015 — Una sesión de IA por proyecto; varios proyectos trabajando a la vez

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 2
- **Estado:** vigente (surge de la respuesta a Q-26; ajustada por D-021)

**Contexto:** D-006 dejaba afuera "muchas sesiones en paralelo", pensando en varias sesiones dentro de un mismo proyecto, como hace Claude Code Desktop. Al revisar el catálogo, el usuario aclaró que quiere abrir un proyecto y trabajar enfocado en él, y también volver a la vista general y trabajar en otro mientras la IA del primero sigue trabajando.

**Opciones consideradas:**
1. Una sesión por proyecto, varios proyectos a la vez — cada proyecto tiene su conversación, que sigue aunque no esté a la vista.
2. Una sola sesión a la vez en toda la app — más simple, pero obliga a esperar o cortar para cambiar de proyecto.
3. Varias sesiones dentro de un mismo proyecto (como Desktop) — sigue afuera: pide copias aisladas del proyecto y revisar cambios cruzados; para eso queda Desktop o la CLI.

**Decisión:** opción 1. La app tiene una **vista general** (todos los proyectos, la bandeja, la biblioteca de diseño, las skills) y una **vista por proyecto**, donde todo es de ese proyecto (docs, plan, conversación, diseño, comentarios). Cada proyecto tiene su propia sesión de IA, que sigue trabajando aunque se pase a otro; la vista general muestra cuáles están trabajando, esperando un permiso o terminadas.

**Motivo:** el usuario dirige varios proyectos; esperar a que la IA termine en uno para pasar a otro desperdicia su tiempo.

**Consecuencias:**
- Base: B-4 tiene que manejar varias sesiones a la vez, y B-11, las dos vistas (`02-definicion.md` › Lo que la base tiene que dar). Casos C-49 a C-51.
- Hito 3: confirmar que la suscripción permite varias sesiones del Agent SDK a la vez. Comparten el mismo límite de uso, así que varios proyectos trabajando lo gastan más rápido; la app tiene que mostrarlo (C-7).
- Un pedido de permiso en un proyecto que no está a la vista lo frena hasta que se responde: por eso la vista general lo muestra, y C-51 avisa.
- Hito 4: cómo se pasa de la vista general a la de un proyecto y cómo se ven las sesiones en marcha.

---

## D-016 — El MVP es dirigir proyectos conversando con la IA: cinco funcionalidades, once casos

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 2
- **Estado:** vigente (responde Q-28)

**Contexto:** el catálogo tiene 51 casos en siete áreas, revisado en tres tandas (Q-25 a Q-27). El riesgo mayor del proyecto es no terminar nunca (`01-exploracion.md` › Riesgos iniciales).

**Opciones consideradas:**
1. Solo los once casos *Must*: vista general, vista de proyecto con la IA, varios proyectos a la vez, mapa del plan, bandeja.
2. Sumar lo que hoy hace el Gestor (scripts, fichas) — MVP más grande sin ganar nada, porque el Gestor sigue en uso.
3. Sumar una parte de Diseño — es un área del tamaño de una app; Claude Design sigue de respaldo.

**Decisión:** opción 1 (`02-definicion.md` › MVP en un párrafo). El envío de APK al celular (C-40) va aparte y puede hacerse antes.

**Motivo:** es lo mínimo que ya cambia cómo trabaja el usuario: dirigir y responder desde un lugar, con la IA al lado del proyecto. Cinco funcionalidades está en el límite que recomienda la guía.

**Consecuencias:**
- Diseño, Revisión de la app y Skills quedan para después del MVP; cada una como módulo (`plan-desarrollo.md` › Qué cambia en cada hito).
- La base igual se diseña para todo el catálogo (B-1 a B-12), aunque el MVP use solo una parte.

---

## D-017 — El Centro y el Gestor conviven hasta que el Centro lo cubra

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 2
- **Estado:** vigente (responde Q-29; completa D-013)

**Contexto:** D-013 dejó el Gestor solo con mantenimiento y la relación para este hito. El MVP (D-016) no trae scripts, fichas ni abrir en VS Code.

**Opciones consideradas:**
1. Conviven hasta que el Centro lo cubra; después el Gestor queda como acceso rápido en VS Code o se retira.
2. El Centro lo reemplaza desde la primera versión — el MVP crece con scripts, fichas, búsqueda y grupos.
3. Conviven siempre — dos herramientas que leen lo mismo y cada cambio de formato se hace dos veces.

**Decisión:** opción 1, elegida por el usuario.

**Motivo:** mantiene chico el MVP sin que el usuario pierda nada mientras tanto.

**Consecuencias:**
- Los dos leen y escriben los mismos archivos (`.proyecto.json`, `estado.md`, `respuestas/`): el Centro no puede cambiar esos formatos sin que el Gestor los entienda (B-2).
- Cuando el Centro cubra C-8 a C-12, se decide si el Gestor queda como acceso rápido o se retira.
- En el hito 5, que el Centro pueda llevarse el código del Gestor es un argumento a favor de TypeScript y React.

---

## D-018 — El Centro también edita las skills y la guía de hitos

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 2
- **Estado:** vigente (surge de la respuesta a Q-31)

**Contexto:** la definición decía que el Centro solo lee el formato de la guía y que los cambios se hacen en `Skills`. El usuario planteó que, si desde el Centro se ven y se quitan las skills locales, también se tienen que poder editar, y que `Skills` queda absorbido por el Centro.

**Opciones consideradas:**
1. El Centro edita las skills y la guía, con la IA, igual que trabaja en cualquier proyecto.
2. El Centro solo las muestra y la edición sigue en sesiones aparte de `Skills`, desde VS Code.

**Decisión:** opción 1. El área Skills suma editar una skill o la guía (C-52) y, cuando cambia el formato de la guía, mostrar qué proyectos quedaron atrás y ponerlos al día (C-53). Los archivos se quedan donde están (Q-33, opción A): las propias en `Skills/skills/`, instaladas como enlaces en `.claude\skills\`; el Centro las lee y edita por ahí, como hoy.

**Motivo:** ver y quitar sin poder editar obliga a salir del Centro para lo que más cambia; y poner al día el formato de los proyectos ya es trabajo que se hace a mano.

**Consecuencias:**
- `02-definicion.md` › Fuera de alcance deja de excluir los cambios a la guía; B-12 suma editar las skills propias.
- El Centro no mueve ni reinstala skills: distingue un enlace (propia, en `Skills`) de una carpeta real (copia de un tercero, como `impeccable`) o de una que baja de la cuenta (`synced`), y eso le dice de dónde viene cada una (C-44).
- Mientras el Centro no exista, todo sigue igual: los cambios a la guía se hacen en una sesión de `Skills`.
- El Centro edita skills que usan todos los proyectos: un error las rompe para todos, así que el cambio tiene que poder deshacerse (git) y probarse antes (hito 5).

---

## D-020 — Marco de la app: barra lateral de íconos, barra de sesiones arriba, conversación al centro y «Seguí» para arrancar

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 4
- **Estado:** vigente (precisa D-015 y la funcionalidad *Must* «Vista de un proyecto»; ajustada por D-022)

**Contexto:** D-015 dejó para el hito 4 cómo se pasa de la vista general a la de un proyecto y cómo se ven las sesiones en marcha. Se propusieron barra lateral con la lista de proyectos, inicio con tarjetas o pestañas; para la vista del proyecto, contenido con el chat a la derecha, chat grande o pestañas; y si la IA arranca sola al abrir un proyecto.

**Decisión** (respuestas del usuario en el chat):
- **Barra lateral compacta, solo íconos**: cada ícono es una sección de la app (Proyectos, Bandeja; después Diseño, Skills…).
- **Barra de sesiones arriba a la derecha**, como una barra de tareas: una ficha por sesión abierta con su estado; tocarla abre ese proyecto.
- **Proyectos se ve como el Gestor**: tarjetas agrupadas por estado, con el número de pendientes arriba a la derecha.
- **Vista del proyecto con la conversación grande al centro** y el mapa o los docs al costado; un botón la pasa al panel derecho.
- **Cambiar de proyecto o de sección no recarga nada.**
- **La IA arranca con el botón «Seguí»**, no sola al abrir el proyecto.

**Motivo:** los íconos dejan lugar a las áreas que vienen sin cambiar la navegación (B-11); la barra de sesiones muestra quién espera desde cualquier lugar (C-50) sin ocupar una columna; «Seguí» evita gastar uso de la suscripción al entrar solo a mirar o responder.

**Consecuencias:**
- `02-definicion.md` › Must: «que arranca sola» pasa a «que retoma con un botón «Seguí»».
- `04-ux.md` › Arquitectura de información, W-1 a W-3 y H-1 a H-6.
- Hito 5: cada proyecto abierto guarda su vista en memoria y las sesiones siguen aunque no estén a la vista.

---

## D-019 — Formato de `docs/` para el Centro: portón como lista, estados con palabras fijas, `Tipo:` en las `Q-n` y pruebas con casillas

- **Fecha:** 2026-10-22
- **Ámbito:** general
- **Hito o paso:** 3
- **Estado:** vigente (completa D-008 y D-010)

**Contexto:** D-008 y D-010 dejaron para el hito 3 cómo escribir en `docs/` los pasos del mapa, el tipo y el "frena" de las `Q-n` y las listas. La revisión de los `docs/` reales y del lector del Gestor (`research/formato-documentacion.md`) mostró que casi todo ya se puede leer; faltan los pasos de los hitos que no son de construcción, el tipo de cada pregunta y la forma de las listas.

**Opciones consideradas (pasos de los hitos 0 a 6, 8 y 9):**
1. El portón: cada documento de hito termina con su checklist de salida, marcada a medida que se cumple.
2. Una tabla de pasos propia en cada documento — más detalle, pero más trabajo y más variación entre proyectos.
3. Solo el estado del hito, sin pasos.

**Decisión:** opción 1, elegida por el usuario. Además, sin alternativas que valieran la pena:
- Los estados empiezan por una palabra fija (pendiente · en curso · reabierto · bloqueado · aprobada provisional · completo · validado · saltado); lo que sigue es libre.
- Cada `Q-n` lleva como primera línea del contexto `Tipo: <decisión · consulta · prueba · tarea · formulario>` y ` · frena` cuando no deja seguir el Próximo paso. Sin esa línea, es una consulta que no frena.
- Pruebas y tareas: puntos `- [ ]` con sangría dentro del contexto; la respuesta repite cada punto marcado o no, con una nota después de ` — `.
- El formulario de arranque se fija cuando se construya (fuera del MVP).

**Motivo:** el portón ya lo revisa la IA en cada hito, así que escribirlo no suma trabajo y muestra cuánto falta para cerrar. El resto mantiene compatible el visor del Gestor (probado con su lector): nada viejo se rompe y nada nuevo lo confunde.

**Consecuencias:**
- Cambios a la guía, en `Skills` (se suman a los de D-009 y D-010): portón como lista al final de cada documento de hito, palabras de estado, línea `Tipo:`, listas con casillas y la forma de la respuesta. Va con una fecha de formato nueva, para que la auditoría vea qué proyectos quedaron atrás.
- El Gestor no necesita cambios para convivir (D-017); mostrar el tipo o las casillas es una mejora opcional de ese proyecto.
- El Centro lee con tolerancia, como el Gestor: por títulos y nombres de columna, y lo que no entiende lo muestra como texto.
- Este proyecto ya puede escribir sus `Q-n` y sus portones así desde ahora.


---

## D-021 — La IA trabaja sin pedir permisos ni quedarse esperando: lo que necesita del usuario lo deja como `Q-n` y cierra

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 4
- **Estado:** vigente (respuesta a Q-34 › F-2; cambia C-5 y ajusta D-015)

**Contexto:** F-2 diseñaba cómo responder, en medio de una sesión, los permisos y las preguntas con opciones de la IA; mientras tanto la sesión espera sin límite (S-1). Al recorrerlo, el usuario dijo que no quiere tener la IA parada esperándolo, que no pasa nada si tiene que cerrar su iteración para preguntar, y que usa (y cree que siempre va a usar) el modo *bypass permissions*.

**Opciones consideradas:**
1. Sesiones sin pedidos de permiso (*bypass*) y sin preguntas en el chat: lo que la IA necesita del usuario lo escribe como `Q-n` y cierra su iteración.
2. Como estaba: permisos y preguntas en la ventana; la sesión espera la respuesta.
3. Un modo intermedio (acepta ediciones, o un clasificador decide): pregunta menos, pero igual puede quedar esperando.

**Decisión:** opción 1, elegida por el usuario.
- Todas las sesiones del Centro corren en modo *bypass*.
- La herramienta de preguntas con opciones queda desactivada en el Centro. Cada sesión recibe la instrucción de anotar lo que necesita como `Q-n` en `estado.md` y cerrar la iteración (estado al día y **Próximo paso**), como ya pide la guía.
- Si igual llega un pedido de permiso (Claude Code protege algunas rutas aun en este modo; se confirma en el hito 5), la sesión no espera: se rechaza solo, con un mensaje que le pide a la IA anotarlo como `Q-n`.
- Los estados de una sesión quedan en tres: trabajando · terminada · error. Ya no existe «te espera».

**Motivo:** una sesión esperando frena el proyecto sin que se note (es una de las señales de que el Centro no funciona, `02-definicion.md` › Criterios de éxito). Cerrar la iteración deja todo escrito, no gasta uso mientras el usuario no responde y se retoma con **Seguí**.

**Consecuencias:**
- C-5 pasa a «La IA trabaja sin pedir permisos ni esperarlo; lo que necesita lo deja como `Q-n`» (`02-definicion.md`). En `04-ux.md`: H-2, H-5, F-2, F-6, W-3 y W-4.
- Seguridad: la IA ejecuta y borra sin preguntar. Los resguardos son git en cada proyecto y poder frenarla, por eso Q-35 (Detener) pesa más. Cambia el requisito de permisos de `perfil-proyecto.md` (el nivel sigue en P2).
- Elegir otro modo de permisos por proyecto queda como idea para después, si algún día hace falta.
- Hito 5: cómo se pasa la instrucción a cada sesión y qué pedidos pueden llegar igual en *bypass*.
- **Precisado por D-224 y D-254 (2026-12-03):** un proyecto puede tener varias conversaciones trabajando a la vez: la del proyecto y una por cada frente en paralelo, cada una en su copia. Cada IA deja sus `Q-n` igual: la de un frente, en el `estado.md` de su frente.

---

## D-022 — Pendientes por proyecto con el contexto completo, avisos dentro de la app y Proyectos en una sola grilla

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 4
- **Estado:** vigente, salvo el color de cada estado en Proyectos, reemplazado por D-034, y el orden por estado, reemplazado por D-136 (respuesta a Q-34 › F-3, W-2 y W-5; ajusta D-010 y D-020; la lectura de W-5, confirmada en Q-36)

**Contexto:** W-5 era una bandeja con todas las `Q-n` de todos los proyectos en una lista plana, con el detalle de una a la vez y el contexto como enlaces. W-2 agrupaba los proyectos en secciones plegables, como el Gestor. El usuario pidió, para F-3: íconos a la izquierda, al lado una columna angosta de pendientes por proyecto y, en el área grande, el detalle de cada proyecto (no de una pregunta a la vez), con todo lo necesario para decidir ahí mismo y, si hace falta, un panel a la derecha. Para W-5: que no le interesa una bandeja completa, que le alcanza con avisos dentro de la app y con moverse entre proyectos sin recargar ni cortar sesiones. Para W-2: que ahora hay más lugar y se puede agrupar sin el anidamiento de pausado, archivado y en rescate, quizás solo con colores.

**Opciones consideradas (Proyectos):**
1. Una sola grilla ordenada por estado, con el color del estado y su nombre en cada tarjeta.
2. Una columna por estado, una al lado de la otra — se ve el reparto, pero los estados con un solo proyecto desperdician una columna.
3. Grupos plegables, como estaba.

**Decisión** (respuestas del usuario en el chat):
- **Pendientes** (antes Bandeja) se arma por proyecto. Junto a los íconos, una columna angosta con los proyectos que tienen pendientes, los que frenan primero. En el área grande, todos los pendientes del proyecto elegido, uno debajo del otro, cada uno con todo lo necesario para decidir: las secciones y decisiones que cita se ven ahí mismo, sin ir a buscarlas.
- Un **panel derecho**, cerrado salvo que se pida, muestra un documento entero; más adelante, lo de Diseño (el lienzo).
- Con los pendientes respondidos, **Seguí** desde ahí arranca la sesión del proyecto sin abrirlo.
- **No hay bandeja de avisos.** Alcanzan avisos dentro de la app cuando una sesión termina, deja preguntas nuevas o falla, y la barra de sesiones para ir a cada proyecto sin recargar ni cortar nada. C-51 pasa a *Must*, solo dentro de la app; los avisos de Windows siguen para después.
- **Proyectos:** opción 1. Sin grupos plegables; cada tarjeta lleva el color de su estado y el nombre del estado (el color solo no alcanza, `04-ux.md` › Accesibilidad). Los archivados se ocultan con un interruptor.

**Motivo:** responder por proyecto mantiene en la cabeza el contexto de uno solo; ver las citas ahí evita saltar entre documentos para decidir; la ventana del Centro tiene mucho más lugar que el panel del Gestor.

**Consecuencias:**
- `02-definicion.md`: C-21 y C-51, la funcionalidad de pendientes y el glosario.
- `04-ux.md`: H-1, H-9, H-13 (nueva), F-3, W-2, W-4, W-5 y W-6.
- D-010 sigue (pendientes propios, tipo, frena, listas), pero la bandeja se ve por proyecto. D-020 sigue, salvo que Proyectos ya no se ve como el Gestor.
- Hito 5: leer las secciones citadas para mostrarlas dentro; los lectores de códigos y citas del Gestor son la base.
- Q-36 confirmó la sección propia (opción A) frente a una pestaña de pendientes en cada proyecto o las dos cosas.

---

## D-023 — El uso de la suscripción y el contexto de cada sesión, siempre a la vista

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 4
- **Estado:** vigente (respuesta a Q-34 › F-5; C-7 pasa a *Must*)

**Contexto:** F-5 mostraba el uso de la suscripción solo cuando se agotaba; C-7 (ver el uso) era *Could*. El usuario pidió que el porcentaje de uso y el de contexto estén siempre a la vista, y que el de contexto vaya con la conversación de cada sesión.

**Opciones consideradas:**
1. Siempre a la vista: el uso en la barra de arriba y el contexto en cada conversación.
2. Solo cuando se agota, como estaba.
3. En una pantalla de Ajustes.

**Decisión:** opción 1, elegida por el usuario. La barra de arriba muestra el uso de la ventana de 5 horas y de la semana (al pasar el mouse, cuándo se libera cada una). Cada conversación muestra cuánto contexto lleva usado, y se marca cuando pasa el 80 %, que es cuando conviene un chat nuevo.

**Motivo:** varias sesiones gastan el mismo límite (D-015), así que el uso importa en todo momento; el contexto dice cuándo una conversación ya rinde menos.

**Consecuencias:**
- C-7 pasa a *Must* (`02-definicion.md`). En `04-ux.md`: H-12 (nueva), F-5, W-1 y W-3.
- Hito 5: el uso ya llega con cada respuesta (S-1); falta confirmar cómo se lee el contexto de una sesión y cómo se pide el uso al abrir la app sin gastar (`/usage`).

---

## D-024 — El botón «Detener» la IA entra al MVP

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 4
- **Estado:** vigente (responde Q-35; separa de C-4 el frenar a la IA, como C-54)

**Contexto:** frenar a la IA era parte de C-4 (*Should*). Con el modo *bypass* (D-021) la IA ya no pide permisos, así que sin un botón la única forma de frenarla era cerrar la app (F-6).

**Opciones consideradas:**
1. «Detener» entra al MVP; ver qué archivo toca la IA sigue en *Should* con C-4.
2. Queda en *Should* con C-4.

**Decisión:** opción 1, elegida por el usuario. Detener frena la sesión en el acto, sin confirmación; la conversación queda y se retoma con **Seguí**.

**Motivo:** sin pedidos de permiso, es el único freno inmediato; y es poco trabajo, porque el SDK ya permite cortar una sesión.

**Consecuencias:**
- `02-definicion.md`: caso C-54 (*Must*), en la funcionalidad «Vista de un proyecto». `04-ux.md`: H-14, W-3 y Principios de interacción.
- Hito 5: confirmar que cortar una sesión deja la conversación lista para retomar.

---

## D-025 — La frontera con el motor: una interfaz propia, sesiones en *bypass* con la instrucción del Centro, y Detener que no cuenta como error

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 5
- **Estado:** vigente (concreta D-007, D-021 y D-024)

**Contexto:** D-007 pidió definir en el hito 5 el único lugar que habla con el SDK. El hito 4 dejó para acá cómo pasar la instrucción a cada sesión, qué permisos llegan en *bypass*, cómo detener y cómo leer el uso y el contexto sin gastar (`04-ux.md` › Para el hito 5). S-2 lo probó.

**Opciones consideradas:**
1. Una interfaz `Motor` propia, en palabras de la app, y una sola carpeta (`motor/`) que la cumple con el SDK.
2. Usar los tipos del SDK en toda la app — menos código hoy, pero cambiar de motor o de versión toca todo.

**Decisión:** opción 1 (`05-arquitectura.md` › La interfaz `Motor`). Cada sesión se abre en modo *bypass*, con las configuraciones del usuario y del proyecto, sin la herramienta de preguntas con opciones y con una instrucción agregada al sistema: no esperar ni preguntar en el chat, anotar lo que necesite como `Q-n` y cerrar la iteración. Detener corta el turno; la frontera lo traduce a «detenida» (el SDK lo informa como error) y el próximo Seguí le avisa a la IA que fue el usuario.

**Motivo:** S-2 mostró que todo esto funciona con el SDK actual; tenerlo en un solo lugar hace que una versión nueva del SDK o un motor distinto se resuelvan ahí.

**Consecuencias:**
- En *bypass* no llega ningún pedido de permiso: el SDK ni consulta a la app. El rechazo automático de D-021 queda solo como resguardo por si cambia.
- La IA puede escribir en `.git/` y `.claude/` sin preguntar; los resguardos siguen siendo git y Detener (`perfil-proyecto.md`).
- El uso se pide con un método experimental del SDK; si cambia, llega con cada respuesta.

---

## D-026 — El código del Gestor se copia al Centro, no se comparte como paquete

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 5
- **Estado:** vigente (resuelve el riesgo de `research/codigo-gestor.md`)

**Contexto:** el Centro se lleva los lectores de la guía del Gestor, con sus pruebas (`research/codigo-gestor.md`). Quedó para el hito 5 si se copian o se comparten en un paquete común.

**Opciones consideradas:**
1. Copiarlos, anotando de qué versión del Gestor sale cada archivo.
2. Un paquete compartido que usen los dos — un solo lector, pero obliga a reorganizar el Gestor, que solo recibe mantenimiento (D-013).

**Decisión:** opción 1.

**Motivo:** el Gestor no se toca desde acá y va a retirarse o quedar como acceso rápido (D-017); armar un paquete común es trabajo para algo que se apaga. La guía cambia de formato pocas veces y con fecha.

**Consecuencias:**
- Mientras convivan, un cambio de formato de la guía se aplica en los dos (ya previsto en D-017).
- Las 217 pruebas del Gestor se copian con el código.

---

## D-027 — Una conversación usada hace poco fuera del Centro se avisa antes de retomarla

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 5
- **Estado:** vigente (resuelve `04-ux.md` › W-3 › Extremos)

**Contexto:** el Centro y VS Code guardan las conversaciones en el mismo lugar. S-2 mostró que el SDK deja abrir la misma conversación dos veces a la vez y que las dos escriben en el mismo historial, que queda mezclado. Claude Code no tiene un candado que lo impida.

**Opciones consideradas:**
1. Dentro del Centro, una sola sesión por proyecto; y si la última conversación se tocó hace menos de 10 minutos fuera del Centro, avisar antes de retomarla y ofrecer **Nueva**.
2. Seguí siempre empieza una conversación nueva — nunca se pisan, pero se pierde el contexto de la anterior.
3. Sin aviso — lo más simple; el historial puede mezclarse sin que se note.

**Decisión:** opción 1.

**Motivo:** cubre el caso real (dejar VS Code abierto con la misma conversación) sin perder el contexto en el uso normal.

**Consecuencias:**
- El Centro guarda qué conversaciones empezó (resumen de sesión, `05-arquitectura.md` › Modelo de datos) para saber de dónde viene cada una (W-3).
- Si VS Code abre una conversación que el Centro tiene en curso, el Centro no se entera; es un riesgo aceptado.

---

## D-028 — El Centro se construye con Electron, TypeScript y React

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 5
- **Estado:** vigente (responde Q-38)

**Contexto:** el hito 5 tenía que elegir la tecnología: app de escritorio en Windows que no cierre Linux, con el Agent SDK y el código del Gestor (`05-arquitectura.md` › Opciones de stack).

**Opciones consideradas:**
1. Electron + TypeScript + React — el SDK corre adentro (S-2), se lleva el código del Gestor, misma base que otras apps; pesa ~100 MB.
2. Tauri + TypeScript + React — más liviana, pero necesita un Node aparte para el SDK y suma Rust.
3. App web local en el navegador — depende de un servidor corriendo y de lo que permita el navegador.

**Decisión:** opción 1, elegida por el usuario. Preguntó si Claude Desktop y Codex Desktop están hechas con Electron: sí, las dos.

**Motivo:** es la única donde todo lo que ya existe encaja sin piezas extra; el peso no importa en una PC personal.

**Consecuencias:**
- Resto del stack, estructura del repo y despliegue: `05-arquitectura.md` (React 19, Zustand, Zod, markdown-it, Vitest, Playwright, Biome, pnpm, electron-builder).
- En la primera iteración se prueba el SDK dentro del instalador.

---

## D-029 — Dirección visual: cálida y tranquila, solo tema oscuro, design system propio con `impeccable`

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** vigente salvo «cálida», reemplazada por D-032 (responde Q-40, Q-41 y Q-42)

**Contexto:** primeras preguntas del hito 6, adelantadas mientras se cerraba el 5.

**Opciones consideradas:**
- Sensación: sobria y técnica · cálida y tranquila · con personalidad propia.
- Tema: los dos siguiendo a Windows · solo oscuro · solo claro.
- Base: propia con `impeccable` · partir de otra app · partir de otra app.

**Decisión** (elegida por el usuario): cálida y tranquila (como Claude Desktop), **solo tema oscuro**, design system propio armado con `impeccable`.

**Motivo:** es la app donde el usuario pasa más tiempo; un solo tema simplifica el diseño y las pruebas de contraste.

**Consecuencias:**
- El hito 6 arranca con `PRODUCT.md` desde `docs/` y la dirección visual con `impeccable`; `06-ui.md` enlaza a `DESIGN.md`.
- El contraste se verifica solo en oscuro. Un tema claro, si algún día hace falta, sería un cambio de tokens.
- No dio referencias además de Claude Desktop: se proponen en el hito 6.

## D-030 — Mundo visual «Manual con pestañas»: el color es del hito y el estado se marca con la forma de la línea

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** reemplazada por D-031 (completaba D-029)

**Contexto:** con `PRODUCT.md` aprobado, `impeccable` propuso direcciones cálidas y oscuras para la vista de un proyecto (W-3): Tenmoku y celadón (taller de cerámica), Libro de obra (dirección de obra), Manual con pestañas, Raya de emisión, la estándar «como Claude Desktop» y cuatro descartadas (grilla de Crouwel, catálogo Factory, mapa de orientación, billetera de pasajes). Al usuario le gustaron el Manual y la Raya.

**Opciones consideradas:**
1. Manual con pestañas solo: muy claro, pero el color por hito compite con el color del estado y es poco tranquilo.
2. Raya de emisión sola: la más tranquila y accesible, pero fría.
3. Manual de base con el estado como forma de línea de la Raya (recomendada).

**Decisión** (elegida por el usuario): opción 3. El proyecto se ve como un manual abierto en su hito: fondo oscuro cálido, hojas de lectura algo más claras, y un riel de pestañas en el borde derecho con un color apagado por hito, alto según el largo del hito. El color identifica al hito; el estado (trabajando, frena, pendiente, detenido, error) se marca con la forma de la línea (llena, doble, cortada, tachada) y siempre con su palabra.

**Motivo:** la guía de hitos ya es un manual por secciones; el riel de pestañas hace del mapa del plan una navegación que se ve siempre. Separar color (hito) y forma (estado) resuelve el punto débil del Manual y cumple «el estado nunca solo por color».

**Consecuencias:**
- Contrato de dirección en el brief de superficie de `docs/ui/vista-proyecto.html` (`.impeccable/`); `DESIGN.md` se escribe al terminar la primera pantalla, desde lo construido.
- Sin generación de imágenes en esta PC: se construye directo en código (prototipo HTML en `docs/ui/`), sin bocetos previos.
- El nombre definitivo se propone después de ver la primera pantalla (Q-32).

## D-031 — La forma de VS Code con grises cálidos; la conversación sola y el mapa en un panel desplegable

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** vigente en la disposición; los colores y la tipografía, reemplazados por D-032 (reemplaza D-030; ajusta D-020 y dónde se ve el uso de D-023; responde Q-43)

**Contexto:** el prototipo del Manual con pestañas (D-030) le gustó al usuario, pero lo sintió demasiado cargado: no conseguía enfocarse en lo importante (Q-43). Pidió probar algo más tipo VS Code.

**Opciones consideradas:**
1. La forma de VS Code con grises apenas cálidos y un solo acento suave (recomendada).
2. VS Code tal cual, con sus grises neutros y su azul.
Y para la vista de un proyecto: conversación con un mapa chico al costado · solo la conversación con el mapa desplegable · como el wireframe W-3.

**Decisión** (elegida por el usuario): opción 1, y **solo la conversación a la vista; el mapa y los docs, en un panel desplegable**. El área principal siempre es la grande y el panel derecho el angosto, aunque se intercambie qué va en cada uno; el panel se puede ensanchar.

- Marco como VS Code: barra de actividad a la izquierda (Proyectos, Pendientes, Ajustes); las sesiones abiertas como pestañas arriba (la del proyecto abierto, marcada); una barra de estado fina abajo con el estado de la sesión, el hito, el contexto y el uso (5 h y semana); los avisos abajo a la derecha.
- Casi todo gris; el color solo avisa: ámbar para lo que espera del usuario (y el foco), verde para hecho, rojo para error, siempre con ícono y palabra.
- El mapa es un árbol, como el explorador de VS Code: los hitos con su estado y el hito en curso abierto con sus pasos.
- Las herramientas que usó la IA se pliegan en una línea («Usó 4 herramientas»).
- Tipografía del sistema: Segoe UI y Cascadia Mono, como VS Code en Windows.

**Motivo:** el usuario conoce de memoria la forma de VS Code y la usa todo el día; lo que necesita es poder enfocarse en la conversación. Los grises cálidos mantienen D-029 y lo distinguen de VS Code cuando están los dos abiertos.

**Consecuencias:**
- `04-ux.md` › W-1, W-3 y W-4 ajustados: sesiones como pestañas arriba, uso en la barra de estado, panel desplegable (`Ctrl+B`).
- Segoe UI no existe en Linux: si llega una versión para Linux (Q-30), se elige una tipografía equivalente.
- El prototipo nuevo reemplaza al anterior en `docs/ui/vista-proyecto.html` (el anterior queda en el historial de git).

## D-032 — Estilo «F4 Tarjetas»: casi negro con verde de fósforo, Chakra Petch y tarjetas suaves

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** vigente (responde Q-44 a Q-47; reemplaza los colores y la tipografía de D-031 y «cálida» de D-029)

**Contexto:** con la disposición de VS Code aprobada (D-031), al usuario no lo convencían los grises cálidos. Sumó tres referencias en `imagenes de prueba/` (consola de uso pixelada, centro de mando neón, diario en terminal) y el estilo se afinó en tres rondas (`docs/ui/alternativas/`): de las cuatro alternativas de la ronda 1 eligió partir de la síntesis (D) con la letra del centro de mando (B), por legibilidad; de la ronda 2, la versión en calma (E4) con piezas de la de paneles suaves (E3) y sin brillo de fondo; de la ronda 3, F4.

**Opciones consideradas:** ronda 1: A consola pixel, B centro de mando, C diario terminal, D síntesis. Ronda 2: E1 a E4. Ronda 3: F1 redondeada, F2 medidores finos, F3 rótulos, F4 tarjetas. El detalle está en `06-ui.md`.

**Decisión** (elegida por el usuario): **F4 Tarjetas**.
- Casi negro con un tinte verde y un solo verde de fósforo para lo activo; ámbar para lo que espera del usuario, rojo para error, siempre con ícono y palabra.
- Chakra Petch para todo lo que se lee (interfaz y conversación); JetBrains Mono solo para códigos, rutas y números.
- Rótulos, chips y botones en minúscula normal, sin efectos de brillo ni rayas.
- Esquinas redondeadas; el pedido de la IA y el campo para escribir como tarjetas suaves con un fondo apenas teñido; medidores de uso finos con un brillo leve; la fila seleccionada del mapa, redondeada.

**Motivo:** el usuario quería la estética de consola de sus referencias, pero legible para usarla todo el día: la letra de B se lee mejor que una monoespaciada, y la calma de E4 evita que todo grite.

**Consecuencias:**
- Deja de ser «cálida» (D-029): sigue siendo solo oscura, tranquila y con design system propio.
- `docs/ui/vista-proyecto.html` pasa a F4; las rondas quedan en `docs/ui/alternativas/` como registro.
- Las fuentes (OFL) se guardan en `docs/ui/fuentes/` y van empaquetadas en la app (todo local).
- Próximo: revisión final de `impeccable`, `DESIGN.md` y nombre definitivo (Q-32).

## D-033 — La app se llama «Iridium»

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** vigente (reemplaza D-002; responde Q-48)

**Contexto:** con la vista de proyecto revisada y `DESIGN.md` escrito, tocaba elegir el nombre (D-002 lo dejó para el hito 6, con la identidad visual).

**Opciones consideradas:** Fósforo (recomendada), Mando, Bitácora, Rumbo, otro nombre o seguir con «Centro de Desarrollo».

**Decisión** (elegida por el usuario, en Otro): **Iridium**, de iridio. «Por ahora»: se puede revisar más adelante sin costo.

**Motivo:** suena bien. No describe la función, y no hace falta: es un nombre propio, corto y que no choca con los otros proyectos (de paso, hace familia de elementos con otro proyecto).

**Consecuencias:**
- `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, el `README.md` y la ficha del proyecto pasan a Iridium.
- La carpeta sigue siendo `Centro de Desarrollo`: renombrarla cambia la tarjeta del Gestor y las rutas de VS Code y de la memoria de Claude, así que se hace solo si el usuario lo pide.
- En la interfaz el nombre todavía no aparece (la marca de la barra de actividad es un ícono); un logo, si hace falta, se ve con las otras pantallas.

## D-034 — En Proyectos, el estado de cada tarjeta va con ícono y palabra, sin color propio

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** vigente (ajusta D-022; responde Q-49)

**Contexto:** D-022 y el boceto de `04-ux.md` › W-2 daban a cada estado de proyecto un color de borde, con su nombre. El estilo F4 (D-032, `DESIGN.md`) tiene solo tres señales de color y las reserva para avisar: verde activo, ámbar espera al usuario, rojo error. Siete colores de estado competirían con esas señales.

**Opciones consideradas:**
1. Un color por estado, como decía D-022 — rompe las tres señales de `DESIGN.md`.
2. Ícono y palabra para cada estado; solo «en desarrollo» en verde, por ser lo activo (recomendada).

**Decisión** (aprobada por el usuario al ver `docs/ui/vista-proyectos.html`): opción 2. El ámbar de la tarjeta queda para las preguntas sin responder y el rojo para la sesión con error o la ficha dañada.

**Motivo:** el usuario mira primero qué lo espera; si los estados también tuvieran color, el ámbar de las preguntas se perdería entre los demás.

**Consecuencias:**
- `04-ux.md` › W-2: el borde de color pasa a ícono y palabra.
- `06-ui.md` › Cómo se resolvió W-2 describe la tarjeta.

## D-035 — El Mapa muestra el estado del proyecto y Docs es un lector liviano

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 6
- **Estado:** vigente (precisa D-008 y D-031 para W-7 y W-8; responde Q-51 a Q-53)

**Contexto:** el Mapa como árbol dejaba vacía el área grande; con un panel de detalle al costado repetía lo que ya está en Docs. Docs estaba demasiado cargada (las secciones de todos los documentos, enlaces verdes por todas partes). La revisión está en `06-ui.md` › Revisión del propósito de Mapa, Docs y Pendientes.

**Opciones consideradas:** Mapa: estado del proyecto (recomendada), solo el árbol, o sin pestaña. Docs: lector liviano (recomendada) o como estaba con menos ruido. Pendientes: la respuesta primero o como está.

**Decisión** (elegida por el usuario):
- **Mapa = estado del proyecto.** Responde «¿en qué va y qué sigue?». Una línea con los hitos (tocar uno lo muestra) y, debajo, el hito actual: próximo paso, pasos, lo que te espera y lo último de la IA. No muestra secciones ni decisiones: eso es Docs.
- **Docs = lector liviano.** Responde «¿qué dice tal cosa?». Elegir documento y «En esta página» son menús arriba; la hoja va centrada con su ancho elegible (Q-51); los enlaces van en el color del texto, subrayados con puntos, y el verde queda para lo activo; las tablas de más de seis filas arrancan plegadas.
- **Pendientes queda como está** (el usuario se retractó de cambiarla).

**Motivo:** cada área responde una sola pregunta; así no se repiten y cada una se lee de un vistazo.

**Consecuencias:**
- `04-ux.md` › W-7 y W-8: el árbol y la lista lateral de documentos pasan a esta forma.
- `docs/ui/vista-mapa-docs.html` se rehízo; las versiones anteriores quedan en el historial de git.

## D-036 — La app de uso diario es una carpeta con el ejecutable y un acceso directo, sin instalador

- **Fecha:** 2026-10-23
- **Ámbito:** general
- **Hito o paso:** 7 (I-1)
- **Estado:** vigente (precisa `05-arquitectura.md` › Despliegue)

**Contexto:** la arquitectura pedía «un instalador de Windows con electron-builder, como otra app». otra app en realidad no usa instalador: arma una carpeta con el ejecutable y crea un acceso directo en el escritorio. El riesgo a probar en I-1 era que el SDK, que trae su propio Claude Code (un `claude.exe` de 300 MB), funcione desde la app armada.

**Opciones consideradas:**
1. Carpeta con el ejecutable y acceso directo, como otra app (elegida) — se arma en un minuto; una versión nueva se arma encima de la anterior; nada que desinstalar.
2. Instalador clásico (NSIS) — se instala en la carpeta de programas del usuario y aparece en el menú Inicio, pero comprimir 650 MB tarda varios minutos en cada versión y no suma nada para una sola PC.

**Decisión:** opción 1. `pnpm dist` arma `release/win-unpacked/Iridium.exe`; `pnpm acceso-directo` crea el acceso en el escritorio (`scripts.md`). El `claude.exe` del SDK queda fuera del archivo comprimido de la app (`app.asar.unpacked`) y la app le indica al SDK dónde está.

**Motivo:** es lo mismo que ya funciona en otra app y cumple lo que importa: abrir la app de uso diario con doble clic y actualizarla sin pasos extra.

**Consecuencias:**
- Probado en I-1: desde la app armada, la grilla aparece en 1,8 a 2,9 s y el motor verifica la sesión y la suscripción sin mandar mensajes.
- Para actualizar hay que cerrar Iridium antes de `pnpm dist` (Windows no deja reemplazar un programa abierto).
- 2026-10-29: `pnpm actualizar` (`tools/actualizar.ps1`) lo resuelve solo: arma con Iridium abierto, lo cierra (espera también al Claude Code de sus sesiones), pone la versión nueva y lo vuelve a abrir. Se puede lanzar desde la sección Scripts de Iridium porque la consola no depende de la app.
- 2026-11-01 (CO-I2, D-070): ya no lo cierra. Arma en `release/nueva` y la versión nueva entra al cerrar Iridium o con Reiniciar ahora (`modulos/compartir/diseno-tecnico.md` › Versión nueva lista).
- Si algún día hace falta un instalador (otra PC, el menú Inicio), se agrega un destino a `electron-builder.yml` sin tocar la app.

## D-037 — Cada sesión de la IA se cierra al terminar su turno y se reabre con la misma conversación

- **Fecha:** 2026-10-24
- **Ámbito:** general
- **Hito o paso:** 7 (I-2)
- **Estado:** vigente (precisa `05-arquitectura.md` › La interfaz `Motor`)

**Contexto:** cada sesión del SDK es un Claude Code abierto (un proceso de 150 a 300 MB). Con una sesión por proyecto (D-015) y varios proyectos en el día, dejarlas abiertas entre un turno y otro llenaría la memoria de procesos que no hacen nada, porque ninguna sesión espera al usuario (D-021).

**Opciones consideradas:**
1. La sesión se cierra sola cuando termina el turno y no queda nada en cola; el próximo mensaje abre otra que retoma la misma conversación (elegida) — solo hay un Claude Code abierto por proyecto mientras trabaja.
2. La sesión queda abierta hasta cerrar la ficha o la app — el siguiente mensaje arranca un segundo antes, pero cada proyecto tocado en el día deja un proceso abierto.

**Decisión:** opción 1. Lo que el usuario escribe mientras la IA trabaja se suma al turno en curso (la sesión sigue abierta hasta terminarlo). Después de Detener, la sesión también se cierra; el próximo mensaje le avisa a la IA que fue el usuario quien la detuvo.

**Motivo:** la conversación se guarda en el historial de Claude Code y se retoma entera (probado en S-2 y en I-2 con el motor real: retomar tarda alrededor de un segundo). El costo es ese segundo; la ganancia, que una PC con cinco proyectos en el día no tenga cinco Claude Code abiertos sin hacer nada.

**Consecuencias:**
- La ficha «terminada» no tiene un proceso detrás: cerrarla o no, no cambia la memoria.
- Para saber si una conversación la tocó VS Code (D-027), Iridium anota cuándo terminó cada turno en `sesiones.json`.

## D-038 — Sin rechazo automático de permisos: en *bypass* el SDK no los consulta

- **Fecha:** 2026-10-24
- **Ámbito:** general
- **Hito o paso:** 7 (I-2)
- **Estado:** vigente (cambia `04-ux.md` › H-5 y `05-arquitectura.md` › Seguridad)

**Contexto:** H-5 pedía que, si igual llegaba un pedido de permiso, se rechazara solo con un mensaje para la IA. S-2 mostró que en *bypass* no llega ninguno. Con la versión fija del SDK (0.3.309), el propio SDK avisa al arrancar que en *bypass* nunca consulta a la app: la función que rechazaría los permisos no se llama jamás.

**Opciones consideradas:**
1. Quitar el rechazo automático (elegida) — no hay código que nunca se ejecuta ni el aviso del SDK en cada sesión.
2. Dejarlo «por si cambia» — es código muerto, y si el SDK cambia, la prueba real que se hace al actualizarlo (`05-arquitectura.md` › Convenciones) lo muestra.

**Decisión:** opción 1. El criterio de H-5 sobre los pedidos de permiso queda sin efecto mientras el SDK se comporte así.

**Motivo:** el resguardo real ya está: la IA anota lo que necesita como `Q-n` por la instrucción del Centro (probado en I-2 con el motor real: ante una decisión del usuario, escribió la `Q-n` y cerró), git en cada proyecto y Detener.

**Consecuencias:** si una versión nueva del SDK vuelve a consultar permisos, se agrega el rechazo en la frontera (`motor/sdk.ts`) sin tocar el resto.

## D-039 — Lo guardado «a medias» queda en los datos de Iridium, fuera del proyecto

- **Fecha:** 2026-10-25
- **Ámbito:** general
- **Hito o paso:** 7 (I-3)
- **Estado:** vigente (precisa `04-ux.md` › W-6 y `05-arquitectura.md` › Responder una pregunta)

**Contexto:** W-6 pide «Guardar a medias» para las pruebas largas: la respuesta queda guardada pero la IA no la procesa. La guía no tiene una forma de marcar una respuesta como borrador: todo lo que está en `docs/respuestas/Q-n.md` la IA lo toma como respondido, y el gestor anterior también.

**Opciones consideradas:**
1. Guardarlo en `borradores.json`, en la carpeta de datos de Iridium (elegida) — la IA y el Gestor no lo ven; no hace falta cambiar la guía.
2. Escribir `docs/respuestas/Q-n.md` con una marca «a medias» — viaja con el proyecto, pero hay que enseñarle la marca a la guía, a la IA y al Gestor; mientras tanto, la tomarían como respondida.

**Decisión:** opción 1. Enviar escribe la respuesta en el proyecto y borra lo guardado a medias. Si la IA cambia la pregunta, lo guardado deja de valer.

**Motivo:** es lo único que cumple «la IA no lo procesa» sin tocar otros proyectos; Iridium es local, así que lo guardado sigue ahí al volver a abrirla.

**Consecuencias:**
- Lo que está a medias solo se ve en Iridium, en esta PC; desde el Gestor esa pregunta figura sin responder.
- Lo escrito y todavía no guardado vive en la ventana: no se pierde al cambiar de proyecto o de sección, pero sí al cerrar la app.

## D-040 — Nueva abre una conversación en blanco; no arranca Seguí sola

- **Fecha:** 2026-10-28
- **Ámbito:** general
- **Hito o paso:** 7 (I-3, por Q-59)
- **Estado:** vigente (cambia `04-ux.md` › Flujo F-1 y W-3)

**Contexto:** en I-2, **Nueva** empezaba una conversación nueva que arrancaba en el acto con «Seguí». El usuario quiere abrir un chat vacío en un proyecto, como en VS Code, para dejar una idea o una consulta aparte sin que la IA haga el próximo paso.

**Opciones consideradas:**
1. Nueva muestra una conversación en blanco: empieza con el primer mensaje que se escribe o con **Seguí**; **Volver a la anterior** la descarta (elegida).
2. Dejar Nueva como estaba y sumar un tercer botón «Vacía» — dos botones casi iguales.

**Decisión:** opción 1. Nueva no manda nada al modelo hasta que el usuario escribe o toca Seguí.

**Motivo:** es lo que pidió el usuario y lo que hace VS Code; Seguí sigue a un toque en la conversación en blanco.

**Consecuencias:**
- Tocar Nueva por error no gasta uso ni corta nada.
- Mientras no se escribe, la conversación anterior sigue siendo la del proyecto: al salir y volver, la vista en blanco sigue ahí hasta que se escriba o se vuelva a la anterior (vive en la ventana, como el resto de la vista).

## D-041 — Tres paneles: secciones del proyecto, vista principal y conversación; barra de título propia

- **Fecha:** 2026-10-28
- **Ámbito:** general
- **Hito o paso:** 7 (entre I-3 e I-4)
- **Estado:** vigente (reemplaza la disposición de D-031; ajusta D-020 y `04-ux.md` › Arquitectura de información, W-1, W-3, W-7 y W-8; suma C-55 a C-57)

**Contexto:** con la conversación al centro y el Mapa y los Docs en un panel desplegable (D-031) no entraba bien lo que viene: el design system (C-31), los prototipos (C-32, C-34), los scripts (C-11). El usuario propuso darle el área grande a lo que mira y dejar la conversación al costado, como Claude en VS Code, que es como trabaja todo el día.

**Opciones consideradas:**
1. Tres paneles: la barra de íconos con las secciones del proyecto, la vista principal y la conversación a la derecha (elegida, propuesta por el usuario).
2. Mantener D-031 y sumar pestañas al panel desplegable.
Y para dar lugar a la conversación: llevarla al centro como «modo foco» o ensanchar su panel. El usuario eligió ensancharla: casi siempre está mirando otra cosa en el centro.

**Decisión:**
- **Barra de título propia** (sin el marco de Windows): las pestañas de las sesiones abiertas van en ella y se ahorra una fila. Los botones minimizar, maximizar y cerrar los dibuja Windows dentro de esa barra, así siguen el menú para acomodar ventanas y el arrastre a los bordes.
- **El botón de arriba a la izquierda** (la marca, en el cruce de la barra de título y la de íconos) abre el inicio, con el número de preguntas sin responder en ámbar.
- **La barra de íconos cambia según dónde se esté.** En el inicio: Proyectos y Pendientes (Pendientes queda como hoy, ahora como sección del inicio). Dentro de un proyecto: Mapa, Docs, Archivos, Git y Scripts; después se suman Diseño y Assets. Ajustes, abajo.
- **La vista principal** muestra la sección elegida. Scripts, en el MVP, es `scripts.md` en el lector; los botones son C-11.
- **La conversación va siempre a la derecha**, en todas las secciones del proyecto; se ensancha arrastrando su borde y la app recuerda el ancho. En su barra: **conversaciones anteriores** del proyecto (C-57), **Nueva** (D-040) y **Seguí**.
- **Archivos (C-55):** el árbol del proyecto (sin `node_modules` ni `.git`) y un visor de solo lectura: texto con colores, imágenes y markdown.
- **Git (C-56):** solo para mirar. La rama, los cambios sin guardar y el historial; cada commit (y los cambios sin guardar) con la lista de sus archivos; el antes y después de un archivo se ve solo al elegirlo, como en VS Code (Q-61). Sin botones de acción: guardar y subir lo hace la IA cuando se lo pide el usuario.

**Motivo:** cada sección nueva es un ícono más, sin rediseñar; el contenido gana el área grande y la conversación queda en el lugar al que el usuario está acostumbrado. Archivos y Git le dan control para mirar «bajo el capó» sin tener que abrir VS Code.

**Consecuencias:**
- Ya no hay intercambio de paneles ni panel desplegable (`Ctrl+B`) en la vista del proyecto.
- El plan cambia: I-4 arma el marco nuevo con Mapa, Docs, Archivos y las conversaciones anteriores; I-5 es Git; lo que era I-5 (uso, avisos y errores) pasa a I-6.
- Prototipo: `ui/vista-proyecto.html` se rehízo (el anterior queda en el historial de git); Pendientes sigue en `ui/vista-pendientes.html`.
- Una ventana sin marco necesita su zona de arrastre y no se puede mover desde las pestañas mismas; queda el espacio libre de la barra.

## D-042 — Archivos colorea el código con un lector propio y un color nuevo del design system para las cadenas

- **Fecha:** 2026-10-28
- **Ámbito:** general (design system)
- **Hito o paso:** 7 (I-4)
- **Estado:** vigente (completa D-041 › Archivos y H-15)

**Contexto:** H-15 pide ver los archivos «con colores y números de línea». El design system no tenía colores para código: The Color Avisa Rule reserva el verde, el ámbar y el rojo para el estado. El prototipo aprobado (Q-61) ya coloreaba con tres tonos: comentarios en gris, palabras clave en verde texto y cadenas en un ocre (`#c9b77a`).

**Opciones consideradas:**
1. Un lector propio, chico, que reconoce comentarios, cadenas, números y palabras clave de los lenguajes comunes (TypeScript, JSON, CSS, HTML, Markdown, Python, PowerShell, YAML), con el ocre del prototipo como token nuevo (elegida).
2. Una librería de colores (highlight.js o Shiki): más lenguajes y más fiel, pero una dependencia más (P2: cada dependencia se audita) y otro juego de colores que no sale del design system.

**Decisión:** opción 1, tomada por la IA siguiendo el prototipo aprobado. El token `--cod-cadena` se usa solo en el visor de Archivos; no es un color de estado. El lector arma el HTML de cada línea en el proceso principal y lo escapa, como el de los documentos.

**Motivo:** alcanza para leer el código «bajo el capó» sin abrir VS Code, sin dependencias nuevas y con los colores que el usuario ya aprobó.

**Consecuencias:**
- `DESIGN.md`, `.impeccable/design.json` y `ui/tokens.css` suman `cod-cadena`.
- Un lenguaje que no reconoce se ve como texto, sin colores. Si algún día hace falta más fidelidad, se cambia el lector sin tocar la ventana.

## D-043 — Un proyecto abre en sus pendientes y scripts; los scripts son botones; las pestañas de los proyectos abiertos quedan

- **Fecha:** 2026-10-28
- **Ámbito:** general
- **Hito o paso:** 7 (I-4, ajustes del usuario a la primera versión)
- **Estado:** vigente (ajusta D-041 › barra de íconos y pestañas; pasa C-11 de *Should* a *Must*)

**Contexto:** al ver I-4, el usuario pidió tres cambios: entrar a un proyecto y ver primero lo que tiene pendiente y los scripts, «para tener control de lo que tengo pendiente y decidir si debo actualizar la app»; que los scripts sean botones que los ejecuten, no texto para copiar a la consola; y que los proyectos que abre queden en las pestañas aunque no trabajen.

**Decisión** (pedida por el usuario):
- **Pendientes y scripts es la vista de entrada** de cada proyecto y el primer ícono de su barra (con el número de preguntas sin responder): a la izquierda, los pendientes del proyecto para responder ahí mismo (los de W-5); a la derecha, los scripts. Scripts deja de ser una sección aparte; `scripts.md` se sigue leyendo en Docs.
- **Los scripts son botones (C-11, ahora *Must*):** **Ejecutar** corre el comando en una ventana de consola propia, a la vista, que queda abierta para leer lo que pasó; un archivo del proyecto (un instalador, un `.exe`) o **Abrir** se abren con Windows. El comando se busca de nuevo en `docs/scripts.md` al tocar el botón: la ventana no manda comandos. Si falta un archivo o una carpeta, el botón queda apagado y lo dice.
- **Pestañas:** cada proyecto que se abre queda como pestaña, también al volver a abrir la app, hasta cerrarla con ×. Muestran si la IA trabaja, si falló, cuántas preguntas esperan al usuario, «Terminada» si terminó sin preguntas y todavía no se vio, o nada.

**Motivo:** la pregunta de todos los días al entrar a un proyecto es «¿qué me espera y qué tengo que correr?»; el Mapa responde otra («¿en qué va?») y queda a un clic.

**Consecuencias:**
- `02-definicion.md`: C-11 pasa a *Must*. `04-ux.md` › W-3 y W-4 se ajustan con una nota.
- Seguridad (P2): Iridium ejecuta lo que dice `docs/scripts.md`, que escribe la IA; siempre a la vista, en una consola, y solo al tocar el botón.
- Armar Iridium desde su propio botón no puede reemplazar la app abierta (Windows bloquea sus archivos): queda en Pendientes reportados.

## D-044 — Los scripts van en lista después de los pendientes y vuelven a tener su sección; los detalles de una pregunta, plegados

- **Fecha:** 2026-10-28
- **Ámbito:** general
- **Hito o paso:** 7 (I-4, ajustes del usuario por Q-62 y Q-63)
- **Estado:** vigente (ajusta D-043 › vista de entrada); los scripts en la vista de entrada, reemplazados por D-125

**Contexto:** al probar I-4 (Q-62), el usuario encontró que la vista de entrada en tres columnas (pendientes, scripts y conversación) no funcionaba: la de scripts le quitaba lugar a los pendientes. Y que cada pendiente mostraba demasiado texto antes de lo que hay que marcar: el contexto y el texto de cada cita, que casi nunca se leen.

**Decisión** (pedida por el usuario):
- **Scripts en lista, después de los pendientes:** en la vista de entrada, los pendientes ocupan el área entera y, a continuación, los scripts en lista: una fila por script con su nombre, la descripción en una línea y su botón, y **Ver con detalles**. (Primero fue una franja fija al pie con los botones; con siete scripts eran tres filas de botones y el usuario la descartó en Q-63.)
- **Scripts vuelve a ser una sección** (último ícono de la barra del proyecto): cada script con su descripción, su botón y, si falta el archivo, por qué está apagado. Llegando desde **Ver con detalles** tiene **Atrás**.
- **El botón lateral del mouse vuelve un paso**, como en el navegador, igual que **Atrás** y `Alt+←`, en cualquier sección del proyecto (Q-63).
- **Detalles plegados:** cada pendiente muestra su código, la pregunta y lo que hay que marcar o elegir; el contexto y las citas con su texto quedan en **Mostrar detalles (contexto y N citas)**, cerrado al entrar. Vale para Pendientes del inicio y para la vista de entrada.
- **Pestañas con el ícono del proyecto** (o su inicial, si no tiene).
- **Cuadros de texto que crecen:** el de la conversación crece con lo que se escribe (hasta un tope, después se desplaza); las notas de Pendientes se vuelven a medir cuando cambia su ancho (al arrastrar el borde de la conversación), así no se corta lo escrito.

**Motivo:** lo que se mira al entrar es «¿qué me espera?»; los scripts se usan, pero no se leen, y el contexto de una pregunta se consulta solo cuando hace falta.

**Consecuencias:**
- `04-ux.md` › W-3 suma una nota. La guía puede pedir puntos de prueba más cortos (acción y resultado), pero el formato de las `Q-n` no cambia: lo que pesaba era cómo se mostraba.

---

## D-045 — La conversación muestra el contexto y elige el modelo y el esfuerzo; el uso queda en la barra de estado

- **Fecha:** 2026-10-28
- **Ámbito:** general
- **Hito o paso:** 7 (al aprobar I-4)
- **Estado:** vigente (responde Q-65; precisa D-023 y H-12)

**Contexto:** el usuario pidió más datos en la conversación, como en la extensión de Claude Code para VS Code: el contexto usado, cuándo se libera el uso, y elegir el modelo y el nivel de esfuerzo. El contexto y el uso ya eran H-12 (I-6); elegir el modelo y el esfuerzo no estaba en la definición.

**Opciones consideradas:**
1. Todo en la barra de la conversación: contexto, uso con cuándo se libera, modelo y esfuerzo.
2. El uso en la barra de estado; la conversación con el contexto, el modelo y el esfuerzo.
3. Modelo y esfuerzo después del MVP.

**Decisión:** opción 2, elegida por el usuario («básicamente la A, pero el uso va afuera del chat porque se comparte en toda la app»):
- **Barra de la conversación:** el porcentaje de contexto usado (marcado pasado el 80 %, con la sugerencia de un chat nuevo) y los selectores de **modelo** y de **nivel de esfuerzo**. Cada proyecto recuerda los suyos; valen desde el próximo mensaje.
- **Barra de estado (al pie):** el uso de la ventana de 5 horas y de la semana, con cuándo se libera cada una (como ya había movido D-031).

**Motivo:** el contexto, el modelo y el esfuerzo son de cada conversación; el uso lo gastan todas las sesiones juntas.

**Consecuencias:**
- Nace C-58 (*Must*, `02-definicion.md`); H-12 cambia sus criterios (`04-ux.md`); entra en I-6.
- En I-6 se confirma con el SDK qué modelos y niveles de esfuerzo ofrece la suscripción y cómo se cambian en una conversación que sigue.

---

## D-046 — La Revisión de la app entra al MVP, antes de I-5 e I-6, como módulo

- **Fecha:** 2026-10-28
- **Ámbito:** general
- **Hito o paso:** 7 (al aprobar I-4)
- **Estado:** vigente (responde Q-66; cambia la prioridad de C-36 a C-39 y el orden de `07-construccion.md`)

**Contexto:** la extensión del navegador para comentar la app en desarrollo (D-012, C-36 a C-39) era *Should*, para después del MVP. El usuario la quiere pronto, para comentar dentro de sus apps en modo desarrollo, como el selector de Claude Design.

**Opciones consideradas:**
1. Como I-7, al terminar el MVP y antes de las dos semanas de uso.
2. Antes de I-5 e I-6.
3. Después de las dos semanas de uso.

**Decisión:** opción 2, elegida por el usuario. C-36 a C-39 pasan a *Must*. Como dice la arquitectura (`05-arquitectura.md` › Puntos de extensión), es un módulo de tipo producto hermano: `docs/modulos/revision/`, con su ciclo reducido (propuesta, definición, investigación, UX, diseño técnico) y sus iteraciones, que se construyen antes de I-5.

**Motivo:** el usuario la va a usar en todos sus proyectos web desde el primer día; Git e I-6 no dependen de ella.

**Consecuencias:**
- `02-definicion.md`: C-36 a C-39 a *Must*. `07-construccion.md`: el módulo va antes de I-5. `estado.md`: tabla de módulos.
- Las dos semanas de uso real siguen arrancando al terminar I-6.


---

## D-047 — La Revisión de la app sirve en web y en Electron desde el principio, con la misma extensión

- **Fecha:** 2026-10-28
- **Ámbito:** módulo Revisión de la app (cambia D-012 en lo de «solo web»)
- **Hito o paso:** 7; módulo Revisión, pasos 2 y 3
- **Estado:** vigente (responde Q-67)

**Contexto:** D-012 dejó la extensión solo para apps web, pero tres proyectos del usuario son Electron (Iridium, otra app, otro proyecto). El spike S-3 probó la misma extensión en Edge y en Electron 44: en Electron carga, lee archivo y línea y le habla a Iridium; solo le falta la captura de la pestaña (`modulos/revision/investigacion.md`).

**Opciones consideradas:**
1. Web y Electron desde el principio, con la misma extensión.
2. Primero web; Electron en una iteración después, dentro del módulo.
3. Solo web, como decía D-012.

**Decisión:** opción 1, elegida por el usuario. En cada app Electron, una línea en modo desarrollo carga la extensión; esa misma pieza saca la captura (con la función de Electron que recorta la ventana) y dice a qué proyecto pertenece la app. Nunca llega a la versión armada.

**Motivo:** la mitad de los proyectos en los que se va a usar son Electron, y S-3 mostró que el costo extra es solo la captura.

**Consecuencias:**
- `02-definicion.md` › C-36 dice «web o Electron»; `00-idea.md` › Ideas para después ya no deja Electron para después.
- El diseño técnico del módulo define esa pieza: dónde vive la extensión, cómo la encuentra cada proyecto y cómo pide la captura.


---

## D-048 — Diseño técnico de la Revisión: los comentarios viven en `docs/revision/` y la IA se entera por la instrucción y la guía

- **Fecha:** 2026-10-28
- **Ámbito:** módulo Revisión de la app; núcleo (escritura en proyectos, instrucción de la sesión, Archivos, conversación)
- **Hito o paso:** 7; módulo Revisión, paso 5
- **Estado:** vigente

**Contexto:** el diseño técnico del módulo (`modulos/revision/diseno-tecnico.md`) tenía que decidir dónde se guardan los comentarios, cómo se enteran las sesiones y cómo encaja con el núcleo. Hasta ahora Iridium solo escribía `respuestas/` en los proyectos (`05-arquitectura.md` › Seguridad), y H-R6 pedía que el `CLAUDE.md` de cada proyecto dijera dónde están.

**Opciones consideradas:**
1. Comentarios en `docs/revision/R-n.md` del proyecto; la IA se entera por la instrucción de las sesiones de Iridium y por una regla de la guía; Iridium no toca el `CLAUDE.md`.
2. Igual, pero Iridium agrega una línea al `CLAUDE.md` de cada proyecto con el primer comentario.
3. Comentarios en los datos de Iridium, fuera del proyecto, y la IA los recibe solo por mensaje.

**Decisión:** opción 1. Además: receptor en `127.0.0.1:47321` que acepta solo el origen de la extensión (id fijo); la extensión se instala desde una carpeta fija en los datos de Iridium; Enviar ahora manda un mensaje de texto que cita el `R-n` y la captura, sin cambiar la interfaz `Motor`; tres iteraciones (navegador, Revisión en Iridium, Electron).

**Motivo:** con los comentarios en el proyecto, la IA los encuentra también desde VS Code y quedan en git. Editar el `CLAUDE.md` sería escribir un archivo del usuario sin que lo pida; la guía ya llega a todos los proyectos. La opción 3 dejaba a VS Code afuera.

**Consecuencias:**
- `05-arquitectura.md`: Iridium escribe también `docs/revision/`; entidad Comentario y `revision.json`; `extension/` en el repo; filas del receptor en Seguridad.
- `modulos/revision/ux.md` › H-R6: el criterio del `CLAUDE.md` pasa a la instrucción y la guía.
- Cambios a la guía: suma la regla de `docs/revision/` (Pendientes de `estado.md`).
- Archivos abre un archivo en una línea; la conversación muestra los comentarios como tarjeta.

## D-049 — El modo comentar se prende con F8 y no pone ninguna barra sobre la app

- **Fecha:** 2026-10-28
- **Ámbito:** módulo Revisión de la app (UX y UI de la extensión)
- **Hito o paso:** 7; módulo Revisión, paso 6
- **Estado:** vigente

**Contexto:** al recorrer el prototipo (Q-69), la barra fina de arriba del modo comentar aparecía y desaparecía mientras se elegía un elemento (se volvía a animar con cada movimiento del mouse) y, aunque anduviera bien, ocupa lugar de la app que se está revisando. El usuario pidió que no haya barra y que se active con una tecla F.

**Opciones consideradas:**
1. Sin barra; `F8` prende y apaga; un aviso chico abajo a la derecha al entrar, que se va solo; el proyecto y los avisos (Iridium cerrado, proyecto sin reconocer) pasan a la tarjeta.
2. Sin barra ni aviso: solo el cursor y el resaltado.
3. Otra tecla F: `F2` (renombrar en muchas apps), `F4`, `F9` (lector inmersivo en Edge).

**Decisión:** opción 1, con `F8`.

**Motivo:** `F8` no la usan Chrome, Edge, Iridium ni las apps del usuario, y solo pausa el depurador cuando el foco está en las herramientas de desarrollo, no en la página. Sin ningún aviso, al apretar F8 no queda claro si entró ni a qué proyecto va; un aviso que se va solo lo dice sin quedarse ocupando lugar.

**Consecuencias:**
- `modulos/revision/ux.md`: H-R1, H-R3, FR-1, FR-3, W-R1 y W-R2 sin barra; `Alt+Shift+C` pasa a `F8`; la pieza «Barra del modo comentar» pasa a «Aviso del modo comentar».
- `modulos/revision/diseno-tecnico.md`: la tecla y los lugares donde se decía «la barra».
- `DESIGN.md` › Revisión de la app y el prototipo `ui/vista-revision.html`.
- Se pierde el contador «N dejados» mientras se comenta; cada tarjeta confirma lo suyo.

## D-050 — La extensión de la Revisión pide permiso sobre todos los sitios, solo para poder sacar la captura

- **Fecha:** 2026-10-28
- **Ámbito:** módulo Revisión de la app (extensión, seguridad)
- **Hito o paso:** 7; módulo Revisión, R-I1
- **Estado:** vigente

**Contexto:** el diseño técnico pedía que la extensión tuviera permiso solo sobre `localhost`, `127.0.0.1` y `[::1]` (`modulos/revision/diseno-tecnico.md` › Seguridad). Al construirla, la prueba en Edge mostró que con ese permiso Chrome y Edge no dejan sacar la captura de la pestaña: `captureVisibleTab` exige el permiso sobre todos los sitios (`<all_urls>`) o el permiso de la pestaña activa, que solo se da al tocar el botón de la extensión, no con F8.

**Opciones consideradas:**
1. Permiso sobre todos los sitios. Los scripts siguen corriendo solo en las direcciones de la PC y la extensión solo le habla a `127.0.0.1`; al instalarla, Edge avisa que «puede leer y cambiar datos de todos los sitios».
2. Permiso de la pestaña activa: la captura sale solo si se entra con el botón de la extensión, no con F8.
3. Sin captura en el navegador (la sacaría Iridium de la pantalla): más frágil y más trabajo.

**Decisión:** opción 1.

**Motivo:** la captura es parte de lo aprobado (C-36) y F8 es la forma de entrar (D-049). El permiso no cambia lo que hace la extensión: sigue sin correr en otros sitios ni mandar nada afuera de la PC (el código es nuestro y está en el repo).

**Consecuencias:**
- `extension/manifest.json`: `host_permissions` pasa a `<all_urls>`; los scripts siguen limitados a las direcciones locales.
- `modulos/revision/diseno-tecnico.md` › Seguridad: la fila de la extensión lo dice.
- `scripts.md` › Instalar la extensión de Revisión avisa del cartel de Edge.

## D-051 — La Revisión es la norma en las apps Electron del usuario; el ayudante de Electron se adelanta a R-I2

- **Fecha:** 2026-10-29
- **Ámbito:** módulo Revisión de la app; otros proyectos (otras apps) y la guía `hitos-desarrollo-app`
- **Hito o paso:** 7; módulo Revisión, entre R-I1 y R-I2
- **Estado:** vigente

**Contexto:** después de R-I1, el usuario pidió sumar la Revisión a otras apps e Iridium, y que sea la norma en las apps Electron que se desarrollen y en las compatibles. En Electron hace falta el ayudante, que el plan dejaba para R-I3.

**Decisión:**
1. El ayudante de Electron (carga de la extensión, captura y carpeta de la app) se construye ahora; de R-I3 quedan para R-I2 la detección en la sección Revisión («¿esta app ya la carga?») y **Pedírselo a la IA**, que viven en esa sección.
2. La línea va en el proceso principal de cada app **solo con el servidor de desarrollo** (`ELECTRON_RENDERER_URL` con electron-vite, `OTRA_APP_URL_DESARROLLO` en otra app), no con `!app.isPackaged`: así las pruebas automáticas de cada app, que abren la versión compilada, no cargan la extensión.
3. Una app que filtra los pedidos de su sesión (otra app) deja pasar, solo en desarrollo, la extensión y `http://127.0.0.1:47321/`.
4. La norma queda en la guía (`hitos-desarrollo-app` › hito 7 › Antes de empezar), con la regla de los `R-n` (D-048). Una app web con servidor local no necesita nada: la comenta la extensión de Edge o Chrome.

**Motivo:** pedido del usuario. Lo que no se adelanta depende de la sección Revisión, que es de R-I2.

**Consecuencias:**
- `extension/electron/` (ayudante y *preload* del service worker), que se copia con la extensión a `%APPDATA%\Centro de Desarrollo\extension\`.
- La línea en Iridium, otra app (D-056 de ese proyecto) y otra app (D-085 de otra app); probado en las tres con el modo desarrollo real.
- `/estado` y `/comentarios` reciben la carpeta de la app: el proyecto que la contiene manda, y la dirección no se recuerda (varias apps Electron usan el mismo puerto).
- `modulos/revision/diseno-tecnico.md` › Ayudante de Electron y `modulos/revision/estado.md` › Iteraciones, al día.

## D-052 — La Revisión también en las versiones armadas de Iridium y otra app

- **Fecha:** 2026-10-29
- **Ámbito:** módulo Revisión de la app (ayudante, extensión, seguridad); otra app
- **Hito o paso:** 7; módulo Revisión, después de R-I3
- **Estado:** vigente (cambia D-051 punto 2 y `modulos/revision/diseno-tecnico.md` › Seguridad, «Nada de esto llega a las versiones armadas»)

**Contexto:** el usuario pidió aplicar la Revisión también a las versiones finales. Las versiones armadas de Iridium y otra app cargan la interfaz desde `file://` (dentro de `release/win-unpacked/`, en la carpeta del proyecto); la de otra app, desde `otra-app://` y se instala en `Programs`.

**Decisión:**
1. El ayudante corre también en la versión armada (sale solo con `IRIDIUM_REVISION=no`). La extensión actúa además en `file://` (en Edge y Chrome solo si se prende «Permitir acceso a URL de archivo», que viene apagado).
2. La línea, sin condición en otra app (D-057 de ese proyecto); en Iridium, salvo en las pruebas (`IRIDIUM_DATOS`).
3. Una app instalada fuera de los proyectos pregunta una vez y Iridium recuerda el proyecto por su carpeta (`revision.json` › `carpetas`).
4. El ayudante recarga una ventana solo si le faltan los scripts (una marca que deja `pagina.js`), para no recargar en cada arranque.
5. **otra app queda solo en desarrollo**, hasta que el usuario decida (Q-71): las extensiones no entran en `otra-app://`, y las capturas serían de su catálogo privado y quedarían en la carpeta del repo.

**Motivo:** pedido del usuario. En la versión armada no hay archivo ni línea (React de producción no los da), pero sí componentes, elemento, página y captura.

**Consecuencias:**
- Las versiones armadas ejecutan al arrancar el ayudante de `%APPDATA%\Centro de Desarrollo\extension\`, una carpeta que puede escribir el mismo usuario: no da más permisos que los que ya tiene un programa del usuario, pero queda escrito en Seguridad.
- `modulos/revision/diseno-tecnico.md` › Ayudante de Electron y › Seguridad; la guía (`hitos-desarrollo-app` › hito 7) con la línea sin condición.

## D-053 — otra app instalada se queda sin Revisión; una pregunta se lee con una sola opción y con pasos numerados
- **Fecha:** 2026-10-29
- **Ámbito:** general (lector de preguntas de Pendientes); módulo Revisión; otra app (una idea en su lista)
- **Hito o paso:** 7; al procesar Q-70 y Q-71
- **Estado:** vigente (cierra D-052 punto 5)

**Contexto:** en Q-71 el usuario eligió dejar la Revisión solo en otra app de desarrollo y pidió, como idea aparte, un botón en otra app instalada, junto al de bloqueo, para pasar a la de desarrollo. En Q-70 avisó que Pendientes le mostró la pregunta solo con el campo de texto: tenía una sola opción («A) Funciona») y los pasos de la prueba numerados (`1.`), y el lector pedía al menos dos opciones y puntos `- [ ]`.

**Decisión:**
1. La Revisión no se carga en otra app instalada (Q-71: A).
2. El botón para pasar de otra app instalada a la de desarrollo es de otra app: quedó en su lista de ideas (`otra app/docs/07-construccion.md` › Pendientes e ideas); es posible, porque la instalada puede abrir el modo desarrollo de la carpeta del proyecto en una consola.
3. El lector de preguntas acepta **una sola opción** (lo demás va en Otro, que siempre está) y toma los **pasos numerados** (`1.` o `1)`) como puntos de la prueba, igual que `- [ ]`.

**Motivo:** el catálogo privado no sale de otra app y no hay que abrirle su sesión blindada. Una prueba con una sola opción es justo lo que pide quitar «B) Encontré algo» (Q-59), y la IA escribe los pasos numerados con naturalidad: que el lector los entienda evita que una pregunta pierda su formulario.

**Consecuencias:**
- Un contexto con una lista numerada que no son pasos también se muestra como casillas: se acepta, porque en una `Q-n` casi siempre son pasos.
- La guía (cambios pendientes, Q-62) puede pedir pasos numerados o `- [ ]` indistintamente.

## D-054 — Iridium se prepara para compartir en una iteración corta después de I-6
- **Fecha:** 2026-10-29
- **Ámbito:** general (plan de construcción)
- **Hito o paso:** 7; al procesar Q-72
- **Estado:** vigente

**Contexto:** el usuario quiere compartir Iridium con conocidos, con ramas `dev` y `main`, un instalador y actualizaciones (`07-construccion.md` › Ideas nuevas). En Q-72 eligió cuándo.

**Decisión:** se hace al cerrar el MVP, como la iteración I-7 «Compartir (beta)», después de I-6 y antes de las dos semanas de uso real: GitHub con las ramas `dev` y `main`, el instalador publicado con actualización al cerrar, elegir la carpeta de proyectos al primer arranque y repartir la guía `hitos-desarrollo-app`. Si el código es público o privado (con un repo público solo para los instaladores) se pregunta aparte (Q-73), antes de I-7.

**Motivo:** a esa altura Iridium está completo, y la actualización al cerrar resuelve de paso el pendiente de armar Iridium con la app abierta.

**Consecuencias:**
- `02-definicion.md` suma C-59 como *Must*; el plan de `07-construccion.md` suma I-7; el pendiente «Armar Iridium no puede reemplazar la app abierta» pasa de I-6 a I-7.
- El perfil del proyecto deja de ser «solo el usuario» al llegar a I-7: se revisa la protección (doble factor en GitHub, aviso de SmartScreen) en esa iteración.
- Falta confirmar en I-7 que las condiciones de uso de Claude Code permitan usar la sesión de cada uno en una app repartida.

## D-055 — La guía `hitos-desarrollo-app` pasa al formato 2026-10-29 con las mejoras pendientes
- **Fecha:** 2026-10-29
- **Ámbito:** general (la guía, en el proyecto `Skills`)
- **Hito o paso:** 7; pendiente del hito, autorizado en Q-62
- **Estado:** vigente (aplica D-009, D-010, D-019 y D-044; cierra Q-59)

**Contexto:** desde el hito 1 quedaban cambios a la guía decididos y sin hacer. En Q-62 el usuario dijo que se pueden hacer desde acá. Se hicieron mientras R-I2 esperaba su prueba (Q-74).

**Decisión:** se aplicaron (commit `262727b` de `Skills`):
1. **Las `Q-n`:** línea `Tipo:` (decisión, consulta, prueba, tarea, formulario) con `frena`; pruebas y tareas como listas de puntos cortos, acción y resultado (D-044); una sola opción vale y no hace falta «Encontré algo», porque Otro siempre está (Q-59, D-053); la forma de la respuesta con los puntos marcados y su nota (D-019).
2. **La IA no espera en el chat:** lo que necesita del usuario va como `Q-n` (D-010, D-021).
3. **El portón** como lista `## Portón` al final de cada documento de hito, y los **estados con palabras fijas** (D-019).
4. **Las mejoras 1 a 6 de D-009:** revisión de coherencia con veredicto al cerrar el hito 6; verificación de los criterios de aceptación antes de mostrar cada iteración; «Corregir el rumbo» (con el caso de Q-13); cambios como propuestas después del lanzamiento; pista corta para errores; **Leer antes** por iteración.
5. Formato nuevo **2026-10-29**: `actualizar-formato.md` y las plantillas al día. Iridium ya lo cumplía: cambió la fecha de `docs/README.md` y dos reglas de su `CLAUDE.md`.

**Motivo:** son las formas que Iridium ya lee y usa; escribirlas en la guía hace que los otros proyectos las sigan y que sus preguntas aparezcan bien en Pendientes.

**Consecuencias:**
- Los otros proyectos quedan con el formato 2026-10-16 hasta que se retomen o se pida ponerlos al día (`actualizar-formato.md`); desde acá no se tocan.
- D-014 (traer skills a local) no era un cambio de la guía: queda como pendiente para una sesión de `Skills`.
- Las mejoras 7 a 9 de D-009 siguen como posibles.

## D-056 — «Aprobada provisional»: se sigue como si funcionara y la prueba a mano queda anotada
- **Fecha:** 2026-10-29
- **Ámbito:** general (cómo se aprueban las iteraciones)
- **Hito o paso:** 7; al procesar Q-74
- **Estado:** vigente

**Contexto:** el usuario no podía probar R-I2 como estaba pedida: no usa Edge ni sus apps en el navegador, sino en Electron. Pidió darla por aprobada provisional y dejar la prueba a mano para más adelante, y dijo que es un estado que va a usar a menudo cuando lo que falta no frena.

**Decisión:**
1. **Aprobada provisional** (palabra fija de D-019) es una iteración que se sigue como si funcionara, con las pruebas automáticas pasando y la prueba a mano pendiente.
2. Las pruebas pendientes van a `07-construccion.md` › Pruebas manuales pendientes (qué, por qué quedó, los puntos y la `Q-n` de origen). El hito 8 las recorre todas; el usuario puede hacerlas antes.
3. R-I2 queda aprobada provisional y el paso 7 del módulo Revisión, completo.

**Motivo:** que una prueba que no frena no detenga el plan, sin perderla.

**Consecuencias:**
- El Mapa la cuenta como hecha (empieza por «aprobad»).
- Una sección de Iridium que junte los aprobados provisionales de todos los proyectos quedó como idea (`07-construccion.md` › Ideas nuevas). Si la forma funciona, se suma a la guía `hitos-desarrollo-app`.

## D-057 — El código de Iridium va público en GitHub, con `docs/` hablando solo de Iridium
- **Fecha:** 2026-10-29
- **Ámbito:** general (I-7)
- **Hito o paso:** 7; al procesar Q-73
- **Estado:** vigente (completa D-054)

**Contexto:** para compartir Iridium (D-054), los instaladores tienen que estar en un repo público. Q-73 preguntaba si el código también.

**Decisión:** el repo es público (Q-73: B). Antes de publicar, en I-7, `docs/` se limpia para que solo hable de Iridium (pedido del usuario): lo que trata de otros proyectos se generaliza o sale, y también las rutas de la PC del usuario.

**Motivo:** un solo repo es lo más simple para publicar y actualizar.

**Consecuencias:**
- I-7 suma la limpieza de `docs/` y la revisión del historial de git (es público con el repo: lo que ya se commiteó de otros proyectos sigue en el historial; si hace falta, se publica un historial nuevo).
- Hasta I-7 se sigue escribiendo como ahora; la limpieza es una sola vez.

## D-058 — Git como el control de código de VS Code, y si el repositorio está en GitHub
- **Fecha:** 2026-10-29
- **Ámbito:** general (I-5, H-16)
- **Hito o paso:** 7; al procesar Q-75
- **Estado:** vigente (completa D-041 y Q-61)

**Contexto:** I-5 pasó la prueba (Q-75), y el usuario pidió que el panel de Git se parezca más al de VS Code y que diga si el repositorio está solo en la PC o también en GitHub.

**Decisión:** el panel izquierdo de Git tiene, debajo de la rama, dónde está el repositorio («Solo en esta PC» o «En GitHub · dueño/repo», con cuántos commits faltan subir o bajar) y secciones que se pliegan: **Preparados** (solo si hay), **Cambios** (los archivos sin guardar, uno por fila con su carpeta y su letra) e **Historial** (los commits que no están en GitHub dicen «sin subir»). Un archivo elegido en Cambios se ve solo, con su antes y después a la vista; **Ver todos los cambios** vuelve a la lista. Cada proyecto recuerda qué secciones están plegadas.

**Motivo:** es la forma que el usuario ya conoce de VS Code, y saber qué falta subir a GitHub es parte de controlar lo que hizo la IA.

**Consecuencias:**
- Lo de GitHub es lo que git sabe desde la última sincronización: Iridium no se conecta a internet para eso ni sube nada (sigue siendo solo para mirar). La dirección se muestra sin usuario ni clave.
- H-16 suma un criterio de aceptación (`04-ux.md` › H-16).

## D-059 — El contexto de una conversación guardada se lee de su historial; el uso, el modelo, los avisos y el cierre, como se construyeron
- **Fecha:** 2026-10-29
- **Ámbito:** general (I-6: H-12, H-13, F-5, F-6, C-58)
- **Hito o paso:** 7; al construir I-6
- **Estado:** vigente (precisa D-023, D-045, `04-ux.md` › W-4 y `05-arquitectura.md` › La interfaz `Motor`)

**Contexto:** la arquitectura leía el contexto de cualquier conversación retomándola sin mandar nada (`getContextUsage`, S-2). Probado con el Claude Code real en I-6: retomar, aun sin mensajes, **agrega líneas al historial** (el costo de la sesión) y le cambia la fecha. Iridium escribiría en las conversaciones del usuario solo por mirarlas, y una conversación recién abierta en Iridium parecería usada en VS Code (D-027). Además, al construir I-6 aparecieron detalles que el diseño no fijaba.

**Decisión:**
1. **Contexto:** en una sesión abierta, al terminar cada turno, `getContextUsage` (resumen). En una conversación guardada, **se calcula de su historial, solo leyéndolo**: lo que entró al modelo en la última respuesta (con lo que estaba en caché), que da exactamente lo mismo que Claude Code (probado: 48 127 tokens en los dos). El tamaño de la ventana de cada modelo se le pregunta una vez a una sesión nueva sin mensajes (no escribe conversaciones ni gasta) o se aprende de las sesiones.
2. **Uso:** se lee al abrir, con cada turno de cualquier sesión, cada 15 minutos y apenas se libera una ventana. *(Precisado el 2026-11-01 por el Defecto 16 de `08-calidad.md`: cada 5 minutos, cada 2 minutos mientras una sesión trabaja y al volver a la ventana si tiene más de un minuto.)* El detalle (R-1) se abre **tocando** los medidores, no al pasar el mouse como decía W-4. Desde el 90 % se marca en ámbar; agotado, en rojo con cuándo se libera.
3. **Modelo y esfuerzo:** la lista es la que da Claude Code, tal cual (incluye modelos anteriores); «Predeterminado» es no elegir nada (lo que use Claude Code). Si el modelo elegido no tiene el esfuerzo guardado, vuelve al predeterminado. Se guardan por proyecto en `config.json`.
4. **Sin sesión iniciada (F-5):** antes de abrir una sesión, si Claude Code no estaba listo se vuelve a verificar; si sigue sin sesión, no se manda nada y el aviso guarda lo escrito para **Reintentar**.
5. **Avisos (H-13):** dentro de un proyecto aparecen a la izquierda de la conversación, para no tapar el cuadro de escribir (como pedía D-032 en el prototipo).
6. **Cerrar con sesiones trabajando (F-6):** la confirmación es de Iridium (no la de Windows); **Cerrar igual** frena las sesiones y espera a que quede guardado que se las detuvo. `pnpm actualizar` la respeta: espera a que el usuario elija.

**Motivo:** mirar no escribe nada en los proyectos ni en las conversaciones (`05-arquitectura.md` › Principios); lo demás sigue el diseño y lo que pidió el usuario en R-1.

**Consecuencias:**
- `05-arquitectura.md` › La interfaz `Motor` cambia la fila de `contexto`.
- Claude Code crea una carpeta `memory` vacía en `~/.claude/projects/C--Users-<usuario>` al preguntar la ventana: no es una conversación.

## D-060 — Lo escrito no se pierde, se vuelve al último proyecto, el contexto como círculo y un chat en la vista de Proyectos
- **Fecha:** 2026-10-30
- **Ámbito:** general (C-60, C-61; ajustes de I-6 pedidos en Q-77 y R-3)
- **Hito o paso:** 7; después de I-6
- **Estado:** vigente (precisa D-039, D-045 y D-059)

**Contexto:** el usuario perdió lo que escribía en el chat al salir a Proyectos, y en Pendientes al cerrar Iridium (R-3). Pidió que Iridium abra en el proyecto que tenía abierto, un chat en la vista de Proyectos para ideas sin lugar y para hablar de varios proyectos, y, al probar I-6 (Q-77), colores para el uso, el contexto como círculo con tokens, su desglose y la caché, y el nombre del modelo y el esfuerzo que se usan en vez de «Predeterminado».

**Decisión:**
1. **Lo escrito:** el cuadro de cada conversación se guarda solo en `escritos.json` (datos de Iridium, fuera del proyecto) un momento después de dejar de escribir; al enviar se borra. En Pendientes, lo marcado y escrito se guarda a medias solo (D-039), igual que con el botón. Al cerrar, Iridium espera a que termine de guardarse.
2. **Volver al proyecto:** `config.json` recuerda el proyecto abierto; al abrir, Iridium entra en él, en su sección principal. Si se cerró en el inicio, abre en el inicio.
3. **Uso:** naranja desde el 75 % y rojo desde el 85 %, en la ventana de 5 horas y en la semana (antes, ámbar desde el 90 %).
4. **Contexto:** un círculo que se llena en el sentido del reloj (naranja desde el 60 %, rojo desde el 80 %, cuando se sugiere Nueva), los tokens («76k/224k») y lo que le queda a la caché («42 min» o «caché vencida»). Tocándolo, el detalle: los tokens, el desglose de Claude Code (instrucciones, herramientas, `CLAUDE.md`, la conversación, libre) y la caché (cuándo vence y, si venció, cuántos tokens vuelve a cargar el próximo mensaje). La duración de la caché (5 minutos o 1 hora) la dice la respuesta del modelo; corre desde el último pedido. De una conversación guardada no hay desglose hasta el próximo turno.
5. **Modelo y esfuerzo:** sin elegir, se ve el que usa Claude Code: el modelo de verdad («Opus 5.5») y el esfuerzo que guardó `/effort` en `~/.claude/settings.json` («Medio»). En la lista sigue la opción «Predeterminado (Opus 5.5)».
6. **Chat en la vista de Proyectos:** a la derecha de la grilla, con el mismo ancho que en un proyecto, es la conversación de la carpeta `Ideas` de la carpeta de proyectos (ya existía para eso, con su `CLAUDE.md` y `ideas.md`). Sin Seguí (no tiene próximo paso); su instrucción le dice que converse y pregunte en el chat, no en un `estado.md`. Mientras se ve no avisa al terminar. Si la carpeta no está, el lugar dice cómo tenerla.

**Motivo:** son pedidos del usuario; la carpeta `Ideas` ya tenía las reglas para ordenar ideas y crear proyectos, así que el chat general no necesita un lugar nuevo ni tocar la carpeta de proyectos.

**Consecuencias:**
- `02-definicion.md` suma C-60 y C-61; `05-arquitectura.md`, `escritos.json` y el desglose y la caché en `contexto`.
- I-7 (compartir) tiene que crear la carpeta `Ideas` con su `CLAUDE.md` en la carpeta de proyectos de cada uno, o el chat general no aparece.
- Desde el chat general la IA puede crear proyectos en la carpeta de proyectos; las reglas de `Ideas/CLAUDE.md` le prohíben modificar otros proyectos sin pedido explícito.

## D-061 — El chat se lee de un vistazo: lo tuyo en burbuja, el proceso de la IA aparte de su respuesta
- **Fecha:** 2026-10-30
- **Ámbito:** general (W-3; ajuste pedido por el usuario)
- **Hito o paso:** 7; después de I-6
- **Estado:** vigente (precisa W-3 y la conversación de I-2)

**Contexto:** el usuario dijo que leer a la IA era difícil: las herramientas que usa y lo que va contando en el camino se mezclaban con lo que le dice a él, y sus mensajes y los de la IA se veían iguales (solo cambiaba la etiqueta «Vos» o «IA»). Preguntó por colores o burbujas.

**Opciones:**
- A) Burbuja solo para lo tuyo, a la derecha; la IA a todo el ancho, con el proceso aparte (elegida).
- B) Burbujas para los dos: el panel del chat es angosto (≈430 px) y una burbuja para la IA le quita ancho a lo que más se lee.
- C) Solo colores de fondo distintos, sin burbujas: separa quién habla, pero no el proceso de la respuesta, que era la queja principal.

**Decisión:**
1. **Tus mensajes:** en una burbuja a la derecha, con un fondo apenas verde y su borde; arriba, «Vos» y la hora.
2. **Un turno de la IA** se parte en dos: el **proceso** (todo hasta la última herramienta: las herramientas y las notas que escribió en el camino) y la **respuesta** (lo que escribió después, en letra de lectura).
3. **El proceso** va atenuado, en letra más chica y sobre un riel a la izquierda. Mientras la IA trabaja se ve entero; al terminar con una respuesta queda plegado en una línea («Proceso · 2 herramientas · 1 nota») que se despliega con un clic.
4. Los avisos, los errores del motor y las preguntas que dejó nunca quedan plegados. Si el turno termina sin texto (por ejemplo, detenido), el proceso queda abierto.

**Motivo:** es como lo resuelven Claude y otros chats de agentes; separa lo que hay que leer de lo que se puede consultar, sin perder nada.

**Consecuencias:**
- Una cita a un documento dentro de una nota del proceso solo se toca después de desplegarlo.
- Si a la IA le queda algo importante en una nota del camino y no lo repite al final, no se ve sin desplegar.

## D-062 — Ajustes del uso diario: Responder dentro del proyecto, el nombre de la ficha, las pruebas sin quitar el foco y el Gestor descontinuado
- **Fecha:** 2026-10-30
- **Ámbito:** general (ajustes pedidos por el usuario al usar Iridium)
- **Hito o paso:** 7; después de D-061
- **Estado:** vigente (precisa H-13 y D-033)

**Contexto:** con el uso diario, el usuario pidió que el aviso de un proyecto que dejó preguntas lleve a los pendientes de ese proyecto y no a los de todos; que la tarjeta diga «Iridium» y no «Centro de Desarrollo» sin renombrar la carpeta (cambia el repositorio y el nombre todavía puede cambiar); y dio por descontinuado el gestor anterior, que Iridium reemplaza. También contó que la ventana de las pruebas automáticas se pone adelante y lo interrumpe mientras usa la PC.

**Decisión:**
1. **Responder** (en el aviso, en la conversación, en el Mapa y en el número de la cabecera del proyecto) abre la primera sección del proyecto, «Pendientes y scripts», con sus preguntas. La sección Pendientes del inicio sigue juntando las de todos.
2. **El nombre de la tarjeta** puede venir de la ficha: `"nombre"` en `.proyecto.json`. Si no está, es el de la carpeta, como hasta ahora. `reemplazadoPor` y todo lo que identifica al proyecto siguen usando la carpeta. Se guarda entre los campos que el formato del Gestor no conoce, así editar la ficha no lo pierde. La ficha de Iridium lo usa.
3. **Las pruebas con la app abierta** abren sus ventanas sin quitarle el foco a lo que el usuario está usando (`IRIDIUM_SIN_FOCO`, que pone la configuración de Playwright; también la app de prueba de la Revisión). Lo que se escribe en otra ventana ya no cae en la de la prueba.
4. **El gestor anterior** queda descontinuado y archivado en su ficha. No hay nada que rescatar: lo que servía ya se copió a Iridium (D-026).

**Motivo:** son ajustes chicos que molestaban en el uso diario; ninguno cambia el alcance.

**Consecuencias:**
- La skill `gestor-proyectos` habla del Gestor como la extensión de VS Code y no conoce `"nombre"`: hay que ponerla al día en una sesión de `Skills` (Iridium pasa a ser quien muestra las fichas).
- Las ventanas de prueba igual aparecen en la pantalla, pero sin tomar el teclado.


## D-063 — Frentes en paralelo después del núcleo, y Postergar una prueba con un botón
- **Fecha:** 2026-10-30
- **Ámbito:** general (plan de construcción, Mapa, Pendientes; C-62, C-63)
- **Hito o paso:** 7; al procesar Q-79, Q-80 y Q-81
- **Estado:** vigente (cambia el plan de D-054; precisa D-056)

**Contexto:** el usuario propuso que el núcleo sea un frente más y que los módulos compatibles avancen al mismo tiempo (`07-construccion.md` › Ideas nuevas › Frentes en paralelo). También pidió poder dejar para después una prueba sin perder lo que dice. Q-79 aprobó el chat de D-061.

**Opciones (Q-80):** A) el núcleo cerrado con I-6, una iteración corta para que el Mapa y Pendientes muestren cada frente y después hasta dos frentes a la vez (elegida, con Skills y Apariencia y ajustes); B) terminar I-7 y las dos semanas de uso, y después los frentes de a uno; C) frentes sin límite.
**Opciones (Q-81):** A) un botón **Postergar** en cada prueba (elegida); B) escribir «aprobada provisional» a mano, con la pista de la IA; C) pedir las pruebas que no frenan todas juntas al cerrar el hito.

**Decisión:**
1. **Frente** es el núcleo o un módulo de la guía (`docs/modulos/<nombre>/estado.md`). El núcleo se da por cerrado con I-6 (falta la prueba de Q-77); las dos semanas de uso real del hito 8 corren mientras se trabaja en los frentes.
2. **I-8 — Frentes y Postergar**, corta y antes que cualquier frente: el Mapa muestra cada frente con su paso, sus pasos, su próximo paso y lo que espera del usuario; Pendientes dice de qué frente es cada pregunta; y el botón **Postergar**.
3. **Hasta dos frentes activos a la vez:** primero **Skills** y **Apariencia y ajustes** (temas, configuración y perfil), que casi no tocan el núcleo. Los demás esperan: **Compartir** (lo que era I-7), **Diseño**, **Capacidades** (complementos, uso de la PC y del navegador) y el **inicio** con Ideas y Skills como paneles. Cuando uno termina, entra el siguiente.
4. **Postergar** (en las preguntas de tipo prueba): escribe `respuestas/Q-n.md` con `**Opción:** Postergada` y lo marcado y anotado hasta ese momento. La línea misma le dice a la IA qué hacer: tomarla como aprobada provisional (D-056), anotarla con sus puntos en `07-construccion.md` › Pruebas manuales pendientes y sumarle **dónde mirar si falla** (archivo, decisión, prueba automática que lo cubre). La tabla suma esa columna.

**Motivo:** el cuello de botella son las pruebas y decisiones del usuario y su cuota de uso, no la IA: dos frentes alcanzan para que siempre haya algo que avance mientras el otro espera, sin que el usuario tenga demasiadas cosas abiertas. Skills y Apariencia casi no tocan el núcleo, así que no se rompen con él. Postergar con un clic deja el contexto de la prueba para cuando haga falta.

**Consecuencias:**
- `07-construccion.md`: I-7 pasa a ser el frente Compartir (en espera; su detalle queda donde está) y se suma I-8. Una sesión por proyecto (D-015) hace que dos frentes del mismo proyecto se turnen, no que corran a la vez.
- `02-definicion.md` suma C-62 (Postergar) y C-63 (frentes en el Mapa y Pendientes), el término «Frente» y los módulos previstos nuevos (Apariencia y ajustes, Compartir, Capacidades, Inicio).
- Cambiar la guía `hitos-desarrollo-app` para que hable de frentes, de Postergar y de la columna nueva va en una sesión de `Skills`. Mientras, la línea de la respuesta explica sola lo que tiene que hacer la IA.


## D-064 — Skills: ver, editar con la IA y poner al día proyectos; elegir por proyecto, después
- **Fecha:** 2026-10-30
- **Ámbito:** módulo Skills (C-44 a C-46, C-52, C-53)
- **Hito o paso:** módulo Skills, paso 2; al procesar Q-83
- **Estado:** vigente (precisa D-018)

**Contexto:** la propuesta del módulo (`modulos/skills/propuesta.md`) ofrecía tres alcances para la primera tanda.

**Opciones (Q-83):** A) ver, editar con la IA y poner al día proyectos, en ese orden (elegida); B) solo ver y avisar de las copias dobles; C) como A y además elegir qué skills usa cada proyecto.

**Decisión:** la primera tanda es **ver** las skills con su origen y aviso de copias dobles, **pedir un cambio** a la IA desde una skill propia (abre la conversación de `Skills`) y **poner al día** los proyectos con la guía atrasada. Elegir skills por proyecto queda para después. El usuario lo resumió así: ver y editar skills, y ver cómo afectan a los proyectos para actualizarlos.

**Motivo:** lo que más cambia es la guía, y cada cambio deja proyectos atrás sin que nadie avise.

**Consecuencias:**
- `modulos/skills/definicion.md` y la primera parte de `investigacion.md`.
- Elegir skills por proyecto no pide inventar nada: Claude Code tiene `skillOverrides` por proyecto.
- Saber qué proyecto está atrasado probablemente pida un número de formato en la guía (se decide en el diseño técnico; el cambio de la guía va en una sesión de `Skills`).


## D-065 — Ajustes como ventana flotante con nombre, IA, tono y tema
- **Fecha:** 2026-10-30
- **Ámbito:** módulo Apariencia y ajustes
- **Hito o paso:** módulo Apariencia, paso 2; al procesar Q-84
- **Estado:** vigente (la parte de los temas reemplazará a D-029 cuando se elija la muestra, Q-85)

**Contexto:** la propuesta (`modulos/apariencia/propuesta.md`) sugería juntar en Ajustes lo que está suelto, un tema sobrio y un perfil con nombre y foto.

**Opciones (Q-84):** A) Ajustes con lo suelto y el tema, perfil con nombre y foto; B) como A y además editar lo que la IA sabe del usuario; C) primero solo el tema. El usuario eligió otra.

**Decisión:**
1. **Ajustes** es una ventana que flota sobre la app, como la de Obsidian o Claude Desktop: secciones a la izquierda, contenido a la derecha. Se abre con ⚙ en la barra de la izquierda y `Ctrl+,`.
2. Tiene solo: el **nombre del usuario**, el **nombre de la IA** (opcional, por ahora solo se ve en la conversación), el **tono** y el **tema**. Nada más por ahora: el modelo, el esfuerzo y el ancho de Docs siguen donde están; no hay foto.
3. **El tono** son los estilos de respuesta que ya trae Claude Code (*output styles*), porque existen; el usuario no quiere que se invente una personalidad. Vale solo para las sesiones de Iridium.
4. **El tema sobrio** se elige entre tres muestras hechas con los proyectos reales (`docs/ui/alternativas/temas/`: Grafito, Obsidiana y Arcilla).

**Motivo:** lo más chico que el usuario usa; el tono no cuesta nada porque Claude Code ya lo tiene.

**Consecuencias:**
- `modulos/apariencia/definicion.md`; la herramienta `tools/muestras-tema.ts` arma las muestras cambiando solo los tokens.
- Con la muestra elegida: `06-ui.md` y `DESIGN.md` pasan de un tema a dos, con una decisión que reemplaza esa parte de D-029.


## D-066 — Dos temas oscuros: Iridium (el de siempre) y Carbón
- **Fecha:** 2026-10-30
- **Ámbito:** general (`06-ui.md`, `DESIGN.md`, `docs/ui/tokens.css`); módulo Apariencia y ajustes
- **Hito o paso:** módulo Apariencia, paso 6; al procesar Q-85 y Q-86
- **Estado:** reemplazada por D-104 desde DI-I1 (reemplazaba «un solo tema» de D-029; sigue siendo solo oscuro)

**Contexto:** el usuario pidió un tema mucho más sobrio (D-065). De tres muestras (Grafito, Obsidiana, Arcilla) eligió Grafito, más oscuro (Q-85), y de tres escalones más oscuros, el del medio (Q-86).

**Opciones (Q-86):** A) Noche; B) Carbón, casi negro con los paneles separados por tono (elegida); C) Negro.

**Decisión:** Iridium tiene dos temas, los dos oscuros: **Iridium** (el verde con Chakra Petch, el de siempre y el que rige si no se elige otro) y **Carbón** (grises casi negros, azul apagado solo para lo activo, letra del sistema Segoe UI, esquinas apenas más suaves). Carbón es un bloque de tokens en `docs/ui/tokens.css` que se activa con `data-tema="carbon"`; las pantallas no cambian. Para cumplir el contraste, el texto más tenue y el borde de los campos quedaron un poco más claros que en la muestra.

**Motivo:** la app ya sacaba todo de los tokens, así que un tema es otro juego de valores; un segundo tema oscuro no suma pruebas de contraste nuevas más allá de su tabla.

**Consecuencias:**
- `06-ui.md` › Dirección visual y Contraste suman Carbón; `DESIGN.md` suma la sección de temas.
- La maqueta de Ajustes (`docs/ui/vista-ajustes.html`) está hecha sobre una captura real de la app con el bloque Carbón aplicado.
- Un tema claro sigue fuera hasta que haga falta.


## D-067 — Cómo se construyó AP-I1: los ajustes viajan con las preferencias y «Normal» es el estilo de Claude Code
- **Fecha:** 2026-10-31
- **Ámbito:** módulo Apariencia y ajustes (`modulos/apariencia/diseno-tecnico.md`); `05-arquitectura.md` › Modelo de datos
- **Hito o paso:** módulo Apariencia, paso 7 (AP-I1)
- **Estado:** vigente (ajusta el diseño técnico del módulo)

**Contexto:** al construir AP-I1 aparecieron tres detalles que el diseño técnico no fijaba o fijaba distinto.

**Decisión:**
- Los cuatro ajustes (`tema`, `nombreUsuario`, `nombreIa`, `tono`) son **preferencias más**: viajan por el mismo pedido que guarda los anchos y las pestañas, en vez de un `ajustes()` / `cambiarAjustes()` aparte. El puente valida el tono contra la lista de Claude Code y avisa al motor y a la ventana de Windows cuando cambian.
- Claude Code trae cinco estilos, no tres: además de Explicativo y Aprendizaje, **Conciso** y **Proactivo** (comprobado con `tools/probar-motor.ts`). Se muestran todos, en castellano; los propios del usuario, con su nombre y su descripción.
- **Normal** no le pasa nada a la sesión: rige el estilo que el usuario tenga en Claude Code (hoy, el normal).
- Las pruebas pueden abrir con otro tema con `IRIDIUM_TEMA=carbon`, para correrlas todas en Carbón.

**Motivo:** un solo camino para lo que se guarda en `config.json` es menos código y las mismas validaciones; mostrar los estilos que de verdad hay evita que falte uno.

**Consecuencias:** `diseno-tecnico.md` del módulo queda con esta nota; el CLAUDE.md suma `IRIDIUM_TEMA` y `tools/miniaturas-tema.ts`.


## D-068 — Skills: el chat de `Skills` al lado, y los atrasados por la fecha de formato que ya anota cada proyecto
- **Fecha:** 2026-10-31
- **Ámbito:** módulo Skills (`modulos/skills/ux.md`, `diseno-tecnico.md`); `04-ux.md` › Arquitectura de información
- **Hito o paso:** módulo Skills, pasos 4 y 5; al procesar Q-89
- **Estado:** vigente (precisa D-064)

**Contexto:** el usuario aprobó la UX de Skills (Q-89) con un cambio: en vez del cuadro «Pedir un cambio», un chat a la derecha para hablar con la IA ahí. Para los proyectos atrasados eligió el número de formato, pero no en `estado.md` (lo lee la IA al empezar cada sesión) sino en un archivo que lea la app, como `.proyecto.json`.

**Opciones (Q-89):** A) número de formato en la guía y en cada proyecto (elegida, en otro archivo); B) comparar con la plantilla; C) solo el aviso a mano en `CLAUDE.md`.

**Decisión:**
1. **El chat a la derecha:** la sección Skills tiene tres columnas: la lista, el detalle y la conversación de `Skills` (la misma que al entrar a ese proyecto), como el chat de Ideas en la vista de Proyectos (D-060). Con una skill elegida, el cuadro de escribir lleva arriba «Sobre la skill <nombre>» (se quita con ✕) y el mensaje sale con ese nombre al principio. «Pedir que la saquen» y «Pedir que lo arreglen» escriben el pedido en ese chat para mandarlo o cambiarlo.
2. **La instrucción de esa sesión** es la de un chat que se mira (como la de Ideas): responde y pregunta en el chat, porque `Skills` no tiene `docs/estado.md`. Se elige por el nombre de la carpeta, así vale igual desde Skills y desde la vista del proyecto.
3. **El formato de cada proyecto** es la línea `**Formato de la guía:** AAAA-MM-DD` de su `docs/README.md`, que la guía ya pide desde el 2026-10-29 y la IA no lee al empezar. La fecha hace de número: no hay que cambiar `.proyecto.json` ni la skill `gestor-proyectos`. **El vigente** es la fecha de «Formato de la documentación» del `SKILL.md` de la guía.
4. **Atrasado** es un proyecto con `docs/estado.md`, no archivado, ni descontinuado, ni reemplazado, cuya fecha es anterior a la vigente, que no la tiene, o cuyo `CLAUDE.md` tiene el bloque «Actualización de formato pendiente». Hoy: otras apps (formato del 16 de octubre) y otro proyecto (sin fecha, con el bloque).
5. **Poner al día** manda el pedido a la conversación de ese proyecto sin salir de Skills: la fila muestra ● trabajando y un enlace «Ver la conversación»; se pueden poner al día varios seguidos.

**Motivo:** la línea ya existe en casi todos los proyectos y cumple lo que pidió el usuario (no la lee la IA al empezar, sí la app); un chat al lado deja conversar la idea antes de pedirla, en vez de un pedido de una sola vez.

**Consecuencias:**
- `modulos/skills/ux.md` cambia SK-3, SK-4 y SK-W1; `investigacion.md` › Proyectos atrasados suma lo encontrado.
- `04-ux.md` suma Skills como tercer ícono del inicio (`Ctrl+3`).
- Para la sesión pendiente de `Skills`: una línea fija `**Formato vigente:** AAAA-MM-DD` en el `SKILL.md` de la guía, para no depender de una frase; Iridium entiende las dos mientras tanto.

## D-069 — Compartir, por ahora solo para el usuario: GitHub privado, actualización al cerrar e iniciar sesión desde Iridium
- **Fecha:** 2026-10-31
- **Ámbito:** general (I-7, frente Compartir: `modulos/compartir/`)
- **Hito o paso:** módulo Compartir, paso 1; al procesar Q-90
- **Estado:** vigente (deja en suspenso lo de repartir de D-054 y todo D-057)

**Contexto:** la propuesta de Compartir encontró que, salvo aprobación de Anthropic, una app de terceros hecha con el Agent SDK no puede ofrecer el inicio de sesión de claude.ai: pide una clave de API (`modulos/compartir/propuesta.md` › Lo que cambia el plan). En Q-90 el usuario eligió A y agregó dos cosas: cree que sus conocidos podrían usar Iridium igual que él, con su propia suscripción; y cuando se le cerró la sesión de Claude, Iridium dejó de andar y tuvo que volver a entrar desde la extensión de VS Code.

**Opciones (Q-90):** A) solo para el usuario por ahora (elegida); B) repartir con clave de API; C) pausar Compartir.

**Decisión:**
1. **Alcance de Compartir ahora:** el repo en GitHub **privado** con `dev` y `main` (copia y registro), que Iridium se actualice solo al cerrar, elegir la carpeta de proyectos en Ajustes y **iniciar sesión en Claude desde Iridium**.
2. **Iniciar sesión desde Iridium:** el Claude Code que trae Iridium tiene `claude auth login`, que abre el navegador como la extensión de VS Code. Con eso, el aviso «Sin sesión de Claude» tiene un botón en vez de mandar a VS Code. Le sirve al usuario hoy y es lo que necesitaría cualquier otro.
3. **Repartir queda para después**, como cosa aparte. Técnicamente funcionaría igual para un conocido (Iridium trae Claude Code y cada uno entra con su cuenta), pero la condición de Anthropic sigue: repartirlo usando la suscripción de cada uno es lo que no permite sin aprobación. Cuando el usuario quiera repartir, se decide con eso a la vista (clave de API o pedir aprobación).
4. **D-057 queda en suspenso:** con el repo privado no hace falta limpiar `docs/` ni el historial; vuelve si se reparte.

**Motivo:** lo que el usuario usa a diario no cambia, y lo que le molesta hoy (armar con la app abierta, la sesión caída, sin copia del repo) se resuelve sin depender de Anthropic.

**Consecuencias:**
- `07-construccion.md` › I-7 se reduce a eso; repartir la guía y crear la carpeta `Ideas` en la PC de otro esperan a repartir.
- El perfil sigue en P2 («solo el usuario»); la cuenta de GitHub igual conviene con doble factor.
- La definición del módulo (`modulos/compartir/definicion.md`) parte de acá.

## D-070 — Las versiones se arman en la PC y GitHub guarda el código: `dev` para trabajar, `main` para lo que está en uso
- **Fecha:** 2026-10-31
- **Ámbito:** general (frente Compartir, CO-I2 y CO-I3)
- **Hito o paso:** módulo Compartir, paso 3; al procesar Q-91 y Q-92
- **Estado:** vigente (precisa D-069)

**Contexto:** la investigación encontró dos formas de que entre una versión nueva: armarla en la PC o bajarla de un instalador en GitHub Releases (`modulos/compartir/investigacion.md` › Actualización). El usuario eligió armarla en la PC (Q-91: A) y agregó que más adelante, para repartir, GitHub podría tener el instalador listo y el código, para que sus amigos lo bajen o lo adapten con sus propios agentes; su copia, con una opción interna para no actualizarse desde GitHub. En Q-92 creó el repo privado `LlanosLautaro/Iridium`.

**Decisión:**
1. **La versión nueva se arma en la PC** (CO-I2): como hoy, sin internet ni claves, pero sin cerrar Iridium; entra al cerrar o con Reiniciar ahora.
2. **GitHub es la copia del código:** `dev` es la rama de trabajo (antes `master`) y se sube después de cada commit; `main` marca lo que está en la app de uso diario y se mueve al armar una versión. Subido el 2026-10-31; el repo sigue privado.
3. **Para cuando se reparta** (anotado, no se hace ahora): instalador y código en GitHub; las copias de otros se actualizan desde GitHub y la del usuario, con una opción interna, desde su PC.

**Motivo:** es lo que el usuario ya usa a diario, sin pasos nuevos; lo de repartir queda pensado sin construir nada que hoy no sirve.

**Consecuencias:**
- `CLAUDE.md` del proyecto dice dónde está el repo y que se sube al commitear.
- Mover `main` va con CO-I2, dentro de «Armar la última versión».
- 2026-11-01 (CO-I2): `main` se mueve al terminar de armar, no cuando la versión entra (entre las dos cosas solo media cerrar Iridium). Si se armó con cambios sin commitear, `main` marca el commit de base; el aviso de Iridium lo dice.

## D-071 — Iridium ofrece armar la versión nueva cuando hay commits sin armar; no arma solo
- **Fecha:** 2026-11-01
- **Ámbito:** módulo Compartir (CO-I6)
- **Hito o paso:** módulo Compartir, paso 7; al procesar Q-99
- **Estado:** vigente (precisa D-070)

**Contexto:** con CO-I2, la versión nueva aparecía recién cuando alguien ejecutaba «Armar la última versión»; el usuario esperaba que Iridium avisara solo (Q-97, reporte). Q-99 ofreció que Iridium arme solo (A, recomendada), que lo ofrezca con un botón (B) o dejarlo como estaba (C).

**Decisión:** B. Cuando el código de Iridium tiene commits que la app de uso diario no tiene (el último commit no es el de `main` ni el de la versión lista), abajo aparece «Hay cambios sin armar» con **Armar**. Armar corre «Armar la última versión» en una consola a la vista, como desde Scripts; mientras arma, el aviso dice «Armando la versión nueva…», y al terminar aparece «Versión nueva lista» (CO-2). Mientras la IA de ese proyecto trabaja no se ofrece, para no armar a mitad de camino. Los cambios sin commitear no cuentan.

**Motivo:** elección del usuario: el control queda en sus manos, con un clic.

**Consecuencias:**
- `tools/actualizar.ps1` deja `release/armando.json` (con su proceso) mientras arma; si la consola se cierra, la marca deja de contar.
- Solo en la app armada (en desarrollo no hay app de uso diario); las pruebas usan `IRIDIUM_RELEASE` e `IRIDIUM_ARMAR`.

## D-072 — Las pruebas abren Iridium fuera de la pantalla
- **Fecha:** 2026-11-01
- **Ámbito:** general (pruebas y herramientas de la IA)
- **Hito o paso:** 7, entre iteraciones; a pedido del usuario
- **Estado:** vigente (amplía el punto 3 de D-062)

**Contexto:** con `IRIDIUM_SIN_FOCO` (D-062) las ventanas de las pruebas ya no robaban el foco, pero seguían apareciendo y desapareciendo, una por prueba (más de sesenta por tanda), junto con las consolas de Scripts y la app de prueba de la Revisión; el usuario no podía usar la PC mientras corrían. Preguntó por abrirlas «headless». Electron no tiene un modo sin ventana como el navegador: la ventana tiene que existir para que la prueba la use y saque capturas.

**Decisión:** `IRIDIUM_OCULTA=1` reemplaza a `IRIDIUM_SIN_FOCO`. La ventana se abre fuera de la pantalla (a 20.000 píxeles), sin botón en la barra de tareas y sin foco; para que Chromium la siga dibujando aunque la crea tapada, se le apaga el cálculo de ventanas tapadas y la pausa en segundo plano. Las consolas de Scripts corren escondidas y se cierran al terminar. La pone `playwright.config.ts` (con `IRIDIUM_OCULTA=0`, para mirar), la app de prueba de la Revisión la respeta y la usan las herramientas que abren la app (`capturas.ts`, `icono.ts`, `muestras-tema.ts`, `miniaturas-tema.ts`, `maqueta-ajustes.ts`). Fuera de las pruebas, Iridium no cambia: la consola de Armar y las de Scripts siguen a la vista.

**Motivo:** es lo más cercano a «headless» que permite Electron, sin cambiar lo que se prueba: la ventana es la de siempre, con su tamaño, y las capturas salen igual. Otras salidas (ventanas escondidas del todo, otro escritorio de Windows, una máquina virtual) o no dibujan, o no evitan que aparezcan, o son mucho más pesadas.

**Consecuencias:**
- Las pruebas no se pueden mirar mientras corren, salvo con `IRIDIUM_OCULTA=0`; lo que ve el usuario siguen siendo las capturas.
- Queda un parpadeo: la prueba del ayudante de CO-I2 (Vitest) lo lanza como en la app, con una consola minimizada que se esconde enseguida.
- Verificado por el usuario en Q-104 (2026-11-01): mientras corrían, no apareció ninguna ventana ni consola.

## D-073 — El ayudante de la Revisión entra también en una interfaz propia, sin captura ni texto si la app lo pide
- **Fecha:** 2026-11-01
- **Ámbito:** módulo Revisión (ayudante de Electron)
- **Hito o paso:** 8, entre tandas; pedido de otra app (D-086 y Q-70 A), hecho desde el proyecto de otra app a pedido del usuario
- **Estado:** vigente (amplía D-052)

**Contexto:** otra app instalada carga su interfaz desde `otra-app://`. Las extensiones no entran ahí: los `matches` de un manifiesto no aceptan esquemas propios. Además, la ventana muestra la colección privada del usuario, y los comentarios van a `docs/revision/`, que se sube a GitHub.

**Decisión:** `revision()` acepta opciones nuevas:
- `esquemas` (p. ej. `['otra-app']`): el ayudante registra un *preload* de página (`preload-marco.cjs`) que deja un puente en un mundo aislado propio (1047, con su propia política de contenido) y, en cada carga, mete ahí el mismo selector de la extensión (`js/inyectado.js`: un reemplazo de `chrome.*` sobre el puente y el selector) y `pagina.js` en el mundo de la página. Los pedidos los atiende el proceso principal de la app, que habla con el receptor como la extensión (con su origen); la página no hace ningún pedido de red, así que una sesión blindada no tiene que abrir nada. Lo que no llega con Iridium cerrado queda en `%APPDATA%\Centro de Desarrollo
evision-cola-electron.json` y sale cuando Iridium está.
- `captura: false` y `textoElemento: false`: el proceso principal borra la captura y el texto del elemento antes de mandar, aunque la página los mande.
- `extension: false`: no carga la extensión.
- Devuelve `detener()`: apaga la Revisión sin cerrar la app (F8 deja de andar, se sale del modo comentar y el puente no contesta).
- `capacidades.json` al lado del ayudante dice qué sabe hacer (`esquemas`, `sin-captura`, `sin-texto`, `detener`): la app lo lee sin ejecutar nada y no carga una versión vieja.

**Motivo:** es lo que pidió otra app y no cambia nada para las apps que usan la línea de siempre (sin opciones, igual que antes). Meter el selector desde el ayudante reusa el mismo código de la extensión.

**Consecuencias:**
- En una versión compilada sin conservar los nombres, el componente sale abreviado; otra app los conserva al compilar.
- Los borradores de la tarjeta viven mientras la app está abierta (no en `chrome.storage`).
- Prueba nueva con la app abierta: `r3-electron.spec.ts` › interfaz propia (`luna-app://` con política de contenido estricta: llega sin captura ni texto, y `detener` la apaga). Captura: `tools/salida/revision-propia.png`.


## D-074 — Una copia de prueba a mano para un conocido, sin esperar a Compartir
- **Fecha:** 2026-11-01
- **Ámbito:** general (frente Compartir)
- **Hito o paso:** 8, entre tandas; pedido del usuario
- **Estado:** vigente (adelanta una parte de lo que D-069 dejó para después)

**Contexto:** el usuario quiere pasarle Iridium a un conocido ya, y dejar para más adelante el instalador, las actualizaciones y lo demás. Se le explicó antes la condición de Anthropic (D-069, punto 3): repartir Iridium usando la suscripción de cada uno no está permitido sin aprobación. Decidió seguir igual con una copia a mano.

**Decisión:** en el escritorio del usuario queda la carpeta `Iridium para compartir`, con:
- `Iridium/`: la app armada desde `dev` (e1e7b29) en una carpeta que no se llama `win-unpacked`, así que no busca versiones nuevas ni ofrece Armar.
- `LEEME.txt`: los pasos para la persona (Git para Windows, copiar la app, crear la carpeta de proyectos con `Ideas` adentro, elegirla, iniciar sesión, pedir «Hacé la configuración inicial»).
- `Ideas/`: la carpeta del chat general, con su ficha y su `CLAUDE.md`, y `configuracion-inicial/` con las skills `hitos-desarrollo-app` y `gestor-proyectos` (esta, sin las rutas del usuario y con Iridium en lugar del Gestor), una plantilla del `CLAUDE.md` global y `GUIA-PARA-CLAUDE.md` (cómo instalar todo y qué lee Iridium de cada proyecto).

**Motivo:** el conocido puede empezar a usarlo hoy, y su Claude sabe instalar la guía y escribir con los formatos que Iridium lee, sin que el usuario le explique nada.

**Consecuencias:**
- No hay actualizaciones automáticas para esa copia: una versión nueva es otra carpeta `Iridium` que reemplaza a la vieja (los datos quedan en `%APPDATA%\Centro de Desarrollo`). Las actualizaciones desde GitHub siguen siendo de Compartir (D-070, punto 3).
- Las skills copiadas no se actualizan con las del usuario. Si la guía cambia de formato, hay que pasarle la carpeta de la skill de nuevo.
- Probado con el motor falso y una carpeta de proyectos nueva: sin carpeta, Iridium pide elegirla; con `Ideas` copiada, aparece la tarjeta con su ícono y el chat general. No se probó la configuración inicial con un Claude real: instalaría las skills en la carpeta de Claude del usuario.

## D-075 — Los radios y las sombras sueltos pasan a los tokens del design system
- **Fecha:** 2026-11-01
- **Ámbito:** general (design system)
- **Hito o paso:** 8, tanda 6 (Defecto 20, Q-107 A)
- **Estado:** vigente

**Contexto:** el detector de `impeccable` marcaba radios de 2, 4, 7 y 12 px y tres sombras escritos a mano en el CSS, que no estaban en `DESIGN.md`. `DESIGN.md` decía además que había una sola sombra, la del aviso, cuando los menús, los diálogos y Ajustes ya llevaban la suya.

**Decisión:** ningún radio ni sombra se escribe a mano. Los radios van al más cercano de `rounded`: 2 y 3 px al de medidor (las marcas finitas), 4 px al de control, 7 px (la pista del interruptor, de 14 px de alto) al de píldora, 12 px (Ajustes) al de tarjeta. Las sombras pasan a tres tokens en `docs/ui/tokens.css`: `--sombra-flotante` (el aviso), `--sombra-menu` (menús y diálogos) y `--sombra-ventana` (Ajustes). `DESIGN.md` › Elevation & Depth las nombra; los anillos de foco y de selección no cuentan como sombras.

**Motivo:** un solo lugar para cambiar el aspecto (los temas, D-065 y D-066, cambian tokens, no reglas sueltas); la diferencia a la vista es de un píxel.

**Consecuencias:** Ajustes queda con esquinas de 10 px en vez de 12; el diálogo de confirmación usa la misma sombra que los menús (era casi igual). Un tema nuevo puede cambiar las sombras.

## D-076 — Los fusibles de Electron: sin correr como Node ni `NODE_OPTIONS`; `--inspect` queda para las pruebas
- **Fecha:** 2026-11-02
- **Ámbito:** general (seguridad, armado)
- **Hito o paso:** 8, tanda 6 (Defecto 6, Q-107 A)
- **Estado:** vigente

**Contexto:** el programa armado traía todos los «fusibles» de Electron como vienen: con `ELECTRON_RUN_AS_NODE`, `NODE_OPTIONS` o `--inspect`, otro programa de la PC podía usar `Iridium.exe` para correr su propio código. Playwright y las herramientas que miden o recorren la app armada (`tools/recorrido.ts`, `medir.ts`, `accesibilidad.ts`, `capturas.ts` con la ruta del `.exe`) la abren con `--inspect`.

**Decisión:** `electron-builder.yml` › `electronFuses` apaga `runAsNode` y `enableNodeOptionsEnvironmentVariable`, y prende `onlyLoadAppFromAsar` (solo carga la app de su `app.asar`). `enableNodeCliInspectArguments` queda prendido.

**Motivo:** los dos que se apagan son los que se usan para colar código sin que se note (una variable de entorno). `--inspect` necesita lanzar Iridium con ese argumento, lo mismo que haría falta para lanzar cualquier otro programa; apagarlo dejaría sin pruebas a la app de uso diario.

**Consecuencias:** Iridium no usa ninguna de las dos cosas (Claude Code es su propio `claude.exe`; las consolas y el ayudante de la versión nueva ya sacaban `ELECTRON_RUN_AS_NODE` del entorno). Si algún día no hacen falta las pruebas sobre la app armada, se puede apagar `--inspect` también.

## D-077 — Iridium sigue sin número de versión por ahora: fecha y commit
- **Fecha:** 2026-11-02
- **Ámbito:** general (lanzamiento)
- **Hito o paso:** 9 (Q-109)
- **Estado:** vigente

**Contexto:** el hito 9 pide versión etiquetada y `CHANGELOG.md`. Hoy Ajustes › Acerca de y el aviso de la versión nueva muestran cuándo se armó y su commit (CO-I5).

**Decisión:** por ahora queda así: sin número, sin etiquetas en git y sin `CHANGELOG.md`. Más adelante será la opción A de Q-109 (1.0.0 y sube sola con cada armado, `CHANGELOG.md` en palabras del usuario, el número en Acerca de y en el aviso).

**Motivo:** el usuario lo eligió (Q-109): con una sola persona usándolo, la fecha y el commit alcanzan para saber qué está puesto.

**Consecuencias:** el punto «Versión etiquetada y `CHANGELOG.md`» del portón del hito 9 queda como hueco aceptado. Lo que se puso y cuándo queda en `release\actualizacion.log` (cada «Versión nueva puesta»), y la tabla de `09-lanzamiento.md` › Historial de lanzamientos anota las que marcan algo (un hito, una vuelta atrás). `package.json` sigue en 0.1.0 sin que nadie lo lea.

## D-078 — Volver atrás es armar la versión anterior, con `pnpm volver`
- **Fecha:** 2026-11-02
- **Ámbito:** general (lanzamiento)
- **Hito o paso:** 9 (Q-110)
- **Estado:** vigente

**Contexto:** la versión anterior se borra apenas entra la nueva (`tools/cambiar-version.ps1`). Guardarla costaba unos 670 MB más; el usuario eligió no guardarla (Q-110, B).

**Decisión:** `pnpm volver` (`tools/volver.ps1`, `scripts.md` › Volver a la versión anterior) arma un commit anterior y lo pone igual que una versión nueva. Sin decirle cuál, toma la versión que se puso antes que la de ahora, de `release\actualizacion.log`; con `-Commit <commit>`, la que se le diga. Arma en una copia aparte del código (un `git worktree` en `release\volver`, que se borra al terminar), así `dev` y los cambios sin commitear no se tocan. `main` vuelve a ese commit, también en GitHub (empujado a la fuerza: los commits siguen en `dev`).

**Motivo:** no ocupa disco y reusa todo el camino de la actualización (armar al lado, entrar al cerrar, el aviso si no entra). Que `main` vuelva atrás mantiene lo que dice D-070 (`main` es lo que está en la app) y hace que Iridium ofrezca «Hay cambios sin armar» con lo que quedó afuera.

**Consecuencias:** volver tarda lo que un armado más instalar las dependencias de esa versión (unos minutos) y necesita que ese commit arme bien. Mientras la versión mala no se arregle, no hay que tocar **Armar**: volvería a ponerla. Si la app no abre, se corre desde una consola en la carpeta del proyecto (o desde VS Code), no desde Iridium.

## D-079 — Los frentes que siguen: Inicio, después Diseño y Capacidades
- **Fecha:** 2026-11-02
- **Ámbito:** general (plan de frentes, D-063; hito 10)
- **Hito o paso:** 10 (Q-112)
- **Estado:** vigente (cambia el orden de D-063)

**Contexto:** con el hito 9 cerrado, el Backlog (`10-operacion.md`) tiene tres frentes en espera, que D-063 dejó en el orden Inicio, Capacidades y Diseño.

**Opciones (Q-112):** A) Inicio (elegida); B) Capacidades; C) Diseño; D) ningún frente por ahora, solo mantenimiento.

**Decisión:** primero Inicio, después Diseño y después Capacidades.

**Motivo:** lo eligió el usuario.

**Consecuencias:** se abre el módulo Inicio (`modulos/inicio/`), que es la próxima versión de `10-operacion.md`. `02-definicion.md` › Módulos previstos cambia el orden de los que esperan.

## D-080 — La carpeta para compartir explica Iridium por dentro e instala el comprobador de preguntas
- **Fecha:** 2026-11-04
- **Ámbito:** general (la carpeta `Iridium para compartir`, D-074; hito 10)
- **Hito o paso:** 10 (Q-116)
- **Estado:** vigente (amplía D-074)

**Contexto:** el Claude de la persona que recibió Iridium no sabía que trabajaba desde Iridium ni cómo escribir `docs/scripts.md`. La guía de la carpeta (`Ideas/configuracion-inicial/GUIA-PARA-CLAUDE.md`) solo la leía el chat general, una vez; en los proyectos, Iridium agrega una sola línea, y las instrucciones globales casi no hablaban de Iridium. Además, la configuración no instalaba el hook `Stop` que corre `comprobar-preguntas.mjs`, que el usuario tiene en su `settings.json`.

**Opciones (Q-116):** A) solo la carpeta: una guía más completa y lo esencial en las instrucciones globales (elegida); B) solo la app: la línea que agrega Iridium nombra la skill y `scripts.md`; C) las dos. Se descartó también que Iridium instale las skills al abrirse.

**Decisión:** A. La guía tiene tres partes: cómo funciona Iridium por dentro (el SDK con su propia CLI, `bypassPermissions`, qué configuración carga, los tres chats, de dónde sale cada sección), la configuración inicial en nueve pasos con una lista de comprobación final (suma Node y el hook del comprobador), y los formatos que lee Iridium con ejemplos. La plantilla del `CLAUDE.md` global suma «Trabajar desde Iridium», que llega a todos los chats. `Ideas/CLAUDE.md` revisa también esa sección, y el `LEEME.txt` pide Node y explica cómo repetir la revisión.

**Motivo:** lo eligió el usuario: es más simple y no hay que armar la app de nuevo.

**Consecuencias:**
- Las memorias y el resto del `CLAUDE.md` del usuario no viajan: son personales. Lo único que faltaba de su configuración era el hook del comprobador; sus avisos de Windows (los otros hooks) no hacen falta en Iridium.
- La carpeta solo está en el escritorio, no en el repo: si cambian los formatos que lee Iridium (`src/main/core/visor/`), hay que cambiar también la parte 3 de la guía.
- Quien ya hizo la configuración copia `configuracion-inicial` y `CLAUDE.md` nuevos y pide «Revisá la configuración inicial».
- El comprobador se probó con la copia de la carpeta: pasa con `Ideas` y con este proyecto, y marca una pregunta mal escrita. La configuración con un Claude real sigue sin probarse.

## D-081 — La sección Git crea el repositorio y lo publica en GitHub, con la sesión de GitHub de git
- **Fecha:** 2026-11-04
- **Ámbito:** general (la sección Git, H-16; hito 10)
- **Hito o paso:** 10 (Q-117)
- **Estado:** vigente (ajusta D-041 y C-56: la sección Git deja de ser solo para mirar en estas dos acciones)

**Contexto:** el usuario preguntó si Iridium hace lo que la extensión de git de VS Code: con una carpeta sin repositorio, ofrecer crearlo; con un repositorio solo local, ofrecer publicarlo en GitHub como privado o público; y que se pueda ignorar. La sección Git era solo para mirar (D-041) y para eso había que pedírselo a Claude.

**Opciones (Q-117):** A) dos botones en Git: **Inicializar repositorio** y **Publicar en GitHub** (elegida); B) un botón que deja el pedido escrito en el chat; C) dejarlo como está. El usuario sumó: «facilitar la operación para que haga pocas cosas», y dejó a la IA decidir cómo se inicia la sesión de GitHub.

**Cómo se inicia la sesión de GitHub** (lo decidió la IA, como pidió el usuario):
1. **La sesión de git, con el Administrador de credenciales que trae Git para Windows (elegida).** Si no hay sesión, git abre su ventana para iniciarla; si hay, no pide nada. Es la misma que usan los `push` de la IA: una sola sesión para todo. No hace falta instalar nada más ni registrar una app en GitHub. Probado en esta PC: la sesión guardada tiene el permiso `repo`, que alcanza para crear repositorios.
2. Una sesión propia de Iridium (el inicio con código de GitHub, como hace con Claude): hay que registrar una app de GitHub y guardar la clave; los `push` de la IA igual usan la de git, así que serían dos sesiones.
3. El programa `gh` de GitHub: no viene instalado (tampoco en esta PC) y sería un paso más para quien recibe Iridium.

**Decisión:**
- **Inicializar repositorio**, en el lugar del aviso «Este proyecto no usa git»: crea el repositorio con la rama `main` y un primer commit («Primer commit») con todo lo que hay. Antes agrega al `.gitignore` `node_modules/` (si existe y no está ignorada) y los archivos que suelen tener claves (`.env` y parecidos, menos los de ejemplo; `.pem`, `.key`, `.pfx`, `.p12`, llaves SSH), y avisa cuáles quedaron afuera.
- **Publicar en GitHub**, debajo de «Solo en esta PC» (solo con commits): un cuadro con la cuenta, el nombre (el de la carpeta, sin espacios ni acentos) y **Privado** (de entrada) o **Público**. Crea el repositorio en GitHub, lo pone como `origin` y sube la rama.
- Nada más cambia el repositorio desde Iridium: los commits, ramas y `push` siguen siendo de la IA.

**Motivo:** el usuario hace dos clics en lugar de explicar el pedido; la sesión es la que git ya usa.

**Consecuencias:**
- La clave de GitHub solo pasa por el proceso principal, en memoria: no se guarda, no se registra ni llega a la ventana. Si GitHub la rechaza, se le pide a git que la olvide, y la próxima vez se vuelve a iniciar.
- Sin Git para Windows (o con otro git sin el Administrador de credenciales), Publicar avisa que hace falta.
- Si GitHub crea el repositorio pero falla la subida, el aviso da la dirección y sugiere pedírselo a Claude.
- Para las pruebas, `IRIDIUM_GITHUB=falso`: la cuenta «prueba» y repositorios en una carpeta temporal.

## D-082 — El repo de Iridium no nombra los otros proyectos del usuario
- **Fecha:** 2026-11-04
- **Ámbito:** general
- **Hito o paso:** 10 (Q-119)
- **Estado:** vigente

**Contexto:** el usuario notó que el repo nombra sus otros proyectos (un proyecto de catálogo, otro de juego, el gestor anterior, la carpeta de skills…) en las pruebas, el código, las herramientas y los documentos. «Una cosa es la app en uso y otra el proyecto de Iridium»: los proyectos que Iridium muestra son datos de quien lo usa, no parte del producto. Además confunden a la IA que trabaja en Iridium (no sabe si un nombre es una muestra o un proyecto real) y se filtran a quien recibe Iridium (D-080).

**Opciones (Q-119):** A) limpieza total (elegida); B) solo código y pruebas, los documentos como historial; C) solo lo que ve quien recibe Iridium.

**Decisión:** ningún archivo del repo nombra un proyecto del usuario ni su carpeta de proyectos.
1. **Pruebas y muestras:** proyectos con nombres neutros (Alfa, Beta, Gamma, Delta…); las muestras copiadas de archivos reales (`tests/muestras/`) se reemplazan por textos inventados con el mismo formato.
2. **Código y herramientas:** comentarios con ejemplos neutros; las herramientas que corren sobre una copia de los proyectos (`recorrido.ts`, `medir.ts`) eligen los proyectos de la copia sin nombrarlos.
3. **Dependencias reales:** la carpeta de proyectos por defecto (hoy la ruta de esta PC) y las carpetas de Ideas y de Skills dejan de estar escritas en el código; dónde van se decide en Q-120.
4. **Documentos:** donde se nombra otro proyecto se habla de «otra app» o se dice lo que importa para Iridium; lo que fue de otro proyecto (un pedido, una prueba en él) queda resumido en una línea o se mueve a ese proyecto. Es la única excepción a «las decisiones no se borran»: se cambian los nombres y se acorta el contexto ajeno, no lo que se decidió.
5. **Lo que sí se nombra:** las skills que Iridium usa (la guía de hitos, la de la ficha del proyecto) son parte del método del producto, no proyectos.

**Motivo:** el producto se entiende sin saber qué proyectos tiene su autor; la IA no mezcla muestras con datos reales; compartir Iridium no comparte la lista de proyectos.

**Consecuencias:**
- Se hace por etapas: pruebas y código, después las dependencias (con Q-120), después `docs/`.
- `CLAUDE.md` suma la regla, y las pruebas nuevas usan nombres neutros.
- El historial de git sigue teniendo los nombres viejos; qué hacer con él, en Q-121.

## D-083 — Ideas y Skills viven en una carpeta «Iridium» aparte de los proyectos
- **Fecha:** 2026-11-04
- **Ámbito:** general (ajusta D-060, D-068 e IN-3)
- **Hito o paso:** 10 (Q-120)
- **Estado:** reemplazada en parte por D-087: la carpeta pasa a ser `.iridium`, dentro de la carpeta de proyectos; la mudanza y lo demás siguen

**Contexto:** las carpetas del chat general (`Ideas`) y de la sección Skills estaban dentro de la carpeta de proyectos, con nombres fijos, y la grilla las escondía por nombre. El usuario pidió que no sean carpetas de proyecto: no se usan igual ni para lo mismo, y quien recibe Iridium no las tiene. Además, la carpeta de proyectos por defecto era la ruta de esta PC (D-082).

**Opciones (Q-120):** A) una carpeta «Iridium» aparte con `Ideas` y `Skills`, que se cambia en Ajustes, y la mudanza de las del usuario una vez, con confirmación (elegida); B) dentro de los datos de Iridium (`AppData`); C) cada carpeta por separado en Ajustes.

**Decisión:**
1. **La carpeta Iridium** (`carpetaIridium` en `config.json`): de entrada `Documentos\Iridium`. Adentro, `Ideas` (el chat general y `ideas.md`) y `Skills` (el chat de Skills y las skills propias en `skills\`).
2. **Al abrir**, si falta alguna de las dos, Iridium la crea con su `CLAUDE.md` y lo mínimo (`ideas.md`, `skills\`). No la crea si hay una para mudar.
3. **La mudanza:** si en la carpeta de proyectos están las de antes (`Ideas`, `Skills`), el inicio avisa y ofrece **Mover**, con confirmación. Mover las lleva a la carpeta Iridium con su git, rehace los enlaces de `.claude\skills` que apuntaban a las skills propias, lleva las conversaciones de Claude Code de esas carpetas y cambia su ruta en lo que Iridium recuerda (sesiones, borradores, ajustes). Si algo falla, avisa y deja todo donde estaba.
4. **Ajustes › General** muestra la carpeta Iridium y permite cambiarla: Cambiar mueve las dos carpetas a la elegida con la misma mudanza.
5. **La grilla** muestra solo las carpetas de la carpeta de proyectos; Ideas y Skills llegan aparte en la lista y se abren con **Abrir como proyecto**, como hasta ahora.
6. **La carpeta de proyectos por defecto** pasa a ser `Documentos\Proyectos`; ya no se lee de la configuración de otra app. Si no existe, el inicio ofrece elegirla, como antes.

**Motivo:** lo que es de Iridium queda junto y aparte de los proyectos; quien recibe Iridium tiene las dos carpetas desde el primer día; el código no conoce rutas ni nombres del usuario.

**Consecuencias:**
- Las pruebas ponen la carpeta Iridium en su carpeta temporal (sin `carpetaIridium`, con `IRIDIUM_DATOS` va dentro de esa carpeta: nunca en Documentos).
- La carpeta de skills del usuario deja de estar en la carpeta de proyectos: lo que la nombra fuera de Iridium (sus instrucciones globales, sus scripts) se pone al día en una sesión de esa carpeta.

## D-084 — Al terminar la limpieza, el repo empieza de nuevo con un solo commit
- **Fecha:** 2026-11-04
- **Ámbito:** general
- **Hito o paso:** 10 (Q-121)
- **Estado:** vigente (ajusta D-078 hasta que haya versiones nuevas)

**Contexto:** después de D-082 los archivos quedan limpios, pero los commits viejos siguen nombrando los otros proyectos.

**Opciones (Q-121):** A) dejar el historial; B) reescribirlo; C) repo nuevo con un solo commit (elegida).

**Decisión:** cuando terminen las tres etapas de D-082 y D-083, el repo arranca de nuevo: un commit «Iridium» con todo lo de ese momento, en `main` y en `dev`, subido a `LlanosLautaro/Iridium` reemplazando lo que había (no se puede borrar el repo de GitHub con la sesión de git, que no tiene ese permiso). Antes se guarda un respaldo del historial viejo en un solo archivo (`git bundle`) fuera del repo, en la carpeta Iridium; se borra cuando el usuario quiera.

**Motivo:** el usuario prefiere un repo sin rastros de sus otros proyectos.

**Consecuencias:**
- Volver atrás (`pnpm volver`, D-078) no tiene a qué volver hasta la próxima versión armada.
- Las referencias a commits viejos en `docs/` dejan de servir: la etapa 3 de D-082 las saca.
- Hecho el 2026-11-04: commit «Iridium» (`1a2386a`) en `dev` y `main`, subido forzado. El respaldo quedó en `Respaldo de Iridium\historial-iridium-hasta-2026-11-04.bundle`, junto a la carpeta de proyectos ( no en la carpeta Iridium: todavía no está elegida, Q-125), con las capturas que salieron del repo. GitHub puede seguir guardando un tiempo los commits viejos por su número, aunque ya no los muestra.

## D-085 — Las copias compartidas se actualizan solas desde las versiones publicadas en GitHub
- **Fecha:** 2026-11-04
- **Ámbito:** general (frente Compartir; precisa D-070 punto 3 y D-074)
- **Hito o paso:** 10, a pedido del usuario («compartir Iridium lo antes posible y asegurarnos de poder hacerle llegar actualizaciones bien a la otra persona»)
- **Estado:** vigente en el punto 1 (publicar) y el 4; los puntos 2 y 3, reemplazados por D-171 (la copia instalada con electron-updater). Q-123: A, el repo privado con la otra persona como colaboradora; desde D-132 el repo es público y la invitación no hace falta

**Contexto:** la copia que el usuario le pasó a otra persona (D-074) no se actualizaba: cada versión era otra carpeta para reemplazar a mano. D-070 ya había dejado pensado que, al repartir, las copias de otros se actualicen desde GitHub y la del usuario siga armándose en su PC.

**Decisión:** lo que eligió la IA para cumplir el pedido, reusando lo que ya funciona en la copia del usuario (CO-I2):
1. **Publicar** (`pnpm publicar`, `tools/publicar.ts`): sube la app de uso diario (lo que marca `main`) como versión de GitHub, un `.zip` con la carpeta `win-unpacked` y, adentro, `resources/actualizaciones.json` con el repositorio y el commit. La etiqueta es `iridium-AAAA-MM-DD-HHMM-<commit>`. Con `--desde`, publica una versión armada en otra carpeta sin tocar la app del usuario. Lo decide el usuario: no se publica solo.
2. **La copia compartida** es la que trae ese archivo. Al abrir (a los 20 s) y cada seis horas mira la última versión publicada; si es otra, la baja a `release/nueva` con su `lista.json`, y desde ahí es lo de siempre: abajo dice «Versión nueva lista · entra al cerrar», y entra al cerrar Iridium o con **Reiniciar ahora**. No ofrece Armar (no tiene el código).
3. **Acceso:** primero pregunta sin clave (sirve si el repositorio es público); si GitHub no lo deja ver, usa la sesión de GitHub que ya tiene git, sin abrir ninguna ventana. Sin acceso o sin internet, lo anota en el registro y vuelve a probar en la próxima vuelta.
4. **La copia del usuario** no trae el archivo: se sigue armando en su PC (D-070, D-071).

**Motivo:** la otra persona no hace nada para actualizarse, y el cambio de carpeta al cerrar ya está probado en el uso diario (CO-I2, Defecto 3).

**Consecuencias:**
- La primera vez, la otra persona necesita una copia que ya traiga `actualizaciones.json`: el `.zip` de la primera versión publicada, descomprimido de modo que quede `…\Iridium\win-unpacked\Iridium.exe`.
- Con el repositorio privado, la otra persona necesita acceso (colaboradora) y la sesión de GitHub en su git. **Q-123: A** (2026-11-04): repo privado y colaboradora. Para eso, la copia compartida avisa abajo cuando no ve las versiones: sin sesión, «Para recibir versiones nuevas, iniciá sesión en GitHub» con **Iniciar sesión** (la ventana de git, como Publicar en GitHub, D-081); con una cuenta sin invitación, «Sin acceso a las versiones nuevas» con **Probar de nuevo**. Al iniciar sesión vuelve a mirar enseguida. Con otra API (las pruebas) nunca usa la clave de git: solo `IRIDIUM_GITHUB_CLAVE`.
- Pruebas: `tests/d085-versiones-github.test.ts`, con un GitHub falso en la PC (misma versión, otra, una privada con y sin clave, sin internet). Las pruebas con la app usan `IRIDIUM_ACTUALIZACIONES` e `IRIDIUM_GITHUB_API`.

## D-086 — Una skill «iridium» viaja con Iridium y se carga solo en sus conversaciones, con la guía de hitos si falta
- **Fecha:** 2026-11-04
- **Ámbito:** general (motor; reemplaza parte de la configuración inicial de D-080)
- **Hito o paso:** 10 (Q-124)
- **Estado:** vigente; la parte de la guía de hitos (cargarla si la PC no la tiene) la reemplaza D-092: desde OR-I1 (2026-11-06) Iridium carga solo el framework

**Contexto:** el Claude que trabaja desde Iridium no siempre escribía los formatos que Iridium lee (Q-115: pruebas con casillas y además «A) Todo bien»), y el de la persona que recibe Iridium dependía de una configuración inicial a mano (D-080). El usuario preguntó si una skill de Iridium interferiría con el Claude de afuera, porque las skills se instalan en la carpeta de Claude.

**Opciones (Q-124):** A) una skill «iridium» que viaja con Iridium y se carga solo dentro de Iridium (elegida); B) varias skills chicas; C) como antes, skills globales y configuración inicial.

**Decisión:**
1. **Complementos de la sesión:** el SDK carga «plugins» por sesión. Iridium pasa los suyos en cada conversación; el Claude de VS Code o de la terminal no los ve.
2. **`iridium`** (`recursos/plugins/iridium`): la skill `iridium:iridium` con cómo trabajar desde Iridium (los tres chats) y los formatos que lee: `estado.md`, las `Q-n` (las pruebas y tareas, **solo con casillas**), las respuestas, `scripts.md`, códigos y frentes, los comentarios de la Revisión y la ficha `.proyecto.json`.
3. **`guia`**: la guía de hitos (`hitos-desarrollo-app`), copiada al armar de la carpeta de skills de quien arma (`tools/armar-plugins.mjs`). Se carga solo si la PC no la tiene instalada: así no aparece dos veces para el usuario y llega sola a quien recibe Iridium.
4. **La de la ficha (`gestor-proyectos`) no viaja tal cual:** está escrita para la PC del usuario (sus rutas y sus proyectos). Lo que Iridium necesita de la ficha va en la skill `iridium`.

**Motivo:** el formato lo pone Iridium, que es quien lo lee; el Claude de afuera queda como estaba; quien recibe Iridium no instala nada para que su Claude trabaje bien.

**Consecuencias:**
- Si la guía cambia, entra en la próxima versión armada (y publicada). La skill `iridium` se cambia junto con lo que Iridium lee (`src/main/core/visor/`, pendientes, scripts): reemplaza al pendiente de D-080 sobre la guía de la carpeta para compartir.
- La configuración inicial de la carpeta para compartir se achica: ya no hace falta instalar la guía.
- Probado: `tests/d086-complementos.test.ts` y `tools/probar-complementos.ts` con el Claude Code real, sin mandar mensajes: suma `iridium:iridium` e `iridium-guia:hitos-desarrollo-app`.

## D-087 — Ideas y Skills viven en `.iridium`, dentro de la carpeta de proyectos, como un vault
- **Fecha:** 2026-11-04
- **Ámbito:** general (reemplaza el lugar de D-083)
- **Hito o paso:** 10 (Q-125)
- **Estado:** vigente

**Contexto:** con Q-115 el usuario propuso que la carpeta que se elige para Iridium funcione como un vault de Obsidian: adentro, una carpeta `.iridium` con lo de Iridium (las skills y los datos internos, como las ideas) y la opción de respaldarla en GitHub. D-083 había puesto Ideas y Skills en una carpeta aparte, que se elegía en Ajustes.

**Opciones (Q-125):** A) `.iridium` dentro de la carpeta de proyectos; los proyectos no se mueven; respaldo opcional (elegida); B) una carpeta con `.iridium` y al lado `projects`, moviendo todos los proyectos; C) dejar D-083 y sumar solo el respaldo.

**Decisión:**
1. **La carpeta de Iridium es `<carpeta de proyectos>\.iridium`**, con `Ideas` y `Skills` adentro. No se elige aparte: va con la carpeta de proyectos. La grilla no la muestra (empieza con punto).
2. **Ajustes › Proyectos** muestra dónde está, sin **Cambiar…**: para moverla se cambia la carpeta de proyectos.
3. **Mover** trae Ideas y Skills desde donde estén: sueltas en la carpeta de proyectos (`Ideas`, la carpeta de skills de antes), en la carpeta Iridium aparte de D-083 (la elegida o la de Documentos), o en el `.iridium` de la carpeta de proyectos anterior. Al cambiar la carpeta de proyectos, el `.iridium` de la anterior queda anotado (`carpetaIridium` en `config.json`) para que Mover lo traiga. La mudanza es la de D-083: con su git, los enlaces de las skills y las conversaciones.
4. Si la carpeta de proyectos no existe, `.iridium` no se crea (crearla de rebote escondía que faltaba; lo encontró la prueba de CO-4).

**Motivo:** todo lo de Iridium queda junto a lo que maneja, como en Obsidian, sin mover ningún proyecto; elegir una sola carpeta alcanza.

**Consecuencias:**
- Los datos internos (`%APPDATA%\Centro de Desarrollo`: ajustes, sesiones, borradores) siguen donde estaban: `config.json` dice cuál es la carpeta de proyectos, así que no puede vivir adentro de ella. Llevar a `.iridium` lo que no depende de la PC queda para después.
- **Respaldo en GitHub:** hoy ya se puede con lo que hay: Ideas y Skills son repos git; **Abrir como proyecto** › Git › **Publicar en GitHub** (D-081) sube cada una como repo privado. Un botón único en Ajustes queda en el Backlog.
- Q-122 (probar Mover) se reescribe para `.iridium`. La carpeta para compartir copia `Ideas` adentro de la carpeta de proyectos y Mover la lleva a `.iridium`.
- Pruebas: `tests/d083-carpeta-iridium.test.ts` (traer de una carpeta anterior) y `tests/e2e/d083-carpeta-iridium.spec.ts` (Mover a `.iridium`; cambiar la carpeta de proyectos y traerla).

## D-088 — Un comentario de la Revisión se cierra solo cuando está hecho; lo que queda para después es «anotado»
- **Fecha:** 2026-11-05
- **Ámbito:** módulo Revisión (`modulos/revision/diseno-tecnico.md` › Datos)
- **Hito o paso:** 10 (R-9)
- **Estado:** vigente

**Contexto:** R-9: la IA cerraba los comentarios que solo dejaba anotados en el Backlog (R-7, R-8, con «cerrado por la IA: anotado en…»), porque la skill `iridium` decía «si no lo resolvés ahora, igual lo cerrás». Para el usuario, cerrado tiene que querer decir arreglado.

**Decisión:** un tercer estado, `anotado`. La IA cierra un comentario solo cuando lo hizo; si lo deja para un plan, escribe **Estado** `anotado` y en la Historia «anotado por la IA: <dónde y por qué>». Iridium lo muestra en un grupo aparte (Abiertos · Anotados · Cerrados), con el chip gris «anotado» y dónde quedó; no lo cuenta entre los abiertos (no se le pide a la IA en cada sesión); se puede **Enviar ahora** para que se haga. Cuando se hace, la IA lo cierra.

**Motivo:** el usuario distingue de un vistazo lo arreglado de lo prometido, sin que los anotados vuelvan a cada sesión como si fueran nuevos.

**Consecuencias:**
- La skill `iridium`, la instrucción de las sesiones y el mensaje de Enviar ahora dicen la regla. R-7 y R-8 pasan a `anotado`.
- Pruebas: `tests/revision-core.test.ts` (leer `anotado`) y `tests/e2e/r2-revision.spec.ts` (el grupo Anotados).

## D-089 — El menú del clic derecho en la tarjeta, Nuevo proyecto, y las ideas y las skills de cada proyecto
- **Fecha:** 2026-11-05
- **Ámbito:** general (Proyectos y la vista del proyecto; C-9, C-10, C-12)
- **Hito o paso:** 10 (R-7 y R-8, anotados en D-088; el usuario pidió hacerlos)
- **Estado:** vigente; el punto 3 (Nuevo proyecto), reemplazado por D-101

**Contexto:** R-7 pedía el clic derecho de la tarjeta con las opciones que tenía el Gestor y un botón para crear proyectos; R-8, un ícono con las ideas del proyecto y otro con sus skills, este solo si existen. Hasta ahora Iridium solo leía las fichas (`05-arquitectura.md` › Modelo de datos: «el Centro solo lee en el MVP»).

**Decisión:**
1. **Clic derecho** (o la tecla de menú, o Mayús+F10) en una tarjeta: **Abrir**, **Abrir en VS Code**, **Abrir la carpeta**; el **Estado** (todos menos En rescate, que necesita decir qué proyecto lo reemplaza: eso se le pide a la IA), **Archivar** / **Desarchivar** (con **Deshacer** en el aviso) y **Cambiar ícono…** (una imagen de la carpeta del proyecto). Elegir un estado en un proyecto sin ficha la crea; archivar y el ícono esperan a que tenga una. Con la ficha dañada, solo abrir.
2. **Iridium escribe la ficha** solo en esos tres campos, con el código del Gestor (D-026): de forma atómica y conservando lo que no conoce. Descripción, etiquetas y reemplazo siguen siendo de la IA.
3. **Nuevo proyecto**, arriba de la grilla (y en la carpeta vacía): el nombre y, si se quiere, la idea. Iridium crea la carpeta, la abre y le manda a la IA el primer mensaje: que lo arranque con la guía (hito 0) y haga la ficha y el ícono. No hay formulario de la ficha: lo hace la IA, como en el resto.
4. **VS Code** se abre lanzando `Code.exe` directo (se busca al lado del `code` del PATH y en las dos instalaciones de siempre), sin consola.
5. **En la barra del proyecto**, **Ideas del proyecto** (siempre) muestra las secciones de la guía donde se anotan las ideas: `07-construccion.md` › Ideas nuevas y `00-idea.md` › Ideas para después, como en Docs y con un botón a su documento. **Skills del proyecto** aparece solo si el proyecto tiene alguna en `.claude/skills/` (Claude Code las carga solo ahí; es lo de «elegir por proyecto» que D-064 dejó para después, solo para verlas): nombre, descripción y **Ver** en Archivos.

**Motivo:** lo del Gestor que más se usa, sin salir de Iridium; las ideas, a un clic en vez de buscarlas en Docs; las skills del proyecto, a la vista solo donde las hay.

**Consecuencias:**
- `05-arquitectura.md` › Modelo de datos y Seguridad: Iridium escribe estado, archivado e ícono de `.proyecto.json` y crea la carpeta de un proyecto nuevo.
- La skill `iridium` dice que el usuario puede cambiar esos campos desde Iridium y qué muestran las dos secciones nuevas.
- Sigue pendiente de C-8 y C-9: buscar entre proyectos, agruparlos y filtrarlos (`10-operacion.md` › Backlog).
- Pruebas: `tests/r7-r8-proyectos.test.ts`, `tests/gestor/core-edicion.test.ts`, `tests/gestor/app-edicion.test.ts` y `tests/e2e/r7-r8-proyectos.spec.ts` (capturas `tools/salida/r7-*.png` y `r8-*.png`). `IRIDIUM_VSCODE=falso` hace que las pruebas no abran VS Code ni el explorador.

## D-090 — Eliminar un proyecto desde el menú de la tarjeta, con confirmación y a la papelera
- **Fecha:** 2026-11-05
- **Ámbito:** general (Proyectos; C-12)
- **Hito o paso:** 10 (R-10)
- **Estado:** vigente

**Contexto:** R-10: el menú del clic derecho (D-089) tenía que poder eliminar el proyecto, con confirmación. El caso de uso Eliminar del Gestor (D-006 de esa app, copiado con D-026) ya estaba en el código y probado, sin usar.

**Decisión:**
1. **Eliminar…** va al final del menú de la tarjeta, en rojo, también con la ficha dañada o sin ficha.
2. Antes de tocar nada, Iridium mira la carpeta y muestra la confirmación: cuántos archivos van a la **papelera de Windows** (y si va el historial de Git) y qué carpetas regenerables (`node_modules`, `out`, `.venv`… con su marcador al lado) se borran definitivamente, con su tamaño. El foco empieza en **Cancelar**: Enter o Esc no borran.
3. Con **Eliminar**, se ejecuta el plan que armó el proceso principal (la ventana no dice qué borrar). Si la IA de ese proyecto está trabajando, no se elimina. Un aviso dice «está en la papelera de Windows».

**Motivo:** lo que se pide sin salir de Iridium, sin perder nada por un clic de más: todo lo que no se regenera se puede recuperar de la papelera.

**Consecuencias:**
- `05-arquitectura.md` › Seguridad: Iridium manda un proyecto a la papelera cuando el usuario lo confirma.
- `IRIDIUM_PAPELERA` (una carpeta): en las pruebas, lo que iría a la papelera se mueve ahí.
- Pruebas: `tests/e2e/r7-r8-proyectos.spec.ts` (Eliminar, captura `tools/salida/r10-eliminar.png`) y las del caso de uso en `tests/gestor/`.

## D-091 — Un frente «Orden» con prioridad máxima: auditoría, un solo modelo y la UX rehecha; las funciones nuevas esperan
- **Fecha:** 2026-11-05
- **Ámbito:** general
- **Hito o paso:** 10, a pedido del usuario; responde también Q-131 (en el chat)
- **Estado:** vigente (el punto 3 lo cambia D-102: Diseño pasa adelante)

**Contexto:** el usuario notó una caída de la UX a medida que avanzó la app, `Q-n` que a veces llegan mal escritas, ideas que no se pueden citar (Q-131) y frentes mal mostrados (Q-126 es de Compartir y aparece en el núcleo). La causa común: todo creció a parches, una decisión por pedido, sin que nadie mire el conjunto (`modulos/orden/propuesta.md`).

**Decisión:**
1. Un frente nuevo, **Orden** (`modulos/orden/`), activo y primero. Va en este orden: auditoría (la UX de la app real y la forma de trabajo), un solo modelo (todo lo que se sigue tiene código, frente y estado; los frentes terminados siguen «en operación»), un solo marco (D-092), la UX sobre ese modelo (`04-ux.md` reescrito sin capas) y construir.
2. **Se frenan las funciones nuevas** mientras dure: los `R-n` y los ajustes nuevos se anotan y se resuelven por tandas en una ronda de UX. Siguen las pruebas pedidas (Q-118, Q-130) y la invitación (Q-126).
3. **Diseño no se adelanta:** es una herramienta para diseñar otros proyectos, no arregla la UX de Iridium. Diseño y Capacidades quedan detrás de Orden (cambia el orden de D-079).
4. **Q-131 queda adentro** con su opción B ampliada: las ideas con un formato y un lugar por proyecto, estado, código propio, anotables sin la IA y todas juntas.
5. Pedido del usuario que ya entra: **Pendientes agrupados por frente**, con filtros arriba («Todos · Núcleo · Compartir…» con su cuenta) en vez de una pestaña por frente que escondería lo que frena en otro. Primero hace falta el dato: que cada `Q-n` sepa su frente.

**Motivo:** seguir sumando funciones sobre un modelo y una UX desordenados agranda el problema; ordenar primero hace que lo que venga después (Diseño, Capacidades) caiga en un lugar claro.

**Consecuencias:**
- `02-definicion.md` › Módulos previstos y `10-operacion.md` › Backlog: Orden primero.
- La guía suma una ronda de UX periódica en operación (va con D-092).

## D-092 — La guía de hitos y la skill de Iridium se funden en un solo marco, el de Iridium, con un control de formato
- **Fecha:** 2026-11-05
- **Ámbito:** general
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente

**Contexto:** hay dos reglamentos: la guía `hitos-desarrollo-app` (cómo se desarrolla un proyecto) y la skill `iridium` (cómo lo lee Iridium, D-086); se pisan en los formatos y la skill dice «si no coinciden, manda esta». Las reglas de la ficha están además en `gestor-proyectos`. El usuario: la guía queda reemplazada por el marco de Iridium y esas skills se eliminan.

**Decisión:**
1. **Un solo marco**, el de Iridium: el método por hitos, los formatos que Iridium lee y la ficha. Su fuente está en el repo de Iridium (`recursos/plugins/`), viaja con cada versión y la copia compartida lo recibe sola.
2. **Liviano:** lo que se usa en cada sesión, en la skill; el detalle de cada hito, en referencias que se leen cuando hacen falta, para no cargar todo en cada conversación.
3. **Un control:** Iridium ya lee las `Q-n` y el resto de los formatos; marca lo que no los cumple y, al cerrar la sesión, se lo devuelve a la IA para que lo corrija. Cada error nuevo corrige la regla del marco y lo que revisa el control, nunca un parche suelto.
4. **Las skills viejas** (`hitos-desarrollo-app`, `gestor-proyectos`) se eliminan cuando el marco funcione, en el chat de Skills; las instrucciones globales y los `CLAUDE.md` de los proyectos pasan a citar el marco.

**Motivo:** una sola fuente de verdad: nada que se contradiga ni que mantener dos veces, y el formato se corrige en un solo lugar.

**Consecuencias:**
- Reemplaza la parte de D-086 que carga la guía de hitos aparte, cuando el marco esté hecho.
- Los pendientes de «poner al día la guía y `gestor-proyectos`» (D-062, D-063, D-068, Defectos 13 y 14, Q-115) pasan al marco.
- Fuera de Iridium no hay marco (D-093, Q-132).


## D-093 — El marco de Iridium vive solo dentro de Iridium; afuera no hay marco
- **Fecha:** 2026-11-05
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden (Q-132)
- **Estado:** vigente

**Contexto:** D-092 funde la guía de hitos y la skill de Iridium en un solo marco, que hoy Iridium carga solo en sus conversaciones. Al eliminar la guía, una sesión en VS Code o en la terminal se queda sin método. Opciones: A) Iridium además instala el marco como skill en la carpeta de Claude del usuario · B) todo se trabaja desde Iridium.

**Decisión:** B. El marco se carga solo en las conversaciones de Iridium; no se instala en `%USERPROFILE%\.claude` ni se mantiene una versión para afuera.

**Motivo:** el usuario: Iridium tiene que reemplazar a las otras apps; VS Code ya no tiene sentido para él y Claude Code a secas le queda chico para un flujo de trabajo propio como este.

**Consecuencias:**
- El marco puede dar por hecho lo que Iridium ofrece (Pendientes, el control de formato, Scripts): no necesita explicar cómo se trabaja sin la app.
- Las instrucciones globales y los `CLAUDE.md` de los proyectos dejan de describir el método: dicen que el proyecto se trabaja desde Iridium (paso 2 de Orden).
- Una sesión abierta fuera de Iridium no tiene método; no es un caso que se cuide. «Abrir en VS Code» (D-089) sigue para mirar archivos.


## D-094 — Las ideas y los pendientes de la IA van en una sola lista, «Trabajo»
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 2 (Q-133)
- **Estado:** vigente

**Contexto:** las ideas viven en hasta ocho lugares por proyecto y los pendientes de la IA en cinco, repetidos y sin estado (A-18, A-19). Opciones: A) una sola lista con estados · B) dos listas, ideas y pendientes.

**Decisión:** A. Cada proyecto tiene `docs/trabajo.md`, con un ítem `T-n` por idea o pendiente y un estado del vocabulario único (`nueva · pendiente · en curso · en pausa · hecho · descartado`). Una idea aceptada no se mueve: cambia su estado.

**Motivo:** nada se copia de un lado a otro, lo hecho no queda mezclado con lo que falta y una sola lista se lee, se filtra y se controla con una regla.

**Consecuencias:**
- «Ideas para después» (`00-idea.md`), «Ideas del brainstorming» (`01-exploracion.md`), «Ideas nuevas» y «Pendientes reportados» (`07-construccion.md`), el Pendientes de `estado.md` y el Backlog de `10-operacion.md` dejan de ser listas propias: pasan a `trabajo.md` al pasar al marco.
- «Ideas del proyecto» se vuelve la sección **Trabajo** del proyecto (OR-4).
- Q-131 (B) queda resuelta acá.

## D-095 — Siguen el marco las carpetas con `docs/estado.md`; las demás son carpetas simples hasta que se sumen
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 2 (Q-134)
- **Estado:** vigente

**Contexto:** de las catorce carpetas de la grilla, ocho no siguen la guía: scripts sueltos y carpetas personales (A-23). Las instrucciones globales dicen que todo proyecto la sigue, y no se cumple. Opciones: A) todas pasan al marco · B) solo las que tienen `docs/estado.md` · C) esas, y las demás se suman con un botón.

**Decisión:** C. Una carpeta con `docs/estado.md` es un **proyecto**: sigue el marco y Iridium le muestra todo. Una sin él es una **carpeta simple**: tarjeta, Archivos, Git, Scripts y la conversación, sin Mapa, sin Trabajo y sin preguntas. **Pasar al marco** (desde la tarjeta o la carpeta abierta) la convierte en proyecto cuando el usuario quiera.

**Motivo:** no obliga a documentar un script suelto y deja el camino abierto con un clic.

**Consecuencias:**
- La regla «todo proyecto se desarrolla con la guía» de las instrucciones globales se cambia por esta, en el chat de Skills (D-092.4).
- El control no corre sobre las carpetas simples.
- La grilla las muestra igual que a los proyectos, con «carpeta» en lugar del hito.

## D-096 — La ronda de UX se hace al terminar cada frente y cada cinco comentarios de la Revisión juntados
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 2 (Q-135)
- **Estado:** vigente

**Contexto:** D-091 pide una ronda de UX periódica en operación para que la interfaz no vuelva a crecer a parches. Opciones: A) cada dos semanas · B) al terminar cada frente y cada cinco comentarios de la Revisión juntados · C) solo cuando la pida el usuario.

**Decisión:** B. La ronda toca cuando un frente pasa a `hecho` o cuando se juntan cinco `R-n` anotados para la ronda (D-091). Revisa toda la interfaz con capturas (`tools/auditoria-ux.ts`) contra `04-ux.md` y deja sus hallazgos en `trabajo.md`.

**Motivo:** se hace cuando algo cambió de verdad, no por calendario, y no depende de que el usuario se acuerde.

**Consecuencias:**
- El marco lo dice en su referencia de operación (OR-9) y el control lo avisa: «toca la ronda de UX».
- La ronda gasta una sesión; no se hace en medio de una iteración.

## D-097 — Lo que espera del usuario se llama «Bandeja de entrada»
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 4 (Q-137)
- **Estado:** vigente

**Contexto:** con D-094, «pendiente» es un estado del trabajo de la IA, y la sección Pendientes muestra lo que espera del usuario: la misma palabra para dos cosas. Se propuso «Te espera»; el usuario la encontró demasiado informal y dijo que «Bandeja de entrada» o «Pendientes» le van bien.

**Decisión:** «Bandeja de entrada». La sección (general y de cada proyecto) se llama así; la cuenta se dice «3 en la bandeja»; el bloque del Mapa, «En tu bandeja». El estado `pendiente` del trabajo no cambia.

**Motivo:** de las dos que propuso el usuario, es la que no choca con el vocabulario de estados ya decidido (D-094): con «Pendientes» habría que cambiar `pendiente` por «por hacer» en todos los estados. Si prefiere «Pendientes», se cambia antes de construir.

**Consecuencias:**
- `modulos/orden/ux.md` › Parte 1 y Parte 2 (PO-4) usan «Bandeja de entrada»; `04-ux.md` y el glosario lo toman al reescribirse.

## D-098 — La conversación queda siempre a la vista, más angosta
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 4 (Q-136)
- **Estado:** vigente

**Contexto:** la conversación ocupa un tercio del ancho aunque esté vacía (A-6). Opciones: A) una franja que se abre al tocarla · B) se esconde y la abre un botón · C) como hoy, más angosta.

**Decisión:** C. La conversación sigue a la derecha, siempre a la vista, con 360 px en vez de 440 (300 px en ventanas de menos de 1100 px). Su borde se arrastra entre 300 px y la mitad de la ventana, y la app recuerda el ancho de la vista general, de Skills y de cada proyecto. Vacía, dice en una línea qué hace Seguí (A-7).

**Motivo:** el usuario la quiere a mano, sin un paso más para abrirla; achicarla devuelve el espacio a la sección.

**Consecuencias:**
- `modulos/orden/ux.md` › PO-9.

## D-099 — El marco se llama «framework»
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 4 (Q-139)
- **Estado:** vigente

**Contexto:** D-092 llamó «marco» a las reglas para trabajar un proyecto desde Iridium (el método, los formatos y la ficha). Al aprobar las pantallas (Q-139, A), el usuario preguntó si «marco» era «framework» y dijo que prefiere «framework». Además, «marco» ya nombraba el esqueleto de la app (W-1, «Marco de la app»).

**Decisión:** se llama **framework**, en la app y en los documentos: Skills › **Framework**, **Pasar al framework**, «framework viejo», «avisos del framework», y en `docs/README.md` la línea `**Framework:** AAAA-MM-DD`. El esqueleto de la app (W-1) pasa a llamarse «esqueleto». El control conserva su nombre.

**Motivo:** es la palabra que el usuario usa y reconoce, y saca la doble lectura de «marco».

**Consecuencias:**
- `modulos/orden/definicion.md`, `modulos/orden/ux.md`, `04-ux.md` y el glosario de `02-definicion.md` dicen «framework». D-092 a D-096 y los documentos anteriores quedan como se escribieron: donde dicen «marco», es el framework.

## D-100 — El ámbar es solo para lo que frena y el botón principal es claro
- **Fecha:** 2026-11-06
- **Ámbito:** general
- **Hito o paso:** 10, frente Orden, paso 6 (Q-140)
- **Estado:** reemplazada en parte por D-197 (el color ya no es solo para avisar)

**Contexto:** hasta ahora el ámbar marcaba todo lo que espera al usuario y el botón que lo responde iba en ámbar lleno (`DESIGN.md` › The Ámbar Llama Rule). Con la Bandeja de entrada (D-097) casi todo espera algo del usuario, y el ámbar en todas partes dejó de distinguir lo urgente (`modulos/orden/auditoria.md` › A-2). La hoja de piezas (`ui/vista-orden.html`) propuso dejar el ámbar solo para lo que frena y dos opciones para el botón principal: claro, sin color, o del color de lo activo.

**Decisión:** el usuario eligió la A en Q-140. El ámbar es solo para lo que frena (el chip «Frena», la cuenta con «!» cuando algo frena, la pregunta que frena con el borde entero en ámbar al 55 % y el fondo de pedido, y el medidor cerca del límite). Las cuentas y lo que espera sin frenar van en gris. El botón principal (**Enviar**, **Responder**) es claro: fondo del texto principal y tinta sobre color, en los dos temas. Las demás piezas de la hoja van como están.

**Motivo:** el color sigue siendo solo para avisar, y el aviso vuelve a significar algo. Un botón verde o azul rompía «el verde marca, no pide».

**Consecuencias:**
- `DESIGN.md` (y `.impeccable/design.json`): The Ámbar Llama Rule pasa a The Ámbar Frena Rule y The Botón Claro Rule; el botón primario, los contadores, el chip de la cabecera y la tarjeta del pedido, al día.
- El código cambia con las iteraciones del frente: el botón primario y las cuentas en OR-I2 (el esqueleto y la Bandeja). Hasta entonces la app sigue con el ámbar de antes.
- El ⚠ ámbar de Skills (lo que está dos veces o con el enlace roto) no frena: pasa a gris con OR-I4 (Skills › Framework).

## D-101 — Nuevo proyecto arma la plantilla básica, sin la IA
- **Fecha:** 2026-11-07
- **Ámbito:** general (Proyectos, C-10, y el framework)
- **Hito o paso:** 10 (R-14)
- **Estado:** vigente

**Contexto:** con D-089, **Nuevo proyecto** pedía el nombre y, opcional, la idea, y le mandaba a la IA un primer mensaje para que arrancara el proyecto. R-14: crear un proyecto en blanco no debería ponerla a trabajar sobre datos que todavía no tiene; tiene que armar solo una plantilla básica, y lo demás se avanza en la conversación.

**Decisión:** el cuadro pide solo el nombre. Iridium crea la carpeta con la plantilla básica del framework, sacada de sus `plantillas/`: `CLAUDE.md`, `docs/` (`README.md` con la fecha del framework, `estado.md` en el hito 0 con su próximo paso, `trabajo.md`, `decisiones.md`, `perfil-proyecto.md`, `scripts.md`) y la ficha en `idea`, sin descripción ni ícono. Lo abre, y la IA no arranca: el usuario le cuenta la idea cuando quiere, y la IA completa ahí el hito 0, el `CLAUDE.md`, la descripción y el ícono.

**Motivo:** no gasta uso ni inventa nada sin datos; el proyecto queda con el framework desde el principio (la tarjeta muestra el hito 0 y el control no marca nada), y la conversación sigue siendo donde se decide todo.

**Consecuencias:**
- La skill `iridium` › Cómo empezar dice qué deja Iridium y qué completa la IA; la de Ideas, que el proyecto nuevo se crea con el botón y la idea se cuenta después.
- Si las plantillas no están (una app mal armada), no se crea nada y se avisa.
- Pruebas: `tests/r7-r8-proyectos.test.ts` (la plantilla, el control en cero y la tarjeta) y `tests/e2e/r7-r8-proyectos.spec.ts` (capturas `tools/salida/r7-nuevo*.png`).

## D-102 — Diseño pasa adelante, como un «Claude Design» dentro de Iridium, y la dirección visual cambia a negro
- **Fecha:** 2026-11-07
- **Ámbito:** general (frentes, D-079 y D-091; design system)
- **Hito o paso:** 10, a pedido del usuario (en el chat)
- **Estado:** vigente

**Contexto:** con OR-I1 a OR-I4 hechas, el usuario sigue viendo mal el estilo y el orden visual, y no tiene una vista de conjunto para dirigirlo: cada cambio grande de la interfaz es lento porque hay que recorrer la app pantalla por pantalla. D-091 había dejado Diseño detrás de Orden porque «no arregla la UX de Iridium»; ahora la necesidad es justo esa herramienta para mirar y cambiar la UI de Iridium.

**Decisión:**
1. El frente **Diseño** (T-5) se activa ya, como un «Claude Design» local dentro de Iridium: los tokens en un lugar, las piezas (componentes) a la vista, las **pantallas** de la app en un lienzo, comentarios sobre ellas y el pase a la IA que construye. Se toma como modelo Claude Design y las skills de diseño de Anthropic que hay en la PC (`design-system`, `design-critique`, `design-handoff`, `ux-copy`, `accessibility-review`); `impeccable` queda como apoyo, no como base. Todo local (sin `/design-sync` ni proyectos en claude.ai).
2. Primero lo mínimo para tener la vista de conjunto y que un cambio grande sea fácil; el resto (biblioteca de referencias, rondas de versiones, perillas) después. El alcance exacto se elige en Q-147.
3. **La dirección visual cambia a negro**, como el modo oscuro de X: fondo negro puro, una sola línea gris, dos grises de texto, un solo color para lo activo, menos cajas y menos bordes. La primera muestra es `modulos/diseno/negro.css`; se aprueba en Q-148.
4. Orden termina con la prueba de OR-I4 (Q-146). Sus pasos 8 y 9 (Calidad y lanzamiento) se hacen **después** del rediseño: medir la accesibilidad y las capturas de una interfaz que va a cambiar entera sería trabajo tirado. Lo que quede de UX del frente Orden pasa a Diseño.

**Motivo:** el problema que queda es de forma y de jerarquía, no de modelo; para dirigirlo hace falta ver toda la app de un vistazo y poder cambiarla desde un solo lugar. La muestra del 2026-11-07 (las 30 pantallas con los tokens negros, `tools/salida/auditoria/1440x900-negro/`) mostró que los colores ya cambian desde un solo archivo, pero el ruido sigue: cajas dentro de cajas, muchos bordes y píldoras. Eso es estructura, y se arregla con piezas compartidas y una vista de todas las pantallas.

**Consecuencias:**
- `estado.md` › Módulos: Diseño en curso; Orden sigue en curso hasta Q-146 y después espera el rediseño para su paso 8.
- `02-definicion.md` › Módulos previstos y `10-operacion.md`: el orden nuevo (Diseño antes que Capacidades y que el paso 8 de Orden).
- Cambia D-091 punto 3 («Diseño no se adelanta») y el orden de D-079.
- Cuando se apruebe la dirección, `DESIGN.md`, `docs/06-ui.md` y `docs/ui/tokens.css` se reescriben (probablemente un tema nuevo que reemplaza a los dos de hoy; se decide con Q-148).

## D-103 — El mínimo de Diseño empieza por las piezas compartidas, y el negro va sin acento
- **Fecha:** 2026-11-07
- **Ámbito:** general (design system y frente Diseño)
- **Hito o paso:** 10; frente Diseño, paso 1 (Q-147 y Q-148)
- **Estado:** reemplazada en parte por D-197 (el negro lleva un acento elegible)

**Contexto:** D-102 activó Diseño y dejó dos cosas para decidir: qué entra en el mínimo (Q-147) y si la muestra negra, con el azul de X para lo activo, era la dirección (Q-148).

**Decisión:**
1. **Q-147, A:** primero las piezas compartidas y el negro aplicado, mirando las 30 pantallas juntas en una página (DI-I1); después la sección Diseño con Sistema y Pantallas (DI-I2) y Probar una dirección (DI-I3).
2. **Q-148, C:** negro **sin acento** y lo más oscuro posible. Lo activo, lo elegido y el botón principal van en blanco y grises, no en un color. Con color quedan solo las dos señales que ya existían, apagadas: ámbar para lo que espera del usuario y rojo para un error. La letra es la del sistema (Segoe UI), no Chakra Petch.
3. Los acentos se prueban después, muy sutiles, como otras direcciones sobre el mismo negro (DI-I3 es la herramienta para eso).

**Motivo:** el usuario no tiene un acento definido y quiere ver primero la app callada; las piezas compartidas antes que la sección hacen visible el cambio en la primera iteración y la sección se arma sobre piezas ya ordenadas.

**Consecuencias:**
- `modulos/diseno/negro.css` pasa a la versión sin acento; sus 30 pantallas, en `tools/salida/auditoria/1440x900-negro/`.
- `modulos/diseno/definicion.md`: el alcance, las piezas y DI-I1 a DI-I3.
- Con DI-I1, `docs/ui/tokens.css`, `DESIGN.md` y `06-ui.md` se reescriben en negro. Qué pasa con los temas Iridium y Carbón de Ajustes › Apariencia, en Q-149.

## D-104 — Un solo tema: el negro reemplaza a Iridium y Carbón
- **Fecha:** 2026-11-07
- **Ámbito:** general (design system, `docs/ui/tokens.css`, frentes Diseño y Apariencia y ajustes)
- **Hito o paso:** 10; frente Diseño, paso 4 (Q-149)
- **Estado:** vigente

**Contexto:** con D-103 el negro sin acento pasa a ser el tema de Iridium en DI-I1. Ajustes › Apariencia ofrece hoy dos temas, Iridium (verde) y Carbón (gris con azul) (D-066), y cada tema que se queda obliga a que cada pieza nueva se vea bien y pase el contraste en todos.

**Opciones (Q-149):** A) Solo el negro; los acentos vuelven después como variantes del negro (elegida) · B) El negro por defecto y los otros dos como opción · C) El negro y Carbón.

**Decisión:** con DI-I1 queda **un solo tema, el negro sin acento**. Ajustes › Apariencia deja de ofrecer Iridium y Carbón. Los acentos sutiles vuelven más adelante como **variantes del negro**, probadas con Probar una dirección (DI-I3); si alguna se queda, se ofrece entonces como opción.

**Motivo:** un solo tema que mantener y probar, y es la dirección que el usuario pidió.

**Consecuencias:**
- Reemplaza a D-066 desde DI-I1: `tokens.css` pierde el bloque de Carbón; el tema verde se va con la fuente Chakra Petch (D-103).
- Ajustes › Apariencia: sin el selector de tema (y sin sus miniaturas, `tools/miniaturas-tema.ts`); queda lo demás que ya tenga. Quien tenía guardado Iridium o Carbón abre en negro.
- `IRIDIUM_TEMA` y la corrida de las pruebas en Carbón (D-067) dejan de tener sentido; los colores que Windows dibuja (`src/main/index.ts`) quedan los del negro.
- `DESIGN.md` y `06-ui.md` describen un solo tema; la tabla de contraste se rehace para el negro.

## D-105 — Las pantallas de Diseño son maquetas HTML que escribe la IA, y se comentan con F8
- **Fecha:** 2026-11-07
- **Ámbito:** general (frente Diseño, el framework, la Revisión)
- **Hito o paso:** 10; frente Diseño, paso 4 (Q-150)
- **Estado:** vigente

**Contexto:** la UX escrita en el paso 4 armaba **Pantallas** con capturas de la app real y preguntaba cómo sacarlas en cada proyecto (un script o la IA cada vez). El usuario respondió con otro modelo, el de Claude Design: la interfaz se arma **aparte, en HTML**, se mira ahí y se comenta con la herramienta de la Revisión (`F8`). Así se prueban otras UX y UI con poco esfuerzo, sirve tanto para un cambio grande en una app ya armada (Iridium) como para las primeras pantallas de una app nueva, y ya le dio buen resultado en otro proyecto suyo diseñado solo con Claude Design.

**Opciones (Q-150):** A) Capturas con un script de capturas por proyecto · B) Capturas que saca la IA cada vez · Otro: maquetas HTML, como Claude Design (elegida).

**Decisión:**
1. Las pantallas de Diseño son **maquetas HTML** que escribe la IA en `docs/diseno/` del proyecto, sobre los tokens y las piezas del proyecto (también en HTML). No son capturas de la app.
2. Iridium las muestra **vivas** en un lienzo; una agrandada se puede tocar (los clics que la maqueta tenga) y se comenta con **`F8`**: el comentario llega a la Revisión del proyecto como `R-n`, con la maqueta y el lugar, y la IA corrige la maqueta.
3. **Probar otra cosa es pedir otra versión**: de una pantalla (versiones lado a lado) o de todas a la vez (otra dirección: otro juego de tokens sobre las mismas maquetas). Se elige una y la otra se borra o se guarda.
4. Lo aprobado **se pasa al código** después, como el pase de Claude Design a Claude Code. En una app nueva, las maquetas son la UI del hito 6.
5. Las capturas de la app real quedan solo como referencia para comparar, donde ya existan (en Iridium, `tools/auditoria-ux.ts`); no hace falta un script de capturas por proyecto.

**Motivo:** es el modelo que ya le funcionó al usuario y separa decidir la interfaz de construirla: probar una dirección o una versión cuesta escribir HTML, no tocar la app. Iridium ya lo hacía a mano con las maquetas de `docs/ui/vista-*.html`.

**Consecuencias:**
- Cambia la parte 2 de `modulos/diseno/ux.md` y el Won't de `definicion.md` («prototipos con clics» entra en lo que la maqueta tenga). El orden de las iteraciones de Diseño se decide en Q-151.
- El ayudante de la Revisión tiene que andar dentro de una maqueta abierta en Iridium (paso 5 de Diseño).
- El framework suma el formato `docs/diseno/` (tokens, piezas, pantallas, versiones y direcciones) con su lector y su control (D-086); `referencias/06-ui.md` pasa a decir cómo se arman las maquetas.
- El glosario cambia «Pantallas» y suma «Maqueta».


## D-106 — Diseño: primero la sección, después el rediseño de Iridium en maquetas; las maquetas se muestran en un iframe aislado y la grande en un webview
- **Fecha:** 2026-11-08
- **Ámbito:** general (frente Diseño, la ventana de Iridium, la Revisión)
- **Hito o paso:** 10; frente Diseño, pasos 4 y 5 (Q-151)
- **Estado:** vigente

**Contexto:** con D-105 la UX de Diseño quedó rehecha alrededor de las maquetas HTML, y faltaba elegir el orden (Q-151) y cómo mostrar dentro de Iridium un HTML que escribe la IA sin que toque la app ni salga a internet, con `F8` andando sobre él.

**Opciones (Q-151):** A) Primero la sección (mirar, usar y comentar maquetas), después el rediseño de Iridium en maquetas, pasarlo al código y al final Otra versión y Probar una dirección (elegida) · B) La sección completa primero, después el rediseño · C) Primero las maquetas del rediseño en el navegador y la sección después.

**Decisión:**
1. **Q-151, A:** DI-I1 la sección Diseño (Pantallas, la grande, Sistema, `F8` y empezar el diseño), DI-I2 el rediseño de Iridium en maquetas, DI-I3 pasarlo al código, DI-I4 Otra versión y Probar una dirección. Con esto el paso 4 queda aprobado.
2. **Cómo se muestran (S-4):** las miniaturas, en un `iframe` con `sandbox` y un protocolo propio (`maqueta:`) que solo sirve `docs/diseno/` del proyecto y no deja salir a la red; la grande, en un `webview` con `file://` donde la extensión de la Revisión entra sola, con sus opciones y su navegación fijadas por Iridium. Lo que ya se miró se guarda en `diseno.json` (datos del Centro).
3. **`F8` sobre una maqueta:** el comentario va al proyecto de la maqueta (antes que la carpeta que dice el ayudante) y el `R-n.md` suma el campo **Maqueta**.
4. El paso 6 (UI) no va aparte: la sección se arma con las piezas de hoy en DI-I1 y se rediseña con las demás en las maquetas de DI-I2 (D-105: las maquetas son la UI).

**Motivo:** el rediseño de Iridium se revisa ya con la herramienta y llega antes a la app. S-4 mostró que la extensión solo entra en el marco principal de una página `file://` o local, así que la grande necesita su propia vista; las miniaturas, que son muchas y no se comentan, van en algo más liviano y más cerrado.

**Consecuencias:**
- `modulos/diseno/diseno-tecnico.md` escrito; `05-arquitectura.md` suma S-4 y resuelve las páginas web dentro de la app (B-5).
- La ventana de Iridium pasa a tener `webviewTag`, con reglas que rechazan cualquier dirección que no sea una maqueta (DI-I1).
- Variable nueva para las pruebas, `IRIDIUM_AYUDANTE=1`, con DI-I1.

## D-107 — Diseño: DI-I1 se prueba sobre las maquetas de Iridium; el marco de las maquetas lo arma `piezas.js`
- **Fecha:** 2026-11-08
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I1 y DI-I2)
- **Estado:** vigente

**Contexto:** Q-152 pedía probar DI-I1 creando un proyecto «Prueba de diseño» y pidiéndole las maquetas a su IA. Al retomar, el usuario propuso hacer el diseño de prueba sobre Iridium mismo: probar la sección a la vez que se diseña de verdad.

**Decisión:**
1. DI-I2 empieza sin esperar la prueba de DI-I1: las maquetas de Iridium se escriben en `docs/diseno/` de este repo y **Q-152 pasa a probar las dos cosas** recorriéndolas en Iridium › Diseño. Lo de DI-I1 que solo se ve mientras la IA escribe (el redibujo y el punto) se prueba pidiéndole a la IA un cambio en una maqueta de Iridium; Pedírselo a la IA queda probado por las pruebas con la app abierta.
2. **El marco** (la barra de proyectos, la de secciones, la conversación y la de estado) no se copia en cada maqueta: lo arma `docs/diseno/piezas.js` según `data-marco` y `data-seccion` del `<body>`. Cada maqueta tiene solo lo suyo y los íconos de la izquierda pasan de una pantalla a otra.
3. Las maquetas usan datos de muestra (Alfa, Beta, Gamma…; D-082).

**Motivo:** las maquetas de Iridium son pantallas reales con su contenido y su navegación: prueban la sección mejor que un proyecto de juguete y no gastan uso en una prueba descartable. El marco en `piezas.js` evita repetir lo mismo en cada maqueta (y que se desparejen).

**Consecuencias:**
- Q-152 reescrita; DI-I1 se cierra con ella y DI-I2 sigue con lo que se comente.
- En DI-I3 el marco pasa al código como piezas de `src/renderer/ui/`, no como `piezas.js`: las maquetas lo usan para mostrarse.

## D-108 — Diseño: sin ruido; lo que anda no se anuncia
- **Fecha:** 2026-11-09
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** reemplazada en parte por D-197 (los estados de las tarjetas, con color)

**Contexto:** con Q-152 el usuario recorrió las maquetas y marcó con `F8` como «ruido visual» la cuenta al lado de «Proyectos», la ruta de la carpeta, el detalle y la bienvenida de la conversación de Inicio, «Sin sesiones abiertas», la hora y «Claude · max» (R-15 a R-21), y pidió para Claude «un indicador en caso de fallo».

**Decisión:**
1. No se muestra lo que no ayuda a decidir nada: la cuenta total al lado del título de una pantalla, la ruta de una carpeta, la hora, las sesiones, el plan de Claude.
2. Lo que anda bien no se anuncia: un estado aparece cuando falla (Claude sin sesión, en rojo en la barra de abajo, lleva a iniciarla).
3. La cuenta que queda es la de lo que espera del usuario (la Bandeja, en ámbar) y la de un título de bloque.

**Motivo:** son los comentarios del usuario, y van con la dirección negra: menos cosas en pantalla para que se vea lo que importa.

**Consecuencias:**
- Las maquetas de la tanda 1 corregidas y la regla escrita en `modulos/diseno/ux.md` › Reglas; el control de estilos de DI-I3 no la mira (es de contenido), la miran las maquetas.
- En DI-I3 la barra de abajo de la app pierde Claude, las sesiones y la hora, y gana el aviso cuando Claude falla.

## D-109 — Diseño: el botón principal es verde
- **Fecha:** 2026-11-09
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente (cambia el punto «sin acento» de D-103 y D-104; ajustada por D-120: el verde va en la letra y el borde, no de fondo)

**Contexto:** con `F8` sobre las maquetas el usuario marcó que el blanco de Enviar «es molesto» y pidió verde, «típico de enviar», también para Seguí (R-35, R-36).

**Decisión:** el fondo sigue negro y lo activo y lo marcado (la pestaña elegida, las casillas, los interruptores) siguen en blanco; el **botón principal** es verde (`--principal: #3ccf7f`) con letra negra. Es el único color que no es una señal.

**Motivo:** el pedido del usuario; un solo color, solo en la acción, mantiene la pantalla tranquila.

**Consecuencias:** `docs/diseno/tokens.css` suma `--marcado` para lo marcado; en DI-I3 pasa a `docs/ui/tokens.css`, `DESIGN.md` y `06-ui.md`.

## D-110 — Los textos de la app en español neutro
- **Fecha:** 2026-11-09
- **Ámbito:** producto
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente

**Contexto:** al usuario le pidieron que los textos de Iridium sean menos argentinos (R-29): «pide» o «pídeme» en lugar de «pedime».

**Decisión:** la interfaz trata de «tú», sin voseo («Pídele», «Escribe a la IA…», «Continuar» en lugar de «Seguí»). Lo que escribe la IA de cada proyecto (sus `Q-n`, sus documentos) sigue el idioma de quien lo usa.

**Motivo:** Iridium se comparte (D-085); un texto neutro sirve a cualquiera.

**Consecuencias:** las maquetas ya están en neutro; los textos de la app se pasan en DI-I3 (T-58).

## D-111 — Sin la Bandeja de todos
- **Fecha:** 2026-11-09
- **Ámbito:** producto
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente (deja sin efecto la vista general de D-010 y D-022)

**Contexto:** el usuario: «en la práctica solo se usa la bandeja del proyecto, ya que cuenta con más detalle, docs y demás» (R-28).

**Decisión:** Inicio queda con Proyectos, Skills e Ideas. Lo que espera de cada proyecto se ve en su Bandeja de entrada y, desde la grilla, en la cuenta ámbar de su tarjeta.

**Motivo:** el uso real; una sección menos.

**Consecuencias:** fuera de las maquetas ya; de la app, con DI-I3 (T-58): Skills pasa a Ctrl+2 e Ideas a Ctrl+3.

## D-112 — Sin la sección Trabajo; Ideas es un bloc de notas
- **Fecha:** 2026-11-09
- **Ámbito:** producto
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente

**Contexto:** el usuario sentía que Trabajo era una lista compleja sin un propósito claro (R-40). Q-155, opción B.

**Decisión:**
1. Un proyecto ya no muestra la sección Trabajo. `docs/trabajo.md` sigue siendo la lista de la IA (se lee en Docs) y lo que está en curso se ve en el Mapa.
2. Ideas es un bloc de notas libre: una sola hoja, se escribe y se pegan enlaces e imágenes, sin estados ni destinos. Lo que se quiera hacer se le pide a la IA en el chat.

**Motivo:** menos texto y menos secciones; pensar (el bloc) queda separado de seguir el trabajo (el Mapa).

**Consecuencias:** las maquetas ya están; la app cambia con DI-I3 (T-58). El formato de `trabajo.md` del framework no cambia.


## D-113 — Las guías de impeccable, en el framework
- **Fecha:** 2026-11-09
- **Ámbito:** framework
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente

**Contexto:** impeccable (licencia Apache 2.0) trae guías para limpiar una pantalla y un piso de calidad; su revisor automático ya corría en esta PC al escribir maquetas (T-60). Q-156, opción A.

**Decisión:** sus guías pasan, en nuestras palabras y con la atribución que pide la licencia, a `referencias/06-ui.md` › Repaso antes de mostrar una maqueta: lo que sobra, el ruido, los textos, la letra, los espacios, el piso (contraste, estados, largos reales) y lo que no va. La IA repasa cada maqueta con esa lista antes de mostrarla. No se suma su revisor al control ni su forma de trabajar: lo nuestro son las maquetas y `F8`.

**Motivo:** llega a todos los proyectos con el framework y no depende de otra herramienta.

**Consecuencias:** `SKILL.md` › Las maquetas apunta al repaso; la salida del hito 6 pide las maquetas repasadas. El formato y el control no cambian.

## D-114 — Cada token con su uso, y tres ideas más del design system de claude.ai
- **Fecha:** 2026-11-09
- **Ámbito:** framework
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente

**Contexto:** cómo arma claude.ai un design system dejó cuatro ideas para el formato `docs/diseno/` (Q-159, opción A: las cuatro, empezando por la 1).

**Decisión:**
1. Cada token de `tokens.css` va en su línea con su uso en un comentario después del `;`. Iridium lo lee, Diseño › Sistema lo muestra y el control avisa de los que no lo tienen (hecho el 2026-11-09).
2. Estilos de texto con nombre (título, cuerpo, rótulo…) con tamaño, interlineado y peso (T-61).
3. Una ficha por pieza, agrupada, con para qué sirve, sus estados y qué tokens usa (T-62).
4. Las medidas fijas (la barra, la altura de los controles) como tokens (T-63).

**Motivo:** la IA elige un color por lo que dice el uso, no por cómo se ve; el sistema se explica solo en Sistema.

**Consecuencias:** cada idea cambia el framework, el lector y el control en el mismo cambio (D-086). Los proyectos con `docs/diseno/` sin usos reciben un aviso del control. Van antes de DI-I3, porque DI-I3 pasa el sistema al código.

## D-115 — Un design system guardado en otro lado pasa a `docs/diseno/` al pasar al framework
- **Fecha:** 2026-11-09
- **Ámbito:** framework
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I2)
- **Estado:** vigente

**Contexto:** un proyecto del usuario tiene su design system en un artifact de claude.ai, con una copia en `tokens.json`; Diseño no lo muestra (Q-158, opción A).

**Decisión:** `referencias/pasar-al-framework.md` suma el design system: tokens y piezas que estén en otro lado pasan a `docs/diseno/` (`tokens.css` con su uso, `piezas.css`, `piezas.html`) sin cambiar valores, y `tokens.css` queda como la fuente. Ese proyecto lo pasa su propia IA cuando el usuario lo pide.

**Motivo:** una sola fuente que Iridium muestra y controla; el arreglo va en el framework, no en un proyecto (regla de este repo).

**Consecuencias:** no cambia el lector ni el control (el formato de destino ya existe).

## D-116 — Los estilos de texto son tokens `--estilo-*` con el atajo `font`
- **Fecha:** 2026-11-12
- **Ámbito:** framework
- **Hito o paso:** 10; frente Diseño, paso 7 (T-61)
- **Estado:** vigente

**Contexto:** D-114, idea 2: los estilos de texto con nombre (título, cuerpo, rótulo…). Había que elegir cómo se escriben en `docs/diseno/`.

**Decisión:** cada estilo es un token más de `tokens.css`, `--estilo-<nombre>`, con el valor del atajo `font` de CSS (`peso tamaño/interlineado letra`, con los tokens de tamaño y de letra: `--estilo-titulo: 600 var(--tam-titulo)/1.35 var(--ui);`) y su uso, como todos. Las piezas lo usan con `font: var(--estilo-…)`. Iridium los muestra en Diseño › Sistema como «Estilos de texto», cada uno escrito en ese estilo; el control avisa de uno que no se entiende o que nombra un token que no existe. No son obligatorios.

**Motivo:** una sola línea por estilo que la maqueta y el código usan tal cual (pasar al código es copiar, D-105), sin un archivo ni un formato nuevo; descartado escribirlos como tres tokens sueltos (tamaño, interlineado y peso), que se pueden mezclar mal.

**Consecuencias:** Iridium tiene nueve (documento, título, lectura, cuerpo, botón, control, rótulo, meta, código) y `piezas.css` los usa donde ya coincidían; los títulos pasan de interlineado 1.5 a 1.35. El atajo `font` no lleva el espaciado entre letras: si una pieza lo necesita, lo suma aparte.

## D-117 — La ficha de cada pieza va en el comentario que la encabeza en `piezas.css`
- **Fecha:** 2026-11-12
- **Ámbito:** framework
- **Hito o paso:** 10; frente Diseño, paso 7 (T-62)
- **Estado:** vigente

**Contexto:** D-114, idea 3: una ficha por pieza, agrupada, con para qué sirve, sus estados y qué tokens usa. Había que elegir dónde se escribe.

**Decisión:** el comentario que ya encabeza cada pieza en `piezas.css` suma tres líneas: `Grupo:`, `Para qué:` y `Estados:` (separados por comas). Un comentario es ficha si tiene `Para qué:`; el título puede traer el código (`PZ-1 · Botón`). Los tokens que usa no se escriben: Iridium los saca de las reglas de la pieza, hasta el próximo comentario que empiece una línea. Diseño › Sistema muestra las fichas por grupo arriba de `piezas.html`, con los tokens que no existen tachados en rojo. El control avisa si `piezas.css` no tiene ninguna ficha, si una no tiene grupo y si `piezas.css` nombra un token que no está en `tokens.css`.

**Motivo:** la ficha queda pegada a las reglas que describe, en el archivo que pasa al código tal cual (D-105), y los tokens no pueden quedar viejos porque nadie los copia a mano. Descartados un `piezas.md` aparte (dos lugares que se desincronizan) y marcas en `piezas.html` (la maqueta es para mirar, no para leer).

**Consecuencias:** los proyectos con `docs/diseno/` reciben un aviso del control hasta que sus piezas tengan ficha. Iridium tiene quince: las doce piezas, el marco, la conversación y la «i», en cinco grupos (Acciones, Contenido, Avisos, Navegación, Del dominio). `referencias/06-ui.md` ya no pide las tablas de componentes: remite a las fichas.

## D-118 — Novedades del framework: los cambios que les piden algo a los proyectos, con fecha
- **Fecha:** 2026-11-12
- **Ámbito:** framework
- **Hito o paso:** 10; frente Orden (T-64)
- **Estado:** vigente

**Contexto:** con D-115 un proyecto tuvo que enterarse por el usuario de que el framework le pedía pasar su design system (Q-160). Q-161, opción A.

**Decisión:** el framework anota con fecha los cambios que les piden algo a los proyectos. Iridium compara esa lista con la fecha del framework de cada proyecto (`**Framework:**` de su `docs/README.md`) y marca «N novedades» en la tarjeta y en Skills › Framework; **Ponerse al día** se lo manda a la IA del proyecto, que lo hace y adelanta la fecha. Nada cambia en un proyecto hasta que el usuario lo toca.

**Motivo:** sirve para cualquier cambio futuro y no toca los proyectos sin pedirlo; descartado que Iridium escriba en el `estado.md` de cada uno (cambia proyectos sin permiso y les deja tareas que quizás no les aplican).

**Consecuencias:** es trabajo del frente Orden (T-64), detrás de Diseño. Mientras tanto, los cambios así se avisan como hasta ahora; la primera novedad a anotar son las fichas de las piezas (D-117).

## D-119 — Las medidas fijas son tokens `--alto-*` y `--ancho-*`, y el control avisa de una repetida a mano
- **Fecha:** 2026-11-12
- **Ámbito:** framework
- **Hito o paso:** 10; frente Diseño, paso 7 (T-63)
- **Estado:** vigente

**Contexto:** D-114, idea 4: la altura de la barra, de los controles y de las filas y el ancho de los paneles estaban escritos como números sueltos en `piezas.css` (el alto de los controles, `30px`, en cinco lugares). Había que elegir cómo se reconocen, cómo se dibujan en Sistema y qué revisa el control.

**Decisión:** una medida fija es un token de `tokens.css` que empieza con `--alto-` o `--ancho-`, con una sola medida (`--alto-control: 30px;`) y su uso, como todos; las piezas la usan en lugar del número. Diseño › Sistema las muestra como «Medidas fijas»: un alto en su tamaño real (hasta 48px; uno más alto, una ventana, se desvanece) y un ancho como barra proporcional al más ancho del grupo. El control avisa de una medida fija que no es una sola medida y, en `piezas.css`, de una medida de 20px o más escrita a mano en el tamaño (ancho, alto, columnas de una grilla) de tres reglas o más; si ya hay un token con ese valor, lo nombra. Lo más chico (íconos, el tilde de una casilla) y las medidas propias de una maqueta siguen escritos a mano.

**Motivo:** el nombre dice qué es sin un formato nuevo y se dibuja sin adivinar. Con tres reglas el control encuentra lo que es del sistema sin avisar de casualidades (el ícono de una fila y el interruptor miden los dos 28px sin ser lo mismo); descartado avisar de todo número escrito (llenaría de avisos a cualquier proyecto) y desde dos reglas.

**Consecuencias:** Iridium tiene 22 medidas fijas y `piezas.css` las usa en 24 lugares; las 24 maquetas se ven idénticas al píxel. Los proyectos con `docs/diseno/` que repiten una medida reciben el aviso; es la segunda novedad del framework para T-64, después de las fichas (D-117).

## D-120 — Los botones principales van delineados: fondo negro, letra y borde en color
- **Fecha:** 2026-11-12
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (R-49)
- **Estado:** vigente (ajusta D-109)

**Contexto:** con `F8` sobre `piezas.html` el usuario marcó que los botones llenos de color (el verde de Nuevo proyecto, Continuar y Crear, y el rojo de Eliminar «Gamma») «son casi ilegibles», y pidió que sean como el Eliminar común: fondo negro, letra y borde en color (R-49).

**Decisión:** el botón principal va sobre el negro con la letra y el borde en `--principal` (verde); al pasar el mouse, los dos más claros (`--principal-hover`) y un fondo verde casi negro (`--principal-fondo`, nuevo). El principal peligroso, igual en rojo: letra y borde en `--error`, y `--error-fondo` al pasar el mouse; se distingue del peligroso común porque su borde es el rojo entero. Sigue habiendo un principal como mucho por pantalla, y el verde sigue siendo solo suyo.

**Motivo:** lo pidió el usuario después de verlo; letra clara sobre negro se lee mejor que letra negra sobre un color saturado, y el botón sigue destacando por ser el único verde.

**Consecuencias:** cambia `piezas.css`, así que cambian todas las maquetas a la vez; `--sobre-principal` queda solo para lo que va sobre lo marcado en blanco (el tilde de una casilla, la perilla de un interruptor). En la app llega con DI-I3.

## D-121 — La app y las maquetas comparten un solo `tokens.css`; las piezas entran a la app sección por sección
- **Fecha:** 2026-11-13
- **Ámbito:** Diseño (DI-I3)
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I3, tanda 1)
- **Estado:** vigente (ajusta `modulos/diseno/diseno-tecnico.md` › Pasar al código en Iridium)

**Contexto:** el diseño técnico decía que `docs/ui/tokens.css` «pasa a ser» el `tokens.css` de las maquetas, es decir, dos archivos iguales que había que mantener a la par. Y que `piezas.css` entraba a la app en la base; pero nueve hojas de sección usan hoy los mismos nombres de clase que las piezas para otra cosa (`.fila`, `.menu`, `.filtro`, `.cabecera`…), y `.menu` de las piezas, por ejemplo, está escondido hasta que se abre: sumarlo así rompía los menús de hoy.

**Decisión:** la app importa `docs/diseno/tokens.css` tal cual: es el único archivo de tokens, el mismo que ven las maquetas. `docs/ui/tokens.css` queda como un enlace a él para las vistas viejas de `docs/ui/`. Los nombres de los tokens de antes van en `src/renderer/estilos/tokens-viejos.css`, apuntando a los nuevos (lo verde de antes, a blanco: el verde es solo del principal), hasta que las secciones pasen. `src/renderer/estilos/piezas.css` tiene las piezas copiadas bloque por bloque de las maquetas, y se suma a la app con la primera tanda que pasa una sección. El control de estilos (`tests/estilos.test.ts`) compara las piezas con las de las maquetas y lleva la cuenta de lo que falta pasar (choques de nombres, clases viejas, usos de los tokens de antes), que solo puede bajar.

**Motivo:** un solo archivo no se desfasa: cambiar un token en Diseño cambia la app y las maquetas a la vez. Pasar las piezas por sección evita romper lo que todavía no se rehízo.

**Consecuencias:** desde esta tanda la app ya es negra (fondo, letra del sistema, grises), aunque con las formas de antes; el principal se ve blanco hasta que su sección pase a la pieza Botón. Al terminar DI-I3 se borra `tokens-viejos.css` y las listas del control quedan vacías.

## D-122 — Actualizar arma y reinicia solo, cuando ninguna IA trabaja e Iridium no se usa
- **Fecha:** 2026-11-15
- **Ámbito:** producto (Actualizar, R-12 y CO-I6)
- **Hito o paso:** 10, operación (T-67)
- **Estado:** vigente (ajusta R-12 y CO-I6: el botón sigue, para hacerlo ya; ajustada el 2026-11-15 por Q-167 y el 2026-12-31 por D-468)

**Contexto:** el usuario pidió que las actualizaciones locales sean automáticas, con cuidado de que no pasen mientras la IA trabaja o espera. Hasta ahora, con commits sin armar aparecía **Actualizar** y había que tocarlo: armaba y reiniciaba en el acto.

**Decisión:** Iridium arma solo cuando hay commits sin armar, ningún archivo seguido por git está modificado sin commitear (los nuevos sin seguir, como las respuestas, no cuentan) y la IA del código de Iridium lleva un minuto sin trabajar ni esperar algo de fondo. Con la versión lista, se reinicia solo cuando ninguna IA de ningún proyecto trabaja ni espera lo que dejó de fondo e Iridium lleva 3 minutos sin usarse: sin teclado ni mouse en su ventana (minimizada o detrás de otra cuenta como sin usar; usar la PC para otra cosa no la frena). Si al reiniciar Iridium no estaba al frente, la versión nueva vuelve minimizada, sin tapar lo que se esté usando ni quitarle el foco. Si no se da, entra al cerrar, como siempre. No reintenta solo un armado que falló hasta que haya otro commit, no arma lo que `pnpm volver` dejó afuera (`release/retenido.json`) hasta que haya otro commit, y no reintenta sola una versión que no entró. **Actualizar** sigue para hacerlo ya. Las pruebas lo apagan (`IRIDIUM_ACTUALIZAR_SOLO=no`) o lo aceleran (un número).

**Motivo:** armar no corta nada (la app sigue abierta), pero tomar el código a mitad de un cambio sí: por eso espera a que no haya cambios sin commitear y a que la IA de Iridium esté libre, lo que también cubre una IA que trabaje desde fuera de Iridium. Reiniciar corta las sesiones y la vista: solo pasa cuando nadie trabaja ni espera y nadie usa Iridium; tres minutos sin tocarla es la señal de que el usuario no la está mirando (al principio se pedía la PC quieta, pero el usuario la sigue usando para otras cosas y la versión no entraba nunca, Q-167), y la vista vuelve igual (el proyecto abierto, la ventana y los borradores se guardan).

**Consecuencias:** las versiones entran solas, sin tocar nada. Con una versión lista, entra al rato de dejar de usar Iridium (aunque se siga usando la PC) o al cerrarla, casi sin notarlo. Si sale mal, `pnpm volver` sigue igual y la versión que falla ya no se vuelve a armar sola. La copia compartida también se reinicia sola con la versión bajada de GitHub, con las mismas condiciones.

## D-123 — Chat nuevo por tamaño y tiempo, y arranque liviano
- **Fecha:** 2026-11-15
- **Ámbito:** proceso (framework, instrucciones globales y este proyecto)
- **Hito o paso:** 10, operación (T-68)
- **Estado:** vigente

**Contexto:** la regla era proponer un chat nuevo al terminar cada iteración. El usuario dudó de que conviniera por el costo de arrancar. Medido sobre 115 conversaciones (`research/costo-de-contexto.md`): releer la conversación es el 62 % del gasto, cada paso cuesta más del doble pasados los 300 mil tokens y arrancar cuesta lo mismo que unos 8–10 pasos de un chat cargado.

**Decisión:** Q-168 (A). Un chat nuevo se propone cuando la conversación pasa unos 200 mil tokens o se compactó, cuando cambia el tema, después de más de una hora sin mensajes (la caché venció) o al cerrar una iteración si lo que sigue es largo y el contexto ya pesa. Con la conversación liviana y una tarea chica, se sigue en el mismo chat. El arranque se aliviana: «En qué estamos ahora» en cinco líneas cortas (la historia, en el documento del frente) y el `CLAUDE.md` sin la lista de herramientas y variables, que pasa a `docs/herramientas-ia.md` y se lee cuando hace falta.

**Motivo:** lo que más gasta es releer, y crece con el largo del chat; lo que se lee al arrancar se paga en cada paso de cada chat.

**Consecuencias:** cambia `SKILL.md` › Al cerrar cada sesión, `referencias/07-construccion.md` y las instrucciones globales (`.iridium/Skills/instrucciones/CLAUDE-global.md`). Se vuelve a medir hacia el 2026-11-29 (T-68).

## D-124 — Vuelve el color donde informa
- **Fecha:** 2026-11-15
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (Q-171, R-56 a R-58)
- **Estado:** vigente (ajusta D-103 y D-108)

**Contexto:** con el negro sin acento (D-103) y «lo que anda bien no se anuncia» (D-108), los medidores de uso quedaron blancos, los enlaces del color del texto y el código de Archivos en grises. Al probar el Mapa (Q-171) el usuario pidió que los enlaces vuelvan a ser azules y notó que el código no tiene color; con F8 pidió el verde, naranja y rojo de los medidores (R-56) y color en el botón de los scripts (R-58).

**Decisión:** el negro sigue sin acento, pero el color vuelve donde dice algo: los medidores (uso de la suscripción y contexto) en verde (`--bien`) que pasa a ámbar y rojo al llenarse; los enlaces dentro de un texto en azul (`--enlace`); el código con los colores de VS Code (`--cod-clave`, `--cod-cadena`, `--cod-comentario`, `--cod-numero`); y Ejecutar de un script con la letra en verde (no es el botón principal: el borde sigue gris). Son tokens de `docs/diseno/tokens.css`, así que valen para la app y las maquetas.

**Motivo:** el color que distingue (cuánto queda, qué se puede tocar, qué es cada cosa en el código) ayuda a leer; el que decora sigue fuera.

**Consecuencias:** `tokens.css` suma `--bien`, `--enlace` y `--cod-numero`, y cambia los tres colores del código. Los enlaces de las maquetas se ven azules dentro del Texto de documento (PZ-12). Con R-60 (2026-11-15) también lo prendido: `--marcado` pasa del blanco al verde de los medidores, así que las casillas marcadas, las opciones elegidas y los interruptores prendidos son verdes; los usos de antes de `--primario` (los focos y lo elegido) siguen en blanco.

## D-125 — La Bandeja del proyecto es solo bandeja y el proyecto no repite su nombre ni su hito
- **Fecha:** 2026-11-15
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (R-62, R-65 a R-68, R-70)
- **Estado:** vigente (ajusta D-044)

**Contexto:** con la Revisión, el usuario marcó como ruido («slop») el nombre del proyecto y «Hito 10 · Operación» arriba de las secciones, el mismo hito en la cabecera del Mapa y en la barra de abajo (R-65 a R-68). Pidió sacar los scripts de la Bandeja, porque la sección Scripts ya anda bien sola (R-70), y que el botón de inicio lleve siempre a Proyectos, aunque se viniera de Skills o Ideas (R-62).

**Decisión:** la vista de entrada de un proyecto es solo la Bandeja: sus preguntas, sin la lista de scripts (están en su sección). El proyecto no tiene cabecera propia: el nombre lo dice su pestaña de arriba y el hito, las pestañas del Mapa; fuera también de la barra de abajo. El botón de arriba a la izquierda lleva siempre a Proyectos.

**Motivo:** «sin ruido» (D-108): cada cosa se dice en un solo lugar.

**Consecuencias:** las secciones del proyecto ganan los 40 px de la cabecera. `04-ux.md` › W-3 y D-044 quedan ajustados por esta.

## D-126 — La hoja de Ideas es `notas.md` de la carpeta Ideas; fuera anotar sin la IA
- **Fecha:** 2026-11-16
- **Ámbito:** Diseño
- **Hito o paso:** 10; frente Diseño, paso 7 (DI-I3, tanda 8)
- **Estado:** vigente (ajusta `04-ux.md` › W-10 y H-18)

**Contexto:** D-112 hizo de Ideas un bloc de notas: una sola hoja libre, sin estados ni destinos. Faltaba decidir dónde se guarda y qué pasa con lo que Ideas mostraba hasta ahora: anotar una idea en el `trabajo.md` de un proyecto o suelta en `ideas.md`, y la lista de las ideas nuevas de todos los proyectos.

**Decisión:**
1. La hoja es `notas.md` en la carpeta Ideas (la del chat general, D-083), un markdown que se lee solo: lo de cada día debajo de su fecha (`## AAAA-MM-DD`), el día más nuevo arriba; los enlaces como `[texto](url)` o la dirección suelta; las imágenes pegadas, en `notas/AAAA-MM-DD-n.png` y en la hoja como `![](notas/…)`. Se guarda sola un momento después de escribir. Al abrirla, arriba está «Hoy» para escribir; si no se escribe nada, no se guarda.
2. Pegar una dirección la vuelve un enlace (una etiqueta con el nombre y el sitio, que se abre con un clic en el navegador); pegar texto con formato pega solo el texto; pegar o soltar una imagen la guarda en `notas/`.
3. Fuera de Ideas: anotar sin la IA (con el selector de proyecto), la lista de las ideas `nueva` de todos los proyectos, las sueltas de `ideas.md` con Hablar de esta idea y la línea de los proyectos que no pasaron al framework («Ver en Framework», T-51). Las ideas de un proyecto siguen en su `trabajo.md` (Docs) y lo que está en curso, en el Mapa; `ideas.md` sigue siendo el archivo de la IA del chat general (se ve con Abrir como proyecto).
4. La IA del chat general lee `notas.md` cuando el usuario le habla de sus ideas y no la reescribe sin que lo pida (lo dice el `CLAUDE.md` que Iridium deja en la carpeta Ideas al crearla).

**Motivo:** un archivo de texto que se puede abrir en cualquier lado y que la IA lee sin nada especial; separado de `ideas.md` porque ese archivo tiene el formato de la IA y la hoja es del usuario.

**Consecuencias:** si la IA cambia `notas.md` mientras el usuario escribe, gana lo último guardado (la hoja se actualiza sola cuando no se está escribiendo). Las sueltas que ya había en `ideas.md` no pasan a la hoja: siguen en ese archivo. Sale el código de anotar sin la IA (`Anotar`, los canales `anotarTrabajo`, `anotarSuelta`, `ideasNuevas` e `ideas`) y sus pruebas.

## D-127 — Las ideas de un proyecto se piensan como frente propio, antes de construir
- **Fecha:** 2026-11-16
- **Ámbito:** Ideas
- **Hito o paso:** 10; frente Ideas, paso 1 (T-69)
- **Estado:** vigente

**Contexto:** con la tanda 8 de DI-I3, Ideas pasó a ser un bloc de notas del inicio (D-112, D-126). El usuario quiere anotar ideas sin salir del proyecto (T-69) y guardar enlaces, sobre todo de repos, para revisar qué se puede sacar de ellos; y extraña de la Ideas de antes ver cada idea por separado. Sintió que el bloc se hizo apurado y pidió primero definir qué se quiere y después cómo, sin cargar la interfaz.

**Decisión:** se abre el frente Ideas (sección), con el ciclo reducido desde la Propuesta. Las maquetas de las tres formas posibles (`docs/diseno/pantallas/ideas-proyecto-a.html` a `-c.html`) sirven para elegir; nada se construye hasta cerrar su UX.

**Motivo:** es la tercera vez que Ideas cambia de forma (la lista de T-n, el bloc, ahora dentro del proyecto); decidirlo con las maquetas cuesta menos que rehacer código.

**Consecuencias:** el frente Diseño queda en pausa mientras tanto (la tanda 8 puede cambiar según lo que se elija); su Q-174 sigue abierta. Las maquetas nuevas suman Ideas a la barra de un proyecto solo en ellas (`piezas.js`).


## D-128 — Ideas es una lista de ideas con estado y enlaces para revisar, igual en cada proyecto y en el inicio
- **Fecha:** 2026-11-16
- **Ámbito:** Ideas
- **Hito o paso:** 10; frente Ideas, paso 1 (Q-175 a Q-177)
- **Estado:** vigente (reemplaza a D-112 y a D-126 cuando se construya; ajustará `04-ux.md` › W-10)

**Contexto:** D-127 abrió el frente para decidir, con tres maquetas, qué es Ideas dentro de un proyecto y qué pasa con el bloc de notas del inicio.

**Decisión:**
1. La forma C (Q-175): cada idea en su renglón, que se abre en su lugar como una nota chica; los enlaces pegados van a «Para revisar», con Revisar con la IA. Además, cada idea tiene un estado en color: sin evaluar, aprobada (verde), rechazada (rojo) y hecha.
2. Las ideas que anota la IA (los `T-n` que nacen como idea) aparecen en la misma lista, con un robot y su código (Q-176).
3. Ideas del inicio tiene la misma forma, para lo que no tiene proyecto: al anotar, el proyecto por defecto es «Sin proyecto» (ideas sueltas), y Mover a un proyecto la pasa a uno (Q-177). El bloc de notas se va.

**Motivo:** una sola manera de anotar en toda la app; cada idea separada, como la Ideas de antes, y el enlace con un fin.

**Consecuencias:** la tanda 8 de DI-I3 (el bloc) no se pule: queda hasta que Ideas se construya; pegar enlaces e imágenes se reusa en la nota de cada idea. Dónde se guarda una idea se decide en el diseño técnico del frente.

## D-129 — Aprobar una idea la pasa al trabajo de la IA como pendiente; rechazarla, a descartado
- **Fecha:** 2026-11-16
- **Ámbito:** Ideas
- **Hito o paso:** 10; frente Ideas, paso 2 (Q-179)
- **Estado:** vigente

**Contexto:** D-128 le dio a cada idea un estado en color (sin evaluar, aprobada, rechazada, hecha). Faltaba qué hace Aprobar.

**Decisión:** el estado de una idea es el de su trabajo, con el vocabulario del framework: sin evaluar es `nueva`, aprobada es `pendiente` (la IA la toma cuando le toque, en el orden del plan, sin otro paso), rechazada es `descartado` y hecha es `hecho`; una idea que la IA está haciendo (`en curso`) se ve aprobada. Iridium muestra las palabras del usuario; el archivo guarda las del framework.

**Motivo:** aprobar ya dice «hacela»; y con los estados de siempre, el control y el Mapa no necesitan nada nuevo.

**Consecuencias:** al rechazar, el motivo es opcional (el framework pide uno en `descartado`: si no se escribe, queda «rechazada por el usuario»). La IA, al arrancar algo nuevo, mira los `pendiente` como hasta ahora.


## D-130 — Cada idea es un `T-n` de `trabajo.md` con el campo `Idea:`; la nota del usuario va aparte
- **Fecha:** 2026-11-16
- **Ámbito:** Ideas
- **Hito o paso:** 10; frente Ideas, paso 5
- **Estado:** vigente

**Contexto:** la definición del frente dejó para el diseño técnico dónde se guarda una idea con su nota y sus imágenes, y qué pasa con el bloc (`notas.md`). Q-180 aprobó la UX.

**Decisión:**
1. El renglón de una idea es un `T-n` de `docs/trabajo.md` con un campo nuevo en su línea de datos, `Idea:` (`usuario`, `IA` o `enlace`; un enlace lleva además `Enlace:` con la dirección). Un `T-n` `nueva` sin `Idea:` se lee como `Idea: IA`.
2. La nota que el usuario escribe en una idea va en `docs/ideas/T-n.md`, con sus imágenes en `docs/ideas/T-n/`; el título queda en `trabajo.md`.
3. Las ideas sueltas van en `sueltas.md` de la carpeta Ideas, con el mismo formato (las notas, en `sueltas/`). `notas.md` (el bloc) e `ideas.md` (de la IA del chat general) quedan como están; la IA los pasa a sueltas si el usuario lo pide.
4. El nombre de un enlace sale de su dirección (en GitHub, `dueño/repo`), sin que Iridium lea la página.

**Motivo:** el estado es el del trabajo (D-129) y la IA, el Mapa y el control lo leen sin nada nuevo; guardar la nota mientras se escribe no compite con la IA por `trabajo.md` ni lo alarga. Leer la página al pegar sería una conexión a un tercero que el usuario no pidió (P2).

**Consecuencias:** el framework, el lector de `trabajo.md` y el control cambian juntos (D-086, D-092): reglas para `Idea:`, `Enlace:` y las notas sin su `T-n`. Detalle en `modulos/ideas/diseno-tecnico.md`.

## D-131 — Revisar con la IA y Hablar de esta idea citan en la conversación, sin enviar
- **Fecha:** 2026-11-16
- **Ámbito:** Ideas (y el campo de la conversación)
- **Hito o paso:** 10; frente Ideas, paso 7 (ID-I2)
- **Estado:** vigente

**Contexto:** en la prueba de ID-I2 (Q-182), Revisar con la IA mandaba el pedido directo, como una orden; con la conversación cargada eso puede salir caro, y el usuario no podía sumar lo que le interesa.

**Decisión:**
1. Revisar con la IA y Hablar de esta idea dejan una **cita** arriba del campo de la conversación de al lado: una etiqueta chica («Revisar T-7 · tldraw/tldraw», «Idea T-1 · …») con ✕ para sacarla. No se envía nada.
2. Al enviar, cada cita va al principio del mensaje como cita de Markdown (el pedido de revisión con su enlace, su código y el proyecto; «Sobre la idea T-n «título»»), y después lo escrito. Sin nada escrito, salen solas. Citar lo mismo otra vez no la repite.
3. En el hilo, lo citado se ve como cita (gris, con la línea a la izquierda), arriba de lo escrito.

**Motivo:** el usuario decide cuándo y con qué contexto va el pedido, y la referencia le llega a la IA siempre igual de prolija.

**Consecuencias:** cambian ID-4 e ID-6 de `modulos/ideas/ux.md`. Las citas viven mientras Iridium está abierto (no se guardan al cerrarlo, como sí lo escrito). Sirve para citar otras cosas más adelante (las ideas sueltas del inicio, ID-I4).

## D-132 — El repo de Iridium es público: las copias compartidas se actualizan desde GitHub sin invitación
- **Fecha:** 2026-11-16
- **Ámbito:** general (frente Compartir; precisa D-085 y deja sin efecto la parte privada de D-069, D-070 y Q-123)
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente

**Contexto:** el usuario hizo público `LlanosLautaro/Iridium` para pasarle Iridium a otra persona sin invitarla (Q-126). Quiere que se actualice sola desde GitHub, seguir con `dev` y `main` separadas, y que la copia de quien desarrolla no reciba esas versiones; propuso una variable o una opción para apagarlas.

**Decisión:**
1. No hace falta nada nuevo: D-085 ya lo hace. La copia compartida pregunta primero sin clave, y con el repo público GitHub le contesta (comprobado el 2026-11-16: la API y la bajada del `.zip` responden sin sesión). El aviso «Iniciá sesión en GitHub» ya no aparece.
2. **La copia del usuario no se actualiza desde GitHub**, sin variable nueva: solo se actualiza desde GitHub la copia que trae `resources/actualizaciones.json`, y ese archivo lo pone `pnpm publicar` únicamente en el `.zip` que sube (una copia aparte); la app que se arma en la PC nunca lo trae. Una variable sería algo más que recordar, y si faltara, la copia del usuario se reemplazaría por la publicada.
3. Las ramas siguen igual (D-070): se trabaja en `dev`, `main` es la app de uso diario, y lo que se publica sale de `main` cuando el usuario corre Publicar.
4. Q-126 (invitar a la otra persona) queda sin efecto.

**Motivo:** la otra persona baja el `.zip` de la última versión, lo descomprime y listo; el resto ya está probado (CO-I7).

**Consecuencias:**
- El código y `docs/` (decisiones, respuestas, trabajo) se ven en GitHub. Revisado el 2026-11-16: sin claves ni datos de acceso; los otros proyectos no se nombran (D-082).
- Una versión llega a la otra persona solo cuando el usuario publica; la última publicada es del 2026-11-04 (Q-185).
- Ver si la IA de la otra persona trabaja bien con Iridium queda como idea (T-74).

## D-133 — Actualizar al framework va siempre en una conversación nueva
- **Fecha:** 2026-11-16
- **Ámbito:** Orden y Skills › Framework (precisa F-9 de `04-ux.md`)
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente

**Contexto:** el botón «Pasar al framework» (Skills › Framework, el menú de la tarjeta y el recuadro de una carpeta simple) mandaba el pedido a la última conversación del proyecto. Retomarla hace que la IA relea todo ese historial, que no sirve para pasar al framework: gasta uso en vano.

**Decisión:**
1. El pedido va siempre a una conversación nueva del proyecto, como Nueva en la conversación. La anterior queda guardada y se puede volver a ella.
2. El botón se llama **Actualizar** (en el menú de la tarjeta, **Actualizar al framework**, porque ahí no hay contexto); mientras trabaja, «Actualizando…».

**Motivo:** pedido del usuario; el pedido trae todo lo que la IA necesita (la referencia `pasar-al-framework.md`), así que la charla anterior no aporta.

**Consecuencias:** sin Claude disponible, el pedido sigue quedando escrito en el cuadro de su conversación, sin abrir una nueva. Lo prueba `tests/e2e/or4-framework.spec.ts` (una charla previa no aparece en la conversación del pedido).

## D-134 — El tema propio son solo tokens, en un archivo fuera de la app, editado con la IA desde Ajustes
- **Fecha:** 2026-11-16
- **Ámbito:** Apariencia y ajustes
- **Hito o paso:** 10, a pedido del usuario (T-75, Q-187)
- **Estado:** vigente

**Contexto:** el usuario quiere un tema propio que las actualizaciones no pisen, y que la IA sepa hacerlo sin equivocarse (T-75). Se podía dejar a la IA solo los tokens o cualquier regla de estilo, y la guía dentro de la app o solo en GitHub.

**Decisión:**
1. El tema pisa **solo tokens** (colores, líneas, letras) de `tokens.css` (D-104); nada de reglas sueltas sobre las piezas.
2. Vive en los datos de quien usa Iridium (una carpeta `Tema` en la carpeta Iridium, D-083), no en la carpeta de la app: una versión nueva no lo toca. Un token nuevo que el tema no pisa se ve como siempre.
3. La guía para la IA va **dentro de la app**, armada de `tokens.css` al armar (coincide con la versión instalada y anda sin internet), con el enlace a GitHub como referencia al código.
4. Se edita con la IA desde Ajustes › Apariencia (su conversación abre en la carpeta `Tema`), con Quitar (vuelve al negro) y un aviso si un color no pasa el contraste.

**Motivo:** con tokens, una versión nueva no rompe el tema en silencio; lo peor que puede salir es un color poco legible, y eso se controla.

**Consecuencias:** T-75 pasa a `pendiente`, en el frente Apariencia y ajustes, después de Ideas (una o dos iteraciones).

## D-135 — El período de 5 horas se arranca con trabajo real, desde la misma Iridium
- **Fecha:** 2026-11-17
- **Ámbito:** Inicio (Bandeja) y Apariencia y ajustes
- **Hito o paso:** 10, a pedido del usuario (T-70, Q-184, Q-188)
- **Estado:** vigente

**Contexto:** el período de uso de 5 horas de Claude empieza con el primer mensaje. Arrancarlo cuando el usuario no está aprovecha mejor el día (T-70). Se podía con un mensaje vacío desde una tarea de Windows o, como propuso el usuario, con trabajo real; y correrlo con Iridium abierta, con una tarea de Windows que la abra, o solo una vez por noche.

**Decisión:**
1. Se arranca con **trabajo real**: «Continúa con el proyecto» en una conversación nueva de un solo proyecto con respuestas sin procesar (el que espera hace más), si no hay una sesión trabajando ahí. Sin nada listo, no hace nada ni gasta.
2. Lo corre **la misma Iridium, abierta**: a eso de las 3 (si la PC está prendida) y unos 5 minutos después de que venza cada ventana (Iridium ya la lee del motor, la barra de uso). Sin tareas de Windows.
3. La Bandeja dice qué arrancó y cuándo; se prende y se apaga en Ajustes.

**Motivo:** es uso normal de Iridium (lo mismo que hace el usuario al tocar Continuar), no un mensaje para abrir el período; y sin tareas de Windows, nada se abre solo de noche.

**Consecuencias:**
- Con Iridium cerrada no arranca nada.
- Cuenta para el límite semanal como cualquier sesión; por eso solo trabaja lo que el usuario ya respondió.
- T-70 pasa a `pendiente`, después de Ideas.

## D-136 — Los proyectos van por el último cambio, sin agrupar por estado
- **Fecha:** 2026-11-17
- **Ámbito:** Inicio (la grilla de Proyectos)
- **Hito o paso:** 10, a pedido del usuario (R-80, T-77, Q-191)
- **Estado:** vigente; reemplaza el orden por estado de D-022 (opción 1) y de H-1

**Contexto:** la grilla iba por estado (en desarrollo, en uso, idea…) y, dentro de cada uno, por nombre. El usuario quiere ver arriba lo que está tocando. Se podía ordenar todo por el último cambio, mantener los estados y ordenar dentro de cada uno, o sumar un selector.

**Decisión:** opción A de Q-191. Todos los proyectos van juntos, el último cambio primero; el estado sigue en cada tarjeta. El último cambio es lo más reciente entre el último commit y el último archivo escrito en `docs/` (lo que la IA toca en cada sesión, aunque no haya commiteado). Sin ninguno de los dos, al final y por nombre. Los archivados siguen al final y, después, las fichas dañadas.

**Motivo:** lo que se está tocando queda siempre arriba, que es lo que se pidió; con los estados, un proyecto en uso que se toca quedaría debajo de todos los en desarrollo. Un selector suma un control para algo que no se va a alternar.

**Consecuencias:** H-1 (`04-ux.md`) cambia su primer criterio; el orden de la grilla cambia solo cuando la IA trabaja en un proyecto.

## D-137 — El Mapa se elige entre una hoja de ruta y un camino de pasos por frente, sin kanban
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71)
- **Hito o paso:** 10; frente Mapa, paso 1 (Propuesta), Q-193
- **Estado:** vigente

**Contexto:** el Mapa de hoy muestra dónde se está, pero no qué viene después de Pendientes; con 45 cosas abiertas y sin orden, el usuario pierde el foco. Se pensaron tres formas: una hoja de ruta Ahora / Después / Más adelante (A), una red de pasos por frente (B) y un kanban por estado (C).
**Decisión:** el kanban queda descartado. A y B siguen y se comparan en maquetas (`diseno/pantallas/mapa-a.html` y `mapa-b.html`). B, como la pidió el usuario: un camino por frente, un paso después del otro, con ramas cuando las hay, y el foco siempre cerca del último hecho (los hechos de antes, plegados).

**Motivo:** el usuario quiere ver una secuencia (el paso 1, después el 2, después el 3), no cosas juntadas en un estado, y no busca mover tarjetas a mano.

**Consecuencias:** las dos maquetas usan los datos reales de Iridium; se elige con Q-194. El color por frente (R-59) no está en las maquetas: pediría tokens nuevos.

## D-138 — El Mapa es un camino de pasos concretos por frente, un frente a la vez
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71)
- **Hito o paso:** 10; frente Mapa, paso 1 (Propuesta), Q-194
- **Estado:** vigente; deja atrás la hoja de ruta (opción A de D-137)

**Contexto:** con las dos maquetas a la vista, el usuario prefirió el camino por frente, pero marcó tres problemas: demasiados frentes en una pantalla, ruido (el botón Abrir, el detalle de cada paso) y pasos genéricos («Construcción», «Calidad») que no dicen qué se va a hacer ni cuándo llega una idea suya.
**Decisión:** el Mapa muestra un frente a la vez, elegido en una barra de pestañas arriba; los frentes sin empezar y las ideas sin frente van juntos en la última, «Por empezar», con «Empezar este frente». Cada frente es un camino vertical de pasos con nombre concreto, de una acción («Mover las ideas sueltas del inicio a un proyecto», «Sonar cuando Iridium termina una tarea»), sin códigos ni pasos del método; las ramas salen del paso del que nacen y los hechos de antes van plegados para que el foco quede cerca del último hecho. Sin botón Abrir ni línea de detalle. La maqueta es `diseno/pantallas/mapa-b.html`; la de la hoja de ruta se borró.

**Motivo:** ver qué se va a hacer y en qué orden, sin leer documentos; con nombres concretos se ve cuándo llega cada idea. El camino vertical deja leer nombres largos, que de costado se cortaban.

**Consecuencias:** cada frente necesita una ruta escrita con esos pasos concretos; cómo se escribe y se mantiene sin gastar uso de más, en Q-195. Los nombres de la maqueta los escribió la IA desde lo que hay hoy en los frentes y en `trabajo.md`.

## D-139 — La ruta de cada frente es una lista corta en su estado.md, que la IA mantiene al cerrar cada iteración
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71) y el framework (el estado de un frente)
- **Hito o paso:** 10; frente Mapa, paso 1 (Propuesta), Q-195
- **Estado:** vigente

**Contexto:** el Mapa (D-138) necesita, por frente, sus pasos concretos en orden. Lo que cuesta uso es que la IA lea mucho; dibujar lo escrito lo hace Iridium sin costo. Se podía escribir la ruta en el estado de cada frente (A), mantenerla con una skill que se dispare al cambiar el trabajo (B) o que la IA arme el Mapa a pedido leyendo todo (C).
**Decisión:** opción A de Q-195. El `estado.md` de cada frente lleva una sección «Ruta»: un paso concreto por línea, en orden, con su marca de hecho; las ramas, con sangría bajo el paso del que salen. La IA la escribe al abrir el frente y la pone al día al cerrar cada iteración (ya toca ese archivo); al aprobar una idea, la ubica con una línea en la ruta de su frente, o en «Por empezar» si no tiene frente. Iridium la lee y dibuja el Mapa.
**Motivo:** cuesta unas líneas por iteración, queda escrita (no se rearma cada vez) y vale para todos los proyectos porque va en el framework. Una skill se carga entera cada vez y no siempre se dispara cuando debe; armarla a pedido es lo más caro y no queda escrita.
**Consecuencias:** el formato de «Ruta» entra al framework en el mismo cambio que su lector en Iridium, el control y sus pruebas (D-086, D-092), con la construcción del Mapa (T-71), después de Ideas. Los frentes que ya existen reciben su ruta la primera vez que se tocan después de ese cambio; la de los frentes de Iridium la escribe la IA al construirlo, desde la maqueta `diseno/pantallas/mapa-b.html`.

## D-140 — Después de Ideas se construye el Mapa
- **Fecha:** 2026-11-17
- **Ámbito:** el orden de los frentes
- **Hito o paso:** 10, Q-197
- **Estado:** vigente

**Contexto:** tres frentes esperaban «después de Ideas»: el Mapa (T-71, D-138, D-139), el arranque del período de 5 horas (T-70, D-135) y el tema propio (T-75, D-134).
**Decisión:** opción A de Q-197: cuando Ideas cierre sus pasos 8 y 9, sigue el Mapa.
**Motivo:** ataca lo que más le cuesta hoy al usuario, perder el foco entre tantas cosas abiertas, y su diseño está fresco.
**Consecuencias:** el arranque del período de 5 horas y el tema propio quedan después del Mapa, sin orden entre ellos todavía.

## D-141 — La definición del Mapa va como se escribió
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71)
- **Hito o paso:** 10; frente Mapa, paso 2 (Definición), Q-199
- **Estado:** vigente

**Contexto:** la definición (`modulos/mapa/definicion.md`) juntó la maqueta elegida (D-138) con la ruta escrita en cada frente (D-139) y listó lo que el Mapa de hoy deja de mostrar.
**Decisión:** opción A de Q-199: un frente a la vez desde la barra de arriba, el camino de pasos con sus marcas (hecho, el que sigue, «Te espera», en pausa, descartado), los hechos de antes plegados, «Por empezar» con «Empezar este frente» (cita sin enviar) y, para un frente sin ruta, los pasos del método con un aviso gris. En operación el Mapa deja de mostrar la fila de hitos, el bloque del frente activo (Próximo paso, «En curso», «En tu bandeja»), las líneas «En espera» y «En operación» y «Lo último de la IA».
**Motivo:** es la maqueta que eligió el usuario, sin el ruido que marcó en Q-194. Lo que lo espera sigue en la Bandeja y en el «Te espera» de su paso; el Próximo paso, en `estado.md`.
**Consecuencias:** H-7 y W-7 (`04-ux.md`) se reescriben con la UX del frente (`modulos/mapa/ux.md`).

## D-142 — Antes del hito 10 el camino del Mapa son los hitos
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71)
- **Hito o paso:** 10; frente Mapa, paso 2 (Definición), Q-200
- **Estado:** vigente

**Contexto:** un proyecto que todavía no está en operación no tiene frentes; sus pasos son los hitos (0 a 9), con nombres del método.
**Decisión:** opción A de Q-200: antes del hito 10 el Mapa no tiene pestañas y su camino son los hitos; el actual es el que sigue y debajo, como rama, sus pasos (la lista del portón) o, en la construcción, sus iteraciones con su objetivo.
**Motivo:** sale de lo que la IA ya escribe, no gasta uso y en la construcción ya dice qué se hace.
**Consecuencias:** la IA no escribe una «Ruta» para los hitos. Si un proyecto abre un frente antes del hito 10, la barra aparece con «Hitos» primero (`modulos/mapa/ux.md` › MA-5).

## D-143 — «Por empezar» sale solo de trabajo.md
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71)
- **Hito o paso:** 10; frente Mapa, paso 2 (Definición), Q-201
- **Estado:** vigente

**Contexto:** un frente que espera sin carpeta no tiene `estado.md` donde escribir su ruta, y lo aprobado sin frente tampoco.
**Decisión:** opción A de Q-201: «Por empezar» lo arma Iridium con `trabajo.md`: cada frente que espera (`pendiente` en la tabla `## Módulos`, sin carpeta), con sus `T-n` abiertos como pasos, y «Sin frente», los `T-n` `pendiente` o `en curso` que no tienen frente, con su título (los largos bajan de renglón). Las ideas sin evaluar (`nueva`) siguen solo en Ideas.
**Motivo:** no gasta uso y nunca queda vieja.
**Consecuencias:** los títulos de `trabajo.md` se leen tal cual; repasar esas cosas para darles frente queda fuera del Mapa (`definicion.md` › Fuera de alcance).

## D-144 — La UX del Mapa queda como se escribió, sin color por frente
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71)
- **Hito o paso:** 10; frente Mapa, paso 4 (UX), Q-202
- **Estado:** vigente

**Contexto:** `modulos/mapa/ux.md` (MA-1 a MA-12) y las maquetas `mapa-b.html` y `mapa-hitos.html`. Quedaban dos variantes: un color por frente (R-59) y mandar lo aprobado sin lugar en la ruta solo a «Por empezar».
**Decisión:** opción A de Q-202: la UX va así. Sin color por frente; lo aprobado con frente que la IA todavía no ubicó queda debajo del camino de ese frente, en «Aprobado, sin lugar en la ruta».
**Motivo:** cumple la definición sin ruido de más; con un frente a la vez, el nombre de arriba ya dice cuál es.
**Consecuencias:** H-7 y W-7 de `04-ux.md` remiten a `modulos/mapa/ux.md`. Sigue el diseño técnico.

## D-145 — La ruta: casillas con tres marcas, los códigos escondidos y «Por empezar» calculado al leer
- **Fecha:** 2026-11-17
- **Ámbito:** Mapa (T-71) y el framework (el `estado.md` de un frente)
- **Hito o paso:** 10; frente Mapa, paso 5 (Diseño técnico)
- **Estado:** vigente

**Contexto:** D-139 dejó la ruta en el `estado.md` de cada frente y su formato exacto para el diseño técnico.
**Decisión:** `## Ruta` es una lista de casillas: `[x]` hecho, `[ ]` lo que viene, `[-]` descartado; una rama, un nivel de sangría. El que sigue y la pausa los calcula Iridium (el primer `[ ]`; el estado del frente). Los códigos van en la línea y no se muestran: una `Q-n` sin responder hace «Te espera», un `T-n` dice qué trabajo es y una iteración da el destino en Docs. «Por empezar», «Sin frente» y «Aprobado, sin lugar en la ruta» se calculan con `trabajo.md` al leer. La pestaña elegida se recuerda en memoria. El control avisa de una marca o una línea que no entiende, una rama sin paso, un código que no existe y un frente `en curso` sin ruta. Se construye en tres iteraciones (MA-I1 a MA-I3). Detalle: `modulos/mapa/diseno-tecnico.md`.
**Motivo:** es lo más corto de escribir para la IA (una línea por paso, sin mover marcas) y lo que no se escribe no se desactualiza.
**Consecuencias:** la plantilla del `estado.md` de un frente, `SKILL.md`, `referencias/modulos.md` y `referencias/10-operacion.md` cambian en MA-I1 junto con el lector y el control.

## D-146 — La definición del Arranque va como se escribió
- **Fecha:** 2026-11-18
- **Ámbito:** Arranque (T-70), con Apariencia y ajustes (el ajuste) e Inicio (el detalle del uso)
- **Hito o paso:** 10; frente Arranque, paso 2 (Definición)
- **Estado:** vigente

**Contexto:** D-135 dijo cómo se arranca el período de 5 horas. La definición sumó dos cosas que D-135 no decía: no arrancar si la semana pasó el 90 % y que venga apagado.
**Decisión:** opción A de Q-206: `modulos/arranque/definicion.md` como está. Con Iridium abierta, a la hora elegida (por defecto las 3:00) y unos 5 minutos después de que venza cada período, si no hay uno abierto: una conversación nueva en el proyecto con la respuesta sin procesar más vieja, sin una sesión trabajando, con «Continúa con el proyecto.». No arranca si la semana pasó el 90 %. Si la PC estaba suspendida, lo hace al despertar. Apagado hasta que el usuario lo prenda en Ajustes.
**Motivo:** cumple D-135 y cuida la semana, que es lo único que el arranque gasta.
**Consecuencias:** donde la definición dice «la Bandeja», va lo que la UX decida: desde D-111 no hay una Bandeja de todos los proyectos.

## D-147 — La UX del Arranque, con un aviso al volver
- **Fecha:** 2026-11-18
- **Ámbito:** Arranque (T-70), con Apariencia y ajustes e Inicio
- **Hito o paso:** 10; frente Arranque, paso 4 (UX)
- **Estado:** vigente

**Contexto:** la UX ponía lo que hizo el arranque donde ya se mira (la pestaña del proyecto, la línea de debajo del título de la conversación y el detalle del uso), porque desde D-111 no hay una Bandeja de todos.
**Decisión:** opción B de Q-207: `modulos/arranque/ux.md` como está y, además, un aviso con lo que hizo mientras el usuario no estaba (AR-4). Como el arranque necesita Iridium abierta, «al abrir Iridium» es al volver a la PC: la primera vez que la ventana toma el foco o recibe el mouse después de uno o más arranques. Es el aviso de W-4, con un renglón por arranque (y lo que no pudo), Abrir en cada uno y Listo; no se va solo y sale una vez por tanda.
**Motivo:** lo primero que ve el usuario al sentarse es lo que se hizo de noche, sin buscarlo.
**Consecuencias:** el aviso de W-4 suma una variante que no se va sola.

## D-148 — Abrir lo que hace cada proyecto, y después mantener al día las apps de escritorio
- **Fecha:** 2026-11-18
- **Ámbito:** frente nuevo Abrir (T-80), con el framework e Inicio
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-80 pedía mantener al día las apps instaladas de los proyectos cuando están cerradas. Al evaluarla salió un problema más amplio: otras personas que usan Iridium no saben cómo se abre lo que hace cada proyecto, y no todos los proyectos son apps ni todas se instalan.
**Decisión:** opción A de Q-208: un frente nuevo, en dos partes y en ese orden. Primero **Abrir**: la IA declara en `scripts.md` cuál script abre lo que el proyecto hace y de qué tipo es, e Iridium lo muestra como botón; el usuario lo quiere en el menú del clic derecho de la tarjeta y dentro del proyecto (pensó en la barra lateral, abierto a un lugar mejor, que se decide en la UX del frente). Después, solo para las apps de escritorio, armarlas solas cuando hay cambios y la app está cerrada, como Iridium consigo mismo (D-122).
**Motivo:** Abrir resuelve ya lo que les pasa a otras personas y vale para casi todo tipo de proyecto; la actualización se apoya en la misma declaración.
**Consecuencias:** cambia el formato de `scripts.md`: va con el lector, el control y el framework (D-086). El frente entra detrás de Arranque.

## D-149 — El arranque: un temporizador recalculado, la Bandeja como fuente y lo que pasó en arranques.json
- **Fecha:** 2026-11-18
- **Ámbito:** Arranque (T-70)
- **Hito o paso:** 10; frente Arranque, paso 5 (Diseño técnico)
- **Estado:** vigente

**Contexto:** la definición (D-146) y la UX (D-147) estaban aprobadas; faltaba cómo se construye.
**Decisión:** un solo temporizador hasta el próximo momento, recalculado al cambiar el ajuste o el uso y al despertar la PC (el aviso de Windows de suspensión); antes de decidir se relee el uso sin gastar. El trabajo listo sale de la lectura de la Bandeja (respondidas, sin las «Más tarde»), la más vieja por la fecha de su archivo. Arranca como Nueva, con el modelo y el esfuerzo del proyecto. Lo que pasó va a `arranques.json` (7 días, y hasta dónde se mostró) y la conversación queda marcada en `sesiones.json`. El aviso al volver junta solo lo que pasó con Iridium sin usar hace 5 minutos o más, y no muestra «nada listo» ni «período abierto». El paso 6 (UI) se descarta: el aviso fijo es un estado de la pieza Aviso. Dos iteraciones: AR-I1 (el motor y el ajuste) y AR-I2 (contar lo que hizo). Detalle: `modulos/arranque/diseno-tecnico.md`.
**Motivo:** reusa lo que ya funciona (Nueva, la Bandeja, el uso, el rato sin usar Iridium) y no guarda dos veces lo mismo.
**Consecuencias:** `config.json` suma `arranque`; los datos de Iridium suman `arranques.json`; el resumen de sesión suma `arranque`. Se confirma en AR-I1 qué informa el uso sin un período abierto.

## D-150 — Plantillas por tipo de app: piezas modulares que crecen, empezando por las pruebas sin ventanas
- **Fecha:** 2026-11-18
- **Ámbito:** frente nuevo Plantillas (T-81), con el framework
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** las pruebas de otra app de Electron del usuario abren sus ventanas a la vista y no lo dejan usar la PC; Iridium lo resolvió en su propio código (D-072). No se puede prender desde afuera: cada proyecto lo necesita en su código y cambia según el tipo de app.
**Decisión:** opción B de Q-209, con lo que agregó el usuario: un frente nuevo de **plantillas por tipo de app**, modulares y genéricas, con configuraciones básicas, que crecen con el tiempo y con los casos de uso. Además de las reglas, pueden traer código probado de Iridium (como su sistema de pruebas) para que la IA de otro proyecto lo use tal cual o lo adapte. La primera pieza: las pruebas no ocupan la pantalla del usuario, con la receta por tipo. Se define el frente, se resuelve al menos esa pieza y queda en pausa.
**Motivo:** una pieza por problema se puede sumar sin rehacer nada y cada proyecto toma solo las que le sirven; el código que ya funciona en Iridium ahorra reinventarlo en cada proyecto.
**Consecuencias:** las piezas viven en el framework (`recursos/plugins/iridium`) y no nombran otros proyectos (D-082); si Iridium llega a leerlas o mostrarlas, va con el lector y el control (D-086). El tipo de app es el mismo dato que declara el frente Abrir (D-148): la propuesta del frente define dónde se escribe una sola vez. El frente entra detrás de Arranque y antes de Abrir, porque su primera parte es chica.

## D-151 — Primero se terminan Diseño y Orden; Plantillas espera
- **Fecha:** 2026-11-18
- **Ámbito:** frentes Diseño, Orden y Plantillas
- **Hito o paso:** 10, a pedido del usuario (Q-211)
- **Estado:** vigente (cambia el orden de D-150)

**Contexto:** el usuario pidió atacar los frentes a medio cerrar. Arranque y Compartir solo esperan su prueba o tarea (Q-210, Q-185); Diseño quedó con DI-I3 a medio pasar y Orden espera el rediseño para su paso 8 (D-102).
**Decisión:** opción A de Q-211: Diseño se reactiva y termina completo (DI-I3 sección por sección, Skills primero, con T-58, T-53 y DI-I4); al cerrarlo, Orden hace su paso 8 (Calidad) sobre la interfaz negra. Plantillas y Abrir quedan detrás.
**Motivo:** terminar Diseño destraba Orden y cierra los dos frentes; la calidad se mide sobre la app definitiva.
**Consecuencias:** Diseño pasa a `en curso`; Plantillas (D-150) y Abrir (D-148) esperan a que cierre Orden. Abrir pasó adelante el 2026-11-19 (D-153).

## D-152 — El Mapa archiva los frentes en uso sin nada por hacer
- **Fecha:** 2026-11-18
- **Ámbito:** frente Mapa
- **Hito o paso:** 10, a pedido del usuario (R-91)
- **Estado:** vigente (suma a MA-3 y D-141)

**Contexto:** con once frentes, la barra del Mapa se llenaba de frentes terminados que no tienen nada para hacer y escondía los que sí.
**Decisión:** un frente está **archivado** cuando está en uso (`hecho` en la tabla «Módulos»), su ruta no tiene nada que venga y no tiene trabajo aprobado sin lugar en la ruta. Los archivados no están en la barra; el interruptor «Archivados», arriba a la derecha y con su cuenta, los muestra después de los activos y en gris. Se recuerda por proyecto, como la pestaña elegida (D-145). En cuanto un archivado tiene algo que hacer (un paso nuevo en su ruta o una idea aprobada), vuelve solo a la barra. No se escribe nada en los documentos: es una forma de mirar.
**Motivo:** el pedido del usuario; la barra muestra lo que tiene trabajo y lo terminado queda a un clic.
**Consecuencias:** MA-3 suma su criterio; la prueba del Mapa (`ma2-mapa.spec.ts`) lo recorre con su captura.

## D-153 — Abrir pasa adelante: se hace ahora y Diseño espera
- **Fecha:** 2026-11-19
- **Ámbito:** frentes Abrir, Diseño, Orden y Plantillas
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente (cambia el orden de D-148 y D-151)

**Contexto:** el usuario preguntó si ya estaba la actualización automática de sus otras apps de escritorio (T-80). Estaba aprobada como frente Abrir (D-148), detrás de Plantillas, que esperaba a Diseño y Orden (D-151). Se le ofreció pasarla adelante y respondió «adelante».
**Decisión:** Abrir se abre ahora, con sus dos partes (Abrir y mantener al día las apps de escritorio). Diseño queda en pausa entre tandas: DI-I3 retoma con la tanda 12 (Archivos) cuando Abrir cierre. Después sigue el orden de D-151: Orden (paso 8) y Plantillas.
**Motivo:** el pedido del usuario; además, Abrir define el tipo de app que Plantillas necesita (D-150). Diseño se corta limpio: la tanda 11 está probada (Q-214).
**Consecuencias:** Abrir pasa a `en curso` con su carpeta (`modulos/abrir/`, iteraciones `AB-In`); Diseño, a `en pausa`. Si el usuario quería solo adelantarlo a Plantillas (y no a Diseño), se vuelve a cambiar el orden sin pérdida: nada de Diseño quedó a medio hacer.

## D-154 — La definición de Abrir va como se escribió; la actualización automática arranca prendida
- **Fecha:** 2026-11-19
- **Ámbito:** Abrir (T-80), con el framework
- **Hito o paso:** 10; frente Abrir, paso 2 (Definición)
- **Estado:** vigente

**Contexto:** la definición (`modulos/abrir/definicion.md`) tenía dos partes: el botón para abrir lo que hace cada proyecto y la actualización automática de las apps de escritorio. El usuario preguntó si la actualización gasta uso: no, Iridium corre el script de armar sin IA; la IA solo marca una vez, en `scripts.md`, el tipo de app y cómo se arma.
**Decisión:** opción A de Q-216: la definición va como está, y la actualización automática se prende sola en cada app que marca cómo se arma, apagable por proyecto.
**Motivo:** es lo que pedía T-80 y no hay que acordarse de prenderlo en cada proyecto.
**Consecuencias:** el glosario suma «Lo que abre el proyecto» y «Actualización automática». Sigue la UX (`modulos/abrir/ux.md`); el paso 3 (investigación) se descarta.

## D-155 — La UX de Abrir, con el botón «Ejecutar» y el nombre del proyecto
- **Fecha:** 2026-11-19
- **Ámbito:** Abrir (T-80)
- **Hito o paso:** 10; frente Abrir, paso 4 (UX)
- **Estado:** vigente

**Contexto:** la UX (`modulos/abrir/ux.md`) ponía el botón en el menú de la tarjeta y en la barra del proyecto, y proponía nombrarlo según el tipo («Abrir la app», «Abrir en el navegador», «Abrir en la consola») porque el menú ya tiene **Abrir**.
**Decisión:** Q-217: la UX va como está, con lo que agregó el usuario: el botón se llama **Ejecutar** y el nombre del proyecto («Ejecutar Alfa») para todos los tipos, y lo que pasa (escritorio, navegador o consola) lo dice el detalle al pasar el mouse, con la descripción del script.
**Motivo:** un solo nombre se reconoce en todos los proyectos y no choca con Abrir; el detalle dice lo demás sin ocupar lugar.
**Consecuencias:** `04-ux.md` › W-2 y W-3 suman el botón y Ajustes del proyecto, la actualización automática. Sigue el diseño técnico.

## D-156 — Abrir: la marca en scripts.md, el .exe trabado como app abierta y lo armado en armados.json
- **Fecha:** 2026-11-19
- **Ámbito:** Abrir (T-80), con el framework
- **Hito o paso:** 10; frente Abrir, paso 5 (Diseño técnico)
- **Estado:** vigente

**Contexto:** la definición (D-154) y la UX (D-155) estaban aprobadas; faltaba cómo se construye: cómo se marca en `scripts.md`, cómo sabe Iridium que una app está abierta y con qué commit se armó.
**Decisión:** una línea más en el script, `**Marca:** ejecutar · escritorio` (o `página`, `consola`) y `**Marca:** armar`, con su control. `**Abrir:**` acepta direcciones `http(s)://` para el tipo página. La app está abierta si Windows no deja escribir su `.exe`. El commit armado y cómo terminó cada armado van a `armados.json`, en los datos de Iridium (la primera vez, el `.exe` más nuevo que el último commit cuenta como armado); los logs, en `armados/`. Se arma solo con commits nuevos, sin cambios a medio hacer, sin IA trabajando (Iridium o VS Code en los últimos 10 minutos), con la app cerrada y la actualización prendida, de a uno, escondido y suelto como Actualizar, cortado a los 10 minutos. Se mira cada minuto y al terminar un turno de la IA; la carpeta de código de Iridium queda afuera (D-122). El paso 6 (UI) se descarta: no hay piezas nuevas. Detalle: `modulos/abrir/diseno-tecnico.md`.
**Motivo:** reusa Scripts y el armado de Iridium; el `.exe` trabado es instantáneo y vale aunque la app se abra por fuera; los proyectos del usuario no reciben archivos de Iridium.
**Consecuencias:** el framework suma `**Marca:**` (SKILL.md, plantilla, construcción, pasar al framework) con su control; `config.json` suma `actualizacionApagada`; los datos de Iridium suman `armados.json` y `armados/`. Dos iteraciones: AB-I1 (Ejecutar) y AB-I2 (la actualización automática).

## D-157 — Los proyectos del usuario se marcan desde acá, una vez
- **Fecha:** 2026-11-19
- **Ámbito:** Abrir (T-80)
- **Hito o paso:** 10; frente Abrir, paso 7 (Construcción)
- **Estado:** vigente

**Contexto:** sin la marca de `scripts.md` no se ve **Ejecutar** (Q-218), y ningún proyecto la tenía. Q-219: marcarlos ahora desde este proyecto, que cada uno lo haga su IA o un ítem del menú que se lo pida.
**Decisión:** la IA de Iridium marca ahora, desde acá, los proyectos del usuario que ya tienen algo para usar (Q-219, opción A); los nuevos los marca su IA, como dice el framework. Se marcó la única app de escritorio que se arma dentro de su carpeta (`ejecutar · escritorio` y `armar`, con su commit en ese repo, sin subirlo: un cambio sin commitear frenaría la actualización). Los que no tienen nada para usar o están archivados quedan sin marca. La app que se usa instalada fuera de su carpeta no entra en la marca de hoy (su `.exe` no está en el proyecto): cómo se abre, Q-220.
**Motivo:** se hace una vez y queda; no gasta uso en cada proyecto.
**Consecuencias:** la prueba de AB-I1 y AB-I2 se hace con esa app (Q-221).

## D-158 — La app que se usa instalada se abre y se actualiza sola, con una ruta que empieza con una variable de Windows
- **Fecha:** 2026-11-19
- **Ámbito:** Abrir (T-80), con el framework
- **Hito o paso:** 10; frente Abrir, paso 7 (Construcción)
- **Estado:** vigente

**Contexto:** una app del usuario se usa instalada fuera de su carpeta, y la marca solo abría programas de adentro del proyecto. Q-220: el usuario pidió que Iridium sepa dónde está instalada y la mantenga al día (la opción B, general, o un caso especial si hiciera falta).
**Decisión:** general, sin caso especial. `**Ejecutar:**` (y `**Abrir:**`) aceptan una ruta que empieza con una variable de Windows (`%LOCALAPPDATA%\…`), que Iridium completa en la PC donde corre; con ella Ejecutar abre el programa instalado y la actualización vigila ese `.exe` (si está abierta y su fecha). El script `armar` de una app así arma el instalador y lo corre sin preguntas (`… && instalador\Alfa-instalador.exe /S`). El control marca una ruta fija (con la letra del disco) en lo que abre el proyecto: no sirve en otra PC. Se marcó así la app instalada del usuario, con su commit en ese repo (solo `docs/scripts.md`).
**Motivo:** reusa todo lo de AB-I1 y AB-I2: lo único nuevo es dónde está el `.exe`. Una variable vale en cualquier PC; una ruta fija no.
**Consecuencias:** el framework (`SKILL.md` › Los scripts) dice cómo se marca una app instalada. Iteración AB-I3, con su prueba (Q-222). Las rutas con variable en **Abrir:**, que antes decían «No se encuentra», ahora abren.

## D-159 — Iridium se mantiene al día con GitHub sola, y Git hace Commit y subir y Sincronizar
- **Fecha:** 2026-11-20
- **Ámbito:** general (la sección Git, H-16; hito 10)
- **Hito o paso:** 10; a pedido del usuario
- **Estado:** vigente (ajusta D-058 y D-081: Iridium ya no solo mira el git ni solo crea y publica el repositorio)

**Contexto:** el usuario trabaja en dos PC. Un proyecto mostraba cosas que ya habían cambiado: Iridium muestra lo que hay en la carpeta, y nada traía lo que se subió desde la otra PC. Además, cuando el usuario solo responde preguntas no hay commit de la IA, y Git no tenía cómo guardarlas y subirlas, como hace VS Code.
**Decisión:**
1. **Al día sola:** al abrir Iridium (a los 20 segundos), cada cinco minutos y al entrar a un proyecto (si hace más de un minuto que no se miró), Iridium trae lo del remoto de cada proyecto cuya rama está en uno, de a uno. Solo lo pone encima si esta PC no tiene commits propios (`merge --ff-only`): no junta nada y no pisa cambios sin guardar (si chocan, no toca nada y lo dice). No mira un proyecto donde trabaja la IA o que se está armando. No abre la ventana para iniciar sesión: sin sesión, lo dice.
2. **Commit y subir:** en Git, con cambios, un cuadro para el mensaje y el botón **Commit y subir** (**Commit** si el repositorio es solo local). Guarda los preparados o, si no hay, todos los cambios, como VS Code. Sin mensaje, va uno propuesto («Respuesta a Q-10», «Cambios en estado.md y trabajo.md»).
3. **Sincronizar:** debajo de dónde está el repositorio, con lo que falta bajar y subir (↓ ↑): trae, junta lo de las dos PC con un merge y sube. Si las dos cambiaron las mismas líneas, deshace el merge y dice que se lo pida a la IA. Una rama que no está en el remoto, la sube.
4. Commit y subir y Sincronizar esperan a que la IA termine su turno en ese proyecto.
**Motivo:** lo que se hace en una PC tiene que verse en la otra sin pedírselo a nadie; traer solo lo que se pone encima no puede romper nada, y juntar se hace cuando el usuario lo pide. El commit desde Git es el de VS Code, que el usuario ya conoce.
**Consecuencias:** la sesión de GitHub sigue siendo la de git (D-081). La otra PC necesita esta versión de Iridium (Publicar). H-16 suma dos criterios. Probado con repositorios de verdad (`tests/d159-sincronia.test.ts`) y con la app abierta (`i5-git.spec.ts`).

## D-160 — La app instalada se pone al día en la otra PC desde sus versiones publicadas
- **Fecha:** 2026-11-20
- **Ámbito:** Abrir (T-87)
- **Hito o paso:** 10; frente Abrir, paso 7; al procesar Q-223
- **Estado:** vigente

**Contexto:** en la PC con el código, Iridium arma e instala sola la app que se usa instalada (D-158). La otra PC no tiene el código: la versión nueva se publicó y se bajó a mano.
**Opciones (Q-223):** A) que la app se actualice sola al abrirse, desde sus versiones publicadas, como Iridium con D-085 (elegida); B) que Iridium la arme también en la otra PC, con el proyecto clonado ahí; C) dejarlo a mano.
**Decisión:** A. La app suma la pieza que se actualiza desde sus versiones publicadas en GitHub, y su armado en la PC del código la publica después de instalarla.
**Motivo:** sirve para cualquier app del usuario y la otra PC no necesita el código ni herramientas.
**Consecuencias:** T-87 pasa a pendiente, en la ruta de Abrir. Es una pieza para cada app de escritorio que se use en más de una PC: va también como receta del framework (frente Plantillas, D-150).

## D-161 — Cada versión publicada trae sus piezas: las copias bajan solo la app si Electron y Claude Code no cambiaron
- **Fecha:** 2026-11-20
- **Ámbito:** Compartir (T-37; precisa D-085)
- **Hito o paso:** 10; frente Compartir, a pedido del usuario («Achicar el .zip de cada versión»)
- **Estado:** reemplazada por D-171 (el instalador baja solo lo que cambió con su `.blockmap`)

**Contexto:** el `.zip` de cada versión pesaba 296 MB. Medido: Electron son unos 330 MB sin comprimir (el programa, 235), el Claude Code que viaja con Iridium 285 MB y el código de Iridium solo 11 MB. Comprimir más (xz) lo dejaba en 215 MB, tardaba cuatro minutos y el Explorador de Windows de algunas PC no lo abre. Electron y Claude Code solo cambian cuando se actualizan a propósito; el programa `Iridium.exe` cambia en cada armado, pero solo en 64 caracteres: la huella de `app.asar` que electron-builder le graba.
**Decisión:** lo eligió la IA para cumplir el pedido:
1. **Las piezas:** la app armada se parte en tres, Electron, Claude Code y la app. `pnpm publicar` guarda la huella de cada una en `resources/piezas.json` (la del programa, con esos 64 caracteres en ceros; el valor de la versión va aparte) y sube, además del `.zip` completo, `piezas.json` y la pieza de la app sola (`Iridium-<commit>-app.pieza`, unos 2 MB).
2. **La copia compartida** que tiene el mismo Electron y el mismo Claude Code baja solo esas dos cosas, copia el resto de la versión que está usando y le escribe al programa la huella de la app nueva. Antes de dejarla lista compara las huellas de lo armado con las publicadas: si no dan, o si algo falla, baja el `.zip` completo, como antes.
3. **Los idiomas de Chromium:** la app trae solo español (`es`, `es-419`) y el inglés de reserva; los otros 52 pesaban 45 MB.
**Motivo:** casi todas las versiones cambian solo el código de Iridium: la copia baja 2 MB en vez de 296, sin cambiar cómo entra la versión (al cerrar, CO-I2) ni lo que hace falta para una primera instalación (el `.zip`).
**Consecuencias:**
- El `.zip` completo sigue en cada versión (271 MB) para instalar por primera vez y para cuando cambian Electron o Claude Code; la subida tarda lo mismo que antes.
- Una copia de antes de D-161 no tiene `piezas.json`: su primera versión nueva la baja completa y desde la siguiente baja solo la app.
- Pruebas: `tests/d161-piezas.test.ts`, con un GitHub falso (solo la app, Claude Code cambiado, una copia sin huellas y una pieza rota). Verificado con dos armados reales: Electron y Claude Code dieron la misma huella y la copia quedó idéntica byte a byte a la versión publicada.

## D-162 — Diseño vuelve antes del paso 8 de Abrir
- **Fecha:** 2026-11-20
- **Ámbito:** frentes Diseño y Abrir
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente (cambia el orden de D-153)

**Contexto:** D-153 dejó Diseño en pausa hasta cerrar Abrir. Abrir tiene sus tres iteraciones probadas (Q-221, Q-222) y le faltan el paso 8 (calidad) y T-87 (la otra PC). El usuario pidió «Pasar el resto de las secciones a las piezas» del frente Diseño: «Sigamos con eso».
**Decisión:** Diseño vuelve a `en curso` con DI-I3, tanda 12 (Archivos), y sigue tanda por tanda (Git, Scripts, Ajustes, la Cabecera compartida). Abrir queda `en pausa` entre la construcción y la calidad; su paso 8 y T-87 vuelven cuando cierre DI-I3 o cuando el usuario lo pida. Después sigue el orden de D-151: Orden (paso 8) y Plantillas.
**Motivo:** el pedido del usuario. Abrir se corta limpio: todo lo construido está probado y su paso 8 no tiene nada empezado.
**Consecuencias:** en `estado.md` › Módulos, Diseño `en curso` y Abrir `en pausa`. Las preguntas de Abrir y Git que esperan prueba (Q-224) siguen abiertas.

## D-163 — Las pruebas no corren solas después de cada turno
- **Fecha:** 2026-11-20
- **Ámbito:** el framework y la forma de trabajar de la IA
- **Hito o paso:** 10, Q-230
- **Estado:** vigente

**Contexto:** el usuario propuso que Iridium corra las pruebas al terminar cada turno de la IA y solo avise si fallan (T-91). Medido en `research/costo-de-pruebas.md`: son el 14 % de los pasos, pero la verificación final encuentra algo en el 45 % de las conversaciones, y esperar no gasta (lo caro son los pasos).
**Decisión:** no se hace. La IA sigue verificando antes de hacer el commit, subir y dejar la prueba. Ordenar cómo corre las pruebas (un comando de cierre, sin segundo plano) queda como idea aparte, T-92, para aprobar o rechazar.
**Motivo:** el usuario prefirió dejarlo como está. Con la idea, el commit, la subida y la prueba saldrían antes de saber si funciona, casi la mitad de las veces con algo roto, por un ahorro de 2–5 % de los pasos.
**Consecuencias:** T-91 `descartado`; T-92 `nueva`.

## D-164 — El detalle del uso es solo el uso
- **Fecha:** 2026-11-21
- **Ámbito:** frentes Arranque y Diseño
- **Hito o paso:** 10, R-99 y R-100
- **Estado:** vigente (cambia AR-2 y AR-3 de `modulos/arranque/ux.md`)

**Contexto:** el detalle del uso (abajo a la derecha) mostraba, además de las dos ventanas y el ritmo, el último arranque con sus anteriores de la semana y la nota «Lo usan todas las sesiones juntas. Leído recién.». El usuario los marcó con F8: «esto está demás» y «slop».
**Decisión:** el detalle muestra la ventana de 5 horas, la semana y el ritmo. Lo que hizo el arranque queda en el aviso al volver (con «y N más», que ahora despliega los demás en el mismo aviso), en la pestaña y en la línea de la conversación.
**Motivo:** el pedido del usuario; el arranque ya se ve en tres lugares.
**Consecuencias:** fuera la línea del arranque y la nota; los criterios de AR-2 y AR-3 sobre el detalle del uso quedan sacados.

## D-165 — El frente Paridad: el chat de Iridium como el de Claude, sin atarlo a Claude
- **Fecha:** 2026-11-21
- **Ámbito:** general (frente Paridad y la frontera del motor)
- **Hito o paso:** 10, a pedido del usuario (T-96)
- **Estado:** vigente

**Contexto:** el usuario pidió un frente para que el chat de Iridium tenga lo que tiene el de Claude: comandos con «/», adjuntar archivos y fotos, pegar fotos y que un texto largo pegado vaya como archivo (T-96, con la captura del + de Claude). Pidió además no integrarlo tan a fondo: más adelante podrían entrar Codex u otros agentes, sin programarlo ahora.
**Decisión:** se abre el frente **Paridad** (sección, prefijo `PA`), `pendiente` en el paso 1 (propuesta). Lo que el chat ofrece se escribe en palabras de Iridium y pasa por la frontera del motor (D-007, D-025): el compositor arma «texto + adjuntos» y le pregunta al motor qué sabe hacer (qué comandos tiene, si acepta imágenes); la frontera lo traduce a Claude. Un motor que no tenga algo, no lo muestra.
**Motivo:** es lo que más se usa todos los días y lo que más se nota que falta. Escribirlo contra la frontera deja la puerta abierta a otros agentes sin programarlos ahora.
**Consecuencias:** `modulos/paridad/`; T-96 `pendiente` en este frente. Cuándo empieza y qué entra, en Q-237 a Q-239.

## D-166 — Paridad va después de DI-I3, con los cuatro pedidos y Capacidades como su segunda parte
- **Fecha:** 2026-11-21
- **Ámbito:** frentes Paridad, Capacidades, Orden, Abrir y Plantillas
- **Hito o paso:** 10, Q-237 a Q-239
- **Estado:** vigente (cambia el orden de D-151 y D-162; Capacidades deja de ser un frente aparte, D-102)

**Contexto:** con el frente Paridad abierto (D-165) quedaban cuándo empieza, qué entra del chat de Claude además de lo pedido y si Capacidades (T-28: plugins, usar la PC y el navegador desde las sesiones) va junto o aparte.
**Decisión:** Paridad empieza al cerrar DI-I3, antes del paso 8 de Orden, el de Abrir y Plantillas (Q-237, A). Entran solo los cuatro pedidos: comandos con «/», adjuntar con el +, pegar fotos y el texto largo como archivo; mencionar archivos con «@» y dictar con el micrófono quedan como ideas (Q-238, A: T-97; el dictado ya era T-57). Capacidades entra en Paridad como su segunda parte, después de los cuatro (Q-239, B).
**Motivo:** es lo que más se usa todos los días. El usuario prefirió tener en un solo frente todo lo que separa a Iridium de Claude, el chat y lo que pueden hacer las sesiones.
**Consecuencias:** la fila Capacidades sale de `estado.md` › Módulos; T-28 pasa al frente Paridad. La ruta de Paridad suma la segunda parte. La fila después de DI-I3: Paridad, Orden (paso 8), Abrir (paso 8 y T-87), Plantillas.

## D-167 — La lista de «/» esconde los comandos que pisan a Iridium y los de la terminal
- **Fecha:** 2026-11-21
- **Ámbito:** frente Paridad
- **Hito o paso:** 10, Q-243 y Q-244
- **Estado:** vigente

**Contexto:** el spike S-5 mostró que el motor da 86 comandos: 53 de Claude Code y 33 de skills y complementos (`research/comandos-y-adjuntos-del-motor.md` › 2. Mandar un comando). Algunos de Claude Code cambian lo que la barra de Iridium muestra (el modelo, el esfuerzo, el tono, la conversación) y otros solo tienen sentido en la terminal.
**Decisión:** la lista de «/» muestra todos menos dos grupos (Q-243, A): los que pisan lo que Iridium maneja (`/model`, `/effort`, `/fast`, `/output-style`, `/clear`, `/context`, `/usage`) y los que no sirven fuera de la terminal o están retirados (`/color`, `/focus`, `/heapdump`, `/__remote-workflow`, `/workflow-launch-exec`, `/agents`, `/extra-usage`). Quién esconde qué lo dice el motor, no el compositor (D-165). Con eso, la definición de Paridad queda aprobada tal como está (Q-244, A).
**Motivo:** lo que queda funciona y la barra de Iridium no muestra algo falso; cada cosa se cambia en un solo lugar.
**Consecuencias:** paso 2 de Paridad `hecho`; sigue la UX, que decide qué pasa si uno de los escondidos se escribe a mano.

## D-168 — La UX de Paridad, aprobada: un comando escondido escrito a mano no se manda y dice dónde está en Iridium
- **Fecha:** 2026-11-21
- **Ámbito:** frente Paridad
- **Hito o paso:** 10, Q-246 y Q-247
- **Estado:** vigente

**Contexto:** la UX de Paridad (`modulos/paridad/ux.md`, PA-1 a PA-6, con cuatro maquetas en Diseño › Paridad) dejó abierto qué pasa si se escribe a mano uno de los comandos que la lista de «/» esconde (D-167): mandado, Claude cambia el modelo o empieza otra conversación por fuera de Iridium.
**Decisión:** la UX queda aprobada como está (Q-247, A). Un comando escondido escrito a mano no se manda: una línea arriba del cuadro dice dónde está eso en Iridium y, si hay, el botón que lo hace («`/clear`: en Iridium, otra conversación se empieza con Nueva»); Enter no hace nada mientras está la línea (Q-246, A).
**Motivo:** la barra de Iridium nunca muestra algo falso y la línea enseña dónde está cada cosa; Iridium no tiene que traducir comandos ni seguir una conversación que empezó Claude.
**Consecuencias:** paso 4 de Paridad `hecho`; `04-ux.md` › W-12 suma el +, la lista de «/» y los adjuntos. Sigue el diseño técnico, con la lista de escondidos y su línea del lado del motor (D-165).

## D-169 — Paridad: el motor dice qué sabe hacer, los adjuntos van con marcas de Iridium y las fotos pegadas en los datos
- **Fecha:** 2026-11-21
- **Ámbito:** general (frente Paridad)
- **Hito o paso:** 10; frente Paridad, paso 5 (Diseño técnico)
- **Estado:** vigente

**Contexto:** la definición (D-167) y la UX (D-168) estaban aprobadas; faltaba cómo se construye: qué pide Iridium a la frontera del motor, cómo viajan y se guardan los adjuntos y cómo se leen del historial.
**Decisión:** la frontera suma `capacidades()` (comandos, fotos con sus límites y la tabla de escondidos con qué pisa cada uno), `comandos(carpeta)` (sin gastar) con el evento `comandos`, y `enviar` con texto y fotos. Lo de Iridium va dentro del texto con marcas propias (`<iridium-pegado>`, `<iridium-archivos>`), que el historial reconoce; al leerlo, los comandos mandados y su respuesta se traducen. La frase de cada escondido es de Iridium, no del motor; un escondido se frena en la ventana y en la app. Un comando va primero, con las citas después y sin el aviso de «te detuve». Los adjuntos sin mandar son rutas; las fotos pegadas, archivos en `pegadas/` de los datos de Iridium; `escritos.json` pasa a la versión 2. Las fotos se leen y se achican en el proceso principal con `nativeImage`, sin dependencias nuevas. Tres iteraciones: PA-I1 (comandos), PA-I2 (archivos y fotos), PA-I3 (texto pegado). Detalle: `modulos/paridad/diseno-tecnico.md`.
**Motivo:** todo lo de Claude queda en la frontera y lo de Iridium sirve igual con otro motor; las marcas hacen que el historial muestre lo mismo que se mandó; `escritos.json` no se llena de fotos.
**Consecuencias:** `05-arquitectura.md` › La interfaz `Motor` y Modelo de datos, al día. Sigue el paso 6 (las tres piezas nuevas de `ux.md`). Queda para la prueba real: los límites de una foto, un comando con una foto y `commands_changed`.

## D-170 — La Ficha (PZ-16) y el menú arriba del compositor entran al design system
- **Fecha:** 2026-11-21
- **Ámbito:** general (frente Paridad)
- **Hito o paso:** 10; frente Paridad, paso 6 (UI)
- **Estado:** vigente

**Contexto:** la UX de Paridad (D-168) pidió tres piezas que el sistema no tenía: la ficha de adjunto con miniatura, el menú arriba del compositor y el borde de soltar archivos.
**Decisión:** la **Ficha** es una pieza nueva, PZ-16 (archivo, foto, no va, en un mensaje mandado), en las dos hojas de piezas; al construir Paridad, «Sobre la skill…» y las citas del compositor pasan a ella. El **Menú** (PZ-8) suma abrirse arriba del compositor (`.arriba`) y tomar su ancho (`.ancho`). **Soltar** no es pieza: es un estado de la conversación (`soltando`), con su maqueta `paridad-soltar.html`. Las maquetas de Paridad ya no tienen estilos propios salvo el dibujo de la captura de muestra.
**Motivo:** la ficha se repite (el compositor y cada mensaje mandado) y reemplaza a la de las citas; el borde de soltar solo existe en la conversación.
**Consecuencias:** `piezas.css` (maquetas y app), `DESIGN.md`, `06-ui.md`, `modulos/diseno/ux.md` › Las piezas y el control de estilos (17 bloques, `ficha` y `fichas` reservadas), al día. Paso 6 de Paridad `hecho`; sigue la construcción, después de la tanda de la ronda de UX.

## D-171 — Iridium se instala como una app y se actualiza con electron-updater
- **Fecha:** 2026-11-22
- **Ámbito:** Compartir (T-111; reemplaza D-085 puntos 2 y 3 y D-161, y deja sin efecto el aviso de GitHub de Q-123)
- **Hito o paso:** 10; frente Compartir, CO-I10
- **Estado:** vigente (Q-255: A)

**Contexto:** la otra PC usaba una carpeta suelta (`win-unpacked`) con un actualizador hecho para Iridium, que se trabó desde CO-I8 (T-111, CO-I9). El usuario prefiere una app instalada antes que una carpeta portable.
**Decisión:** el usuario eligió el instalador con el actualizador estándar (Q-255: A); los detalles los eligió la IA:
1. **El instalador:** el de electron-builder (NSIS), por usuario y sin pedir permisos de administrador: un doble clic instala en `%LOCALAPPDATA%\Programs\iridium`, con acceso en el escritorio y en el menú Inicio, y queda en «Aplicaciones instaladas» con su desinstalador. Los datos (`%APPDATA%\Centro de Desarrollo`) no se tocan al instalar, actualizar ni desinstalar. Sin firma de código: la primera vez Windows avisa.
2. **Publicar** (`pnpm publicar`): arma el instalador desde la app ya armada (unos 45 s), le pone `resources/app-update.yml` (de dónde se actualiza) y sube a la versión de GitHub el instalador, su `.blockmap` y `latest.yml`. La etiqueta es `v<número>`. Ya no sube el `.zip` ni las piezas.
3. **El número de versión:** cada armado lleva la fecha y la hora, `AAAA.MDD.HMM` (`2026.1122.1700`); lo pone `tools/actualizar.ps1`. electron-updater necesita un número que crezca; la lista de cambios sigue en T-38.
4. **La copia instalada:** electron-updater mira al abrir (a los 20 s) y cada seis horas; baja sola la versión nueva, solo lo que cambió (el `.blockmap`: casi siempre la app, unos 11 MB, porque Electron y Claude Code van guardados sin comprimir dentro del instalador), y muestra el aviso de siempre, «Versión nueva lista · entra al cerrar», con Reiniciar ahora. Entra al cerrar Iridium, sin preguntar nada.
5. **La copia del usuario no cambia** (D-070, D-071, CO-I2): se arma en su PC y entra con el ayudante; nunca trae `app-update.yml`, así que no se actualiza desde GitHub (D-132 punto 2).
6. **Se va** el actualizador propio de las copias compartidas (`version-github.ts`, las piezas de D-161) y el aviso «Iniciá sesión en GitHub» (el repo es público, D-132). Una copia en carpeta que quede no se actualiza más: se instala a mano una vez.
**Motivo:** es el camino de casi todas las apps de Electron, probado por miles; deja menos código propio que se pueda trabar, y la otra persona tiene Iridium como cualquier app.
**Consecuencias:** `electron-builder.yml` con la sección `nsis`; `tools/publicar.ts` y `tools/actualizar.ps1` cambiados; `infra/actualizador.ts` nuevo; `05-arquitectura.md` › Despliegue, `scripts.md` y `herramientas-ia.md` al día. La otra PC instala a mano una vez el instalador.

## D-172 — Lo que cambia archivos espera a que su proyecto esté al día con GitHub
- **Fecha:** 2026-11-22
- **Ámbito:** general (Git, T-114; ajusta D-159 punto 1)
- **Hito o paso:** 10; a pedido del usuario
- **Estado:** vigente (Q-257: A)

**Contexto:** con dos PC, la primera vuelta de D-159 empezaba a los 20 s de abrir y tardaba unos 11 s (7 proyectos con remoto, 1,6 s cada uno); mientras tanto se le podía mandar algo a la IA, que trabajaba sobre archivos viejos y dejaba las dos PC separadas. Arranque tenía el mismo hueco.
**Decisión:** el usuario eligió esperar por proyecto (Q-257: A):
1. La vuelta empieza al abrir, y el proyecto al que se entra pasa primero (unos 2 s).
2. Solo espera lo que cambia archivos: mandarle algo a la IA, Arranque y Commit. Mirar y navegar, nunca. Lo escrito queda en el cuadro con «Poniéndose al día con GitHub…» y sale solo al terminar.
3. Sin conexión, sin sesión o pasados unos 15 s, deja seguir y lo avisa.
**Motivo:** frena solo donde importa y casi no se nota; una espera global crece con cada proyecto.
**Consecuencias:** T-114 `pendiente`; va después de Paridad (D-166).

## D-173 — T-114 va antes de Capacidades, la segunda parte de Paridad
- **Fecha:** 2026-11-22
- **Ámbito:** frente Paridad y general (T-114; ajusta el orden de D-166 y las consecuencias de D-172)
- **Hito o paso:** 10, Q-259
- **Estado:** vigente (Q-259: A)

**Contexto:** con la primera parte de Paridad completa (comandos, adjuntos, fotos y texto pegado) quedaban Capacidades (T-28), larga, con su definición e investigación, y T-114 (D-172), corta, que D-172 había dejado para después de Paridad.
**Opciones (Q-259):** A) primero T-114, después Capacidades (elegida); B) Capacidades ahora, como decía D-166; C) Capacidades al final de la fila, después de Orden, Abrir y Plantillas.
**Decisión:** A. T-114 va ahora; después, la definición de Capacidades.
**Motivo:** con Iridium instalado en la otra PC, T-114 evita que las dos trabajen sobre archivos distintos, y es corta.
**Consecuencias:** la fila queda: T-114, Capacidades (Paridad, segunda parte), Orden (paso 8), Abrir (paso 8 y T-87), Plantillas.

## D-174 — Lo terminado se cierra en el mismo cambio que lo termina, y el control lo vigila
- **Fecha:** 2026-11-22
- **Ámbito:** general: el framework (`SKILL.md` › El trabajo) y el control de la ruta (T-117; D-086, D-145)
- **Hito o paso:** 10, a pedido del usuario (T-117)
- **Estado:** vigente

**Contexto:** el usuario vio ideas que no pasaban de «Aprobada» a «Hecha» (T-117). Iridium muestra bien lo que lee: aprobar pasa la idea a `pendiente`, pero el framework no le pedía a la IA cerrarla al terminarla, y nada lo controlaba. Dos ideas ya construidas seguían abiertas: T-70 (el frente Arranque, hecho el 2026-11-21) y T-96 (la primera parte de Paridad, el 2026-11-22). Ninguna perdió su `Idea:`.
**Decisión:** el framework pide cerrar un `T-n` en el mismo cambio que lo termina, en especial al marcar `[x]` el último paso de la ruta que lo nombra y al pasar a `hecho` el frente que nació de él (el `T-n` de su `**Tipo:**` o de su fila en `## Módulos`). El control de la ruta avisa de las dos cosas: un `T-n` abierto que las rutas solo nombran en pasos `[x]`, y el `T-n` abierto de un frente `hecho`. Es un error de formato que se repite: va al framework y al control, no a un parche (D-086).
**Motivo:** cerrarlo a mano no evita la próxima vez; con el aviso al final del turno, la IA lo corrige en el momento. Las dos señales no dan avisos de más en los documentos de hoy: solo T-70 y T-96.
**Consecuencias:** `core/control/ruta.ts` suma los dos avisos (pruebas en `tests/ma1-ruta.test.ts`); el origen de un frente se lee en un solo lugar (`origenDeFrente`, `core/ruta.ts`), el mismo que usa el Mapa. T-70 y T-96 pasan a `hecho`; T-117, hecho.

## D-175 — Se abre el frente Frentes: la IA avanza sola por tamaño, y el Mapa pasa a ser Frentes
- **Fecha:** 2026-11-22
- **Ámbito:** el frente nuevo Frentes (T-112, T-113), el Arranque (D-146, D-149) y el Mapa (D-138, D-139)
- **Hito o paso:** 10, Q-262 (respondida en el chat)
- **Estado:** vigente

**Contexto:** el usuario quiere que la IA avance sola en lo que no lo necesita y drenar la cuota (le queda el 83 % de la semana, que se reinicia el martes 2026-11-24 a la noche), sin empezar algo grande con poca cuota; y el Mapa sigue sin responder «qué sigue». Pensado en el chat en dos vueltas (`trabajo.md` › T-113); Q-261 quedó reemplazada por Q-262.
**Decisión:** se abre el frente Frentes, antes de Capacidades (Paridad queda en pausa). Primero el motor: la IA marca en la ruta el tamaño (chico, mediano, grande) y si sigue sola; Iridium arma la fila en su propio JSON y el Arranque toma pasos mientras se cumplen las condiciones que elige el usuario (por defecto, drenar todo), con interruptores por proyecto y por frente. Después, con maquetas, el Mapa pasa a ser Frentes: tarjetas por frente a la izquierda (lo más reciente arriba), el mapa de tareas reales al centro y las preguntas del frente en su lugar, sin repetir su nombre.
**Motivo:** el motor primero aprovecha la cuota de esta semana; la marca va en la ruta y no en un JSON que escriba la IA para no tener dos lugares que se desfasan (como las ideas en T-117).
**Consecuencias:** `modulos/frentes/` (propuesta, definición y ruta); el formato de la ruta, su lector y el control cambian juntos (D-086); T-112 y T-113 pasan a `en curso` en el frente Frentes. La definición espera Q-263.

## D-176 — La definición de Frentes queda aprobada, con lo chico antes que el frente en curso
- **Fecha:** 2026-11-22
- **Ámbito:** el frente Frentes (`modulos/frentes/definicion.md`)
- **Hito o paso:** 10; frente Frentes, paso 2 (Definición), Q-263
- **Estado:** vigente

**Contexto:** la definición (D-175) dejaba abierto en qué orden toma el trabajo el avance solo.
**Decisión:** aprobada como está escrita; el orden: lo que espera en la Bandeja, después el paso chico más viejo, después el frente en curso.
**Motivo:** va cerrando lo chico, como pidió el usuario, y lo grande avanza con el período recién abierto.
**Consecuencias:** sigue la UX corta del motor y su diseño técnico; después, la construcción (FS-I1).

## D-177 — La UX del motor de Frentes: dónde se prende, dónde se apaga y qué cuenta
- **Fecha:** 2026-11-22
- **Ámbito:** el frente Frentes, parte 1 (`modulos/frentes/ux.md`)
- **Hito o paso:** 10; frente Frentes, paso 4 (UX)
- **Estado:** vigente

**Contexto:** la definición (D-176) fijó qué hace el avance solo; faltaba dónde se toca. El usuario pidió el motor antes del reinicio semanal (martes 2026-11-24), así que la UX se escribe con lo aprobado y se ajusta en la prueba de FS-I1.
**Decisión:** el avance solo se prende en Ajustes › IA, debajo de «Abrir el período de Claude», con sus condiciones (siempre o de una hora a otra, minutos sin usar, % del período libre, % de la semana, tamaños); se apaga por proyecto en Ajustes › Este proyecto y por frente en la cabecera del frente en el Mapa; cada paso que viene muestra en el Mapa su tamaño y si va sola. Lo que hizo se ve como lo del Arranque: la pestaña, la línea de la conversación («para avanzar sola») y el aviso al volver. No repite un paso tomado en las últimas 12 horas que sigue sin hacer.
**Motivo:** usa lugares que el usuario ya conoce y piezas que ya existen (sin maquetas, que quedan para el tablero); lo de las 12 horas evita gastar la cuota en un paso que se traba.
**Consecuencias:** FS-1 a FS-5; el diseño técnico, D-178.

## D-178 — El diseño técnico del motor de Frentes
- **Fecha:** 2026-11-22
- **Ámbito:** el frente Frentes, parte 1 (`modulos/frentes/diseno-tecnico.md`)
- **Hito o paso:** 10; frente Frentes, paso 5 (Diseño técnico)
- **Estado:** vigente

**Contexto:** el motor tiene que tomar pasos con las condiciones de D-176 y D-177 sin pisarse con el Arranque ni con el usuario.
**Decisión:** las marcas (`chico`, `mediano`, `grande`, `sola`) van en el paréntesis final del paso, con los códigos; el control avisa una palabra parecida, dos tamaños o un `sola` sin tamaño. Un motor aparte (`AvanceSolo`) mira cada minuto, con el avance prendido, condiciones que no tocan el disco, y recién entonces lee el uso y arma la fila. Lo disponible es lo libre del período (100 con el período cerrado) menos lo que se deja libre. Lo que pasó va a `arranques.json` con el momento `avance`, el paso y el uso de antes y de después. Dos iteraciones: FS-I1 (las marcas, el Mapa, los ajustes y los interruptores) y FS-I2 (el motor y el aviso).
**Motivo:** el Arranque espera un momento fijo; el avance depende de cosas que cambian solas (el uso de la PC, las sesiones), y mirarlas cada minuto en memoria no cuesta. Guardar el uso de antes y de después deja comparar los tamaños más adelante sin otro archivo.
**Consecuencias:** el framework, el lector, el control y sus pruebas cambian juntos (D-086); `config.json`, `arranques.json` y `sesiones.json` suman campos que faltan en los datos de antes.

## D-179 — Los detalles del motor de Frentes al construirlo
- **Fecha:** 2026-11-22
- **Ámbito:** el frente Frentes, FS-I2 (`src/main/core/avance.ts`, `src/main/app/avance.ts`)
- **Hito o paso:** 10; frente Frentes, paso 7 (Construcción)
- **Estado:** vigente

**Contexto:** al construir el motor (D-178) aparecieron cuatro casos que el diseño no decía.
**Decisión:** (1) las respuestas de la Bandeja cuentan como un paso chico también para la casilla «Chicos»: sin ella, el avance no las toma (el Arranque de las 3:00 sí). (2) Lo que tomó el avance solo entra siempre al aviso al volver, sin la regla de los 5 minutos sin usar del Arranque: lo tomó porque el usuario no estaba, aunque haya elegido 1 minuto. (3) Se anota en `arranques.json` antes de abrir la conversación: si abrirla falla, el mismo paso no se reintenta cada minuto, sino a las 12 horas. (4) Las respuestas que ya tomó no se repiten en 12 horas salvo que el usuario responda otra pregunta del mismo proyecto (es trabajo nuevo).
**Motivo:** que el avance no insista con lo que falla, que el usuario vea siempre lo que hizo y que la casilla de tamaños signifique lo mismo para todo lo que toma.
**Consecuencias:** se prueba en `tests/fs2-avance.test.ts` y `tests/e2e/fs2-avance.spec.ts`; si la casilla «Chicos» confunde en la prueba del usuario, se revisa (1).

## D-180 — Lo que el tablero Frentes muestra en cada tarjeta y en el centro
- **Fecha:** 2026-11-22
- **Ámbito:** el frente Frentes, parte 2 (`modulos/frentes/ux.md` › Parte 2)
- **Hito o paso:** 10; frente Frentes, paso 4 (UX)
- **Estado:** vigente

**Contexto:** la definición (D-176) deja la forma exacta del tablero para las maquetas; al dibujarlas hubo que decidir lo chico.
**Decisión:** (1) La tarjeta tiene dos renglones, el nombre y el paso que sigue, para que diez frentes entren sin desplazar; las preguntas, como cuenta ámbar, y el avance solo, como el ícono del robot (o «apagada»), sin texto cuando no hay nada. (2) Las preguntas del frente van arriba del recorrido, porque son lo que frena. (3) El Núcleo es una tarjeta más, con los `T-n` y las preguntas sin frente y su propio interruptor. (4) El interruptor del frente va en la cabecera del centro, no en la tarjeta, para no tocarlo sin querer al elegir. (5) Para el recorrido se dibujan dos formas (A, columnas Hecho · Ahora · Después; B, el camino de hoy con el tamaño y «sola»), y el usuario elige en Q-265.
**Motivo:** que «qué sigue» se lea en la columna sin abrir cada frente, y que el centro responda «qué hace la IA y qué me espera» de este frente.
**Consecuencias:** un token nuevo, `--ancho-frentes` (280 px). Al construir, la tarjeta es la pieza Fila con detalle y, si gana A, la tarea es una pieza nueva para `piezas.css`.
**Ajuste (2026-11-23, T-125):** la cuenta de preguntas va en ámbar solo si alguna frena; si no, gris, como en la grilla y las pestañas (`04-ux.md` › Un número que manda).

## D-181 — El tablero Frentes con la forma B, y lo que se decidió al construirlo
- **Fecha:** 2026-11-22
- **Ámbito:** el frente Frentes, parte 2 (`modulos/frentes/ux.md` › Parte 2; FS-I3)
- **Hito o paso:** 10; frente Frentes, pasos 6 (UI) y 7 (Construcción)
- **Estado:** vigente

**Contexto:** A y B no convencieron (Q-265) y se dibujaron C, D y E; vistas las tres, el usuario volvió a la B (Q-266: «Otro: la B»).
**Decisión:** (1) El tablero es la maqueta B (`diseno/pantallas/frentes-b.html`): las tarjetas a la izquierda y, al centro, el camino del frente elegido (la pieza Camino) con, al pie de cada paso, su código (la iteración o el primer `T-n`), su tamaño y «sola» con el robot, o «Te espera · Q-n» o «En pausa». C, D y E quedan como maquetas descartadas. (2) La sección se llama Frentes (antes Mapa), con el mismo ícono y lugar. (3) Lo que dejaron las maquetas sin decir: el Núcleo va debajo del frente que cambió último, como en la maqueta, y aparece solo si el proyecto tiene frentes y hay algo para él (lo aprobado sin frente o preguntas sin frente; antes de los frentes, el camino son los hitos y las preguntas están en la Bandeja); no tiene interruptor, porque el avance solo no toma nada de él (sus `T-n` no tienen tamaño ni `sola`; las respuestas de la Bandeja las toma igual, por proyecto). (4) El robot de la tarjeta aparece solo si la IA de verdad va a tomar algo de ese frente: el avance solo prendido en Ajustes y en el proyecto, el frente prendido y con un paso `sola` que no espera una pregunta. Con el frente apagado dice «apagada». (5) Una pregunta va a su frente por la línea `Frente:` (el nombre de la tabla o la carpeta); la de un frente por empezar, a esa tarjeta; sin frente, o con uno que el proyecto no tiene, al Núcleo. (6) Las tarjetas son pestañas: las flechas pasan de una a otra (arriba y abajo, y también a los costados).
**Motivo:** el usuario eligió la B después de ver las cinco; lo demás sigue la maqueta y no muestra una promesa que el motor no cumple.
**Consecuencias:** `mapa` suma a cada frente sus preguntas y su fecha, a cada paso su código, y el Núcleo; `modulos/mapa/ux.md` › W-7 queda reemplazado por `modulos/frentes/ux.md` › Parte 2. Las pruebas del Mapa pasan a las tarjetas (`tests/e2e/ma2-mapa.spec.ts`) y el tablero tiene la suya (`tests/fs3-tablero.test.ts`, `tests/e2e/fs3-tablero.spec.ts`).

## D-182 — Las versiones de Iridium se numeran 1.0.x
- **Fecha:** 2026-11-23
- **Ámbito:** el frente Compartir (`modulos/compartir/diseno-tecnico.md` › Iridium instalado); reemplaza el número de D-171
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-121: el número de cada armado era la fecha y la hora (`2026.1123.1404`) y Acerca de le sumaba el código del commit; el usuario pidió algo como 1.0.x. Se decidió en Q-269.
**Decisión:** opción A. (1) El número es `mayor.medio.cambios`: los dos primeros, los del `version` del `package.json` (empieza en 1.0); el último cuenta los commits desde el que cambió ese número, así sube solo con cada cambio y vuelve a 0 cuando sube el del medio. (2) El del medio lo sube la IA al cerrar un frente (1.1.0), en el mismo commit que lo cierra; el primero, solo con el ok del usuario. (3) Acerca de muestra el número y «Armada el …», sin el código del commit.
**Motivo:** prolijo y no hay que acordarse de nada; crece en las dos PC igual, porque sale del historial.
**Consecuencias:** `tools/version.ts` lo calcula para `tools/actualizar.ps1` (`compartido/versiones.ts` › numeroDeVersion). Como 1.0 es más bajo que 2026, una copia instalada con un número de fecha no se actualiza sola: se publica la primera 1.0.x y la otra PC instala esa (Q-256). Una versión anterior armada con `pnpm volver` lleva el número de su commit (puede ser más bajo); en la copia de uso diario no importa, porque no la compara electron-updater.

## D-183 — Iridium suena cuando la IA terminó su trabajo, no en cada turno
- **Fecha:** 2026-11-23
- **Ámbito:** la conversación y Ajustes (`modulos/apariencia/ux.md` › AJ-4); T-52 y T-119
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** el Claude Notifier (una extensión de VS Code ya desinstalada) había dejado sus avisos en la configuración de usuario de Claude Code y sonaban en cada turno de cada sesión, también al dejar pruebas corriendo de fondo. El usuario pidió sacarlo del todo y que Iridium tenga su propio sonido, ligado al trabajo terminado y no a Claude, sin avisos de Windows y con variantes para elegir en Ajustes › Notificaciones.
**Decisión:** (1) Suena cuando un turno termina bien, sin nada corriendo de fondo y después del control (si el control le devolvió algo a la IA, al terminar la corrección): una vez por trabajo terminado. Al dejar pruebas de fondo no suena; suena cuando la IA retoma y termina. (2) No suena si se la detuvo ni si falló. (3) Solo un sonido, sin avisos de Windows. Cuatro para elegir (Campana, Dos notas, Gota, Acorde), armados por la ventana sin archivos; elegir uno lo hace sonar. (4) Prendido al principio con la Campana; con el avance solo, apagado al principio, porque suele ser de noche (se prende aparte). (5) Vale para todas las conversaciones de Iridium, también el chat de Ideas y el de Skills. (6) Iridium no escribe hooks en la configuración de Claude: el sonido vive en Iridium y se va con ella.
**Motivo:** el sonido tiene que decir «ya podés mirar», no «Claude terminó un turno»; y no puede quedar como vestigio fuera de la app.
**Consecuencias:** `core/sonido.ts` decide; la conversación avisa cómo terminó cada turno (`alTerminar`) y el puente manda a la ventana el sonido que toca. `config.json` suma `sonido`. Si Claude Code termina sin retomar después de algo de fondo (raro), no suena. Pruebas: `tests/t52-sonido.test.ts`, `tests/e2e/t52-sonido.spec.ts`. Las Iridium escondidas de las pruebas están mudas (T-124).

## D-184 — Las consolas van adentro de Iridium, como en VS Code
- **Fecha:** 2026-11-23
- **Ámbito:** general: Scripts, el inicio de sesión de Claude y la barra de abajo (T-116)
- **Hito o paso:** 10, Q-272
- **Estado:** vigente

**Contexto:** cada **Ejecutar** de Scripts abre una ventana de consola aparte que queda abierta (D-043), igual que el inicio de sesión de Claude. El usuario pidió tenerlas adentro de Iridium, plegadas para que no ocupen lugar, varias a la vez como en VS Code, con un indicador de que algo corre.
**Opciones consideradas:** A) una consola de verdad, a la que se le escribe y con colores, con la pieza nativa que usa VS Code · B) solo la salida, que se lee pero no se le escribe, sin piezas nativas · C) por ahora no.
**Decisión:** A. (1) Un panel abajo, plegado por defecto, con una pestaña por consola, **Detener** y **Limpiar**; en la barra de abajo, «▶ N corriendo», que lo abre. (2) Los scripts de comando y el inicio de sesión de Claude corren ahí, ya no en ventanas. (3) Armar y Volver siguen corriendo aparte, porque cierran y reemplazan Iridium; el panel muestra su avance leyendo su registro. (4) Lo que corre adentro se cierra con Iridium. (5) Lo primero es probar que la pieza nativa arma bien (la app de uso diario, el instalador y la actualización); si no arma, se vuelve a B y se le avisa al usuario. (6) Va después de la ronda de UX 2 (T-123) y antes de Capacidades (T-28).
**Motivo:** es lo que pidió el usuario, y una consola a la que se le escribe sirve también para lo que espera un Enter o pide iniciar sesión.
**Consecuencias:** se suma una pieza nativa al armado (más riesgo al armar y al actualizar, que se prueba primero). Un `pnpm dev` lanzado desde Iridium se cierra con él. Con `IRIDIUM_OCULTA=1` las pruebas siguen sin mostrar nada.
**Ajuste (2026-11-23, D-185):** el punto 3 cambia: Armar y Volver ya no cierran Iridium (desde CO-I2 solo preparan la versión), así que corren adentro como cualquier script.

---

## D-185 — Cómo se construyen las consolas adentro, y Armar y Volver corren ahí
- **Fecha:** 2026-11-23
- **Ámbito:** general: Scripts, el inicio de sesión de Claude y la barra de abajo (T-116)
- **Hito o paso:** 10, Q-276
- **Estado:** vigente

**Contexto:** con la pieza nativa probada (S-6), la propuesta `cambios/consolas.md` dice qué se ve, cómo se construye y en dos iteraciones. Lo único que se apartaba de D-184 era Armar y Volver: D-184 los dejaba aparte porque «cierran y reemplazan Iridium», pero desde CO-I2 con Iridium abierto solo preparan la versión nueva, que entra al cerrar o con Actualizar.
**Opciones consideradas:** A) Armar y Volver adentro, como cualquier script · B) aparte, como decía D-184, con una pestaña que lee su registro.
**Decisión:** A, con la propuesta tal cual. (1) `infra/consolas.ts` es el único que importa `node-pty`, como `motor/` con el SDK; cada consola es un `cmd` de verdad en la carpeta del proyecto (el mismo intérprete que usaban las ventanas, así los scripts de `docs/scripts.md` se escriben igual), con el entorno de Iridium sin `ELECTRON_RUN_AS_NODE`; lo impreso va a la ventana en tandas cada 16 ms y se guardan las últimas 5000 líneas. (2) La ventana no puede abrir una consola con un comando propio: solo Scripts, Ejecutar, Armar ahora y el inicio de sesión, desde el proceso principal; lo demás (escribir, tamaño, Detener, cerrar, Limpiar) va por el puente validado con Zod. (3) La consola se dibuja con `xterm.js`, con los colores de `tokens.css`; Ctrl+C con algo marcado copia y sin nada corta, como VS Code. (4) Detener, la × y el cierre de Iridium cortan el árbol de procesos (`taskkill /T`), nunca el cierre propio de la pieza (S-6). (5) Una consola sin proyecto (el inicio de sesión) se ve en todos lados; fuera de un proyecto el panel va abajo de toda la pantalla, con todas. (6) Si la pieza no carga, Scripts y el inicio de sesión vuelven a la ventana aparte de siempre. (7) Armado: `node-pty` fuera del archivo comprimido, `npmRebuild: false` y pnpm deja correr su instalación.
**Motivo:** se les puede contestar (Volver pregunta qué versión) y no hace falta una pestaña especial; la única consecuencia es que si se cierra Iridium mientras arma, el armado se corta y el próximo Armar lo rehace (la confirmación al cerrar lo avisa, I-10).
**Consecuencias:** Scripts deja de abrir ventanas. Pruebas: `tests/t116-consolas.test.ts` (las reglas y una consola de verdad), `tests/e2e/t116-consolas.spec.ts` (la app abierta) y `tools/probar-instalador.ts` (la consola en la copia instalada y en la actualizada encima, sin restos al cerrar).

---

## D-186 — Al actualizar, una ventanita con el progreso
- **Fecha:** 2026-11-23
- **Ámbito:** general: Actualizar en la app de uso diario y en las copias instaladas (T-128)
- **Hito o paso:** 10, Q-278
- **Estado:** vigente

**Contexto:** al actualizar, Iridium se cierra y vuelve a abrir sin mostrar nada en el medio (unos 20 a 30 s en la app de uso diario; en la otra PC, lo que tarde el instalador escondido). El usuario pidió ver el progreso.
**Opciones consideradas:** A) una ventanita «Actualizando Iridium…» con su barra, acá y en la otra PC, sin preguntas · B) solo en la otra PC, la ventanita del instalador que ya existe · C) un instalador con asistente completo, también al actualizar.
**Decisión:** A. Mientras se cambia la versión se ve una ventanita chica con «Actualizando Iridium…» y una barra; se cierra sola cuando abre la versión nueva, sin botones ni preguntas. Si la versión no entra, lo dice ahí antes de volver a abrir la de antes.
**Motivo:** se ve que avanza y no suma pasos.
**Consecuencias:** T-128 pasa a pendiente; va después de las consolas (I-10), con T-127 ya hecha.

## D-187 — La ventanita también al cerrar con la X, y cómo sabe en qué paso va
- **Fecha:** 2026-11-24
- **Ámbito:** general: Actualizar y el cierre con una versión lista, en la app de uso diario y en las copias instaladas (T-128)
- **Hito o paso:** 10, Q-280
- **Estado:** vigente

**Contexto:** la maqueta de la ventanita (Diseño › Actualizando Iridium) se veía siempre con Actualizar o Reiniciar ahora. Al cerrar con la X con una versión lista, la versión entraba callada (20 a 30 s en la app de uso diario) y si el usuario abría Iridium en ese rato no sabía que había que esperar.
**Opciones consideradas:** A) también al cerrar: los dos primeros pasos y termina con «Lista: se abre la próxima vez», sin abrir Iridium · B) solo con Actualizar o Reiniciar ahora · C) cambiar cómo se ve.
**Decisión:** A. Al construirla: en la app de uso diario los pasos los escribe el ayudante en un archivo temporal; en una copia instalada la ventanita los saca de mirar el Iridium que se cierra y el instalador. «Abriendo Iridium» termina cuando aparece una ventana de Iridium de esa carpeta, en lugar de que la Iridium nueva lo marque (como decía la propuesta): así funciona también con una versión que no sabe de la ventanita.
**Motivo:** el usuario sabe cuándo puede abrir Iridium; mirar la ventana en vez de esperar una marca no depende de la versión que entra.
**Consecuencias:** T-128 construida (`modulos/compartir/diseno-tecnico.md` › La ventanita). La primera vez que se ve es en la actualización siguiente a la que la trae: la ventanita la lanza la versión que se cierra.

## D-188 — Capacidades: el navegador es el del usuario con la extensión de Claude, y la definición queda aprobada
- **Fecha:** 2026-11-24
- **Ámbito:** Paridad, segunda parte (Capacidades, T-28)
- **Hito o paso:** Paridad, paso 2; Q-282, Q-283 y Q-284
- **Estado:** vigente

**Contexto:** el spike S-8 mostró que los complementos ya cargan en las sesiones pero sus conectores piden iniciar sesión, que Claude Code trae Claude in Chrome y anda en Windows, y que usar la PC, en Windows, Claude Code no lo tiene.
**Opciones consideradas:** para el navegador, A) el del usuario con la extensión «Claude» (Claude in Chrome) · B) uno aparte con Playwright · C) los dos. Para la PC, A) esperar · B) Windows-MCP, de terceros · C) uno propio.
**Decisión:** el navegador, A. El usuario ya tiene la extensión en **Brave**, en su perfil «Lautaro»: Claude Code reconoce Brave además de Chrome y Edge, y en esta PC el puente de Brave ya está registrado; el interruptor va apagado de entrada. La definición de Capacidades queda aprobada (Q-284, A). La PC queda abierta: el usuario pidió averiguar antes si Claude Code la va a traer (Q-283); con lo averiguado se decide en Q-285.
**Motivo:** es lo de Claude, sin instalar nada en Iridium, y usa las cuentas que el usuario ya tiene iniciadas.
**Consecuencias:** sigue la UX de Capacidades (`modulos/paridad/ux.md` › Segunda parte). En la definición, «Chrome» se lee como el navegador del usuario donde está la extensión (Brave en esta PC); que ande con Brave de punta a punta se prueba en la construcción.

## D-189 — La PC con Windows-MCP, y cómo se construyen las Capacidades
- **Fecha:** 2026-11-24
- **Ámbito:** Paridad, segunda parte (Capacidades, T-28)
- **Hito o paso:** Paridad, pasos 4 y 5; Q-285 y Q-286
- **Estado:** vigente

**Contexto:** usar la PC no llega a Claude Code en Windows ni, por pedir una sesión interactiva, al Agent SDK (`modulos/paridad/investigacion.md` › La PC). S-8 mostró además que apagar un conector con `toggleMcpServer` queda guardado en la configuración de Claude Code de la carpeta.
**Opciones consideradas:** para la PC, A) Windows-MCP con su interruptor · B) esperar · C) uno propio. Para apagar, `toggleMcpServer` o una negación por sesión.
**Decisión:** la PC, A (Q-285): Windows-MCP instalado una vez como herramienta con uv, que Iridium suma solo a sus sesiones con el interruptor prendido, sin PowerShell, archivos ni registro y sin su aviso de uso. La UX de Capacidades, aprobada (Q-286). Apagar un conector es de Iridium: `config.json` y `deniedMcpServers` en cada sesión. El navegador, con `--chrome`. Conectar, en la consola de adentro con `claude "/mcp"`; los de claude.ai, en su página. Tres iteraciones: PA-I4 (ver y apagar), PA-I5 (el navegador) y PA-I6 (la PC).
**Motivo:** lo que se prende en Iridium no cambia cómo anda Claude Code en VS Code ni en la terminal, y lo que puede hacer daño va apagado hasta que el usuario lo prende.
**Consecuencias:** `modulos/paridad/diseno-tecnico.md` › Segunda parte; `05-arquitectura.md` (la frontera y `config.json`) y `04-ux.md` › W-17, al día. Sin piezas nuevas: el paso 6 no hace falta. Sigue PA-I4.

## D-190 — Conectar con `claude mcp login`, y los conectores sin configurar
- **Fecha:** 2026-11-24
- **Ámbito:** Paridad, segunda parte (Capacidades, T-28)
- **Hito o paso:** Paridad, paso 7 (PA-I4)
- **Estado:** vigente

**Contexto:** D-189 › 3 pedía probar primero que `claude "/mcp"` iniciara sesión desde la consola de adentro. Probado con la misma pieza de consola: el Claude Code que trae Iridium, abierto así, muestra antes la bienvenida (elegir colores, las notas de seguridad) y pregunta si confiar en la carpeta. Además, la lista real trae conectores de complementos sin dirección (Gmail y Calendar de engineering y design, «No URL configured»), que Claude Code da como fallados.
**Opciones consideradas:** `/mcp` con sus pantallas · `claude mcp login "<conector>"` · para los de claude.ai, su página.
**Decisión:** Conectar corre `claude mcp login "<conector>"` en la consola de adentro, que abre el navegador y espera la vuelta, sin pantallas antes; vale también para los de claude.ai (su página dice «conectado» a conectores que las sesiones del SDK ven sin sesión: el inicio lleva `product_surface=sdk-ts`). Los sin dirección dicen «sin configurar», sin botón, y los apagados en Claude Code, «apagado en Claude Code». Los interruptores se guardan como cualquier preferencia, sin un canal propio.
**Motivo:** un paso menos y nada que el usuario tenga que contestar en una consola; y no mostrar como falla lo que no tiene arreglo desde Iridium.
**Consecuencias:** `modulos/paridad/diseno-tecnico.md` (decisión 3, Datos, Qué expone, Conectar) y `ux.md` (los estados), al día. Que el inicio de sesión termine bien y la sesión de Iridium vea el conector lo prueba el usuario en Q-287.

## D-191 — La versión en uso se publica sola en GitHub
- **Fecha:** 2026-11-24
- **Ámbito:** general (frente Compartir; precisa D-085 y D-171)
- **Hito o paso:** 10, a pedido del usuario (T-132)
- **Estado:** vigente

**Contexto:** la otra PC se actualiza desde las versiones publicadas en GitHub (D-171), pero publicar era `pnpm publicar` a mano: el 2026-11-24 la publicada era la 1.0.14 y el usuario usaba la 1.0.24. El usuario: «mejor que siempre se suba a GitHub lo último, tal como lo que yo uso».
**Opciones consideradas:** publicar cada versión en cuanto entra en uso · publicar una vez por día · seguir a mano.
**Decisión:** la app de uso diario publica sola la versión que está usando, cinco minutos después de abrir, con `tools/publicar.ts --commit <el de la versión>`, suelto y escondido (lo que escribe queda en `release/publicar.log`). No publica una versión armada con cambios sin commitear (ningún commit la describe) ni una que ya está publicada; si no pudo (sin internet), lo reintenta pasadas seis horas. Las copias instaladas nunca publican.
**Motivo:** lo publicado es siempre lo que el usuario usa, sin acordarse de nada; la otra PC baja solo lo que cambió (unos MB).
**Consecuencias:** cada versión sube su instalador entero (unos 220 MB) a GitHub, en segundo plano. Una versión puesta con `pnpm volver` tiene un número menor: si ya estaba publicada no se repite, y la otra PC no vuelve atrás sola. `pnpm publicar` sigue para hacerlo ya.

## D-192 — En GitHub quedan las últimas 5 versiones y cada versión nueva dice qué trae
- **Fecha:** 2026-11-24
- **Ámbito:** general (frente Compartir; precisa D-191)
- **Hito o paso:** 10 (Q-290)
- **Estado:** vigente

**Contexto:** con D-191 cada versión en uso se publica, unos 220 MB cada una, y quedaban todas; al abrir una versión nueva no se veía qué traía. Al revisarlo apareció además que la publicación sola no había corrido nunca: la versión se armaba con «cambios sin commitear» porque contaban los archivos de `docs/` (una respuesta del formulario, por ejemplo), que no van en la app.
**Opciones consideradas:** A) que Acerca de diga qué versión está publicada · B) borrar solas las versiones viejas y dejar las últimas 10 · C) un aviso con lo que trae una versión nueva · D) nada. El usuario eligió B y C.
**Decisión:** B: después de publicar, `tools/publicar.ts` borra de GitHub las versiones publicadas que pasan de las 10 más nuevas (por fecha de publicación, también las de antes de D-182); la etiqueta queda. C: cada versión lleva sus últimos 40 commits; la primera vez que se abre en una PC (la de uso diario o una copia instalada), el aviso de la esquina «Iridium se actualizó a 1.0.x» muestra la primera frase de cada commit desde la última versión vista ahí (el mensaje entero al pasar el mouse) y Listo lo cierra; lo visto se anota en `novedades.json`. La primera vez en una PC no avisa. Y los cambios en `docs/` ya no cuentan como «sin commitear» al armar.
**Motivo:** GitHub no se llena con versiones que nadie va a bajar, y lo que trae cada versión se ve sin abrir un archivo; los commits ya dicen qué cambió en palabras del usuario.
**Consecuencias:** la primera frase de cada commit tiene que decir qué cambió para el usuario, no solo el código de la iteración. Una copia instalada en una versión borrada baja la próxima entera (no solo lo que cambió).
**Ajuste (2026-11-25, Q-291):** probado, todo bien; el usuario pidió bajarlas a 5 (`VERSIONES_PUBLICADAS`).

## D-193 — El avance solo revisa ideas y frentes, y un frente solo se pausa si lo pide el usuario
- **Fecha:** 2026-11-25
- **Ámbito:** el frente Frentes (T-135, T-136), el framework y el orden de los frentes (precisa D-166, D-175 y D-176)
- **Hito o paso:** 10 (Q-293)
- **Estado:** vigente

**Contexto:** los frentes parados nunca entraban al avance solo: sus pasos no tenían tamaño ni `sola` (se marcaban solo al trabajar el frente, D-175), los `T-n` del Núcleo no estaban en ninguna ruta, lo mediano y lo grande solo salía del frente en curso, y nada le avisaba a la IA de las ideas nuevas (`trabajo.md` › T-136).
**Opciones consideradas:** A) una revisión chica dentro del avance solo · B) solo avisarle a cada conversación las ideas nuevas · C) marcar todo a mano una vez. El usuario eligió A y agregó: un frente se para solo si lo hablan o con su interruptor (la IA no frena frentes sin consultar), y la idea es maximizar el trabajo disponible, dejando pasos en todos los frentes cuando se pueda; no cuando un frente depende de otro o lo que cambie en otro obligaría a rehacerlo.
**Decisión:** (1) **La revisión:** después de la Bandeja, si un proyecto tiene ideas `nueva` sin evaluar, pasos `[ ]` sin tamaño en frentes que no están en pausa ni hechos, o `T-n` del Núcleo pendientes sin tamaño, el avance solo abre una conversación «Avance solo: revisión», como un paso chico, a lo sumo una por día y proyecto y con hasta 10 ideas y 10 `T-n` del Núcleo por vez (los más viejos; el resto, al día siguiente). La IA no hace el trabajo: evalúa cada idea con una línea `Evaluada el AAAA-MM-DD: …` (sin cambiarle el estado: aprobar es del usuario), pone tamaño (y `sola` si puede) a cada paso y a cada `T-n` del Núcleo, y suma pasos a los frentes que no tienen. Lo revisado queda escrito en los documentos (la línea, el tamaño), así que no se vuelve a revisar. (2) **El Núcleo:** un `T-n` sin frente lleva `Tamaño: chico` (o `chico, sola`) en su línea de datos y el avance solo lo toma como un paso más. (3) **Lo mediano y lo grande** sale de cualquier frente que no esté en pausa (el en curso primero) y del Núcleo; un frente hecho al que le queda algo por hacer en su ruta también entra. (4) **En pausa** es solo lo que pidió el usuario; el avance solo no toca un frente en pausa. El orden entre frentes (D-166) dice qué va primero cuando trabajan juntos, no frena a los demás: Orden, Abrir y Diseño pasan a en curso.
**Motivo:** el avance solo tiene más para tomar sin que el usuario prepare nada, y lo que la IA no puede hacer sola queda dicho en el paso, no frenado en silencio.
**Consecuencias:** el framework, los lectores de la ruta y de `trabajo.md`, el control y sus pruebas cambian juntos (D-086); la revisión gasta un poco de cuota por proyecto y día. FS-I4 en el frente Frentes.

## D-194 — El avance solo no arranca lo chico con el período casi gastado y espera si se queda sin uso
- **Fecha:** 2026-11-25
- **Ámbito:** el frente Frentes, el motor del avance solo (precisa D-178 › 3)
- **Hito o paso:** 10 (lo que reportó el usuario el 2026-11-25: «varias sesiones automáticas quedaron en falló»)
- **Estado:** vigente

**Contexto:** la noche del 2026-11-25 el avance solo abrió tres pasos chicos con el período al 95 y 99 % y los tres fallaron por el uso agotado. Lo chico podía arrancar con algo libre (más de 0), pero gastó de 3 a 13 % cada vez; y al cortarse una sesión el uso leído seguía diciendo 99 % sin marcarlo agotado, así que el motor abría la siguiente enseguida. Cada paso fallado quedaba «tomado» por 12 horas.
**Opciones consideradas:** A) solo pedirle al usuario que suba «Deja libre» · B) un mínimo propio para lo chico y esperar a que se libere el período cuando una sesión se queda sin uso.
**Decisión:** B. Lo chico pide más de 10 % libre (además de lo que el usuario deja libre). Si una sesión se corta por el uso agotado, el avance solo no toma nada hasta la hora en que se libera (sin la hora, media hora), ese paso no cuenta como tomado y se retoma después, y el aviso al volver dice «se quedó sin uso, sigue cuando se libere» en ámbar, no «falló».
**Motivo:** una sesión que arranca sin lugar para terminar no avanza nada y gasta el paso por 12 horas; con los 10 % la mayoría de lo chico entra, y si igual se corta, se retoma sola.
**Consecuencias:** con el período por encima del 90 %, el avance solo espera al período siguiente. Si con más noches lo chico sigue gastando más de 10, se sube (T-122 compara tamaños y gasto).

## D-195 — Apagar la PC al terminar: un botón en la conversación que no pasa por la IA
- **Fecha:** 2026-11-25
- **Ámbito:** la conversación y Ajustes › Notificaciones (`modulos/apariencia/ux.md` › AJ-5); T-134
- **Hito o paso:** 10 (idea del usuario T-134, aprobada; pidió implementarla el 2026-11-25)
- **Estado:** vigente

**Contexto:** para irse con la IA trabajando, el usuario le pedía a Claude que apagara la PC al terminar; a mitad de un trabajo no había forma sin interrumpirla o mandarle otro mensaje, que gasta uso y ensucia el contexto. Pidió un botón, que se muestra o no desde Ajustes, que lo haga Iridium sola con la misma detección de «terminó» que usan el sonido y la actualización automática.
**Decisión:** (1) Ajustes › Notificaciones › «Apagar la PC al terminar» muestra un botón de encendido al lado de Enviar (escondido al principio). (2) Tocarlo lo arma («Se apaga al terminar»); tocarlo de nuevo lo desarma. Vale para Iridium entera, no para una conversación: espera a que ninguna IA de ningún proyecto trabaje ni espere lo que dejó de fondo (lo mismo que mira la actualización automática); las consolas corriendo (un servidor que no termina nunca) no lo frenan. (3) Con todo quieto, un aviso abajo a la derecha cuenta un minuto con **No apagar**; si una IA vuelve a trabajar en ese rato, la cuenta se corta y espera de nuevo. Armado con todo quieto, no cuenta: espera a que alguna IA trabaje y termine (corregido con Q-296: «es un botón de apagado luego de que la IA acabe de trabajar», así se arma antes de escribir el pedido). (4) Al terminar la cuenta, Iridium le pide a Windows que apague en un minuto (con su propio aviso) y se cierra como siempre, así guarda lo suyo y la versión lista entra antes del apagado. Windows cierra los demás programas sin preguntar: si uno quedara pidiendo guardar, la PC no se apagaría nunca; el aviso lo dice. (5) Mientras está armado, el avance solo no toma nada nuevo. (6) No se recuerda al cerrar Iridium. (7) En las pruebas nunca apaga: `IRIDIUM_APAGAR` lo anota en un archivo.
**Motivo:** es para irse de la casa: tiene que funcionar sin nadie mirando, sin gastar uso y sin cortar a otra IA que siga trabajando; el minuto de aviso es para el caso de que el usuario siga ahí.
**Consecuencias:** `app/apagar.ts` decide, `infra/apagar-pc.ts` llama a `shutdown`; la conversación suma `ocupadas()` y el avance solo `quieto`. `config.json` suma `botonApagar`. Pruebas: `tests/t134-apagar.test.ts`, `tests/e2e/t134-apagar.spec.ts`. El apagado de verdad lo prueba el usuario (Q-296). Los mensajes «en cola» que el usuario mencionó en la idea son otra cosa (T-138).

## D-196 — Los pedidos a la IA desde una sección quedan citados en la conversación
- **Fecha:** 2026-11-25
- **Ámbito:** toda la app: cada botón de una sección que le pide algo a la IA (Diseño, Ideas, Revisión y lo que venga)
- **Hito o paso:** 10 (Q-295, respuesta del usuario sobre Otra versión: «es un error que ya viene pasando 3 veces»)
- **Estado:** vigente

**Contexto:** Otra versión (DI-I4) abría su propio cuadro para escribir el pedido y lo mandaba sola a la conversación. El usuario pidió que, como ya pasa con Ideas (Q-182) y con Revisión (R-101), el pedido quede adjunto en el chat: así decide si va en la conversación actual (por el contexto) o en una nueva, y qué le suma. Es la tercera vez que una sección nueva manda un pedido por su cuenta.
**Decisión:** un pedido a la IA desde una sección **nunca se manda solo ni con un cuadro propio para escribirlo**: queda citado arriba del campo de la conversación del proyecto (una ficha con ✕, `citar`), sin enviar, y sale con lo que el usuario escriba, en esa conversación o en una nueva. El texto lo sigue armando Iridium (cita el framework). Diseño ya lo hace: **Otra versión** cita el pedido con la letra de la versión y pasa a las versiones lado a lado con su lugar («Citada en la conversación: escribí qué probar y mandala»), y **Pedírselo a la IA** (empezar el diseño) cita el pedido; los cuadros que avisaban del uso se van, porque el envío es del usuario. Quedan afuera lo que el usuario dispara fuera de un proyecto (Pasar al framework desde la grilla o Skills: T-139 lo trae a la regla) y lo que manda Iridium sola (el Arranque, el avance solo).
**Motivo:** el usuario dirige la conversación: elegir el chat (contexto contra costo) y sumar lo suyo es suyo; un pedido que sale solo gasta uso en el chat que no eligió.
**Consecuencias:** la regla está en el `CLAUDE.md` del proyecto, para que la siga cada sección nueva (Probar una dirección y Pasar al código, de Diseño, ya nacen así). `pedirDiseno` pasa a `citaDiseno` (devuelve el texto, no manda nada). Pruebas: `tests/e2e/di4-versiones.spec.ts` y `tests/e2e/di1-diseno.spec.ts`. Pasar al framework entró en la regla con T-139 (2026-11-26): se cita en una conversación nueva del proyecto y el canal que lo mandaba solo se borró (pruebas: `tests/e2e/or4-framework.spec.ts` y `tests/e2e/sk1-skills.spec.ts`).

## D-197 — Pulido: un aire de instrumento sobre el negro, con acento, colores de estado y movimiento sutil
- **Fecha:** 2026-11-25
- **Ámbito:** toda la app (frente Pulido): el design system, las tarjetas, el marco, Frentes, las consolas y Ajustes › Apariencia
- **Hito o paso:** 10, frente Pulido, paso 1 (Q-299 B, Q-300 A, Q-301 A)
- **Estado:** vigente

**Contexto:** el usuario abrió Pulido porque Iridium se siente quieta y gris. Con D-100, D-103 y D-108 el color solo avisaba y el negro iba sin acento. En Q-299 eligió color en todo lo que pidió, más vivo, y contó la idea de fondo: que Iridium se sienta como el tablero de una nave o un aparato de un juego futurista (lo que se llama FUI, interfaces de ficción, y HUD): luces de estado que laten, brillo en lo activo, cosas que reaccionan. Era la idea detrás del verde original, que se cambió por el negro por legibilidad; quiere mantener lo tecnológico sin saturar.
**Decisión:**
- **El negro sigue siendo la base** y la legibilidad manda: el texto para leer no lleva brillo ni color nuevo.
- **Un acento** para lo activo (el ícono de la sección elegida, el nivel del mapa en el que estás, la pestaña que arrastrás, el punto de pendientes cuando nada frena), con un brillo suave alrededor. Se elige en Ajustes › Apariencia entre cian (el que viene), verde, azul y violeta.
- **Los estados de las tarjetas, con color:** en uso verde, en desarrollo azul, idea violeta, en rescate coral, para eliminar rojo; pausado y descontinuado, en gris.
- **El ámbar de lo que te espera se reemplaza por naranja**, elegido mirando la maqueta (Q-303, R-113: «mejor que el ámbar con amplia diferencia»). Lo hecho en un camino va en un verde apagado, para que lo vivo sea lo actual (R-111).
- **Movimiento sutil** (Q-300 A): transiciones de un cuarto de segundo y solo dos cosas que laten: el nivel activo del mapa (como un radar) y «corriendo» con las consolas plegadas (un punto que late y una luz que lo cruza).
- **Entra lo que sumó la IA** (Q-301 A): menús, cuadros, avisos y paneles entran en vez de aparecer de golpe, y el fondo al pasar el mouse cambia con una transición.
- **Iridium no sigue el ajuste de animaciones de Windows** (Q-301, a pedido del usuario): se mueve aunque estén apagadas. Hoy cinco hojas de estilo lo respetan; se sacan al construir.
- **Lo que no va, por ahora:** el «glitch», las líneas de barrido de pantalla, los anillos que giran y los números que corren: distraen mientras se lee. Quedan para el catálogo de estilos (T-143).
- Los colores y las duraciones son tokens (`--acento`, `--brillo-acento`, `--estado-…`, `--dur-hover`, `--dur-entrada`, `--dur-pulso`), no números sueltos.
**Motivo:** el usuario quiere que la app se sienta viva y tecnológica; un solo acento con brillo en lo activo y dos pulsos dan ese aire sin cansar al leer, y el negro de base conserva lo que se ganó en legibilidad.
**Consecuencias:** corrige en parte D-100 (el color ya no es solo para avisar), D-103 (el negro lleva un acento) y D-108 (los estados de las tarjetas se ven con color). Los tokens nuevos están en `tokens.css` y se ven en la maqueta `docs/diseno/pantallas/pulido.html`; `DESIGN.md` y `06-ui.md` se ponen al día al pasarlo a la app. Quien tenga apagadas las animaciones de Windows las va a ver igual.

## D-198 — El Iridium de esta PC también va instalado, con el mismo instalador que la otra
- **Fecha:** 2026-11-26
- **Ámbito:** frente Compartir: cómo se arma, se pone y se publica la app de uso diario
- **Hito o paso:** 10, frente Compartir (Q-304 A)
- **Estado:** vigente

**Contexto:** desde D-171 solo la otra PC usaba el instalador; la app del usuario corría desde `release/win-unpacked`, en la carpeta del código, y cada versión nueva reemplazaba esa carpeta. Cualquier cosa que corriera desde ahí (un Iridium escondido de una prueba de la IA, una consola, el puente del navegador) la trababa: seis arreglos de lo mismo (Q-101, T-127, T-132, T-133, T-137 y el del 2026-11-25).
**Decisión:** la app de uso diario se instala como en la otra PC (`%LOCALAPPDATA%\Programs\iridium`, acceso en el escritorio y el menú Inicio). Cada armado (`pnpm actualizar`, y el de D-122) arma también el instalador, el mismo que se publica, en `release/instalador`. Con Iridium cerrado lo instala en el acto; abierto, Iridium lo baja de esa carpeta con electron-updater (la sirve él mismo en 127.0.0.1) y entra al cerrarlo o con Actualizar, con la ventanita de siempre. Dónde está el código lo anota el armado en los datos (`codigo.json`): sin ese archivo, una copia instalada es la otra PC y baja de GitHub. La app de `win-unpacked` sigue al día (de ahí se publica) y, si alguien la abre, abre la instalada y se cierra.
**Motivo:** un solo camino para las dos PC, probado de punta a punta; el instalador estándar de Windows cierra lo suyo antes de copiar, y la app queda fuera de la carpeta del código, donde las pruebas de la IA no la tocan.
**Consecuencias:** armar tarda unos 45 s más. Se publica sola solo la versión que está en uso: un armado que todavía no entró espera (`publicar.ts --version`). «Volver a la versión anterior» arma un número más bajo y entra igual (la copia de esta PC acepta bajar de versión). Se va `pnpm acceso-directo` (el instalador pone el acceso). La ayuda de CO-I2 (`cambiar-version.ps1`, `lista.json`) queda para pasar de la app vieja a la instalada. Pruebas: `tests/d198-instalada-aca.test.ts`.

## D-199 — Las novedades del framework, como en las maquetas
- **Fecha:** 2026-11-26
- **Ámbito:** framework y frente Orden (T-64)
- **Hito o paso:** 10, frente Orden, OR-I5 (Q-311 A)
- **Estado:** vigente

**Contexto:** D-118 decidió anotar con fecha los cambios del framework que les piden algo a los proyectos; faltaba cómo se ven y cómo se escriben. Q-311 mostró las dos maquetas (la tarjeta y Skills › Framework).
**Decisión:** «N novedades del framework» en blanco al pie de la tarjeta (no ámbar: no frena nada) y **Ponerse al día · N novedades** en su menú; en Skills › Framework, «framework del AAAA-MM-DD · N novedades», que se abre con la fecha, qué cambió y qué le pide, **Ponerse al día** a la vista y el filtro Con novedades. Ponerse al día cita el pedido en una conversación nueva del proyecto y lo manda el usuario (D-196). Las novedades se escriben en `novedades.md` del framework, `## AAAA-MM-DD — Qué cambió`, con `Solo si: <ruta>` cuando solo les tocan a los proyectos que tienen un archivo o carpeta; la IA del proyecto las hace y adelanta `**Framework:**` a la fecha de la última. Sin un botón para poner al día todos juntos.
**Motivo:** sigue D-118 y lo que ya se conoce de «framework viejo» y los avisos; `Solo si:` evita pedirle el design system a un proyecto sin maquetas.
**Consecuencias:** `SKILL.md` pide sumar la novedad en el mismo cambio que cambia el framework; el control revisa `novedades.md` en el repo que lo trae. Las dos primeras son las fichas de las piezas (D-117) y las medidas fijas (D-119).

## D-200 — Lo aprobado de un frente va en su ruta, y el control lo marca
- **Fecha:** 2026-11-26
- **Ámbito:** framework, frente Frentes y control
- **Hito o paso:** 10 (lo reportó el usuario: Paridad e Ideas decían «Todo hecho» y no se archivaban)
- **Estado:** vigente

**Contexto:** la tarjeta de un frente en Frentes decía «Todo hecho» con la ruta toda `[x]`, pero el frente no se archivaba porque tenía trabajo aprobado afuera de la ruta (Paridad: T-56; Ideas: T-76, T-83 y T-109; Diseño: T-105). La regla del archivo (D-152) era correcta; fallaban el texto de la tarjeta, que miraba solo la ruta, y el framework, que pedía ubicar lo aprobado en la ruta pero nadie lo revisaba: al aprobar desde Ideas, la IA no se entera.
**Decisión:** (1) la tarjeta dice «N aprobados sin lugar en la ruta» en vez de «Todo hecho» y el frente abierto ya no dice «Todo hecho por ahora» si los tiene; (2) el control marca cada `T-n` `pendiente` o `en curso` con `Frente:` que la ruta de su frente no nombra (también en un frente `hecho`); (3) la revisión del avance solo los nombra y la IA los ubica con su tamaño y `sola`, así la noche los toma; (4) `SKILL.md` lo dice en la ruta, la revisión y el control, y `novedades.md` suma la novedad del 2026-11-26 para los proyectos con frentes.
**Motivo:** el trabajo aprobado tiene que verse y poder tomarse; arreglarlo en un solo proyecto se repetiría (la regla de errores de formato en el framework).
**Consecuencias:** los proyectos con frentes ven una novedad del framework; Paridad, Ideas y Diseño tienen esos trabajos en su ruta (T-83, T-105 y T-109, chicos y `sola`). Pruebas: `tests/ma1-ruta.test.ts` y `tests/fs4-revision.test.ts`.

## D-201 — Una idea rechazada se muestra en gris, no en rojo
- **Fecha:** 2026-11-27
- **Ámbito:** Ideas
- **Hito o paso:** 10; frente Ideas (T-109, de la ronda de UX 1, aprobada en Ideas)
- **Estado:** reemplazada por D-204 (corregía en parte D-128)

**Contexto:** D-128 (Q-175) puso el estado de cada idea en color: aprobada en verde y rechazada en rojo. `06-ui.md` deja el rojo para los errores, y en una lista larga las rechazadas llamaban más la atención que las que esperan.
**Decisión:** «Rechazada» y el ícono de una idea rechazada van en gris (el texto apagado), con el título apagado como antes. Aprobada sigue en verde.
**Motivo:** el rojo dice «algo anda mal»; una idea rechazada es algo que ya se resolvió y tiene que quedar atrás.
**Consecuencias:** cambian la lista de Ideas (de un proyecto y del inicio), sus dos maquetas y `modulos/ideas/definicion.md`. Prueba: `tests/e2e/id1-ideas-proyecto.spec.ts`.

## D-202 — Las respuestas a las preguntas se suben solas a GitHub
- **Fecha:** 2026-11-27
- **Ámbito:** general (Git y la Bandeja, H-16; ajusta D-159)
- **Hito o paso:** 10; T-89 (el avance solo)
- **Estado:** vigente

**Contexto:** con dos PC, una respuesta escrita en una no se veía en la otra hasta que alguien tocaba Commit y subir (D-159) o la IA hacía su commit. Si el usuario responde y no abre la IA, la otra PC sigue mostrando la pregunta sin responder.
**Decisión:** al guardar una respuesta desde Iridium (también al corregirla o dejarla para después), unos 8 s después Iridium hace un commit con solo esa respuesta y sus imágenes («Respuesta a Q-10», o «Respuestas a Q-3 y Q-4» si se respondieron seguidas) y lo sube. Lo demás que haya sin guardar, o preparado, no entra. Solo si el proyecto tiene su rama en GitHub (u otro remoto): un repositorio solo local no se toca. Antes trae lo del remoto como la vigía (solo si se pone encima); si no se puede (sin conexión, sin sesión, las dos PC con commits distintos, cambios que chocan), no hace el commit y lo reintenta cada 5 minutos y al terminar el turno de la IA. Con la IA trabajando o el proyecto armándose, espera a que termine; si la IA ya guardó la respuesta en su commit, no queda nada que hacer. Al cerrar Iridium sube lo que estaba esperando. No abre la ventana para iniciar sesión.
**Motivo:** es el pedido de D-159 («lo que se hace en una PC tiene que verse en la otra sin pedírselo a nadie») para lo único que escribe el usuario. Un commit solo con la respuesta no puede mezclarse con el trabajo a medias de nadie, y no hacerlo cuando no se puede subir evita dejar las dos PC separadas.
**Consecuencias:** el historial de Git suma commits «Respuesta a Q-n». Si el remoto cambia justo entre traer y subir, el commit queda en esta PC y Sincronizar lo sube (Git dice cuántos faltan subir). Sin ajuste para apagarlo: si molesta, se suma uno. Pruebas: `tests/t89-subir-respuestas.test.ts` (repositorios de verdad y la fila) y `tests/e2e/t89-subir-respuestas.spec.ts` (con la app abierta).

## D-203 — Una idea del usuario lleva un título corto al evaluarla
- **Fecha:** 2026-11-27
- **Ámbito:** general (el framework y su control; las ideas, D-130)
- **Hito o paso:** 10; T-126 (el avance solo)
- **Estado:** vigente

**Contexto:** una idea que anota el usuario toma como título la primera línea que escribió, que a veces es un párrafo entero: en Frentes, T-116 ocupaba cinco renglones del Núcleo, y en Ideas varias se cortaban a la mitad.
**Decisión:** al evaluar una idea del usuario (o al tomarla, si nadie la evaluó), si su título pasa de unas ocho palabras, la IA le pone uno corto en sus palabras y pasa su texto tal cual, sin resumir ni corregir, al principio de su nota (`docs/ideas/T-n.md`, que crea si no hay). Una `nueva` sin evaluar queda como la anotó. El control marca una idea del usuario evaluada o aprobada, sin terminar, con un título de más de 80 letras.
**Motivo:** la propuesta de T-126 decía dejar el texto en `trabajo.md` como «Tu idea: …», pero Ideas no muestra ese texto en las ideas del usuario: al abrirlas se ve el título y su nota, que el usuario edita. En la nota, abrirla muestra el título corto y debajo todo lo que escribió, y sigue siendo editable. Iridium no cambia.
**Consecuencias:** las nueve ideas largas de este proyecto (T-75, T-80, T-81, T-82, T-93, T-115, T-118, T-120 y T-133) tienen título corto y su texto en la nota. Los demás proyectos lo hacen con la novedad del framework del 2026-11-27. Las terminadas y descartadas no se tocan. Pruebas: `tests/or1-control.test.ts` (el aviso).

## D-204 — Una idea rechazada vuelve al rojo
- **Fecha:** 2026-11-27
- **Ámbito:** Ideas
- **Hito o paso:** 10 (Q-315)
- **Estado:** vigente (reemplaza D-201; vuelve a D-128)

**Contexto:** con D-201 (T-109) «Rechazada» y su ícono pasaron a gris. Al probarlo en Q-315 el usuario pidió deshacerlo: «en rojo estaba bien».
**Decisión:** una idea rechazada lleva «Rechazada» y su ícono en rojo, con el título apagado, como en D-128 (Q-175). Aprobada, en verde.
**Motivo:** el usuario prefiere que lo rechazado se distinga de un vistazo; en Ideas el rojo no se confunde con un error porque va siempre con la palabra «Rechazada».
**Consecuencias:** vuelven como antes la lista de Ideas (de un proyecto y del inicio), sus dos maquetas y `modulos/ideas/definicion.md`. T-109, descartada. La prueba de Ideas (`tests/e2e/id1-ideas-proyecto.spec.ts`) ahora mide el rojo de la palabra y del ícono.

## D-205 — El borde de los controles queda a 1,9:1, como hueco aceptado
- **Fecha:** 2026-11-27
- **Ámbito:** general (design system, `06-ui.md` › Contraste)
- **Hito o paso:** 10; frente Diseño, paso 8 (Q-313 B)
- **Estado:** vigente

**Contexto:** el borde de los campos, las casillas y el botón secundario (`--borde-control`) da 1,9:1 sobre el negro; WCAG pide 3:1 para el borde de un control. El usuario lo miró con la dirección `borde-controles` (3,3:1) y Lado a lado.
**Decisión:** queda como está. Es un hueco aceptado del contraste, anotado en `06-ui.md`.
**Motivo:** más negro y limpio; los campos se reconocen también por su texto de ayuda y el botón por su letra.
**Consecuencias:** la dirección `direcciones/borde-controles.css` se borra (queda en el historial de Git). Si alguien con baja visión usa Iridium, se vuelve a mirar.

## D-206 — El ancho de lectura se elige solo en Docs
- **Fecha:** 2026-11-27
- **Ámbito:** Apariencia y ajustes (W-17)
- **Hito o paso:** 10 (Q-317 A, T-102)
- **Estado:** vigente

**Contexto:** Angosto · Normal · Ancho estaba arriba del documento en Docs y también en Ajustes › Apariencia. Desde PU-I2 Apariencia tiene el acento, así que sacarle el ancho no la deja vacía.
**Decisión:** el ancho de lectura se elige solo en la cabecera de Docs; Ajustes › Apariencia queda con el acento.
**Motivo:** se elige donde se usa, y no hay dos lugares para lo mismo.
**Consecuencias:** cambian Ajustes › Apariencia, su maqueta (`pantallas/ajustes.html`) y `04-ux.md` › W-17. El ancho elegido se sigue recordando igual. Prueba: `tests/e2e/ap1-ajustes.spec.ts`.

## D-207 — La actualización sola de una app instalada en varias PC es una guía del framework
- **Fecha:** 2026-11-27
- **Ámbito:** framework (Abrir, T-87; precisa D-160)
- **Hito o paso:** 10; frente Abrir, paso 7 (Q-322 y Q-323, en el chat)
- **Estado:** vigente

**Contexto:** D-160 decidió que la app instalada del usuario se ponga al día en la otra PC desde sus versiones publicadas, como Iridium (D-171). Todo lo que falta es código de esa app, que es otro proyecto y no se toca desde acá sin su pedido.
**Decisión:** el usuario eligió que la receta quede en el framework, para reutilizarla en cualquier app, hasta que sea una pieza de Plantillas: `referencias/actualizacion-sola.md` (el número que crece, el instalador por usuario, electron-updater en la app, publicar con la sesión de git y sin claves, el armado que publica después de instalar, el repositorio privado como decisión del usuario y cómo se prueba), citada desde `SKILL.md` › Los scripts. No es una novedad: cada proyecto la aplica cuando el usuario la pide, desde su conversación.
**Motivo:** sirve para todas sus apps, no solo una, y no mezcla el trabajo de otro proyecto con el de Iridium.
**Consecuencias:** T-87 hecha; Abrir se cierra (1.5.0, D-182). La app del usuario la adopta cuando él lo pida en su conversación; su repositorio es privado, así que ahí se decide dónde se publican las versiones. Plantillas (T-81) la absorbe como pieza.

## D-208 — Plantillas: recetas del framework por tipo de app, empezando por las pruebas sin ventanas y la actualización sola
- **Fecha:** 2026-11-27
- **Ámbito:** frente Plantillas (T-81), con el framework
- **Hito o paso:** 10; frente Plantillas, paso 1 (Q-324)
- **Estado:** vigente (precisa D-150)

**Contexto:** D-150 pidió plantillas modulares por tipo de app que crezcan con los casos. La propuesta (`modulos/plantillas/propuesta.md`) comparó una regla suelta en `08-calidad.md`, un paquete de código y plantillas de proyecto enteras.
**Decisión:** opción A de Q-324: cada solución es un archivo suelto del framework con la receta por tipo de app, los fragmentos de código que ya andan en Iridium y cómo se prueba. Las dos primeras: las pruebas sin ventanas (D-072 llevado a cualquier app) y la actualización sola (D-207, que se muda tal cual). El tipo de app sale de la marca del script que abre el proyecto (D-148), sin declararlo otra vez. En la definición pasaron a llamarse **recetas** (`recetas/`), porque «pieza» ya es del design system.
**Motivo:** se suma de a una sin engordar las referencias de los hitos, que la IA lee enteras, y sirve también para lo que no es código (cómo se prueba, qué se le pregunta al usuario).
**Consecuencias:** el framework suma `recetas/` y una sección corta en `SKILL.md`; `referencias/actualizacion-sola.md` se muda. Plantillas de proyecto enteras quedan con T-93.

## D-209 — Una receta nueva llega a los proyectos como novedad del framework
- **Fecha:** 2026-11-27
- **Ámbito:** frente Plantillas, con el framework y las novedades (D-118, D-199)
- **Hito o paso:** 10; frente Plantillas, paso 1 (Q-325)
- **Estado:** vigente (D-207 sigue: la actualización sola se aplica solo a pedido)

**Contexto:** una receta nueva le sirve a proyectos que ya existen; la IA podía aplicarla sola al tocar las pruebas, solo a pedido, o con el aviso de novedades.
**Decisión:** opción A de Q-325: como novedad del framework, para los proyectos a los que les toca. La tarjeta dice «1 novedad del framework» y **Ponerse al día** la aplica cuando el usuario quiere.
**Motivo:** no se olvida y el usuario decide cuándo.
**Consecuencias:** la novedad de las pruebas sin ventanas tiene que tocarles solo a los proyectos con Playwright, cuya configuración puede tener tres nombres: `Solo si:` pasa a aceptar varias rutas, con su lector, el control y sus pruebas (D-086). La actualización sola no lleva novedad (D-207).

## D-210 — Sigue la guía según el tipo de proyecto, como el frente Tipos de proyecto
- **Fecha:** 2026-11-27
- **Ámbito:** general (el framework y lo que Iridium lee de él)
- **Hito o paso:** 10 (Q-328)
- **Estado:** vigente

**Contexto:** con Plantillas cerrado quedó hecha la fila de D-166 y no había frente en curso. Esperaban T-1 (la guía por tipo de proyecto), T-8 (el puente PC–celular) y T-31 (el plan completo).
**Decisión:** opción A de Q-328: T-1, empezando por la herramienta personal. Se abre como frente propio, **Tipos de proyecto** (prefijo `TI`), y no como una receta de Plantillas: las recetas dependen de cómo corre la app (escritorio, página, consola); el tipo, de para quién se hace, y cambia la forma de los hitos.
**Motivo:** es lo que más usa el usuario y ya choca con el framework en sus herramientas (el hueco de D-077 en el propio Iridium). El juego se escribe cuando haya uno de verdad para probarlo.

## D-211 — El design system vive solo en `docs/diseno/`, con o sin skills de diseño
- **Fecha:** 2026-11-28
- **Ámbito:** framework
- **Hito o paso:** 10 (Q-332 A)
- **Estado:** vigente

**Contexto:** `SKILL.md` › Las maquetas y `06-ui.md` › Maquetas ponen el design system en `docs/diseno/` (lo que muestra Diseño y revisa el control), pero la nota «Con impeccable» de `06-ui.md` y `integraciones.md` mandaban, con impeccable instalada, un `DESIGN.md` aparte como fuente. Con impeccable, un proyecto podía terminar con dos design systems y Diseño mostrando uno.
**Decisión:** `docs/diseno/` (`tokens.css`, `piezas.css`, las maquetas) es la única fuente. impeccable, las skills de diseño de Anthropic (`design:*`, `frontend-design`) y cualquier otra, si están, trabajan sobre esas maquetas: no crean `DESIGN.md` ni otro archivo de tokens.
**Motivo:** lo mismo para quien tiene las skills y quien no, y lo que se diseña se ve en Diseño.
**Consecuencias:** T-146: `integraciones.md` y la nota de `06-ui.md` se reescriben (qué aporta cada skill y dónde deja lo suyo); un `DESIGN.md` que ya exista pasa a `docs/diseno/` como dice D-115, con su novedad (`Solo si: DESIGN.md`). Este proyecto ya cumple.

## D-212 — La herramienta personal tiene sus propios hitos 1, 2, 9 y 10
- **Fecha:** 2026-11-28
- **Ámbito:** frente Tipos de proyecto, con el framework
- **Hito o paso:** 10; frente Tipos de proyecto, paso 1 (Q-329)
- **Estado:** vigente

**Contexto:** el framework trata igual a una app que se lanza a otros y a una herramienta que usa solo el usuario; las herramientas pagan un lanzamiento (versión, `CHANGELOG.md`, guía) y una operación (preguntas periódicas) que no usan, o los tapan con huecos aceptados (D-077).
**Decisión:** opción A de Q-329: seguir con la propuesta (`modulos/tipos/propuesta.md`). En una herramienta personal la exploración es una tanda corta, el perfil sale casi hecho, el hito 9 pasa a «Ponerla en uso» y la operación no tiene preguntas periódicas. Los hitos 0, 3, 5, 7 y 8 quedan iguales, y el 4 y el 6 solo cambian si no tiene ventana.
**Motivo:** saca el papeleo que hoy se salta a mano y no toca lo que protege la calidad.
**Consecuencias:** `modulos/tipos/definicion.md` lo detalla hito por hito; la investigación (`investigacion.md`) mostró que la comparación con lo que ya existe sí sirvió en el hito 1, así que la tanda corta la conserva.

## D-213 — El tipo se elige al crear el proyecto y vive en la ficha; la IA también lo cambia
- **Fecha:** 2026-11-28
- **Ámbito:** frente Tipos de proyecto, con la ficha (`.proyecto.json`) y Nuevo proyecto
- **Hito o paso:** 10; frente Tipos de proyecto, paso 1 (Q-330)
- **Estado:** vigente

**Contexto:** el tipo podía decirse al crear el proyecto, en el perfil o deducirse.
**Decisión:** opción A de Q-330: **Nuevo proyecto** lo pregunta y queda en la ficha (`tipo`); la tarjeta lo muestra y su menú lo cambia. Con lo que agregó el usuario: no es definitivo, la IA también lo cambia si se lo pide en la conversación, y el tipo le dice a la IA qué recursos del framework mirar (recetas y referencias de ese tipo), con lo común ya resuelto (como el instalador y la actualización por GitHub de una app de escritorio).
**Motivo:** lo elige el usuario, una vez, e Iridium lo lee de un solo lugar; ahorra buscar afuera lo que ya se resolvió.
**Consecuencias:** sin `tipo`, el proyecto es una app. Las recetas y referencias podrán decir para qué tipos valen (`definicion.md` › El tipo y lo que la IA consulta). Una biblioteca más grande de diseño y desarrollo es T-149, aparte.

## D-214 — Los proyectos que ya existen declaran su tipo con una novedad del framework
- **Fecha:** 2026-11-28
- **Ámbito:** frente Tipos de proyecto, con las novedades (D-118, D-209)
- **Hito o paso:** 10; frente Tipos de proyecto, paso 1 (Q-331)
- **Estado:** vigente

**Contexto:** los proyectos que ya son herramientas personales no tienen el tipo declarado.
**Decisión:** opción A de Q-331: una novedad del framework; al ponerse al día, la IA de cada proyecto deja una pregunta con el tipo, y el usuario decide proyecto por proyecto.
**Motivo:** es como llegan hoy los cambios del framework.
**Consecuencias:** la novedad se escribe en el mismo cambio que el campo `tipo` y su lector.

## D-215 — Iridium le avisa a la IA lo que la espera al abrir un chat
- **Fecha:** 2026-11-28
- **Ámbito:** frente Orden (la Bandeja, las ideas, las novedades del framework)
- **Hito o paso:** 10; T-148, aprobada por el usuario en el chat
- **Estado:** vigente; lo del final del turno lo cambió D-235 (solo al empezar)

**Contexto:** que la IA vea las respuestas sin procesar, los comentarios abiertos, las ideas nuevas y las novedades del framework dependía de que siguiera la regla «al empezar»; a veces no lo hacía.
**Decisión:** opción A: Iridium suma a la instrucción de cada chat de proyecto una línea con lo que hay, solo si hay algo, y la repite al final del turno si llegó algo nuevo mientras trabajaba. No es un mecanismo del framework que corra en cualquier Claude Code (opción B).
**Motivo:** usa los mismos lectores que la pantalla, así la IA y el usuario ven lo mismo; casi todo ya está hecho. La opción B tiene sentido cuando alguien use el framework sin Iridium.
**Consecuencias:** las respuestas y los comentarios se procesan; las ideas y las novedades solo se mencionan, para no desviar del Próximo paso (en el avance solo, sigue con su paso). Con mucho volumen dice cantidades y los primeros códigos. Informa, no pide trabajo (D-196).

## D-216 — Plantillas se reabre como «Biblioteca»: lo que la IA sabe al trabajar, en un solo frente
- **Fecha:** 2026-11-28
- **Ámbito:** framework; frente Plantillas, que pasa a llamarse Biblioteca (la carpeta sigue siendo `modulos/plantillas/`)
- **Hito o paso:** 10; T-149 (Q-337)
- **Estado:** vigente

**Contexto:** T-149 (una biblioteca propia de diseño y desarrollo) se parecía a T-143 (estilos y movimiento), T-146 (una sola fuente del design system), T-147 (las skills de diseño), T-118 (un MCP propio) y a las recetas de Plantillas. El usuario propuso un gran frente del framework con sub-frentes; un frente no tiene sub-frentes, así que lo que serían sub-frentes son tramos de su ruta.
**Decisión:** opción A de Q-337: Plantillas se reabre como «Biblioteca», el frente de lo que la IA sabe mientras trabaja (recetas, diseño, patrones, referencias con su fuente). Su ruta: una sola fuente del design system (T-146) → el índice y la forma de una entrada → las recetas y la guía de impeccable (D-113) adentro → estilos y movimiento (T-143) → las skills de afuera como extra (T-147) → que la IA la consulte con herramientas propias (T-118) → la parte de juegos. Tipos de proyecto sigue aparte: decide qué hitos recorre un proyecto, no lo que sabe la IA.
**Motivo:** un solo lugar para el conocimiento, sin frenar Tipos, que está a mitad de camino; sigue el camino de D-113 (lo de afuera en nuestras palabras, con su fuente y su licencia).
**Consecuencias:** la biblioteca se lee por partes, desde un índice, como las referencias (cargarla entera encarece cada chat); cada entrada lleva fecha y fuente, y dice para qué tipos de proyecto vale (D-213). Las skills de diseño de afuera pasan a ser un extra: Q-333 vuelve con ese marco. `Frente: Plantillas` y `Frente: Biblioteca` nombran lo mismo.

## D-217 — El avance solo se prende y se apaga en Ajustes › Capacidades
- **Fecha:** 2026-11-28
- **Ámbito:** frente Frentes (el avance solo) y Paridad (Capacidades)
- **Hito o paso:** 10; pedido del usuario
- **Estado:** vigente

**Contexto:** el usuario pidió, en Capacidades, una opción para que la IA no se ponga a trabajar sola, apagada de entrada y sin tocar el ajuste de cada proyecto. Ese interruptor ya existía (D-177), apagado de entrada, pero en Ajustes › IA, donde no se lo encontraba.
**Decisión:** el interruptor «Avance solo» y sus condiciones se mudan a Ajustes › Capacidades, lo primero de la sección; no queda copia en IA. Capacidades aparece siempre (antes, solo si el motor decía sus conectores); el navegador, la PC y los conectores siguen dependiendo de eso. Sigue apagado de entrada, y el ajuste de cada proyecto (Ajustes › Este proyecto) no cambia: el global apagado manda sobre todos.
**Motivo:** es una capacidad de la IA (qué puede hacer sin que estés), como el navegador o la PC; un solo lugar evita dos interruptores que digan cosas distintas.
**Consecuencias:** quien ya lo tenía prendido lo sigue teniendo (es el mismo ajuste guardado). Si los proyectos nuevos tienen que empezar con el avance solo apagado, se decide en Q-338.

## D-218 — La herramienta personal, aprobada hito por hito
- **Fecha:** 2026-11-28
- **Ámbito:** framework; frente Tipos de proyecto
- **Hito o paso:** 10; frente Tipos de proyecto, paso 2 (Q-335)
- **Estado:** vigente

**Contexto:** `modulos/tipos/definicion.md` › Hito por hito decía cómo recorre los hitos una herramienta personal; la investigación (`modulos/tipos/investigacion.md`) mostró que en las herramientas del usuario la comparación con lo que ya existía decidió construir, y que el lanzamiento entero no se usó.
**Decisión:** opción A de Q-335: la definición se aprueba así, con la exploración corta (la comparación sí, el mercado no).
**Motivo:** ahorra lo que no se usó y conserva lo que sirvió.
**Consecuencias:** sigue la UX del frente: elegir el tipo en Nuevo proyecto, verlo y cambiarlo en la tarjeta, y los hitos con su nombre en el Mapa.

## D-219 — Iridium no depende de skills de diseño de afuera
- **Fecha:** 2026-11-28
- **Ámbito:** framework; frente Biblioteca
- **Hito o paso:** 10; Q-333 (respuesta «Otro»)
- **Estado:** vigente

**Contexto:** con D-216 las skills de diseño de afuera (impeccable, `frontend-design`, el complemento `design`) iban a ser un extra de la Biblioteca, y Q-333 preguntaba cómo llegaban a quien instala Iridium.
**Decisión:** el usuario eligió otra cosa: quedan abandonadas. Iridium tiene su propio sistema para todo el diseño, en la Biblioteca, y el framework no nombra ni espera ninguna skill externa.
**Motivo:** un solo sistema, el mismo para cualquiera que instale Iridium, sin tiendas, cuentas ni licencias de terceros de por medio.
**Consecuencias:** T-147 se descarta y su paso de la ruta de Biblioteca también. T-146 cambia de alcance: en vez de reescribir `integraciones.md`, se saca del framework (y la nota «Con impeccable» de `06-ui.md`), con su novedad para los proyectos que la siguen; lo que valía de impeccable ya está en nuestras palabras (D-113) y lo que falte entra a la Biblioteca con su fuente. D-211 sigue: `docs/diseno/` es la única fuente; lo que dice de las skills que «trabajan sobre las maquetas» queda sin uso. Lo que el usuario tenga instalado en su Claude no se toca: solo deja de ser parte del método.

## D-220 — Los proyectos nuevos empiezan con el avance solo como digas en Capacidades
- **Fecha:** 2026-11-29
- **Ámbito:** general; frente Frentes
- **Hito o paso:** 10; Q-338
- **Estado:** vigente (completa D-217)

**Contexto:** con el interruptor general en Ajustes › Capacidades (D-217), cada proyecto nuevo empezaba «Prendido» y había que apagarlo a mano.
**Decisión:** opción A de Q-338: Capacidades suma «Los proyectos nuevos empiezan: prendidos / apagados», debajo del interruptor general. Los proyectos que ya tienen su ajuste no cambian.
**Motivo:** se decide una vez cómo arranca cada proyecto nuevo, con un cambio chico.
**Consecuencias:** el paso de la ruta de Frentes pasa a construirse (chico, sola). De entrada, «prendidos», que es lo de hoy. Hecho el 2026-12-02: vale para lo que se crea con Nuevo proyecto; una carpeta que llega por otro lado (copiada, clonada) empieza prendida. Probado en Q-353 (2026-12-02). Desde R-135 (2026-12-02), con el avance solo apagado no se ve nada más que el interruptor, tampoco esta elección: queda la que estaba y se ve al prenderlo.

## D-221 — Cómo se elige y se ve el tipo de un proyecto
- **Fecha:** 2026-11-29
- **Ámbito:** frente Tipos de proyecto
- **Hito o paso:** 10; frente Tipos de proyecto, paso 4 (Q-339)
- **Estado:** vigente

**Contexto:** `modulos/tipos/ux.md` proponía elegir el tipo en Nuevo proyecto, verlo en la tarjeta solo si no es app, cambiarlo desde el menú con un aviso que ofrece pedirle a la IA revisar los hitos ya hechos, y el hito 9 de una herramienta como «Ponerla en uso».
**Decisión:** opción A de Q-339: se aprueba así, con Juego ofrecido desde ya.
**Motivo:** el tipo se dice una vez, no ensucia la grilla de apps y cambiarlo no rompe nada.
**Consecuencias:** sin piezas nuevas, el paso 6 (UI) se descarta; la elección con explicación pasa a pieza al construir. Sigue el diseño técnico (`modulos/tipos/diseno-tecnico.md`) y la construcción en dos iteraciones, TP-I1 (Iridium) y TP-I2 (el framework).

## D-222 — Git se sincroniza solo: baja, sube y junta lo que no choca
- **Fecha:** 2026-11-29
- **Ámbito:** general (Git, H-16; T-152)
- **Hito o paso:** 10; Q-340
- **Estado:** vigente (ajusta D-159 punto 3: juntar ya no espera al botón)

**Contexto:** con dos PC, los commits quedaban en una hasta tocar Sincronizar (D-159) y era fácil olvidarse de subir o de bajar. La idea T-152 pedía además ver claro cuánto sube y cuánto baja, como el panel de Git de VS Code.
**Decisión:** opción A de Q-340, con lo que agregó el usuario:
1. Cada commit sube solo; lo del remoto baja solo (lo que hoy hace la vigía, D-159 punto 1).
2. Si las dos PC tienen commits distintos, se juntan solos cuando no tocan las mismas líneas; si chocan, no se toca nada y la pestaña Git lo avisa (Sincronizar y la IA siguen para eso).
3. Se configura por proyecto, prendido de entrada, en una sección nueva de Ajustes llamada **Git**.
4. La pestaña Git muestra cuándo está sincronizando. Los cambios sin commit no se suben solos: eso sigue siendo Commit.
**Motivo:** nunca te olvidás de subir ni de bajar, y lo único que queda a mano es lo que de verdad hay que mirar.
**Consecuencias:** T-152 suma esta parte a la de cómo se ve. Sigue esperando a la IA y al armado como hoy (D-159 punto 4, D-172). Ajustes suma la sección Git.
**Cómo quedó (T-153, 2026-12-02):** la vigía de D-159 hace la sincronización sola en los proyectos que la tienen prendida, y además mira apenas la IA termina su turno (sus commits suben sin esperar los cinco minutos) o se prende el interruptor. Antes de juntar le pregunta a git si chocan sin tocar la carpeta (`merge-tree`); si chocan o lo que baja pisaría algo sin guardar, no se toca nada. Una rama que todavía no está en el remoto no se sube sola: eso sigue siendo Sincronizar. Lo que sube cuenta los commits propios, no el que junta.

## D-223 — La imagen y el color de la IA en la conversación
- **Fecha:** 2026-11-30
- **Ámbito:** general (Ajustes › IA, la conversación; T-72, R-64)
- **Hito o paso:** 10; pedido del usuario en el chat
- **Estado:** vigente (precisa D-124: este color no informa, es de quien habla)

**Contexto:** T-72 dejaba abierto si el color de la IA era libre o de una lista acotada, para que no chocara con el verde, el ámbar y el rojo que informan (D-124). El nombre ya se elegía (AJ-2).
**Decisión:** el usuario lo resolvió en el chat:
1. El color es **libre** (cualquiera, con el selector de Windows), en Ajustes › IA.
2. El de Claude, el que viene, es el **naranja de Anthropic** (`--ia-claude`, #d97757). Elegir ese mismo es volver a «sin elegir».
3. La imagen de perfil la elige el usuario (PNG, JPG, WebP o GIF); se guarda achicada en la configuración de Iridium, no en un proyecto. Sin imagen, la inicial del nombre sobre el color.
4. El color tiñe el nombre y el borde de la imagen en la conversación; nada más.
**Motivo:** es solo de quien habla y está siempre al lado de su nombre, así que no se confunde con un aviso.
**Consecuencias:** la pieza «Imagen de perfil» en el design system, con dos medidas nuevas (`--alto-perfil`, `--alto-perfil-grande`). Hoy hay una sola fuente de IA (Claude): si algún día hay otra, cada una tendrá su imagen y su color.

## D-224 — Una IA independiente por frente, preparada por el framework, y el avance solo en paralelo
- **Fecha:** 2026-12-02
- **Ámbito:** general (frente En paralelo; precisa D-021)
- **Hito o paso:** 10; Q-346 (Otro, en el chat)
- **Estado:** vigente

**Contexto:** `research/subagentes-y-paralelo.md`: el plan 5x usa un 2 % de la semana y el avance solo trabaja de a uno, solo con ninguna IA trabajando. Q-346 ofrecía un frente de subagentes.
**Decisión:** el usuario eligió otro camino:
1. **El avance solo trabaja aunque haya otras IA trabajando** (T-155), en proyectos distintos.
2. **Una IA por frente, no subagentes:** el framework prepara los frentes para ir en paralelo (qué toca cada uno y cuáles no chocan, T-158), y cada frente que puede ir junto con otro lo hace una **sesión independiente**, con su conversación, no un subagente de la que los preparó (T-157).
3. Los subagentes no se suman como herramienta; **mostrarlos mejor en la conversación** queda como trabajo de prioridad baja del frente Paridad (T-156).
**Motivo:** los frentes ya reparten el trabajo en partes con límites claros, que es lo que Anthropic recomienda dividir; una sesión por frente gasta como una conversación normal y no de 3 a 10 veces más. Una sesión independiente se ve en Iridium, se puede retomar, deja sus `Q-n` y sigue aunque otra termine o se corte; un subagente vive dentro de la que lo lanzó, no se ve y muere con ella.
**Consecuencias:** frente nuevo, En paralelo (`modulos/paralelo/`). Cambia D-021 (una conversación por proyecto) cuando llegue T-157: lo que haga falta (copias aparte del repositorio, cómo no se pisan `estado.md`, `trabajo.md` ni los números de `Q-n`, `D-n` y `T-n`) se decide en su definición.

## D-225 — La propuesta de En paralelo, aprobada en tres partes y en orden
- **Fecha:** 2026-12-02
- **Ámbito:** frente En paralelo
- **Hito o paso:** 10; paso 1 del frente (Q-347, opción A)
- **Estado:** vigente

**Contexto:** `modulos/paralelo/propuesta.md`, que sigue a D-224.
**Decisión:** el frente sigue con sus tres partes en este orden: 1) el avance solo en paralelo entre proyectos (T-155); 2) cada frente dice qué toca y se ve cuáles pueden ir a la vez (T-158); 3) dos frentes del mismo proyecto a la vez (T-157).
**Motivo:** la parte 1 sirve sola enseguida y la 2 prepara la 3.
**Consecuencias:** la definición (`modulos/paralelo/definicion.md`) detalla la parte 1 y deja la 3 para después de usar las dos primeras.

## D-226 — La definición de En paralelo, aprobada: trabaja también mientras usás Iridium
- **Fecha:** 2026-12-02
- **Ámbito:** frente En paralelo
- **Hito o paso:** 10; paso 2 del frente (Q-348, opción A)
- **Estado:** vigente

**Contexto:** `modulos/paralelo/definicion.md` › Parte 1. Quedaba si el avance solo trabaja también mientras usás Iridium.
**Decisión:** la definición queda como está. El avance solo toma hasta «A la vez» pasos (de 1 a 4; de entrada, 2), en proyectos distintos, aunque haya otra IA trabajando y aunque estés usando Iridium; nunca en el proyecto que usás. «Solo cuando no uso Iridium» empieza apagado; prendido, vuelve a esperar los minutos sin usar como hoy.
**Motivo:** es lo pedido en Q-346 y donde más uso se pierde hoy: mientras trabajás en un proyecto, los demás quedan quietos.
**Consecuencias:** se suman al glosario A la vez, Reserva y Toca; sigue la UX de la parte 1 (`modulos/paralelo/ux.md`). Cambia D-178 › 2 (la condición «ninguna IA trabajando» sale) cuando se construya.

## D-227 — La UX de la parte 1 de En paralelo
- **Fecha:** 2026-12-02
- **Ámbito:** frente En paralelo
- **Hito o paso:** 10; paso 4 del frente
- **Estado:** vigente

**Contexto:** `modulos/paralelo/ux.md`, escrita por la IA con lo aprobado en D-226, como la de Frentes (D-177). Se ve funcionando en la prueba de la parte 1 y se ajusta ahí.
**Decisión:** los dos ajustes nuevos van en Ajustes › Capacidades › Avance solo, arriba de las condiciones de hoy: «A la vez» como un número de 1 a 4 y «Solo cuando no uso Iridium» con «Después de [10] minutos sin usar» debajo, en gris mientras esté apagado. La tarjeta de Inicio de un proyecto donde avanza sola dice «▶ Avanzando sola · <paso>» en lugar de «● Trabajando», con **Frenar** en su menú. La cabecera de Inicio suma «2 avanzando solas» solo cuando hay alguno. El aviso al volver no cambia de forma: junta los renglones de todos.
**Motivo:** reusa lo que ya existe (la tarjeta, el aviso, la conversación con «para avanzar sola») sin una pantalla nueva; lo que avanza sin vos se distingue de lo que pediste vos de un vistazo.
**Consecuencias:** frenar un paso desde la tarjeta (Should de la definición) entra en la parte 1 porque es barato con el menú que ya está; el diseño técnico decide cómo se lleva la cuenta de los pasos en marcha.

## D-228 — La Biblioteca, aprobada como skill propia, y verla desde Iridium pasa a Should
- **Fecha:** 2026-12-02
- **Ámbito:** frente Biblioteca
- **Hito o paso:** 10; paso 2 del frente (Q-350, opción A; Q-349 volvió con una duda)
- **Estado:** vigente

**Contexto:** `modulos/plantillas/definicion-biblioteca.md`. En Q-349 la duda era cómo se verían en Iridium el CSS y las maquetas si viven en una skill; se aclaró que una skill es una carpeta dentro de Iridium con un índice, y que Iridium la lee como cualquier carpeta.
**Decisión:** la biblioteca es una skill propia, `biblioteca`, en el complemento de Iridium (`recursos/plugins/iridium/skills/biblioteca/`), con la definición como está. «Ver la biblioteca desde Iridium» (leerla por áreas, buscar y abrir vivas las maquetas de los catálogos) pasa de Could a Should: va después de mudar lo que hay y antes del catálogo de estilos (T-143).
**Motivo:** un solo lugar, que crece sin pesar en cada chat; y para elegir un estilo hace falta verlo vivo.
**Consecuencias:** Biblioteca y Entrada en el glosario; sigue PL-I3 (armar la skill, la forma de una entrada con su control y mudar lo que hay).

## D-229 — El diseño técnico de la parte 1 de En paralelo
- **Fecha:** 2026-12-02
- **Ámbito:** frente En paralelo
- **Hito o paso:** 10; paso 5 del frente
- **Estado:** vigente

**Contexto:** `modulos/paralelo/diseno-tecnico.md`, con lo aprobado en D-226 y la UX de D-227. Cambia el motor de D-178.
**Decisión:** el mismo `AvanceSolo`, con una lista de pasos en marcha en vez de uno; toma a lo sumo uno por mirada (cada minuto), con el uso leído de nuevo. «Ninguna IA trabajando» sale salvo con «Solo cuando no uso Iridium» prendido, que vuelve a todo lo de antes. Las reservas se restan de lo disponible antes de elegir. El proyecto que usás es el que estaba en pantalla al tocar Iridium por última vez, durante 10 minutos. La ficha de cada sesión dice qué paso avanza (para la tarjeta de Inicio y Frenar el avance), y un paso que pasó con vos delante ya no entra al aviso al volver. Dos iteraciones: PA-I1 (el motor y los ajustes) y PA-I2 (lo que se ve).
**Motivo:** reusar el motor probado y no arrancar dos sesiones con el mismo uso viejo.
**Consecuencias:** D-178 › 2 cambia (la condición «ninguna IA trabajando» sale); D-178 › 4 suma el proyecto que usás en Iridium. Antes de cerrar PA-I1 se mide cuánto aguanta la PC con 1, 2 y 4 sesiones. Ajuste al construir PA-I2 (2026-12-02): si estabas o no se anota en cada paso al empezar y al terminar, con los 5 minutos del aviso o los minutos sin usar del avance si son menos (así, con 2 minutos, lo que tomó mientras no estabas entra igual); los pasos anotados antes entran como antes. El «aprox.» de lo gastado queda para cuando el aviso muestre lo gastado, que hoy no lo muestra (`termino` ya se anota).

## D-230 — «Aprobar provisionalmente» manda una respuesta y la prueba sigue abierta
- **Fecha:** 2026-12-02
- **Ámbito:** frente Orden; framework
- **Hito o paso:** 10; Q-352 (T-164)
- **Estado:** vigente

**Contexto:** T-164: poder dar por buena una prueba sin probarla todavía, para que la IA (y el avance solo) siga.
**Decisión:** opción A de Q-352, con el nombre que pediste: el botón se llama **Aprobar provisionalmente**. Manda una respuesta marcada así; la IA la procesa, cierra lo que esperaba (la iteración o el frente) y deja la prueba abierta con la palabra `provisional` en su `Tipo:`. Queda plegada al final de la Bandeja, en «Para probar con el uso», sin contar ni frenar; cuando la probás, la contestás como siempre y lo que falle vuelve como trabajo del frente.
**Motivo:** la IA se entera enseguida, también el avance solo, y la prueba no se pierde.
**Consecuencias:** cambia el framework (una palabra nueva en `Tipo:`, cómo se procesa una respuesta provisional), su lector y el control, en el mismo cambio (D-086). T-164 pasa a `pendiente` y entra a la ruta de Orden.

## D-231 — Cómo se arma la biblioteca: sus datos, su control y la regla que queda en el framework
- **Fecha:** 2026-12-02
- **Ámbito:** frente Biblioteca; framework
- **Hito o paso:** 10; PL-I3 (decisión técnica de la IA, dentro de D-228)
- **Estado:** vigente

**Contexto:** armar la skill `biblioteca` aprobada en D-228 y mudarle las recetas y el repaso de las maquetas.
**Decisión:** cada entrada lleva arriba **Clase:**, **Para:**, **Se aplica:**, **Fuente:** y **Revisada:**, y al final `## Dónde buscar más` con uno a tres enlaces (salvo las de `fuentes`); una receta, además, `## Cómo se prueba`. Una entrada de más de 300 líneas se avisa para partirla. El control lo revisa solo en el repo que trae la biblioteca (el de Iridium), como las novedades del framework (T-64): no les cuesta nada a los demás proyectos. El framework conserva una regla sin depender de que la IA mire el índice: las pruebas no ocupan la pantalla del usuario (la receta se nombra ahí). `referencias/06-ui.md` conserva la sección «Repaso antes de mostrar una maqueta», que ahora manda a la entrada, para no romper las citas de los proyectos. Las novedades viejas que citan `recetas/…` no se tocan: el framework dice que hablan de las mismas entradas, ahora en la biblioteca.
**Motivo:** que una entrada mal escrita se vea antes de llegar a un proyecto, sin sumar trabajo en cada chat; y que lo que ya pedía el framework siga pasando aunque la IA no abra la biblioteca.
**Consecuencias:** no hace falta novedad (ningún proyecto tiene que cambiar nada). Probado con Haiku en una carpeta descartable: al pedirle una maqueta cargó la biblioteca sola, leyó solo el repaso y después la escribió.

## D-232 — Cómo se construyeron el aviso a la IA y Aprobar provisionalmente
- **Fecha:** 2026-12-02
- **Ámbito:** frente Orden; framework
- **Hito o paso:** 10; OR-I6 (T-148, dentro de D-215) y OR-I7 (T-164, dentro de D-230); decisión técnica de la IA
- **Estado:** vigente

**Contexto:** construir lo decidido en D-215 y D-230.
**Decisión:**
1. **Lo que espera a la IA** sale de los mismos lectores que la Bandeja, la Revisión, Ideas y la tarjeta: las respuestas sin procesar, los comentarios abiertos, las ideas `nueva` y las novedades del framework (solo en un proyecto con framework). Va en la instrucción al abrir cada sesión de un chat de proyecto (no en el general ni en Skills), con los códigos (hasta cinco y «y N más»). Reemplaza a la línea de los comentarios de la Revisión (H-R6), que queda dentro.
2. **Al terminar un turno**, después del control: si desde que se le dijo llegó una respuesta o un comentario, Iridium se lo manda a la misma conversación y la pestaña sigue trabajando; en la conversación se ve una línea gris («Iridium le avisó que llegó Q-n mientras trabajaba»). Una sola vez por mensaje del usuario, para no hacer ciclos. Una idea o una novedad que llega sola no abre otro turno: va en la instrucción del próximo chat. Vale también para el avance solo.
3. **Aprobar provisionalmente reemplaza a Postergar** (D-063): el mismo lugar en las pruebas de la Bandeja, con lo marcado hasta ese momento. La línea de la respuesta le dice a la IA qué hacer (también desde VS Code); las respuestas viejas «Postergada» se leen como provisionales. El arranque y el avance solo ya no las saltean: la idea es que la IA siga enseguida.
4. **Para probar con el uso** sale de la respuesta, no de la palabra: una pregunta abierta con su respuesta provisional ya procesada va plegada al final de la Bandeja, sin contar ni frenar, aunque la IA se olvide de `provisional`. El control lo marca (y la palabra en algo que no es una prueba aprobada así). La respuesta de verdad reemplaza a la provisional, aunque esta tenga «Procesada».
**Motivo:** que la IA y el usuario vean lo mismo, sin gastar turnos en lo que no hay que procesar; y que una prueba aprobada provisionalmente nunca se pierda.
**Consecuencias:** cambia el framework (`provisional` en `Tipo:` y cómo se procesa la respuesta) con su lector y su control, en el mismo cambio (D-086). No hace falta novedad: ningún proyecto tiene que cambiar nada.

## D-233 — Cómo dice cada frente qué toca y cómo se calcula qué puede ir a la vez
- **Fecha:** 2026-12-02
- **Ámbito:** frente En paralelo; framework
- **Hito o paso:** 10; parte 2 del frente (T-158, PA-I3); decisión técnica de la IA dentro de D-226
- **Estado:** vigente

**Contexto:** la definición (D-226 › Parte 2) pide que cada frente diga qué toca y que Iridium calcule qué frentes pueden ir a la vez. `modulos/paralelo/ux.md` y `diseno-tecnico.md` › Parte 2.
**Decisión:** una línea `**Toca:**` en la cabecera del `estado.md` de cada frente, con rutas entre comillas invertidas separadas por ` · ` (o «nada fuera de su carpeta»); una ruta vale por todo lo que contiene y no lleva comodines. No van los documentos generales, la carpeta del frente ni lo que todo cambio atraviesa (el puente, los tipos compartidos). Dos frentes chocan si comparten una ruta o una contiene a la otra; Iridium lo calcula al leer el mapa y Frentes lo dice debajo del nombre de cada frente con algo por hacer: con cuáles puede ir a la vez, con cuáles no y qué comparten, y cuáles no dicen qué tocan. El control pide la línea en el frente en curso o con un paso por hacer y marca lo mal escrito. Novedad para los proyectos con frentes.
**Motivo:** saber de un vistazo qué puede ir junto antes de la parte 3, sin una segunda lista que se desfase (D-175).
**Consecuencias:** cambia el framework con su lector, su control y sus pruebas en el mismo cambio (D-086). Los frentes de Iridium con algo por hacer ya dicen qué tocan. La parte 3 usa estos choques para decidir qué dos frentes del mismo proyecto puede mandar a la vez.

## D-234 — Las ideas aprobadas sin frente pasan a frentes
- **Fecha:** 2026-12-02
- **Ámbito:** general
- **Hito o paso:** 10; pedido del usuario en el chat
- **Estado:** vigente

**Contexto:** el usuario pidió transformar las ideas aprobadas en frentes abiertos y preparar el frente para pasar Iridium a Android. Había nueve ideas aprobadas sin frente (T-9, T-13, T-14, T-82, T-95, T-140, T-141, T-160, T-161), más el puente (T-8).
**Decisión:**
1. **Frentes nuevos, con su carpeta, su ruta y lo que tocan:** Android (T-9, T-8, T-13, T-14; producto hermano, `en curso`, con la propuesta escrita, espera Q-358), Plugins (T-95), Demo (T-82) y Novedades (T-160), los tres `pendiente`.
2. **Lo que ya tiene frente va a su ruta:** T-140 y T-141 (la conversación) a Paridad, y T-161 (aprobar mostrando lo que se aprueba) a Orden. Abrir un frente para una o dos tareas chicas de una sección que ya existe duplica la documentación sin ganar nada.
3. **Linux se separa de T-9** como T-167, del Núcleo: no es del celular y no tiene flujos propios.
4. **Lo que no es idea sigue como estaba:** T-30 a T-36 (lo que quedó de la definición) y T-162.
**Motivo:** que cada idea aprobada tenga un camino en el Mapa y que el avance solo pueda tomar sus pasos sin el usuario (las propuestas y las maquetas van `sola`).
**Consecuencias:** prefijos nuevos en `README.md` (`AN`, `PG`, `DE`, `NV`). El frente Android cambia la arquitectura cuando llegue su diseño técnico (las funciones de la pantalla, también por la red).

## D-235 — Lo que llega mientras la IA trabaja no se le avisa: lo ve al empezar
- **Fecha:** 2026-12-02
- **Ámbito:** frente Orden
- **Hito o paso:** 10; OR-I6 (T-148); respuesta del usuario en Q-356
- **Estado:** vigente; cambia D-215 en lo del final del turno

**Contexto:** D-215 decía que Iridium le suma a la instrucción de cada chat lo que espera y que, si llegaba una respuesta o un comentario mientras la IA trabajaba, se lo avisaba al terminar el turno y la IA seguía. Al probarlo (Q-356), el usuario: «puedo haber contestado una pregunta que no tiene nada que ver y si la IA se pone a trabajar en ese momento sobre ese tema puede gastar mucho más uso de lo que se gastaría en un chat vacío».
**Decisión:** el aviso es solo al empezar: la instrucción de cada chat nuevo dice lo que espera (respuestas, comentarios, ideas, novedades). Al terminar un turno ya no se le manda nada ni la pestaña sigue trabajando. Las conversaciones de antes que tienen ese aviso lo siguen mostrando como su línea gris.
**Motivo:** procesar en un chat cargado lo que llegó de otro tema cuesta más que hacerlo en uno nuevo (`research/costo-de-contexto.md`); el aviso es un indicador para cuando la IA arranca, no un pedido de trabajo (D-196).
**Consecuencias:** lo que respondés con la IA trabajando espera al próximo chat (Continuar en uno nuevo, o el avance solo). Sale la prueba de Playwright del aviso al final del turno; la de Vitest comprueba que ya no se manda.

## D-236 — La biblioteca, con un ícono propio en la barra de la izquierda
- **Fecha:** 2026-12-02
- **Ámbito:** frente Biblioteca
- **Hito o paso:** 10; paso 4 (UX) del frente; Q-357
- **Estado:** vigente

**Contexto:** `modulos/plantillas/ux-biblioteca.md` › Dónde va proponía tres lugares: en Skills debajo de Framework (recomendada), un ícono propio en la barra de la izquierda, o dentro de Diseño de cada proyecto.
**Decisión:** opción B: **Biblioteca** es una sección propia, con su ícono en la barra de la izquierda, entre Skills y los Ajustes. Lo de adentro es lo de las maquetas (la lista por áreas con buscador, una entrada abierta, un catálogo). A la derecha va el chat de Skills, que sigue sirviendo para preguntar «Sobre la entrada …»; cambiar una entrada se pide en el proyecto de Iridium, como el framework.
**Motivo:** el usuario la quiere a mano, no escondida dentro de Skills.
**Consecuencias:** la barra suma un ícono (y su atajo, el que sigue a los de hoy). La iteración PL-I4 la construye: el lector de la biblioteca hacia la pantalla, la sección, la entrada abierta y sus pruebas; el catálogo vivo espera a T-143. Las maquetas se ajustan al lugar nuevo en la misma iteración.

## D-237 — Iridium llega al celular como una app Android propia
- **Fecha:** 2026-12-02
- **Ámbito:** frente Android (producto hermano)
- **Hito o paso:** 10; paso 1 (propuesta) del frente; Q-358
- **Estado:** vigente

**Contexto:** `modulos/android/propuesta.md` › Alternativas: A) primero en el navegador del celular por Tailscale y después APK (recomendada), B) directo una app Android propia, C) Iridium entero en el celular sin la PC, D) solo Remote Control de Claude.
**Decisión:** opción B: una **app Android propia**, que habla con la Iridium de la PC. Lo que no cambia (de la propuesta): la IA sigue trabajando en la PC y el celular es una ventana a ella; con la PC apagada, el celular muestra lo último que vio y no manda nada. La conexión va solo por la red privada (Tailscale) y con emparejamiento.
**Motivo:** el usuario prefiere la mejor integración con el celular desde el principio (avisos, Compartir con Iridium, la cámara) a una versión intermedia en el navegador.
**Consecuencias:** es más largo que A y es otra app que mantener al ritmo de Iridium: la definición acota qué entra primero. La verificación de desarrolladores de Android de 2027 pesa desde el primer APK (va a la investigación, T-13). Con qué se escribe la app (nativa o con tecnología web adentro) lo decide el diseño técnico con su `Q-n`; la PC igual tiene que ofrecer sus funciones por la red, que cambia `05-arquitectura.md`.

## D-238 — La app del celular empieza por emparejar, Inicio, la Bandeja, las ideas y los avisos
- **Fecha:** 2026-12-02
- **Ámbito:** frente Android (producto hermano)
- **Hito o paso:** 10; paso 2 (definición) del frente; Q-359
- **Estado:** vigente

**Contexto:** `modulos/android/definicion.md` proponía qué entra primero: A) emparejar, Inicio, la Bandeja, anotar ideas con foto y los avisos, con el chat del proyecto después (recomendada); B) el chat del proyecto también desde el principio; C) solo los avisos y contestar la Bandeja.
**Decisión:** opción A. La definición queda aprobada como está: el Must es emparejar, Inicio, la Bandeja (contestar y aprobar provisionalmente), anotar ideas con foto, los avisos y el uso sin la PC (lo último visto y lo escrito en espera); el chat del proyecto, frenar el avance, el APK listo, Compartir con Iridium y la actualización sola son Should.
**Motivo:** es lo que más destraba al usuario lejos de la PC y lo más chico para una primera versión.
**Consecuencias:** la ruta del frente sigue en ese orden: investigación (T-13), maquetas de pantalla chica, diseño técnico y después la construcción de lo Must. Los términos de la definición (Emparejar, La app del celular, En espera) pasan al glosario de `02-definicion.md`.

## D-239 — Quedarme con lo de la nube: descartar lo de esta PC sin la IA, con respaldo
- **Fecha:** 2026-12-02
- **Ámbito:** general (Git, H-16; T-171)
- **Hito o paso:** 10; pedido del usuario en el chat
- **Estado:** vigente (suma a D-159 y D-222 lo que se hace a mano cuando choca)

**Contexto:** cuando GitHub tiene cambios nuevos y esta PC tiene algo sin subir que choca, Iridium no junta nada (D-159, D-222) y la única salida era pedírselo a la IA. Si la IA no está y lo de esta PC no importa, no había forma de destrabarlo a mano.
**Decisión:**
1. En Git, cuando esta PC tiene commits sin subir, algo que choca con lo que baja o un merge a medias, un botón chico «Quedarme con lo de la nube».
2. Con su confirmación (dice qué se descarta; el foco empieza en Cancelar), deshace lo que haya quedado a medias y deja el proyecto igual que el remoto.
3. Antes, guarda aparte lo de esta PC: los commits sin subir en una rama local `iridium-respaldo-AAAAMMDD-HHMMSS` (no se sube) y los cambios sin commit, con los archivos nuevos, en un stash. Si no puede guardarlo, no descarta nada. Lo ignorado (dependencias, claves) no se toca.
4. Espera a la IA y a que termine de sincronizar, como Commit y subir.
**Motivo:** es la salida del caso límite sin código ni consola, y el respaldo hace que equivocarse no cueste nada: la IA lo puede recuperar.
**Consecuencias:** los avisos de «chocan» nombran el botón. Ideas para seguir: descartar un archivo (T-172), ver y recuperar lo guardado aparte (T-173) y elegir archivo por archivo (T-174). Probado con repositorios de verdad (`tests/t171-quedarme-con-la-nube.test.ts`) y con la app abierta (`i5-git.spec.ts`).

## D-240 — OpenAI entra como Codex con la cuenta de ChatGPT, por su App Server
- **Fecha:** 2026-12-03
- **Ámbito:** general (la frontera del motor, D-007, D-025; frente OpenAI, T-175)
- **Hito o paso:** 10; pasos 1 y 2 del frente; Q-363
- **Estado:** vigente

**Contexto:** había tres caminos (`modulos/openai/propuesta.md` › Alternativas): Codex con la cuenta de ChatGPT, la API de OpenAI con clave o la librería chica de Codex. S-10 probó el primero desde la PC.
**Decisión:** opción A. Codex trabaja con la cuenta de ChatGPT de la PC, por el App Server (`codex app-server`, el mismo de la app de Codex), con el `codex.exe` del paquete `@openai/codex` en versión fija. Va en *bypass* (`never` y `danger-full-access`), con la instrucción de Iridium como instrucción de la sesión y las skills de Iridium ofrecidas con `skills/extraRoots/set`. Una cuenta con clave de API no cuenta como cuenta de Codex.
**Motivo:** es el mismo agente que la app de Codex, sin costo aparte, y da todo lo que Iridium le pide al motor salvo los comandos con «/» y los estilos.
**Consecuencias:** Codex es el segundo motor detrás de la misma frontera (`main/motor/codex.ts`); su protocolo es experimental: al subir la versión, `tools/probar-codex.ts` a mano. Iridium cierra el proceso de Codex al salir.

## D-241 — Se elige la IA en el selector de modelo; una conversación sigue con la suya
- **Fecha:** 2026-12-03
- **Ámbito:** general (la conversación del proyecto; frente OpenAI)
- **Hito o paso:** 10; paso 2 del frente; Q-364
- **Estado:** vigente

**Contexto:** cada IA guarda sus conversaciones en su lugar; había que decidir dónde se elige con cuál se trabaja.
**Decisión:** opción A. El selector de modelo del chat muestra los modelos de Claude y, debajo, «OpenAI · Codex» con el plan y el uso de la cuenta. Una conversación sigue siempre con la IA con la que empezó; elegir un modelo de la otra IA en medio de una conversación abre una nueva. Debajo del título, la conversación dice «con Codex». Las conversaciones y los modelos de Codex llevan el prefijo `codex:` en su id, y un repartidor manda cada cosa a su IA; lo que no es de una conversación (comandos, conectores, estilos, el uso de 5 horas) lo sigue dando Claude.
**Motivo:** se cambia en el momento y se ve con quién se habla, sin mezclar dos historiales.
**Consecuencias:** sin cuenta de ChatGPT en Codex el selector queda como antes. El modelo se sigue guardando por proyecto (C-58).

## D-242 — Codex se prueba con la cuenta gratis, el modelo más barato y el menor esfuerzo
- **Fecha:** 2026-12-03
- **Ámbito:** frente OpenAI
- **Hito o paso:** 10; Q-365
- **Estado:** vigente

**Contexto:** el Codex de la PC usa una cuenta de ChatGPT gratis, con un uso por 30 días; un turno chico gastó el 1 % (S-10 y `tools/probar-codex.ts`).
**Decisión:** opción A, con la nota del usuario: se sigue con esta cuenta para la primera fase, que es usar Codex desde el chat de Iridium. Las pruebas reales van con el modelo más barato (GPT-6-Luna) y el esfuerzo más bajo, y las demás, con el Codex falso. En Iridium, al pasar a un modelo de Codex el esfuerzo queda en Bajo, y una conversación de Codex sin modelo de Codex elegido usa el predeterminado de la cuenta con esfuerzo Bajo.
**Motivo:** la cuota gratis es chica; alcanza para la primera fase si no se gasta en pruebas.
**Consecuencias:** las iteraciones que siguen (OA-I2 a OA-I4) se prueban con el Codex falso salvo un turno real por iteración.

## D-243 — El avance solo sigue el orden de la ruta de cada frente
- **Fecha:** 2026-12-03
- **Ámbito:** frente Frentes (el motor del avance solo y el robot de la tarjeta)
- **Hito o paso:** 10; pedido del usuario («hay frentes marcados para ir solos y no avanza nada»)
- **Estado:** vigente

**Contexto:** el motor ofrecía todos los pasos `sola` de un frente y elegía lo chico primero: en OpenAI habría tomado la calidad (OA-I4, chico) antes de construir OA-I2 y OA-I3. Además, las maquetas de Android y la decisión de la parte 3 de En paralelo figuraban como «pueden ir solas» en el Próximo paso, pero su paso de la ruta no tenía la marca `sola`, que es lo único que lee el motor.
**Decisión:** de cada frente, el avance solo ofrece solo el primer paso del camino que puede tomar (`[ ]`, `sola`, con tamaño y sin pregunta abierta), con sus ramas; los de más abajo esperan a que ese se haga. Un paso sin `sola` en el medio no frena. El robot de la tarjeta usa la misma regla. El framework pide marcar `sola` en la ruta lo que el Próximo paso dice que puede ir solo.
**Motivo:** la ruta va en orden; tomar un paso posterior rehace o adelanta trabajo que depende del anterior.
**Consecuencias:** un frente avanza de a un paso por vez; si su primer paso es grande y el período no alcanza, ese frente espera aunque tenga algo chico después.

## D-244 — El avance solo trabaja con Claude salvo que elijas la IA de cada proyecto
- **Fecha:** 2026-12-03
- **Ámbito:** frente OpenAI (el avance solo y En paralelo con Codex, OA-I2); frente Frentes
- **Hito o paso:** 10; paso 7 del frente; se confirma en Q-369
- **Estado:** reemplazada en parte por D-252

**Contexto:** la definición pide el avance solo y En paralelo con Codex «si el usuario lo elige para eso». Como el modelo se guarda por proyecto (C-58), un proyecto con un modelo de Codex habría hecho que el avance solo gastara el uso gratis de Codex sin que nadie lo eligiera; y el avance solo miraba solo el uso de Claude.
**Decisión:** (cambiada por D-252) en Ajustes › Capacidades › Avance solo, «Trabaja con»: Claude (al principio) o la IA de cada proyecto; solo aparece con Codex en la PC. Con Claude, un modelo de Codex elegido en el proyecto no cuenta y abre con el de Claude de siempre. Con la IA de cada proyecto, los que tienen un modelo de Codex trabajan con Codex y miran su uso: su ventana principal hace de período y de tope (deja libre el mismo %, y nada pasado el % de la semana). Cada IA espera por su lado si se queda sin uso: sin el de Claude, lo de Codex sigue, y al revés; lo de Codex no necesita la sesión de Claude. «A la vez» cuenta los dos juntos. `arranques.json` anota `ia: "codex"` y el uso de Codex.
**Motivo:** que gastar el uso de Codex sea una elección y no un efecto del modelo del chat; y que cada IA se frene por lo suyo.
**Consecuencias:** sin Codex, el avance solo queda como antes. Elegir el modelo de un proyecto ahora también decide con qué IA avanza solo, si el ajuste lo pide.

## D-245 — Con Codex: sin «/», sus conectores en Capacidades y la PC y el navegador según los interruptores de Iridium
- **Fecha:** 2026-12-03
- **Ámbito:** frente OpenAI (OA-I3); Capacidades (D-189)
- **Hito o paso:** 10; paso 7 del frente; se confirma en Q-370
- **Estado:** vigente

**Contexto:** Codex no tiene comandos con «/» (S-10), pero la conversación mostraba los de Claude. Sus conectores y su uso de la PC y del navegador vienen de su propia configuración (`~/.codex/config.toml` y sus complementos), que en esta PC tiene todo prendido; los interruptores de Iridium solo llegaban a Claude. Su uso se leía solo al abrir Iridium, y sin cuenta de ChatGPT no había cómo entrar desde Iridium.
**Decisión:** en una conversación de Codex (o una nueva con un modelo de Codex) no hay lista de «/», ni «Comandos» en el +, ni aviso de comandos escondidos: lo que empieza con «/» le llega como texto. Ajustes › Capacidades suma la fila Codex (el plan y el uso; sin sesión, Iniciar sesión con ChatGPT, que abre el navegador) y «Conectores de Codex» aparte, con Conectar en el navegador y su interruptor. Los interruptores de Iridium valen para las dos IA: con «Usar la PC» apagado, Codex va sin su uso de la PC; con «Navegador» apagado, sin sus complementos de navegador; y sin los conectores apagados en Iridium. Se aplica en cada conversación de Codex (`config` de `thread/start` y `thread/resume`), sin escribir en la configuración de Codex. Los complementos que trae Codex (la PC, el navegador, sus herramientas) no se listan como conectores. El uso de Codex se vuelve a leer, sin gastar, al terminar cada turno suyo.
**Motivo:** que Codex respete lo mismo que Claude en Iridium (la PC y el navegador, solo cuando los prendés) sin tocar la app de Codex, y que todo lo de Codex se maneje desde Iridium.
**Consecuencias:** con los interruptores apagados (como vienen), Codex en Iridium ya no usa la PC ni el navegador aunque la app de Codex los tenga prendidos. «Usar la PC» se puede prender con Codex aunque falte Windows-MCP (que es solo de Claude). Probado con el Codex real sin gastar (los conectores y apagar por conversación, `spikes/S-10-codex/capacidades.mjs` y `apagar.mjs`); iniciar sesión y Conectar, con el Codex simulado y el falso.

## D-246 — Cuando falta Codex, se trabaja con Claude y lo de Codex se dice con su nombre
- **Fecha:** 2026-12-03
- **Ámbito:** frente OpenAI (OA-I4, la calidad)
- **Hito o paso:** 10; paso 8 del frente
- **Estado:** vigente

**Contexto:** un proyecto puede tener guardado un modelo de Codex y Codex dejar de estar: sin sesión de ChatGPT, sin ese modelo o sin su programa. El selector ya mostraba un modelo de Claude, pero la conversación nueva se iba igual a Codex (o a Claude con el nombre de un modelo de Codex) y fallaba; «/» desaparecía. Las fallas de Codex se contaban como las de Claude: sin sesión de Codex, Iridium daba por perdida la sesión de Claude.
**Decisión:** un modelo de Codex guardado que hoy no se ofrece cuenta como sin elegir, en la ventana y en el proceso principal: la conversación nueva va con Claude y con «/», como muestra el selector (no se borra lo guardado: vuelve a valer cuando Codex vuelve). Una conversación de Codex sigue siendo de Codex: sin su programa, dice que falta Codex; si Codex ya no la tiene (se borró desde su app), lo dice y propone una nueva; con un modelo que Codex ya no ofrece, sigue con el de la cuenta. Sin sesión, sin uso o sin conexión, el aviso nombra a Codex (sin sesión, con dónde iniciarla) y no toca la sesión ni el uso de Claude; el uso agotado dice cuándo se libera, con el uso de la cuenta.
**Motivo:** que lo que se ve en el selector sea lo que trabaja, y que una falla de Codex no se confunda con una de Claude.
**Consecuencias:** probado con el Codex simulado, el falso con la app abierta y, sin gastar, con el real (`spikes/S-10-codex/viejas.mjs`: lo que dice Codex de una conversación que no tiene y que acepta un modelo que no existe hasta el turno).

## D-247 — Un subagente se ve como un bloque propio, con lo que hace y lo que gastó
- **Fecha:** 2026-12-03
- **Ámbito:** frente Paridad (T-156)
- **Hito o paso:** 10; el frente en operación
- **Estado:** vigente

**Contexto:** cuando la IA le pasa una tarea a un subagente (la herramienta `Agent` de Claude Code), la conversación mostraba solo «Le pidió a un agente» entre las demás herramientas: no se veía qué hacía adentro, cuánto tardaba ni cuánto gastaba (`research/subagentes-y-paralelo.md`, Q-346: sin agentes propios, solo verlo mejor).
**Decisión:** la herramienta que lanza un subagente lleva al subagente (su tipo, estado, pasos, usos, tokens y tiempo), y el motor avisa cada cambio con el evento `agente`, entero, que reemplaza la línea en su lugar. En vivo sale de los mensajes del subagente (`parent_tool_use_id`), de `task_progress` y `task_notification` y del resultado de su herramienta; uno de fondo sigue «trabajando» hasta su aviso y detener el turno no lo toca. Al reabrir, del `toolUseResult` guardado en el `.jsonl` y de su propia conversación (`getSubagentMessages`); sin resultado, el estado no se sabe y no se inventa. Se guardan hasta sus últimos 200 pasos. En la ventana es un bloque propio dentro del proceso, con un riel: la tarea, «Trabajando · 40 s · 6 pasos · 9 mil tokens» con su último paso, «Terminó en 2 min · 16 pasos · 108 mil tokens» al final, y desplegado lo que hizo. Lo que hace un subagente lanzado por otro subagente cuenta como un paso del primero.
**Motivo:** que se vea lo que la IA delega y cuánto cuesta sin gastar nada más: todo sale de lo que Claude Code ya manda o guarda.
**Consecuencias:** Codex no tiene subagentes: sus conversaciones no cambian. Los tokens son los que informa Claude Code para el subagente (con la caché incluida), no un porcentaje del uso. Se prueba con el Claude Code real en Q-372.

## D-248 — Dos IA en el mismo proyecto: Iridium da los números y la copia no toca el `estado.md` general
- **Fecha:** 2026-12-03
- **Ámbito:** frente En paralelo (parte 3, T-157); el framework
- **Hito o paso:** 10; paso 2 del frente (la definición de la parte 3)
- **Estado:** vigente

**Contexto:** un frente en paralelo trabaja en una copia aparte del proyecto y se junta solo, como entre dos PC; dos sesiones sacarían el mismo número de `D-n` o `Q-n` y reescribirían el mismo `estado.md` (`modulos/paralelo/definicion.md` › Parte 3 › Las salidas).
**Decisión:** la A de Q-368. Los números los da Iridium: la sesión los pide con un comando del framework y nunca se repiten. En una copia, la sesión escribe lo de su frente como siempre; en `decisiones.md` y `trabajo.md` solo agrega al final y cambia sus `T-n` (se juntan sumando); el `estado.md` general no lo toca: sus `Q-n` van a «Preguntas abiertas» del `estado.md` de su frente, que la Bandeja y la tarjeta también leen. La conversación del proyecto pasa después a «En qué estamos» general lo que cerraron los frentes en paralelo.
**Motivo:** casi nunca choca, juntar no gasta uso ni depende de una IA y los números quedan seguidos.
**Consecuencias:** cambia D-021 (una conversación por proyecto) y cierra lo pendiente de D-224. Trabajo del framework: el comando de los números, las `Q-n` en el `estado.md` de un frente con su lector y su control (D-086) y su novedad. Sigue la UX y el diseño técnico de la parte 3.

## D-249 — Los plugins de un proyecto son de Iridium: muestran, hacen y avisan
- **Fecha:** 2026-12-03
- **Ámbito:** frente Plugins (T-95)
- **Hito o paso:** 10; paso 1 del frente (la propuesta)
- **Estado:** vigente

**Contexto:** un plugin agrega algo a un solo proyecto; los mods de Claude dibujan paneles que Iridium no mostraría, porque dibuja su propia conversación (`modulos/plugins/propuesta.md`).
**Decisión:** la A de Q-373. Plugins propios de Iridium: un panel o una tarjeta en el proyecto, botones que hacen algo y avisos; andan igual con Claude y con Codex, y los escribe la IA para cada proyecto. Las reglas y vigilar lo que hace la IA (frenar un comando) quedan para más adelante.
**Motivo:** lo que más se ve, sin atarse a una IA y con poco riesgo.
**Consecuencias:** la definición (`modulos/plugins/definicion.md`) fija qué es un plugin, dónde se ve, cómo se carga y se apaga y qué pasa si falla.

## D-250 — La demo de la primera vez es en vivo, con los modelos que haya
- **Fecha:** 2026-12-03
- **Ámbito:** frente Demo (T-82)
- **Hito o paso:** 10; paso 1 del frente (la propuesta)
- **Estado:** vigente

**Contexto:** la demo muestra el circuito de Iridium con un proyecto de prueba (`modulos/demo/propuesta.md`); se eligió con qué IA y qué pasa sin sesión.
**Decisión:** la A de Q-374: en vivo con la IA real y, sin sesión o si se corta, grabada sin IA. El modelo no está escrito fijo: la demo lista los modelos que ofrecen Claude y Codex en esa PC y recomienda el más barato (hoy Claude Haiku 5.5 o GPT-6-Luna en Bajo); si el recomendado ya no existe, se elige entre los que hay, sin error.
**Motivo:** que se vea el circuito de verdad casi sin gasto, que nunca quede trabada, y que un modelo que se retira no la rompa antes de que Iridium se ponga al día (la nota del usuario en Q-374).
**Consecuencias:** la definición dice cómo se elige el recomendado entre los disponibles (por nombre de familia y, si no, el primero de la lista de cada IA).

## D-251 — En las novedades, cuenta como visto lo que viste pasar
- **Fecha:** 2026-12-03
- **Ámbito:** frente Novedades (T-160)
- **Hito o paso:** 10; paso 4 del frente (UX)
- **Estado:** vigente

**Contexto:** las novedades de Iridium (Ajustes › Acerca de) y las de cada proyecto (su sección Novedades) resaltan lo no visto (`modulos/novedades/ux.md`).
**Decisión:** la C de Q-375: abrir la sección marca todo como visto, y lo que hizo la IA en un chat tuyo en esta PC entra ya visto; queda resaltado solo lo del avance solo y lo que llegó de la otra PC.
**Motivo:** marca justo lo que no viste pasar, sin tareas.
**Consecuencias:** el diseño técnico tiene que saber de quién es cada commit (un chat de esta PC, el avance solo u otra PC) y guardar hasta dónde se vio, por proyecto.

## D-252 — El avance solo trabaja con el modelo que elegís en Ajustes
- **Fecha:** 2026-12-03
- **Ámbito:** frente OpenAI (OA-I2); frente Frentes
- **Hito o paso:** 10; paso 7 del frente
- **Estado:** vigente

**Contexto:** D-244 puso «Trabaja con: Claude · la IA de cada proyecto». En Q-369 el usuario pidió otra cosa: elegir su modelo favorito en las opciones y listo, sin que dependa del modelo de cada proyecto.
**Decisión:** en Ajustes › Capacidades › Avance solo, «Trabaja con» es un menú con los modelos que hay (los de Claude y, con Codex en la PC, los de Codex); el avance solo usa ese en todos los proyectos. Al principio, el de Claude de siempre. Si el elegido deja de estar (Codex sin sesión o un modelo retirado), trabaja con el de Claude de siempre, como D-246. El esfuerzo es el que tiene el proyecto con ese modelo; con Codex, el de Codex por defecto (Bajo en GPT-6-Luna).
**Motivo:** una sola elección, a la vista, y nada se gasta de Codex sin que lo elijas.
**Consecuencias:** reemplaza la elección de D-244 («la IA de cada proyecto» deja de existir); lo de cada IA esperando por su uso queda, pero con un solo modelo hay una sola IA a la vez. El ajuste guardado `ia: "proyecto"` se lee como el de Claude de siempre. Precisada por D-326: sin modelo elegido, el avance trabaja con el preferido de Ajustes › IA, no con el del proyecto.

## D-253 — Novedades: de quién es cada commit sale de esta PC, y las versiones son las que abriste
- **Fecha:** 2026-12-03
- **Ámbito:** frente Novedades (T-160)
- **Hito o paso:** 10; paso 5 del frente (diseño técnico)
- **Estado:** vigente (lo de las novedades de cada proyecto, reemplazado por D-309; lo de Iridium en Acerca de sigue)

**Contexto:** D-251 pide saber de quién es cada commit de un proyecto (un chat de esta PC, el avance solo u otra PC) y guardar hasta dónde se vio; la maqueta de Acerca de agrupa los cambios por versión (`modulos/novedades/diseno-tecnico.md`).
**Decisión:** 1) Lo hecho en esta PC se sabe por el `reflog` de git (los commits hechos acá tienen su entrada `commit`; lo traído de GitHub, no); lo del avance solo, porque Iridium anota los commits de cada turno suyo al terminar. Nada se escribe en el repositorio de los proyectos (ni marcas en los mensajes ni notas de git). 2) Lo que vino de la otra PC dice «Otra PC», sin su nombre: git no lo guarda; lo que hizo el avance solo allá también es «Otra PC». 3) Las versiones de Acerca de son las que se abrieron en esta PC (se anotan desde ahora en `novedades.json`); lo anterior va plegado por línea (1.7, 1.6…). Lo visto se guarda por PC en los datos de Iridium.
**Motivo:** sale de lo que ya está, sin pedirle nada a la IA ni tocar los proyectos, y funciona igual con commits hechos a mano o por otra herramienta.
**Consecuencias:** la maqueta mostraba el nombre de la otra PC; queda «Otra PC» hasta que Iridium sepa ese nombre por otro lado. Un commit de un chat tuyo hecho mientras el avance solo trabajaba en el mismo proyecto sale resaltado como del avance solo.

## D-254 — En paralelo, parte 3: copias con `git worktree`, un comando para los números y juntar sin tocar el proyecto
- **Fecha:** 2026-12-03
- **Ámbito:** frente En paralelo (parte 3, T-157); el framework
- **Hito o paso:** 10; pasos 4 y 5 del frente (avance solo)
- **Estado:** vigente

**Contexto:** D-248 eligió que Iridium dé los números y que la copia no toque el `estado.md` general; faltaban la UX y cómo se construye (`modulos/paralelo/ux.md` y `diseno-tecnico.md` › Parte 3).
**Decisión:** las decisiones chicas de la UX y del diseño técnico:
1. Se empieza con **Trabajar en paralelo** en la cabecera del frente en Frentes; si no se puede, dice por qué. Hasta «A la vez» de Ajustes frentes en paralelo por proyecto.
2. Arriba de la conversación, un selector «Chat del proyecto · En paralelo: <frente>», solo cuando hay alguno; las secciones muestran siempre el proyecto.
3. La copia es un `git worktree` en los datos de Iridium, con la rama `paralelo/<frente>` que no se sube; cada copia tiene su conversación porque las conversaciones ya son por carpeta.
4. Los números, con `iridium-numero D|Q|T` desde la terminal de cualquier IA, para todas las sesiones de Iridium y para las ideas que escribe Iridium; el siguiente es el mayor entre lo dado y lo escrito en el proyecto y sus copias.
5. Juntar: primero la copia recibe lo del proyecto (en la copia, con `decisiones.md` y `trabajo.md` sumando); después el proyecto solo avanza (`--ff-only`), con su chat quieto. Un choque de verdad nunca toca la carpeta del proyecto.
6. Terminar en paralelo borra la copia solo con todo juntado; su conversación queda en Anteriores del proyecto.
**Motivo:** reusa lo que ya está (una sesión por carpeta, la vigía de D-222, el mapa de D-233), funciona igual con Claude y con Codex, y el proyecto que el usuario está usando nunca queda a medio juntar.
**Consecuencias:** tres iteraciones, PA-I4 a PA-I6. El control marca una `Q-n` o una `D-n` repetida. Novedades (D-253) suma el `reflog` de las ramas `paralelo/…`. Si en Q-380 sale el MCP de Iridium (T-118), el comando pasa a ser una de sus herramientas.
**Ajuste (PA-I4, 2026-12-03):** el comando es un script de PowerShell (con un `.cmd` para cmd y PowerShell y un envoltorio para Git Bash), no Node con el ejecutable de Iridium: la versión armada no corre como Node (D-076) y PowerShell está en toda PC con Windows. Tarda cerca de 2 s por número. Iridium da los suyos desde su código, con el mismo candado y el mismo archivo. El candado es un archivo creado de un solo golpe (`CreateNew`), no una carpeta: con `New-Item` dos pedidos a la vez sacaban el mismo número (lo encontró la prueba).

## D-255 — El celular le habla a la PC por un servidor que Tailscale publica solo en tu red, con una clave por celular
- **Fecha:** 2026-12-03
- **Ámbito:** frente Android (producto hermano)
- **Hito o paso:** 10; paso 5 (diseño técnico) del frente (avance solo)
- **Estado:** vigente (con qué se escribe la app: Capacitor, D-260)

**Contexto:** D-237 pidió que la PC ofrezca sus funciones por la red privada y que el diseño técnico elija con qué se escribe la app; `investigacion.md` recomendó Capacitor, `tailscale serve` y los avisos con un servidor propio en la PC (camino B).
**Decisión:** `modulos/android/diseno-tecnico.md`:
1. Un **servidor del celular** en el proceso principal escucha solo en `127.0.0.1:47322`; Iridium lo publica con `tailscale serve` (HTTPS, solo en tu red, nunca `funnel`). Arranca recién al emparejar.
2. **Emparejar:** un código de seis caracteres (cinco minutos, un uso, cinco intentos) cambia por una clave de 256 bits; la PC guarda solo su huella en `celular.json` y Quitar la borra al instante. Un celular por PC. Además de la clave, cada pedido tiene que venir por Tailscale con tu cuenta.
3. El servidor pasa cada pedido a los **mismos casos de uso** de la pantalla (proyectos, pendientes y `responder`, `anotarIdea`): ningún formato de los proyectos cambia. Los proyectos van por un identificador, nunca por su ruta; cada escritura lleva un identificador para no repetirse.
4. **Los avisos:** ntfy (corre en Windows) dentro de Iridium, publicado por la misma dirección, y la app ntfy del celular como distribuidor UnifiedPush. Nada pasa por terceros.
5. **La app**, en `movil/` con Capacitor (pendiente de Q-382), reusa los tokens y las piezas con `celular.css` para las medidas del dedo; el control de estilos la mira también. Lo último visto y la cola de En espera viven en el celular.
**Motivo:** cumple la condición de P2 de la definición (solo tu red, solo tu celular, revocable) sin abrir puertos, reusa la lógica y el diseño que ya están, y `tailscale serve` da el HTTPS que la app necesita sin certificados propios.
**Consecuencias:** tres iteraciones (AN-I1 emparejar y Proyectos, AN-I2 la Bandeja e Ideas, AN-I3 los avisos). Antes de AN-I1 hacen falta Tailscale en la PC y el celular, y Java 21 con el SDK de Android en la PC. La firma del APK se respalda fuera del repo. Escribir el código a mano la primera vez pide además el nombre de la PC en tu red (ajuste a la maqueta, en Q-382). `05-arquitectura.md` suma el componente, la integración y su seguridad.

## D-256 — Plugins: el código corre en una página con el sandbox de Chromium y dibuja con piezas de Iridium
- **Fecha:** 2026-12-03
- **Ámbito:** frente Plugins
- **Hito o paso:** 10; paso 3 (investigación) del frente (avance solo)
- **Estado:** vigente (Q-383 salió C; el punto 3 cambió con D-262: un plugin con acceso completo corre comandos)

**Contexto:** la definición (`modulos/plugins/definicion.md`) promete que un plugin corre aparte, no ve nada fuera de su proyecto ni de su red declarada y no tumba Iridium; dejó abierto cómo se aísla, cómo dibuja y cómo se recuerda lo prendido. S-11 midió las formas posibles en Electron 44 con los fusibles de Iridium.
**Decisión:** `modulos/plugins/investigacion.md`:
1. **Dónde corre:** el código de cada plugin, en una página escondida con `sandbox: true`, su propia sesión (corta la red salvo lo que declara, y `file://`) y un puente que solo da `$`; el proceso principal revisa cada pedido contra la ficha. No en un proceso de Node (con los fusibles no se le puede cerrar nada) ni en `vm` (se escapa).
2. **Cómo dibuja:** con piezas que el plugin nombra (título, texto, estado, número, lista, botón, hace, bloque) e Iridium dibuja con el design system, revisadas antes de dibujar. La página aislada queda para el Should, con lo de S-4.
3. **Cuándo corre:** se despierta con su proyecto abierto, al terminar uno de sus botones o al cambiar un archivo que mira, y se duerme sin nada que hacer. Los botones los corre Iridium en la consola de adentro; el plugin no lanza procesos.
4. **Lo prendido:** por PC, con la huella de lo que pidió al prenderse; un cambio de código se recarga solo y uno que pide más lo deja apagado hasta otro «Prender» que muestra solo lo nuevo.
5. **La carpeta:** `.iridium/plugins/<nombre>/`, con `plugin.json` y, si tiene código, `plugin.js`. Un plugin puede no tener código.
**Motivo:** es la única forma medida que cumple lo que promete la definición en la app armada (S-11), y sigue lo que probaron los mods de Claude (código sin Node que todo lo pide por `$`, piezas revisadas, recarga entera).
**Consecuencias:** unos 100 MB por plugin despierto, de ahí que se duerma. El control del framework revisa la ficha con el mismo esquema que Iridium. Si Q-383 sale C, saber de dónde vino un plugin es caro (git no lo distingue): se dice en la pregunta. `05-arquitectura.md` suma S-11 en la tabla de Spikes; el componente se suma en el diseño técnico.

## D-257 — Plugins: se prenden en Ajustes del proyecto, se ven como una sección y la ficha aprobada manda
- **Fecha:** 2026-12-03
- **Ámbito:** frente Plugins (T-95)
- **Hito o paso:** 10; pasos 4 y 5 del frente (avance solo)
- **Estado:** vigente (Q-383 salió C: los puntos 2, 4 y 5, ajustados por D-262)

**Contexto:** la definición (`modulos/plugins/definicion.md`) y la investigación (D-256) dejaron qué hace un plugin y dónde corre; faltaban la UX y cómo se construye (`modulos/plugins/ux.md`, `diseno-tecnico.md`). Q-383 no está contestada: se escribió con su opción recomendada y se dice qué cambia con las otras.
**Decisión:** las decisiones chicas de la UX y del diseño técnico:
1. **Dónde:** un bloque Plugins en Ajustes › Este proyecto (no una pestaña nueva) y una sección por plugin prendido en la barra del proyecto, después de Scripts. Los botones de la ficha van siempre en la cabecera de su sección, aunque el código falle; un plugin sin código se ve como Scripts.
2. **Prender** muestra antes lo que agrega, sus botones con lo que corren, si avisa, qué lee y su red; uno que pide más muestra solo lo nuevo. El aviso de plugin nuevo sale una vez por plugin y por PC.
3. **Los avisos de un plugin** son los de Iridium (W-4), sin aviso de Windows ni sonido, como manda D-183 (la definición decía «el de Windows si Iridium está atrás»: esperan a que vuelvas, R-106). Hasta 3 por minuto.
4. **La huella** es lo que pide la ficha (contrato, botones con su comando, `avisa`, `lee`, `red`), no el código: un cambio de código se recarga solo; uno que pide más lo apaga. Un botón corre el comando de la ficha aprobada, solo con un clic; el plugin no puede tocar sus botones.
5. **`$` del contrato 1:** leer y listar (dentro de `lee`, nunca `.git/`), mostrar piezas, avisar, guardar y recuperar sus datos, y los eventos `mostrar`, `boton` y `archivos`. No escribe archivos ni lanza procesos.
6. **El anfitrión** vive en `src/main/plugins/`, único lugar que crea sus páginas (como `motor/` con el SDK): hasta cuatro despiertas a la vez, 5 s por evento, dormidas al minuto sin nada que hacer; el último panel se guarda para mostrarlo al instante.
7. **Dos iteraciones:** PG-I1, plugins de botones (todo lo que se aprueba, sin código de plugins), y PG-I2, el código con «Pruebas» de ejemplo.
**Motivo:** que lo que se aprueba sea exactamente lo que corre (la huella y el comando aprobado), que un plugin roto nunca deje sin sus botones, y empezar por la mitad que ya sirve sin el sandbox.
**Consecuencias:** `05-arquitectura.md` suma el anfitrión de plugins en Componentes, Puntos de extensión y Seguridad. El framework suma «Los plugins» y `referencias/plugins.md` con su control en PG-I1 (D-086, D-092). Si Q-383 sale B o C, cambia solo el paso 3 de «Encontrar y prender» del diseño técnico y el aviso de la UX.

## D-258 — Demo: los pedidos llevan el formato escrito, y Codex edita sin PowerShell
- **Fecha:** 2026-12-03
- **Ámbito:** frente Demo (T-82); el punto 3 es del motor de Codex (frente OpenAI) y vale para todos los proyectos
- **Hito o paso:** 10; paso 3 (investigación) del frente (avance solo)
- **Estado:** vigente (la definición, aprobada en D-261)

**Contexto:** la definición dejó abierto cuánto gasta la demo, si un modelo barato sigue el guion y qué deja cada paso. Se corrió la demo de verdad (pasos 1 a 5) con Haiku 5.5 y con GPT-6-Luna en esfuerzo Bajo, en carpetas descartables (`modulos/demo/investigacion.md`).
**Decisión:**
1. **Los pedidos de la demo llevan el molde:** las líneas exactas de la pregunta (y de la prueba) con corchetes para lo de la IA, la idea ya anotada y qué no hacer. Sin él Haiku escribió mal la pregunta tres veces y el control no lo corrigió; con él, Haiku y Luna acertaron al primer intento. La sesión de la demo no suma «lo que te espera».
2. **El cartel dice** «casi nada de tu plan» con Haiku (el período de 5 horas no se movió) y «cerca del 1 % de tu uso gratis del mes» con Luna (la definición estimaba 4 %). «Tardando más de lo normal» sigue en 4 minutos (lo peor medido, 101 s por paso).
3. **Cada sesión de Codex suma a la instrucción** «usá apply_patch; nunca Get-Content, Set-Content ni Out-File de PowerShell» (`INSTRUCCION_UTF8_CODEX` en `motor/codex.ts`).
4. **La versión grabada** sale de lo que dejó la corrida de Haiku (`modulos/demo/corrida/haiku/`).
**Motivo:** un modelo barato sigue un formato que ve, no uno que tiene que buscar en la guía. Codex en Windows editaba con PowerShell 5.1, que lee los archivos UTF-8 sin BOM con otra codificación: rompió los acentos de `estado.md` y `trabajo.md` (`sesiÃ³n`), y con la línea no pasó.
**Consecuencias:** el punto 3 cambia todas las conversaciones con Codex, no solo la demo (con su prueba en `tests/motor-codex.test.ts`; `modulos/openai/diseno-tecnico.md` lo dice). `tools/probar-demo.ts` corre la demo real y gasta: se usa a mano cuando cambia un modelo o el framework.

## D-259 — Biblioteca: sigue que lo que sabe Iridium llegue igual a cualquier IA
- **Fecha:** 2026-12-03
- **Ámbito:** frente Biblioteca (el framework); T-176 y T-118
- **Hito o paso:** 10; ruta del frente
- **Estado:** vigente

**Contexto:** con la vista de la Biblioteca terminada quedaban dos caminos: que lo que sabe Iridium (la biblioteca, los formatos) le llegue igual a Claude y a Codex, con herramientas propias de Iridium para la IA (T-176 con T-118), o el catálogo de estilos y movimiento (T-143).
**Decisión:** Q-380 A. Sigue T-176 con T-118; T-118, el MCP propio de Iridium, pasa de idea a trabajo del frente. Empieza por una propuesta que el avance solo puede escribir: qué le falta hoy a Codex de lo que Claude recibe solo (la skill, la biblioteca, los formatos) y si lo resuelve un MCP de Iridium, la instrucción de la sesión o las dos. T-143 queda en la ruta, para después.
**Motivo:** es lo que hace que Codex trabaje como Claude, ahora que el frente OpenAI está cerrado, y empieza sin que tengas que elegir nada.
**Consecuencias:** la Biblioteca vuelve a tener pasos para el avance solo. Un MCP propio cambia lo que reciben todas las sesiones de Iridium: se elige en la propuesta, con su `Q-n`.

## D-260 — Android: la app del celular se escribe con Capacitor
- **Fecha:** 2026-12-03
- **Ámbito:** frente Android (`movil/`)
- **Hito o paso:** 10; paso 7 del frente (construcción)
- **Estado:** vigente

**Contexto:** el diseño técnico (D-255) valía para Capacitor, nativa (Kotlin) o React Native; cambiaba solo cómo se dibujan las pantallas.
**Decisión:** Q-382 A, Capacitor: las pantallas del celular usan las mismas piezas de Iridium (`piezas.css` y los tokens), como las maquetas de Diseño › Celular. Escribir el código a mano la primera vez pide también el nombre de la PC en la red, que la PC muestra debajo del código.
**Motivo:** un cambio de diseño llega solo al celular y cada pantalla no se dibuja dos veces. A cambio, los gestos se sienten un poco menos de Android.
**Consecuencias:** AN-I1 arma `movil/` con Capacitor y React; para el APK hacen falta Java 21 y el SDK de Android en la PC, además de Tailscale en la PC y el celular.

## D-261 — Demo: definición aprobada; se ofrece sola en una PC vacía y se repite desde Capacidades
- **Fecha:** 2026-12-03
- **Ámbito:** frente Demo (T-82)
- **Hito o paso:** 10; paso 2 del frente (definición)
- **Estado:** vigente

**Contexto:** la definición (`modulos/demo/definicion.md`) esperaba tu aprobación y cuándo se ofrece la demo sola.
**Decisión:** Q-384, «Otro: A + C, una capacidad para repetirlo desde ajustes». Se lee así: (A) se ofrece sola una vez, en una PC cuya carpeta de proyectos está vacía; en una PC con proyectos no aparece sola. (C) Fuera de eso, nada aparece sin pedirlo: la versión que la suma la nombra en sus novedades, sin cartel. Y para repetirla, en vez de un botón en Acerca de, la demo es una capacidad más en **Ajustes › Capacidades › Demo**, con **Ver la demo** y lo que gasta con el modelo que usaría. La definición queda aprobada como estaba en lo demás.
**Motivo:** quien instala ve la demo cuando la necesita, quien ya usa Iridium no ve carteles, y la demo queda junto a lo demás que Iridium sabe hacer.
**Consecuencias:** la UX y las maquetas siguen con eso; si la lectura de «una capacidad» no es la que querías, se corrige en la maqueta de Ajustes › Capacidades.

## D-262 — Plugins: definición aprobada; lo escrito en esta PC se prende solo y un plugin puede tener acceso completo
- **Fecha:** 2026-12-03
- **Ámbito:** frente Plugins (T-95); cambia en parte D-256 y D-257
- **Hito o paso:** 10; paso 2 del frente (definición)
- **Estado:** vigente

**Contexto:** la definición (`modulos/plugins/definicion.md`) esperaba tu aprobación y qué hace Iridium con un plugin nuevo; la UX y el diseño técnico (D-257) se escribieron con la A de Q-383 y cuidaban que un plugin solo leyera su proyecto.
**Decisión:** Q-383 C, con lo que sumaste en la nota:
1. **Se prende solo el que se escribió en esta PC** (por la IA, por vos o en una copia de En paralelo); el que llega por git (un `pull` o un `clone` desde otra PC) espera tu «Prender», que muestra antes lo que agrega y lo que puede tocar. Iridium sabe de dónde vino así: lo que está sin commitear, o en un commit hecho en esta PC (git lo anota en su registro local, el reflog, en cualquier rama), es de acá; lo que trajo un `pull`, un `fetch` o un `clone`, de afuera; si no se puede saber, de afuera. Lo mismo vale para un cambio que pide más. Uno que apagaste a mano sigue apagado aunque la IA lo cambie.
2. **Un plugin puede tener acceso completo**, como la IA en tu PC: su código corre comandos (cmd, PowerShell, scripts) para traer lo que muestra, y lee y escribe fuera de su proyecto. La ficha lo dice (`"acceso": "completo"`); sin eso, lee solo su proyecto, como estaba. Para plugins tuyos, sin aprobación: riesgo conocido y aceptado; si algún día se publican plugins para otros, se vuelve a medir.
3. **Las filas de sus listas pueden tener acciones** («Desinstalar», «Borrar») que le llegan al código del plugin; una marcada como peligrosa pide confirmación con el cuadro de Iridium.
4. **También en carpetas simples:** una carpeta sin framework puede tener plugins (sale de Won't), como el caso que contaste: una carpeta para ordenar la PC con un panel de las apps instaladas.
5. **Se sigue dibujando con las piezas de Iridium**, y el código sigue en su página aparte: ya no para cerrarle el acceso, sino para que un plugin que falla o se cuelga no tumbe Iridium. Los 5 s por evento cuentan solo el tiempo del plugin, no lo que espera a un comando (cada comando, hasta 10 minutos).
**Motivo:** los plugins son herramientas tuyas, hechas en tu PC, para extender Iridium en cada proyecto como un artifact con acceso a la máquina; pedirte permiso por lo que acabás de pedir es un clic de más. Lo que llega por git sí espera, porque no lo viste escribir.
**Consecuencias:** la definición queda aprobada. `$` del contrato 1 suma `correr` y `escribir`, y `leer` y `listar` fuera del proyecto con acceso completo (cambia el punto 5 de D-257 y el punto 3 de D-256). Las promesas de «no ve nada fuera de su proyecto» valen solo para los plugins sin acceso completo. `05-arquitectura.md` › Seguridad y Componentes se ajustan. La carpeta simple suma el bloque Plugins en sus Ajustes y la guía de plugins tiene que llegarle a su IA (PG-I2). El perfil sigue P2.

## D-263 — Las instrucciones de cada proyecto pasan a `AGENTS.md`, que leen Claude y Codex; después, el MCP de Iridium
- **Fecha:** 2026-12-03
- **Ámbito:** frente Biblioteca (T-176, T-118); el framework y lo que Iridium escribe y controla
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** a Codex le faltaban las instrucciones del proyecto (`CLAUDE.md`) y las tuyas (`~/.claude/CLAUDE.md`); la propuesta (`modulos/plantillas/propuesta-cualquier-ia.md`) las pasaba con un ajuste en cada conversación de Codex.
**Decisión:** Q-385 B, con tu nota:
1. **El archivo de instrucciones de cada proyecto se llama `AGENTS.md`**, el estándar que leen las dos IA: Codex lo busca siempre y el Claude Code que trae Iridium lo carga cuando el proyecto no tiene `CLAUDE.md` (comprobado en su programa el 2026-12-03). El framework, sus plantillas, Pasar al framework y el control hablan de `AGENTS.md`; los proyectos que ya tienen `CLAUDE.md` lo pasan con Ponerse al día (una novedad: el texto va a `AGENTS.md` y `CLAUDE.md` se borra, porque con los dos Claude lee solo `CLAUDE.md`). Este proyecto también.
2. **Tus instrucciones globales siguen en `~/.claude/CLAUDE.md`** (son de Claude y de la carpeta Skills); Iridium las pega en la instrucción de cada conversación de Codex.
3. **Después, el MCP de Iridium** para las dos IA: buscar en la biblioteca, anotar preguntas, trabajos y decisiones con su número y su formato, y revisar con el control (T-118).
**Motivo:** un solo archivo que entienden las dos IA, sin ajustes por motor ni copias que se desincronicen; el MCP hace que los formatos salgan bien de una con cualquier modelo.
**Consecuencias:** el ajuste por conversación de la propuesta ya no hace falta para el proyecto. Si una versión de Claude Code dejara de leer `AGENTS.md`, se ve en la prueba (Seguí con Claude en un proyecto sin `CLAUDE.md`). Lo que Iridium hace hoy con `CLAUDE.md` (crearlo, mostrarlo, controlarlo) pasa a `AGENTS.md`, aceptando los dos mientras un proyecto no se puso al día.

## D-264 — Demo: el diseño técnico; la grabada es un tercer motor y la demo solo mira lo que ya pasa
- **Fecha:** 2026-12-03
- **Ámbito:** frente Demo (T-82); toca el repartidor de motores, la ficha del framework y los datos de Iridium (general)
- **Hito o paso:** 10; paso 5 del frente (diseño técnico, avance solo)
- **Estado:** vigente, ajustado por D-269

**Contexto:** con la definición aprobada (D-261) y las maquetas hechas, faltaba cómo se arma: el globo y sus marcas, la versión grabada, el modelo entre los disponibles y la prueba automática (`modulos/demo/diseno-tecnico.md`).
**Decisión:**
1. **La demo es un guía:** crea el proyecto con Nuevo proyecto, cita los pedidos y avanza mirando lo que ya pasa (la pregunta en `estado.md`, la respuesta en `docs/respuestas/`); no tiene un camino propio para conversar ni contestar.
2. **La versión grabada es un tercer motor** detrás del repartidor, con el prefijo `grabada:` (como `codex:`): un motor falso cuyo turno escribe los archivos de la corrida de Haiku. Con `IRIDIUM_MOTOR=falso`, el Claude falso usa el mismo guion, así la prueba automática recorre la demo «en vivo» sin gastar.
3. **El estado de la demo va en `demo.json`** de los datos de Iridium (de cada PC) y la marca del proyecto de prueba en su ficha (`"demo": true`), que el framework documenta con su lector y su control.
4. **El modelo se elige con una regla pura** sobre los modelos que ya da `verificar()`, y se guarda en el ajuste de IA del proyecto de prueba.
5. **El globo busca marcas fijas `data-demo`**; la prueba e2e falla con el nombre de la marca si una pantalla cambia y la marca ya no está.
6. **Tres iteraciones:** DE-I1, la demo en vivo; DE-I2, la grabada y los cortes; DE-I3, Capacidades, Empezar de nuevo, Borrar desde la tarjeta y la calidad.
**Motivo:** reusar los caminos que ya existen hace que la demo muestre Iridium tal cual es y que no se desarme cuando cambia una pantalla; la grabada por el mismo motor que una conversación no necesita una pantalla propia.
**Consecuencias:** al construir se suman `demo.json` a `05-arquitectura.md`, el campo `demo` a `referencias/ficha.md` con su control, y el globo y el cartel a `piezas.css`. El historial de la conversación grabada no se guarda: se rearma del guion.

## D-265 — Plugins, PG-I1: los plugins de botones y lo que se resolvió al construirlos
- **Fecha:** 2026-12-04
- **Ámbito:** frente Plugins (T-95); el framework (`referencias/plugins.md`) y su control, los datos de Iridium (`plugins.json`)
- **Hito o paso:** 10; paso 7 del frente (PG-I1, avance solo)
- **Estado:** vigente (se ajusta si Q-389 cambia algo)

**Contexto:** PG-I1 construye lo que se aprueba de un plugin (la ficha, la huella, de dónde vino, Prender y Apagar, la sección con sus botones) sin código de plugins todavía (D-257, D-262). Al construirlo quedaron cosas que el diseño técnico no decía.
**Decisión:**
1. **De dónde vino:** se mira el reflog de HEAD de esta PC desde la entrada más vieja; la primera que ve el último commit del plugin decide (un `commit`, `cherry-pick`, `rebase` o `merge paralelo/…` es de acá; `pull`, `clone`, `reset`, `checkout` u otro `merge`, de afuera). Una carpeta que git ignora (sin commit y sin cambios a la vista) es de acá: no pudo llegar por git. Si git falla o el reflog ya no la tiene, de afuera.
2. **La huella no cuenta los textos:** cambiar el nombre de un botón no pide un «Prender» nuevo; cambiar lo que corre, sí. Un botón que pasa a hacer lo que ya hacía otro no es «más».
3. **Un plugin que se borra se olvida** en `plugins.json`: si vuelve, es nuevo. Una ficha rota no borra lo aprobado: al arreglarse vuelve como estaba.
4. **Ajustes › Este proyecto › Plugins** va a todo el ancho, con la lista debajo del título (en dos columnas el nombre quedaba cortado). En lugar del menú `…`, cada fila tiene **Ver qué puede tocar** (o **Prender**) y el ícono de su carpeta; **Quitar** (Should) queda para después.
5. **Sin novedad del framework:** los plugins no le piden nada a los proyectos que ya existen; `SKILL.md` suma «Los plugins» y `referencias/plugins.md`, y el control revisa las fichas desde ahora (D-092).
6. **Un plugin con `plugin.js`** se ve con sus botones y una nota de que su código corre desde la próxima versión (PG-I2).
**Motivo:** que lo de otra PC nunca corra sin verlo, sin pedir Prender de nuevo por cambios que no dan acceso; y no inventar un menú nuevo cuando dos botones chicos alcanzan.
**Consecuencias:** PG-I2 suma el código (el anfitrión, `$`, las piezas, las fallas, las carpetas simples con su guía) sobre esto mismo. Si un repo reescribe su historia con `reset` a un commit propio, ese plugin queda «de afuera» y pide Prender una vez.

## D-266 — Plugins, PG-I2: el código de los plugins y lo que se resolvió al construirlo
- **Fecha:** 2026-12-04
- **Ámbito:** frente Plugins (T-95); el framework (`referencias/plugins.md`), la instrucción de una carpeta simple y las capas de los cuadros (general)
- **Hito o paso:** 10; paso 7 del frente (PG-I2, avance solo)
- **Estado:** vigente (se ajusta si Q-390 cambia algo)

**Contexto:** PG-I2 suma el código de los plugins sobre PG-I1 (D-265), con el diseño técnico de D-257 y el acceso completo de D-262. Al construirlo quedaron cosas que el diseño técnico no decía.
**Decisión:**
1. **La página:** el anfitrión (`src/main/plugins/`) separa los tiempos (`anfitrion.ts`, sin ventanas, probado con una página de mentira) de la página de Electron (`pagina.ts`). Cada plugin tiene su sesión sin nada guardado; el nombre de la sesión lleva la red aprobada, así un cambio de `red` no hereda la de antes. El protocolo `iridium-plugin://<carpeta>/` entrega la página, su arranque y los `.js` de la carpeta, con una política que solo deja correr eso y salir a los orígenes de `red`.
2. **`$` según el acceso:** sin acceso completo, `$.correr` y `$.escribir` no existen (y si se piden igual, se rechazan); con él, existen y cada comando queda en el registro.
3. **Lo que no es culpa del plugin no cuenta:** dormirse, recargarse o cerrarse Iridium con un evento esperando no suma una falla.
4. **Vuelve solo:** al apagarse solo se guarda la firma de su carpeta (la ficha y sus `.js`); cuando la firma cambia (la IA lo arregló), vuelve a probar con la cuenta en cero. Un cambio de firma también lo recarga si está despierto, y si su panel se ve, se muestra de nuevo.
5. **`mira`:** la vigía suma los archivos que cambiaron de cada proyecto (sin `.git/` ni `node_modules/`); un archivo suelto no corre la espera de la tanda, para que una compilación que escribe sin parar no demore los demás avisos.
6. **Carpeta simple:** su IA recibe una línea más en la instrucción de la sesión: no sigue el framework, pregunta en el chat y, para un plugin, lee `referencias/plugins.md`.
7. **«Pruebas»**, el ejemplo, vive en el propio Iridium (`.iridium/plugins/pruebas/`): corre `pnpm test` y `pnpm typecheck`, muestra cuántas fallan y cuáles (cada una abre su archivo) y avisa. Como se commitea en esta PC, se prende solo.
8. **Las capas:** los cuadros de confirmación quedaban debajo de los avisos en toda la app (`.velo` se cargaba después que `.capa-cuadro`); ahora quedan arriba, como decía su regla. El de un plugin se dibuja en el cuerpo de la página.
9. **Al cerrar la ventana** se duermen todos los plugins: sus páginas escondidas son ventanas y no dejarían cerrar la app.
10. **Sin novedad del framework:** `referencias/plugins.md` suma «El código» (`$`, los eventos, las piezas, el acceso completo, los 5 s); nada cambia para los proyectos que ya existen.
**Motivo:** que un plugin roto no tumbe Iridium ni se quede apagado para siempre después del arreglo, y que el ejemplo sirva de verdad en el proyecto que más pruebas corre.
**Consecuencias:** quedan para después **Quitar** (Should) y un **Detener** al lado del botón del panel (hoy se detiene en la consola). La calidad del frente (paso 8) puede ir sola mientras se esperan Q-389 y Q-390.

## D-267 — Plugins, calidad: la red de un plugin también cerrada para WebRTC, y el panel con el teclado y el lector de pantalla
- **Fecha:** 2026-12-04
- **Ámbito:** frente Plugins (T-95); el anfitrión (`src/main/plugins/pagina.ts`), el panel (`PanelPlugin.tsx`), `referencias/plugins.md` y el diseño técnico › Seguridad
- **Hito o paso:** 10; paso 8 del frente (calidad, avance solo)
- **Estado:** vigente

**Contexto:** la calidad del frente probó con la app abierta lo que cierra el anfitrión más allá de S-11 (`tests/e2e/pg-calidad.spec.ts`). Un plugin sin red en su ficha salía igual por **WebRTC**: le mandó 3 paquetes a un puerto UDP de la PC y, por TCP, abrió una conexión a otro. WebRTC no pasa por `webRequest` ni por la política de contenido, que eran lo que cerraba la red (D-257, D-266). Todo lo demás quedó cerrado (`fetch`, un iframe, una imagen, un beacon, un WebSocket).
**Decisión:**
1. **WebRTC sin salida:** cada página de plugin usa la regla de WebRTC «solo por el proxy» (sin UDP) y su sesión tiene un proxy que no existe (`127.0.0.1:9`) para todo menos los orígenes de `red`, incluida la propia PC (`<-loopback>`). Lo de `red` va directo como antes. Si no se puede poner el proxy, el plugin no carga y lo dice («no se pudo cerrar su red»): antes una falla que un plugin con salida libre.
2. **El panel con el lector de pantalla:** los títulos del plugin son títulos de nivel 3 (debajo del de la sección); la señal de una fila sin texto dice su estado («Falla», «Bien»); cada acción dice de qué fila es («Quitar Gamma», no cinco «Quitar»); al terminar un botón de un plugin con código se anuncia «Terminó «Correr las pruebas»; el panel está al día».
3. **El cuadro de una acción peligrosa con el teclado:** empieza en Cancelar, Tab y Mayús+Tab no salen de él, Esc lo cierra y el foco vuelve a la acción que lo abrió.
4. **La guía:** `referencias/plugins.md` aclara que la página tiene su propio origen, así que un servidor de `red` tiene que permitir otros orígenes (CORS) para que el plugin lea lo que contesta, y que WebRTC no sale. Sin novedad del framework: no cambia ningún formato.
5. **Lo medido:** cada plugin despierto ocupa unos 110 MB en su propio proceso; con cuatro despiertos, Iridium suma unos 440 MB (de 690 MB a 1.030 MB en la prueba). El quinto duerme al más quieto, y volver a uno dormido lo despierta. Se queda el tope de cuatro (D-257).
**Motivo:** la promesa de la ficha es que un plugin sale solo a lo que dice su `red`; sin esto, uno que lee el proyecto podía mandarlo afuera sin que se viera.
**Consecuencias:** un plugin no puede usar WebRTC (videollamadas o conexiones entre PCs) ni con `red`: si algún día hace falta, va con su propio permiso. Queda como detalle menor que un botón de la cabecera, mientras corre, se desactiva y el foco del teclado se pierde (igual que en Scripts).

## D-268 — Plugins: un plugin puede dibujar su propia pantalla en su sección, con el diseño de Iridium ya cargado
- **Fecha:** 2026-12-04
- **Ámbito:** frente Plugins (T-95); cambia el punto 5 de D-262 y «El plugin dice qué, Iridium dice cómo» de la definición; el framework (`referencias/plugins.md`) y su control
- **Hito o paso:** 10; vuelve a los pasos 2, 4 y 5 del frente (definición, UX y diseño técnico) y suma PG-I3
- **Estado:** vigente

**Contexto:** la IA de otro proyecto no pudo poner íconos en la lista de su plugin: Iridium solo dibuja sus piezas fijas y lo demás sale «Pieza mal formada» (Q-391). Las piezas se eligieron para cerrarle el acceso a un plugin (D-256); con el acceso completo (D-262) quedaron solo por cómo se ve, y el usuario esperaba que un plugin tuviera interfaz libre, como el resto de la app.
**Decisión:** Q-391 A:
1. **La vista propia:** con `"vista": "propia"` en su ficha, el plugin dibuja lo que quiera (HTML, imágenes, íconos, tablas) en su página, y esa página se ve en su sección, debajo de la cabecera con sus botones. Sin el campo (o `"vista": "piezas"`), sigue con las piezas: son el atajo para lo común.
2. **Se ve como Iridium sin pedirlo:** la página trae cargados los tokens y las piezas de Iridium (`__iridium.css`: colores, letras, botones, filas, listas), así una pantalla escrita con esas clases se ve igual que el resto; puede sumar su propio CSS y sus imágenes (de su carpeta, `data:` o de su `red`).
3. **Es la misma página del código, a la vista:** mientras la sección se ve, la página vive en un `webview` de la sección (con su sesión, su red cerrada, el sandbox y el preload de plugins, como la escondida); al dejar de verse se cierra, y los eventos que lleguen mientras tanto (un botón, un archivo, un aviso) despiertan la escondida como antes. Al volver, carga de nuevo y se dibuja con lo que guardó (`$.guardar`).
4. **Lo de Iridium queda arriba:** el `webview` es parte de la pantalla, así que los menús, los avisos y los cuadros de Iridium se dibujan encima de él.
5. **`$` suma tres:** `$.confirmar(…)` (el cuadro de confirmación de Iridium, para una acción peligrosa hecha desde su pantalla), `$.abrir(ruta)` (un archivo del proyecto en Archivos, como una fila de las piezas) y, en la vista propia, `$.mostrar` no se usa: dibuja en su `document`.
6. **No cambia la huella:** pasar a la vista propia no da más acceso, así que no pide un «Prender» nuevo. El aislamiento, el tiempo por evento, las fallas con Reintentar y Pedir arreglo, el tope de cuatro despiertos y la red cerrada son los mismos.
**Motivo:** que un plugin sea de verdad «un artifact que vive en el proyecto» (D-262): lo que necesita mostrar no espera a que Iridium sume una pieza, y se sigue viendo parte de la app porque arranca con su diseño.
**Consecuencias:** la definición, la UX y el diseño técnico del frente se ajustan, y el criterio «se ve como parte de Iridium» pasa a cumplirse con los estilos cargados, no con piezas obligatorias. PG-I3 construye la vista propia; el lanzamiento del frente va después. Un plugin con vista propia puede verse distinto si su IA no usa las clases de Iridium: la guía (`referencias/plugins.md`) le pide usarlas.

## D-269 — Demo: una guía que va diciendo qué tocar, con el proyecto y la idea de la persona
- **Fecha:** 2026-12-04
- **Ámbito:** frente Demo (T-82); cambia los seis pasos de la definición (D-261) y ajusta D-258 (los pedidos) y D-264 (la máquina de pasos, los pedidos y la grabada)
- **Hito o paso:** 10; paso 4 del frente (UX), con Q-388, R-148 y R-149
- **Estado:** vigente

**Contexto:** en Q-388 el usuario aprobó los cortes pero no el resto: las maquetas lo confundían aun conociendo la app. Pidió que la demo guíe «ordenando» qué hacer, con el botón esperado resaltado con una animación en el borde, que la persona cree su proyecto y le cuente a la IA una idea propia, que la IA le haga preguntas sobre esa idea (R-149), que se vea la ficha adjunta al chat (R-148), un recorrido por las demás secciones, y textos entendibles antes que marketineros, como los de su ejemplo.
**Decisión:**
1. **Una guía en dos partes:** «Tu primer proyecto» (7 pasos, haciendo: crear, nombre, idea, la IA trabajando, contestar, Continuar, probar) y «Conocer Iridium» (4, mirando: Frentes, Ideas, Docs, Git). Una sola cosa para hacer por globo; lo que hay que tocar late con un borde en el acento.
2. **La persona hace todo por los caminos de siempre:** crea el proyecto con Nuevo proyecto y el nombre que quiera (Iridium lo marca como de la demo), escribe su idea en el chat y la IA sigue con Continuar. En el recorrido se avanza tocando el ícono de la sección que late, no un Siguiente.
3. **La idea es suya:** el pedido cerrado de D-258 viaja como una ficha adjunta a su mensaje, «Demo · Algo chico, para probar» (citada, D-196): una página de un archivo, hasta dos preguntas sobre su idea con el formato exacto, y después la página y una prueba con casillas.
4. **La versión grabada usa una idea de ejemplo** (la página de una panadería), porque sin IA no puede armar una idea cualquiera; si se pasa a ella a mitad, lo dice.
5. **El tono:** habla Iridium, en voseo («vamos a crear»), y nombra a la IA en tercera persona; frases cortas, lo que pasa y para qué, sin vender.
**Motivo:** se aprende tocando lo mismo que se va a tocar mañana, y con una idea propia la demo deja algo que importa; los textos del usuario ya apuntaban ahí. Que hable Iridium y no la IA evita la confusión de quién dice qué.
**Consecuencias:** `ux.md` y las maquetas rehechas (once pasos); la definición queda como historia en sus pasos; `diseno-tecnico.md` › Ajustes de D-269 cambia la máquina de pasos, los pedidos, la grabada y las marcas. Antes de DE-I1, otra corrida con ideas libres y los dos modelos baratos (que sigan el molde). Se miran las maquetas nuevas en Q-394.

## D-270 — La lista de proyectos relee solo lo que cambió
- **Fecha:** 2026-12-04
- **Ámbito:** Núcleo, la grilla de proyectos y todo lo que pide la lista (T-187); sigue a T-184
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** con seis IA trabajando, la interfaz se ponía lenta y las cosas tardaban en cargar (T-187). El registro mostraba que leer la lista de proyectos tardaba de 5 a 25 s, varias veces por minuto; el proceso principal de Iridium llevaba 8.191 s de procesador en 7 h y media (un tercio de un núcleo de promedio, mucho más en los picos), mientras la ventana y la GPU, menos de 500 s cada una. Cada cambio de cualquier proyecto releía los 23: el control de cada uno, git (un proceso por proyecto) y un recorrido de su `docs/`.
**Decisión:**
1. **Iridium recuerda cada tarjeta** y, cuando cambia algo en el disco, olvida solo las de los proyectos que cambiaron (sus documentos, maquetas, plugins, ficha o skills). Las demás salen de lo recordado.
2. **Una tarjeta recordada vence a los 10 minutos:** lo que cambia sin tocar `docs/` (un commit, que ordena la grilla) llega a más tardar entonces.
3. **Entre una lectura que pidió el disco y la siguiente pasa un segundo**, juntando lo que llegue mientras.
4. **La ventana recibe la lista solo si cambió algo.**
**Motivo:** con los proyectos reales, leerlos todos tardaba 1,7–2,5 s sin carga; con lo recordado, si cambió uno chico es casi nada, si cambió el más pesado (Iridium) 0,6 s, y sin cambios 6 ms (`tools/medir-lista.ts`).
**Consecuencias:** el orden de la grilla puede tardar hasta 10 minutos en reflejar un commit sin cambios en `docs/`. El control del proyecto más pesado todavía corre en el proceso principal (0,4–0,6 s): si sigue pesando, va a un proceso aparte (T-187).

## D-271 — El avance solo abre frentes en paralelo por su cuenta
- **Fecha:** 2026-12-04
- **Ámbito:** frente En paralelo (el avance solo y las copias)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** en Q-387 el usuario no probó **Trabajar en paralelo** y explicó por qué: abrir frentes en paralelo a mano es complejo (hay que vigilar que no choquen), y si hace falta avanzar en paralelo es porque hay mucho por hacer, que es lo que pasa durante el avance solo.
**Decisión:** el avance solo abre las copias en paralelo por su cuenta cuando un proyecto tiene pasos `sola` en frentes que no comparten nada (su «Toca»), hasta el máximo de «A la vez», y las junta al terminar cada turno. El botón a mano queda para quien lo quiera.
**Motivo:** lo que ya calcula Iridium (qué frentes pueden ir a la vez y por qué no) es justo lo que el usuario no quiere vigilar.
**Consecuencias:** T-189 en la ruta de En paralelo (primero la UX y el diseño técnico); la prueba de Q-387 se hace con esto. Con más IA a la vez, dos pueden querer la PC (T-166, Q-401).

## D-272 — La pasada por las ideas del 2026-12-04
- **Fecha:** 2026-12-04
- **Ámbito:** general (las ideas de `trabajo.md`)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** el usuario pidió dar una pasada por las ideas sin evaluar o sin aprobar, abrir frentes nuevos o dejar preguntas, y aprobar las que vayan para aprobar.
**Decisión:**
1. **Aprobadas, con tamaño** (pueden ir solas): T-142 y T-180 (avisos más claros del control), T-183 (`iridium-control`), T-169 (un script citado en una pregunta, como botón), T-172, T-173 y T-174 (Git: descartar un archivo, ver lo descartado, elegir archivo por archivo), T-163 (el ícono de más en la barra de tareas), T-138 (mensajes en cola, Paridad) y T-170 (miniaturas de Diseño como capturas).
2. **Frentes nuevos:** Tienda (T-182) y Pantallas por hito (T-94), cada uno empezando por una propuesta que escribe la IA con las opciones para elegir.
3. **Preguntas:** T-165 en Q-400, T-166 en Q-401, y T-115, T-120 y T-133 juntas en Q-402.
4. **Descartada:** T-159, repetida (siguen T-184, hecha, y T-187).
5. **Quedan sin aprobar,** evaluadas, para cuando quieras: T-2 (el lienzo, postergado por D-008), T-15 (LocalSend), T-55 (diagramas), T-73 (un enlace para revisar juntos en el chat), T-74 (el informe de otra persona) y T-93 (su primera parte ya la hace la Demo).
**Motivo:** lo chico y claro conviene que lo tome el avance solo; lo que cambia cómo se usa Iridium o toca lo privado lo elige el usuario.
**Consecuencias:** los aprobados de un frente van a su ruta; los del Núcleo llevan `Tamaño:` y el avance solo los toma.

## D-273 — El avance solo se pone al día con el framework
- **Fecha:** 2026-12-05
- **Ámbito:** frente En paralelo (el avance solo)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-188, idea del usuario: que «Ponerse al día» con las novedades del framework también lo tome el avance solo, en vez de esperar a que el usuario lo pida desde la tarjeta o el chat.
**Decisión:** un proyecto con novedades del framework sin aplicar (las mismas que cuenta su tarjeta) le da al avance solo un trabajo más: va después de las respuestas de la Bandeja y antes de la revisión y de los pasos, porque una novedad puede cambiar cómo se escriben. Cuesta **chico** con hasta tres novedades y **mediano** con más. El primer mensaje es el mismo pedido de Ponerse al día, con «Avance solo:» adelante. Se anota como un paso del «Framework» y no se repite en 12 horas. No toca un proyecto apagado para el avance, el que el usuario está usando ni uno con la IA trabajando.
**Motivo:** aplicar las novedades es trabajo de la IA sin decisiones del usuario (lo que necesite una, queda como `Q-n`), y hasta ahora dependía de que el usuario se acordara. No contradice D-196 (un pedido desde una sección lo manda el usuario): prender el avance solo ya es el permiso del usuario para que la IA trabaje sin él.
**Consecuencias:** la instrucción del chat ya no dice que las novedades «no son para ahora» cuando el mensaje lo pide; el framework (`SKILL.md` › Cómo empezar › El avance solo) dice qué hacer con ese mensaje. La cita de Ponerse al día en el chat se va sola cuando el avance ya las aplicó.

## D-274 — Cómo el avance solo abre frentes en paralelo
- **Fecha:** 2026-12-05
- **Ámbito:** frente En paralelo (el avance solo y las copias)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** D-271 pidió que el avance solo abra copias en paralelo por su cuenta. Faltaba decidir cuándo, dónde va cada paso, cuántas y qué pasa con la copia al terminar (`modulos/paralelo/ux.md` y `diseno-tecnico.md` › Parte 4).
**Decisión:** un paso va en la carpeta del proyecto si está libre, como hoy; en una copia nueva, solo si en la carpeta trabaja un paso del avance de otro frente y los dos dicen qué tocan sin compartir nada (ni con otras copias). La Bandeja, ponerse al día, la revisión y el Núcleo nunca van en una copia. Todo cuenta contra «A la vez», con el orden de siempre para elegir. No abre copias en el proyecto que usás ni con tu chat trabajando en la carpeta. Al terminar el paso, la copia se junta y, si quedó todo juntado, se borra sola; si no, queda en ámbar como una copia a mano. Un interruptor nuevo, **Frentes en paralelo** (prendido de entrada), lo apaga. No espera Q-401: dos IA con la PC ya pueden coincidir en dos proyectos y lo resuelve Paridad (T-166).
**Motivo:** usar la carpeta primero ahorra crear la copia e instalar dependencias en cada paso; cerrar la copia al terminar evita copias olvidadas (unos 400 MB cada una en Iridium); con el orden de siempre, las copias se abren justo en el proyecto con mucho por hacer, que es lo que pidió D-271.
**Consecuencias:** dos iteraciones, PA-I8 (el motor) y PA-I9 (lo que se ve), las dos sin decisiones del usuario; después, la prueba (Q-387 se hace con esto). La instrucción de una sesión con otra IA en el mismo proyecto avisa que una prueba que falla por tiempo se repite sola antes de buscar el error.

## D-275 — Las miniaturas de Diseño son capturas
- **Fecha:** 2026-12-05
- **Ámbito:** frente Diseño
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-170 (R-140): las miniaturas eran cada maqueta viva achicada y tardaban en aparecer. La ruta pedía medir antes cuánto se gana. Medido con las 72 maquetas de Iridium (`tools/medir-miniaturas.ts`): vivas, la primera vista tarda 0,93 s, con todas cargadas suman unos 550 MB y gastan 16 % de procesador (sus animaciones); un prototipo de capturas sacaba cada una en 0,24 s, pesaba 27 KB, y todas como imagen se veían en 0,06 s con unos 70 MB y sin procesador.
**Decisión:** cada miniatura es una captura de su maqueta. Iridium la saca de fondo, en una ventana escondida, la primera vez que la maqueta se ve y cada vez que cambia ella o lo que usa (tokens, piezas, la dirección puesta); la guarda en los datos de Iridium (`miniaturas/`) y desde ahí la muestra. Mientras una no tiene captura, se ve viva como antes; cuando cambia, queda la de antes hasta que llega la nueva (unos 0,3 s). Lo agrandado, las versiones lado a lado y la grande siguen vivos.
**Motivo:** la ganancia es grande y no se pierde nada: lo que se usa (tocar, navegar, comentar) siempre fue en la grande; en la miniatura solo se mira.
**Consecuencias:** las capturas se sacan de a una, la que se está mirando primero; 72 maquetas nuevas tardan unos 17 s la primera vez, de fondo. La ventana escondida tiene las mismas reglas que una miniatura (sin Node, sin red, sin salir de la maqueta) y se cierra a los 20 s sin trabajo. Una animación queda en su primer cuadro.

## D-276 — El control a pedido, por un tubo de Iridium
- **Fecha:** 2026-12-05
- **Ámbito:** general (el control y el framework)
- **Hito o paso:** 10 (T-183)
- **Estado:** vigente

**Contexto:** T-183: la IA de un proyecto no podía correr el control a mitad del turno (al pasar un proyecto al framework revisaba la lista a mano). El control es código de Iridium; la versión armada no corre como Node (D-076) y la PC del usuario no tiene por qué tener Node.
**Decisión:** un comando `iridium-control`, al lado de `iridium-numero` y en el mismo PATH, que le pide el control a Iridium abierto por un tubo con nombre de Windows: un nombre al azar en cada arranque, que va solo en el entorno de las sesiones que abre Iridium. Iridium corre el mismo control del fin de turno sobre la carpeta y devuelve las mismas líneas. Sin Iridium, el comando lo dice y la IA sigue: el control corre igual al terminar el turno.
**Motivo:** es el mismo control, sin un segundo lector ni una copia del código; responde en menos de un segundo. Abrir otro Iridium para cada pedido tardaba más y arrastraba todo el arranque de la app. El tubo solo lee y su nombre lo conocen las IA que abrió Iridium.
**Consecuencias:** el framework lo nombra en › El control y en Pasar al framework (termina cuando `iridium-control` no encuentra nada); la instrucción de cada chat de proyecto también. Una terminal abierta fuera de Iridium no lo puede usar.

## D-277 — Sin «Trabajar en paralelo» a mano
- **Fecha:** 2026-12-05
- **Ámbito:** frente En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** R-159: el usuario pidió quitar el botón **Trabajar en paralelo** de la cabecera de cada frente, «como lo hablamos antes» (Q-387, D-271: abrir frentes en paralelo a mano obliga a vigilar que no choquen). D-271 lo había dejado «para quien lo quiera».
**Decisión:** las copias en paralelo las abre solo el avance solo. En la cabecera de un frente queda **Ver en paralelo** cuando trabaja en una copia, para abrir su conversación; el motivo en gris de por qué no puede ir en paralelo también se va (Frentes ya dice con quién puede ir a la vez). El selector y Terminar en paralelo siguen igual.
**Motivo:** un botón que el usuario no usa y que pide algo que ya hace Iridium solo.
**Consecuencias:** cambia lo último de D-271. El puente sigue teniendo cómo empezar una copia (lo usa el avance y las pruebas). `modulos/paralelo/ux.md` › Puntos de entrada lo dice.

## D-278 — El avance solo tiene qué tomar antes de operación
- **Fecha:** 2026-12-05
- **Ámbito:** general (el framework y el avance solo)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-165, Q-400: hasta operación, el camino de un proyecto son los hitos y el avance solo no tiene pasos `sola` que tomar. El usuario eligió C (las dos) y agregó: los hitos son «puertas grandes», la guía del flujo, pero no deberían frenar el avance salvo que haga falta; en la UX, por ejemplo, se diseñan tableros e interfaces en muchos lugares a la vez, y las investigaciones de una función también pueden ser frentes.
**Decisión:** las dos cosas. A) El framework propone abrir un frente apenas aparece una parte con vida propia, en cualquier hito (una pantalla grande en la UX, la investigación de una función, la versión de celular), con sus pasos `sola`. B) El avance solo también toma trabajo de los hitos (investigar, escribir un borrador del entregable), y frena en cada portón: el visto bueno sigue siendo del usuario.
**Motivo:** A ordena los proyectos grandes en partes que pueden ir a la vez; B hace avanzar hasta un proyecto recién creado.
**Consecuencias:** cambia el framework (los frentes, la ruta de los hitos), lo que lee Iridium y su control, en el mismo cambio (D-086, D-092), con su novedad. En la ruta de En paralelo: primero la propuesta de cómo se escribe, después construirlo.

## D-279 — Una IA por vez usa la PC
- **Fecha:** 2026-12-05
- **Ámbito:** frente Paridad (Usar la PC)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-166, Q-401: con el avance solo abriendo frentes en paralelo, dos IA pueden mover el mouse y escribir a la vez.
**Decisión:** Iridium le da la PC a una conversación por vez; la segunda espera su turno y sigue sola cuando la otra la suelta. Se ve quién la tiene.
**Motivo:** no se pierde trabajo ni hace falta que el usuario esté.
**Consecuencias:** T-166 en la ruta de Paridad, mediano y puede ir solo.

## D-280 — /consulta primero, que también sirve de sesión de dudas
- **Fecha:** 2026-12-05
- **Ámbito:** frente Paridad
- **Hito o paso:** 10
- **Estado:** vigente (lo de /consulta, sin efecto desde D-362)

**Contexto:** Q-402: tres ideas juntas, /consulta (T-120), las sesiones para resolver dudas (T-133) y el selector de modos (T-115).
**Decisión:** primero /consulta: una sesión que lee todo y solo anota dudas y pasos, sin tocar código, y que también sirve para recorrer los frentes y dejar todo listo para el avance solo. El selector de modos (T-115) queda en Ideas.
**Motivo:** chico, y cubre T-120 y T-133 con una sola cosa.
**Consecuencias:** en la ruta de Paridad, primero definir qué lee, qué deja escrito y cómo termina (con la pregunta para el usuario si hace falta) y después construirlo.

## D-281 — La Tienda arranca con lo mínimo
- **Fecha:** 2026-12-05
- **Ámbito:** frente Tienda
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-182, Q-409 (`modulos/tienda/propuesta.md` › Las cuatro cosas para elegir).
**Decisión:** A: se publican las apps armadas del usuario (el instalador con su ficha y capturas), en un repo público que es solo el catálogo, y sube solo el usuario. Publicar es su botón, con vista previa y un repaso que frena si encuentra rutas de su PC, nombres de sus otros proyectos o claves.
**Motivo:** lo de abajo (publicar una versión) ya está probado y no sale código ni historia de git.
**Consecuencias:** sigue `definicion.md` del frente con ese alcance; abrirla a otras personas, plugins o el proyecto entero queda para después.

## D-282 — Todas las apps de escritorio se ponen al día solas, en esta PC
- **Fecha:** 2026-12-05
- **Ámbito:** frente Abrir y el framework
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-193, Q-411 (`modulos/abrir/actualizacion-de-todas.md`): hoy Iridium arma las apps solo cerradas; abiertas esperan sin avisar, y la actualización sola es opcional y pide GitHub.
**Decisión:** A: toda app de escritorio se usa instalada como Iridium; la versión nueva queda lista aunque la app esté abierta, con «Versión nueva lista» y **Reiniciar**, y si no, entra al cerrarla. Todo en esta PC, sin GitHub; publicar para otras PC es aparte (la receta que ya existe).
**Motivo:** anda con las apps privadas y no expone nada.
**Consecuencias:** una receta nueva de la biblioteca que se aplica siempre a una app de escritorio, con su novedad para los proyectos que ya existen; en Iridium, el vigía arma aunque la app esté abierta y la tarjeta dice «Versión nueva lista: entra al cerrar». Lleva su control y sus pruebas en el mismo cambio (D-086, D-092).

## D-283 — Lo que sigue en un frente va solo o dice qué espera
- **Fecha:** 2026-12-05
- **Ámbito:** general (el framework, el control y Frentes)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** el usuario vio que Android no tenía nada en la Bandeja y tampoco avanzaba solo: su paso siguiente (emparejar el celular) no era `sola` porque necesita Tailscale, Java y el SDK de Android, pero eso no estaba preguntado en ninguna `Q-n`. Frentes decía «te necesita» sin decir para qué. Al revisar, había nueve frentes así: unos esperaban al usuario sin pregunta, otros se habían quedado sin `sola` pudiendo ir solos y dos esperaban algo de afuera (otro frente, que exista un juego).
**Decisión:** el primer paso `[ ]` de la ruta de un frente que no está en pausa, si tiene tamaño, va `sola`, nombra la `Q-n` que espera, o lleva la marca nueva `depende` (espera otro frente o algo que tiene que pasar, dicho en el paso). El control marca el que no hace ninguna de las tres; Frentes dice «depende de otra cosa» en lugar de «te necesita». Si una parte puede ir sola, el paso se parte y esa parte va antes.
**Motivo:** un frente quieto sin una pregunta es un frente olvidado: ni el usuario sabe qué hacer ni el avance solo lo toma.
**Consecuencias:** las nueve rutas se pusieron al día en el mismo cambio; el framework (`SKILL.md` › La ruta de un frente y › La revisión del avance solo), su novedad, el lector de la ruta, el control y sus pruebas, juntos (D-086, D-092).

## D-284 — El enjambre: el avance solo lanzado con un botón
- **Fecha:** 2026-12-05
- **Ámbito:** frente En paralelo (el avance solo)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-197, idea del usuario: un botón que lance en todos los proyectos lo que ya existe (el avance solo, los frentes en paralelo, las revisiones, Ponerse al día) y una pasada que ordene las ideas sueltas en frentes, con un tope de IA para no trabar la PC; pensó en 10. Q-416.
**Decisión:** A) un botón **Enjambre ahora** que lanza el avance solo en el momento, sin esperar «Cuándo», con su propio tope de 1 a 6 IA a la vez (de entrada 4). Respeta las reservas por tamaño, el proyecto que el usuario usa y lo apagado por proyecto y por frente. Suma una pasada que propone a qué frente va cada idea suelta, sin aprobarla. No agrega trabajo que no exista.
**Motivo:** el límite real es el período de 5 horas del plan (10 IA lo terminan en minutos) y la PC, que con dos copias de Iridium ya llegaba al máximo (PA-I5).
**Consecuencias:** T-197 pasa a la ruta de En paralelo (su UX y diseño técnico, y la construcción).

## D-285 — Los comentarios de la Revisión se corrigen y se eliminan desde Iridium
- **Fecha:** 2026-12-05
- **Ámbito:** frente Revisión de la app (la sección Revisión)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-195, R-155 y R-156: el usuario no podía corregir la nota de un comentario ni eliminarlo. El diseño de la Revisión decía «nadie borra un comentario desde la app» (`modulos/revision/ux.md` › W-R3, `diseno-tecnico.md` › Datos).
**Decisión:** en el detalle, **Corregir** cambia la nota (y el título); la historia suma «corregido por el usuario» y el estado no cambia. **Eliminar**, en la fila y en el detalle, pide confirmación (el foco en Cancelar) y manda el `R-n.md` y su captura a la papelera de Windows, como lo que se descarta en Diseño. El número del eliminado no se reusa: se anota el último usado en `docs/revision/.ultimo`.
**Motivo:** un comentario mal escrito o que ya no vale se arreglaba a mano en el archivo; la papelera mantiene la idea de que nada se pierde sin querer, y un número reusado confundiría lo que cita `trabajo.md` o un commit.
**Consecuencias:** reemplaza la línea «nadie borra un comentario desde la app» del diseño de la Revisión.

## D-286 — Cómo funciona el enjambre por dentro
- **Fecha:** 2026-12-05
- **Ámbito:** frente En paralelo (el avance solo)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** D-284 aprobó **Enjambre ahora** con su tope de 1 a 6; faltaba decidir cómo se arma y qué se ve. `modulos/paralelo/ux.md` y `diseno-tecnico.md` › Parte 5.
**Decisión:** el enjambre es el mismo avance solo en otro modo: mientras dura no espera «Cuándo» (interruptor, horario, minutos sin usar), va hasta su tope y no uno por minuto, la revisión no espera el día y las copias en paralelo usan su tope; lo demás (lo libre del período, la semana, las reservas, lo apagado, el proyecto que usás, Cerrar o Apagar al terminar) sigue igual. El tope se elige en el cuadro del botón, no en Ajustes. Termina solo cuando no queda nada; su ✕ deja de tomar sin cortar lo que trabaja. La «pasada de las ideas» es la revisión de siempre, que ahora además le escribe `Frente:` a la idea evaluada que es de un frente que existe (en toda revisión, no solo en el enjambre), sin aprobarla.
**Motivo:** reusar el motor que ya tiene probadas las reservas, las copias y los apagados; un segundo motor podría pisarse con el primero. Escribir el frente en la idea hace que al aprobarla ya vaya a su ruta sin otra vuelta.
**Consecuencias:** PA-I10 en En paralelo; el framework (› La revisión del avance solo) pide el `Frente:`; se prueba en Q-419.

## D-287 — El enjambre también trabaja el proyecto que usás, en copias
- **Fecha:** 2026-12-05
- **Ámbito:** frente En paralelo (el avance solo)
- **Hito o paso:** 10
- **Estado:** vigente (cambia una parte de D-284)

**Contexto:** al lanzar el enjambre, el usuario vio que tomó un solo paso «con Iridium lleno de avance disponible». Mirado el registro: de los 13 pasos que podían ir solos, 12 eran del proyecto que el usuario estaba usando (con su chat trabajando), que D-284 dejaba afuera; el otro era grande y no entraba en el período que quedaba.
**Decisión:** mientras dura un enjambre, en el proyecto que usás o donde trabaja tu chat, los pasos de los frentes que dicen qué toca van en copias aparte (como Frentes en paralelo), nunca en tu carpeta; tus respuestas, ponerse al día, la revisión y el Núcleo de ese proyecto siguen esperando. Sin el enjambre, nada cambia. Con Frentes en paralelo apagado, tampoco.
**Motivo:** la copia no toca tu carpeta: lo que hace se junta al terminar, y si choca con lo tuyo no se junta solo y lo dice (D-254). Así el enjambre aprovecha el proyecto con más trabajo sin pisarte.
**Consecuencias:** cambia «respeta el proyecto que el usuario usa» de D-284; Q-419 lo prueba.

## D-288 — Con la IA trabajando, lo que mandás sale en el momento salvo que marques «Poner en cola»
- **Fecha:** 2026-12-05
- **Ámbito:** frente Paridad (la conversación)
- **Hito o paso:** 10
- **Estado:** vigente (cambia una parte de T-138)

**Contexto:** con los mensajes en cola (T-138), todo lo que se mandaba con la IA trabajando esperaba al fin del turno. Al probarlo (Q-408), el usuario pidió que poner en cola sea una opción al escribir y que, sin tocarla, salga en el momento; lo que pasa sin tocarla, elegido en Ajustes, y que ande con Claude y con Codex.
**Decisión:** con la IA trabajando y algo escrito, arriba del cuadro aparece la casilla **Poner en cola**, con al lado cuándo sale. Sin tocarla pasa lo elegido en Ajustes › IA › Mensajes con la IA trabajando: **Sale en el momento** (de entrada; se suma a lo que está haciendo, como antes de T-138) o **Queda en cola**. Marcarla o desmarcarla cambia solo ese mensaje: al mandarlo, al terminar el turno o al cambiar de proyecto, vuelve a lo de Ajustes. La cola, sus renglones y lo que pasa al detenerla no cambian.
**Motivo:** casi siempre lo que se escribe a mitad de un trabajo es para corregirlo en el momento; la cola queda a un clic para lo que es «lo que sigue». La cola vive en la ventana, así vale igual para las dos IA.
**Consecuencias:** `ux.md` › Cuarta parte y `diseno-tecnico.md` › Mensajes en cola al día; `config.json` suma `conIaTrabajando`. Se prueba en Q-422.


## D-289 — El enjambre se confirma en un cartel y no revisa dos veces lo mismo
**Fecha:** 2026-12-05
**Contexto:** en Q-419 el usuario encontró el botón difícil de entender: **Enjambre ahora** con su ✕ cerraba al tocarlo, sin preguntar y sin parecer un botón de cancelar. Y el enjambre volvía a revisar ideas y frentes en proyectos que ya había revisado: la revisión no cambia el estado de lo que mira, así que lo que la IA no podía resolver (un paso que necesita al usuario, un trabajo sin tamaño) volvía a pedirla en cada enjambre.
**Decisión:** (1) El botón se llama **Enjambre**; al tocarlo, un cartel en el centro dice qué hace, con el tope, y se confirma (**Lanzar**) o se cancela. Mientras corre, el botón late y dice «Enjambre · 2 de 4»; tocarlo abre el cartel «¿Cerrar el enjambre?» con **Seguir**, **Que terminen lo suyo** (deja de tomar; lo que trabaja termina) y **Cerrar todas** (detiene las sesiones que abrió el enjambre). (2) Iridium decide qué proyecto tiene algo para revisar y anota cada cosa que mandó a revisar (cada idea, paso sin tamaño, trabajo sin tamaño o sin lugar, en `arranques.json` › `revisados`): no la vuelve a mandar, ni al otro día ni en otro enjambre. Una revisión solo arranca con algo nuevo, y lleva solo lo nuevo. Si la sesión se quedó sin uso, lo suyo se olvida y vuelve a ir.
**Motivo:** un botón que corta sin preguntar asusta y se toca sin querer; la revisión repetida gasta uso sin avanzar nada.
**Consecuencias:** cambia la Parte 5 de `modulos/paralelo/ux.md` y la regla de D-193 de «una revisión por día» (sigue el día como tope, pero lo ya mirado no cuenta). Algo que la IA no pudo resolver en la revisión ya no se repite solo: queda a la vista en Frentes y en Ideas hasta que el usuario lo mueva. Se prueba en Q-423.

## D-290 — El conector de Iridium: un servidor MCP adentro de Iridium, para Claude y Codex, que empieza por la biblioteca y el control
- **Fecha:** 2026-12-06
- **Ámbito:** frente Biblioteca (T-118); las conversaciones de Claude y de Codex
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** D-263 › 3 pidió un MCP propio de Iridium para las dos IA: buscar en la biblioteca, anotar preguntas, trabajos y decisiones, y revisar con el control. La versión armada no corre como Node (D-076), así que no puede ser un programa aparte con el Node de Iridium.
**Decisión:** (1) Es un servidor MCP por HTTP dentro de Iridium, en `127.0.0.1` y un puerto al azar, que las dos IA aceptan sin instalar nada: Claude por `mcpServers` y Codex por `mcp_servers`, solo en las conversaciones que abre Iridium. (2) Cada proyecto tiene una llave al azar (nueva en cada arranque) que va en la configuración de sus conversaciones: con ella el conector sabe de qué proyecto es el pedido, y otro programa de la PC o una página no pueden usarlo. (3) Empieza con tres herramientas de solo lectura: `biblioteca_buscar` (por tema, con si cada entrada vale para el tipo del proyecto), `biblioteca_leer` (solo las entradas del índice) y `revisar_formatos` (el control de fin de turno, como `iridium-control`). Anotar con formato, que escribe en los documentos, va en un paso aparte de la ruta. (4) No aparece entre los conectores del usuario en Ajustes; mientras la IA lo usa, la conversación dice «Consultando la biblioteca» o «Revisando los formatos».
**Consecuencias:** las dos IA consultan la biblioteca igual y saben qué vale para cada proyecto sin adivinar el archivo; si el servidor no abre, las conversaciones van sin él y todo sigue como antes. Suma unas tres definiciones de herramientas a cada conversación. Probado con Claude (Haiku) y Codex (Luna) de verdad (`tools/probar-conector.ts`).

## D-291 — La IA anota preguntas, trabajos y decisiones con el conector, sin pisar a otra IA
- **Fecha:** 2026-12-06
- **Ámbito:** frente Biblioteca (T-118); las conversaciones de Claude y de Codex
- **Hito o paso:** 10 (PL-I7)
- **Estado:** vigente

**Contexto:** D-290 › 3 dejó para un paso aparte que la IA anote con el conector de Iridium. La IA escribía las `Q-n`, los `T-n` y las `D-n` a mano, pedía el número con `iridium-numero` y esperaba al control del fin de turno; con otra IA en el mismo proyecto, las dos escriben los mismos archivos.
**Decisión:** (1) Tres herramientas más en el conector: `anotar_pregunta`, `anotar_trabajo` y `anotar_decision`. La IA pasa las partes (título, tipo, contexto, opciones o casillas, frente, origen, tamaño…) e Iridium pone el número, el formato y el lugar: la pregunta al final de «Preguntas abiertas» (en una copia en paralelo, en el `estado.md` del frente, con su `Frente:`); el trabajo al final de `trabajo.md` (`Idea: IA` si es una idea nueva); la decisión al final de `decisiones.md`, con la forma de la plantilla y su fila en el índice. (2) Solo agregan: cambiar o sacar algo, citarlo en el Próximo paso y sumar el trabajo a la ruta de su frente siguen siendo de la IA, que edita el archivo (la herramienta se lo recuerda). (3) Sin pisar a otra IA: el número sale de la misma cuenta que `iridium-numero` (con su candado, compartida con las copias); cada archivo se escribe de a una anotación por vez y solo si sigue como estaba al leerlo (si no, se relee y se suma sobre lo nuevo); la IA que edita el archivo con sus herramientas ve que cambió y lo relee. (4) Antes de escribir, el texto pasa por el control: si quedaría algo mal escrito, no se escribe y la herramienta dice qué; lo que ya estaba mal no cuenta. Un error de la IA (falta el contexto, una decisión sin recomendada, un frente que no existe) vuelve antes de pedir el número.
**Consecuencias:** las dos IA anotan igual y bien a la primera, sin pedir el número aparte: probado con Claude (Haiku) y Codex (Luna) de verdad (`tools/probar-conector.ts --anotar`). Suma tres definiciones de herramientas a cada conversación. Sin el conector (si no abre), todo sigue a mano con `iridium-numero`. Que la IA las prefiera depende de que las use: lo dicen el framework y las instrucciones del conector; se mira en Q-426.

## D-292 — Android: la parte de la PC — Quitar deja el servidor contestando «no emparejado» hasta cerrar Iridium, y el QR con qrcode-generator

- **Fecha:** 2026-12-06
- **Ámbito:** frente Android
- **Hito o paso:** AN-I1 (la parte de la PC)
- **Estado:** vigente

**Contexto:** Al construir el servidor del celular y Ajustes › Celular (D-255) quedaban detalles chicos que el diseño técnico no fijaba: qué pasa con el servidor al quitar el celular o cuando vence el código, con qué se dibuja el QR y desde qué páginas acepta pedidos.

**Decisión:** 1. Quitar borra la huella y corta la conexión de eventos al instante, pero el servidor y su publicación siguen hasta cerrar Iridium: el celular quitado recibe «no emparejado» y vuelve a Emparejar, en vez de creer que la PC está apagada. Al abrir sin celular, no arranca y deja de publicar si había quedado publicado. 2. Un código vencido o gastado (cinco intentos) deja el servidor abierto, para que la app diga «El código venció»; Cancelar sí lo cierra si no hay celular. 3. El QR se arma con `qrcode-generator` 2.0.4 (MIT, sin dependencias, versión fija) con el margen de cuatro módulos; se verificó leyéndolo con otro lector. 4. Acepta pedidos sin `Origin` (lo nativo) o de la página de la app (`https://localhost`, `capacitor://localhost`, `http://localhost`); otra página, 403. 5. Pasados 20 rechazos en un minuto, todo lo que no traiga la clave buena contesta 429 hasta el minuto siguiente. 6. Las pruebas no tocan el Tailscale de verdad: con datos aparte es como si no estuviera, y `IRIDIUM_TAILSCALE=falso` lo simula conectado.

**Motivo:** Que la app del celular sepa siempre por qué no entra (quitado, código vencido) en vez de ver una PC que no responde, sin abrir nada antes de que el usuario toque Emparejar.

**Consecuencias:** `modulos/android/diseno-tecnico.md` lo dice en Emparejar y Seguridad. La app (siguiente paso de AN-I1) trata 401 «no-emparejado» como volver a Emparejar, 410 como código vencido, 400 «equivocado» como código mal escrito y 409 como «ya hay un celular».

## D-293 — La vista previa de un enlace pegado: una cita en la nota y la imagen guardada con la idea

- **Fecha:** 2026-12-06
- **Ámbito:** Ideas
- **Hito o paso:** 10; Ideas, T-76
- **Estado:** vigente

**Contexto:** T-76 (Q-189): al pegar una dirección en una idea, además de la Etiqueta de enlace, una tarjeta con la imagen, el título y la descripción del sitio, como en WhatsApp o Reddit, que se vea sin internet.

**Opciones consideradas:**
1. Guardar solo la dirección y bajar la vista cada vez que se abre la idea: no ocupa lugar, pero sin internet no se ve y cada apertura sale a internet
2. Guardar la tarjeta en la nota y la imagen con la idea (elegida): se ve sin internet y la IA la lee como texto; ocupa unos KB por enlace

**Decisión:** Iridium baja la vista previa una sola vez, al pegar. En la nota va como una cita propia debajo del párrafo del enlace (`> [título](url)`, `> descripción`, `> ![](T-n/archivo)`), y la imagen, achicada a 640 px, en `docs/ideas/T-n/` como una pegada. La conexión va solo al sitio pegado y al de su imagen, sin cookies, con 8 s y 5 MB como mucho, y ninguna redirección a la PC ni a la red de la casa; se presenta como «Iridium (vista previa de enlaces)», sin fingir ser un navegador. Si el sitio no da nada, queda la etiqueta sola, sin aviso. La tarjeta es una pieza nueva del sistema, PZ-17.

**Motivo:** Es lo que pedía la idea (verse sin internet) y no hace falta otro formato que la IA no sepa leer: es Markdown. Fingir ser Chrome hacía que Wikimedia rechazara la imagen; con un nombre propio la da (probado con tools/probar-vista-previa.ts).

**Consecuencias:** Reddit no da su vista previa a programas que no conoce: su tarjeta queda con el título «Reddit». El detalle, en `modulos/ideas/diseno-tecnico.md` › La vista previa de un enlace pegado; la seguridad, en `05-arquitectura.md`. Si se quiere la tarjeta en un enlace para revisar del campo de arriba, es otro trabajo.

## D-294 — Cómo se mide lo que gasta cada tamaño de paso del avance solo

- **Fecha:** 2026-12-06
- **Ámbito:** Frentes
- **Hito o paso:** 10; frente Frentes, T-122
- **Estado:** vigente

**Contexto:** T-122: avisar si los tamaños estimados (chico, mediano, grande) no coinciden con lo que gastan de verdad, con lo que anota el avance solo en `arranques.json` (el % del período al empezar y al terminar). Muchos pasos corren a la vez y el usuario a veces trabaja al mismo tiempo: lo que sube el período no siempre es de ese paso.

**Decisión:** (1) Solo cuenta un paso terminado, con el uso de antes y de después, sin el usuario al empezar ni al terminar, sin otro paso del avance trabajando a la vez (uno sin fin anotado se supone en marcha una hora) y sin que el período baje en el medio (se reinició). Lo de Codex no cuenta: mide otra ventana. (2) Por tamaño, la mediana de lo gastado; con menos de 3 pasos no opina. (3) Se compara con el framework (chico, menos de 25 % del período; mediano, de 25 a 50; grande, más de 50): si la mediana cae afuera, el aviso dice como qué tamaño gasta. Un chico o mediano que se pasa de su tope se nombra aparte. (4) Se muestra en Ajustes › Capacidades › Avance solo, debajo de los tamaños, con los últimos 7 días (lo que guarda `arranques.json`). Solo avisa: no cambia lo que el motor reserva por tamaño (eso es Q de la recalibración).

**Motivo:** Que el número sea de ese paso y no de lo que corría al lado; la mediana, para que un paso raro no haga de regla.

**Consecuencias:** Con la semana del 2026-12-06 quedan unas 60 de 147 tomas. `src/main/core/tamanos.ts`; pruebas en `tests/t122-tamanos.test.ts` y `tests/e2e/fs1-avance.spec.ts`. Si el enjambre pasa a ser lo normal, quedarán pocas tomas solas para medir.

## D-295 — Tienda: el diseño técnico — catálogo con índice de una pieza, versión de latest.yml, publicar con un clon y el repaso con su propio 7-Zip

- **Fecha:** 2026-12-06
- **Ámbito:** Tienda
- **Hito o paso:** Tienda, paso 5 (diseño técnico)
- **Estado:** vigente

**Contexto:** T-182, D-281 y S-12: hacía falta cómo se guarda el catálogo, cómo se lee sin la API de GitHub, cómo se publica sin guardar claves y con qué se repasa el instalador en la app armada (`modulos/tienda/investigacion.md` › Lo que se recomienda).

**Opciones consideradas:**
1. Guardar versión y huella en la ficha: protege también de quien maneja el repo de versiones, pero obliga a publicar en cada versión (descartada: contradice un criterio de éxito)
2. Publicar con la API de contenidos de GitHub en vez de un clon: sin carpeta local, pero con la API y su límite y una clave en cada pedido (descartada)
3. Usar el 7za de la caché de electron-builder: sin binario nuevo, pero falla en una PC donde nunca se armó nada (descartada)

**Decisión:** El catálogo es un repo público (dirección en `package.json` › `iridium.tienda`, no en el código; `IRIDIUM_TIENDA` para las pruebas) con `apps/<id>/ficha.json`, ícono y capturas, y un `catalogo.json` que Publicar rehace en el mismo commit. Iridium lo baja de raw.githubusercontent.com con su ETag y recuerda el último. La ficha no guarda versión ni huella: salen de `releases/latest/download/latest.yml`. Instalar baja solo de los dominios de GitHub, comprueba el SHA-512 y lo corre con el clic. Publicar trabaja sobre un clon en los datos de Iridium y sube con la sesión de git; solo lo ve la cuenta dueña del catálogo. El repaso es una regla pura (`core/repaso.ts`) que frena por lo propio y avisa por lo de terceros, sin guardar nunca el texto encontrado; la usa también `tools/publicar.ts` (T-205). Iridium lleva su propio `7za.exe` en `recursos/tienda/` y `@electron/asar` pasa a dependencias. Detalle: `modulos/tienda/diseno-tecnico.md`.

**Motivo:** Sin la API no hay límite de 60 pedidos por hora que se gaste; leer la versión de latest.yml cumple que una versión nueva no obligue a publicar otra vez; el clon con git reutiliza la sesión que ya existe (D-081) sin guardar claves; llevar el 7-Zip evita depender de la caché de electron-builder.

**Consecuencias:** Iridium suma un binario de 7-Zip (LGPL, como programa aparte) y crece unos MB. Una versión nueva de una app sale sin pasar por el repaso de la tienda: cómo se cubre, en una pregunta al usuario. Si algún día entran apps de otras personas (3.B), se revisa la huella y quién publica.

## D-296 — Al abrir, la grilla y las pestañas muestran la última lista recordada

- **Fecha:** 2026-12-06
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-196 (R-157): al abrir Iridium, leer la lista de proyectos tarda de 5 a 22 s (los registros del 2026-12-05 y 06: el control y git de cada proyecto). Mientras tanto la grilla mostraba siluetas y las pestañas el nombre de la carpeta (la de Iridium, «Centro de Desarrollo»), que cambiaba al de la ficha al llegar la lista.

**Opciones consideradas:**
1. Recordar la última lista entera en los datos de Iridium y mostrarla al instante (elegida: nombre, ícono, lugar y cuentas como quedaron; sin saltos)
2. Una primera lista rápida solo con las fichas, sin control ni git: el nombre sale bien, pero las cuentas y los avisos aparecen después y las tarjetas cambian de lugar por el último cambio
3. Esperar la lista como antes y nombrar las pestañas con la carpeta: lo que se quería sacar

**Decisión:** Cada lista leída se guarda en `lista-recordada.json` de la carpeta de datos (solo si cambió, sin frenar nada). Al abrir, la ventana pide la recordada y, si todavía no llegó la de verdad, la muestra; la de verdad la reemplaza al llegar. Solo vale para la misma carpeta de proyectos; rota o de otra forma, se espera la lista como antes.

**Motivo:** Sale con el nombre de la ficha desde el primer cuadro y sin reacomodarse, sin tocar cómo se lee la lista (acelerarla sigue en T-187).

**Consecuencias:** Durante esos segundos, las cuentas de preguntas y los avisos de cada tarjeta son los del último uso; un proyecto borrado entre medio se ve hasta que llega la lista. Para las pruebas, `IRIDIUM_LISTA_MS` demora la lista. Pruebas: tests/t196-lista-recordada.test.ts (5) y tests/e2e/t196-nombre-real.spec.ts.

## D-297 — La primera versión del celular va por la Wi-Fi de la casa, sin Tailscale

- **Fecha:** 2026-12-06
- **Ámbito:** Android
- **Hito o paso:** frente Android, AN-I1
- **Estado:** vigente

**Contexto:** El usuario pidió (2026-12-06, en el chat): «la primera viene solo con wifi local como LocalSend, luego añadiremos Tailscale». El diseño técnico (D-255) publicaba el servidor del celular con `tailscale serve`, y la app esperaba Q-413 (instalar Tailscale en la PC y el celular).

**Opciones consideradas:**
1. Wi-Fi de la casa por HTTP (elegida): nada que instalar; el tráfico va sin cifrar dentro de tu Wi-Fi
2. Wi-Fi de la casa con HTTPS y certificado propio (como LocalSend): cifrado, pero la app necesita código nativo para confiar en el certificado; queda para después
3. Tailscale (D-255): funciona fuera de casa, pero pide instalarlo e iniciar sesión en los dos

**Decisión:** El servidor del celular escucha en la red de la casa (todas las direcciones de la PC, puerto 47322) y solo atiende pedidos de direcciones privadas (Wi-Fi o cable; nunca una pública). El QR lleva las direcciones de la PC en la casa con su puerto, el código y el nombre de la PC; escrito a mano, la app pide el código y la dirección que la PC muestra debajo. Por HTTP sin cifrar, con la clave del celular en cada pedido (la PC guarda solo su huella). Tailscale (fuera de casa) vuelve después, como paso propio de la ruta. Java 21, el SDK de Android, Gradle y la firma del APK quedan en `movil/.herramientas/`, dentro del proyecto y fuera del repo: no se instaló nada en el sistema.

**Motivo:** Lo pidió el usuario: la primera versión sin cuentas ni programas aparte. Con la red de la casa alcanza para usar el celular en casa, y la clave y el filtro de direcciones privadas mantienen el nivel P2.

**Consecuencias:** Fuera de casa, el celular no llega a la PC hasta sumar Tailscale. En una Wi-Fi pública, quien esté en la misma red podría leer lo que pasa (no la clave de la PC, pero sí la del celular en cada pedido): conviene emparejar y usar solo en casa hasta sumar el cifrado. La primera vez, Windows pregunta si Iridium puede usar la red: hay que elegir Permitir. Si la PC cambia de dirección (el router le da otra), la app no la encuentra hasta escribir la nueva: buscarla sola es un trabajo aparte. Reemplaza en D-255 lo que dice de Tailscale (publicar, la cabecera de la cuenta) y deja sin efecto el pedido de Q-413.

## D-298 — El tema propio se prende y se apaga con un interruptor, sin Quitar

- **Fecha:** 2026-12-06
- **Ámbito:** Apariencia y ajustes
- **Hito o paso:** 10; frente Apariencia y ajustes, T-75
- **Estado:** vigente

**Contexto:** Q-418: la maqueta de Ajustes › Tu tema tenía Quitar para volver al negro (guardando el tema).

**Decisión:** B) En vez de Quitar, un interruptor para prender y apagar el tema. Apagado, Iridium vuelve al negro y el tema queda guardado; prendido, manda el tema y el Acento queda apagado.

**Motivo:** Lo eligió el usuario: prender y apagar es más claro que quitar algo que sigue guardado.

**Consecuencias:** La maqueta `ajustes-tema*.html` y la construcción de T-75 usan el interruptor (la pieza de siempre) en lugar del botón Quitar.

## D-299 — Lo que el avance solo pide libre para cada tamaño sale de lo medido

- **Fecha:** 2026-12-06
- **Ámbito:** Frentes
- **Hito o paso:** 10; frente Frentes, T-122
- **Estado:** vigente

**Contexto:** Q-431: los pasos gastan unas 8 veces menos de lo que reserva el avance solo (D-294): pide 40 % libre para un mediano y 70 % para un grande, y frena pasos que entrarían de sobra.

**Decisión:** A) El motor aprende: lo que pide libre cada tamaño es el doble del máximo medido para ese tamaño, nunca menos de 10 %; sin medidas, los números de hoy. El aviso de Ajustes queda.

**Motivo:** Usa la cuota que queda sin cambiar cómo estima la IA; lo eligió el usuario.

**Consecuencias:** Con el cambio de plan de Claude (Q-432) lo medido cambia de escala: va junto con que la previsión se adapte al plan (su T-n).

## D-300 — Lo publicado que nombra dos proyectos se arregla de acá en adelante

- **Fecha:** 2026-12-06
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-434: los mensajes de commit que lleva la versión publicada y un comentario del código nombran dos de los otros proyectos del usuario (T-205, D-082).

**Decisión:** A) Se arregla de acá en adelante (T-205) y lo viejo queda como está: ni se borran versiones publicadas ni se rehace el repo.

**Motivo:** Son solo dos nombres de carpetas, sin datos ni rutas; borrar o reescribir lo público rompe las copias instaladas.

**Consecuencias:** T-205 sigue como está (chico, sola).

## D-301 — Contestar y anotar desde el celular: todo pasa por la cola En espera, y las fotos por la cámara de Android sin complemento

- **Fecha:** 2026-12-06
- **Ámbito:** Android
- **Hito o paso:** AN-I2
- **Estado:** vigente

**Contexto:** AN-I2 (`modulos/android/diseno-tecnico.md` › Mirar y contestar y › Sin la PC): contestar preguntas, aprobar pruebas y anotar ideas con foto desde el celular, también sin la PC.

**Opciones consideradas:**
1. Mandar directo y guardar en la cola solo si falla: dos caminos para lo mismo, y lo que se corta a mitad de camino puede perderse
2. Todo entra primero a la cola y sale en orden (elegida): un solo camino, y nada escrito se pierde aunque la app se cierre
3. Fotos con el complemento de cámara de Capacitor: una dependencia más y un permiso de cámara propio
4. Fotos con el selector de Android (Cámara o Galería) que la app ya trae (elegida): sin dependencias nuevas y la misma prueba en el navegador

**Decisión:** Cada respuesta o idea entra primero a la cola En espera del celular, con un identificador propio, y sale en orden cuando la PC responde. La PC recuerda los últimos 500 identificadores y no repite un envío; si se cerró en el medio, una respuesta que ya está escrita igual vale como guardada. Lo que la PC no acepta (ya contestada en la PC, ya procesada) queda en la cola con el porqué y Descartar. Las fotos se sacan o eligen con el selector de Android y se achican en el celular a 2000 px en JPEG (hasta 5, de 5 MB cada una). La Bandeja del celular no muestra las preguntas en pausa ni las aprobadas a probar con el uso.

**Motivo:** Un solo camino para mandar hace que «sin la PC» no sea un caso aparte, y el identificador evita respuestas o ideas repetidas cuando la Wi-Fi corta la respuesta de la PC.

**Consecuencias:** Contestar desde el celular deja el mismo `respuestas/Q-n.md` que la Bandeja de la PC y anotar usa el número de Iridium, como Ideas. Una imagen pegada en la PC en una respuesta a medias no viaja al celular (se contesta sin ella). Si un día se necesita la cámara con más control (flash, varias seguidas), se suma el complemento.

## D-302 — La app del celular se pone al día desde la PC, por la Wi-Fi de la casa

- **Fecha:** 2026-12-06
- **Ámbito:** Android
- **Hito o paso:** AN-I4
- **Estado:** vigente

**Contexto:** El usuario pidió que la app ya instalada en el celular baje sus versiones nuevas de la PC por la Wi-Fi y se actualice como cualquier APK (parte de T-9). Hasta ahora cada versión había que pasarla a mano.

**Opciones consideradas:**
1. El APK en los datos de Iridium (celular-app/), publicado por movil/armar-apk.mjs (elegida: no agranda las versiones de Iridium, la firma queda en esta PC y una versión armada con Iridium abierto se ofrece enseguida)
2. El APK dentro de la versión de Iridium (extraResources): suma ~37 MB a cada versión publicada y no se arma en las PC sin Java ni la firma
3. Instalar sin preguntar: Android no lo permite a una app común (solo a un administrador del dispositivo)

**Decisión:** movil/armar-apk.mjs deja el APK con su versión, su tamaño y su huella SHA-256 en celular-app/ de los datos de Iridium. El servidor del celular suma GET /api/app (qué versión tiene) y GET /api/app/apk (el archivo), solo con la clave del celular emparejado. La app pregunta al abrirse, al volver a primer plano y con cada cambio; si la de la PC es más nueva, Proyectos muestra «Hay una versión nueva de la app» con Actualizar: la baja con un complemento nativo propio, compara tamaño y huella, y abre el instalador de Android («¿Quieres actualizar esta app?»). La primera vez Android pide permitir que Iridium instale apps; al volver de ese permiso la instalación sigue sola.

**Motivo:** Es lo mismo que instalar cualquier APK, sin servicios de afuera, y lo que llega se verifica dos veces: la huella que dio la PC y la firma, que Android exige igual a la instalada.

**Consecuencias:** Sin la firma de movil/.herramientas/firma no hay más actualizaciones (T-211, respaldarla, sube de importancia). La 0.2.0 no trae el actualizador: la 0.3.0 se instala a mano una última vez. Cuando rija la verificación de Android (2027 en Argentina), una app sin registrar no se actualiza así: registrarla sigue en T-9. El aviso al celular de que hay versión nueva va con los avisos (T-14).

## D-303 — La definición de la Tienda va así, y la sección se ve en la Iridium de todos

- **Fecha:** 2026-12-06
- **Ámbito:** Tienda
- **Hito o paso:** Tienda — 2. Definición
- **Estado:** vigente

**Contexto:** Q-433: visto bueno de `modulos/tienda/definicion.md` y quién ve la sección Tienda (el catálogo es público igual).

**Opciones consideradas:**
1. A) Así, y la Tienda se ve en la Iridium de todos los que la usan, con las apps del usuario (elegida)
2. B) Así, pero la sección solo en la Iridium del usuario; a otros se les pasa el enlace

**Decisión:** La definición queda aprobada tal como está y la sección Tienda aparece en toda Iridium, mostrando las apps publicadas en el catálogo.

**Motivo:** Es la vitrina que pidió el usuario y lo que muestra ya es público.

**Consecuencias:** El paso 2 del frente pasa a hecho. El diseño de cómo se publica y cómo se ve la Tienda (UX) va solo. Publicar sigue disponible solo para la cuenta dueña del catálogo (D-295).

## D-304 — Cada versión nueva de una app de la Tienda pasa el repaso de privacidad antes de subir

- **Fecha:** 2026-12-06
- **Ámbito:** Tienda
- **Hito o paso:** Tienda — 5. Diseño técnico
- **Estado:** vigente

**Contexto:** Q-435: el repaso corre al publicar la ficha, pero las versiones siguientes salen solas por la receta de actualización, sin pasar por la Tienda (`modulos/tienda/diseno-tecnico.md` › Seguridad).

**Opciones consideradas:**
1. A) El script de publicar de cada app corre el mismo repaso y no sube la versión si frena (elegida)
2. B) Iridium repasa después de que salió y avisa, con Sacar de la tienda a mano
3. C) Solo se repasa al publicar la ficha

**Decisión:** El script de publicar de cada app corre el mismo repaso de privacidad que la Tienda y no sube la versión si frena. Va como cambio en la receta de la biblioteca, con su novedad para que cada proyecto lo tome.

**Motivo:** Frena antes de que salga, como pasa con Iridium por T-205 (D-300).

**Consecuencias:** El repaso (`core/repaso.ts`) tiene que poder correr fuera de Iridium, desde el script de publicar de una app. La receta de publicar de la biblioteca suma ese paso y su novedad del framework, en la construcción de la Tienda.

## D-305 — No se traen skills de afuera a la carpeta Skills; lo que se mejora es lo de diseño de Iridium

- **Fecha:** 2026-12-06
- **Ámbito:** Skills
- **Hito o paso:** Skills — operación
- **Estado:** vigente

**Contexto:** Q-420: qué skills traer a la carpeta Skills, ahora que Word, PDF, PowerPoint y Excel son libres (T-44, `modulos/skills/investigacion.md`).

**Opciones consideradas:**
1. A) La selección recomendada (impeccable, skill-creator, documentos, programación, accesibilidad)
2. B) Todo lo que la licencia permite
3. C) Lo mínimo de D-014
4. Otro: ninguna (elegida)

**Decisión:** No se trae ninguna skill. Para programar alcanzan las del proveedor; lo que se va a trabajar más adelante es la parte de diseño propia de Iridium: su skill y sus guías de diseño.

**Motivo:** Las IA ya vienen bien entrenadas para programar, no tanto para diseño; ahí es donde Iridium suma.

**Consecuencias:** T-44 termina sin traer nada; D-014 no cambia. Mejorar el diseño de Iridium queda como trabajo del frente Biblioteca, para hacerlo con el usuario.

## D-306 — Codex recibe las skills propias del usuario, las del proyecto y el aviso de la PC, como Claude

- **Fecha:** 2026-12-06
- **Ámbito:** Biblioteca
- **Hito o paso:** 10 (T-176)
- **Estado:** vigente

**Contexto:** Repaso de T-176 (D-259, D-263): después de AGENTS.md y el conector (D-290, D-291), qué le seguía faltando a Codex de lo que Claude recibe en cada conversación de Iridium. Medido en el código y con el App Server de Codex sin gastar (`spikes/S-10-codex/skillsProyecto.mjs`): Codex no ve las skills de `.claude/skills` de un proyecto (solo las de `.agents/skills`), ni las skills propias del usuario (los enlaces de `~/.claude/skills` a la carpeta Skills), ni el aviso de los atajos de Windows en español al usar la PC; el tono (los estilos de Claude Code) no existe en Codex; y una preferencia guardada en la memoria de Claude del proyecto no le llega.

**Opciones consideradas:**
1. Mover las skills del proyecto a `.agents/skills`: Codex las ve, pero Claude no, y habría que tocar cada proyecto
2. Sumar las skills de todos los proyectos a la conexión general: simple, pero las de un proyecto aparecerían en los demás
3. Una conexión propia para el proyecto con skills (elegida): un proceso de Codex más solo mientras se usa ese proyecto con Codex

**Decisión:** (1) Las skills propias del usuario (solo los enlaces de `~/.claude/skills`, no las carpetas sueltas que vienen de afuera, D-305) se le suman a Codex al empezar cada conversación. (2) Un proyecto con skills en `.claude/skills` va en una conexión de Codex propia, con esas skills sumadas: las raíces de skills valen para toda una conexión, así no aparecen en las conversaciones de otro proyecto. (3) Con «Usar la PC» prendido, Codex recibe el mismo aviso de los atajos que Claude. (4) El tono sigue siendo solo de Claude; Ajustes › IA lo dice. (5) El framework suma la regla: lo que vale para cualquier IA va al `AGENTS.md`, no a la memoria de Claude; la preferencia «todo local» de este proyecto pasó a su `AGENTS.md`.

**Motivo:** Que una conversación con Codex sepa lo mismo que una con Claude sin que el usuario tenga que mover archivos ni tocar la configuración de Codex.

**Consecuencias:** Un proyecto con skills propias abre su propio proceso de Codex la primera vez que se usa con Codex, y queda abierto hasta cerrar Iridium. Lo que sigue sin llegar a Codex, a propósito: los estilos de respuesta (Codex no los tiene), las skills de afuera (D-305), los comandos con «/» y la memoria de Claude (lo que vale para cualquier IA va al `AGENTS.md`). `~/.codex/AGENTS.md` tiene una línea vieja para otro proyecto que llega a toda conversación de Codex; no se toca (es la configuración del usuario).

## D-307 — La app encuentra la PC sola en la Wi-Fi: pregunta por UDP y la reconoce por una prueba con su clave

- **Fecha:** 2026-12-07
- **Ámbito:** Android
- **Hito o paso:** 7. Construcción
- **Estado:** vigente

**Contexto:** T-209 (D-297): si el router le da otra dirección a la PC, la app no la encontraba hasta escribir la nueva; y emparejar escribiendo el código pedía la dirección.

**Opciones consideradas:**
1. Preguntar por UDP (multicast y difusión) con un complemento nativo chico — elegida: rápido, sin depender de la red del celular, igual que LocalSend
2. Recorrer por HTTP las 254 direcciones de la red de la última dirección conocida: sin código nativo, pero lento, no sirve para emparejar sin dirección y manda la clave a cualquiera que conteste
3. mDNS/NSD de Android: estándar, pero más piezas en la PC (un anunciante mDNS) y comportamiento desparejo entre celulares

**Decisión:** Como LocalSend: la app manda una pregunta por UDP al puerto 47322 (grupo 224.0.0.167, difusión general y de su red) con un reto al azar; la PC, mientras su servidor del celular está abierto, contesta solo a quien preguntó con su puerto, si muestra un código (y solo entonces su nombre) y, con un celular emparejado, el reto firmado (HMAC-SHA256) con la huella de su clave. La app usa una PC encontrada solo si la prueba coincide con su clave, y recién entonces le manda la clave; para emparejar, la que muestra un código. Busca cuando ninguna dirección conocida contesta (como mucho una vez cada 15 s) y guarda la nueva adelante (hasta 4). Al escribir el código, la dirección pasa a ser opcional.

**Motivo:** Resuelve los dos casos de T-209 con una pieza chica en cada lado; la prueba con la clave evita mandarle la clave a otra máquina de la red y elegir la Iridium de otra persona en la misma Wi-Fi.

**Consecuencias:** La PC escucha UDP en el puerto 47322 mientras el servidor del celular está abierto (Windows: el mismo Permitir de la red cubre UDP). Un router con aislamiento de clientes o que filtre la difusión impide encontrarla: queda escribir la dirección. El cifrado (T-208) y Tailscale (T-207) no cambian esto; con Tailscale fuera de casa no hay difusión y se usa el nombre de la red.

## D-308 — La app del celular habla con la PC por HTTPS con un certificado propio de la PC, fijado por su huella

- **Fecha:** 2026-12-07
- **Ámbito:** Android
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-208: desde D-297 la app le habla a la PC por HTTP sin cifrar en la Wi-Fi de la casa; la clave del celular y lo que se contesta viajaban a la vista de cualquiera en la misma red.

**Opciones consideradas:**
1. A) Certificado propio fijado por huella, con transición automática (elegida): cifra sin depender de nadie y deja que la app vieja se ponga al día sola
2. B) Solo HTTPS desde ya: más simple, pero una app 0.3–0.5 instalada no podría ni actualizarse (Q-437/Q-440 quedarían rotas)
3. C) Esperar a Tailscale (T-207): cifra de punta a punta, pero pide instalar Tailscale en la PC y el celular, y la Wi-Fi de la casa seguiría sin cifrar

**Decisión:** Como LocalSend: la PC crea una vez su certificado (ECDSA P-256, 20 años, `celular-certificado.json` en sus datos, armado a mano en DER sin dependencias nuevas) y el servidor del celular atiende HTTPS en el mismo puerto 47322. La app fija la huella (SHA-256 del certificado): viene en el QR (`cert=`); si se empareja escribiendo el código o la app viene de antes de 0.6, toma la que presenta la PC la primera vez y desde ahí queda fija. En Android, `ClienteWeb.java` acepta en el WebView solo el certificado con esa huella y `ActualizarPlugin` baja el APK con la huella fijada. Transición: el mismo puerto sigue atendiendo HTTP sin cifrar solo hasta que el celular emparejado habla cifrado una vez (queda `cifrado: true` en `celular.json`); desde ahí, sin cifrar contesta 426 sin mirar la clave y sin sumar al freno. Ajustes › Celular dice si la conexión va cifrada. App 0.6.0.

**Motivo:** Cifra lo que viaja por la Wi-Fi sin pedirle nada al usuario ni a terceros (todo local), y mantiene vivas las pruebas pendientes con la app vieja.

**Consecuencias:** Emparejar escribiendo el código confía en la primera vez (con el QR, no): alguien que se haga pasar por la PC justo en esos cinco minutos podría colarse; recomendado emparejar con el QR. Si se borra `celular-certificado.json`, la PC crea otro y el celular la ve como «no responde» hasta emparejar de nuevo. La app 0.6 no habla con una Iridium de antes de esta versión: hay que actualizar Iridium antes de instalarla. Que el WebView de Android avise el certificado desconocido también en los pedidos de la página (no solo en la página entera) se confirma en el celular (Q de prueba); si no, el plan B es hacer los pedidos por un complemento nativo.

## D-309 — Novedades de cada proyecto sale del cartel «Mientras no estabas», no de los commits

- **Fecha:** 2026-12-07
- **Ámbito:** Novedades
- **Hito o paso:** NV-I3
- **Estado:** vigente

**Contexto:** Q-428 / T-214: el usuario pidió que Novedades no sea un registro de commits (eso está en Git) sino lo mismo que el cartel «Mientras no estabas», persistente y más ancho. Cambia lo que decía D-253 sobre las novedades de un proyecto.

**Decisión:** Novedades de un proyecto muestra lo del arranque (`arranques.json`): los pasos del avance solo y los arranques que abrieron una conversación en ese proyecto, con lo que dejaron, y las veces que su app se armó sola, de los últimos 7 días (lo que se guarda). Sin ver queda lo que el cartel todavía muestra y no se miró en la sección (tocar Listo en el cartel también cuenta como visto). Lo visto se guarda por PC en `novedades-proyectos.json` (v2, un momento por proyecto). La sección está en todos los proyectos, con o sin git. Se borró lo de NV-I2 que leía el `git log`, el reflog y anotaba los commits del avance solo.

**Motivo:** Lo pidió el usuario; reusar los datos del cartel evita una segunda fuente y mantiene las dos vistas iguales.

**Consecuencias:** Lo de más de 7 días no se ve (si hace falta más, habría que guardar más tiempo en `arranques.json`, que también usa el detalle del uso). Lo de la otra PC ya no aparece en Novedades. `copias.json` › `hechos` queda sin lector en Novedades.

## D-310 — Cómo sale de lo medido lo que pide libre cada tamaño: con 3 pasos, de 10 a 90 %, sin bajar de un tamaño menor, y Codex con los números fijos

- **Fecha:** 2026-12-07
- **Ámbito:** Frentes
- **Hito o paso:** 10; frente Frentes, T-212
- **Estado:** reemplazada en parte por D-319 (› 4, Codex)

**Contexto:** T-212 aplica D-299 (el doble del máximo medido, nunca menos de 10 %; sin medidas, los números de hoy). Faltaban los detalles que la decisión no decía.

**Decisión:** (1) Un tamaño cuenta como medido con 3 pasos limpios o más de los últimos 7 días (los mismos de D-294 y el aviso de Ajustes); con menos, pide 10, 40 o 70 % como antes. (2) Lo medido se redondea hacia arriba y queda entre 10 y 90 % (con más de 90 un paso no empezaría nunca). (3) Un tamaño medido nunca pide menos que uno más chico también medido. (4) Los proyectos que van con Codex siguen con los números fijos: lo medido es del período de Claude. (5) Lo que reservan los pasos en marcha usa los mismos números. (6) Ajustes › Capacidades › Avance solo muestra lo que pide cada tamaño y si es «sin medidas».

**Motivo:** Que un paso suelto no mueva la regla, que ningún tamaño quede imposible y que Codex no herede una escala que no es la suya.

**Consecuencias:** Con la semana real (medianos de hasta unos 4 %), un mediano pide 10 % libre en vez de 40. Como los pasos viejos salen de los 7 días, sin avance un tiempo vuelve a los números fijos. Con el cambio de plan (T-213) lo medido cambia de escala. `core/tamanos.ts` › `reservasDe`; `core/avance.ts` › `RESERVA_SIN_MEDIDAS`; pruebas en `t122-tamanos.test.ts`, `fs2-avance.test.ts` y `fs1-avance.spec.ts`.

## D-311 — Lo medido de cada tamaño se guarda por plan de Claude: el plan lo dice Claude Code y se recuerdan los últimos 10 pasos de cada tamaño, sin vencer

- **Fecha:** 2026-12-07
- **Ámbito:** Frentes
- **Hito o paso:** 10; frente Frentes, T-213
- **Estado:** vigente; su punto (1), el plan de Claude Code, reemplazado por D-366

**Contexto:** T-213 (de Q-432): el usuario pasa del plan de 20 USD al de 100 USD y puede volver; lo medido de cada tamaño (D-294) y lo que pide libre (D-299, D-310) cambia de escala con el plan. Hasta ahora salía de los últimos 7 días de `arranques.json`, sin saber el plan.

**Opciones consideradas:**
1. Plan de Claude Code (elegida): exacto y al instante; no distingue Max 5x de 20x
2. Deducirlo de cuánto rinde el período: distinguiría los dos Max, pero tarda y se equivoca con pocos pasos

**Decisión:** (1) El plan sale de lo que dice Claude Code de la cuenta («pro», «max»), sin preguntarle al usuario; mientras no lo dice, el del último paso anotado. Max de 100 y de 200 USD se llaman igual y cuentan como uno. (2) Cada paso del avance con Claude anota su plan. (3) Al terminar, lo que gastó un paso limpio queda recordado en `arranques.json` › `medidas`, que no se recorta a 7 días: los 10 más nuevos de cada plan y tamaño. (4) Lo medido y lo que pide libre usan solo lo del plan de hoy (los pasos de los 7 días y lo recordado, los 10 más nuevos de cada tamaño); reemplaza los «últimos 7 días» de D-310 › 1. (5) Los pasos de antes, sin plan, no cuentan para un plan conocido: con Max, se vuelve a medir desde cero (pide 10, 40 y 70 % hasta tener 3 pasos). (6) Ajustes › Capacidades › Avance solo dice «con tu plan Max (los últimos 10 de cada tamaño; lo de otro plan queda guardado)».

**Motivo:** Recordar el plan anterior obliga a guardar más allá de los 7 días; el plan que dice Claude Code es exacto para 20 contra 100 USD, mientras que deducirlo de cuánto rinde el período necesitaría semanas de medidas y se confunde con pasos raros.

**Consecuencias:** Hasta 3 pasos medidos con Max, lo que pide libre vuelve a 10, 40 y 70 %. Si alguna vez se usa Max de 200 USD, se mezcla con el de 100. `core/tamanos.ts` › `planDeClaude`, `recordarMedidas`, `planParaMedir`; `infra/arranques.ts` › `plan` y `medidas`; pruebas en `t122-tamanos.test.ts`, `fs2-avance.test.ts` y `fs1-avance.spec.ts`.

## D-312 — La Tienda va como su UX, con la marca de internet en el instalador

- **Fecha:** 2026-12-07
- **Ámbito:** Tienda
- **Hito o paso:** Tienda, 4. UX
- **Estado:** vigente

**Contexto:** Q-451: aprobar la UX de la Tienda (`modulos/tienda/ux.md` y sus maquetas) y elegir si Iridium le pone la marca de internet al instalador que baja.

**Opciones consideradas:**
1. A) Con la marca: Windows revisa el instalador; un clic más la primera vez (elegida)
2. B) Sin la marca: un clic menos, pero Windows no revisa lo que baja Iridium
3. C) Cambiar algo de la UX

**Decisión:** La UX queda aprobada como está. Iridium le pone la marca de internet al instalador antes de correrlo: Windows lo revisa como si se bajara con el navegador y la primera vez muestra «Windows protegió su PC» (Más información › Ejecutar de todas formas), avisado en la ficha antes de Instalar.

**Motivo:** Iridium no se salta la protección de Windows con apps sin firma.

**Consecuencias:** Instalar escribe la marca (Zone.Identifier con la dirección de origen) en el instalador bajado; la ficha lleva el aviso de qué va a mostrar Windows. Si algún día las apps se firman, el cartel deja de salir sin tocar esto. Destraba la construcción de la sección Tienda (T-182).

## D-313 — Al abrir, nada espera a Claude Code ni a la lista de proyectos

- **Fecha:** 2026-12-07
- **Ámbito:** Núcleo, el arranque (T-187)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario pidió una pasada sobre el tiempo de arranque: Iridium tardaba varios segundos en mostrar los proyectos, las ideas y cualquier cosa, y sospechaba de las pestañas de proyectos. Medido con `tools/medir-arranque.ts` (nuevo) sobre una copia liviana de los proyectos reales: (a) las pestañas no cargan nada: solo se arma el proyecto abierto; (b) al arrancar, Iridium le pregunta a Claude Code si hay sesión (`claude auth status`) y lanzar `claude.exe` (400 MB, nuevo con cada versión de Iridium) trababa al proceso principal hasta que Windows terminaba de revisarlo: 6,7 s la primera vez, antes de crear la ventana (la ventana a los 8,7 s en vez de 1,2 s); Codex, 0,8 s más; (c) volver al proyecto que estaba abierto esperaba la lista de verdad de todos los proyectos (2 s con el disco en caliente, 8,8 s en frío, más en la PC real), aunque la recordada (D-296) ya estaba a los 0,4 s.

**Opciones consideradas:**
1. Lanzar Claude Code y Codex por primera vez desde un hilo aparte y volver al proyecto con la lista recordada (elegida): saca las dos esperas grandes sin cambiar qué se lee
2. Solo crear la ventana antes de verificar Claude Code: la ventana aparece, pero queda congelada los mismos segundos, sin contestar nada
3. Guardar las tarjetas entre arranques y no releerlas: más rápido todavía, pero muestra datos viejos sin avisar y la lista ya no frena lo que se ve primero

**Decisión:** (1) El primer lanzamiento de `claude.exe` y de Codex sale de un hilo aparte (`infra/lanzar-aparte.ts`): el que espera a Windows es el hilo, y los lanzamientos siguientes del mismo ejecutable, ya desde el proceso principal, son rápidos. La verificación de Claude Code espera a ese primer lanzamiento antes de abrir su sesión. (2) Al abrir, la ventana vuelve al proyecto que estaba abierto apenas tiene la lista recordada y las preferencias, si el proyecto está en ella; la lista de verdad llega después y, si el proyecto ya no existe, vuelve al inicio. (3) Un pedido que nombra Ideas, Skills o Tema antes de la primera lectura espera a que Iridium conozca esas carpetas (como mucho 10 s) en vez de fallar. (4) Frentes se lee de antemano 1,2 s después de entrar al proyecto, para no competir con la sección de entrada y la conversación. (5) El registro del día anota cada arranque: «Arranque: la ventana, a los N s», «Arranque: la lista de proyectos, a los N s (leerla tardó N s)» y cuánto tardó la verificación de Claude Code.

**Motivo:** Son las dos esperas que se veían: la ventana que no aparecía y el proyecto que no se abría hasta leer los 23. Con la copia: el proyecto abierto con su sección a la vista pasa de 3,5 s (10,7 s con el disco frío) a 1,8 s, y con el Claude Code real recién instalado la ventana ya no espera los 6,7 s.

**Consecuencias:** Volver antes al proyecto destapó dos lecturas a la vez de `borradores.json` y `escritos.json` donde la segunda veía la lista vacía (la pregunta salía sin lo marcado): ahora las dos esperan la misma lectura (`tests/t187-lecturas-a-la-vez.test.ts`). Lo que sigue lento y no se tocó: leer la lista entera (2 s en caliente; es un solo hilo que compite con lo que pide el proyecto abierto) y `git` del proyecto abierto (0,6 a 1,7 s por lectura, varias al entrar). Si un arranque vuelve a salir lento, mirar primero las líneas «Arranque:» del registro y correr `tools/medir-arranque.ts`. Pruebas: `t187-lanzar-aparte.test.ts`, `t196-nombre-real.spec.ts`.

## D-314 — El arranque se mide sobre la app instalada con los datos reales, y los pedidos juntos de los documentos comparten una lectura

- **Fecha:** 2026-12-07
- **Ámbito:** Núcleo, el arranque (T-187)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Después de D-313 el usuario contó que Iridium seguía tardando bastante en arrancar y en mostrar la Bandeja, los nombres de los proyectos y lo demás, y pidió medir la app instalada con los datos reales. El registro de la app de uso diario lo confirmaba: la ventana a 1 s, pero la lista de proyectos a los 33 s en cada arranque, cuando la misma lectura suelta tarda 1,2 s. La medición de D-313 usaba una copia liviana de los proyectos y datos casi vacíos: no lo veía. Medido con `tools/medir-instalada.ts` (nuevo) sobre el Iridium instalado, con una copia de la carpeta de datos y la carpeta de proyectos de verdad: el proceso principal casi no trabajaba (7 s ocupado de 50), esperaba al disco. «Mientras no estabas» (`arranque:leer`) pide las preguntas del proyecto una vez por cada renglón de la semana (60 juntas para Iridium) y cada pedido recorría y leía todos sus documentos (unos 840): unas 100 mil lecturas en dos tandas, y todo lo demás (la lista recordada, la lista de verdad, la conversación, la Bandeja, git, la verificación de Claude Code) hacía fila detrás, 7 a 8 s cada tanda. Lo mismo pasaba durante el día cada vez que cambiaba lo del avance solo.

**Opciones consideradas:**
1. Que los pedidos juntos de los documentos de un proyecto, y de sus preguntas, compartan una sola lectura (elegida): saca la fila sin cambiar qué se lee ni cuándo; un pedido que llega después de un cambio igual lo ve, porque comparte la lectura siguiente, no la que ya corría
2. Que el arranque pida las preguntas una vez por proyecto en vez de una por renglón: arregla este caso, pero cualquier otro lugar que pida lo mismo varias veces a la vez volvería a armar la fila
3. Guardar los documentos leídos entre arranques: más rápido todavía, pero mucho más para mantener y puede mostrar algo viejo

**Decisión:** (1) `DocumentosProyecto.cargar()` y `Pendientes.proyecto()` corren una lectura a la vez por proyecto: los pedidos que llegan mientras corre una comparten la siguiente (`sinApilar`). (2) El arranque se mide donde se usa: `tools/medir-instalada.ts` abre el Iridium instalado, escondido, con una copia de la carpeta de datos y los proyectos reales, sin tocarlos (avance solo, arranque, actualización de las apps y sincronización sola apagados en la copia; sin las copias de En paralelo, sin publicar y sin buscar versiones) y lo cierra a la fuerza al terminar; con `--sin-instalar`, la de `pnpm build`, para probar un cambio antes de que llegue a la instalada. Es la excepción a «nunca con la app de uso diario»: corre un minuto, con datos aparte, y nunca desde `release/`. (3) El perfil (`IRIDIUM_PERFIL`) anota también lo que el proceso principal espera sin gastar procesador, en `.esperas.json`: cada programa que lanza con lo que duró, cada operación del disco de 100 ms o más, cuántas empiezan por segundo y cuánto tarda el disco en contestar una consulta mínima (la fila).

**Motivo:** Con los datos reales y el mismo proyecto abierto, antes y después del cambio (la de `pnpm build`, la PC tranquila): el cuadro para escribir, de 9,6 s a 1,7 s; las preguntas de la Bandeja, de 19,1 s a 2,9 s; la conversación con sus mensajes, de 20,1 s a 3,4 s; la lista de proyectos de verdad, de 21,6 s a 5,2 s; Claude Code listo, de 10,1 s a 2,3 s. La fila del disco pasó de 6,3 s a 0,25 s como mucho.

**Consecuencias:** Un pedido puede esperar a que termine la lectura en curso antes de empezar la suya (como mucho, una lectura de más). Lo que sigue pesando al abrir: la lista entera (4 s, con unas 24 mil lecturas del control y los documentos de los 23 proyectos) y git del proyecto abierto (1,3 a 3 s por lectura, varias al entrar). Si un arranque vuelve a salir lento: `tools/medir-instalada.ts` y mirar primero «La fila del disco» y «Operaciones del disco que empezaron en cada segundo». Pruebas: `tests/t187-lecturas-a-la-vez.test.ts` (sesenta pedidos juntos leen cada documento una vez).

## D-315 — La firma de la app del celular no se respalda

- **Fecha:** 2026-12-07
- **Ámbito:** Android
- **Hito o paso:** AN-I4
- **Estado:** vigente

**Contexto:** Q-458: dónde guardar la firma del APK (`movil/.herramientas/firma/`), el sello con que la PC firma cada versión de la app del celular.

**Opciones consideradas:**
1. A) Copia sola en una carpeta respaldada elegida en Ajustes › Celular: a salvo sin acordarse, pero un ajuste y una copia más que cuidar
2. B) Copia a mano una vez: simple, depende de acordarse
3. C) No guardarla (elegida): nada que hacer; perderla cuesta desinstalar y emparejar de nuevo

**Decisión:** No guardarla en otro lado. Si se pierde, Iridium hace una nueva y el usuario desinstala la app del celular y vuelve a emparejar (un par de minutos, sin perder nada: los proyectos viven en la PC).

**Motivo:** Elección del usuario: perderla cuesta poco mientras la app no esté registrada en Google.

**Consecuencias:** T-211 queda descartado. Si algún día se registra la app en Google (T-9), la firma pasa a atar la app y conviene revisar esta decisión.

## D-316 — Actualizar arma en segundo plano y el botón aparece solo cuando falta reiniciar

- **Fecha:** 2026-12-07
- **Ámbito:** Orden
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Comentario R-183: el botón Actualizar juntaba armar la versión (minutos) con ponerla (reiniciar). El usuario pidió que armar vaya en segundo plano diciendo qué pasa, y que el botón aparezca solo cuando haga falta reiniciar, como VS Code.

**Opciones consideradas:**
1. A) Como VS Code: armar solo y en segundo plano con «Preparando la versión nueva · N min» en la barra; Actualizar aparece con la versión lista y solo reinicia (elegida: la pidió el usuario)
2. B) Dejar el botón siempre, que arme y reinicie (lo de antes: mezclaba dos esperas muy distintas)

**Decisión:** Con Actualizar solo prendido (siempre en la app de uso diario): con commits sin armar no hay botón; mientras arma, la barra dice «Preparando la versión nueva» y cuánto lleva, sin botón; con la versión lista aparece Actualizar, que solo reinicia (o entra sola, como en D-122). Si había una versión lista y llegó algo más nuevo, el botón pone la lista. Si el armado falla, sigue «No se pudo actualizar» con Reintentar (que vuelve a armar en segundo plano) y Ver la consola. Con Actualizar solo apagado (las pruebas), el botón también arma, como antes.

**Motivo:** Tocar Actualizar debería ser una acción corta y segura (reiniciar), no una espera de minutos con la app «Actualizando…».

**Consecuencias:** Ya no se puede pedir que arme ya: arma cuando la IA de Iridium queda libre un rato y sin cambios a medias (D-122). Lo que `pnpm volver` dejó afuera no muestra botón. Código: `src/renderer/marco/Marco.tsx` › Actualizar; prueba `tests/e2e/co6-sin-armar.spec.ts` (modo solo).

## D-317 — Codex no depende de Claude Code: sin Claude, Iridium trabaja con Codex

- **Fecha:** 2026-12-07
- **Ámbito:** OpenAI
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En una PC sin sesión de Claude Code no se podía iniciar sesión en Codex ni usarlo: su cuenta y sus modelos iban dentro del estado «listo» de Claude (T-228, pedido del usuario el 2026-12-07).

**Decisión:** La cuenta de Codex, si le falta la sesión y sus modelos van con cualquier estado de Claude Code. Con Claude sin sesión o sin arrancar y Codex con cuenta, una conversación nueva va con el primer modelo de Codex y su esfuerzo de siempre (lo que muestra el selector), sin pedir la sesión de Claude. Ajustes › IA dice que Codex ya viene con Iridium y no se instala aparte.

**Motivo:** Iridium trae su propio Codex: quien solo tiene ChatGPT tiene que poder usarlo sin instalar ni iniciar sesión en Claude.

**Consecuencias:** La señal «Claude sin sesión» de la barra de abajo sigue apareciendo aunque se trabaje con Codex. Los comandos con «/», los estilos, el uso de 5 horas y los conectores de Claude siguen dependiendo de Claude. Una conversación de Claude ya empezada sigue pidiendo su sesión. Si un día Iridium deja de traer Codex, hay que volver a decir cómo instalarlo.

## D-318 — Lo pendiente del usuario lo procesa solo la carpeta: las copias trabajan su frente

- **Fecha:** 2026-12-08
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-465: la copia de Paridad (T-166, del avance) recibió en «Lo que te espera» los comentarios R-187 a R-190 abiertos y los resolvió a la vez que el chat de la carpeta; el mismo arreglo hecho dos veces con código distinto dejó la copia en «no se pudo juntar».

**Opciones consideradas:**
1. A) Las copias no los reciben y el control marca uno tocado desde una copia: simple, sin choques; lo pendiente espera a que trabaje la carpeta.
2. B) Reservas por comentario o respuesta: reparte el trabajo, pero suma piezas y uno tomado por una copia trabada queda frenado.
3. C) Gana la carpeta al juntar: ordena el resultado pero no evita el trabajo doble ni los choques en el código.

**Decisión:** Los comentarios de la Revisión y las respuestas del usuario tienen un solo dueño, la conversación de la carpeta del proyecto. Una copia en paralelo no los recibe en «Lo que te espera», su instrucción dice que no son suyos, el framework lo dice en «En una copia en paralelo», y el control marca un R-n, una respuesta o el `estado.md` general cambiados desde la copia (lo que cambió desde que salió de la base, sin lo que trajo del proyecto). En la copia, el control tampoco pide cerrar un comentario anotado con su T-n hecho.

**Motivo:** Lo más simple que hace imposible el trabajo doble: siempre hay un solo dueño de lo pendiente, y la carpeta es donde está el usuario.

**Consecuencias:** Con el usuario fuera y solo copias trabajando, los comentarios esperan a un paso en la carpeta (el avance solo ya los toma ahí). Si se quisieran repartir entre copias, habría que pasar a reservas (opción B). Archivos: `src/main/app/lo-que-espera.ts`, `src/main/app/paralelo.ts`, `src/main/core/control/copia.ts`, `src/main/infra/copias.ts` › cambiadosEnLaCopia.

## D-319 — Lo medido del avance solo con Codex se guarda aparte, por plan de Codex, y decide lo que pide libre con Codex

- **Fecha:** 2026-12-08
- **Ámbito:** Frentes
- **Hito o paso:** 10; frente Frentes, T-227
- **Estado:** vigente

**Contexto:** T-227 (de Q-450, «añadir compatibilidad con codex»): lo medido de cada tamaño y lo que pide libre (D-299, D-310, D-311) era solo de Claude; con Codex, el avance pedía siempre 10, 40 y 70 % libre de su ventana (D-310 › 4).

**Opciones consideradas:**
1. Medir Codex aparte, por su plan, con la misma regla (elegida): Codex deja de frenar medianos que entran; la regla es la misma para las dos IA
2. Seguir con los números fijos para Codex: simple, pero frena pasos que entran, como pasaba con Claude antes de D-299

**Decisión:** (1) Los pasos del avance con Codex se miden en su ventana principal (D-244), con las mismas reglas de D-294 y D-310; reemplaza D-310 › 4. (2) Cada paso con Codex anota el plan de su cuenta con prefijo («codex:plus», «codex:free»): lo recordado de Codex (`medidas`) nunca se mezcla con un plan de Claude; sin el plan de la cuenta, el del último paso de Codex. (3) Un paso de Codex a la vez que uno de Claude no lo pisa (gastan de períodos distintos); dos de la misma IA, sí. (4) Lo que pide libre un paso con Codex sale de lo medido con Codex; sin 3 pasos medidos, 10, 40 y 70 %. (5) Ajustes › Capacidades › Avance solo muestra lo de Codex en un texto propio («Con Codex, lo que gasta un paso solo, con tu plan Plus de Codex… del período de Codex»), solo con algún paso de Codex medido.

**Motivo:** Que Codex no herede la escala de Claude (D-310 › 4 lo evitaba) pero tampoco quede con los números fijos que frenan pasos que entran; y que cambiar de plan de Codex se recuerde como con Claude.

**Consecuencias:** Los pasos de Codex de antes, sin plan, no cuentan para un plan de Codex conocido: con Codex se mide desde cero (hasta 3 pasos, 10/40/70 %). Si la cuenta gratis de Codex tiene una ventana larga (de días), un paso gasta poco de ella y pide poco libre: se mide en su propia escala. `core/tamanos.ts` › `planDeCodex`, `iaDelPlan`, `planParaMedir` y `gastoDeLosTamanos` con `ia`; `app/avance.ts` › `planCodex` y `reservasCodex`; `EstadoArranque.tamanosCodex`; pruebas en `t122-tamanos.test.ts`, `oa2-codex-solo.test.ts` y `fs1-avance.spec.ts`.

## D-320 — F8 en las apps Tauri: un archivo de Rust que la app suma con dos líneas mete el modo comentar y le pasa los comentarios a Iridium, que saca la captura

- **Fecha:** 2026-12-08
- **Ámbito:** Revisión
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente (amplía D-047, D-051 y D-073)

**Contexto:** el usuario pidió F8 en las apps Tauri, «probablemente como un archivo de JS crudo que se pueda añadir tal cual al frontend y una adaptación del backend». En Windows, Tauri muestra la app con WebView2: no carga extensiones de Chrome ni Edge, no tiene la línea de Electron, y una página no puede hablarle al receptor de Iridium, que solo acepta el origen de la extensión (diseño técnico › Seguridad).

**Opciones consideradas:**
1. Un archivo de Rust que la app copia y suma con dos líneas (elegida): mete el selector en cada página con un script de arranque, atiende sus pedidos con un protocolo propio y se los pasa al receptor con el origen de la extensión, como el proceso principal de Electron (D-073); la captura la saca Iridium de la pantalla
2. El JS en el frontend que habla directo con el receptor: obliga a aceptar el origen de la página (`http://localhost:1420`, `http://tauri.localhost`), que cualquier servidor de la PC puede tener, y no hay cómo capturar
3. El JS en el frontend y comandos de Tauri en el backend: los comandos de un plugin piden permisos en `capabilities` y en `build.rs`; más líneas que tocar en cada app

**Decisión:** (1) `extension/tauri/iridium_revision.rs` (va con la extensión a `%APPDATA%\Centro de Desarrollo\extension\tauri\`): la app lo copia a `src-tauri/src/` y suma `mod iridium_revision;` y `.plugin(iridium_revision::init())`. Sin dependencias, sin permisos, sin tocar el frontend. (2) Al abrir la app lee `tauri/revision.js` de esa carpeta (la página, el puente y el selector en uno, `extension/src/tauri.ts`) y lo mete en la ventana principal: el modo comentar se pone al día con Iridium sin recompilar la app. (3) El protocolo `iridium-revision` contesta solo a la página de la app (su origen) y pasa `/estado`, `/comentarios` y `/direcciones` al receptor con el origen de la extensión. (4) Captura: la página da el rectángulo, el archivo de Rust le suma la posición de la ventana y la escala de la pantalla y lo pide a Iridium con `POST /captura`; Iridium lo saca de la pantalla (`desktopCapturer`) y lo recorta. (5) El proyecto: en desarrollo, la carpeta `src-tauri` (de cuando se compiló); armada, la del programa, y Iridium pregunta una vez, como con una app Electron instalada. (6) La cola de lo que no llegó vive en el almacenamiento de la página; los borradores, mientras la ventana está abierta. (7) El selector pone sus estilos con una hoja construida y el CSSOM, para que una política de contenido estricta no lo deje sin estilos (también en la extensión, sin cambio a la vista). (8) La guía del framework (`07-construccion.md` › Revisión de Iridium) lo pide en las apps Tauri.

**Motivo:** Es lo más cerca de «un archivo que se suma tal cual»: el JS no hace falta agregarlo al frontend, y sin el lado de Rust no hay forma segura de llegar a Iridium. El receptor no abre la puerta a ningún origen nuevo. Iridium ya sabe capturar la pantalla, y la app no suma bibliotecas.

**Consecuencias:** Si la app tiene `app.security.csp`, necesita `http://iridium-revision.localhost` en `connect-src`. Con varias ventanas en una misma pantalla, la captura es lo que se ve en ese rectángulo (si otra ventana tapa la app, sale tapada). `POST /captura` es nuevo en el receptor (`compartido/revision.ts` › `PedidoCaptura`; `core/revision/pantalla.ts`; `infra/revision/pantalla.ts`). Pruebas: `tests/d320-tauri.test.ts` y `tests/e2e/d320-tauri.spec.ts`, con la app de prueba `tests/tauri-prueba` (corre solo con `IRIDIUM_TAURI_EXE`, porque compilarla tarda).

## D-321 — Abrir el frente Mascotas

- **Fecha:** 2026-12-08
- **Ámbito:** Mascotas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En R-193 el usuario propuso replicar las mascotas de Codex (se mueven según lo que hace el agente; la personalizada gasta uso solo al crearla) y pidió abrirlo como frente.

**Decisión:** Se abre el frente Mascotas (sección) con T-239; empieza por la propuesta, que puede ir sola.

**Motivo:** Lo pidió el usuario; hace la app más amigable con un costo de uso único.

**Consecuencias:** La propuesta elige cómo se crea la mascota, dónde se ve y cómo se apaga; toca el turno de la IA en la conversación.

## D-322 — Una app abierta por una prueba se cierra sola si quien la abrió ya no está, y cada tanda de pruebas empieza cerrando las que quedaron
- **Fecha:** 2026-12-09
- **Ámbito:** general
- **Hito o paso:** 10, a pedido del usuario
- **Estado:** vigente

**Contexto:** El 2026-12-09 otro proyecto avisó de cinco pruebas de Iridium colgadas desde la mañana anterior usando el procesador. Eran cinco corridas de `tests/e2e/ab1-ejecutar.spec.ts` (11:01 a 11:17 del 8, mientras se hacía R-190) cortadas a la mitad: al morir la tanda de pruebas a la fuerza (una terminal que venció su tiempo), su cierre nunca corre y el Iridium de prueba queda abierto, escondido (D-072) y sin nadie que lo cierre; cada uno llevaba unas 12 horas de procesador. Había además 650 carpetas temporales de pruebas desde octubre.

**Opciones consideradas:**
- Que cada prueba y cada herramienta cierre mejor su app: son 117 lugares que abren la app y no sirve cuando el que muere es justamente el que tenía que cerrarla.
- Que la app de prueba se cierre sola al desaparecer quien la abrió, sin que nadie tenga que acordarse de pedirlo (elegida).
- Solo una limpieza al empezar la próxima tanda: las colgadas quedan gastando hasta entonces (queda como red).

**Decisión:** La app, cuando la lanza Playwright (las pruebas y las herramientas de `tools/`; se reconoce por el puerto de depuración con que la abre), mira cada 2 s si sigue vivo quien la lanzó y el proceso de `IRIDIUM_PADRE` (lo pone `playwright.config.ts` con el de la tanda); si falta alguno, lo anota en el registro y se cierra, a la fuerza y con todo lo que cuelga de ella si el cierre normal se traba (`core/padre.ts`). Como red, cada tanda de `pnpm e2e` empieza cerrando los Iridium de prueba de este repo que quedaron sin quien los abrió y borrando las carpetas temporales de pruebas de más de un día (`tests/e2e/limpiar-huerfanas.ts`). La app de uso diario no vigila a nadie.

**Motivo:** Va en la app y no en quien la abre: vale para las pruebas y herramientas que existen y para las que vengan, y funciona justo cuando el que la abrió ya no puede hacer nada.

**Consecuencias:** Una prueba que necesite que la app sobreviva a quien la abrió pone `IRIDIUM_PADRE=no`. Si se cambia cómo se abre la app en las pruebas (sin Playwright), hay que pasarle `IRIDIUM_PADRE`. Por qué gastaban procesador una vez huérfanas no se llegó a medir (se cerraron antes); corrían una versión a medio hacer de R-190.

## D-323 — Abrir el frente Preguntas

- **Fecha:** 2026-12-09
- **Ámbito:** Preguntas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En R-188 el usuario mostró una Q-n de decisión que no se entendía sin abrir otra cosa (el título no decía qué se elegía, la D-n citada ocupaba la tarjeta, las opciones no decían qué cambia) y pidió abrirlo como frente (T-235).

**Decisión:** Se abre el frente Preguntas (sección): la tarjeta de una pregunta en la Bandeja y en el celular, y cómo la escribe la IA. Empieza por la propuesta (`modulos/preguntas/propuesta.md`, maqueta `diseno/pantallas/pregunta-clara.html`); T-161 (aprobar mostrando lo que se aprueba) pasa a este frente, y T-222 (lo citado a la vista) se junta con él.

**Motivo:** Lo pidió el usuario; la Bandeja es lo que más usa y cada decisión que no se entiende la contesta a ciegas o tiene que salir a leer.

**Consecuencias:** Construirlo cambia el formato de la Q-n en el framework, el lector, el control, anotar_pregunta, la Bandeja y el celular en un mismo cambio (D-086). Cómo lo escribe la IA lo elige el usuario en la Q-n de la propuesta.

## D-324 — La app instalada se arma en una copia aparte del último commit, sin esperar a la IA ni a los cambios a medias

- **Fecha:** 2026-12-09
- **Ámbito:** Abrir
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-238: el armado solo esperaba a que no hubiera cambios a medias, a que la IA no trabajara y a que la app estuviera cerrada (D-156 › 5). Con el avance solo y otra IA en paralelo casi nunca se daba, y la versión nueva llegaba recién al tocar Ejecutar.

**Opciones consideradas:**
1. A) Armar el último commit en una copia aparte (un clon que comparte los objetos de git, con node_modules enlazado) para las apps que se usan instaladas (`armar · abierta`); si ahí falla, ese commit se intenta en el proyecto como antes (elegida)
2. B) Armar en la carpeta del proyecto aunque haya cambios a medias o la IA trabaje: arma código a medio escribir
3. C) Seguir esperando y solo anotar en el registro qué espera lo frena: no resuelve que la versión llegue tarde

**Decisión:** A. La copia vive en la carpeta del armado de Iridium (`armados/<proyecto>/copia`), no toca el repo del proyecto (ni su rama ni sus worktrees) y guarda lo armado para el próximo. Lo pedido a mano (Ejecutar, Actualizar ahora) sigue armando en el proyecto. La app que se arma en su propia carpeta (`armar` sin `abierta`) espera como antes. El registro de Iridium dice, cuando cambia, qué espera frena un armado.

**Motivo:** El instalador de la receta deja la app fuera del repo, así que da igual dónde se arme; la copia ve solo lo commiteado, que es lo que corresponde armar.

**Consecuencias:** Cada app instalada ocupa en disco una copia de sus archivos (sin la historia de git) y lo que arma. Si un commit cambia dependencias, la copia usa el node_modules del proyecto como estaba, igual que antes. Un archivo ignorado que el armado necesite (un .env) hace fallar la copia y ese commit va al proyecto. Código: `src/main/app/abrir.ts` (VigiaArmados), `src/main/infra/armados.ts` › prepararCopia; prueba `tests/t238-armar-en-copia.test.ts`.

## D-325 — Una decisión dice arriba qué se decide y cada opción, lo que cambia

- **Fecha:** 2026-12-09
- **Ámbito:** Preguntas
- **Hito o paso:** Preguntas (paso 1, Propuesta)
- **Estado:** vigente

**Contexto:** Q-471, por R-188: una Q-n de decisión no se entendía sola (el título no decía qué se elegía, la D-n citada tapaba la tarjeta y las opciones no decían qué cambia). Las tres formas, en `modulos/preguntas/propuesta.md` › Cómo lo escribe la IA.

**Opciones consideradas:**
1. A) Una línea «Qué se decide» (Decide:) arriba y cada opción con lo que cambia debajo, cuidado por el control: dos o tres líneas más por decisión; las viejas siguen como están
2. B) Solo reglas, sin formato nuevo: nada que aprender, pero depende de que la IA se acuerde y el control no ayuda
3. C) Un resumen libre arriba: se lee natural, pero crece y las opciones siguen sin decir qué cambia

**Decisión:** A: cada Q-n de decisión lleva una línea «Qué se decide» arriba y, en cada opción, lo que cambia con ella; el formato va en el framework, el lector, el control, `anotar_pregunta`, la Bandeja y el celular en un mismo cambio (D-086). Las preguntas viejas siguen válidas sin esas líneas.

**Motivo:** Es lo único que el control puede vigilar y deja escrito lo que faltaba para decidir sin abrir nada.

**Consecuencias:** Habilita construir T-235 (grande, va sola). Cambia cómo escribe la IA las decisiones en todos los proyectos: lleva su novedad del framework. Si se cambia, se revisan el control de preguntas y `anotar_pregunta`.

## D-326 — La IA y el modelo preferidos en Ajustes › IA; lo elegido en el chat vale para esa conversación

- **Fecha:** 2026-12-09
- **Ámbito:** frente OpenAI
- **Hito o paso:** 10 (T-229)
- **Estado:** vigente

**Contexto:** R-184: el usuario eligió Fable en el chat de un proyecto para una tarea y el avance solo siguiente siguió con Fable, porque «Trabaja con: el modelo de Claude de cada proyecto» (D-252) usaba lo elegido en el chat, que quedaba como el modelo del proyecto. Pidió un proveedor preferido y un modelo preferido por proveedor en Ajustes (T-229, aprobado).

**Decisión:** En Ajustes › IA, «Con qué empieza»: Claude o Codex, y el modelo y el esfuerzo preferidos de cada uno. Cada conversación nueva arranca con el de la IA preferida (Nueva y un pedido citado en una nueva vuelven a él); lo que se elige en el selector del chat vale para esa conversación. En el avance solo, «Trabaja con» empieza en «el preferido (Ajustes › IA)» en lugar de «el modelo de Claude de cada proyecto»; un modelo elegido ahí sigue mandando, con el esfuerzo preferido de ese modelo. El avance nunca usa lo elegido en el chat. Elegir en el chat un modelo de la otra IA abre una conversación nueva con ese modelo (no vuelve al preferido). Con Codex preferido y Codex no disponible, se empieza con el preferido de Claude.

**Motivo:** Una elección a la vista que no cambia sola por una tarea puntual; el avance solo gasta con lo que el usuario eligió para trabajar sin él.

**Consecuencias:** Reemplaza en D-252 «el de Claude de cada proyecto» por «el preferido» y el esfuerzo «del proyecto» por el preferido. Al principio el preferido es Claude con el modelo de Claude Code, así que nada cambia hasta elegir. Lo que ya estaba elegido en el chat de un proyecto queda hasta la próxima Nueva. La versión grabada de la demo no se toca.

## D-327 — La IA abre un frente antes de operación y lo cuenta en una línea

- **Fecha:** 2026-12-09
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-460: con T-165 (D-278) los frentes se abren en cualquier hito; faltaba quién decide abrir uno antes de operación. Elegir era también aprobar `modulos/paralelo/definicion.md` › Parte 6.

**Opciones consideradas:**
1. A) La IA lo abre y lo cuenta en una línea (elegida)
2. B) La IA lo propone con una pregunta y espera el sí: más control, frena el avance solo
3. C) Como A, pero el primer frente de cada proyecto lo aprueba el usuario

**Decisión:** Opción A: la IA abre el frente cuando hace falta y se lo cuenta al usuario en una línea (en «En qué estamos ahora» y en su respuesta). La Parte 6 de la definición queda aprobada.

**Motivo:** El avance solo tiene qué tomar enseguida, y cerrar un frente que no convence es fácil.

**Consecuencias:** Construir T-165 (el framework, lo que lee Iridium, su control y el avance solo) ya no espera nada: va solo. El framework dice que la IA abre frentes antes de operación sin pedir permiso, con la línea que lo cuenta.

## D-328 — El avance solo usa lo medido desde 2 pasos y mide también los que corren a la vez

- **Fecha:** 2026-12-09
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-462: el enjambre no tomaba pasos medianos o grandes de Iridium porque sin 3 medidas por tamaño pide 40 % y 70 % libre, y los pasos que corren a la vez no se miden nunca (D-299, `core/tamanos.ts`).

**Opciones consideradas:**
1. A) Lo medido desde 2 pasos, medir los simultáneos y decir cuánto pide (elegida)
2. B) Bajar los números sin medidas a 10/20/35 % para el plan Pro
3. C) Dejarlo así y solo cambiar el texto

**Decisión:** Opción A: lo medido se usa desde 2 pasos (no 3); los pasos que corren a la vez también se miden, repartiendo lo gastado en el período entre ellos; y el enjambre dice cuánto pide y cuánto queda («Iridium: pide 40 % libre, quedan 13 %») en vez de «no entra en el uso que queda».

**Motivo:** Con los números de ese día habría entrado un mediano de Iridium junto a otros dos proyectos, y las medidas se siguen juntando con el enjambre.

**Consecuencias:** Cambia `core/tamanos.ts` (mínimo de medidas y el reparto entre simultáneos), donde se anota lo gastado por paso y el texto del enjambre. Es T-n del frente En paralelo; va solo. Construido en T-246 (2026-12-10): el reparto es según cuánto duró cada paso, y si uno del grupo no sirve para medir (estaba el usuario, no terminó) no cuenta ninguno.

## D-329 — El enjambre muestra qué tomaría antes de lanzarse y no espera la actualización de Iridium

- **Fecha:** 2026-12-09
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I11
- **Estado:** vigente (ajustada por D-468)

**Contexto:** El usuario (chat, 2026-12-09) vio que el enjambre no arrancaba en proyectos con frentes que llevan el robot del avance solo, sin saber por qué, y pidió un cartel que muestre qué califica antes de empezar. En el registro: el enjambre lanzado a las 22:00 quedó frenado en silencio porque Iridium tenía una versión nueva lista y esperaba para actualizarse (T-178), y la actualización no podía entrar porque el usuario tenía chats trabajando; a las 20:49 ya había pasado lo mismo media hora. Además, si una IA terminaba mientras el enjambre miraba, no se enteraba hasta un minuto después.

**Opciones consideradas:**
1. A) Vista previa en el cartel (qué tomaría y qué no, cosa por cosa, con su porqué) y el enjambre no espera la actualización (elegida)
2. B) Solo decir «Iridium espera para actualizarse» y seguir frenado: se entiende, pero el enjambre sigue sin arrancar mientras haya un chat trabajando y una versión lista
3. C) Solo la vista previa, sin tocar el freno: muestra candidatos que después no toma

**Decisión:** El cartel de Enjambre, antes de lanzar y mientras corre, muestra «Qué tomaría ahora»: por proyecto, cada cosa que toma (el paso, su frente, su tamaño y si va en una copia) y cada una que no, con su porqué (apagado, lo usás, ya trabaja una IA ahí, su frente no dice qué toca, choca, no puede abrir su copia y por qué, es del Núcleo y la carpeta está ocupada, ya se tomó en 12 horas, el tamaño, o cuánto uso pide y cuánto hay), lo que frena a todos y los proyectos que no se miran. La arma el mismo motor que después toma, sin tomar ni gastar nada. El enjambre ya no espera la actualización de Iridium (el avance solo de siempre, sí): se lanzó a mano para trabajar ya, como con «Cuándo» (D-284). Cerrar o Apagar al terminar sí lo frena, y ahora lo dice. Al terminar una conversación, si justo estaba mirando, mira otra vez.

**Motivo:** Sin la lista no se podía saber si el enjambre no tomaba por algo del proyecto o por algo de Iridium; y un freno que depende de que no trabaje ningún chat deja al enjambre quieto justo cuando el usuario está trabajando.

**Consecuencias:** Con un enjambre largo, la versión nueva de Iridium entra recién cuando termina (o con Actualizar a mano). La vista previa usa el uso ya conocido, no lo vuelve a leer: puede diferir un poco de lo que toma. Cambia `app/avance.ts` (`vista`, `esperaActualizar` aparte de `quieto`, `alTerminarUna`), el puente (`vistaEnjambre`), `Enjambre.tsx` y sus textos. Parte de T-246 (decir cuánto pide y cuánto queda) ya se ve en la vista previa; falta en el aviso del final.

## D-330 — Cómo se construyó la ruta de los hitos y los frentes antes de operación

- **Fecha:** 2026-12-10
- **Ámbito:** general (el framework, el Mapa, el avance solo y el control; frente En paralelo)
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-165, la Parte 6 de `modulos/paralelo/definicion.md` aprobada en Q-460 (D-278, D-327). Al construirla quedaban detalles que la definición no fijaba.

**Decisión:**
1. **El visto bueno del portón** es el último paso de la ruta del hito, nunca `sola`, y lleva su `Q-n` recién cuando llega su turno (todo lo demás hecho): una pregunta de aprobación dejada al escribir la ruta estaría días en la Bandeja sin poder contestarse. El control reconoce el paso porque nombra «portón» o «visto bueno».
2. **Un paso del hito** va en la carpeta del proyecto, como el Núcleo (toca los documentos de todos), cuenta como el frente en curso y se ve «Las historias de usuario (hito 4)»; el mensaje al avance solo nombra el hito y su documento con la línea.
3. **Un frente se adelanta** si un paso de su `## Progreso` del 5 al 9 está empezado o hecho con el proyecto en un hito anterior, o si un paso `sola` de su ruta empieza con «Construir…» o «La construcción…» antes del hito 7: el control lo marca y el avance solo no lo toma.
4. **La revisión del avance solo** pide la ruta del hito en curso que no la tiene, el tamaño de sus pasos (menos los que esperan una pregunta) y sacarles el `depende` a los pasos de un frente que esperaban un hito que ya llegó (los que nombran «hito N» con el proyecto en N o más).
5. **El control pide la ruta** del hito en curso solo en los proyectos al día con la novedad «Los hitos tienen ruta y los frentes se abren en cualquier hito»; también marca un hito `hecho` cuyo visto bueno no tiene respuesta.
6. **En el Mapa**, las ramas de un paso de la ruta del hito van en línea, después de él: el camino de los hitos dibuja un solo nivel debajo del actual.

**Motivo:** Que el avance solo tenga qué tomar desde el hito 1 sin pasar nunca un portón, y que lo de antes de esta regla siga valiendo hasta que el proyecto se ponga al día.

**Consecuencias:** Los proyectos con framework reciben la novedad; los que están en operación no tienen nada que hacer. Cambian `core/ruta-hito.ts` (nuevo), `app/mapa.ts` (`pasosSolos`, `revisionDe` y el camino del hito), `core/avance.ts` (el paso del hito y su mensaje, la revisión), el control (`control/ruta-hito.ts`, nuevo, con lo común de la ruta en `control/ruta.ts`) y el framework (`SKILL.md`, `modulos.md`, las referencias del 2 al 6 y del 10, `novedades.md`). Pruebas: `tests/t165-ruta-hito.test.ts` y la del Mapa con la app abierta (`ma2-mapa.spec.ts`).

## D-331 — Se descarta el frente Pantallas por hito

- **Fecha:** 2026-12-10
- **Ámbito:** Pantallas por hito
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-410: con qué pantalla arrancaba el frente (T-94, el tablero MoSCoW primero). El usuario respondió en Otro: cancelado. Le veía sentido porque los diagramas de UX se perdían con facilidad, pero ahora la pregunta los muestra en la Bandeja (lo citado a la vista, Q-468, D-332; y la pregunta que se entiende sola, D-325).

**Opciones consideradas:**
1. A) El tablero MoSCoW con escritura directa al documento: lo que más se corrige, pero suma un formato que Iridium escribe y una sección grande
2. B) El tablero solo como respuesta de una pregunta
3. C) El perfil como formulario primero
4. D) Dejar el frente en pausa
5. Otro (elegida): cancelarlo

**Decisión:** El frente Pantallas por hito se cierra como descartado y T-94 pasa a descartado. Lo que se corrige de un hito (la clasificación MoSCoW, el perfil) se sigue corrigiendo con preguntas que se entienden solas y muestran lo que citan.

**Motivo:** El problema de fondo era que lo que hay que revisar de un hito no se veía al decidir; con lo citado a la vista en la pregunta (Q-468) y «Qué se decide» (D-325) eso queda cubierto sin una sección nueva ni un formato que escriban Iridium y la IA a la vez.

**Consecuencias:** No se construye nada del frente; su carpeta queda como registro. Si con el uso la clasificación MoSCoW sigue costando de corregir con preguntas, se vuelve a abrir como idea nueva, partiendo de `modulos/pantallas-hito/propuesta.md`. Depende de que se construya T-222.

## D-332 — La pregunta muestra lo que ya cita, sin formato nuevo

- **Fecha:** 2026-12-10
- **Ámbito:** Preguntas
- **Hito o paso:** 10
- **Estado:** reemplazada en parte por D-491 (qué se muestra lo elige la IA)

**Contexto:** Q-468: cómo escribe la IA lo que una pregunta quiere mostrar a la vista (maquetas, diagramas, dibujos y sitios citados). T-222, idea del usuario en R-170; propuesta en `modulos/orden/propuesta-lo-que-cita.md` y la maqueta Diseño › Preguntas › «Una pregunta con lo que cita a la vista».

**Opciones consideradas:**
1. A) Sin formato nuevo: Iridium reconoce lo que la IA ya cita y lo muestra a la vista, con topes (elegida)
2. B) Una línea «Muestra:» con lo que va a la vista: la IA elige, pero suma un formato y las preguntas de hoy no cambian
3. C) Como A, pero todo plegado en «Mostrar detalles»

**Decisión:** Iridium reconoce en la pregunta lo que la IA ya cita (la ruta de una maqueta de Diseño, la sección de un documento con un diagrama o un dibujo en texto, un enlace) y lo muestra a la vista en la tarjeta, cada cosa en su cuadro: la maqueta viva en chico que se agranda sobre la Bandeja, el diagrama en su cuadro y el sitio con su vista previa. Con tope de 4 cosas a la vista; el resto queda en «Mostrar detalles». Se aprueba también la maqueta.

**Motivo:** No gasta nada más a la IA ni suma un formato al framework, y las preguntas que ya están abiertas se ven así desde el primer día.

**Consecuencias:** Se construye en el frente Preguntas (T-222, grande): el lector de citas, la Bandeja y el celular, con sus pruebas. Sin formato nuevo no hace falta novedad del framework; sí una línea en `SKILL.md` › Las preguntas que diga que lo citado se ve. Desbloquea T-161 (aprobar mostrando lo que se aprueba). Si la IA cita muchas cosas de paso, se ven solo las primeras 4.

## D-333 — Las apps de Android de los proyectos llegan al celular por Apps, con su APK en .iridium/apk/

- **Fecha:** 2026-12-10
- **Ámbito:** Android
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-236: el usuario tiene proyectos que arman APK y quiere instalarlos y tenerlos al día desde el celular, como una tienda privada por la Wi-Fi de la casa (pedido del 2026-12-10). Iridium no sabía qué proyectos arman un APK.

**Opciones consideradas:**
1. Un campo en la ficha (.proyecto.json) con la ruta del APK: Iridium tendría que leer el id y la versión de adentro del APK (formato binario de Android), frágil.
2. El script de armar deja el APK y un apk.json (paquete, versión, código, archivo) en .iridium/apk/ del proyecto (elegida): un formato propio, simple, que el control revisa en palabras; el tamaño y la huella los saca la PC.
3. Que cada proyecto escriba en la carpeta de datos de Iridium, como la app del celular misma: ata los proyectos a una ruta de Iridium.

**Decisión:** Cada proyecto con app de Android deja su último APK y apk.json en .iridium/apk/ (fuera de git), con el script de la receta recetas/apk-al-celular.md. La PC lo ofrece en GET /api/apps y /api/apps/<id>/apk (solo al celular emparejado, sin archivados ni la app del celular misma) y la app del celular suma la pestaña Apps con Instalar, Actualizar (con la cuenta en la pestaña) o Abrir. Ve las apps instaladas con <queries> de las que se abren desde el inicio, sin pedir ver todas.

**Motivo:** Reusa lo probado de AN-I4 (bajar cifrado, comprobar la huella, el instalador de Android) y deja a cada proyecto un contrato mínimo y revisable. Nada sale a internet: es lo privado de T-237.

**Consecuencias:** Formato nuevo del framework: va con su lector (infra/apk-proyectos.ts), el control (regla apk), sus pruebas, la receta y su novedad. La app del celular cambia su parte nativa (0.10.0): hay que actualizarla. Cada proyecto firma siempre con la misma firma; si la pierde, hay que desinstalar. Iridium todavía no arma el APK solo con cada commit: lo corre la IA al cerrar cada iteración.

## D-334 — Las apps de Android de tus proyectos se ven en la Tienda de la PC, archivadas

- **Fecha:** 2026-12-10
- **Ámbito:** Tienda
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario pidió el 2026-12-10 que la app de Android que publicó un proyecto (su APK en .iridium/apk/, D-333) aparezca en la Tienda de Iridium de escritorio, «archivada», en una sección Android. Hasta ahora la Tienda de la PC solo mostraba el catálogo público y los APK solo los veía el celular, en Apps.

**Decisión:** La Tienda suma, debajo de las apps del catálogo, un bloque «Android» con las apps de Android de los proyectos sin archivar (las mismas que ofrece Apps del celular, sin la app de Iridium del celular): nombre, versión, tamaño, «se instala desde el celular, en Apps» y la señal «Archivada». Un clic abre el proyecto que la arma. Se ve también sin internet y aunque el catálogo falle, porque todo es de esta PC.

**Motivo:** Es lo que pidió el usuario y no toca lo público: no sale nada a internet ni pasa por el catálogo, así que no depende de Q-484 (dónde viven los instaladores públicos).

**Consecuencias:** La cuenta de la Tienda suma las de Android. Si en Q-484 la Tienda pública acepta apps de celular, una app publicada se vería en el catálogo y además archivada en Android en la PC que la arma: habría que decidir si se juntan (como «La armas en esta PC»).

## D-335 — Los instaladores de las apps públicas viven en un repo público solo de instaladores

- **Fecha:** 2026-12-11
- **Ámbito:** Tienda
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-484: una Iridium de otra PC solo ve la Tienda pública y tiene que poder bajar el instalador de una app pública cuyo código es privado (un repo privado no se baja sin sesión). Parte pública de T-237.

**Opciones consideradas:**
1. A) Un repo público solo de instaladores: el código queda privado y hay un solo lugar que cuidar (elegida)
2. B) Cada app con su repo público de versiones: sin cambios en la Tienda, pero un repo por app
3. C) Los instaladores dentro del repo de la Tienda: un solo repo, pero mezcla fichas con archivos grandes

**Decisión:** Publicar sube a un repo público aparte (por ejemplo iridium-tienda-apps) solo el instalador de la última versión, de escritorio o Android, y borra el anterior; el repaso de privacidad corre igual. Otras PC instalan y se ponen al día desde ahí.

**Motivo:** El código de cada app queda privado y hay un solo repo más que cuidar en GitHub.

**Consecuencias:** T-237 pasa a pendiente: la ficha del catálogo apunta al repo de instaladores, Publicar sube y borra ahí, y la Tienda acepta apps de Android. Crear el repo es del usuario (sale a internet), en su primera publicación, como iridium-tienda (Q-466). Cambia D-303 en lo que pedía un repo público de versiones por app.

## D-336 — La mascota: unas pocas de Iridium y la tuya dibujada por la IA

- **Fecha:** 2026-12-11
- **Ámbito:** Mascotas
- **Hito o paso:** MA-1
- **Estado:** vigente

**Contexto:** Q-486: cómo se consigue la mascota que acompaña el turno de la IA (`modulos/mascotas/propuesta.md` › Cómo se crea: opciones).

**Opciones consideradas:**
1. A) Las de Iridium y la tuya dibujada por la IA (elegida)
2. B) Solo las de Iridium: cero uso, sin una propia
3. C) La tuya desde una imagen: resultado irregular y más uso

**Decisión:** Iridium trae 3 o 4 mascotas listas; con «Crear la mía» el usuario cuenta cómo la quiere, la IA la dibuja con sus animaciones (un paso chico de uso) y se ve cada estado antes de guardarla. Estilo simple, de dibujo plano.

**Motivo:** Es la mascota del usuario y gasta uso una sola vez; moverla nunca gasta.

**Consecuencias:** La definición del frente incluye las mascotas de fábrica y el flujo «Crear la mía» con su vista previa por estado.

## D-337 — La mascota se ve en el turno del chat, junto al «Trabajando»

- **Fecha:** 2026-12-11
- **Ámbito:** Mascotas
- **Hito o paso:** MA-1
- **Estado:** vigente

**Contexto:** Q-487: dónde se ve la mascota mientras trabaja la IA (`modulos/mascotas/propuesta.md` › Dónde se ve y cómo se apaga).

**Opciones consideradas:**
1. A) En el turno del chat (elegida)
2. B) En el chat y en la tarjeta del proyecto: mucho movimiento con varios trabajando
3. C) Flotando en una esquina: tapa contenido y distrae

**Decisión:** Chica, al lado de la línea que dice qué hace la IA en el turno del chat; se duerme al terminar. Se elige y se apaga en Ajustes › Apariencia › Mascota y viene apagada.

**Motivo:** Está donde el usuario ya mira lo que hace la IA, sin tapar nada.

**Consecuencias:** Solo se ve con el chat abierto; la tarjeta y el celular no la muestran en la primera versión.

## D-338 — Lo público de la Tienda: una versión de GitHub por app en el repo de instaladores, ficha 2 y Android al celular

- **Fecha:** 2026-12-11
- **Ámbito:** Tienda
- **Hito o paso:** Tienda — 5. Diseño técnico (T-237)
- **Estado:** vigente

**Contexto:** D-335 eligió un repo público solo de instaladores; faltaba cómo se guardan ahí, cómo llegan las apps de Android al catálogo y cómo se elige privado o público al publicar (`modulos/tienda/diseno-tecnico.md` › Lo público).

**Opciones consideradas:**
1. Una versión de GitHub por app (etiqueta = id) con el último instalador, el último APK y sus archivos de datos (elegida): hasta 2 GB por archivo, no engorda el repo y la dirección de bajada no cambia
2. Los instaladores en git (con Git LFS): límite de 100 MB por archivo y cuota de LFS
3. Una versión de GitHub por versión de la app: más historia, pero hay que limpiar y buscar la última con la API

**Decisión:** El repo `<catálogo>-apps` tiene una versión de GitHub por app con el último instalador (y `latest.yml`) y el último APK (y `android.json`); Iridium los sube desde la carpeta de versiones de esta PC y `.iridium/apk/`, después del repaso (que ahora abre también APK), con la sesión de git en memoria y la API de subida. La ficha pasa a la versión 2 (`instaladores`, `escritorio`, `android`, `ultima`). Privada es lo de hoy; el bloque En la tienda ofrece Hacer pública y Volver a privada (Sacar, que también borra su versión de GitHub). En otra PC, la Tienda actualiza la app de escritorio comparando la versión del .exe instalado y manda la de Android al celular por Apps (`/api/apps`, id `tienda:`), bajándole sola las versiones nuevas. En la PC que la arma, una app pública se ve una sola vez, en el catálogo con «La armas en esta PC».

**Motivo:** Reusa Instalar, el repaso, el catálogo y Apps del celular; el código de cada app sigue privado y ya no hace falta que publique sus versiones en GitHub, alcanza con armarla en esta PC.

**Consecuencias:** Una Iridium que solo entiende la ficha 1 ve las apps nuevas sin Instalar. El actualizador propio de una app con repo privado falla callado en otra PC: la pone al día la Tienda. Si las versiones nuevas suben solas lo decide Q-489. Cambia `05-arquitectura.md` (Integraciones y Seguridad) y el puente del celular.

## D-339 — Las versiones nuevas de una app pública suben solas al repo de instaladores, con el repaso

- **Fecha:** 2026-12-11
- **Ámbito:** Tienda
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-489: cuando esta PC arma una versión nueva de una app que ya es pública, ¿Iridium la sube sola o espera a Poner al día? La definición había dejado afuera publicar sin el botón (D-338 dejaba la versión nueva esperando a Poner al día).

**Opciones consideradas:**
1. A) Suben solas con el repaso (elegida): las otras PC siempre tienen la última; si el repaso frena, no sube
2. B) Solo con Poner al día: control de cada versión, pero las otras PC quedan atrás hasta tocar el botón

**Decisión:** Suben solas después de cada armado que termina bien (`armar · abierta` o el script de la receta de Android), en segundo plano, siempre con el repaso de privacidad: si frena, no sube y avisa. Publicar la ficha y hacerla pública siguen siendo botones del usuario.

**Motivo:** Es lo que pidió el usuario para lo público: que otra PC vea siempre la última versión sin hacer nada.

**Consecuencias:** Amplía la definición de la Tienda (publicar sin el botón, solo para versiones nuevas de una app ya pública). Cambia `modulos/tienda/diseno-tecnico.md` › Lo público y suma el paso a la construcción de lo público (T-237). Si el repaso fallara en dejar pasar algo privado, saldría sin que nadie lo mire: el repaso tiene que frenar ante la duda.

## D-340 — Las maquetas vivas empiezan en el hito de UX, con color

- **Fecha:** 2026-12-13
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-490: según la investigación (`research/desarrollo-con-agentes-2026.md`), el hito 4 pide dibujos en texto que se miran poco, y las maquetas vivas llegan recién en el 6, ya pulidas. Proponía maquetas en gris desde el 4.

**Opciones consideradas:**
1. En gris desde el 4: se juzga la estructura sin distraerse, pero se ve menos real y el 6 la rehace en parte
2. Con color desde el 4 (elegida): se ve como va a quedar; pide elegir antes una dirección provisional
3. Un hito de diseño y construcción juntos: rehace el Mapa y el control
4. Como estaba: dibujos en texto

**Decisión:** Desde el hito 4 la UX se ve en maquetas vivas en Diseño, las mismas del hito 6 y con color (Otro en Q-490): al empezar la UX se elige una dirección visual provisional (como el planificador de Anthropic, que fija una dirección sin bajar a detalle) y las maquetas la usan; el hito 6 la afina y pule esas mismas maquetas, no las rehace. Las decisiones de UX siguen escritas en `04-ux.md`. Lo que ya pasó por esos hitos no cambia.

**Motivo:** Escribir un poco más de HTML cuesta poco frente al código que se hace, y una maqueta con color se entiende mejor que una gris. El riesgo (discutir colores antes que estructura) se baja con una dirección provisional y eligiendo entre estructuras lado a lado.

**Consecuencias:** Cambian el framework (referencias 04 y 06, la ruta del hito 4), su novedad y el control (T-n en Biblioteca). Si las correcciones de estructura empiezan a llegar tarde por pulir antes de tiempo, revisar esta decisión.

## D-341 — Otra IA comprueba el trabajo antes de que llegue una prueba a tu Bandeja

- **Fecha:** 2026-12-13
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-491: de 108 pruebas (Q-300 a Q-489), 92 pasaron enteras; las que fallaron fueron por entender o gustar, o por cosas reales del usuario (celular, GitHub, la PC). Hoy repasa el trabajo la misma IA que lo hizo.

**Opciones consideradas:**
1. A) Evaluador aparte (elegida)
2. B) Lo mismo y una prueba por versión: Bandeja más corta, pero una falla frena varios frentes
3. C) Como hoy

**Decisión:** Opción A: antes de dejar una prueba, un evaluador aparte (otra IA que no hizo el trabajo) recorre la app con los criterios de aceptación escritos antes de construir y saca capturas; lo que comprueba no se le pide al usuario y queda como evidencia. Las casillas del usuario quedan en lo que necesita su ojo (¿se entiende?, ¿te gusta?) o su mundo real.

**Motivo:** Menos pruebas, y las que quedan son las que encuentran algo; un evaluador separado juzga mejor que el que hizo el trabajo (Anthropic).

**Consecuencias:** Cada iteración gasta algo más del plan. Cambian el framework (cómo se cierra una iteración y cómo se escribe una prueba) y quizá Iridium (mostrar las capturas del evaluador junto a la prueba).

## D-342 — Un crítico con lentes, medido primero, y sus críticas a la vista como el avance solo

- **Fecha:** 2026-12-13
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** reemplazada en parte por D-410 (las lentes no se construyen)

**Contexto:** Charla en el chat del 2026-12-13, después de PR-I4 (el evaluador aparte, D-341): si conviene sumar agentes de crítica (UI/UX, DX, pruebas), cuántos y cada cuánto, sin gastar cuota de más. Trabaja siempre una IA por vez; los agentes no reparten el trabajo, lo critican.

**Opciones consideradas:**
1. A) Un crítico con lentes según lo que se tocó: funcional siempre, UI/UX si hay pantalla, el código al cerrar un frente; calibrado con las pruebas del usuario (elegida, junto con C)
2. B) Críticos separados (UI/UX, DX, pruebas), cada uno con su disparador: más claro de nombrar, pero más caro y se pisan
3. C) Medir primero el evaluador de hoy en 5 a 10 iteraciones (cuántas pruebas tuyas fallan, cuánto gasta) y decidir con números (elegida, junto con A)

**Decisión:** A y C: un solo crítico que suma listas (lentes) según lo que tocó la iteración, empezando por la de UI/UX, disparado por lo que pasa (una iteración con algo para ver, el cierre de un frente, la ronda de UX) y nunca por reloj; antes se mide el evaluador actual. Las críticas se ven como el avance solo: quedan en una conversación propia y en el registro del avance solo, con un chip de color que identifica al agente de revisiones, pruebas y críticas. Es un frente propio, Agentes, que crecerá junto con Diseño y su repositorio de referencias.

**Motivo:** Los agentes son el mismo modelo: lo que suma es mirar sin el contexto de quien hizo el trabajo y con una lista escrita; tres agentes o uno con tres listas dan casi lo mismo, y los disparadores por evento evitan gastar cuota de más. Las pruebas que fallaron (Q-491) fueron por entender o gustar: la lista de UI/UX es la primera. Medir antes evita agrandar algo que no rinde.

**Consecuencias:** Se abre el frente Agentes (`modulos/agentes/`). El crítico de DX no va aparte: es una pasada del código al cerrar un frente (paso 8, Calidad); el de pruebas es una línea más en la lista del evaluador. Cuando una prueba del usuario falle en algo que el crítico dio por bueno, vuelve a su lista (calibración). Revisar si los números de la medición dicen que no rinde.

## D-343 — La papelera de Diseño: en los datos de Iridium, un mes, y la maqueta de antes vuelve como versión

- **Fecha:** 2026-12-13
- **Ámbito:** Diseño
- **Hito o paso:** T-260
- **Estado:** vigente

**Contexto:** T-260 (Q-490): lo que Diseño saca de docs/diseno/ iba a la papelera de Windows, donde no se ve desde la sección ni se vacía sola.

**Opciones consideradas:**
1. En los datos de Iridium (elegida): no toca el proyecto ni Git; se pierde si el proyecto cambia de carpeta
2. Dentro del proyecto (`docs/diseno/.papelera/`): viaja con el proyecto, pero entra a Git y el control la leería
3. Seguir con la papelera de Windows: no se ve desde Diseño ni se vacía al mes

**Decisión:** Lo que Diseño saca (la maqueta de antes al quedarse con una versión, cada versión que no se eligió, la dirección elegida o descartada) va a una papelera propia en los datos de Iridium (`papelera-diseno/`, con su índice), se recupera desde el botón «Papelera · N» de la cabecera de Diseño y se borra sola a los 30 días (al arrancar Iridium y al abrir Diseño). Recuperar la deja en su lugar; si está ocupado, una dirección vuelve con otro nombre (`-2`), una versión con la letra libre y la maqueta de antes como una versión de la de hoy, para mirarlas lado a lado.

**Motivo:** En los datos de Iridium no ensucia Git ni el control del proyecto; volver como versión evita pisar la maqueta de hoy y reusa Quedarme con esta para elegir.

**Consecuencias:** Lo que se mueve solo a la papelera (lo que «no se usa») queda para decidir en una pregunta; hoy entra solo lo que Diseño saca con un botón. Una versión cuya maqueta ya no está no se puede recuperar.

## D-344 — El crítico va dentro de la conversación que trabajó, con un pedido fijo que no escribe esa IA

- **Fecha:** 2026-12-13
- **Ámbito:** Agentes
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-499 (y antes Q-498): quién le escribe el pedido al crítico. Dentro de la conversación el crítico es un agente nuevo que arranca vacío; lo único que recibe es el pedido, y ahí la IA que trabajó podía colarle su relato.

**Opciones consideradas:**
1. A) Dentro, con un pedido fijo del framework (los criterios escritos antes de construir y las lentes, sin el relato de la IA que trabajó): cerebro limpio y los arreglos en el mismo turno (elegida)
2. B) En una conversación aparte que abre Iridium: ni el pedido lo toca la IA que trabajó, pero los arreglos van en otro turno y cada pasada paga un arranque (8 a 10 pasos más de cuota)

**Decisión:** A: la IA que trabajó abre al crítico como subagente nuevo (nunca una copia de la conversación) y le pasa el pedido de `referencias/evaluador.md` tal cual, completado solo con los criterios (copiados de donde se escribieron antes de construir), las lentes que tocan y cómo se abre la app. No le agrega qué hizo, dónde está el código, qué le preocupa ni qué mirar primero.

**Motivo:** Da el cerebro limpio que el usuario buscaba en Q-498 sin pagar otro arranque, y lo que falla se arregla en el mismo turno.

**Consecuencias:** El pedido de `referencias/evaluador.md` dice qué se completa y qué no se agrega (cambiado el 2026-12-13). «Sus críticas a la vista» se ve como un bloque con chip en la conversación que trabajó y una línea en el registro; Iridium no lanza al crítico solo (sigue en el Won't de la definición). Revisar si la medición muestra que los pedidos completados igual sesgan al crítico.

## D-345 — En un APK, un nombre de proyecto en el código solo avisa

- **Fecha:** 2026-12-13
- **Ámbito:** Tienda
- **Hito o paso:** Tienda — 7. Construcción (T-237, T-257)
- **Estado:** vigente

**Contexto:** D-338 decía que lo de `assets/` de un APK es propio y frena por todo. Repasado el APK real de la app del celular de Iridium (0.11.0), frenaba por un nombre de proyecto que aparece una vez en el código de las pantallas: era la clave de un ícono, una palabra común que coincide con el nombre de un proyecto. En una app de escritorio esas palabras se descartan porque aparecen en el código de terceros (`node_modules/`); en un APK hecho con web, el código propio va empaquetado junto con sus bibliotecas en un solo `.js`, y no hay de dónde sacarlas.

**Opciones consideradas:**
1. El código del APK (`classes*.dex` y el `.js` de `assets/`) avisa por los nombres de proyectos y frena por las rutas, el correo y las claves; lo demás propio (`res/`, las páginas, los datos) sigue frenando por todo (elegida): es la misma regla que D-338 ya daba a los `.dex`, por la misma razón
2. Todo `assets/` frena por todo, como decía D-338: el repaso frena por palabras comunes y la app del celular de Iridium no se puede publicar
3. Cambiarle el nombre a la clave del ícono: un parche que sirve solo en esta PC y vuelve con el próximo nombre

**Decisión:** En un APK, el código (`classes*.dex` y los `.js` de `assets/`) frena por las rutas de la PC, el correo y las claves, y solo avisa por los nombres de proyectos; `res/`, el manifiesto y lo que no es código de `assets/` frenan por todo; `lib/`, `kotlin/` y `META-INF/`, de terceros, avisan.

**Motivo:** Un nombre que aparece en código empaquetado con sus bibliotecas no dice que la app lleve tus proyectos; una ruta, un correo o una clave sí. El aviso queda a la vista en el repaso.

**Consecuencias:** Con esto, el APK real de la app del celular de Iridium pasa el repaso (nada frena, 4 avisos). Se ve en `core/repaso.ts` › origenEnElApk. Si algún día una app muestra un nombre de proyecto como texto propio en su código, el repaso solo avisa: hay que leer los avisos.

## D-346 — La consola de la PC de Codex, al día con su app de escritorio y con su propio ayudante

- **Fecha:** 2026-12-13
- **Ámbito:** OpenAI
- **Hito o paso:** 10 (T-264)
- **Estado:** vigente

**Contexto:** T-264: con «Usar la PC», Codex no podía usar la PC desde Iridium. Su consola de JavaScript (`node_repl`, y `cua_repl` del complemento de la PC) viene en la app de escritorio de Codex, y la configuración que esa app deja en `~/.codex` nombra la carpeta de la versión instalada al escribirla; la app se puso al día (26.1123 → 26.1209) sin abrirse y la carpeta vieja ya no está. Además, la consola usaba un ayudante que solo existe con la app de escritorio abierta (spike S-15).

**Opciones consideradas:**
1. Corregir el `config.toml` del usuario: arregla también la app de escritorio, pero escribe en la configuración de otro programa y se rompe en la próxima actualización
2. Pedirle al usuario que abra la app de escritorio de Codex después de cada actualización: no toca nada, pero depende de que se acuerde y de tener esa app abierta mientras Codex usa la PC
3. Corregirlo solo en cada conversación de Iridium (elegida): la carpeta de hoy, leída del registro de Windows, y el ayudante propio de la librería de la PC; no escribe nada de Codex

**Decisión:** En cada conversación de Codex, Iridium pone al día sus consolas en la configuración de esa conversación (sin tocar la de Codex): cambia la carpeta de la app de escritorio por la de hoy y saca los campos vacíos. Con «Usar la PC», la consola usa su propio ayudante (`SKY_CUA_NATIVE_PIPE=0`), así anda con la app de escritorio cerrada, y la consola del complemento de la PC (`cua_repl`) cuenta siempre como usar la PC para el turno (D-279). Sin «Usar la PC», la consola general queda sin ningún ayudante: sirve para el navegador y no llega a la PC aunque la app de escritorio esté abierta (D-245). Sin la app de escritorio instalada, todo va como antes.

**Motivo:** Anda sola después de cada actualización de la app de Codex, sin que el usuario haga nada ni tenga esa app abierta, y no escribe en la configuración de otro programa. Probado con el Codex real: vio las apps abiertas y esperó su turno de la PC.

**Consecuencias:** Depende de dónde guarda la app de escritorio de Codex su consola (`app\resources\cua_node\bin`), de su registro en Windows y de las variables de la librería de la PC (`SKY_CUA_NATIVE_PIPE`): si OpenAI las cambia, la consola vuelve a no arrancar, y lo marca `spikes/S-15-pc-codex/cadena.test.ts`. Código: `infra/codex-escritorio.ts` y `motor/codex.ts` › `consolasDeSesion`.

## D-347 — Las pruebas que esperan pasan una vez por el evaluador, en todos los proyectos

- **Fecha:** 2026-12-13
- **Ámbito:** Biblioteca
- **Hito o paso:** 10
- **Estado:** vigente (lo que falla y es chico se arregla en la pasada: D-348)

**Contexto:** Pedido del usuario del 2026-12-13: las pruebas se acumulan en todos los proyectos (en Iridium, trece) y casi todas se escribieron antes del evaluador aparte (D-341). Quiere una pasada que las limpie de una vez; las que son solo suyas (su ojo, su mundo, lo que las reglas del proyecto no dejan a la IA) pueden quedar.

**Opciones consideradas:**
1. Novedad del framework (elegida): llega sola a todos los proyectos, el enjambre ya la sabe tomar y no hace falta código nuevo
2. Un botón nuevo en Iridium («Limpiar pruebas»): más visible, pero es código nuevo con su UX, y hace lo mismo
3. Hacerlo yo desde un chat, proyecto por proyecto: toca otros proyectos desde Iridium, que no se hace (AGENTS.md)

**Decisión:** Una novedad del framework (2026-12-13, «Las pruebas que esperan pasan por el evaluador») y una sección nueva en `referencias/evaluador.md` › Las pruebas que ya esperaban. Cada proyecto, al ponerse al día (a mano o con el avance solo y el enjambre, que ya lo toman), separa las casillas que son del usuario y pasa las demás por un solo evaluador nuevo, con un informe por prueba (`docs/evidencia/Q-n.md`). Lo comprobado sale de la prueba; una prueba sin casillas se cierra como aprobada y cierra lo que esperaba; lo que falla no se arregla en la pasada: pasa a un T-n pendiente de su frente y sale de la prueba (vuelve como prueba nueva cuando se arregle).

**Motivo:** El mecanismo de novedades ya recorre todos los proyectos, cada uno en su propio chat y con sus propias reglas, y el avance solo lo toma mientras el usuario no está. Una sola recorrida por proyecto (no una por prueba) mantiene el gasto acotado. Que lo que falla salga de la prueba evita pedirle al usuario que encuentre algo que ya se sabe roto.

**Consecuencias:** Llega a los otros proyectos con la próxima versión de Iridium (también a este, que la verá como novedad). La pasada puede ser grande en un proyecto con muchas pruebas: el avance solo la cuenta como «Ponerse al día» chico. Si el evaluador cierra algo que al usuario no le anda, lo reabre con una respuesta o un comentario como siempre.

## D-348 — El evaluador saca todo lo que una IA puede sacar de lo que espera al usuario, no solo casillas

- **Fecha:** 2026-12-13
- **Ámbito:** Agentes
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Tu idea T-271, después de la pasada de D-347: «no es que saque solo casillas, es que saque los pendientes que pueda sacar». La pasada dejaba al usuario pruebas enteras por razones que una IA sí alcanza («en tu Iridium instalado», «con el Claude de verdad») y pasaba a trabajos pendientes fallas chicas que se podían arreglar en el momento (T-268, T-269), así que el pendiente seguía.

**Opciones consideradas:**
1. Ampliar la pasada del evaluador (elegida): entran pruebas y tareas; al usuario le queda solo su ojo, su mundo fuera de esta PC y lo que se hace a su nombre hacia afuera; lo chico que falla se arregla en la misma pasada y se vuelve a mirar
2. Dejar la pasada como estaba y sumar solo las tareas: más corto, pero lo que falla sigue siendo un pendiente más

**Decisión:** En `referencias/evaluador.md` › Las pruebas que ya esperaban: entran las Q-n de tipo prueba y tarea (las decisiones, consultas y formularios no). Se le deja al usuario solo su ojo o su gusto, su mundo que la IA no alcanza desde esta PC (su celular, otra PC, su cuenta en un servicio de afuera), lo que se hace a su nombre hacia afuera (publicar, crear algo público, pagar) y lo que las reglas del proyecto no dejan a la IA. «En tu Iridium instalado», «con la versión nueva» o «con la IA de verdad» no son motivo: se comprueba con el código de hoy y, si hace falta la IA real, con su modelo más barato. Una tarea que la IA puede hacer, la hace. Lo que falla y es chico se arregla en la misma pasada, con su prueba automática, y se vuelve a mirar (una vuelta más, como siempre); solo lo grande o lo que necesita al usuario va a un T-n. Llega a todos los proyectos como novedad del framework.

**Motivo:** Lo que importa es cuánto le queda al usuario en la Bandeja, no cuántas casillas salen. Un arreglo chico hecho en el momento cuesta menos que un pendiente nuevo y una prueba más.

**Consecuencias:** La pasada gasta algo más (arreglos y una segunda vuelta, y a veces un turno real barato). Si una IA cierra algo que al usuario no le anda, lo reabre con una respuesta o un comentario, como con D-347. Reemplaza «lo que falla no se arregla en la pasada» de D-347.

## D-349 — La conversación en el celular: la app la pide seguido y la cola vive en la PC

- **Fecha:** 2026-12-13
- **Ámbito:** Android
- **Hito o paso:** AN-I6
- **Estado:** vigente

**Contexto:** T-267: seguir y escribirle a la IA de un proyecto desde el celular (`ux.md` › La conversación de un proyecto). Había que elegir cómo llegan los pasos en vivo y dónde espera lo escrito mientras la IA trabaja.

**Opciones consideradas:**
1. Avisos en vivo por /api/eventos: lo más rápido, pero las apps de antes vuelven a pedir todo con cada aviso, varias veces por segundo mientras la IA trabaja
2. La app pide la conversación cada 2 s mientras la ve y la IA trabaja (6 s quieta, 15 s sin la PC): simple, por la Wi-Fi de la casa cuesta poco y no toca a las apps de antes
3. La cola en el celular: no sale si el celular se bloquea o cierra la app
4. La cola en la PC: sale aunque el celular esté en el bolsillo; se pierde si se cierra Iridium, como la de la ventana

**Decisión:** La app pide `GET /api/conversaciones/:id` cada 2 s mientras la pantalla está a la vista y la IA trabaja (6 s quieta, 15 s sin la PC) y manda con `POST` (enviar, detener, sacar, mandar-cola), por los mismos caminos de la ventana (`Conversaciones.seguir` y `detener`). Lo escrito con la IA trabajando queda en una cola de la PC, por proyecto, y sale solo al terminar bien el turno, todo junto en un mensaje; si el turno se corta (Detener o un error), queda frenado hasta Mandar ahora o lo próximo que se mande. Las fotos se guardan como las pegadas de la ventana; los mensajes van en texto, sin las fotos (se cuentan), las últimas 80 entradas.

**Motivo:** Que los pasos se vean en vivo sin cambiar lo que reciben las apps de antes, y que lo puesto en cola salga aunque el celular se guarde en el bolsillo.

**Consecuencias:** La cola del celular no se ve en la ventana de la PC (cada una tiene la suya) y se pierde al cerrar Iridium. Las conversaciones anteriores (el reloj de la maqueta) quedan para después: la pantalla dice «Lo anterior se lee en la PC». Si los avisos al celular (T-14) suman un canal propio, la conversación puede pasar a recibir avisos en vez de pedir.

## D-350 — Lo que se aprueba se cita en «Decide:» y la tarjeta lo muestra entero

- **Fecha:** 2026-12-14
- **Ámbito:** Preguntas
- **Hito o paso:** PR-I6
- **Estado:** vigente

**Contexto:** T-161 (R-119): «¿Aprobás la definición de…?» citaba muchos documentos y para aprobar había que abrirlos. El usuario pidió ver lo que se aprueba en su forma: el diagrama, la maqueta o el texto entero.

**Opciones consideradas:**
1. Sin formato nuevo: el documento o la sección que cita «Decide:» se muestra entero, debajo de «Qué se decide» (elegida: sigue D-332 y D-325, nada nuevo que escribir)
2. Una línea «Aprueba:» con lo que se aprueba: más explícita, pero suma un formato, como la «Muestra:» que D-332 descartó
3. Detectar la aprobación por el título («¿Aprobás…?»): frágil, depende de cómo se escriba

**Decisión:** En una decisión, la primera cita de un documento o de una sección en «Decide:» es lo que se decide: la Bandeja lo muestra entero y en su forma (texto, tablas, diagrama dibujado), hasta una altura con «Mostrar todo» y «Abrir en Docs», y el celular en texto (las tablas en renglones, el diagrama «se ve en la PC»). Una D-n, Q-n, T-n o R-n en «Decide:» no cuenta: sigue en una línea (D-325). Más de 400 líneas, lo demás en Docs. El framework pide citar en «Decide:» solo lo que se aprueba.

**Motivo:** Es lo que la IA ya escribe en una aprobación y lo que el usuario lee primero; no suma formato (D-332) ni despliega lo ya elegido (D-325).

**Consecuencias:** Una decisión que cite un documento en «Decide:» por otra razón lo muestra entero: la regla del framework pide no hacerlo. Si se cambia, tocar `core/citado.ts` (loQueSeDecide), `app/pendientes.ts`, `SeDecide.tsx`, el celular y `SKILL.md` › Las preguntas. Una app del celular anterior a la 0.14.0 no lo muestra.

## D-351 — Las cuatro mascotas de Iridium entran como provisorias y la UX de Mascotas queda aprobada

- **Fecha:** 2026-12-14
- **Ámbito:** Mascotas
- **Hito o paso:** Mascotas, paso 4 (UX)
- **Estado:** vigente

**Contexto:** Q-500: qué mascotas de Iridium trae la primera versión (Brote, Chispa, Nube y Tecla, dibujadas con sus diez animaciones) y el visto bueno de la UX con lo elegido sin preguntar (`modulos/mascotas/ux.md` › Lo que elegí y se repasa con la maqueta).

**Opciones consideradas:**
1. A) Las cuatro y la UX como está — elegida
2. B) Sin Tecla — las opciones entran en un renglón
3. C) Cambios en los dibujos antes de seguir

**Decisión:** Entran las cuatro, de forma provisoria, y la UX va como está (la mascota en lugar de la ruedita, «Te espera» hasta que respondas, Ninguna como una opción más). Más adelante, un frente aparte para un diseño prolijo y cuidado de las mascotas (quizás algo tipo Live2D; el usuario todavía no lo sabe).

**Motivo:** El usuario quiere avanzar con el frente sin frenar en los dibujos; el cuidado del arte merece su propio trabajo.

**Consecuencias:** Sigue el diseño técnico de Mascotas. Lo que se construya tiene que permitir cambiar los dibujos de Iridium sin tocar el resto (un dibujo nuevo reemplaza al provisorio). El diseño prolijo queda como T-n aparte; si va con otra técnica (Live2D u otra), puede cambiar S-15 y el diseño técnico.

## D-352 — Mascotas: se muestran como imagen desde mascota://, las de Iridium salen de sus archivos de docs/diseno y el repaso va por lista de lo permitido

- **Fecha:** 2026-12-14
- **Ámbito:** Mascotas
- **Hito o paso:** Mascotas, paso 5 (diseño técnico)
- **Estado:** vigente

**Contexto:** El diseño técnico de Mascotas (`modulos/mascotas/diseno-tecnico.md`) tenía que dejar los dibujos de Iridium fáciles de cambiar (D-351, con T-273 más adelante) y elegir cómo se hace el repaso de lo que sobra (`investigacion.md` › Lo que se recomienda, punto 5).

**Opciones consideradas:**
1. Los dibujos de Iridium en una copia dentro del código, con su lista — dos lugares que se separan con el tiempo
2. Los dibujos de Iridium solo en `docs/diseno/pantallas/mascota-<id>.svg`, traídos al armar como `tokens.css` — elegida: un solo archivo por mascota, lo mismo en las maquetas y en la app
3. Repaso por lista de lo prohibido con una lectura propia — se escapa lo que no se pensó
4. Repaso por lista de lo permitido con @xmldom/xmldom — elegida

**Decisión:** La mascota se muestra siempre como imagen desde el protocolo `mascota://`, que le agrega los colores del tema y la regla quieta. Las de Iridium viven solo en `docs/diseno/pantallas/mascota-<id>.svg` (sin lista: cada archivo es una; el nombre en su `<title>`), y la app las trae al armarse. El repaso del dibujo usa `@xmldom/xmldom`, declarada como dependencia, con una lista de elementos, atributos y estilos permitidos.

**Motivo:** Cambiar o sumar un dibujo de Iridium es cambiar un archivo, sin tocar el código, y la maqueta y la app nunca difieren. La lista de lo permitido marca también lo que no se previó.

**Consecuencias:** Una prueba (`tests/mascotas.test.ts`) frena un dibujo de Iridium que no pasa el repaso. Si T-273 cambia el formato (algo tipo Live2D), cambian el interior de `<Mascota>` y lo que sirve el protocolo; la elección, los estados y las pantallas siguen.

## D-353 — La papelera de Diseño junta sola las versiones y direcciones sin abrir en 30 días

- **Fecha:** 2026-12-15
- **Ámbito:** Diseño
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-495: además de lo que sacás con Quedarme con esta, Elegir o Descartar (D-343), ¿Diseño junta solo lo que no usás?

**Opciones consideradas:**
1. A) Versiones y direcciones viejas sin mirar (elegida)
2. B) Nada solo
3. C) Un botón «A la papelera» y nada solo

**Decisión:** Opción A: las versiones guardadas y las direcciones (también las «anterior-…») que no se abrieron en 30 días van solas a la papelera, con otro mes para recuperarlas; las maquetas del índice nunca se mueven solas.

**Motivo:** Limpia lo que quedó olvidado sin tocar las pantallas en uso.

**Consecuencias:** Diseño tiene que recordar cuándo se abrió cada versión y dirección. Lo hace T-260 en su paso «Lo que va solo a la papelera».

## D-354 — El evaluador sigue como está; las lentes esperan una segunda medición con diez pruebas más

- **Fecha:** 2026-12-15
- **Ámbito:** Agentes
- **Hito o paso:** 10
- **Estado:** reemplazada por D-410

**Contexto:** Q-509: con siete pruebas medidas, el evaluador encontró 9 fallas antes que el usuario, no se le escapó ninguna y cuesta un quinto de la iteración, pero las pruebas del usuario fallan casi igual que antes (14 % contra 15 %) y solo una falla era de UI/UX (`modulos/agentes/medicion.md` › El resultado).

**Opciones consideradas:**
1. A) Seguir como está y volver a medir con diez pruebas más — elegida
2. B) Sumar ya la lente de UI/UX y sus críticas a la vista — paso grande con pocos números
3. C) Frenar el evaluador — ahorra un quinto, pero las fallas llegan al usuario

**Decisión:** El evaluador aparte sigue como está (D-341, D-344, D-348). No se construyen las lentes ni sus críticas a la vista por ahora. Cuando haya diez respuestas más a pruebas con `Comprobado:`, se vuelve a medir (qué falló, de qué tipo, cuánto costó) y se le traen los números al usuario.

**Motivo:** Rinde y es barato; los números de siete pruebas no alcanzan para justificar un paso grande.

**Consecuencias:** La ruta de Agentes suma «Volver a medir con diez pruebas más» (depende de las respuestas); las críticas a la vista y la calibración esperan esa medición. Si la segunda medición muestra fallas de UI/UX que se repiten, se reabre la lente de UI/UX.

## D-355 — En el celular, un proyecto abre en Pendientes, con la barra de abajo propia

- **Fecha:** 2026-12-15
- **Ámbito:** Android
- **Hito o paso:** AN-I6 (T-274)
- **Estado:** vigente

**Contexto:** Q-510: la maqueta de la barra de abajo de un proyecto (`diseno/pantallas/movil-proyecto.html`), pedida en Q-505.

**Opciones consideradas:**
1. A) Va así, abre en Pendientes — elegida
2. B) Va así, pero abre en Chat — se ve la conversación al entrar; lo que frena, por la cuenta de Pendientes

**Decisión:** Opción A: la maqueta va tal cual. Dentro de un proyecto la barra de abajo cambia a Pendientes, Chat, Ideas y Diseño (la flecha vuelve a la lista) y abre en Pendientes. Diseño solo muestra las maquetas para mirarlas.

**Motivo:** Lo primero al entrar es lo que espera al usuario; el Chat queda a un toque, con su punto verde si la IA trabaja.

**Consecuencias:** Se construye la barra (T-274) en `movil/src/pantallas/Proyecto.tsx`; Diseño le pide a la PC la lista de maquetas y cada una.

## D-356 — Lo que comprobó otra IA no se muestra en la Bandeja: quedan solo las casillas del usuario

- **Fecha:** 2026-12-15
- **Ámbito:** Preguntas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-513, de R-210 (T-277): la Bandeja y el celular mostraban el informe del evaluador a la vista (D-341, PR-I4, PR-I6).

**Opciones consideradas:**
1. A) Una línea «Lo comprobó otra IA» con el informe a un toque
2. B) Nada: solo las casillas del usuario — elegida

**Decisión:** Opción B: una prueba con `Comprobado:` muestra en la Bandeja y en el celular solo las casillas del usuario, sin el informe, sus criterios, sus capturas ni una línea que lo nombre. El informe se sigue escribiendo en `docs/evidencia/` y la línea `Comprobado:` sigue en la pregunta (la lee Iridium y el control), pero no se ve.

**Motivo:** Del usuario: un director de producto no se entera de los errores chicos que el equipo ya resolvió, solo de las cosas grandes.

**Consecuencias:** Reemplaza lo que se ve de D-341 (el evaluador sigue igual). Se cambian la Bandeja, el celular, `referencias/evaluador.md` y el SKILL del framework en el mismo cambio. Ya no se ve cuándo lo comprobó la misma IA (Codex sin otro agente): queda en el informe. La segunda medición (D-354) sigue leyendo los informes. Lo que el evaluador hace se ve en el chat (D-358).

## D-358 — El evaluador habla en el chat con su propia burbuja, como un tercer participante

- **Fecha:** 2026-12-15
- **Ámbito:** Preguntas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** R-210 y lo que pidió el usuario al evaluarlo (T-277): ver lo que hace el evaluador en el chat, sin cambiar cómo trabaja ni lo que gasta. Hoy se ve como el bloque «Le pidió a un agente», con pasos, tiempo y tokens (T-156).

**Opciones consideradas:**
1. A) Su propia burbuja, como un tercer participante — elegida (la pidió el usuario)
2. B) El bloque de subagente de hoy, con su texto y su respuesta adentro

**Decisión:** El evaluador (y el crítico cuando exista) aparece en la conversación con su propia burbuja, distinta de la de la IA y la del usuario, con el nombre «Evaluador de Claude» o «Evaluador de Codex» según la IA del proyecto. La burbuja muestra lo que dice y su respuesta final; sus pasos van plegados debajo, como hoy. Los demás subagentes siguen como el bloque de T-156.

**Motivo:** Se lee como una conversación: quién habla en cada momento queda claro, y la recorrida del evaluador se sigue sin abrir nada.

**Consecuencias:** Iridium tiene que reconocer al evaluador entre los subagentes: el pedido fijo de `referencias/evaluador.md` empieza con una marca que lo identifica. Con Codex sin otro agente la recorrida la hace la misma IA y se ve en su propia burbuja. Primero la maqueta (`diseno/pantallas/conversaciones.html`), después el código; no cambia lo que gasta.

## D-359 — En el celular, una maqueta se mira como imagen que dibuja la PC

- **Fecha:** 2026-12-15
- **Ámbito:** Android
- **Hito o paso:** AN-I7 (T-274)
- **Estado:** vigente

**Contexto:** Diseño en el celular (`ux.md` › Un proyecto, con su barra de abajo, aprobada en Q-510) muestra las maquetas del proyecto para mirarlas, con su miniatura, y una abierta entera a lo ancho para acercarla.

**Opciones consideradas:**
1. Imágenes dibujadas en la PC: la miniatura, con las mismas capturas de Diseño de la PC (T-170), achicada; la abierta, con otra ventana escondida que la dibuja con todo su alto (hasta seis pantallas) — elegida
2. La maqueta viva en el celular (su HTML con sus hojas) — se ve igual que en la PC y se puede recorrer, pero el celular tendría que cargar archivos del proyecto y correr sus scripts, y acercar dentro de una página es torpe

**Decisión:** Las maquetas llegan al celular como imágenes que dibuja la PC, solo las de la tabla de Pantallas del proyecto y sus versiones.

**Motivo:** Es lo que pide la UX (mirar, no usar), se acerca con dos dedos como una foto, el celular no corre nada del proyecto ni pide otros archivos, y la PC reutiliza las capturas que ya saca Diseño.

**Consecuencias:** En el celular una maqueta no se toca ni se mueve (sin estados ni animaciones). La primera vez que se abre, la PC tarda un poco en dibujarla; después queda guardada hasta que cambia. Una maqueta de más de seis pantallas de alto se corta abajo. Si algún día se quiere comentar o recorrer una maqueta desde el celular, hay que volver a mirar esto.

## D-360 — Los avisos al celular llegan por la app de Iridium, sin ntfy

- **Fecha:** 2026-12-16
- **Ámbito:** Android
- **Hito o paso:** AN-I3 (T-14)
- **Estado:** vigente

**Contexto:** Q-517: por dónde le llegan al celular los avisos de una pregunta que frena, un paso terminado o un APK listo. El diseño técnico (D-255) proponía ntfy en la PC con UnifiedPush; los APK ya llegan por Apps (D-333).

**Opciones consideradas:**
1. A) La app de Iridium del celular escucha a la PC en segundo plano, con un aviso fijo chiquito de Android; en la Wi-Fi de casa, y fuera cuando haya Tailscale (T-207). Todo local; gasta algo más de batería — elegida
2. B) ntfy, un servicio de avisos en la nube: llegan en cualquier lado sin batería de más, pero el texto pasa por un servidor de afuera y suma otra app
3. C) Solo al abrir la app: lo más simple, pero no te enterás si no la abrís

**Decisión:** La app de Iridium del celular queda escuchando a la PC en segundo plano (un servicio de Android con su aviso fijo) y muestra ella misma los avisos: una pregunta que frena, un paso del avance solo terminado y un APK listo; tocarlo abre esa pregunta o ese proyecto. Sin ntfy ni UnifiedPush.

**Motivo:** El usuario prefiere todo local; la app ya tiene la escucha de eventos de la PC (cifrada, D-308) y solo le falta seguir viva con la pantalla apagada.

**Consecuencias:** Reemplaza la parte de avisos de D-255 (Iridium no trae ntfy; `diseno-tecnico.md` › Los avisos se reescribe al construir AN-I3). Los avisos llegan solo con el celular en la Wi-Fi de casa hasta que esté Tailscale (T-207). Android muestra un aviso fijo mientras la app escucha y puede pedir sacarla del ahorro de batería; el gasto se mide con el uso.

## D-361 — Un `depende` que espera algo ya hecho se le saca, y el control lo marca

- **Fecha:** 2026-12-16
- **Ámbito:** Frentes, framework y control
- **Hito o paso:** operación
- **Estado:** vigente

**Contexto:** El usuario vio en Frentes varios frentes sin nada en la Bandeja y que tampoco avanzaban solos. Se repasaron uno por uno: Diseño esperaba las maquetas desde la UX (T-259) y Demo la demo en vivo (DE-I1), las dos hechas hace días; Biblioteca esperaba «cuando lo arranques», que es una decisión del usuario sin pregunta; el Núcleo tenía T-68 sin `sola` por una fecha que ya pasó. Agentes y Tipos de proyecto esperan algo real (diez pruebas más, un juego de verdad).

**Decisión:** Cuando lo que espera un `depende` se cumple, se le saca en el mismo cambio. El control marca un paso `depende` cuyo motivo nombra solo `T-n` cerrados o iteraciones hechas en esa ruta. Esperar a que el usuario quiera arrancar algo no es `depende`: es una `Q-n`. Va al framework (› La ruta de un frente y la revisión del avance solo) con su novedad.

**Motivo:** Un `depende` viejo deja el frente quieto sin que nadie sepa por qué, que es justo lo que D-283 quería evitar con los pasos sin marca.

**Consecuencias:** Diseño (T-261) y Demo (T-216) siguen con una propuesta que va sola y termina en una pregunta; Biblioteca pregunta cuándo arrancar (Q-519); T-68 va sola. `core/ruta.ts` › `esperaDeDepende` y `core/control/ruta.ts`; pruebas en `tests/ma1-ruta.test.ts`.

## D-362 — /consulta no se hace

- **Fecha:** 2026-12-16
- **Ámbito:** Paridad
- **Hito o paso:** Paridad — operación
- **Estado:** vigente

**Contexto:** Q-502 preguntaba si /consulta (D-280, T-120, T-133) duraba toda la conversación o solo el mensaje que la empieza.

**Decisión:** El usuario la descartó: alcanza con pedirle a la IA que no edite nada.

**Motivo:** No hace falta un comando para algo que se pide con palabras.

**Consecuencias:** T-120 y T-133 pasan a `descartado`; los dos pasos de /consulta de la ruta de Paridad, a `[-]`. D-280 queda sin efecto en lo de /consulta.

## D-363 — Elegir entre tres opciones de una pantalla en Diseño, sin direcciones de a tres ni perillas

- **Fecha:** 2026-12-16
- **Ámbito:** Diseño
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-520: hasta dónde llega la propuesta de T-261 (`modulos/diseno/opciones.md`), que toma de impeccable traer varias opciones distintas a la vez para elegir mirándolas.

**Opciones consideradas:**
1. A) Tres opciones de una pantalla, con Otras tres, Más como esta y Mezclar dos: lo central de impeccable, una iteración grande
2. B) Lo de A y además las direcciones de a tres: un poco más grande
3. C) Lo de B y además perillas por opción: dos iteraciones y maquetas armadas para moverse

**Decisión:** A: en lugar de una versión por pedido, la IA trae tres opciones de una pantalla a la vez, cada una apostando por algo distinto, que se miran del mismo tamaño, con Otras tres, Más como esta y Mezclar dos. Las direcciones siguen de a una y sin perillas.

**Motivo:** Es lo central de impeccable y usa lo que ya hay (las versiones de una maqueta y el pedido citado en la conversación, D-196).

**Consecuencias:** Una iteración grande del frente Diseño (T-261). Si después hace falta, las direcciones de a tres y las perillas se suman encima sin rehacer esto.

## D-364 — Las guías de cada sección van en una pestaña Guías de Ajustes, con la demo arriba

- **Fecha:** 2026-12-16
- **Ámbito:** Demo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-521: cómo son las ocho guías cortas (T-216, `modulos/demo/ux.md` › Las guías de cada sección) y dónde se lanzan.

**Opciones consideradas:**
1. A) Pestaña Guías en Ajustes: Capacidades queda para lo que la IA puede hacer y todo lo que enseña está junto
2. B) Dentro de Capacidades, debajo de la demo: sin pestaña nueva, Capacidades se alarga

**Decisión:** A: las ocho guías como están en la propuesta (sin IA ni gasto, sobre un proyecto del usuario, de uno a cuatro globos), en una pestaña nueva Ajustes › Guías; la fila Demo sale de Capacidades y pasa arriba de esa lista; una sección vacía tiene una guía de un globo; sin botón de ayuda en cada sección.

**Motivo:** Capacidades queda para lo que la IA puede hacer y todo lo que enseña está en un solo lugar.

**Consecuencias:** Se construyen las guías y la pestaña (grande, frente Demo). La prueba de la demo que mira Capacidades › Demo se mueve a Guías.

## D-365 — Los plugins pueden pedir el portapapeles y el navegador

- **Fecha:** 2026-12-17
- **Ámbito:** Plugins
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Pediste un plugin que anote los enlaces que copias mientras miras su sección (T-283). La página de un plugin no tiene ningún permiso del navegador, así que no podía leer el portapapeles ni abrir un enlace en el navegador.

**Opciones consideradas:**
1. Con acceso completo, que lea el portapapeles con PowerShell cada segundo y abra con «start»: sin tocar Iridium, pero lanza un programa por segundo, llena el registro y le da al plugin toda la PC
2. Dos permisos nuevos en la ficha, «portapapeles» y «navegador», que Iridium atiende: el plugin no necesita nada más y al prenderlo se ve qué pide (elegida)

**Decisión:** La ficha suma dos campos. Con "portapapeles": true, $.portapapeles() da el texto copiado, pero solo con su sección en pantalla (no alcanza con estar montada y escondida). Con "navegador": true, $.abrir acepta una dirección web y la abre en el navegador, y queda anotado en el registro. Los dos se ven en Ajustes › Plugins al prenderlo, y pedirlos después cuenta como «pide más». La huella de los plugins que no los piden no cambia: siguen prendidos.

**Motivo:** Es lo mínimo que hace falta para el capturador, sin darle acceso completo, y sirve a cualquier plugin. Limitar el portapapeles a la sección en pantalla hace que un plugin no lea lo que copias mientras estás en otra cosa.

**Consecuencias:** El framework (referencias/plugins.md) explica los dos campos. Si un plugin de otra PC los pide, espera tu «Prender» como siempre. Abrir un enlace es una salida a internet que el plugin elige: por eso va con su permiso y queda en el registro.

## D-366 — El plan de Claude sale de la cuenta, no de lo que guardó Claude Code, y distingue Max 5x de Max 20x

- **Fecha:** 2026-12-17
- **Ámbito:** Frentes
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario (chat, 2026-12-17): el avance solo no se ajusta al plan de 100 USD y al volver al de 20 no se deben perder las medidas de ese plan. Causa: Claude Code guarda el plan («pro») al iniciar sesión y no lo cambia al pasar a Max; desde T-213 (D-311) todo lo medido quedó anotado como Pro aunque era Max 5x (30 medidas y 149 pasos de la semana). Al volver al de 20 USD, el avance habría usado lo medido con Max como si fuera de Pro y pedido muy poco libre.

**Opciones consideradas:**
1. Preguntarle el plan a la cuenta, como hace Claude Code al iniciar sesión (elegida): exacto y al día, distingue 100 de 200 USD; es una dirección de Anthropic que no está documentada para terceros, así que si falla vuelve a lo de Claude Code
2. Pedirle al usuario que cierre y vuelva a iniciar sesión en Claude Code cada vez que cambia de plan: sin código, pero se olvida y lo medido se mezcla en silencio
3. Deducir el plan de cuánto rinde el período: no depende de nadie, pero necesita semanas de medidas y se confunde con pasos raros (ya descartado en D-311)

**Decisión:** (1) El plan con que mide el avance solo sale del perfil de la cuenta (con la sesión de Claude Code, solo a Anthropic, cada media hora como mucho): «pro», «max-5x» o «max-20x»; si no se puede leer, lo que dice Claude Code, como antes. (2) La primera vez que se conoce, lo anotado con el plan viejo de Claude Code pasa al de la cuenta, una sola vez (`arranques.json` › planCuenta). (3) Ajustes muestra «con tu plan Max 5x».

**Motivo:** Es el único dato exacto y al día del plan; el de Claude Code queda viejo hasta volver a iniciar sesión.

**Consecuencias:** Reemplaza el punto (1) de D-311 (Max 100 y 200 ya no cuentan como uno). Lo medido hasta hoy pasa a Max 5x; de Pro no queda nada medido (lo de antes de T-213 no decía su plan y ya venció), así que al volver al de 20 USD los primeros pasos piden 10, 40 y 70 % libre hasta tener 2 medidos de cada tamaño, y desde ahí se recuerda. La corrección supone que todo lo anotado con el plan viejo es del plan de hoy: vale si se cambió de plan antes de empezar a medir (este caso). `src/main/infra/plan-cuenta.ts`, `core/tamanos.ts`, `infra/arranques.ts`, `ipc/puente.ts`; pruebas en `tests/d366-plan-cuenta.test.ts`. Si Anthropic cambia esa dirección, vuelve solo a lo de Claude Code.

## D-367 — El diseño de Iridium arranca ya, con una propuesta de la IA que parte de los enlaces de diseño que juntó el usuario

- **Fecha:** 2026-12-18
- **Ámbito:** Biblioteca
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-519: D-305 dejó para más adelante mejorar la skill y las guías de diseño de Iridium (T-218) con el catálogo de estilos y movimiento (T-143), y el frente Biblioteca se veía quieto.

**Opciones consideradas:**
1. A) Ahora, empezando por una propuesta que arma la IA sola (elegida)
2. B) Más adelante, con el frente en pausa

**Decisión:** A, con la nota del usuario: el avance solo escribe la propuesta (qué mejorar de la skill y las guías de diseño, con una maqueta del catálogo para elegir los primeros estilos y movimientos) y, para armarla, revisa los enlaces que el usuario juntó con el plugin Enlaces, sobre todo los del grupo de diseño para Iridium (galerías, design systems, skills de diseño para la IA, componentes).

**Motivo:** El usuario ya juntó material útil en Enlaces; la propuesta no necesita nada suyo antes, y él elige después.

**Consecuencias:** La ruta del frente Biblioteca tiene un paso sola para la propuesta; lo que sigue espera la elección del usuario sobre ella. Lo que se saque de un enlace se anota como idea propia, con notas y enlaces, sin copiar textos de terceros sin mirar su licencia.

## D-368 — Los tamaños se miden en el período de Pro y el aviso solo dice lo que gasta de más

- **Fecha:** 2026-12-19
- **Ámbito:** Frentes
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Chat del 2026-12-19 (T-286): con Max 5x, Ajustes › Capacidades avisaba «los medianos gastan 4.6 % del período, como uno chico (se esperaba de 25 a 50 %)». Lo esperado (chico, menos de 25 %; mediano, hasta 50 %; grande, más) estaba fijo en el período de Pro, y el de Max es unas 5 veces más grande.

**Opciones consideradas:**
1. Solo dividir por el plan: con lo medido hoy (medianos 4.6 %, grandes 8 %) seguía avisando por poco, sin nada que hacer
2. Dividir por el plan y avisar solo lo que gasta de más (elegida)
3. Sacar el aviso: se pierde la alarma de un paso que se come el período

**Decisión:** Lo esperado de cada tamaño se divide por el tamaño del período del plan: Pro ×1, Max 5x (y Max sin decir cuál) ÷5, Max 20x ÷20; Codex, como Pro. Y el aviso solo nombra el tamaño que gasta más de lo esperado y los pasos que se pasan de su tamaño, no el que gasta menos.

**Motivo:** El tamaño dice cuánto trabajo es un paso, no cuánto del período de cada plan. Desde D-299 lo que pide libre cada tamaño sale de lo medido, así que un tamaño que gasta menos no frena nada; uno que gasta más sí puede quedarse sin período a la mitad.

**Consecuencias:** `core/tamanos.ts` › `escalaDelPlan` y `esperadoDelPlan`. Si Anthropic cambia cuánto rinde cada plan, se cambia ahí. El framework sigue diciendo los tamaños en el período de 5 horas (el de Pro).

## D-369 — El diseño de Iridium va en dos tandas: primero las guías, después el catálogo

- **Fecha:** 2026-12-19
- **Ámbito:** Biblioteca
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-529: con qué orden se mejora lo que Iridium sabe de diseño, a partir de la propuesta (`modulos/plantillas/propuesta-diseno.md`, D-367).

**Opciones consideradas:**
1. A) Dos tandas, primero las guías (elegida)
2. B) Primero el catálogo: se ve antes, pero la IA elige estilos sin la regla de alejarse de lo de siempre
3. C) Todo junto: tarda más en llegar cualquier parte

**Decisión:** Primero la guía de dirección, el movimiento en el hito 6, el repaso más firme y dónde buscar (mediano, va solo); después el catálogo de estilos y movimiento con la primera tanda recomendada en la maqueta (4 estilos: Negro de instrumento, Vidrio esmerilado, Papel y tinta, Consola de película; 6 movimientos: pulso, brillo, luz que cruza, entrada escalonada, barrido de radar y datos que corren), porque el usuario no marcó otras.

**Motivo:** Lo más barato y lo que más se nota va primero: mejora ya cada proyecto que pase por los hitos 4 y 6.

**Consecuencias:** Los dos pasos de la ruta de Biblioteca quedan para el avance solo, en ese orden. Si el usuario quiere otros estilos o movimientos en la primera tanda, se cambian antes de construir el catálogo.

## D-370 — Una entrada de la biblioteca lleva sus archivos al lado, en la carpeta con su nombre

- **Fecha:** 2026-12-19
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I11
- **Estado:** vigente

**Contexto:** El catálogo de estilos y movimiento (T-143, D-369) trae archivos listos para copiar (un `.css` por estilo y por movimiento). La biblioteca solo conocía entradas `.md`, y el conector solo devolvía su texto.

**Opciones consideradas:**
1. Los archivos al lado, en la carpeta con el nombre de la entrada, nombrados en ella y pedidos con biblioteca_leer (elegida): se copian tal cual y cualquier IA los recibe
2. El CSS escrito dentro del .md en bloques de código: sin formato nuevo, pero la entrada crece hacia las 300 líneas y la IA tiene que recortar al copiar
3. Una entrada por estilo y por movimiento: diez entradas casi iguales que llenan el índice

**Decisión:** Los archivos de una entrada (`diseno/estilos/papel-y-tinta.css`) van en la carpeta con su nombre, al lado de ella (`diseno/estilos.md`), y la entrada nombra cada uno con su ruta. `biblioteca_leer` los devuelve por esa ruta. El control marca el archivo fuera de esa carpeta, el que la entrada no nombra y el nombrado que no existe.

**Motivo:** Se copian tal cual, sin traducir; el índice sigue con una línea por tema; y llegan igual a Claude y a Codex por el conector.

**Consecuencias:** El índice de la biblioteca (› Cómo se suma una entrada) lo explica; `core/biblioteca.ts` y su control, `app/biblioteca.ts` y el conector lo leen, con sus pruebas. Ningún proyecto tiene que hacer nada: sin novedad.

## D-371 — Las pantallas de Diseño se ordenan por lugar de la app y Diseño suma una lista de secciones a la izquierda

- **Fecha:** 2026-12-21
- **Ámbito:** Diseño
- **Hito o paso:** Diseño, después de DI-I5
- **Estado:** vigente

**Contexto:** R-214: en Diseño › Pantallas había 102 maquetas en 27 secciones en una sola tira, y las secciones mezclaban dónde está la pantalla en la app con qué frente la propuso («(propuesta)» seguía en pantallas ya construidas). Se preguntó en Q-532.

**Opciones consideradas:**
1. A) Las dos cosas: ordenar el índice de Iridium y sumar a Diseño la lista de secciones (elegida)
2. B) Solo ordenar el índice de Iridium: chico, pero sigue siendo una tira larga y no ayuda a otros proyectos
3. C) Solo la lista en Diseño: sirve a todos, pero las secciones de Iridium seguían mezcladas

**Decisión:** El índice de Iridium (`docs/diseno/README.md`) agrupa las maquetas por lugar de la app (Proyectos, Ideas, Skills y Biblioteca, Tienda, Bandeja, Mapa y Frentes, Diseño, Revisión, Docs y Archivos, Git y Scripts, La conversación, Ajustes, Guías y la demo, Toda la app, El celular) y las opciones que no se eligieron van a «Propuestas sin usar». Las pantallas ya construidas que no tenían fecha en «En la app» llevan 2026-12-21 00:00 (el día en que se revisó, no el día en que se pasaron). En todos los proyectos, Diseño › Pantallas muestra a la izquierda la lista de secciones con su cuenta (tocar una salta ahí y la despliega; la elegida es la que se está mirando), cada título pliega su sección y cada miniatura dice «En la app» o «Propuesta». Con una sola sección no hay lista. Lo plegado se recuerda mientras Iridium está abierto, no en disco.

**Motivo:** Lo eligió el usuario en Q-532: el índice ordenado ayuda poco si igual hay que bajar todas las miniaturas, y la lista sirve en todos sus proyectos.

**Consecuencias:** La columna Sección de cada proyecto es lo que se ve en la lista: conviene nombrarla por lugar de la app, no por frente (lo dice el framework en `referencias/06-ui.md` › Maquetas si se repite el problema). Si se pide recordar lo plegado al cerrar Iridium, va a un archivo de los datos de Iridium (`05-arquitectura.md` › Datos del Centro).

## D-372 — Un celular sin la app de Iridium la baja de la PC con un código QR, por la Wi-Fi de la casa

- **Fecha:** 2026-12-21
- **Ámbito:** Tienda
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-282: para emparejar el celular hace falta la app de Iridium, y la Tienda solo ofrece Mandar al celular, que pide un celular emparejado. Se preguntó en Q-524.

**Opciones consideradas:**
1. A) Un QR en la ficha de Iridium de la Tienda y en Ajustes › Celular que baja el APK de la PC por la Wi-Fi de la casa (elegida): local, sirve justo antes de emparejar y no depende del repo de instaladores; hay que sumar una dirección de la PC que entregue el APK a un celular no emparejado, solo en la red de la casa
2. B) Un QR o un enlace al APK público de GitHub: lo más rápido, pero depende de internet y el enlace cambia con cada versión
3. C) Un botón «Guardar el APK» en una carpeta de la PC: simple, pero con más pasos a mano

**Decisión:** La ficha de Iridium en la Tienda y Ajustes › Celular muestran un código QR. Escaneado con la cámara del celular, baja el último APK de la app del celular desde la PC, por la Wi-Fi de la casa, sin pasar por internet. La PC suma una dirección que entrega solo ese APK, sin emparejar, y solo a las direcciones de la red local.

**Motivo:** Lo eligió el usuario en Q-524: es local, como prefiere, y sirve justo antes de emparejar.

**Consecuencias:** La PC escucha una dirección más sin emparejar: entrega un solo archivo, de solo lectura, a la red local; va en `05-arquitectura.md` › Seguridad. Si el APK cambia de lugar, el QR sigue sirviendo porque apunta a la PC.

## D-373 — Un plugin con acceso completo corre su parte de Node aparte, y su pantalla sigue en Iridium

- **Fecha:** 2026-12-21
- **Ámbito:** Plugins
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-528: cada plugin que necesita algo de la PC (el portapapeles y el navegador en «Enlaces», D-365) obliga a sumar otro permiso a Iridium. Hoy todo plugin corre aislado, sin Node, y lo pide con `$` (D-262).

**Opciones consideradas:**
1. A) Acceso completo incluye todo lo que ofrece `$`, sin campos aparte: chico, pero lo que `$` no ofrezca hay que sumarlo a Iridium
2. B) Acceso completo da Node directo, en un proceso aparte (elegida): el plugin hace cualquier cosa sin esperar a Iridium; un error suyo cuelga su proceso, no la app
3. C) Dejarlo como está: más ordenado, más lento para hacer plugins

**Decisión:** Un plugin con acceso completo se parte en dos: su pantalla (el panel o la vista propia) sigue dentro de Iridium, aislada como hoy, y su parte de fondo corre en un proceso aparte con Node entero (require, fs, red, lo que necesite). Las dos se hablan por mensajes. Los plugins sin acceso completo siguen como están, solo con `$`.

**Motivo:** Lo eligió el usuario en Q-528, y confirmó la idea: el plugin separa su frente (lo que se ve en Iridium) de su parte de fondo, que corre aparte.

**Consecuencias:** Un frente mediano en Plugins: el diseño técnico (cómo se arranca y se corta el proceso, cómo se hablan las dos partes, qué pasa si se cuelga) y después construirlo con un plugin de ejemplo. «Enlaces» puede pasar a usar Node en vez de los permisos de portapapeles y navegador. Cambia `05-arquitectura.md` › Puntos de extensión y Seguridad, y `referencias/plugins.md` del framework.

## D-374 — Los pedidos a Iridium llegan como ideas sueltas de tipo «pedido», fuera del repo

- **Fecha:** 2026-12-21
- **Ámbito:** Ideas
- **Hito o paso:** 10
- **Estado:** vigente (dónde llegan los pedidos: reemplazado por D-378)

**Contexto:** T-295 (idea del usuario): que la IA de otro proyecto pueda dejarle a Iridium un pedido de cambio (por ejemplo, algo que le falta a los plugins) y leerlo en Ideas, como un tipo nuevo «pedido» o en una sección aparte; el usuario dejó la elección a la IA. Hoy el único canal es la línea del framework «anotalo en ideas.md de la carpeta Ideas, sección Problemas de Iridium», que nadie lee desde la app.

**Opciones consideradas:**
1. A) Un tipo nuevo de idea, «pedido», guardado en las ideas sueltas de la carpeta Ideas (fuera de todo repo), con un filtro «Pedidos» y «Mover a un proyecto» para pasarlo al de Iridium. Reusa todo lo de Ideas y no mete nombres de otros proyectos en el repo de Iridium (D-082)
2. B) Escribirlo directo en docs/trabajo.md del proyecto de Iridium: llega donde se trabaja, pero el repo pasaría a nombrar los otros proyectos (rompe D-082) y en la PC de otra persona no hay repo de Iridium adonde mandarlo
3. C) Una sección aparte, «Pedidos», con su propia lista: más clara, pero duplica lo que ya hace Ideas (filtrar, abrir, aprobar, mover, hablar de ella)

**Decisión:** A. El conector de Iridium suma una herramienta, pedir_a_iridium, en las conversaciones de todos los proyectos (Claude y Codex). Escribe en sueltas.md de la carpeta Ideas un T-n con `Idea: pedido` y `De: <proyecto>` (el nombre visible del que lo pide), con el título y el porqué en palabras de Iridium. En Ideas aparece con la marca «Pedido de <proyecto>» y un filtro «Pedidos»; se aprueba, rechaza, se habla o se mueve a un proyecto como cualquier idea suelta, y al moverla se va el `De:` (queda «de otro proyecto»). El framework cambia la línea de «Problemas de Iridium» por esta herramienta, con su lector, su control y sus pruebas en el mismo cambio (D-086).

**Motivo:** Es lo que el usuario pidió (verlo en Ideas) con lo mínimo nuevo, respeta D-082 porque el pedido vive en la carpeta de Iridium y no en el repo, y sirve igual a quien use Iridium sin tener su código.

**Consecuencias:** Hay que sumar «pedido» al lector y al control de las ideas, la herramienta al conector, la marca y el filtro en Ideas (con su maqueta) y la novedad del framework. Si algún día los pedidos llegan de otra PC (el celular, otra cuenta), se revisa dónde se guardan.

## D-375 — PG-I4 construida: la parte de fondo con Node de los plugins, con «Sistema» de ejemplo

- **Fecha:** 2026-12-21
- **Ámbito:** Plugins
- **Hito o paso:** PG-I4
- **Estado:** vigente

**Contexto:** D-373 diseñó la parte de fondo con Node (T-294); PG-I4 la construye como dice `modulos/plugins/diseno-tecnico.md` › La parte de fondo con Node. Al construirla aparecieron detalles que el diseño no fijaba.

**Decisión:** Se construye como el diseño, con estas precisiones: (1) el arranque de fondo (`out/main/fondo-arranque.js`) va fuera del comprimido de la app armada (asarUnpack), para que el proceso aparte lo cargue del disco; (2) al cortar con gracia, el arranque corre `apagar` y avisa «apagado», y recién ahí se corta el árbol: primero `taskkill /T /F` y, cuando termina, el proceso (al revés, Windows ya no encuentra a los nietos: lo encontró el evaluador con un `cmd /c ping`); (3) el error de un evento causado por una parte de fondo que ya falló no se cuenta dos veces; (4) lo que el fondo manda solo a la pantalla no despierta al plugin ni lo mantiene despierto; (5) `fondo` sin `plugin.js` o sin `fondo.js` no carga, además de lo que marca el control.

**Motivo:** Que lo que lanza un plugin no quede suelto, que tres fallas sean tres fallas de verdad y que un plugin que mide algo seguido se duerma igual al minuto sin verse.

**Consecuencias:** Medido: el proceso de fondo de «Sistema» ocupa unos 100 MB (lo que estimó S-11), aparte de los ~110 MB de su página; sigue ocupando un solo lugar de los cuatro despiertos. Si se suma una parte de fondo que siga corriendo con la pantalla dormida (D-373 › 8), revisar el corte y la cuenta de memoria.

## D-376 — Los enlaces pasan a ser una sección de Iridium para todos los proyectos, con historial

- **Fecha:** 2026-12-21
- **Ámbito:** Enlaces
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El plugin «Enlaces» (T-283) junta los enlaces que copiás y los asigna a un proyecto, pero vive dentro del proyecto Iridium: la IA de los otros proyectos no los ve, el resumen es corto y lo que se borra se pierde. Propusiste una sección de base (T-297); en Q-536 elegiste el camino.

**Opciones consideradas:**
1. A) Sección propia de Iridium que reemplaza al plugin: un solo lugar con historial que leen todos los proyectos; unas tres iteraciones (elegida)
2. B) Solo una herramienta del conector sobre el plugin: rápido, sin historial ni etiquetas comunes
3. C) Dentro de Ideas, en «Para revisar» de cada proyecto: sin sección nueva, pero sin lugar para lo que no tiene proyecto ni búsqueda entre todos

**Decisión:** Enlaces es una sección del inicio de Iridium: captura como el plugin, cada enlace tiene su ficha (resumen de mediana intensidad, etiquetas comunes, uno o varios proyectos, nota), un estado que incluye absorbido y descartado sin borrarse, aviso si un enlace vuelve, y una herramienta del conector para que la IA de cada proyecto lea los suyos. El plugin se retira con sus enlaces mudados.

**Motivo:** Muchos enlaces son de otros proyectos y hoy su IA no los ve; con historial, un enlace descartado o ya usado no se vuelve a evaluar de cero.

**Consecuencias:** El frente sigue con la definición, la UX, el diseño técnico y unas tres iteraciones. Los datos quedan fuera del repo (D-082). Hay que decidir en la definición qué pasa con «Para revisar» de Ideas y el permiso de portapapeles pasa de un plugin a una sección de Iridium.

## D-377 — Enlaces: la definición aprobada, y lo pegado en Ideas va a Enlaces

- **Fecha:** 2026-12-21
- **Ámbito:** Enlaces
- **Hito o paso:** 2. Definición (Enlaces)
- **Estado:** vigente

**Contexto:** Q-537: aprobar `modulos/enlaces/definicion.md` (cinco estados, tipo + temas, varios proyectos por enlace, la IA puede marcar uno como usado; afuera el resumen automático y las copias de páginas) y elegir qué pasa con «Para revisar» de Ideas.

**Opciones consideradas:**
1. A) Un solo lugar (elegida): la búsqueda encuentra todos; más trabajo, porque Ideas cambia y hay mudanza
2. B) Ideas aparte: menos trabajo, pero dos lugares para lo mismo y la búsqueda no ve lo pegado en Ideas

**Decisión:** Definición aprobada tal como está. Un enlace vive en un solo lugar: pegar un enlace en Ideas de un proyecto lo anota en Enlaces, asignado a ese proyecto; «Para revisar» de Ideas muestra los enlaces por ver de ese proyecto; Revisar con la IA sigue igual y el enlace pasa a absorbido con la idea que salió. Los `Idea: enlace` que ya hay se mudan a Enlaces.

**Motivo:** Elegido por el usuario (Q-537 A): un enlace en un solo lugar y una sola búsqueda.

**Consecuencias:** La UX de Enlaces incluye cómo se ve «Para revisar» en Ideas; el diseño técnico, la mudanza de los `Idea: enlace` de cada proyecto (además de los del plugin) y qué queda en `trabajo.md`. Toca el frente Ideas: su UX › Para revisar cambia cuando se construya.

## D-378 — Los pedidos llegan al proyecto Iridium, sin el nombre del que pide en el repo

- **Fecha:** 2026-12-21
- **Ámbito:** Ideas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-540 (T-299): el usuario buscó en las Ideas del proyecto Iridium el pedido que había dejado la IA de otro proyecto, porque es ahí donde lo quiere: para verlo en el chat de Iridium y que la revisión del avance solo lo evalúe y prepare. D-374 los mandaba a las ideas sueltas para que el repo no nombrara otros proyectos (D-082).

**Opciones consideradas:**
1. A) Al proyecto Iridium, sin nombres en el repo (elegida): llega donde se trabaja y D-082 sigue valiendo; se pierde algo de contexto del otro proyecto
2. B) Al proyecto Iridium con el nombre y el texto tal cual: más simple, pero D-082 pasaría a tener una excepción
3. C) En las sueltas, vistos también desde Iridium: el repo no cambia, pero la revisión no los evalúa

**Decisión:** Reemplaza a D-374 en dónde llegan. Si en esta PC está el proyecto de Iridium (la carpeta de su código que Iridium ya conoce), pedir_a_iridium escribe el pedido en su docs/trabajo.md como `nueva` con `Idea: pedido`, sin `De:`; el nombre del proyecto que pidió se guarda en los datos de Iridium de esta PC, fuera del repo, y Ideas sigue mostrando «Pedido de …». La herramienta le pide a la IA que escriba sin nombrar su proyecto, y la revisión del avance solo, al evaluarlo, saca el nombre si se le escapó. Sin el proyecto de Iridium en la PC (quien recibe una versión compartida), siguen yendo a las ideas sueltas, como en D-374. El pedido que ya estaba en las sueltas se pasa a mano.

**Motivo:** Elegido por el usuario (Q-540 A).

**Consecuencias:** Cambian la herramienta pedir_a_iridium, la lectura de Ideas (el nombre sale de los datos de la PC), el framework (SKILL.md › Dónde estás y › El trabajo) y la revisión del avance solo (sacar el nombre). Si se cambia la carpeta del código de Iridium, los pedidos van a la nueva.

## D-379 — Enlaces se guarda en la carpeta Ideas, con Iridium como único escritor

- **Fecha:** 2026-12-22
- **Ámbito:** Enlaces
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El diseño técnico de Enlaces (T-297): la definición (D-377) dejó para este paso dónde se guardan los enlaces, cómo escribe la IA y cómo se nombra un proyecto para que no quede huérfano.

**Opciones consideradas:**
1. En los datos de Iridium (%APPDATA%): lo más simple, pero ahí lo que se pierde no se respalda
2. En la carpeta Ideas (elegida): viaja con el respaldo de la carpeta Iridium y queda fuera de todo repo (D-082)
3. Un archivo por enlace: sin choques al escribir, pero miles de archivos para buscar

**Decisión:** Un solo archivo, `enlaces.json`, en la carpeta Ideas. Lo escribe solo el proceso principal de Iridium: la pantalla por el puente y la IA por tres herramientas del conector (`enlaces_buscar`, `enlace_ficha`, `enlace_marcar`); nadie lo edita a mano. Lo que tocó el usuario queda marcado y la IA no lo pisa. Cada proyecto de un enlace se guarda por su carpeta y su nombre; si la carpeta ya no está y un solo proyecto tiene ese nombre, se vuelve a emparejar solo. La IA de un proyecto ve solo los enlaces de ese proyecto, sin los nombres de los otros; la del inicio ve todos.

**Motivo:** Los enlaces con su nota y su historial son del usuario y vale la pena respaldarlos; un solo escritor hace que «la IA no pisa lo tuyo» sea una regla del código; con 5000 enlaces el archivo pesa unos 3 MB y se busca en memoria al instante. Lo que la IA de un proyecto escribe puede ir a su repo (D-082).

**Consecuencias:** Sin el conector la IA no ve los enlaces. `05-arquitectura.md` suma la entidad Enlace y el conector pasa a escribir también fuera del proyecto (en Enlaces). Si pasa de unos 20 000 enlaces, se parte el archivo por año. Detalle: `modulos/enlaces/diseno-tecnico.md`.

## D-380 — Los enlaces de Ideas se mudan sin borrar su T-n

- **Fecha:** 2026-12-22
- **Ámbito:** Enlaces
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** D-377: los `Idea: enlace` que ya hay en Ideas se mudan a Enlaces. Faltaba qué queda en cada `trabajo.md`.

**Opciones consideradas:**
1. Borrarlos del trabajo.md: queda limpio, pero otras ideas los citan en su Origen: y esas citas quedarían rotas
2. Pasarlos a hecho con «pasó a Enlaces» (elegida): las citas siguen andando y nada se pierde

**Decisión:** La mudanza copia cada `Idea: enlace` (de cada proyecto y de las sueltas) a Enlaces con su estado, su título y su nota, asignado a su proyecto, y pasa a `hecho` los que no estaban cerrados con «Hecho el AAAA-MM-DD: pasó a Enlaces.». Ideas deja de mostrar los `Idea: enlace` y pegar una dirección ya no crea un T-n. La mudanza es repetible sin duplicar y no toca los datos del plugin hasta que se borra, después de la prueba.

**Motivo:** Un enlace en un solo lugar (D-377) sin romper las citas que ya existen.

**Consecuencias:** `Idea: enlace` queda como un valor de antes: el control lo sigue aceptando y el framework dice que lo nuevo va a Enlaces. Se construye en EN-I3.

## D-381 — Un comentario de la Revisión no guarda nombres de otros proyectos ni la carpeta de proyectos

- **Fecha:** 2026-12-22
- **Ámbito:** Revisión de la app
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-301: la línea «Elemento» de un R-n copia el texto de la pantalla, y en Iridium ese texto trae los nombres de otros proyectos (la barra de proyectos, la Bandeja, el último arranque) y a veces la carpeta de proyectos (un comando que se ve en el chat). Quedaban en el repo y rompían D-082.

**Opciones consideradas:**
1. Solo en el repo de Iridium: deja la regla atada a D-082, pero los demás proyectos también se publican con el repaso de privacidad
2. Sin mirar los documentos propios: más simple, pero cambiaba palabras de Iridium como el nombre de una sección (probado con las carpetas reales de la PC)
3. También el texto del usuario: más completo, pero cambia lo que pidió

**Decisión:** Al recibir un comentario, Iridium cambia en el texto del elemento y en su selector los nombres de los otros proyectos (carpeta y nombre de su ficha) por «un proyecto», y la carpeta de proyectos por «…». Palabra entera, sin mayúsculas en el texto y con las exactas en el selector (una clase no es un proyecto); los nombres de menos de tres letras no se tocan. Un nombre que el proyecto que recibe ya escribe en la prosa de sus documentos (AGENTS.md, estado, trabajo, decisiones, scripts, definición, UX, arquitectura) es una palabra suya y queda: hay carpetas que se llaman como una sección de Iridium. Vale para todo proyecto, no solo Iridium, como el repaso de privacidad (D-304). Lo que escribe el usuario en el comentario queda como lo escribió. Los 17 comentarios de este repo que los tenían, limpiados.

**Motivo:** El elemento es solo una pista para que la IA encuentre lo comentado: «un proyecto» la conserva sin el nombre. Las palabras del usuario son suyas y cambiarlas cambiaría lo que pidió.

**Consecuencias:** La captura (R-n.png) puede mostrar nombres en la imagen: no se toca. Si un proyecto nuevo se llama como una palabra que el proyecto no tiene en sus documentos, esa palabra se cambia en el elemento (la captura y el selector siguen ahí para ubicarlo). Código: core/revision/comentario.ts (sinOtrosProyectos, nombresQueNoUsa, sinCarpetaDeProyectos) y app/revision/recibir.ts (nombresAQuitar); pruebas en tests/t301-revision-sin-otros-proyectos.test.ts.

## D-382 — La UX de Enlaces, aprobada como está: al final de la barra del inicio con Ctrl+6

- **Fecha:** 2026-12-22
- **Ámbito:** Enlaces
- **Hito o paso:** 4. UX del frente Enlaces
- **Estado:** vigente

**Contexto:** Q-539: la UX de Enlaces (`modulos/enlaces/ux.md`) con sus cinco maquetas, sobre lo ya aprobado (D-376, D-377).

**Opciones consideradas:**
1. Aprobarla así (elegida): usa las piezas de siempre y se parece a Ideas; Enlaces al final de la barra con Ctrl+6, sin cambiar los atajos de siempre
2. Enlaces al lado de Ideas (Ctrl+4): más cerca de Ideas, pero la Biblioteca y la Tienda corren un número y hay que reaprender dos atajos
3. Volver a pensarla: corregir las maquetas antes de construir

**Decisión:** La UX de Enlaces va como está escrita en `modulos/enlaces/ux.md` y sus maquetas: al final de la barra del inicio con Ctrl+6; un solo campo busca o, si se pega una dirección, la anota; el proyecto se filtra con un selector; cada enlace se abre en su lugar con su ficha; uno que ya estaba se resalta y uno del historial avisa con su fecha y su porqué; en Ideas de un proyecto, «Para revisar» muestra los por ver de Enlaces y los enlaces ya no van a «Hechas».

**Motivo:** Usa las piezas de siempre, se parece a Ideas y no cambia ningún atajo que el usuario ya usa.

**Consecuencias:** La construcción empieza (EN-I1 a EN-I3, sola). `04-ux.md` › Principios de interacción suma Ctrl+6 al construir. Si se cambia el lugar en la barra, cambian el atajo y las guías de Ajustes.

## D-383 — Una idea evaluada lleva la recomendación de la IA: aprobar o rechazar, con su porqué

- **Fecha:** 2026-12-22
- **Ámbito:** Ideas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario pidió en el chat (2026-12-22) que la IA recomiende aprobar o rechazar las ideas sin evaluar y que Iridium muestre la recomendación en las ya revisadas. La evaluación decía qué haría falta, pero no qué conviene, y en las ideas del usuario ni siquiera se veía al abrirlas.

**Opciones consideradas:**
1. Una línea propia debajo de la evaluación, «Recomendación: aprobar — por qué» (elegida): se lee en el archivo y Iridium la muestra
2. Un campo más en la línea de datos: el porqué no entra y la línea ya es larga
3. Una tercera salida, «esperar»: más matices, pero deja la idea otra vez sin respuesta

**Decisión:** Toda idea `nueva` ya evaluada lleva una línea `Recomendación: aprobar — por qué` o `Recomendación: rechazar — por qué`. Ideas la muestra con la estrella en el renglón y, al abrirla, con el porqué y la evaluación, mientras la idea esté sin evaluar. Aprobar o rechazar sigue siendo solo del usuario. En un enlace, aprobar es revisarlo y rechazar es dejarlo.

**Motivo:** Con dos salidas y un porqué, el usuario decide de un vistazo; si algo le falta antes, el porqué lo dice.

**Consecuencias:** El framework la pide en la revisión del avance solo, que también se la suma a las ideas evaluadas de antes; el control marca una mal escrita. Sin novedad del framework: a un proyecto sin ideas evaluadas no le pide nada ni le gasta una sesión. La app del celular todavía no la muestra.

## D-384 — Las ideas se comentan en su lugar, y la IA responde ahí

- **Fecha:** 2026-12-22
- **Ámbito:** Ideas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario pidió en la Revisión (R-218) poder comentar una idea y que el comentario quede allí, sin iniciar una conversación. Hasta ahora lo único era Hablar de esta idea, que la cita en el chat.

**Opciones consideradas:**
1. Una línea con fecha al final de la idea en `trabajo.md`, y la respuesta de la IA debajo (elegida): la IA la lee junto con la idea y viaja con ella si se mueve de proyecto
2. Un archivo de comentarios por idea: admite textos largos con formato, pero la IA tiene que ir a buscarlo aparte
3. Escribirlo en la nota de la idea: solo sirve en las del usuario y se mezcla con lo suyo

**Decisión:** Comentar guarda `Comentario el AAAA-MM-DD: …` en la idea, en un renglón, en cualquier estado y de quien sea. La IA responde con `Respuesta el AAAA-MM-DD: …`. Lo sin responder se le cuenta al abrir un chat del proyecto y lo toma la revisión del avance solo. Un comentario no aprueba ni rechaza.

**Motivo:** El usuario deja lo que piensa mientras lee y sigue; la IA lo resuelve cuando trabaja.

**Consecuencias:** La respuesta no es inmediata: para eso sigue Hablar de esta idea. Los saltos de línea del comentario se pierden. En las ideas sueltas del inicio el comentario queda guardado y pasa con la idea al moverla, pero la IA del chat general no recibe aviso. El celular no los muestra. Sin novedad del framework: no les pide nada a los proyectos que ya lo siguen.

## D-385 — El porqué de un rechazo es opcional y las rechazadas viejas se pliegan, no se borran

- **Fecha:** 2026-12-22
- **Ámbito:** Ideas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario pidió (T-248) que las ideas que rechace de ahora en más digan por qué, y que pasado un mes se archiven. Quedaba elegir si el motivo es obligatorio y qué es archivar; aprobó la idea con la recomendación de abajo.

**Opciones consideradas:**
1. Motivo opcional y plegar al final (elegida): rechazar sigue siendo un clic y no se pierde nada
2. Motivo obligatorio: siempre hay un porqué, pero frena rechazar varias seguidas
3. Sacar las viejas de la lista: más limpia, pero cuesta encontrarlas y la IA podría volver a proponerlas

**Decisión:** Rechazar es un clic y deja abierto un campo para decir por qué, sin obligar. Queda en `trabajo.md` como `Rechazada el AAAA-MM-DD: por qué`. Pasados 30 días del rechazo, la idea se pliega en «Rechazadas hace más de un mes», al final; las de antes, que no dicen cuándo se rechazaron, cuentan desde que se anotaron.

**Motivo:** El porqué le sirve al usuario y evita que la IA vuelva a proponer lo mismo; obligarlo haría más lento descartar.

**Consecuencias:** El framework le pide a la IA mirar las rechazadas antes de anotar una idea, y el control marca un rechazo mal escrito o que quedó en una idea que volvió. Las rechazadas de antes no piden motivo. El celular todavía no muestra el porqué ni las pliega.

## D-386 — El script de armar dice qué necesita de lo que git ignora, e Iridium lo lleva a la copia

- **Fecha:** 2026-12-22
- **Ámbito:** Abrir
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-302: de las cinco apps instaladas, una fallaba siempre al armarse en la copia aparte (D-324) y esperaba a que la IA terminara. En la copia faltaban las dependencias de cada parte del proyecto y dos carpetas que git ignora (un programa que se baja y un APK armado aparte).

**Opciones consideradas:**
1. Las dependencias las pone Iridium solo; lo demás lo dice el proyecto con `**Necesita:**` en su script de armar (elegida): exacto, y cada proyecto lo escribe una vez
2. Llevar a la copia todo lo que git ignora: sin nada que escribir, pero suma gigas de cosas armadas y puede colar una versión vieja
3. Armar siempre esa app en la carpeta del proyecto: llega tarde cada vez que una IA trabaja

**Decisión:** La 1. Lo que se lleva se copia, no se enlaza, para que un armado no cambie nada del proyecto. En la copia, un armado tiene hasta 30 minutos (en el proyecto, 10): el primero arranca de cero.

**Motivo:** Es lo único que anda para cualquier app sin adivinar qué hace falta.

**Consecuencias:** Un formato nuevo en `docs/scripts.md`, con su lector, su control y su novedad del framework. Los proyectos lo suman al ponerse al día. El log de un armado que falló queda en `armado-fallado.log`, y la tarjeta dice qué espera la actualización.

## D-387 — Comentar en un plugin usa el F8 de siempre, y lo señalado va al proyecto del plugin
**Fecha:** 2026-12-22 · **Frente:** Plugins · **Origen:** T-300 (la primera de sus partes)

**Contexto:** El pedido daba dos caminos: una función `$.comentar` que cada plugin llama, o que F8 ande sobre un plugin. La vista propia de un plugin corre encerrada (su sesión, sin red), donde la extensión de la Revisión no entra; y un panel de piezas lo dibuja Iridium, así que F8 ahí mandaba el comentario a Iridium y no al proyecto.

**Opciones:** 1. F8 en cualquier plugin, sin que el plugin haga nada. 2. `$.comentar`, con un botón que escribe cada plugin. 3. Las dos.

**Decisión:** La 1, con un botón **Comentar** en la cabecera de todo plugin con código. El plugin puede ponerle nombre a lo suyo con `data-ref`, y el comentario lo dice. El comentario lleva `**Plugin:**`.

**Motivo:** Anda en los plugins que ya existen, se usa igual que en las maquetas y las apps, y un plugin no gana ningún permiso nuevo.

**Consecuencias:** De qué plugin y proyecto es lo dice Iridium, no la página: un plugin no puede mandar un comentario a otro proyecto ni prender el modo comentar solo. Lo que un plugin dibuja en un `canvas` se señala entero, sin sus partes; si uno lo necesita, se suma `$.comentar`.

## D-388 — Una conversación nueva desde el celular pasa a ser la de la PC también

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I8
- **Estado:** vigente

**Contexto:** T-320: desde el celular no se podía abrir un chat nuevo. AN-I6 lo había dejado escribiendo solo en la conversación de ahora, para no cambiar la que tiene abierta la ventana de la PC.

**Opciones consideradas:**
1. La nueva reemplaza a la de ahora en los dos lados, como Nueva en la PC (elegida): sigue habiendo una sola conversación por proyecto, y la de antes queda en el reloj
2. Una conversación aparte, solo del celular: la ventana de la PC no cambia, pero habría dos IA en la misma carpeta y dos hilos que seguir

**Decisión:** La primera. No corta nunca un turno: con la IA trabajando no se abre. Vuelve al modelo preferido, como en la PC.

**Consecuencias:** Si en la PC estabas leyendo la conversación de antes, al empezar una desde el celular la ventana pasa a la nueva. Seguir una conversación vieja desde el celular sigue sin estar; se mira al comparar el celular con la PC (T-320).

## D-389 — Las ideas se abren y se deciden también desde el celular; si cambiaron en la PC, queda lo de la PC

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I9
- **Estado:** vigente

**Contexto:** T-320: el celular mostraba solo el título de cada idea, y aprobarla, rechazarla o comentarla quedaba en la PC. Sin la PC, lo que se decide espera en el celular y mientras tanto la idea puede cambiar.

**Opciones consideradas:**
1. Mandar cada decisión con el estado que tenía la idea al tomarla, y no pisar si cambió (elegida): nada se pierde sin aviso; en ese caso raro hay que decidir de nuevo
2. Que gane siempre lo último que llega: más simple, pero una decisión vieja del celular podría deshacer una nueva de la PC
3. Decidir solo con la PC a mano: sin choques, pero no sirve en la calle

**Decisión:** La primera, por la misma cola En espera de las respuestas. Rechazar es un toque y el porqué se ofrece después, como en la PC. Una hecha solo se lee y se comenta. Corregir el texto, borrarla, moverla y hablar de ella siguen en la PC.

**Consecuencias:** Cambia lo que decía `modulos/android/ux.md` › Ideas. Una Iridium de antes no sabe abrirlas: con ella la lista queda como estaba. Las fotos no se guardan en el celular: sin la PC se lee la nota y no se ven.

## D-390 — Una respuesta del celular lleva fotos y corregirla no pierde las que ya tenía; el chat llega con su formato hecho en la PC

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I10
- **Estado:** vigente

**Contexto:** T-320: en el celular una pregunta nombraba sus maquetas sin mostrarlas, una respuesta no llevaba fotos (y corregir desde ahí una que tenía imágenes las borraba) y el texto de la IA llegaba sin formato.

**Opciones consideradas:**
1. Las imágenes que ya estaban en la PC se cuentan y se pueden quitar todas juntas (elegida): nada se pierde sin querer y no se bajan de nuevo; no se ven en el celular
2. Mostrarlas con miniatura y quitarlas de a una: más completo, con más datos en cada pregunta y más pantalla para un caso raro
3. El formato del chat, armado en el celular: suma ahí otro lector de texto, que puede verse distinto del de la PC

**Decisión:** Hasta cinco fotos nuevas por respuesta, guardadas en la PC como una imagen pegada en su Bandeja y solo si la respuesta no cambió mientras tanto. Las de antes se conservan salvo que se quiten. El texto con formato lo arma la PC con lo mismo que usa su conversación. Las fotos elegidas y no mandadas se recuerdan hasta cerrar la app.

**Motivo:** El celular muestra lo mismo que la PC sin duplicar cómo se arma, y una corrección apurada no borra nada.

**Consecuencias:** Con una Iridium de antes, el celular no ofrece fotos, no abre las maquetas citadas y muestra el chat en texto. En una conversación anterior las preguntas solo se leen.

## D-391 — En el celular se elige el modelo, se ve el uso y se sigue una conversación anterior o la de un frente; la que se sigue pasa a ser la de ahora también en la PC

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I11
- **Estado:** vigente

**Contexto:** T-320, el tercer punto de lo que le falta al celular. Las conversaciones anteriores solo se leían desde ahí para no cambiar la que tiene abierta la PC.

**Opciones consideradas:**
1. Seguir una anterior la vuelve la de ahora en los dos lugares (elegida): una sola conversación por proyecto, como ya hace Nueva (D-388); la ventana cambia aunque no estés delante
2. Que el celular tenga su propia conversación de ahora: la PC no cambia, pero dos conversaciones del mismo proyecto podrían trabajar a la vez sobre los mismos archivos
3. Dejarlas solo para leer: nada cambia solo, y hay que ir a la PC para retomar un tema

**Decisión:** Seguir una anterior la abre también en la ventana de la PC, sin cortar un turno ni mandar nada: con la IA trabajando o con un mensaje en cola, dice por qué no se puede. El modelo elegido vale desde el próximo mensaje y se ve en la ventana; uno de la otra IA deja una conversación nueva en blanco con ese modelo, como en la PC (D-241). El uso muestra el mismo detalle que la PC. Un frente en paralelo se abre desde el reloj y se le escribe sin tocar la del proyecto.

**Motivo:** El celular y la PC muestran siempre lo mismo y nunca hay dos IA del mismo chat trabajando a la vez.

**Consecuencias:** Cambia lo que decía `modulos/android/ux.md`: las anteriores ya no son solo para leer. La de un frente terminado sigue siéndolo. Escribirle a un frente que avanzaba solo lo vuelve del usuario, como en la PC. Con una Iridium de antes no aparece nada de esto.

## D-392 — Desde el celular se frena lo que avanza solo y se apaga el avance de un proyecto: es el mismo interruptor de la PC, y apagar no corta lo que ya trabaja

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I12
- **Estado:** vigente

**Contexto:** T-320, el cuarto punto de lo que le falta al celular. Lo que avanzaba solo se veía, solo lo de hoy, y para frenarlo o apagarlo había que ir a la PC.

**Opciones consideradas:**
1. Frenar y apagar por separado (elegida): Frenar corta lo de ahora y el interruptor decide si toma otro paso; son dos toques para parar del todo
2. Un solo botón que frena y apaga: es un toque, pero para saltear un paso habría que volver a prenderlo después
3. Llevar también el interruptor general de la PC: apaga todos los proyectos desde el celular, y es fácil dejarlo apagado sin querer

**Decisión:** El interruptor es el de Ajustes › Este proyecto, el mismo en los dos lugares. El general de la PC solo se avisa si está apagado. Apagar no corta el paso que trabaja; Frenar sí, sin pedir confirmación, en la carpeta del proyecto y en sus copias en paralelo, y nunca una conversación del usuario. Sin la PC no se toca nada ni queda en espera. Los 7 días anteriores viajan con el proyecto y se leen también sin la PC.

**Motivo:** Hace lo mismo que la PC, y una orden de frenar que llega horas después cortaría otra cosa.

**Consecuencias:** Después de frenar, con el avance prendido, puede tomar otro paso; la pantalla lo dice. Los días anteriores no cuentan los armados de apps, que Novedades de la PC sí muestra. Con una Iridium de antes no aparece nada de esto.

## D-393 — Lo del celular se comprueba en un Android emulado en la PC, y al usuario le queda solo lo que es su ojo o su teléfono

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario tenía cinco pruebas del celular esperando y preguntó si se podía simular para que las hiciera el evaluador. Hasta ahora se probaba en un navegador del tamaño de un teléfono, que no tiene gesto Atrás, cámara, permisos ni instalación.

**Opciones consideradas:**
1. El emulador oficial de Android, sin ventana (elegida): corre el mismo APK que se instala en el celular; ocupa unos 6 GB en el disco C y tarda cerca de un minuto en prender
2. Seguir con el navegador: es más rápido, pero no ve lo que es de Android
3. Manejar el celular del usuario por cable: es el aparato real, pero lo ocupa y depende de tenerlo enchufado

**Decisión:** Las pantallas se siguen probando en el navegador, que es rápido, y lo que es de Android (Atrás, la cámara, los permisos, los enlaces, instalar) en el teléfono emulado de `tools/telefono.ts`, que arranca de cero cada vez. El evaluador lo usa en toda iteración que toque `movil/`.

**Motivo:** En su primer uso mostró que Atrás cerraba la app desde cualquier pantalla, algo que cinco informes habían dado por bueno en el navegador.

**Consecuencias:** Vive en `%LOCALAPPDATA%\IridiumEmulador`, fuera del repo; borrar esa carpeta lo saca entero y la herramienta lo vuelve a bajar. No reemplaza el teléfono del usuario para lo que depende de su marca (el ahorro de batería), su Wi-Fi o su gusto.

## D-394 — El tamaño del contexto es la ventana con la que Claude Code resume, aprendida de cada modelo cuando contesta

- **Fecha:** 2026-12-23
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-325: con Haiku 5.5 la PC mostraba el contexto sobre 1M en una conversación y sobre 400k en otra. Medido el 2026-12-23 con Claude Code 2.1.355: hasta que el modelo termina su primera respuesta en una sesión, `getContextUsage` da el límite del modelo (1M); después, la ventana con la que trabaja (400k, resume cerca de los 367k). Una sesión sin mensajes o una retomada sin mandar nada dan siempre el límite. Con Opus 5.6 y Sonnet 5.6 las dos cosas son 1M.

**Opciones consideradas:**
1. Recordar la ventana que dice cada modelo después de contestar (elegida): es la cierta y no gasta uso; la primera vez con un modelo hay que esperar una respuesta
2. Seguir preguntándole a una sesión vacía: da un número enseguida, pero con Haiku es el equivocado
3. Escribir en Iridium la ventana de cada modelo: anda desde el principio, pero queda vieja cuando Claude Code la cambia

**Decisión:** Iridium aprende la ventana de cada modelo cuando termina una respuesta y la recuerda en `ventanas-contexto.json`; se corrige sola en cada turno. La usan el contexto en vivo, el del final y el de una conversación guardada. Un turno detenido o que falla antes de una respuesta entera no enseña nada. Si un modelo todavía no contestó en Iridium, el contexto en vivo espera a su segunda respuesta y el de una conversación guardada no se muestra.

**Motivo:** De ese número sale cuándo conviene un chat nuevo: con el límite, Haiku parecía tener más del doble del lugar que tiene.

**Consecuencias:** La primera vez que se usa la versión nueva, una conversación hecha afuera de Iridium no muestra su contexto hasta que ese modelo conteste una vez. Un turno sin respuesta con un modelo que nunca contestó todavía muestra el límite. Si Claude Code cambia cómo lo informa, se revisa `src/main/motor/ventanas.ts`.

## D-395 — El tipo de proyecto sin hitos se llama Espacio y muestra primero lo que falta

- **Fecha:** 2026-12-23
- **Ámbito:** Tipos de proyecto
- **Hito o paso:** 7
- **Estado:** vigente

**Contexto:** T-278: los proyectos que no terminan en una app llevaban hitos inventados. Faltaban el nombre (Q-550) y qué ocupa el lugar de los hitos (Q-551).

**Opciones consideradas:**
1. El nombre: Espacio (elegida), Mantenimiento o Tareas
2. Lo que se ve: lo que falta (elegida), lo que se hizo por mes, o Frentes como hoy sin los hitos

**Decisión:** El tipo se llama Espacio. La sección Frentes pasa a llamarse Trabajo y muestra lo que te espera, lo de ahora, lo que falta y lo último hecho; la tarjeta dice «3 por hacer». Los frentes se pueden seguir usando, sin depender de los hitos.

**Motivo:** Lo eligió el usuario en Q-550 y Q-551: Espacio sirve para cualquiera de estos proyectos y la sección contesta qué sigue apenas se abre.

**Consecuencias:** Se construye como está en `modulos/tipos/sin-hitos.md`, en un solo cambio con el framework, los lectores y el control (D-086). La sección Trabajo tiene que mostrar también los frentes de un Espacio que los use.

## D-396 — Los frentes en el celular van dentro de Pendientes, solo para mirar, y salen de la misma lista que la PC

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I15
- **Estado:** vigente

**Contexto:** T-320, el quinto punto de lo que le falta al celular. Para saber qué sigue en cada frente y qué espera había que ir a la PC.

**Opciones consideradas:**
1. Un botón «Ver los frentes» debajo de Ahora, en Pendientes (elegida): está al lado de lo que ya dice qué se hace, y la barra de abajo sigue con cuatro; es un toque más
2. Una quinta sección en la barra de abajo: está siempre a mano, pero los nombres quedan apretados y es algo que se consulta de vez en cuando
3. Dejar también cambiar cosas (el orden, si un frente avanza solo): evita ir a la PC, pero se toca sin querer y necesita otra ronda de diseño

**Decisión:** La opción 1. Se ven los mismos frentes, en el mismo orden y con el mismo «lo que sigue» que en la PC, y el camino de cada uno. Lo único que se toca son las preguntas, para contestarlas.

**Motivo:** Lejos de la PC hace falta saber qué sigue y qué te espera; ordenar el trabajo se hace mejor con la pantalla grande.

**Consecuencias:** El orden y el resumen de los frentes se calculan en un solo lugar para la PC y el celular: un cambio vale para los dos. Mientras están a la vista, el celular los vuelve a pedir cada 15 segundos. Con una Iridium de antes el botón no aparece.

## D-397 — El chat general se abre desde Proyectos en el celular y es la misma pantalla del chat de un proyecto, sin Continuar

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I16
- **Estado:** vigente

**Contexto:** T-320, el sexto punto de lo que le falta al celular. La conversación que en la PC está al lado de la grilla, para ideas sueltas y varios proyectos a la vez, solo se podía usar en la PC.

**Opciones consideradas:**
1. Una fila aparte arriba de la lista de Proyectos (elegida): queda donde está en la PC, al lado de los proyectos, y la barra de abajo sigue con cuatro; ocupa el lugar de un proyecto
2. Una quinta pestaña abajo: siempre a mano, pero los nombres quedan apretados
3. Un botón dentro de Ideas: está cerca de anotar, pero no se encuentra para preguntar por varios proyectos

**Decisión:** La opción 1. Es la misma conversación que la de la PC y la misma pantalla que el chat de un proyecto, con su cola, el reloj, el modelo y el uso. No ofrece Continuar, porque ahí no hay un próximo paso que seguir, y no se muestra como un proyecto en ningún otro lado.

**Motivo:** Se encuentra donde ya se busca en la PC, y lo que mejore en un chat vale para los dos.

**Consecuencias:** Con una Iridium de antes, o sin la carpeta del chat general, la fila no aparece. Donde no hay Continuar, en la PC y en el celular, los avisos de un turno cortado dicen que se retoma al escribirle de nuevo.

## D-398 — Ningún frente queda quieto sin que alguien vuelva a mirar por qué

- **Fecha:** 2026-12-23
- **Ámbito:** Frentes, framework y control
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario volvió a ver frentes sin nada que vaya solo y sin nada en la Bandeja (ya había pasado: D-283, D-361). Medido con los lectores de Iridium en todos los proyectos: Agentes esperaba «diez respuestas más» y ya había quince, pero la condición está en palabras y nadie la volvía a mirar; Android tenía dos pasos sin `sola` ni pregunta tapados por uno `depende`, y un `depende` «cuando quieras»; otro proyecto tenía un frente parado por una pregunta que solo se veía en otro frente.

**Opciones consideradas:**
1. Corregir solo las rutas que están mal hoy: vuelve a pasar
2. Que el control prohíba `depende` sin un código comprobable: hay esperas reales que no tienen código (un juego de verdad, reiniciar la PC)
3. Que la revisión del avance solo vuelva a mirar los frentes quietos cada semana, y cerrar los huecos del control: elegida

**Decisión:** Un frente quieto (le queda algo, nada va solo y ninguna pregunta espera) entra en la revisión del avance solo, que comprueba si lo que espera ya pasó; si sigue esperando, se vuelve a mirar a la semana. El control marca además un `depende` que espera al usuario, un paso sin marca detrás de un `depende` y un paso que solo nombra preguntas ya procesadas. En Frentes, un frente parado por una pregunta de otro la muestra, y un paso `depende` ya no tapa la pregunta que espera.

**Motivo:** Lo que está escrito en palabras solo se comprueba leyéndolo: una regla del control no alcanza, hace falta que alguien vuelva a mirar.

**Consecuencias:** Una revisión chica por semana en cada proyecto con un frente quieto, con el avance solo prendido. Una pregunta que espera un paso de otro frente cuenta en los dos en Frentes; en la Bandeja sigue una sola vez. Los demás proyectos reciben la novedad del framework. `compartido/frentes.ts` › `quieto`, `app/mapa.ts` › `revisionDe`, `core/control/ruta.ts`.

## D-399 — La parte de juegos son ocho entradas por tema, con lo que ya se midió

- **Fecha:** 2026-12-23
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I13
- **Estado:** vigente

**Contexto:** D-228 dejó la parte de juegos para cuando hubiera un juego de verdad. Ya hay uno en marcha, en la UX, con un borrador que se juega, dos motores comparados y varias pruebas medidas. Faltaba decidir cómo se guarda eso para el próximo juego.

**Opciones consideradas:**
1. Una sola guía larga de juegos: un lugar solo, pero se lee entera cada vez y pasa el tope de una entrada
2. Una entrada por tema, cada una para el momento en que hace falta: elegida
3. Esperar a que el juego termine: más completo, pero el próximo juego empezaría de cero

**Decisión:** Ocho entradas en `juegos/`: el borrador jugable, el motor, el mundo, la historia y los personajes, el arte, el sonido y la tensión, la fluidez y el guardado, y las pruebas con un jugador automático (la única receta). Valen solo para proyectos de tipo juego. Dicen qué se probó, en qué motor y qué no; no nombran el juego del que salen (D-082). El framework manda a ellas cuando el proyecto es un juego, también desde las referencias de los hitos 2, 3, 5 y 7.

**Motivo:** Cada tema se necesita en un hito distinto y así se paga solo el que se lee. Lo medido sirve aunque el juego no esté terminado, si se dice hasta dónde llega.

**Consecuencias:** Salen de un solo juego, en primera persona, realista y para PC: un juego 2D, para el celular o entre varios tiene poco acá, y las entradas lo dicen o no lo tratan. Sin novedad del framework: ningún proyecto tiene que cambiar nada. Qué hitos recorre un juego sigue siendo de Tipos de proyecto (T-154), que ya puede empezar.

## D-400 — Una app Tauri con datos privados elige qué manda F8 y puede apagarlo

- **Fecha:** 2026-12-23
- **Ámbito:** Revisión
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El ayudante de Electron deja comentar sin captura y sin el texto del elemento, y apagarse con la app abierta (D-073); el de Tauri (D-320) mandaba siempre todo. Una app instalada con contenido privado se quedó sin F8 por eso (T-319).

**Opciones consideradas:**
1. Las mismas opciones que en Electron, elegidas por la app en su código (elegida): cada app sabe qué es privado
2. Que Iridium quite la captura y el texto al recibirlos: no toca las apps, pero lo privado ya salió de la app y queda en la cola

**Decisión:** `iridium_revision::con(Opciones { captura, texto_elemento, prendida })` en lugar de `init()`, que sigue igual, y `iridium_revision::prender(&app, si)` para prenderlo y apagarlo sin reiniciar. Lo que no se permite se saca antes de mandarlo y antes de guardarlo en la cola; lo que esperaba en la cola de antes se limpia al abrir. Apagado, el lado de Rust no contesta nada y F8 le queda a la app. `extension/tauri/capacidades.json` dice qué sabe hacer el Iridium instalado: si le falta algo de lo que la app pide, F8 no se prende.

**Motivo:** Ante la duda no sale nada privado: un Iridium viejo que no conoce las opciones mandaría el texto igual.

**Consecuencias:** El archivo de Rust pasa a la versión 2: las apps que ya tienen F8 siguen andando sin cambiar nada, y la que quiera las opciones lo vuelve a copiar. El selector, la dirección de la página y los componentes se mandan igual, como en Electron. Lo escrito a medias en la tarjeta queda en la ventana hasta cerrarla. Pruebas: `tests/e2e/d320-tauri.spec.ts`, con la app Tauri de prueba abierta fuera de la vista.

## D-401 — Lo que se comparte desde otra app abre Anotar ya lleno, y nada se guarda hasta tocar Guardar la idea

- **Fecha:** 2026-12-23
- **Ámbito:** Android
- **Hito o paso:** AN-I17
- **Estado:** vigente

**Contexto:** T-9 y `modulos/android/definicion.md` › Should: mandar a un proyecto una foto, un enlace o un texto desde otra app del celular. Faltaba decidir qué pasa al elegir Iridium en el menú Compartir y a dónde va un enlace, que desde D-377 vive en Enlaces.

**Opciones consideradas:**
1. Abrir Anotar con lo compartido puesto (elegida): se elige el proyecto y se puede sumar una línea; son dos toques más
2. Guardarlo solo en el último proyecto, sin abrir nada: es lo más rápido, pero cae en el proyecto equivocado sin que se note
3. Mostrar cada proyecto como un destino en el menú de Android: ahorra elegirlo adentro, pero Android muestra pocos y cambia su orden

**Decisión:** La opción 1, con la pantalla Anotar que ya existe y el último proyecto usado primero. Un enlace solo queda para revisar en ese proyecto, igual que al pegarlo en Ideas de la PC, y Anotar lo dice antes de guardar; con una foto es una idea que lo nombra. Al guardar, un cartel de Android dice dónde quedó. Van textos, enlaces y hasta cinco fotos; los demás archivos son de T-8.

**Motivo:** Elegir el proyecto es lo único que Iridium no puede adivinar, y la misma pantalla y la misma cola En espera sirven sin nada nuevo que aprender.

**Consecuencias:** La regla que dice si lo escrito es una idea o un enlace es una sola para la PC y el celular (`compartido/anotado.ts`). Lo que llega de otra app es de afuera: solo se leen fotos prestadas, nunca un archivo por su ruta ni lo que guarda Iridium. Otra cosa compartida encima de una idea a medio escribir no la pierde.

## D-402 — Lo que nombra la IA en el chat se ve debajo del renglón, solo si es de la carpeta de esa conversación

- **Fecha:** 2026-12-23
- **Ámbito:** Núcleo (la conversación) y Android
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-322, de R-222: la IA cita `docs/…/captura.png` o una maqueta y en el chat se lee solo la ruta.

**Opciones consideradas:**
1. Que Iridium reconozca las rutas al mostrar el mensaje (elegida): anda con lo ya conversado, con Claude y con Codex, sin que la IA tenga que aprender nada
2. Pedirle a la IA que escriba sus capturas como imagen: depende de que se acuerde, y las conversaciones de antes no cambian

**Decisión:** La imagen o la maqueta (`docs/diseno/pantallas` y `versiones`) que nombra un renglón, entre comillas de código o suelta con su carpeta, va en chico debajo, a 140 px de alto, una vez por mensaje y hasta ocho por mensaje. Tocarla la abre en grande; la maqueta, viva. En el celular, la PC deja el lugar en el texto y la app pide cada una al verse, achicada. Lo que no está, no se puede dibujar o es de afuera del proyecto queda como su ruta. En Docs y la Bandeja no cambia nada.

**Motivo:** Ver la captura donde se la nombra es lo que pidió el comentario; el tope y lo chico evitan que el chat se vuelva un álbum.

**Consecuencias:** El chat general solo ve lo de su propia carpeta: una captura de un proyecto nombrada ahí queda como su ruta. La copia de un frente en paralelo muestra lo suyo; terminada, ya no están sus archivos. Una maqueta se pide por `imagen-doc://` y vuelve dibujada, nunca su HTML. El celular suma `GET /api/conversaciones/:id/imagenes/…` (app 0.25.1); una app de antes ve lo mismo que veía.

## D-403 — Un juego no lleva hitos: se trabaja por frentes que avanzan a la vez

- **Fecha:** 2026-12-24
- **Ámbito:** Tipos de proyecto
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-154: un juego recorría los hitos de una app hasta tener su variante. La IA propuso primero cinco etapas propias (idea, prototipos, porción jugable, producción y cierre); el usuario las descartó en el chat del 2026-12-24.

**Opciones consideradas:**
1. Los hitos de una app adaptados: poco cambio, pero ponen en fila lo que va a la vez
2. Etapas propias de un juego: ordenan, pero siguen siendo hitos
3. Solo frentes (elegida): cada área avanza a su ritmo y las dependencias se marcan donde existen

**Decisión:** Un proyecto de tipo juego no tiene hitos ni portones. Se trabaja por frentes (mapa, historia, modelos, sonido, clima…) que avanzan a la vez. Los hitos quedan para las apps y, con sus cambios, para las herramientas personales. Las maquetas siguen para las pantallas y para comparar opciones.

**Motivo:** Lo decidió el usuario: las partes de un juego se relacionan, pero pocas veces son consecutivas, sobre todo al principio.

**Consecuencias:** Cambia lo que D-212 dejaba para el juego (una variante de los hitos). Hasta construirlo, el framework sigue como está. Qué se muestra en lugar de los hitos se elige aparte; la propuesta, en `modulos/tipos/juego.md`.

## D-404 — El chat del proyecto coordina los frentes para que no se pisen

- **Fecha:** 2026-12-24
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario contó en el chat del 2026-12-23 que con muchos frentes a la vez se le hace difícil gestionarlos, y que el modelo de una sola conversación por proyecto le queda chico. Se miró Projects de Claude como referencia (`research/juegos-y-coordinador.md`).

**Opciones consideradas:**
1. Seguir como hoy: el usuario abre y cuida cada frente
2. Usar Projects de Claude: ya reparte en hilos, pero su documentación no menciona que se pueda usar desde Iridium
3. Un coordinador propio sobre lo que Iridium ya tiene (elegida)

**Decisión:** El chat del proyecto pasa a coordinar los frentes, en cualquier tipo de proyecto: con uno solo con trabajo lo hace él mismo; con varios, los organiza para que trabajen a la vez o por turnos, apoyado en el mecanismo del avance solo. Cuánto activa por su cuenta se elige aparte.

**Motivo:** El usuario pidió un coordinador para que las IA no se pisen el trabajo. Las copias, «Toca» y el enjambre ya resuelven partes de eso.

**Consecuencias:** Precisa D-224: sigue habiendo una conversación por frente, y los subagentes quedan para encargos cortos. Es la parte 7 de En paralelo; la propuesta, en `modulos/paralelo/coordinador.md`.

## D-405 — Si Codex no contesta, Iridium lo dice y vuelve a probar: no sigue con Claude

- **Fecha:** 2026-12-24
- **Ámbito:** OpenAI
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En otra PC se perdió la conexión con Codex y todo siguió con Claude (T-341, el chat del 2026-12-24). Iridium trataba «Codex no contesta» igual que «no hay Codex»: sacaba sus modelos sin decir nada y lo nuevo iba con Claude.

**Decisión:** Se distinguen tres casos: Codex sin cuenta, Codex que no está y Codex que no contesta. En el último queda lo elegido y lo que ya se sabía de él, Ajustes lo dice con Reintentar, el registro anota por qué e Iridium vuelve a probar solo (a los 5 s, 30 s, 2 min y después cada 5 min). Claude no espera a Codex más de 20 s al verificar, y la falla de Claude no esconde lo de Codex. Si Claude pierde la sesión, el aviso ofrece seguir con Codex en una conversación nueva.

**Motivo:** El usuario no quiere que Iridium dependa de Claude. Cambiar de IA sin decirlo gasta la otra cuenta y esconde el problema.

**Consecuencias:** Con Codex elegido y caído, un mensaje nuevo intenta con Codex y, si no puede, da error en vez de ir con Claude. El avance solo espera a que vuelva. Precisa D-317.

## D-406 — Un juego muestra solo sus frentes, sin nada en lugar de los hitos

- **Fecha:** 2026-12-24
- **Ámbito:** Tipos de proyecto
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Sin hitos (D-403), faltaba elegir qué contesta «¿cómo viene el juego?» (Q-568).

**Opciones consideradas:**
1. Lo próximo que se juega, con lo que le falta de cada frente (la recomendada)
2. Solo los frentes (elegida)
3. Una etapa suelta: probando, produciendo o cerrando

**Decisión:** Cada área con lo suyo y nada arriba.

**Motivo:** Lo eligió el usuario: «veremos más adelante si representa un problema, deja el registro por las dudas».

**Consecuencias:** Nadie avisa si las partes andan solas pero no se juntan en un juego. Si con el uso eso pasa, la salida ya pensada es la opción 1 (`modulos/tipos/juego.md` › Lo que falta elegir).

## D-407 — El Director dirige el proyecto: reparte encargos entre hilos y los arranca solo

- **Fecha:** 2026-12-24
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El usuario afinó el coordinador (D-404) en el chat del 2026-12-24 y contestó ahí Q-569, cuánto activa por su cuenta.

**Opciones consideradas:**
1. Propone y el usuario activa cada frente (la recomendada en Q-569): más control, espera si no está
2. Los arranca él y cuenta (elegida): ya es lo que hace el avance solo, con alguien que entiende qué manda
3. Depende de si el usuario está: dos comportamientos para entender

**Decisión:** El chat del proyecto es el Director, uno a la vez y renovable. Arranca los hilos (el nombre nuevo de los frentes) solo. El avance solo no elige más el paso: Iridium decide el proyecto, por candidatos o por la prioridad del usuario, y despierta a su Director cuando hay cambios que procesar. Lo que se usa de a uno (el motor, las pruebas grandes, la carpeta principal) va por turnos. Cada hilo está activo o pausado, a la vista, y se le puede hablar directo. Mientras la caché viva, el Director sigue en su chat o se resume; vencida, abre uno nuevo. Vale para todos los proyectos y se prende primero en el juego.

**Motivo:** Lo pidió el usuario: hablar con uno solo que conoce el conjunto, en vez de abrir y cuidar cada chat.

**Consecuencias:** Precisa D-404. La solución entera, con las decisiones que cambiarían al construirla, en `modulos/paralelo/director.md`; hasta entonces todo sigue como está.

## D-408 — La tarjeta de un proyecto dice solo qué es, su estado y su tipo, sin hito, frente ni «por hacer»

- **Fecha:** 2026-12-24
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-572 preguntaba qué dice el renglón de abajo de la tarjeta de un juego. El usuario contestó algo más radical, para todas las tarjetas, y en Q-565 dijo que «3 por hacer» no se muestra en la de un espacio.

**Opciones consideradas:**
1. Los nombres de los frentes en curso (la recomendada en Q-572): dice en qué se trabaja, pero suma ruido y se corta con muchos
2. Cuántos frentes hay en curso, o el último que se movió
3. Nada de eso, en ningún tipo de proyecto (elegida): para el estado de adentro se entra al proyecto

**Decisión:** La tarjeta de cualquier proyecto lleva su nombre, su descripción, su estado («en desarrollo») y su tipo (app, juego, espacio). No nombra el hito, el frente, el paso ni cuánto falta, tampoco al pasar el mouse. Vale también para la fila del proyecto en el celular. Quedan las señales de lo que pasa ahora o pide algo, que no son el estado de adentro: las preguntas por responder, la IA trabajando, la actualización de la app, los avisos y las novedades del framework, los enlaces por ver.

**Motivo:** Para el estado general alcanza con la etiqueta y el tipo; el estado de adentro se mira adentro.

**Consecuencias:** Reemplaza la parte de la tarjeta de D-395 («3 por hacer») y la elección de Q-572. Cambian la tarjeta, la fila del celular, sus pruebas y el framework, que dice en varios lados qué línea va a la tarjeta. Que las señales queden lo interpretó la IA: el usuario habló de hitos y frentes. Si también sobran, se sacan en el mismo lugar. La de la IA que avanza sola sigue diciendo en qué trabaja («Avanzando sola · …»), y el robot, qué puede tomar: es lo que pasa ahora, no el estado del proyecto. La tarjeta de una app ahora dice «· app», y la de una carpeta simple, ningún tipo.

## D-409 — La solución del Director va por etapas, y la papelera de las copias guarda un mes y hasta 20 GB

- **Fecha:** 2026-12-24
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-573 pedía el visto bueno de la solución del Director (`modulos/paralelo/director.md`). Al construir la primera etapa (T-340) faltaba fijar los números y los bordes de la papelera.

**Opciones consideradas:**
1. Aprobada entera, por etapas que sirven solas (elegida por el usuario, Q-573 A)
2. Aprobada solo hasta el ensayo del arma: más prudente, el Director tarda más

**Decisión:** Van las seis etapas de `director.md`, en orden, y se puede frenar en cualquiera. En la papelera: lo que git ignora de una copia que se cierra queda 30 días; entre todos los proyectos, hasta 20 GB. Al llegar al tope se borra lo más viejo de más de una semana y, si no alcanza, la copia no se cierra y Git lo dice. Descartar una copia también guarda lo ignorado. No se guarda lo que se vuelve a generar, los enlaces ni lo que el proyecto ya tiene igual. Ante la duda, se guarda.

**Motivo:** Git no tiene otra versión de esos archivos: perder uno es perder trabajo. Los números de la papelera los eligió la IA: un mes ya estaba en el informe y 20 GB alcanza para varias copias con modelos sin llenar el disco.

**Consecuencias:** Sigue el ensayo del arma y las maquetas (T-339). La papelera solo cuida el cierre: traer y entregar archivos entre la copia y el proyecto llega con los encargos (etapa 3). Si 20 GB queda chico con los juegos, se cambia `TOPE_PAPELERA`.

## D-410 — El evaluador sigue como está, sin lentes, y Agentes se cierra

- **Fecha:** 2026-12-24
- **Ámbito:** Agentes
- **Hito o paso:** 2
- **Estado:** vigente

**Contexto:** Q-571, con la segunda medición: la otra IA encontró algo para arreglar en 30 de 48 iteraciones y de 18 pruebas nuevas del usuario falló 1, pero cuesta cerca de la mitad de la iteración (antes, un quinto).

**Opciones consideradas:**
1. Sigue como está, sin lentes (elegida): encuentra fallas de verdad; sigue costando cerca de media iteración
2. La segunda vuelta solo cuando falló algo serio: gasta menos, pero 7 de 26 segundas vueltas encontraron algo más
3. Sumar la lente de UI/UX: mira más, cuesta más, y ninguna falla de las pruebas la pedía

**Decisión:** El evaluador sigue con sus dos vueltas como mucho y sin lentes. Se descartan las lentes, sus críticas a la vista y la calibración, y el frente Agentes se cierra.

**Motivo:** Encuentra fallas de verdad antes que el usuario, y ninguna de sus pruebas pidió otra mirada.

**Consecuencias:** Reemplaza lo de las lentes de D-342 y cierra la espera de D-354. Los informes siguen anotando su gasto: si vuelve a subir, se puede medir de nuevo.

## D-411 — Cada conversación recuerda su modelo y su esfuerzo, y vuelven con ella

- **Fecha:** 2026-12-24
- **Ámbito:** general
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-321: el modelo se guardaba por proyecto, y al volver a una conversación anterior seguía con el de la última.

**Opciones consideradas:**
1. Guardarlo con la conversación y ponerlo al volver (elegida)
2. Avisar que el modelo no es el que tenía: menos cambio, pero deja el trabajo al usuario

**Decisión:** El modelo y el esfuerzo se guardan con cada conversación al mandar un mensaje o al elegirlos. Vuelven al retomarla desde el reloj, con «Volver a la anterior», desde el celular y al abrir Iridium. Una que no lo tiene guardado (de antes de este cambio, o hecha en VS Code) vuelve con el preferido, igual que lo que se escribe desde la de un frente terminado. La del avance solo recuerda con qué trabajó. Uno de la otra IA nunca se guarda en ella: elegirlo empieza otra (D-241).

**Motivo:** Volver a una conversación no puede cambiarle el modelo sin avisar: puede gastar de más o contestar peor.

**Consecuencias:** El modelo va en `sesiones.json`, con el resumen de cada conversación; `ajustesIa` de `config.json` sigue siendo el de la que está abierta en cada proyecto. Lo de las conversaciones sin modelo guardado lo eligió la IA.

## D-412 — La sección del Director se sigue llamando Frentes, y las apps conservan sus hitos a la vista hasta la operación

- **Fecha:** 2026-12-24
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En Q-575 el usuario aprobó las pantallas del Director, pero no el nombre Hilos, y preguntó si las apps mantienen los hitos. Pidió evaluarlo también con el evaluador, que leyó la solución y las maquetas sin conocer la opinión de la IA que las hizo.

**Opciones consideradas:**
1. Las apps conservan los hitos a la vista hasta la operación (elegida): se sabe qué se define ahora y qué se aprueba; suma una fila en pantalla
2. Solo por dentro: pantalla más limpia, pero llega un visto bueno sin contexto y hay frentes quietos sin motivo visible
3. Sin hitos, como un juego: más trabajo a la vez, pero se pierde el freno a escribir código con la idea a medio definir

**Decisión:** El Director y su sección valen para todos los tipos de proyecto y la sección se llama Frentes, como hoy. Apps y herramientas conservan sus hitos: el hito en curso se ve en Frentes, su trabajo lo hace el Director en la carpeta principal y el visto bueno sigue siendo del usuario. En operación el hito no se muestra. Los juegos siguen sin hitos (D-403) y un espacio conserva su sección Trabajo (D-395).

**Motivo:** El nombre lo eligió el usuario. Los hitos los supuso él y el evaluador coincidió: dicen qué se puede hacer ya, y el Director, quién lo hace y cuándo. En una app los pasos dependen uno del otro; en un juego, casi nunca.

**Consecuencias:** Reemplaza el nombre «hilos» de D-407. Las maquetas aprobadas no mostraban el hito, el visto bueno ni el trabajo sin frente: se suman tres, aprobadas en Q-576 (el hito en curso, debajo de «Ahora»). Se revisa si en la etapa 5 el usuario no mira el hito, o si varias apps quedan frenadas por portones que no evitan rehacer trabajo.

## D-413 — En un juego, el HTML es para decidir y la captura del motor manda al aprobarse

- **Fecha:** 2026-12-24
- **Ámbito:** Diseño
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En R-226 el usuario vio que cada pantalla de su juego se hacía dos veces, en HTML y en el motor, y propuso permitir capturas aunque se pierda el F8 por elemento. Otra IA criticó la propuesta y el usuario aprobó lo que quedó.

**Opciones consideradas:**
1. El HTML para decidir o comparar y la captura cuando la pantalla se aprueba en el motor (elegida): no se mantienen dos, y se sigue pudiendo elegir antes de construir
2. Solo capturas: nada se hace dos veces, pero no hay qué mirar antes de construir ni opciones para comparar
3. Solo HTML, como hasta ahora: todo se toca y se comenta por elemento, pero se mantiene dos veces y se aleja de lo que hay en el juego

**Decisión:** En un juego, una maqueta por pantalla y sin imitar mecánicas. La captura va en `docs/diseno/app-hoy/` con el nombre de su maqueta; con la fecha en «En la app», manda ella y la maqueta no se actualiza más. Una pantalla puede tener solo su captura. Las maquetas que ya existen quedan como están. En una app o una herramienta nada cambia.

**Motivo:** En una app buena parte del HTML pasa al producto; en un motor de juego, nada.

**Consecuencias:** Sobre una captura, F8 comenta la imagen y no un elemento, y no se puede tocar. Una captura envejece sin aviso: por eso muestra su fecha. Se usa la carpeta y la columna que ya existían, sin formato nuevo (DS-7).

## D-414 — Los encargos van y vuelven entre su copia y la carpeta, y Iridium lleva los archivos y lanza el motor

- **Fecha:** 2026-12-24
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** El ensayo de la Colt 1911 (Q-577) dejó medido qué cuesta meter en un juego algo preparado aparte: se volvió dos veces a Blender, los mismos 11 archivos se llevaron tres veces a mano y 19 de los 27 minutos de Unreal fueron pruebas. Con eso se cerró el diseño técnico de la etapa 3 de D-409 (modulos/paralelo/encargos.md). Otra IA lo criticó contra el código y encontró cinco fallas graves, corregidas.

**Opciones consideradas:**
1. Dos partes fijas, preparar y meter, como decía director.md: más simple, pero el ensayo fue y volvió dos veces
2. Ida y vuelta, soltando los turnos en el medio (elegida): el motor queda libre mientras se corrige; hay que poder repetir la entrega
3. Git LFS o una carpeta común para los archivos pesados: menos copias, pero cambia el repositorio o deja que dos frentes se pisen

**Decisión:** Un encargo pasa de su copia a la carpeta principal las veces que haga falta. Antes de dar la carpeta, Iridium guarda una copia de antes de verdad (no enlaces), junta y lleva solo los archivos que cambiaron, sin pisar lo que cambió por otro lado. Quien entrega archivos deja una hoja con sus datos. Los programas que usan un turno los lanza Iridium. Se prende por proyecto desde el menú de su tarjeta, y ahí el avance solo queda apagado. El script de importar, compilar y probar es de cada proyecto.

**Motivo:** El turno del motor es lo escaso, y lo que más costó a mano fue repetible: copiar, guardar lo de antes y seguir el programa.

**Consecuencias:** Precisa D-407 y D-409: las dos partes dejan de ser fijas. La copia de antes ocupa disco y cuenta en los 20 GB de la papelera. Se construye en cinco iteraciones (PA-I13 a PA-I17); las tres primeras no cambian nada de lo que se usa. Se revisa si un frente escribe en la carpeta sin su turno, que hoy solo se detecta después.

## D-415 — Compartir código no frena a los frentes: se une y se prueba junto

- **Fecha:** 2026-12-25
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I18
- **Estado:** vigente

**Contexto:** Mirando Q-579, el usuario no veía varios frentes trabajando a la vez en su juego y preguntó si la regla de «se pisan» todavía tenía sentido, si cada frente trabaja en su copia y las uniones se resuelven después. Dos causas: el interruptor de los encargos se rechazaba mientras la IA trabajaba (y el avance solo encadenaba un paso con otro, así que nunca había un rato libre), y dos frentes que nombraban el mismo archivo de código no iban a la vez.

**Opciones consideradas:**
1. Dejar el freno por código: nunca hay choques, pero los frentes de un juego comparten sus archivos centrales y terminan de a uno
2. Sacar todo freno: va lo más rápido, pero un nivel, un modelo o una textura cambiados por dos no se pueden mezclar y se pierde el trabajo de uno
3. Frenar solo lo que no se mezcla y probar junto lo demás antes de que entre (elegida): el código va a la vez; cuesta algo más de uso, por la prueba

**Decisión:** El código y los textos compartidos no frenan, ni en los encargos ni en el avance solo. Siguen de a uno los niveles, modelos, texturas y sonidos, lo que un encargo entrega y las carpetas donde la mayoría de los archivos son de esos. Si el proyecto y la copia cambiaron código, Iridium lleva lo del proyecto a la copia y la IA de ese frente compila y prueba todo junto antes de que entre; si cambiaron la misma línea, lo une ella en su copia. El motor sigue siendo de uno por vez. El interruptor de los encargos se puede tocar siempre: si hay algo en marcha, espera y cambia solo al terminar.

**Motivo:** Git une el código que cambió en partes distintas; lo que git no ve es si las dos partes andan juntas, y eso se comprueba compilando y probando, no haciéndolas esperar.

**Consecuencias:** Precisa D-233, D-254 y D-414. El Toca de cada frente se escribe igual; cambia lo que Iridium hace con él. El avance solo abre a veces un paso corto más, el de probar junto. Las copias que abre el usuario se juntan como antes, sin esa prueba. Se revisa si los choques en la misma línea son frecuentes o si probar junto cuesta más de lo que gana ir a la vez.

## D-416 — Iridium despierta al chat del proyecto cuando terminan o se frenan sus encargos, y por ahora solo sigue con lo que pediste

- **Fecha:** 2026-12-25
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I19
- **Estado:** vigente

**Contexto:** Con Q-579 aprobada empieza la etapa 4 de D-409, el Director. director.md pide despertarlo cuando hay algo para decidir, pero no fijaba cuándo exactamente ni en qué orden se construye la etapa.

**Opciones consideradas:**
1. Despertarlo con cada encargo que termina: se entera antes, pero relee su conversación una vez por encargo
2. Despertarlo una vez, cuando no queda nada en marcha, o antes si algo se frenó (elegida): gasta menos y casi no se nota la espera
3. Esperar a construir también el reparto solo: una iteración mucho más grande para probar junta

**Decisión:** Lo terminado se cuenta junto, cuando en el proyecto no queda ningún encargo en marcha. Lo que se frenó sin que lo detuviera el usuario se cuenta a los dos minutos, o enseguida si no hay otro en marcha. Al despertar, el chat cuenta qué quedó, ordena y sigue con lo que falte de lo pedido; no empieza trabajo que nadie pidió. No se lo despierta si el usuario lo detuvo, si no hay uso o si Iridium va a cerrarse. Tres veces seguidas sin que se cierre ningún encargo, para y avisa. La etapa va en seis iteraciones, PA-I19 a PA-I24 (modulos/paralelo/director-tecnico.md).

**Motivo:** Cada despertar relee la conversación del proyecto, que es lo caro. Elegir trabajo por su cuenta necesita antes los límites de horario y de uso del avance solo, y llega con PA-I21.

**Consecuencias:** Precisa D-407 y D-235: al chat del proyecto se le avisa, pero solo en los que trabajan por encargos. Si en el uso dos minutos resulta mucho o poco, se cambia ESPERA_FRENADO_MS.

## D-418 — Al despertar al chat del proyecto, Iridium sigue en su conversación, la resume o abre otra según lo que cueste; lo que escribe el usuario no cambia de conversación

- **Fecha:** 2026-12-25
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I20
- **Estado:** vigente

**Contexto:** Despertar al chat relee su conversación, y pasada una hora la caché vence y sale mucho más caro. `modulos/paralelo/director.md` › 7 ya tenía la tabla (D-407); faltaba a qué mensajes se aplica y cómo se ve.

**Opciones consideradas:**
1. Aplicarla también cuando escribe el usuario: gasta menos, pero le cambia la conversación que está mirando sin pedírselo
2. Solo cuando despierta Iridium (elegida): nadie espera esa respuesta en una conversación determinada

**Decisión:** Con la caché viva sigue en la misma, y pasados los 200 mil tokens la resume (con Codex, abre otra). Con la caché vencida abre otra si pasa de 100 mil. Si el último turno se cortó, o falta un dato, sigue en la misma. La nueva recibe los últimos mensajes del usuario y los encargos en marcha; en el chat se ve lo anterior y una línea que dice dónde empieza y con qué modelo.

**Motivo:** Es lo más barato sin perder lo hablado, y para el usuario sigue siendo una sola conversación.

**Consecuencias:** Precisa D-407 y D-416. Los límites están en `src/main/core/relevo.ts`; con Codex se usan los mismos 55 minutos, que no están medidos. Para la conversación de un frente queda como paso de la ruta.

## D-419 — Frenar todo vale para un proyecto, dura hasta que lo reanudas y no cierra programas

- **Fecha:** 2026-12-25
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I22
- **Estado:** vigente

**Contexto:** Las pantallas aprobadas (Q-575, Q-576) traen «Frenar todo» en Frentes, y faltaba decidir hasta dónde llega: el motor puede estar a mitad de guardar y el chat del proyecto también es una IA que trabaja.

**Opciones consideradas:**
1. Cerrar también los programas: frena en el momento, pero cortar un motor mientras guarda puede romper un archivo
2. Detener solo las IA de los frentes y la cola, y dejar que los programas terminen solos (elegida)

**Decisión:** Detiene a los frentes de ese proyecto y no empieza ni despierta nada, tampoco al cerrar y abrir Iridium, hasta «Reanudar la cola», que sigue primero con lo que quedó a medias. Un programa que ya corría termina solo. El chat del proyecto no se detiene: tiene su propio botón y puedes seguir escribiéndole.

**Motivo:** Frenar no puede perder trabajo, y con la cola frenada tienes que poder preguntarle a la IA.

**Consecuencias:** Con un programa corriendo se ve «Cola frenada» y uno que trabaja hasta que termina. Precisa D-414 y D-416.

## D-420 — El chat del proyecto lleva una pestaña por frente, en los renglones que hagan falta

- **Fecha:** 2026-12-25
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I25
- **Estado:** vigente

**Contexto:** Con quién hablas se elegía en un selector que escondía a los frentes: no se veía cuál trabajaba ni cuál tenía algo sin leer. Lo pediste en R-229 y elegiste cómo en Q-584.

**Opciones consideradas:**
1. Una fila, con las que no entran en un «+3»: ocupa siempre un renglón, pero esconde frentes
2. Las que no entran bajan a otro renglón: se ven todas y el chat pierde un poco de alto (elegida)
3. Dejar el selector

**Decisión:** El Director va fijo y después una pestaña por frente, con una sola marca: trabaja, sin leer o espera. La × aparece recién cuando está leída y quieta. Un frente que cierra su copia solo conserva su pestaña, para leerla, hasta que la cierras; si lo terminas tú, se va con él.

**Motivo:** Un encargo cierra su copia justo al terminar. Si su pestaña se fuera ahí, desaparecería cuando falta leer lo que hizo.

**Consecuencias:** Reemplaza al selector (PA-7). Lo leído y lo cerrado se guarda en cada PC. La conversación de un frente terminado se lee, no se sigue: lo que falte se le pide al Director.

## D-421 — La conversación de un frente cambia solo cuando terminó una parte: al recibir la carpeta del proyecto que esperaba

- **Fecha:** 2026-12-26
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I26
- **Estado:** reemplazada en parte por D-422 (con la caché vencida cambia siempre)

**Contexto:** La regla de D-418 (seguir, resumir o empezar otra, según lo que cueste) también vale para un frente, que puede esperar horas su turno. Pero un aviso le llega a mitad de su encargo, y cambiarle la conversación ahí pierde lo que ya probó.

**Opciones consideradas:**
1. Aplicarla con cualquier aviso: gasta menos, pero al volver de una prueba que falló, la nueva no sabría qué se intentó
2. Solo al recibir la carpeta del proyecto después de esperarla (elegida): su trabajo ya está guardado y junto, y lo que sigue es otra cosa

**Decisión:** Al recibir la carpeta, se aplica la regla. Si vuelve porque terminó un programa, porque no se le pudo dar la carpeta, porque le piden soltarla o porque se cortó, sigue en su conversación aunque cueste más. Tampoco cambia si algo suyo sigue corriendo.

**Motivo:** Lo guardado en git se puede volver a leer; lo que se probó y no anduvo está solo en la conversación.

**Consecuencias:** La nueva recibe el encargo entero y lo último que se habló, y sigue con el modelo del avance solo. En su pestaña se lee todo seguido, también cuando el frente ya terminó.

## D-422 — Con la caché vencida y la conversación pesada, un frente sigue siempre en otra, vuelva por lo que vuelva

- **Fecha:** 2026-12-26
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I27
- **Estado:** vigente

**Contexto:** Viste que tu juego retomaba conversaciones con la caché vencida. El 2026-12-26, entre las 19:28 y las 19:45, cinco frentes siguieron en la suya después de 3 a 4,5 horas y cada uno volvió a pagar entre 107 y 311 mil tokens. D-421 lo permitía si volvían porque terminó un programa, porque se les negó la carpeta o porque se cortaron.

**Opciones consideradas:**
1. Dejarlo como en D-421: no se pierde nada de lo probado, pero cada espera larga vuelve a pagar la conversación entera
2. Cambiar siempre que esté vencida y pase de 100 mil tokens, contándole más a la nueva (elegida): gasta mucho menos; puede perderse un detalle de algo que se probó y nadie escribió

**Decisión:** Vencida y de más de 100 mil tokens, sigue en otra por cualquier motivo, también si se cortó. La nueva recibe el encargo entero, si tiene la carpeta, qué programas suyos siguen corriendo y sus últimas seis respuestas. Con la caché viva no cambia nada: a mitad de una parte ni se resume ni se cambia. Si algo de la propia sesión sigue de fondo, tampoco.

**Motivo:** Las esperas largas son justo las de un programa o un corte por falta de uso, y ahí la regla no se aplicaba. Lo hecho está en la copia, y ahora a cada frente se le pide decir qué probó y qué no anduvo antes de esperar.

**Consecuencias:** Reemplaza en parte a D-421 (cuándo cambia); lo que se ve en la pestaña sigue igual. El chat del proyecto sigue con D-418. Se revisa si un frente repite algo que ya había probado.

## D-423 — Un encargo se entrega con partes fijas que Iridium revisa sin IA, y su IA lee una guía corta en lugar del framework entero

- **Fecha:** 2026-12-26
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I28
- **Estado:** vigente

**Contexto:** Propusiste un conector propio para entregar encargos, que pasara por el evaluador y llegara ordenado al Director, y un chat por tema. Medido en 22 encargos de un juego: 20 pasaron por el evaluador, pero en al menos 8 lo último que se corrigió no lo volvió a mirar nadie, y el aviso quedaba perdido en un resumen libre. Además, cada uno cargó el framework entero (T-365, T-366, T-367).

**Opciones consideradas:**
1. Otro conector, con el evaluador lanzado por Iridium al cerrar: no se saltea, pero la carpeta y el motor ya se soltaron y cada falla despierta otra vez a la IA
2. Que el Director pruebe cada entrega: carga su conversación y llega con todo ya junto
3. La misma herramienta de cerrar, con partes fijas y revisada por Iridium (elegida): el evaluador lo sigue llamando quien hizo el trabajo, que corrige en el momento
4. Elegir el chat según su tema (T-367): medido, gastaría más y el Director perdería la vista de conjunto

**Decisión:** Al cerrar, la IA dice qué quedó, el informe del evaluador o por qué no lleva, qué corrigió sin que nadie lo volviera a mirar, qué probó y no anduvo, qué falta y qué le toca al chat del proyecto. Iridium no deja cerrar si falta una parte, si el informe no está o está mal escrito, o si nombra una Q-n que no existe; saca del informe lo que falla y suma los archivos que cambió de más. El chat del proyecto lo recibe al lado de lo que encargó y compara antes de contarlo. La IA de un encargo lee `referencias/encargo.md`, no la skill entera.

**Motivo:** Lo que nadie comprobó se ve siempre y no depende de que la IA se acuerde de contarlo. La guía es parte del mismo framework y cita sus secciones, así no dicen cosas distintas.

**Consecuencias:** Precisa D-414 y D-416. Los encargos cerrados antes conservan su resumen. Un cambio en los formatos del framework que use un encargo se revisa también en `referencias/encargo.md`. Se vuelve a mirar si las IA llenan las partes por cumplir, si el cierre se rechaza muchas veces o si aparecen más errores de formato en los frentes.

## D-424 — Una pregunta muestra las imágenes que cita, y cada cosa que se mira se cita de una sola forma

- **Fecha:** 2026-12-26
- **Ámbito:** Preguntas
- **Hito o paso:** 10
- **Estado:** reemplazada en parte por D-491 (qué se muestra lo elige la IA)

**Contexto:** En R-228 y R-234 una pregunta te mandaba a mirar capturas y solo se leía su ruta. La tarjeta mostraba maquetas, dibujos y sitios, pero no una imagen cualquiera del proyecto. Pediste estandarizar las referencias.

**Opciones consideradas:**
1. Un formato nuevo para adjuntar imágenes a una pregunta: explícito, pero las preguntas que ya las nombran seguirían sin mostrarlas
2. Reconocer la ruta de la imagen como ya se hace con las maquetas y en el chat (elegida): sirve también para las preguntas ya escritas

**Decisión:** Una imagen se cita por su ruta con la carpeta, entre comillas invertidas, desde docs/ o la raíz. La tarjeta la muestra en la PC y en el celular, hasta seis. El framework tiene una sola forma para cada cosa: imagen, pantalla, sitio y sección. El control marca la imagen que no está y la prueba cuyo informe tiene capturas y no muestra ninguna.

**Motivo:** Una pregunta se contesta sin salir a buscar de qué habla, y la IA no tiene que aprender un formato más.

**Consecuencias:** Precisa D-332. Los proyectos lo cumplen al ponerse al día con la novedad del 2026-12-26. Los modelos 3D y lo que muestra un plugin quedan afuera hasta que elijas cómo.

## D-425 — El avance solo no espera sin límite: ni a los encargos ni a una versión nueva, y dice qué lo frena

- **Fecha:** 2026-12-26
- **Ámbito:** En paralelo
- **Hito o paso:** T-358
- **Estado:** vigente (ajustada por D-468)

**Contexto:** Esperabas que Iridium trabajara toda la noche en todos tus proyectos y entre las 23 y las 7 el avance solo no tomó nada. Las IA de los encargos contaban como si fueras tú trabajando, y una versión nueva lista lo frenaba hasta reiniciar, algo que con encargos toda la noche no llega nunca.

**Opciones consideradas:**
1. No esperar nunca a la versión nueva: avanza siempre, pero Iridium podría no actualizarse mientras haya trabajo
2. Frenar también los encargos para que entre la versión nueva: entra seguro, a costa de cortar o demorar tu juego
3. Esperar con un límite y volver a dejarle lugar cada tanto (elegida)

**Decisión:** Lo que trabaja en un proyecto por encargos, también su chat, no cuenta como una IA tuya. Con una versión nueva en camino, el avance deja de tomar; si media hora después de terminar sus propios pasos no entró, sigue dos horas y vuelve a dejarle lugar. Ajustes y el cartel del Enjambre dicen por qué no toma nada, y el último rato largo sin tomar.

**Motivo:** Un proyecto que trabaja mucho no deja quietos a los demás, y la versión nueva sigue teniendo su oportunidad varias veces por noche.

**Consecuencias:** Precisa T-178 y D-229. De noche se gasta más uso: lo limitan, como siempre, lo que dejas libre del período y el tope de la semana. El último rato sin tomar se olvida al cerrar Iridium; queda en el registro del día. Se revisa si una versión nueva tarda días en entrar.

## D-426 — El reloj del chat muestra solo las conversaciones del hilo que se ve

- **Fecha:** 2026-12-26
- **Ámbito:** En paralelo
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En R-237 y R-238 contaste que elegir en el reloj la conversación de un frente la ponía en la pestaña del Director, con un cartel que no correspondía. En Q-585, que las pestañas ya leídas que esperan algo no se podían cerrar.

**Decisión:** El reloj del Director lista solo las suyas y el de un frente solo las de ese frente, con las de sus copias anteriores para leer. No lleva a otro chat: para eso están las pestañas. La conversación de un frente cuya copia terminó se vuelve a abrir desde Frentes. Una pestaña leída se cierra también si espera algo, y vuelve cuando esa IA trabaja.

**Motivo:** Lo pediste así, y con un solo lugar para cambiar de chat el Director nunca muestra la conversación de otro.

**Consecuencias:** Precisa D-420 y reemplaza lo que PA-9 y R-194 ponían en el reloj de la PC. El celular sigue mostrando todas juntas, porque todavía no tiene pestañas (PA-I24).

## D-427 — Un enlace sin proyecto es general: lo ven todos los proyectos

- **Fecha:** 2026-12-26
- **Ámbito:** Enlaces
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** En Q-544 pediste pasar los enlaces que estaban solo en Iridium al repositorio general, para todos los proyectos. Hasta ahora, un enlace sin proyecto lo veía solo el chat del inicio.

**Decisión:** Los 48 enlaces asignados solo a Iridium quedaron sin proyecto. La IA de cada proyecto, al buscar, ve primero los suyos y después los generales, marcados como tales. Los de otros proyectos siguen sin verse.

**Motivo:** Mover los enlaces sin cambiar quién los ve los habría escondido de todos los proyectos.

**Consecuencias:** Precisa D-379. Un enlace marcado «en uso» por un proyecto queda así para todos. Un enlace que era de Iridium y de otro proyecto quedó en los dos.

## D-428 — La barra de abajo dice cuántas IA trabajan, con la lista por proyecto

- **Fecha:** 2026-12-27
- **Ámbito:** general
- **Hito o paso:** 10 (T-373)
- **Estado:** vigente

**Contexto:** En R-239 el usuario pidió un ícono desplegable con el detalle de las IA corriendo por proyecto y el total. D-108 había sacado las sesiones de esa barra porque las pestañas ya dicen qué trabaja.

**Decisión:** Un robot con el total, a la izquierda, solo mientras algo trabaja. Al tocarlo, la lista por proyecto: el Director y cada frente con lo que hace; un clic abre ese chat. Los programas de los encargos que corren sin su IA suman al total y se dicen aparte. La IA que terminó y espera algo de fondo no cuenta.

**Motivo:** Con varios frentes a la vez, las pestañas dicen cuántas trabajan pero no cuáles, y había que entrar a cada proyecto.

**Consecuencias:** Precisa D-108: la barra sigue sin ruido, porque el ícono no está cuando nada trabaja. Sale de los mismos datos que las pestañas y las tarjetas, así que los números coinciden.

## D-429 — La biblioteca vive en la carpeta Iridium, con Iridium como único escritor, y las IA la corrigen con el conector

- **Fecha:** 2026-12-27
- **Ámbito:** Biblioteca
- **Hito o paso:** 10 (T-372)
- **Estado:** vigente

**Contexto:** En T-372 el usuario pidió la biblioteca totalmente aparte de Iridium, editable desde otros proyectos. Hoy viaja dentro de la app y desde un proyecto solo se lee.

**Opciones consideradas:**
1. En la carpeta Iridium, al lado de Ideas y Skills (elegida): a la vista, se respalda con lo demás y queda fuera de todo repo
2. En los datos de Iridium (%APPDATA%): no se ve y lo que se pierde ahí no se respalda
3. Un repo de git propio: historial y dos PC gratis, pero pide git en cada PC y resolver choques a mano

**Decisión:** Carpeta `Biblioteca` en la carpeta Iridium. Solo Iridium escribe: la IA de cualquier proyecto suma y corrige con `biblioteca_guardar`, que rechaza el cambio si la entrada cambió desde que la leyó, y pasa el control y el repaso de privacidad antes de escribir. Cada versión anterior queda guardada y se puede volver. La línea del índice pasa a ser un dato de la entrada (`**Resumen:**`) y la skill `biblioteca` queda como puerta al conector. Borrar lo hace solo el usuario.

**Motivo:** Un solo escritor hace que dos IA no se pisen por regla del código, y sin índice compartido no hay un archivo donde choquen siempre.

**Consecuencias:** Reemplaza dónde vive según D-228 cuando se construya. Lo que escribe una IA entra directo (Q-587, D-435). Lo que se cambia en otra PC del usuario no llega a la que publica. Detalle: `modulos/plantillas/definicion-biblioteca-aparte.md`.

## D-430 — El zip de la biblioteca sale solo con el clic en Publicar, y ponerla al día no toca lo que cada uno cambió

- **Fecha:** 2026-12-27
- **Ámbito:** Biblioteca
- **Hito o paso:** 10 (T-372)
- **Estado:** vigente

**Contexto:** El usuario pidió el zip en las releases, actualizable desde Iridium. El repo es público (D-132) y cada versión en uso se publica sola (T-132): un zip automático subiría a internet lo que escribió una IA sin que nadie lo mire, contra lo que promete Q-587.

**Opciones consideradas:**
1. Publicar con un clic, y cada versión de Iridium lleva lo último publicado (elegida): nada sale sin el usuario y no hace falta versión nueva de la app
2. El zip se arma solo con cada versión: sin clics, pero publica cambios que el usuario no vio
3. Una release aparte para la biblioteca: se separa más, pero se mezcla con las versiones de la app y con la limpieza de las viejas

**Decisión:** Publicar pasa el control y el repaso de privacidad y sube `biblioteca.zip` y `biblioteca.json` a la última versión de Iridium; las siguientes, y el instalador, llevan ese mismo zip hasta el próximo Publicar. Van solo las entradas y sus archivos, nunca el historial. Las otras copias lo bajan solas y comparan la entrada propia, la última publicada que entró y la nueva: lo que el usuario tocó queda, y la nueva espera a que elija.

**Motivo:** Lo público se decide a propósito, y una actualización no puede perder trabajo.

**Consecuencias:** `tools/publicar.ts` y `tools/instalador.ts` suman el zip. Si falta o no pasa el repaso, la app se publica igual con el último bueno. Detalle: `modulos/plantillas/definicion-biblioteca-aparte.md` › Qué va en el zip y cómo se publica.

## D-431 — El framework es un índice: carga lo que vale siempre y lo demás se lee al usarlo

- **Fecha:** 2026-12-27
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I15
- **Estado:** vigente

**Contexto:** El archivo principal del framework (78 mil caracteres) entraba entero en cada conversación, con el método de los otros tipos de proyecto y todos los formatos, se usaran o no (T-363).

**Opciones consideradas:**
1. El principal queda con lo que vale siempre, lo mínimo de cada formato y una tabla que dice qué leer y cuándo (elegida): cada conversación empieza con un tercio, y la IA todavía ve que la regla existe
2. Sacar los formatos sin dejar resumen: más liviano, pero la IA puede escribir de memoria sin saber que hay un archivo
3. Una skill por tipo de proyecto: cada una más chica, pero lo común se repite y se desacomoda

**Decisión:** SKILL.md conserva cada título con lo esencial y a dónde ir. El método va en `referencias/app.md`, `juego.md` y `espacio.md`; cada formato, en `formatos/`; el avance solo, las copias y lo que mira el control, en su referencia. Las reglas y el control no cambian.

**Motivo:** Los títulos que siguen en SKILL.md hacen que las citas de antes, en las novedades y en los proyectos, lleven a algún lado.

**Consecuencias:** Una regla nueva de un formato va en su archivo de `formatos/`; a SKILL.md, solo si cambia lo mínimo. `tests/t363-framework-indice.test.ts` marca si SKILL.md pasa los 30 mil caracteres, si un archivo no está en el índice o si una cita no lleva a nada.

## D-432 — La carpeta para una sola orden se suelta sola, y al devuelto se le guarda el lugar

- **Fecha:** 2026-12-27
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I29
- **Estado:** vigente

**Contexto:** En un juego, los encargos pasaron más de la mitad del tiempo esperando turno (T-355). La carpeta y el motor quedaban tomados mientras la IA leía el resultado de una corrida de minutos, y al que se le devolvía la carpeta para probar algo volvía al final de la fila.

**Opciones consideradas:**
1. Una orden que pide la carpeta, corre y la suelta, y guardar el lugar del devuelto sin reservárselo (elegida): los turnos duran lo que dura la corrida y nadie espera a quien está arreglando lo suyo
2. Reservarle la carpeta al devuelto hasta que vuelva: entra seguro, pero todos esperan mientras corrige
3. Devolverla solo si lo que cambió toca lo suyo: menos vueltas, pero afloja la prueba de todo junto (D-415)

**Decisión:** `correr` con `carpeta: true` da la carpeta y el motor (o las pruebas) juntos, solo para esa orden, y Iridium los suelta al terminar. Si quedó algo sin guardar en git, la carpeta pasa a ser del encargo, que lo guarda y la suelta. El devuelto, al pedirla otra vez, va con la hora de su primer pedido, hasta que la recibe.

**Motivo:** Ataca la espera sin dejar de probar lo que entra al proyecto. Guardar en git por la IA sería decidir qué archivos valen.

**Consecuencias:** Una orden que cambia archivos de git (importar un modelo) no se suelta sola: ahí el turno termina cuando la IA los guarda. El chat del proyecto sigue pidiendo la carpeta con `turno`.

## D-433 — Leer documentos y comentar maquetas quedan en la PC

- **Fecha:** 2026-12-27
- **Ámbito:** Android
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-554: hasta dónde igualar el celular con la PC (T-320).

**Opciones consideradas:**
1. Sumar las dos (la recomendada): se revisa y corrige un diseño sin ir a la PC, pero un documento largo se lee con esfuerzo
2. Solo comentar maquetas: menos trabajo
3. Ninguna (elegida): el celular queda para decidir, conversar y mirar

**Decisión:** El celular no suma leer documentos ni comentar maquetas.

**Motivo:** Lo eligió el usuario.

**Consecuencias:** Ese paso de la ruta de Android se descarta. Los documentos que nombra la IA en el chat del celular siguen sin ser enlaces.

## D-434 — Un modelo 3D que nombra la IA se ve con su captura y un botón que abre el plugin en él

- **Fecha:** 2026-12-27
- **Ámbito:** Plugins
- **Hito o paso:** 10
- **Estado:** reemplazada en parte por D-457 (dentro de una pregunta, el modelo se abre ahí mismo)

**Contexto:** Q-586 (R-234, T-369): la IA nombra un modelo que muestra un plugin y desde la pregunta o el chat no se puede ver.

**Opciones consideradas:**
1. Una captura y un botón que abre el plugin justo en él (elegida): usa el visor que ya está y sirve para sonidos, mapas o pizarras
2. Un visor 3D propio dentro de la pregunta: más trabajo y peso, solo para glb y gltf, y puede verse distinto que en el plugin
3. Solo capturas, como ahora: nada que construir, pero hay que buscar el modelo a mano

**Decisión:** La pregunta y el chat muestran la captura del modelo y un botón que abre el plugin en ese modelo.

**Motivo:** Lo eligió el usuario: aprovecha el visor de cada plugin y vale para más que modelos.

**Consecuencias:** Un plugin tiene que poder recibir qué mostrar al abrirse; la IA de cada proyecto adapta el suyo una vez, con su novedad del framework. En el celular se ve la captura, no el modelo.

## D-435 — Lo que una IA escribe en la biblioteca entra directo y se puede deshacer

- **Fecha:** 2026-12-27
- **Ámbito:** Biblioteca
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-587: cómo entra a la biblioteca aparte (T-372, D-429) lo que suma o corrige la IA de cualquier proyecto.

**Opciones consideradas:**
1. Entra directo y se ve después (elegida): no frena, pero una guía floja puede usarse antes de que el usuario la mire
2. Lo nuevo entra y una corrección espera: algunas aprobaciones
3. Todo espera el sí del usuario: nada entra sin mirarlo, y lo investigado no sirve a otros hasta aprobarlo

**Decisión:** Una entrada nueva o una corrección entra enseguida. Queda en Cambios, con quién la hizo y un botón para volver a la anterior.

**Motivo:** Lo eligió el usuario: no lo frena y todo se puede deshacer.

**Consecuencias:** No hacen falta la carpeta de propuestas ni Aprobar y Rechazar. Nada llega a las releases sin tocar Publicar (D-430).

## D-436 — Una investigación es un tipo de encargo: con Sonnet, su propio método y siempre con evaluador

- **Fecha:** 2026-12-27
- **Ámbito:** En paralelo, Biblioteca
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-376: el usuario quiere que los encargos de investigar vayan con un modelo más chico (Sonnet, o quizás Haiku) y que sean investigaciones profundas.

**Opciones consideradas:**
1. Sonnet (elegida): en la prueba, ocho de ocho citas al azar decían lo que se afirmaba; 242 mil tokens
2. Haiku: la mitad de los tokens (126 mil), pero solo cuatro de ocho citas eran fieles y dio por hechos planes de un juego
3. El modelo de siempre: sin cambio de método ni de gasto; no se midió

**Decisión:** Un encargo puede ser de tipo `investigacion`. Trabaja con Sonnet si los frentes van con Claude y la cuenta lo ofrece (si no, o con Codex, el mismo modelo que trabaja), lee `referencias/investigar.md` y no se puede dejar sin evaluador.

**Motivo:** El usuario dejó abierto cuál; se midió con el mismo tema y un evaluador que no sabía cuál era cuál (`research/investigar-con-que-modelo.md`). Un error en la biblioteca lo repiten todos los proyectos, y ahí el ahorro de Haiku sale caro.

**Consecuencias:** Es una sola comparación, de un tema: si aparece un modelo chico mejor, se repite. La investigación profunda es un método propio (buscar en vueltas, abrir las fuentes, buscar en contra, repasar), no la función de un servicio, así que sirve igual con Codex.

## D-437 — La Biblioteca va de lo general a lo particular y se navega como una wiki

- **Fecha:** 2026-12-27
- **Ámbito:** Biblioteca
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** T-376: las guías de juegos son de casos muy puntuales; el usuario quiere temas generales a detalle, con referencias a otros conceptos.

**Opciones consideradas:**
1. Una página general por tema que enlaza a las que ya están (elegida): nada se pierde y se llega de una a otra
2. Reescribir las guías como generales: se perdería el detalle que ya sirve en un juego

**Decisión:** La clase `tema` es la página general. Una entrada enlaza a otra con `[texto](juegos/mapas.md)` o con su ruta; en Iridium se tocan, se vuelve paso a paso y cada entrada dice cuáles la nombran. Lo que no tiene página va en «Temas que faltan».

**Motivo:** Lo pidió el usuario. Los enlaces son texto común: los lee igual una IA, y siguen valiendo cuando la biblioteca viva en su carpeta (D-429).

**Consecuencias:** El control marca un enlace a una entrada que no existe. Las páginas generales que faltan son T-377.

## D-438 — La wiki de juegos se arma como una carrera: materias, temas y casos, de a una página y en tandas

- **Fecha:** 2026-12-27
- **Ámbito:** Wiki de juegos
- **Hito o paso:** 10 (T-377)
- **Estado:** vigente

**Contexto:** El usuario quiere la wiki de desarrollo de videojuegos en general, de lo grande a lo detallado, sin saltarse disciplinas, y dejó a la IA elegir entre una lista de encargos, de a uno o en paralelo, contrastándolo con el evaluador.

**Opciones consideradas:**
1. Una sola cola en un frente propio, de a una página y en tandas con un repaso en el medio (elegida): cada página enlaza a las anteriores y un error de método se corrige antes de repetirlo; tarda más horas
2. Dos o tres frentes a la vez: termina antes, pero todas cambian el mismo índice, no se ven entre sí y le quitan lugar a los otros proyectos
3. Encolar todas de una vez: nada que revisar en el medio, y un borde mal puesto se repite en veinticinco páginas

**Decisión:** Veintiséis materias (una ya hecha) en modulos/wiki-juegos/plan.md, cada una con lo que abarca y lo que no. Van por encargos de tipo investigación, de a uno; la primera tanda son tres. Después de las materias, los temas; y al final los casos, con datos medidos y entrevistas. No hace falta ampliar Iridium: la cola de encargos ya hace esperar a los del mismo frente.

**Motivo:** Otra IA comparó el plan con cinco carreras y con el marco de la IGDA: encontró disciplinas que faltaban y temas con dos dueños, y recomendó una cola en tandas.

**Consecuencias:** La biblioteca aparte (T-372) va antes de bajar a los temas, porque el índice en un solo archivo no aguanta cien páginas. Una página frenada para a las que siguen.

## D-439 — Las copias de la papelera comparten lo que tienen igual, con enlaces duros solo entre ellas

- **Fecha:** 2026-12-27
- **Ámbito:** En paralelo
- **Hito o paso:** 10 (T-382)
- **Estado:** vigente

**Contexto:** Antes de cada entrega Iridium copia lo que git no guarda. En un juego, esas copias llenaron los 20 GB en dos días, casi la mitad con archivos iguales, y ocho encargos quedaron esperando sin que nadie lo dijera.

**Opciones consideradas:**
1. Enlaces duros entre las copias de la papelera (elegida): un archivo igual es uno solo en el disco, cada carpeta se ve entera y se libera al borrar la última que lo usa
2. Guardar solo lo que cambió y anotar dónde está lo demás: borrar una carpeta a mano rompería las otras
3. Subir el tope o acortar la semana: se llena igual, o se pierde algo reciente

**Decisión:** Se comparte solo entre copias del mismo proyecto, nunca con el proyecto ni con una copia abierta, que siguen cambiando. Dos archivos son iguales si lo es su contenido entero (primero se mira el tamaño), y lo leído se recuerda en `papelera-huellas.json`. Si no entra, primero se junta lo repetido, también lo ya guardado, y recién después se borra lo de más de una semana. Si ni así entra, el encargo espera, se avisa una vez y Frentes › Ahora dice qué carpetas borrar. El tope de 20 GB y los plazos de D-409 quedan igual.

**Motivo:** No se pierde ninguna versión distinta y la papelera se sigue pudiendo abrir y borrar a mano.

**Consecuencias:** Precisa D-409 y D-414. Lo que se recupera se copia, no se mueve: movido dentro del mismo disco, cambiarlo cambiaría las otras copias que lo comparten. Borrar una carpeta libera solo lo que ninguna otra usa. En un disco sin enlaces, todo se copia como antes. La primera vez que se juntan muchas copias viejas puede tardar unos minutos.

## D-441 — El informe de avance lo junta Iridium y la marca avanza solo si la respuesta termina bien

- **Fecha:** 2026-12-28
- **Ámbito:** En paralelo
- **Hito o paso:** 10 (T-389)
- **Estado:** vigente

**Contexto:** Con el Director se trabaja mucho mientras el usuario no está, y no quedaba anotado cuándo recibió el último informe ni qué pasó desde entonces.

**Opciones consideradas:**
1. Juntar la lista al mandar el pedido (elegida): sale al día aunque el pedido quede un rato citado, y no llena el cuadro
2. Juntarla al tocar el botón: el usuario la ve antes de mandar, pero envejece si tarda en mandarla
3. Usar `contado` de los encargos o lo visto de Novedades: dicen lo que ya sabe la IA o lo que se miró, no lo que el usuario recibió

**Decisión:** Una fila debajo de la cabecera del chat del proyecto dice cuándo fue el último, si hay algo nuevo, y tiene Pedir informe y los anteriores. El pedido queda citado (D-196); Iridium lo reconoce por la marca de la cita y le suma la lista al mandarlo. Si el usuario lo pide escribiendo, la IA usa `informe_avance`, que da la misma lista y solo sirve en un turno en el que él escribió. `informes.json`, en los datos de esta PC, guarda por proyecto la marca y los últimos 30 informes, con su lista y lo que escribió la IA. El primero mira 7 días, lo que guarda el avance solo.

**Motivo:** Un commit viejo puede entrar hoy al juntar una copia, y las fechas de los documentos no tienen hora. Por eso los commits, los T-n, las D-n y las Q-n se comparan con los que había en el informe anterior, no por fecha.

**Consecuencias:** La marca llega hasta que se juntó la lista; detenida o con error, no avanza y el próximo repite lo que faltó. Repetir uno anterior usa su lista guardada y no la mueve. Con algo de fondo, espera a que la IA retome y termine. Si una fuente no se leyó o ya no guarda todo el período, la lista lo dice. Una fuente nueva se suma en `core/informe.ts`. La marca es de cada PC.
## D-440 — Las herramientas en Python de la biblioteca viajan con lo publicado, y una IA no las escribe con el conector

- **Fecha:** 2026-12-27
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I23
- **Estado:** vigente

**Contexto:** La definición de la biblioteca aparte (D-429, D-430) decía que solo lleva `.md` y `.css`, pero tres guías de juegos ya traen una herramienta `.py` que la IA corre en la PC (los medidores de sonidos y de impactos, y el generador de relieves).

**Opciones consideradas:**
1. Viajan con la app y con el zip, y una IA no las escribe (elegida): siguen sirviendo, y ninguna IA deja código que otra corra sin pedir permiso
2. Que una IA también las escriba: más cómodo, pero lo que copie de una página podría terminar corriendo en todos los proyectos
3. Sacarlas de la biblioteca: las guías que las usan quedan a medias

**Decisión:** La carpeta Biblioteca lleva `.md`, `.css` y `.py`. Los `.py` llegan solo con lo que trae la app o lo publicado, que pasa por el repositorio de Iridium o por el clic en Publicar. Lo que guarda una IA se limita a `.md` y `.css`: el escritor rechaza lo demás.

**Motivo:** Las IA trabajan sin pedir permiso (P2): un texto se lee, un programa se corre.

**Consecuencias:** Precisa la definición › Seguridad: el zip acepta también `.py`. Al publicar, Publicar tiene que mostrar qué `.py` cambió. Una herramienta nueva se suma desde el proyecto de Iridium.

## D-442 — Dos Iridium escriben en la Biblioteca de a uno, con un candado que Windows suelta solo

- **Fecha:** 2026-12-28
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I25
- **Estado:** vigente

**Contexto:** La cola que ordena las escrituras es de cada Iridium. Con el instalado y el de desarrollo abiertos sobre la misma carpeta, en 6 de 25 veces los dos creyeron haber entrado (E-73).

**Opciones consideradas:**
1. Un archivo de candado, como el de los números: simple, pero si un Iridium se cierra de golpe queda puesto, y hay que adivinar por su fecha si sigue vivo
2. Un nombre de Windows (named pipe) que solo un proceso puede tener: se suelta solo al terminar el proceso, también de golpe, y no traba mudar la carpeta; solo vale dentro de una misma PC
3. Que escriba uno solo de los dos Iridium: habría que elegir cuál y pasarle los pedidos

**Decisión:** Toda escritura en la carpeta Biblioteca toma el nombre de Windows que le toca a esa carpeta (`infra/candado.ts`). Quien no lo consigue espera, y a los 30 segundos lo dice en vez de quedarse esperando.

**Motivo:** Es la única de las tres en la que un cierre de golpe no deja nada trabado ni obliga a adivinar.

**Consecuencias:** Una versión de Iridium anterior a esta no conoce el candado: hasta actualizar las dos, el riesgo sigue. No cubre dos PC sobre una carpeta de red. Otra carpeta que escriban dos Iridium puede usar el mismo candado.

## D-443 — Una entrada escrita por una IA no lleva ninguna ruta ni ningún correo, y lo investigado dice si se probó

- **Fecha:** 2026-12-28
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I25
- **Estado:** vigente

**Contexto:** El repaso de lo que se publica frena la carpeta de proyectos, la del usuario, su correo de git y las claves más comunes. Una entrada entra directo (D-435) y la escriben IA que trabajan sin pedir permiso.

**Opciones consideradas:**
1. Usar el mismo repaso: deja pasar otra ruta de la PC u otro correo del usuario
2. Sumarle a la Biblioteca cualquier ruta absoluta, cualquier correo y más formas de clave: alguna vez frena algo inocente, y la IA lo dice de otra manera

**Decisión:** Al guardar se rechaza cualquier ruta de una PC o de red (salvo las de Windows, Program Files y las que valen para cualquiera, como `~/` y `%APPDATA%`), cualquier correo que no sea de ejemplo, más formas de clave y los nombres de los proyectos también escritos con guiones o todo junto. Un nombre que ya aparece en la biblioteca que trae la app es una palabra común. El porqué queda en la PC y no se publica: solo no lleva claves. La fuente de algo investigado lleva su enlace y termina en « · sin probar» o « · probada en un proyecto».

**Motivo:** Frenar de más cuesta una frase distinta; frenar de menos puede terminar en internet.

**Consecuencias:** Vale para lo que guarda una IA. Las entradas que ya estaban sin esa marca se pueden corregir sin sumarla. Un proyecto con un nombre de menos de cuatro letras no se busca (S-12). El repaso de publicar no cambió: al construir Publicar conviene que use estas mismas reglas.

## D-444 — Una clave se reconoce por su nombre y su valor, y la de solo letras en una frase entra

- **Fecha:** 2026-12-28
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I26
- **Estado:** vigente

**Contexto:** D-443 pide que una entrada no lleve claves, sin frenar el código común. Dos evaluaciones con más de 160 formas de escribir una clave encontraron siempre alguna nueva (E-83, E-87).

**Opciones consideradas:**
1. Un patrón por cada forma: cada una nueva frena de paso código inocente
2. Mirar por separado el nombre (contraseña, token…) y el valor, y descartar lo que es código o ejemplo: cubre más con menos frenos por error

**Decisión:** La segunda, en `core/claves.ts`. Quedan afuera a propósito: una contraseña de solo letras dentro de una frase («La contraseña es caballogris»), una clave sin nada que diga que lo es («pepe:Perro2024»), y las que todos usan de muestra (`password123`, `12345678`), que entran.

**Motivo:** Una frase con una palabra cualquiera no se distingue de «La contraseña es obligatoria». Frenar todo lo dudoso haría inútil guardar guías con código.

**Consecuencias:** No es una garantía: la IA que escribe sigue siendo la que no tiene que poner claves. Una forma nueva se suma con su caso en `tests/e87-claves.test.ts`, y un ejemplo inocente al lado. Al construir Publicar conviene usar estas mismas reglas.

## D-445 — Un programa que corre con su IA quieta se dice «Esperando» en todos lados

- **Fecha:** 2026-12-28
- **Ámbito:** En paralelo
- **Hito o paso:** T-391
- **Estado:** vigente

**Contexto:** En R-244 y R-245 contaste que la pestaña decía que una IA trabajaba, y el chat parecía terminado y su mascota dormía. La IA había lanzado un programa largo y esperaba. T-348 y T-373 lo llamaban «Trabajando», «Avanzando sola» o «1 programa corriendo», y las pestañas del chat, espera.

**Opciones consideradas:**
1. «Trabajando» en todos lados: algo trabaja de verdad, pero el chat diría que la IA escribe y no es así
2. «Esperando» en todos lados, con qué programa (elegida): es la palabra que ya usa lo que la IA deja de fondo

**Decisión:** Mientras corre un programa que lanzó una IA con `correr` y ella ya no escribe, se dice «Esperando», con el programa: en su chat, en las pestañas del chat y del proyecto, en la tarjeta de Inicio, en la barra de abajo y en Frentes. «Trabajando» queda para una IA que escribe; si en el proyecto hay de las dos, manda «Trabajando». El chat agrega «Sigue sola cuando termine» solo si va a seguir: no si la detuviste o frenaste la cola.

**Motivo:** Con una sola palabra, los lugares no se contradicen y se sabe si hay que esperar a la IA o a un programa.

**Consecuencias:** Cambia la palabra que eligieron T-348, T-353 y T-373. Al cerrar Iridium o apagar la PC, el programa sigue contando como algo en marcha. El celular queda como estaba.

## D-446 — Lo que la IA nombra de un plugin se cita con un enlace, y el plugin no declara que sabe recibirlo

- **Fecha:** 2026-12-29
- **Ámbito:** plugins
- **Hito o paso:** T-369
- **Estado:** vigente

**Contexto:** D-434 eligió la captura con un botón que abre el plugin justo en lo nombrado. Faltaba cómo lo escribe la IA y cómo sabe Iridium si un plugin lo recibe, sin romper los que ya hay.

**Opciones consideradas:**
1. Un campo nuevo en la ficha del plugin: el botón sabría de antemano si puede, pero una Iridium anterior no carga una ficha con un campo que no conoce, y habría que cambiar cada ficha
2. Un enlace `[La mochila](plugin:modelos/mochila)` y el evento `ver`, que se descubre al abrirlo (elegida): el mismo texto se lee bien donde no hay botón, y las fichas quedan como están

**Decisión:** La IA cita con un enlace de Markdown que nombra la carpeta del plugin y lo que tiene que mostrar, con su captura en el mismo renglón. El plugin lo recibe con el evento `ver`; si no lo atiende, se abre como siempre y una línea lo dice. Lo que sigue a la carpeta es texto para el plugin: Iridium no lo interpreta. No cambian ni los permisos ni lo que se aprueba al prenderlo.

**Motivo:** Sirve igual para un modelo, un sonido o un punto de un mapa, y un plugin viejo sigue andando sin tocarlo.

**Consecuencias:** Que un plugin no sabe abrirse ahí se descubre al tocar el botón; en las preguntas lo avisa antes el control. Si cambia la forma de citar, cambian juntos el lector, el control y `referencias/plugins.md`.

## D-448 — La lista de lo que se podría repartir sale del cálculo del avance solo, y por ahora la ve solo el chat del proyecto

- **Fecha:** 2026-12-30
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I21
- **Estado:** vigente

**Contexto:** PA-I21 pide una lista de lo que Iridium podría repartir solo y por qué no lo demás, antes de repartir nada. ux.md no dice dónde se ve, y un proyecto por encargos queda fuera del avance solo, así que nadie calculaba qué le tocaría.

**Opciones consideradas:**
1. Un cálculo propio para los encargos: más libre, pero con el tiempo diría otra cosa que el avance solo
2. El mismo cálculo del avance solo, y encima lo que saben los encargos (elegida)
3. Dibujar ya una pantalla: se vería antes, pero nadie aprobó cómo

**Decisión:** El orden, el uso, el horario y los frenos son los del avance solo, también las 12 horas sin repetir. Los comentarios de la Revisión, que él no mira, van después de las respuestas. Cada cosa da un solo motivo: primero lo que dicen sus documentos, después los encargos, después el uso y al final lo que frena a todo. Un frente con un encargo abierto queda afuera entero. Que responda el chat del proyecto no frena, porque es quien pide la lista. La pide con `frentes_ver` y `repartir`, y se le dice que no reparta de ahí.

**Motivo:** La primera parte se comprueba contra lo que hoy elige el avance solo, y con una sola cuenta no se pueden separar.

**Consecuencias:** Al repartir de la lista hay que decidir si las 12 horas siguen valiendo: director.md › 10 las reemplaza por los dos fallos. También dónde se ve; la propuesta está en director-tecnico.md › PA-I21.
## D-447 — Cambios, las versiones y Publicar de la Biblioteca se construyen como en sus maquetas

- **Fecha:** 2026-12-30
- **Ámbito:** Biblioteca
- **Hito o paso:** T-372
- **Estado:** vigente

**Contexto:** Q-589: cómo se ven las cuatro pantallas que le faltan a la sección Biblioteca (PL-I24, `evidencia/E-82.md`).

**Opciones consideradas:**
1. Como en las maquetas, con Cambios arriba de la lista (elegida): están todos los botones definidos y entran con el chat al lado
2. Cambios en una pestaña aparte: la lista queda como hoy, pero se ve menos de un vistazo lo que tocaron las IA
3. Cambiar algo antes de construir

**Decisión:** Se construyen como en `biblioteca-cambios.html`, `biblioteca-versiones.html`, `biblioteca-version-nueva.html` y `biblioteca-publicar.html`. «Volver a la anterior» está solo en el último cambio de cada entrada; en uno más viejo va «Ver sus versiones» y en una entrada recién sumada, «Borrar».

**Motivo:** Lo eligió el usuario.

**Consecuencias:** Se hace en dos encargos: primero Cambios, las versiones y la versión nueva; después el zip con Publicar. Nada se sube a internet sin el clic del usuario (D-430).

## D-449 — Lo que una IA dejó de fondo también se dice «Esperando» en todos lados

- **Fecha:** 2026-12-30
- **Ámbito:** En paralelo
- **Hito o paso:** T-395
- **Estado:** vigente

**Contexto:** D-445 juntó en una palabra los programas que una IA lanza con `correr`. Lo que ella deja de fondo por su cuenta quedó afuera: si era de un frente, la pestaña del proyecto decía «Terminada», y la del chat no decía qué esperaba.

**Opciones consideradas:**
1. Avisar solo en la pestaña del chat: menos cambio, pero los lugares se seguirían contradiciendo
2. Contarlo igual que un programa en todos lados (elegida): una sola regla para todo lo que se espera

**Decisión:** Amplía D-445. Una IA que terminó su turno y dejó algo de fondo cuenta como «Esperando», con qué espera, en su pestaña del chat, la del proyecto, la tarjeta de Inicio, la barra de abajo y Frentes. Si otra IA del proyecto escribe, manda «Trabajando». Si la misma espera algo de fondo y un programa, cuenta una sola vez y dice las dos cosas.

**Motivo:** Para quien mira es lo mismo: nadie escribe, y algo sigue en marcha.

**Consecuencias:** La barra de abajo ahora también cuenta a estas IA, como «esperando». Un lugar nuevo que diga cómo va una IA tiene que usar la misma cuenta (`src/compartido/avanzando.ts`). El celular queda como estaba.

## D-450 — Publica la Biblioteca la PC donde se arma Iridium, con la cuenta dueña de su repositorio

- **Fecha:** 2026-12-30
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I30
- **Estado:** vigente

**Contexto:** Publicar está solo en la PC que publica Iridium (D-430), y nada decía cuál es (T-372, E-113).

**Opciones consideradas:**
1. Las dos señales que ya existen: Iridium se arma en esa PC (su carpeta `release`) y git tiene la sesión de la cuenta dueña del repositorio de donde se actualiza. A favor: no hay nada que configurar y sin permiso para subir no hay botón. En contra: mirar las cuentas de git tarda un momento
2. Un interruptor en Ajustes. A favor: explícito. En contra: se puede prender donde no se puede subir, y hay que acordarse
3. Solo la sesión de GitHub. En contra: el botón saldría también en otra PC del usuario, con una biblioteca distinta

**Decisión:** Hacen falta las dos señales: la PC tiene la carpeta donde se arma Iridium y git tiene la sesión de la cuenta dueña del repositorio que dice `app-update.yml`. Sin las dos, el botón no está y el proceso principal rechaza el pedido.

**Motivo:** Son las mismas condiciones con las que esa PC ya publica las versiones de Iridium, y no piden nada al usuario.

**Consecuencias:** Si Iridium se arma en otra PC, el botón pasa a esa. En desarrollo no hay `app-update.yml`: el botón no sale, y las pruebas usan un GitHub de mentira con `IRIDIUM_BIBLIOTECA_GITHUB`, que solo acepta una dirección de la misma PC.

## D-451 — Lo que salió con Publicar le gana siempre a las entradas del repositorio

- **Fecha:** 2026-12-30
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I30
- **Estado:** vigente

**Contexto:** Hasta sacar la semilla hay dos orígenes: lo publicado y `recursos/biblioteca`, que lleva la fecha del armado. Comparando solo fechas, cada versión de Iridium volvería atrás lo publicado (T-372, E-113). Además, la definición abría el zip con 7-Zip.

**Decisión:** La ficha de lo publicado lleva la huella de su zip, y la que tiene huella le gana a la que no, sin mirar la fecha. Entre dos publicadas, la más nueva. La última publicada y la anterior quedan guardadas en los datos de Iridium: con ellas se compara, se arma cada versión y se rehace la carpeta si falta. Después de publicar, lo publicado pasa a ser la base, y una versión nueva que esperaba deja de esperar. El zip se arma y se abre con código propio, en memoria, sin 7-Zip.

**Motivo:** Un solo origen después del primer Publicar. Con el zip en memoria nada toca el disco hasta que todo está revisado, y uno que miente su tamaño no llena la PC.

**Consecuencias:** Desde el primer Publicar, lo que se escriba en `recursos/biblioteca` ya no llega a la carpeta Biblioteca de nadie: las guías entran con `biblioteca_guardar`. Por eso la semilla se saca del repositorio enseguida (`modulos/plantillas/definicion-biblioteca-aparte.md` › Sacar la semilla).

## D-452 — Al publicar la Biblioteca, la duda frena; al guardar, no

- **Fecha:** 2026-12-30
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I30
- **Estado:** vigente

**Contexto:** Una regla de claves más dura al guardar frena código inocente y la IA no puede seguir sola; al publicar, una clave que se escapa queda en internet (D-443, D-444, T-372, E-113).

**Decisión:** Amplía D-444. Al guardar se frena lo que tiene forma de clave. Al publicar se frena también lo que podría serlo, en toda la biblioteca, y la pantalla muestra el renglón para decidir. El pedido a la IA y el registro dicen la entrada, qué es y la línea, nunca el dato. Una carpeta de otra persona, un programa cambiado y una entrada con una versión nueva sin elegir solo avisan. Las reglas de escritura que se sumaron después no frenan las entradas de antes.

**Motivo:** Al publicar hay alguien mirando la pantalla y un error no se deshace; al guardar no hay nadie, y todo se deshace.

**Consecuencias:** Algún aviso será en falso: se arregla cambiando ese renglón. Si uno se repite, se corrige la regla en `src/main/core/claves.ts`, con su caso en `tests/pl30-claves.test.ts`.

## D-453 — Lo que un paso espera se decide con una sola regla, y lo que no se puede comprobar se dice así

- **Fecha:** 2026-12-30
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I21
- **Estado:** vigente

**Contexto:** La lista de lo que se podría repartir y el control miraban por separado si un `depende` todavía esperaba algo, y se contradecían. Además, un motivo escrito en palabras no se puede entender siempre (E-101, E-124; completa D-361 y D-448).

**Decisión:** Los dos usan `mirarEspera`. Si lo que nombra el paso ya está pero dice algo más, la lista contesta «puede que todavía espere algo» y el control no avisa.

**Motivo:** Sacar un `depende` de más haría empezar un paso antes de tiempo; avisar de menos solo lo deja esperando, y la lista lo muestra.

**Consecuencias:** Un cambio en cómo se escribe lo que se espera se hace en esa función, con su caso en `tests/e124-motivos.test.ts`, y en `formatos/ruta.md`. Repartir solo no puede tomar un paso en duda.

## D-454 — Lo pesado no corre en el proceso principal: git, las tarjetas y el control van en hilos aparte

- **Fecha:** 2026-12-30
- **Ámbito:** Plugins
- **Hito o paso:** T-303
- **Estado:** vigente

**Contexto:** Un plugin con zoom y arrastre se sentía muy lento con varias IA trabajando. Medido con `tools/medir-plugin.ts`: el proceso principal, que reparte la rueda, los clics y los pedidos de `$`, se trababa de 3,1 a 4,3 s de cada 10, con esperas de hasta 0,9 s. Lo causaban lanzar `git` (Windows traba al hilo que lanza un programa), el control de cada proyecto que cambiaba, y volver a leer todos los documentos del proyecto abierto cuando cambiaba uno, con una forma lenta de comparar nombres.

**Opciones consideradas:**
1. Hilos aparte dentro de Iridium (elegida): no cambia qué se lee ni cuándo; si un hilo se cae, las lecturas se hacen como antes y queda en el registro
2. Leer menos seguido: baja la frecuencia de los tirones, no su largo, y la lista llega más tarde
3. Un proceso aparte: aísla más, pero ocupa bastante más memoria para lo mismo

**Decisión:** `git` se lanza con `execFileAparte` (`infra/programas-aparte.ts`); las tarjetas y el control corren en `main/hilo-proyectos.ts`; el índice de documentos relee solo el que cambió; y los nombres se comparan con `compartido/orden.ts`.

**Motivo:** Es lo que hacía esperar a toda la ventana, no solo a los plugins. Los permisos y el encierro de los plugins no cambian.

**Consecuencias:** Código nuevo que corra `git` seguido usa `execFileAparte`, y uno que recorra documentos enteros va al hilo. Un programa que ya se pidió no se repite si el hilo se cae: falla y se avisa. Lo cuida `tests/t303-plugins-fluidos.test.ts`; los tiempos se miran con `tools/medir-plugin.ts`.
## D-455 — Una palabra que la biblioteca ya usa no cuenta como clave al guardar; al publicar, la duda sigue frenando

- **Fecha:** 2026-12-30
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I30
- **Estado:** vigente

**Contexto:** Una contraseña de solo letras («clave: medusaverde») y un texto común («clave: velocidad») tienen la misma forma. En E-138 las reglas dejaban salir muchas de las primeras y no dejaban guardar algunas de las segundas.

**Opciones consideradas:**
1. Sumar una regla por cada forma nueva: siempre aparece otra
2. Comparar con las palabras que ya usa la biblioteca que trae la app: distingue la mayoría, y las contraseñas hechas de palabras comunes se escapan en algunos lugares

**Decisión:** La segunda, en `src/main/core/claves.ts`; amplía D-444 y D-452. Al guardar, una palabra conocida detrás de «clave», «pass» o «token» entra; detrás de «contraseña», no. Al publicar, una palabra desconocida o con un número detrás de cualquiera de esos nombres frena, y una conocida sola en su renglón también.

**Motivo:** Al publicar, un error no se deshace; al guardar, frenar un texto común deja a la IA sin poder seguir.

**Consecuencias:** Las palabras salen de las entradas que trae la app (`comunes`): si se sacan del repositorio (T-372), tiene que seguir habiendo una biblioteca de donde sacarlas. Las formas que se sabe que salen están en `SIGUEN_SALIENDO`, en `tests/pl30-claves.test.ts`.

## D-456 — Dos entradas de la Biblioteca se parecen por todo lo que dicen su título y su resumen, no por el título solo

- **Fecha:** 2026-12-30
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I25
- **Estado:** vigente

**Contexto:** Al guardar una entrada, Iridium le nombra a la IA las que ya tratan lo mismo. Bastaba con que medio título de una estuviera en la otra: con títulos de dos palabras alcanzaba una sola, como «videojuego». Con la wiki crecida nombraba 94 pares, la mitad sin relación, y su prueba medía el promedio por página, que sube solo al sumar temas vecinos (E-130).

**Opciones consideradas:**
1. Subir el tope del promedio: no arregla nada y vuelve a fallar con cada tanda
2. Comparar el texto entero de las páginas: une las que hablan de muchos temas y separa peor
3. Comparar título y resumen enteros, con las palabras raras pesando más: separa mejor y es rápido

**Decisión:** Se comparan el título y el resumen enteros. Una palabra suelta no alcanza: tiene que haber una en los dos títulos, o dos que estén en el título de alguna. Una página y la general de la que dice ser parte se nombran siempre. La prueba usa pares fijos juzgados a mano (33 que tratan lo mismo y 48 que solo comparten palabras), veinte páginas inventadas y cinco de otros temas.

**Motivo:** Los pares fijos no cambian al crecer la Biblioteca, y fallan tanto si se nombra de más como si se deja de nombrar.

**Consecuencias:** Si la prueba falla, se revisa la función o el par, nunca el tope. Si una entrada cambia de nombre, se corrige en las listas de la prueba. Cuando las entradas salgan del repositorio, esas listas necesitan una muestra propia.
## D-457 — Una pregunta se arma con piezas de una colección compartida en la Biblioteca, y lo que hay que mirar se ve en ella

- **Fecha:** 2026-12-30
- **Ámbito:** Preguntas
- **Hito o paso:** 10
- **Estado:** vigente

**Contexto:** Q-593 (T-401): la IA nombra scripts, modelos o capturas y el usuario tiene que ir a buscarlos. Había que elegir cuánto controla la IA lo que se ve en Pendientes.

**Opciones consideradas:**
1. Todo en su lugar, y después videos y sonidos: sin formato nuevo, pero un modelo 3D se sigue abriendo en su plugin
2. Solo todo en su lugar: lo más rápido y lo que menos muestra
3. Piezas, con una colección que se reutiliza (elegida, cambiada por el usuario): lo más grande, y sirve a todos los proyectos sin programar cada vez el mismo formato

**Decisión:** La IA arma la pregunta con una colección chica de piezas y funciones ya hechas, que vive en la Biblioteca de Iridium y comparten todos los proyectos; no las programa cada vez. Menos botones y más ver: imágenes y maquetas se ven en chico y un clic las agranda; un modelo 3D se ve como miniatura y un clic lo abre en grande y en 3D, ahí mismo. Un botón queda solo para lo que no se puede mostrar en la pregunta.

**Motivo:** En ocasiones hay que probar y comparar cosas, y los pendientes completos dejan todo ordenado. Compartirla evita que cada proyecto cree los mismos formatos.

**Consecuencias:** Reemplaza a D-434 para los modelos 3D dentro de una pregunta; en el chat sigue la captura con su botón. Las instrucciones de una prueba dejan de arrancar plegadas (D-044). El visor en grande es uno solo para todo Iridium (E-162). El diseño y sus maquetas (E-161) los aprueba el usuario antes de construir. Hoy el zip de la Biblioteca lleva solo .md, .css y .py: una pieza con código pide definir cómo se publica y se aísla.

## D-458 — Lo que Iridium podría hacer solo se pregunta en el chat, sin pantalla propia

- **Fecha:** 2026-12-30
- **Ámbito:** En paralelo
- **Hito o paso:** PA-I21
- **Estado:** vigente

**Contexto:** La lista de lo que Iridium podría repartir solo, con el motivo de cada cosa que queda afuera, ya se arma (D-448), pero solo la ve la IA. Q-591 preguntaba dónde verla.

**Opciones consideradas:**
1. En Frentes › Ahora, debajo de la cola y plegada (recomendada): al lado de lo que trabaja, con maqueta antes
2. En el camino de cada frente, al lado de cada paso: para ver todo hay que recorrer los frentes
3. Solo en el chat, como ahora (elegida): no se dibuja nada

**Decisión:** Queda solo en el chat: cuando el usuario quiere saberlo, se lo pregunta a la IA del proyecto. No se dibuja ninguna pantalla.

**Consecuencias:** Se descarta el paso de verla en Iridium de PA-I21. Que Iridium reparta solo de esa lista sigue igual y no espera nada.

## D-462 — Una corrida de pruebas sin nada escrito en 20 minutos se corta; el motor nunca

- **Fecha:** 2026-12-30
- **Ámbito:** agentes
- **Hito o paso:** T-408
- **Estado:** vigente

**Contexto:** El 2026-12-30 una corrida colgada retuvo el turno de las pruebas más de diez horas. Hacía falta distinguirla de una lenta, con lo medido en 596 corridas de verdad: con el turno de las pruebas, la mitad tardó 1 minuto, 95 de cada 100 menos de 12 y la más larga 29; con el del motor, la más larga 89. La colgada llevaba 634, gastaba un núcleo entero y en diez horas no cambió ningún archivo de su carpeta.

**Opciones consideradas:**
1. Mirar solo la salida que guarda Iridium: simple, pero corta una lenta que escribe en su propio archivo
2. Mirar el uso de procesador: la que se colgó gastaba un núcleo entero
3. Solo un tope de tiempo: o corta las largas a propósito o deja esperar horas
4. Mirar lo que escribe, en su salida y en su carpeta, con el movimiento de sus procesos como duda y un tope (elegida)

**Decisión:** Avanza lo que escribe en su salida o cambia un archivo de su carpeta. Con el turno de las pruebas: 20 minutos sin escribir nada ni otro movimiento, se corta; si no escribe pero sus procesos se mueven (escriben en otro lado, abren otros), se avisa a los 20 minutos y se corta a la hora; si escribe y no termina, se avisa a la hora y media y se corta a las 4 horas. Con el turno del motor nunca se corta: se avisa a los 45 minutos quieto o a las 3 horas. La IA que lo corre puede decir cuánto tarda (`minutos`). Al abrir Iridium o despertar la PC se mira 10 minutos antes de decidir, y lo que la PC durmió no cuenta. A la segunda vez que se cuelga, el encargo queda frenado.

**Motivo:** 20 minutos en silencio total está lejos de lo que hacen las corridas sanas, y ante cualquier señal dudosa se avisa primero. Un juego abierto a propósito se ve igual que uno colgado, y cerrarlo puede perder trabajo.

**Consecuencias:** Una prueba larga y callada tiene que escribir por dónde va o decir sus `minutos`. Los tiempos están en `PLAZOS` (`src/main/core/programas.ts`): si se corta una sana, se cambian ahí con las corridas guardadas en `programas/`.
## D-463 — Los estilos de la Biblioteca se mencionan en el chat como referencia, no se piden

- **Fecha:** 2026-12-31
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I31
- **Estado:** vigente

**Contexto:** La UX preveía «Usar en un proyecto» (BI-3): elegir un estilo dejaba citado el pedido de usarlo. Al aprobar T-318 el usuario lo cambió: «no es tan forzoso como obligar a usar un estilo, pueden simplemente mencionarse en el chat uno o varios de ellos y la IA simplemente los tiene ahí a su alcance».

**Opciones consideradas:**
1. Usar en un proyecto, un pedido con un solo estilo: directo, pero obliga y no deja comparar
2. Mencionar uno o varios, cada uno como una cita aparte (elegida): el usuario escribe alrededor lo que quiera, y saca uno sin tocar los otros

**Decisión:** Un estilo o un movimiento se ve en grande y desde ahí se menciona. Dentro de un proyecto va a su chat; desde el inicio se elige el proyecto, y puede ser más de uno, sin salir de la Biblioteca. Cada mención es una cita con la misma pieza de Citar, sin enviar (D-196). Su texto dice cuál es, qué es y dónde leerlo, y que es solo una mención: nunca pide ni ordena usarlo.

**Motivo:** Lo pidió el usuario: la IA los tiene a mano y qué hacer con ellos sale de lo que él escriba.

**Consecuencias:** Una prueba cuida que el texto de una mención no lleve una orden. Citar una entrada entera sigue igual: ahí sí se pide leerla, porque se quiere hablar de ella. Un catálogo nuevo con muestras vivas trae la mención sin nada más.
## D-459 — La papelera llena borra sola las copias viejas que hacen falta, también las de esta semana

- **Fecha:** 2026-12-30
- **Ámbito:** Frentes
- **Hito o paso:** 10 (T-407)
- **Estado:** vigente

**Contexto:** D-409 y D-439 no dejaban borrar nada de menos de una semana. Con copias de seguridad grandes, los 20 GB se llenaron en días: un encargo se frenó, otros diez quedaron detrás y el usuario tenía que borrar 48 copias a mano o esperar cinco días. Pidió que se vacíe sola (T-407).

**Opciones consideradas:**
1. Seguir esperando la semana y avisar mejor: no se pierde nada reciente, pero todo queda parado hasta que el usuario borre
2. Borrar solo lo más viejo sin límites: nunca se frena, pero puede dejar a un encargo abierto o a un proyecto sin vuelta atrás
3. Borrar solo lo más viejo, las justas, cuidando lo reciente y lo abierto (elegida)

**Decisión:** Cuando falta lugar, para un encargo o al cerrar una copia, Iridium junta lo repetido y borra en este orden hasta que entre: lo vencido, lo de más de una semana y las copias de antes de un encargo de menos de una semana. Nunca borra solas las 3 últimas de cada proyecto (3 copias de antes y, aparte, 3 de lo que quedó al cerrar) ni las de encargos abiertos. Lo que quedó al cerrar una copia conserva su semana. Si ni así entra, no borra nada, avisa al usuario con cuántos encargos frena y le pide solo lo que hace falta.

**Motivo:** Una copia de antes solo sirve para volver atrás, y las que más se usan son las últimas; lo que quedó al cerrar puede ser trabajo que nadie entregó. Con 3, un proyecto con el que se trabaja a diario conserva varias vueltas atrás y no llena la papelera él solo.

**Consecuencias:** Cambia el plazo de una semana de D-409 y D-439; siguen iguales los 20 GB, los 30 días y los enlaces duros. Las 3 últimas se cuidan también pasada la semana, hasta cumplir su mes. Lo borrado queda anotado un mes en `papelera-borradas.json` y se ve en Frentes › Ahora; lo que solo cumplió su mes no se anota. Si no se puede leer `encargos.json`, se cuidan todas las copias de antes.

## D-461 — La papelera llena borra sola las copias viejas que hacen falta, también las de esta semana

- **Fecha:** 2026-12-30
- **Ámbito:** Frentes
- **Hito o paso:** 10 (T-407)
- **Estado:** reemplazada por D-459 (es la misma, anotada dos veces)

**Contexto:** D-409 y D-439 no dejaban borrar nada de menos de una semana. Con copias de seguridad grandes, los 20 GB se llenaron en días: un encargo se frenó, otros diez quedaron detrás y el usuario tenía que borrar 48 copias a mano o esperar cinco días. Pidió que se vacíe sola (T-407).

**Opciones consideradas:**
1. Seguir esperando la semana y avisar mejor: no se pierde nada reciente, pero todo queda parado hasta que el usuario borre
2. Borrar solo lo más viejo sin límites: nunca se frena, pero puede dejar a un encargo abierto o a un proyecto sin vuelta atrás
3. Borrar solo lo más viejo, las justas, cuidando lo reciente y lo abierto (elegida)

**Decisión:** Cuando falta lugar, para un encargo o al cerrar una copia, Iridium junta lo repetido y borra en este orden hasta que entre: lo vencido, lo de más de una semana y las copias de antes de un encargo de menos de una semana. Nunca borra solas las 3 últimas de cada proyecto (3 copias de antes y, aparte, 3 de lo que quedó al cerrar) ni las de encargos abiertos. Lo que quedó al cerrar una copia conserva su semana. Si ni así entra, no borra nada, avisa al usuario con cuántos encargos frena y le pide solo lo que hace falta.

**Motivo:** Una copia de antes solo sirve para volver atrás, y las que más se usan son las últimas; lo que quedó al cerrar puede ser trabajo que nadie entregó. Con 3, un proyecto con el que se trabaja a diario conserva varias vueltas atrás y no llena la papelera él solo.

**Consecuencias:** Cambia el plazo de una semana de D-409 y D-439; siguen iguales los 20 GB, los 30 días y los enlaces duros. Las 3 últimas se cuidan también pasada la semana, hasta cumplir su mes. Lo borrado queda anotado un mes en `papelera-borradas.json` y se ve en Frentes › Ahora; lo que solo cumplió su mes no se anota. Si no se puede leer `encargos.json`, se cuidan todas las copias de antes.

## D-464 — Entregar una carpeta suma y cambia; se borra solo lo que se nombra, y lo que se arma en el proyecto se dice aparte

- **Fecha:** 2026-12-31
- **Ámbito:** En paralelo
- **Hito o paso:** 10 (T-387)
- **Estado:** vigente

**Contexto:** Un encargo decía entregar una carpeta de 7 GB que solo se puede armar en el proyecto. Iridium exigía tenerla en la copia y, con un archivo suelto ahí, quiso guardar en la papelera la del proyecto entera (T-387). No borraba nada del proyecto, pero la copia de antes abarcaba todo el destino. Faltaba además decir cómo se borra a propósito un archivo de una carpeta que se entrega.

**Opciones consideradas:**
1. Que la carpeta del proyecto quede igual a la de la copia, borrando lo que falte: un archivo que no se trajo se pierde sin que nadie lo pida
2. Que el frente borre a mano con la carpeta en la mano: queda sin copia en la papelera y puede borrar lo que cambió otro
3. Que lo nombre, archivo por archivo, y lo borre Iridium: es más escritura, pero queda guardado y nunca pasa por descuido

**Decisión:** De una carpeta que se entrega, Iridium toca y guarda antes solo los archivos que pisa. Lo que falta en la copia nunca se borra: se borra lo que el frente nombra en `borra` al pedir la carpeta, archivo por archivo, ya borrado de su copia, con copia en la papelera y solo si nadie más lo cambió. Lo que se arma en el proyecto va en `arma`: no se exige en la copia, no vuelve a ella y no se guarda antes, salvo los niveles. Un pedido en espera se corrige volviendo a pedir, sin perder el lugar, o se retira con la acción `cancelar`.

**Motivo:** Que falte un archivo en la copia es lo normal, porque nadie trae 7 GB para cambiar uno, así que no puede significar «bórralo». Y guardar lo que no se toca llenaba la papelera sin proteger nada.

**Consecuencias:** Lo que un frente cambie a mano o con el motor en una carpeta que entrega, y no venga de su copia, ya no queda guardado antes: para eso se nombra en `cambia`, que se sigue guardando entero. De lo que va en `arma` no hay vuelta atrás, así que ahí va solo lo que se vuelve a armar. Dos encargos que arman lo mismo van de a uno.

## D-465 — Al juntar una copia, las listas se unen sin mirar el final de línea y no entra una unión que suma códigos repetidos

- **Fecha:** 2026-12-31
- **Ámbito:** En paralelo
- **Hito o paso:** T-385
- **Estado:** vigente

**Contexto:** `decisiones.md` y `trabajo.md` se juntan sumando (D-254). Con final de línea de Windows en un lado y de Unix en el otro, ninguna línea coincidía y la lista quedaba entera dos veces, sin que nada lo frenara.

**Opciones consideradas:**
1. Fijar el final de línea del proyecto o la configuración de su git: cambia archivos del usuario que nadie pidió tocar
2. Pedirle a git que ignore el final de línea en todo el merge: alcanza a los demás archivos y deja la lista con los dos finales mezclados
3. Unir Iridium esos dos documentos, y revisar los códigos siempre: es más código, pero no toca nada más

**Decisión:** Cuando los dos lados cambiaron uno de esos documentos, Iridium lo une sin mirar el final de línea, deja el que usa el proyecto y pone entero lo que agregó cada lado, porque git mezclaba los textos de dos decisiones con renglones iguales. Antes de traer lo del proyecto a la copia y antes de llevar la copia al proyecto, cuenta los códigos: si alguno quedaría repetido más veces que antes, no junta nada, nombra los códigos y le dice a la IA de la copia cómo seguir. Un merge a mano también se revisa al entrar.

**Motivo:** Una lista repetida no choca para git, así que entra callada y después cuesta separarla. Frenarla antes deja el arreglo en la copia, donde está quien sabe qué escribió.

**Consecuencias:** Dos IA que usaron el mismo número para cosas distintas ya no se juntan hasta que una lo cambie: antes entraba y lo marcaba el control. Si se suma otro documento a los que se juntan sumando, hay que decir cómo se cuentan sus códigos. Los merges a mano que Iridium pide llevan `-Xignore-cr-at-eol`.

## D-466 — Un proyecto que se llama como una palabra común solo frena la publicación escrito como nombre

- **Fecha:** 2026-12-31
- **Ámbito:** Compartir
- **Hito o paso:** T-412
- **Estado:** vigente

**Contexto:** Del 2026-12-27 al 2026-12-31 ninguna versión salió a GitHub: el repaso de lo privado tomaba palabras comunes de cuatro guías por nombres de otros proyectos.

**Opciones consideradas:**
1. Tomar como común lo que ya dice el texto que se repasa: simple, pero un nombre de verdad que se cuela pasaría solo
2. Buscar todos los nombres solo con sus mayúsculas exactas: sin diccionario, pero un nombre distintivo en minúsculas pasaría
3. Un diccionario aparte, de español y de inglés, que dice cuáles son comunes, y esos se buscan solo escritos como nombre (elegida)

**Decisión:** Un nombre es común si es una sola palabra del diccionario, con o sin un «mi» o un «el» delante. Ese frena solo escrito como nombre: con «Mi Faro», «mi faro» pasa y «Mi Faro» frena. Los demás frenan escritos de cualquier forma, como siempre. En la duda (la palabra con mayúscula al empezar una oración) frena. Las notas de la versión las mira solo el repaso de la app, que ya descarta las palabras de las dependencias. Al guardar en la Biblioteca y al publicarla no cambia nada.

**Motivo:** El diccionario no depende del texto que se repasa, así que un nombre que se cuela no se vuelve «común» por estar ahí.

**Consecuencias:** Vale también para las apps de la Tienda, que usan el mismo repaso. Un nombre común escrito en minúsculas («en cloud») pasa: no se distingue de la palabra. El diccionario pesa 306 KB en la app; se cambia con tools/armar-palabras.ts.

## D-468 — Una versión lista de Iridium entra en un plazo: a los 30 minutos nada nuevo empieza solo hasta que entre

- **Fecha:** 2026-12-31
- **Ámbito:** Orden
- **Hito o paso:** 10 (T-430)
- **Estado:** vigente

**Contexto:** Con D-122 la versión lista entraba solo si encontraba un hueco sin nadie trabajando. Con encargos todo el día el hueco casi no llegaba: una esperó 10 h 46 min. La frenaban los programas de los encargos, que en realidad siguen solos, y los commits nuevos, que la tapaban. Medido en 1326 turnos de IA en copias, de 7 días: la mitad dura 1 minuto, 95 de cada 100 menos de 21 y 99 de cada 100 menos de 40.

**Opciones consideradas:**
1. Seguir esperando un hueco: no corta ni demora nada, pero puede no entrar nunca
2. Cortar lo que trabaja al cumplirse el plazo: entra seguro, a costa de perder turnos a medias
3. Dejar de empezar cosas nuevas al cumplirse el plazo, con un límite, un aviso y otra vuelta (elegida)

**Decisión:** Ajusta D-122, D-329 y D-425. Un programa de `correr` ya no impide reiniciar: sigue solo y se retoma. Sí lo impiden una IA a mitad de un turno, lo que dejó de fondo, una consola, una carpeta que se da o se junta y una sincronización con GitHub. El plazo cuenta desde la primera versión lista. A los 30 minutos, y si no se está usando Iridium, queda «por entrar»: no se arma otra, y los encargos, el avance solo y el enjambre no empiezan nada; lo pedido queda guardado y el enjambre sigue al volver. A los 60 minutos sale un aviso que nombra qué falta, con Actualizar ahora. A los 40 minutos de estar por entrar, el trabajo se suelta una hora y se vuelve a probar. Dos reinicios solos van separados por 2 horas como mínimo. Con el usuario usando Iridium no se reinicia ni se frenan los encargos.

**Motivo:** Los 40 minutos alcanzan para que termine 99 de cada 100 turnos. Frenar los encargos mientras el usuario la usa sería en vano: igual no se puede reiniciar. Las 2 horas dejan correr la vigilancia de programas colgados, que vuelve a empezar con cada reinicio, y la demora extra es la menor de las propuestas.

**Consecuencias:** Con mucho trabajo, los encargos pueden quedar quietos hasta 40 minutos cada tanto, y Frentes lo dice. Una IA que nunca termina su turno todavía puede demorar la versión: sale el aviso. Los plazos están en `PLAZOS_ENTRADA` (`src/compartido/actualizar.ts`). Se revisa si una versión tarda más de unas 3 horas en entrar sin que nadie use Iridium.
## D-467 — De un encargo abierto se cuidan la primera copia y las 2 últimas, y el freno por la papelera se recuerda

- **Fecha:** 2026-12-31
- **Ámbito:** Frentes
- **Hito o paso:** 10 (T-429)
- **Estado:** vigente

**Contexto:** D-459 cuidaba todas las copias de antes de un encargo abierto. Uno que entregó nueve veces el juego empaquetado ocupó 11,6 de los 20 GB él solo, y otro empaquetado podía volver a frenar todo. Además, el freno se avisaba una sola vez: ese salió a las 02:26 y nadie lo vio hasta las 08:45. Reabrir Iridium no lo repetía y al celular no llegaba.

**Opciones consideradas:**
1. Seguir cuidando todas y subir el tope: no resuelve que uno solo la llene, y el tope lo decide el usuario
2. Cuidar solo las últimas: libera más, pero se pierde cómo estaba el proyecto antes de empezar
3. Cuidar la primera y las 2 últimas, y borrar las del medio solo si hace falta lugar (elegida)

**Decisión:** De cada encargo abierto se cuidan siempre la primera copia y las 2 últimas. Las del medio entran en el mismo orden que las demás copias de antes: las más viejas primero, solo las justas y solo si hace falta lugar. Antes de borrar una, los archivos que ninguna anterior de ese encargo tiene pasan a la primera, y ese lugar no se cuenta como liberado. Un freno por la papelera se avisa en Windows y en el celular al empezar, cada 2 horas mientras siga y una vez al reabrir Iridium; un intento que falla en el medio no avisa.

**Motivo:** La primera sirve para deshacer el encargo entero y las últimas, para volver un paso atrás; las del medio casi no se usan. Cada copia guarda solo lo que pisó esa entrega, así que una del medio puede tener el único original de un archivo: por eso pasa a la primera. Un solo aviso de madrugada se pierde entre los demás.

**Consecuencias:** Ajusta D-459; siguen iguales los 20 GB, las 3 últimas de cada proyecto, la semana de lo que quedó al cerrar una copia y, si no se puede leer `encargos.json`, cuidar todas. La primera copia puede sumar archivos que el encargo creó después, no solo los que ya estaban. Ya no se puede volver a cualquier entrega del medio de un encargo abierto. El celular recibe este aviso como «te espera», sin actualizar su app.

## D-474 — Lo que Iridium escribe en las ideas se guarda solo en git, T-n por T-n

- **Fecha:** 2026-12-31
- **Ámbito:** ideas
- **Hito o paso:** T-435
- **Estado:** vigente

**Contexto:** Un pedido escrito en docs/trabajo.md quedó sin commit y frenó dos encargos terminados (E-181). Las demás escrituras de Ideas tenían el mismo hueco.

**Opciones consideradas:**
1. Usar la fila de las respuestas con `git commit -- archivo`: poco código, pero se lleva lo que otro tenga en el mismo archivo y pierde lo pendiente si Iridium se cierra
2. Esperar a que el archivo no tenga nada de otro: no mezcla, pero el pedido puede quedar suelto mucho rato
3. Anotar cada T-n antes y después de escribirlo, y armar el commit con solo eso en un índice aparte: más código, no mezcla ni pierde nada

**Decisión:** Cada escritura se anota antes de hacerse en `ideas-por-guardar.json`, en los datos de Iridium, y se borra de ahí cuando está en un commit. El commit «Ideas: T-n» se arma sobre la versión de git con solo los T-n y las notas que escribió Iridium, en un índice aparte y con el candado de git. Es local: lo sube la sincronización sola. Se guarda al escribir y, si no se pudo, al juntar una copia y al soltar la carpeta. Juntar, sincronizar y guardar van en una sola fila por proyecto. Un commit que solo cambia docs/ no vuelve a armar la app.

**Motivo:** Es lo más simple que cumple las tres cosas a la vez: no llevarse nada ajeno, no perder un T-n si Iridium se cierra u otro descarta sus cambios, y no depender de internet.

**Consecuencias:** Toda escritura nueva de Iridium en trabajo.md o docs/ideas/ tiene que pasar por el `registro` de su lugar (`LugarIdeas`). Lo que anota la IA con anotar_* no entra: lo guarda ella. Un T-n escrito por otro y sin guardar espera a que su dueño lo guarde. Si alguien borra a propósito un T-n que Iridium todavía no guardó, se rehace. Con copias abiertas se guarda en su rama de base; sin ellas, en la rama donde se escribió, y si se está en otra, espera a volver (si esa rama ya no existe, en la actual). Si otro trabajo llega de otra PC con el número de una idea sin guardar, la idea toma uno nuevo, con su nota. Si el proyecto deja `docs/` fuera de git, no se guarda nada.
## D-470 — En la PC que publica la Biblioteca, la carpeta manda: nada espera, nada la cambia ni le borra

- **Fecha:** 2026-12-31
- **Ámbito:** Biblioteca
- **Hito o paso:** T-433
- **Estado:** vigente

**Contexto:** R-251: el cartel «Hay una versión nueva» salía seguido en la PC desde la que se publica. La carpeta se comparaba con las entradas que trae la app, casi siempre más viejas, y con las reglas de cualquier otra PC (D-430). Pero lo que hay en esa carpeta es la versión oficial: de ahí sale lo publicado.

**Opciones consideradas:**
1. Esconder solo el cartel. A favor: poco cambio. En contra: las entradas seguirían esperando por dentro y frenarían Publicar, y una que no tocaste se seguiría reemplazando
2. No traer nunca nada en esa PC. A favor: lo más simple. En contra: una entrada nueva que solo trae la app no llegaría nunca
3. La carpeta manda y solo entra lo que nunca tuvo (elegida)

**Decisión:** En la PC que publica (las dos señales de D-450), lo que trae la app o lo publicado no deja nada esperando, no reemplaza y no borra. Entra solo una entrada que esa carpeta no tuvo nunca; una que se borró no vuelve. Las que ya esperaban dejan de esperar al abrir, como si se eligiera «Quedarme con la mía»: su texto queda en `.iridium/versiones/`. Que la PC es esa queda anotado en los datos de Iridium (`biblioteca/oficial.json`): si git no contesta al abrir, vale lo anotado, y deja de valer solo si contesta con otra cuenta o si Iridium ya no se arma ahí.

**Motivo:** Lo publicado sale de esa carpeta: nunca puede ser más nuevo que ella. Y una lectura fallida de la cuenta no puede cambiar las reglas de un arranque al otro.

**Consecuencias:** Ajusta D-430 y D-451 solo en esa PC; en las demás siguen el cartel, sus tres opciones y la tabla. Si dos PC cumplieran las dos señales, cada una manda en su carpeta: lo que corrigió la otra no entra solo, y el repaso de Publicar muestra la diferencia antes de subir. Si la carpeta falta, se rehace como antes.

## D-469 — Iridium avisa qué carpeta pesada se copia antes de cada turno, y la IA decide si pasa a lo que se arma

- **Fecha:** 2026-12-31
- **Ámbito:** Frentes
- **Hito o paso:** 10 (T-431)
- **Estado:** vigente

**Contexto:** Un encargo de un juego nombró en `cambia` dos carpetas de versiones armadas, y se copiaron 10,9 GB antes de cada turno, diez veces. D-464 ya permitía decir en `arma` lo que se vuelve a armar, pero nadie se lo recordaba a la IA.

**Opciones consideradas:**
1. Excluir solas las carpetas con nombre de versión armada: no depende de nadie, pero puede dejar sin copia algo que nadie rehace, como la única copia de una versión publicada
2. Subir el tope de la papelera: no resuelve que se copie lo que no hace falta
3. Avisar qué carpeta es y cuánto pesa, y que decida la IA, que sabe si se rehace (elegida)

**Decisión:** Se avisa de una carpeta que git ignora, no está en `arma` y pesa desde 1/40 del tope (unos 500 MB). Al chat del proyecto, cada vez que deja o cambia el encargo; a la IA del frente, al recibir la carpeta o si la frena la papelera, una vez por carpeta. De lo que se entrega solo se avisa al dar la carpeta, con lo que pisa. Pasar algo a `arma` con el encargo trabajando vale desde el próximo turno, desde el chat o al pedirlo, aunque otro encargo en marcha ya cambiara lo mismo. Con la papelera al 80 % de su tope, Frentes › Ahora dice qué encargo ocupa más.

**Motivo:** Por el nombre o el peso no se sabe si alguien puede rehacer una carpeta, y perderla es peor que copiarla de más. Al frente se le dice una vez porque, si se repite en cada turno, terminaría pasando a `arma` trabajo de verdad.

**Consecuencias:** Completa D-464. Si la IA no hace caso, se sigue copiando y vale la limpieza de D-459 y D-467. Los niveles no cuentan en el peso avisado, porque se copian siempre. Al cambiar un encargo, `arma` reemplaza la lista que había, y lo que pasa de `cambia` sigue también ahí: si sale de `arma`, vuelve a copiarse.

## D-471 — Las preguntas con sus piezas se construyen como en las maquetas, las cuatro y en ese orden

- **Fecha:** 2026-12-31
- **Ámbito:** Preguntas
- **Hito o paso:** PR-I10
- **Estado:** vigente (ajustada por D-491: con formato nuevo)

**Contexto:** T-401 y D-457 pidieron que cada pregunta traiga a mano lo que nombra. Q-596 mostró las maquetas con modelo 3D, video, sonido y comparar.

**Decisión:** El usuario eligió la opción A de Q-596: las cuatro piezas, en el orden de `modulos/preguntas/diseno-tecnico-piezas.md` › En qué orden (PR-I10 a PR-I16), empezando por cada cosa junto a su casilla.

**Motivo:** Lo primero que se nota es cada cosa junto a su casilla, y los modelos llegan con su seguridad ya probada.

**Consecuencias:** Valen los cambios de `diseno-tecnico-piezas.md` › Lo que cambia al aprobarse: ajusta D-044, D-325, D-332, D-424, D-434, D-446, D-440, D-359 y D-370, cada uno al construirse su tanda. Framework, lector, control, Bandeja y celular cambian juntos (D-086). Ninguna pieza con código se publica antes de PR-I13.

## D-472 — Un clic afuera cierra los cuadros que solo preguntan, no los que tienen algo escrito

- **Fecha:** 2026-12-31
- **Ámbito:** Pulido
- **Hito o paso:** 10 (T-422)
- **Estado:** vigente

**Contexto:** La auditoría (E-163) encontró que el clic afuera cierra unos cuadros y otros no, sin motivo. Se preguntó en Q-597.

**Decisión:** El usuario eligió la opción A de Q-597: el clic afuera cierra (cancela) los cuadros que solo preguntan; los que tienen algo escrito no se cierran así.

**Motivo:** Se cierra rápido y nunca se pierde lo escrito.

**Consecuencias:** Se hace en T-422, sobre la pieza única de los cuadros (T-421), en la tanda 6 de la auditoría. Con Q-598 (opción A) van las seis tandas, una detrás de otra.

## D-476 — Al primero de la fila se le guarda el motor o las pruebas mientras recibe la carpeta o espera algo corto

- **Fecha:** 2026-12-31
- **Ámbito:** Frentes
- **Hito o paso:** T-438
- **Estado:** vigente

**Contexto:** Quien pedía la carpeta y las pruebas juntas podía esperar horas (E-173, el 2026-12-31): al liberarse las pruebas, Iridium lo elegía, pero mientras le preparaba la carpeta se las daba a otro. Lo mismo si en ese momento su propia IA todavía terminaba de responder, el chat del proyecto respondía o se sincronizaba con GitHub. La regla era «por orden de llegada, sin trabar la fila».

**Opciones consideradas:**
1. Guardarle el lugar solo por algo corto y con un tope (elegida): el primero no pierde su turno, y los demás pierden como mucho unos minutos
2. Guardárselo siempre, espere lo que espere: nadie se le adelanta, pero uno que espera un motor abierto frena a toda la PC
3. Anotar el turno antes de preparar la carpeta: si Iridium se cierra a la mitad, hay que deshacerlo

**Decisión:** Mientras Iridium le prepara la carpeta a un encargo, el motor o las pruebas que pidió con ella quedan guardados para él, hasta 10 minutos. Si solo le falta que su IA o el chat del proyecto terminen de responder, o que Iridium termine de sincronizar la carpeta, también, hasta 5 minutos seguidos. Lo guardado no se anota en disco. A quien espera algo largo (la carpeta que tiene otro, un motor abierto, uso, lugar en el disco) no se le guarda nada.

**Motivo:** El que llega primero tiene que recibir lo suyo apenas pueda, sin que una PC entera espere por algo que no se sabe cuándo termina.

**Consecuencias:** Ajusta la regla de `modulos/paralelo/director.md` › Los turnos. Las pruebas o el motor pueden quedar sin usar unos minutos. Lo guardado para un encargo no frena al chat de su mismo proyecto. Si aun así no se le da lo que le tocaba, el registro del día dice por qué. Los topes son `RESERVA_MS` y `RESERVA_PREPARAR_MS`.

## D-475 — Las entradas de la Biblioteca no están en el repositorio: Iridium se arma con lo último publicado

- **Fecha:** 2026-12-31
- **Ámbito:** Biblioteca
- **Hito o paso:** PL-I34
- **Estado:** vigente

**Contexto:** Con la Biblioteca ya publicada en GitHub (Q-595), `recursos/biblioteca/` era un segundo original que no llegaba a nadie (D-451, T-372, E-184). Faltaba decidir de dónde la saca el armado y qué pasa con las pruebas que miraban su contenido.

**Decisión:** El armado pone en la app la última publicada que guarda esta PC, la de Publicar; si no hay ninguna que sirva, baja la de GitHub y la comprueba entera, sin guardarla en los datos de Iridium. Sin ninguna, el armado falla y lo dice. Las pruebas usan una biblioteca de muestra (`tests/muestras/biblioteca/`). Lo que miraban del contenido de los estilos y los movimientos se pide al guardar (`core/biblioteca-catalogo.ts`) y no frena Publicar por lo que ya estaba (D-452).

**Motivo:** Un solo original: la carpeta Biblioteca de la PC que publica. Una app sin Biblioteca, o con una vieja sin que nadie se entere, es peor que un armado que se corta y dice por qué.

**Consecuencias:** Una entrada nueva o corregida llega a las otras PC solo después de tocar Publicar. Para armar Iridium en una PC que nunca publicó hace falta internet la primera vez. Si el framework nombra una entrada nueva, primero se guarda y se publica: Publicar frena si falta y el armado lo avisa. Ninguna prueba compara ya la receta `recetas/actualizacion-en-esta-pc.md` con `build/instalador.nsh`: quien cambie uno corrige el otro.

## D-473 — Un juntado frenado más de 10 minutos se avisa, y Iridium no lo resuelve por su cuenta

- **Fecha:** 2026-12-31
- **Ámbito:** En paralelo
- **Hito o paso:** 10 (E-185)
- **Estado:** vigente

**Contexto:** Un cambio sin guardar en git frenó hora y media la entrega de dos encargos terminados, y solo quedó en el registro. El usuario pidió que no vuelva a suceder.

**Opciones consideradas:**
1. Avisar en el primer intento que falla: molesta con esperas que se resuelven solas en un minuto
2. Que Iridium guarde o aparte lo suelto: puede tapar o mezclar algo del usuario o de otra IA
3. Avisar a los 10 minutos si nadie trabaja en la carpeta, y dejar que lo resuelva quien sabe de quién es (elegida)

**Decisión:** Cuenta desde el primer juntado que no se pudo hacer, y se guarda en la copia (`copias.json`), así reabrir Iridium no lo pone en cero. A los 10 minutos, si nadie trabaja en la carpeta del proyecto, se avisa en Windows y en el celular: una vez, cada 2 horas mientras siga y otra al reabrir. Los que frena lo mismo salen en un solo aviso, con cuántos encargos espera detrás. Vale para cambios sin guardar, otra rama y cualquier falla de git, con encargo o sin él. Iridium mira de nuevo en cada vuelta: al resolverse se va el freno y se junta enseguida.

**Motivo:** La causa puede ser cualquiera, así que lo que decide es el tiempo y no una lista de causas conocidas. Con alguien en la carpeta, lo suelto suele ser lo que está haciendo.

**Consecuencias:** Usa el mismo camino y los mismos tiempos que el aviso de la papelera (D-467). Un choque entre lo del frente y lo del proyecto no entra acá: ya tiene su aviso y lo resuelve la IA. Con la cola frenada por el usuario no se avisa de los encargos. La respuesta de anotar_pregunta, anotar_trabajo y anotar_decision le pide a la IA guardar ese archivo en git en el mismo turno.
## D-477 — El Director manda sobre la cola: empieza ya, ordena y pone condiciones

- **Fecha:** 2026-12-31
- **Ámbito:** En paralelo
- **Hito o paso:** 10 (T-441)
- **Estado:** vigente

**Contexto:** El usuario pidió el 2026-12-31 aprovechar «el trabajo solo» para encolar, que el orquestador pueda iniciar un encargo a la fuerza o mandarlo a la cola y ordenarla con condiciones, y que una IA apagada no se muestre como esperando. La auditoría encontró diez encargos a medias en la fila de las pruebas y el Director con «después de» como única herramienta.

**Opciones consideradas:**
1. Que Iridium decida solo el orden, como hoy: no hay que pensar en la cola, pero nadie puede adelantar lo urgente ni frenar la fila
2. Volver al avance solo de antes, sin encargos: se pierde hablar con el Director y repartir varias cosas a la vez
3. La lista del avance solo (D-448) alimenta la cola y el Director manda sobre ella (elegida)

**Decisión:** El Director, al dejar un encargo, elige empezarlo ya o mandarlo a la cola; la ordena, deja uno para empezar a mano y le pone condiciones. El usuario puede lo mismo desde Frentes › Ahora. Empezar a la fuerza no salta los turnos de la carpeta, el motor ni las pruebas. Lo único que gira en la pantalla es una IA encendida; lo que está en la fila es un estado propio.

**Consecuencias:** Se construye en T-440 y T-441. Reemplaza la ruedita gris de D-449 para la fila y ajusta D-420 si en Q-599 elige el botón. El tope de encargos a medias espera Q-600. Si cambia, revisar `queToca`, la herramienta `encargo` y lo que contesta `frentes_ver`.

## D-478 — Con tres encargos en la fila, no se abre otro

- **Fecha:** 2026-12-31
- **Ámbito:** En paralelo
- **Hito o paso:** 10 (T-441)
- **Estado:** vigente

**Contexto:** Q-600. El 31 había diez encargos empezados y todos esperaban las mismas pruebas: cada uno que entraba en la fila dejaba su lugar y se abría otro.

**Opciones consideradas:**
1. Tres: la espera sumada baja de 73 a 50 horas y las de más de 55 minutos, de 28 a 5 (elegida)
2. Dos: 45 horas y 4 largas, pero la PC puede quedarse sin nada para probar
3. Sin tope: la fila sigue creciendo

**Decisión:** Con tres encargos a medias en la fila, Iridium no abre otro, salvo que el Director lo empiece a la fuerza. El número se puede cambiar, y queda registrado cómo le fue a la fila con cada uno: el usuario quiere subirlo a 4, 5 o 6 cuando los registros muestren que anda bien.

**Consecuencias:** Se construye en T-441. En el repaso de los 30 encargos (`modulos/paralelo/auditoria-esperas.md` › El orden) se mira si conviene subirlo y se le propone.

## D-479 — Los que están en la fila van en un solo botón del chat

- **Fecha:** 2026-12-31
- **Ámbito:** Mapa
- **Hito o paso:** 10 (T-440)
- **Estado:** vigente

**Contexto:** Q-599. Diez frentes con su IA apagada se veían con la misma ruedita que una IA trabajando.

**Opciones consideradas:**
1. Un solo botón, «En la fila 3», que abre la lista en orden (elegida)
2. Cada uno en su pestaña, en gris y con su lugar: no esconde ninguno, pero con diez ocupa tres renglones

**Decisión:** Arriba del chat quedan el Director, los que trabajan, los que corren un programa y los que terminaron sin leer; los de la fila van juntos en «En la fila 3», que al tocarlo muestra la lista en orden. Lo único que gira es una IA encendida; un programa lleva la consola quieta y sus minutos; el robot cuenta solo las IA encendidas. Como `diseno/pantallas/esperas.html`.

**Consecuencias:** Ajusta D-420 (una pestaña por frente) solo para los que están en la fila, y reemplaza la ruedita gris de D-449 y R-246. T-437 suma después lo que falte del progreso.

## D-480 — La segunda vuelta del evaluador, solo cuando hace falta

- **Fecha:** 2026-12-31
- **Ámbito:** Agentes
- **Hito o paso:** 10 (T-446)
- **Estado:** vigente

**Contexto:** Q-601. El evaluador es el 35 % del gasto de los encargos, y 26 de 37 segundas vueltas miraron una corrección de 20 líneas de código o menos.

**Opciones consideradas:**
1. Solo si la corrección es grande o ninguna prueba la cubre: ahorra hasta un 6 % (elegida)
2. Siempre, como hasta ahora
3. Que lo chico lo corrija el evaluador: ahorra cerca del 0,7 % y nadie más mira lo que corrige

**Decisión:** Lo que el evaluador encuentra lo arregla la IA que hizo el trabajo. Si la corrección toca 20 líneas de código o menos y una prueba automática que fallaba antes la cubre, cierra sin otra vuelta, y el informe dice qué prueba fue. Si es más grande o no hay prueba que la cubra, el evaluador vuelve a mirar, una sola vez.

**Consecuencias:** Ajusta D-341 y D-410. Se mide en los diez encargos siguientes qué dejó pasar y se le muestra al usuario; si deja pasar fallas, se vuelve atrás.

## D-481 — La memoria completa se prende por conversación; lo normal sigue en 400 mil

- **Fecha:** 2026-12-31
- **Ámbito:** Paridad
- **Hito o paso:** 10 (T-448)
- **Estado:** vigente

**Contexto:** El usuario pidió usar el millón de tokens de Opus 5.6 en auditorías profundas y propuso subir el límite de Claude Code y que Iridium lo simule para ciertos modelos. El límite de 400 mil no es del modelo: es el valor de fábrica con que Claude Code resume solo, y se puede fijar en cada sesión que abre Iridium. Medido en 14 días: de 79 chats con Opus que se resumieron solos, 69 lo hicieron una sola vez, y llegar a 1 millón les habría sumado cerca de un 36 % de gasto.

**Opciones consideradas:**
1. Subirlo para todo en la configuración de Claude Code y que Iridium frene a los demás: también lo toman VS Code y la terminal, y si Iridium falla al frenar, un frente gasta de más sin que se note
2. Subirlo por modelo: Opus lo usan también los frentes, así que subiría para todos
3. Un interruptor en cada conversación, apagado de entrada (elegida)

**Decisión:** Cada conversación tiene un interruptor «Memoria completa», apagado de entrada. Prendido, Claude Code la resume recién cerca del máximo del modelo; apagado, a los 400 mil. Los frentes, los evaluadores y el avance solo trabajan siempre con lo normal. No se toca la configuración de Claude Code de la PC.

**Consecuencias:** Una conversación nueva empieza apagada. Si Claude Code cambia su valor de fábrica, lo normal lo sigue. Revisar si aparece un modelo que cobra más por contexto largo, como Haiku 5.5 desde los 100 mil.

## D-482 — Las pruebas que miden tiempo van en `pnpm velocidad`, y las largas en partes

- **Fecha:** 2026-12-31
- **Ámbito:** Orden
- **Hito o paso:** T-442
- **Estado:** vigente

**Contexto:** La suite entera salía en rojo por la carga de la PC y no por lo que cambiaba cada encargo, y duraba lo que su archivo más largo (`pa16-encargos`: 422 de 424 s).

**Opciones consideradas:**
1. Subir los topes de tiempo: esconde el problema y no acorta la suite
2. Saltear las de tiempo: se deja de comprobar
3. Aparte y repartidas (elegida)

**Decisión:** Lo que exige un tiempo usa `tests/preparar/velocidad.ts`: el número se exige solo en `pnpm velocidad`, que corre de a una; en `pnpm test` se comprueba el resultado. Un archivo de pruebas de más de un minuto se reparte con `tests/preparar/partes.ts` (`<nombre>.partes.ts` y sus `<nombre>.<n>.test.ts`). Un repositorio de muestra se arma una vez y se copia (`tests/preparar/repo-modelo.ts`).

**Motivo:** Un número medido con quince procesos al lado mide la PC y no a Iridium; y con un archivo largo, agregar procesadores no acorta nada.

**Consecuencias:** Si tocas algo que se mide (el control, la lista de proyectos, las claves), corre también `pnpm velocidad`, sola. Una prueba nueva espera a que algo pase, nunca un tiempo fijo.

## D-483 — Cada encargo prueba lo que tocó; la suite completa corre cada 5

- **Fecha:** 2026-12-31
- **Ámbito:** Orden
- **Hito o paso:** 10 (Q-603)
- **Estado:** vigente

**Contexto:** Q-603. La suite completa ocupó el 35 % del tiempo de pruebas en 60 horas, y 35 de 52 corridas salieron en rojo, casi siempre por pruebas que fallan solas.

**Opciones consideradas:**
1. Cada encargo prueba lo que tocó y la completa corre cada 5 encargos juntados (elegida)
2. Lo mismo, con la completa antes de cada versión: ningún error que las pruebas vean llega a la app de uso diario, pero ahorra menos
3. La completa cada 5 versiones: lo más rápido, y los errores los encuentra el usuario
4. Seguir igual hasta que las pruebas dejen de fallar solas

**Decisión:** Cada encargo de Iridium prueba solo lo que tocó. Iridium corre la completa cada 5 encargos juntados, y antes si se tocó algo que usa toda la app. Si sale en rojo, se busca cuál lo causó y se le encarga el arreglo.

**Motivo:** Ataca lo que más se repite en la fila y un error queda acotado a pocos encargos.

**Consecuencias:** Un error puede llegar a la app de uso diario y estar ahí hasta la próxima completa. Lo construye E-195, después de E-188. Revisar si llegan errores que la completa habría visto.

## D-484 — El Director conduce los encargos en marcha, y primero va lo que mejora la forma de trabajar

- **Fecha:** 2027-01-01
- **Ámbito:** En paralelo
- **Hito o paso:** T-463
- **Estado:** vigente

**Contexto:** El 2026-12-31 tres arreglos listos pasaron horas en la fila de las pruebas. El chat del proyecto repartía los encargos, pero no podía escribirle a una IA que ya trabajaba, cerrar un encargo ya junto ni ordenar la fila: tenía que pedírselo al usuario.

**Opciones consideradas:**
1. Seguir igual y que el usuario pegue los mensajes: no hay que construir nada, pero todo se frena si él no está
2. Darle al Director el control de los encargos en marcha, sin poder saltarse comprobaciones (elegida)
3. Darle además permiso para juntar sin comprobar: más rápido, pero un error puede llegar a la app sin que nadie lo haya decidido

**Decisión:** El Director le escribe a la IA de un encargo, retira de la fila lo que esperaba, cierra uno cuyo trabajo ya está en el proyecto y ordena cuáles van primero. No hace seguir uno que detuvo el usuario, no le quita el lugar a otro proyecto y no se salta una comprobación por su cuenta. Las mejoras de la forma de trabajar van antes que Android y los demás frentes. Cómo conduce está en `referencias/director.md`, del framework.

**Motivo:** El usuario lo pidió el 2027-01-01: «al ser el director, podemos darte más control en general» y «Priorizamos las mejoras directas al flujo de trabajo ahora», por sobre Android y los demás frentes.

**Consecuencias:** Precisa D-477: ordenar la fila ya está hecho; empezar a la fuerza, detener la cola, las condiciones y el tope siguen en T-441. Si cambia, revisar `escribioElDirector`, `cerroElDirector`, `ordenarFila` y la herramienta `encargo`.

## D-485 — La cola del Director: qué salta «empezar ya», qué frena detenerla y cómo entra una versión pedida

- **Fecha:** 2027-01-01
- **Ámbito:** En paralelo
- **Hito o paso:** T-441
- **Estado:** vigente

**Contexto:** D-477 y D-478 pidieron una cola que el Director dirige: empezar a la fuerza, detenerla, condiciones y un tope de tres en la fila. Faltaba definir hasta dónde llega cada cosa.

**Opciones consideradas:**
1. Un estado nuevo «en la fila» en lo guardado: más directo, pero una versión anterior de Iridium no lo conoce y al leerlo perdería el encargo
2. El estado de siempre más una marca aparte que dice que está en la fila: las dos versiones leen todo (elegida)

**Decisión:** A la fuerza, un encargo salta el tope, el orden y sus condiciones. No salta los turnos, lo que espera en `despuesDe`, el límite de «A la vez», otro que cambia lo mismo y no se puede mezclar, ni una cola detenida: contesta por qué y queda primero. Detener la cola vale para un proyecto: lo que corre termina y nadie recibe un turno ni despierta. Pedir la versión nueva detiene toda la PC y no espera el plazo de 30 minutos ni las dos horas entre reinicios: alcanza con 20 segundos sin tocar la ventana de Iridium. Si a los 40 minutos no entró, se suelta y avisa. El tope vale para toda la PC, empieza en 3 y no cuenta a los detenidos. «En la fila» se guarda como una marca aparte del estado.

**Motivo:** «A la vez» protege el uso que eligió el usuario, y mezclar lo que no se puede mezclar pierde trabajo: la prisa no alcanza para saltarlos. Una cola detenida sin avisar repetiría el problema que se quería arreglar.

**Consecuencias:** Precisa D-468 para la versión pedida. Si cambia, revisar `trabaDeLaCola`, `trabaPorTope` y `detenerCola` en `core/encargos.ts`, `pedir` en `app/entrada-version.ts` y `referencias/director.md` del framework. Con el registro de la fila se decide si el tope sube.
## D-486 — Las pruebas pesadas van de a una por proyecto, hasta dos proyectos a la vez

- **Fecha:** 2027-01-01
- **Ámbito:** Frentes
- **Hito o paso:** T-464
- **Estado:** vigente

**Contexto:** Las pruebas pesadas eran una sola en toda la PC: los encargos de un proyecto esperaban las de otro. El usuario lo propuso el 2027-01-01: «las pruebas pesadas, puede que cada proyecto pueda hacer una a la vez o algo así», y pidió implementarlo si había solución. Antes, dos a la vez hacían fallar pruebas por tiempo; desde T-442 la suite de Iridium aguanta otra al lado, y el motor de un juego ya corría junto con ella. La PC tiene 8 núcleos y 32 GB.

**Opciones consideradas:**
1. Seguir con una en toda la PC: no compiten, pero un proyecto frena al otro
2. Una por proyecto, con un tope de dos a la vez y las medidas solas (elegida): los proyectos dejan de frenarse y la PC no se carga sin límite
3. Dos del mismo proyecto a la vez: acorta más la fila, pero se probaron fallas por tiempo y las cortas aparte ya van en E-194

**Decisión:** El turno de pruebas es uno por proyecto, y como mucho dos proyectos lo usan a la vez. Una orden que mide tiempo se pide con `sola` (así va `pnpm velocidad`): espera a que no corra ninguna otra, del motor o de pruebas, y no deja empezar otra mientras corre. El motor del juego sigue siendo uno en toda la PC.

**Motivo:** Lo que frena a un proyecto casi nunca tiene que ver con el otro, y la medición de T-442 mostró que una suite al lado la hace más lenta pero no la hace fallar.

**Consecuencias:** Con dos a la vez cada corrida tarda más: la suite de Iridium, unos 385 s en lugar de 250. Si vuelven las fallas por tiempo o falta memoria, bajar `PRUEBAS_A_LA_VEZ` a 1. El lugar aparte para las cortas (E-194) se construye encima. Cubre T-434.

## D-488 — Las pruebas cortas van por un lugar aparte, una sola en toda la PC

- **Fecha:** 2027-01-01
- **Ámbito:** Frentes
- **Hito o paso:** T-443
- **Estado:** vigente

**Contexto:** 65 de 144 corridas de un día duraron menos de 3 minutos y esperaron detrás de las largas. El usuario preguntó por qué no podían correr en paralelo y aprobó adelantarlo.

**Opciones consideradas:**
1. Que la IA diga si su orden es corta: entra más, pero nadie lo comprueba y una larga se cuela
2. Que lo digan las corridas anteriores de la misma orden (elegida): no hay que creerle a nadie, pero una orden nueva espera como siempre
3. Cortar a los 3 minutos la que se alarga: libera el lugar, pero se pierde lo corrido y hay que repetirlo
4. Sumar las pruebas que abren la app: con el historial de hoy no habría entrado ninguna de 148, porque casi nunca se repite la misma orden

**Decisión:** Una orden entra al lado de una larga si terminó bien al menos dos veces en ese proyecto y ninguna de sus últimas cinco corridas llegó a 3 minutos. Solo vale para lo que no abre ventanas: Vitest, los tipos y el formato. Hay un solo lugar en toda la PC, fuera del tope de D-486. Se cierra mientras corre o está por correr una medida, y mientras se usa el motor. La que pasa los 3 minutos no se corta: cuenta como larga, no empieza otra larga de su proyecto hasta que terminen las dos, y nunca corren más de tres en total.

**Motivo:** Medido el 2027-01-01: con cortas al lado sin pausa no apareció ninguna falla nueva en las dos vueltas comparables de la suite ni en las tres de las que abren la app. La larga tarda entre un 14 y un 20 % más, y hasta un 77 % con otra carga en la PC.

**Consecuencias:** Si vuelven las fallas por tiempo con una corta al lado, lo primero es cerrar ese lugar (`hayLugarCorto` en `core/encargos.ts`). Para sumar las que abren la app hay que medir antes una corta de esas al lado de una larga, y que sus órdenes se repitan. La regla vive en `core/cortas.ts`; las medidas, en `evidencia/T-443/medidas.md`.
## D-487 — Lo estancado despierta al Director, la tercera corrida con error lo espera 10 minutos y su corrida usa una foto de git

- **Fecha:** 2027-01-01
- **Ámbito:** En paralelo
- **Hito o paso:** T-463
- **Estado:** vigente

**Contexto:** Un encargo podía pasar horas esperando un turno o repitiendo una corrida que fallaba sin que nadie se enterara, y el chat del proyecto retenía la carpeta para correr unas pruebas (E-207).

**Opciones consideradas:**
1. Plazo de 10 minutos para que el Director decida (elegida): le alcanza para leer por qué falló, y si no está, la corrida pierde poco.
2. Plazo de 5 minutos: con el chat respondiendo otra cosa, vence casi siempre antes de que lo lea.
3. Plazo de 30 minutos o sin plazo: de noche, sin uso o con el chat detenido, el encargo queda parado de más o para siempre.

**Decisión:** Más de una hora esperando el mismo turno, o dos corridas seguidas con error, despiertan al chat del proyecto: una vez por motivo y otra a las 2 horas. Después de esas dos, la próxima corrida espera hasta 10 minutos lo que diga el Director y luego sigue sola, en el lugar que tenía; al correr, la cuenta empieza de nuevo. Cuenta cualquier orden de `correr`, del motor o de pruebas, que termine con un código distinto de 0; las que corta Iridium por colgadas siguen con su regla (D-462). El chat del proyecto corre pruebas sin la carpeta sobre una foto del último commit, sacada cuando le toca el turno.

**Motivo:** Estos avisos no suman a los tres despertares seguidos sin que nada se cierre (D-416): llegan justo cuando nada se cierra, y tienen su propio límite. La foto se saca cuando le toca, y no al pedirla, para probar lo último que se juntó.

**Consecuencias:** Un frente que prueba algo que falla a propósito dos veces también espera: el Director lo suelta con «seguir». La foto no tiene lo que git ignora, salvo `node_modules`: unas pruebas que necesiten otros archivos van con la carpeta. Ocupa en los datos de Iridium lo que pesa el proyecto sin su historia, una por proyecto, y se reutiliza. Si los 10 minutos resultan pocos o muchos, es un solo número (`ESPERA_DECISION_MS`).

## D-489 — Una medida recibe la carpeta y el motor recién cuando puede arrancar, y a su turno nadie empieza otra orden

- **Fecha:** 2027-01-01
- **Ámbito:** Frentes
- **Hito o paso:** T-474
- **Estado:** vigente

**Contexto:** Una orden con `sola` retuvo la carpeta y el motor 20 minutos sin correr. Iridium la había elegido con todo libre, pero en esa misma vuelta lanzó otras pruebas, y entraron más mientras le preparaba la carpeta, que tardó media hora. Al recibirla ya no podía arrancar. Faltaba además juntar dos reglas: que una medida no quede relegada y que el motor, que puede seguir horas, no haga esperar a todos.

**Opciones consideradas:**
1. Guardarle la carpeta y el motor desde que le toca: arranca apenas puede, pero los deja sin usar mientras terminan las pruebas de otros
2. No guardarle nada hasta que no corra nada: nadie espera por ella, pero con fila siempre hay otra orden y no corre nunca
3. Que no empiecen otras órdenes y prestar la carpeta y el motor a quien trabaja a mano, hasta una hora (elegida): se usan mientras espera y la medida llega igual

**Decisión:** A una medida le toca cuando solo le falta que terminen las pruebas que ya corren. Desde ahí no empieza otra orden, del motor ni de pruebas. Quien pide la carpeta o el motor para trabajar a mano los sigue recibiendo; si la medida lleva más de una hora esperando, también se le guardan. Si lo que corre es una orden del motor, espera sin frenar a nadie, y le toca cuando esa orden termina. Elegida, nadie empieza otra orden hasta que corra, ni los que estaban antes en la fila. Si la preparación pasa los 10 minutos de D-476 y empieza otra orden, al recibir la carpeta la suelta y vuelve a la fila en su lugar. La medida también espera a quien ya recibió la carpeta para su orden.

**Motivo:** Las pruebas terminan en minutos y se pueden esperar; un motor puede seguir horas. Y lo que nadie usa se presta, con un tope para que la espera no sea eterna.

**Consecuencias:** Precisa D-476 y D-486 para las medidas; sus topes no cambian y, sin `sola`, todo sigue igual. Mientras le toca, las pruebas de todos los proyectos pueden quedar paradas lo que tarde la que corre. A quien ya tenía la carpeta en la mano no se le quita: `correr` le dice que la suelte y pida la medida con `carpeta: true`. La regla vive en `leTocaMedir`, `apartarParaMedir` y `vuelveALaFila` (`core/encargos.ts`).

## D-490 — «Quiero probar» se construye como en las maquetas, tras otra mirada del evaluador

- **Fecha:** 2027-01-01
- **Ámbito:** Abrir
- **Hito o paso:** AB-I4
- **Estado:** vigente

**Contexto:** Q-607: las reglas y las maquetas de un turno para el usuario (T-472, `modulos/abrir/turno-usuario.md`) esperaban su visto bueno.

**Decisión:** El usuario eligió A, construirlo así, y sumó dos cosas: que en Scripts se vea cuándo se puede usar cada uno o en cuánto se libera, y que lo mismo se vea donde un pendiente cita un script, porque según lo que corre unos se bloquean y otros no. Pidió pasar la idea una vez más por el evaluador; va antes de construir.

**Motivo:** Cubre los cuatro puntos del pedido y cada paso ya sirve solo; lo que sumó evita abrir la sección Scripts para saber si es buen momento.

**Consecuencias:** Primero se repasan las reglas y las maquetas con lo que sumó, y las mira otra IA; después se construye AB-I4, y los demás pasos de a uno. AB-I8 va después de PR-I10, que cambia la misma tarjeta.

## D-493 — Lo que se muestra va en una línea «Muestra:» debajo de lo que ilustra, y una pregunta sin ella se lee como antes

- **Fecha:** 2027-01-02
- **Ámbito:** preguntas
- **Hito o paso:** PR-I10
- **Estado:** vigente

**Contexto:** D-491 pide que la IA diga qué se muestra arriba, en cada casilla y en cada opción. Había que fijar cómo se escribe, que se lea bien en el `.md` sin Iridium, y cómo se distingue una pregunta de antes de una nueva que no muestra nada.

**Opciones consideradas:**
1. Una línea `Muestra:` debajo de lo que ilustra, con `Nombre: cita` separadas por ` · ` (elegida): el lugar lo dice dónde está escrita
2. Una sola lista al final de la pregunta, que diga a qué casilla u opción va cada cosa: se desfasa al cambiar una casilla
3. Una marca en la cita dentro del texto: repite la confusión que D-491 quiere sacar

**Decisión:** Técnica: la opción 1. Debajo de `Decide:` va lo que se aprueba. Qué clase de cosa es lo dice la cita (su extensión o su enlace), así que un video o un modelo entran sin cambiar el formato. `Muestra: nada` dice que no hay nada que mirar. Una pregunta sin ninguna línea, o con `Muestra: como antes`, es de antes y se lee con las reglas que tenía. En una nueva con casillas, los pasos «1.» son las instrucciones. Una pieza arma la lista y otra la muestra, sin mirar el texto.

**Motivo:** Está junto a lo que ilustra, como cualquier renglón de un `.md`, y `anotar_pregunta` la escribe sola. Distinguir por la línea no necesita fechas ni guardar nada aparte.

**Consecuencias:** El control la pide en los proyectos al día con la novedad del 2027-01-02, que también pide poner `Muestra: como antes` en las ya abiertas. La respuesta se guarda con la opción como está escrita, sin lo que muestra. El lector de antes se puede borrar cuando no queden preguntas sin la línea.

## D-491 — Un pendiente muestra solo lo que la IA pone a propósito, en una lista por casilla, por opción y arriba

- **Fecha:** 2027-01-02
- **Ámbito:** Preguntas
- **Hito o paso:** PR-I10
- **Estado:** vigente

**Contexto:** Q-609 (T-483): Iridium reconocía en el texto lo que la IA nombraba y decidía mostrarlo. En las últimas 100 preguntas, 72 de las 76 cosas mostradas salieron de algo que la IA escribió, sin saberse si quería mostrarlo, y las 4 que dedujo Iridium estaban mal. Lo medido, en `ideas/T-483.md`.

**Opciones consideradas:**
1. Solo lo que la IA pone a propósito (elegida): cada cosa sale en su lugar y con su nombre, pero es un formato más
2. La ruta escrita alcanza, sin dibujos deducidos: sin formato nuevo, pero lo nombrado de paso también aparece
3. Como está, con el error de la tecla F8 arreglado

**Decisión:** El usuario eligió la opción A. La IA dice qué se muestra en cada casilla, en cada opción y arriba, con el nombre de cada cosa. Lo que solo nombra en el texto queda como enlace. Si nombra algo que se mira y no lo muestra, el control se lo avisa a ella. El tamaño, las columnas y el visor siguen siendo de Iridium.

**Motivo:** En el pendiente sale lo que la IA eligió, y deja de aparecer lo que Iridium adivina mal.

**Consecuencias:** Reemplaza a D-332 y a D-424 en cómo se elige lo que se muestra, y a D-471 en que la primera colección no llevaba formato nuevo; las maquetas de Q-596 siguen iguales. Se construye en PR-I10 (E-183): el formato, el lector, el control, `anotar_pregunta`, la Bandeja y el celular cambian juntos (D-086), con su novedad. Las preguntas ya abiertas se ven como antes hasta que se contesten.

## D-495 — Un solo teléfono emulado en la PC para todos los proyectos

- **Fecha:** 2027-01-02
- **Ámbito:** Agentes
- **Hito o paso:** 10 (T-323)
- **Estado:** vigente

**Contexto:** T-323: las IA de varios proyectos van a probar sus apps de Android en la misma PC, a veces a la vez. Cada teléfono ocupa unos 10 GB y unos 3 GB de memoria mientras corre.

**Opciones consideradas:**
1. Uno solo, con una marca que dice quién lo tiene (elegida): se baja una vez y nadie le apaga el teléfono a otro, pero hay que esperar si está ocupado
2. Uno por proyecto: nadie espera, pero cada proyecto suma unos 10 GB y dos a la vez hacen lenta la PC

**Decisión:** Hay un teléfono por PC, el mismo que usan las pruebas de Iridium. El que lo prende queda anotado; a los demás les dice OCUPADO y no lo tocan. Si pasa una hora sin usarse, se lo queda el que lo pida. Al apagarlo se sacan las apps instaladas. Bajarlo en una PC que no lo tiene necesita el sí del usuario.

**Motivo:** Cuesta menos disco y memoria, y una prueba del teléfono dura pocos minutos: esperar casi no molesta.

**Consecuencias:** La marca (`uso.json`, en la carpeta del teléfono) la leen el script de la receta `recetas/telefono-emulado.md` y `tools/telefono-uso.ts`: si cambia su forma, el puerto o la hora de espera, cambian los dos. Los proyectos que ya copiaron el script siguen con el suyo.

## D-492 — Después de «Esperar», Iridium se reinicia solo cuando no se corta nada, sin volver a preguntar; el cartel aparece únicamente al tocar algo

- **Fecha:** 2027-01-02
- **Ámbito:** Compartir
- **Hito o paso:** 10 (T-478)
- **Estado:** vigente

**Contexto:** R-256: tocar Esperar en el cartel de reiniciar lo traía otra vez, y a veces salía solo. La ventana decidía cuándo reiniciar contando solo las IA que escribían; el proceso principal contaba además lo que dejaron de fondo y las consolas, y volvía a preguntar. También salía minutos después de tocar Actualizar, al quedar lista la versión.

**Decisión:** La espera la lleva el proceso principal, con la misma lista de lo que se cortaría que usa Actualizar solo (D-468). Con tres miradas seguidas sin nada que cortar, una por segundo, se reinicia sin preguntar. Una versión pedida con Actualizar que queda lista después usa la misma espera en vez del cartel. Tocar Actualizar o «Cerrar cuando termine» reemplaza la espera.

**Motivo:** Dos cuentas distintas de lo mismo se contradicen, y el usuario ya contestó: preguntarle de nuevo no suma nada.

**Consecuencias:** Con una consola que no termina nunca, la espera tampoco termina: la barra dice qué falta. No frena a los encargos: para eso están los plazos de D-468, que no cambian. Lo nuevo que no se pueda cortar se suma en `faltanParaEntrar` (`src/main/ipc/puente.ts`) y vale para las dos. La espera está en `src/main/app/reinicio-esperado.ts`.

## D-494 — Un plugin puede marcar la respuesta de un pendiente, nunca enviarla

- **Fecha:** 2027-01-02
- **Ámbito:** Plugins
- **Hito o paso:** 10 (T-493)
- **Estado:** vigente

**Contexto:** T-493: un proyecto con una galería quiere que el botón «elegir» esté en ella y deje la respuesta escrita en el pendiente. El usuario delegó en la IA evaluar y aprobar los pedidos de ese proyecto (2027-01-02, en el chat).

**Opciones consideradas:**
1. Que el plugin escriba la respuesta y quede enviada: un clic menos, pero un plugin, que lo escribe la IA, podría contestar por el usuario
2. Que el plugin deje marcada la opción en la tarjeta y el usuario la envíe desde Pendientes: un clic más, y lo que se envía lo vio el usuario

**Decisión:** El plugin solo deja marcada una opción que ya existe en una pregunta abierta de su mismo proyecto, y solo a partir de un clic del usuario. Iridium lo dice y lleva a la tarjeta; enviar sigue siendo del usuario. No escribe en `docs/respuestas/`, no pisa lo que el usuario ya había marcado o escrito sin avisarle, y no ve las demás respuestas.

**Motivo:** Es la regla que ya vale para las piezas de un pendiente: marcar llena la respuesta y nunca la envía (D-196, D-471).

**Consecuencias:** No depende de Q-552, que es escribir archivos. Si el usuario quiere que elegir en la galería ya envíe, se revisa esta decisión.

## D-496 — Ante la duda, una idea de más antes que una perdida

- **Fecha:** 2027-01-02
- **Ámbito:** ideas
- **Hito o paso:** T-469
- **Estado:** vigente

**Contexto:** D-474 dejó casos raros al guardar ideas solas en git: otro trabajo con el mismo número y el mismo título perdía su nota, y una idea borrada a mano de trabajo.md antes de guardarse vuelve a aparecer.

**Opciones consideradas:**
1. Dar por borrada la idea que falta de trabajo.md: no volvería a aparecer, pero descartar los cambios con git deja el archivo exactamente igual que borrar a mano la idea más nueva, y se perderían ideas
2. Mirar si la nota propia sigue en la carpeta para distinguirlos: no sirve, porque `git checkout` no se lleva los archivos nuevos y la nota queda en los dos casos
3. Volver a escribirla siempre (elegida): a lo sumo aparece una idea de más, que se borra desde Ideas

**Decisión:** Si llega otro trabajo con el mismo número y el mismo título, pero con otra nota u otra imagen, lo del otro no se toca y la idea propia toma otro número con las suyas. Una idea borrada a mano de trabajo.md antes de guardarse se vuelve a escribir, como hasta ahora. Si otro trabajo sin guardar tiene el número de la idea y solo se le parece en el título, se toma por otro: la idea vuelve con otro número. Ya guardado en git, se toma por la misma con el título cambiado.

**Consecuencias:** Para borrar una idea recién anotada se usa Borrar en Ideas, que sí lo anota; borrarla a mano del archivo antes de que se guarde no alcanza. Si alguien le cambia el título a una idea y Iridium la guarda antes que él, puede quedar repetida; y si un trabajo ajeno parecido se guarda antes de que Iridium alcance a mirar, se toma por la idea. Si algún día Iridium pudiera saber quién cambió el archivo, se revisa.
