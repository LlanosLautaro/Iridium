// El celular en la PC (frente Android, D-255 y D-297; `modulos/android/diseno-tecnico.md` › Prender el celular en la
// PC y › Emparejar): el código a la vista, el celular emparejado, Quitar y el servidor en la red de la casa. Lo usan
// Ajustes › Celular (por el puente de la ventana) y el servidor (lo que pide el celular).
//
// El servidor no arranca hasta emparejar (D-255 › 1): se abre al tocar Emparejar o, al abrir Iridium, si ya hay un
// celular. Quitar borra la huella al instante, pero el servidor sigue hasta cerrar Iridium: así el celular quitado
// recibe «no emparejado» y vuelve a Emparejar, en vez de creer que la PC está apagada.
import { randomBytes } from 'node:crypto'
import qrcode from 'qrcode-generator'
import { type AdjuntoPedido, MAX_ADJUNTOS } from '../../compartido/adjuntos'
import type {
  AnterioresCelular,
  AppDeProyecto,
  ArchivoSinContar,
  AvanceDelProyecto,
  AvisosCelular,
  BorradorCelular,
  CelularEmparejado,
  ConversacionCelular,
  DisenoCelular,
  EnColaCelular,
  EstadoCelular,
  EstadoDecidible,
  EventoCelular,
  FotoCelular,
  FrenteEnParalelo,
  FrentesCelular,
  IaCelular,
  IdeaEntera,
  IdeasCelular,
  ImagenMaquetaCelular,
  LeidaCelular,
  OfertaAppCelular,
  PcEncontrada,
  PedidoAvance,
  PedidoConversacion,
  PedidoDecidirIdea,
  PedidoError,
  PedidoIdea,
  PedidoRespuesta,
  PreguntaEntera,
  ProyectoAbierto,
  ResultadoAvance,
  ResultadoConversacion,
  ResultadoDecidirIdea,
  ResultadoErrorCelular,
  ResultadoIdeaCelular,
  ResultadoRespuesta,
  UsoCelular,
  Yo,
} from '../../compartido/celular'
import type { VistaDiseno } from '../../compartido/diseno'
import type {
  EstadoDesdeIdeas,
  IdeasDeProyecto,
  IdeaVista,
  NotaIdea,
  ResultadoAnotarIdea,
  ResultadoIdea,
} from '../../compartido/ideas'
import { comentariosDe } from '../../compartido/ideas'
import type { ImagenPegada } from '../../compartido/notas'
import type {
  AjusteIa,
  CambioConversacion,
  ConversacionAnterior,
  ConversacionLeida,
  ConversacionProyecto,
  ListaProyectos,
  PedidoResponder,
  PedidoSeguir,
  PendientesProyecto,
  ResultadoResponder,
  TarjetaProyecto,
  VistaDeSitio,
} from '../../compartido/puente'
import {
  type AvanceParaCelular,
  anterioresCelular,
  appDeProyecto,
  avisosCelular,
  conversacionCelular,
  disenoCelular,
  generalCelular,
  ideaEntera,
  ideasCelular,
  leidaCelular,
  maquetaDeArchivo,
  ordenBandeja,
  preguntaEntera,
  preguntasEnteras,
  proyectoAbierto,
  proyectoCelular,
  proyectosCelular,
  puedeAvanzar,
  SIN_AVANCE,
  sinContarCelular,
  sitiosDePreguntas,
  tambienTrabaja,
  type VistasParaCelular,
} from '../app/celular'
import type { AvisoPapelera } from '../app/encargos'
import type { ImagenAlAnotar } from '../app/ideas'
import {
  BYTES_CLAVE,
  type CodigoVigente,
  claveValida,
  codigoVigente,
  ERRORES_POR_HORA,
  huellaDeClave,
  idDeMandada,
  idDeProyecto,
  lineaDeErrorCelular,
  nuevoCodigo,
  PAQUETE_IRIDIUM,
  PUERTO_CELULAR,
  probarCodigo,
  pruebaDeHuella,
} from '../core/celular'
import type { ApkDeProyecto, LectorApks } from '../infra/apk-proyectos'
import type { ApkEnLaPc, ArchivoAppCelular } from '../infra/app-celular'
import type { ArchivoCelular, CelularGuardado } from '../infra/celular'
import type { CertificadoPc } from '../infra/certificado-celular'
import type { MandadaTienda } from '../infra/mandadas-tienda'
import type { EstadoRed, RedLocal } from '../infra/red-local'
import { type Busqueda, escucharBusquedas } from './busqueda'
import { type AtiendeCelular, type ServidorCelular, servirCelular } from './servidor'

/** Cuánto sirve el QR para bajar la app (T-282): lo que tarda en bajarla un celular que lo acaba de escanear, y más. */
export const OFERTA_APP_MS = 10 * 60_000

/** Lo que lleva el QR para bajar la app (T-282, D-372): una dirección del navegador, sin cifrar, con su código. */
export function urlBajarApp(ip: string, puerto: number, codigo: string, version: string): string {
  return `http://${ip}:${puerto}/app/${codigo}/Iridium-${version}.apk`
}

/** Cuánto se cree lo que se vio de la red antes de volver a mirarla. */
const RED_VALE_MS = 30_000
/** Lo visto se escribe en el disco como mucho una vez por minuto. */
const VISTO_CADA_MS = 60_000
/**
 * Cuánto espera la respuesta al celular la vista previa de un sitio que la PC todavía no bajó (T-250): la que tarda
 * más va con la dirección sola y llega en la próxima lectura, porque la bajada sigue y queda guardada.
 */
export const ESPERA_SITIO_MS = 2500
/**
 * Las vistas previas de estos sitios (T-250): las guardadas enseguida; las que hay que bajar, hasta `espera` ms. La que
 * tarda más o falla no va (el celular muestra la dirección); la bajada sigue y queda guardada para la próxima lectura.
 */
export async function vistasConEspera(
  urls: string[],
  sitio: (url: string) => Promise<VistaDeSitio>,
  espera = ESPERA_SITIO_MS,
): Promise<Map<string, VistaDeSitio>> {
  const r = new Map<string, VistaDeSitio>()
  await Promise.all(
    urls.map(async (url) => {
      let reloj: ReturnType<typeof setTimeout> | undefined
      const tarde = new Promise<null>((listo) => {
        reloj = setTimeout(() => listo(null), espera)
      })
      const v = await Promise.race([sitio(url).catch(() => null), tarde])
      clearTimeout(reloj)
      if (v) r.set(url, v)
    }),
  )
  return r
}

/** Los envíos que la PC recuerda para no hacerlos dos veces si la app reintenta (`diseno-tecnico.md` › Qué expone). */
const PEDIDOS_RECORDADOS = 500

/** Si dos borradores dicen lo mismo (una respuesta ya escrita por este mismo envío, antes de que la PC se cerrara). */
export function mismoBorrador(a: BorradorCelular, b: BorradorCelular): boolean {
  const igual = (x: readonly unknown[], y: readonly unknown[]) =>
    x.length === y.length && x.every((v, i) => v === y[i])
  return (
    a.opcion === b.opcion &&
    a.otro.trim() === b.otro.trim() &&
    a.nota.trim() === b.nota.trim() &&
    igual(a.marcas, b.marcas) &&
    igual(
      a.notas.map((n) => n.trim()),
      b.notas.map((n) => n.trim()),
    )
  )
}

/** Por qué no se guardó, con lo que lee una app de antes, que no conoce el motivo: «No se guardó: ….» (T-338). */
const noSePisa = ({ porQue }: ArchivoSinContar): ResultadoRespuesta => ({
  tipo: 'no',
  motivo: 'sin-contar',
  mensaje: `ya hay un archivo de respuesta que no cuenta (${porQue}). Míralo en la PC, o actualiza la app para verlo aquí`,
})

