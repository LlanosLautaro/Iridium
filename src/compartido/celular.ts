// Lo que se dicen la PC y el celular (frente Android, D-255): la forma de cada pedido y respuesta del servidor del
// celular, la misma en la PC y en la app (`movil/`), y lo que muestra Ajustes › Celular. Sin nada de Node.
import { z } from 'zod'
import type { Tarjeta } from './frentes'
import {
  type AjusteIa,
  ESFUERZOS,
  type ModeloIa,
  type PasoCamino,
  type PreguntaMapa,
  type TrabajoMapa,
  type UsoSuscripcion,
  type VentanaCodex,
} from './puente'

/** Un identificador que arma la app para cada envío: si llega dos veces, la PC lo hace una (`diseno-tecnico.md`). */
export const IdPedido = z.string().regex(/^[\w-]{8,64}$/)

/** `POST /api/emparejar`: el código que se ve en la PC y cómo se llama el celular. */
export const PedidoEmparejar = z
  .object({
    codigo: z.string().min(1).max(20),
    nombre: z.string().trim().min(1).max(60),
    modelo: z.string().trim().max(60).optional(),
  })
  .strict()
export type PedidoEmparejar = z.infer<typeof PedidoEmparejar>

export interface RespuestaEmparejar {
  /** La clave del celular: va en `Authorization: Bearer …` de cada pedido. La PC guarda solo su huella. */
  clave: string
  /** El nombre de la PC, para mostrarlo. */
  pc: string | null
}

/** Por qué no se emparejó (en el cuerpo de un 400 o 410 de `/api/emparejar`). */
export type MotivoEmparejar = 'sin-codigo' | 'vencido' | 'equivocado' | 'ya-hay-celular'

/** `GET /api/yo`: la PC responde y la clave vale. */
export interface Yo {
  pc: string | null
  version: string
  celular: string
}

/**
 * La versión de la app del celular que la PC tiene para darle (AN-I4, `diseno-tecnico.md` › La app se pone al día): la
 * deja `movil/armar-apk.mjs` en los datos de Iridium. `codigo` es el número de versión de Android (`versionCode`): la
 * app se actualiza si el suyo es menor. `sha256` es la huella del APK: el celular la compara antes de instalarlo.
 */
export interface AppCelular {
  version: string
  codigo: number
  bytes: number
  sha256: string
}

/** Lo que contesta `GET /api/app`: null si la PC no tiene un APK armado. */
export interface AppEnLaPc {
  app: AppCelular | null
}

/**
 * La app de Android de un proyecto, para Apps en el celular (T-236, `diseno-tecnico.md` › Los APK de tus proyectos):
 * el último APK que dejó su script de armar en `.iridium/apk/`. `paquete` es su id en Android: con él, el celular sabe
 * si está instalada y qué versión tiene. `codigo`, `bytes` y `sha256`, como en `AppCelular`.
 */
export interface AppDeProyecto extends AppCelular {
  /** El proyecto (`ProyectoCelular.id`): `GET /api/apps/<id>/apk` baja su APK. */
  id: string
  nombre: string
  inicial: string
  icono: string | null
  paquete: string
}

/** Lo que contesta `GET /api/apps`: las apps de tus proyectos, por nombre. Una PC de antes contesta 404. */
export interface AppsCelular {
  apps: AppDeProyecto[]
}

/** Una fila de Proyectos en el celular (`movil-inicio`): lo mismo que la tarjeta de la grilla, sin la ruta. */
export interface ProyectoCelular {
  id: string
  nombre: string
  inicial: string
  /** El grupo de la grilla (`idea`, `en-desarrollo`…); null sin ficha. */
  estado: string | null
  /** El estado y el tipo («en desarrollo · app», D-408); null sin ficha. */
  detalle: string | null
  preguntas: { sinResponder: number; frenan: number }
  archivado: boolean
  /** El paso que el avance solo trabaja ahora en el proyecto («la migración de los paquetes»); null si ninguno. */
  avanza: string | null
  /**
   * El ícono de la ficha, achicado para el celular (`data:`); null sin ícono, y se muestra la inicial (T-241). Una PC
   * de antes no lo manda.
   */
  icono?: string | null
  /**
   * Cuántas IA tuyas trabajan ahora en el proyecto: su chat y sus copias en paralelo, sin el avance solo (T-240). Una
   * PC de antes no lo manda.
   */
  trabajando?: number
  /** Una IA terminó su turno y espera algo que dejó corriendo o su programa (T-351, T-440); falta si ninguna. */
  espera?: true
  /** Es el chat general (la carpeta Ideas), no un proyecto: solo tiene su conversación, sin Continuar (T-320). */
  general?: true
  /** No sigue el framework: no recibe ideas ni enlaces (T-479). Una PC de antes no lo manda. */
  sinIdeas?: true
}

