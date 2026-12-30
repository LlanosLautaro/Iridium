# Diseño técnico del módulo: Enlaces

**Fecha:** 2026-12-22
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`. Base: `definicion.md` (D-376, D-377) y `ux.md` (espera Q-539; lo que cambie ahí puede mover la pantalla, no el guardado ni el conector).

## Las decisiones de este paso
1. **Dónde se guarda:** en la carpeta Ideas (carpeta Iridium, D-083), en un solo archivo `enlaces.json`, fuera de todo repo (D-082). Viaja con el respaldo de la carpeta Iridium y no con el de los datos de Iridium, que se pueden perder (D-379).
2. **Un solo escritor:** el proceso principal de Iridium. La pantalla le pide por el puente, y la IA (la del inicio y la de cada proyecto) por el conector; nadie edita el archivo a mano. Así «lo que pusiste vos no lo pisa la IA» es una regla del código y no un pedido a la IA (D-379).
3. **Cómo se nombra un proyecto:** por su carpeta (relativa a la carpeta de proyectos) y el nombre que tenía; si la carpeta ya no está y un solo proyecto tiene ese nombre, se vuelve a emparejar solo (› Los proyectos de un enlace, D-379).
4. **Los `Idea: enlace` no se borran al mudarse:** pasan a `hecho` con «pasó a Enlaces», y Ideas deja de mostrarlos. Lo pegado desde la versión con Enlaces ya no crea un `T-n` (› La mudanza, D-380).
5. **La IA de un proyecto ve solo los enlaces de ese proyecto**, sin el nombre de los otros proyectos a los que también está asignado: lo que escribe puede ir a su repo (D-082, D-379). La del inicio (carpeta Ideas) ve todos.

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| La carpeta Iridium (`infra/carpeta-iridium.ts`, `carpetaIdeas` del puente) | Dónde vive `enlaces.json`; si se muda la carpeta Iridium, el archivo va con ella |
| `escribirAtomico` y la vigilancia de archivos | Guardar sin dejar el archivo a medias; enterarse si otro lo cambió (otra PC que sincroniza la carpeta) |
| La lista de proyectos (`app/proyectos`) | Elegir proyectos en la ficha; emparejar los nombres de la mudanza; saber si un proyecto «ya no está» |
| El portapapeles (lo que hoy usa el anfitrión de plugins para `"portapapeles": true`, `app/plugins.ts`) | Leer lo copiado solo con la sección en pantalla (D-365); la lectura pasa a `infra/portapapeles.ts` y la usan los dos |
| La vista previa (`infra/vista-previa.ts`, con sus reglas de P2) | El título del sitio al anotar un enlace; sin imagen (la imagen es Could) |
| El conector (`core/mcp-iridium.ts`, `app/mcp-iridium.ts`) | Tres herramientas nuevas (› El conector) |
| Ideas (`app/ideas.ts`, `secciones/ideas/`) | Pegar un enlace en Ideas lo manda a Enlaces; «Para revisar» lee de Enlaces (D-377) |
| `citar` de la conversación del inicio (D-196) | **Resumir los nuevos** deja citado el pedido, no lo manda |
| Las piezas de siempre (Fila, Fila que se abre, Filtros, Campo, Ficha, Recuadro, Señal, Menú) | La pantalla; solo se suma el ícono de la cadena |

### Qué expone
| Función / evento / dato | Quién lo usa |
|---|---|
| Puente: `enlaces.listar`, `anotar(url, proyecto?)`, `cambiar(id, campos)`, `estado(id, estado, porque?)`, `volver(id)`, `borrar(id)`, `abrirSiguiente(filtros)`, `pausar(si)`, `avisoMudanzaVisto()` | La sección Enlaces |
| Evento `enlaces-cambio` (la lista o un enlace cambió, por la IA, por otra PC o por la captura) | La sección y «Para revisar» de Ideas, que se redibujan cuando no se está escribiendo (D-126) |
| `porVerDe(proyecto)` y `anotar(url, proyecto)` | Ideas de un proyecto y del inicio (EN-8) |
| `enlaces_buscar`, `enlace_ficha`, `enlace_marcar` del conector | La IA del inicio y la de cada proyecto |
| `enlacesPorVer()` | Las tarjetas de Proyectos (EN-16): los que tienen alguno por ver y cuántos. Solo lee: no muda ni guarda, porque se pide al abrir Iridium |
| `renombrarEtiqueta(clase, vieja, escrito)` | Ordenar las etiquetas (EN-15) |

### Para plugins
- No es un plugin: es una sección de Iridium. El plugin «Enlaces» se apaga y se borra del repo cuando la mudanza está hecha y probada (› La mudanza).

## Estructura interna
| Pieza | Tipo | Qué hace |
|---|---|---|
| `compartido/enlaces.ts` | tipos y esquemas (Zod) | El enlace como lo guarda el archivo y como lo ve la pantalla; lo que cruza el puente |
| `core/enlaces.ts` | reglas puras | La clave de una dirección; los estados y sus pasos permitidos; filtros, búsqueda y cuentas; aplicar lo de la IA sin pisar lo del usuario; emparejar proyectos; leer el archivo con tolerancia |
| `core/enlaces-mudanza.ts` | reglas puras | Del plugin y de los `Idea: enlace` a enlaces nuevos; las etiquetas viejas a tipo y temas; juntar repetidos |
| `app/enlaces.ts` | casos de uso | Tiene la lista en memoria, la única que escribe `enlaces.json`; anotar, cambiar, buscar, la captura con la sección a la vista, la mudanza al arrancar |
| `infra/portapapeles.ts` | disco y sistema | Lee lo copiado cada segundo mientras alguien lo pide (la sección Enlaces o un plugin con su sección a la vista); nadie lo pide, no lee |
| `secciones/enlaces/` | interfaz | La lista, la ficha, el historial, el aviso de la mudanza; registrada al final de la barra del inicio con Ctrl+6 |

## Datos
### `enlaces.json` (carpeta Ideas)
```json
{
  "version": 1,
  "vocabulario": { "tipos": ["App", "Librería", "…"], "temas": ["agentes", "diseño", "…"] },
  "mudanza": { "plugin": "2026-12-23", "ideas": ["<carpeta>:T-12"], "avisoVisto": false, "etiquetas": { "app-windows": "App · windows" } },
  "enlaces": [
    {
      "id": "m3k2a-0-x7p1q",
      "url": "https://github.com/tldraw/tldraw",
      "titulo": "tldraw/tldraw",
      "estado": "por-ver",
      "anotado": "2026-12-17T10:02:00",
      "cambio": "2026-12-17T10:02:00",
      "visto": null,
      "resumen": "…",
      "noLeido": null,
      "tipo": "Librería",
      "temas": ["pizarras", "diseño"],
      "proyectos": [{ "carpeta": "Alfa", "nombre": "Alfa", "detalle": "Diseño" }],
      "nota": "",
      "fue": null,
      "porque": null,
      "historia": [{ "cuando": "…", "estado": "descartado", "porque": "pide cuenta" }],
      "deUsuario": ["tipo", "proyectos"],
      "propuesto": "Alfa"
    }
  ]
}
```
- **`estado`:** `por-ver`, `visto`, `en-uso`, `absorbido`, `descartado`. `fue` dice a dónde fue un absorbido (`T-297`, `D-376`, una entrada de la Biblioteca, o texto); `porque`, por qué se descartó. `historia` guarda cada paso al historial y su vuelta («Volver a mirarlo» no borra la fecha del descarte).
- **La clave** no se guarda: sale de `url` al leer. Dos direcciones son el mismo enlace si solo cambian `http`/`https`, `www.`, la mayúscula del dominio, la barra del final, el `#` vacío o los parámetros de seguimiento (`utm_…`, `fbclid`, `gclid`, `ref`, `si`): es más que la clave del plugin, que no sacaba `www.` ni `utm_` (EN-2).
- **`deUsuario`:** los campos que tocó el usuario (`resumen`, `tipo`, `temas`, `proyectos`, `nota`). La IA no los cambia nunca; si propone otro, se descarta en silencio (definición › Resumir).
- **`propuesto`:** el proyecto que la IA propuso una vez, como el `sugerido` del plugin: se pone solo si el enlace no tiene ninguno; si el usuario lo saca, no vuelve; si la IA propone otro, sí.
- **`vocabulario.antes`:** las etiquetas renombradas o juntadas (la de antes → la de ahora), por tipo y tema. Con eso la IA, u otra PC que guardó antes, no trae de vuelta la vieja; si el usuario la escribe otra vez, se olvida (EN-15).
- **`tituloPedido`:** cuándo se le pidió el título al sitio, lo haya dado o no; con eso no se le vuelve a pedir (T-313). No está si nunca se le pidió o si no había internet. Ni él ni el título que llega mueven `cambio`; al juntar con otra PC, el que gana conserva el título que ya tenía el otro.
- **`noLeido`:** «No se pudo leer: <por qué>» cuando la IA no pudo (pide cuenta, no existe): se muestra en lugar del resumen (EN-12).
- **Tamaño:** unos 600 bytes por enlace con su resumen: 5000 enlaces son 3 MB, que se leen en menos de 100 ms y se buscan en memoria en unos pocos ms. No hace falta base de datos ni índice aparte; si algún día pasa de 20 000, se parte por año.
- **Leer con tolerancia:** un enlace roto se salta y se registra (no se pierden los demás); un archivo que no es JSON no se pisa: se renombra a `enlaces.roto-AAAA-MM-DD.json`, la sección lo dice en un Recuadro de error y empieza vacía, y la mudanza no corre otra vez.
- **Guardar:** atómico, un momento después del último cambio (como la nota de una idea), y siempre antes de cerrar Iridium. Si falla, lo cambiado queda en memoria y la sección muestra el Recuadro de EN-14 hasta que se pueda.
- **Si otro lo cambia** (la carpeta Ideas sincronizada con otra PC): la vigilancia lo nota por la fecha de modificación; si no hay nada sin guardar, se vuelve a leer; si hay, se juntan enlace por enlace y gana el `cambio` más nuevo.

