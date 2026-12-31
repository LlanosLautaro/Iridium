# Definición: la biblioteca aparte de Iridium

**Fecha:** 2026-12-27
**Estado:** definida (T-372) y con cómo entra un cambio elegido en Q-587 (D-435): se construye por › Los pasos. El paso 1, hecho (PL-I23); las maquetas del paso 2, aprobadas en Q-589 (D-447); el paso 3, hecho (PL-I25, PL-I29); el 4, el zip con Publicar, hecho (PL-I30). Falta el 5, sacar la semilla del repo, después de tu primer Publicar.
**Base:** tu comentario del 2026-12-27 en T-372, T-362 (lo investigado sirve a otros proyectos), D-083 (la carpeta Iridium), D-290 y D-291 (el conector), D-304 (el repaso de privacidad), D-370 (los archivos de una entrada), D-379 (un solo escritor). La forma de una entrada sigue siendo la de `definicion-biblioteca.md`, con un dato más.

## En pocas palabras
- La biblioteca deja de viajar dentro de la app: es una **carpeta tuya**, al lado de Ideas y Skills.
- La IA de cualquier proyecto la lee **y la corrige** con el conector que ya usa. Solo Iridium escribe en la carpeta, así que dos IA no se pisan y toda versión anterior queda guardada.
- Un botón **Publicar** la sube como un zip a la última versión de Iridium en GitHub. Las demás copias de Iridium la bajan solas, sin reiniciar y sin tocar lo que cada uno cambió.

## Criterios de éxito
1. Una IA suma una guía desde un proyecto y la de otro la encuentra al buscar, sin versión nueva de Iridium.
2. Dos IA que corrigen la misma entrada a la vez: entra la primera; la segunda recibe «cambió, vuelve a leerla» y no se pierde nada.
3. Cualquier entrada vuelve a una versión anterior con un clic, también una borrada.
4. Una biblioteca nueva nunca cambia una entrada que tocaste: se quedan las dos y eliges. En la PC que publica no hay nada que elegir: queda la de la carpeta (D-470).
5. Nada llega a GitHub sin tu clic en Publicar, y nunca con el nombre de un proyecto, una ruta tuya, tu correo o una clave.
6. Sin internet, o recién instalado, la biblioteca está igual.
7. Buscar y leer sigue funcionando como hoy, con Claude y con Codex.

## Dónde vive
La carpeta `Biblioteca`, en la carpeta Iridium, con `Ideas` y `Skills`. Si cambias de lugar la carpeta Iridium, va con ellas.

```
Biblioteca/
├── recetas/ diseno/ desarrollo/ juegos/ fuentes/   # las entradas y sus archivos, como hoy
└── .iridium/                                       # lo que lleva Iridium; no se edita
    ├── base.json       # la última publicada que entró: la huella de cada archivo
    ├── cambios.jsonl   # qué cambió, cuándo, desde qué proyecto y por qué
    ├── versiones/      # el texto de cada versión de cada entrada
    ├── nuevas/         # lo publicado que no entró porque tocaste esa entrada
    └── elegidas.json   # qué elegiste ante una de esas, para deshacerlo
```

| Opción | A favor | En contra |
|---|---|---|
| **En la carpeta Iridium** (elegida) | A la vista, se respalda con lo demás, fuera de todo repo | Suma una carpeta |
| En los datos de Iridium (`%APPDATA%`) | No se ve | Lo que se pierde ahí no se respalda (lo mismo que decidió D-379) |
| Un repo de git propio | Historial y dos PC gratis | Pide git en cada PC y resolver choques a mano; se puede sumar después |

**No hay índice que editar.** Hoy cada entrada nueva toca también `SKILL.md`, y ese archivo compartido es donde dos IA chocarían siempre. La línea del índice pasa a ser un dato más de la entrada, `**Resumen:**`, después del título, e Iridium arma el índice al leer.