/**
 * Un paso del avance solo en un proyecto, para «Avanzó solo» (`movil-inicio` › un proyecto): `en-curso` trabaja
 * ahora; `hecho` terminó; `cortado` se cortó o falló; `sin-uso` se quedó sin uso y vuelve cuando se libera.
 */
export interface PasoAvanzado {
  texto: string
  /** Cuándo empezó (ms); null en el que trabaja ahora si no se sabe. */
  cuando: number | null
  estado: 'en-curso' | 'hecho' | 'cortado' | 'sin-uso'
  /** Es un programa largo de un encargo que corre sin su IA (T-348): se ve, pero Frenar no lo detiene. */
  programa?: true
  /** Cuántas preguntas te dejó al terminar (T-320); falta si ninguna. */
  preguntas?: number
}

/** El avance solo de un proyecto, para manejarlo desde el celular (T-320). */
export interface AvanceDelProyecto {
  /** El interruptor de Ajustes › Este proyecto. */
  prendido: boolean
  /** El de Ajustes › Capacidades: apagado, no avanza en ningún proyecto. */
  enLaPc: boolean
}

export interface ProyectosCelular {
  proyectos: ProyectoCelular[]
  /** El chat general (T-320), aparte de la lista; falta si no está su carpeta o la PC es de antes. */
  general?: ProyectoCelular
}

/** Una pregunta abierta de un proyecto, como la lista el celular. */
export interface PreguntaCelular {
  codigo: string
  pregunta: string
  /** `decisión`, `prueba`… */
  tipo: string
  frena: boolean
  estado: 'sin-responder' | 'a-medias' | 'respondida'
  /** El frente de la pregunta; null si es del núcleo. */
  frente: string | null
}

/** `GET /api/proyectos/:id`: un proyecto por dentro (`movil-inicio` › un proyecto): Ahora, Te esperan y Avanzó solo. */
export interface ProyectoAbierto {
  proyecto: ProyectoCelular
  /** La primera línea del Próximo paso. */
  proximoPaso: string | null
  preguntas: PreguntaCelular[]
  /** Avanzó solo: primero lo que trabaja ahora y después los pasos de hoy, el más nuevo primero. */
  avanzo: PasoAvanzado[]
  /** Los pasos de los días anteriores, hasta 7 días atrás, el más nuevo primero (T-320). Una PC de antes no los manda. */
  antes?: PasoAvanzado[]
  /** Falta si no se maneja desde acá: una PC de antes, o un proyecto donde el avance solo no trabaja (T-320). */
  avance?: AvanceDelProyecto
  /** La PC da los frentes de este proyecto (`GET /api/frentes/:id`, T-320); falta en una de antes o sin el framework. */
  conFrentes?: true
}

/** Un frente para el celular (T-320, `movil-frentes`): su tarjeta de la PC, con su camino y lo que espera. */
export interface FrenteCelular extends Tarjeta {
  /** «En curso», «Por empezar»… */
  estado: string
  /** En pausa: el paso que sigue lo dice. */
  pausa: boolean
  pasos: PasoCamino[]
  /** Las que te esperan, para abrirlas. */
  teEsperan: PreguntaMapa[]
  /** Lo aprobado: en un frente con camino, lo que no tiene lugar en su ruta. */
  aprobado: (TrabajoMapa & { enCurso?: boolean })[]
  /** Lo que hay que decir del camino (todavía sin ruta, todo hecho); null si nada. */
  nota: string | null
  /** Por qué no se puede leer; null si se lee. */
  error: string | null
}

/** `GET /api/frentes/:id`: los frentes de un proyecto en el orden de la PC. Una de antes contesta 404. */
export interface FrentesCelular {
  frentes: FrenteCelular[]
}

/**
 * `POST /api/proyectos/:id/avance` (T-320). `prender` y `apagar`: el interruptor del proyecto; lo que trabaja sigue.
 * `frenar`: detiene los pasos del avance solo que trabajan en el proyecto y en sus copias, nunca una conversación tuya.
 */
export const PedidoAvance = z
  .object({ pedido: IdPedido, accion: z.enum(['prender', 'apagar', 'frenar']) })
  .strict()
export type PedidoAvance = z.infer<typeof PedidoAvance>

export type ResultadoAvance =
  /** `frenados`: cuántos pasos detuvo; 0 si ya habían terminado. */
  { tipo: 'hecho'; proyecto: ProyectoAbierto; frenados: number } | { tipo: 'no'; mensaje: string }

/** Una opción de una decisión, como la muestra la PC (`A`, el texto y si es la recomendada). */
export interface OpcionCelular {
  letra: string
  texto: string
  recomendada: boolean
  /** Lo que cambia si se elige (D-325); falta si la opción no lo dice. */
  cambia?: string
}

