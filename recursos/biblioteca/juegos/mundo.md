# Un mundo que cambia sin salir vacío ni repetido

**Resumen:** el mundo y sus lugares: un mapa que cambia en cada partida sin salir vacío ni repetido, casas por piezas, qué se encuentra en cada una, caminos para la gente y cómo lo comprueba la IA. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** al investigar o diseñar los lugares de un juego: un mapa que cambia en cada partida, casas con interior, qué se encuentra en cada lugar y cómo camina la gente.
**Fuente:** propia, probada en parte en un juego hecho con Iridium (D-399); lo de otros juegos, con su enlace donde se cuenta
**Revisada:** 2026-12-23

Es una parte de `juegos/mundos.md`, la página general.

**Qué está probado:** armar y controlar 300 zonas (de cajas y alturas: no dicen si se ven bien ni si dan ganas de recorrerlas), gente que camina por ellas y dos casas hechas por piezas. **Sin probar:** las situaciones por lugar, variar los grupos de muebles, el mazo para toda la zona y cuánto se nota la repetición.

**A mano lo que se mira de cerca, generado lo que lo une.** Todo a mano no da el tiempo; todo al azar sale caótico. El diseñador de [Dead Cells](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/) probó los dos extremos y se quedó con piezas a mano y un plan que las ordena.

| A mano | Lo decide el programa |
|---|---|
| Cada lugar con su interior | Cuáles salen y dónde |
| Los sitios donde puede haber algo | Qué hay en cada uno |
| Dos o tres situaciones por lugar (intacto, saqueado, ocupado) | Cuál toca |
| Las reglas: qué va cerca de qué | El relieve, la vegetación y los caminos |

Cómo se diseña un mapa (el ritmo, orientarse, el combate, los bordes) está en `juegos/mapas.md`; que las montañas, los ríos, los bosques y los pueblos se crean, en `juegos/generar-mundos.md`; qué hace esa gente durante el día, en `juegos/vida-diaria-de-los-personajes.md`.

## El orden en que se arma
1. El relieve y el borde, con un motivo para no pasar (un río, un barranco).
2. Lo fijo: de dónde se sale y a dónde se vuelve.
3. Los demás lugares, donde tienen sentido y separados entre sí.
4. Los caminos que los unen, con alguna vuelta: solo con ramas quedan caminos sin salida.
5. La vegetación y los hallazgos chicos, en lo que queda libre.
6. Al final, las cosas, la gente y las pistas: primero lo imprescindible, después el resto.

**Arreglar rinde más que descartar.** Al principio una zona necesitaba unos seis intentos; abriendo un claro donde no se veía nada, premiando los sitios alejados y uniendo caminos, salió bien a la primera en 300 seguidas.

## Que no salga vacío
- **Desde un lugar se adivina el siguiente:** humo, una luz, un techo, un tanque de agua.
- **Hallazgos chicos en el camino,** sin interior: un auto, un campamento, una tumba. Cuestan mucho menos que una casa.
- Con siete lugares en una zona que se cruza en diez minutos quedaban unos cuatro minutos a pie entre uno y otro: hacé esa cuenta antes de construir.

## Que no se repita
- **Más lugares antes que más azar.** Cambiar muebles de sitio da miles de variantes que se sienten iguales.
- **La cuenta (sin jugarla):** con siete lugares por partida, un grupo de 14 y un juego que recuerda qué salió, la segunda partida no repite ninguno; la tercera sí. Con ocho por partida harían falta 16. Mirá también cada tipo de lugar por separado: el grupo alcanza en total y puede no alcanzar en las casas.
- **Ninguno sale dos veces en la misma zona,** y cada uno trae más de una situación.

## Casas e interiores por piezas
- **Una medida base y todo múltiplo de ella;** un solo tamaño de puerta en todo el juego; pasillos para dos personas. Primero piezas feas que encajen, después lindas. Son reglas que contó [Bethesda sobre Skyrim](https://www.gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design).
- Medidas para empezar en una casa de una planta: módulo de 1 m, 2,6 m de altura, puerta de 1 × 2,1 m y pasillo de 1,4 m o más (el pasillo, sin probar: las casas armadas no tenían). Las dos casas de prueba llevaron 53 piezas, contando las rotas, los muebles de tela y los escombros.
- **Lo que delata la repetición es el detalle, antes que la pared:** repetí piezas, no cuartos ya amueblados. Con las mismas ventanas, puertas y pisos, otras paredes y otro techo dieron una casa que parece otra.
- **Se varían grupos de muebles** (mesa con dos sillas) y no cada mueble suelto, que deja sillas mirando a la pared.
- **Romper y arreglar es cambiar la pieza** rota por la sana: las mismas rotas sirven para las casas abandonadas.

## Qué se encuentra: un mazo, no dados
Se fija cuánto hay en toda la zona y cambia dónde sale, como cuentan los de [State of Decay 2](https://www.gamedeveloper.com/design/procedurally-generating-enemies-places-and-loot-in-i-state-of-decay-2-i-). Primero lo garantizado (lo que hace falta para avanzar, y nunca dentro de un lugar ocupado), después el resto. Cada mueble guarda solo lo que tiene sentido. La situación del lugar va antes que el sorteo: comida en una casa saqueada rompe lo que cuenta.

## Que lo compruebe la IA
**Reglas que se cumplen o no,** en cada zona, antes de mostrarla: se llega a cada lugar y se vuelve; no se puede salir; nada se encima, flota ni tapa una puerta; está lo garantizado y se alcanza; desde cada puerta se ve algo. El control tardó medio segundo: puede correr en cada partida nueva. **Rompé zonas a propósito** para ver que las detecta.

**Medidas para comparar,** en cien zonas o más: distancias, el rato más largo sin nada a la vista, qué lugares salen siempre. Veinte no muestran las fallas raras. Guardá las semillas que salieron mal y repetilas en cada cambio.

**Si da ganas de recorrerla lo dice el usuario.** Eso no lo mide ninguna prueba.

## Que la gente camine (probado en Godot 4.8)
- Un solo mapa de caminos para toda la zona, con cada tronco, no sirvió: a los 55 segundos no había terminado de unirse. **Una cuadrícula de 1 metro afuera y un mapa fino en cada casa** tardó medio segundo en total.
- El mapa se hace a la medida del cuerpo más ancho que lo use: con celdas grandes nadie salía por la puerta.
- Buscar un camino largo tarda hasta 90 ms: va en segundo plano. Godot corta la búsqueda en 4096 polígonos sin avisar.
- **Hacé caminar un cuerpo que choca.** Una lista de caminos que existen no alcanza: casi todos los errores aparecieron recién ahí (un poste frente a una escalera, una mesa que tapa un paso, un escalón más alto que un paso).
- Sin probar: puertas que se abren y se cierran, y dos personas que se cruzan en una.

## Dónde buscar más
- Cómo medir lo que da un generador: https://www.pcgworkshop.com/archive/smith2010analyzing.pdf
- Caminos en Terrain3D, para Godot: https://terrain3d.readthedocs.io/en/stable/docs/navigation.html