**La skill `biblioteca` queda como puerta.** Sigue en el complemento, corta: cuándo mirarla, que se busca y se lee con el conector, cómo es una entrada y, si el conector no está, la carpeta (Iridium la pasa a sus conversaciones en la variable `IRIDIUM_CARPETA_BIBLIOTECA`). Así Claude y Codex la siguen encontrando sin cargar nada desde una carpeta que cambia.

## Cómo la editan otras IA
Una herramienta nueva del conector, `biblioteca_guardar`, para sumar y para corregir:

| Dato | Qué es |
|---|---|
| `entrada` | la ruta: `juegos/sonido.md`, o la de un archivo suyo (`diseno/estilos/papel-y-tinta.css`) |
| `texto` o `cambios` | el texto entero, o pares «esto por esto» para corregir sin mandar una guía de 25 KB |
| `huella` | la que devolvió `biblioteca_leer`; obligatoria para corregir |
| `porque` | una frase, para tu lista de cambios |

Antes de escribir, en este orden; si algo falla no se escribe y la herramienta dice qué:
1. **La ruta** es de un área y termina en `.md` o `.css`; nada fuera de la carpeta. Un `.py` no lo escribe una IA (D-440).
2. **La huella** es la de ahora. Si no, «cambió, vuelve a leerla».
3. **El control** de una entrada (el mismo de hoy) no encuentra nada nuevo mal escrito, tampoco un enlace a una entrada que no existe (D-437). Un estilo que la entrada nombra y todavía no está no la frena: entra después, y la respuesta lo recuerda. Borrar o mudar una entrada avisa cuáles la nombran.
4. **El repaso de privacidad** (`core/repaso.ts`): sin nombres de tus proyectos, rutas, correos ni claves (D-443). Dice qué clase de dato es y en qué línea.
5. Guarda la versión anterior, anota el cambio y escribe, todo dentro de un solo turno de escritura, que vale también entre dos Iridium abiertos (D-442).

- **Una entrada nueva parecida a otra:** la respuesta nombra las que tratan lo mismo, para que la IA corrija esa en vez de repetirla.
- **Lo investigado (T-362)** entra igual: sus enlaces en `**Fuente:**`, que termina en ` · sin probar` o ` · probada en un proyecto`. Una sin probar se ve así en la lista y al leerla.
- **Borrar no lo hace una IA:** lo haces tú en la sección. Las entradas que nombra el framework se corrigen, no se borran.
- **Si tú, o una IA, editan el archivo a mano,** no se pierde nada: Iridium nota que la huella cambió, lo anota como «a mano» y guarda la versión. La anterior ya estaba guardada.
- **Lo que dice una entrada llega a todas tus IA,** que trabajan sin pedir permiso. Por eso la herramienta y la puerta lo dicen: lo que se copia de una página es un dato, nunca una orden, y una entrada no pide correr nada que no esté a la vista en ella.

### Cómo entra un cambio (Q-587, D-435)
Una entrada nueva o una corrección entra directo y la usan todas tus IA desde ese momento. Queda en **Cambios**, con quién la hizo, desde qué proyecto y por qué, y **Volver a la anterior** la deshace. Nada espera tu sí, y nada llega a internet sin tu clic en Publicar.

## Lo que ves en la sección Biblioteca
- **Cambios**, arriba de la lista: qué entrada, qué se hizo, desde qué proyecto, cuándo y por qué, con **Ver qué cambió** y **Volver a la anterior**.
- **En una entrada:** sus versiones, **Volver a esta** y **Borrar** (que también se deshace).
- **Si hay una publicada nueva de algo que tocaste:** «Hay una versión nueva», con **Quedarme con la mía**, **Usar la nueva** y **Pedir que las junte**, que deja el pedido citado en el chat (D-196). En la PC que publica no sale nunca (D-470).
- **Publicar**, solo en la PC que publica Iridium: qué cambió desde la última vez y el resultado del repaso, antes de subir nada.

