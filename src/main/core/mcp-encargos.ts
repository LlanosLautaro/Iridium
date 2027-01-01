// Las herramientas de los encargos en el conector de Iridium (T-339, D-414): solo las ve la IA de un proyecto que trabaja
// por encargos, y cada una la suya: el chat del proyecto los deja, el frente pide turnos y cierra. Lo que hacen está en
// `app/encargos.ts`.
import type { HerramientaEncargos, RolEncargos } from './encargos-textos'

const rutas = (description: string) => ({ type: 'array', items: { type: 'string' }, description })

const ESCRIBE = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
} as const

const VER = {
  name: 'frentes_ver',
  title: 'Ver los encargos y los turnos',
  description:
    'Los encargos abiertos de este proyecto, qué espera cada uno, quién tiene la carpeta, el motor y las pruebas, los ' +
    'últimos que terminaron con su resumen y los nombres de los frentes. Mírala antes de dejar un encargo. Con ' +
    '`repartir`, en su lugar, lo que Iridium podría repartir solo y por qué no lo demás: úsala si el usuario pregunta ' +
    'qué se podría hacer sin él o por qué algo no avanza.',
  inputSchema: {
    type: 'object',
    properties: {
      repartir: {
        type: 'boolean',
        description: 'Con true, la lista de lo que se podría repartir. No reparte nada.',
      },
      registro: {
        type: 'boolean',
        description:
          'Con true, en su lugar, lo que se esperó en la fila por día: cuánto cada encargo, cuántas esperas pasaron de una ' +
          'hora y qué tope había. Para decidir con el usuario si el tope puede subir.',
      },
    },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: false },
}

