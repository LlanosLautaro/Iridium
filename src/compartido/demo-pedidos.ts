// La ficha Demo (D-269 › 3, diseno-tecnico.md › Ajustes de D-269): el pedido cerrado de D-258 adaptado a una idea
// cualquiera. Viaja como cita adjunta al primer mensaje de la persona en su proyecto de prueba y queda en el contexto
// de la conversación, así Continuar alcanza para la segunda parte (la página y la prueba). La usan la app y
// `tools/probar-demo.ts`: las dos mandan el mismo texto.
import type { Cita } from './citas'

const MOLDE_DECISION = [
  '- **Q-n — [la pregunta, corta]**',
  '  Tipo: decisión · frena',
  '  Contexto: [una línea: qué cambia en la página con cada opción]',
  '  Opciones: A) [una opción] (recomendada: [por qué, en pocas palabras]) · B) [otra opción]',
]

const MOLDE_PRUEBA = [
  '- **Q-n — Prueba [la página, en pocas palabras]**',
  '  Tipo: prueba',
  '  Contexto: abre index.html con doble clic. Fíjate:',
  '  - [ ] [algo que se ve o se hace en la página]',
  '  - [ ] [otra cosa que se ve o se hace]',
  '  - [ ] [lo que cambió por lo que eligió en las preguntas]',
]

/** Lo que lee la IA: las dos partes de la demo, con el formato exacto de la pregunta y de la prueba (D-258). */
export const TEXTO_FICHA_DEMO = [
  'Esto es la demo de Iridium: la persona lo prueba por primera vez y abajo te cuenta una idea suya. Hazla chica, ' +
    'para probar: una página index.html de un solo archivo (HTML, CSS y JavaScript), sin instalar nada.',
  '',
  'Ahora: en docs/estado.md, escribe en «En qué estamos ahora» una propuesta de tres o cuatro líneas, y deja en ' +
    '«Preguntas abiertas» una o dos preguntas sobre su idea, de tipo ' +
    'decisión: lo que de verdad cambia la página (qué muestra primero, los colores, qué tiene que poder hacer). Cada ' +
    'una con este formato exacto, cambiando solo Q-n por el número que te dé Iridium y lo que va entre corchetes:',
  '',
  ...MOLDE_DECISION,
  '',
  'No escribas código todavía ni otras preguntas, y termina.',
  '',
  'Cuando conteste y te diga que sigas: procesa sus respuestas (saca cada Q-n de «Preguntas abiertas» y agrega al ' +
    'final de su archivo en docs/respuestas/ la línea «> Procesada el AAAA-MM-DD → index.html»), arma la página en ' +
    'index.html, en la raíz del proyecto, según lo que eligió, y deja una sola prueba en «Preguntas abiertas» con ' +
    'este formato exacto, cambiando solo Q-n y lo que va entre corchetes:',
  '',
  ...MOLDE_PRUEBA,
  '',
  'Nada más, y termina.',
].join('\n')

/** La ficha como cita (D-196): la ventana la pone en el compositor del proyecto de prueba al llegar al paso 3. */
export const CITA_DEMO: Cita = {
  clave: 'demo:ficha',
  tipo: 'Demo',
  nombre: 'Algo chico, para probar',
  texto: TEXTO_FICHA_DEMO,
}