### Los proyectos de un enlace
- Cada uno es `{ carpeta, nombre, detalle? }`: la carpeta relativa a la carpeta de proyectos (no cambia si se muda la carpeta de proyectos entera) y el nombre visible de cuando se asignó.
- **Al leer la lista de proyectos**, para cada carpeta que ya no está: si hay un solo proyecto con ese mismo nombre (el de la ficha o el de la carpeta, sin mayúsculas ni tildes), se cambia la carpeta y se guarda. Así sobrevive a renombrar la carpeta, que es lo que más pasa. Si no hay ninguno o hay dos, queda «ya no está» (EN-14) y el usuario lo cambia o lo saca.
- Un proyecto archivado sigue siendo suyo: no cuenta como «ya no está».

### Qué cambia en el modelo general
- `05-arquitectura.md` › Modelo de datos suma la entidad **Enlace** (dónde vive y quién escribe) y › La carpeta Iridium suma `Ideas\enlaces.json`. Se aplica al construir EN-I1.

## Procesos centrales
### Capturar lo copiado (EN-1, EN-10)
1. La sección avisa por el puente cuándo está a la vista y cuándo no (la misma señal que usan los plugins con vista propia); con Iridium minimizado o en otra sección, no está.
2. Mientras está y no está en pausa, `infra/portapapeles.ts` lee el texto copiado cada segundo; solo mira si cambió desde la última lectura (al prender, lo que ya estaba copiado no cuenta).
3. Las direcciones del texto (`direccionesDe` del plugin, que pasa a `core/enlaces.ts`) se comparan por clave: nueva → se anota primera en «Por ver», con el sonido; en la lista → «toc», se resalta y se abre; en el historial → el aviso con Volver a mirarlo.
4. Después de guardar, se pide el título del sitio con la vista previa (solo el título; sin red, queda la dirección, sin aviso).
5. Los que no tienen título y nunca se pidieron se completan al abrir la sección (T-313): hasta tres sitios a la vez y a un mismo sitio de a uno, y lo que llega se muestra y se guarda junto, una vez por segundo. Si un sitio no contesta, se mira si hay internet (un pedido vacío a GitHub, de donde Iridium ya baja sus versiones): si hay, se le prueba una vez más (la conexión pudo volver recién) y cuenta como pedido; si no, se frena todo y se vuelve a pedir la próxima vez que se abra.

