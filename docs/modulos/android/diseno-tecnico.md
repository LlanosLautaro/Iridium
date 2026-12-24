# Diseño técnico del módulo: Android

**Fecha:** 2026-12-03 (la red, cambiada el 2026-12-06) · **Decisiones:** D-237 (una app Android propia), D-238 (qué entra primero), D-255 (este diseño), D-260 (la app con Capacitor), D-297 (la primera versión, por la Wi-Fi de la casa), D-308 (cifrado con un certificado propio)
> Respeta la arquitectura, el stack y las convenciones de `05-arquitectura.md`. Base: `ux.md` y sus maquetas (Q-371), `investigacion.md` › Resumen, `definicion.md` › Cómo funciona.

## En una línea
La Iridium de la PC abre un **servidor del celular** que escucha solo en la PC y que Tailscale publica, con HTTPS, solo dentro de tu red privada; la app del celular, hecha con **Capacitor** (React adentro de una app Android, Q-382), le habla con una clave que recibió al emparejar. Lo que hace la app pasa por los mismos casos de uso que la pantalla de la PC: no hay lógica nueva de proyectos, respuestas ni ideas.

## La primera versión, por la Wi-Fi de la casa (D-297)
El usuario pidió que la primera versión ande solo en la red de la casa, como LocalSend, y que Tailscale llegue después. Mientras tanto, donde este diseño dice Tailscale vale esto:
- **El servidor** escucha en todas las direcciones de la PC, puerto 47322, y atiende solo pedidos de direcciones privadas (10/8, 172.16/12, 192.168/16, la misma PC y las de enlace local): una pública no llega ni a probar la clave. No hay cabecera de cuenta: lo que deja entrar es la clave.
- **La red** (`src/main/infra/red-local.ts`, en lugar de `infra/tailscale.ts`): las direcciones de la PC en la Wi-Fi o el cable, sin las virtuales (WSL, máquinas virtuales, VPN), la de la Wi-Fi primero. Sin ninguna, Ajustes › Celular dice «Esta PC no está en una red».
- **El QR** lleva `iridium://emparejar?pc=<ip:puerto>,<ip:puerto>&codigo=<código>&nombre=<la PC>&cert=<huella>`; la app prueba las direcciones en orden. **Escribiendo el código**, la app busca sola la PC que lo muestra; la dirección que la PC muestra debajo (sin el puerto si es el de costumbre) se escribe solo si no la encuentra (T-209, D-307).
- **Por HTTPS** dentro de tu Wi-Fi, con el certificado propio de la PC fijado por su huella (› Cifrado, D-308). La app apunta a Android 16, donde la protección de la red local todavía es opcional, y declara el permiso nuevo para Android 17. Tailscale fuera de casa es un paso aparte de la ruta; encontrar la PC sola, abajo (D-307).
- **Windows** pregunta la primera vez si Iridium puede usar la red: hay que elegir Permitir (en redes privadas).
- **Armar el APK** no pide nada instalado: Java 21, el SDK de Android, Gradle y la firma viven en `movil/.herramientas/`, fuera del repo (`movil/armar-apk.mjs`). La firma se respalda a mano (sin ella, el celular no acepta una versión nueva encima).

## Piezas
```mermaid
flowchart LR
  subgraph Celular["Celular (Android)"]
    App[App de Iridium<br/>Capacitor + React<br/>movil/]
    Ntfy[App ntfy<br/>distribuidor UnifiedPush]
  end
  subgraph Red["Tu red privada (Tailscale)"]
    Serve[tailscale serve<br/>https://pc.tu-red.ts.net]
  end
  subgraph PC["Iridium en la PC (proceso principal)"]
    Servidor[Servidor del celular<br/>127.0.0.1:47322<br/>main/puente/]
    Casos[Casos de uso de siempre<br/>main/app/]
    Avisos[Avisos<br/>ntfy serve en 127.0.0.1]
  end
  App -- HTTPS + clave --> Serve
  Ntfy -- suscripción --> Serve
  Serve --> Servidor
  Serve --> Avisos
  Servidor --> Casos
  Casos -- una pregunta que frena,<br/>un paso terminado --> Avisos
```

| Pieza | Dónde vive | Responsabilidad | Lo prueba |
|---|---|---|---|
| **Servidor del celular** | `src/main/puente/servidor.ts` | HTTP en `127.0.0.1:47322`: valida la clave, el origen por Tailscale, el tamaño y la forma (Zod) de cada pedido, y lo pasa a los casos de uso. Eventos en vivo por SSE | Vitest con pedidos reales a un puerto libre |
| **Emparejar** | `src/main/puente/celular.ts` (+ reglas en `src/main/core/celular.ts`, `celular.json` en `infra/celular.ts`) | El código de seis caracteres, su vencimiento y sus intentos; la clave de cada celular (se guarda solo su huella), Quitar | Vitest, con reloj falso |
| **Tailscale** | `src/main/infra/tailscale.ts` | Ver si Tailscale está y conectado (`tailscale status --json`), el nombre de la PC en la red (para el QR) y publicar o dejar de publicar el servidor (`tailscale serve --bg`) | Vitest con el ejecutable simulado; prueba real a mano |
| **Avisos** | `src/main/puente/avisos.ts` | Arranca `ntfy serve` solo en la PC (Iridium lo trae, como trae a Claude Code) y le publica los avisos; ntfy los entrega a la app por UnifiedPush | Vitest con ntfy simulado; prueba real en la iteración de avisos |
| **Lo que ve el celular** | `src/main/app/celular.ts` | Arma las respuestas en el formato del celular: la grilla, un proyecto, la Bandeja, las ideas. Llama a lo que ya existe (`listarProyectos`, `Pendientes`, `responder`, `anotarIdea`) | Vitest con carpetas temporales |
| **Esquemas** | `src/compartido/celular.ts` | La forma de cada pedido y respuesta, la misma en la PC y en la app (Zod) | Vitest |
| **Ajustes › Celular** | `src/renderer/secciones/ajustes/Celular.tsx` | Emparejar (QR y código con su cuenta atrás), el celular emparejado, Quitar, y qué falta en la PC (Tailscale) | Playwright |
| **La app** | `movil/` (paquete aparte, como `extension/`) | Las tres pestañas, emparejar, lo último visto y lo que queda En espera | Vitest (la cola, la caché) y Playwright contra el servidor con datos de muestra |

