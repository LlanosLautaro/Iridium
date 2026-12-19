---
name: biblioteca
description: La biblioteca de Iridium, lo que sabe de diseño y desarrollo para cualquier proyecto: recetas probadas, guías para hacer bien una pantalla, catálogos para elegir con el usuario y dónde buscar. Miralo antes de diseñar una pantalla o una maqueta, antes de armar las pruebas de un proyecto, y antes de resolver algo que suena a problema común (actualizar una app, guardar datos, empaquetar); leé solo la entrada que sirve.
---

# La biblioteca de Iridium

Este archivo es el índice: una línea por entrada, con lo que resuelve y para qué proyectos vale (el `tipo` de la ficha: app, herramienta, juego; y cómo corre: escritorio, página, consola). Elegí por esa línea y leé **solo esa entrada**, con la ruta relativa a esta carpeta. Si nada sirve, `fuentes/donde-buscar.md`. En una conversación de Iridium, el conector `iridium` hace lo mismo con `biblioteca_buscar` (por tema, con si vale para el tipo del proyecto) y `biblioteca_leer`.

Una receta se aplica tal cual y dice cómo se prueba; una guía es una lista para repasar lo que hacés; un catálogo trae opciones para mostrarle al usuario y que elija. A él se le cuenta por lo que cambia, no por su código.

## Recetas
- `recetas/pruebas-sin-ventanas.md`: mientras corren las pruebas no aparece ninguna ventana ni consola, no se roba el foco ni suena nada. Todos los proyectos · escritorio, página.
- `recetas/actualizacion-en-esta-pc.md`: toda app de escritorio se usa instalada y se pone al día sola en la PC de su código; abierta, avisa «Versión nueva lista» y entra al cerrarla. Siempre, desde que hay algo para usar. App, herramienta, juego · escritorio.
- `recetas/apk-al-celular.md`: la app de Android de un proyecto llega al celular desde Iridium, por la Wi-Fi de la casa: en Apps del celular, Instalar, Actualizar o Abrir, sin tiendas ni internet. Desde que arma un APK. App, herramienta, juego · celular.
- `recetas/actualizacion-sola.md`: sobre la anterior, la app se pone al día también en otras PC desde sus versiones publicadas; solo si el usuario la pide. App, herramienta · escritorio.

## Diseño
- `diseno/direccion.md`: cómo proponer una dirección visual que no sea la de siempre: nombrar lo habitual y alejarse con una idea del mundo de la app, dos o tres direcciones a distancias distintas y tres preguntas antes de mostrarlas. Al proponer o afinar una dirección (hitos 4 y 6). Todos los que tienen interfaz.
- `diseno/estilos.md`: cuatro estilos listos para empezar una dirección (Negro de instrumento, Vidrio esmerilado, Papel y tinta, Consola de película), cada uno un archivo de tokens con su uso, su contraste calculado, cuándo va y cuándo no; se cruzan con la idea de la app, no la reemplazan. Al proponer direcciones (hitos 4 y 6) o cuando el usuario pide ver estilos. Todos los que tienen interfaz.
- `diseno/movimiento.md`: seis movimientos que dicen algo (pulso, brillo, luz que cruza, entrada escalonada, barrido de radar, datos que corren), cada uno una pieza para copiar con su ficha y su versión quieta. Al sumar el movimiento al design system (hito 6) o cuando una pieza tiene que avisar que espera, carga o busca. Todos los que tienen interfaz.
- `diseno/repaso-de-maquetas.md`: la lista para repasar una maqueta antes de mostrarla (lo que sobra, el ruido, los textos, la letra, los espacios, el piso, el movimiento y lo que no va). Todos los que tienen interfaz.

## Desarrollo
(Todavía no hay entradas.)

## Juegos
(Todavía no hay entradas.)

## Dónde buscar
- `fuentes/donde-buscar.md`: la documentación oficial de Electron, la interfaz, las pruebas y el código, para cuando falta algo o hay un error; y las galerías de diseño para mirar antes de proponer una dirección (las de la nube, marcadas). Todos.

## Cómo se suma una entrada
Un archivo `.md` en la carpeta de su área (`recetas/`, `diseno/`, `desarrollo/`, `juegos/`, `fuentes/`), de una a unas trescientas líneas (si crece más, se parte en dos), con su línea en este índice. Arriba, el título y estos datos, en este orden:

```markdown
# Las pruebas no ocupan la pantalla del usuario

**Clase:** receta
**Para:** todos · escritorio (Electron), página
**Se aplica:** al armar las pruebas de un proyecto y al retomar uno que ya las tiene.
**Fuente:** propia, probada en Iridium (D-072, S-9)
**Revisada:** 2026-11-27
```

- **Clase:** `receta` (lleva `## Cómo se prueba`), `guía`, `catálogo` o `fuentes`.
- **Para:** `todos`, o los tipos de proyecto separados por comas (`app`, `herramienta`, `juego`); después de ` · `, cómo corre (`escritorio`, `página`, `consola`, `celular`, con una aclaración entre paréntesis si hace falta).
- **Se aplica:** cuándo se lee; si es solo a pedido, lo dice.
- **Fuente:** `propia`, con la `D-n` o el spike que la probó; o lo de afuera con su enlace y su licencia, en nuestras palabras, nunca copiado.
- **Revisada:** la fecha en que se comprobó que sigue valiendo. Una de afuera con más de un año se vuelve a revisar.
- Al final, salvo en `fuentes`, `## Dónde buscar más` con uno a tres enlaces.
- **Sus archivos** (los `.css` de un catálogo, listos para copiar) van en la carpeta con el nombre de la entrada, al lado de ella (`diseno/estilos.md` y `diseno/estilos/papel-y-tinta.css`), y la entrada nombra cada uno con su ruta entre comillas invertidas. La IA los pide con `biblioteca_leer` y esa ruta.

Lo que se resuelve trabajando en Iridium y le sirve a otros proyectos entra como entrada nueva en el mismo cambio. El control de Iridium, en su propio repositorio, marca la entrada sin sus datos, el índice que nombra de más o de menos y el archivo fuera de la carpeta de su entrada o que ella no nombra.