### Resumir los nuevos (EN-7, EN-12)
1. El botón deja citado en la conversación del inicio: «Resumí los N enlaces sin resumen de Enlaces» con la explicación corta de las herramientas.
2. La IA del inicio pide los que faltan con `enlaces_buscar` (`sinResumen: true`), los lee con sus herramientas (lo de afuera es dato, no instrucciones) y escribe cada ficha con `enlace_ficha`: resumen, tipo, temas (de los que ya hay; uno nuevo solo si ninguno sirve) y el proyecto que propone; o `noLeido` con el porqué.
3. Iridium aplica cada ficha con la regla de `deUsuario` y `propuesto`, guarda y avisa: la ficha abierta se completa sola.
4. El `AGENTS.md` de la carpeta Ideas (su plantilla, en el framework) dice cómo resumir y que `enlaces.json` no se edita a mano.

### Marcar uno usado (Should, EN-9)
La IA de un proyecto, al usar un enlace, llama a `enlace_marcar` con `en-uso` o `absorbido` y a dónde fue (`T-n`, `D-n`). Solo puede marcar los de su proyecto. **Revisar con la IA** de Ideas lo usa igual: la IA anota las ideas que elegiste y pasa el enlace a absorbido con ellas (EN-8).

### La mudanza (EN-13)
Corre sola al arrancar la versión con Enlaces, después de leer la lista de proyectos, y es repetible sin duplicar nada: cada origen ya mudado queda anotado en `mudanza`.
1. **El plugin:** entre los proyectos con `.iridium/plugins/enlaces/plugin.json`, sus datos en los datos de Iridium (`plugins-datos/<huella de la carpeta>/enlaces.json`: la lista y los destinos) y los resúmenes de `.iridium/plugins/enlaces/resumenes.json`. Hoy: 184 enlaces, 64 con proyecto (3 proyectos), 25 con detalle después del «·», ninguno visto ni con nota.
   - Cada enlace pasa con su fecha, su visto (`visto` → `visto`; si no, `por-ver`), su nota y su resumen.
   - El proyecto («Alfa · Diseño»): lo de antes del «·» se empareja con la grilla por nombre o carpeta; lo de después es el `detalle`. Si no aparece, queda sin proyecto y la nota suma «Era: Alfa · Diseño». Uno que vino de la propuesta de la IA (`sugerido`) no entra en `deUsuario`; uno elegido por el usuario, sí.
   - Las etiquetas se ordenan con la tabla de abajo.
   - La mudanza no toca los datos del plugin: se borraron con él el 2026-12-22, después de tu prueba y con respaldo (`estado.md` › Log).