## Con qué se escribe la app (Q-382: Capacitor, D-260)
| Opción | Qué significa para vos |
|---|---|
| **A) Capacitor** (recomendada) | Las pantallas son React con los mismos tokens y piezas de Iridium: se ven como las maquetas aprobadas y un cambio en el diseño de la PC llega solo al celular. La cámara, el QR, la clave guardada y los avisos van por complementos de Capacitor. Se siente un poco menos «de Android» en los gestos y las transiciones |
| **B) Nativa (Kotlin con Compose)** | Lo más rápido y propio de Android, pero cada pantalla se dibuja de nuevo en otro lenguaje, y cada cambio de diseño se hace dos veces |
| **C) React Native** | Interfaz nativa con el mismo lenguaje, pero las piezas de Iridium no sirven tal cual: también se rehacen |

Lo que sigue está escrito para **A**; con B o C cambia solo la sección La app del celular.

## Contrato con el núcleo
### Qué usa del núcleo
| Función / dato / servicio | Para qué |
|---|---|
| `app/proyectos.ts` (la grilla, D-020) | Proyectos: cada fila con su hito o frente, la cuenta de preguntas y si avanza solo |
| `app/documentos.ts` y `app/lo-que-espera.ts` | Un proyecto: Ahora, Te esperan |
| Lo que avanza solo ahora (`Conversaciones.avanzando`) y lo que anotó el arranque (`Arranque.estado().semana`, el del aviso al volver) | La marca de cada fila y Avanzó solo en un proyecto: lo de ahora y los pasos de hoy con su hora |
| `app/pendientes.ts` › `Pendientes` y `responder` (D-230) | La Bandeja y contestar: escribe `respuestas/Q-n.md` como la pantalla de la PC, también Aprobar provisionalmente |
| `app/ideas.ts` › `anotarIdea` (con imágenes) | Anotar una idea con foto, en un proyecto o suelta |
| Vigilancia (`infra/vigilancia.ts`) | Avisar en vivo a la app abierta que algo cambió, y a los avisos que apareció una pregunta que frena |
| `app/conversacion.ts` › `Conversaciones` (`abrir`, `seguir`, `detener`) y las fotos pegadas (`infra/fotos.ts`) | La conversación de un proyecto (T-267, D-349): la misma de la ventana |
| Datos de Iridium | `celular.json`: el celular emparejado y el último visto |
| Escritura atómica (`infra/escritura.ts`) | `celular.json` sin archivos a medias |

### Qué expone
Todo bajo `https://<pc>.<tu-red>.ts.net/api/`, con `Authorization: Bearer <clave>` salvo emparejar. Los proyectos van por un identificador propio (la huella de su ruta), nunca por la ruta de la PC.

| Pedido | Quién lo usa |
|---|---|
| `POST /emparejar` (código y nombre del celular) → la clave | La app, una vez |
| `GET /proyectos` · `GET /proyectos/:id` | Proyectos y un proyecto |
| `POST /proyectos/:id/avance` (prender, apagar o frenar; T-320, D-392) | El avance solo de un proyecto; contesta el proyecto como quedó |
| `GET /frentes/:id` (T-320, D-396) | Los frentes de un proyecto con su camino |
| `GET /bandeja` · `GET /preguntas/:id/:codigo` | La Bandeja y una pregunta |
| `POST /preguntas/:id/:codigo/respuesta` | Enviar una respuesta (decisión, prueba o provisional), con hasta 5 fotos (T-320) |
| `GET /ideas/:id` · `POST /ideas` (texto, dónde y fotos) | Ideas |
| `GET /ideas/:id/:codigo` · `POST /ideas/:id/:codigo` (el estado con el que tenía, el porqué de un rechazo o un comentario; T-320) | Una idea abierta |
| `GET /eventos` (SSE) | La app abierta: «cambió tal proyecto» o «la Bandeja», para volver a pedir solo eso |
| `GET /conversaciones/:id` · `POST /conversaciones/:id` (enviar con texto y fotos o vacío para Continuar, detener, sacar de la cola, mandar la cola) | La conversación de un proyecto (T-267, D-349). También `ajustar` (el modelo y el esfuerzo) y `elegir` (seguir una anterior) (T-320, D-391) |
| `GET /conversaciones/:id/frentes/:clave` · `POST /conversaciones/:id/frentes/:clave` | Lo mismo, para la de un frente en paralelo (T-320, D-391) |
| `GET /conversaciones/:id/imagenes/:tam/:ruta` (y con `/frentes/:clave`) | Una imagen o una maqueta que nombra la IA (T-322, D-402): `mini` para debajo del renglón, `entera` para acercarla. Solo de la carpeta de esa conversación |
| `POST /errores` (dónde, versión, motivo y detalle; T-226) | Lo que falló en la app, al registro del día de la PC: hasta 16 KB cada uno y 30 por hora |
| `GET /yo` | Saber si la PC responde y si la clave sigue valiendo (si no, vuelve a Emparejar) |
| Puente de la ventana: `celular()`, `emparejarCelular()`, `cancelarEmparejar()`, `quitarCelular()` y el evento `celular` | Ajustes › Celular |