export interface DependenciasCelular {
  archivo: ArchivoCelular
  /** El APK que la PC tiene para darle al celular (AN-I4); sin él, la app no se pone al día. */
  app?: ArchivoAppCelular
  /**
   * El APK de la app de Iridium para bajarlo con el QR a un celular que no la tiene (T-282, D-372): el de esta PC o, si
   * no tiene, el de la Tienda ya bajado y comprobado; null si no hay. Sin esto, no se ofrece.
   */
  apkParaBajar?: () => Promise<ApkEnLaPc | null>
  /**
   * El último APK de un proyecto, por su carpeta (T-236): lo que Apps ofrece en el celular. Sin esto, Apps está vacía.
   */
  apks?: LectorApks
  /**
   * Las apps de Android que mandaste desde la Tienda (D-338 › Android), con la ruta de su APK ya comprobado: Apps las
   * muestra junto a las de tus proyectos. Sin esto, solo las de tus proyectos.
   */
  mandadas?: () => Promise<(MandadaTienda & { ruta: string })[]>
  red: RedLocal
  /**
   * El certificado propio de la PC (T-208): con él, el servidor habla cifrado y el QR lleva su huella. Sin él (algunas
   * pruebas), solo sin cifrar.
   */
  certificado?: () => Promise<CertificadoPc>
  /** `PUERTO_CELULAR`; 0 en las pruebas (uno libre). */
  puerto: number
  version: string
  /** La grilla, como la ve la pantalla. */
  proyectos: () => Promise<ListaProyectos>
  /** Las preguntas de un proyecto, como las ve la Bandeja. */
  preguntas: (ruta: string) => Promise<PendientesProyecto>
  /** Contestar como la Bandeja de la PC (`Pendientes.responder`). */
  responder: (ruta: string, p: PedidoResponder) => Promise<ResultadoResponder>
  /** Guarda una foto de una respuesta (`Pendientes.pegarImagen`, T-320); sin esto, el celular no las ofrece. */
  pegar?: (ruta: string, codigo: string, f: FotoCelular) => Promise<ImagenPegada>
  /** Las ideas de un proyecto; null, las sueltas del inicio. */
  ideas: (ruta: string | null) => Promise<IdeasDeProyecto>
  /** Anotar como Ideas de la PC (`anotarIdea`, con el número de Iridium); null, suelta. */
  anotar: (ruta: string | null, escrito: string, imagenes: ImagenAlAnotar[]) => Promise<ResultadoAnotarIdea>
  /** Abrir y decidir una idea (T-320), con los casos de uso de Ideas de la PC; sin esto, el celular solo las lista. */
  idea?: IdeasParaCelular
  /** Lo que avanza y avanzó solo (la marca de cada fila y «Avanzó solo»); sin esto, nada avanza. */
  avance?: () => Promise<AvanceParaCelular>
  /** Los encargos que frena la papelera de la PC, para avisarlos (T-429). */
  papelera?: () => AvisoPapelera[]
  /** Prender, apagar y frenar el avance solo de un proyecto (T-320); sin esto, el celular solo lo muestra. */
  manejarAvance?: ManejoDelAvance | undefined
  /**
   * Achica el ícono de un proyecto para el celular (T-241); null si no se puede. Sin esto, la fila muestra la inicial.
   */
  achicarIcono?: (icono: string) => string | null
  /**
   * La vista previa de un sitio citado en una pregunta, la misma de la Bandeja (T-222, T-250): bajada una vez y
   * guardada. Sin esto, el celular muestra la dirección.
   */
  sitio?: (url: string) => Promise<VistaDeSitio>
  /**
   * La conversación de cada proyecto, la misma de la ventana (T-267). Sin esto, el celular no la ve ni le escribe.
   */
  conversacion?: ConversacionParaCelular
  /** Los frentes de un proyecto con su camino (T-320); null si no se pueden leer. Sin esto, el celular no los ofrece. */
  frentes?: ((ruta: string) => Promise<FrentesCelular | null>) | undefined
  /** Las maquetas de cada proyecto, las de Diseño de la PC (T-274). Sin esto, Diseño del celular dice que actualices. */
  diseno?: DisenoParaCelular
  /** Cambió lo que muestra Ajustes › Celular. */
  alCambio: (e: EstadoCelular) => void
  registrar: (texto: string) => void
  reloj?: () => number
  azar?: (n: number) => Uint8Array
}

/** Lo que el celular usa de las conversaciones de la PC (`app/conversacion.ts`) y de sus fotos pegadas. */
export interface ConversacionParaCelular {
  abrir: (ruta: string) => Promise<ConversacionProyecto>
  /** `ajuste`: con `nueva`, el modelo elegido para ella; sin él, el preferido. */
  seguir: (ruta: string, p: PedidoSeguir, ajuste?: AjusteIa) => Promise<void>
  detener: (ruta: string) => Promise<void>
  /** Guarda una foto del celular como una pegada en la ventana: su ruta, o null si no es una imagen. */
  foto: (f: FotoCelular) => Promise<string | null>
  /** Las conversaciones guardadas del proyecto, la más nueva primero (el reloj, H-17). Sin esto, el reloj no se ofrece. */
  lista?: (ruta: string) => Promise<ConversacionAnterior[]>
  /** Otra conversación guardada, para leerla sin tocar la del proyecto (T-256); null si no está. */
  leer?: (ruta: string, id: string) => Promise<ConversacionLeida | null>
  /**
   * La conversación guardada pasa a ser la del proyecto, también en la ventana (H-17, T-320); false si no se pudo (la
   * IA trabaja o ya no está). Sin esto, las anteriores solo se leen.
   */
  elegir?: (ruta: string, id: string) => Promise<boolean>
  /** Con qué trabaja la conversación de esa carpeta y qué se puede elegir (T-320); null si no se elige. */
  ia?: (ruta: string, c: ConversacionProyecto) => Promise<IaCelular | null>
  /** Cambia el modelo y el esfuerzo desde el próximo mensaje, como el selector de la ventana (T-320). */
  ajustar?: (ruta: string, ajuste: AjusteIa) => Promise<void>
  /** El uso de la suscripción, lo último leído (T-320). */
  uso?: () => UsoCelular
  /**
   * Una imagen o una maqueta de esa carpeta que nombra la IA (T-322), como `data:`: `mini`, para debajo del renglón;
   * `entera`, para acercarla. Null si no está o no se pudo.
   */
  imagen?: (ruta: string, cual: string, tam: 'mini' | 'entera') => Promise<string | null>
  /** Las copias en paralelo abiertas del proyecto, con su carpeta (T-320). */
  frentes?: (ruta: string) => Promise<(FrenteEnParalelo & { carpeta: string })[]>
}

/** Lo que el celular usa del avance solo de un proyecto (T-320): lo mismo que la tarjeta y Ajustes › Este proyecto. */
export interface ManejoDelAvance {
  estado: (ruta: string) => Promise<AvanceDelProyecto>
  prender: (ruta: string, prendido: boolean) => Promise<void>
  /** Detiene los pasos que trabajan en el proyecto y en sus copias; cuántos eran. */
  frenar: (ruta: string) => Promise<number>
}

/** Lo que el celular usa de Ideas de la PC para abrir y decidir una (T-320); `ruta` null, las sueltas del inicio. */
export interface IdeasParaCelular {
  nota: (ruta: string | null, codigo: string) => Promise<NotaIdea>
  estado: (ruta: string | null, codigo: string, estado: EstadoDesdeIdeas) => Promise<ResultadoIdea>
  motivo: (ruta: string | null, codigo: string, escrito: string) => Promise<ResultadoIdea>
  comentar: (ruta: string | null, codigo: string, escrito: string) => Promise<ResultadoIdea>
  /** Achica una foto (`data:`) para que viaje rápido; null si no se puede, y va como está. */
  achicar?: (url: string) => string | null
}

/** El estado que elige el celular, como se escribe en `trabajo.md`. */
const ESTADO_EN_TRABAJO: Record<EstadoDecidible, EstadoDesdeIdeas> = {
  'sin-evaluar': 'nueva',
  aprobada: 'pendiente',
  rechazada: 'descartado',
}

/** Lo que el celular usa de Diseño de la PC (T-274): la vista de un proyecto y la imagen de una maqueta. */
export interface DisenoParaCelular {
  vista: (ruta: string) => Promise<VistaDiseno>
  /**
   * La maqueta dibujada como `data:` (JPEG): `mini`, chica para la lista; `entera`, a lo ancho y con todo su alto, para
   * acercarla. Null si no se pudo dibujar.
   */
  imagen: (ruta: string, archivo: string, huella: string, tam: 'mini' | 'entera') => Promise<string | null>
}

/** Cuánto se cree la vista de Diseño de un proyecto: la lista y sus miniaturas la piden seguido. */
const DISENO_VALE_MS = 15_000

/** Un mensaje del celular en cola, con sus fotos ya guardadas en la PC. */
interface MensajeEnCola {
  id: string
  texto: string
  fotos: string[]
}

/** Una conversación que ve el celular: la de un proyecto, la de un frente en paralelo o el chat general (T-320). */
interface LugarDeConversacion {
  t: TarjetaProyecto
  /** La carpeta donde trabaja: la del proyecto o la de la copia. */
  ruta: string
  /** Para el registro: «Alfa» o «Alfa › Galería». */
  nombre: string
  frente: { clave: string; nombre: string } | null
  /** El chat general: su tarjeta es la carpeta Ideas. */
  general: boolean
}

/** La cola del celular en un proyecto (T-267): lo escrito con la IA trabajando, que sale solo cuando termina. */
interface ColaDeProyecto {
  mensajes: MensajeEnCola[]
  /** El turno se cortó (Detener o un error): lo de la cola espera que lo mandes o lo saques. */
  frenada: boolean
}

