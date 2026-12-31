# Auditoría de Iridium: lo repetido, lo que sobra y lo lento

**Fecha:** 2026-12-31 (E-163) · las líneas son las del código de `57df4162`; las mediciones, de la app armada en `6785455c` · no se arregló nada: se midió, se ordenó y se propuso.

## Lo más importante
- **Tenías razón con las imágenes, y no era el único caso.** El peor son los cuadros del centro («¿Borrar…?», «Nuevo proyecto»): hay 23 y cada uno está hecho aparte. Se ven iguales, pero en 17 la tecla Tab se escapa y recorre lo que está tapado, dos no se cierran con Esc y solo dos se cierran con un clic afuera.
- **Una conversación larga pone más pesada la app.** Cada mensaje vuelve a dibujar todos los anteriores: con 500 turnos, la ventana trabaja unas seis veces más por mensaje que con 20. Escribir sigue fluido.
- **Los errores se leen con texto de máquina.** En vez de «R-1 ya no está» aparece «Error invoking remote method 'revision:eliminar': Error: R-1 ya no está». En cuatro lugares se había arreglado, cada vez por su cuenta; en 21 archivos no.
- **Pegar una imagen no anda igual en todos lados.** En Ideas, si el pegado no trae la imagen, Iridium la busca en el portapapeles de Windows; en el chat y en la Bandeja no pasa nada.
- **La misma fecha se escribe de varias formas.** «sep» y «sept», «hoy 14:32» y «hoy a las 14:32»: los meses están escritos en 9 archivos.
- **La app trabaja de más por cosas que no estás mirando.** Archivos, una vez abierto, consulta git cada 4 segundos aunque mires otra sección. Y si cambia otro proyecto, el tuyo relee y vuelve a dibujar todas sus preguntas.
- **Lo que está bien:** abrir la app (1,3 s), entrar a la Bandeja con 80 preguntas (menos de medio segundo), escribir, cambiar de sección, y la memoria: después de mucho ir y venir, vuelve a lo de antes. Copiado letra por letra hay muy poco (0,42 % de los renglones), y no sobra ninguna dependencia.
- **Por qué pasa:** las pruebas cuidan que los colores y los estilos salgan de un solo lugar, pero nada cuida lo mismo con el comportamiento. Quien construye algo nuevo no tiene dónde ver que ya existe.

## Los arreglos, en orden
De lo que más ganas a lo que menos, contra el riesgo y el tamaño.

| # | Arreglo | Qué ganas | Riesgo | Tamaño | Tanda | Trabajo |
|---|---|---|---|---|---|---|
| 1 | La conversación no se dibuja entera en cada mensaje | la app no se pone pesada en charlas largas | bajo | chico | 1 | T-417 |
| 2 | Los errores, sin texto de máquina | entiendes qué falló, en toda la app | bajo | chico | 1 | T-418 |
| 3 | Un cambio de otro proyecto no relee tu Bandeja | menos trabajo de fondo con varias IA escribiendo | bajo | chico | 1 | T-420 |
| 4 | Git se consulta una vez y solo a la vista | menos trabajo de fondo todo el tiempo | bajo | chico | 1 | T-419 |
| 5 | Una sola pieza para los cuadros | Tab y Esc andan igual en los 23 | medio: toca muchos lugares | mediano | 2 | T-421 |
| 6 | Pegar una imagen anda igual en los cuatro lugares | pegar una captura en el chat o en la Bandeja no falla callado | medio | mediano | 3 | T-423 |
| 7 | Los cuadros se cierran y nombran igual | no tienes que mirar cada vez cuál botón es cuál | bajo | chico | 6 | T-422, espera Q-597 |
| 8 | Las fechas se escriben igual en todos lados | lees siempre la misma forma, en la PC y en el celular | bajo | mediano | 5 | T-428 |
| 9 | Un índice de piezas y una prueba que avisa | que esto no vuelva a juntarse | bajo | chico | 6 | T-426 |
| 10 | Una lectura de git colgada se corta | la sección Git no queda esperando para siempre | medio | mediano | 3 | T-427 |
| 11 | Sacar lo que nadie usa | nada a la vista; menos para leer y mantener | bajo | chico | 2 | T-424 |
| 12 | Las funciones chicas, en un solo lugar | nada a la vista; un arreglo vale para todas | bajo | chico | 4 | T-425 |

**Las tandas.** Dentro de una tanda, dos trabajos no tocan el mismo archivo; cada tanda empieza con la anterior terminada.