Cada pedido que escribe lleva un identificador propio (lo genera la app): si llega dos veces (la app reintentó sin saber que había llegado), la PC lo hace una vez. Una respuesta a una pregunta que ya se contestó en la PC devuelve «ya respondida», y la app lo dice.

### Para plugins
No usa plugins.

## Datos
- **En la PC, `celular.json`** en los datos de Iridium: `{ nombre, modelo, huella de la clave, emparejado, visto }` del celular, y los últimos 500 identificadores de pedidos hechos. Uno solo: un celular, una PC (definición › Fuera de alcance); para emparejar otro, primero Quitar.
- **El código de emparejar** vive solo en memoria: seis caracteres de un alfabeto sin los que se confunden (sin O, 0, I, 1), cinco minutos, un uso, y cinco intentos fallidos lo borran.
- **En el celular:** la dirección de la PC y la clave en el almacén cifrado de Android (Keystore); lo último visto de cada pantalla con su hora; la cola de En espera, con sus fotos. Nada de esto sale del celular salvo hacia tu PC.
- **No cambia** el formato de ningún archivo de los proyectos: el framework y el control quedan iguales.

## Procesos centrales
### Prender el celular en la PC
1. En Ajustes › Celular, Iridium mira Tailscale. Si no está o no está conectado, lo dice con qué hacer (instalarlo e iniciar sesión, un paso tuyo) y no ofrece Emparejar.
2. Con Tailscale, **Emparejar un celular** prende el servidor (si no lo estaba) y lo publica: `tailscale serve --bg --https=443 http://127.0.0.1:47322`. La publicación queda hasta que se quite el celular; al abrir Iridium se comprueba y se rehace si falta.

### Emparejar
1. La PC arma el código y el QR. El QR lleva `iridium://emparejar?pc=<nombre en la red>&codigo=<código>`; las letras que se ven son el mismo código.
2. **Escaneando**, la app ya sabe a qué PC hablar. **Escribiendo el código**, la app necesita además el nombre de la PC en tu red: lo prueba solo con el que recuerda (si ya estuvo emparejada) y, si no, pide el nombre que la PC muestra debajo del código. *Ajuste a la maqueta aprobada:* las seis casillas solas no alcanzan la primera vez; va en Q-382.
3. La app manda `POST /emparejar`; la PC compara, borra el código, crea una clave al azar de 256 bits, guarda su huella y la devuelve. La app la guarda cifrada y abre Proyectos. La PC pasa a «Tu celular» (`movil-emparejado-pc`).
4. **Quitar el celular** borra la huella: el próximo pedido (y la conexión de eventos abierta, que se corta en el acto) recibe «no emparejado», y la app vuelve a Emparejar. Para eso el servidor sigue abierto hasta cerrar Iridium; un código vencido o gastado tampoco lo cierra, así la app puede decir por qué no entró. Las respuestas: 401 `no-emparejado`, 410 `vencido`, 400 `equivocado` o `sin-codigo`, 409 `ya-hay-celular` (D-292).

### Mirar y contestar
1. La app abre en Proyectos con lo último visto y pide `GET /proyectos`; con la PC en menos de 5 s (criterio de la definición). Abierta, escucha `GET /eventos` y vuelve a pedir solo lo que cambió.
2. Enviar una respuesta llama a `responder` como la pantalla de la PC: la Bandeja de la PC la muestra respondida y la IA la procesa igual.
3. Anotar una idea manda el texto y las fotos (achicadas en el celular a 2000 px y JPEG; hasta 5 por idea y 5 MB cada una) a `anotarIdea`.

### Una pregunta con maquetas y fotos (T-320)
1. Lo citado (`citadoCelular`) lleva el `archivo` de cada maqueta que existe; la app la pide dibujada como en Diseño. `puedeFotos` dice que la PC recibe fotos e `imagenes`, cuántas tiene ya la respuesta: una PC de antes no manda ninguno y la app no lo ofrece.
2. `POST …/respuesta` suma `fotos` y `sinLasDeAntes`. Las fotos se guardan con `Pendientes.pegarImagen` solo si la `huella` coincide; las que ya tenía se conservan salvo `sinLasDeAntes`. Un reintento con lo mismo vale como guardado si la PC ya tiene al menos esas fotos.