/** Lo que se contestó (o va contestado a medias) en una pregunta: lo mismo que el borrador de la PC, sin imágenes. */
export const BorradorCelular = z
  .object({
    /** La letra de la opción, `Otro` o null. */
    opcion: z
      .string()
      .regex(/^([A-Z]|Otro)$/)
      .nullable(),
    otro: z.string().max(10_000),
    nota: z.string().max(20_000),
    marcas: z.array(z.boolean()).max(200),
    notas: z.array(z.string().max(10_000)).max(200),
  })
  .strict()
export type BorradorCelular = z.infer<typeof BorradorCelular>

/**
 * Una pregunta entera, para contestarla en el celular (`movil-bandeja` › una decisión, una prueba): su proyecto, el
 * contexto en texto, las opciones o las casillas y lo que ya se contestó.
 */
export interface PreguntaEntera extends PreguntaCelular {
  proyecto: { id: string; nombre: string }
  /** El contexto sin el `Tipo:`, `Decide:`, las opciones ni las casillas, en texto. */
  contexto: string
  /** Qué se decide (la línea `Decide:`, D-325), en texto; falta si la pregunta no la tiene. Va arriba, a la vista. */
  decide?: string
  opciones: OpcionCelular[]
  /** Las casillas de una prueba o una tarea, en texto. */
  puntos: string[]
  /** Lo guardado (respondida) o lo dejado a medias en la PC; vacío si nada. */
  borrador: BorradorCelular
  /** La huella de la respuesta en el disco: si cambió desde que se leyó, la PC no la pisa. */
  huella: string
  /** La respuesta guardada es «Aprobada provisionalmente». */
  provisional: boolean
  /** Lo que se aprueba (T-161): el documento o la sección que cita `Decide:`, en texto; falta si no cita ninguno. */
  seDecide?: SeDecideCelular
  /** Lo que cita y se mira (T-250): las maquetas por su nombre y los sitios con su vista previa; falta si nada. */
  citado?: CitadoCelular
  /**
   * Cada cosa en su lugar (T-401, PR-I10): lo de toda la pregunta y lo de cada casilla y cada opción, en su orden. Falta
   * si no hay nada, o en una PC de antes: ahí se muestra `citado`, que trae todo junto.
   */
  lugares?: LugaresCelular
  /** Cuántas imágenes tiene ya la respuesta (pegadas en la PC o mandadas antes, T-320); falta si ninguna. */
  imagenes?: number
  /** La PC sabe recibir fotos en una respuesta (T-320); una de antes no lo dice y no se ofrecen. */
  puedeFotos?: true
  /** Ya hay un archivo de respuesta que no cuenta (T-338): se muestra, y solo un envío con `reemplaza` lo pisa. */
  sinContar?: ArchivoSinContar
}

/** El archivo de respuesta que no cuenta como respuesta (T-338), para mostrarlo en el celular. */
export interface ArchivoSinContar {
  /** Por qué no cuenta, para seguir una frase: «el archivo está vacío». */
  porQue: string
  /** Lo que dice, tal cual; vacío si no dice nada. */
  texto: string
  /** Es más largo que el tope: lo demás se lee en la PC. */
  cortado?: true
}

/**
 * Lo citado a la vista en el celular (T-222, T-250): las maquetas de Diseño por su nombre y su archivo, con el que se
 * pide su imagen (T-320), y los sitios con la vista previa que la PC ya bajó y guardó. Los diagramas no van.
 */
/**
 * Lo que se aprueba en una pregunta (T-161, R-119), para el celular: el documento o la sección que cita `Decide:`, en
 * texto y hasta un tope; un diagrama dice que se ve en la PC.
 */
export interface SeDecideCelular {
  /** El título de la sección o del documento; vacío si no tiene. */
  titulo: string
  /** La cita: `modulos/alfa/definicion.md › Alcance`. */
  etiqueta: string
  texto: string
  /** Pasó del tope (en la PC o acá): lo demás se lee en la PC. */
  cortado: boolean
}

/** Lo que se ve en un lugar de la pregunta (T-401). Los sitios, por su dirección: su vista previa está en `citado`. */
export interface LugarCelular {
  maquetas: { nombre: string; archivo: string; falta?: true }[]
  /** `sinPie`: nadie le dio un nombre; va solo al verla entera. */
  capturas: { ruta: string; nombre: string; falta?: true; sinPie?: true }[]
  sitios: string[]
  /** Los scripts por su nombre: se corren en la PC. */
  scripts: string[]
  /** Los documentos y las secciones puestos a la vista (D-491), en texto. */
  secciones?: SeDecideCelular[]
  /** Lo que se puso y no se encontró. */
  faltan?: { nombre: string; cita: string }[]
}

export interface LugaresCelular {
  arriba: LugarCelular
  puntos: LugarCelular[]
  opciones: LugarCelular[]
}