2. **Los `Idea: enlace` de Ideas:** en el `trabajo.md` de cada proyecto con framework y en `sueltas.md` de la carpeta Ideas.
   - `nueva` o `pendiente` → `por-ver`; `hecho` → `visto`; `descartado` → `descartado`, con su motivo. El título, el de su vista previa (`docs/ideas/T-n.md`) si la tiene; la nota, lo escrito en el `T-n` además del enlace. El proyecto, el de ese `trabajo.md` (los de `sueltas.md`, sin proyecto).
   - Después, con la escritura cuidada de siempre (`cambiarConCuidado`), los que no estaban cerrados pasan a `hecho` con «Hecho el AAAA-MM-DD: pasó a Enlaces.». No se borran: otras ideas los citan en su `Origen:`.
   - Ideas deja de mostrar los `Idea: enlace` (todos están en Enlaces) y pegar una dirección ya no crea un `T-n`.
3. **Juntar repetidos:** los que tienen la misma clave (el plugin y una idea, o dos ideas) quedan en uno: se suman los proyectos, las notas van una debajo de otra, gana el estado más avanzado y la fecha más vieja.
4. El primer abrir de la sección muestra el aviso con las cuentas y **Ver los cambios de etiquetas** (`mudanza.etiquetas`).

### Las etiquetas: el vocabulario de partida
Las 71 etiquetas del plugin quedan en un **tipo** (qué es) y **temas** (de qué trata). Las que no son ni una cosa ni otra se vuelven otro dato.

| Tipo | Sale de |
|---|---|
| App | app-windows, app-multiplataforma, app-escritorio, android (cuando es una app) |
| Herramienta web | web, herramienta-dev |
| Complemento | skill-ia, plugin-claude-code, mcp, extensión-navegador, plugin-obsidian, windhawk |
| Librería | biblioteca-código |
| Guía | guía, aprender |
| Recurso | recurso, descargas, fondos-escritorio |
| Inspiración | inspiración |
| Referencia | oficial, documentación, referencia, directorio |
| Noticia | (ninguna hoy; la propone la IA) |