### Sin la PC
1. Un pedido que no llega en 5 s marca «Tu PC no responde» con la hora de lo que se ve.
2. Lo que se envía queda **En espera** en la cola del celular, con su identificador. Al volver la PC (al abrir la app, al reintentar o cuando el sistema la despierta), la cola sale en orden; lo que ya se hizo en la PC no se repite.

### Los avisos (AN-I3, T-14, D-360)
Sin ntfy ni nada de afuera (D-360 reemplaza lo que proponía D-255): la app de Iridium del celular escucha a la PC con la app cerrada y muestra ella misma los avisos.
1. **La PC** (`GET /api/avisos?app=<versionCode>`, solo el celular emparejado) da lo que hoy merece un aviso, armado con lo mismo que usa la pantalla (`app/celular.ts` › `avisosCelular`): cada pregunta que frena y nadie contestó (lee solo los proyectos sin archivar con alguna que frena), cada paso del avance solo que terminó o se cortó en el último día (los renglones del arranque; los que se quedaron sin uso, no) y cada APK listo (el de un proyecto, y la app del celular si la versión de la PC es más nueva que la que dice tener). Cada uno con un `id` que no cambia mientras sea el mismo (`pregunta:<proyecto>:Q-n`, `paso:<proyecto>:<cuándo>`, `apk:<proyecto>:<código>`, `app:<código>`), su título, su texto y qué abre. Una PC de antes contesta 404 y el servicio no avisa nada.
2. **El servicio de Android** (`AvisosService.java`, en primer plano, tipo `specialUse`) abre la misma escucha de eventos que la app abierta (`EscuchaPc.java`: cifrado y fijado a la huella de la PC, cada dirección conocida; sin la PC espera 15 s, 30 s, 1, 2 y hasta 5 min, y prueba enseguida cuando vuelve la red). Con cada cambio (juntados 3 s) y cada 5 min, pide los avisos; `Avisador.java` decide cuáles son nuevos: la primera lista después de activarlos se anota sin avisar, y un aviso que la PC deja de dar se recuerda 3 días. Más de cinco nuevos de una vez van cuatro y uno que dice cuántos más.
3. **Los avisos de Android**, en cuatro canales que el usuario puede apagar por separado: «Te espera» (importancia alta), «Avanzó solo», «Apps listas» y «Escuchando a tu PC» (el aviso fijo, mínima, que dice si la PC responde). Tocar uno abre la app (`MainActivity`) y `AvisosPlugin` le pasa a la página qué abrir (evento `abrir`, guardado si la página todavía no escucha).
4. **La app** (`movil/src/avisos.ts`): Activar pide el permiso de avisos (Android 13 en adelante) y que Android no la frene por batería (`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`: si no, con la pantalla apagada Doze corta la red); le pasa al servicio las direcciones, la clave, la huella y el nombre de la PC, y se los vuelve a pasar cada vez que el vínculo cambia (la PC en otra dirección). Apagar, o que la PC quite el celular, para el servicio; si la PC dice que la clave no vale, el servicio se apaga solo.
5. **Vuelve solo** al prender el celular y después de actualizar la app (`ArranqueAvisos.java`), si estaban activados.
6. **Lo que no cubre:** fuera de la Wi-Fi de casa no llegan hasta Tailscale (T-207); si la PC cambia de dirección con la app cerrada, el servicio no la busca (la busca la app al abrirse y se la pasa). El gasto de batería se mide con el uso.

### Armar el APK
- `pnpm movil:apk` arma la app con Vite, la copia a Android (`cap sync`) y arma el APK firmado con Gradle. Pide **Java 21 y el SDK de Android** de línea de comandos en la PC (hoy no están: un paso tuyo, o de la IA con tu permiso, antes de la primera iteración).
- **La firma** se guarda en los datos de Iridium y se respalda fuera del repo: sin ella, el celular no acepta una versión nueva encima de la vieja.
- La primera vez se instala a mano (`investigacion.md` › 1); registrar la app es T-9. Cada APK armado se publica para el celular (› La app se pone al día).

### La app se pone al día (AN-I4, D-302)
- **En la PC:** `movil/armar-apk.mjs`, después de armar, deja en `celular-app/` de los datos de Iridium `Iridium-<versión>.apk` y después `version.json` (versión, número de Android, tamaño, SHA-256 y archivo), cada uno con nombre temporal y renombrado; borra los APK viejos. `infra/app-celular.ts` lo lee y solo lo ofrece si el nombre tiene su forma y el tamaño coincide.
- **El servidor:** `GET /api/app` → `{ app }` (null sin APK) y `GET /api/app/apk` → el archivo de a pedazos, los dos con la clave del celular.
- **En el celular:** al pedir lo nuevo (abrir, volver, cada cambio) pregunta `/api/app`; si su número es mayor que el instalado, Proyectos lo ofrece. Actualizar vuelve a preguntar (por si la PC armó otra), baja con el complemento nativo `Actualizar` (`ActualizarPlugin.java`: baja a la caché con la clave, compara tamaño y huella) y abre el instalador de Android con `ACTION_VIEW` y el `FileProvider`. Sin el permiso de instalar apps, abre esa pantalla de Ajustes y, al volver, sigue sola. Ya al día, borra lo bajado.
- **Seguridad:** solo el celular emparejado baja el APK; lo bajado se instala solo si la huella es la que dio la PC, y Android exige la misma firma que la instalada. Pide `REQUEST_INSTALL_PACKAGES`.