/** Cómo terminó un turno, por lo que avisó la conversación; null si el cambio no lo termina. */
export function finDelTurno(
  trabajaba: boolean,
  c: Pick<CambioConversacion, 'ficha' | 'entradas'>,
): 'ok' | 'cortado' | null {
  if (!trabajaba || c.ficha?.estado === 'trabajando') return null
  if (c.ficha?.estado === 'error') return 'cortado'
  if (c.entradas.some((e) => e.tipo === 'aviso' && e.clase === 'detenida')) return 'cortado'
  return 'ok'
}

/** Varios mensajes de la cola en uno: los textos separados por una línea en blanco y todas las fotos (hasta el tope). */
export function juntarCola(mensajes: readonly MensajeEnCola[]): PedidoSeguir {
  const texto = mensajes
    .map((m) => m.texto.trim())
    .filter(Boolean)
    .join('\n\n')
  const adjuntos: AdjuntoPedido[] = mensajes
    .flatMap((m) => m.fotos)
    .slice(0, MAX_ADJUNTOS)
    .map((ruta) => ({ tipo: 'foto', ruta }))
  return { ...(texto ? { texto } : {}), ...(adjuntos.length ? { adjuntos } : {}) }
}

/** Los módulos del QR, fila por fila (true, oscuro). */
export function modulosQr(texto: string): boolean[][] {
  const qr = qrcode(0, 'M')
  qr.addData(texto)
  qr.make()
  const n = qr.getModuleCount()
  return Array.from({ length: n }, (_, fila) => Array.from({ length: n }, (_, col) => qr.isDark(fila, col)))
}

/** Una dirección como se escribe en el celular: sin el puerto si es el de costumbre. */
export function direccionALaVista(ip: string, puerto: number): string {
  return puerto === PUERTO_CELULAR ? ip : `${ip}:${puerto}`
}

/**
 * Lo que lleva el QR (`diseno-tecnico.md` › Emparejar › 1): las direcciones de la PC en la casa con su puerto (la app
 * prueba en orden), el código, el nombre de la PC y la huella de su certificado (T-208), que la app fija.
 */
export function textoQr(
  direcciones: string[],
  puerto: number,
  codigo: string,
  nombre: string,
  certificado: string | null = null,
): string {
  const pc = direcciones.map((d) => `${d}:${puerto}`).join(',')
  const cert = certificado ? `&cert=${certificado}` : ''
  return `iridium://emparejar?pc=${encodeURIComponent(pc)}&codigo=${codigo}&nombre=${encodeURIComponent(nombre)}${cert}`
}

const aLaVista = (g: CelularGuardado): CelularEmparejado => ({
  nombre: g.nombre,
  modelo: g.modelo,
  emparejado: g.emparejado,
  visto: g.visto,
  cifrado: g.cifrado,
})

export class Celular {
  private servidor: ServidorCelular | null = null
  /** Contesta a la app que la busca en la red (T-209), mientras el servidor esté abierto. */
  private busqueda: Busqueda | null = null
  private abriendo: Promise<ServidorCelular> | null = null
  /** La huella del certificado con el que escucha el servidor (T-208); null sin certificado. */
  private huellaCertificado: string | null = null
  private codigo: CodigoVigente | null = null
  /** El QR para bajar la app a la vista (T-282): su código, hasta cuándo sirve y el APK que entrega. */
  private oferta: {
    codigo: string
    vence: number
    apk: ApkEnLaPc
    reloj: ReturnType<typeof setTimeout>
  } | null = null
  private vencimiento: ReturnType<typeof setTimeout> | null = null
  private guardado: CelularGuardado | null | undefined
  private red: { estado: EstadoRed; cuando: number } | null = null
  /** Lo que falló al abrir el servidor; se borra cuando sale bien. */
  private problema: string | null = null
  private vistoEscrito = 0
  /** Se quitó un celular con Iridium abierto: el servidor sigue hasta cerrar (ver arriba). */
  private quitado = false
  /** Los últimos envíos (respuestas e ideas) por su identificador, con lo que se contestó. */
  private readonly hechos = new Map<string, Promise<unknown>>()
  /** Lo que el celular dejó en cola en cada proyecto (T-267), por su ruta; se pierde al cerrar Iridium. */
  private readonly colas = new Map<string, ColaDeProyecto>()
  /** Los proyectos cuya IA trabajaba en el último cambio de su conversación: así se sabe cuándo termina el turno. */
  private readonly trabajan = new Set<string>()
  /** Los íconos ya achicados, por proyecto: se rehacen solo si cambia el de la ficha. */
  private readonly iconos = new Map<string, { de: string; chico: string | null }>()
  /** La vista de Diseño de cada proyecto, por un rato (`DISENO_VALE_MS`). */
  private readonly disenos = new Map<string, { hora: number; vista: Promise<VistaDiseno> }>()
  private readonly reloj: () => number
  private readonly azar: (n: number) => Uint8Array

  constructor(private readonly d: DependenciasCelular) {
    this.reloj = d.reloj ?? Date.now
    this.azar = d.azar ?? ((n) => randomBytes(n))
  }

  private async leerGuardado(): Promise<CelularGuardado | null> {
    if (this.guardado === undefined) this.guardado = await this.d.archivo.leer()
    return this.guardado
  }

  private async estadoRed(fresco: boolean): Promise<EstadoRed> {
    const ahora = this.reloj()
    if (!fresco && this.red && ahora - this.red.cuando < RED_VALE_MS) return this.red.estado
    const estado = await this.d.red.estado()
    this.red = { estado, cuando: ahora }
    return estado
  }

  /** El puerto en el que escucha (o va a escuchar) el servidor. */
  private puerto(): number {
    return this.servidor?.puerto ?? this.d.puerto
  }

  /** Lo que muestra Ajustes › Celular, mirando la red de nuevo. */
  async estado(): Promise<EstadoCelular> {
    return this.armarEstado(await this.estadoRed(true))
  }

  private async armarEstado(red: EstadoRed): Promise<EstadoCelular> {
    const guardado = await this.leerGuardado()
    const pc = red.tipo === 'conectada' ? red.nombre : null
    const direccion =
      red.tipo === 'conectada' && red.direcciones[0]
        ? direccionALaVista(red.direcciones[0], this.puerto())
        : null
    if (guardado) {
      const problema =
        red.tipo === 'sin-red'
          ? 'Esta PC no está conectada a una red: el celular la encuentra cuando estén en la misma Wi-Fi.'
          : this.problema
      return { tipo: 'emparejado', pc, direccion, celular: aLaVista(guardado), problema }
    }
    if (red.tipo !== 'conectada' || !direccion) return { tipo: 'sin-red' }
    if (this.codigo && this.reloj() < this.codigo.vence)
      return {
        tipo: 'emparejando',
        pc: red.nombre,
        direccion,
        codigo: this.codigo.codigo,
        vence: this.codigo.vence,
        qr: modulosQr(
          textoQr(red.direcciones, this.puerto(), this.codigo.codigo, red.nombre, this.huellaCertificado),
        ),
      }
    return { tipo: 'listo', pc: red.nombre, problema: this.problema }
  }

  private async avisarCambio(): Promise<void> {
    const red = this.red?.estado ?? (await this.estadoRed(true))
    this.d.alCambio(await this.armarEstado(red))
  }

  /** Al abrir Iridium: con un celular emparejado, el servidor. */
  async arrancar(): Promise<void> {
    if (await this.leerGuardado()) await this.abrir()
  }

  /** Abre el servidor (si no estaba). Lo que falla queda en `problema`. */
  private async abrir(): Promise<boolean> {
    try {
      await this.abrirServidor()
      this.problema = null
      return true
    } catch (e) {
      this.problema = `No se pudo abrir el servidor del celular: ${e instanceof Error ? e.message : String(e)}`
      this.d.registrar(this.problema)
      return false
    }
  }

  private abrirServidor(): Promise<ServidorCelular> {
    if (this.servidor) return Promise.resolve(this.servidor)
    if (!this.abriendo) {
      this.abriendo = (async () => {
        const cert = this.d.certificado ? await this.d.certificado() : null
        const s = await servirCelular(
          this.atiende(),
          this.d.puerto,
          this.d.red.escucha,
          this.reloj,
          cert ? { clave: cert.clave, certificado: cert.certificado } : undefined,
        )
        this.huellaCertificado = cert?.huella ?? null
        return s
      })()
        .then(async (s) => {
          this.servidor = s
          this.d.registrar(`Celular: escuchando en la red de la casa (puerto ${s.puerto})`)
          await this.abrirBusqueda(s.puerto)
          return s
        })
        .finally(() => {
          this.abriendo = null
        })
    }
    return this.abriendo
  }