const ENCARGO = {
  name: 'encargo',
  title: 'Dejar, conducir o cancelar un encargo',
  description:
    'Le encarga un trabajo a un frente: otra IA lo hace en su propia copia mientras tú sigues hablando con el usuario, ' +
    'e Iridium decide cuándo arranca, le da los turnos y junta lo hecho. Úsala cuando el usuario pide varias cosas de ' +
    'frentes distintos, una por cosa. La otra IA solo sabe lo que escribes aquí: pon todo lo que el usuario dijo, sin ' +
    'resumirlo. Si falta algo, dice qué y no lo deja. Lo que pase con ellos te llega con el próximo mensaje del usuario. ' +
    'Si uno tuvo dos corridas seguidas con error, la próxima espera unos minutos a que decidas: «seguir» la deja correr. ' +
    'A uno en marcha le escribes con «escribir», lo cierras con «cerrar» si ya está junto, y con «ordenar» dices quién va primero. Uno que no empezó lo empiezas ya, a la ' +
    'fuerza, lo mandas a la cola o lo dejas para empezar a mano con «empezar» y `como`.',
  inputSchema: {
    type: 'object',
    properties: {
      accion: {
        type: 'string',
        enum: ['dejar', 'cambiar', 'empezar', 'escribir', 'seguir', 'cerrar', 'ordenar', 'cancelar'],
        description:
          'Sin ella, dejar. «cambiar» corrige lo que dice el encargo y no le llega a una IA que ya trabaja: para eso, ' +
          '«escribir». «seguir»: que corra otra vez, aunque sus dos últimas corridas terminaran con error; si tiene que correr ' +
          'otra cosa, «escribir» con `retirar`. «cerrar»: uno cuyo trabajo ya está en el proyecto y solo espera algo que ya no hace falta.',
      },
      id: {
        type: 'string',
        description: 'Al cambiar, empezar, escribir, seguir, cerrar o cancelar: cuál, «E-3».',
      },
      como: {
        type: 'string',
        enum: ['ya', 'cola', 'mano'],
        description:
          'Al dejar o empezar uno que no empezó. «cola», lo de siempre y lo que vale sin nada: arranca cuando le toca. «ya», a ' +
          'la fuerza: antes que los demás, sin mirar el tope de la fila ni sus condiciones. No se salta `despuesDe`, los ' +
          'turnos, cuántas IA pueden trabajar a la vez, ni a otro que cambia lo mismo y no se puede mezclar: si no puede, la ' +
          'respuesta dice por qué y arranca apenas pueda. «mano»: no arranca hasta que lo empieces tú.',
      },
      mensaje: {
        type: 'string',
        description:
          'Al escribir: lo que le llega a la IA del frente, apenas esté quieta. No sabe lo que hablas aquí.',
      },
      retirar: {
        type: 'boolean',
        description:
          'Al escribir: con true, además saca de la fila lo que esperaba (la carpeta o una orden) y pierde su lugar.',
      },
      hecho: { type: 'string', description: 'Al cerrar: qué quedó, corto.' },
      falta: {
        type: 'string',
        description: 'Al cerrar: lo que quedó sin comprobar o sin hacer; si nada, «nada». El usuario lo lee.',
      },
      fila: rutas(
        'Al ordenar: los encargos que van primero, en ese orden («E-3»), para arrancar y para los turnos. Los demás ' +
          'siguen por orden de llegada; vacía, todos. Reemplaza el orden que hayas dado antes.',
      ),
      frente: {
        type: 'string',
        description: 'La carpeta del frente en `docs/modulos/`: «armas». Tiene que existir.',
      },
      tipo: {
        type: 'string',
        enum: ['investigacion'],
        description:
          'Solo si el trabajo es investigar un tema y dejarlo escrito: lo hace un modelo más chico, con un método de ' +
          'investigación a fondo y siempre con evaluador. Pide el tema en general, no solo tu caso, y nombra en ' +
          '`cambia` el documento donde queda. Una investigación que hace falta para construir va en su propio encargo, ' +
          'y el que construye la espera con `despuesDe`.',
      },
      titulo: { type: 'string', description: 'De tres a ocho palabras.' },
      lograr: {
        type: 'string',
        description: 'Qué tiene que quedar, en concreto, con lo que pidió el usuario.',
      },
      sabe: {
        type: 'string',
        description:
          'Lo que ya se sabe y le ahorra buscar: documentos y secciones, decisiones, medidas, ejemplos.',
      },
      comprobar: { type: 'string', description: 'Cómo se sabe que está bien hecho.' },
      sinEvaluador: {
        type: 'string',
        description:
          'Solo si no hace falta que otra IA lo mire al terminar: por qué (ordena documentos, no deja nada para ' +
          'comprobar). Sin esto, lo mira un evaluador aparte.',
      },
      noTocar: { type: 'string', description: 'Lo que no tiene que cambiar.' },
      cambia: rutas(
        'Los archivos o carpetas del proyecto que cambia, relativos. Dos que cambian el mismo código van a la ' +
          'vez y se junta al final; los que cambian el mismo nivel, modelo o textura, de a uno: nombra esos archivos.',
      ),
      trae: rutas(
        'Lo que git no guarda y necesita en su copia (modelos, texturas): Iridium lo copia al abrirla.',
      ),
      entrega: {
        type: 'array',
        description:
          'Lo que git no guarda y lleva de su copia al proyecto. Iridium lo lleva al darle la carpeta, sin pisar lo que ' +
          'haya cambiado otro. Nómbralo siempre que el frente vaya a hacer algo así, aunque todavía no exista. Una carpeta ' +
          'suma y cambia los archivos que trae la copia; los demás que tenga en el proyecto quedan como están, y antes de ' +
          'llevarla se guarda solo lo que pisa. Si además va a cambiar a mano o con el motor otros archivos de esa ' +
          'carpeta, nómbralos en `cambia`, que sí se guardan antes. Lo que no se puede hacer en la copia va en `arma`.',
        items: {
          type: 'object',
          properties: {
            de: { type: 'string', description: 'En la copia.' },
            a: { type: 'string', description: 'En el proyecto; sin ella, el mismo lugar.' },
          },
          required: ['de'],
          additionalProperties: false,
        },
      },
      arma: rutas(
        'Lo que git no guarda y se arma en el proyecto, no en la copia: una versión jugable, algo que solo sale con el ' +
          'proyecto entero. No va en `entrega`: no hace falta que esté en la copia para recibir la carpeta, y no vuelve a ella al soltarla. No se guarda ' +
          'una copia de lo que había ahí (salvo los niveles), porque se vuelve a armar: nombra solo eso. Si algo así va en ' +
          '`cambia`, Iridium lo copia entero antes de cada turno. Al cambiar un encargo, también uno que ya trabaja, pasa aquí ' +
          'lo que estaba en `cambia` o en `entrega`, desde su próximo turno; como en las demás listas, nombra también lo que ya había.',
      ),
      hoja: {
        type: 'string',
        description:
          'Obligatoria si entrega: el documento que va a escribir con los datos de lo que entrega (medidas, ejes, puntos ' +
          'de agarre, nombres).',
      },
      motor: { type: 'boolean', description: 'Si va a usar el motor del juego.' },
      tamano: { type: 'string', enum: ['chico', 'mediano', 'grande'] },
      despuesDe: rutas('Los encargos que tienen que terminar antes: «E-2».'),
      condiciones: {
        type: 'object',
        description:
          'Al dejar o cambiar: qué más tiene que pasar para que arranque, además de `despuesDe`. Se cumplen todas. Al cambiar ' +
          'reemplaza las que había; vacía, las saca.',
        properties: {
          desde: {
            type: 'string',
            description: 'No antes de esa hora de la PC: «22:30», la próxima vez, o «2027-01-02 08:00».',
          },
          filaLibre: {
            type: 'boolean',
            description: 'Con nadie usando ni esperando un turno de los que necesita este proyecto.',
          },
          uso: {
            type: 'number',
            description:
              'Con al menos ese porcentaje de la suscripción sin usar, en la ventana que menos tenga.',
          },
        },
        additionalProperties: false,
      },
      conservar: {
        type: 'boolean',
        description:
          'Al cancelar uno empezado: si lo hecho se junta con el proyecto (true) o se aparta en otra rama (false). ' +
          'Pregúntaselo al usuario.',
      },
    },
    additionalProperties: false,
  },
  annotations: { ...ESCRIBE, destructiveHint: true },
}