export interface CitadoCelular {
  /**
   * `falta`: la ruta citada ya no está en `docs/diseno/`. `archivo`: relativo a esa carpeta, para verla (T-320); sin él
   * (falta, o una PC de antes) queda solo el nombre.
   */
  maquetas: { nombre: string; falta: boolean; archivo?: string }[]
  /** Las imágenes del proyecto que cita (T-352): su ruta, con la que se piden como las del chat. Falta en una PC de antes. */
  capturas?: string[]
  sitios: SitioCelular[]
}

/** Un sitio citado: la dirección y su sitio; con la vista previa, el título, la descripción y la imagen (`data:`). */
export interface SitioCelular {
  url: string
  sitio: string
  titulo?: string
  descripcion?: string
  imagen?: string
}

/** `GET /api/bandeja`: las preguntas de todos los proyectos, en el orden de la Bandeja de la PC, sin las en pausa. */
export interface BandejaCelular {
  preguntas: PreguntaEntera[]
}

/** Las fotos de una idea, un mensaje o una respuesta: achicadas en el celular (2000 px, JPEG); hasta 5 y 5 MB cada una. */
export const MAXIMO_FOTOS = 5
export const MAXIMO_FOTO_BYTES = 5 * 1024 * 1024
export const FotoCelular = z
  .object({
    mime: z.enum(['image/jpeg', 'image/png', 'image/webp']),
    base64: z
      .string()
      .max(Math.ceil((MAXIMO_FOTO_BYTES * 4) / 3) + 4)
      .regex(/^[A-Za-z0-9+/]+=*$/),
  })
  .strict()
export type FotoCelular = z.infer<typeof FotoCelular>

/** `POST /api/preguntas/:id/:codigo/respuesta`. */
export const PedidoRespuesta = z
  .object({
    pedido: IdPedido,
    huella: z.string().max(64),
    borrador: BorradorCelular,
    /** Aprobar provisionalmente una prueba (D-230). */
    provisional: z.boolean().optional(),
    /** Las fotos que se suman a la respuesta (T-320). */
    fotos: z.array(FotoCelular).max(MAXIMO_FOTOS).optional(),
    /** Quitar las imágenes que ya tenía; sin esto, siguen. */
    sinLasDeAntes: z.boolean().optional(),
    /**
     * «Reemplazar con la mía» (T-338): el usuario vio el archivo que no cuenta y lo quiere pisar. Sin esto la PC no lo
     * pisa, tampoco si lo manda una app de antes, que no lo muestra.
     */
    reemplaza: z.boolean().optional(),
  })
  .strict()
export type PedidoRespuesta = z.infer<typeof PedidoRespuesta>

/**
 * Lo que contesta la PC a una respuesta: guardada (con la pregunta como quedó) o por qué no. `ya-respondida`: alguien
 * la contestó en la PC desde que el celular la leyó; `ya-procesada`: la IA ya la procesó; `no-esta`: ya no está entre
 * las preguntas abiertas; `sin-contar`: hay un archivo de respuesta que no cuenta y no se pidió reemplazarlo (T-338).
 * Una app de antes no conoce este último y muestra su `mensaje`.
 */
export type ResultadoRespuesta =
  | { tipo: 'guardada'; pregunta: PreguntaEntera }
  | {
      tipo: 'no'
      motivo: 'ya-respondida' | 'ya-procesada' | 'no-esta' | 'sin-contar' | 'error'
      mensaje?: string
    }

/** `POST /api/ideas`: lo escrito y sus fotos, en un proyecto (su id) o suelta (null, las ideas del inicio). */
export const PedidoIdea = z
  .object({
    pedido: IdPedido,
    proyecto: z
      .string()
      .regex(/^[0-9a-f]{16}$/)
      .nullable(),
    texto: z.string().max(20_000),
    fotos: z.array(FotoCelular).max(MAXIMO_FOTOS),
  })
  .strict()
export type PedidoIdea = z.infer<typeof PedidoIdea>

/** Lo largo de lo que la app cuenta de un error (T-226): el motivo y el detalle técnico, sin datos de lo escrito. */
export const MAXIMO_ERROR_MENSAJE = 500
export const MAXIMO_ERROR_DETALLE = 4000

/**
 * `POST /api/errores` (T-226): algo que falló en la app del celular, para que quede en el registro del día de la PC y
 * la IA lo lea sin pedir capturas. `donde`, la parte de la app (`bajar la versión`, `pantalla`…); `cuando`, la hora del
 * celular en que pasó (puede llegar más tarde, si la PC no estaba).
 */
export const PedidoError = z
  .object({
    pedido: IdPedido,
    cuando: z.string().max(40),
    donde: z.string().trim().min(1).max(60),
    version: z.string().max(20),
    mensaje: z.string().max(MAXIMO_ERROR_MENSAJE),
    detalle: z.string().max(MAXIMO_ERROR_DETALLE).optional(),
  })
  .strict()
export type PedidoError = z.infer<typeof PedidoError>

/** Lo que contesta la PC: anotado, o de más (pasó el tope por hora y no se anotó; la app no lo reintenta). */
export interface ResultadoErrorCelular {
  tipo: 'anotado' | 'de-mas'
}