  /** La búsqueda en la red, en el mismo puerto: si no se puede abrir, la app igual llega por la dirección conocida. */
  private async abrirBusqueda(puerto: number): Promise<void> {
    try {
      this.busqueda = await escucharBusquedas({
        puerto,
        escucha: this.d.red.escucha,
        direcciones: async () => {
          const red = await this.d.red.estado()
          return red.tipo === 'conectada' ? red.direcciones : []
        },
        contestar: (reto) => this.contestarBusqueda(reto),
        registrar: this.d.registrar,
        reloj: this.reloj,
      })
    } catch (e) {
      this.d.registrar(
        `Celular: no se pudo abrir la búsqueda en la red: ${e instanceof Error ? e.message : String(e)}`,
      )
    }
  }

  /**
   * Lo que contesta a quien la busca (T-209): el puerto, si está mostrando un código (y solo entonces su nombre) y,
   * con un celular emparejado, la prueba de que es su PC. Sin servidor, sin celular y sin código, no contesta.
   */
  async contestarBusqueda(reto: string): Promise<PcEncontrada | null> {
    if (!this.servidor) return null
    const guardado = await this.leerGuardado()
    const emparejando = this.codigo !== null && this.reloj() < this.codigo.vence
    if (!guardado && !emparejando) return null
    const red = emparejando ? await this.estadoRed(false) : null
    return {
      iridium: 'pc',
      v: 1,
      puerto: this.servidor.puerto,
      emparejando,
      nombre: red?.tipo === 'conectada' ? red.nombre : null,
      prueba: guardado ? pruebaDeHuella(guardado.huella, reto) : null,
    }
  }

  private async cerrarBusqueda(): Promise<void> {
    const b = this.busqueda
    this.busqueda = null
    await b?.cerrar()
  }

  /**
   * Sin celular y sin código, el servidor se cierra (al Cancelar y al cerrar Iridium; un código vencido o gastado lo
   * deja abierto, para que la app pueda decir «El código venció»). No después de Quitar (`quitado`): ese servidor sigue
   * contestando «no emparejado» hasta cerrar Iridium.
   */
  private async cerrarSiNoHaceFalta(): Promise<void> {
    if ((await this.leerGuardado()) || this.codigo || this.quitado || this.oferta) return
    const servidor = this.servidor
    this.servidor = null
    await this.cerrarBusqueda()
    await servidor?.cerrar()
  }

  /** Emparejar un celular: abre el servidor y muestra un código nuevo por cinco minutos. */
  async emparejar(): Promise<EstadoCelular> {
    if (await this.leerGuardado()) return this.estado()
    const red = await this.estadoRed(true)
    if (red.tipo !== 'conectada') return this.armarEstado(red)
    if (!(await this.abrir())) {
      await this.cerrarSiNoHaceFalta()
      return this.armarEstado(red)
    }
    this.codigo = codigoVigente(nuevoCodigo(this.azar), this.reloj())
    this.ponerVencimiento()
    return this.armarEstado(red)
  }

  private ponerVencimiento(): void {
    if (this.vencimiento) clearTimeout(this.vencimiento)
    if (!this.codigo) return
    this.vencimiento = setTimeout(
      () => {
        this.vencimiento = null
        this.codigo = null
        void this.avisarCambio()
      },
      Math.max(0, this.codigo.vence - this.reloj()),
    )
  }

  /**
   * Bajar la app con un QR (T-282, D-372): abre el servidor y muestra por diez minutos una dirección que entrega solo el
   * APK de Iridium, a la red de la casa. Uno por vez: si ya había uno, lo reemplaza.
   */
  async ofrecerApp(): Promise<OfertaAppCelular> {
    const red = await this.estadoRed(true)
    const ip = red.tipo === 'conectada' ? red.direcciones[0] : undefined
    if (!ip)
      return {
        tipo: 'no',
        motivo:
          'Esta PC no está en una red: conéctala a tu Wi-Fi o a tu router, y el celular a la misma Wi-Fi.',
      }
    let apk: ApkEnLaPc | null
    try {
      apk = (await this.d.apkParaBajar?.()) ?? null
    } catch (e) {
      return { tipo: 'no', motivo: `No se pudo traer la app: ${e instanceof Error ? e.message : String(e)}` }
    }
    if (!apk)
      return {
        tipo: 'no',
        motivo: 'Esta PC no tiene la app del celular para dar, ni la encontró en la Tienda.',
      }
    this.borrarOferta()
    if (!(await this.abrir())) {
      await this.cerrarSiNoHaceFalta()
      return { tipo: 'no', motivo: this.problema ?? 'No se pudo abrir el servidor del celular.' }
    }
    const codigo = Buffer.from(this.azar(8)).toString('hex')
    const vence = this.reloj() + OFERTA_APP_MS
    const reloj = setTimeout(() => {
      this.oferta = null
      void this.cerrarSiNoHaceFalta()
    }, OFERTA_APP_MS)
    reloj.unref?.()
    this.oferta = { codigo, vence, apk, reloj }
    this.d.registrar(`Celular: el QR para bajar Iridium ${apk.app.version}, por diez minutos`)
    const url = urlBajarApp(ip, this.puerto(), codigo, apk.app.version)
    return {
      tipo: 'ofreciendo',
      url,
      version: apk.app.version,
      bytes: apk.app.bytes,
      vence,
      qr: modulosQr(url),
    }
  }

  /** Deja de ofrecer la app: el QR ya no sirve (y, si nada más lo usa, el servidor se cierra). */
  async dejarDeOfrecer(): Promise<void> {
    this.borrarOferta()
    await this.cerrarSiNoHaceFalta()
  }

  private borrarOferta(): void {
    if (this.oferta) clearTimeout(this.oferta.reloj)
    this.oferta = null
  }

  /** Cancelar: borra el código. */
  async cancelar(): Promise<EstadoCelular> {
    this.borrarCodigo()
    await this.cerrarSiNoHaceFalta()
    return this.estado()
  }

  private borrarCodigo(): void {
    this.codigo = null
    if (this.vencimiento) clearTimeout(this.vencimiento)
    this.vencimiento = null
  }

  /** Quitar el celular: borra la huella y corta la conexión abierta. Vale al instante. */
  async quitar(): Promise<EstadoCelular> {
    const antes = await this.leerGuardado()
    this.guardado = null
    await this.d.archivo.guardar(null)
    this.servidor?.cortarEventos()
    if (antes) {
      this.quitado = true
      this.d.registrar(`Celular: quitado ${antes.nombre}`)
    }
    return this.estado()
  }

  /** Le avisa a la app abierta que algo cambió (los proyectos). */
  avisar(evento: EventoCelular): void {
    this.servidor?.avisar(evento)
  }

  /** Al cerrar Iridium. */
  async cerrar(): Promise<void> {
    this.borrarCodigo()
    this.borrarOferta()
    this.quitado = false
    await this.cerrarBusqueda()
    await this.servidor?.cerrar()
    this.servidor = null
  }

  /** Un envío se hace una vez: si llega de nuevo (la app reintentó), se contesta lo mismo. */
  private unaVez<T>(id: string, hacer: () => Promise<T>): Promise<T> {
    const antes = this.hechos.get(id)
    if (antes) return antes as Promise<T>
    const ahora = hacer()
    this.hechos.set(id, ahora)
    // Si falló de verdad (no un «no» de la PC), se puede volver a intentar.
    ahora.catch(() => this.hechos.delete(id))
    while (this.hechos.size > PEDIDOS_RECORDADOS) {
      const primero = this.hechos.keys().next().value
      if (primero === undefined) break
      this.hechos.delete(primero)
    }
    return ahora
  }

  private async tarjeta(id: string): Promise<TarjetaProyecto | null> {
    const lista = await this.d.proyectos()
    return (lista.tipo === 'lista' && lista.proyectos.find((x) => idDeProyecto(x.ruta) === id)) || null
  }

  /**
   * De quién es una conversación: un proyecto o el chat general (T-320). Lo demás del celular (preguntas, frentes,
   * Diseño…) pregunta por `tarjeta`: el chat general no es un proyecto.
   */
  private async conConversacion(id: string): Promise<{ t: TarjetaProyecto; general: boolean } | null> {
    const lista = await this.d.proyectos()
    const ideas = lista.iridium.ideas
    if (ideas && idDeProyecto(ideas.ruta) === id) return { t: ideas, general: true }
    const t = lista.tipo === 'lista' && lista.proyectos.find((x) => idDeProyecto(x.ruta) === id)
    return t ? { t, general: false } : null
  }

  /**
   * Las apps de Android de tus proyectos (T-236), por nombre: las de los proyectos sin archivar que dejaron un APK en
   * `.iridium/apk/`, menos la del celular mismo (se pone al día por su lado, AN-I4). Con `id`, solo ese proyecto.
   */
  private async apps(id?: string): Promise<{ app: AppDeProyecto; ruta: string }[]> {
    const deProyectos = await this.appsDeProyectos(id)
    const mandadas = await this.appsMandadas(id)
    // Una app que es de un proyecto tuyo y además la mandaste desde la Tienda se ve una vez: la de tu proyecto.
    const paquetes = new Set(deProyectos.map((x) => x.app.paquete))
    return [...deProyectos, ...mandadas.filter((x) => !paquetes.has(x.app.paquete))].sort((a, b) =>
      a.app.nombre.localeCompare(b.app.nombre, 'es'),
    )
  }