### Los APK de tus proyectos (AN-I5, T-236, D-333)
- **En cada proyecto:** su script de armar deja el último APK y `.iridium/apk/apk.json` (`paquete`, `version`, `codigo`, `archivo`), primero el APK y al final la ficha, cada uno con nombre temporal y renombrado; fuera de git. La receta: biblioteca › `recetas/apk-al-celular.md`. El control revisa la ficha y que el APK esté (`core/control/apk.ts`).
- **En la PC:** `infra/apk-proyectos.ts` lee la ficha (`core/apk-proyecto.ts`) y saca el tamaño y la huella del archivo, guardada mientras no cambie de tamaño ni de fecha; un APK que cambia mientras se lee no se ofrece todavía.
- **El servidor:** `GET /api/apps` → `{ apps }` (los proyectos sin archivar con APK, por nombre, sin `ar.iridium.movil`) y `GET /api/apps/<id>/apk` → el archivo de a pedazos; los dos con la clave del celular. Una PC de antes contesta 404 y la app lo dice.
- **En el celular:** la pestaña Apps. `Actualizar.instalada` lee la versión de cada `paquete`, `descargar` e `instalar` usan un archivo por app (`app-<id>.apk`) y `abrir` la abre. El manifiesto declara `<queries>` de las apps que se abren desde el inicio, en vez de pedir ver todas.
- **Seguridad:** lo mismo que AN-I4: solo el celular emparejado, cifrado, la huella que dio la PC y la misma firma que la instalada (Android lo exige). Nada sale de la casa.

### Bajar la app sin tenerla (T-282, D-372)
- **Dónde:** Ajustes › Celular, antes de emparejar, y la ficha de Iridium en la Tienda sin celular emparejado: **Bajar la app con un QR**.
- **En la PC:** `Celular.ofrecerApp` abre el servidor (aunque no haya celular) y arma una dirección `http://<ip>:<puerto>/app/<código>/Iridium-<versión>.apk`, con un código de 16 letras al azar que sirve diez minutos (`OFERTA_APP_MS`); **Listo**, salir de la pantalla, otro QR o cerrar Iridium la apagan, y sin celular ni código el servidor se vuelve a cerrar. El APK es el de `celular-app/` si esta PC arma la app; si no, el de la Tienda, bajado y comprobado con su huella como al mandar una al celular (queda en las mandadas, que Apps no muestra para `ar.iridium.movil`).
- **El servidor:** `GET /app/<código>/<archivo>.apk` → el APK con `Content-Disposition` (el navegador lo guarda con su nombre). Va antes que la API y también sin cifrar: el navegador del celular no conoce el certificado de la PC. Sigue pidiendo una dirección de la casa y suma al freno con un código que no vale; lo que no se puede, lo dice en texto («Este código ya no sirve…»).
- **Seguridad:** solo entrega ese archivo, de solo lectura, a la red de la casa y mientras el QR está a la vista. Sin cifrar, alguien en tu misma Wi-Fi podría cambiarlo en el camino: es la misma app que se baja pública de GitHub, Android la instala solo con tu permiso y, una vez instalada, las versiones siguientes exigen la misma firma.

### Encontrar la PC sola (T-209, D-307)
- **La pregunta:** la app manda `{ iridium: 'buscar', v: 1, reto }` por UDP al puerto 47322, al grupo `224.0.0.167`, a `255.255.255.255` y a la difusión de su red, dos veces, y escucha respuestas 1,5 s. Lo hace el complemento nativo `BuscarPc` (`BuscarPcPlugin.java`): una página no manda UDP. No pide permisos.
- **La PC** (`puente/busqueda.ts`) escucha en el mismo puerto mientras el servidor del celular está abierto, sumada al grupo en cada dirección de la casa (mira cada 30 s si hay una nueva). Contesta solo a direcciones de la casa, a una pregunta bien formada (Zod, 512 bytes) y a 20 por segundo como mucho: `{ iridium: 'pc', v: 1, puerto, emparejando, nombre, prueba }`. El nombre, solo si muestra un código; `prueba` = HMAC-SHA256 del reto con la huella de la clave del celular emparejado (null sin celular). Sin celular y sin código no contesta.
- **La app** (`movil/src/buscar.ts`, `cliente.ts`): cuando ninguna dirección conocida contesta, busca (una vez cada 15 s como mucho; los pedidos que fallan juntos comparten la búsqueda) y prueba solo las PC cuya prueba coincide con la que calcula con su clave; recién ahí manda la clave. La que anduvo queda adelante en el vínculo (hasta cuatro direcciones) y la escucha de cambios la sigue. Para emparejar, prueba el código con las que muestran uno.
- **Si no aparece:** un router con aislamiento de clientes o que filtre la difusión no deja encontrarla; queda escribir la dirección.