export type ResultadoIdeaCelular =
  | { tipo: 'anotada'; codigo: string }
  | { tipo: 'no'; motivo: 'no-esta' | 'error'; mensaje: string }

/** Una idea en la lista del celular (`movil-ideas`): como en la PC, sin la nota. */
export interface IdeaCelular {
  /** `T-12`; en un enlace, su id de Enlaces, que no se muestra. */
  codigo: string
  titulo: string
  de: 'usuario' | 'IA' | 'enlace'
  estado: 'sin-evaluar' | 'aprobada' | 'rechazada' | 'hecha'
  fecha: string | null
  /** El sitio de un enlace para revisar (`github.com`); null en las ideas. */
  sitio: string | null
  /** Lo que recomienda la IA en una sin evaluar (T-320); falta si no dijo nada. */
  conviene?: 'aprobar' | 'rechazar'
  /** Si tiene un comentario tuyo: la IA todavía no lo respondió, o ya lo hizo (T-320). */
  comentada?: 'espera' | 'respondida'
}

/** `GET /api/ideas/:id` (`sueltas`, las del inicio): sin el framework, `sinFramework` y ninguna. */
export interface IdeasCelular {
  ideas: IdeaCelular[]
  sinFramework: boolean
  /** La PC sabe abrir una idea (T-320); una de antes no lo dice y la lista queda solo para mirar. */
  seAbren?: true
}

/** El estado de una idea que se puede decidir: una hecha solo se lee y se comenta. */
export const EstadoDecidible = z.enum(['sin-evaluar', 'aprobada', 'rechazada'])
export type EstadoDecidible = z.infer<typeof EstadoDecidible>

/** `GET /api/ideas/:id/:codigo` (T-320): una idea entera, lo mismo que se ve al abrirla en la PC. */
export interface IdeaEntera {
  codigo: string
  titulo: string
  de: 'usuario' | 'IA' | 'pedido'
  /** «Pedido de Alfa», en un pedido; null en las demás. */
  marca: string | null
  estado: IdeaCelular['estado']
  fecha: string | null
  /** La nota del usuario o lo que escribió la IA, con las marcas de `compartido/notas.ts`; '' si no hay más. */
  texto: string
  /** Las fotos de la nota, achicadas, por su ruta; falta la que no está (y todas en la copia del celular). */
  imagenes: Record<string, string>
  recomendacion: { que: 'aprobar' | 'rechazar'; porque: string } | null
  evaluacion: string | null
  /** Por qué se rechazó; '' si no lo dice. */
  motivo: string
  comentarios: { de: 'usuario' | 'IA'; fecha: string; texto: string }[]
}

/**
 * `POST /api/ideas/:id/:codigo` (T-320): aprobarla, rechazarla o dejarla sin evaluar (`visto`, el estado que tenía al
 * decidir: si en la PC cambió mientras tanto, queda lo de la PC), decir por qué se rechazó o comentarla.
 */
export const PedidoDecidirIdea = z.discriminatedUnion('accion', [
  z
    .object({
      pedido: IdPedido,
      accion: z.literal('estado'),
      estado: EstadoDecidible,
      visto: EstadoDecidible,
    })
    .strict(),
  z.object({ pedido: IdPedido, accion: z.literal('motivo'), motivo: z.string().max(4000) }).strict(),
  z
    .object({ pedido: IdPedido, accion: z.literal('comentar'), texto: z.string().trim().min(1).max(4000) })
    .strict(),
])
export type PedidoDecidirIdea = z.infer<typeof PedidoDecidirIdea>

/** Lo que contesta la PC, con la idea como quedó, sin sus fotos (el celular ya las tiene). */
export type ResultadoDecidirIdea =
  | { tipo: 'hecha'; idea: IdeaEntera }
  | { tipo: 'no'; motivo: 'cambio' | 'no-esta' | 'error'; mensaje: string; idea?: IdeaEntera }

/**
 * Un aviso para el celular (AN-I3, T-14, D-360): lo muestra la app de Iridium del celular, que escucha a la PC en
 * segundo plano. `id` no cambia mientras el aviso siga siendo el mismo: el celular avisa una sola vez cada uno.
 * `abre`: qué se abre al tocarlo.
 */
export interface AvisoCelular {
  id: string
  tipo: 'pregunta' | 'paso' | 'apk'
  titulo: string
  texto: string
  abre:
    | { tipo: 'pregunta'; proyecto: string; codigo: string }
    | { tipo: 'proyecto'; proyecto: string }
    | { tipo: 'apps' }
    | { tipo: 'proyectos' }
}

/** `GET /api/avisos`: lo que hoy merece un aviso. Una PC de antes contesta 404. */
export interface AvisosCelular {
  avisos: AvisoCelular[]
}