  /** Las apps de Android que mandaste desde la Tienda (D-338), con su id de `idDeMandada`. Con `id`, solo esa. */
  private async appsMandadas(id?: string): Promise<{ app: AppDeProyecto; ruta: string }[]> {
    const leer = this.d.mandadas
    if (!leer) return []
    const todas = await leer().catch(() => [])
    return todas
      .filter((m) => m.paquete !== PAQUETE_IRIDIUM)
      .map((m) => ({
        app: {
          id: idDeMandada(m.id),
          nombre: m.nombre,
          inicial: (m.nombre.trim()[0] ?? '?').toLocaleUpperCase('es'),
          icono: m.icono ? this.icono(`tienda:${m.id}`, m.icono) : null,
          paquete: m.paquete,
          version: m.version,
          codigo: m.codigo,
          bytes: m.bytes,
          sha256: m.sha256,
        },
        ruta: m.ruta,
      }))
      .filter((x) => id === undefined || x.app.id === id)
  }

  private async appsDeProyectos(id?: string): Promise<{ app: AppDeProyecto; ruta: string }[]> {
    const leer = this.d.apks
    if (!leer) return []
    const lista = await this.d.proyectos()
    if (lista.tipo !== 'lista') return []
    const tarjetas = lista.proyectos.filter(
      (t) => !t.archivado && (id === undefined || idDeProyecto(t.ruta) === id),
    )
    const leidas = await Promise.all(
      tarjetas.map(async (t) => ({ t, apk: await leer(t.ruta).catch(() => null) })),
    )
    return leidas
      .filter((x): x is { t: TarjetaProyecto; apk: ApkDeProyecto } => x.apk !== null)
      .filter((x) => x.apk.ficha.paquete !== PAQUETE_IRIDIUM)
      .map(({ t, apk }) => ({ app: appDeProyecto(t, apk, this.icono), ruta: apk.ruta }))
  }

  /**
   * Los avisos para el celular (AN-I3, D-360): las preguntas que frenan, lo que terminó el avance solo y los APK listos.
   * `instalada`: el número de versión de la app que tiene el celular, para avisar una más nueva; null si no lo dijo.
   */
  private async avisos(instalada: number | null): Promise<AvisosCelular> {
    const lista = await this.d.proyectos()
    if (lista.tipo !== 'lista') throw new Error('sin la lista de proyectos')
    const conFreno = lista.proyectos.filter((t) => !t.archivado && t.preguntas.frenan > 0)
    const [leidas, avance, apps, appIridium] = await Promise.all([
      Promise.all(conFreno.map(async (t) => [t.ruta, await this.d.preguntas(t.ruta)] as const)),
      this.avance(),
      this.appsDeProyectos().catch(() => []),
      this.d.app?.leer().catch(() => null) ?? Promise.resolve(null),
    ])
    return {
      avisos: avisosCelular({
        lista,
        preguntas: new Map(leidas),
        avance,
        papelera: this.d.papelera?.() ?? [],
        apps: apps.map((x) => x.app),
        appIridium: appIridium?.app ?? null,
        instalada,
      }),
    }
  }

  /** Las vistas previas de los sitios que citan estas preguntas (T-250), con la espera de `vistasConEspera`. */
  private async vistas(ps: PendientesProyecto[]): Promise<VistasParaCelular> {
    const sitio = this.d.sitio
    return sitio ? vistasConEspera(sitiosDePreguntas(ps), sitio) : new Map()
  }

  /** El ícono achicado de un proyecto, guardado mientras el de la ficha no cambie (T-241). */
  private readonly icono = (ruta: string, icono: string): string | null => {
    const achicar = this.d.achicarIcono
    if (!achicar) return null
    const visto = this.iconos.get(ruta)
    if (visto?.de === icono) return visto.chico
    let chico: string | null = null
    try {
      chico = achicar(icono)
    } catch (e) {
      this.d.registrar(`Celular: no se pudo achicar un ícono: ${e instanceof Error ? e.message : String(e)}`)
    }
    this.iconos.set(ruta, { de: icono, chico })
    return chico
  }

  /** Lo que avanza solo; si no se pudo leer, nada (la grilla se muestra igual). */
  private async avance(): Promise<AvanceParaCelular> {
    if (!this.d.avance) return SIN_AVANCE
    try {
      return await this.d.avance()
    } catch (e) {
      this.d.registrar(
        `Celular: no se pudo leer el avance solo: ${e instanceof Error ? e.message : String(e)}`,
      )
      return SIN_AVANCE
    }
  }

  /** Un proyecto por dentro, con su avance solo si se puede manejar (T-320). */
  private async abierto(t: TarjetaProyecto): Promise<ProyectoAbierto> {
    const manejar = puedeAvanzar(t) ? this.d.manejarAvance : undefined
    const [p, a, avance] = await Promise.all([
      this.d.preguntas(t.ruta),
      this.avance(),
      manejar?.estado(t.ruta),
    ])
    return proyectoAbierto(t, p, a, this.icono, avance, this.ofreceFrentes(t))
  }

  private ofreceFrentes(t: TarjetaProyecto): boolean {
    return this.d.frentes !== undefined && t.framework !== null
  }

  /** Los frentes de un proyecto con su camino (T-320); null si no está o la PC no los ofrece. */
  private async frentes(id: string): Promise<FrentesCelular | null> {
    const t = await this.tarjeta(id)
    return t && this.ofreceFrentes(t) ? ((await this.d.frentes?.(t.ruta)) ?? null) : null
  }

  /** Prender, apagar o frenar el avance solo de un proyecto (T-320); null si no está o no se maneja desde acá. */
  private async manejarAvance(id: string, accion: PedidoAvance['accion']): Promise<ResultadoAvance | null> {
    const manejar = this.d.manejarAvance
    const t = manejar ? await this.tarjeta(id) : null
    if (!manejar || !t || !puedeAvanzar(t)) return null
    try {
      let frenados = 0
      if (accion === 'frenar') frenados = await manejar.frenar(t.ruta)
      else await manejar.prender(t.ruta, accion === 'prender')
      const que = accion === 'frenar' ? `frenó ${frenados}` : accion === 'prender' ? 'prendió' : 'apagó'
      this.d.registrar(`Celular: ${que} en el avance solo de ${t.nombre}`)
      return { tipo: 'hecho', proyecto: await this.abierto(t), frenados }
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : String(e)
      this.d.registrar(`Celular: no se pudo ${accion} el avance solo de ${t.nombre}: ${mensaje}`)
      return { tipo: 'no', mensaje }
    }
  }

  /** Le dice al celular que una respuesta puede llevar fotos (T-320). */
  private readonly conFotos = (q: PreguntaEntera): PreguntaEntera =>
    this.d.pegar ? { ...q, puedeFotos: true } : q

  private async responder(
    id: string,
    codigo: string,
    p: PedidoRespuesta,
  ): Promise<ResultadoRespuesta | null> {
    const t = await this.tarjeta(id)
    if (!t) return null
    const fotos = p.fotos ?? []
    const leidas = await this.d.preguntas(t.ruta)
    const q = leidas.tipo === 'ok' ? leidas.pendientes.find((x) => x.codigo === codigo) : undefined
    // El archivo que no cuenta solo se pisa si el usuario lo vio y lo pidió (T-338). Una app de antes no lo muestra.
    const archivo = q ? sinContarCelular(q) : null
    if (archivo && !(p.reemplaza && p.huella === q?.huella)) return noSePisa(archivo)
    // El que se iba a reemplazar ya no está: no hay nada que pisar.
    const huella = p.reemplaza && q?.huella === '' ? '' : p.huella
    const imagenes = p.sinLasDeAntes ? [] : [...(q?.borrador.imagenes ?? [])]
    // Si la respuesta cambió desde que el celular la leyó, no se va a guardar: sus fotos tampoco.
    if (fotos.length > 0 && q?.huella === huella) {
      if (!this.d.pegar) return { tipo: 'no', motivo: 'error', mensaje: 'esta Iridium no recibe fotos' }
      for (const f of fotos) {
        const g = await this.d.pegar(t.ruta, codigo, f)
        if (g.tipo === 'error') return { tipo: 'no', motivo: 'error', mensaje: g.mensaje }
        imagenes.push(g.ruta)
      }
    }
    const r = await this.d.responder(t.ruta, {
      codigo,
      borrador: { ...p.borrador, imagenes },
      huella,
      forzar: false,
      provisional: p.provisional === true,
    })
    switch (r.tipo) {
      case 'guardado':
        this.d.registrar(`Celular: respondida ${codigo} de ${t.nombre}`)
        return {
          tipo: 'guardada',
          pregunta: preguntaEntera(
            t,
            r.pendiente,
            await this.vistas([{ tipo: 'ok', ruta: t.ruta, pendientes: [r.pendiente] }]),
          ),
        }
      case 'cambio': {
        const recien = sinContarCelular(r.pendiente)
        if (recien) return noSePisa(recien)
        // Si lo guardado es lo mismo que manda, es este envío que ya había llegado (la PC se cerró en el medio).
        const enPc = preguntaEntera(t, r.pendiente)
        if (
          enPc.estado === 'respondida' &&
          mismoBorrador(enPc.borrador, p.borrador) &&
          (enPc.imagenes ?? 0) >= fotos.length
        )
          return { tipo: 'guardada', pregunta: enPc }
        return { tipo: 'no', motivo: 'ya-respondida' }
      }
      case 'procesada':
        return { tipo: 'no', motivo: 'ya-procesada' }
      case 'no-esta':
        return { tipo: 'no', motivo: 'no-esta' }
      default:
        return { tipo: 'no', motivo: 'error', mensaje: r.mensaje }
    }
  }