### La conversación de un proyecto (T-267, D-349)
1. La app abre la conversación desde un proyecto y la pide (`GET /api/conversaciones/:id`) cada 2 s mientras se ve y la IA trabaja, cada 6 s quieta y cada 15 s sin la PC. La PC la arma con `Conversaciones.abrir` (`app/celular.ts` › `conversacionCelular`): el estado (trabajando desde tu último mensaje, terminada, con error o sin conversación), las últimas 80 entradas (el texto de la IA con su `html`, el mismo de la ventana pasado por `htmlParaCelular`: los sitios recuperan su dirección y lo que lleva a un documento queda en texto, T-320; los pasos en una línea, el último en vivo; las fotos de un mensaje se cuentan), el contexto en tokens, con qué IA va y la cola del celular. El control y el aviso de lo que llegó no viajan.
2. `POST` con `enviar`: las fotos se guardan como pegadas (`Fotos.guardarPegada`) y el mensaje va por `Conversaciones.seguir`, como desde la ventana; vacío es Continuar. Con la IA trabajando no entra en su turno: queda en la cola del celular en la PC (`puente/celular.ts`, en memoria, por proyecto). Con `nueva` (T-320) empieza otra conversación: con la IA trabajando no sale ni va a la cola, y antes de abrirla la PC saca el modelo elegido para la anterior y se lo avisa a la ventana (`ajustesIaCambio`). La PC dice que sabe hacerlo con `puedeNueva`; una de antes no lo manda y el botón no aparece.
3. Cada cambio de la conversación pasa por `Celular.alCambioConversacion`: al terminar bien un turno, sale lo de la cola, todo junto en un mensaje; si se cortó (Detener o un error), la cola queda frenada hasta `mandar-cola` o lo próximo que se mande. `detener` llama a `Conversaciones.detener`.
4. Una Iridium sin la conversación contesta 404 y la app dice que hay que actualizarla. Sin la PC no se escribe (`ux.md` › La conversación de un proyecto).
5. **El reloj:** `GET /api/conversaciones/:id/anteriores` da la lista de `Conversaciones.lista` (las del proyecto y las de sus copias en paralelo terminadas, la más nueva primero) con la de ahora marcada (`app/celular.ts` › `anterioresCelular`); `GET …/anteriores/:conversacion` (el id, `[A-Za-z0-9:_.-]{1,120}`; otro, 400) la lee con `Conversaciones.leer`, que no toca la del proyecto ni abre sesión, y lleva sus últimas 80 entradas, nada en vivo (`leidaCelular`). `seSigue` dice si se puede seguir (la de una copia terminada, no). Una Iridium sin el reloj contesta 404 y la lista dice que hay que actualizarla; una conversación que ya no está, 404 y «ya no está en la PC». La app guarda lo último visto de cada una para mostrarlo sin la PC.
6. **Los controles (T-320, D-391):** la conversación lleva `ia` (los modelos, el ajuste de esta y el de una nueva), `uso` (el mismo que muestra la ventana) y `frente` si es de una copia; el reloj, `frentes`. Una Iridium de antes no manda ninguno y no aparece nada. `ajustar` escribe el mismo ajuste que la ventana y le avisa; un modelo que la PC no ofrece se rechaza. Uno de la otra IA no se guarda: viaja como `ajuste` en el `enviar` con `nueva`. Las cuentas de qué modelo se muestra están en `compartido/modelos-ia.ts`, para la ventana y el celular.
7. **Seguir una anterior:** `elegir` la vuelve la del proyecto y la ventana cambia con `conversacion:elegida`. Se niega con la IA trabajando o con cola.
8. **Un frente en paralelo:** `:clave` se busca entre las copias abiertas de ese proyecto (si no está, 404); su cola es propia. Los mensajes del celular y los de la ventana pasan por la misma función (`ipc/puente.ts` › `seguirConversacion`), que pone la carpeta al día antes del turno; por eso el celular espera hasta 20 s al enviar.

### Una idea abierta (T-320, D-389)
1. La lista (`GET /ideas/:id`) trae `seAbren` si la PC sabe abrirlas; sin eso, los renglones no se tocan. `GET /ideas/:id/:codigo` la arma `ideaEntera` (`app/celular.ts`) con lo mismo que muestra la PC y las fotos achicadas a 1200 px.
2. `POST` llama a `cambiarEstadoIdea`, `motivoDeRechazo` o `comentarIdea`. Un estado lleva `visto`, el que tenía la idea al decidir: si la PC tiene otro, contesta 409 `cambio` y no escribe; si ya está como se pide, vale como hecho. Un comentario igual al último sin responder no se repite. Contesta la idea como quedó, sin fotos.
3. En la app todo pasa por la cola (`cola.ts`, tipo `decision`). `idea-abierta.ts` muestra la idea con lo que espera y junta las decisiones: la última reemplaza a la anterior, y volver a como estaba no manda nada.

### Compartir desde otra app (T-9, AN-I17)
1. `AndroidManifest.xml` ofrece `MainActivity` para `SEND` (texto o imagen) y `SEND_MULTIPLE` (imágenes). `CompartirPlugin.java` manda el evento `recibido` con el texto, el asunto y una clave por foto (hasta cinco). El pedido con que se abrió la app se atiende una vez: si Android la rehace, o Capacitor lo repite al crearse, no cuenta (`MainActivity.java`).
2. La página pide cada foto (`leer`): se copia a la memoria temporal, se achica como las de la galería y se borra (`soltar`). Solo se leen `content://` de otras apps, de tipo imagen y hasta 60 MB; nunca una ruta ni el proveedor propio.
3. `compartido.ts` arma lo escrito y los avisos. `App.tsx` guarda un borrador por cada Anotar abierto (`borradores`), así pueden estar uno encima de otro. Espera a que haya vínculo y se sepa qué proyectos hay.
4. Si es una idea o un enlace lo dice `leerAnotado` (`src/compartido/anotado.ts`), la misma regla de la PC; `comoIdea` vuelve idea un enlace con fotos. Guardar pasa por la cola de siempre.