| Tanda | Trabajos y lo que toca cada uno |
|---|---|
| 1 | T-417 (`Conversacion.tsx`) · T-418 (`src/preload`, `Guias.tsx`, `CartelDemo.tsx`, `CuadroBorrar.tsx`, `tienda/Publicar.tsx`) · T-419 (`proyecto/Git.tsx`, `Archivos.tsx`, `Marco.tsx`) · T-420 (`Pendientes.tsx`, `Pendiente.tsx`, `Mapa.tsx`, `Resumen.tsx`) |
| 2 | T-421 (`ui/Cuadro.tsx`, nuevo, y los archivos de los 23 cuadros) · T-424 (los dos `puente.ts`, `src/preload`, cuatro hojas de estilo y las declaraciones de la lista) |
| 3 | T-423 (`Conversacion.tsx`, `Pendiente.tsx`, `IdeasProyecto.tsx`, `NotaDeIdea.tsx`, `ui/hoja.ts`) · T-427 (los nueve de `src/main/infra`) |
| 4 | T-425 (los lugares de «Lo repetido, 5») |
| 5 | T-428 (los lugares de «Lo repetido, 6») |
| 6 | T-422 (`ui/Cuadro.tsx` y las palabras de los 23) · T-426 (`AGENTS.md`, `docs/piezas-de-codigo.md` y una prueba nueva) |

## Lo repetido
Las rutas sin más son de `src/renderer/`; las secciones, de `src/renderer/secciones/`.

### 1. Los cuadros que tapan la ventana (T-421, T-422)
**Dónde:** 25 lugares arman el velo: 23 cuadros, Ajustes (`marco/Ajustes.tsx:123`) y el visor (`ui/Visor.tsx:154`).
- Marco: `marco/Avisos.tsx:652`, `marco/demo/FinDemo.tsx:60`, `marco/demo/RetomarDemo.tsx:26`.
- Biblioteca y Enlaces: `biblioteca/acciones.tsx:219`, `enlaces/CuadroBorrar.tsx:51`, `enlaces/OrdenarEtiquetas.tsx:101`.
- Proyecto: en `proyecto/`, `DescartarArchivo.tsx:57`, `ElegirArchivos.tsx:76`, `GuardadoAparte.tsx:157`, `IdeasProyecto.tsx:1267`, `PanelPlugin.tsx:285`, `Paralelo.tsx:288`, `PublicarGithub.tsx:101`, `QuedarmeConLaNube.tsx:63`, `Revision.tsx:191`, `diseno/CuadrosVersion.tsx:24`, `diseno/Direccion.tsx:191`.
- Inicio y Tienda: `proyectos/EliminarProyecto.tsx:69`, `proyectos/Enjambre.tsx:238` y `:331`, `proyectos/NuevoProyecto.tsx:74`, `tienda/Publicar.tsx:111` y `:839`.

**En qué se diferencian:**

| Qué | Cómo está hoy | ¿Tiene motivo? |
|---|---|---|
| Tab queda adentro | sí en 8 de 25: los 6 que usan `ui/focoEnVentana.ts` (`acciones`, `CuadroBorrar`, `OrdenarEtiquetas`, los dos de `tienda/Publicar` y el visor), Ajustes y `PanelPlugin`; en 17 no | no: es una falla |
| Esc | cierra en todos menos `FinDemo` y `RetomarDemo`; escrito aparte en cada archivo, con dos `useEscape` distintos (`Enjambre.tsx:113`, `tienda/Publicar.tsx:56`) | no |
| Clic afuera | cierra en `acciones`, `IdeasProyecto`, Ajustes y el visor | no: Q-597 |
| Botón que borra | `peligroso` en 3 (`acciones`, `CuadroBorrar`, `IdeasProyecto`), `principal peligroso` en 10; `FinDemo` borra con uno común | no |
| Palabras | «No / Sí, borrar», «Cancelar / Borrar», «Cancelar / Eliminar» | no: Q-597 |
| Confirmar en el mismo renglón, sin cuadro | `marco/ajustes/AjusteMascota.tsx:326`, `marco/ajustes/Celular.tsx:172` | sí: están dentro de Ajustes, que ya es una ventana |

**Cuál queda:** uno nuevo, `ui/Cuadro.tsx`, a partir de `Confirmar` de `PanelPlugin.tsx`, que ya recibe título, detalle, botón y peligro, con el foco de `focoEnVentana.ts`. Ajustes y el visor siguen aparte: son ventanas, no preguntas.

