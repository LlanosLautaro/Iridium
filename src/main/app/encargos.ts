// Los encargos andando (En paralelo, parte 7; T-339, D-414, `modulos/paralelo/encargos.md`): hace lo que `core/encargos.ts`
// dice que toca. Una pasada mira cómo está todo, da los pasos que se pueden dar y, cuando uno termina, vuelve a mirar.
// Lo que tarda (abrir una copia, llevar los archivos) corre aparte, así un frente no espera al otro.
import { existsSync } from 'node:fs'
import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { ProgramaEnMarcha } from '../../compartido/avanzando'
import {
  type AhoraEncargos,
  haceCuanto,
  type OrdenDeCola,
  type ResumenEncargos,
} from '../../compartido/encargos-vista'
import { comoSacarRepetidos, traerAMano } from '../../compartido/juntar'
import type { EnLaPc } from '../../compartido/turno-usuario'
import { resumir, sueleTardar, verAhora, verOcupaMas } from '../core/ahora'
import {
  type Cierre,
  conInforme,
  esDeSiempre,
  esRutaDeInforme,
  leerCierre,
  preguntasQueNombra,
} from '../core/cierre'
import { encargoDeLaLista, leerCondiciones, loQueCorre, niALaFuerza, registroEnTexto } from '../core/cola'
import {
  anotarArreglo,
  anotarPaso,
  avisoDeCompleta,
  completaCorre,
  completaDe,
  completaSalio,
  contarJuntados,
  corridaQueSigue,
  empezarACuenta,
  empezarCompleta,
  encargoDeArreglo,
  type ReglaCompleta,
  reglaDeFicha,
  sinContar,
  tocaCompleta,
  verCompleta,
} from '../core/completa'
import {
  avisadoDeQueSeDetuvo,
  claveDespertar,
  desperto,
  detuvoAlChat,
  escribioAlChat,
  estaAvisado,
  estaDetenido,
  mensajeParaDespertar,
  paraDespertar,
  resumenDelMotivo,
  seDetuvo,
  sigueAlTerminar,
} from '../core/director'
import {
  type Arranque,
  abiertoDe,
  alAbrir,
  anotarAlargadas,
  anotarBase,
  anotarChat,
  anotarFuera,
  anotarHijos,
  anotarHuellas,
  anotarPesadas,
  anotarReservas,
  anotarSinPapelera,
  anotarSolto,
  anotarVersionPedida,
  avisoDeCorrida,
  type Borrador,
  COMPLETA,
  CORRIDA,
  cambiar,
  cancelar,
  cancelarPedido,
  cerrar,
  cerroElDirector,
  clave,
  claveDeRuta,
  claveTrabado,
  colaDetenida,
  colaQuieta,
  conLosDeAtras,
  contadoDeLaCola,
  contados,
  contarAlChat,
  copiaCerrada,
  copiaLimpia,
  copiaSuelta,
  corriendo,
  type DatosEncargos,
  dejar,
  detenerCola,
  detenerQuieto,
  type Encargo,
  empezarADar,
  empezo,
  enComun,
  enFoto,
  enMarcha,
  entrePartes,
  escribioElDirector,
  escribioElUsuario,
  esDelChat,
  estaEn,
  estaFrenada,
  type Fin,
  fallaAlDar,
  frenadosPorPapelera,
  hastaQueDecida,
  limpia,
  loQueCambia,
  MAXIMO_FRENOS,
  MAXIMO_VUELTAS,
  mismoFrente,
  mismoProyecto,
  moverEnLaFila,
  olvidarChat,
  olvidarProyecto,
  ordenarFila,
  ordenTermino,
  type Paso,
  type Programa,
  parado,
  paraRetomar,
  pedidoDe,
  pedir,
  pedirQueCierre,
  pedirQueSuelte,
  pesadoDicho,
  podar,
  ponerArranque,
  ponerFrenada,
  ponerTope,
  porQueEspera,
  porQueNoSeDio,
  porSoltar,
  programaColgado,
  programaEnDuda,
  programaLanzado,
  programaTermino,
  type Quien,
  queEspera,
  queSiga,
  queSigaCorriendo,
  queToca,
  quienEs,
  RESERVA_MS,
  type Recurso,
  type Resultado,
  retirarPedido,
  type Situacion,
  seQuedaConElla,
  sinContarAlChat,
  sinPapelera,
  soltar,
  soltarCola,
  type Turno,
  terminado,
  terminoDeResponder,
  tomarRetenida,
  turnoDado,
  turnoDevuelto,
  turnoNegado,
  turnosDe,
  vaALargo,
  vivos,
  volverAJuntar,
  vuelveALaFila,
  yaBorro,
} from '../core/encargos'
import {
  detalleDeEstancado,
  type HerramientaEncargos,
  INSTRUCCION_ENCARGOS,
  leerBorrador,
  leerCambios,
  mensajeDeAvisos,
  mensajeDeEncargo,
  mensajeDeParte,
  mensajeParaSeguir,
  mensajeRetomar,
  novedadesEnTexto,
  type RolEncargos,
  textoDeFrentes,
  textoParaRepartir,
  textosDe,
} from '../core/encargos-textos'
import { aQuienesFrena, comoSoltarFreno, type Freno, grupoDeFreno, porQueFrena } from '../core/frenos'
import { NOMBRE_ARCHIVO_METADATOS } from '../core/metadatos'
import { type OcupaMas, type PapeleraSinLugar, porQueNoEntra, verBorradas } from '../core/papelera'
import type { Copia } from '../core/paralelo'
import { pesadasParaElChat, pesadasParaElFrente } from '../core/pesadas'
import {
  alBuscar,
  alMirar,
  comoAnda,
  MAXIMO_MINUTOS,
  motoresAjenos,
  PLAZOS,
  type Plazos,
  type Proceso,
  type Vigilado,
} from '../core/programas'
import { conLosEncargos, type ListaPorRepartir, porQueNo } from '../core/repartir'
import { sinApilarPorClave } from '../core/salud'
import type { FinDeTrabajo } from '../core/sonido'
import { trabaPorElUsuario } from '../core/turno-usuario'
import { carpetaDeArmado, prepararCopia } from '../infra/armados'
import { cambiadosDesde, commitDe, mismaRuta, sinGuardar } from '../infra/copias'
import { ArchivoEncargos } from '../infra/encargos'
import { borrarTodo } from '../infra/fs-sin-asar'
import { sinInstalar } from '../infra/instalado'
import { guardarAntes, lasBorradas, PapeleraLlena, quienOcupaMas, sinBorrar } from '../infra/papelera'
import {
  type Entrega,
  EntregaChoca,
  entregar,
  type Huellas,
  mirarDestinos,
  pesadasDe,
  RutaMala,
  revisarEntrega,
  sinNombrar,
  traer,
} from '../infra/pesados'
import * as losProgramas from '../infra/programas'
import { vaDeAUno } from '../infra/toca'
import type { Paralelo } from './paralelo'

export const VUELTA_ENCARGOS_MS = 45_000
/** Las notas de las ideas las escribe y las guarda Iridium: no cuentan como cambios de un encargo (T-435). */
const esDeUnaIdea = (r: string) => /^docs\/ideas\/T-\d+(\.md$|\/)/.test(r)
/** Con un programa corriendo se mira más seguido: el que espera es un frente entero. */
const VUELTA_PROGRAMAS_MS = 15_000
/** Cuánto se juntan los cambios antes de avisarle a la ventana. */
const AVISO_CAMBIO_MS = 200
/** Para el registro: cómo dejó alguien a uno que no empezó. */
const COMO_QUEDA = {
  ya: 'empieza a la fuerza',
  cola: 'deja en la cola',
  mano: 'deja para empezar a mano',
} as const
/** Cuánto espera una herramienta antes de contestar: Codex corta al minuto. */
const ESPERA_HERRAMIENTA_MS = 40_000
/** Cuánto se mira lo pesado al dejar un encargo: si tarda más, se le dice a su IA al darle la carpeta (T-431). */
const ESPERA_PESADAS_MS = 10_000
/** Lo más que se espera entre un intento y otro de algo que no se pudo. */
const ESPERA_MAXIMA_MS = 15 * 60_000
/** Cuánto espera la ventana a que se mida la papelera. */
const ESPERA_MEDIDA_MS = 3_000
/** Cuánto se le guarda el motor o las pruebas a quien se le prepara la carpeta: si se traba, los demás siguen. */
const RESERVA_PREPARAR_MS = 10 * 60_000
/** Cada cuánto se vuelve a avisar de un freno por la papelera que sigue: uno solo, de madrugada, no lo ve nadie (T-429). */
export const RECORDAR_PAPELERA_MS = 2 * 60 * 60_000
/** Un juntado frenado se recuerda igual que la papelera (E-185). */
export const RECORDAR_FRENO_MS = RECORDAR_PAPELERA_MS
/** De un freno que solo se sabe probando, cuánto vale la última prueba antes de avisar. */
const PRUEBA_FRENO_MS = 2 * VUELTA_ENCARGOS_MS
/** Al abrir Iridium con un encargo ya frenado, cuánto se espera a que pruebe de nuevo antes de avisar igual. */
const PRUEBA_PAPELERA_MS = 5 * 60_000

export type ParaleloDeEncargos = Pick<
  Paralelo,
  | 'deQuien'
  | 'de'
  | 'antesDeTurno'
  | 'abrirParaEncargo'
  | 'juntarDeEncargo'
  | 'sinGuardarDeOtros'
  | 'frenos'
  | 'anotarFreno'
  | 'sinFreno'
  | 'pendienteDeEncargo'
  | 'traerParaProbar'
  | 'copiaSana'
  | 'guardarSueltoDeEncargo'
  | 'cerrarDeEncargo'
  | 'apartarDeEncargo'
>
type Programas = Pick<
  typeof losProgramas,
  | 'procesos'
  | 'lanzarPrograma'
  | 'mirarPrograma'
  | 'esperarPrograma'
  | 'cerrarPrograma'
  | 'salidaTocada'
  | 'ultimoArchivo'
  | 'finalDe'
  | 'salidaDe'
  | 'sinAnotar'
  | 'limpiarProgramas'
>

export interface DependenciasEncargos {
  /** La carpeta de datos de Iridium. */
  datos: string
  /** Los proyectos que trabajan por encargos. */
  proyectos: () => Promise<string[]>
  paralelo: ParaleloDeEncargos
  /** Si la IA de esa carpeta trabaja o espera lo que dejó de fondo. */
  ocupada: (carpeta: string) => boolean
  /** El id de la conversación de esa carpeta. */
  chatDe: (carpeta: string) => string | null
  /** Le escribe a la IA de una copia, con el modelo del avance solo. Devuelve si salió, o que ese chat ya no existe. */
  mandar: (
    carpeta: string,
    texto: string,
    o: {
      nueva: boolean
      titulo: string
      frente: string
      /** Va con el modelo de las investigaciones (T-376). */
      investiga?: true
      chat?: string
      /** Si conviene, sigue en otra conversación, que recibe esto: su encargo entero y lo que tiene (D-422). */
      encargo?: string
      /** Terminó una parte (PA-I26). */
      entrePartes?: boolean
    },
  ) => Promise<boolean | 'sin-chat'>
  detener: (carpeta: string) => Promise<void>
  /**
   * Le escribe Iridium al chat del proyecto (D-416), en la conversación que tiene y solo si está quieta. Devuelve si
   * salió. Sin esto, lo que pasó espera al próximo mensaje del usuario.
   */
  despertar?: (proyecto: string, texto: string) => Promise<boolean>
  /** Si la IA de ese chat tiene uso. */
  puedeDespertar?: (proyecto: string) => Promise<boolean>
  /** Cuántas IA caben a la vez; 0 si Iridium no tiene que empezar nada (se va a cerrar o a apagar la PC). */
  aLaVez: () => Promise<number>
  /** Las que trabajan del avance solo en los demás proyectos. */
  otrosTrabajando: (conEncargos: readonly string[]) => number
  /** Si la IA con la que trabajan los frentes tiene uso. */
  hayUso: () => boolean | Promise<boolean>
  /** Si el usuario ya sacó Trabaja por encargos en ese proyecto y espera a que terminen los que hay (D-415). */
  sacandose?: (proyecto: string) => Promise<boolean>
  /** Si una versión nueva de Iridium está por entrar (T-430): nada nuevo empieza hasta que entre o se suelte. */
  porEntrar?: () => boolean
  /** La versión lista de Iridium (T-441): pedir que entre ya (devuelve por qué no se puede), dejar de esperarla y qué falta. */
  version?: {
    pedir(): string | null
    soltar(): boolean
    frena(): { desde: number; pedida: boolean; faltan: string[] } | null
    commit(): string
  }
  /** Qué porcentaje de la suscripción queda sin usar; null si no se sabe. */
  usoLibre?: () => Promise<number | null>
  /** Las carpetas que Iridium usa ahora para otra cosa (hablar con GitHub). */
  ocupadas?: () => { proyecto: string; por: string }[]
  /** Antes de abrir una copia: el proyecto al día con GitHub. */
  alDia?: (proyecto: string) => Promise<unknown>
  /** Los armados que corren ahora, para el turno del usuario (T-472). */
  armados?: () => EnLaPc[]
  /** Un aviso de Windows. */
  avisar?: (titulo: string, texto: string) => void
  /** Se soltó la carpeta de un proyecto: lo que esperaba por ella puede seguir. */
  alSoltar?: (proyecto: string) => void
  /** Cambiaron los programas de los encargos que corren (T-348). */
  alCambiarProgramas?: (programas: ProgramaEnMarcha[]) => void
  /** Lo que el avance solo tomaría en ese proyecto y por qué no lo demás (PA-I21); null si no se pudo leer. */
  paraRepartir?: (proyecto: string) => Promise<ListaPorRepartir | null>
  /** Cambió algo de los encargos: lo que muestran Frentes e Inicio (T-353). */
  alCambiar?: () => void
  registrar?: (texto: string) => void
  ahora?: () => number
  programas?: Programas
  /** Solo pruebas. */
  esperaHerramientaMs?: number
  /** Cuánto entra en la papelera, en bytes. Solo pruebas. */
  topePapelera?: number
  /** Con qué tiempos se da por colgado un programa. Solo pruebas. */
  plazos?: Plazos
}

/** Cuánto se ofrece en el celular el aviso de que la versión pedida no entró. */
const AVISO_COLA_MS = 24 * 60 * 60_000

/** Lo último que se le avisó al usuario de lo que frena la papelera en un proyecto, o de lo que no se puede juntar. */
export interface AvisoPapelera {
  proyecto: string
  /** Qué lo frena, si no es la papelera (E-185). */
  freno?: string
  titulo: string
  texto: string
  cuando: number
}

interface Respuesta {
  ok: boolean
  texto: string
}
const si = (texto: string): Respuesta => ({ ok: true, texto })
const no = (texto: string): Respuesta => ({ ok: false, texto })
const motivoDe = (e: unknown) => (e instanceof Error ? e.message : String(e))
const lista = (xs: readonly string[]) =>
  xs.length > 12 ? `${xs.slice(0, 12).join(', ')} y ${xs.length - 12} más` : xs.join(', ')
const CHAT = 'chat'
const laCorrida = (proyecto: string): Quien => ({ proyecto, encargo: CORRIDA })
const laCompleta = (proyecto: string): Quien => ({ proyecto, encargo: COMPLETA })
/** Cuánto se lee de lo que escribieron las pruebas completas: los nombres de las que fallan pueden estar lejos del final. */
const SALIDA_COMPLETA = 4 * 1024 * 1024
/** Las dos maneras de correr del chat de un proyecto: con la carpeta y sobre la foto. */
const susCorridas = (q: Quien): Quien[] => (q.encargo === CHAT ? [q, laCorrida(q.proyecto)] : [q])
/** Un freno, con cuándo se probó por última vez en esta sesión (0, todavía no). */
type Frenado = Freno & { probada: number }
const claveDeFreno = (f: Freno) => `${clave(f.proyecto)}|${grupoDeFreno(f)}`
const NO_SE_LANZO = 'no se pudo lanzar'
const porProbar = (p: { archivos: string[]; choca: boolean }, base: string, despues: string) =>
  `mientras trabajabas, el proyecto cambió por otro lado (${lista(p.archivos)}). ` +
  (p.choca
    ? `Tráelo a tu copia con \`${traerAMano(base)}\`, uniendo lo de los dos`
    : 'Iridium ya lo trajo a tu copia') +
  '. Compila y prueba ahí que ande todo junto (lo que necesite el motor, cuando tengas la carpeta), guarda en git lo ' +
  `que corrijas y ${despues}`
/** Lo que un encargo lleva o arma en su proyecto, para `infra/pesados.ts`. */
const queLleva = (e: Encargo) => ({
  proyecto: e.proyecto,
  entrega: e.entrega,
  ...(e.arma ? { arma: e.arma } : {}),
})
const deQuienEs = (q: Quien) => `${clave(q.proyecto)}|${q.encargo}`
const cualEs = (p: { pid: number; nacio: number }) => `${p.pid}:${p.nacio}`
const minutosDe = (args: Record<string, unknown>): number | undefined =>
  typeof args.minutos === 'number' && args.minutos >= 1
    ? Math.min(Math.round(args.minutos), MAXIMO_MINUTOS)
    : undefined
/** Cómo pidió que empiece; sin decirlo, por la cola. null si no se entiende. */
const comoEmpieza = (v: unknown): Arranque | 'cola' | null =>
  v === undefined || v === 'cola' ? 'cola' : v === 'ya' || v === 'mano' ? v : null
const mismoQuien = (a: Quien, b: Quien) => deQuienEs(a) === deQuienEs(b)
/** Lo primero de lo que cambió que usa toda la app, según la regla del proyecto. */
const deTodaLaApp = (r: ReglaCompleta | null, cambio: readonly string[]): string | undefined =>
  r ? cambio.find((x) => enComun(r.antes, [x]).length > 0) : undefined
const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Una carpeta que se está dando, y si quien la pidió todavía espera la respuesta de la herramienta. */
interface Dandose {
  quien: Quien
  /** Lo que recibe con la carpeta queda guardado para él mientras se prepara, hasta `RESERVA_PREPARAR_MS` (T-438). */
  turnos: readonly Recurso[]
  /** Las pruebas las recibe por el lugar de las cortas (T-443). */
  corta: boolean
  desde: number
  contesta: { vale: boolean }
  hecho: Promise<void>
}

/** Lo último guardado en git de un proyecto, sacado aparte para la corrida que pidió su chat (T-463). */
interface Foto {
  quien: Quien
  proyecto: string
  empezo: number
  /** Su orden va por el lugar de las cortas (T-443). */
  corta: boolean
  /** Sin esto, todavía se está sacando. */
  lista?: { commit: string; carpeta: string }
  hecho: Promise<void>
}

export class Encargos {
  private readonly archivo: ArchivoEncargos
  /** Lo último leído, para contestar sin esperar. */
  private ultimo: DatosEncargos | null = null
  private programasAvisados = '[]'
  /** Los motores abiertos por el usuario, de la última vez que se le preguntó a Windows. */
  private motoresVistos: Situacion['motoresAjenos'] = []
  /** Los que el usuario detuvo mientras se les estaba escribiendo: se detienen al terminar. */
  private readonly porDetener = new Set<string>()
  private porAvisar: ReturnType<typeof setTimeout> | null = null
  /** Los encargos con un paso en marcha: cuentan como trabajando. */
  private readonly enMano = new Set<string>()
  /** Los que terminaron de responder y falta anotar cómo. */
  private readonly terminando = new Set<string>()
  private readonly dandose = new Map<string, Dandose>()
  /** Desde cuándo se le guarda el motor o las pruebas a quien espera algo corto (`anotarReservas`). */
  private reservas: ReadonlyMap<string, number> = new Map()
  private readonly fotos = new Map<string, Foto>()
  /** Los que se están cancelando: no se les empieza a dar nada. */
  private readonly cancelando = new Set<string>()
  /** Lo que no se pudo por ahora, por `claveTrabado`: cada vez espera más. */
  private readonly trabados = new Map<string, { motivo: string; hasta: number; veces: number }>()
  /** Lo último que dijo el registro de cada trabado, hasta que sale. */
  private readonly registrados = new Map<string, string>()
  /** Por qué no se le dio lo que pidió, para contestárselo a quien espera la herramienta. */
  private readonly negados = new Map<string, string>()
  /** Cómo estaba lo que chocó cuando se lo dijo: darlo por visto vale solo si sigue así. */
  private readonly chocaron = new Map<string, Huellas>()
  /** Lo que cada frente dijo que no va al proyecto. Si Iridium se cierra, se le vuelve a preguntar. */
  private readonly seQuedan = new Map<string, Set<string>>()
  /** Quienes esperan un programa con la herramienta abierta: lo mira ella. */
  private readonly esperanPrograma = new Set<string>()
  /** Las medidas que no pudieron soltar la carpeta para volver a la fila (T-474): se registra una vez. */
  private readonly noVuelven = new Set<string>()
  private lanzando = 0
  /** Las carpetas dadas para una sola orden que se están soltando, por quién la tenía (PA-I29). */
  private readonly soltando = new Map<string, { proyecto: string; hecho: Promise<void> }>()
  /** Los proyectos frenados por la papelera: qué se avisó y cuándo toca de nuevo. Al reabrir Iridium empieza de cero. */
  private readonly porPapelera = new Map<string, { proximo: number; dicho?: AvisoPapelera }>()
  /** Los juntados frenados, de la última vez que se miró (E-185). */
  private frenos: Freno[] = []
  /** Lo que se avisó de cada freno y cuándo toca de nuevo. Al reabrir Iridium empieza de cero: se avisa otra vez. */
  private readonly porFreno = new Map<string, { proximo: number; dicho: AvisoPapelera }>()
  /** La versión que pidió el Director y no entró (T-441), para el celular. */
  private avisoDeCola: AvisoPapelera | null = null
  /** Los que se están despertando ahora. */
  private readonly despertando = new Set<string>()
  private fila: Promise<void> = Promise.resolve()
  private porMirar = false
  private listo: Promise<void> | null = null
  private cerrado = false
  private reloj: ReturnType<typeof setInterval> | null = null
  private relojProgramas: ReturnType<typeof setTimeout> | null = null
  private readonly ahora: () => number
  private readonly programas: Programas
  private readonly tope: { tope?: number }
  /** Lo último que se midió de la papelera, para no esperar la próxima medida. */
  private ocupaMas: OcupaMas | null = null

