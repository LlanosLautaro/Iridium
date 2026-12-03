# Propuesta del módulo: Demo

**Fecha:** 2026-12-03
**Tipo:** sección (la primera vez que se abre Iridium)

## Qué problema resuelve
Quien instala Iridium por primera vez (la otra PC de Compartir, o vos en una PC nueva) abre una app vacía: elige la carpeta de proyectos y ve «Todavía no hay proyectos». No se ve lo que hace a Iridium distinto: que vos dirigís con ideas y la IA desarrolla, que lo que necesita de vos te llega como preguntas a la Bandeja, que cada proyecto tiene su plan (el Mapa) y que algunos pasos avanzan solos. Hoy eso se aprende usándolo, o con alguien al lado que lo explique.

La idea (T-82): una **demo en vivo** la primera vez, paso a paso, con un proyecto chico de prueba y el modelo más barato, para que en pocos minutos se vea el circuito entero funcionando de verdad.

## Por qué ahora
- Iridium ya se comparte (Compartir, CO-I10/CO-I11) y se actualiza solo: hay alguien que lo instala sin ver cómo se usa.
- Con Codex (frente OpenAI) se puede usar Iridium con una cuenta de ChatGPT gratis, sin Claude: la demo tiene que andar con cualquiera de las dos IA.
- Haiku 5.5 es mucho más barato que antes (ver «Cuánto uso cuesta»): una demo con IA real ya casi no gasta.

## Qué muestra la demo
El circuito entero, una vez, en un proyecto que se arma en el momento. Seis pasos; un globo con una o dos frases señala dónde tocar en cada uno, y la IA hace el trabajo de verdad:

| # | Paso | Qué ve la persona | Qué parte de Iridium enseña |
|---|---|---|---|
| 1 | **Anotar la idea** | El proyecto de prueba ya creado, con su idea escrita: «Una lista de compras que se pueda tachar» | Proyectos, la tarjeta de un proyecto, Ideas |
| 2 | **La IA propone** | Toca «Empezar»; la IA lee la idea, escribe una propuesta cortita y deja una pregunta | La conversación del proyecto, la IA trabajando |
| 3 | **Contestar en la Bandeja** | La pregunta aparece en la Bandeja: «¿La lista guarda lo anotado al cerrar? A) Sí · B) No». Elige una | La Bandeja, cómo se decide algo |
| 4 | **La IA construye** | La IA arma la página (un solo archivo, sin instalar nada) y deja una prueba con casillas | El avance con lo que contestaste |
| 5 | **Probar** | «Abrir» abre la lista en el navegador; tilda las casillas | Las pruebas con casillas, cómo se aprueba algo |
| 6 | **Lo que sigue** | El Mapa del proyecto con lo hecho y una idea más para que pruebe sola; dónde está el avance solo | El Mapa, el avance solo, Ajustes |

Al final: «Listo. Podés borrar el proyecto de prueba o seguir jugando con él» y **Borrar** o **Quedármelo**. La demo se puede saltar en cualquier paso y volver a ver desde Ajustes › Acerca de › «Ver la demo».

**Lo que no muestra** (para que dure pocos minutos): Diseño, Git, Skills, la Biblioteca, el celular, Codex y Claude a la vez. Se nombran en el paso 6 con una línea cada uno.

## Con qué proyecto de prueba
**Una lista de compras en una página web de un solo archivo** (`index.html`): se tachan cosas y se borran las tachadas. Por qué esta:
- Se ve el resultado en segundos y se entiende sin explicar nada.
- No instala nada: anda en cualquier PC con un navegador; no necesita Node, Python ni permisos.
- Tiene una decisión natural para la Bandeja (¿guardar al cerrar?) y una prueba con casillas obvia.
- Es tan chica que la IA la hace en pocos pasos, lo que la mantiene barata.

Se crea con **Nuevo proyecto** como cualquier otro (la plantilla básica del framework y su ficha), en la carpeta de proyectos, con el nombre «Demo — Lista de compras» y una marca en su ficha para que Iridium sepa que es la demo (y lo ofrezca borrar). Otras que se miraron: un reloj de pomodoro (menos decisión natural para preguntar) y un juego chico (más pasos de IA y difícil de probar con casillas).

## Con qué modelos
Iridium elige solo según la cuenta que tenga la PC, sin preguntar en la primera pantalla:

| Si la PC tiene | La demo usa | Esfuerzo |
|---|---|---|
| Sesión de Claude | **Claude Haiku 5.5** (el `haiku` del selector) | el más bajo que acepte el motor |
| Solo Codex (ChatGPT) | **GPT-6-Luna**, como en D-242 | Bajo |
| Las dos | Claude Haiku (más barato y es lo que usa Iridium por defecto); se puede cambiar en el globo del paso 2 | — |
| Ninguna | Primero, «Iniciar sesión» (Claude o ChatGPT), como ya hace Iridium; si se salta, la versión sin IA (ver Alternativas, B) | — |