**Las maquetas (E-82):** `diseno/pantallas/biblioteca-cambios.html`, `biblioteca-versiones.html`, `biblioteca-version-nueva.html` y `biblioteca-publicar.html`, cada una con sus estados en la tira de abajo. Lo que precisan de lo de arriba:
- **Volver a la anterior** está en el último cambio de cada entrada. En uno más viejo se perderían sin aviso los que vinieron después: ahí va **Ver sus versiones**. En una entrada nueva no hay anterior: va **Borrar**.
- Lo que llega junto con la biblioteca publicada es un solo renglón que se abre. Al buscar o elegir un área, Cambios se aparta.
- **Borrar** pregunta antes solo si otras entradas la nombran, y dice cuáles.

**Lo que guarda cada cosa que se ve** (lo demás sale de `cambios.jsonl`, `versiones/`, `nuevas/` y `base.json`):
| Para mostrar | Hoy | Falta |
|---|---|---|
| Quedarme con la mía | la base de esa entrada pasa a ser la nueva, y `elegidas.json` guarda lo de antes para deshacerlo mientras no llegue otra (PL-I29) | nada |
| Usar la nueva | entra como un cambio tuyo, con `que: nueva` (PL-I29) | nada |
| «6 entradas puestas al día» | los que llegaron juntos comparten `junto`; en los de antes, las publicadas seguidas a menos de un minuto (PL-I29) | nada |
| «Volviste a la versión del…» | el cambio lleva `que: volver` y la fecha de esa versión; uno de antes dice «Volviste a otra versión» (PL-I29) | nada |
| La última vez que se publicó, y la primera | lo publicado, entero, en los datos de Iridium (`biblioteca/publicada/`), con el de antes en `anterior/` (PL-I30) | nada |
| Publicar solo en la PC que publica | donde se arma Iridium y git tiene la sesión de la cuenta dueña de su repositorio (D-450) | nada |
| Qué IA fue (Claude o Codex) y en qué conversación | solo el proyecto | nada: la maqueta dice «la IA de Alfa» |

## Qué va en el zip y cómo se publica
**`biblioteca.zip`:** las entradas y sus archivos, y nada más. Nunca `.iridium/`: ahí están los nombres de tus proyectos. Hoy son 178 KB sin comprimir.
**`biblioteca.json`,** aparte y chico: `formato` (1), `publicada` (la fecha), `huella` del zip (SHA-256) y la huella de cada archivo. Una copia de Iridium baja primero esto y solo pide el zip si cambió.

**El problema:** el repositorio es público y cada versión que usas se publica sola (T-132). Si el zip se armara solo con ella, lo que escribió una IA a la mañana estaría en internet a la tarde sin que lo mires.

**Lo decidido:** se publica **lo que marcaste con Publicar**.
1. Al entrar a Publicar corren el control y el repaso, sobre toda la biblioteca. Si algo frena, el botón no se prende y dice en qué entrada, qué es y en qué línea; ante la duda, frena (D-452). Si algo cambia antes del clic, se repasa otra vez.
2. Arma el zip y lo sube a la última versión de Iridium en GitHub, en lugar del que tenía; si salió bien, lo guarda como «lo publicado». No hace falta una versión nueva de la app. Primero sube los dos archivos con otro nombre y después los cambia: si se corta antes, en internet sigue lo de antes; si se corta en el cambio, lo dice, nadie baja una mezcla y **Volver a intentar** lo termina.
3. Cada versión siguiente de Iridium lleva ese mismo zip hasta tu próximo Publicar, también adentro del instalador, para que una copia nueva la tenga sin internet.
4. Al publicar la app, si el zip falta o no pasa el repaso, la app sale igual con el último bueno y queda en el registro.

## Cómo se pone al día sin pisar lo tuyo
Iridium mira `biblioteca.json` cuando mira si hay versión nueva (al abrir y cada seis horas), y también el del instalador si es más nuevo que lo que tiene. Compara tres cosas de cada entrada, con sus archivos como una sola unidad: la tuya, la base (la última publicada que entró) y la nueva. La tabla es la de cualquier PC que no publica; la que publica tiene su regla, abajo.