const COLA = {
  name: 'cola',
  title: 'Dirigir la cola de los encargos',
  description:
    'Detiene y suelta la cola de este proyecto, pone la versión nueva de Iridium, cambia el tope o llena la cola. Lo que corre ' +
    'ahora termina siempre; nada se cancela ni pierde su lugar. Cómo está lo dice `frentes_ver`.',
  inputSchema: {
    type: 'object',
    properties: {
      accion: {
        type: 'string',
        enum: ['detener', 'seguir', 'version', 'tope', 'llenar'],
        description:
          '«detener»: no se da ningún turno nuevo, ni se despierta ni se abre a nadie, salvo la corrida que pidas tú con `correr`; con `encargos`, solo a esos. Te escribe ' +
          'cuando ya no corre nada. «seguir»: la suelta; con `encargos`, solo esos. «version»: detiene todos los proyectos, ' +
          'reinicia Iridium con la versión que está lista apenas no se corte nada, y la cola sigue sola; si no hay o no entra, ' +
          'se suelta y te lo dice. Termina tu respuesta: mientras respondes no se reinicia. «tope»: con cuántos encargos a ' +
          'medias en la fila no se abre otro; cámbialo solo si el usuario lo pide. «llenar»: deja en la cola pasos de la lista ' +
          'de `frentes_ver` con `repartir`, si el usuario lo pide.',
      },
      encargos: rutas('Al detener o seguir: cuáles, «E-3». Sin ellos, la cola entera.'),
      por: { type: 'string', description: 'Al detener: por qué, corto. El usuario lo lee.' },
      tope: { type: 'number', description: 'Al cambiar el tope: de 1 a 20. Vale para todos los proyectos.' },
      pasos: rutas(
        'Al llenar: el nombre de cada paso, como está en la lista, en el orden en que van a la cola.',
      ),
    },
    required: ['accion'],
    additionalProperties: false,
  },
  annotations: ESCRIBE,
}

