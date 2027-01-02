// Los encargos y los turnos (En paralelo, parte 7; T-339, D-414, `modulos/paralelo/encargos.md`), sin disco: qué lleva
// `encargos.json`, qué le falta a un encargo, quién choca con quién, quién tiene cada turno y qué toca hacer.
// `queToca` mira cómo está todo y contesta los pasos que se pueden dar ya; quien los hace (`app/encargos.ts`) anota lo
// que pasó con las demás funciones, que devuelven los datos nuevos sin tocar los que reciben, y vuelve a preguntar.
import type { EnLaPc } from '../../compartido/turno-usuario'
import { type Cierre, esDeSiempre, leerCierreGuardado } from './cierre'
import { type Completa, leerCompletas } from './completa'
import { CORTA_MS, sueleSerCorta } from './cortas'
import { type Freno, textoDeFreno } from './frenos'
import { type PapeleraSinLugar, porQueNoEntra } from './papelera'
import { compartido, noSeMezcla } from './toca'
import {
  esperaSinElUsuario,
  leerDelUsuario,
  motorQueQuedo,
  type Pausa,
  type TardoArmado,
  type TurnoUsuario,
  trabaPorElUsuario,
} from './turno-usuario'

export type EstadoEncargo = 'cola' | 'trabajando' | 'hecho' | 'frenado' | 'cancelado'
export type FrenadoPor = 'usuario' | 'sin-cerrar' | 'error' | 'colgado'
export type Recurso = 'carpeta' | 'motor' | 'pruebas'
export type TamanoEncargo = 'chico' | 'mediano' | 'grande'

/** Con qué modelo de Claude investiga un encargo de investigación (T-376, D-436). */
export const MODELO_INVESTIGACION = 'sonnet'

/**
 * Lo que espera quien pidió: los turnos, desde cuándo y, si lo pidió `correr`, la orden. Con la carpeta entre los turnos
 * de una orden, la carpeta es solo para ella: se da, se corre y se suelta sola (PA-I29).
 */
export interface Pedido {
  turnos: Recurso[]
  desde: number
  orden?: string
  /** Cuándo lo pidió de verdad, si va en el lugar de uno de antes (`lugar`). */
  pidio?: number
  /** Cuánto dijo que puede tardar la orden, si es más de lo normal (T-408). */
  minutos?: number
  /** La orden mide: corre sin otra al lado (T-464). */
  sola?: true
  /** No se le da la carpeta porque su copia de antes no entra en la papelera (T-382): qué puede hacer el usuario. */
  papelera?: PapeleraSinLugar
}

/** Por qué hay que volver a escribirle a un frente que quedó quieto. */
export interface Aviso {
  por:
    | 'turno'
    | 'programa'
    | 'cerrar'
    | 'negado'
    | 'soltar'
    | 'cerrar-motor'
    | 'duda'
    | 'colgado'
    | 'director'
  detalle?: string
  /** De un programa colgado o que puede estarlo (T-408): por qué se piensa eso, y lo último que escribió. */
  motivo?: string
  final?: string
  /** Terminó una parte: lo de su copia ya está guardado y junto, y recién ahora entra a la carpeta del proyecto. */
  parte?: true
  /** Cómo salió la orden que tuvo la carpeta solo para ella, y si se soltó. */
  quedo?: string
  /** Lo pesado que se copió antes de darle la carpeta, ya dicho en palabras (T-431). */
  pesado?: string
}

/** Lo que tiene que pasar antes de que uno de la cola arranque, además de `despuesDe` (T-441). */
export interface Condiciones {
  /** No antes de esa hora. */
  desde?: number
  /** Con nadie usando ni esperando un turno. */
  filaLibre?: true
  /** Con al menos ese porcentaje de la suscripción sin usar. */
  uso?: number
}

/** Cómo empieza uno que no empezó (T-441): sin esto, por la cola. `ya`: a la fuerza; `mano`: cuando se lo diga el Director. */
export type Arranque = 'ya' | 'mano'

/** Una corrida que terminó con error. */
export interface Falla {
  orden: string
  codigo: number
  cuando: number
}

/** Lo estancado que ya se le dijo al Director (T-463): `de`, cuál era (la hora del pedido o de la falla); `cuando`, al decírselo. */
export interface Dicho {
  de: number
  cuando: number
}

/** Lo que detuvo el Director: desde cuándo y por qué. */
export interface Detencion {
  desde: number
  por: string
}

/** Lo que dice quien deja un encargo. */
export interface Borrador {
  proyecto: string
  /** La carpeta del frente (`docs/modulos/<frente>`). */
  frente: string
  /** Una investigación (T-376): sigue `referencias/investigar.md`, con su modelo y siempre con evaluador. */
  tipo?: 'investigacion'
  titulo: string
  lograr: string
  sabe: string
  comprobar: string
  /** Por qué no lleva evaluador aparte; sin esto, lo lleva. */
  sinEvaluador?: string
  noTocar: string
  /** Rutas relativas al proyecto, como las tres que siguen. */
  cambia: string[]
  trae: string[]
  /** `de`, en la copia; `a`, en el proyecto. */
  entrega: { de: string; a: string }[]
  /**
   * Lo que se arma en el proyecto y no en la copia (una versión jugable; T-387): no se le exige tenerlo en la copia, no se
   * trae y no va a la copia de antes, porque se vuelve a armar.
   */
  arma?: string[]
  /** Archivos del proyecto, dentro de lo que entrega, que hay que borrar al darle la carpeta. Solo los que nombra. */
  borra?: string[]
  /** El documento con los datos de lo que entrega. */
  hoja?: string
  motor: boolean
  tamano: TamanoEncargo
  /** Los encargos que tienen que estar juntados antes. */
  despuesDe: string[]
  condiciones?: Condiciones
}

export interface Encargo extends Borrador {
  id: string
  /** Lo abrió un mensaje del usuario a ese frente: va antes que la cola. */
  delUsuario?: true
  estado: EstadoEncargo
  orden: number
  /** El lugar que le dio el Director entre los de su proyecto (T-463), del 1 en adelante; sin él, por orden de llegada. */
  prioridad?: number
  arranque?: Arranque
  /** El Director lo detuvo solo a él: lo suyo termina y no recibe nada nuevo. */
  detenido?: Detencion
  /**
   * Está en la fila: pidió un turno y su IA se apagó. Va aparte de `estado`, que sigue en `trabajando`: una versión de
   * antes no conoce otro y al leerlo perdería el encargo (D-485).
   */
  enFila?: true
  /** La carpeta de su copia, desde que arrancó hasta que se cierra. */
  copia?: string
  /** Su conversación. */
  chat?: string
  /** Cómo quedó cada archivo del proyecto la última vez que Iridium lo miró o lo llevó, por `clave` (`infra/pesados.ts`). */
  huellas: Record<string, string>
  pide?: Pedido
  /** Desde cuándo esperaba la carpeta cuando se le devolvió para que arregle algo: al volver a pedirla, va en ese lugar. */
  lugar?: number
  avisos: Aviso[]
  /** Las carpetas pesadas que se copian antes de cada turno (T-431): de cuáles ya se le avisó, y lo que falta decirle. */
  pesado?: { dichas: string[]; texto?: string }
  /** Ya se le pidió una vez que cierre o diga qué espera. */
  pidioCierre?: true
  /** Ya se le pidió que suelte porque el usuario abrió su motor. */
  pidioSoltar?: true
  /** Se cortó trabajando: vuelve primero, con su chat y su carpeta. */
  cortado?: true
  /** Las veces que se frenó sin que lo detuviera el usuario. */
  frenos: number
  frenadoPor?: FrenadoPor
  /** Las veces que Iridium le cortó un programa colgado: a la segunda queda frenado (T-408). */
  colgados?: number
  /** Las corridas seguidas que terminaron con error (T-463): una bien, o lo que decida el Director, las borra. */
  fallas?: Falla[]
  /** Desde cuándo lo que quiere correr espera lo que decida el Director (`ESPERA_DECISION_MS`). */
  decide?: number
  /** Lo que ya se le avisó al Director de este, si está estancado. */
  dicho?: { espera?: Dicho; fallas?: Dicho }
  /** Las veces que, ya cerrado, no se pudo juntar. */
  vueltas: number
  /** Cancelado sin conservar lo hecho: falta apartar su rama y limpiar la copia. */
  descartar?: true
  /** Qué quedó, corto: `cierre.hecho`, o el resumen libre de los de antes de PA-I28. */
  resumen?: string
  cierre?: Cierre
  /** Lo que trajo su copia y el encargo no nombraba. */
  fuera?: string[]
  /** Lo mismo, guardado en el proyecto mientras tenía la carpeta: puede ser suyo o de otro, git no lo distingue. */
  mientras?: string[]
  juntado?: number
  /** Ya se contó para las pruebas completas (E-195). */
  enCompleta?: true
  /** Lo último de él que se le contó al chat del proyecto (`novedadesParaElChat`). */
  contado?: string
  historia: { cuando: number; que: string }[]
}

/**
 * La corrida de pruebas que pide el chat del proyecto sin tener la carpeta (T-463): usa una foto de lo guardado en git.
 * Va aparte de `chat`, que mientras tanto puede pedir, usar y soltar la carpeta.
 */
export const CORRIDA = 'corrida'
/** Las pruebas completas que corre Iridium sola cada tantos encargos juntados (E-195), también sobre una foto. */
export const COMPLETA = 'completa'
/** Lo que corre sobre una foto de git, no en una carpeta donde alguien trabaja. */
export const enFoto = (encargo: string) => encargo === CORRIDA || encargo === COMPLETA
/** Lo que no tiene encargo: lo del chat del proyecto y las pruebas completas. */
export const esDelChat = (encargo: string) => encargo === 'chat' || enFoto(encargo)

/** Quién tiene o pide un turno: un encargo, por su id, `chat`, el del proyecto, `corrida`, la que pidió ese chat, o `completa`. */
export interface Quien {
  proyecto: string
  encargo: string
}

export interface Turno {
  que: Recurso
  proyecto: string
  /** El id del encargo, `chat` o `corrida`. */
  encargo: string
  desde: number
  /** `dando`: Iridium está preparando la carpeta; `retenido`: con dueño y sin nadie trabajando. */
  paso: 'dando' | 'dado' | 'retenido'
  /** Las veces que falló darlo. */
  fallos?: number
  /** Cómo estaba la carpeta al darla: el commit y lo que tenía sin guardar. Con eso se sabe qué cambió quien la tuvo. */
  base?: { commit: string; sucios: string[] }
  /** La carpeta, dada para una sola orden de `correr`: se suelta sola al terminar (`porSoltar`). */
  porOrden?: true
  /** Las pruebas, por el lugar de las cortas (T-443). `alargada`: pasó los 3 minutos y cuenta como una larga. */
  corta?: true
  alargada?: true
}

/** Un programa que lanzó Iridium. Se reconoce por su número y su hora de nacimiento: Windows repite los números. */
export interface Programa {
  pid: number
  nacio: number
  hijos: { pid: number; nacio: number }[]
  orden: string
  carpeta: string
  proyecto: string
  encargo: string
  turno: 'motor' | 'pruebas'
  /** El archivo con lo que escribió. */
  salida: string
  /** La orden terminó, aunque haya dejado algo abierto (un `.bat` que abre el editor). */
  ordenTermino?: number
  /** Se cerró todo lo que abrió: ahí se suelta su turno. */
  termino?: number
  codigo?: number
  /** Recibió la carpeta solo para correr, y se suelta al terminar. */
  suelta?: true
  /** Cómo quedó la carpeta al terminar, para decírselo a quien la corrió. */
  solto?: string
  /** Cuánto dijo su IA que puede tardar. */
  minutos?: number
  /** El commit de la foto en la que corre, si la pidió el chat del proyecto sin la carpeta (T-463). */
  foto?: string
  /** Mide: mientras corre no empieza otra (T-464). */
  sola?: true
  /** Ya se avisó que puede estar colgado (T-408). */
  avisado?: number
  /** Iridium lo cortó por colgado: por qué. */
  colgado?: string
  /** Dejó el motor abierto y el usuario espera la PC: ya se pidió que lo cierren (T-472). */
  pidioCerrar?: true
}

/** Lo que esperaron los encargos en la fila un día (T-441), para saber si el tope anda bien. */
export interface DiaDeFila {
  /** «2027-01-01», en la hora de la PC. */
  dia: string
  /** Los topes que hubo. */
  topes: number[]
  /** `largas`: las que pasaron de una hora. */
  encargos: { id: string; esperas: number; ms: number; largas: number }[]
}

/** Algo de la cola que el chat del proyecto todavía no sabe: `corto`, para la línea que lo despierta. */
export interface PorContar {
  proyecto: string
  corto: string
  texto: string
  /** Es cómo terminó la corrida que pidió, no algo de la cola. */
  corrida?: true
  /** Es cómo salieron las pruebas completas (E-195). */
  completa?: true
}

export interface DatosEncargos {
  version: 1
  /** El número del próximo encargo: no se repite aunque se borren los viejos. */
  proximo: number
  encargos: Encargo[]
  turnos: Turno[]
  programas: Programa[]
  /** Lo que espera el chat de cada proyecto, que no tiene encargo donde anotarlo. `foto`: es una `CORRIDA`; con
   * `commit`, el que se prueba, es la `COMPLETA`. */
  pedidosChat: (Pedido & { proyecto: string; foto?: true; commit?: string })[]
  /**
   * Las veces seguidas que se despertó al chat de cada proyecto sin que se cerrara un encargo (D-416). `carpeta`: el turno
   * por el que ya se lo despertó; `avisado`: ya se le dijo al usuario que no se lo despierta más; `detenido`: lo
   * detuvo el usuario y todavía no le escribió.
   */
  despertares: {
    proyecto: string
    seguidos: number
    carpeta?: number
    avisado?: true
    detenido?: true
  }[]
  /** Los proyectos con la cola frenada (Frenar todo, PA-20): no empieza ni sigue nada hasta que el usuario la reanude. */
  frenadas?: string[]
  /** Los proyectos con la cola detenida por el Director. `quieta`: ya se vio que no quedaba nada corriendo. */
  detenidas?: (Detencion & { proyecto: string; quieta?: true })[]
  /** Con cuántos encargos a medias en la fila no se abre otro; sin él, `TOPE_INICIAL`. */
  tope?: number
  registroFila?: DiaDeFila[]
  /** El Director pidió poner la versión nueva de Iridium: al volver a abrir se le cuenta cómo salió. */
  versionPedida?: { proyecto: string; desde: number; commit: string }
  porContar?: PorContar[]
  /** La cuenta de las pruebas completas de cada proyecto que las pide (E-195). */
  completas?: Completa[]
  /** El turno del usuario con la PC, pedido o en la mano (T-472). Una versión de antes no lo conoce y no frena por él. */
  usuario?: TurnoUsuario
  /** Los ratos en que la tuvo o la esperó: no cuentan como espera de los demás. */
  pausas?: Pausa[]
  tardaron?: TardoArmado[]
}

export const SIN_ENCARGOS: DatosEncargos = {
  version: 1,
  proximo: 1,
  encargos: [],
  turnos: [],
  programas: [],
  pedidosChat: [],
  despertares: [],
}

/** Con cuántos frenos no se lo lanza más. */
export const MAXIMO_FRENOS = 2
/** Cuántas veces se le devuelve uno cerrado que no se pudo juntar; a la siguiente, queda frenado. */
export const MAXIMO_VUELTAS = 3
/** Con cuántos a medias en la fila no se abre otro (D-478). */
export const TOPE_INICIAL = 3
export const TOPE_MAXIMO = 20
/** Una espera larga, para el registro de la fila y para avisarle al Director. */
export const ESPERA_LARGA_MS = 60 * 60_000
/** Con cuántas corridas seguidas con error la próxima espera lo que decida el Director (T-463). */
export const MAXIMO_FALLAS = 2
/** Cuánto lo espera: después corre igual, para que nada quede trabado si el Director no está. */
export const ESPERA_DECISION_MS = 10 * 60_000
/** Cuántos días se guarda el registro de la fila: lo mismo que los terminados. */
const DIAS_DE_FILA = 30
/** Cuánto se guardan los terminados. */
export const GUARDAR_MS = 30 * 24 * 60 * 60_000

const RECURSOS: readonly Recurso[] = ['carpeta', 'motor', 'pruebas']
const ESTADOS: readonly EstadoEncargo[] = ['cola', 'trabajando', 'hecho', 'frenado', 'cancelado']
const TAMANOS: readonly TamanoEncargo[] = ['chico', 'mediano', 'grande']

// ── Leer y escribir ──────────────────────────────────────────────────────────────────────────────────────────────

type Suelto = Record<string, unknown>
const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== ''
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const lista = (v: unknown): Suelto[] =>
  Array.isArray(v) ? v.filter((x): x is Suelto => !!x && typeof x === 'object') : []
const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter(esTexto) : [])
const texto = (v: unknown): string => (typeof v === 'string' ? v : '')
const cuenta = (v: unknown): number => (esNumero(v) && v > 0 ? Math.floor(v) : 0)
const uno = <T extends string>(v: unknown, de: readonly T[]): T | null =>
  de.includes(v as T) ? (v as T) : null

function leerPedido(v: unknown): Pedido | null {
  const p = v as Suelto | undefined
  if (!p || typeof p !== 'object' || !esNumero(p.desde)) return null
  const turnos = RECURSOS.filter((r) => textos(p.turnos).includes(r))
  if (!turnos.length) return null
  const papelera = leerSinLugar(p.papelera)
  return {
    turnos,
    desde: p.desde,
    ...(esTexto(p.orden) ? { orden: p.orden } : {}),
    ...(esNumero(p.pidio) ? { pidio: p.pidio } : {}),
    ...(cuenta(p.minutos) ? { minutos: cuenta(p.minutos) } : {}),
    ...(p.sola === true ? { sola: true as const } : {}),
    ...(papelera ? { papelera } : {}),
  }
}

function leerSinLugar(v: unknown): PapeleraSinLugar | null {
  const p = v as Suelto | undefined
  if (!p || typeof p !== 'object' || !esNumero(p.pide) || !esNumero(p.tope)) return null
  return {
    pide: p.pide,
    tope: p.tope,
    borrar: textos(p.borrar),
    ...(textos(p.mirar).length ? { mirar: textos(p.mirar) } : {}),
    ...(esNumero(p.sola) ? { sola: p.sola } : {}),
  }
}

function leerDetencion(v: unknown): Detencion | null {
  const x = v as Suelto | undefined
  return x && typeof x === 'object' && esNumero(x.desde) ? { desde: x.desde, por: texto(x.por) } : null
}

function leerCondicionesGuardadas(v: unknown): Condiciones | null {
  const c = v as Suelto | undefined
  if (!c || typeof c !== 'object') return null
  return sinVacias({
    ...(esNumero(c.desde) ? { desde: c.desde } : {}),
    ...(c.filaLibre === true ? { filaLibre: true as const } : {}),
    ...(cuenta(c.uso) ? { uso: cuenta(c.uso) } : {}),
  })
}

function leerDicho(v: unknown): Dicho | null {
  const x = v as Suelto | undefined
  return x && typeof x === 'object' && esNumero(x.de) && esNumero(x.cuando)
    ? { de: x.de, cuando: x.cuando }
    : null
}