  constructor(private readonly d: DependenciasEncargos) {
    this.archivo = new ArchivoEncargos(d.datos)
    this.ahora = d.ahora ?? Date.now
    this.programas = d.programas ?? losProgramas
    this.tope = d.topePapelera === undefined ? {} : { tope: d.topePapelera }
  }

  // ── Los datos ──────────────────────────────────────────────────────────────────────────────────────────────────

  private async leer(): Promise<DatosEncargos> {
    this.ultimo = await this.archivo.leer()
    this.avisarProgramas()
    return this.ultimo
  }

  private async cambiar(cambio: (d: DatosEncargos) => DatosEncargos): Promise<DatosEncargos> {
    this.ultimo = await this.archivo.cambiar(cambio)
    this.avisarProgramas()
    this.avisarCambio()
    return this.ultimo
  }

  /** Le avisa a la ventana si cambió lo que corre: la pestaña y la tarjeta lo muestran (T-348). */
  private avisarProgramas(): void {
    const ahora = this.programasEnMarcha()
    const texto = JSON.stringify(ahora)
    if (texto === this.programasAvisados) return
    this.programasAvisados = texto
    this.d.alCambiarProgramas?.(ahora)
  }

  /** Junta los cambios seguidos en un solo aviso. */
  private avisarCambio(): void {
    if (this.porAvisar || this.cerrado || !this.d.alCambiar) return
    this.porAvisar = setTimeout(() => {
      this.porAvisar = null
      if (!this.cerrado) this.d.alCambiar?.()
    }, AVISO_CAMBIO_MS)
    this.porAvisar.unref?.()
  }

  /** Un cambio que se puede rechazar: devuelve lo que falta, o null si quedó. */
  private async intentar(cambio: (d: DatosEncargos) => Resultado): Promise<string[] | null> {
    let falta: string[] | null = null
    await this.cambiar((d) => {
      const r = cambio(d)
      if (r.ok) return r.datos
      falta = r.falta
      return d
    })
    return falta
  }

  /** El turno del usuario con la PC vive en el mismo archivo: cambia junto con los que frena (T-472). */
  readonly datosDelTurno = {
    leer: (): Promise<DatosEncargos> => this.leer(),
    cambiar: (f: (d: DatosEncargos) => DatosEncargos): Promise<DatosEncargos> => this.cambiar(f),
  }

  /** Si se está lanzando una orden que todavía no está anotada: la PC no está libre. */
  get lanzandoAlgo(): boolean {
    return this.lanzando > 0
  }

  private registrar(texto: string): void {
    this.d.registrar?.(`Encargos: ${texto}`)
  }

  // ── Empezar y cerrar ───────────────────────────────────────────────────────────────────────────────────────────

  /** Al abrir Iridium: qué programas siguen, qué se cortó, y a seguir. Sin encargos, no hace nada. */
  iniciar(): Promise<void> {
    this.listo ??= this.empezar().catch((e: unknown) => this.registrar(`no se pudo empezar: ${motivoDe(e)}`))
    return this.listo
  }

  private async empezar(): Promise<void> {
    // Pase lo que pase al retomar, la vuelta queda andando: sin ella, los encargos no seguirían más.
    this.reloj = setInterval(() => void this.mirar(), VUELTA_ENCARGOS_MS)
    this.reloj.unref?.()
    await this.retomarLoDeAntes()
    void this.mirar()
  }

  private async retomarLoDeAntes(): Promise<void> {
    let d = await this.leer()
    if (d.encargos.length || d.programas.length || (await this.d.proyectos()).length) {
      try {
        for (const p of await this.programas.sinAnotar(this.d.datos, d.programas))
          await this.cambiar((x) => this.conLanzado(x, p))
        d = await this.leer()
        if (d.programas.some((p) => p.termino === undefined))
          await this.mirarProgramas(await this.programas.procesos())
      } catch (e) {
        // Windows no dijo qué corre: los programas quedan como estaban y se miran en la próxima vuelta.
        this.registrar(`no se pudo ver qué programas siguen: ${motivoDe(e)}`)
      }
      d = await this.cambiar((x) => podar(alAbrir(x, this.ahora()), this.ahora()))
      await this.programas.limpiarProgramas(this.d.datos, d.programas)
    }
  }

  /** Iridium se cierra: lo que se detiene ahora no lo detuvo el usuario, y no empieza nada más. */
  cerrando(): void {
    this.cerrado = true
    if (this.reloj) clearInterval(this.reloj)
    if (this.relojProgramas) clearTimeout(this.relojProgramas)
    if (this.porAvisar) clearTimeout(this.porAvisar)
  }

  /** Espera a que quede escrito lo último. */
  async guardarYa(): Promise<void> {
    if (this.ultimo) await this.archivo.leer().catch(() => {})
  }

  // ── Lo que pregunta el resto de Iridium ────────────────────────────────────────────────────────────────────────

  /** Si la carpeta de ese proyecto la tiene alguien, aunque no esté trabajando: nadie más la toca. */
  tomada(proyecto: string): boolean {
    return (
      this.dandose.has(clave(proyecto)) ||
      (this.ultimo?.turnos.some((t) => t.que === 'carpeta' && mismoProyecto(t.proyecto, proyecto)) ??
        false) ||
      // La corrida sobre una foto no usa la carpeta.
      this.corriendoAhora().some((p) => mismoProyecto(p.carpeta, proyecto))
    )
  }

  /** Las carpetas con un programa que alguien espera: cuentan como trabajando al cerrar Iridium o apagar la PC. */
  conPrograma(): string[] {
    return [...new Set(this.corriendoAhora().map((p) => (enFoto(p.encargo) ? p.proyecto : p.carpeta)))]
  }

  private corriendoAhora() {
    return (this.ultimo?.programas ?? []).filter(
      (p) => p.termino === undefined && p.ordenTermino === undefined,
    )
  }

  /** Los proyectos con algo de los encargos a mitad: cortarlo ahora los dejaría a medias (T-430). */
  aMitad(): string[] {
    const de = (id: string) => this.ultimo?.encargos.find((e) => e.id === id)?.proyecto
    return [
      ...new Set([
        ...[...this.dandose.values()].map((x) => x.quien.proyecto),
        ...[...this.soltando.values()].map((x) => x.proyecto),
        ...[...this.fotos.values()].flatMap((f) => (f.lista ? [] : [f.proyecto])),
        ...[...this.enMano].flatMap((id) => de(id) ?? []),
      ]),
    ]
  }

  /**
   * Espera la vuelta en marcha y lo que quedó a mitad, hasta `ms`. Quien llama ya hizo que no empiece nada nuevo
   * (`porEntrar` o `cerrando`).
   */
  async quietos(ms: number): Promise<void> {
    const hasta = Date.now() + ms
    await Promise.race([this.fila, espera(ms)])
    while (this.aMitad().length && Date.now() < hasta) await espera(100)
  }

  /** Lo que esperaba a que entrara la versión puede seguir. */
  seguir(): void {
    void this.mirar()
  }

  /** Los mismos, con el encargo de cada uno, para mostrarlos (T-348). */
  programasEnMarcha(): ProgramaEnMarcha[] {
    const d = this.ultimo
    // Las pruebas completas las corre Iridium: no las espera ninguna IA.
    const deIas = this.corriendoAhora().filter((p) => p.encargo !== COMPLETA)
    return deIas.map((p) => {
      const e = d?.encargos.find((x) => x.id === p.encargo && mismoProyecto(x.proyecto, p.proyecto))
      const suele = d && sueleTardar(d, p.proyecto, p.orden)
      return {
        proyecto: p.proyecto,
        copia: e?.copia ?? p.proyecto,
        frente: e?.frente ?? null,
        titulo: e?.titulo ?? 'un programa que lanzó su IA',
        orden: p.orden,
        turno: p.turno,
        desde: p.nacio,
        ...(suele ? { suele } : {}),
        sigue:
          !!d &&
          (e
            ? e.estado === 'trabajando' && !parado(d, e)
            : p.encargo === CORRIDA
              ? !estaDetenido(d, p.proyecto) && !estaFrenada(d, p.proyecto)
              : p.encargo === CHAT && sigueAlTerminar(d, p.proyecto)),
      }
    })
  }

  /** Lo que trabaja, lo que espera y los turnos de un proyecto (T-353); null si no trabaja por encargos. */
  verAhora(proyecto: string): Promise<AhoraEncargos | null> {
    return this.leerAhora(proyecto)
  }

  /** Muchos a la vez son una lectura más al terminar la que corre (T-455). */
  private readonly leerAhora = sinApilarPorClave((proyecto: string) => this.armarAhora(proyecto))

  private async armarAhora(proyecto: string): Promise<AhoraEncargos | null> {
    await this.iniciar()
    if ((await this.rol(proyecto)) !== 'chat') return null
    const [papelera, frenos] = [await this.mirarPapelera(), await this.mirarFrenos(await this.leer())]
    if (papelera || frenos.destrabo) void this.mirar()
    const d = await this.leer()
    const ocupa = await this.loQueMasOcupa()
    const [regla, completa] = [await this.reglaDe(proyecto), completaDe(d, proyecto)]
    return {
      ...verAhora(d, proyecto, await this.situacionVista(d), this.ahora()),
      borradas: verBorradas(await lasBorradas(this.d.datos), this.ahora()),
      ...(ocupa ? { ocupaMas: verOcupaMas(d, proyecto, ocupa) } : {}),
      ...(regla && completa ? { completa: verCompleta(completa, regla) } : {}),
    }
  }

  /**
   * Medir la papelera puede tardar minutos con mucho guardado, y la ventana pregunta con cada cambio: sin un tope, los
   * pedidos se apilan de a cientos y llenan la memoria (T-455). Pasado el tope vale lo último medido; la medida sigue.
   */
  private async loQueMasOcupa(): Promise<OcupaMas | null> {
    const medida = quienOcupaMas(this.d.datos, { ahora: this.ahora(), ...this.tope })
      .then((x) => {
        this.ocupaMas = x
        return x
      })
      .catch(() => null)
    let reloj: ReturnType<typeof setTimeout> | undefined
    const tope = new Promise<OcupaMas | null>((listo) => {
      reloj = setTimeout(() => listo(this.ocupaMas), ESPERA_MEDIDA_MS)
    })
    return Promise.race([medida, tope]).finally(() => clearTimeout(reloj))
  }

  /** Los números de cada proyecto con encargos, para Inicio. */
  async resumen(): Promise<ResumenEncargos[]> {
    await this.iniciar()
    const d = await this.leer()
    if (d.encargos.every(terminado) && !d.frenadas?.length) return []
    return resumir(d, await this.d.proyectos(), await this.situacionVista(d), this.ahora())
  }

  /** Para mostrar: los motores abiertos, de la última pasada. Preguntarle a Windows cada vez sería caro. */
  private async situacionVista(d: DatosEncargos): Promise<Situacion> {
    return { ...(await this.situacion(d, null)), motoresAjenos: this.motoresVistos }
  }

  // ── Lo que hace el usuario desde Frentes (PA-I22) ──────────────────────────────────────────────────────────────