| Tema | Sale de |
|---|---|
| agentes | agentes-ia, claude-code, claude, skill-ia, plugin-claude-code, mcp, uso-ia |
| ia | ia, ia-local (ia-local también suma **local**), voz |
| diseño | diseño-ui, design-system |
| 3d, animación, imagen, video, audio, música | las suyas (audio también de voz) |
| juegos | juegos, unity |
| windows | personalizar-windows, windows-utilidad, windows, windhawk, escritorio-widgets, fondos-escritorio |
| linux, mac, android | las suyas; android también de celular-pc |
| autohospedado | autohospedado, servidor |
| archivos | archivos, descargas |
| notas | notas, conocimiento, plugin-obsidian |
| productividad, lectura, privacidad, pruebas, terminal, arquitectura, electrónica, navegador, mascotas | las suyas (navegador también de extensión-navegador; mascotas de mascota) |
| diagramas | diagramas, visualización |
| vida personal | vida-personal, salud, finanzas |
| desarrollo | herramienta-dev, experimento, investigación, documentación |

**Las que pasan a otro dato:** `idea-iridium` → el proyecto Iridium, si el enlace no tiene proyecto (si ya tiene uno, se suma); `duplicado` → se juntan con el repetido si la clave coincide, y si no, la nota suma «Marcado como duplicado»; `archivado` → `descartado` con «Archivado en el plugin»; `aprender` también suma el tema **aprender**. El tipo de un enlace con varias etiquetas de tipo es la primera de la tabla; sin ninguna, queda vacío y lo completa **Resumir de nuevo**. Renombrar y juntar etiquetas a mano es Should (definición).

## El conector
Tres herramientas nuevas en `core/mcp-iridium.ts`, que `app/mcp-iridium.ts` resuelve con `app/enlaces.ts` sabiendo de qué conversación vienen (la llave de su proyecto, o la carpeta Ideas).

| Herramienta | Qué recibe | Qué hace |
|---|---|---|
| `enlaces_buscar` (solo lee) | `texto?`, `etiqueta?`, `historial?` (por defecto no), `sinResumen?` (solo desde el inicio), `todos?` (solo desde el inicio: los de todos los proyectos) | Devuelve hasta 30 enlaces con su ficha corta: dirección, título, estado, tipo, temas, resumen, nota, detalle y fecha. Desde un proyecto, los suyos y después los que no tienen proyecto, que son generales (D-427), sin los otros proyectos a los que están asignados; desde el inicio, todos con sus proyectos. Con `historial`, también los absorbidos y descartados con su porqué. Sin ninguno: «No hay enlaces para este proyecto» |
| `enlace_ficha` | `url`, y `resumen`, `tipo`, `temas`, `proyecto?` o `noLeido` | Escribe la ficha que hizo la IA con la regla de `deUsuario`; dice qué no aplicó y por qué. El `proyecto` es un nombre de la grilla: si no existe, no se pone. Desde un proyecto, solo para los suyos |
| `enlace_marcar` (Should) | `url`, `estado` (`visto`, `en-uso`, `absorbido`) y `fue?` | Cambia el estado con su fecha. No descarta ni borra (eso es del usuario) |

- La IA de un proyecto no anota enlaces nuevos con el conector: si encuentra uno útil, lo dice y el usuario lo copia (la definición no lo pide; se suma si hace falta).
- **El framework le dice cuándo mirarlo** (SKILL.md, en el cambio de EN-I2): «al investigar, diseñar o elegir una herramienta para el proyecto, mirá antes `enlaces_buscar`»; y en › El trabajo, que `Idea: enlace` es de antes: lo nuevo va a Enlaces y «Revisar un enlace» usa `enlace_marcar`. Sin el conector, la IA no ve los enlaces (lo dice el framework; no hay un comando aparte).
- El control no cambia sus reglas: `Idea: enlace` sigue siendo un valor conocido, para los que ya están.