/** Lo que dice si está estancado (T-463); uno de antes no lo trae. */
function leerEstancado(c: Suelto): Pick<Encargo, 'fallas' | 'decide' | 'dicho'> {
  const fallas = lista(c.fallas).flatMap((f) =>
    esTexto(f.orden) && esNumero(f.codigo) && esNumero(f.cuando)
      ? [{ orden: f.orden, codigo: f.codigo, cuando: f.cuando }]
      : [],
  )
  const dicho = (c.dicho && typeof c.dicho === 'object' ? c.dicho : {}) as Suelto
  const [espera, deFallas] = [leerDicho(dicho.espera), leerDicho(dicho.fallas)]
  return {
    ...(fallas.length ? { fallas } : {}),
    ...(esNumero(c.decide) ? { decide: c.decide } : {}),
    ...(espera || deFallas
      ? { dicho: { ...(espera ? { espera } : {}), ...(deFallas ? { fallas: deFallas } : {}) } }
      : {}),
  }
}

const sinVacias = (c: Condiciones | undefined): Condiciones | null =>
  c && (c.desde !== undefined || c.filaLibre || c.uso) ? c : null

function leerEncargo(c: Suelto): Encargo | null {
  const estado = uno(c.estado, ESTADOS)
  if (![c.id, c.proyecto, c.frente].every(esTexto) || !estado) return null
  const huellas: Record<string, string> = {}
  if (c.huellas && typeof c.huellas === 'object')
    for (const [k, v] of Object.entries(c.huellas)) if (esTexto(v)) huellas[k] = v
  const e: Encargo = {
    id: c.id as string,
    proyecto: c.proyecto as string,
    frente: c.frente as string,
    titulo: texto(c.titulo),
    lograr: texto(c.lograr),
    sabe: texto(c.sabe),
    comprobar: texto(c.comprobar),
    noTocar: texto(c.noTocar),
    cambia: textos(c.cambia),
    trae: textos(c.trae),
    entrega: lista(c.entrega).flatMap((x) => (esTexto(x.de) && esTexto(x.a) ? [{ de: x.de, a: x.a }] : [])),
    motor: c.motor === true,
    tamano: uno(c.tamano, TAMANOS) ?? 'mediano',
    despuesDe: textos(c.despuesDe),
    estado,
    orden: esNumero(c.orden) ? c.orden : 0,
    huellas,
    avisos: lista(c.avisos).flatMap((a): Aviso[] => {
      const por = uno(a.por, [
        'turno',
        'programa',
        'cerrar',
        'negado',
        'soltar',
        'cerrar-motor',
        'duda',
        'colgado',
        'director',
      ] as const)
      return por
        ? [
            {
              por,
              ...(esTexto(a.detalle) ? { detalle: a.detalle } : {}),
              ...(a.parte === true ? { parte: true as const } : {}),
              ...(esTexto(a.quedo) ? { quedo: a.quedo } : {}),
              ...(esTexto(a.pesado) ? { pesado: a.pesado } : {}),
              ...(esTexto(a.motivo) ? { motivo: a.motivo } : {}),
              ...(esTexto(a.final) ? { final: a.final } : {}),
            },
          ]
        : []
    }),
    frenos: cuenta(c.frenos),
    vueltas: cuenta(c.vueltas),
    historia: lista(c.historia).flatMap((h) =>
      esNumero(h.cuando) && esTexto(h.que) ? [{ cuando: h.cuando, que: h.que }] : [],
    ),
  }
  if (esTexto(c.hoja)) e.hoja = c.hoja
  if (textos(c.arma).length) e.arma = textos(c.arma)
  if (textos(c.borra).length) e.borra = textos(c.borra)
  const pesado = c.pesado as Suelto | undefined
  if (pesado && typeof pesado === 'object' && textos(pesado.dichas).length)
    e.pesado = { dichas: textos(pesado.dichas), ...(esTexto(pesado.texto) ? { texto: pesado.texto } : {}) }
  if (esTexto(c.copia)) e.copia = c.copia
  if (esTexto(c.chat)) e.chat = c.chat
  if (c.tipo === 'investigacion') e.tipo = 'investigacion'
  if (esTexto(c.sinEvaluador)) e.sinEvaluador = c.sinEvaluador
  if (esTexto(c.resumen)) e.resumen = c.resumen
  const cierre = leerCierreGuardado(c.cierre)
  if (cierre) e.cierre = cierre
  const fuera = textos(c.fuera)
  if (fuera.length) e.fuera = fuera
  const mientras = textos(c.mientras)
  if (mientras.length) e.mientras = mientras
  if (esNumero(c.juntado)) e.juntado = c.juntado
  if (c.enCompleta === true) e.enCompleta = true
  if (esTexto(c.contado)) e.contado = c.contado
  if (c.delUsuario === true) e.delUsuario = true
  if (c.pidioCierre === true) e.pidioCierre = true
  if (c.pidioSoltar === true) e.pidioSoltar = true
  if (c.cortado === true) e.cortado = true
  if (c.descartar === true) e.descartar = true
  if (cuenta(c.colgados)) e.colgados = cuenta(c.colgados)
  const pide = leerPedido(c.pide)
  if (pide) e.pide = pide
  if (esNumero(c.lugar)) e.lugar = c.lugar
  if (cuenta(c.prioridad)) e.prioridad = cuenta(c.prioridad)
  const condiciones = leerCondicionesGuardadas(c.condiciones)
  if (condiciones) e.condiciones = condiciones
  const arranque = uno(c.arranque, ['ya', 'mano'] as const)
  if (arranque) e.arranque = arranque
  const detenido = leerDetencion(c.detenido)
  if (detenido) e.detenido = detenido
  if (c.enFila === true && pide) e.enFila = true
  Object.assign(e, leerEstancado(c))
  if (estado === 'frenado')
    e.frenadoPor = uno(c.frenadoPor, ['usuario', 'sin-cerrar', 'error', 'colgado'] as const) ?? 'error'
  return e
}

/**
 * `encargos.json`; lo que no se entiende de una entrada la deja afuera. Un archivo que no es JSON tira. Una carpeta
 * cuyo encargo ya no está pasa al chat del proyecto: nunca queda sin quien la suelte.
 */
export function leerEncargos(contenido: string): DatosEncargos {
  const j = JSON.parse(contenido.replace(/^\uFEFF/, '')) as Suelto
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('encargos.json no es un objeto')
  const encargos: Encargo[] = []
  for (const c of lista(j.encargos)) {
    const e = leerEncargo(c)
    if (e && !encargos.some((x) => x.id === e.id)) encargos.push(e)
  }
  const programas: Programa[] = []
  for (const p of lista(j.programas)) {
    const turno = uno(p.turno, ['motor', 'pruebas'] as const)
    if (!turno || !esNumero(p.pid) || !esNumero(p.nacio)) continue
    if (![p.orden, p.carpeta, p.proyecto, p.encargo].every(esTexto)) continue
    programas.push({
      pid: p.pid,
      nacio: p.nacio,
      hijos: lista(p.hijos).flatMap((h) =>
        esNumero(h.pid) && esNumero(h.nacio) ? [{ pid: h.pid, nacio: h.nacio }] : [],
      ),
      orden: p.orden as string,
      carpeta: p.carpeta as string,
      proyecto: p.proyecto as string,
      encargo: p.encargo as string,
      turno,
      salida: texto(p.salida),
      ...(esNumero(p.ordenTermino) ? { ordenTermino: p.ordenTermino } : {}),
      ...(esNumero(p.termino) ? { termino: p.termino } : {}),
      ...(esNumero(p.codigo) ? { codigo: p.codigo } : {}),
      ...(p.suelta === true ? { suelta: true as const } : {}),
      ...(esTexto(p.solto) ? { solto: p.solto } : {}),
      ...(cuenta(p.minutos) ? { minutos: cuenta(p.minutos) } : {}),
      ...(p.sola === true ? { sola: true as const } : {}),
      ...(esTexto(p.foto) ? { foto: p.foto } : {}),
      ...(esNumero(p.avisado) ? { avisado: p.avisado } : {}),
      ...(esTexto(p.colgado) ? { colgado: p.colgado } : {}),
      ...(p.pidioCerrar === true ? { pidioCerrar: true as const } : {}),
    })
  }
  const turnos: Turno[] = []
  for (const t of lista(j.turnos)) {
    const que = uno(t.que, RECURSOS)
    const paso = uno(t.paso, ['dando', 'dado', 'retenido'] as const) ?? 'retenido'
    if (!que || !esTexto(t.proyecto) || !esTexto(t.encargo) || !esNumero(t.desde)) continue
    const nuevo: Turno = { que, proyecto: t.proyecto, encargo: t.encargo, desde: t.desde, paso }
    if (cuenta(t.fallos)) nuevo.fallos = cuenta(t.fallos)
    const base = t.base as Suelto | undefined
    if (base && esTexto(base.commit)) nuevo.base = { commit: base.commit, sucios: textos(base.sucios) }
    if (que === 'carpeta' && t.porOrden === true) nuevo.porOrden = true
    if (que === 'pruebas' && t.corta === true) nuevo.corta = true
    if (que === 'pruebas' && t.alargada === true) nuevo.alargada = true
    if (!esDelChat(nuevo.encargo) && !encargos.some((e) => e.id === nuevo.encargo)) {
      if (que !== 'carpeta') continue
      nuevo.encargo = 'chat'
      nuevo.paso = 'retenido'
      delete nuevo.porOrden
    }
    // De las pruebas puede haber dos del mismo proyecto: una corta al lado de una larga.
    const otro = turnos.some(
      (x) => mismoTurno(x, que, nuevo.proyecto) && (que !== 'pruebas' || esDe(x, nuevo)),
    )
    if (!otro) turnos.push(nuevo)
  }
  const mayor = Math.max(0, ...encargos.map((e) => Number(/^E-(\d+)$/.exec(e.id)?.[1] ?? 0)))
  return {
    version: 1,
    proximo: Math.max(mayor + 1, cuenta(j.proximo)),
    encargos,
    turnos,
    programas,
    pedidosChat: lista(j.pedidosChat).flatMap((p) => {
      const pedido = leerPedido(p)
      return pedido && esTexto(p.proyecto)
        ? [
            {
              ...pedido,
              proyecto: p.proyecto,
              ...(p.foto === true ? { foto: true as const } : {}),
              ...(esTexto(p.commit) ? { commit: p.commit } : {}),
            },
          ]
        : []
    }),
    despertares: lista(j.despertares).flatMap((x) =>
      esTexto(x.proyecto)
        ? [
            {
              proyecto: x.proyecto,
              seguidos: cuenta(x.seguidos),
              ...(esNumero(x.carpeta) ? { carpeta: x.carpeta } : {}),
              ...(x.avisado === true ? { avisado: true as const } : {}),
              ...(x.detenido === true ? { detenido: true as const } : {}),
            },
          ]
        : [],
    ),
    ...(textos(j.frenadas).length ? { frenadas: textos(j.frenadas) } : {}),
    ...leerCola(j),
    ...leerDelUsuario(j),
  }
}

/** Lo que dejó el Director sobre la cola (T-441); un archivo de antes no lo trae. */
function leerCola(j: Suelto): Partial<DatosEncargos> {
  const detenidas = lista(j.detenidas).flatMap((x) => {
    const detencion = leerDetencion(x)
    return detencion && esTexto(x.proyecto)
      ? [{ proyecto: x.proyecto, ...detencion, ...(x.quieta === true ? { quieta: true as const } : {}) }]
      : []
  })
  const registroFila = lista(j.registroFila).flatMap((x) =>
    esTexto(x.dia)
      ? [
          {
            dia: x.dia,
            topes: Array.isArray(x.topes) ? x.topes.filter(esNumero) : [],
            encargos: lista(x.encargos).flatMap((e) =>
              esTexto(e.id)
                ? [{ id: e.id, esperas: cuenta(e.esperas), ms: cuenta(e.ms), largas: cuenta(e.largas) }]
                : [],
            ),
          },
        ]
      : [],
  )
  const porContar = lista(j.porContar).flatMap((x) =>
    esTexto(x.proyecto) && esTexto(x.corto) && esTexto(x.texto)
      ? [
          {
            proyecto: x.proyecto,
            corto: x.corto,
            texto: x.texto,
            ...(x.corrida === true ? { corrida: true as const } : {}),
            ...(x.completa === true ? { completa: true as const } : {}),
          },
        ]
      : [],
  )
  const v = j.versionPedida as Suelto | undefined
  const completas = leerCompletas(j.completas)
  return {
    ...(completas.length ? { completas } : {}),
    ...(detenidas.length ? { detenidas } : {}),
    ...(cuenta(j.tope) ? { tope: Math.min(cuenta(j.tope), TOPE_MAXIMO) } : {}),
    ...(registroFila.length ? { registroFila } : {}),
    ...(v && typeof v === 'object' && esTexto(v.proyecto) && esNumero(v.desde)
      ? { versionPedida: { proyecto: v.proyecto, desde: v.desde, commit: texto(v.commit) } }
      : {}),
    ...(porContar.length ? { porContar } : {}),
  }
}

export function escribirEncargos(d: DatosEncargos): string {
  return `${JSON.stringify(d, null, 2)}\n`
}

// ── Qué le falta a un encargo ────────────────────────────────────────────────────────────────────────────────────

