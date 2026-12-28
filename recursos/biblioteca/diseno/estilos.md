# Estilos para empezar una dirección

**Resumen:** cuatro estilos listos para empezar una dirección (Negro de instrumento, Vidrio esmerilado, Papel y tinta, Consola de película), cada uno un archivo de tokens con su uso, su contraste calculado, cuándo va y cuándo no; se cruzan con la idea de la app, no la reemplazan. Al proponer direcciones (hitos 4 y 6) o cuando el usuario pide ver estilos. Todos los que tienen interfaz.
**Clase:** catálogo
**Para:** app, herramienta, juego · escritorio, página, celular
**Se aplica:** cuando el usuario pide ver estilos o nombra uno («algo como vidrio»), y al proponer las direcciones de los hitos 4 y 6, como punto de partida de una de ellas cuando le queda bien a la idea de la app.
**Fuente:** propia (D-367, D-369; el negro es el de Iridium, D-104 y D-197), con la forma de Design System Gallery (https://designsystemgallery.com, licencia MIT: cada tema como un archivo de tokens con su uso) y, para la consola, lo que muestra SCENESCAPES (https://uispace.org) de las interfaces de película, solo como referencia
**Revisada:** 2026-12-19

Cuatro estilos listos para probar sobre las maquetas de un proyecto, cada uno un archivo de tokens con su uso y su contraste ya calculado. Son un punto de partida, no la respuesta: la guía `diseno/direccion.md` sigue mandando. Un estilo del catálogo le serviría a cualquier proyecto (falla la primera de sus tres preguntas) hasta que lo cruzás con la idea del mundo de la app: el acento, la letra de los títulos o la forma de las cajas cambian por algo de ese mundo.

El usuario los ve vivos en Iridium › Biblioteca, al abrir esta entrada: los cuatro sobre la misma tarjeta. Si duda entre dos, mandalo a mirarlos ahí.

## Cómo se usa
1. **Elegí cuál, por la app y no por el gusto propio.** Cada estilo dice cuándo va y cuándo no. Si el usuario nombró uno, es ese.
2. **Leé su archivo**: con el conector, `biblioteca_leer` y la ruta del archivo (`diseno/estilos/papel-y-tinta.css`); sin él, en la carpeta de esta biblioteca.
3. **Sin `tokens.css` todavía** (la dirección provisional del hito 4): el archivo es el comienzo de `docs/diseno/tokens.css`. Copialo, cambiá la frase de la primera línea por la de la dirección del proyecto y ajustá lo que diga su idea.
4. **Con `tokens.css`**: escribí `docs/diseno/direcciones/<nombre>.css` con **las variables del proyecto**, no las del estilo (Iridium la pone sobre las maquetas cambiando `tokens.css` por ella). Cada variable del proyecto toma el valor del rol que tiene el mismo uso (la tabla de abajo); la que el estilo no tiene queda con su valor de hoy. La primera línea, la frase del estilo cruzado con la app.
5. **La firma** (el desenfoque, la grilla de fondo, las mayúsculas, la esquina cortada) no es un token que alcance cambiar: las piezas tienen que usarla. Mostrá primero la dirección con los colores, la letra y la forma; si el usuario la elige, sumá la firma a `piezas.css` (lo que dice cada estilo en «En las piezas»).
6. **Calculá de nuevo el contraste** si cambiaste un color o el fondo (`diseno/repaso-de-maquetas.md` › El piso). Los números del comentario de cada archivo valen para sus valores, no para los tuyos.
7. **Contale al usuario qué es**, en una frase y sin nombres técnicos: «la base es Papel y tinta, con la tinta azul de los planos de tu taller».

## Los roles
Los cuatro archivos tienen las mismas variables, cada una con su uso en el comentario:

| Rol | Qué es | Suele llamarse en un proyecto |
|---|---|---|
| `--fondo`, `--superficie`, `--hover` | el fondo de todo, lo que se separa de él, y el fondo al pasar el mouse | fondo, elevado, tarjeta, panel |
| `--borde`, `--borde-control` | la línea común y el borde de lo que se toca | borde, línea, separador |
| `--texto`, `--texto-2`, `--texto-3` | lo que se lee, lo secundario y lo de apoyo (el más tenue que pasa AA) | texto, secundario, apagado |
| `--principal`, `--sobre-principal` | el botón principal y lo que va encima | principal, primario, acción |
| `--acento`, `--acento-tenue`, `--brillo-acento` | lo activo y lo que se mueve (lo usa `diseno/movimiento.md`) | acento, activo, marca |
| `--bien`, `--espera`, `--error` | lo que anduvo, lo que espera al usuario y lo que falló | éxito, advertencia, peligro |
| `--ui`, `--titulos`, `--mono` y los `--estilo-…` | las letras y los estilos de texto | fuente, familia, texto |
| `--radio-control`, `--radio-bloque`, `--ancho-borde`, `--sombra` | la forma | radio, esquina, sombra |
| `--desenfoque`, `--fondo-imagen`, `--mayusculas-titulo`, `--espaciado-titulo`, `--corte` | la firma del estilo; en los que no la usan, apagada | — |
| `--dur-…`, `--sale` | el movimiento: duraciones con su uso y una curva | duración, transición |

## Negro de instrumento
`diseno/estilos/negro-de-instrumento.css` · Negro puro, un solo acento que se enciende en lo activo, el contenido manda. Es el de Iridium.
- **Va con:** herramientas de trabajo largo, de mirar mucho texto o datos, donde la interfaz se tiene que correr.
- **No va con:** una app para disfrutar o para alguien que la abre poco: se siente fría. Y es lo más cercano a «lo de siempre» de una IA (oscuro con un acento): si lo proponés, que sea la cómoda de las tres, nunca la audaz, y con algo del mundo de la app.
- **En las piezas:** nada propio; el acento solo en lo activo, el verde del principal solo en un botón por pantalla.

## Vidrio esmerilado
`diseno/estilos/vidrio-esmerilado.css` · Capas translúcidas que dejan ver, borroso, un fondo de color profundo detrás.
- **Va con:** apps con poco por pantalla y algo detrás que valga la pena (una foto, un mapa, un reproductor, el escritorio), y para pocos paneles que flotan.
- **No va con:** listas largas ni texto denso: el vidrio sobre vidrio se embarra. Sin nada detrás, es un gris con borde: no es vidrio de adorno (`diseno/repaso-de-maquetas.md` › Lo que no va).
- **En las piezas:** toda superficie lleva `background: var(--superficie); backdrop-filter: var(--desenfoque); border: var(--ancho-borde) solid var(--borde);` y el cuerpo, `background: var(--fondo-imagen), var(--fondo);`. Un vidrio dentro de otro, no: lo de adentro va sin fondo.
- **Cuidado:** el contraste está calculado sobre la mancha más clara de su fondo; si el fondo es una foto del usuario, oscurecela por debajo del vidrio o el texto no llega.

## Papel y tinta
`diseno/estilos/papel-y-tinta.css` · Claro y cálido, títulos con letra de libro, la tinta roja solo para lo principal y la azul para lo activo.
- **Va con:** apps para leer o escribir, de uso tranquilo y de día: recetas, notas, un diario, una biblioteca, algo que se imprime.
- **No va con:** apps de mirar mucho rato de noche, ni las que tienen que verse técnicas.
- **En las piezas:** los títulos con `font: var(--estilo-titulo)` (la serif); el resto, con la letra de la interfaz. Los separadores son líneas finas de `--borde`, no cajas: una lista es una hoja con renglones.

## Consola de película
`diseno/estilos/consola-de-pelicula.css` · Una interfaz futurista que funciona: líneas finas, esquinas cortadas, grilla de fondo, títulos en mayúsculas espaciadas.
- **Va con:** paneles de control, monitores, herramientas de red o de hardware, juegos; todo lo que muestra el estado de algo que corre.
- **No va con:** apps para leer de corrido o para alguien que se cansa con mucho estímulo. Es la audaz de las tres casi siempre.
- **En las piezas:** los paneles con `clip-path: polygon(var(--corte) 0, 100% 0, 100% calc(100% - var(--corte)), calc(100% - var(--corte)) 100%, 0 100%, 0 var(--corte));` y su borde; los títulos con `text-transform: var(--mayusculas-titulo); letter-spacing: var(--espaciado-titulo);`; el cuerpo con `background: var(--fondo-imagen), var(--fondo);`. Le quedan bien el barrido de radar y los datos que corren (`diseno/movimiento.md`).
- **Cuidado:** las mayúsculas solo en títulos y rótulos cortos; un párrafo en mayúsculas no se lee.

## Para después
Se vieron en la maqueta del catálogo y no entraron en la primera tanda (D-369): **Vidrio oscuro** (el vidrio apagado, para trabajar muchas horas), **Fósforo** (la terminal verde, para herramientas de consola), **Editorial suizo** (blanco, grilla firme, títulos grandes y un rojo) y **Brutalista** (bordes gruesos, colores planos, sombras duras). Cuando un proyecto pida uno, se suma acá con su archivo, sus roles y su contraste calculado, en el mismo cambio.

## Dónde buscar más
- Design System Gallery, 65 temas libres como archivos de tokens, para mirar y comparar: https://designsystemgallery.com
- SCENESCAPES, interfaces de película, para la consola: https://uispace.org