### 2. Limpiar el mensaje de un error (T-418)
**Dónde se limpia:** `marco/ajustes/Guias.tsx:154`, `marco/demo/CartelDemo.tsx:26`, `enlaces/CuadroBorrar.tsx:43`, `tienda/Publicar.tsx:36`, y para los plugins `src/main/plugins/pagina.ts:32`.
**Dónde no (21 archivos):** `FinDemo`, `DescartarArchivo`, `ElegirArchivos`, `GuardadoAparte`, `IdeasProyecto`, `NotaDeIdea`, `PanelPlugin`, `Paralelo`, `QuedarmeConLaNube`, `Revision`, `SkillsProyecto`, `diseno/Diseno`, `proyecto/ejecutar.ts`, `EliminarProyecto`, `Enjambre`, `MenuTarjeta`, `NuevoProyecto`, `Tienda`, `tienda/instalar.ts`, `pendientes/Pendiente.tsx` (`:469` y `:491`) y `ParaRevisar`.
**¿Tiene motivo?** No. **Cuál queda:** ninguna de las cuatro: se limpia una vez en `src/preload/index.ts`, por donde salen los 243 pedidos. La de los plugins queda, porque su página no pasa por ahí.

### 3. Pegar una imagen (T-423)

| Lugar | Busca en el portapapeles de Windows | Cuántas toma | Cómo lee la imagen |
|---|---|---|---|
| Campo de Ideas (`IdeasProyecto.tsx:663`) | sí | todas | `base64De` de `ui/hoja.ts` |
| Nota de una idea (`NotaDeIdea.tsx:185`) | sí | todas | `base64De` |
| Bandeja (`pendientes/Pendiente.tsx:456`) | no | todas | un bucle propio |
| Chat (`Conversacion.tsx:2075`) | no | solo la primera | aparte |

**¿Tiene motivo?** Dónde se guarda cada imagen, sí. Buscarla y leerla, no. **Cuál queda:** lo de Ideas (Q-189), en una función que usen los cuatro.

### 4. Correr git (T-427)
**Dónde:** en `src/main/infra/`, `git.ts:51`, `copias.ts:46`, `sincronia.ts:35`, `github.ts:21`, `sin-armar.ts:24`, `armados.ts:165`, `numeros.ts:37`, `catalogo-tienda.ts:37` y `privado-de-la-pc.ts:46` y `:60`.
**En qué se diferencian:** el tope de tiempo (lo tienen `copias`, `sincronia`, `github` y `catalogo-tienda`; los otros cinco no), qué hacen si falla (error, nada o el código) y dónde corren (`github` y `numeros` no usan el hilo aparte, y `privado-de-la-pc` frena todo hasta que git contesta).
**¿Tiene motivo?** Escribir, pedir la cuenta de GitHub o clonar necesitan opciones propias; no tener tope, no. **Cuál queda:** uno, a partir del de `copias.ts`, que devuelve el código y tiene tope.

### 5. Funciones chicas (T-425)

| Qué hace | Dónde | Cuál queda |
|---|---|---|
| «1 archivo / 3 archivos» (`plural`) | 7: `Conversacion.tsx:635`, `ElegirArchivos.tsx:11`, `Git.tsx:46`, `GuardadoAparte.tsx:9`, `QuedarmeConLaNube.tsx:8`, `src/compartido/sincronia.ts:8`, `movil/src/pantallas/Conversacion.tsx:73` | una en `src/compartido/texto.ts` |
| Quitar acentos | 18, casi todos en `src/main/core` y `src/compartido` (`plano` de `enlaces.ts:301` es el más completo). Unos además recortan o sacan símbolos: eso se conserva | `plano` |
| Mayúscula inicial | unos 20, siete de ellos funciones con nombre (`Biblioteca.tsx:285`, `biblioteca/Publicar.tsx:122`, `Versiones.tsx:23`, `Conversacion.tsx:131`, `src/compartido/biblioteca.ts:328`, `src/compartido/novedades.ts:80`, `movil/src/pantallas/AvanceSolo.tsx:12`) | una en `texto.ts` |
| Cuenta atrás de un código | 3: `marco/ajustes/BajarLaApp.tsx:12`, `Celular.tsx:15` y `cuentaRegresiva` en `marco/Avisos.tsx:471` | una en `ui/tiempo.ts` |
| Leer un archivo si existe (`textoSiExiste`) y saber si existe (`existe`) | 5 y 5, en `src/main` | una de cada una en `src/main/infra` |