/** Un evento de `GET /api/eventos`: qué cambió, para que la app vuelva a pedir solo eso. */
export interface EventoCelular {
  que: 'proyectos'
}

/** Lo que muestra Ajustes › Celular (`movil-emparejar-pc`, `movil-emparejado-pc`). */
/**
 * Bajar la app de Iridium a un celular que todavía no la tiene (T-282, D-372): un QR que abre en el navegador del
 * celular una dirección de la PC que entrega solo ese APK, por la Wi-Fi de la casa, mientras está a la vista.
 */
export type OfertaAppCelular =
  /**
   * El QR a la vista hasta `vence`. `url`: la dirección que lleva (para escribirla si la cámara no lo lee); `version` y
   * `bytes`: los del APK que baja.
   */
  | { tipo: 'ofreciendo'; url: string; version: string; bytes: number; vence: number; qr: boolean[][] }
  /** No se pudo ofrecer: el motivo, para decirlo. */
  | { tipo: 'no'; motivo: string }

export type EstadoCelular =
  /** Mirando la red. */
  | { tipo: 'mirando' }
  /** Sin una red de la casa (Wi-Fi o cable) no se ofrece Emparejar: se dice qué hacer (D-297). */
  | { tipo: 'sin-red' }
  /** Listo para emparejar. `pc`: el nombre de la PC; `problema`: lo que falló la última vez (abrir el servidor). */
  | { tipo: 'listo'; pc: string; problema: string | null }
  /**
   * El código a la vista. `direccion`: la de la PC en la casa, para escribirla en la app; `qr` son los módulos del QR,
   * fila por fila (true, oscuro).
   */
  | { tipo: 'emparejando'; pc: string; direccion: string; codigo: string; vence: number; qr: boolean[][] }
  | {
      tipo: 'emparejado'
      pc: string | null
      direccion: string | null
      celular: CelularEmparejado
      /** Lo que impide que el celular llegue (sin red, no se pudo abrir el servidor); null si nada. */
      problema: string | null
    }

export interface CelularEmparejado {
  nombre: string
  modelo: string | null
  /** ISO. */
  emparejado: string
  /** La última vez que habló con la PC (ISO); null si todavía no. */
  visto: string | null
  /** Si ya habla cifrado (T-208); false, una app de antes de 0.6 que todavía no se puso al día. */
  cifrado: boolean
}

/**
 * Buscar la PC en la red de la casa (T-209, como LocalSend): la app manda esto por UDP a todos (multicast y difusión)
 * al puerto del servidor, con un reto nuevo cada vez; la PC le contesta solo a quien preguntó con `PcEncontrada`.
 */
export const BuscarPc = z
  .object({
    iridium: z.literal('buscar'),
    v: z.literal(1),
    /** 16 a 64 letras al azar: la PC prueba con él que es la del celular emparejado sin decir nada de la clave. */
    reto: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
  })
  .strict()
export type BuscarPc = z.infer<typeof BuscarPc>

export const PcEncontrada = z.object({
  iridium: z.literal('pc'),
  v: z.literal(1),
  /** Donde escucha el servidor del celular (la dirección es la de quien contestó). */
  puerto: z.number().int().min(1).max(65535),
  /** Si muestra un código para emparejar ahora: solo entonces dice su nombre. */
  emparejando: z.boolean(),
  nombre: z.string().max(100).nullable(),
  /**
   * HMAC-SHA256 del reto con la huella de la clave del celular emparejado (hex); null sin celular. La app lo calcula
   * con su clave: si coincide, es su PC y recién entonces le manda la clave.
   */
  prueba: z
    .string()
    .regex(/^[0-9a-f]{64}$/)
    .nullable(),
})
export type PcEncontrada = z.infer<typeof PcEncontrada>

/** El grupo de multicast donde la PC escucha (de la red local: los routers no lo pasan afuera). */
export const GRUPO_BUSCAR = '224.0.0.167'

/**
 * La conversación de un proyecto en el celular (T-267, `movil-chat`; `diseno-tecnico.md` › La conversación de un
 * proyecto): la misma de la ventana de la PC, en texto, con sus pasos en una línea. Las fotos de un mensaje no viajan:
 * se cuentan.
 */
export type EntradaCelular =
  | { tipo: 'yo'; id: string; texto: string; cuando: number | null; fotos: number; archivos: number }
  /**
   * `html`: lo mismo con su formato (T-320), el HTML seguro de la PC; una de antes manda solo el texto. `final`: con él
   * terminó de responder, aunque después siguiera (T-350, R-72).
   */
  | { tipo: 'ia'; id: string; texto: string; html?: string; cuando: number | null; final?: true }
  /** Un paso de la IA («Leyó docs/estado.md»); `vivo`, el que hace ahora. */
  | { tipo: 'paso'; id: string; accion: string; objeto: string | null; vivo: boolean }
  /**
   * Lo que la PC dice en la conversación: la detuviste, un error, sin sesión, sin uso. `clase` (T-350): si fue un resumen
   * o algo que le escribió Iridium a la IA (`iridium`, con cuándo); una de antes no la manda.
   */
  | {
      tipo: 'aviso'
      id: string
      texto: string
      error: boolean
      clase?: 'detenida' | 'error' | 'resumida' | 'nueva' | 'iridium'
      cuando?: number | null
    }
  /** Las preguntas que dejó al terminar el turno. */
  | { tipo: 'preguntas'; id: string; preguntas: { codigo: string; pregunta: string }[] }