  /** La carpeta de un lugar de ideas del celular: un proyecto o las sueltas (null); undefined si no está. */
  private async lugarDeIdeas(id: string): Promise<{ ruta: string | null; nombre: string } | undefined> {
    if (id === 'sueltas') return { ruta: null, nombre: 'las ideas sueltas' }
    const t = await this.tarjeta(id)
    return t ? { ruta: t.ruta, nombre: t.nombre } : undefined
  }

  private async listaDeIdeas(id: string): Promise<IdeasCelular | null> {
    const l = await this.lugarDeIdeas(id)
    if (!l) return null
    const r = ideasCelular(await this.d.ideas(l.ruta))
    return this.d.idea ? { ...r, seAbren: true } : r
  }

  /** La idea de ese código, como la ve la PC; null si ya no está. */
  private async buscarIdea(ruta: string | null, codigo: string): Promise<IdeaVista | null> {
    const r = await this.d.ideas(ruta)
    if (r.tipo === 'error') throw new Error(r.mensaje)
    return (r.tipo === 'ok' && r.ideas.find((i) => i.codigo === codigo)) || null
  }

  /** Una idea entera (T-320), con sus fotos achicadas; sin `fotos`, solo lo escrito. */
  private async idea(id: string, codigo: string, fotos = true): Promise<IdeaEntera | null> {
    const abrir = this.d.idea
    const l = abrir ? await this.lugarDeIdeas(id) : undefined
    if (!abrir || !l) return null
    const i = await this.buscarIdea(l.ruta, codigo)
    if (!i) return null
    const nota =
      i.de === 'usuario' ? await abrir.nota(l.ruta, codigo) : { tipo: 'ok' as const, texto: '', imagenes: {} }
    if (nota.tipo === 'error') throw new Error(nota.mensaje)
    const imagenes = fotos
      ? Object.fromEntries(Object.entries(nota.imagenes).map(([r, url]) => [r, abrir.achicar?.(url) ?? url]))
      : {}
    return ideaEntera(i, nota.texto, imagenes)
  }

  /** Aprobar, rechazar, decir por qué o comentar (T-320), como desde Ideas de la PC. */
  private async decidirIdea(
    id: string,
    codigo: string,
    p: PedidoDecidirIdea,
  ): Promise<ResultadoDecidirIdea | null> {
    const abrir = this.d.idea
    const l = abrir ? await this.lugarDeIdeas(id) : undefined
    if (!abrir || !l) return null
    const i = await this.buscarIdea(l.ruta, codigo)
    if (!i) return { tipo: 'no', motivo: 'no-esta', mensaje: 'esa idea ya no está en tu PC' }
    const comoQuedo = async () => (await this.idea(id, codigo, false)) ?? undefined
    let r: ResultadoIdea = { tipo: 'ok', codigo }
    if (p.accion === 'estado') {
      // Ya está así: es este envío que había llegado, o la misma decisión tomada en la PC.
      if (i.estado !== p.estado) {
        const idea = await comoQuedo()
        if (i.estado !== p.visto)
          return {
            tipo: 'no',
            motivo: 'cambio',
            mensaje: 'la idea cambió en la PC',
            ...(idea ? { idea } : {}),
          }
        r = await abrir.estado(l.ruta, codigo, ESTADO_EN_TRABAJO[p.estado])
      }
    } else if (p.accion === 'motivo') r = await abrir.motivo(l.ruta, codigo, p.motivo)
    else {
      // El mismo comentario al final es este envío que ya había llegado (la PC se cerró en el medio).
      const ultimo = comentariosDe(i.texto).at(-1)
      const repetido = ultimo?.de === 'usuario' && ultimo.texto === p.texto.replace(/\s+/g, ' ').trim()
      if (!repetido) r = await abrir.comentar(l.ruta, codigo, p.texto)
    }
    const idea = await comoQuedo()
    if (r.tipo === 'error')
      return { tipo: 'no', motivo: 'error', mensaje: r.mensaje, ...(idea ? { idea } : {}) }
    if (!idea) return { tipo: 'no', motivo: 'no-esta', mensaje: 'esa idea ya no está en tu PC' }
    const que = p.accion === 'comentar' ? 'comentada' : p.accion === 'motivo' ? 'con su motivo' : idea.estado
    this.d.registrar(`Celular: ${codigo} de ${l.nombre}, ${que}`)
    return { tipo: 'hecha', idea }
  }

  private async anotar(p: PedidoIdea): Promise<ResultadoIdeaCelular> {
    const t = p.proyecto === null ? null : await this.tarjeta(p.proyecto)
    if (p.proyecto !== null && !t)
      return { tipo: 'no', motivo: 'no-esta', mensaje: 'ese proyecto ya no está en tu PC' }
    const r = await this.d.anotar(t?.ruta ?? null, p.texto, p.fotos)
    if (r.tipo === 'error') return { tipo: 'no', motivo: 'error', mensaje: r.mensaje }
    const codigo = r.tipo === 'enlace' ? r.resultado.enlace.id : r.codigo
    this.d.registrar(`Celular: anotada ${codigo} en ${t?.nombre ?? 'las ideas sueltas'}`)
    return { tipo: 'anotada', codigo }
  }

  /**
   * De quién es la conversación que pide el celular: la del proyecto o, con `frente`, la de su copia en paralelo
   * (T-320). null si el proyecto no está, el frente ya no trabaja aparte o la PC no la ofrece.
   */
  private async lugarDeConversacion(id: string, frente: string | null): Promise<LugarDeConversacion | null> {
    const conv = this.d.conversacion
    const de = conv ? await this.conConversacion(id) : null
    if (!conv || !de) return null
    const { t, general } = de
    if (frente === null)
      return { t, ruta: t.ruta, nombre: general ? 'el chat general' : t.nombre, frente: null, general }
    if (general) return null
    const f = (await conv.frentes?.(t.ruta))?.find((x) => x.clave === frente)
    return f
      ? {
          t,
          ruta: f.carpeta,
          nombre: `${t.nombre} › ${f.nombre}`,
          frente: { clave: f.clave, nombre: f.nombre },
          general: false,
        }
      : null
  }

  /** La conversación de un proyecto, o de un frente en paralelo, para el celular (T-267); null si no está. */
  private async conversacion(id: string, frente: string | null): Promise<ConversacionCelular | null> {
    const l = await this.lugarDeConversacion(id, frente)
    return l && this.d.conversacion
      ? this.armarConversacion(l, await this.d.conversacion.abrir(l.ruta))
      : null
  }

  /** Lo que nombra la IA en una conversación (T-322): solo de la carpeta de esa conversación. */
  private async imagenDelChat(
    id: string,
    frente: string | null,
    cual: string,
    tam: 'mini' | 'entera',
  ): Promise<ImagenMaquetaCelular | null> {
    const pedir = this.d.conversacion?.imagen
    const l = pedir ? await this.lugarDeConversacion(id, frente) : null
    return pedir && l ? { imagen: await pedir(l.ruta, cual, tam).catch(() => null) } : null
  }

  private async armarConversacion(
    l: LugarDeConversacion,
    c: ConversacionProyecto,
  ): Promise<ConversacionCelular> {
    const cola = this.colas.get(l.ruta)
    const vista: EnColaCelular[] = (cola?.mensajes ?? []).map((m) => ({
      id: m.id,
      texto: m.texto,
      fotos: m.fotos.length,
    }))
    const ia = await this.d.conversacion?.ia?.(l.ruta, c)
    const uso = this.d.conversacion?.uso?.()
    const avance = await this.avance()
    const tambien = l.general || l.frente ? null : tambienTrabaja(l.t.ruta, avance)
    return conversacionCelular(
      l.general ? generalCelular(l.t, avance) : proyectoCelular(l.t, avance, this.icono),
      c,
      vista,
      cola?.frenada ?? false,
      {
        ...(ia ? { ia } : {}),
        ...(uso ? { uso } : {}),
        ...(l.frente ? { frente: l.frente } : {}),
        ...(tambien ? { tambien } : {}),
      },
    )
  }