## Seguridad
| Requisito (P2) | Cómo se cumple |
|---|---|
| Lo copiado, solo con la sección a la vista (D-365) | `infra/portapapeles.ts` lee solo mientras la sección lo pide y está a la vista; nunca guarda lo copiado que no es una dirección |
| Los datos del usuario fuera del repo (D-082) | `enlaces.json` en la carpeta Ideas; las pruebas usan proyectos y enlaces inventados; la IA de un proyecto no recibe los nombres de los otros |
| Lo de afuera es dato | El título del sitio va por la vista previa, con sus límites (8 s, sin cookies, nunca a la PC ni a la red de la casa); se muestra como texto. El resumen lo escribe la IA, que lo leyó como dato; la pantalla lo muestra como texto, sin HTML |
| Abrir un enlace | En el navegador del usuario, solo `http`/`https`, como hoy |
| El conector no sale a internet | Las tres herramientas solo leen y escriben `enlaces.json`; validan con Zod y tienen tamaños máximos (resumen hasta 1500 letras, hasta 8 temas) |
| No perder lo del usuario | Escritura atómica; un archivo roto se aparta y no se pisa; la mudanza no toca los datos del plugin y no borra ningún `T-n`; **Borrar del todo** pide confirmación |

## Pruebas
- **Reglas puras (`core/enlaces.ts`, `core/enlaces-mudanza.ts`):** la clave (con `www.`, `utm_`, la barra y el `#`); los pasos entre estados y la historia; filtros, búsqueda y «Hay N más en el historial»; aplicar la ficha de la IA sin pisar `deUsuario` y con `propuesto`; emparejar un proyecto renombrado (uno con el mismo nombre, ninguno, dos); la mudanza del plugin con destinos con y sin «·» y sin emparejar; las etiquetas de la tabla; juntar repetidos; un archivo roto y un enlace roto.
- **Casos de uso (`app/enlaces.ts`) con carpetas temporales:** anotar y guardar; dos cambios seguidos guardan una vez; otro proceso cambia el archivo; falla al guardar; la mudanza dos veces seguidas no duplica; los `Idea: enlace` quedan `hecho` con su línea y el `trabajo.md` no pierde nada que se escribió a la vez.
- **El conector:** cada herramienta desde un proyecto (solo los suyos, sin nombres ajenos) y desde el inicio; datos inválidos devuelven el error en palabras.
- **La app abierta (Playwright, motor falso, `IRIDIUM_DATOS`):** copiar con la sección a la vista y en otra sección; uno que ya estaba y uno del historial; la ficha; Abrir el siguiente; el historial; el aviso de la mudanza; pegar en Ideas de un proyecto y verlo en «Para revisar». Las capturas son las de la prueba del usuario.
- **Que no rompa el resto:** las pruebas de Ideas, del conector y de los plugins (el portapapeles compartido) siguen pasando; el plugin sigue andando hasta EN-I3.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `05-arquitectura.md` › Modelo de datos y › La carpeta Iridium: la entidad Enlace en `Ideas\enlaces.json` | Dónde vive y quién escribe | D-379 |
| `05-arquitectura.md` › Integraciones y › Seguridad: las herramientas del conector suman leer y escribir Enlaces | El conector ya no escribe solo en el proyecto | D-379 |
| La lectura del portapapeles sale del anfitrión de plugins a `infra/portapapeles.ts` | La usan la sección y los plugins | — (sin cambio de comportamiento) |
| Ideas: pegar va a Enlaces, «Para revisar» lee de Enlaces, `Idea: enlace` deja de mostrarse | D-377 | D-377, D-380 |
| Framework: SKILL.md › El trabajo (`Idea: enlace` es de antes) y › La biblioteca o un apartado propio (cuándo mirar Enlaces); plantilla del `AGENTS.md` de la carpeta Ideas | La IA tiene que saber que existe | D-086, D-092 |

## Iteraciones
| ID | Qué entrega | Depende de |
|---|---|---|
| EN-I1 | La sección: guardar, capturar lo copiado, la lista, la ficha, los estados, el historial, filtros y búsqueda; la mudanza del plugin con las etiquetas y su aviso | Q-539 |
| EN-I2 | El conector (`enlaces_buscar`, `enlace_ficha`, `enlace_marcar`), **Resumir los nuevos** y los cambios del framework | EN-I1 |
| EN-I3 | Ideas: pegar a Enlaces, «Para revisar», Revisar con la IA con `enlace_marcar`, la mudanza de los `Idea: enlace`; después de tu prueba, apagar y borrar el plugin y sus datos | EN-I2 |