/** Un mensaje escrito desde el celular mientras la IA trabajaba: sale solo cuando termina (como «Poner en cola», T-198). */
export interface EnColaCelular {
  id: string
  texto: string
  fotos: number
}

/** `GET /api/conversaciones/:id`: cómo está la conversación del proyecto y sus últimas entradas. */
export interface ConversacionCelular {
  proyecto: ProyectoCelular
  /** `nada`: el proyecto todavía no tiene conversaciones. */
  estado: 'trabajando' | 'terminada' | 'error' | 'nada'
  /** Trabajando: desde cuándo (el último mensaje tuyo); null si no se sabe. */
  desde: number | null
  /** La última vez que se escribió. */
  modificada: number | null
  /** Cuánto contexto lleva, en tokens; null si no se sabe. */
  tokens: number | null
  /** Con qué IA va: «Claude» o «Codex». */
  quien: string
  entradas: EntradaCelular[]
  /** Hay entradas más viejas que no vinieron (se leen en la PC). */
  hayAnteriores: boolean
  cola: EnColaCelular[]
  /** Lo de la cola no salió porque el turno se cortó (Detener o un error): espera que lo mandes o lo saques. */
  colaFrenada: boolean
  /** La PC sabe empezar otra desde el celular (`nueva`, T-320); una Iridium de antes no lo manda y no se ofrece. */
  puedeNueva?: boolean
  /** Con qué IA trabaja y cuáles se pueden elegir (T-320); una Iridium de antes no lo manda y no se ofrece. */
  ia?: IaCelular
  /** Cuánto se usó de la suscripción (T-320); una Iridium de antes no lo manda. */
  uso?: UsoCelular
  /** Con el turno terminado, lo que la IA dejó corriendo y espera para seguir sola, en una línea (T-351). */
  fondo?: string
  /**
   * Lo que trabaja en el proyecto además de esta conversación (T-351): los pasos y encargos que avanzan solos y cuántas
   * IA tuyas más. Falta si nada, en la de un frente y en el chat general.
   */
  tambien?: {
    avances: string[]
    tuyas: number
    /** Los programas de los encargos que corren con su IA apagada (T-440); falta si ninguno. */
    programas?: string[]
  }
  /** Es la de un frente que trabaja en una copia en paralelo (T-320), no la del proyecto. */
  frente?: { clave: string; nombre: string }
}

/** El modelo y el esfuerzo de una conversación en el celular (T-320): lo mismo que el selector de la PC. */
export interface IaCelular {
  /** Los que se pueden elegir hoy, de Claude y de Codex; vacío si la PC todavía no lo sabe. */
  modelos: ModeloIa[]
  /** El id de la conversación (`codex:…` si va con Codex); null, una sin empezar. */
  conversacion: string | null
  /** Con qué trabaja la de ahora. */
  ajuste: AjusteIa
  /** Con qué empieza una nueva: lo preferido en Ajustes › IA. */
  nueva: AjusteIa
}

/** El uso de la suscripción en el celular (T-320): lo mismo que la barra de abajo de la PC. */
export interface UsoCelular {
  claude: UsoSuscripcion | null
  /** Sin Codex, vacío. */
  codex: VentanaCodex[]
  planCodex: string | null
}

/** Cuántas entradas lleva la conversación al celular: al menos las últimas 80, desde el mensaje que empezó ese turno. */
export const ENTRADAS_CELULAR = 80
/** Y a lo sumo estas, si ese turno es muy largo. */
export const ENTRADAS_CELULAR_MAXIMO = 400

/**
 * Una conversación guardada del proyecto, para la lista del reloj (T-267; como la lista de anteriores de la PC, H-17).
 */
export interface AnteriorCelular {
  id: string
  titulo: string
  modificada: number
  /** La empezó Iridium solo (el avance solo o el arranque del período). */
  sola: boolean
  /** Es de una copia en paralelo ya terminada: el nombre de su frente; null si es del proyecto. */
  paralelo: string | null
  /** La IA trabaja ahora en ella. */
  trabajando: boolean
  /** Es la que el celular ve y a la que le escribe: abrirla vuelve a la conversación. */
  actual: boolean
}