  /** La vista de Diseño de un proyecto, la misma de hace un rato si la hay. */
  private vistaDiseno(d: DisenoParaCelular, ruta: string, nueva = false): Promise<VistaDiseno> {
    const ya = this.disenos.get(ruta)
    if (!nueva && ya && this.reloj() - ya.hora < DISENO_VALE_MS) return ya.vista
    const vista = d.vista(ruta)
    this.disenos.set(ruta, { hora: this.reloj(), vista })
    vista.catch(() => this.disenos.delete(ruta))
    return vista
  }

  /** Las maquetas de un proyecto para el celular (T-274); null si el proyecto no está o la PC no las ofrece. */
  private async diseno(id: string): Promise<DisenoCelular | null> {
    const d = this.d.diseno
    const t = d ? await this.tarjeta(id) : null
    if (!d || !t) return null
    return disenoCelular(await this.vistaDiseno(d, t.ruta, true))
  }

  /** Una maqueta dibujada (T-274): solo una de la tabla de Pantallas del proyecto o una de sus versiones. */
  private async imagenMaqueta(
    id: string,
    archivo: string,
    tam: 'mini' | 'entera',
  ): Promise<ImagenMaquetaCelular | null> {
    const d = this.d.diseno
    const t = d ? await this.tarjeta(id) : null
    if (!d || !t) return null
    const m = maquetaDeArchivo(await this.vistaDiseno(d, t.ruta), archivo)
    if (!m) return null
    return { imagen: await d.imagen(t.ruta, m.archivo, m.huella, tam).catch(() => null) }
  }

  /** Las conversaciones guardadas del proyecto para el reloj (T-267); null si el proyecto no está o la PC no las da. */
  private async anteriores(id: string): Promise<AnterioresCelular | null> {
    const conv = this.d.conversacion
    const de = conv?.lista ? await this.conConversacion(id) : null
    if (!conv?.lista || !de) return null
    const { t, general } = de
    const [lista, actual, frentes] = await Promise.all([
      conv.lista(t.ruta),
      conv.abrir(t.ruta),
      general ? undefined : conv.frentes?.(t.ruta),
    ])
    return {
      conversaciones: anterioresCelular(lista, actual.id),
      // La carpeta de la copia no viaja: se la pide por la clave del frente.
      ...(frentes ? { frentes: frentes.map(({ carpeta: _, ...f }) => f) } : {}),
    }
  }

  /** Otra conversación del proyecto, para leerla (T-267); null si el proyecto o la conversación no están. */
  private async leida(id: string, conversacion: string): Promise<LeidaCelular | null> {
    const conv = this.d.conversacion
    const de = conv?.leer ? await this.conConversacion(id) : null
    if (!conv?.leer || !de) return null
    const l = await conv.leer(de.t.ruta, conversacion)
    return l ? leidaCelular(l, conv.elegir !== undefined) : null
  }

  /** Mandar, Continuar, Detener o la cola, desde el celular (T-267). */
  private async conversar(
    id: string,
    frente: string | null,
    p: PedidoConversacion,
  ): Promise<ResultadoConversacion | null> {
    const conv = this.d.conversacion
    if (!conv) return { tipo: 'no', motivo: 'error', mensaje: 'esta Iridium no ofrece la conversación' }
    const l = await this.lugarDeConversacion(id, frente)
    if (!l) return null
    const no = (mensaje: string): ResultadoConversacion => ({ tipo: 'no', motivo: 'error', mensaje })
    try {
      const { ruta, nombre } = l
      const aqui = l.general ? 'el chat general' : 'este proyecto'
      const antes = await conv.abrir(ruta)
      const trabaja = antes.ficha?.estado === 'trabajando'
      switch (p.accion) {
        case 'detener':
          if (trabaja) {
            await conv.detener(ruta)
            this.d.registrar(`Celular: detuvo a la IA en ${nombre}`)
          }
          break
        case 'sacar': {
          const cola = this.colas.get(ruta)
          if (cola) {
            cola.mensajes = cola.mensajes.filter((m) => m.id !== p.cola)
            if (cola.mensajes.length === 0) this.colas.delete(ruta)
          }
          break
        }
        case 'mandar-cola':
          if (!trabaja) await this.mandarCola(ruta, nombre)
          break
        case 'ajustar':
          if (!conv.ajustar || !p.ajuste) return no('esta Iridium no cambia el modelo desde el celular')
          await conv.ajustar(ruta, p.ajuste)
          this.d.registrar(`Celular: cambió el modelo en ${nombre}`)
          break
        case 'elegir': {
          if (!conv.elegir || !p.conversacion || l.frente)
            return no('esa conversación no se puede seguir desde el celular')
          if (trabaja) return no(`la IA está trabajando en ${aqui}; se puede cuando termine`)
          // Lo que quedó en cola es para la conversación que lo recibió: en otra no tendría sentido.
          if (this.colas.get(ruta)?.mensajes.length)
            return no('quedó un mensaje en cola en la de ahora; mándalo o sácalo antes')
          if (!(await conv.elegir(ruta, p.conversacion)))
            return no('ya no está en la PC, o la IA todavía espera algo en la de ahora')
          this.d.registrar(`Celular: siguió otra conversación en ${nombre}`)
          break
        }
        case 'enviar': {
          // Una nueva no corta un turno ni va a la cola: esa cola es de la conversación que trabaja (T-320).
          if (p.nueva && trabaja)
            return no(`la IA empezó a trabajar en ${aqui}; la nueva se puede cuando termine`)
          if (p.nueva && l.frente) return no('en un frente en paralelo se sigue la misma conversación')
          // El chat general no tiene un próximo paso: vacío no es Continuar (como en la PC).
          if (l.general && !p.texto?.trim() && !p.fotos?.length) return no('escribe algo para mandarle')
          const fotos: string[] = []
          for (const f of p.fotos ?? []) {
            const guardada = await conv.foto(f)
            if (!guardada) return no('una de las fotos no es una imagen')
            fotos.push(guardada)
          }
          const mensaje: MensajeEnCola = { id: p.pedido, texto: p.texto?.trim() ?? '', fotos }
          if (trabaja) {
            // Con la IA trabajando, no se mete en su turno: espera a que termine, como «Poner en cola» de la PC.
            if (!mensaje.texto && fotos.length === 0) break
            const cola = this.colas.get(ruta) ?? { mensajes: [], frenada: false }
            cola.mensajes.push(mensaje)
            this.colas.set(ruta, cola)
            this.trabajan.add(ruta)
            this.d.registrar(`Celular: un mensaje en cola para ${nombre}`)
            break
          }
          // Lo que quedó en cola de un turno cortado sale junto con lo nuevo, antes.
          const previos = this.colas.get(ruta)?.mensajes ?? []
          this.colas.delete(ruta)
          const pedido = juntarCola([...previos, mensaje])
          await conv.seguir(
            ruta,
            p.nueva ? { ...pedido, nueva: true } : pedido,
            p.nueva ? p.ajuste : undefined,
          )
          this.trabajan.add(ruta)
          this.d.registrar(
            `Celular: ${p.nueva ? 'conversación nueva, ' : ''}${mensaje.texto || fotos.length || previos.length ? 'le escribió' : 'Continuar'} a la IA en ${nombre}`,
          )
          break
        }
      }
      return { tipo: 'hecho', conversacion: await this.armarConversacion(l, await conv.abrir(ruta)) }
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : String(e)
      this.d.registrar(`Celular: no se pudo ${p.accion} en la conversación de ${l.nombre}: ${mensaje}`)
      return { tipo: 'no', motivo: 'error', mensaje }
    }
  }

  /** Manda lo que quedó en la cola del celular en un proyecto, todo junto en un mensaje. */
  private async mandarCola(ruta: string, nombre: string): Promise<void> {
    const conv = this.d.conversacion
    const cola = this.colas.get(ruta)
    if (!conv || !cola || cola.mensajes.length === 0) return
    this.colas.delete(ruta)
    try {
      await conv.seguir(ruta, juntarCola(cola.mensajes))
      this.trabajan.add(ruta)
      this.d.registrar(`Celular: salió lo de la cola en ${nombre}`)
    } catch (e) {
      // No salió: vuelve a la cola, frenada, para mandarlo o sacarlo desde el celular.
      this.colas.set(ruta, { mensajes: cola.mensajes, frenada: true })
      this.d.registrar(
        `Celular: no salió lo de la cola en ${nombre}: ${e instanceof Error ? e.message : String(e)}`,
      )
    }
  }