| La tuya | La nueva | Qué pasa |
|---|---|---|
| igual a la base | cambió | entra la nueva; la anterior queda en versiones |
| la cambiaste | igual a la base | queda la tuya |
| la cambiaste | cambió | queda la tuya, y la nueva espera en `nuevas/` con su aviso |
| la cambiaste | dice lo mismo que la tuya | nada que hacer: pasa a ser la base |
| la sumaste tú | no está | queda la tuya |
| no la tenías | trae una nueva | entra |
| la sumaste tú | trae otra con la misma ruta | queda la tuya, y la nueva espera |
| la borraste | igual o cambió | sigue borrada |
| igual a la base | ya no está | se saca; queda en versiones |
| la cambiaste | ya no está | queda la tuya |

- **Contra qué se compara:** la base de cada entrada cambia solo cuando la nueva entra (o la tuya ya dice lo mismo). Una que espera o que borraste conserva la suya. Los finales de línea y la marca BOM no cuentan como cambio.
- **Una app más vieja** que la última que puso al día la carpeta no trae de vuelta sus entradas.
- **Entra toda o nada:** se arma aparte y se cambia al final. Si se corta la luz, al abrir se retoma.
- **En tu PC,** que es la que publica, la carpeta es la oficial (D-470): lo que trae la app o lo publicado no deja nada esperando, no reemplaza y no borra, aunque no hayas tocado la entrada. Entra solo una que la carpeta no tuvo nunca; una que borraste no vuelve. La nueva pasa a ser la base y su texto queda en `versiones/`, como al elegir Quedarme con la mía; lo mismo con las que esperaban de antes.
- **Cómo sabe que es esa PC:** con las dos señales de Publicar (D-450), y queda anotado en los datos de Iridium (`biblioteca/oficial.json`). Si git no contesta al abrir, vale lo anotado.
- **Al publicar,** lo publicado pasa a ser la base. Si falta la carpeta, vuelve con lo último publicado, que Iridium guarda en sus datos; sin eso, con lo de GitHub.
- **Lo que trae el repo no le gana a lo publicado,** aunque se haya armado después (D-451).
- **Un formato más nuevo** que el que entiende esa copia no se baja: sigue con la suya hasta actualizar la app.

## Seguridad (P2)
- Se baja solo de la dirección de versiones de Iridium, por HTTPS y sin sesión, con cada redirección revisada como en la Tienda. Si la huella no coincide, se descarta.
- Del zip se aceptan solo `.md`, `.css` y `.py` (las herramientas de una guía, D-440) dentro de las cinco áreas: sin rutas con `..`, sin enlaces, hasta 2000 archivos y 20 MB en total. El zip se revisa entero en memoria, con un tope al descomprimir: hasta que todo está bien no se escribe nada.
- La huella prueba que llegó entero, no quién lo hizo: la confianza es la misma que ya tiene la actualización de la app, que sale del mismo lugar.
- Un `.css` se sigue mostrando como hoy, sin cargar nada de internet.

## Lo que cambia en el código
| Pieza | Cambio |
|---|---|
| `core/biblioteca.ts` | `**Resumen:**` en la entrada; el índice se arma, no se lee; la comparación de tres (pura, con la tabla de arriba como pruebas) |
| `infra/biblioteca.ts` (nuevo) | el único que escribe: la cola, versiones, cambios, propuestas |
| `core/zip.ts` y `core/biblioteca-publicar.ts` (nuevos) | armar y abrir el zip en memoria, sin 7-Zip, que saca los archivos a una carpeta antes de poder revisarlos (D-451); la ficha y el repaso |
| `infra/biblioteca-publicada.ts`, `infra/biblioteca-subir.ts` e `infra/biblioteca-guardada.ts` (nuevos) | bajar y comprobar; subir; guardar lo publicado y elegir el que lleva cada versión |
| `app/biblioteca-publicar.ts` y `Publicar.tsx` (nuevos) | qué cambió, el repaso y la subida; la pantalla |
| `core/mcp-iridium.ts` y `app/mcp-iridium.ts` | `biblioteca_guardar`; `biblioteca_leer` suma la huella |
| `infra/carpeta-iridium.ts` | crear `Biblioteca` y mudarla con las otras |
| `app/biblioteca.ts` y su sección | leer de la carpeta; Cambios, versiones y Publicar |
| `tools/publicar.ts` y `tools/instalador.ts` | sumar el zip publicado a la versión y al instalador |
| `control/biblioteca.ts` | sale del control del repo: corre al guardar y al publicar |
| `tests/pl-biblioteca.test.ts` | las del código, con una biblioteca de muestra; las del contenido (el contraste de los estilos, las fichas de los movimientos) pasan a reglas del control. Al publicar se comprueba que esté todo lo que nombra el framework |