### 6. Fechas y tamaños (T-428)
**Los meses, en 9 archivos:** en `src/compartido/`, `biblioteca.ts:258` y `:400`, `captura-juego.ts:36`, `enlaces.ts:453`, `fechas.ts:23` y `tienda.ts:90`; en la ventana, `proyecto/Revision.tsx:25` y `ui/tiempo.ts:6`; en `movil/src/pantallas/`, `Diseno.tsx:10` e `Ideas.tsx:29`.
**«Hoy, ayer, 5 nov», aparte en:** `diaCorto` (dos con el mismo nombre: `src/compartido/fechas.ts:34` y `captura-juego.ts:39`), `cuandoCambio` (`src/compartido/biblioteca.ts:241`), `fechaCorta` (`src/compartido/enlaces.ts:470` y `Conversacion.tsx:122`), `fechaComentario` (`Revision.tsx:28`), `cuandoFue` (`ui/tiempo.ts:25`), `nombreDelDia` (`src/compartido/notas.ts:205`) y, en el celular, `dia` (`movil/src/pantallas/Ideas.tsx:32`) y `horaDe` (`movil/src/celular.ts:16`).
**En qué se diferencian:** «sep» (el celular y una de Diseño) o «sept»; «hoy 14:32», «hoy, 9:02» u «hoy a las 09:50». **¿Tiene motivo?** Que unas lleven la hora y otras no, sí. La forma, no.
**El día en `AAAA-MM-DD`, a mano en 14 lugares,** con `diaDe` ya hecho en `src/compartido/notas.ts:199` (la lista, en `docs/evidencia/E-163.md` › Detalle). Uno da otro día: `src/main/infra/diseno/papelera.ts:161` usa la hora universal, así que una maqueta tirada a la noche diría la fecha del día siguiente (leído en el código, sin reproducirlo).
**Una duración corta («1 h 5 min»), en 3:** `src/compartido/agentes.ts:90`, `src/compartido/encargos-vista.ts:126` y `src/main/core/programas.ts:275`.
**El tamaño de un archivo («3 MB»), en 7:** `tamanoLegible` (`src/compartido/tamanos.ts:6`, que ya usan cuatro archivos), `src/main/core/papelera.ts:328`, `Archivos.tsx:175`, `ui/Visor.tsx:52`, `marco/ajustes/BajarLaApp.tsx:19` (cuenta de a 1.000 y no de a 1.024), `src/compartido/tienda.ts:120` y `movil/src/apps.ts:23`.
**Cuál queda:** `src/compartido/fechas.ts`, que ya usan la PC y el celular; el tamaño, `tamanoLegible`.

### 7. Repetido, pero no conviene tocarlo ahora
- **Los dos menús** (`ui/Menu.tsx`, `ui/MenuContextual.tsx`): uno sale de un botón y el otro del clic derecho. Comparten el recorrido con las flechas (15 renglones); juntarlos no te cambia nada.
- **Los buscadores** (`Biblioteca.tsx:219`, `Enlaces.tsx:480`, `BuscarArchivo` en `Archivos.tsx:291`): el de Enlaces además anota un enlace y el de Archivos abre una lista. La diferencia tiene motivo.
- **Lo que se ve mientras carga:** la silueta es la misma pieza y cada sección dibuja la suya, con motivo. «Cargando…» tras medio segundo está hecho dos veces en `PanelPlugin.tsx` (363 y 479) y una en `Tienda.tsx:148`.
- **Seguir una corrida de un script** (`Scripts.tsx:21`, `PanelPlugin.tsx:33`) e **iniciar sesión en Codex** (`marco/ajustes/Capacidades.tsx`, `marco/ajustes/Ia.tsx`): dos veces cada uno. Se juntan cuando alguno se toque.
- **El logo o su inicial:** `Tarjeta.tsx:339`, `Marco.tsx:593`, tres en `Tienda.tsx`, `skills/Framework.tsx:33` y dos en el celular. Son un renglón cada uno, con tamaños distintos.
- **El celular** usa los estilos, los íconos y varios textos de la PC, como tiene que ser. La cabecera con Volver está escrita en cada pantalla (`Diseno`, `Proyecto`, `Conversacion`, `Anteriores`, `AvanceSolo`, `Frentes`).
- **El molde de `src/main/app/ideas.ts`** (leer, cambiar, guardar) está cinco veces, con mensajes propios.
- **Los visores de imágenes** ya son uno solo (T-402).

