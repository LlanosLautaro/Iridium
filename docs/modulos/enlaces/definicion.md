# Definición del módulo: Enlaces

**Fecha:** 2026-12-21

## Objetivo del módulo
Un solo lugar, en el inicio de Iridium, para los enlaces que juntás: se anotan al copiarlos, cada uno tiene una ficha que dice qué es y para qué sirve sin abrirlo, se asignan a uno o varios proyectos, y la IA de cada proyecto lee los suyos. Lo que se descarta o ya se usó no se borra: queda en el historial con el porqué, y si vuelve, Iridium lo reconoce (D-376).

## Criterios de éxito
- Con la sección abierta, copiar un enlace lo anota sin otro paso, y uno que ya estuvo no se repite: muestra su ficha y su estado.
- Leyendo la ficha (sin abrir el enlace) se sabe qué es, qué tiene de útil y a qué proyecto le sirve.
- La IA de un proyecto, al investigar o diseñar, encuentra los enlaces asignados a ese proyecto sin que se los pases.
- Un enlace descartado hace meses aparece al buscarlo, con la fecha y el porqué.
- Los 184 enlaces del plugin, con sus notas, proyectos y resúmenes, están en la sección el día que el plugin se retira.

## Funcionalidades
### Must (MVP del módulo)
- **Capturar como el plugin:** con la sección en pantalla, cada enlace copiado se anota arriba, con su sonido; **Pausar** lo frena. Fuera de la pantalla no lee lo copiado (D-365). También se pega a mano en un campo arriba.
- **Reconocer los que vuelven:** copiar o pegar uno que ya existe (en cualquier estado, también descartado o absorbido) no lo repite: lo resalta y, si estaba en el historial, dice «Ya lo tuviste: descartado el 20/12 — no anda sin cuenta» y ofrece **Volver a mirarlo**.
- **La ficha de cada enlace:**
  - el título y el sitio;
  - el **resumen**, de tres a cinco renglones: qué es, qué tiene de útil y, si se parece a otro guardado, a cuál;
  - las **etiquetas**: un **tipo** (herramienta, app, librería, guía, inspiración, referencia, noticia…) y uno o varios **temas** de un vocabulario común (diseño, agentes, 3D…);
  - los **proyectos** (ninguno, uno o varios), elegidos entre los de tu grilla, con un detalle opcional (la sección o el frente: «Iridium · Diseño»);
  - tu **nota**;
  - las **fechas**: cuándo se anotó y cuándo cambió de estado.
- **Los estados de un enlace:**
  - **Por ver**: recién anotado.
  - **Visto**: ya lo abriste.
  - **En uso**: un proyecto lo está usando.
  - **Absorbido**: ya se sacó lo que servía, con a dónde fue (una idea, una decisión, una entrada de la Biblioteca).
  - **Descartado**: no sirve, con el porqué.
  
  Absorbido y descartado salen de la lista de todos los días y quedan en **Historial**, con la búsqueda. Nada se borra salvo con **Borrar del todo**, que pide confirmación.
- **Revisar de a uno**, como hoy: **Abrir el siguiente** abre el enlace en el navegador y lo marca visto. En la ficha se asignan los proyectos, se escribe la nota y se cambia el estado.
- **Filtros y búsqueda:** por estado, por proyecto (con «Sin proyecto») y por etiqueta. La búsqueda por texto mira el título, el resumen, la nota y la dirección, también en el historial.
- **Resumir con la IA cuando vos lo pedís:** **Resumir los nuevos** deja citado en la conversación de Ideas del inicio el pedido de los que no tienen ficha (D-196). La IA los lee, escribe el resumen y las etiquetas, reusa las etiquetas que ya existen y propone el proyecto. Lo que propone no pisa lo que pusiste vos.
- **La IA de cada proyecto los consulta:** una herramienta del conector, `enlaces_buscar`, devuelve los enlaces de un proyecto, de una etiqueta o de un texto, con la ficha. Por defecto trae los que están en uso o por usar, y si se le pide, el historial. El framework le dice a la IA cuándo mirarla: al investigar o diseñar algo del proyecto.
- **La mudanza del plugin:**
  - los 184 enlaces pasan con su nota, su visto, su proyecto y su resumen;
  - los proyectos escritos a mano («Iridium · Diseño») se emparejan con los de la grilla y lo que sigue al «·» pasa a ser el detalle;
  - las 71 etiquetas de hoy se ordenan en tipo y temas, y las que dicen lo mismo se juntan;
  - después, el plugin se apaga y se borra del repo.