### El avance solo (T-320, D-392)
1. `GET /proyectos/:id` suma `avance` (si el interruptor del proyecto está prendido y si lo está el general de la PC) y `antes` (los pasos de los 7 días anteriores enteros, de `Arranque`; `ArchivoArranques` guarda desde el comienzo del séptimo). Sin ellos (una Iridium de antes, un proyecto sin framework) no hay interruptor ni Frenar.
2. `prender` y `apagar` escriben la misma preferencia que Ajustes › Este proyecto, y la ventana cambia con `avanceApagadoCambio`. Al revés, guardar esa preferencia en la PC le avisa al celular por los eventos.
3. `frenar` llama a `Conversaciones.frenarAvance`: detiene las conversaciones del proyecto y de sus copias que lleva el avance solo, nunca una del usuario, y espera hasta 3 s a que paren. Contesta cuántas frenó; si alguna no paró, lo dice.
4. Un paso figura trabajando solo si trabaja la conversación que lo abrió (`trabajaArranque`), no otra de la misma carpeta; si le escribiste después, vale cómo había terminado (`ultimo`). Lo usan también Novedades y los avisos.
5. No pasa por la cola En espera: sin la PC no se manda.

### Los frentes (T-320, D-396)
1. `GET /proyectos/:id` suma `conFrentes` si la PC sabe darlos y el proyecto tiene framework: sin eso no hay botón (una Iridium de antes no lo manda).
2. `GET /frentes/:id` parte del mismo mapa que lee la ventana (`leerMapa`, en `ipc/puente.ts`). El orden, los grupos y el «lo que sigue» salen de `tarjetasDeFrentes` (`compartido/frentes.ts`), que usan la sección Frentes de la PC y el celular.
3. La app los pide al abrir la lista o un camino, al volver de una pregunta, cuando una respuesta sale de la cola y cada 15 s mientras están a la vista. Lo último queda guardado por proyecto (`caminos:<id>`) para verlo sin la PC.

### El chat general (T-320, D-397)
1. `GET /proyectos` suma `general`: la fila de la carpeta Ideas (`iridium.ideas`), marcada `general`, si la PC ofrece la conversación y la carpeta está.
2. Su conversación va por los mismos pedidos (`/conversaciones/:id` y el reloj), con el identificador de esa carpeta (`conConversacion`, en `puente/celular.ts`). Los demás pedidos de un proyecto contestan 404 por él; tampoco tiene frentes.
3. Un `enviar` vacío se rechaza: no hay Continuar. Los avisos de un turno cortado lo saben por `conContinuar` (`app/conversacion.ts`), que vale también para Skills, el tema y las mascotas.

### Cifrado (T-208, D-308)
- **El certificado:** la PC lo crea una vez (`infra/certificado-celular.ts`: ECDSA P-256, 20 años, armado en DER por `core/certificado.ts`, sin dependencias) y lo guarda en `celular-certificado.json` de sus datos. Su huella (SHA-256 del DER) va en el QR.
- **El servidor** (`puente/servidor.ts`): una sola puerta en el puerto 47322 mira el primer byte de cada conexión y la pasa al servidor cifrado (TLS 1.2 o más) o al sin cifrar. Sin cifrar se atiende solo mientras el celular emparejado no habló cifrado nunca (`cifrado` en `celular.json`, para la app de antes de 0.6 que todavía tiene que ponerse al día); después, 426 `cifrado` sin mirar la clave y sin sumar al freno.
- **La app** (`movil/src/cifrado.ts`, `cliente.ts`): todo por `https://`. La huella del vínculo viene del QR o, sin ella (código escrito o vínculo de antes de 0.6), de la que presenta la PC la primera vez (`CifradoPlugin.huellaDe`); queda guardada solo si la PC acepta la clave. Antes de cada pedido le dice al lado nativo en qué huella confiar (`Cifrado.confiar`).
- **Android:** `ClienteWeb.java` (el `WebViewClient` de Capacitor) acepta el aviso de certificado desconocido solo si la huella es la confiable; si no, corta y la PC «no responde». `ActualizarPlugin` baja el APK con `Certificados.fabricaFijada`. `Certificados.java` no usa nada de Android: la prueba lo compila y lo usa contra el servidor real.
- **Límites:** emparejar escribiendo el código confía en la primera vez (con el QR, no). Si el certificado se pierde, hay que emparejar de nuevo.

## La app del celular
```
movil/
├── capacitor.config.ts        # id fijo de la app, para la firma y el registro de Android
├── android/                   # lo arma Capacitor; va al repo sin lo que se regenera
└── src/
    ├── pantallas/             # Emparejar, Proyectos, Proyecto, Bandeja, Pregunta, Ideas, IdeaAbierta, Anotar
    ├── cliente.ts             # los pedidos al servidor, con los esquemas de src/compartido/celular.ts
    ├── cola.ts                # En espera
    ├── cache.ts               # lo último visto
    └── celular.css            # las medidas del dedo: los mismos tokens con otros valores
```
- **Reusa** `docs/diseno/tokens.css` y `src/renderer/estilos/piezas.css` tal cual; `celular.css` solo cambia valores (lo que se toca mide 44 px como mínimo, la letra sube un punto). El control de estilos se extiende a `movil/` (un color escrito o una pieza rehecha, marcados igual).
- **Complementos:** leer el QR (la cámara y la galería van por el selector de Android que la app ya trae, D-301), el almacén cifrado y, para los avisos, UnifiedPush. Versiones fijas, como el resto.
- **Comparte con la PC** solo los esquemas (`src/compartido/celular.ts`) y los estilos; nada de `main/`.