  /**
   * Cambió la conversación de un proyecto (lo llama quien arma Iridium con cada cambio de la ventana): si terminó el
   * turno bien, sale lo que el celular dejó en cola; si se cortó (Detener o un error), queda frenado.
   */
  alCambioConversacion(c: CambioConversacion): void {
    const trabajaba = this.trabajan.has(c.ruta)
    if (c.ficha?.estado === 'trabajando') {
      this.trabajan.add(c.ruta)
      return
    }
    const fin = finDelTurno(trabajaba, c)
    if (fin === null) return
    this.trabajan.delete(c.ruta)
    const cola = this.colas.get(c.ruta)
    if (!cola || cola.mensajes.length === 0) return
    if (fin === 'cortado') {
      cola.frenada = true
      return
    }
    if (cola.frenada) return
    void this.nombreDeRuta(c.ruta).then((nombre) => this.mandarCola(c.ruta, nombre))
  }

  /** De quién es una carpeta, para el registro. */
  private async nombreDeRuta(ruta: string): Promise<string> {
    const lista = await this.d.proyectos().catch(() => null)
    if (lista?.iridium.ideas?.ruta === ruta) return 'el chat general'
    const t = lista?.tipo === 'lista' ? lista.proyectos.find((x) => x.ruta === ruta) : undefined
    return t?.nombre ?? 'un proyecto'
  }

  /** Cuándo llegó cada error de la app en la última hora (T-226). */
  private errores: number[] = []

  /** Lo que falló en la app del celular, al registro del día; pasado el tope por hora, se avisa una vez y nada más. */
  private async errorDeLaApp(p: PedidoError): Promise<ResultadoErrorCelular> {
    const ahora = this.reloj()
    this.errores = this.errores.filter((t) => ahora - t < 60 * 60_000)
    if (this.errores.length >= ERRORES_POR_HORA) {
      if (this.errores.length === ERRORES_POR_HORA) {
        this.errores.push(ahora)
        this.d.registrar(
          `Celular: la app mandó más de ${ERRORES_POR_HORA} errores en una hora; los que siguen no se anotan`,
        )
      }
      return { tipo: 'de-mas' }
    }
    this.errores.push(ahora)
    const g = await this.leerGuardado()
    this.d.registrar(lineaDeErrorCelular(p, g?.nombre ?? 'el celular', ahora))
    return { tipo: 'anotado' }
  }

  private atiende(): AtiendeCelular {
    return {
      autorizado: async (clave, cifrado) => {
        const g = await this.leerGuardado()
        if (!g || !claveValida(clave, g.huella)) return false
        if (cifrado && !g.cifrado) await this.anotarCifrado(g)
        else await this.anotarVisto(g)
        return true
      },
      sinCifrarPermitido: async () => !(await this.leerGuardado())?.cifrado,
      emparejar: async (p, cifrado) => {
        if (await this.leerGuardado()) return { tipo: 'no', motivo: 'ya-hay-celular' }
        const r = probarCodigo(this.codigo, p.codigo, this.reloj())
        if (r.tipo !== 'ok') {
          this.codigo = r.queda
          if (!this.codigo) {
            this.borrarCodigo()
            void this.avisarCambio()
          }
          return { tipo: 'no', motivo: r.tipo }
        }
        this.borrarCodigo()
        const clave = Buffer.from(this.azar(BYTES_CLAVE)).toString('base64url')
        const ahora = new Date(this.reloj()).toISOString()
        const nuevo: CelularGuardado = {
          nombre: p.nombre,
          modelo: p.modelo?.trim() || null,
          huella: huellaDeClave(clave),
          emparejado: ahora,
          visto: ahora,
          cifrado,
        }
        await this.d.archivo.guardar(nuevo)
        this.guardado = nuevo
        this.vistoEscrito = this.reloj()
        this.d.registrar(`Celular: emparejado ${nuevo.nombre}${cifrado ? ' (cifrado)' : ' (sin cifrar)'}`)
        void this.avisarCambio()
        const red = await this.estadoRed(false)
        return { tipo: 'ok', respuesta: { clave, pc: red.tipo === 'conectada' ? red.nombre : null } }
      },
      yo: async (): Promise<Yo> => {
        const red = await this.estadoRed(false)
        return {
          pc: red.tipo === 'conectada' ? red.nombre : null,
          version: this.d.version,
          celular: (await this.leerGuardado())?.nombre ?? '',
        }
      },
      app: async () => (await this.d.app?.leer()) ?? null,
      apkParaBajar: async (codigo) => {
        const o = this.oferta
        return o && o.codigo === codigo && this.reloj() < o.vence ? o.apk : null
      },
      apps: async () => ({ apps: (await this.apps()).map((x) => x.app) }),
      avisos: (instalada) => this.avisos(instalada),
      apkDeProyecto: async (id) => (await this.apps(id)).find((x) => x.app.id === id) ?? null,
      proyectos: async () => {
        const [lista, a] = await Promise.all([this.d.proyectos(), this.avance()])
        return proyectosCelular(lista, a, this.icono, this.d.conversacion !== undefined)
      },
      proyecto: async (id) => {
        const t = await this.tarjeta(id)
        return t ? this.abierto(t) : null
      },
      manejarAvance: (id, p) => this.unaVez(p.pedido, () => this.manejarAvance(id, p.accion)),
      bandeja: async () => {
        const lista = await this.d.proyectos()
        const con =
          lista.tipo === 'lista'
            ? lista.proyectos.filter(
                (t) => !t.archivado && t.preguntas.sinResponder + t.preguntas.respondidas > 0,
              )
            : []
        const leidas = await Promise.all(con.map(async (t) => ({ t, p: await this.d.preguntas(t.ruta) })))
        const vistas = await this.vistas(leidas.map((x) => x.p))
        const todas = leidas.flatMap(({ t, p }) => preguntasEnteras(t, p, vistas))
        return { preguntas: ordenBandeja(todas).map(this.conFotos) }
      },
      pregunta: async (id, codigo) => {
        const t = await this.tarjeta(id)
        if (!t) return null
        const p = await this.d.preguntas(t.ruta)
        const q = preguntasEnteras(t, p, await this.vistas([p])).find((x) => x.codigo === codigo)
        return q ? this.conFotos(q) : null
      },
      responder: (id, codigo, p) => this.unaVez(p.pedido, () => this.responder(id, codigo, p)),
      ideas: (id) => this.listaDeIdeas(id),
      idea: (id, codigo) => this.idea(id, codigo),
      decidirIdea: (id, codigo, p) => this.unaVez(p.pedido, () => this.decidirIdea(id, codigo, p)),
      anotar: (p) => this.unaVez(p.pedido, () => this.anotar(p)),
      conversacion: (id, frente) => this.conversacion(id, frente),
      imagenDelChat: (id, frente, cual, tam) => this.imagenDelChat(id, frente, cual, tam),
      anteriores: (id) => this.anteriores(id),
      leida: (id, conversacion) => this.leida(id, conversacion),
      frentes: (id) => this.frentes(id),
      diseno: (id) => this.diseno(id),
      imagenMaqueta: (id, archivo, tam) => this.imagenMaqueta(id, archivo, tam),
      conversar: (id, frente, p) => this.unaVez(p.pedido, () => this.conversar(id, frente, p)),
      errorDeLaApp: (p) => this.unaVez(p.pedido, () => this.errorDeLaApp(p)),
      registrar: (t) => this.d.registrar(t),
    }
  }

  /**
   * El celular habló cifrado por primera vez (una app que se puso al día, T-208): desde ahora la PC no lo atiende sin
   * cifrar. Se escribe en el acto, no como lo visto.
   */
  private async anotarCifrado(g: CelularGuardado): Promise<void> {
    g.cifrado = true
    g.visto = new Date(this.reloj()).toISOString()
    this.vistoEscrito = this.reloj()
    try {
      if (this.guardado === g) await this.d.archivo.guardar(g)
      this.d.registrar(`Celular: ${g.nombre} habla cifrado; ya no se lo atiende sin cifrar`)
      void this.avisarCambio()
    } catch (e) {
      this.d.registrar(
        `Celular: no se pudo anotar que habla cifrado: ${e instanceof Error ? e.message : String(e)}`,
      )
    }
  }

  private async anotarVisto(g: CelularGuardado): Promise<void> {
    const ahora = this.reloj()
    g.visto = new Date(ahora).toISOString()
    if (ahora - this.vistoEscrito < VISTO_CADA_MS) return
    this.vistoEscrito = ahora
    try {
      // Si lo quitaron mientras tanto, no se vuelve a escribir.
      if (this.guardado === g) await this.d.archivo.guardar(g)
      void this.avisarCambio()
    } catch (e) {
      this.d.registrar(
        `Celular: no se pudo anotar la última vez: ${e instanceof Error ? e.message : String(e)}`,
      )
    }
  }
}
