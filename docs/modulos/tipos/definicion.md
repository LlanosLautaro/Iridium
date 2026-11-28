# Definición del módulo: Tipos de proyecto

**Fecha:** 2026-11-28

## Objetivo del módulo
Que cada proyecto diga de qué tipo es (app, herramienta personal, juego) y que el framework le pida a cada tipo los hitos con la forma que le sirve: una herramienta personal no paga el papeleo de un lanzamiento a otros, y no pierde lo que protege la calidad (D-212). Empieza por la herramienta personal; el juego, cuando haya uno de verdad.

## Criterios de éxito
- Al crear un proyecto se elige el tipo, y la tarjeta lo muestra (D-213).
- En una herramienta personal, el portón del hito 9 se cumple sin versión etiquetada, `CHANGELOG.md` ni guía, y nadie tiene que aceptar un hueco para eso.
- El hito 10 de una herramienta no tiene preguntas periódicas.
- Un proyecto sin tipo sigue siendo una app: nada cambia.
- Tus herramientas que ya existen reciben una sola pregunta por proyecto para declarar su tipo (D-214).

## Los tipos
| Tipo | Valor en la ficha | Qué es |
|---|---|---|
| App | `app` (o sin el campo) | algo que se usa y se lanza a otros, aunque sean pocos |
| Herramienta personal | `herramienta` | la usa solo el usuario para una tarea suya (un programa, un bot, una página local, una extensión) |
| Juego | `juego` | historia, arte, música, mundo, motor; la variante se escribe después |

Un script de una tarde sigue siendo una carpeta simple, sin framework.

## Hito por hito, en una herramienta personal
| Hito | Nombre | Qué cambia |
|---|---|---|
| 0 Idea cruda | igual | — |
| 1 Exploración | igual | **Tanda corta, una sesión**: ¿hay algo que ya lo haga (un programa, una función de Windows, una extensión, algo que el usuario ya usa)? Se comparan las que haya (pueden ser menos de tres, con el motivo) y se decide construir, adaptar o usar lo que existe. Sale la parte de mercado: diferenciarse de la competencia y si hay a quién venderle. La investigación mostró que la comparación es lo que sirvió (`investigacion.md`). |
| 2 Definición | igual | **El perfil sale casi hecho**: solo el usuario, local, sin pagos, sin publicar. La IA lo escribe así y confirma en una sola pregunta lo que lo puede subir: datos sensibles (credenciales, datos de otros), si sale a internet, si abre contenido de terceros. Si alguna es sí, sube el nivel como hoy. Si el perfil termina con más de un usuario o publicado, no es herramienta: la IA propone cambiar el tipo. |
| 3 Investigación | igual | — |
| 4 UX | igual | Si no tiene ventana (consola, bot), su UX son sus comandos, sus mensajes y sus errores. |
| 5 Arquitectura | igual | — |
| 6 UI | igual | Sin ventana, se descarta con ese motivo. |
| 7 Construcción | igual | — |
| 8 Pruebas y calidad | igual | — |
| 9 Lanzamiento | **Ponerla en uso** | Portón: se abre desde Iridium (su script con la marca de `scripts.md`); se arma con un clic (`armar`) desde cero; sus datos tienen copia, si guarda algo que importe; volver atrás es volver a un commit, probado una vez; el usuario la usó de verdad y dio el visto bueno. Sin versión etiquetada, `CHANGELOG.md`, guía de uso ni distribución. Si la usa en más de una PC, la actualización sola (`recetas/actualizacion-sola.md`) a pedido, como hoy. |
| 10 Operación | igual | Sin preguntas periódicas ni «Próxima versión» planificada: el trabajo nace de usarla (ideas, comentarios de la Revisión, errores). Mantenimiento cuando algo se rompe o al retomarla. La ronda de UX, solo si el usuario la pide. |

El principio 3 (documentación y UX completas) no cambia: la herramienta se ahorra lanzamiento y operación, no definición, diseño ni pruebas.

## El tipo y lo que la IA consulta
El tipo no es solo una variante de los hitos: le dice a la IA qué recursos del framework mirar (Q-330, el comentario del usuario). Hoy las recetas (`recetas/`) se eligen por **cómo corre** la app; con el tipo, una receta o referencia también puede decir **para qué tipos** vale, y la IA arranca con lo ya resuelto para ese tipo en vez de buscarlo afuera (el instalador y la actualización por GitHub de una app de escritorio, por ejemplo). Las recetas nuevas por tipo se suman cuando haya un problema resuelto que repetir. La biblioteca grande de diseño y desarrollo es otra idea (T-148).

## Funcionalidades
### Must (MVP del módulo)
- El campo `tipo` en `.proyecto.json` (`app`, `herramienta`, `juego`), con su lector, el control y sus pruebas (D-086).
- **Nuevo proyecto** pregunta el tipo (una elección; por defecto, app).
- La tarjeta muestra el tipo y su menú lo cambia; la IA también lo cambia si el usuario se lo pide en la conversación, escribiendo la ficha.
- Las referencias de los hitos 1, 2, 9 y 10 con su sección «En una herramienta personal», y `SKILL.md` diciendo dónde se lee el tipo y que se lee la sección de su tipo.
- El Mapa (antes del hito 10) y la tabla de hitos muestran el 9 como «Ponerla en uso» en una herramienta. En `estado.md` la fila sigue siendo el hito 9: cambia el nombre que se ve, no el número.
- La novedad del framework para los proyectos que ya existen: la IA de cada uno deja una `Q-n` con el tipo (D-214).

### Should
- Las recetas y referencias pueden decir para qué tipos valen (`Para tipos:`), y la IA lee las de su tipo al empezar.
- Al cambiar a herramienta un proyecto que ya pasó el hito 9, su portón se revisa con la variante y los huecos aceptados que ya no hacen falta se sacan.

### Could
- La plantilla de **Nuevo proyecto** con el perfil ya escrito para una herramienta.

### Won't (por ahora)
- La variante del juego — se escribe con un juego de verdad para probarla.
- Los formularios grandes antes de hablar con la IA (todo el hito 0 contestado de una) — van con T-93.
- Un framework aparte por tipo — duplica lo igual y se desincroniza.

## Fuera de alcance
- Cómo corre la app (escritorio, página, consola): es la marca de `scripts.md` y las recetas de Plantillas.
- La protección: la sigue regulando el perfil (P1–P5).
- La biblioteca de diseño y desarrollo (T-148).

## Impacto en el perfil
Ninguno: Iridium guarda un dato más en la ficha de cada proyecto, local. Sigue P2.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Tipo de proyecto | para quién y para qué se hace: app, herramienta personal o juego. Cambia la forma de algunos hitos. |
| Herramienta personal | un proyecto que usa solo el usuario para una tarea suya; su hito 9 es «Ponerla en uso». |
| Ponerla en uso | el hito 9 de una herramienta: abrirla y armarla con un clic, copia de sus datos y vuelta atrás, sin lanzamiento a otros. |

## Preguntas abiertas para investigar
- Dónde se ve el tipo en la tarjeta sin cargarla (UX).
- Qué pasa en el Mapa de un proyecto en operación que cambia de tipo (UX).