  /** Frenar todo: detiene a los frentes y no empieza nada. Los programas terminan solos: cerrarlos puede perder algo. */
  async frenarTodo(proyecto: string): Promise<void> {
    await this.iniciar()
    const d = await this.cambiar((x) => ponerFrenada(x, proyecto, true))
    this.registrar(`${basename(proyecto)}: cola frenada`)
    const suyos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && e.copia && this.trabaja(e))
    await Promise.all(suyos.map((e) => this.d.detener(e.copia as string).catch(() => {})))
    this.avisarCambio()
  }

  async reanudar(proyecto: string): Promise<void> {
    await this.iniciar()
    const d = await this.cambiar((x) => ponerFrenada(x, proyecto, false))
    // Lo que se cortó al frenar no tiene por qué esperar como si hubiera fallado.
    for (const e of d.encargos) if (mismoProyecto(e.proyecto, proyecto)) this.trabados.delete(e.id)
    this.registrar(`${basename(proyecto)}: cola reanudada`)
    await this.mirar()
  }

  /** Detener uno: queda frenado, con lo suyo, hasta que el usuario diga que siga. */
  async detenerUno(proyecto: string, id: string): Promise<void> {
    const e = await this.elDe(proyecto, id)
    if (!e) return
    if (this.enMano.has(id)) {
      this.porDetener.add(id)
      return
    }
    if (e.copia && this.d.ocupada(e.copia)) await this.d.detener(e.copia)
    // Quieto (espera su programa) o con la cola frenada, detener su IA no alcanza para que quede detenido.
    if (!e.copia || !this.d.ocupada(e.copia)) await this.cambiar((d) => detenerQuieto(d, id, this.ahora()))
    this.registrar(`${id} lo detuvo el usuario`)
    void this.mirar()
  }

  async queSiga(proyecto: string, id: string): Promise<void> {
    if (!(await this.elDe(proyecto, id))) return
    this.trabados.delete(id)
    await this.cambiar((d) => queSiga(d, id, this.ahora()))
    this.registrar(`${id}: el usuario pidió que siga`)
    await this.mirar()
  }

  /**
   * Lo que el usuario cambia de la cola desde Frentes › Ahora (E-213), con las reglas de las herramientas del Director:
   * su lugar, cómo empieza uno y soltar lo detenido. Devuelve por qué no se pudo; null si quedó.
   */
  async conducir(proyecto: string, orden: OrdenDeCola): Promise<string | null> {
    await this.iniciar()
    let falta: string[] | null
    if (orden.que === 'mover') {
      const { id, donde, de } = orden
      falta = await this.intentar((d) => moverEnLaFila(d, proyecto, id, donde, de))
      if (!falta)
        this.registrar(`${id}: el usuario lo pasó ${donde === 'antes' ? 'antes' : 'después'} de ${de}`)
    } else if (orden.que === 'empezar') {
      const e = await this.elDe(proyecto, orden.id)
      if (!e) return 'Ese encargo ya no está.'
      falta = await this.ponerComo(e, orden.como)
      if (!falta) this.registrar(`${e.id}: el usuario lo ${COMO_QUEDA[orden.como]}`)
    } else {
      falta = (await this.soltarLoDetenido(proyecto, orden.ids)).falta
      if (!falta)
        this.registrar(`${basename(proyecto)}: el usuario soltó ${orden.ids.join(', ') || 'la cola'}`)
    }
    if (falta) return `${falta.join('. ')}.`
    void this.mirar()
    return null
  }

  private async elDe(proyecto: string, id: string): Promise<Encargo | undefined> {
    await this.iniciar()
    return (await this.leer()).encargos.find((e) => e.id === id && mismoProyecto(e.proyecto, proyecto))
  }

  /** Quién es la IA de esa carpeta para los encargos; null si su proyecto no trabaja así. */
  async rol(carpeta: string): Promise<RolEncargos | null> {
    const c = this.d.paralelo.deQuien(carpeta)
    if (c) return c.encargo ? 'frente' : null
    return (await this.d.proyectos()).some((p) => mismaRuta(p, carpeta)) ? 'chat' : null
  }

  /** Lo que se le suma a la instrucción del chat de un proyecto por encargos: que los reparta. */
  async instruccion(carpeta: string): Promise<string | null> {
    return (await this.rol(carpeta)) === 'chat' ? INSTRUCCION_ENCARGOS : null
  }

  /** Por qué no se puede prender o apagar ahora en ese proyecto; null si se puede. */
  async faltaParaPrender(proyecto: string, prender: boolean): Promise<string | null> {
    return (await this.trabaParaPrender(proyecto, prender))?.motivo ?? null
  }

  /** Lo mismo, y si se arregla solo al terminar lo que está en marcha: entonces Iridium espera y lo cambia él. */
  async trabaParaPrender(
    proyecto: string,
    prender: boolean,
  ): Promise<{ motivo: string; esperar: boolean } | null> {
    if (prender && !(await commitDe(proyecto)))
      return {
        motivo: 'Hace falta git con al menos un commit: lo prepara Publicar en GitHub.',
        esperar: false,
      }
    const motivo = await this.enMarchaEn(proyecto)
    return motivo === null ? null : { motivo, esperar: true }
  }

  private async enMarchaEn(proyecto: string): Promise<string | null> {
    await this.iniciar()
    if (this.d.ocupada(proyecto)) return 'La IA está trabajando en este proyecto: espera a que termine.'
    const d = await this.leer()
    const abiertos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && !terminado(e))
    if (abiertos.length)
      return `Queda${abiertos.length === 1 ? ' un encargo' : `n ${abiertos.length} encargos`} sin terminar: espera a que terminen o pídele a la IA del proyecto que los cancele.`
    if (this.tomada(proyecto))
      return 'La IA del proyecto todavía tiene la carpeta por un encargo: pídele que la suelte.'
    const corrida = laCorrida(proyecto)
    if (pedidoDe(d, corrida) || vivos(d, corrida).length)
      return 'Falta que termine la corrida que pidió la IA del proyecto.'
    const completa = laCompleta(proyecto)
    if (pedidoDe(d, completa) || vivos(d, completa).length)
      return 'Falta que terminen las pruebas completas, que corre Iridium.'
    const copias = await this.d.paralelo.de(proyecto)
    if (copias.length)
      return `Hay un frente en paralelo abierto (${copias.map((c) => c.frente).join(', ')}): termínalo primero.`
    return null
  }

  /** El proyecto se eliminó. */
  async olvidar(proyecto: string): Promise<void> {
    for (const q of [laCorrida(proyecto), laCompleta(proyecto)]) {
      await this.cerrarProgramas(q).catch(() => [])
      this.fotos.delete(deQuienEs(q))
      await borrarTodo(this.carpetaDeFoto(q)).catch((e: unknown) =>
        this.registrar(`no se pudo borrar la foto de ${basename(proyecto)}: ${motivoDe(e)}`),
      )
    }
    const suyo = (x: { proyecto: string }) => mismoProyecto(x.proyecto, proyecto)
    const d = await this.leer()
    if ([d.encargos, d.pedidosChat, d.programas, d.completas ?? []].some((xs) => xs.some(suyo)))
      await this.cambiar((d) => olvidarProyecto(d, proyecto))
  }

  /** Todo lo guardado, para leerlo (el informe de avance, T-389). */
  async datos(): Promise<DatosEncargos> {
    await this.iniciar()
    return this.leer()
  }

  /** Lo que va delante del próximo mensaje del usuario al chat del proyecto; null si nada. */
  async novedades(carpeta: string): Promise<{ texto: string; dicho: () => Promise<void> } | null> {
    if ((await this.rol(carpeta)) !== 'chat') return null
    const d = await this.leer()
    const nuevos = sinContarAlChat(d, carpeta)
    const deLaCola = (d.porContar ?? []).filter((x) => mismoProyecto(x.proyecto, carpeta))
    const texto = novedadesEnTexto(d, carpeta, nuevos)
    if (!texto) return null
    return {
      texto,
      dicho: async () => {
        if (nuevos.length) await this.cambiar((x) => contados(x, nuevos))
        if (deLaCola.length) await this.cambiar((x) => contadoDeLaCola(x, deLaCola))
      },
    }
  }

  // ── Lo que pasa en las conversaciones ──────────────────────────────────────────────────────────────────────────

  /** El encargo que lleva esa copia ahora. */
  private deLaCopia(d: DatosEncargos, carpeta: string): Encargo | undefined {
    return d.encargos.find((e) => e.copia !== undefined && mismaRuta(e.copia, carpeta))
  }

  /** La conversación de una copia ya tiene id: con él se la retoma. Si solo se está mirando una vieja, no cuenta. */
  tieneChat(carpeta: string, chat: string | null): void {
    if (!chat || !this.ultimo) return
    const e = this.deLaCopia(this.ultimo, carpeta)
    if (e?.chat && !this.d.ocupada(carpeta)) return
    if (e && e.chat !== chat && !terminado(e))
      void this.cambiar((d) => anotarChat(d, e.id, chat)).catch(() => {})
  }

  /** Terminó de responder la IA de una carpeta. */
  async terminoDeResponder(carpeta: string, fin: FinDeTrabajo): Promise<void> {
    const c = this.d.paralelo.deQuien(carpeta)
    if (!c?.encargo) {
      if (this.ultimo?.encargos.some((e) => mismoProyecto(e.proyecto, c?.proyecto ?? carpeta)))
        void this.mirar()
      return
    }
    // Lo que se detuvo al cerrar se sabe ahora, no después de esperar.
    const como = this.comoTermino(fin)
    const id = c.encargo
    this.terminando.add(id)
    let d: DatosEncargos
    let e: Encargo | undefined
    try {
      // Un turno muy corto puede terminar antes de que quede anotado que empezó.
      for (let i = 0; i < 200 && this.enMano.has(id); i++) await espera(25)
      e = this.deLaCopia(await this.leer(), carpeta)
      if (!e) return
      const suyo = e.id
      d = await this.cambiar((x) => terminoDeResponder(x, suyo, como, this.ahora()))
    } finally {
      this.terminando.delete(id)
    }
    // Sin conexión o sin uso, volver a intentar enseguida falla igual.
    if (como.como === 'corte') this.trabar(e.id, 'Se cortó: vuelve a probar en un momento')
    // Terminar de responder no da lugar en la papelera: eso ya está dicho.
    else if (como.como === 'bien' && e.pide?.papelera) this.trabados.delete(e.id)
    else if (como.como === 'bien') this.destrabar(e.id)
    this.mirarSiSeFreno(d, e)
    void this.mirar()
  }

  private comoTermino(fin: FinDeTrabajo): Fin {
    if (fin.resultado === 'ok') return { como: 'bien', deFondo: fin.fondo > 0 }
    if (this.cerrado) return { como: 'corte' }
    if (fin.resultado === 'detenida') return { como: 'detenida' }
    if (
      fin.agotado ||
      fin.falla === 'uso-agotado' ||
      fin.falla === 'sin-conexion' ||
      fin.falla === 'sin-sesion'
    )
      return { como: 'corte' }
    return { como: 'error', sinChat: fin.falla === 'perdida' }
  }

  /** Si no va a seguir solo, el usuario se entera: nadie más lo va a mover. */
  private mirarSiSeFreno(d: DatosEncargos, antes: Encargo): void {
    const e = d.encargos.find((x) => x.id === antes.id)
    if (e?.estado !== 'frenado' || e.frenadoPor === 'usuario') return
    if (antes.estado === 'frenado' || e.frenos < MAXIMO_FRENOS) return
    this.registrar(`${e.id} quedó frenado`)
    // Se despierta al chat y lo cuenta él (D-416): otro aviso diría lo mismo dos veces.
    if (this.d.despertar && !estaDetenido(d, e.proyecto)) return
    this.d.avisar?.(
      `«${e.titulo}» quedó frenado`,
      'Escríbele a la IA del proyecto: te cuenta qué pasó y lo ordena.',
    )
  }

  /**
   * El usuario le escribe a la IA de una copia con encargo: sigue ese o, si ya había terminado, se le abre uno con el
   * mensaje. `mandar` lo manda y dice si salió.
   */
  async escribio(carpeta: string, texto: string, mandar: () => Promise<boolean>): Promise<void> {
    await this.iniciar()
    const c = this.d.paralelo.deQuien(carpeta)
    const d = await this.leer()
    const suyo = this.deLaCopia(d, carpeta)
    if (suyo?.estado === 'cancelado' && !terminado(suyo))
      throw new Error('Ese encargo se canceló y lo suyo se está ordenando: escríbele a la IA del proyecto.')
    if (suyo && this.dandose.get(clave(suyo.proyecto))?.quien.encargo === suyo.id && suyo.estado === 'hecho')
      throw new Error('Se está juntando lo que hizo: espera un momento y vuelve a mandarlo.')
    const sigue = suyo && !terminado(suyo) ? suyo : c ? abiertoDe(d, c.proyecto, c.frente) : null
    const mano = sigue?.id ?? suyo?.id
    if (mano) this.enMano.add(mano)
    try {
      if (!(await mandar())) return
      await this.cambiar((x) => {
        if (sigue) return escribioElUsuario(x, sigue.id, this.ahora())
        if (!c) return x
        const r = dejar(
          x,
          leerBorrador(
            { frente: c.frente, titulo: 'Lo que le pediste', lograr: texto || 'Seguir' },
            c.proyecto,
          ),
          this.ahora(),
          true,
        )
        if (!r.ok) return x
        const nuevo = r.datos.encargos.at(-1)
        return nuevo ? empezo(r.datos, nuevo.id, { copia: c.carpeta }, this.ahora()) : x
      })
    } finally {
      if (mano) this.enMano.delete(mano)
      void this.mirar()
    }
  }

  // ── Mirar y hacer ──────────────────────────────────────────────────────────────────────────────────────────────

  /** Mira qué toca y lo hace. Varias a la vez son una sola, salvo la de quien espera la respuesta. */
  mirar(quienPide?: Quien): Promise<void> {
    if (this.cerrado || (!quienPide && this.porMirar)) return this.fila
    if (!quienPide) this.porMirar = true
    this.fila = this.fila.then(async () => {
      if (!quienPide) this.porMirar = false
      if (this.cerrado) return
      await this.pasada(quienPide).catch((e: unknown) => this.registrar(`no se pudo mirar: ${motivoDe(e)}`))
      await this.despertarChats().catch((e: unknown) =>
        this.registrar(`no se pudo despertar al chat: ${motivoDe(e)}`),
      )
    })
    return this.fila
  }

  private async pasada(quienPide?: Quien): Promise<void> {
    await this.recogerSueltas()
    await this.mirarPapelera()
    await this.mirarCompletas()
    let d = await this.leer()
    await this.recordarPapelera(d)
    await this.recordarFrenos(d)
    const abiertos = d.programas.some((p) => p.termino === undefined)
    if (d.encargos.every(terminado) && !d.encargos.some((e) => e.copia) && !d.turnos.length && !abiertos)
      if (!d.pedidosChat.length && !d.detenidas?.some((x) => !x.quieta)) {
        this.motoresVistos = []
        return
      }
    let procesos: Proceso[] | null = null
    // Preguntarle a Windows qué corre es caro: solo si alguien usa o quiere el motor o la carpeta.
    if (abiertos || d.turnos.length || d.pedidosChat.length || d.encargos.some((e) => e.pide)) {
      procesos = await this.programas.procesos()
      await this.mirarProgramas(procesos)
      await this.mirarCompletas()
    }
    // Quien espera el programa con la herramienta abierta la suelta ella, y contesta cómo quedó.
    for (const q of porSoltar(await this.leer()))
      if (!this.esperanPrograma.has(deQuienEs(q))) void this.soltarSola(q)
    if ((await this.leer()).turnos.some((t) => t.corta))
      await this.cambiar((x) => anotarAlargadas(x, this.ahora()))
    await this.mirarQuietos()
    await this.mirarDetenidas()
    // Antes de leer: una que termina de darse en el medio sigue contando, y al terminar se mira otra vez.
    const dandose = [...this.dandose.values()]
    d = await this.leer()
    const s = await this.situacion(d, procesos, quienPide, dandose)
    this.reservas = anotarReservas(this.reservas, d, s, this.ahora())
    this.motoresVistos = s.motoresAjenos
    for (const paso of queToca(d, s)) await this.hacer(paso, quienPide)
    this.vigilarProgramas()
    this.avisarCambio()
  }

  // ── Despertar al chat del proyecto (D-416) ─────────────────────────────────────────────────────────────────────

  /** El usuario detuvo al chat del proyecto, también si solo esperaba algo de fondo. */
  async detuvoAlChat(carpeta: string): Promise<void> {
    if ((await this.rol(carpeta)) === 'chat' && this.d.ocupada(carpeta))
      await this.cambiar((d) => detuvoAlChat(d, carpeta))
  }

  /** El usuario le escribió al chat del proyecto: si lo había detenido, o ya no se lo despertaba, vuelve a valer. */
  async escribioAlChat(proyecto: string): Promise<void> {
    this.trabados.delete(claveDespertar(proyecto))
    if ((await this.leer()).despertares.some((x) => mismoProyecto(x.proyecto, proyecto)))
      await this.cambiar((d) => escribioAlChat(d, proyecto))
  }

  private async despertarChats(): Promise<void> {
    if (!this.d.despertar || this.cerrado || this.d.porEntrar?.()) return
    const d = await this.leer()
    if (!d.encargos.length && !d.turnos.length && !d.porContar?.length) return
    for (const proyecto of await this.d.proyectos()) {
      const k = claveDespertar(proyecto)
      if (this.despertando.has(k) || estaDetenido(d, proyecto) || this.estaTrabado(k)) continue
      // Con la cola frenada no hay nada que repartir: se le cuenta al reanudarla.
      if (estaFrenada(d, proyecto)) continue
      const motivo = paraDespertar(d, proyecto, this.ahora())
      if (!motivo || this.d.ocupada(proyecto) || this.dandose.has(clave(proyecto))) continue
      if (seDetuvo(d, proyecto, motivo)) {
        if (estaAvisado(d, proyecto)) continue
        await this.cambiar((x) => avisadoDeQueSeDetuvo(x, proyecto))
        this.registrar(`${basename(proyecto)}: no se despierta más al chat, nada se cierra`)
        this.d.avisar?.(
          `La IA de ${basename(proyecto)} te necesita`,
          'Lo intentó varias veces y ningún encargo se terminó. Escríbele: te cuenta qué pasó.',
        )
        continue
      }
      // Sin lugar para nada nuevo, Iridium se está por cerrar o por apagar la PC.
      if ((await this.d.aLaVez()) === 0 || (await this.d.puedeDespertar?.(proyecto)) === false) continue
      this.despertando.add(k)
      const ahora = this.ahora()
      const s = motivo.estancados ? await this.situacionVista(d) : null
      const detalle = s ? (motivo.estancados ?? []).map((x) => detalleDeEstancado(d, x, s, ahora)) : []
      // Aparte: abrir la conversación tarda, y los frentes no tienen por qué esperar.
      void this.d
        .despertar(proyecto, mensajeParaDespertar(motivo, detalle))
        .then(async (salio) => {
          // El usuario le escribió justo antes, o la IA no pudo empezar: se mira de nuevo más tarde.
          if (!salio) return this.trabar(k, 'el chat no recibió lo que pasó')
          this.destrabar(k)
          this.registrar(`${basename(proyecto)}: se despertó al chat (${resumenDelMotivo(motivo)})`)
          await this.cambiar((x) => desperto(x, proyecto, motivo, ahora))
        })
        .catch((e: unknown) => this.trabar(k, motivoDe(e)))
        .finally(() => this.despertando.delete(k))
    }
  }

  /** Las copias que quedaron de un encargo terminado sin que él las tenga anotadas: que se cierren. */
  private async recogerSueltas(): Promise<void> {
    const copias = (await Promise.all((await this.d.proyectos()).map((p) => this.d.paralelo.de(p)))).flat()
    for (const c of copias) {
      const id = c.encargo
      if (!id || this.enMano.has(id) || this.estaTrabado(id)) continue
      const d = await this.leer()
      if (this.deLaCopia(d, c.carpeta)) continue
      const e = d.encargos.find((x) => x.id === id)
      if (e) {
        if (terminado(e)) await this.cambiar((x) => copiaSuelta(x, id, c.carpeta))
      } else if (!this.d.ocupada(c.carpeta))
        await this.d.paralelo.apartarDeEncargo(c, id).catch((x: unknown) => this.trabar(id, motivoDe(x)))
    }
  }

  private vigilarProgramas(): void {
    if (this.relojProgramas || this.cerrado || !this.ultimo?.programas.some((p) => p.termino === undefined))
      return
    this.relojProgramas = setTimeout(() => {
      this.relojProgramas = null
      void this.mirar()
    }, VUELTA_PROGRAMAS_MS)
    this.relojProgramas.unref?.()
  }

  /** Los números de los procesos que salieron de Iridium. */
  private readonly propios = new Set<number>()

  /** Cómo están los programas que lanzó Iridium. */
  private async mirarProgramas(procesos: readonly Proceso[]): Promise<void> {
    this.propios.clear()
    for (const p of (await this.leer()).programas) {
      if (p.termino !== undefined) continue
      const e = await this.programas.mirarPrograma(p, procesos)
      if (e.abierto) for (const pid of [p.pid, ...e.hijos.map((h) => h.pid)]) this.propios.add(pid)
      if (this.esperanPrograma.has(deQuienEs(p))) continue
      await this.anotarPrograma(p, e, false)
      if (e.abierto)
        // Si algo de esto falla, no se decide nada: se mira de nuevo en la próxima vuelta.
        await this.vigilar(p, e, procesos).catch((x: unknown) =>
          this.registrar(`no se pudo ver si «${p.orden}» avanza: ${motivoDe(x)}`),
        )
    }
    const siguen = new Set((this.ultimo?.programas ?? []).filter((p) => p.termino === undefined).map(cualEs))
    for (const k of this.vigilados.keys()) if (!siguen.has(k)) this.vigilados.delete(k)
  }

  // ── Los que se cuelgan (T-408) ─────────────────────────────────────────────────────────────────────────────────

  /** Cómo viene cada programa abierto. */
  private readonly vigilados = new Map<string, Vigilado>()
  /** Los que se están buscando en su carpeta, y cuándo se buscó por última vez. */
  private readonly buscados = new Map<string, number>()

  /** Mira si un programa avanza; si está colgado lo corta, y si puede estarlo avisa una vez. */
  private async vigilar(
    p: Programa,
    e: losProgramas.EstadoPrograma,
    procesos: readonly Proceso[],
  ): Promise<void> {
    const plazos = this.d.plazos ?? PLAZOS
    const k = cualEs(p)
    const ahora = this.ahora()
    const suyos = new Set(e.hijos.map((h) => h.pid))
    const v = alMirar(
      this.vigilados.get(k) ?? null,
      p,
      {
        ahora,
        salida: await this.programas.salidaTocada(p),
        procesos: procesos.filter((x) => suyos.has(x.pid)),
      },
      plazos,
    )
    this.vigilados.set(k, v)
    if (ahora - v.avance >= plazos.archivos) this.buscarEnSuCarpeta(p, k, v.avance, plazos)
    const como = comoAnda(v, (await this.programa(p)) ?? p, plazos)
    if (como.como === 'anda' || (como.como === 'duda' && p.avisado !== undefined)) return
    // Entre que se miró y ahora pudo terminar o cambiar: se decide con lo de ahora.
    const suyo = await this.programa(p)
    if (!suyo || suyo.termino !== undefined) return
    if (como.como === 'colgado') await this.cortarColgado(suyo, como.porque)
    else await this.avisarDuda(suyo, como.porque)
  }

  private async programa(p: Programa): Promise<Programa | undefined> {
    return (await this.leer()).programas.find((x) => cualEs(x) === cualEs(p))
  }

  /** Aparte: en un proyecto grande tarda, y la vuelta de los encargos no espera. */
  private buscarEnSuCarpeta(p: Programa, k: string, desde: number, plazos: Plazos): void {
    const cuando = this.ahora()
    if (cuando - (this.buscados.get(k) ?? 0) < plazos.archivos) return
    // Mientras dura no empieza otra.
    this.buscados.set(k, Number.POSITIVE_INFINITY)
    void this.programas
      .ultimoArchivo(p.carpeta, desde)
      .then((r) => {
        const v = this.vigilados.get(k)
        if (v) this.vigilados.set(k, alBuscar(v, cuando, r))
      })
      .catch((x: unknown) => this.registrar(`no se pudo mirar la carpeta de «${p.orden}»: ${motivoDe(x)}`))
      .finally(() => {
        if (this.vigilados.has(k)) this.buscados.set(k, cuando)
        else this.buscados.delete(k)
      })
  }

  private async avisarDuda(p: Programa, porque: string): Promise<void> {
    const final = await this.programas.finalDe(p)
    const d = await this.cambiar((x) => programaEnDuda(x, p, porque, final, this.ahora()))
    const e = d.encargos.find((x) => x.id === p.encargo)
    this.registrar(`${p.encargo}: «${p.orden}» puede estar colgado, ${porque}`)
    this.d.avisar?.(
      p.turno === 'motor'
        ? 'Lo que corre con el motor puede estar colgado'
        : 'Unas pruebas pueden estar colgadas',
      `«${e?.titulo ?? basename(p.proyecto)}» ${porque}. ${e ? 'Ya se le pidió a su IA que lo mire' : 'Lo lanzó la IA del proyecto'}: Iridium no lo cerró, por si es normal.`,
    )
  }

  private async cortarColgado(p: Programa, porque: string): Promise<void> {
    const final = await this.programas.finalDe(p)
    const e = await this.programas.cerrarPrograma(p)
    if (e.abierto) {
      // No se pudo: el turno sigue ocupado de verdad. Se prueba de nuevo más tarde.
      this.vigilados.delete(cualEs(p))
      this.registrar(`${p.encargo}: no se pudo cerrar «${p.orden}», que está colgado`)
      if (p.avisado === undefined) await this.avisarDuda(p, porque)
      return
    }
    // Terminó solo justo antes: no estaba colgado.
    if (e.codigo !== undefined && p.ordenTermino === undefined) return this.anotarPrograma(p, e, false)
    const d = await this.cambiar((x) => programaColgado(x, p, porque, final, this.ahora()))
    this.registrar(`${p.encargo}: se cortó «${p.orden}» por colgado, ${porque}`)
    const suyo = d.encargos.find((x) => x.id === p.encargo)
    const que = p.turno === 'motor' ? 'lo que corría con el motor' : 'sus pruebas'
    if (suyo?.estado === 'frenado')
      this.d.avisar?.(
        `«${suyo.titulo}» se colgó otra vez y quedó frenado`,
        `Iridium cortó ${que} (${porque}) y los demás siguen. La IA del proyecto te cuenta qué pasó.`,
      )
    else
      this.d.avisar?.(
        'Se cortó una corrida colgada',
        `«${suyo?.titulo ?? basename(p.proyecto)}» ${porque}. Iridium cerró ${que}, el turno quedó libre para el que sigue${suyo ? ' y su IA ya sabe qué corregir' : ''}.`,
      )
  }

  private async anotarPrograma(
    p: Programa,
    e: losProgramas.EstadoPrograma,
    contesto: boolean,
  ): Promise<void> {
    if (!e.abierto) await this.cambiar((d) => programaTermino(d, p, e.codigo, contesto, this.ahora()))
    else if (e.ordenTermino && p.ordenTermino === undefined)
      await this.cambiar((d) => ordenTermino(anotarHijos(d, p, e.hijos), p, e.codigo, contesto, this.ahora()))
    else if (JSON.stringify(e.hijos) !== JSON.stringify(p.hijos))
      await this.cambiar((d) => anotarHijos(d, p, e.hijos))
  }

  /** Uno que figura trabajando y nadie trabaja: su conversación se cerró sin avisar (lo de fondo terminó y no siguió). */
  private async mirarQuietos(): Promise<void> {
    for (const e of (await this.leer()).encargos) {
      if (e.estado !== 'trabajando' || !e.copia || this.trabaja(e)) continue
      if (this.enMano.has(e.id) || this.terminando.has(e.id)) continue
      if (e.pide || e.avisos.length || corriendo(this.ultimo as DatosEncargos, quienEs(e)).length) continue
      this.mirarSiSeFreno(
        await this.cambiar((d) => terminoDeResponder(d, e.id, { como: 'bien' }, this.ahora())),
        e,
      )
    }
  }

  /** La cola detenida en la que ya no corre nada: se le cuenta a su chat una vez (T-441). */
  private async mirarDetenidas(): Promise<void> {
    for (const { proyecto, quieta } of (await this.leer()).detenidas ?? []) {
      if (quieta || this.loQueCorreEn(proyecto).length || this.dandose.has(clave(proyecto))) continue
      const texto =
        'La cola que detuviste quedó quieta: ya no corre nada y nadie perdió su lugar. Sigue detenida hasta que la sueltes'
      await this.cambiar((d) =>
        colaQuieta(d, proyecto, { corto: 'la cola que detuvo quedó quieta y sigue detenida', texto }),
      )
      this.registrar(`${basename(proyecto)}: la cola detenida quedó quieta`)
    }
  }

  private loQueCorreEn(proyecto: string): string[] {
    const d = this.ultimo
    if (!d) return []
    const respondiendo = new Set([
      ...this.enMano,
      ...d.encargos.filter((e) => this.trabaja(e)).map((e) => e.id),
    ])
    return loQueCorre(d, proyecto, { respondiendo })
  }

  private trabajaId(id: string): boolean {
    const e = this.ultimo?.encargos.find((x) => x.id === id)
    return e !== undefined && this.trabaja(e)
  }

  private trabaja(e: Encargo): boolean {
    return e.copia !== undefined && this.d.ocupada(e.copia)
  }

  private async situacion(
    d: DatosEncargos,
    procesos: readonly Proceso[] | null,
    quienPide?: Quien,
    dandose: readonly Dandose[] = [...this.dandose.values()],
  ): Promise<Situacion> {
    const proyectos = await this.d.proyectos()
    const ahora = this.ahora()
    const copias = await Promise.all(proyectos.map((p) => this.d.paralelo.de(p)))
    const deAUno = await this.carpetasDeAUno(d)
    return {
      deAUno,
      aLaVez: await this.d.aLaVez(),
      otrosTrabajando: this.d.otrosTrabajando(proyectos),
      hayUso: await this.d.hayUso(),
      respondiendo: new Set([...this.enMano, ...d.encargos.filter((e) => this.trabaja(e)).map((e) => e.id)]),
      chatRespondiendo: proyectos.filter((p) => this.d.ocupada(p)),
      ocupadas: [
        ...(this.d.ocupadas?.() ?? []),
        ...dandose.map((x) => ({ proyecto: x.quien.proyecto, por: 'se está preparando' })),
      ],
      copiasAjenas: copias.flat().filter((c) => !c.encargo),
      motoresAjenos: procesos ? motoresAjenos(procesos, this.propios, proyectos) : [],
      ...(quienPide ? { quienPide } : {}),
      dandose: dandose.map((x) => x.quien.proyecto),
      apartados: [
        ...dandose
          .filter((x) => ahora - x.desde < RESERVA_PREPARAR_MS)
          .flatMap((x) =>
            x.turnos
              .filter((t) => t !== 'carpeta')
              .map((que) => ({
                que,
                ...x.quien,
                ...(x.corta && que === 'pruebas' ? { corta: true as const } : {}),
              })),
          ),
        ...[...this.fotos.values()]
          .filter((f) => ahora - f.empezo < RESERVA_PREPARAR_MS && pedidoDe(d, f.quien))
          .map((f) => ({
            que: 'pruebas' as const,
            ...f.quien,
            ...(f.corta ? { corta: true as const } : {}),
          })),
      ],
      sinReserva: new Set(
        [...this.reservas].filter(([, desde]) => ahora - desde >= RESERVA_MS).map(([k]) => k),
      ),
      porEntrar: this.d.porEntrar?.() === true,
      armados: this.d.armados?.() ?? [],
      entrada: this.d.version?.frena() ?? null,
      ahora,
      // Leer el uso puede costar una consulta: solo si alguien de la cola lo espera.
      ...(d.encargos.some((e) => e.estado === 'cola' && e.condiciones?.uso)
        ? { usoLibre: (await this.d.usoLibre?.().catch(() => null)) ?? null }
        : {}),
      trabados: new Map([...this.trabados].filter(([, t]) => t.hasta > ahora).map(([k, t]) => [k, t.motivo])),
      frenos: this.frenos,
    }
  }

  /** De las carpetas que comparten dos encargos abiertos, las de niveles, modelos o texturas (D-415). */
  private async carpetasDeAUno(d: DatosEncargos): Promise<Set<string>> {
    const abiertos = d.encargos.filter((e) => !terminado(e))
    const salen = new Set<string>()
    for (const [i, a] of abiertos.entries())
      for (const b of abiertos.slice(i + 1)) {
        if (!mismoProyecto(a.proyecto, b.proyecto)) continue
        for (const r of enComun(loQueCambia(a), loQueCambia(b)))
          if (await vaDeAUno(a.proyecto, r)) salen.add(claveDeRuta(a.proyecto, r))
      }
    return salen
  }

  /**
   * Si el usuario ya borró lo que se le dijo, no se le pide de nuevo y el encargo prueba enseguida, sin esperar su próximo
   * intento. Devuelve si alguno puede probar.
   */
  private async mirarPapelera(): Promise<boolean> {
    const cambios = (await this.leer()).encargos.flatMap((e) => {
      const f = e.pide?.papelera
      const quedan = f ? sinBorrar(this.d.datos, f.borrar) : []
      return f && quedan.length < f.borrar.length ? [{ id: e.id, falta: { ...f, borrar: quedan } }] : []
    })
    if (!cambios.length) return false
    await this.cambiar((d) =>
      cambios.reduce((x, c) => anotarSinPapelera(x, c.id, c.falta.borrar.length ? c.falta : null), d),
    )
    const listos = cambios.filter((c) => !c.falta.borrar.length)
    for (const c of listos) this.destrabar(c.id)
    return listos.length > 0
  }

  /** Los frenos por la papelera que siguen: a cada proyecto se le recuerda cuando toca; el que ya no, se olvida. */
  private async recordarPapelera(d: DatosEncargos): Promise<void> {
    const siguen = new Map(
      d.encargos.flatMap((e) =>
        !terminado(e) && sinPapelera(d, e) ? [[clave(e.proyecto), e.proyecto] as const] : [],
      ),
    )
    for (const k of this.porPapelera.keys()) if (!siguen.has(k)) this.porPapelera.delete(k)
    for (const proyecto of siguen.values()) await this.avisarPapelera(d, proyecto, false)
  }

  /**
   * Le avisa al usuario cuántos encargos frena la papelera en ese proyecto: la primera vez que uno prueba y no entra, y
   * cada `RECORDAR_PAPELERA_MS` mientras siga. Con otro intento en el medio, no.
   */
  private async avisarPapelera(d: DatosEncargos, proyecto: string, probo: boolean): Promise<void> {
    const k = clave(proyecto)
    const ahora = this.ahora()
    const ya = this.porPapelera.get(k)
    if (!ya && !probo) {
      this.porPapelera.set(k, { proximo: ahora + PRUEBA_PAPELERA_MS })
      return
    }
    if (ya && ahora < ya.proximo && (ya.dicho || !probo)) return
    const { esperan, detras } = frenadosPorPapelera(d, proyecto, await this.situacion(d, null))
    const faltas = esperan.flatMap((e) => sinPapelera(d, e) ?? [])
    const falta = faltas.find((f) => f.borrar.length) ?? faltas[0]
    if (!falta) return
    const cuantos = esperan.length + detras.length
    const uno = cuantos === 1
    const desde = Math.min(...esperan.map((e) => e.pide?.desde || ahora))
    const hace = ahora - desde >= 60 * 60_000 ? ` desde hace ${haceCuanto(desde, ahora)}` : ''
    const dicho: AvisoPapelera = {
      proyecto,
      titulo: `La papelera de Iridium frena ${uno ? '1 encargo' : `${cuantos} encargos`} de ${basename(proyecto)}`,
      texto:
        `${porQueNoEntra(falta).replace(/^Frenado/, `${uno ? 'Está frenado' : 'Están frenados'}${hace}`)}, y borrar ` +
        'solo lo viejo no alcanza. Nada se perdió: en Frentes › Ahora dice qué puedes hacer.',
      cuando: ahora,
    }
    this.porPapelera.set(k, { proximo: ahora + RECORDAR_PAPELERA_MS, dicho })
    this.registrar(`se avisó: ${dicho.titulo}`)
    this.d.avisar?.(dicho.titulo, dicho.texto)
  }

  /** Lo avisado de los frenos que siguen, por la papelera o por no poder juntarse, para el celular. */
  avisosPapelera(): AvisoPapelera[] {
    const deCola =
      this.avisoDeCola && this.ahora() - this.avisoDeCola.cuando < AVISO_COLA_MS ? [this.avisoDeCola] : []
    return [
      ...[...this.porPapelera.values(), ...this.porFreno.values()].flatMap((x) => x.dicho ?? []),
      ...deCola,
    ]
  }

  /**
   * Cómo están los juntados frenados (E-185), con encargo o sin él. El que se resolvió prueba enseguida, sin esperar su
   * próximo intento (`destrabo`); el de un encargo que ya no pide la carpeta no frena nada.
   */
  private async mirarFrenos(d: DatosEncargos): Promise<{ siguen: Frenado[]; destrabo: boolean }> {
    const { siguen, resueltas } = await this.d.paralelo.frenos()
    const deEncargos = resueltas.flatMap((c) => c.encargo ?? [])
    for (const id of deEncargos) this.destrabar(id)
    const quedan: Frenado[] = []
    for (const f of siguen) {
      const e = f.encargo ? d.encargos.find((x) => x.id === f.encargo) : undefined
      const pide = e && (e.pide || turnosDe(d, quienEs(e)).some((t) => t.que === 'carpeta'))
      if (!f.encargo || pide) quedan.push(f)
      else {
        const c = this.d.paralelo.deQuien(f.carpeta)
        if (c) await this.d.paralelo.sinFreno(c)
      }
    }
    this.frenos = quedan
    const vigentes = new Set(quedan.map(claveDeFreno))
    for (const k of this.porFreno.keys()) if (!vigentes.has(k)) this.porFreno.delete(k)
    return { siguen: quedan, destrabo: deEncargos.length > 0 }
  }

  /**
   * Avisa de cada freno una vez, cada `RECORDAR_FRENO_MS` mientras siga y otra al reabrir Iridium. Con alguien en la
   * carpeta del proyecto, no: puede ser lo que está haciendo.
   */
  private async recordarFrenos(d: DatosEncargos): Promise<void> {
    const { siguen } = await this.mirarFrenos(d)
    const grupos = new Map<string, Frenado[]>()
    for (const f of siguen) {
      if (f.encargo && estaFrenada(d, f.proyecto)) continue
      grupos.set(claveDeFreno(f), [...(grupos.get(claveDeFreno(f)) ?? []), f])
    }
    const ahora = this.ahora()
    for (const [k, suyos] of grupos) {
      const f = suyos[0]
      if (!f || ahora < (this.porFreno.get(k)?.proximo ?? 0)) continue
      if (this.d.ocupada(f.proyecto) || this.tomada(f.proyecto)) continue
      if (this.d.ocupadas?.().some((o) => mismoProyecto(o.proyecto, f.proyecto))) continue
      if (f.tipo === 'copia' && this.d.ocupada(f.carpeta)) continue
      // Lo que solo se sabe probando se prueba antes de avisar: pudo arreglarse desde la última vez.
      if (f.tipo === 'git' && !suyos.some((x) => ahora - x.probada <= PRUEBA_FRENO_MS)) {
        for (const x of suyos) if (x.encargo) this.destrabar(x.encargo)
        continue
      }
      this.avisarFreno(
        k,
        suyos,
        conLosDeAtras(d, f.proyecto, await this.situacion(d, null), (e) =>
          suyos.some((x) => x.encargo === e.id),
        ),
      )
    }
  }

  private avisarFreno(
    k: string,
    suyos: readonly Frenado[],
    { esperan, detras }: ReturnType<typeof conLosDeAtras>,
  ): void {
    const f = suyos[0]
    if (!f) return
    const ahora = this.ahora()
    const n = esperan.length + detras.length
    const frentes = suyos.flatMap((x) => (x.encargo ? [] : [x.frente]))
    const uno = n + frentes.length === 1
    const dicho: AvisoPapelera = {
      proyecto: f.proyecto,
      freno: grupoDeFreno(f),
      titulo: `${aQuienesFrena(n, frentes)} de ${basename(f.proyecto)} no se ${uno ? 'puede' : 'pueden'} juntar`,
      texto:
        `Desde hace ${haceCuanto(Math.min(...suyos.map((x) => x.desde)), ahora)}, porque ${porQueFrena(suyos)}. ` +
        `Nada se perdió. ${comoSoltarFreno(f.tipo)}`,
      cuando: ahora,
    }
    this.porFreno.set(k, { proximo: ahora + RECORDAR_FRENO_MS, dicho })
    this.registrar(`se avisó: ${dicho.titulo}. ${dicho.texto}`)
    this.d.avisar?.(dicho.titulo, dicho.texto)
  }

  private trabar(cual: string, motivo: string): void {
    const veces = (this.trabados.get(cual)?.veces ?? 0) + 1
    const hasta = this.ahora() + Math.min(VUELTA_ENCARGOS_MS * 2 ** (veces - 1), ESPERA_MAXIMA_MS) - 1000
    this.trabados.set(cual, { motivo, hasta, veces })
    // En cada intento se anotaría lo mismo: solo si cambió (T-382).
    if (this.registrados.get(cual) === motivo) return
    this.registrados.set(cual, motivo)
    this.registrar(`${cual} espera: ${motivo}`)
  }

  /** Salió: si se vuelve a trabar por lo mismo, es otra vez. */
  private destrabar(cual: string): void {
    this.trabados.delete(cual)
    this.registrados.delete(cual)
  }

  private estaTrabado(cual: string): boolean {
    return (this.trabados.get(cual)?.hasta ?? 0) > this.ahora()
  }

  private async hacer(paso: Paso, quienPide?: Quien): Promise<void> {
    switch (paso.que) {
      case 'dar': {
        const k = clave(paso.quien.proyecto)
        if (this.cancelando.has(paso.quien.encargo)) return this.noSeDio(paso.quien, 'se está cancelando')
        const conCarpeta = paso.turnos.includes('carpeta')
        if ((conCarpeta && this.dandose.has(k)) || this.estaTrabado(claveTrabado(paso.quien))) return
        const contesta = { vale: quienPide !== undefined && mismoQuien(quienPide, paso.quien) }
        const hecho = this.dar(paso.quien, paso.turnos, paso.retoma === true, contesta, paso.corta === true)
          .catch(async (e: unknown) => {
            this.trabar(claveTrabado(paso.quien), motivoDe(e))
            const suya = conCarpeta
              ? this.ultimo?.encargos.find((x) => x.id === paso.quien.encargo)?.copia
              : null
            const c = suya ? this.d.paralelo.deQuien(suya) : null
            if (c) await this.d.paralelo.anotarFreno(c, motivoDe(e)).catch(() => {})
          })
          .finally(() => {
            if (conCarpeta) this.dandose.delete(k)
            void this.mirar()
          })
        // El motor solo es anotarlo: no tarda.
        if (conCarpeta)
          this.dandose.set(k, {
            quien: paso.quien,
            turnos: paso.turnos,
            corta: paso.corta === true,
            desde: this.ahora(),
            contesta,
            hecho,
          })
        else await hecho
        return
      }
      case 'lanzar':
        // Está soltando la carpeta para volver a la fila (T-474): se mira otra vez al terminar.
        if (this.soltando.has(deQuienEs(paso.quien)) && pedidoDe(await this.leer(), paso.quien)?.sola) return
        return this.lanzar(paso.quien, paso.turno, paso.orden, paso.corta === true)
      case 'motor-abierto': {
        await this.cambiar((d) => pedirQueSuelte(d, paso.encargo, paso.motor))
        const e = this.ultimo?.encargos.find((x) => x.id === paso.encargo)
        this.d.avisar?.(
          `Un frente está usando ${paso.motor}`,
          `«${e?.titulo ?? paso.encargo}» trabaja en el juego. Iridium le avisó que guarde y suelte: espera a que termine para no pisarse.`,
        )
        return
      }
      case 'cerrar-motor':
        await this.cambiar((d) => pedirQueCierre(d, paso.programa))
        this.registrar(
          `${paso.programa.encargo} dejó el motor abierto y el usuario espera la PC: se le pide que lo cierre`,
        )
        return
      default:
        return this.aparte(paso)
    }
  }

  private noSeDio(q: Quien, motivo: string): void {
    this.registrar(`${q.encargo} no recibe lo que le tocaba: ${motivo}`)
  }

  /** Los pasos de un encargo que tardan, sin frenar a los demás. */
  private aparte(paso: Exclude<Paso, { que: 'dar' | 'lanzar' | 'motor-abierto' | 'cerrar-motor' }>): void {
    const id = paso.encargo
    if (this.enMano.has(id) || this.estaTrabado(id)) return
    this.enMano.add(id)
    void (async () => {
      const suyo = this.ultimo?.encargos.find((x) => x.id === id)
      // Se le escribe con su carpeta ya suelta: si no, leería que todavía la tiene.
      if (suyo) await this.soltando.get(deQuienEs(quienEs(suyo)))?.hecho
      const d = await this.leer()
      const e = d.encargos.find((x) => x.id === id)
      if (!e) return
      const escribe = paso.que === 'abrir' || paso.que === 'despertar' || paso.que === 'retomar'
      if (escribe && (parado(d, e) || this.d.porEntrar?.())) return
      // Entre que se miró y ahora pudo cambiar (lo cancelaste, le escribiste): se decide con lo de ahora.
      if (paso.que === 'abrir') {
        if (e.estado === 'cola') await this.abrir(e)
      } else if (paso.que === 'despertar') {
        if (e.estado === 'trabajando' && e.avisos.length)
          await (entrePartes(d, e)
            ? this.escribirle(e, mensajeDeParte(e, e.proyecto), true)
            : this.escribirle(e, mensajeDeAvisos(e, e.avisos, e.proyecto)))
      } else if (paso.que === 'retomar') {
        if (paraRetomar(e)) await this.retomar(e)
      } else if (paso.que === 'limpiar-copia') await this.limpiarCopia(e)
      else await this.cerrarCopia(e, paso.copia)
    })()
      .catch((e: unknown) => {
        // Su copia no se pudo cerrar: tampoco se arregla sin el usuario. Una vez, como los demás avisos.
        if (e instanceof PapeleraLlena && !this.registrados.has(id))
          this.d.avisar?.(`La copia de ${id} no se pudo cerrar`, e.message)
        this.trabar(id, motivoDe(e))
      })
      .finally(async () => {
        this.enMano.delete(id)
        // El turno pudo terminar antes: detenido queda igual.
        if (this.porDetener.delete(id) && !this.trabajaId(id))
          await this.cambiar((d) => detenerQuieto(d, id, this.ahora())).catch(() => {})
        void this.mirar()
      })
  }

  // ── Abrir y escribirle a un frente ─────────────────────────────────────────────────────────────────────────────

  /** La copia lista para trabajar, con lo que git no guarda; lo que pidió traer y no estaba. */
  private async preparar(e: Encargo): Promise<{ copia: Copia; faltan: string[] }> {
    await this.d.alDia?.(e.proyecto)
    const { copia, nueva } = await this.d.paralelo.abrirParaEncargo(e.proyecto, e.frente, e.id)
    if (!nueva) await this.d.paralelo.antesDeTurno(copia.carpeta)
    const hoy = await mirarDestinos(
      e.proyecto,
      e.entrega.map((x) => x.a),
      e.arma,
    )
    // En la copia de un encargo anterior quedaron archivos suyos: su huella dice cuáles no cambió desde entonces.
    const anterior = nueva
      ? {}
      : ((await this.leer()).encargos.filter((o) => o.id !== e.id && mismoFrente(o, e)).at(-1)?.huellas ?? {})
    const t = await traer(
      { ...queLleva(e), copia: copia.carpeta, trae: e.trae },
      { ...hoy, ...anterior, ...e.huellas },
    )
    // Lo que la copia tiene distinto y no se sabe quién cambió no se da por visto: al entregarlo, choca y se mira.
    const dudosas = t.conservados.flatMap((f) =>
      e.entrega.flatMap((x) => {
        const de = limpia(x.de)
        return clave(f) === clave(de) || clave(f).startsWith(`${clave(de)}/`)
          ? [clave(`${limpia(x.a)}${f.slice(de.length)}`)]
          : []
      }),
    )
    await this.cambiar((d) => anotarHuellas(d, e.id, { ...hoy, ...t.huellas }, dudosas))
    return { copia, faltan: t.faltan }
  }

  private async abrir(e: Encargo, sigue = false): Promise<void> {
    const { copia, faltan } = await this.preparar(e)
    const ahora = (await this.leer()).encargos.find((x) => x.id === e.id) ?? e
    // Se canceló mientras se preparaba: la copia la cierra la próxima vuelta (`recogerSueltas`).
    if (ahora.estado === 'cancelado') return
    const completa = await this.reglaDe(e.proyecto)
    const texto = mensajeDeEncargo(ahora, { proyecto: e.proyecto, faltan, sigue, completa })
    await this.mandar(ahora, copia.carpeta, texto, true)
  }

  /** El encargo de nuevo, para una conversación que lo sigue desde cero. */
  private async encargoEntero(e: Encargo): Promise<string> {
    const completa = await this.reglaDe(e.proyecto)
    return mensajeDeEncargo(e, { proyecto: e.proyecto, sigue: true, completa })
  }

  private async retomar(e: Encargo): Promise<void> {
    const c = e.copia ? this.d.paralelo.deQuien(e.copia) : null
    if (!c || !this.d.paralelo.copiaSana(c.carpeta)) return this.abrir(e, true)
    if (!e.chat) {
      await this.d.paralelo.antesDeTurno(c.carpeta)
      return this.mandar(e, c.carpeta, await this.encargoEntero(e), true)
    }
    const tiene = turnosDe(await this.leer(), quienEs(e)).some((t) => t.que === 'carpeta' && !t.porOrden)
    const texto = [mensajeRetomar(e, tiene, e.proyecto), mensajeDeAvisos(e, e.avisos, e.proyecto)]
    await this.escribirle(e, texto.filter(Boolean).join('\n\n'))
  }

  /** Le escribe donde estaba o, si retomarla cuesta más, en otra. `parte`: vuelve entre una parte y otra. */
  private async escribirle(e: Encargo, texto: string, parte = false): Promise<void> {
    if (!e.copia || !this.d.paralelo.deQuien(e.copia) || !this.d.paralelo.copiaSana(e.copia))
      return this.abrir(e, true)
    await this.d.paralelo.antesDeTurno(e.copia)
    const encargo = mensajeParaSeguir(e, await this.leer(), await this.reglaDe(e.proyecto))
    await this.mandar(e, e.copia, texto, false, { encargo, entrePartes: parte })
  }

  private async mandar(
    e: Encargo,
    carpeta: string,
    texto: string,
    nueva: boolean,
    sigue: { encargo?: string; entrePartes?: boolean } = {},
  ): Promise<void> {
    if (this.cerrado) return
    const o = {
      nueva,
      titulo: e.titulo,
      frente: e.frente,
      ...(e.tipo === 'investigacion' ? { investiga: true as const } : {}),
      ...(!nueva && e.chat ? { chat: e.chat } : {}),
      ...sigue,
    }
    const salio = await this.d.mandar(carpeta, texto, o)
    if (salio === 'sin-chat') {
      // Lo hecho está en la copia: sigue ahí, en una conversación nueva que recibe el encargo entero.
      this.registrar(`${e.id}: su conversación ya no existe, sigue en una nueva`)
      await this.cambiar((d) => olvidarChat(d, e.id))
      const { chat: _, ...sinChat } = e
      const entero = await this.encargoEntero(e)
      return this.mandar(sinChat, carpeta, `${entero}\n\n${texto}`, true)
    }
    if (!salio) throw new Error('La IA no pudo empezar: mira en Ajustes › IA si tiene sesión')
    const chat = nueva ? null : this.d.chatDe(carpeta)
    const d = await this.cambiar((x) => {
      const n = empezo(x, e.id, { copia: carpeta, ...(chat ? { chat } : {}) }, this.ahora(), e.avisos.length)
      return n
    })
    // Se canceló, o se frenó todo, mientras se le escribía.
    if (
      d.encargos.find((x) => x.id === e.id)?.estado === 'cancelado' ||
      estaFrenada(d, e.proyecto) ||
      this.porDetener.has(e.id)
    )
      await this.d.detener(carpeta)
    this.tieneChat(carpeta, this.d.chatDe(carpeta))
  }

  // ── Cerrar una copia ───────────────────────────────────────────────────────────────────────────────────────────

  private async cerrarCopia(e: Encargo, carpeta: string): Promise<void> {
    const c = this.d.paralelo.deQuien(carpeta)
    if (c) {
      const p = await this.d.paralelo.pendienteDeEncargo(c)
      // Guardó algo más después de cerrar: se junta antes de borrarla.
      if (p.commits || p.sucios.length) {
        if (e.estado === 'hecho') {
          await this.cambiar((d) => volverAJuntar(d, e.id, this.ahora()))
          return
        }
        await this.d.paralelo.apartarDeEncargo(c, e.id)
      } else await this.d.paralelo.cerrarDeEncargo(c)
    }
    await this.cambiar((d) => copiaCerrada(d, carpeta))
  }

  private async limpiarCopia(e: Encargo): Promise<void> {
    const c = e.copia ? this.d.paralelo.deQuien(e.copia) : null
    if (c) await this.d.paralelo.apartarDeEncargo(c, e.id)
    await this.cambiar((d) => copiaCerrada(copiaLimpia(d, e.id), e.copia ?? ''))
  }

  // ── Dar los turnos ─────────────────────────────────────────────────────────────────────────────────────────────

  private async dar(
    q: Quien,
    turnos: Recurso[],
    retoma: boolean,
    contesta: { vale: boolean },
    corta: boolean,
  ): Promise<void> {
    const d = await this.leer()
    const e = d.encargos.find((x) => x.id === q.encargo)
    if (!e || !turnos.includes('carpeta')) return this.darSinPreparar(q, turnos, contesta)
    const c = e.copia ? this.d.paralelo.deQuien(e.copia) : null
    const negar = async (motivo: string) => {
      // Lo sigue su IA: ya no espera por lo que lo frenaba.
      if (c) await this.d.paralelo.sinFreno(c)
      this.negados.set(deQuienEs(q), motivo)
      const n = await this.cambiar((x) => turnoNegado(x, q, motivo, contesta.vale, this.ahora()))
      this.registrar(`${e.id} no recibe la carpeta: ${motivo}`)
      this.mirarSiSeFreno(n, e)
    }
    /** El turno vuelve y el pedido queda: se prueba de nuevo más tarde. */
    const esperar = async (motivo: string, papelera: PapeleraSinLugar | null = null) => {
      const n = await this.cambiar((x) => anotarSinPapelera(turnoDevuelto(x, q), e.id, papelera))
      this.trabar(e.id, motivo)
      if (!papelera) return
      if (c) await this.d.paralelo.sinFreno(c)
      await this.avisarPapelera(n, e.proyecto, true)
    }

    if (!c || !this.d.paralelo.copiaSana(c.carpeta)) return negar('su copia ya no está')
    const desde = retoma
      ? (turnosDe(d, q).find((t) => t.que === 'carpeta')?.desde ?? this.ahora())
      : this.ahora()
    const que: Entrega = {
      proyecto: e.proyecto,
      copia: c.carpeta,
      frente: e.frente,
      encargo: e.id,
      desde,
      cambia: e.cambia,
      entrega: e.entrega,
      ...(e.arma ? { arma: e.arma } : {}),
      ...(e.borra ? { borra: e.borra } : {}),
      ...(e.hoja ? { hoja: e.hoja } : {}),
    }

    // Primero se comprueba todo, sin tocar nada.
    if (!retoma) {
      // Guardarlo así metería las marcas del choque en el proyecto: lo resuelve el frente o, si se canceló, se aparta.
      if ((await this.d.paralelo.pendienteDeEncargo(c)).aMedias)
        return negar('tu copia tiene un merge sin terminar: resuélvelo y guárdalo con `git commit`')
      if (e.estado === 'cancelado')
        await this.d.paralelo.guardarSueltoDeEncargo(c, `${e.titulo} (${e.id}), sin terminar`)
      const { sucios } = await this.d.paralelo.pendienteDeEncargo(c)
      if (sucios.length) return negar(`tu copia tiene cambios sin guardar en git: ${lista(sucios)}`)
      // Nada entra al proyecto sin probarse antes con lo que entró mientras tanto, lo pida para trabajar o ya haya
      // cerrado. Con las vueltas agotadas entra igual: volver a pedirlo lo frenaría con el trabajo hecho.
      if (e.estado !== 'cancelado' && e.vueltas < MAXIMO_VUELTAS) {
        const p = await this.d.paralelo.traerParaProbar(c)
        if (p.repetidos.length) return negar(comoSacarRepetidos(p.documentos, p.repetidos, c.base))
        if (p.archivos.length)
          return negar(
            porProbar(
              p,
              c.base,
              e.estado === 'hecho' ? 'vuelve a cerrar el encargo' : 'vuelve a pedir la carpeta',
            ),
          )
      }
    }
    // Los que no entran ni borrando todo no cuentan: pedir lugar para ellos sería en vano.
    const otros = d.encargos
      .filter((o) => o.id !== e.id && o.pide?.papelera?.borrar.length)
      .reduce((t, o) => t + (o.pide?.papelera?.pide ?? 0), 0)
    let rev: Awaited<ReturnType<typeof revisarEntrega>>
    try {
      rev = await revisarEntrega(this.d.datos, que, e.huellas, { ...this.tope, otros })
    } catch (x) {
      if (x instanceof RutaMala) return negar(x.message)
      throw x
    }
    if (rev.faltan.length) return negar(`en tu copia falta lo que ibas a entregar: ${lista(rev.faltan)}`)
    if (rev.chocan.length) return negar(await this.recordarChoque(e, rev.chocan))
    const conPesadas = (x: DatosEncargos) => anotarPesadas(x, e.id, rev.pesadas, pesadasParaElFrente)
    if (rev.sinLugar) {
      await this.cambiar(conPesadas)
      return esperar(rev.sinLugar, rev.papelera)
    }

    // Ahora sí: queda anotado con dueño antes de tocar nada, así un corte no la deja suelta.
    if (!retoma) {
      const n = await this.cambiar((x) => empezarADar(x, q, desde, corta))
      if (!turnosDe(n, q).some((t) => t.que === 'carpeta' && t.paso === 'dando'))
        return this.noSeDio(q, porQueNoSeDio(n, q, turnos, corta))
    }
    try {
      await guardarAntes(this.d.datos, que, rev.antes, this.tope)
      const antes = await commitDe(e.proyecto)
      const regla = await this.reglaDe(e.proyecto)
      let toda: string | undefined
      const j = await this.d.paralelo.juntarDeEncargo(c)
      if (j.resultado === 'choca' && j.repetidos)
        return negar(comoSacarRepetidos(j.archivos, j.repetidos, c.base))
      if (j.resultado === 'choca')
        return negar(
          `lo tuyo y lo del proyecto cambiaron lo mismo en ${lista(j.archivos)}. En tu copia, trae lo del proyecto ` +
            `(\`${traerAMano(c.base)}\`), resuelve conservando lo de los dos, compila, prueba y guarda`,
        )
      if (j.resultado === 'espera') return esperar(j.motivo)
      if (antes && j.resultado === 'juntado') {
        const trajo = await cambiadosDesde(e.proyecto, antes)
        toda = deTodaLaApp(regla, trajo)
        await this.cambiar((x) => anotarFuera(x, e.id, trajo))
      }
      const r = await entregar(this.d.datos, que, e.huellas, (h, sin) =>
        this.cambiar((x) => anotarHuellas(x, e.id, h, sin)),
      )
      if (r.borrados.length) this.registrar(`${e.id} borró del proyecto: ${lista(r.borrados)}`)
      const base = await this.comoEsta(e.proyecto)
      const n = await this.cambiar((x) => {
        const dado = turnoDado(conPesadas(yaBorro(x, e.id)), q, contesta.vale, this.ahora())
        if (!base) return dado
        const paso = {
          encargo: e.id,
          antes: antes ?? base.commit,
          commit: base.commit,
          ...(toda ? { toda } : {}),
        }
        return anotarPaso(anotarBase(dado, q, base), e.proyecto, paso)
      })
      this.destrabar(e.id)
      this.registrar(`${e.id} ${e.estado === 'trabajando' ? 'recibe la carpeta' : 'quedó junto'}`)
      if (!turnosDe(n, q).length) this.d.alSoltar?.(e.proyecto)
    } catch (x) {
      if (x instanceof EntregaChoca) return negar(await this.recordarChoque(e, x.archivos))
      if (x instanceof PapeleraLlena) return esperar(x.message, x.falta)
      this.registrar(`${e.id}: falló al preparar la carpeta: ${motivoDe(x)}`)
      this.negados.set(deQuienEs(q), `falló al preparar la carpeta: ${motivoDe(x)}`)
      this.mirarSiSeFreno(await this.cambiar((y) => fallaAlDar(y, q, motivoDe(x), this.ahora())), e)
    }
  }

  /** Lo que no lleva archivos: el motor a quien ya tiene la carpeta, y todo lo del chat del proyecto. */
  private async darSinPreparar(q: Quien, turnos: Recurso[], contesta: { vale: boolean }): Promise<void> {
    const base = turnos.includes('carpeta') ? await this.comoEsta(q.proyecto) : null
    let falta: string | null = null
    await this.cambiar((x) => {
      const n = empezarADar(x, q, this.ahora())
      if (!turnos.every((r) => turnosDe(n, q).some((t) => t.que === r))) {
        falta = porQueNoSeDio(x, q, turnos)
        return x
      }
      const dado = turnoDado(n, q, contesta.vale, this.ahora())
      return base ? anotarBase(dado, q, base) : dado
    })
    if (falta) this.noSeDio(q, falta)
  }

  private async comoEsta(proyecto: string): Promise<{ commit: string; sucios: string[] } | null> {
    const [commit, sucios] = await Promise.all([commitDe(proyecto), sinGuardar(proyecto)])
    return commit ? { commit, sucios: sucios ?? [] } : null
  }

  private async recordarChoque(e: Encargo, archivos: string[]): Promise<string> {
    // Los que ya no están van vacíos: si vuelven a aparecer, es otro cambio.
    const noEstan = Object.fromEntries(archivos.map((r) => [clave(r), '']))
    const estan = await mirarDestinos(e.proyecto, archivos).catch((): Huellas => ({}))
    this.chocaron.set(e.id, { ...noEstan, ...estan })
    return (
      `en el proyecto cambió por otro lado, o se borró, algo que ibas a entregar o a borrar: ${lista(archivos)}. Compáralo con el tuyo ` +
      `(el del proyecto está en \`${e.proyecto}\`), une en tu copia lo que haga falta y vuelve a pedir la carpeta con esos ` +
      'archivos en `vistos`'
    )
  }

  private async lanzar(q: Quien, turno: 'motor' | 'pruebas', orden: string, corta: boolean): Promise<void> {
    this.lanzando++
    try {
      await this.lanzarYa(q, turno, orden, corta)
    } finally {
      this.lanzando--
    }
  }

  private async lanzarYa(q: Quien, turno: 'motor' | 'pruebas', orden: string, corta: boolean): Promise<void> {
    const d = await this.leer()
    const e = d.encargos.find((x) => x.id === q.encargo)
    const enElProyecto = !e || turnosDe(d, q).some((t) => t.que === 'carpeta')
    const foto = enFoto(q.encargo) ? await this.laFoto(q, orden, corta) : null
    if (enFoto(q.encargo) && !foto) return
    // El usuario pudo pedir la PC después de que se eligió esta orden: sigue en la fila (T-472).
    const ahora = await this.leer()
    const pedido = pedidoDe(ahora, q)
    if (pedido && trabaPorElUsuario(ahora, q, pedido, this.d.armados?.() ?? [], this.ahora())) return
    const carpeta = foto?.carpeta ?? (enElProyecto ? q.proyecto : (e?.copia ?? q.proyecto))
    try {
      const p = await this.programas.lanzarPrograma(this.d.datos, { orden, carpeta, ...q, turno })
      this.propios.add(p.pid)
      const suyo = foto ? { ...p, foto: foto.commit } : p
      await this.cambiar((x) => this.conLanzado(x, suyo, corta))
      this.registrar(
        `${q.encargo} corre «${orden}»${foto ? ` sobre ${foto.commit.slice(0, 8)}` : ''}${corta ? ', por el lugar de las cortas' : ''}`,
      )
    } catch (x) {
      await this.noSeLanzo(q, orden, x)
    }
  }

  private async noSeLanzo(q: Quien, orden: string, error: unknown): Promise<void> {
    const motivo = `${NO_SE_LANZO} «${orden}»: ${motivoDe(error)}`
    this.registrar(`${q.encargo}: ${motivo}`)
    this.negados.set(deQuienEs(q), motivo)
    const contesta = this.esperanPrograma.has(deQuienEs(q))
    await this.cambiar((y) => {
      const n = retirarPedido(y, q)
      const suyo = n.encargos.find((z) => z.id === q.encargo)
      if (suyo && !contesta) suyo.avisos.push({ por: 'programa', detalle: `${orden} (${motivo})` })
      return q.encargo === CORRIDA && !contesta
        ? contarAlChat(n, {
            proyecto: q.proyecto,
            corto: 'la corrida que pidió no se pudo lanzar',
            texto: `La corrida que pediste ${motivo}. Salió de la fila`,
            corrida: true,
          })
        : n
    })
    if (q.encargo === COMPLETA) await this.salioCompleta(q.proyecto, { texto: motivo })
  }

  /** Anotado que corre; las pruebas completas, también en su cuenta. */
  private conLanzado(d: DatosEncargos, p: Programa, corta = false): DatosEncargos {
    const n = programaLanzado(d, p, this.ahora(), corta)
    return p.encargo === COMPLETA ? completaCorre(n, p.proyecto, p) : n
  }

  // ── Las pruebas completas (E-195) ──────────────────────────────────────────────────────────────────────────────

  /** Lo que pide la ficha del proyecto; null si no pide nada. */
  private async reglaDe(proyecto: string): Promise<ReglaCompleta | null> {
    return reglaDeFicha(await readFile(join(proyecto, NOMBRE_ARCHIVO_METADATOS), 'utf8').catch(() => ''))
  }

  private async mirarCompletas(): Promise<void> {
    for (const proyecto of await this.d.proyectos())
      await this.mirarCompleta(proyecto).catch((e: unknown) =>
        this.registrar(`${basename(proyecto)}: no se pudieron mirar las pruebas completas: ${motivoDe(e)}`),
      )
  }

  /** Cuenta lo juntado, lee cómo salió lo que corría y deja en la fila lo que sigue. */
  private async mirarCompleta(proyecto: string): Promise<void> {
    const regla = await this.reglaDe(proyecto)
    if (!regla) return
    let d = await this.leer()
    if (!completaDe(d, proyecto)) {
      const commit = await commitDe(proyecto)
      if (commit) await this.cambiar((x) => empezarACuenta(x, proyecto, commit, this.ahora()))
      return
    }
    if (sinContar(d, proyecto).length) d = await this.cambiar((x) => contarJuntados(x, proyecto))
    const corre = completaDe(d, proyecto)?.probando?.corre
    if (corre) {
      const suyo = () => this.ultimo?.programas.find((p) => cualEs(p) === cualEs(corre))
      // Dejó algo abierto y nadie lo va a usar.
      if (suyo()?.ordenTermino !== undefined && suyo()?.termino === undefined)
        await this.cerrarProgramas(laCompleta(proyecto))
      const p = suyo()
      if (p && p.termino === undefined) return
      const codigo = p?.codigo === undefined || p.colgado ? {} : { codigo: p.codigo }
      const texto = p ? await this.programas.salidaDe(p, SALIDA_COMPLETA) : ''
      await this.salioCompleta(proyecto, { ...codigo, texto, ...(p ? { salida: p.salida } : {}) })
    }
    await this.empezarCompletaSiToca(proyecto, regla)
    const c = completaDe(await this.leer(), proyecto)
    const sigue = c && corridaQueSigue(c, regla)
    const q = laCompleta(proyecto)
    if (!sigue || pedidoDe(await this.leer(), q)) return
    const falta = await this.intentar((x) =>
      pedir(x, q, ['pruebas'], this.ahora(), sigue.orden, undefined, false, sigue.commit),
    )
    this.registrar(
      `${basename(proyecto)}: ${falta ? `no entró en la fila «${sigue.orden}»: ${falta.join('. ')}` : `a la fila, «${sigue.orden}» en ${sigue.commit.slice(0, 8)}`}`,
    )
  }

  private async empezarCompletaSiToca(proyecto: string, regla: ReglaCompleta): Promise<void> {
    const d = await this.leer()
    const c = completaDe(d, proyecto)
    const porque = c && tocaCompleta(c, regla)
    // Con alguien entrando, lo suyo ya puede estar en git y todavía no en la cuenta.
    if (!porque || this.dandose.has(clave(proyecto))) return
    const commit = await commitDe(proyecto)
    if (!commit) return
    const tiene = d.turnos.find((t) => t.que === 'carpeta' && mismoProyecto(t.proyecto, proyecto))
    await this.cambiar((x) => {
      // Lo que ya guardó quien tiene la carpeta entra en esta tanda, a su nombre.
      const antes = tiene && !esDelChat(tiene.encargo) ? tiene.base?.commit : undefined
      const conLoSuyo =
        tiene && antes ? anotarPaso(x, proyecto, { encargo: tiene.encargo, antes, commit }, tiene.desde) : x
      return empezarCompleta(conLoSuyo, proyecto, commit, porque, this.ahora())
    })
    this.registrar(`${basename(proyecto)}: tocan las pruebas completas, ${porque}`)
  }

  /** Anota cómo salió lo que corría y, si terminó en rojo, deja los encargos que lo arreglan y se lo cuenta al chat. */
  private async salioCompleta(
    proyecto: string,
    salio: { codigo?: number; texto: string; salida?: string },
  ): Promise<void> {
    const regla = await this.reglaDe(proyecto)
    const sinEncargar = !regla || (await this.d.sacandose?.(proyecto)) === true
    let como = ''
    // Todo en un cambio: cortado en el medio, el arreglo no quedaría encargado o quedaría dos veces.
    await this.cambiar((d) => {
      const r = completaSalio(d, proyecto, salio, this.ahora())
      if (!r.termino) return r.datos
      const { ultima, probo } = r.termino
      como = ultima.como
      let n = r.datos
      for (const f of ultima.fallas) {
        const e = n.encargos.find((x) => x.id === f.encargo)
        if (!e || sinEncargar) continue
        const x = dejar(n, encargoDeArreglo(e, f, probo, regla), this.ahora())
        const nuevo = x.ok ? x.datos.encargos.at(-1) : undefined
        if (x.ok && nuevo) n = anotarArreglo(x.datos, proyecto, f.pruebas, nuevo.id)
      }
      const aviso = avisoDeCompleta(n, proyecto, ultima)
      return aviso ? contarAlChat(n, { proyecto, ...aviso, completa: true }) : n
    })
    if (como) this.registrar(`${basename(proyecto)}: las pruebas completas terminaron: ${como}`)
  }

  // ── La foto donde corre lo que pide el chat del proyecto (T-463) ───────────────────────────────────────────────

  /** La de las pruebas completas va aparte: pueden correr a la vez que una corta del chat. */
  private carpetaDeFoto({ proyecto, encargo }: Quien): string {
    const suya = basename(carpetaDeArmado(this.d.datos, proyecto))
    return join(this.d.datos, 'fotos', encargo === COMPLETA ? `${suya}-completa` : suya)
  }

  /** La foto al día, para usarla ya; si no está, empieza a sacarla sin frenar la fila y devuelve null. */
  private async laFoto(
    q: Quien,
    orden: string,
    corta: boolean,
  ): Promise<{ commit: string; carpeta: string } | null> {
    const k = deQuienEs(q)
    const f = this.fotos.get(k)
    if (f && !f.lista) return null
    const pedido = (await this.leer()).pedidosChat.find(
      (p) =>
        p.orden === orden && mismoProyecto(p.proyecto, q.proyecto) && !!p.commit === (q.encargo === COMPLETA),
    )
    if (!pedido) return null
    const { desde, commit } = pedido
    // Una sacada después de pedirla vale aunque alguien haya juntado en el medio: si no, no empezaría nunca.
    const vale = commit
      ? f?.lista?.commit === commit
      : !!f && (f.empezo >= desde || f.lista?.commit === (await commitDe(q.proyecto)))
    if (f?.lista && vale) {
      this.fotos.delete(k)
      return f.lista
    }
    const nueva: Foto = {
      quien: q,
      proyecto: q.proyecto,
      empezo: this.ahora(),
      corta,
      hecho: Promise.resolve(),
    }
    this.fotos.set(k, nueva)
    nueva.hecho = this.sacarFoto(nueva, commit)
      .catch(async (e: unknown) => {
        this.fotos.delete(k)
        await this.noSeLanzo(q, orden, e)
      })
      .catch((e: unknown) => this.registrar(`no se pudo anotar que falló la foto: ${motivoDe(e)}`))
      .finally(() => void this.mirar())
    return null
  }

  private async sacarFoto(f: Foto, pedido?: string): Promise<void> {
    const carpeta = this.carpetaDeFoto(f.quien)
    const commit = pedido ?? (await commitDe(f.proyecto))
    if (!commit) throw new Error('el proyecto no tiene nada guardado en git')
    const sacar = () => prepararCopia(f.proyecto, carpeta, commit, f.proyecto)
    // Una que quedó a medias, o de un proyecto que se movió, se hace de nuevo.
    await sacar().catch(async () => {
      await borrarTodo(carpeta)
      await sacar()
    })
    f.lista = { commit, carpeta }
  }

  // ── Las herramientas ───────────────────────────────────────────────────────────────────────────────────────────

  /** Lo que hace una herramienta de la IA de esa carpeta. */
  async paraIa(carpeta: string, h: HerramientaEncargos, args: Record<string, unknown>): Promise<Respuesta> {
    await this.iniciar()
    if (this.cerrado) return no('Iridium se está cerrando: termina tu respuesta.')
    const rol = await this.rol(carpeta)
    if (!rol) return no('Este proyecto no trabaja por encargos.')
    let q: Quien
    if (rol === 'chat') q = { proyecto: carpeta, encargo: CHAT }
    else {
      const e = this.deLaCopia(await this.leer(), carpeta)
      if (e?.estado !== 'trabajando')
        return no('No tienes un encargo abierto: termina tu respuesta, no hace falta nada más.')
      q = quienEs(e)
    }
    // La que tuvo por una orden que ya terminó se suelta antes: si no, lo que pida ahora contaría con ella.
    await this.soltarSola(q)
    if (h === 'frentes_ver') return rol === 'chat' ? this.ver(carpeta, args) : no('Es del chat del proyecto.')
    if (h === 'cola') return rol === 'chat' ? this.cola(carpeta, args) : no('Es del chat del proyecto.')
    if (h === 'encargo') return rol === 'chat' ? this.encargo(carpeta, args) : no('Es del chat del proyecto.')
    if (h === 'encargo_cerrar')
      return rol === 'frente' ? this.cerrarEncargo(q, args) : no('La usa el frente que hace el encargo.')
    if (h === 'correr') return this.correr(q, args)
    if (args.accion === 'pedir') return this.pedirCarpeta(q, args)
    if (args.accion === 'soltar') return this.soltarCarpeta(q, args)
    if (args.accion === 'cancelar') return this.cancelarElPedido(q)
    if (args.accion === 'tomar') {
      if (rol !== 'chat') return no('Solo la toma el chat del proyecto.')
      const falta = await this.intentar((d) => tomarRetenida(d, carpeta, this.ahora()))
      return falta
        ? no(falta.join('. '))
        : si('La carpeta es tuya: ordena lo que quedó, guárdalo en git y suéltala con `turno`.')
    }
    return no('Falta la acción: pedir, soltar, cancelar o tomar.')
  }

  private async frentesDe(proyecto: string): Promise<string[]> {
    const hay = await readdir(join(proyecto, 'docs', 'modulos'), { withFileTypes: true }).catch(() => [])
    return hay.filter((x) => x.isDirectory()).map((x) => x.name)
  }

  /**
   * Lo que se podría repartir solo en un proyecto y por qué no lo demás (PA-I21); null si no trabaja por encargos o no se
   * pudo leer. Solo mira: no deja encargos ni pone la cola en marcha.
   */
  async paraRepartir(proyecto: string): Promise<ListaPorRepartir | null> {
    if ((await this.rol(proyecto)) !== 'chat') return null
    const lista = await this.d.paraRepartir?.(proyecto)
    if (!lista) return null
    const d = await this.leer()
    const s = await this.situacionVista(d)
    const abiertos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && !terminado(e))
    const tocan = [...new Set(lista.cosas.flatMap((c) => c.toca ?? []))]
    const deAUno = new Set(s.deAUno)
    for (const e of abiertos)
      for (const r of enComun(loQueCambia(e), tocan))
        if (await vaDeAUno(proyecto, r)) deAUno.add(claveDeRuta(proyecto, r))
    return conLosEncargos(lista, d, proyecto, { ...s, deAUno })
  }

  private async ver(proyecto: string, args: Record<string, unknown>): Promise<Respuesta> {
    if (args.repartir === true) {
      const lista = await this.paraRepartir(proyecto)
      return lista ? si(textoParaRepartir(lista)) : no('No se pudieron leer los documentos del proyecto.')
    }
    await this.mirar()
    if (args.registro === true) return si(registroEnTexto(await this.leer(), proyecto))
    return si(await this.comoEstan(proyecto))
  }

  /** Los encargos de un proyecto y sus turnos, para una conversación nueva de su chat (PA-I20); null si no trabaja así. */
  async enMarcha(carpeta: string): Promise<string | null> {
    return (await this.rol(carpeta)) === 'chat' ? this.comoEstan(carpeta) : null
  }

  private async comoEstan(proyecto: string): Promise<string> {
    const d = await this.leer()
    const procesos = d.encargos.some((e) => e.pide) ? await this.programas.procesos().catch(() => null) : null
    return textoDeFrentes(
      d,
      proyecto,
      await this.situacion(d, procesos),
      await this.frentesDe(proyecto),
      this.ahora(),
      await this.reglaDe(proyecto),
    )
  }

  private async encargo(proyecto: string, args: Record<string, unknown>): Promise<Respuesta> {
    const accion = args.accion ?? 'dejar'
    if (accion === 'ordenar') return this.ordenar(proyecto, args)
    const id = typeof args.id === 'string' ? args.id.trim().toUpperCase() : ''
    if (accion === 'dejar') {
      if (await this.d.sacandose?.(proyecto))
        return no(
          'No se dejó: el usuario sacó Trabaja por encargos en este proyecto, y se apaga cuando terminen los que hay. Díselo; si lo quiere, que lo vuelva a marcar en el menú de la tarjeta.',
        )
      const b = leerBorrador(args, proyecto)
      const frentes = await this.frentesDe(proyecto)
      const frente = frentes.find((f) => clave(f) === clave(b.frente))
      if (!frente)
        return no(
          `No hay un frente «${b.frente}» en docs/modulos/. ${frentes.length ? `Están: ${lista(frentes)}` : 'Todavía no hay ninguno'}. Si hace falta uno nuevo, ábrelo primero y guárdalo en git: la copia sale de lo guardado.`,
        )
      const como = comoEmpieza(args.como)
      if (!como) return no('No se dejó. `como` es ya, cola o mano.')
      const c = this.condicionesDe(args)
      if (!c.ok) return no(`No se dejó. ${c.falta}.`)
      const falta = await this.dejarEnLaCola({ ...b, frente, ...c.cambios }, como)
      if (falta) return no(`No se dejó. ${falta.join('. ')}.`)
      const nuevo = this.ultimo?.encargos.at(-1)
      if (!nuevo) return no('No se dejó.')
      this.registrar(`${nuevo.id} en la cola (${frente})${como === 'cola' ? '' : `: ${como}`}`)
      await this.mirar()
      const d = await this.leer()
      const motivo = queEspera(d, nuevo.id, await this.situacion(d, null))
      return si(
        `Quedó ${nuevo.id} «${nuevo.titulo}», del frente ${frente}. ${motivo ? `${motivo}.` : 'Arranca ahora.'} Cuéntaselo al usuario; no hace falta que esperes.${await this.pesadoAlDejar(nuevo.id)}`,
      )
    }
    const e = (await this.leer()).encargos.find((x) => x.id === id && mismoProyecto(x.proyecto, proyecto))
    if (!e) return no(`No hay un encargo ${id || '(falta cuál)'} en este proyecto.`)
    if (accion === 'empezar') return this.empezarUno(e, args)
    if (accion === 'cambiar') {
      const c = this.condicionesDe(args)
      if (!c.ok) return no(`No se cambió. ${c.falta}.`)
      const cambios = { ...leerCambios(args), ...c.cambios }
      // Un destino nuevo en uno que ya arrancó: se mira cómo está hoy, o al entregarlo chocaría.
      const nuevos = (cambios.entrega ?? []).filter((x) => !e.entrega.some((y) => clave(y.a) === clave(x.a)))
      const falta = await this.intentar((d) => cambiar(d, id, cambios, this.ahora()))
      if (falta) return no(`No se cambió. ${falta.join('. ')}.`)
      if (enMarcha(e) && nuevos.length) {
        const h = await mirarDestinos(
          proyecto,
          nuevos.map((x) => x.a),
          this.ultimo?.encargos.find((x) => x.id === id)?.arma,
        )
        await this.cambiar((d) => anotarHuellas(d, id, h))
      }
      void this.mirar()
      const arma = this.ultimo?.encargos.find((x) => x.id === id)?.arma
      return si(
        `${id} cambiado.${e.estado === 'trabajando' ? ' Su IA ya está trabajando con lo de antes: lo nuevo no le llega solo. Si le hace falta, díselo con la acción escribir.' : ''}` +
          (cambios.arma
            ? arma
              ? ` Se arma en el proyecto: ${lista(arma)}. Desde el próximo turno Iridium no lo copia antes, sin que haya que decírselo a su IA.`
              : ' Ya no arma nada en el proyecto.'
            : '') +
          (await this.pesadoAlDejar(id)),
      )
    }
    if (accion === 'escribir') return this.escribirAlFrente(e, args)
    if (accion === 'seguir') {
      const falta = await this.enLaFila(e.id, (d) => queSigaCorriendo(d, e.id, this.ahora()))
      if (falta) return no(`${falta.join('. ')}.`)
      this.registrar(`${e.id}: el Director deja que siga corriendo`)
      void this.mirar()
      return si(
        e.pide?.orden
          ? `${e.id} sigue: «${e.pide.orden}» corre cuando le toque, en el lugar que tenía.`
          : `${e.id} sigue: lo próximo que corra no te espera.`,
      )
    }
    if (accion === 'cerrar') return this.cerrarPorElDirector(e, args)
    if (accion === 'cancelar') {
      if (e.copia && typeof args.conservar !== 'boolean')
        return no(
          `${id} ya empezó. Pregúntale al usuario si lo hecho se junta con el proyecto (\`conservar: true\`) o se aparta en otra rama (\`conservar: false\`).`,
        )
      const falta = await this.cancelarQuieto(proyecto, id, args.conservar === true)
      if (falta) return no(falta)
      if (e.copia && this.d.ocupada(e.copia)) await this.d.detener(e.copia).catch(() => {})
      await this.cerrarProgramas(quienEs(e))
      this.registrar(`${id} cancelado`)
      void this.mirar()
      const tuya = turnosDe(await this.leer(), { proyecto, encargo: CHAT }).some((t) => t.que === 'carpeta')
      return si(
        `${id} cancelado.${e.copia ? (args.conservar === true ? ' Lo hecho se junta en un momento.' : ` Lo hecho queda en la rama \`apartado/\` de git.`) : ''}${tuya ? ' Tenía la carpeta del proyecto: ahora es tuya. Mira qué quedó a medias, ordénalo y suéltala con `turno`.' : ''}`,
      )
    }
    return no('La acción es dejar, cambiar, empezar, escribir, seguir, cerrar, ordenar o cancelar.')
  }

  // ── La cola que dirige el Director (T-441) ─────────────────────────────────────────────────────────────────────

  private condicionesDe(
    args: Record<string, unknown>,
  ): { ok: true; cambios: Pick<Borrador, 'condiciones'> } | { ok: false; falta: string } {
    if (args.condiciones === undefined) return { ok: true, cambios: {} }
    const r = leerCondiciones(args.condiciones, this.ahora())
    return r.ok ? { ok: true, cambios: { condiciones: r.condiciones } } : r
  }

  /** Lo deja y dice cómo empieza en un solo cambio: en el medio podría arrancar uno que era para empezar a mano. */
  private dejarEnLaCola(b: Borrador, como: Arranque | 'cola'): Promise<string[] | null> {
    return this.intentar((d) => {
      const r = dejar(d, b, this.ahora())
      const nuevo = r.ok && como !== 'cola' ? r.datos.encargos.at(-1) : undefined
      return r.ok && nuevo ? ponerArranque(r.datos, nuevo.id, como, this.ahora()) : r
    })
  }

  private async ponerComo(e: Encargo, como: Arranque | 'cola'): Promise<string[] | null> {
    const falta = await this.enLaFila(e.id, (d) => ponerArranque(d, e.id, como, this.ahora()))
    if (!falta && como === 'ya') this.trabados.delete(e.id)
    return falta
  }

  private async empezarUno(e: Encargo, args: Record<string, unknown>): Promise<Respuesta> {
    const como = args.como === undefined ? null : comoEmpieza(args.como)
    if (!como) return no('Falta `como`: ya, cola o mano.')
    const falta = await this.ponerComo(e, como)
    if (falta) return no(`No se cambió. ${falta.join('. ')}.`)
    this.registrar(`${e.id}: el Director lo ${COMO_QUEDA[como]}`)
    await this.mirar()
    if (como === 'mano') return si(`${e.id} no arranca hasta que lo empieces.`)
    const d = await this.leer()
    const motivo = queEspera(d, e.id, await this.situacion(d, null))
    if (!motivo) return si(`${e.id} arranca ahora.`)
    return si(como === 'ya' ? `${e.id} ${niALaFuerza(motivo)}.` : `${e.id} está en la cola. ${motivo}.`)
  }

  private async cola(proyecto: string, args: Record<string, unknown>): Promise<Respuesta> {
    const ids = textosDe(args.encargos).map((x) => x.trim().toUpperCase())
    switch (args.accion) {
      case 'detener':
        return this.detenerLaCola(proyecto, ids, typeof args.por === 'string' ? args.por : '')
      case 'seguir':
        return this.soltarLaCola(proyecto, ids)
      case 'version':
        return this.ponerVersion(proyecto)
      case 'tope': {
        const tope = typeof args.tope === 'number' ? args.tope : Number.NaN
        const falta = await this.intentar((d) => ponerTope(d, tope))
        if (falta) return no(`No se cambió. ${falta.join('. ')}.`)
        this.registrar(`el tope de la fila pasa a ${tope}`)
        void this.mirar()
        return si(
          `El tope es ${tope}: con ${tope === 1 ? 'un encargo' : `${tope} encargos`} a medias en la fila no se abre otro, salvo a la fuerza. Vale para todos los proyectos.`,
        )
      }
      case 'llenar':
        return this.llenarLaCola(proyecto, textosDe(args.pasos))
      default:
        return no('La acción es detener, seguir, version, tope o llenar.')
    }
  }

  private async detenerLaCola(proyecto: string, ids: string[], por: string): Promise<Respuesta> {
    // En la fila de lo que se reparte: lo que justo se estaba dando queda dado antes de contestar qué corre.
    const falta = await this.trasLaVuelta((d) => detenerCola(d, proyecto, ids, por, this.ahora()))
    if (falta) return no(`No se detuvo. ${falta.join('. ')}.`)
    this.registrar(
      `${basename(proyecto)}: el Director detuvo ${ids.length ? ids.join(', ') : 'la cola'}: ${por}`,
    )
    const corre = this.loQueCorreEn(proyecto)
    const suyo = (x: string) => !ids.length || ids.some((id) => x.endsWith(` ${id}`))
    const termina = corre.filter(suyo)
    if (!ids.length && !termina.length && !this.dandose.has(clave(proyecto)))
      await this.cambiar((d) => colaQuieta(d, proyecto))
    return si(
      `${ids.length ? `${ids.join(', ')}: detenido` : 'La cola está detenida'}. ` +
        (termina.length ? `Termina lo que corre: ${termina.join('; ')}. ` : 'No corre nada. ') +
        'Nadie pierde su lugar. Lo sueltas con la acción seguir.' +
        (!ids.length && termina.length ? ' Iridium te escribe cuando ya no corra nada.' : ''),
    )
  }

  /** Suelta la cola, también si la detiene una versión por entrar, o solo esos encargos. */
  private async soltarLoDetenido(
    proyecto: string,
    ids: readonly string[],
  ): Promise<{ falta: string[] | null; deVersion: boolean }> {
    const entrada = ids.length ? null : (this.d.version?.frena() ?? null)
    const deVersion = entrada !== null && this.d.version?.soltar() === true
    if (deVersion) await this.cambiar((d) => anotarVersionPedida(d, null))
    const falta = await this.intentar((d) => soltarCola(d, proyecto, ids))
    if (!falta || deVersion) return { falta: null, deVersion }
    const yendo = 'Iridium ya se está reiniciando con la versión nueva: la cola sigue sola después'
    return { falta: entrada ? [...falta, yendo] : falta, deVersion }
  }

  private async soltarLaCola(proyecto: string, ids: string[]): Promise<Respuesta> {
    const { falta, deVersion } = await this.soltarLoDetenido(proyecto, ids)
    if (falta) return no(`No se soltó. ${falta.join('. ')}.`)
    this.registrar(`${basename(proyecto)}: el Director soltó ${ids.length ? ids.join(', ') : 'la cola'}`)
    void this.mirar()
    const d = await this.leer()
    const quedan = d.encargos.filter(
      (e) => e.detenido && mismoProyecto(e.proyecto, proyecto) && !terminado(e),
    )
    return si(
      `${ids.length ? `${ids.join(', ')}: sigue` : 'La cola sigue'}, en el mismo orden.` +
        (deVersion ? ' La versión nueva queda para más tarde: se vuelve a probar sola.' : '') +
        (estaFrenada(d, proyecto)
          ? ' Pero el usuario la frenó con Frenar todo: la reanuda él en Frentes.'
          : '') +
        (ids.length && colaDetenida(d, proyecto) ? ' Pero la cola entera sigue detenida.' : '') +
        (quedan.length ? ` Siguen detenidos ${quedan.map((e) => e.id).join(', ')}.` : ''),
    )
  }

  /** Detener, poner la versión lista y seguir: lo hace Actualizar solo (`entrada-version.ts`), que detiene toda la PC. */
  private async ponerVersion(proyecto: string): Promise<Respuesta> {
    const { version } = this.d
    if (!version) return no('No se detuvo nada: esta copia de Iridium no se actualiza sola.')
    // Anotado antes de pedirla: sin nada que esperar, se reinicia enseguida.
    await this.cambiar((d) =>
      anotarVersionPedida(d, { proyecto, desde: this.ahora(), commit: version.commit() }),
    )
    const motivo = version.pedir()
    if (motivo) {
      await this.cambiar((d) => anotarVersionPedida(d, null))
      return no(`No se detuvo nada: ${motivo}.`)
    }
    // Con la versión se suelta todo: que no quede además detenida por lo de antes.
    await this.intentar((d) => soltarCola(d, proyecto, []))
    this.registrar(`${basename(proyecto)}: el Director pidió poner la versión nueva`)
    const faltan = version.frena()?.faltan ?? []
    return si(
      'La cola está detenida en todos los proyectos. Iridium se reinicia con la versión nueva apenas no se corte nada, ' +
        `y la cola sigue sola.${faltan.length ? ` Ahora espera ${faltan.join('; ')}.` : ''} Los programas que corren siguen ` +
        'solos. Si no puede entrar, la cola se suelta. Cuéntaselo al usuario y termina tu respuesta: mientras respondes no se ' +
        'reinicia. Después te escribe cómo salió.',
    )
  }

  /** La versión que pidió el Director no entró (T-441): todo sigue, y se le dice al usuario y al chat. */
  async versionNoEntro(motivo: string): Promise<void> {
    const pedida = (await this.leer()).versionPedida
    if (!pedida) return
    const porque = motivo.trim().replace(/\.$/, '')
    await this.cambiar((d) =>
      contarAlChat(anotarVersionPedida(d, null), {
        proyecto: pedida.proyecto,
        corto: 'la versión nueva de Iridium no entró y la cola sigue',
        texto: `La versión nueva de Iridium que pediste no entró: ${porque}. La cola ya sigue, en el mismo orden`,
      }),
    )
    const aviso = {
      proyecto: pedida.proyecto,
      freno: 'version',
      titulo: 'La versión nueva de Iridium no entró',
      texto: `${porque.charAt(0).toUpperCase()}${porque.slice(1)}. Los encargos siguen trabajando donde estaban.`,
      cuando: this.ahora(),
    }
    this.avisoDeCola = aviso
    this.registrar(`la versión pedida no entró: ${porque}`)
    this.d.avisar?.(aviso.titulo, aviso.texto)
    void this.mirar()
  }

  /** Lo que se pidió antes de cerrarse, para saber al abrir cómo salió. */
  async versionPedida(): Promise<DatosEncargos['versionPedida']> {
    await this.iniciar()
    return (await this.leer()).versionPedida
  }

  async versionEntro(): Promise<void> {
    const pedida = (await this.leer()).versionPedida
    if (!pedida) return
    await this.cambiar((d) =>
      contarAlChat(anotarVersionPedida(d, null), {
        proyecto: pedida.proyecto,
        corto: 'Iridium ya tiene la versión nueva y la cola sigue',
        texto: 'Iridium se reinició con la versión nueva que pediste. La cola ya sigue, en el mismo orden',
      }),
    )
    this.registrar('entró la versión pedida')
    void this.mirar()
  }

  /** Lo que se puede repartir entra a la cola por acá (PA-I21): los pasos que nombra, en orden. */
  private async llenarLaCola(proyecto: string, pasos: string[]): Promise<Respuesta> {
    if (!pasos.length) return no('Falta `pasos`: los nombres, como están en la lista.')
    if (await this.d.sacandose?.(proyecto))
      return no('El usuario sacó Trabaja por encargos en este proyecto.')
    const dichos: string[] = []
    let dejados = 0
    for (const paso of pasos) {
      // Cada uno cuenta para el que sigue: dos pasos del mismo frente no van a la vez.
      const lista = await this.paraRepartir(proyecto)
      if (!lista) return no('No se pudieron leer los documentos del proyecto.')
      const cosa = lista.cosas.find((c) => c.que.trim() === paso.trim())
      const freno = cosa && cosa.motivo !== null && cosa.motivo === lista.freno?.motivo
      if (!cosa || (cosa.motivo !== null && !freno)) {
        const motivo = cosa?.motivo
          ? porQueNo({ motivo: cosa.motivo, ...(cosa.detalle ? { detalle: cosa.detalle } : {}) })
          : 'no está en la lista'
        dichos.push(`«${paso}» no: ${motivo}.`)
        continue
      }
      const e = encargoDeLaLista(cosa, proyecto)
      const falta = e.ok ? await this.dejarEnLaCola(e.borrador, 'cola') : [e.falta]
      if (falta) {
        dichos.push(`«${paso}» no: ${falta.join('. ')}.`)
        continue
      }
      dejados++
      const nuevo = this.ultimo?.encargos.at(-1)
      this.registrar(`${nuevo?.id} en la cola, de la lista (${cosa.carpeta})`)
      dichos.push(`${nuevo?.id} «${cosa.que}», del frente ${cosa.carpeta}.`)
    }
    if (dejados) void this.mirar()
    return {
      ok: dejados > 0,
      texto: `${dejados ? 'Entraron a la cola' : 'No entró nada'}:\n${dichos.join('\n')}`,
    }
  }

  /** Un cambio que espera a que termine la vuelta en marcha, para no cruzarse con lo que reparte. */
  private async trasLaVuelta(cambio: (d: DatosEncargos) => Resultado): Promise<string[] | null> {
    const r = this.fila.then(() => this.intentar(cambio))
    this.fila = r.then(
      () => {},
      () => {},
    )
    return r
  }

  // ── El Director conduce los que están en marcha (T-463) ────────────────────────────────────────────────────────

  /** En la fila de lo que se reparte: así no se cruza con una orden que justo se lanza o una carpeta que se da. */
  private async enLaFila(id: string, cambio: (d: DatosEncargos) => Resultado): Promise<string[] | null> {
    this.cancelando.add(id)
    try {
      return await this.trasLaVuelta(cambio)
    } finally {
      this.cancelando.delete(id)
    }
  }

  private async ordenar(proyecto: string, args: Record<string, unknown>): Promise<Respuesta> {
    if (!Array.isArray(args.fila)) return no('Falta `fila`: los encargos que van primero, en orden.')
    const ids = args.fila.map((x) => String(x).trim().toUpperCase())
    const falta = await this.intentar((d) => ordenarFila(d, proyecto, ids))
    if (falta) return no(`No se ordenó. ${falta.join('. ')}.`)
    this.registrar(
      `${basename(proyecto)}: el Director ordenó la fila${ids.length ? `: ${ids.join(', ')}` : ''}`,
    )
    void this.mirar()
    return si(
      ids.length
        ? `Van primero ${ids.join(', ')}, en ese orden; los demás, por orden de llegada. Lo que ya corre no se corta, y los de otros proyectos no pierden su lugar.`
        : 'La fila vuelve al orden de llegada.',
    )
  }

  private async escribirAlFrente(e: Encargo, args: Record<string, unknown>): Promise<Respuesta> {
    const mensaje = typeof args.mensaje === 'string' ? args.mensaje : ''
    const retirar = args.retirar === true
    const falta = await this.enLaFila(e.id, (d) =>
      escribioElDirector(d, e.id, mensaje, retirar, this.ahora()),
    )
    if (falta) return no(`No se le escribió. ${falta.join('. ')}.`)
    this.trabados.delete(e.id)
    if (retirar) this.negados.delete(deQuienEs(quienEs(e)))
    this.registrar(`${e.id}: le escribe el Director${retirar ? ' y retira su pedido' : ''}`)
    const responde = this.trabaja(e)
    void this.mirar()
    return si(
      `${e.id} ${responde ? 'está respondiendo: lo lee apenas termine' : 'lo recibe en cuanto haya lugar'}.` +
        (retirar && e.pide ? ' Lo que esperaba salió de la fila.' : ''),
    )
  }

  /** Solo uno cuyo trabajo ya está en el proyecto: lo que falte juntar lo prueba y lo cierra su frente. */
  private async cerrarPorElDirector(e: Encargo, args: Record<string, unknown>): Promise<Respuesta> {
    const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
    const hecho = texto(args.hecho)
    const queFalta = texto(args.falta)
    if (!hecho || !queFalta)
      return no('No se cerró. Falta `hecho` (qué quedó) o `falta` (lo que no se comprobó; si nada, «nada»).')
    if (this.trabaja(e))
      return no(`No se cerró: la IA de ${e.id} está respondiendo. Escríbele o espera a que termine.`)
    if (e.entrega.length)
      return no(
        `No se cerró: ${e.id} entrega archivos que git no guarda, y los lleva su frente. Escríbele que cierre.`,
      )
    const c = e.copia ? this.d.paralelo.deQuien(e.copia) : null
    if (!c) return no(`No se cerró: ${e.id} no tiene una copia abierta. Si no empezó, cancélalo.`)
    const p = await this.d.paralelo.pendienteDeEncargo(c)
    if (p.aMedias || p.sucios.length)
      return no(
        `No se cerró: su copia tiene ${p.aMedias ? 'un juntado a medias' : `cambios sin guardar en git (${lista(p.sucios.slice(0, 8))})`}. Escríbele que lo ordene y cierre.`,
      )
    if (p.commits)
      return no(
        `No se cerró: su copia tiene ${p.commits} ${p.commits === 1 ? 'commit' : 'commits'} que el proyecto todavía no tiene. Escríbele que cierre, o júntalos antes.`,
      )
    const cierre = {
      hecho,
      sinInforme: 'lo cerró el Director, con el trabajo ya junto',
      fallan: [],
      sinComprobar: [],
      sinVolverAMirar: '',
      noAnduvo: '',
      falta: /^nada\.?$/i.test(queFalta) ? '' : queFalta,
      paraElChat: '',
    }
    const falta = await this.enLaFila(e.id, (d) => cerroElDirector(d, e.id, cierre, this.ahora()))
    if (falta) return no(`No se cerró. ${falta.join('. ')}.`)
    this.destrabar(e.id)
    this.registrar(`${e.id} lo cerró el Director`)
    void this.mirar()
    return si(
      `${e.id} cerrado: salió de la fila y siguen los que lo esperaban. Pon al día tú su documentación (el trabajo, la ruta y el estado del frente).`,
    )
  }

  /**
   * El frente retira lo que pidió y todavía no recibió (T-387). A mitad de dársela no se corta: espera a que termine y, si
   * la recibió, le dice que la suelte. Así nunca queda un turno tomado que nadie sabe que tiene.
   */
  private async cancelarElPedido(q: Quien): Promise<Respuesta> {
    if (q.encargo === CHAT) {
      const corrida = laCorrida(q.proyecto)
      const orden = pedidoDe(await this.leer(), corrida)?.orden
      if (!orden)
        return no('No tienes ningún pedido en espera: el chat del proyecto solo espera la corrida que pidió.')
      const falta = await this.trasLaVuelta((d) => cancelarPedido(d, corrida, this.ahora()))
      if (falta) return no('No se retiró: ya empezó. Para cortarla, `correr` con `cerrar: true`.')
      this.registrar(`${basename(q.proyecto)}: el chat retira la corrida que pidió`)
      void this.mirar()
      return si(`«${orden}» salió de la fila: no se corre.`)
    }
    this.cancelando.add(q.encargo)
    try {
      const dando = this.dandoleA(q)
      if (dando)
        await Promise.race([dando.hecho, espera(this.d.esperaHerramientaMs ?? ESPERA_HERRAMIENTA_MS)])
      if (dando && this.dandoleA(q) === dando)
        return no(
          'No se canceló: se te está preparando la carpeta, y cortarlo la dejaría a medias. Termina tu respuesta: ' +
            'Iridium te escribe cuando la tengas, y la sueltas con `turno`.',
        )
      const pedido = pedidoDe(await this.leer(), q)
      // En la fila: si justo se está lanzando su orden, se sabe antes de contestar.
      const r = this.fila.then(() => this.intentar((d) => cancelarPedido(d, q, this.ahora())))
      this.fila = r.then(
        () => {},
        () => {},
      )
      const falta = await r
      const tiene = turnosDe(await this.leer(), q).some((t) => t.que === 'carpeta')
      if (falta)
        return no(`${falta.join('. ')}.${tiene ? ' La carpeta ya la tienes: suéltala con `turno`.' : ''}`)
      this.destrabar(claveTrabado(q))
      this.negados.delete(deQuienEs(q))
      this.registrar(`${q.encargo} cancela su pedido`)
      return si(
        `Pedido cancelado${pedido?.orden ? `: «${pedido.orden}» no se corre` : ''}. ${
          tiene
            ? 'La carpeta la sigues teniendo: suéltala con `turno` si no la usas.'
            : 'No tienes la carpeta ni esperas turno. Sigue en tu copia.'
        }`,
      )
    } finally {
      this.cancelando.delete(q.encargo)
      void this.mirar()
    }
  }

  /** Lo cancela cuando no se le está dando la carpeta: a mitad de eso, se juntaría igual lo que se quiso descartar. */
  private async cancelarQuieto(proyecto: string, id: string, conservar: boolean): Promise<string | null> {
    this.cancelando.add(id)
    try {
      const dando = this.dandose.get(clave(proyecto))
      if (dando?.quien.encargo === id) {
        await Promise.race([dando.hecho, espera(this.d.esperaHerramientaMs ?? ESPERA_HERRAMIENTA_MS)])
        if (this.dandose.get(clave(proyecto)) === dando)
          return `No se canceló: a ${id} se le está preparando la carpeta, y cortarlo la dejaría a medias. Prueba de nuevo en un momento.`
      }
      const falta = await this.intentar((d) => cancelar(d, id, conservar, this.ahora()))
      return falta ? falta.join('. ') : null
    } finally {
      this.cancelando.delete(id)
    }
  }

  /**
   * Al chat del proyecto no lo despierta nadie: si recibiera el turno más tarde, quedaría tomado sin que lo use. Va en la
   * fila, así no se cruza con lo que se está dando; devuelve cómo quedó, por si lo recibió justo antes.
   */
  private async retirar(q: Quien): Promise<DatosEncargos> {
    const r = this.fila.then(() => this.cambiar((x) => retirarPedido(x, q)))
    this.fila = r.then(
      () => {},
      () => {},
    )
    return r
  }

  /**
   * Corrige lo que entrega con lo que el frente nombra al pedir la carpeta (T-387): suma, saca lo que se queda o se arma en
   * el proyecto, y anota lo que hay que borrar. Devuelve lo que está mal; null si nada.
   */
  private async corregirEntrega(
    q: Quien,
    e: Encargo,
    copia: string,
    args: Record<string, unknown>,
  ): Promise<string | null> {
    const rutas = (v: unknown) => textosDe(v).map(limpia).filter(Boolean)
    const es = (a: string, b: string) => clave(a) === clave(b)
    const [seQuedan, borra] = [rutas(args.seQuedan), rutas(args.borra)]
    const arma = rutas(args.arma).filter((r) => !e.arma?.some((x) => es(x, r)))
    // Una entrega sale solo si la nombra entera: `seQuedan` con la carpeta de arriba habla de lo demás que hay ahí.
    const sale = (x: { de: string; a: string }) =>
      seQuedan.some((r) => es(r, x.de)) || [...arma, ...(e.arma ?? [])].some((r) => es(r, x.a))
    const siguen = e.entrega.filter((x) => !sale(x))
    const nuevas = rutas(args.entrega).filter((r) => !siguen.some((x) => es(x.de, r)))
    const borrar = [...(e.borra ?? []).filter((r) => !seQuedan.some((x) => es(x, r))), ...borra]
    const cambia =
      siguen.length < e.entrega.length ||
      [nuevas, arma, borra].some((l) => l.length > 0) ||
      borrar.length < (e.borra?.length ?? 0)

    // Con la carpeta en la mano, lo que entrega ya se llevó.
    if (turnosDe(await this.leer(), q).some((t) => t.que === 'carpeta'))
      return cambia
        ? 'Ya tienes la carpeta, y lo que entregas se lleva al dártela: suéltala y vuelve a pedirla con ese cambio.'
        : null
    const adentro = seQuedan.find(
      (r) => existsSync(join(copia, r)) && siguen.some((x) => !es(r, x.de) && estaEn(r, x.de)),
    )
    if (adentro) {
      const x = siguen.find((y) => estaEn(adentro, y.de))
      return (
        `«${adentro}» está dentro de «${x?.de}», que se entrega entera. Bórralo de tu copia (en el proyecto no se borra ` +
        `nada por eso), o nombra «${x?.de}» en \`seQuedan\` y en \`entrega\` solo lo que va.`
      )
    }
    if (!cambia) return null
    // Uno mal nombrado quedaría en su encargo, y nunca recibiría la carpeta.
    const noEstan = nuevas.filter((r) => !existsSync(join(copia, r)))
    if (noEstan.length)
      return (
        `No está en tu copia: ${lista(noEstan)}. En \`entrega\` va la ruta entera desde la raíz de la copia; si se arma en ` +
        'el proyecto y no en tu copia, va en `arma`.'
      )
    const entrega = [...siguen, ...nuevas.map((r) => ({ de: r, a: r }))]
    const fuera = borra.filter((r) => !entrega.some((x) => estaEn(r, x.a) && !es(r, x.a)))
    if (fuera.length)
      return (
        `No está dentro de una carpeta que entregas: ${lista(fuera)}. En \`borra\` van solo archivos del proyecto de una ` +
        'carpeta que entregas; los que guarda git se borran en tu copia.'
      )
    const carpetas = await Promise.all(
      borra.map((r) =>
        stat(join(e.proyecto, r)).then(
          (s) => s.isDirectory(),
          () => false,
        ),
      ),
    )
    const enteras = borra.filter((_, i) => carpetas[i])
    if (enteras.length)
      return `Es una carpeta: ${lista(enteras)}. En \`borra\` se nombra cada archivo. No se anotó nada.`
    const hoja = typeof args.hoja === 'string' && args.hoja.trim() ? { hoja: args.hoja } : {}
    const falta = await this.intentar((x) =>
      cambiar(
        x,
        q.encargo,
        { entrega, arma: [...(e.arma ?? []), ...arma], borra: borrar, ...hoja },
        this.ahora(),
      ),
    )
    if (falta) return `No se cambió lo que entregas. ${falta.join('. ')}.`
    // Sin huella a propósito: si en el proyecto ya hay otro que el frente no vio, choca y lo mira.
    const dice = [
      nuevas.length ? `suma a lo que entrega: ${nuevas.join(', ')}` : '',
      siguen.length < e.entrega.length
        ? `ya no entrega: ${e.entrega
            .filter(sale)
            .map((x) => x.de)
            .join(', ')}`
        : '',
      arma.length ? `arma en el proyecto: ${arma.join(', ')}` : '',
      borra.length ? `va a borrar del proyecto: ${borra.join(', ')}` : '',
    ].filter(Boolean)
    if (dice.length) this.registrar(`${q.encargo} ${dice.join('; ')}`)
    return null
  }

  /**
   * Corrige lo que entrega y dice qué queda en su copia que git no guarda y
   * nadie nombró; null si no falta nada.
   */
  private async faltaNombrar(q: Quien, args: Record<string, unknown>): Promise<string | null> {
    const d = await this.leer()
    let e = d.encargos.find((x) => x.id === q.encargo)
    const c = e?.copia ? this.d.paralelo.deQuien(e.copia) : null
    if (!e || !c) return null
    const mal = await this.corregirEntrega(q, e, c.carpeta, args)
    if (mal) return mal
    if (turnosDe(d, q).some((t) => t.que === 'carpeta')) return null
    e = this.ultimo?.encargos.find((x) => x.id === q.encargo) ?? e
    const quedan = this.seQuedan.get(deQuienEs(q)) ?? new Set<string>()
    for (const r of textosDe(args.seQuedan)) quedan.add(clave(limpia(r)))
    this.seQuedan.set(deQuienEs(q), quedan)
    const sueltos = (await sinNombrar({ ...queLleva(e), copia: c.carpeta }, e.huellas)).filter(
      (r) => ![...quedan].some((s) => clave(r) === s || clave(r).startsWith(`${s}/`)),
    )
    return sueltos.length
      ? `En tu copia hay archivos que git no guarda y que el encargo no nombra: ${lista(sueltos)}. Los que van al ` +
          'proyecto los lleva Iridium: pide la carpeta con ellos (o su carpeta) en `entrega`, no los copies tú. ' +
          'Los que no van, nómbralos en `seQuedan`.'
      : null
  }

  /** Lo que hay que resolver antes de pedir la carpeta; null si nada. */
  private async antesDePedirla(q: Quien, args: Record<string, unknown>): Promise<string | null> {
    // Si se le está dando por un pedido de antes, se espera: corregirlo a la mitad llevaría lo de antes.
    const dando = this.dandoleA(q)
    if (dando) {
      await Promise.race([dando.hecho, espera(this.d.esperaHerramientaMs ?? ESPERA_HERRAMIENTA_MS)])
      if (this.dandoleA(q) === dando)
        return 'La carpeta se está preparando: termina tu respuesta, e Iridium te escribe cuando la tengas.'
    }
    const sinDecir = await this.faltaNombrar(q, args)
    if (sinDecir) return sinDecir
    const vistos = (Array.isArray(args.vistos) ? args.vistos : []).filter((x) => typeof x === 'string')
    return vistos.length ? this.darPorVistos(q, vistos) : null
  }

  /** La carpeta que se le está dando a ese, si hay una. */
  private dandoleA(q: Quien): Dandose | null {
    const dando = this.dandose.get(clave(q.proyecto))
    return dando && mismoQuien(dando.quien, q) ? dando : null
  }

  /** Si todavía se le está dando después de esperarla: ya nadie lee la respuesta, y cuando esté hay que escribirle. */
  private sigueDandose(dando: Dandose): boolean {
    if (this.dandose.get(clave(dando.quien.proyecto)) !== dando) return false
    dando.contesta.vale = false
    return true
  }

  private async pedirCarpeta(q: Quien, args: Record<string, unknown>): Promise<Respuesta> {
    const antes = await this.antesDePedirla(q, args)
    if (antes) return no(antes)
    const turnos: Recurso[] = args.motor === true ? ['carpeta', 'motor'] : ['carpeta']
    const falta = await this.intentar((d) => pedir(d, q, turnos, this.ahora()))
    if (falta) return no(falta.join('. '))
    const cual = claveTrabado(q)
    this.trabados.delete(cual)
    this.negados.delete(deQuienEs(q))
    await this.mirar(q)
    const dando = this.dandoleA(q)
    if (dando) {
      await Promise.race([dando.hecho, espera(this.d.esperaHerramientaMs ?? ESPERA_HERRAMIENTA_MS)])
      if (this.sigueDandose(dando))
        return si(
          'Se está preparando, son muchos archivos. Termina tu respuesta: Iridium te escribe cuando esté.',
        )
    }
    const d = await this.leer()
    const entrega = d.encargos.some((x) => x.id === q.encargo && x.entrega.length > 0)
    const conLoPesado = async (r: Respuesta) => ({ ...r, texto: r.texto + (await this.loPesado(q)) })
    const loTiene = (x: DatosEncargos) =>
      turnos.every((r) => turnosDe(x, q).some((t) => t.que === r && t.paso === 'dado'))
    const tienes = () =>
      si(
        `Tienes la carpeta del proyecto${turnos.includes('motor') ? ' y el motor' : ''}: \`${q.proyecto}\`.${q.encargo === CHAT ? '' : ` Tu copia ya está junta${entrega ? ' y lo que entregas, en su lugar' : ''}.`} Trabaja en ella por su ruta, guarda en git nombrando tus archivos y suéltala con \`turno\` apenas termines.`,
      )
    if (loTiene(d)) return conLoPesado(tienes())
    const negado = this.negados.get(deQuienEs(q))
    if (negado) return no(`No se te dio la carpeta: ${negado}.`)
    const motivo = await this.queLeFalta(d, q)
    if (q.encargo === CHAT) {
      if (loTiene(await this.retirar(q))) return tienes()
      return no(
        `Ahora no se puede: ${motivo}. Cuéntaselo al usuario y pídela de nuevo cuando te vuelva a escribir.`,
      )
    }
    return conLoPesado(si(`Todavía no: ${motivo}. Termina tu respuesta: Iridium te escribe cuando te toque.`))
  }

  /** Lo pesado que falta decirle a la IA de ese encargo, y queda dicho; vacío si nada (T-431). */
  private async loPesado(q: Quien): Promise<string> {
    const texto = (await this.leer()).encargos.find((x) => x.id === q.encargo)?.pesado?.texto
    if (!texto) return ''
    await this.cambiar((d) => pesadoDicho(d, q.encargo))
    return `\n\n${texto}`
  }

  /** Lo pesado que se copiaría antes de cada turno de un encargo, para el chat del proyecto. */
  private async pesadoAlDejar(id: string): Promise<string> {
    const e = this.ultimo?.encargos.find((x) => x.id === id)
    if (!e) return ''
    // Es un aviso: si no se puede mirar o tarda, el encargo queda igual.
    const mirar = pesadasDe(e, this.tope.tope).catch(() => [])
    const texto = pesadasParaElChat(id, await Promise.race([mirar, espera(ESPERA_PESADAS_MS).then(() => [])]))
    return texto && `\n\n${texto}`
  }

  private async queLeFalta(d: DatosEncargos, q: Quien): Promise<string> {
    const procesos = await this.programas.procesos().catch(() => null)
    const s = await this.situacion(d, procesos, q)
    if (q.encargo === CORRIDA) return (porQueEspera(d, q, s) ?? 'espera su turno').replace(/^E/, 'e')
    if (q.encargo !== CHAT)
      return (queEspera(d, q.encargo, s) ?? 'espera su turno').replace(/^[EF]/, (l) => l.toLowerCase())
    const p = pedidoDe(d, q)
    const otro = d.turnos.find(
      (t) =>
        p?.turnos.includes(t.que) &&
        !turnosDe(d, q).includes(t) &&
        (t.que === 'motor' || mismoProyecto(t.proyecto, q.proyecto)),
    )
    if (otro)
      return `${otro.que === 'carpeta' ? 'la carpeta la' : otro.que === 'motor' ? 'el motor lo' : 'las pruebas las'} tiene ${otro.encargo}`
    // Las pruebas de otros proyectos o una medida (T-464).
    const traba = p?.orden ? porQueEspera(d, q, s) : null
    if (traba) return traba.replace(/^E/, 'e')
    if (s.motoresAjenos.length) return `el usuario tiene ${s.motoresAjenos[0]?.nombre} abierto`
    return s.ocupadas.find((x) => mismoProyecto(x.proyecto, q.proyecto))?.por ?? 'está ocupada'
  }

  /** Los del proyecto que chocaron y el frente ya miró: el suyo los reemplaza, si nadie los volvió a cambiar. */
  private async darPorVistos(q: Quien, vistos: string[]): Promise<string | null> {
    const e = (await this.leer()).encargos.find((x) => x.id === q.encargo)
    if (!e) return 'Los archivos vistos son para lo que entrega un encargo.'
    const fuera = vistos.filter((v) => !e.entrega.some((x) => estaEn(limpia(v), limpia(x.a))))
    if (fuera.length) return `No es de lo que entregas: ${lista(fuera)}.`
    let h: Huellas
    try {
      h = await mirarDestinos(e.proyecto, vistos, e.arma)
    } catch (x) {
      return motivoDe(x)
    }
    const antes = this.chocaron.get(e.id)
    const otros = Object.keys(h).filter((k) => antes?.[k] !== undefined && antes[k] !== h[k])
    if (otros.length) {
      this.chocaron.set(e.id, { ...antes, ...h })
      return `Volvió a cambiar en el proyecto después de que te lo dijera: ${lista(otros)}. Míralo de nuevo.`
    }
    // Uno que otro borró, ya mirado, se lleva como nuevo.
    const borrados = Object.keys(antes ?? {}).filter(
      (k) => antes?.[k] === '' && h[k] === undefined && vistos.some((v) => estaEn(k, limpia(v))),
    )
    await this.cambiar((d) => anotarHuellas(d, e.id, h, borrados))
    return null
  }

  private async soltarCarpeta(q: Quien, args: Record<string, unknown>): Promise<Respuesta> {
    let d = await this.leer()
    const turno = turnosDe(d, q).find((t) => t.que === 'carpeta')
    // Lo que se cerró hace un momento todavía figura abierto.
    if (vivos(d, q).length) {
      await this.mirarProgramas(await this.programas.procesos())
      d = await this.leer()
    }
    if (args.motor === true) {
      const falta = await this.intentar((x) => soltar(x, q, 'motor', this.ahora()))
      if (falta) return no(falta.join('. '))
      void this.mirar()
      return si('Soltaste el motor. La carpeta la sigues teniendo.')
    }
    if (!turno) return no('No tienes la carpeta.')
    const e = d.encargos.find((x) => x.id === q.encargo)
    if (e) {
      const ajenos = (Array.isArray(args.ajenos) ? args.ajenos : []).filter((x) => typeof x === 'string')
      const r = await this.soltarDe(e, turno, ajenos)
      return r.ok
        ? si(
            `Soltaste la carpeta. ${r.texto} Sigue en tu copia, o cierra con \`encargo_cerrar\` si terminaste.`,
          )
        : r
    }
    const falta = await this.intentar((x) => soltar(x, q, 'todo', this.ahora()))
    if (falta) return no(falta.join('. '))
    this.seSolto(q)
    const sucios = await this.d.paralelo.sinGuardarDeOtros(q.proyecto)
    return si(
      `Soltaste la carpeta.${sucios.length ? ` Hay cambios sin guardar en git (${lista(sucios)}): guárdalos, o un frente que cambie lo mismo no se va a poder juntar.` : ''}`,
    )
  }

  /** Suelta la carpeta de un encargo: que no quede nada sin guardar ni abierto, y lo que cambió, a su copia. */
  private async soltarDe(
    e: Encargo,
    turno: Turno,
    ajenos: readonly string[],
    vuelve = false,
  ): Promise<Respuesta> {
    const q = quienEs(e)
    const suyas = loQueCambia(e)
    // Un pedido o una idea que llegó mientras la tenía no es suyo: lo guarda Iridium (T-435).
    const sucios = await this.d.paralelo.sinGuardarDeOtros(q.proyecto)
    const antes = new Set(turno.base?.sucios.map(clave))
    const quedan = sucios.filter(
      (r) =>
        !ajenos.some((a) => clave(a) === clave(r)) &&
        (enComun(suyas, [r]).length > 0 || !antes.has(clave(r))),
    )
    if (quedan.length)
      return no(
        `Quedó algo sin guardar en git en la carpeta del proyecto: ${lista(quedan)}. Si es tuyo, guárdalo ahí ` +
          `nombrando esos archivos (\`git -C "${q.proyecto}" add -- <archivos>\` y \`git -C "${q.proyecto}" commit\`), o ` +
          'deshazlo: guardarlo en tu copia no alcanza. Si no lo cambiaste tú, suéltala con esos archivos en `ajenos`.',
      )
    const cambio = turno.base ? await cambiadosDesde(q.proyecto, turno.base.commit) : []
    const fuera = cambio.filter(
      (r) => !enComun(suyas, [r]).length && !esDeSiempre(e.frente, r) && !esDeUnaIdea(r),
    )
    const abierto = vivos(await this.leer(), q)[0]
    if (abierto) return no(this.sigueAbierto(abierto))
    const c = e.copia ? this.d.paralelo.deQuien(e.copia) : null
    // Una parte de lo que se arma puede traerse al empezar, si la pide; lo que quedó armado no vuelve.
    const trae = e.trae.filter((r) => !e.arma?.some((a) => estaEn(r, a)))
    const t = c ? await traer({ ...queLleva(e), copia: c.carpeta, trae }, e.huellas) : null
    if (c) await this.d.paralelo.antesDeTurno(c.carpeta)
    const commit = await commitDe(q.proyecto)
    const toda = deTodaLaApp(await this.reglaDe(q.proyecto), cambio)
    const paso =
      turno.base && commit
        ? { encargo: e.id, antes: turno.base.commit, commit, ...(toda ? { toda } : {}) }
        : null
    const falta = await this.intentar((x) => {
      const r = soltar(x, q, 'todo', this.ahora(), t?.huellas, vuelve)
      return r.ok && paso ? { ok: true, datos: anotarPaso(r.datos, q.proyecto, paso, turno.desde) } : r
    })
    if (falta) return no(falta.join('. '))
    if (fuera.length) await this.cambiar((x) => anotarFuera(x, e.id, fuera, 'mientras'))
    this.seSolto(q)
    if (vuelve) return si('')
    // La que tuvo para una sola orden se entera acá: al darla no había a quién decírselo.
    const pesado = await this.loPesado(q)
    return si(
      [
        'Lo que cambiaste en el proyecto ya está en tu copia.',
        e.arma?.length ? `Lo que se arma en el proyecto queda solo ahí, no se trae: ${lista(e.arma)}.` : '',
        t?.conservados.length
          ? `Estos los habías cambiado también en tu copia y quedó el tuyo: ${lista(t.conservados)}.`
          : '',
        t?.yaNoEstan.length ? `Estos ya no están en el proyecto: ${lista(t.yaNoEstan)}.` : '',
        fuera.length
          ? `Mientras tenías la carpeta se guardaron cambios fuera de lo que decía el encargo: ${lista(fuera)}. El chat del proyecto lo va a ver al cerrar; si son tuyos, cuéntalos en \`hecho\`.`
          : '',
      ]
        .filter(Boolean)
        .join(' ') + pesado,
    )
  }

  /**
   * Suelta la carpeta que se dio para una sola orden (PA-I29). Si quedó algo sin guardar, o no se puede, se la queda su
   * encargo como si la hubiera pedido: nunca queda sin dueño.
   */
  private soltarSola(q: Quien): Promise<void> {
    const k = deQuienEs(q)
    const ya = this.soltando.get(k)
    if (ya) return ya.hecho
    if (!this.ultimo || !porSoltar(this.ultimo).some((x) => mismoQuien(x, q))) return Promise.resolve()
    const hecho = this.soltarLaDeSuOrden(q)
      // Si no se pudo ni anotar, se prueba en la próxima vuelta, no enseguida.
      .catch((x: unknown) => this.registrar(`${q.encargo}: no se pudo soltar la carpeta: ${motivoDe(x)}`))
      .finally(() => this.soltando.delete(k))
    this.soltando.set(k, { proyecto: q.proyecto, hecho })
    return hecho
  }

  private async soltarLaDeSuOrden(q: Quien): Promise<void> {
    const d = await this.leer()
    const e = d.encargos.find((x) => x.id === q.encargo)
    const turno = turnosDe(d, q).find((t) => t.que === 'carpeta')
    if (!e || !turno || !porSoltar(d).some((x) => mismoQuien(x, q))) return
    const vuelve = vuelveALaFila(d, q)
    const r = await this.soltarDe(e, turno, [], vuelve).catch((x: unknown) =>
      no(`Falló al soltarla: ${motivoDe(x)}.`),
    )
    if (vuelve) {
      // Si no se puede, se prueba en la próxima vuelta: corre ella o la suelta.
      if (r.ok) this.noVuelven.delete(q.encargo)
      else if (!this.noVuelven.has(q.encargo)) {
        this.noVuelven.add(q.encargo)
        this.registrar(`${q.encargo} no puede soltar la carpeta para volver a la fila: ${r.texto}`)
      }
      return
    }
    if (!r.ok) this.registrar(`${q.encargo} conserva la carpeta al terminar su orden: ${r.texto}`)
    await this.cambiar((x) =>
      r.ok
        ? anotarSolto(x, q, `La carpeta se soltó sola. ${r.texto}`)
        : anotarSolto(
            seQuedaConElla(x, q),
            q,
            `La carpeta no se soltó: la tienes tú, y los demás frentes esperan. ${r.texto} Después suéltala con \`turno\`.`,
          ),
    )
    void this.mirar()
  }

  /** Se guardó en git algo que podía estar frenando a los que esperan en ese proyecto: prueban ya (T-435). */
  async seGuardo(proyecto: string): Promise<void> {
    if (!this.ultimo) return
    let habia = false
    for (const e of this.ultimo.encargos)
      if (mismoProyecto(e.proyecto, proyecto) && !e.pide?.papelera && this.trabados.delete(e.id)) habia = true
    if (habia) await this.mirar()
  }

  private seSolto(q: Quien): void {
    this.registrar(`${q.encargo} suelta la carpeta`)
    this.d.alSoltar?.(q.proyecto)
    void this.mirar()
  }

  private sigueAbierto(p: Programa): string {
    return `Sigue abierto lo que lanzó «${p.orden}»: ciérralo (guarda antes; \`correr\` con \`cerrar: true\` lo cierra a la fuerza) y vuelve a soltar.`
  }

  private async cerrarProgramas(q: Quien): Promise<string[]> {
    const cerrados: string[] = []
    for (const p of vivos(await this.leer(), q)) {
      const e = await this.programas.cerrarPrograma(p)
      await this.anotarPrograma(p, e, true)
      if (!e.abierto) cerrados.push(p.orden)
    }
    return cerrados
  }

  private async correr(quien: Quien, args: Record<string, unknown>): Promise<Respuesta> {
    let q = quien
    const suyas = susCorridas(q)
    if (args.cerrar === true) {
      const abiertos = await this.leer()
      if (!suyas.some((x) => vivos(abiertos, x).length)) return no('No tienes nada abierto.')
      const cerrados: string[] = []
      for (const x of suyas) cerrados.push(...(await this.cerrarProgramas(x)))
      await this.soltarSola(q)
      const ultimo = (await this.leer()).programas.findLast((p) => suyas.some((x) => mismoQuien(p, x)))
      void this.mirar()
      return cerrados.length
        ? si([`Cerrado: ${cerrados.join(', ')}.`, ultimo?.solto].filter(Boolean).join(' '))
        : no('No se pudo cerrar: sigue abierto.')
    }
    const orden = typeof args.orden === 'string' ? args.orden.trim() : ''
    if (!orden) return this.comoVa(q, minutosDe(args))
    if (/[\r\n]/.test(orden))
      return no('La orden va en una sola línea: si es larga, ponla en un archivo `.bat`.')
    const turno = args.con === 'pruebas' ? 'pruebas' : 'motor'
    const conCarpeta = turnosDe(await this.leer(), q).some((t) => t.que === 'carpeta')
    // El chat sin la carpeta corre sus pruebas sobre una foto, en la fila como cualquiera (T-463).
    if (q.encargo === CHAT && turno === 'pruebas' && !conCarpeta) q = laCorrida(q.proyecto)
    // La carpeta solo para esta orden; con ella ya en la mano, es una orden más.
    const sola = args.carpeta === true && !conCarpeta && quien.encargo !== CHAT
    const sinEso = turno === 'pruebas' ? await this.sinInstalarPara(q, orden, sola) : null
    if (sinEso) return no(sinEso)
    const sinResolver = sola ? await this.antesDePedirla(q, args) : null
    if (sinResolver) return no(sinResolver)
    const turnos: Recurso[] = sola ? ['carpeta', turno] : [turno]
    const falta = await this.intentar((d) =>
      pedir(d, q, turnos, this.ahora(), orden, minutosDe(args), args.sola === true),
    )
    if (falta) return no(falta.join('. '))
    const hasta = Date.now() + (this.d.esperaHerramientaMs ?? ESPERA_HERRAMIENTA_MS)
    this.trabados.delete(claveTrabado(q))
    this.negados.delete(deQuienEs(q))
    const antes = new Set((await this.leer()).programas.map((p) => `${p.pid}:${p.nacio}`))
    this.esperanPrograma.add(deQuienEs(q))
    try {
      await this.mirar(q)
      if (sola) {
        const dando = this.dandoleA(q)
        if (dando) await Promise.race([dando.hecho, espera(Math.max(hasta - Date.now(), 0))])
        if (dando && this.sigueDandose(dando))
          return si(
            'La carpeta se está preparando, son muchos archivos. Termina tu respuesta: Iridium corre la orden cuando ' +
              'esté, suelta la carpeta y te escribe al terminar.',
          )
        // Ya la tiene: falta lanzar la orden.
        await this.mirar(q)
      }
      const foto = q.encargo === CORRIDA ? this.fotos.get(deQuienEs(q)) : undefined
      if (foto && !foto.lista) {
        await Promise.race([foto.hecho, espera(Math.max(hasta - Date.now(), 0))])
        if (this.fotos.get(deQuienEs(q)) === foto && !foto.lista)
          return si(
            'Se está sacando la foto de lo guardado en git. Termina tu respuesta: Iridium corre la orden cuando esté y te ' +
              'escribe al terminar.',
          )
        await this.mirar(q)
      }
      const d = await this.leer()
      const lanzado = (y: DatosEncargos) =>
        corriendo(y, q).find((x) => x.orden === orden && !antes.has(`${x.pid}:${x.nacio}`))
      const p = lanzado(d)
      if (p) return await this.esperarlo(q, p, hasta - Date.now())
      const negado = this.negados.get(deQuienEs(q))
      if (negado) return no(`${negado.startsWith(NO_SE_LANZO) ? '' : 'No se te dio la carpeta: '}${negado}.`)
      const motivo = await this.queLeFalta(d, q)
      if (q.encargo === CHAT) {
        const tarde = lanzado(await this.retirar(q))
        if (tarde) return await this.esperarlo(q, tarde)
        return no(
          `Ahora no se puede: ${motivo}. ${
            turno === 'pruebas'
              ? 'Guarda lo tuyo en git, suelta la carpeta con `turno` y pídela de nuevo: entra en la fila, corre sobre lo guardado e Iridium te escribe al terminar.'
              : 'Cuéntaselo al usuario y prueba cuando te vuelva a escribir.'
          }`,
        )
      }
      const suyo = d.encargos.find((x) => x.id === q.encargo)
      // Con la carpeta en la mano, lo que espera la decisión, o a poder medir sola, lo esperan todos.
      const suelta =
        conCarpeta && suyo && (args.sola === true || hastaQueDecida(suyo, this.ahora()) !== null)
          ? ' Tienes la carpeta del proyecto y los demás la esperan: retira la orden con `turno` y la acción cancelar, suéltala, ' +
            `y pide la orden otra vez con \`carpeta: true\`. ${args.sola === true ? 'Así la recibes recién cuando puedes medir.' : 'El plazo no vuelve a empezar.'}`
          : ''
      return si(
        `Todavía no: ${motivo}.${suelta} Termina tu respuesta: Iridium la corre cuando toque y te escribe al terminar.${await this.loPesado(q)}`,
      )
    } finally {
      this.esperanPrograma.delete(deQuienEs(q))
      void this.mirar()
    }
  }

  /** Lo que le falta instalar a la carpeta donde va a correr (T-443), dicho con cómo se arregla; null si nada. */
  private async sinInstalarPara(q: Quien, orden: string, pideCarpeta: boolean): Promise<string | null> {
    const d = await this.leer()
    const copia = d.encargos.find((e) => e.id === q.encargo)?.copia
    const enElProyecto = !copia || pideCarpeta || turnosDe(d, q).some((t) => t.que === 'carpeta')
    const f = await sinInstalar(orden, enElProyecto ? q.proyecto : copia)
    if (!f) return null
    const despues = pideCarpeta
      ? 'Pide la carpeta con `turno`, instálalo ahí, suéltala'
      : 'Instálalo por la consola, sin `correr`,'
    return (
      `No entró en la fila: a ${enElProyecto ? 'la carpeta del proyecto' : 'tu copia'} le falta instalar «${f.herramienta}», ` +
      `que usa la orden. ${despues} y vuelve a pedirla: en \`${f.carpeta}\`, corre \`${f.como}\`.`
    )
  }

  /** Cómo va lo último que corrió. */
  private async comoVa(quien: Quien, minutos?: number): Promise<Respuesta> {
    const d = await this.leer()
    const p = d.programas.filter((x) => susCorridas(quien).some((y) => mismoQuien(x, y))).at(-1)
    const enFila = quien.encargo === CHAT ? pedidoDe(d, laCorrida(quien.proyecto)) : undefined
    const espera = enFila
      ? `«${enFila.orden}» todavía no corre: ${await this.queLeFalta(d, laCorrida(quien.proyecto))}. Iridium te escribe cuando termine.`
      : ''
    if (!p) return espera ? si(espera) : no('Todavía no corriste nada: falta la orden.')
    const q: Quien = { proyecto: p.proyecto, encargo: p.encargo }
    if (p.termino !== undefined || p.ordenTermino !== undefined) {
      // Ya lo lee acá: que no se lo despierte para contárselo.
      if (q.encargo === CORRIDA) await this.cambiar((x) => contadoDeLaCola(x, [avisoDeCorrida(p)]))
      const salio = await this.comoTerminoLaOrden(p)
      return si(espera ? `${espera}\n\nLa anterior:\n${salio}` : salio)
    }
    if (minutos) {
      await this.cambiar((x) => vaALargo(x, p, minutos))
      return si(
        `Anotado: «${p.orden}» puede tardar ${minutos} min en total. Termina tu respuesta: Iridium te escribe cuando termine.`,
      )
    }
    this.esperanPrograma.add(deQuienEs(q))
    try {
      return await this.esperarlo(q, p)
    } finally {
      this.esperanPrograma.delete(deQuienEs(q))
      void this.mirar()
    }
  }

  private async esperarlo(
    q: Quien,
    p: Programa,
    ms = this.d.esperaHerramientaMs ?? ESPERA_HERRAMIENTA_MS,
  ): Promise<Respuesta> {
    const e = await this.programas.esperarPrograma(p, Math.max(ms, 1_000))
    await this.anotarPrograma(p, e, true)
    if (e.ordenTermino) {
      const ahora = (await this.leer()).programas.find((x) => x.pid === p.pid && x.nacio === p.nacio) ?? p
      return si(await this.comoTerminoLaOrden(ahora, e.quedan))
    }
    return si(
      `«${p.orden}» sigue corriendo. ${
        q.encargo === CHAT
          ? 'Para ver cómo va, usa `correr` sin orden.'
          : 'Termina tu respuesta: Iridium te escribe cuando termine.'
      }\n\nHasta ahora escribió:\n${await this.programas.salidaDe(p, 2_000)}`,
    )
  }

  private async comoTerminoLaOrden(como: Programa, quedan: readonly string[] = []): Promise<string> {
    let p = como
    if (p.suelta && p.termino !== undefined) {
      await this.soltarSola(p)
      p = (await this.leer()).programas.find((x) => x.pid === como.pid && x.nacio === como.nacio) ?? p
    }
    const abierto = p.termino === undefined
    // Si no se le dice acá, corrige con la carpeta en la mano y los demás esperan de más (PA-I17).
    const laTiene =
      p.encargo !== CHAT &&
      p.encargo !== CORRIDA &&
      turnosDe(await this.leer(), p).some((t) => t.que === 'carpeta')
    const corregir =
      laTiene && p.codigo !== 0
        ? '\n\nSi hay que corregir algo que se prepara en tu copia, no lo hagas en la carpeta del proyecto: suéltala ahora con ' +
          '`turno`, corrige en tu copia y vuelve a pedirla. Mientras la tienes, los demás frentes esperan.'
        : ''
    return (
      `«${p.orden}» terminó${p.colgado ? `: Iridium lo cortó por colgado (${p.colgado})` : p.codigo === undefined ? ', cortado' : ` con código ${p.codigo}`}.` +
      (abierto
        ? ` Dejó abierto ${quedan.length ? lista(quedan) : 'algo'}, que sigue con tu turno: ciérralo cuando termines.${p.suelta ? ' Al cerrarlo se suelta también la carpeta.' : ''}`
        : '') +
      (p.solto ? ` ${p.solto}` : '') +
      (p.foto ? ` Corrió sobre lo guardado en git en ${p.foto.slice(0, 8)}.` : '') +
      `\n\nLo último que escribió (el resto, en \`${p.salida}\`):\n${await this.programas.salidaDe(p)}${corregir}`
    )
  }

  /** Las partes de la entrega, con lo que dice su informe; o lo que está mal. Mira la copia, donde trabajó. */
  private async revisarCierre(
    copia: string,
    args: Record<string, unknown>,
  ): Promise<{ cierre: Cierre } | { mal: string[] }> {
    const r = leerCierre(args)
    if ('falta' in r) return { mal: [`Falta ${r.falta.join(', ')}`] }
    let { cierre } = r
    const mal: string[] = []
    const docs = join(copia, 'docs')
    if (cierre.informe) {
      const texto = esRutaDeInforme(cierre.informe)
        ? await readFile(join(docs, cierre.informe), 'utf8').catch(() => null)
        : null
      if (texto === null)
        mal.push(
          `El informe \`docs/${cierre.informe}\` no está en tu copia: va en \`docs/evidencia/\` con el formato de \`referencias/evaluador.md\``,
        )
      else {
        const x = conInforme(cierre, texto, (ruta) => existsSync(join(docs, ruta)))
        cierre = x.cierre
        if (x.avisos.length) mal.push(`En \`docs/${cierre.informe}\`: ${x.avisos.join('; ')}`)
      }
    }
    const nombradas = preguntasQueNombra(`${cierre.falta} ${cierre.paraElChat}`)
    if (nombradas.length) {
      const estados = [join(docs, 'estado.md')]
      for (const f of await readdir(join(docs, 'modulos')).catch(() => []))
        estados.push(join(docs, 'modulos', f, 'estado.md'))
      const textos = await Promise.all(estados.map((x) => readFile(x, 'utf8').catch(() => '')))
      const sin = nombradas.filter(
        (q) => !textos.some((t) => t.includes(`**${q} `)) && !existsSync(join(docs, 'respuestas', `${q}.md`)),
      )
      if (sin.length)
        mal.push(
          `${sin.join(', ')} no está en ningún \`estado.md\`: anótala con \`anotar_pregunta\` o corrige el número`,
        )
    }
    return mal.length ? { mal } : { cierre }
  }

  private async cerrarEncargo(q: Quien, args: Record<string, unknown>): Promise<Respuesta> {
    let d = await this.leer()
    if (vivos(d, q).length) {
      await this.mirarProgramas(await this.programas.procesos())
      d = await this.leer()
    }
    const abierto = d.encargos.find((x) => x.id === q.encargo)
    const c = abierto?.copia ? this.d.paralelo.deQuien(abierto.copia) : null
    if (!abierto || !c) return no('Tu copia ya no está.')
    const p = await this.d.paralelo.pendienteDeEncargo(c)
    if (p.sucios.length)
      return no(`Tu copia tiene cambios sin guardar en git: ${lista(p.sucios)}. Guárdalos y vuelve a cerrar.`)
    const sinDecir = await this.faltaNombrar(q, { seQuedan: args.seQuedan })
    if (sinDecir) return no(sinDecir)
    // Lo que dijo que se queda pudo salir de lo que entrega.
    const e = this.ultimo?.encargos.find((x) => x.id === q.encargo) ?? abierto
    // Lo que entrega se mira otra vez al juntar: con entregas, siempre se pasa por ahí.
    if (e.entrega.length) {
      const faltan = [...e.entrega.map((x) => x.de), ...(e.hoja ? [e.hoja] : [])].filter(
        (r) => !existsSync(join(c.carpeta, r)),
      )
      if (faltan.length)
        return no(
          `Falta en tu copia lo que dice el encargo: ${lista(faltan)}. Si ya no va, nómbralo en \`seQuedan\`; si se armó en el proyecto, pide la carpeta con eso en \`arma\`.`,
        )
    }
    const revisado = await this.revisarCierre(c.carpeta, args)
    if ('mal' in revisado) return no(`Todavía no se cierra. ${revisado.mal.join('. ')}.`)
    const probar = await this.d.paralelo.traerParaProbar(c)
    if (probar.repetidos.length)
      return no(`Todavía no: ${comoSacarRepetidos(probar.documentos, probar.repetidos, c.base)}.`)
    if (probar.archivos.length) {
      const que = porProbar(probar, c.base, 'vuelve a cerrar el encargo')
      return no(`Todavía no: ${que}.`)
    }
    const falta = await this.intentar((x) =>
      cerrar(x, e.id, revisado.cierre, p.commits > 0 || e.entrega.length > 0, this.ahora()),
    )
    if (falta) return no(falta.join('. '))
    this.registrar(`${e.id} cerrado`)
    void this.mirar()
    return si(
      'Encargo cerrado. Termina tu respuesta: Iridium junta lo que falte. Si algo choca, te escribe para que lo resuelvas.',
    )
  }
}