El modelo vale **solo para el proyecto de prueba**: los proyectos de verdad siguen con el que tengan elegido. La demo no cambia el modelo por defecto.

## Cuánto uso cuesta
Estimado con lo medido en `research/costo-de-contexto.md` y los precios de la API (no hay un dato publicado de cuánto pesa cada modelo en el límite de la suscripción; se confirma en la investigación, con una corrida real).

- **Tamaño de la demo:** 3 turnos de la IA (proponer, construir, cerrar), unos 25 a 40 pasos en total. Cada chat arranca con ~16 mil tokens de instrucciones y herramientas más ~12 mil de la skill del framework; la conversación llega a ~50 mil.
- **En tokens equivalentes** (los pesos de `costo-de-contexto.md`): unos **350 a 450 mil**, más o menos lo que cuestan los 10 primeros pasos de un chat nuevo en este proyecto, dos veces.
- **Con Claude Haiku 5.5:** por precio de la API, Haiku cuesta **40 veces menos que Opus 5.5** y 20 veces menos que Sonnet 5.5 (0,10 / 0,50 dólares por millón de tokens contra 4 / 20 y 2 / 10). La demo entera pesaría como **uno o dos pasos de un chat normal con Opus**: en un plan Pro o Max no debería notarse en el período de 5 horas. A precio de API serían unos 4 centavos de dólar.
- **Con Codex (GPT-6-Luna, esfuerzo Bajo):** un turno chico gastó el 1 % del uso gratis del mes (D-242); la demo, con 3 turnos, **del 3 al 5 % del mes gratis**. Es lo único que se nota: conviene decirlo en el globo antes de empezar.
- **Sin IA** (si se elige la versión grabada): nada.

## Cómo encaja en el producto
- **Compartir:** la demo es lo primero que ve quien instaló tu Iridium; Compartir ya resuelve instalar y actualizar.
- **Arranque y avance solo:** el paso 6 solo los muestra; la demo nunca prende el avance solo ni arranca el período por su cuenta.
- **Tipos de proyecto:** el proyecto de prueba es del tipo «página web» si existe, o el básico.
- **OpenAI:** la demo usa el selector de modelo que ya distingue Claude y Codex (D-241).
- **Novedades:** si la demo se suma en una versión, el aviso de novedades de esa versión la ofrece a quien ya tenía Iridium.
- **D-196 se respeta:** los mensajes a la IA de los pasos 2 y 4 quedan citados en la conversación y los manda la persona con un toque, no Iridium solo.

## Por qué es un módulo y no una funcionalidad
- [x] Dominio propio que requiere investigación: cuánto gasta de verdad cada modelo, si Haiku y Luna siguen bien el framework (las preguntas con su formato) y cómo guiar sin tapar la app.
- [x] Flujos de UX propios: los globos paso a paso, saltar, volver a ver, borrar el proyecto de prueba.
- [x] Ritmo de avance propio: no depende de los otros frentes.
- [ ] Se activa, instala o distribuye por separado: va dentro de Iridium.

## Alternativas
- **A) Demo en vivo con IA real** (lo de arriba): se ve el circuito de verdad y queda un proyecto que anda. Gasta poco con Haiku y algo con Codex gratis; puede fallar si el modelo barato escribe mal una pregunta (el control de formato ya se la devuelve a la IA, pero suma pasos) o si la conexión se corta a mitad.
- **B) Recorrido grabado, sin IA:** el mismo proyecto ya armado y las respuestas de la IA guardadas, que se «reproducen» con el motor falso que Iridium ya usa en sus pruebas. No gasta nada, anda sin sesión y siempre sale igual. Pero no es en vivo: no se ve a la IA trabajar de verdad ni se puede salir del guion.
- **C) Solo una guía de primeros pasos:** una lista en Inicio («Creá un proyecto», «Contestá tu primera pregunta»…) que se tilda sola a medida que se usa, sin proyecto de prueba. Lo más barato de hacer, pero no muestra nada hasta que la persona se anima a empezar algo propio.

**Recomendación:** **A, con B como respaldo** cuando la PC no tiene sesión de ninguna IA o se corta a mitad. A es lo que pide T-82 (en vivo) y con Haiku 5.5 el costo es despreciable; B sale casi gratis porque el motor falso ya existe, y evita que la demo se quede trabada. C puede sumarse después si hace falta. Lo elegís en Q-374.

## Riesgos
- **El modelo barato se equivoca con el framework:** Haiku ya cargó la biblioteca y escribió bien en una prueba (D-231), pero no está medido en un circuito entero. Se mide en la investigación; si falla, la demo le da a la IA instrucciones más cerradas (qué escribir en cada paso).
- **Gastar el uso de otro:** la demo corre en la PC de otra persona con su cuenta. Siempre dice antes cuánto gasta y nunca arranca sola.
- **La demo envejece:** cada vez que cambia una pantalla que muestra, el globo puede señalar algo que ya no está. Necesita una prueba automática (Playwright con el motor falso) que la recorra entera.

## Decisión
Pendiente: qué muestra la demo y con qué modelo (Q-374).