## Seguridad (nivel P2)
| Requisito | Cómo se cumple |
|---|---|
| Solo tu celular emparejado le habla a la PC | El servidor escucha solo en `127.0.0.1`; Tailscale lo publica solo dentro de tu red (`serve`, nunca `funnel`). Cada pedido lleva la clave del celular; la PC guarda solo su huella. Quitar corta el acceso al instante |
| Que no se adivine el código | Seis caracteres de 32 posibles, cinco minutos, un uso, cinco intentos; los pedidos fallidos se frenan de a poco |
| Que venga por Tailscale | Además de la clave, el pedido tiene que traer las cabeceras que agrega `tailscale serve` con tu misma cuenta de Tailscale; uno que no las trae se rechaza |
| Validar todo lo que llega | Zod en cada pedido; tamaños máximos (texto y fotos); solo los pedidos de la lista; ninguno lee un archivo por su ruta ni ejecuta nada |
| Nada por terceros | Todo viaja por Tailscale, cifrado de punta a punta; los avisos también (ntfy en tu PC) |
| Secretos fuera del código | La clave, en el Keystore del celular y como huella en la PC; la firma del APK, fuera del repo |
| Lo que viaja por la Wi-Fi va cifrado | HTTPS con el certificado propio de la PC; la app solo le habla a la de su huella (la del QR o la de la primera vez) y la clave no sale hacia otra. Sin cifrar, solo hasta que la app se pone al día (D-308) |
| Bajar la app con el QR no abre la API | La dirección del QR (`/app/<código>/…`) entrega solo el APK de Iridium, a la red de la casa, mientras el QR está a la vista (diez minutos); no lleva ni da ninguna clave, y todo lo demás sigue pidiendo la del celular (T-282, D-372) |
| Buscar la PC no le da la clave a otro | La PC contesta solo una prueba (HMAC del reto con la huella); la app manda la clave solo a la que prueba tenerla. Sin celular, solo dice su nombre mientras muestra un código (D-307) |
| Registros | Se anota emparejar, quitar, los rechazos y sus motivos, y lo que falló en la app (T-226: el motivo y el detalle técnico, con tope de tamaño y 30 por hora); nunca el texto de una respuesta o una idea |

El perfil sigue en **P2** (definición › Impacto en el perfil): no se abre nada a internet.

## Pruebas
- **Servidor y emparejar (Vitest):** pedidos reales a un puerto libre: sin clave, con clave quitada, sin las cabeceras de Tailscale, código vencido, usado o adivinado, pedido repetido, tamaños de más.
- **Lo que ve el celular (Vitest):** con carpetas temporales y las muestras de siempre; contestar desde el celular deja el mismo `respuestas/Q-n.md` que desde la PC.
- **La app (Playwright):** la app en el navegador contra el servidor con datos de muestra, con capturas en tamaño de celular; la cola y lo último visto, apagando el servidor.
- **En un Android emulado (Playwright, D-393):** el APK de verdad en un teléfono sin ventana en la PC, contra la Iridium de `out/`: emparejar con el cifrado nativo, el gesto Atrás, un enlace que abre el navegador y una foto de la cámara (`tests/telefono/`, con `tools/telefono.ts`). El evaluador lo usa en toda iteración que toque `movil/`.
- **En el celular (vos):** cada iteración termina con su `Q-n` de casillas, con el APK instalado.
- **Que no rompa el resto:** el servidor no arranca hasta emparejar; sin Tailscale, Ajustes › Celular lo dice y nada más cambia.

## Cambios requeridos en el núcleo
| Cambio | Motivo | Decisión |
|---|---|---|
| `05-arquitectura.md`: el servidor del celular como componente, Tailscale como integración, sus filas de seguridad y `movil/` en la estructura | La PC ofrece sus funciones por la red (D-237) | D-255 (aplicado) |
| `app/celular.ts` reusa los casos de uso tal cual; si alguno depende de la ventana, se separa | La lógica de dominio va separada de la interfaz | D-255 |
| El control de estilos (`tests/estilos.test.ts`) mira también `movil/` | Los estilos salen del design system | D-255 |
| ~~Iridium trae el ejecutable de ntfy~~: no hace falta, los avisos los da la app del celular | Los avisos sin terceros | D-360 (reemplaza D-255 en esto) |

## Iteraciones
| ID | Objetivo | Pide antes |
|---|---|---|
| AN-I1 | Emparejar y ver tus proyectos: el servidor, Ajustes › Celular, la app con Emparejar y Proyectos, y el primer APK | La PC y el celular en la misma Wi-Fi (D-297) |
| AN-I2 | La Bandeja, contestar y anotar ideas con foto, con En espera | AN-I1 |
| AN-I3 | Los avisos (T-14, D-360) | AN-I1 |