/** Por qué una ruta no sirve, o null. Que no pase por un enlace que salga del proyecto lo mira el disco (PA-I14). */
export function problemaDeRuta(ruta: string): string | null {
  const r = ruta.trim().replace(/\\/g, '/')
  if (r === '' || r === '.' || r === './')
    return 'una ruta vacía o el proyecto entero no dicen qué es: nombra la carpeta o el archivo'
  const partes = r.replace(/\/+$/, '').split('/')
  if (r.startsWith('/') || r.includes(':') || partes.includes('..'))
    return `«${ruta}» tiene que ser relativa a la carpeta del proyecto, sin «..»`
  if (/[*?"<>|]/.test(r))
    return `«${ruta}» lleva comodines o símbolos que Windows no admite: nombra la carpeta`
  // Windows ignora los puntos y espacios del final: «.git.» es «.git», y «GIT~1» es su nombre corto.
  if (partes.some((p) => /^(?:\.git|git~\d+)$/i.test(p.replace(/[. ]+$/, ''))))
    return `«${ruta}» está dentro de .git, que no se toca`
  if (partes.some((p) => p !== '.' && /[. ]$/.test(p)))
    return `«${ruta}» tiene una parte que termina en punto o espacio, y Windows la lee como otra`
  return null
}

/** Una ruta pareja: con `/`, sin la barra final ni partes de más. */
export const limpia = (ruta: string): string =>
  ruta
    .trim()
    .replace(/\\/g, '/')
    .split('/')
    .filter((p) => p !== '' && p !== '.')
    .join('/')

/** El borrador con sus rutas parejas: `/`, sin la barra final ni repetidas. */
export function emparejar(b: Borrador): Borrador {
  const rutas = (l: readonly string[]) => [...new Set(l.map(limpia))]
  const { arma = [], borra = [], condiciones, ...lo } = b
  const conCondiciones = sinVacias(condiciones)
  // Si dejó de entregar esa carpeta, tampoco se borra nada de ella.
  const borrar = rutas(borra).filter((r) => b.entrega.some((x) => estaEn(r, limpia(x.a))))
  return {
    ...lo,
    titulo: b.titulo.trim(),
    cambia: rutas(b.cambia),
    trae: rutas(b.trae),
    entrega: b.entrega.map((x) => ({ de: limpia(x.de), a: limpia(x.a) })),
    ...(arma.length ? { arma: rutas(arma) } : {}),
    ...(borrar.length ? { borra: borrar } : {}),
    ...(b.hoja ? { hoja: limpia(b.hoja) } : {}),
    despuesDe: [...new Set(b.despuesDe)],
    ...(conCondiciones ? { condiciones: conCondiciones } : {}),
  }
}

/**
 * Lo que le falta o está mal en un encargo, una línea por cosa; vacío si se puede dejar. `id`: el que ya existe, al
 * cambiarlo.
 */
export function faltaEnEncargo(b: Borrador, d: DatosEncargos, id?: string): string[] {
  const falta: string[] = []
  if (!b.frente.trim()) falta.push('Falta de qué frente es')
  if (!b.titulo.trim()) falta.push('Falta el título')
  if (!b.lograr.trim()) falta.push('Falta qué lograr')
  if (!b.comprobar.trim()) falta.push('Falta cómo se comprueba')
  const arma = (b.arma ?? []).map(limpia)
  if (!b.cambia.length && !b.entrega.length && !arma.length)
    falta.push('Falta qué archivos o carpetas cambia: con eso se sabe con quién choca')
  if (b.tipo === 'investigacion' && b.sinEvaluador)
    falta.push('Una investigación siempre la mira un evaluador aparte: saca `sinEvaluador`')
  const rutas = [
    ...b.cambia,
    ...b.trae,
    ...b.entrega.flatMap((x) => [x.de, x.a]),
    ...(b.arma ?? []),
    ...(b.borra ?? []),
    ...(b.hoja ? [b.hoja] : []),
  ]
  for (const r of new Set(rutas)) {
    const p = problemaDeRuta(r)
    if (p) falta.push(p)
  }
  if (b.entrega.length && !b.hoja)
    falta.push('Entrega archivos: falta la hoja, el documento con los datos de lo que entrega')
  const destinos = b.entrega.map((x) => limpia(x.a))
  destinos.forEach((a, i) => {
    if (destinos.slice(0, i).some((o) => enComun([o], [a]).length > 0))
      falta.push(`Dos entregas van a parar al mismo lugar: «${a}»`)
  })
  for (const a of destinos)
    if (arma.some((r) => clave(r) === clave(a)))
      falta.push(`«${a}» no puede entregarse y armarse en el proyecto a la vez: va en uno de los dos`)
  for (const otro of b.despuesDe) {
    const e = d.encargos.find((x) => x.id === otro)
    if (!e || !mismoProyecto(e.proyecto, b.proyecto))
      falta.push(`Espera a ${otro}, que no es un encargo de este proyecto`)
    else if (e.estado === 'cancelado') falta.push(`Espera a ${otro}, que se canceló`)
    else if (id && dependeDe(d, otro, id)) falta.push(`Espera a ${otro}, que a su vez espera a este`)
  }
  return falta
}

/** Si `id` espera a `aQuien`, directo o por otros (o es él mismo). */
function dependeDe(d: DatosEncargos, id: string, aQuien: string, vistos = new Set<string>()): boolean {
  if (id === aQuien) return true
  if (vistos.has(id)) return false
  vistos.add(id)
  return d.encargos.find((e) => e.id === id)?.despuesDe.some((o) => dependeDe(d, o, aQuien, vistos)) ?? false
}

// ── Mirar los datos ──────────────────────────────────────────────────────────────────────────────────────────────

/** Para comparar rutas sin mirar barras ni mayúsculas. Las `huellas` van por ella. */
export const clave = (ruta: string): string => ruta.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()

/** Si una ruta es esa otra o está adentro. */
export const estaEn = (ruta: string, donde: string): boolean =>
  `${clave(ruta)}/`.startsWith(`${clave(donde)}/`)

/** Si un archivo de un destino que se entrega es de algo que se arma en el proyecto adentro de él: no se lleva ni se trae. */
export const seArmaDentro = (archivo: string, destino: string, arma: readonly string[] = []): boolean =>
  arma.some((r) => estaEn(r, destino) && estaEn(archivo, r))

/** Si dos rutas de proyecto son la misma, sin mirar barras ni mayúsculas. */
export function mismoProyecto(a: string, b: string): boolean {
  return clave(a) === clave(b)
}

export const mismoFrente = (a: Encargo, b: Encargo) =>
  mismoProyecto(a.proyecto, b.proyecto) && clave(a.frente) === clave(b.frente)

/** Cuántas pruebas largas corren a la vez, de proyectos distintos (D-486): con más, fallan por tiempo y se llena la
 * memoria. Aparte va una corta, una sola en toda la PC (T-443). */
const PRUEBAS_A_LA_VEZ = 2

/** La carpeta y las pruebas son de a una por proyecto; el motor, uno en toda la PC. */
function mismoTurno(t: Apartado, que: Recurso, proyecto: string): boolean {
  return t.que === que && (que === 'motor' || mismoProyecto(t.proyecto, proyecto))
}

/** Quién no deja darle ese turno a uno de `proyecto`: el que ya lo tiene o, con las pruebas, otros proyectos que llenan el
 * tope. Una corta no cuenta: va en su propio lugar. */
export function quienLoOcupa<T extends Apartado>(
  ocupan: readonly T[],
  que: Recurso,
  proyecto: string,
): T | undefined {
  if (que !== 'pruebas') return ocupan.find((t) => mismoTurno(t, que, proyecto))
  const largas = lasPruebas(ocupan).filter((t) => !t.corta)
  return (
    largas.find((t) => mismoTurno(t, que, proyecto)) ??
    (largas.length >= PRUEBAS_A_LA_VEZ ? largas[0] : undefined)
  )
}

/** Quienes tienen las pruebas, una vez cada uno: lo guardado para uno que ya las recibió no es otra corrida. */
function lasPruebas<T extends Apartado>(ocupan: readonly T[]): T[] {
  const unas = new Map<string, T>()
  for (const t of ocupan) {
    const k = `${clave(t.proyecto)}|${t.encargo}`
    if (t.que === 'pruebas' && !unas.has(k)) unas.set(k, t)
  }
  return [...unas.values()]
}

/**
 * Si entra una corta (T-443): hay una sola en toda la PC y, con las que se alargaron, nunca más de dos corridas de un
 * proyecto ni más de tres en total.
 */
export function hayLugarCorto(ocupan: readonly Apartado[], proyecto: string): boolean {
  const todas = lasPruebas(ocupan)
  return (
    !todas.some((t) => t.corta) &&
    todas.length <= PRUEBAS_A_LA_VEZ &&
    todas.filter((t) => mismoProyecto(t.proyecto, proyecto)).length < 2
  )
}

const esDe = (x: { proyecto: string; encargo: string }, q: Quien) =>
  x.encargo === q.encargo && mismoProyecto(x.proyecto, q.proyecto)

export const quienEs = (e: Encargo): Quien => ({ proyecto: e.proyecto, encargo: e.id })

/** Todo lo que cambia en el proyecto: lo que dice, los destinos de lo que entrega y lo que arma ahí. */
export function loQueCambia(e: Pick<Borrador, 'cambia' | 'entrega' | 'arma'>): string[] {
  return [...new Set([...e.cambia, ...e.entrega.map((x) => x.a), ...(e.arma ?? [])].map(limpia))]
}

/**
 * Lo que dos encargos cambian y no se puede mezclar (D-415): un nivel, un modelo, una textura, o cualquier cosa que uno
 * entregue o arme en el proyecto (git no la guarda). El código no cuenta: van a la vez y se junta al final. `deAUno` dice qué carpetas son de
 * lo pesado (`claveDeRuta`); sin él, solo cuentan los archivos.
 */
export function sePisan(
  a: Pick<Borrador, 'proyecto' | 'cambia' | 'entrega' | 'arma'>,
  b: Pick<Borrador, 'cambia' | 'entrega' | 'arma'>,
  deAUno?: ReadonlySet<string>,
): string[] {
  const entregan = [
    ...[...a.entrega, ...b.entrega].map((x) => x.a),
    ...(a.arma ?? []),
    ...(b.arma ?? []),
  ].map((r) => clave(limpia(r)))
  return enComun(loQueCambia(a), loQueCambia(b)).filter((r) => {
    const k = clave(r)
    return (
      noSeMezcla(r) ||
      entregan.some((d) => k === d || k.startsWith(`${d}/`)) ||
      deAUno?.has(claveDeRuta(a.proyecto, r)) === true
    )
  })
}

export const claveDeRuta = (proyecto: string, ruta: string): string => `${clave(proyecto)}|${clave(ruta)}`

/** Lo que comparten dos listas de rutas, sin mirar mayúsculas (en Windows son el mismo archivo). */
export function enComun(a: readonly string[], b: readonly string[]): string[] {
  const comun = new Set(compartido(a.map(clave), b.map(clave)))
  return [...new Map([...a, ...b].filter((r) => comun.has(clave(r))).map((r) => [clave(r), r])).values()]
}

/** Terminado del todo: juntado, o cancelado sin nada por ordenar. Deja pasar al siguiente de su frente. */
export function terminado(e: Encargo): boolean {
  return e.estado === 'hecho' ? e.juntado !== undefined : e.estado === 'cancelado' && !e.pide && !e.descartar
}

/** Arrancó y no terminó del todo: lo suyo todavía puede pisarse con lo de otro. */
export function enMarcha(e: Encargo): boolean {
  return !terminado(e) && (e.estado !== 'cola' || e.copia !== undefined || e.cortado === true)
}

/** El encargo que continúa un mensaje del usuario a ese frente, o null si hay que abrirle uno. */
export function abiertoDe(d: DatosEncargos, proyecto: string, frente: string): Encargo | null {
  return (
    d.encargos.find(
      (e) =>
        mismoProyecto(e.proyecto, proyecto) &&
        clave(e.frente) === clave(frente) &&
        enMarcha(e) &&
        (e.estado === 'trabajando' || e.estado === 'frenado' || e.estado === 'cola'),
    ) ?? null
  )
}

/** Los turnos que tiene alguien. */
export function turnosDe(d: DatosEncargos, q: Quien): Turno[] {
  return d.turnos.filter((t) => esDe(t, q))
}

/** Los programas de alguien que siguen abiertos, aunque su orden haya terminado. */
export const vivos = (d: DatosEncargos, q: Quien): Programa[] =>
  d.programas.filter((p) => esDe(p, q) && p.termino === undefined)

/** Los que todavía corren su orden: por ellos sí se espera. */
export const corriendo = (d: DatosEncargos, q: Quien): Programa[] =>
  vivos(d, q).filter((p) => p.ordenTermino === undefined)

/** Lo que corre con ese turno, el motor o las pruebas: la carpeta la usa su IA, no un programa. */
export const programaDelTurno = (d: DatosEncargos, t: Turno): Programa | undefined =>
  d.programas.find((p) => p.termino === undefined && p.turno === t.que && esDe(p, t))

const quienLoPidio = (p: DatosEncargos['pedidosChat'][number]): string =>
  p.commit ? COMPLETA : p.foto ? CORRIDA : 'chat'

const esSuPedido = (p: DatosEncargos['pedidosChat'][number], q: Quien) =>
  mismoProyecto(p.proyecto, q.proyecto) && quienLoPidio(p) === q.encargo

export const pedidoDe = (d: DatosEncargos, q: Quien): Pedido | undefined =>
  esDelChat(q.encargo)
    ? d.pedidosChat.find((p) => esSuPedido(p, q))
    : d.encargos.find((e) => e.id === q.encargo)?.pide

// ── Qué toca hacer ───────────────────────────────────────────────────────────────────────────────────────────────

/** El motor o las pruebas, guardados para alguien que está por recibirlos. No se anota: si Iridium se cierra, se va. */
export interface Apartado extends Quien {
  que: Recurso
  /** Le toca a una medida, que solo espera a que termine lo que corre: nadie empieza otra orden (T-464). */
  sola?: true
  /** Por el lugar de las cortas (T-443). */
  corta?: true
}

/** Cuánto se le guarda el motor o las pruebas a quien solo espera algo corto: que él o el chat callen, una sincronización. */
export const RESERVA_MS = 5 * 60_000

/** Lo de ahora, que no está en `encargos.json`. */
export interface Situacion {
  /** Cuántas IA caben a la vez en toda la PC (Ajustes). */
  aLaVez: number
  /** Las que trabajan del avance solo en otros proyectos. */
  otrosTrabajando: number
  hayUso: boolean
  /** Los encargos con su IA respondiendo o con algo suyo de fondo. */
  respondiendo: ReadonlySet<string>
  /** Los proyectos cuyo chat está respondiendo. */
  chatRespondiendo: readonly string[]
  /** Los proyectos cuya carpeta usa Iridium para otra cosa (sincronizar, un botón de Git), con qué. */
  ocupadas: readonly { proyecto: string; por: string }[]
  /** Los frentes con una copia abierta por otra vía. */
  copiasAjenas: readonly { proyecto: string; frente: string }[]
  /** Un Unreal o un Godot que no lanzó Iridium; `carpeta`, relativa a su proyecto (vacía, la raíz), si es de uno. */
  motoresAjenos: readonly { nombre: string; proyecto?: string; carpeta?: string }[]
  /** Quien espera ahora mismo la respuesta de la herramienta: está quieto aunque figure respondiendo. */
  quienPide?: Quien
  /** Las carpetas que se están dando en este momento, por proyecto. */
  dandose: readonly string[]
  /** El motor o las pruebas de quien recibe ahora su carpeta: son suyos aunque todavía no esté anotado (T-438). */
  apartados?: readonly Apartado[]
  /** Quienes ya esperaron algo corto todo lo que se les guarda el lugar (`claveTrabado`). */
  sinReserva?: ReadonlySet<string>
  /** Lo que el disco no deja hacer por ahora, por encargo (o `chat:<proyecto>`): espera sin frenar a los demás. */
  trabados: ReadonlyMap<string, string>
  /** Las carpetas compartidas que son de niveles, modelos o texturas (`claveDeRuta`): ahí van de a uno. */
  deAUno?: ReadonlySet<string>
  /** Las copias que hace rato no se pueden juntar por algo que no se resuelve solo (E-185). */
  frenos?: readonly Freno[]
  /** Una versión nueva de Iridium está por entrar (T-430): los frentes no empiezan nada; lo que está en marcha termina. */
  porEntrar?: boolean
  /** Con `porEntrar`: desde cuándo, qué falta y si lo pidió el Director (T-441). */
  entrada?: { desde: number; pedida: boolean; faltan: readonly string[] } | null
  /** Los armados que corren ahora: cuentan para cuánto le falta al usuario que espera la PC (T-472). */
  armados?: readonly EnLaPc[]
  ahora?: number
  /** Qué porcentaje de la suscripción queda sin usar; null, no se sabe. */
  usoLibre?: number | null
}

export type Paso =
  /** Dar los turnos: con la carpeta, primero anotarlo (`empezarADar`) y después prepararla. `retoma`: quedó a medias. */
  | { que: 'dar'; quien: Quien; turnos: Recurso[]; retoma?: true; corta?: true }
  /** `corta`, en los dos: las pruebas van por el lugar de las cortas (T-443). */
  | { que: 'lanzar'; quien: Quien; turno: 'motor' | 'pruebas'; orden: string; corta?: true }
  /** Escribirle a un frente quieto lo que le llegó. */
  | { que: 'despertar'; encargo: string; avisos: Aviso[] }
  /** Volver a lanzar uno que se cortó o se frenó, en su chat (sin él, uno nuevo). */
  | { que: 'retomar'; encargo: string }
  | { que: 'abrir'; encargo: string }
  /** El usuario abrió su motor mientras lo usa un frente: avisarle, y a este pedirle que guarde y suelte. */
  | { que: 'motor-abierto'; encargo: string; motor: string }
  /** El usuario espera la PC y una orden que terminó dejó el motor abierto: pedirle a su IA que lo cierre (T-472). */
  | { que: 'cerrar-motor'; programa: Programa }
  /** Apartar la rama de uno cancelado y volver su copia a lo último juntado. */
  | { que: 'limpiar-copia'; encargo: string }
  | { que: 'cerrar-copia'; encargo: string; copia: string }

export const nombreDe = (d: DatosEncargos, t: Pick<Turno, 'encargo'>) =>
  t.encargo === 'chat'
    ? 'el chat del proyecto'
    : t.encargo === CORRIDA
      ? 'una corrida que pidió el chat del proyecto'
      : t.encargo === COMPLETA
        ? 'Iridium, para las pruebas completas'
        : `«${d.encargos.find((e) => e.id === t.encargo)?.titulo || t.encargo}»`

export const claveTrabado = (q: Quien) =>
  esDelChat(q.encargo) ? `${q.encargo}:${clave(q.proyecto)}` : q.encargo

/** Si el usuario frenó la cola de ese proyecto. */
export const estaFrenada = (d: DatosEncargos, proyecto: string): boolean =>
  d.frenadas?.some((p) => mismoProyecto(p, proyecto)) ?? false

const COLA_FRENADA = 'Espera a que reanudes la cola'
const COLA_DETENIDA = 'Espera a que la IA del proyecto suelte la cola, que detuvo'
const DETENIDO = 'Espera a que la IA del proyecto lo suelte: lo detuvo'
const A_MANO = 'Espera a que la IA del proyecto lo empiece: lo dejó aparte'

/** Cómo detuvo el Director la cola de ese proyecto; undefined si no está detenida. */
export const colaDetenida = (d: DatosEncargos, proyecto: string) =>
  d.detenidas?.find((x) => mismoProyecto(x.proyecto, proyecto))

/** Por qué no recibe ni empieza nada, si frenaste la cola o el Director lo detuvo; null si sigue. */
export function parado(d: DatosEncargos, e: Encargo): string | null {
  if (estaFrenada(d, e.proyecto)) return COLA_FRENADA
  if (colaDetenida(d, e.proyecto)) return COLA_DETENIDA
  return e.detenido ? DETENIDO : null
}
const POR_ENTRAR = 'Espera a que entre la versión nueva de Iridium: sigue solo después'

/** Hasta cuándo lo que quiere correr espera lo que decida el Director (T-463); null si no lo espera, o si ya pasó el plazo. */
export function hastaQueDecida(e: Encargo, ahora: number): number | null {
  if (e.decide === undefined || !e.pide?.orden) return null
  const hasta = e.decide + ESPERA_DECISION_MS
  return ahora < hasta ? hasta : null
}

/** El motor abierto por el usuario que estorba a esos turnos: cualquiera para el motor; para la carpeta, si se pisan (el
 * chat del proyecto no dice qué cambia: ahí está el usuario). */
function motorQueEstorba(
  e: Encargo | undefined,
  proyecto: string,
  turnos: readonly Recurso[],
  s: Situacion,
): string | null {
  for (const m of s.motoresAjenos) {
    if (turnos.includes('motor')) return m.nombre
    if (!turnos.includes('carpeta') || !e || !m.proyecto || !mismoProyecto(m.proyecto, proyecto)) continue
    const carpeta = limpia(m.carpeta ?? '')
    if (carpeta === '' || enComun(loQueCambia(e), [carpeta]).length) return m.nombre
  }
  return null
}

/** Lo que no deja darle la carpeta un rato corto: él mismo o el chat que responden, o Iridium con ella; no quien la está
 * recibiendo. */
const estorboCorto = (q: Quien, s: Situacion): boolean =>
  q.encargo !== 'chat' &&
  !s.dandose.some((x) => mismoProyecto(x, q.proyecto)) &&
  (s.respondiendo.has(q.encargo) ||
    s.chatRespondiendo.some((x) => mismoProyecto(x, q.proyecto)) ||
    s.ocupadas.some((x) => mismoProyecto(x.proyecto, q.proyecto)))

/**
 * Lo que se le guarda a uno que pide la carpeta con el motor o las pruebas y no puede recibirla solo por algo corto
 * (T-438): si se lo llevara otro, al calmarse la carpeta esperaría una tanda entera más, y así cada vez.
 */
function apartarle(
  d: DatosEncargos,
  q: Quien,
  p: Pedido,
  s: Situacion,
  apartados: readonly Apartado[],
): Apartado[] {
  if (s.sinReserva?.has(claveTrabado(q)) || !p.turnos.includes('carpeta') || !estorboCorto(q, s)) return []
  const calma = { ...s, chatRespondiendo: [], ocupadas: [], respondiendo: new Set<string>() }
  if (trabaDelPedido(d, q, p, calma, apartados)) return []
  const tiene = turnosDe(d, q).map((t) => t.que)
  if (tiene.includes('carpeta')) return []
  const corta = vaPorLasCortas(d, q, p, calma, apartados)
  return p.turnos
    .filter((r) => r !== 'carpeta' && !tiene.includes(r))
    .map((que) => ({ que, ...q, ...(corta && que === 'pruebas' ? { corta: true as const } : {}) }))
}

/** Lo que tienen otros y lo que se les guarda. Al chat no le frena lo guardado para uno de su proyecto, que quizás espera
 * a que él calle. */
const loOcupado = (d: DatosEncargos, q: Quien, apartados: readonly Apartado[]): Apartado[] => [
  ...d.turnos,
  ...apartados.filter(
    (x) => !x.sola && !esDe(x, q) && !(q.encargo === 'chat' && mismoProyecto(x.proyecto, q.proyecto)),
  ),
]

/**
 * Si lo que pide va por el lugar de las cortas (T-443). Con el motor en uso, de Iridium o del usuario, ese lugar se cierra
 * y una corta va por la fila de siempre. Las medidas lo cierran en `trabaPorMedir`, como a cualquiera.
 */
function vaPorLasCortas(
  d: DatosEncargos,
  q: Quien,
  p: Pedido,
  s: Situacion,
  apartados: readonly Apartado[],
): boolean {
  return (
    p.turnos.includes('pruebas') &&
    !!p.orden &&
    !p.sola &&
    !turnosDe(d, q).some((t) => t.que === 'pruebas') &&
    !s.motoresAjenos.length &&
    !d.programas.some((x) => x.turno === 'motor' && x.termino === undefined) &&
    hayLugarCorto(loOcupado(d, q, apartados), q.proyecto) &&
    sueleSerCorta(d, q.proyecto, p.orden)
  )
}

/** Lo que corre una orden ahora mismo: un programa que dejó algo abierto ya no cuenta. */
const lasQueCorren = (d: DatosEncargos): Programa[] =>
  d.programas.filter((x) => x.termino === undefined && x.ordenTermino === undefined)

/**
 * Ya recibió la carpeta para su orden, o se le está preparando, y falta que corra: cuenta como si corriera (T-474). Una
 * preparación en marcha vale por lo que se le guarda (`apartados`), que tiene su tope.
 */
function porCorrer(d: DatosEncargos, q: Quien, s: Situacion): boolean {
  if (!pedidoDe(d, q)?.orden || estaFrenada(d, q.proyecto)) return false
  const dandose = s.dandose.some((x) => mismoProyecto(x, q.proyecto))
  return (
    turnosDe(d, q).some((t) => t.porOrden && (t.paso === 'dado' || (t.paso === 'dando' && !dandose))) ||
    (s.apartados ?? []).some((x) => esDe(x, q))
  )
}

/**
 * Lo que no deja correr su orden por una medida (T-464): la suya espera a lo que corre o está por correr, y la de otro no
 * deja empezar. El que ya recibió lo suyo no espera a los que están por correr: dos medidas se esperarían entre sí.
 */
function trabaPorMedir(
  d: DatosEncargos,
  q: Quien,
  p: Pedido,
  s: Situacion,
  apartados: readonly Apartado[],
): string | null {
  if (!p.orden) return null
  const corren = lasQueCorren(d)
  const enMano = porCorrer(d, q, s)
  if (p.sola) {
    const siguen = enMano
      ? []
      : pedidos(d).filter(
          ({ quien, pedido }) =>
            pedido.orden &&
            !esDe(quien, q) &&
            (porCorrer(d, quien, s) || apartados.some((x) => !x.sola && esDe(x, quien))),
        )
    const otros = [...new Set([...corren, ...siguen.map((x) => x.quien)].map((x) => nombreDe(d, x)))]
    if (otros.length) {
      const leToca = apartados.some((x) => x.sola && esDe(x, q))
      return (
        `Espera a que termine lo que corre ${otros.join(', ')}: mide sin nada al lado` +
        `, y mientras tanto ${leToca ? 'no empieza otra orden' : 'los demás siguen'}`
      )
    }
  } else {
    const mide = corren.find((x) => x.sola)
    if (mide) return `Espera a que termine ${nombreDe(d, mide)}: mide sin nada al lado`
  }
  const antes = enMano ? undefined : apartados.find((x) => x.sola && !esDe(x, q))
  return antes ? `Espera a ${nombreDe(d, antes)}: va a medir sin nada al lado` : null
}

/** Si a esa medida le toca: lo único que le falta es que termine lo que ya corre o está por correr (T-474). */
function leTocaMedir(
  d: DatosEncargos,
  q: Quien,
  p: Pedido,
  s: Situacion,
  apartados: readonly Apartado[],
): boolean {
  // El motor puede seguir horas: se lo espera sin frenar a nadie.
  if (!p.sola || lasQueCorren(d).some((x) => x.turno === 'motor')) return false
  const otros = pedidos(d).filter(({ quien, pedido }) => pedido.orden && !pedido.sola && !esDe(quien, q))
  const alTerminar: DatosEncargos = {
    ...d,
    programas: [],
    // Se sueltan al terminar las pruebas que corren, también las de su propio proyecto, y lo que se dio para una orden.
    turnos: d.turnos.filter(
      (t) =>
        esDe(t, q) ||
        !(
          (t.que === 'pruebas' && programaDelTurno(d, t)) ||
          turnosDe(d, t).some((x) => x.porOrden && x.paso === 'dado')
        ),
    ),
  }
  const calma = { ...s, chatRespondiendo: [], ocupadas: [], respondiendo: new Set<string>() }
  const corto = p.turnos.includes('carpeta') && estorboCorto(q, s) && !s.sinReserva?.has(claveTrabado(q))
  return !trabaDelPedido(
    alTerminar,
    q,
    p,
    { ...(corto ? calma : s), apartados: [] },
    apartados.filter((x) => x.sola || !otros.some(({ quien }) => esDe(x, quien))),
  )
}

/**
 * Lo que se le guarda a una medida a la que le toca: nadie empieza otra orden. Quien trabaja a mano sigue recibiendo la
 * carpeta y el motor mientras ella espera; pasada una hora, también se le guardan, o siempre habría otro con ellos.
 */
function apartarParaMedir(d: DatosEncargos, q: Quien, p: Pedido, s: Situacion): Apartado[] {
  const tiene = turnosDe(d, q).map((t) => t.que)
  const mucho = esperaSinElUsuario(d, p.desde, s.ahora ?? Date.now()) >= ESPERA_LARGA_MS
  return [
    { que: 'pruebas', ...q, sola: true },
    ...(mucho
      ? p.turnos.filter((r) => r !== 'pruebas' && !tiene.includes(r)).map((que) => ({ que, ...q }))
      : []),
  ]
}

/** Por qué no se le puede dar lo que pide, o null si se puede ya. */
function trabaDelPedido(
  d: DatosEncargos,
  q: Quien,
  p: Pedido,
  s: Situacion,
  apartados: readonly Apartado[],
): string | null {
  const e = d.encargos.find((x) => x.id === q.encargo)
  const quieto = e ? parado(d, e) : null
  // A quien ya tiene todo para su orden no se le da nada nuevo: que la corra, o nadie más podría usar lo que tiene.
  const yaDado = p.orden && p.turnos.every((r) => turnosDe(d, q).some((t) => t.que === r))
  if (e && quieto && (!yaDado || estaFrenada(d, e.proyecto))) return quieto
  const ahora = s.ahora ?? Date.now()
  const hasta = e ? hastaQueDecida(e, ahora) : null
  if (hasta !== null)
    return `Espera a que la IA del proyecto decida, porque sus dos últimas corridas terminaron con error: si no contesta, sigue sola a ${horaEnTexto(hasta, ahora)}`
  // La que dejó en la fila no es de su turno: espera como las demás.
  if (enFoto(q.encargo) && estaFrenada(d, q.proyecto)) return COLA_FRENADA
  if (q.encargo === COMPLETA && colaDetenida(d, q.proyecto)) return COLA_DETENIDA
  if (enFoto(q.encargo) && s.porEntrar) return POR_ENTRAR
  // El chat del proyecto sí: lo que pide es de su turno, que ya está en marcha.
  if (e && s.porEntrar) return POR_ENTRAR
  // También al chat del proyecto: lo pesado de cualquiera le molesta a quien prueba (T-472).
  const usuario = trabaPorElUsuario(d, q, p, s.armados ?? [], ahora)
  if (usuario) return usuario
  const faltan = p.turnos.filter((r) => !turnosDe(d, q).some((t) => t.que === r))
  // A la medida que le toca, lo que le falta es que termine todo lo que corre, no solo quien tiene un turno suyo.
  const mide = apartados.some((x) => x.sola && esDe(x, q)) ? trabaPorMedir(d, q, p, s, apartados) : null
  if (mide) return mide
  const ocupan = loOcupado(d, q, apartados)
  for (const r of faltan) {
    const t = quienLoOcupa(ocupan, r, q.proyecto)
    if (!t || (r === 'pruebas' && vaPorLasCortas(d, q, p, s, apartados))) continue
    const para = p.sola ? ', para medir sin nada al lado' : ''
    const que = `${r === 'carpeta' ? 'la carpeta' : r === 'motor' ? 'el motor' : 'las pruebas'}${para}`
    if (pedidoDe(d, t)?.sola && !turnosDe(d, t).some((x) => x.que === r))
      return `Espera ${que}: le toca antes a ${nombreDe(d, t)}, que va a medir`
    return `Espera ${que}: ${r === 'pruebas' ? 'las' : r === 'motor' ? 'lo' : 'la'} tiene ${nombreDe(d, t)}`
  }
  const medida = trabaPorMedir(d, q, p, s, apartados)
  if (medida) return medida
  const motor = motorQueEstorba(e, q.proyecto, faltan, s)
  if (motor) return `Espera a que cierres ${motor}`
  if (faltan.includes('carpeta')) {
    const pide = s.quienPide && esDe(s.quienPide, q)
    if (e && s.chatRespondiendo.some((x) => mismoProyecto(x, q.proyecto)))
      return 'Espera a que el chat del proyecto termine de responder'
    const otra = s.ocupadas.find((x) => mismoProyecto(x.proyecto, q.proyecto))
    if (otra) return `Espera la carpeta: ${otra.por}`
    if (e && !pide && s.respondiendo.has(e.id)) return 'Espera a que termine de responder'
  }
  // Juntar algo ya cerrado no gasta, ni correr una orden que ya tiene lo suyo; darle la carpeta a quien no puede seguir,
  // la tendría de más.
  if (e?.estado === 'trabajando' && !s.hayUso && !(p.orden && !faltan.length))
    return 'Espera a que se libere uso'
  return s.trabados.get(claveTrabado(q)) ?? null
}

/** Los que ya no dejan arrancar a otro que se pisa: en marcha, o con su IA o su copia todavía en movimiento. */
export const ocupaLugar = (e: Encargo, s: Situacion): boolean => enMarcha(e) || s.respondiendo.has(e.id)

/** Por qué uno de la cola todavía no arranca, sin mirar el lugar ni el uso; null si puede. */
function trabaDeLaCola(
  d: DatosEncargos,
  e: Encargo,
  s: Situacion,
  marcha: readonly Encargo[],
): string | null {
  const quieto = parado(d, e)
  if (quieto) return quieto
  if (e.arranque === 'mano') return A_MANO
  for (const id of e.despuesDe) {
    const o = d.encargos.find((x) => x.id === id)
    if (!o) return `Espera a ${id}, que ya no está`
    if (o.estado === 'cancelado') return `Espera a «${o.titulo}», que se canceló`
    if (o.juntado === undefined) return `Espera a que termine «${o.titulo}»`
  }
  const suyo = marcha.find((o) => o.id !== e.id && mismoFrente(o, e))
  if (suyo) return `Espera a que termine «${suyo.titulo}», del mismo frente`
  if (
    s.copiasAjenas.some((c) => mismoProyecto(c.proyecto, e.proyecto) && clave(c.frente) === clave(e.frente))
  )
    return 'Su frente ya trabaja en una copia abierta por otro lado'
  for (const o of marcha) {
    if (o.id === e.id || !mismoProyecto(o.proyecto, e.proyecto)) continue
    const en = sePisan(o, e, s.deAUno)
    if (en.length) return `Espera a «${o.titulo}»: los dos cambian ${en.join(' y ')}, que no se puede mezclar`
  }
  const faltan = e.arranque === 'ya' ? [] : condicionesQueFaltan(d, e, s)
  if (faltan.length)
    return `Espera ${faltan.length > 1 ? `${faltan.slice(0, -1).join(', ')} y ` : ''}${faltan.at(-1)}`
  return s.trabados.get(e.id) ?? null
}

const dosCifras = (n: number) => String(n).padStart(2, '0')

/** «a las 22:30», con el día si no es hoy y el año si no es este. */
export function horaEnTexto(cuando: number, ahora: number): string {
  const c = new Date(cuando)
  const hora = `las ${c.getHours()}:${dosCifras(c.getMinutes())}`
  const hoy = new Date(ahora)
  if (c.toDateString() === hoy.toDateString()) return hora
  const dia = `${hora} del ${dosCifras(c.getDate())}/${dosCifras(c.getMonth() + 1)}`
  return c.getFullYear() === hoy.getFullYear() ? dia : `${dia}/${c.getFullYear()}`
}

/** Las condiciones de uno de la cola que todavía no se cumplen, para decir después de «Espera». */
function condicionesQueFaltan(d: DatosEncargos, e: Encargo, s: Situacion): string[] {
  const c = e.condiciones
  if (!c) return []
  const ahora = s.ahora ?? Date.now()
  const faltan: string[] = []
  if (c.desde !== undefined && ahora < c.desde) faltan.push(`a que sean ${horaEnTexto(c.desde, ahora)}`)
  if (c.filaLibre && !filaLibre(d, e.proyecto)) faltan.push('a que la fila quede libre')
  const libre = s.usoLibre ?? null
  if (c.uso && (libre === null || libre < c.uso))
    faltan.push(
      `a que quede al menos ${c.uso} % de uso (${libre === null ? 'no se sabe cuánto queda' : `queda ${Math.floor(libre)} %`})`,
    )
  return faltan
}

/** Si un turno es de la fila de ese proyecto: solo el motor es de toda la PC (D-486). */
const deSuFila = (r: Recurso, de: string, proyecto: string) => r === 'motor' || mismoProyecto(de, proyecto)

/** Nadie usa ni espera un turno de los que le tocan a ese proyecto. */
function filaLibre(d: DatosEncargos, proyecto: string): boolean {
  return (
    !RECURSOS.some((r) => quienLoOcupa(d.turnos, r, proyecto)) &&
    !pedidos(d).some(({ quien, pedido }) => pedido.turnos.some((r) => deSuFila(r, quien.proyecto, proyecto)))
  )
}

export const topeDe = (d: DatosEncargos): number => d.tope ?? TOPE_INICIAL

/** Los encargos a medias en la fila que le tocan a ese proyecto: los que cuentan para el tope (D-478). Uno detenido no va a
 * usarla por ahora. */
export const aMediasEnLaFila = (d: DatosEncargos, proyecto: string): Encargo[] =>
  d.encargos.filter(
    (e) =>
      e.estado === 'trabajando' &&
      !parado(d, e) &&
      e.pide?.turnos.some((r) => deSuFila(r, e.proyecto, proyecto)) === true,
  )

/** Por qué no se abre por el tope de la fila; null si puede. */
function trabaPorTope(d: DatosEncargos, e: Encargo): string | null {
  if (e.arranque === 'ya' || e.delUsuario) return null
  const hay = aMediasEnLaFila(d, e.proyecto).length
  return hay < topeDe(d)
    ? null
    : `Espera a que baje la fila: ya hay ${hay} ${hay === 1 ? 'encargo' : 'encargos'} a medias esperando un turno, y el tope es ${topeDe(d)}`
}

/**
 * Los que ordenó el Director (T-463) van primero entre los de su proyecto, dentro de los lugares que ya ocupaban: así
 * nadie de otro proyecto pierde el suyo. El que abrió un mensaje del usuario y el chat no se mueven.
 */
function conPrioridad<T>(xs: readonly T[], de: (x: T) => Encargo | undefined): T[] {
  const n = [...xs]
  const lugares = new Map<string, { donde: number; x: T; prioridad: number }[]>()
  xs.forEach((x, donde) => {
    const e = de(x)
    if (!e || e.delUsuario) return
    const k = clave(e.proyecto)
    const suyos = lugares.get(k) ?? []
    suyos.push({ donde, x, prioridad: e.prioridad ?? Number.MAX_SAFE_INTEGER })
    lugares.set(k, suyos)
  })
  for (const suyos of lugares.values()) {
    const orden = [...suyos].sort((a, b) => a.prioridad - b.prioridad || a.donde - b.donde)
    suyos.forEach(({ donde }, i) => {
      const va = orden[i]
      if (va) n[donde] = va.x
    })
  }
  return n
}

const porOrden = (a: Encargo, b: Encargo) =>
  Number(b.delUsuario ?? false) - Number(a.delUsuario ?? false) || a.orden - b.orden

/** No empezó nunca: está en la cola, y se puede empezar ya o dejar para empezar a mano. */
export const porEmpezar = (e: Encargo): boolean => e.estado === 'cola' && !enMarcha(e)

/** Los que no empezaron, en el orden en que se los mira para arrancar: a la fuerza, y el resto con lo que se ordenó. */
export function ordenDeLaCola(d: DatosEncargos): Encargo[] {
  const enCola = d.encargos.filter(porEmpezar).sort(porOrden)
  return [
    ...enCola.filter((e) => e.arranque === 'ya'),
    ...conPrioridad(
      enCola.filter((e) => e.arranque !== 'ya'),
      (x) => x,
    ),
  ]
}

export const paraRetomar = (e: Encargo) =>
  (e.estado === 'cola' && e.cortado === true) ||
  (e.estado === 'frenado' && e.frenadoPor !== 'usuario' && e.frenos < MAXIMO_FRENOS)

type EnFila = { quien: Quien; pedido: Pedido }

const porLlegada = (d: DatosEncargos): EnFila[] =>
  [
    ...d.encargos.flatMap((e) => (e.pide ? [{ quien: quienEs(e), pedido: e.pide }] : [])),
    ...d.pedidosChat.map((p) => ({
      quien: { proyecto: p.proyecto, encargo: quienLoPidio(p) },
      pedido: p,
    })),
  ].sort((a, b) => a.pedido.desde - b.pedido.desde)

const ordenados = (d: DatosEncargos, xs: readonly EnFila[]): EnFila[] =>
  conPrioridad(xs, ({ quien }) => d.encargos.find((e) => e.id === quien.encargo))

/** Todos los pedidos, por orden de llegada y con lo que ordenó el Director: cómo los mira cada vuelta del reparto. */
export const pedidos = (d: DatosEncargos): EnFila[] => ordenados(d, porLlegada(d))

/**
 * Los mismos, en el orden en que les va a tocar (E-213): al recibir uno su turno, los que quedan se vuelven a acomodar, y
 * uno del proyecto puede quedar antes que la corrida del chat que se veía primero. Es el orden que se muestra.
 *
 * El detenido y, mirando la fila de `que`, el que espera otra cosa no reciben nada, pero guardan su lugar y siguen
 * contando al acomodar: se ven donde están y no corren a los demás.
 */
export function filaComoSeDa(d: DatosEncargos, que?: Recurso): EnFila[] {
  const noRecibe = ({ quien, pedido }: EnFila): boolean => {
    const e = d.encargos.find((x) => x.id === quien.encargo)
    if (e && (parado(d, e) || e.estado === 'frenado')) return true
    if (quien.encargo === COMPLETA && colaDetenida(d, quien.proyecto)) return true
    if (!que) return false
    if (!pedido.turnos.includes(que)) return true
    const tiene = turnosDe(d, quien).map((t) => t.que)
    return pedido.turnos.some(
      (r) => r !== que && !tiene.includes(r) && quienLoOcupa(d.turnos, r, quien.proyecto) !== undefined,
    )
  }
  let quedan = porLlegada(d)
  const fila: EnFila[] = []
  for (;;) {
    const orden = ordenados(d, quedan)
    const sigue = orden.findIndex((x) => !noRecibe(x))
    const hasta = sigue < 0 ? orden : orden.slice(0, sigue + 1)
    fila.push(...hasta.filter((x) => !fila.includes(x)))
    if (sigue < 0) return fila
    quedan = quedan.filter((x) => x !== orden[sigue])
  }
}

/** Su lugar en la fila y de qué turno, contando en la del motor los de otros proyectos; null si no espera ninguno. */
export function lugarEnLaFila(d: DatosEncargos, e: Encargo): { lugar: number; que: Recurso } | null {
  const tiene = (q: Quien, r: Recurso) => turnosDe(d, q).some((t) => t.que === r)
  if (!e.pide) return null
  const lugares = e.pide.turnos
    .filter((r) => !tiene(quienEs(e), r))
    .map((que) => {
      const fila = filaComoSeDa(d, que)
      const antes = fila.slice(
        0,
        fila.findIndex((x) => x.quien.encargo === e.id),
      )
      const cuentan = antes.filter(
        ({ quien, pedido }) =>
          pedido.turnos.includes(que) && !tiene(quien, que) && deSuFila(que, quien.proyecto, e.proyecto),
      )
      return { que, lugar: 1 + cuentan.length }
    })
  return lugares.sort((a, b) => b.lugar - a.lugar)[0] ?? null
}

/**
 * Cómo está de verdad (T-441): `trabajando` es solo una IA encendida. Con la suya apagada, corre su `programa`, está en la
 * `fila` o `sigue` en un momento.
 */
export type ComoEsta = EstadoEncargo | 'programa' | 'fila' | 'sigue'
export function comoEsta(d: DatosEncargos, e: Encargo, s: Pick<Situacion, 'respondiendo'>): ComoEsta {
  if (e.estado !== 'trabajando' || s.respondiendo.has(e.id)) return e.estado
  if (corriendo(d, quienEs(e)).length) return 'programa'
  return e.pide ? 'fila' : 'sigue'
}

/** La orden que se lanza en esta vuelta, como si ya corriera: cuenta para las que siguen. */
const porLanzar = (q: Quien, turno: Programa['turno'], p: Pedido): Programa => ({
  ...q,
  turno,
  orden: p.orden ?? '',
  carpeta: q.proyecto,
  pid: 0,
  nacio: 0,
  hijos: [],
  salida: '',
  ...(p.sola ? { sola: true as const } : {}),
})

/** Reparte los turnos por orden de llegada: qué se le da a cada uno y qué queda guardado para otro. */
function repartir(datos: DatosEncargos, s: Situacion): { pasos: Paso[]; apartados: Apartado[] } {
  const d = { ...datos, turnos: [...datos.turnos], programas: [...datos.programas] }
  const pasos: Paso[] = []
  const apartados: Apartado[] = [
    ...(s.apartados ?? []),
    // La que ya fue elegida, mientras se le prepara la carpeta y hasta que corre: ni los de antes en la fila empiezan.
    ...pedidos(datos).flatMap(({ quien, pedido }) =>
      pedido.sola && porCorrer(datos, quien, s)
        ? [{ que: 'pruebas' as const, ...quien, sola: true as const }]
        : [],
    ),
  ]
  for (const { quien, pedido } of pedidos(datos)) {
    if (turnosDe(d, quien).some((t) => t.paso === 'dando')) continue
    if (trabaDelPedido(d, quien, pedido, s, apartados)) {
      apartados.push(...apartarle(d, quien, pedido, s, apartados))
      // Una medida que solo espera a que termine lo que corre: sin esto, siempre habría otra empezando.
      if (leTocaMedir(d, quien, pedido, s, apartados))
        apartados.push(...apartarParaMedir(d, quien, pedido, s))
      continue
    }
    const faltan = pedido.turnos.filter((r) => !turnosDe(d, quien).some((t) => t.que === r))
    const corta = vaPorLasCortas(d, quien, pedido, s, apartados) ? { corta: true as const } : {}
    for (const que of faltan)
      d.turnos.push({
        que,
        ...quien,
        desde: pedido.desde,
        paso: 'dado',
        ...(que === 'pruebas' ? corta : {}),
        ...(que === 'carpeta' && pedido.orden ? { porOrden: true as const } : {}),
      })
    const turno = pedido.turnos[0]
    // Con la carpeta para una orden, primero se da y, al quedar dada, el pedido pasa a ser solo la orden (`turnoDado`).
    if (pedido.orden && turno && turno !== 'carpeta') {
      pasos.push({ que: 'lanzar', quien, turno, orden: pedido.orden, ...corta })
      d.programas.push(porLanzar(quien, turno, pedido))
    } else {
      pasos.push({ que: 'dar', quien, turnos: faltan, ...corta })
      if (pedido.sola) apartados.push({ que: 'pruebas', ...quien, sola: true })
    }
  }
  return { pasos, apartados }
}

/**
 * Desde cuándo se le guarda algo a cada uno que espera algo corto, por `claveTrabado`. Sigue contando mientras dure lo que
 * espera, aunque ya se le haya soltado: si no, cada `RESERVA_MS` volvería a frenar a los demás.
 */
export function anotarReservas(
  antes: ReadonlyMap<string, number>,
  d: DatosEncargos,
  s: Situacion,
  ahora: number,
): Map<string, number> {
  const { apartados } = repartir(d, s)
  const n = new Map<string, number>()
  for (const { quien, pedido } of pedidos(d)) {
    if (!pedido.turnos.includes('carpeta') || !estorboCorto(quien, s)) continue
    const k = claveTrabado(quien)
    const desde = antes.get(k) ?? (apartados.some((x) => esDe(x, quien)) ? ahora : undefined)
    if (desde !== undefined) n.set(k, desde)
  }
  return n
}

/** Los pasos que se pueden dar ahora, todos a la vez. Lo que uno ocupa ya cuenta para los que siguen. */
export function queToca(datos: DatosEncargos, s: Situacion): Paso[] {
  const pasos: Paso[] = []

  for (const t of datos.turnos) {
    if (t.que !== 'carpeta' || t.paso !== 'dando' || s.dandose.some((p) => mismoProyecto(p, t.proyecto)))
      continue
    const quien: Quien = { proyecto: t.proyecto, encargo: t.encargo }
    pasos.push({ que: 'dar', quien, turnos: turnosDe(datos, quien).map((x) => x.que), retoma: true })
  }
  pasos.push(...repartir(datos, s).pasos)

  if (datos.usuario)
    for (const programa of motorQueQuedo(datos))
      if (!programa.pidioCerrar) pasos.push({ que: 'cerrar-motor', programa })

  if (s.porEntrar) return pasos

  for (const e of datos.encargos) {
    if (e.estado !== 'trabajando' || e.pidioSoltar || parado(datos, e)) continue
    const tiene = turnosDe(datos, quienEs(e)).map((t) => t.que)
    const motor = motorQueEstorba(e, e.proyecto, tiene, s)
    if (motor) pasos.push({ que: 'motor-abierto', encargo: e.id, motor })
  }

  let lugar = s.hayUso ? s.aLaVez - s.otrosTrabajando - s.respondiendo.size : 0
  const conCarpeta = (e: Encargo) => Number(turnosDe(datos, quienEs(e)).length > 0)
  const quietos = datos.encargos.filter(
    (e) =>
      !s.respondiendo.has(e.id) &&
      !s.trabados.has(e.id) &&
      !parado(datos, e) &&
      !turnosDe(datos, quienEs(e)).some((t) => t.paso === 'dando'),
  )
  const siguen = quietos
    .filter((e) => (e.estado === 'trabajando' && e.avisos.length > 0) || paraRetomar(e))
    .sort((a, b) => conCarpeta(b) - conCarpeta(a) || porOrden(a, b))
  for (const e of siguen) {
    if (lugar <= 0) break
    lugar--
    pasos.push(
      e.estado === 'trabajando'
        ? { que: 'despertar', encargo: e.id, avisos: e.avisos }
        : { que: 'retomar', encargo: e.id },
    )
  }

  const marcha = datos.encargos.filter((e) => ocupaLugar(e, s))
  for (const e of ordenDeLaCola(datos)) {
    if (lugar <= 0) break
    if (s.respondiendo.has(e.id) || trabaDeLaCola(datos, e, s, marcha) || trabaPorTope(datos, e)) continue
    lugar--
    marcha.push(e)
    pasos.push({ que: 'abrir', encargo: e.id })
  }

  for (const e of datos.encargos) {
    if (!e.copia || s.respondiendo.has(e.id) || vivos(datos, quienEs(e)).length) continue
    if (e.descartar) pasos.push({ que: 'limpiar-copia', encargo: e.id })
    else if (terminado(e) && !datos.encargos.some((o) => mismoFrente(o, e) && !terminado(o)))
      pasos.push({ que: 'cerrar-copia', encargo: e.id, copia: e.copia })
  }
  return pasos
}

/** Por qué todavía no se le da lo que pidió, de quien sea; null si no pidió nada o si ya se puede. */
export function porQueEspera(d: DatosEncargos, q: Quien, s: Situacion): string | null {
  const p = pedidoDe(d, q)
  return p ? trabaDelPedido(d, q, p, s, repartir(d, s).apartados) : null
}

/** Qué espera un encargo, en palabras del usuario; null si no espera nada (trabaja o terminó). No se guarda. */
export function queEspera(d: DatosEncargos, id: string, s: Situacion): string | null {
  const e = d.encargos.find((x) => x.id === id)
  if (!e || terminado(e)) return null
  const q = quienEs(e)
  const sinLugar = () =>
    !s.hayUso
      ? 'Espera a que se libere uso'
      : s.aLaVez - s.otrosTrabajando - s.respondiendo.size <= 0
        ? 'Espera lugar: ya trabajan todas las que pueden a la vez'
        : null
  if (e.descartar) return 'Se está apartando lo que hizo'
  // Aunque además espere otra cosa: es lo único que no se arregla solo.
  const falta = sinPapelera(d, e)
  if (falta) return porQueNoEntra(falta)
  const freno = sinJuntarse(d, e, s)
  if (freno) return textoDeFreno(freno)
  if (e.pide) return trabaDelPedido(d, q, e.pide, s, repartir(d, s).apartados)
  if (e.estado === 'frenado' && !paraRetomar(e))
    return e.frenadoPor === 'usuario'
      ? 'Lo detuviste: escríbele para que siga'
      : e.frenadoPor === 'colgado'
        ? 'Sus pruebas se colgaron dos veces: no sigue solo'
        : 'Se frenó dos veces: no sigue solo'
  if (s.respondiendo.has(e.id)) return null
  const programa = corriendo(d, q)[0]
  if (programa) return `Espera a que termine «${programa.orden}»`
  const quieto = parado(d, e)
  if (quieto) return quieto
  if (s.porEntrar) return POR_ENTRAR
  if (paraRetomar(e) || (e.estado === 'trabajando' && e.avisos.length))
    return s.trabados.get(e.id) ?? sinLugar()
  if (e.estado === 'cola')
    return (
      trabaDeLaCola(
        d,
        e,
        s,
        d.encargos.filter((x) => ocupaLugar(x, s)),
      ) ??
      trabaPorTope(d, e) ??
      sinLugar()
    )
  return null
}

/** Lo que espera ese encargo por la papelera llena; null si no es eso, o si igual frenaste la cola. */
export const sinPapelera = (d: DatosEncargos, e: Encargo): PapeleraSinLugar | null =>
  estaFrenada(d, e.proyecto) ? null : (e.pide?.papelera ?? null)

/** Lo que no deja juntar a un encargo que pidió la carpeta (E-185); null si no es eso, o si igual frenaste la cola. */
export const sinJuntarse = (d: DatosEncargos, e: Encargo, s: Situacion): Freno | null =>
  !e.pide || estaFrenada(d, e.proyecto) ? null : (s.frenos?.find((f) => f.encargo === e.id) ?? null)

/** Los que no siguen por la papelera llena (T-407). */
export const frenadosPorPapelera = (d: DatosEncargos, proyecto: string, s: Situacion) =>
  conLosDeAtras(d, proyecto, s, (e) => sinPapelera(d, e) !== null)

/**
 * Los encargos frenados de un proyecto (`frena`) y los que esperan detrás de uno de esos, directamente o en cadena. Mira
 * lo mismo que `trabaDeLaCola` y los turnos que ellos tienen.
 */
export function conLosDeAtras(
  d: DatosEncargos,
  proyecto: string,
  s: Situacion,
  frena: (e: Encargo) => boolean,
): { esperan: Encargo[]; detras: Encargo[] } {
  const abiertos = d.encargos.filter((e) => !terminado(e))
  const esperan = abiertos.filter(frena)
  const frenados = new Set(esperan)
  const loFrena = (o: Encargo, e: Encargo): boolean => {
    if (e.pide?.turnos.some((r) => turnosDe(d, quienEs(o)).some((t) => mismoTurno(t, r, e.proyecto))))
      return true
    if (e.estado !== 'cola' || enMarcha(e)) return false
    if (e.despuesDe.includes(o.id)) return true
    if (!ocupaLugar(o, s) || !mismoProyecto(o.proyecto, e.proyecto)) return false
    return mismoFrente(o, e) || sePisan(o, e, s.deAUno).length > 0
  }
  for (let antes = -1; antes !== frenados.size; ) {
    antes = frenados.size
    for (const e of abiertos)
      if (!frenados.has(e) && !estaFrenada(d, e.proyecto) && [...frenados].some((o) => loFrena(o, e)))
        frenados.add(e)
  }
  const deAca = [...frenados].filter((e) => mismoProyecto(e.proyecto, proyecto))
  return {
    esperan: deAca.filter((e) => esperan.includes(e)),
    detras: deAca.filter((e) => !esperan.includes(e)),
  }
}

/** El motor que el usuario tiene abierto y frena lo que pide ese encargo; null si no es eso lo que espera. */
export function motorQueLoFrena(d: DatosEncargos, e: Encargo, s: Situacion): string | null {
  if (!e.pide || estaFrenada(d, e.proyecto)) return null
  const tiene = turnosDe(d, quienEs(e)).map((t) => t.que)
  const faltan = e.pide.turnos.filter((r) => !tiene.includes(r))
  return motorQueEstorba(e, e.proyecto, faltan, s)
}

// ── Anotar lo que pasó ───────────────────────────────────────────────────────────────────────────────────────────

/** O los datos nuevos, o por qué no se pudo (y nada cambió). */
export type Resultado = { ok: true; datos: DatosEncargos } | { ok: false; falta: string[] }

const no = (...falta: string[]): Resultado => ({ ok: false, falta })

/** Aplica un cambio sobre una copia de los datos y de su encargo; sin el encargo, los devuelve como están. */
function con(d: DatosEncargos, id: string, cambio: (e: Encargo, n: DatosEncargos) => void): DatosEncargos {
  const n = structuredClone(d)
  const e = n.encargos.find((x) => x.id === id)
  if (e) cambio(e, n)
  return n
}

function contar(e: Encargo, cuando: number, que: string): void {
  e.historia.push({ cuando, que })
}

/** Se decidió qué hacer con las corridas con error, o dejó de haberlas: la próxima corre como cualquiera. */
function sinFallas(e: Encargo): void {
  delete e.fallas
  delete e.decide
}

/** Cómo salió una corrida; sin código la cortó alguien, y no dice nada. */
function contarCorrida(e: Encargo, orden: string, codigo: number | undefined, cuando: number): void {
  if (codigo === 0) sinFallas(e)
  else if (codigo !== undefined) e.fallas = [...(e.fallas ?? []), { orden, codigo, cuando }]
}

/** Deja de estar en la fila. */
function sinPedido(e: Encargo): void {
  delete e.pide
  delete e.enFila
}

function sacarPedido(d: DatosEncargos, q: Quien): void {
  if (esDelChat(q.encargo)) {
    d.pedidosChat = d.pedidosChat.filter((p) => !esSuPedido(p, q))
    return
  }
  const e = d.encargos.find((x) => x.id === q.encargo)
  if (e) sinPedido(e)
}

const diaDe = (ms: number): string => {
  const f = new Date(ms)
  return `${f.getFullYear()}-${dosCifras(f.getMonth() + 1)}-${dosCifras(f.getDate())}`
}

/** Anota lo que esperó un encargo por lo que pidió, en el día en que dejó de esperar (T-441). Cuenta también el rato con
 * Iridium cerrado. */
function anotarEspera(d: DatosEncargos, e: Encargo, p: Pedido, ahora: number): void {
  const ms = esperaSinElUsuario(d, p.pidio ?? p.desde, ahora)
  const dia = diaDe(ahora)
  const registro = (d.registroFila ?? []).filter(
    (x) => x.dia > diaDe(ahora - DIAS_DE_FILA * 24 * 60 * 60_000),
  )
  d.registroFila = registro
  let hoy = registro.find((x) => x.dia === dia)
  if (!hoy) {
    hoy = { dia, topes: [], encargos: [] }
    registro.push(hoy)
  }
  if (!hoy.topes.includes(topeDe(d))) hoy.topes.push(topeDe(d))
  let suyo = hoy.encargos.find((x) => x.id === e.id)
  if (!suyo) {
    suyo = { id: e.id, esperas: 0, ms: 0, largas: 0 }
    hoy.encargos.push(suyo)
  }
  suyo.esperas++
  suyo.ms += ms
  if (ms >= ESPERA_LARGA_MS) suyo.largas++
}

/** Al quedar quieto: el motor y las pruebas se conservan solo con su programa abierto; la carpeta, siempre. */
function retener(d: DatosEncargos, q: Quien): void {
  const usa = new Set<Recurso>(vivos(d, q).map((p) => p.turno))
  d.turnos = d.turnos.filter((t) => !esDe(t, q) || t.que === 'carpeta' || usa.has(t.que))
  // Uno a medio dar sigue «dando»: se termina de llevar y recién ahí queda retenido.
  for (const t of d.turnos) if (esDe(t, q) && t.paso === 'dado') t.paso = 'retenido'
}

/** La carpeta pasa al chat del proyecto, que ordena y la suelta. */
function pasarAlChat(d: DatosEncargos, q: Quien): void {
  for (const t of d.turnos) {
    if (!esDe(t, q) || t.que !== 'carpeta') continue
    t.encargo = 'chat'
    t.paso = 'retenido'
    delete t.fallos
    delete t.porOrden
  }
}

function frenar(d: DatosEncargos, e: Encargo, por: FrenadoPor, ahora: number): void {
  e.estado = 'frenado'
  e.frenadoPor = por
  e.avisos = []
  if (e.pide) anotarEspera(d, e, e.pide, ahora)
  sinPedido(e)
  delete e.lugar
  delete e.cortado
  delete e.pidioCierre
  if (por !== 'usuario') e.frenos++
  retener(d, quienEs(e))
  // La que tenía solo para la orden que se colgó se suelta sola (`porSoltar`): nadie tiene que ordenar nada.
  const solaSeSuelta = por === 'colgado' && turnosDe(d, quienEs(e)).some((t) => t.porOrden)
  if (e.frenos >= MAXIMO_FRENOS && por !== 'usuario' && !solaSeSuelta) pasarAlChat(d, quienEs(e))
  contar(e, ahora, `frenado: ${por}`)
}

/** Deja un encargo en la cola. `delUsuario`: lo abrió un mensaje suyo; no hace falta que diga qué cambia. */
export function dejar(d: DatosEncargos, borrador: Borrador, ahora: number, delUsuario = false): Resultado {
  const b = emparejar(borrador)
  const falta = delUsuario
    ? b.frente.trim() && b.lograr.trim()
      ? []
      : ['Falta el frente o el mensaje']
    : // Las rutas se miran como llegaron: parejas, una mala puede parecer buena.
      faltaEnEncargo(borrador, d)
  if (falta.length) return no(...falta)
  const n = structuredClone(d)
  n.encargos.push({
    ...structuredClone(b),
    id: `E-${n.proximo}`,
    ...(delUsuario ? { delUsuario: true as const } : {}),
    estado: 'cola',
    orden: Math.max(0, ...n.encargos.map((e) => e.orden)) + 1,
    huellas: {},
    avisos: [],
    frenos: 0,
    vueltas: 0,
    historia: [{ cuando: ahora, que: 'en la cola' }],
  })
  n.proximo++
  return { ok: true, datos: n }
}

/** Cambia lo que dice un encargo sin terminar. Uno que ya arrancó no puede pasar a cambiar algo que no se mezcla y otro ya tiene. */
export function cambiar(
  d: DatosEncargos,
  id: string,
  cambios: Partial<Omit<Borrador, 'proyecto' | 'frente'>>,
  ahora: number,
): Resultado {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return no(`No hay un encargo ${id}`)
  if (e.estado === 'hecho' || e.estado === 'cancelado')
    return no(`«${e.titulo}» ya se cerró: deja otro encargo`)
  const crudo: Encargo = { ...e, ...cambios }
  // Pasar a `arma` algo que entregaba lo saca de ahí: no hace falta repetir la lista (T-431).
  if (cambios.arma && !cambios.entrega)
    crudo.entrega = e.entrega.filter((x) => !cambios.arma?.some((r) => clave(limpia(r)) === clave(x.a)))
  const falta = faltaEnEncargo(crudo, d, id)
  if (falta.length) return no(...falta)
  const { arma: _a, borra: _b, condiciones: _c, ...lo } = crudo
  const nuevo: Encargo = { ...lo, ...emparejar(crudo) }
  // La hoja es de lo que entrega: sin nada que entregar, no se le pide.
  if (e.entrega.length && !nuevo.entrega.length && !cambios.hoja) delete nuevo.hoja
  if (enMarcha(e))
    for (const o of d.encargos) {
      if (o.id === id || !enMarcha(o) || !mismoProyecto(o.proyecto, e.proyecto)) continue
      // Lo que ya compartían antes del cambio no lo frena: solo lo nuevo.
      // Lo que los dos ya cambiaban y ahora este arma, tampoco: los dos trabajan hace rato (T-431).
      const antes = new Set(sePisan(o, e).map(clave))
      const compartian = new Set(enComun(loQueCambia(o), loQueCambia(e)).map(clave))
      const yaEra = (r: string) =>
        antes.has(clave(r)) || (compartian.has(clave(r)) && (nuevo.arma ?? []).some((a) => estaEn(r, a)))
      const en = sePisan(o, nuevo).filter((r) => !yaEra(r))
      if (en.length)
        return no(`Se pisa con «${o.titulo}», que está en marcha: los dos cambian ${en.join(' y ')}`)
    }
  return {
    ok: true,
    datos: con(d, id, (x) => {
      for (const k of ['arma', 'borra', 'hoja', 'condiciones'] as const) delete x[k]
      Object.assign(x, structuredClone(nuevo))
      if (x.pesado?.dichas.every((r) => x.arma?.some((a) => estaEn(r, a)))) delete x.pesado.texto
      contar(x, ahora, 'cambiado')
    }),
  }
}

/**
 * La conversación empezó de verdad (al abrirlo, retomarlo o despertarlo): recién ahí trabaja. `dichos`: cuántos avisos
 * llevaba el mensaje; los que llegaron mientras se mandaba quedan para el próximo. Sin él, todos.
 */
export function empezo(
  d: DatosEncargos,
  id: string,
  donde: { copia?: string; chat?: string },
  ahora: number,
  dichos = Number.POSITIVE_INFINITY,
): DatosEncargos {
  return con(d, id, (e, n) => {
    if (e.estado === 'hecho' || e.estado === 'cancelado') return
    if (e.estado !== 'trabajando') contar(e, ahora, 'trabajando')
    e.estado = 'trabajando'
    e.avisos = e.avisos.slice(dichos)
    delete e.cortado
    delete e.frenadoPor
    delete e.arranque
    delete e.enFila
    if (donde.chat) e.chat = donde.chat
    if (donde.copia) {
      const copia = donde.copia
      // La copia sigue con el próximo encargo de su frente: el anterior ya no la cierra.
      for (const o of n.encargos) if (o.id !== id && o.copia && mismoProyecto(o.copia, copia)) delete o.copia
      e.copia = copia
    }
    for (const t of n.turnos) if (esDe(t, quienEs(e)) && t.paso === 'retenido') t.paso = 'dado'
  })
}

/**
 * El usuario le escribió a un frente con su encargo abierto: lo retoma, y lo de antes no cuenta. Uno cerrado que
 * todavía no se juntó se reabre: el mensaje es sobre ese trabajo.
 */
export function escribioElUsuario(d: DatosEncargos, id: string, ahora: number): DatosEncargos {
  const abierto = con(d, id, (e) => {
    if (e.estado !== 'hecho' || e.juntado !== undefined) return
    e.estado = 'trabajando'
    sinPedido(e)
    contar(e, ahora, 'reabierto')
  })
  const n = empezo(abierto, id, {}, ahora)
  return con(n, id, (e) => {
    e.frenos = 0
    e.vueltas = 0
    delete e.colgados
    delete e.pidioCierre
    sinFallas(e)
    // Lo que le escribe el usuario vale más que lo que detuvo el Director.
    delete e.detenido
  })
}

/**
 * Pide turnos. `orden`: el programa que lanza Iridium cuando le toque, con el motor o las pruebas y, si es para correrlo
 * en el proyecto sin tener la carpeta, también con ella: se suelta sola al terminar. El que pide la carpeta otra vez
 * después de que se le devolvió va en el lugar que tenía. Con el pedido anotado, `queToca` dice si ya se le puede dar.
 */
export function pedir(
  d: DatosEncargos,
  q: Quien,
  turnos: readonly Recurso[],
  ahora: number,
  orden?: string,
  minutos?: number,
  sola?: boolean,
  commit?: string,
): Resultado {
  if (!esDelChat(q.encargo)) {
    const e = d.encargos.find((x) => x.id === q.encargo && mismoProyecto(x.proyecto, q.proyecto))
    if (!e) return no(`No hay un encargo ${q.encargo}`)
    if (e.estado !== 'trabajando') return no(`«${e.titulo}» no está trabajando`)
  }
  const pide = RECURSOS.filter((r) => turnos.includes(r))
  const tiene = (r: Recurso) => turnosDe(d, q).some((t) => t.que === r)
  if (!pide.length) return no('Falta qué turno pide')
  if (orden !== undefined) {
    if (!orden.trim()) return no('Falta qué correr')
    const conCarpeta = pide.includes('carpeta')
    const usa = pide.filter((r) => r !== 'carpeta')
    if (usa.length !== 1) return no('Un programa se corre con el turno del motor o el de pruebas')
    if (enFoto(q.encargo) && pide.join() !== 'pruebas') return no('Sin la carpeta solo se corren pruebas')
    if (conCarpeta && q.encargo === 'chat') return no('Pide la carpeta con `turno`, corre y suéltala')
    if (conCarpeta && tiene('carpeta')) return no('Ya tienes la carpeta: corre la orden sin pedirla')
    if (vivos(d, q).some((p) => conCarpeta || p.turno === usa[0]))
      return no('Ya tienes un programa corriendo con ese turno: espera a que termine')
    if (q.encargo === 'chat' && !tiene('carpeta'))
      return no(
        'Para usar el motor, primero pide la carpeta. Unas pruebas las pides sin ella, con `con: pruebas`',
      )
  } else {
    if (q.encargo === CORRIDA) return no('Falta qué correr')
    if (pide.includes('pruebas')) return no('El turno de pruebas se pide con el programa que lo usa')
    if (pide.includes('motor') && !pide.includes('carpeta') && !tiene('carpeta'))
      return no('El motor se pide con la carpeta')
    // Quien espera la carpeta con el motor en la mano, y quien tiene la carpeta y espera el motor, no saldrían nunca.
    if (pide.includes('carpeta') && !tiene('carpeta') && tiene('motor'))
      return no('Espera a que termine lo que corre en el motor y pide la carpeta después')
    // La tenía solo para una orden y ahora la quiere para trabajar: deja de soltarse sola.
    if (pide.includes('carpeta') && turnosDe(d, q).some((t) => t.porOrden && t.paso !== 'dando')) {
      const suya = seQuedaConElla(d, q)
      return pide.every(tiene) ? { ok: true, datos: suya } : pedir(suya, q, pide, ahora)
    }
    if (pide.every(tiene)) return no('Ya tienes ese turno')
  }
  const ya = pedidoDe(d, q)
  if (ya && (ya.orden !== orden || ya.turnos.join() !== pide.join()))
    return no(
      'Ya esperas un turno: termina de responder y te aviso cuando te toque. Si ya no lo quieres, retíralo con ' +
        '`turno` y la acción cancelar',
    )
  if (ya) return { ok: true, datos: d }
  const n = structuredClone(d)
  const lugar = pide.includes('carpeta') ? n.encargos.find((x) => x.id === q.encargo)?.lugar : undefined
  const pedido: Pedido = {
    turnos: pide,
    desde: lugar ?? ahora,
    ...(lugar === undefined ? {} : { pidio: ahora }),
    ...(orden ? { orden } : {}),
    ...(orden && minutos ? { minutos } : {}),
    ...(orden && sola ? { sola: true as const } : {}),
  }
  if (esDelChat(q.encargo))
    n.pedidosChat.push({
      ...pedido,
      proyecto: q.proyecto,
      ...(enFoto(q.encargo) ? { foto: true as const } : {}),
      ...(commit ? { commit } : {}),
    })
  else {
    const e = n.encargos.find((x) => x.id === q.encargo)
    if (e) {
      // Que le hayan pedido cerrar se olvida al recibir el turno, no al pedirlo: si se le niega siempre, no seguiría
      // dando vueltas sin fin.
      e.pide = pedido
      contar(e, ahora, `pide ${pide.join(' y ')}`)
      // Si lo retira y lo vuelve a pedir, el plazo es el mismo.
      if (orden && (e.fallas?.length ?? 0) >= MAXIMO_FALLAS) e.decide ??= ahora
    }
  }
  return { ok: true, datos: n }
}

/** Por qué no se le dio lo que se eligió darle, para el registro. */
export function porQueNoSeDio(d: DatosEncargos, q: Quien, turnos: readonly Recurso[], corta = false): string {
  if (!pedidoDe(d, q)) return 'ya no lo pide'
  const otros = d.turnos.filter((x) => !esDe(x, q))
  const t = turnos.map((r) => siLeToca(otros, r, q.proyecto, corta)).find((x) => x)
  return t ? `${t.que} ya es de ${t.encargo}` : 'lo que pide cambió'
}

/** Quién ocupa ya lo que se eligió darle, por el lugar que se eligió. */
const siLeToca = (ocupan: readonly Turno[], que: Recurso, proyecto: string, corta: boolean) =>
  corta && que === 'pruebas'
    ? hayLugarCorto(ocupan, proyecto)
      ? undefined
      : ocupan.find((t) => t.que === que)
    : quienLoOcupa(ocupan, que, proyecto)

/**
 * Anota los turnos antes de tocar nada: la carpeta queda «dando», con dueño, aunque Iridium se corte. `corta`: las pruebas
 * van por el lugar de las cortas.
 */
export function empezarADar(d: DatosEncargos, q: Quien, ahora: number, corta = false): DatosEncargos {
  const n = structuredClone(d)
  const p = pedidoDe(n, q)
  if (!p || (p.orden && !p.turnos.includes('carpeta'))) return n
  const faltan = p.turnos.filter((r) => !turnosDe(n, q).some((t) => t.que === r))
  if (faltan.some((r) => siLeToca(n.turnos, r, q.proyecto, corta))) return n
  const paso = faltan.includes('carpeta') ? 'dando' : 'dado'
  for (const que of faltan)
    n.turnos.push({
      que,
      proyecto: q.proyecto,
      encargo: q.encargo,
      desde: ahora,
      paso,
      ...(p.orden && que === 'carpeta' ? { porOrden: true as const } : {}),
      ...(corta && que === 'pruebas' ? { corta: true as const } : {}),
    })
  return n
}

/**
 * La carpeta está lista. `contesto`: la IA esperaba la respuesta y ya lo sabe; si no, hay que despertarla. En uno ya
 * cerrado, dar la carpeta era juntar: termina ahí y la suelta.
 */
export function turnoDado(d: DatosEncargos, q: Quien, contesto: boolean, ahora: number): DatosEncargos {
  const n = structuredClone(d)
  const suyos = n.turnos.filter((t) => esDe(t, q))
  // Se canceló o pasó al chat mientras se daba: ya no es suyo.
  if (!suyos.length) return n
  for (const t of suyos) {
    t.paso = 'dado'
    delete t.fallos
  }
  const pedido = pedidoDe(n, q)
  const estaba = n.encargos.find((x) => x.id === q.encargo)?.enFila
  sacarPedido(n, q)
  const e = n.encargos.find((x) => x.id === q.encargo)
  if (!e) return n
  // El de una orden termina de esperar cuando corre (`programaLanzado`).
  if (pedido && !(pedido.orden && e.estado === 'trabajando')) anotarEspera(n, e, pedido, ahora)
  if (e.estado === 'hecho' || e.estado === 'cancelado') {
    n.turnos = n.turnos.filter((t) => !esDe(t, q) || t.que !== 'carpeta')
    e.juntado = ahora
    contar(e, ahora, 'juntado')
  } else if (e.estado === 'trabajando') {
    delete e.pidioCierre
    delete e.lugar
    e.vueltas = 0
    contar(e, ahora, `recibe ${(pedido?.turnos ?? suyos.map((t) => t.que)).join(' y ')}`)
    // Era para una orden: falta correrla, y de cómo salió se entera al terminar.
    const usa = pedido?.turnos.filter((r) => r !== 'carpeta') ?? []
    if (pedido?.orden && usa.length) {
      e.pide = { ...pedido, turnos: usa }
      if (estaba) e.enFila = true
      return n
    }
    // El motor con la carpeta ya en la mano llega a mitad de lo que hace en ella: ahí no terminó nada.
    if (!contesto) {
      const pesado = e.pesado?.texto
      if (e.pesado) delete e.pesado.texto
      e.avisos.push({
        por: 'turno',
        ...(pedido?.turnos.includes('carpeta') ? { parte: true as const } : {}),
        ...(pesado ? { pesado } : {}),
      })
    }
  } else retener(n, q)
  return n
}

/**
 * No se le puede dar por algo que tiene que resolver él (choca al juntar, falta la hoja, un destino cambió por otro
 * lado) y la carpeta no cambió: los turnos vuelven y su lugar en la fila se le guarda. Uno ya cerrado se reabre en su copia; uno cancelado aparta lo suyo.
 */
export function turnoNegado(
  d: DatosEncargos,
  q: Quien,
  motivo: string,
  contesto: boolean,
  ahora: number,
): DatosEncargos {
  const n = structuredClone(d)
  n.turnos = n.turnos.filter((t) => !esDe(t, q) || t.paso !== 'dando')
  const pedido = pedidoDe(n, q)
  sacarPedido(n, q)
  const e = n.encargos.find((x) => x.id === q.encargo)
  if (!e) return n
  if (pedido?.turnos.includes('carpeta')) e.lugar = pedido.desde
  if (pedido) anotarEspera(n, e, pedido, ahora)
  contar(e, ahora, `no se pudo: ${motivo}`)
  if (e.estado === 'cancelado') {
    if (e.copia) e.descartar = true
  } else if (e.estado === 'hecho') {
    e.vueltas++
    if (e.vueltas > MAXIMO_VUELTAS) {
      e.frenos = MAXIMO_FRENOS - 1
      frenar(n, e, 'error', ahora)
    } else {
      e.estado = 'trabajando'
      e.avisos.push({ por: 'negado', detalle: motivo })
    }
  } else if (e.estado === 'trabajando' && !contesto) {
    e.vueltas++
    if (e.vueltas > MAXIMO_VUELTAS) {
      e.frenos = MAXIMO_FRENOS - 1
      frenar(n, e, 'error', ahora)
    } else {
      delete e.pidioCierre
      e.avisos.push({ por: 'negado', detalle: motivo })
    }
  }
  return n
}

/**
 * No se le puede dar por algo que se arregla solo o con el usuario (el proyecto tiene cambios sin guardar, no hay
 * lugar): los turnos vuelven y el pedido queda esperando.
 */
export function turnoDevuelto(d: DatosEncargos, q: Quien): DatosEncargos {
  const n = structuredClone(d)
  n.turnos = n.turnos.filter((t) => !esDe(t, q) || t.paso !== 'dando')
  const e = n.encargos.find((x) => x.id === q.encargo)
  // Uno dado a medias que ya no tenía pedido: sin él, no lo volvería a pedir nadie.
  if (e && (e.estado === 'hecho' || e.estado === 'cancelado') && !e.pide)
    e.pide = { turnos: ['carpeta'], desde: d.turnos.find((t) => esDe(t, q))?.desde ?? 0 }
  return n
}

/** Anota, o quita, que lo que espera es lugar en la papelera. Se va también con el pedido. */
export function anotarSinPapelera(
  d: DatosEncargos,
  id: string,
  falta: PapeleraSinLugar | null,
): DatosEncargos {
  return con(d, id, (e) => {
    if (!e.pide) return
    if (falta) e.pide.papelera = falta
    else delete e.pide.papelera
  })
}

/** Deja de esperar un turno: el chat del proyecto no lo recibe después, porque nadie lo despertaría para usarlo. */
export function retirarPedido(d: DatosEncargos, q: Quien): DatosEncargos {
  const n = structuredClone(d)
  sacarPedido(n, q)
  return n
}

/** Un frente cancela lo que pidió y todavía no recibió (T-387): el turno, o la orden que esperaba. Pierde su lugar en la fila. */
export function cancelarPedido(d: DatosEncargos, q: Quien, ahora: number): Resultado {
  if (!pedidoDe(d, q)) return no('No tienes ningún pedido en espera')
  if (esDelChat(q.encargo)) return { ok: true, datos: retirarPedido(d, q) }
  if (turnosDe(d, q).some((t) => t.paso === 'dando')) return no('Se está preparando la carpeta')
  return {
    ok: true,
    datos: con(d, q.encargo, (e, n) => {
      if (e.pide) anotarEspera(n, e, e.pide, ahora)
      sinPedido(e)
      delete e.lugar
      contar(e, ahora, 'cancela su pedido')
    }),
  }
}

// ── Lo que hace el Director con los que están en marcha (T-463) ──────────────────────────────────────────────────

/**
 * Le escribe a la IA de un frente: le llega apenas esté quieta. `retirar`: además saca de la fila lo que esperaba, porque
 * lo que le dice lo reemplaza. Uno que detuvo el usuario no sigue por esto.
 */
export function escribioElDirector(
  d: DatosEncargos,
  id: string,
  mensaje: string,
  retirar: boolean,
  ahora: number,
): Resultado {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return no(`No hay un encargo ${id}`)
  if (!mensaje.trim()) return no('Falta el mensaje')
  if (e.estado === 'hecho' || e.estado === 'cancelado')
    return no(`«${e.titulo}» ya se cerró: deja otro encargo`)
  if (e.estado === 'cola' && !e.cortado)
    return no(`«${e.titulo}» todavía no empezó: cambia lo que dice con la acción cambiar`)
  if (e.estado === 'frenado' && e.frenadoPor === 'usuario')
    return no(`«${e.titulo}» lo detuvo el usuario: pídele que lo haga seguir`)
  if (retirar && turnosDe(d, quienEs(e)).some((t) => t.paso === 'dando'))
    return no('Se le está preparando la carpeta: prueba en un momento')
  return {
    ok: true,
    datos: con(e.estado === 'frenado' ? queSiga(d, id, ahora) : d, id, (x, n) => {
      const retirado = retirar ? x.pide : undefined
      if (retirado) {
        anotarEspera(n, x, retirado, ahora)
        sinPedido(x)
        delete x.lugar
      }
      // Lo que se le pide ahora es otra cosa: que no cuente como que ya se le pidió cerrar.
      delete x.pidioCierre
      sinFallas(x)
      x.avisos.push({
        por: 'director',
        detalle: mensaje.trim(),
        ...(retirado ? { motivo: retirado.orden ?? 'la carpeta' } : {}),
      })
      contar(x, ahora, retirado ? 'le escribe el Director y retira su pedido' : 'le escribe el Director')
    }),
  }
}

/** El Director decide que corra otra vez, aunque las últimas hayan terminado con error (T-463). */
export function queSigaCorriendo(d: DatosEncargos, id: string, ahora: number): Resultado {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return no(`No hay un encargo ${id}`)
  if (e.estado === 'hecho' || e.estado === 'cancelado') return no(`«${e.titulo}» ya se cerró`)
  if ((e.fallas?.length ?? 0) < MAXIMO_FALLAS)
    return no(`«${e.titulo}» no espera que decidas: no tiene dos corridas seguidas con error`)
  return {
    ok: true,
    datos: con(d, id, (x) => {
      sinFallas(x)
      contar(x, ahora, 'el Director deja que siga corriendo')
    }),
  }
}

/** El Director cierra uno que ya está junto con el proyecto: sale de la fila y siguen los que lo esperaban. */
export function cerroElDirector(d: DatosEncargos, id: string, cierre: Cierre, ahora: number): Resultado {
  // Uno que se frenó solo o se cortó también se puede dar por terminado; el que detuvo el usuario, no.
  const listo = con(d, id, (e) => {
    if (paraRetomar(e) || (e.estado === 'frenado' && e.frenadoPor !== 'usuario')) {
      e.estado = 'trabajando'
      delete e.cortado
      delete e.frenadoPor
    }
  })
  const r = cerrar(listo, id, cierre, false, ahora)
  return r.ok ? { ok: true, datos: con(r.datos, id, (e) => contar(e, ahora, 'lo cerró el Director')) } : r
}

/** Pone primero esos encargos, en ese orden, para arrancar y para los turnos; los demás siguen por orden de llegada. */
export function ordenarFila(d: DatosEncargos, proyecto: string, ids: readonly string[]): Resultado {
  const suyos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && !terminado(e))
  const mal = ids.filter((id) => !suyos.some((e) => e.id === id))
  if (mal.length) return no(`No hay un encargo abierto ${mal.join(', ')}`)
  if (new Set(ids).size !== ids.length) return no('Hay un encargo repetido')
  const n = structuredClone(d)
  for (const e of n.encargos) {
    if (!mismoProyecto(e.proyecto, proyecto)) continue
    const i = ids.indexOf(e.id)
    if (i < 0) delete e.prioridad
    else e.prioridad = i + 1
  }
  return { ok: true, datos: n }
}

/**
 * En qué lista se puede cambiar el lugar de un encargo: la `fila` de los turnos o la `cola` de los que no empezaron; null
 * si su lugar no se elige (lo abrió un mensaje del usuario, va a la fuerza o no espera en ninguna).
 */
export function seOrdenaEn(e: Encargo): 'fila' | 'cola' | null {
  if (terminado(e) || e.delUsuario) return null
  if (e.pide) return 'fila'
  return porEmpezar(e) && e.arranque !== 'ya' ? 'cola' : null
}

/**
 * Pone un encargo justo antes o después de otro de su misma lista (E-213). Es `ordenarFila` con lo que hace falta
 * nombrar: lo que ya estaba ordenado, y del principio hasta donde deja de alcanzar con el orden de llegada.
 */
export function moverEnLaFila(
  d: DatosEncargos,
  proyecto: string,
  id: string,
  donde: 'antes' | 'despues',
  de: string,
): Resultado {
  const suyo = (x: string) => d.encargos.find((e) => e.id === x && mismoProyecto(e.proyecto, proyecto))
  const [e, otro] = [suyo(id), suyo(de)]
  if (!e || !otro || e === otro) return no('Ese encargo ya no está')
  const lista = seOrdenaEn(e)
  if (!lista || seOrdenaEn(otro) !== lista)
    return no(`«${(lista ? otro : e).titulo}» ya no está en esa lista: míralo de nuevo`)
  const deAca = (x: Encargo | undefined): x is Encargo =>
    !!x && mismoProyecto(x.proyecto, proyecto) && seOrdenaEn(x) === lista
  const antes =
    lista === 'cola'
      ? ordenDeLaCola(d).filter(deAca)
      : pedidos(d)
          .map(({ quien }) => d.encargos.find((x) => x.id === quien.encargo))
          .filter(deAca)
  const nuevo = antes.filter((x) => x !== e)
  nuevo.splice(nuevo.indexOf(otro) + (donde === 'despues' ? 1 : 0), 0, e)
  const cuando = (x: Encargo) => (lista === 'cola' ? x.orden : (x.pide?.desde ?? 0))
  const llegaron = d.encargos.filter(deAca).sort((a, b) => cuando(a) - cuando(b))
  let hasta = nuevo.length
  while (hasta > 0) {
    const x = nuevo[hasta - 1] as Encargo
    const sigue = nuevo[hasta]
    if (x.prioridad !== undefined || (sigue && llegaron.indexOf(x) > llegaron.indexOf(sigue))) break
    hasta--
  }
  const nombrados = nuevo.slice(0, hasta).map((x) => x.id)
  // Lo que se ordenó de la otra lista conserva su lugar entre estos.
  const ids: string[] = []
  for (const x of d.encargos
    .filter((x) => mismoProyecto(x.proyecto, proyecto) && !terminado(x) && x.prioridad !== undefined)
    .sort((a, b) => (a.prioridad ?? 0) - (b.prioridad ?? 0))) {
    const va = nombrados.includes(x.id) ? nombrados.find((n) => !ids.includes(n)) : x.id
    if (va) ids.push(va)
  }
  return ordenarFila(d, proyecto, [...ids, ...nombrados.filter((n) => !ids.includes(n))])
}

// ── La cola que dirige el Director (T-441) ───────────────────────────────────────────────────────────────────────

/** Cómo empieza uno que no empezó: a la fuerza, por la cola o a mano. */
export function ponerArranque(
  d: DatosEncargos,
  id: string,
  como: Arranque | 'cola',
  ahora: number,
): Resultado {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return no(`No hay un encargo ${id}`)
  if (e.estado !== 'cola' || enMarcha(e)) return no(`«${e.titulo}» ya empezó o se cerró`)
  return {
    ok: true,
    datos: con(d, id, (x) => {
      if (como === 'cola') delete x.arranque
      else x.arranque = como
      contar(x, ahora, como === 'ya' ? 'empezar ya' : como === 'mano' ? 'para empezar a mano' : 'a la cola')
    }),
  }
}

/** El Director detiene la cola de un proyecto o, con `ids`, solo esos. Lo que corre termina; nada pierde su lugar. */
export function detenerCola(
  d: DatosEncargos,
  proyecto: string,
  ids: readonly string[],
  por: string,
  ahora: number,
): Resultado {
  if (!por.trim()) return no('Falta por qué se detiene')
  const n = structuredClone(d)
  const detencion = { desde: ahora, por: por.trim() }
  if (!ids.length) {
    if (colaDetenida(d, proyecto)) return no('La cola ya está detenida')
    n.detenidas = [...(n.detenidas ?? []), { proyecto, ...detencion }]
    return { ok: true, datos: n }
  }
  const mal = sinAbrir(d, proyecto, ids)
  if (mal.length) return no(`No hay un encargo abierto ${mal.join(', ')}`)
  for (const e of n.encargos) if (ids.includes(e.id)) e.detenido ??= detencion
  return { ok: true, datos: n }
}

/** Suelta la cola de un proyecto o, con `ids`, solo esos encargos. */
export function soltarCola(d: DatosEncargos, proyecto: string, ids: readonly string[]): Resultado {
  const n = structuredClone(d)
  if (!ids.length) {
    if (!colaDetenida(d, proyecto)) return no('La cola no está detenida')
    const quedan = (n.detenidas ?? []).filter((x) => !mismoProyecto(x.proyecto, proyecto))
    if (quedan.length) n.detenidas = quedan
    else delete n.detenidas
    return { ok: true, datos: n }
  }
  const mal = ids.filter(
    (id) => !d.encargos.some((e) => e.id === id && e.detenido && mismoProyecto(e.proyecto, proyecto)),
  )
  if (mal.length) return no(`No está detenido ${mal.join(', ')}`)
  for (const e of n.encargos) if (ids.includes(e.id)) delete e.detenido
  return { ok: true, datos: n }
}

const sinAbrir = (d: DatosEncargos, proyecto: string, ids: readonly string[]) =>
  ids.filter(
    (id) => !d.encargos.some((e) => e.id === id && mismoProyecto(e.proyecto, proyecto) && !terminado(e)),
  )

/** Ya no corre nada en un proyecto con la cola detenida. `aviso`: lo que hay que contarle a su chat, si no lo sabe. */
export function colaQuieta(
  d: DatosEncargos,
  proyecto: string,
  aviso?: Omit<PorContar, 'proyecto'>,
): DatosEncargos {
  const n = structuredClone(d)
  const suya = colaDetenida(n, proyecto)
  if (!suya || suya.quieta) return d
  suya.quieta = true
  return aviso ? contarAlChat(n, { proyecto, ...aviso }) : n
}

export function ponerTope(d: DatosEncargos, tope: number): Resultado {
  if (!Number.isInteger(tope) || tope < 1 || tope > TOPE_MAXIMO)
    return no(`El tope es un número entero de 1 a ${TOPE_MAXIMO}`)
  return { ok: true, datos: { ...structuredClone(d), tope } }
}

/** Deja algo de la cola para contárselo al chat del proyecto: lo despierta y va con su próximo mensaje. */
export function contarAlChat(d: DatosEncargos, que: PorContar): DatosEncargos {
  return { ...structuredClone(d), porContar: [...(d.porContar ?? []), que] }
}

/** Ya se le contó todo eso. */
export function contadoDeLaCola(d: DatosEncargos, dichos: readonly PorContar[]): DatosEncargos {
  const quedan = (d.porContar ?? []).filter(
    (x) => !dichos.some((y) => y.texto === x.texto && mismoProyecto(x.proyecto, y.proyecto)),
  )
  const { porContar: _, ...n } = structuredClone(d)
  return { ...n, ...(quedan.length ? { porContar: quedan } : {}) }
}

/** Anota que el Director pidió poner la versión nueva, o que ya se resolvió. */
export function anotarVersionPedida(
  d: DatosEncargos,
  v: NonNullable<DatosEncargos['versionPedida']> | null,
): DatosEncargos {
  const { versionPedida: _, ...n } = structuredClone(d)
  return { ...n, ...(v ? { versionPedida: v } : {}) }
}

/** Cómo terminó la corrida que pidió el chat del proyecto, para despertarlo (T-463). */
export function avisoDeCorrida(p: Programa): PorContar {
  const como = p.colgado
    ? `Iridium la cortó por colgada: ${p.colgado}`
    : p.codigo === undefined
      ? 'se cortó sin terminar'
      : p.codigo === 0
        ? 'terminó bien (código 0)'
        : `terminó con error (código ${p.codigo})`
  return {
    proyecto: p.proyecto,
    corto: `la corrida que pidió ${p.codigo === 0 && !p.colgado ? 'terminó bien' : p.codigo === undefined ? 'se cortó' : 'terminó con error'}`,
    texto:
      `La corrida que pediste, «${p.orden}», ${como}. ${p.foto ? `Usó una foto del commit ${p.foto.slice(0, 8)}. ` : ''}` +
      'Lo que escribió, con `correr` sin orden',
    corrida: true,
  }
}

/** Las corridas de un encargo y cuántas terminaron con error, de su historia. */
export function corridasDe(e: Encargo): { corridas: number; fallaron: number } {
  const fin = e.historia.flatMap((h) => /^terminó: [\s\S]* \((-?\d+)\)$/.exec(h.que)?.[1] ?? [])
  return { corridas: fin.length, fallaron: fin.filter((c) => c !== '0').length }
}

/** Ya se borró lo que nombró: si alguien lo vuelve a poner, no se borra de nuevo. */
export function yaBorro(d: DatosEncargos, id: string): DatosEncargos {
  return con(d, id, (e) => {
    delete e.borra
  })
}

/**
 * Lo pesado que se copia antes de darle la carpeta (T-431): queda para decírselo. De cada carpeta, una vez: si se
 * repitiera en cada turno, terminaría pasando a `arma` algo que nadie rehace.
 */
export function anotarPesadas<T extends { ruta: string }>(
  d: DatosEncargos,
  id: string,
  pesadas: readonly T[],
  enTexto: (nuevas: readonly T[]) => string,
): DatosEncargos {
  return con(d, id, (e) => {
    const dichas = e.pesado?.dichas ?? []
    const nuevas = pesadas.filter((p) => !dichas.some((x) => clave(x) === clave(p.ruta)))
    if (e.estado !== 'trabajando' || !nuevas.length) return
    e.pesado = {
      dichas: [...dichas, ...nuevas.map((p) => p.ruta)],
      texto: [e.pesado?.texto, enTexto(nuevas)].filter(Boolean).join('\n\n'),
    }
  })
}

/** Ya se lo dijo lo que tenía en la mano. */
export function pesadoDicho(d: DatosEncargos, id: string): DatosEncargos {
  return con(d, id, (e) => {
    if (e.pesado) delete e.pesado.texto
  })
}

/** Cómo quedaron los archivos del proyecto que Iridium miró o llevó. `sin`: los que dejan de darse por vistos. */
export function anotarHuellas(
  d: DatosEncargos,
  id: string,
  huellas: Record<string, string>,
  sin: readonly string[] = [],
): DatosEncargos {
  return con(d, id, (e) => {
    e.huellas = { ...e.huellas, ...huellas }
    for (const k of sin) delete e.huellas[k]
  })
}

/** Cómo estaba la carpeta al darla. */
export function anotarBase(
  d: DatosEncargos,
  q: Quien,
  base: { commit: string; sucios: string[] },
): DatosEncargos {
  const n = structuredClone(d)
  for (const t of n.turnos) if (esDe(t, q) && t.que === 'carpeta') t.base = base
  return n
}

/** Suma lo que cambió en el proyecto y no estaba en el encargo, sin lo que todos tocan. */
export function anotarFuera(
  d: DatosEncargos,
  id: string,
  archivos: readonly string[],
  donde: 'fuera' | 'mientras' = 'fuera',
): DatosEncargos {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return d
  const suyas = [...loQueCambia(e), ...(e.hoja ? [limpia(e.hoja)] : [])]
  const ya = new Set([...(e.fuera ?? []), ...(e[donde] ?? [])].map(clave))
  const nuevos = archivos.filter(
    (r) => !ya.has(clave(r)) && !esDeSiempre(e.frente, r) && !enComun(suyas, [r]).length,
  )
  if (!nuevos.length) return d
  return con(d, id, (x) => {
    x[donde] = [...(x[donde] ?? []), ...nuevos]
  })
}

export function anotarChat(d: DatosEncargos, id: string, chat: string): DatosEncargos {
  return con(d, id, (e) => {
    e.chat = chat
  })
}

/** Su conversación ya no existe: la próxima vez empieza una nueva en su misma copia. */
export function olvidarChat(d: DatosEncargos, id: string): DatosEncargos {
  return con(d, id, (e) => {
    delete e.chat
  })
}

/** Su copia tiene algo que no se juntó, aunque se había dado por junta: se junta. */
export function volverAJuntar(d: DatosEncargos, id: string, ahora: number): DatosEncargos {
  return con(d, id, (e) => {
    if (e.estado !== 'hecho' || e.pide) return
    delete e.juntado
    e.pide = { turnos: ['carpeta'], desde: ahora }
    contar(e, ahora, 'quedaba algo sin juntar')
  })
}

/** El proyecto ya no está: lo suyo se olvida. */
export function olvidarProyecto(d: DatosEncargos, proyecto: string): DatosEncargos {
  const deOtro = (x: { proyecto: string }) => !mismoProyecto(x.proyecto, proyecto)
  return {
    ...structuredClone(d),
    encargos: d.encargos.filter(deOtro),
    turnos: d.turnos.filter(deOtro),
    programas: d.programas.filter(deOtro),
    pedidosChat: d.pedidosChat.filter(deOtro),
    despertares: d.despertares.filter(deOtro),
    ...(d.frenadas ? { frenadas: d.frenadas.filter((p) => !mismoProyecto(p, proyecto)) } : {}),
    ...(d.detenidas ? { detenidas: d.detenidas.filter(deOtro) } : {}),
    ...(d.porContar ? { porContar: d.porContar.filter(deOtro) } : {}),
    ...(d.completas ? { completas: d.completas.filter(deOtro) } : {}),
  }
}

/** Frenar todo (PA-20) o reanudar la cola de un proyecto. Los encargos quedan como están: lo que trabajaba, a medias. */
export function ponerFrenada(d: DatosEncargos, proyecto: string, frenada: boolean): DatosEncargos {
  if (estaFrenada(d, proyecto) === frenada) return d
  const { frenadas = [], ...n } = structuredClone(d)
  const quedan = frenada ? [...frenadas, proyecto] : frenadas.filter((p) => !mismoProyecto(p, proyecto))
  return { ...n, ...(quedan.length ? { frenadas: quedan } : {}) }
}

/** El usuario detiene uno cuya IA está quieta (corre su programa o espera un turno): no hay respuesta que cortar. */
export function detenerQuieto(d: DatosEncargos, id: string, ahora: number): DatosEncargos {
  return con(d, id, (e, n) => {
    if (e.estado === 'trabajando' || paraRetomar(e)) frenar(n, e, 'usuario', ahora)
  })
}

/** «Que siga»: uno que detuvo el usuario, o que se frenó dos veces, vuelve primero y con la cuenta en cero. */
export function queSiga(d: DatosEncargos, id: string, ahora: number): DatosEncargos {
  return con(d, id, (e) => {
    if (e.estado !== 'frenado') return
    e.estado = 'cola'
    e.cortado = true
    e.frenos = 0
    e.vueltas = 0
    delete e.colgados
    delete e.frenadoPor
    sinFallas(e)
    contar(e, ahora, 'que siga')
  })
}

/** Falló a mitad de llevar los archivos: sigue «dando» para un intento más; después, la carpeta pasa al chat. */
export function fallaAlDar(d: DatosEncargos, q: Quien, motivo: string, ahora: number): DatosEncargos {
  const n = structuredClone(d)
  const carpeta = n.turnos.find((t) => esDe(t, q) && t.que === 'carpeta' && t.paso === 'dando')
  if (!carpeta) return n
  carpeta.fallos = (carpeta.fallos ?? 0) + 1
  if (carpeta.fallos < 2) return n
  sacarPedido(n, q)
  const e = n.encargos.find((x) => x.id === q.encargo)
  if (e) {
    contar(e, ahora, `no se pudo entregar: ${motivo}`)
    if (e.estado === 'cancelado') {
      if (e.copia) e.descartar = true
    } else {
      // No se arregla solo: no se lo vuelve a lanzar.
      e.frenos = Math.max(e.frenos, MAXIMO_FRENOS - 1)
      frenar(n, e, 'error', ahora)
    }
  }
  pasarAlChat(n, q)
  n.turnos = n.turnos.filter((t) => !esDe(t, q) || t.que === 'carpeta')
  return n
}

/**
 * Suelta la carpeta (y con ella el motor), o solo el motor. Que no quede nada sin guardar lo mira antes el disco.
 * `huellas`: cómo quedaron sus destinos. `vuelve`: la orden que no llegó a correr sigue en la fila, en su lugar.
 */
export function soltar(
  d: DatosEncargos,
  q: Quien,
  que: 'todo' | 'motor',
  ahora: number,
  huellas?: Record<string, string>,
  vuelve = false,
): Resultado {
  const suyos = turnosDe(d, q).filter((t) => t.que !== 'pruebas' && (que === 'todo' || t.que === 'motor'))
  if (!suyos.length) return no('No tienes ese turno')
  if (suyos.some((t) => t.paso === 'dando')) return no('Todavía se está preparando la carpeta')
  const abierto = vivos(d, q)[0]
  if (abierto) return no(`Sigue abierto «${abierto.orden}»: ciérralo antes de soltar`)
  const n = structuredClone(d)
  // La orden que vuelve a la fila no se queda con el turno de las pruebas que ya tenía: nadie más podría usarlo.
  n.turnos = n.turnos.filter((t) => !esDe(t, q) || !(vuelve || suyos.some((x) => x.que === t.que)))
  // Si además esperaba el motor para seguir en la carpeta, ya no lo espera.
  const e = n.encargos.find((x) => x.id === q.encargo)
  if (vuelve && e?.pide?.orden)
    e.pide.turnos = RECURSOS.filter((r) => r === 'carpeta' || e.pide?.turnos.includes(r))
  else if (que === 'todo') sacarPedido(n, q)
  if (e) {
    if (huellas) e.huellas = { ...e.huellas, ...huellas }
    e.avisos = e.avisos.filter((a) => a.por !== 'soltar')
    delete e.pidioSoltar
    delete e.pidioCierre
    contar(e, ahora, `suelta ${suyos.map((t) => t.que).join(' y ')}`)
  }
  return { ok: true, datos: n }
}

/**
 * Una medida que recibió la carpeta y no puede arrancar, porque mientras se la preparaban empezó otra orden (pasó el tope
 * de lo que se le guarda): la suelta y vuelve a la fila en su lugar (T-474). También cualquiera que la recibió para una
 * orden pesada cuando el usuario tomó la PC: retenerla no dejaría entrar a nadie (T-472).
 */
export const vuelveALaFila = (d: DatosEncargos, q: Quien): boolean => {
  const p = pedidoDe(d, q)
  if (p?.orden === undefined) return false
  return d.usuario?.toma !== undefined || (p.sola === true && lasQueCorren(d).some((x) => !esDe(x, q)))
}

/** Quienes tienen la carpeta por una orden que ya terminó, o que no se llegó a lanzar: hay que soltarla por ellos. */
export function porSoltar(d: DatosEncargos): Quien[] {
  return d.turnos
    .filter((t) => t.que === 'carpeta' && t.porOrden && t.paso !== 'dando')
    .map((t): Quien => ({ proyecto: t.proyecto, encargo: t.encargo }))
    .filter((q) => (!pedidoDe(d, q) || vuelveALaFila(d, q)) && !vivos(d, q).length)
}

/** La carpeta que tenía por una orden pasa a ser suya: la suelta él. */
export function seQuedaConElla(d: DatosEncargos, q: Quien): DatosEncargos {
  const n = structuredClone(d)
  for (const t of n.turnos) if (esDe(t, q)) delete t.porOrden
  return n
}

/** Cómo quedó la carpeta al terminar la última orden que la tuvo; si a su IA todavía no se le avisó, va en el aviso. */
export function anotarSolto(d: DatosEncargos, q: Quien, texto: string): DatosEncargos {
  const n = structuredClone(d)
  const p = n.programas.findLast((x) => esDe(x, q))
  if (!p?.suelta) return n
  p.solto = texto
  const aviso = n.encargos
    .find((e) => e.id === q.encargo)
    ?.avisos.findLast((a) => (a.por === 'programa' || a.por === 'colgado') && a.detalle === p.orden)
  if (aviso)
    aviso.quedo = p.colgado
      ? texto
      : `${p.codigo === undefined ? 'Se cortó' : `Salió con código ${p.codigo}`}. ${texto}`
  return n
}

/** El chat del proyecto toma la carpeta de uno frenado, porque se lo pidió el usuario. */
export function tomarRetenida(d: DatosEncargos, proyecto: string, ahora: number): Resultado {
  const t = d.turnos.find((x) => mismoTurno(x, 'carpeta', proyecto))
  const e = d.encargos.find((x) => x.id === t?.encargo)
  if (!t || !e || e.estado !== 'frenado' || t.paso !== 'retenido')
    return no('La carpeta no la tiene un encargo frenado')
  return {
    ok: true,
    datos: con(d, e.id, (x, n) => {
      pasarAlChat(n, quienEs(x))
      contar(x, ahora, 'la carpeta pasó al chat del proyecto')
    }),
  }
}

/** Le pide a la IA que dejó el motor abierto que lo cierre, una sola vez: el usuario espera la PC (T-472). */
export function pedirQueCierre(d: DatosEncargos, p: Programa): DatosEncargos {
  const n = structuredClone(d)
  const suyo = n.programas.find((x) => x.pid === p.pid && x.nacio === p.nacio)
  if (!suyo || suyo.pidioCerrar) return d
  suyo.pidioCerrar = true
  const e = n.encargos.find((x) => x.id === p.encargo)
  if (e?.estado === 'trabajando') {
    e.avisos.push({ por: 'cerrar-motor', detalle: p.orden })
    return n
  }
  return contarAlChat(n, {
    proyecto: p.proyecto,
    corto: 'el usuario espera la PC y quedó un motor abierto',
    texto: `El usuario pidió la PC para probar y «${p.orden}» dejó el motor abierto. Guarda y ciérralo.`,
  })
}

/** Le pide que guarde y suelte, una sola vez: el usuario abrió su motor. */
export function pedirQueSuelte(d: DatosEncargos, id: string, motor: string): DatosEncargos {
  return con(d, id, (e) => {
    if (e.pidioSoltar) return
    e.pidioSoltar = true
    e.avisos.push({ por: 'soltar', detalle: motor })
  })
}

/**
 * Las que entraron como cortas y pasaron los 3 minutos (T-443): siguen hasta terminar, pero desde acá cuentan como largas.
 * Ninguna otra larga de su proyecto empieza hasta que terminen las dos, y su corrida, que queda en la historia, la manda la
 * próxima vez por la fila de siempre.
 */
export function anotarAlargadas(d: DatosEncargos, ahora: number): DatosEncargos {
  const pasada = (t: Turno) => {
    const p = t.corta ? programaDelTurno(d, t) : undefined
    return p !== undefined && ahora - p.nacio >= CORTA_MS
  }
  if (!d.turnos.some(pasada)) return d
  const n = structuredClone(d)
  n.turnos = n.turnos.map((t) => {
    if (!pasada(t)) return t
    const { corta: _, ...lo } = t
    return { ...lo, alargada: true as const }
  })
  return n
}

/** Iridium lanzó la orden que alguien pidió: el turno, si no lo tenía, es suyo mientras corre. */
export function programaLanzado(d: DatosEncargos, p: Programa, ahora: number, corta = false): DatosEncargos {
  const n = structuredClone(d)
  const q: Quien = { proyecto: p.proyecto, encargo: p.encargo }
  const suelta = turnosDe(n, q).some((t) => t.porOrden)
  const pedido = pedidoDe(n, q)
  const minutos = pedido?.orden === p.orden ? pedido.minutos : undefined
  const sola = pedido?.orden === p.orden && pedido.sola
  n.programas.push({
    ...structuredClone(p),
    ...(suelta ? { suelta: true as const } : {}),
    ...(minutos ? { minutos } : {}),
    ...(sola ? { sola: true as const } : {}),
  })
  if (!n.turnos.some((t) => mismoTurno(t, p.turno, p.proyecto) && (p.turno !== 'pruebas' || esDe(t, q))))
    n.turnos.push({
      que: p.turno,
      proyecto: p.proyecto,
      encargo: p.encargo,
      desde: ahora,
      paso: 'dado',
      ...(corta && p.turno === 'pruebas' ? { corta: true as const } : {}),
    })
  const e = n.encargos.find((x) => x.id === p.encargo)
  if (pedido?.orden === p.orden) {
    if (e) anotarEspera(n, e, pedido, ahora)
    sacarPedido(n, q)
  }
  if (e) {
    delete e.pidioCierre
    // Vuelve a correr después de dos con error: pasó el plazo. La cuenta empieza otra vez.
    if ((e.fallas?.length ?? 0) >= MAXIMO_FALLAS) sinFallas(e)
    contar(e, ahora, `corre: ${p.orden}`)
  }
  return n
}

/**
 * La orden de un programa terminó, pero dejó algo abierto: el turno sigue siendo suyo y a quien la corrió se le dice.
 * `contesto`: ya se lo dijo la herramienta.
 */
export function ordenTermino(
  d: DatosEncargos,
  cual: { pid: number; nacio: number },
  codigo: number | undefined,
  contesto: boolean,
  ahora: number,
): DatosEncargos {
  const n = structuredClone(d)
  const p = n.programas.find((x) => x.pid === cual.pid && x.nacio === cual.nacio && x.termino === undefined)
  if (!p || p.ordenTermino !== undefined) return n
  p.ordenTermino = ahora
  if (codigo !== undefined) p.codigo = codigo
  const e = n.encargos.find((x) => x.id === p.encargo)
  if (e) contarCorrida(e, p.orden, codigo, ahora)
  if (p.encargo === CORRIDA && !contesto) return contarAlChat(n, avisoDeCorrida(p))
  if (e?.estado === 'trabajando' && !contesto) {
    delete e.pidioCierre
    e.avisos.push({ por: 'programa', detalle: p.orden })
  }
  return n
}

/** Los procesos de un programa que siguen: con ellos se lo reconoce cuando él ya no está. */
export function anotarHijos(
  d: DatosEncargos,
  cual: { pid: number; nacio: number },
  hijos: Programa['hijos'],
): DatosEncargos {
  const n = structuredClone(d)
  const p = n.programas.find((x) => x.pid === cual.pid && x.nacio === cual.nacio)
  if (p) p.hijos = hijos
  return n
}

/**
 * Terminó un programa (y los que lanzó). El turno de pruebas se suelta; el del motor lo conserva solo quien trabaja
 * con la carpeta, no quien la tiene por una orden. `contesto`: la herramienta ya dijo cómo terminó.
 */
export function programaTermino(
  d: DatosEncargos,
  cual: { pid: number; nacio: number },
  codigo: number | undefined,
  contesto: boolean,
  ahora: number,
): DatosEncargos {
  const n = structuredClone(d)
  const p = n.programas.find((x) => x.pid === cual.pid && x.nacio === cual.nacio && x.termino === undefined)
  if (!p) return n
  p.termino = ahora
  // Si la orden ya había terminado y dejó algo abierto, ya se contó cómo salió.
  const yaSalio = p.ordenTermino !== undefined
  if (codigo !== undefined) p.codigo = codigo
  const q: Quien = { proyecto: p.proyecto, encargo: p.encargo }
  const e = n.encargos.find((x) => x.id === p.encargo)
  const sigue =
    p.turno === 'motor' &&
    (q.encargo === 'chat' || e?.estado === 'trabajando') &&
    turnosDe(n, q).some((t) => t.que === 'carpeta' && !t.porOrden)
  if (!sigue) n.turnos = n.turnos.filter((t) => !esDe(t, q) || t.que !== p.turno)
  if (q.encargo === CORRIDA && !contesto && !yaSalio) return contarAlChat(n, avisoDeCorrida(p))
  if (e) {
    if (!yaSalio) contarCorrida(e, p.orden, codigo, ahora)
    // Que podía estar colgado ya no importa.
    e.avisos = e.avisos.filter((a) => a.por !== 'duda')
    contar(e, ahora, `terminó: ${p.orden}${codigo === undefined ? '' : ` (${codigo})`}`)
    if (e.estado === 'trabajando') {
      delete e.pidioCierre
      // Si la orden había terminado antes, ya se lo dijo.
      if (!contesto && !yaSalio) e.avisos.push({ por: 'programa', detalle: p.orden })
    }
  }
  return n
}

/** Cuántas veces se le corta un programa colgado antes de dejarlo frenado. */
export const MAXIMO_COLGADOS = 2

/**
 * Iridium cortó un programa colgado (T-408): su turno pasa al que sigue y a su encargo se le dice por qué y qué llegó a
 * escribir. La segunda vez queda frenado: arreglarlo solo ya no salió.
 */
export function programaColgado(
  d: DatosEncargos,
  cual: { pid: number; nacio: number },
  motivo: string,
  final: string,
  ahora: number,
): DatosEncargos {
  if (!d.programas.some((x) => x.pid === cual.pid && x.nacio === cual.nacio && x.termino === undefined))
    return d
  const n = programaTermino(d, cual, undefined, true, ahora)
  const p = n.programas.find((x) => x.pid === cual.pid && x.nacio === cual.nacio)
  if (!p) return n
  p.colgado = motivo
  if (p.encargo === CORRIDA) return contarAlChat(n, avisoDeCorrida(p))
  const e = n.encargos.find((x) => x.id === p.encargo)
  if (!e) return n
  contar(e, ahora, `se cortó colgado: ${p.orden} (${motivo})`)
  e.colgados = (e.colgados ?? 0) + 1
  if (e.estado !== 'trabajando') return n
  if (e.colgados < MAXIMO_COLGADOS) {
    e.avisos.push({ por: 'colgado', detalle: p.orden, motivo, final })
    return n
  }
  // No se arregla solo: no se lo vuelve a lanzar.
  e.frenos = Math.max(e.frenos, MAXIMO_FRENOS - 1)
  frenar(n, e, 'colgado', ahora)
  return n
}

/** Puede estar colgado (T-408): se le dice una vez a quien lo corrió, que es quien sabe si es normal. */
export function programaEnDuda(
  d: DatosEncargos,
  cual: { pid: number; nacio: number },
  motivo: string,
  final: string,
  ahora: number,
): DatosEncargos {
  const n = structuredClone(d)
  const p = n.programas.find((x) => x.pid === cual.pid && x.nacio === cual.nacio && x.termino === undefined)
  if (!p || p.avisado !== undefined) return n
  p.avisado = ahora
  const e = n.encargos.find((x) => x.id === p.encargo)
  if (e?.estado === 'trabajando') e.avisos.push({ por: 'duda', detalle: p.orden, motivo, final })
  return n
}

/** Su IA dice que es normal y cuánto puede tardar en total. */
export function vaALargo(
  d: DatosEncargos,
  cual: { pid: number; nacio: number },
  minutos: number,
): DatosEncargos {
  const n = structuredClone(d)
  const p = n.programas.find((x) => x.pid === cual.pid && x.nacio === cual.nacio)
  if (!p) return n
  p.minutos = minutos
  delete p.avisado
  return n
}

/** El frente cierra su encargo. `faltaJuntar`: su copia tiene algo que el proyecto no; Iridium pide la carpeta por él. */
export function cerrar(
  d: DatosEncargos,
  id: string,
  cierre: Cierre,
  faltaJuntar: boolean,
  ahora: number,
): Resultado {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return no(`No hay un encargo ${id}`)
  if (e.estado !== 'trabajando') return no(`«${e.titulo}» no está trabajando`)
  const programa = vivos(d, quienEs(e))[0]
  if (programa) return no(`Sigue abierto «${programa.orden}»: ciérralo o espera a que termine`)
  if (turnosDe(d, quienEs(e)).length)
    return no('Todavía tienes la carpeta: guarda y suéltala antes de cerrar')
  return {
    ok: true,
    datos: con(d, id, (x, n) => {
      x.estado = 'hecho'
      x.resumen = cierre.hecho
      x.cierre = cierre
      x.avisos = []
      if (x.pide) anotarEspera(n, x, x.pide, ahora)
      sinPedido(x)
      delete x.pidioCierre
      delete x.detenido
      contar(x, ahora, 'hecho')
      if (faltaJuntar) x.pide = { turnos: ['carpeta'], desde: x.lugar ?? ahora }
      else x.juntado = ahora
      delete x.lugar
    }),
  }
}

/**
 * Cancela uno. Con copia, lo hecho se junta si se conserva; si no, se aparta. Si tenía la carpeta, pasa al chat del
 * proyecto. Si su IA responde, se la detiene antes.
 */
export function cancelar(d: DatosEncargos, id: string, conservar: boolean, ahora: number): Resultado {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) return no(`No hay un encargo ${id}`)
  if (e.estado === 'cancelado') return no(`«${e.titulo}» ya estaba cancelado`)
  if (e.juntado !== undefined)
    return no(`«${e.titulo}» ya está hecho y junto: para deshacerlo, deja otro encargo`)
  return {
    ok: true,
    datos: con(d, id, (x, n) => {
      x.estado = 'cancelado'
      x.avisos = []
      if (x.pide) anotarEspera(n, x, x.pide, ahora)
      sinPedido(x)
      delete x.detenido
      delete x.arranque
      delete x.lugar
      delete x.cortado
      delete x.frenadoPor
      delete x.pidioCierre
      delete x.pidioSoltar
      retener(n, quienEs(x))
      pasarAlChat(n, quienEs(x))
      contar(x, ahora, 'cancelado')
      if (!x.copia) return
      if (conservar) x.pide = { turnos: ['carpeta'], desde: ahora }
      else x.descartar = true
    }),
  }
}