## Lo que sobra (T-424)
Cada nombre se buscó en la app, el celular, la extensión, las herramientas, los recursos y las pruebas, también armado por partes.
- **Dos canales que nadie llama:** `enviarComentario` y `trabajoProyecto`. Están en `src/compartido/puente.ts`, `src/main/ipc/puente.ts` y `src/preload/index.ts`.
- **Cuatro clases de estilo:** `.proxima` (`estilos/marco.css:319` y `:329`), `.ico-proy.sin-icono` (`estilos/pendientes.css:35`), `.enjambre-texto` (`estilos/proyectos.css:278`) y `.bloque.con-linea` (`estilos/piezas.css:70` y `docs/diseno/piezas.css:91`; no confundir con `con-lineas`, que se usa mucho).
- **Doce declaraciones:** `PASOS_CON_IA` (`src/compartido/demo.ts:103`), `MensajeAVisor` y `MensajeDeVisor` (`src/compartido/visor.ts:123` y `:141`), `conFrente` (`src/main/core/avance.ts:65`), `codigoALaVista` (`core/celular.ts:32`), `esHuellaDeCertificado` (`core/certificado.ts:111`), `TOPE_CAPTURAS` (`core/comprobado.ts:23`), `TIPOS_NUMERO` (`core/paralelo.ts:11`), `armarFichaParaPublicar` (`core/tienda.ts:444`), `ArmadoEnCurso` (`src/main/infra/armados.ts:47`), `tipoDeRuta` (`infra/documentos.ts:120`) y `pedirYo` (`movil/src/cliente.ts:357`).
- **Trece que solo usan sus pruebas**, para mirar una por una: `HITOS_QUE_CAMBIAN`, `enParaleloDe`, `trabajandoEn`, `tieneLaPc`, `fraseLimpia`, `resumenDelRepaso`, `comentarioSinOtrosProyectos`, `armarFichaAndroid`, `esperaDeDepende`, `buscarEntradas`, `copiasDeGit`, `contarSinResponder` y `rutaDeDocumentoValida`.
- **Dependencias:** ninguna sobra. `@openai/codex`, `@capacitor/android` y `@vitest/coverage-v8` parecen sueltas, pero se usan por su nombre o por comando.

## Lo lento
**Cómo se midió:** la app armada (`pnpm build`), escondida, con el motor falso y 40 proyectos de muestra. Uno lleva los documentos de este repo y otro, 80 preguntas. `docs/evidencia/E-163/medir.ts <parte>` repite cada una; los números quedan en `docs/evidencia/E-163/datos/`. Los tiempos cambian con lo cargada que esté la PC: entre corridas, hasta un 50 %, y las consultas a git, más (de 4,8 a 17,5 s). Lo que vale es la forma en que crecen y las cuentas de lecturas y dibujos: en `bandeja` y `conversacion` salen iguales; en `disco` varían un poco, porque dependen de cuántos avisos junta Iridium.

| Qué (parte) | Resultado | ¿Está bien? |
|---|---|---|
| Abrir (`arranque`) | la ventana, 1,2 s; los proyectos, 1,3 s | sí |
| Abrir por primera vez, sin lista guardada (`arranque`) | 14 s hasta ver los proyectos; leerlos tardó 12 | pasa una sola vez; ver «Lo dudoso» |
| Entrar a la Bandeja con 80 preguntas (`bandeja`) | 0,24 a 0,57 s | sí |
| Escribir una respuesta ahí (`bandeja`) | 6 a 8 ms por letra | sí |
| Cambiar de sección (`secciones`) | 26 a 123 ms la primera vez, hasta 102 después | sí |
| Un mensaje en una conversación de 20, 200 y 500 turnos (`conversacion`) | 143, 391 y 881 ms de trabajo de la ventana; en otra corrida, 113, 333 y 726 | **no: crece con el largo** (T-417) |
| Escribir en esa conversación (`conversacion`) | 5, 6 y 18 ms por letra | sí |
| Con la app quieta 15 s, tras abrir todas las secciones (`disco`) | 6 consultas a git, siempre; de 4,8 a 17,5 s de trabajo en total | **no** (T-419) |
| Otro proyecto cambia 5 veces, con la Bandeja de 80 abierta (`bandeja`) | relee 5 veces, 1,6 MB, 8.630 piezas dibujadas de nuevo | **no** (T-420) |
| Lo mismo, con Frentes también abierto (`disco`) | relee 10 a 12 veces, dos por cambio | **no** (T-420) |
| Este proyecto cambia un documento 5 veces, con todas las secciones abiertas (`disco`) | 38 a 44 lecturas, 2,4 a 2,6 MB, 5.600 a 7.800 piezas dibujadas de nuevo | se releen también las secciones tapadas; ver «Lo dudoso» |
| Memoria de la ventana, 450 veces cambiando de proyecto y sección (`memoria`) | 14 MB a las 75 vueltas y 16 a las 450; los elementos, fijos en unos 2.200 | sí |
| Memoria del proceso principal, 125 vueltas seguidas (`principal`) | sube a 183 MB mientras tiene lecturas en cola y vuelve sola a 37 a los 20 s de quedar quieta | sí |