/** `GET /api/conversaciones/:id/anteriores`: las conversaciones guardadas del proyecto, la más nueva primero. */
export interface AnterioresCelular {
  conversaciones: AnteriorCelular[]
  /** Los frentes que trabajan ahora en una copia en paralelo (T-320); una Iridium de antes no los manda. */
  frentes?: FrenteEnParalelo[]
}

/** Un frente en paralelo del proyecto (T-320): su conversación está en `/api/conversaciones/:id/frentes/:clave`. */
export interface FrenteEnParalelo {
  clave: string
  nombre: string
  trabajando: boolean
  /** Lo abrió el avance solo: al escribirle pasa a ser tuyo y ya no se cierra solo (D-274). */
  sola: boolean
}

/** `GET /api/conversaciones/:id/anteriores/:conversacion`: otra conversación, para leerla (no se le escribe). */
export interface LeidaCelular {
  id: string
  titulo: string
  modificada: number | null
  quien: string
  /** Las últimas (`ENTRADAS_CELULAR`), desde donde empieza un turno. */
  entradas: EntradaCelular[]
  hayAnteriores: boolean
  /** Fue de una copia en paralelo ya terminada: el nombre de su frente. */
  paralelo: string | null
  /** Se puede seguir desde el celular (`elegir`, T-320): no la de un frente terminado. Una Iridium de antes no lo manda. */
  seSigue?: boolean
}

/** Cómo puede ser el id de una conversación guardada (el de Claude, o con `codex:` delante). */
export const ID_CONVERSACION = /^[A-Za-z0-9:_.-]{1,120}$/

/**
 * `POST /api/conversaciones/:id`. `enviar`: con texto o fotos, un mensaje; vacío, Continuar; con la IA trabajando,
 * va a la cola; con `nueva`, empieza otra conversación (T-320), con `ajuste` si se eligió con qué, y con la IA
 * trabajando no sale. `detener`: frena a la IA. `sacar`: saca `cola` de la cola. `mandar-cola`: manda ya lo que quedó en
 * la cola. `ajustar` (T-320): el modelo y el esfuerzo de `ajuste`, desde el próximo mensaje. `elegir` (T-320): la
 * conversación guardada `conversacion` pasa a ser la del proyecto, también en la PC.
 * Con `/frentes/:clave` al final del camino, lo mismo en la conversación de ese frente en paralelo.
 */
export const PedidoConversacion = z
  .object({
    pedido: IdPedido,
    accion: z.enum(['enviar', 'detener', 'sacar', 'mandar-cola', 'ajustar', 'elegir']),
    texto: z.string().max(20_000).optional(),
    fotos: z.array(FotoCelular).max(MAXIMO_FOTOS).optional(),
    nueva: z.boolean().optional(),
    cola: z.string().max(64).optional(),
    ajuste: z
      .object({ modelo: z.string().min(1).max(200).nullable(), esfuerzo: z.enum(ESFUERZOS).nullable() })
      .strict()
      .optional(),
    conversacion: z.string().regex(ID_CONVERSACION).optional(),
  })
  .strict()
export type PedidoConversacion = z.infer<typeof PedidoConversacion>

export type ResultadoConversacion =
  | { tipo: 'hecho'; conversacion: ConversacionCelular }
  | { tipo: 'no'; motivo: 'no-esta' | 'error'; mensaje: string }

/** Una maqueta de un proyecto en el celular (T-274, `movil-proyecto` › Diseño): para mirarla, nada más. */
export interface MaquetaCelular {
  /** Relativo a `docs/diseno/`: `pantallas/inicio.html`. */
  archivo: string
  nombre: string
  /** `AAAA-MM-DD HH:MM` cuando se pasó al código, o null. */
  enLaApp: string | null
  /** Por qué no se puede mostrar («Falta ../piezas.css»), o null. */
  rota: string | null
  /** Si es de celular (dibuja teléfonos): su miniatura va alta. */
  alta: boolean
  /** Sus otras versiones, en orden: se eligen abajo al abrirla. */
  versiones: { archivo: string; letra: string; descripcion: string | null }[]
}

/** `GET /api/diseno/:id`: las maquetas del proyecto por sección, como `docs/diseno/README.md` › Pantallas. */
export type DisenoCelular =
  | { tipo: 'diseno'; grupos: { seccion: string; maquetas: MaquetaCelular[] }[] }
  | { tipo: 'sin-diseno' }

/**
 * `GET /api/diseno/:id/mini/:archivo` y `…/entera/:archivo`: la imagen de una maqueta, dibujada en la PC (una miniatura
 * chica, o entera a lo ancho para acercarla). `imagen` es null si no se pudo dibujar.
 */
export interface ImagenMaquetaCelular {
  imagen: string | null
}

/** Cómo puede ser el archivo de una maqueta que pide el celular: relativo a `docs/diseno/`, sin salir de ahí. */
export const ARCHIVO_MAQUETA =
  /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[\w\-. /áéíóúñÁÉÍÓÚÑ]{1,200}\.(?:html?|png|jpe?g|webp)$/