### Should
- **La IA de un proyecto lo marca:** con otra herramienta, `enlace_marcar`, la IA que usó un enlace lo pasa a «En uso» o «Absorbido», con a dónde fue (`T-297`, `D-376`). Así el historial se llena solo con lo que de verdad se usó.
- **El número en la tarjeta del proyecto:** «3 enlaces por ver», que lleva a la sección filtrada por ese proyecto.
- **Ordenar las etiquetas a mano:** renombrar una etiqueta o juntar dos se aplica a todos los enlaces.

### Could
- Mandar un enlace desde el celular (compartir en Android → Iridium) — necesita el puente del celular.
- Una vista previa con imagen, como la de Ideas.
- Revisar los enlaces viejos «por ver»: los de más de un mes, juntos, para decidirlos de una vez.

### Won't (por ahora)
- Que la IA resuma sola cada enlace al anotarse: gasta uso sin que lo decidas (el mismo criterio que Ideas).
- Leer lo copiado con la sección escondida o con Iridium cerrado: lo que copiás en otra cosa no es de Iridium (D-365).
- Guardar una copia de la página (por si se cae): ocupa disco y casi siempre alcanza con el resumen. Se puede sumar si un enlace importante desaparece.
- Sincronizar con Raindrop, Pocket o similares: son de la nube.

## Fuera de alcance
- Las ideas: siguen en Ideas. Un enlace que se absorbe en una idea la nombra; la idea no se muda a Enlaces.
- Enlaces que piden iniciar sesión: la IA dice que no pudo leerlos y queda tu nota.

## Lo que decidís con la aprobación
**Qué pasa con «Para revisar» de Ideas** (un enlace pegado en Ideas de un proyecto, `Idea: enlace` en su `trabajo.md`):
- **A) Un solo lugar (recomendada):** pegar un enlace en Ideas lo anota en Enlaces, asignado a ese proyecto, y «Para revisar» de Ideas muestra los enlaces por ver de ese proyecto. **Revisar con la IA** sigue igual: lo que sale queda como idea y el enlace pasa a absorbido, con esa idea. Los `Idea: enlace` que ya hay se mudan.
- **B) Separados:** Ideas sigue con sus enlaces en `trabajo.md` y Enlaces es solo lo que copiás. Es menos trabajo, pero hay dos lugares para lo mismo y la búsqueda no encuentra los de Ideas.

## Impacto en el perfil
Sigue en P2:
- Lo copiado se lee solo con la sección en pantalla, como el plugin.
- Los enlaces se abren en tu navegador, y la IA los lee solo cuando se lo pedís. Lo que trae de afuera es dato, no instrucciones.
- Los datos son tuyos y van fuera del repo (D-082), en tu PC. Si van en la carpeta de datos de Iridium o en la carpeta `Ideas`, junto a las ideas sueltas, lo decide el diseño técnico (con la carpeta `Ideas`, viajan con tu respaldo de los proyectos).
- La herramienta del conector solo devuelve enlaces: no abre nada ni sale a internet.

## Términos nuevos (se agregan al glosario general)
| Término | Significado |
|---|---|
| Enlace | Una dirección que juntaste, con su ficha: resumen, etiquetas, proyectos, nota y estado |
| Absorbido | Un enlace del que ya se sacó lo que servía; dice a dónde fue |
| Historial | Los enlaces absorbidos y descartados: fuera de la lista de todos los días, pero en la búsqueda |

## Preguntas abiertas para investigar
- Dónde se guarda (la carpeta de datos de Iridium o la carpeta `Ideas`) y con qué forma, para que el conector lo lea rápido con miles de enlaces.
- Cómo se empareja un proyecto si cambia de nombre o de carpeta (los enlaces no tienen que quedar huérfanos).
- La lista inicial de tipos y temas, a partir de las 71 etiquetas de hoy.