/** Si vuelve entre una parte y otra de su encargo: solo entonces puede cambiar de conversación sin perder lo que probó. */
export const entrePartes = (d: DatosEncargos, e: Encargo): boolean =>
  e.estado === 'trabajando' &&
  e.avisos.length > 0 &&
  e.avisos.every((a) => a.parte) &&
  !corriendo(d, quienEs(e)).length

/** Cómo terminó de responder la IA de un encargo. */
export type Fin =
  /** `deFondo`: dejó algo suyo trabajando. */
  | { como: 'bien'; deFondo?: boolean }
  | { como: 'detenida' }
  /** Se acabó el uso, sin conexión, se cierra Iridium. */
  | { como: 'corte' }
  /** `sinChat`: su conversación ya no existe. */
  | { como: 'error'; sinChat?: boolean }

/** Terminó de responder: si espera algo, espera; si no, se le pide una vez que cierre y a la segunda queda frenado. */
export function terminoDeResponder(d: DatosEncargos, id: string, fin: Fin, ahora: number): DatosEncargos {
  return con(d, id, (e, n) => {
    if (e.estado !== 'trabajando') return
    const espera = !!e.pide || e.avisos.length > 0 || corriendo(n, quienEs(e)).length > 0
    if (e.pide) e.enFila = true
    if (fin.como === 'detenida') {
      if (!estaFrenada(n, e.proyecto)) return frenar(n, e, 'usuario', ahora)
      // Lo detuvo Frenar todo: lo que esperaba le llega al reanudar; si no esperaba nada, se cortó.
      return espera ? undefined : cortar(n, e, ahora)
    }
    if (fin.como === 'error') {
      if (fin.sinChat) delete e.chat
      return frenar(n, e, 'error', ahora)
    }
    // Lo que espera ya lo va a despertar, también después de un corte.
    if (espera) return
    if (fin.como === 'corte') return cortar(n, e, ahora)
    if (fin.deFondo) return
    if (e.pidioCierre) return frenar(n, e, 'sin-cerrar', ahora)
    e.pidioCierre = true
    e.avisos.push({ por: 'cerrar' })
  })
}