/** Lo que se nombra al pedir la carpeta, con `turno` o para una sola orden. */
const AL_PEDIRLA = {
  vistos: rutas(
    'Al volver a pedir, si te dijo que un archivo del proyecto cambió por otro lado o se borró: los que ya miraste y uniste en ' +
      'tu copia. Los tuyos los reemplazan.',
  ),
  entrega: rutas(
    'El frente, al pedir: lo que git no guarda, hizo en su copia y su encargo no nombra (un modelo, una textura). ' +
      'Iridium lo lleva al mismo lugar del proyecto; no lo copies tú. Una carpeta suma y cambia lo que trae tu copia: lo ' +
      'que falte en ella no se borra del proyecto.',
  ),
  arma: rutas(
    'El frente, al pedir: lo que git no guarda y vas a armar en el proyecto, no en tu copia (una versión jugable). No se ' +
      'exige que esté en tu copia; si tu encargo lo tenía en `entrega`, sale de ahí, y si lo tenía en `cambia`, deja de copiarse antes de cada turno. Queda solo en el proyecto: no vuelve a ' +
      'tu copia al soltar. De lo que había en ese lugar no se guarda una copia, salvo los niveles: nombra solo lo que se vuelve a armar.',
  ),
  borra: rutas(
    'El frente, al pedir: archivos del proyecto que git no guarda y hay que borrar, de una carpeta que entregas. Uno por ' +
      'uno, no carpetas, y borrados ya de tu copia. Iridium los guarda en su papelera antes de borrarlos.',
  ),
  hoja: {
    type: 'string',
    description:
      'Con `entrega`, si el encargo no nombra una: el documento con los datos de lo que entregas (medidas, ejes, ' +
      'nombres).',
  },
  seQuedan: rutas(
    'El frente, al pedir: lo que git no guarda y no va al proyecto (pruebas, algo de paso). Si nombras algo que ibas a ' +
      'entregar, tal como está en tu encargo, deja de entregarse; y si ibas a borrarlo, no se borra.',
  ),
}

const TURNO = {
  name: 'turno',
  title: 'Pedir o soltar la carpeta del proyecto',
  description:
    'La carpeta del proyecto la tiene uno por vez, y el motor del juego, uno en toda la PC. Pídela antes de cambiar algo ' +
    'en ella y suéltala apenas termines. Contesta enseguida si la tienes; si no, dice qué espera: termina tu respuesta ' +
    'y no insistas. Mientras espera, un frente puede pedirla otra vez para corregir lo que entrega, sin perder su lugar, ' +
    'o cancelar el pedido.',
  inputSchema: {
    type: 'object',
    properties: {
      accion: {
        type: 'string',
        enum: ['pedir', 'soltar', 'cancelar', 'tomar'],
        description:
          '«cancelar»: retira lo que pidió un frente y todavía espera, la carpeta o una orden de `correr`; desde el chat del ' +
          'proyecto, la corrida que dejó en la fila. ' +
          '«tomar», solo desde el chat del proyecto: la carpeta que quedó en manos de un encargo frenado, si el usuario ' +
          'lo pide.',
      },
      motor: {
        type: 'boolean',
        description: 'Al pedir: también el motor. Al soltar: solo el motor, y la carpeta la conservas.',
      },
      ...AL_PEDIRLA,
      ajenos: rutas('Al soltar, si te dijo que quedó algo sin guardar: los archivos que no cambiaste tú.'),
    },
    required: ['accion'],
    additionalProperties: false,
  },
  annotations: ESCRIBE,
}