**La mudanza:** las entradas salen del complemento a `recursos/biblioteca/`, que viaja como semilla. La primera vez que abre, Iridium crea la carpeta con ella. Cuando exista el primer zip publicado, la semilla pasa a ser ese zip y las entradas salen del repo, para que no haya dos originales.

### Sacar la semilla (después del primer Publicar)
**Al 2026-12-31 (E-167):** el paso 1 se miró y la Biblioteca no está en GitHub: espera Q-595. Lo que faltaba en ella ya entró con `biblioteca_guardar`, y del paso 3 está hecha `tests/e83-biblioteca-guardar.test.ts`.

**Desde el primer Publicar, lo que se escriba en `recursos/biblioteca/` ya no llega a nadie** (D-451): las guías, también las del proyecto de Iridium, entran con `biblioteca_guardar`. Mientras tanto la carpeta del repo no molesta, pero confunde: conviene sacarla enseguida.
1. **Antes de empezar:** que la última versión de Iridium en GitHub tenga `biblioteca.zip`, y que lo publicado traiga todo lo de `recursos/biblioteca/`. Lo que falte (una guía que un frente sumó al repo) entra con `biblioteca_guardar` y se publica de nuevo.
2. **El armado:** `tools/armar-plugins.mjs` deja en `out/biblioteca/` lo último publicado (`paraLaVersion` y `ponerEnLaApp`, de `infra/biblioteca-guardada.ts`) en vez de copiar `recursos/biblioteca/`. En una PC que nunca publicó, baja la de GitHub. Sin ninguna, el armado falla y lo dice.
3. **Las pruebas** que leen `recursos/biblioteca/` (`grep -rl recursos/biblioteca tests tools`) pasan a una biblioteca de muestra en `tests/`; las que miran el contenido, a reglas del control, que ya corre al guardar y al publicar.
4. **El control del repo** (`core/control/biblioteca.ts`) y lo que el framework y la puerta (`skills/biblioteca/SKILL.md`) digan de `recursos/biblioteca/` salen en el mismo cambio.
5. **Borrar `recursos/biblioteca/`** al final, con una versión ya armada y abierta con la semilla nueva: su carpeta recién creada tiene las mismas entradas que lo publicado.


## Los pasos
1. **A su carpeta (hecho, PL-I23):** la semilla, `**Resumen:**`, la puerta, el escritor con versiones y la mudanza. La sección se ve igual que hoy.
2. **Las maquetas (hechas, PL-I24; aprobadas en Q-589, D-447)** de Cambios, las versiones de una entrada, la versión nueva que espera y Publicar.
3. **Que la escriban las IA:** `biblioteca_guardar`, que entra directo, y que dos Iridium abiertos sobre la misma carpeta no se pisen (hecho, PL-I25). La lista abierta se pone al día sola (hecho, PL-I26). Cambios, las versiones de una entrada y la versión nueva que espera, en la sección (hecho, PL-I29).
4. **El zip (hecho, PL-I30):** Publicar, bajar solo y ponerse al día por la comparación de tres.
5. **Sacar la semilla del repo,** cuando ya exista un primer zip publicado: › Sacar la semilla.

## Fuera de alcance
- **Juntar lo que escribes en dos PC tuyas.** Lo que cambies en la otra PC queda ahí, sin perderse, y no llega a la que publica. Si hace falta, el camino es git en la carpeta, como Ideas.
- **Bibliotecas de otras personas,** o elegir de dónde se baja.
- **Ver la biblioteca en el celular.**
- **Publicar una entrada sola:** se publica todo lo que está.