function cortar(d: DatosEncargos, e: Encargo, ahora: number): void {
  e.estado = 'cola'
  e.cortado = true
  retener(d, quienEs(e))
  contar(e, ahora, 'cortado')
}

/**
 * Al abrir Iridium no responde nadie: lo que trabajaba sin esperar nada se cortó. Antes hay que anotar los programas
 * que terminaron mientras estaba cerrado (`programaTermino`).
 */
export function alAbrir(d: DatosEncargos, ahora: number): DatosEncargos {
  const n = structuredClone(d)
  for (const e of n.encargos) {
    if (e.estado !== 'trabajando') continue
    if (e.pide) e.enFila = true
    else if (!e.avisos.length && !corriendo(n, quienEs(e)).length) cortar(n, e, ahora)
  }
  return n
}

/** Se apartó la rama de uno cancelado y su copia volvió a lo último juntado. */
export function copiaLimpia(d: DatosEncargos, id: string): DatosEncargos {
  return con(d, id, (e) => {
    delete e.descartar
  })
}

/**
 * Quedó una copia de uno que ya terminó y no la tenía anotada (se canceló mientras se abría, o Iridium se cortó): se la
 * anota para que se cierre. La de uno cancelado se aparta, por si su IA llegó a hacer algo.
 */
export function copiaSuelta(d: DatosEncargos, id: string, copia: string): DatosEncargos {
  return con(d, id, (e) => {
    if (!terminado(e) || e.copia) return
    e.copia = copia
    if (e.estado === 'cancelado') e.descartar = true
  })
}