**De dónde sale cada uno:**
- **Conversación:** `enTurnos` (`Conversacion.tsx:155`) arma todos los turnos de nuevo cada vez que llega algo, y `Turnos` (`:1131`) dibuja cada uno sin fijarse si cambió. En una charla de 60 turnos, un solo mensaje dibujó 246 veces la respuesta de la IA: unas ocho vueltas a la charla entera.
- **Git:** `useMarcasGit` (`Archivos.tsx:390`) pide siempre, esté o no a la vista. Las secciones ya abiertas quedan armadas por detrás (`VistaProyecto.tsx:33`), así que sigue cada 4 s. La barra pide por su lado cada 10 s.
- **Bandeja:** `useLeerPendientes` (`Pendientes.tsx:53`) relee cuando cambia la lista de proyectos, que es una sola para todos. La usan la Bandeja (`Resumen.tsx:9`) y Frentes (`Mapa.tsx:115`), cada una por su cuenta.

## Por qué pasa y qué lo evita
- **Los estilos no se repiten porque una prueba no los deja** (`tests/estilos.test.ts`): un botón o un color rehecho falla. Pero mira solo estilos. Un cuadro nuevo con el velo y los botones correctos pasa, aunque rehaga por su cuenta Tab, Esc y el foco. Por eso los 23 se ven iguales y se comportan distinto.
- **No hay dónde mirar qué existe.** Las piezas visuales tienen su catálogo; las de comportamiento no. `focoEnVentana.ts` existe y lo usan 6 lugares de 25.
- **Los arreglos quedan donde se vio la falla.** El mensaje de error se limpió cuatro veces en cuatro archivos, y el portapapeles de Windows se arregló en Ideas y no en los otros dos.

**Lo que se propone (T-426), sin sumar lectura al empezar:**
1. Una tabla corta, `docs/piezas-de-codigo.md`, con «para esto, usa esto». En `AGENTS.md` va una sola línea que la nombra al construir.
2. Una prueba que avisa si aparece un velo fuera de las piezas, un error limpiado aparte, otro `plural` u otra forma de quitar acentos, y si la tabla nombra un archivo que ya no está. El aviso dice qué usar en su lugar.

## Lo dudoso (no se anotó como trabajo)
- **Las lecturas de Frentes se apilan.** Las de git y las de la Bandeja, si se piden de nuevo mientras corren, se comparten; las de Frentes no. Solo se notó con una prueba más rápida que una persona. Es un renglón: conviene sumarlo cuando se toque ese archivo.
- **La primera lectura de los proyectos, 12 s.** Pasa solo sin lista guardada, y con 40 proyectos recién creados a la vez. No se sabe cuánto tarda en una PC nueva de verdad.
- **Las secciones tapadas que se releen cuando cambia un documento.** Es lo que hace que estén al día al volver. Apagarlas ahorraría trabajo, pero al volver habría una espera. Conviene volver a medir después de T-419 y T-420.
- **Juntar los dos menús, los buscadores y lo demás de «Lo repetido, 7»:** no hay nada que ganes hoy.

## Lo que pareció una falla y no era
- **La ventana parecía juntar elementos sin parar**, de 1.300 a 622.000. Era el medidor, que retenía cada pantalla que miraba (`waitForSelector` de Playwright devuelve el elemento y no lo suelta). Corregido, quedan fijos.
- **El proceso principal parecía crecer sin parar**, de 33 a 418 MB en 450 vueltas. Comparando qué guardaba en dos momentos, eran los `estado.md` de los frentes, de decenas de lecturas de Frentes todavía en cola: la prueba entraba a un proyecto varias veces por segundo. Al parar, se libera.