const CORRER = {
  name: 'correr',
  title: 'Correr el motor o las pruebas pesadas',
  description:
    'Lanza una orden que usa el motor del juego o unas pruebas pesadas, con su turno y sin ninguna ventana de consola. Se ' +
    'corre en la carpeta del proyecto si la tienes; si no, en tu copia. El chat del proyecto, sin la carpeta, puede pedir ' +
    'unas pruebas (`con: pruebas`): entran en la fila como cualquiera y corren sobre una foto de lo último guardado en git, ' +
    'sin frenar a los que juntan. La foto no tiene lo que falta guardar ni lo que git ignora, salvo `node_modules`. Con ' +
    '`carpeta: true`, Iridium te da la carpeta solo ' +
    'para esa orden y la suelta al terminar. Si termina en unos segundos, contesta con lo que ' +
    'escribió; si no, dice que sigue: termina tu respuesta e Iridium te escribe cuando termine. Sin orden, dice cómo ' +
    'va la última. Si con «pruebas» pasa 20 minutos sin escribir nada, ni en su salida ni en un archivo de la carpeta ' +
    'donde corre, Iridium lo da por colgado y lo corta. Nunca abras el motor de otra forma.',
  inputSchema: {
    type: 'object',
    properties: {
      orden: {
        type: 'string',
        description: 'Una línea de consola de Windows: «call herramientas\\probar.bat».',
      },
      con: {
        type: 'string',
        enum: ['motor', 'pruebas'],
        description: 'Qué turno usa. «pruebas»: lo que ocupa la PC sin abrir el motor. Sin él, motor.',
      },
      carpeta: {
        type: 'boolean',
        description:
          'El frente, si la orden tiene que correr en la carpeta del proyecto y no necesitas cambiar nada ahí a mano: ' +
          'Iridium junta tu copia, lleva lo que entregas, corre la orden y la suelta. No la pidas antes con `turno`.',
      },
      minutos: {
        type: 'number',
        description:
          'Cuánto puede tardar, si es más de 20 minutos sin escribir nada o más de una hora y media en total: así no se ' +
          'lo toma por colgado. Sin orden, vale para lo que ya corre.',
      },
      sola: {
        type: 'boolean',
        description:
          'Con true, mide tiempo o fluidez: espera a que no corra ninguna otra orden, de ningún proyecto, y no deja ' +
          'empezar otra mientras corre. Solo para eso: frena a todos.',
      },
      ...AL_PEDIRLA,
      cerrar: {
        type: 'boolean',
        description: 'Cierra lo que abriste y sigue abierto. Guarda antes: lo que no se guardó se pierde.',
      },
    },
    additionalProperties: false,
  },
  annotations: { ...ESCRIBE, destructiveHint: true },
}

const CERRAR = {
  name: 'encargo_cerrar',
  title: 'Cerrar tu encargo',
  description:
    'Cierra el encargo que estás haciendo, con todo guardado en git en tu copia y la carpeta del proyecto suelta. Iridium ' +
    'junta lo que falte. Lo lee el chat del proyecto, que lo compara con lo que encargó: cada parte corta y sin ' +
    'repetir las otras; el detalle queda en tus documentos. Si falta una parte o algo no coincide, dice qué y no cierra. ' +
    'Los archivos que cambiaste de más los suma Iridium.',
  inputSchema: {
    type: 'object',
    properties: {
      hecho: { type: 'string', description: 'Qué quedó, en dos o tres frases.' },
      informe: {
        type: 'string',
        description:
          'El informe del evaluador aparte: «docs/evidencia/E-3.md». Lo que falla y lo que no se pudo comprobar lo saca ' +
          'Iridium de ahí.',
      },
      sinInforme: { type: 'string', description: 'Sin `informe`: por qué no lo miró un evaluador aparte.' },
      sinVolverAMirar: {
        type: 'string',
        description:
          'Lo que corregiste después de la última mirada del evaluador y nadie volvió a mirar. Vacío si nada.',
      },
      noAnduvo: {
        type: 'string',
        description: 'Lo que probaste y no anduvo, para que otro no lo repita. Vacío si nada.',
      },
      falta: {
        type: 'string',
        description: 'Lo que falta o espera al usuario, con sus Q-n ya anotadas. Vacío si nada.',
      },
      paraElChat: {
        type: 'string',
        description:
          'Lo que tiene que hacer el chat del proyecto: un documento general que quedó viejo, algo que le sirve a otro ' +
          'frente. Vacío si nada.',
      },
      seQuedan: rutas(
        'Si te dijo que hay archivos que git no guarda, o que falta algo que ibas a entregar: los que no van al proyecto.',
      ),
    },
    required: ['hecho', 'sinVolverAMirar', 'noAnduvo', 'falta', 'paraElChat'],
    additionalProperties: false,
  },
  annotations: ESCRIBE,
}

/** Las que ve cada uno. */
export const HERRAMIENTAS_ENCARGOS: Record<RolEncargos, readonly { name: HerramientaEncargos }[]> = {
  chat: [VER, ENCARGO, COLA, TURNO, CORRER] as { name: HerramientaEncargos }[],
  frente: [TURNO, CORRER, CERRAR] as { name: HerramientaEncargos }[],
}

/** Si ese nombre es de una de ellas y la puede usar quien la llama. */
export function esDeEncargos(nombre: string, rol: RolEncargos | null): nombre is HerramientaEncargos {
  return rol !== null && HERRAMIENTAS_ENCARGOS[rol].some((h) => h.name === nombre)
}