/** Se cerró una copia: nadie más la tiene. */
export function copiaCerrada(d: DatosEncargos, copia: string): DatosEncargos {
  const n = structuredClone(d)
  for (const e of n.encargos) if (e.copia && mismoProyecto(e.copia, copia)) delete e.copia
  return n
}

/** Saca los terminados de hace más de 30 días, salvo que otro los espere o quede algo suyo por ordenar. */
export function podar(d: DatosEncargos, ahora: number): DatosEncargos {
  const n = structuredClone(d)
  const esperados = new Set(n.encargos.filter((e) => !terminado(e)).flatMap((e) => e.despuesDe))
  const viejo = (cuando: number) => ahora - cuando > GUARDAR_MS
  n.encargos = n.encargos.filter(
    (e) =>
      !terminado(e) ||
      e.copia !== undefined ||
      esperados.has(e.id) ||
      turnosDe(n, quienEs(e)).length > 0 ||
      vivos(n, quienEs(e)).length > 0 ||
      !viejo(e.historia.at(-1)?.cuando ?? ahora),
  )
  n.programas = n.programas.filter((p) => p.termino === undefined || !viejo(p.termino))
  return n
}

// ── Lo que el chat del proyecto tiene que saber ──────────────────────────────────────────────────────────────────

const estadoContado = (e: Encargo) => (e.estado === 'hecho' ? 'hecho' : `${e.estado}:${e.historia.length}`)

/** Los que terminaron o se frenaron desde la última vez que se le contó. */
export function sinContarAlChat(d: DatosEncargos, proyecto: string): Encargo[] {
  return d.encargos.filter(
    (e) =>
      mismoProyecto(e.proyecto, proyecto) &&
      ((e.estado === 'hecho' && e.juntado !== undefined) || (e.estado === 'frenado' && !paraRetomar(e))) &&
      e.contado !== estadoContado(e),
  )
}

/** Ya se le contaron esos, como estaban. */
export function contados(d: DatosEncargos, dichos: readonly Encargo[]): DatosEncargos {
  const n = structuredClone(d)
  for (const e of n.encargos) {
    const x = dichos.find((y) => y.id === e.id)
    if (x) e.contado = estadoContado(x)
  }
  return n
}
