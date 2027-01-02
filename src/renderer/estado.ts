// Estado de la ventana (Zustand). Cada proyecto abierto guarda su vista en memoria: cambiar de sección o de
// proyecto no recarga nada (D-020, H-6).

import { create } from 'zustand'
import type { EntradaVista, EsperaReinicio, VersionQueNoSalio } from '../compartido/actualizar'
import type { AdjuntoPedido } from '../compartido/adjuntos'
import { SIN_ANCHOS } from '../compartido/ancho-conversacion'
import type { ProgramaEnMarcha } from '../compartido/avanzando'
import { type Cita, sumarCita } from '../compartido/citas'
import type { ConsolaVista, PedidoCierre } from '../compartido/consolas'
import type { ResumenEncargos } from '../compartido/encargos-vista'
import type { FiltroEnlaces } from '../compartido/enlaces'
import type { ListaMascotas } from '../compartido/mascotas'
import { claveChat, conMovimiento, type MovimientoChat, movimientoDe } from '../compartido/pestanas-chat'
import {
  type ActualizacionProyecto,
  ALTO_CONSOLAS,
  ANCHO_COLUMNA_FRENTES,
  ANCHO_LISTA_IDEAS,
  ANCHO_LISTA_SKILLS,
  type CambioConversacion,
  type ConversacionProyecto,
  type Destino,
  type Entrada,
  type EscritoGuardado,
  type EstadoApagar,
  type EstadoArranque,
  type EstadoMotor,
  type EstadoTema,
  esDeGrabada,
  type FichaSesion,
  IA_PREFERIDA_INICIAL,
  type ListaProyectos,
  type PendientesProyecto,
  type PendienteVista,
  type Preferencias,
  type SinArmar,
  type TarjetaProyecto,
  type UsoSuscripcion,
  type VersionNueva,
} from '../compartido/puente'
import type { Borrador } from '../compartido/respuestas'
import { CITA_PASAR_AL_FRAMEWORK, citaPonerseAlDia, type NovedadFramework } from '../compartido/skills'
import { type ColaConversacion, type EnCola, type FinDeTurno, finDeTurno, pedidoDe } from './cola'
import { conservar, iguales } from './conservar'
import {
  alDia,
  type CambioAfuera,
  claveBorrador,
  conLoDeAMedias,
  respondidasAfuera,
} from './secciones/pendientes/cambioAfuera'
import { seccionDeEntrada } from './secciones/proyecto/entrada'
import { guardarLuego } from './ui/guardarLuego'

export type Seccion = 'proyectos' | 'skills' | 'ideas' | 'biblioteca' | 'tienda' | 'enlaces' | 'proyecto'

/** Las secciones de la ventana de Ajustes (AJ-W1); el frente Compartir suma las suyas. */
export type SeccionAjustes =
  | 'proyecto'
  | 'perfil'
  | 'ia'
  | 'capacidades'
  | 'apariencia'
  | 'notificaciones'
  | 'celular'
  | 'proyectos'
  | 'git'
  /** Las guías de cada sección y la demo (frente Demo, D-364). */
  | 'guias'
  | 'acerca'

/** Las secciones de la barra de íconos dentro de un proyecto (D-041). */
/** La primera, «pendientes», es la de entrada: lo que espera del usuario y, al pie, los scripts (D-043, Q-62). */
export type SeccionProyecto =
  | 'pendientes'
  | 'mapa'
  | 'ideas'
  | 'docs'
  | 'archivos'
  | 'revision'
  | 'git'
  | 'scripts'
  | 'skills'
  | 'diseno'
  /** Lo que pasó en el proyecto mientras no estabas (frente Novedades, NV-I3, D-309). */
  | 'novedades'
  /** La Biblioteca de Iridium, abierta sin salir del proyecto (T-383, R-241). */
  | 'biblioteca'
  /** La vista previa de una mascota propia, en su carpeta (frente Mascotas, MS-W3). */
  | 'mascota'
  /** El panel de un plugin prendido (frente Plugins): `plugin:<carpeta>`. */
  | `plugin:${string}`

/** Un lugar de Docs: el documento, su sección y, al volver con Atrás, la posición en la que se lo dejó. */
export interface LugarDoc extends Destino {
  arriba?: number
}

/** Un paso atrás (F-4): la sección y, si era Docs o Archivos, lo que se miraba. */
export interface PasoAtras {
  seccion: SeccionProyecto
  doc?: LugarDoc
  archivo?: string | null
  linea?: number | null
  comentario?: string | null
}

/** Lo que cada proyecto recuerda mientras la app está abierta. */
export interface VistaProyecto {
  seccion: SeccionProyecto
  /** El documento abierto en Docs (null = el primero: `estado.md`). */
  doc: LugarDoc | null
  /** Para volver en un paso (Atrás, Alt+←). */
  atras: PasoAtras[]
  /** El archivo abierto en Archivos y las carpetas abiertas del árbol. */
  archivo: string | null
  /** La línea marcada del archivo (al abrirlo desde un comentario de la Revisión); null = ninguna. */
  linea: number | null
  carpetas: string[]
  /** El comentario de la Revisión que se ve entero (`R-14`); null = la lista. */
  comentario: string | null
  /** De dónde es el archivo que Git muestra a la derecha: un commit o `sin-guardar`; null = ninguno (R-95). */
  commit: string | null
  /** El archivo que Git muestra a la derecha, con su antes y después; null = el visor cerrado (R-97). */
  archivoGit: string | null
  /** Los commits del Historial abiertos con sus archivos, como en VS Code (R-95). */
  gitAbiertos: string[]
  /** Las secciones plegadas del panel de Git (`cambios`, `preparados`, `historial`); el historial, de entrada (R-94). */
  gitPlegadas: string[]
  /** Tocó Nueva: se ve una conversación en blanco que empieza con el primer mensaje o con Seguí. */
  enBlanco: boolean
  /** La maqueta que Diseño abre grande al entrar (desde un comentario de la Revisión); null = el lienzo. */
  maqueta: string | null
  /** La tarjeta elegida de Frentes (la clave de un frente, `hitos`, `nucleo` o `empezar:<nombre>`); null = la primera (D-145). */
  pestanaMapa: string | null
  /** El Mapa muestra también los frentes archivados: en uso y sin nada por hacer (R-91, D-152). */
  mapaArchivados: boolean
  /** La conversación que se ve a la derecha: la carpeta de la copia de un frente en paralelo; null = el chat del proyecto (PA-7). */
  chatEn: string | null
  /** Lo que se miraba en la Biblioteca dentro de este proyecto (T-383), aparte de la del inicio. */
  biblioteca: VistaBiblioteca
}

const BIBLIOTECA_INICIAL: VistaBiblioteca = {
  area: '',
  busqueda: '',
  abierta: null,
  camino: [],
  sinSobre: null,
  pestana: 'texto',
  todos: false,
  publicar: false,
  quien: '',
}

const VISTA_INICIAL: VistaProyecto = {
  seccion: 'pendientes',
  doc: null,
  atras: [],
  archivo: null,
  linea: null,
  carpetas: [],
  comentario: null,
  commit: null,
  archivoGit: null,
  gitAbiertos: [],
  gitPlegadas: ['historial'],
  enBlanco: false,
  maqueta: null,
  pestanaMapa: null,
  mapaArchivados: false,
  chatEn: null,
  biblioteca: BIBLIOTECA_INICIAL,
}

/** Hasta dónde se recuerda para volver. */
const PASOS_ATRAS = 50

/** La conversación de un proyecto como la ve la ventana: se guarda mientras la app está abierta (H-6). */
export type ConversacionVista = Omit<ConversacionProyecto, 'ficha'>

/**
 * Un aviso de H-13: la IA de un proyecto que no está a la vista terminó (con las preguntas que dejó) o falló. No hay
 * lista de avisos: lo que queda después es la pestaña.
 */
export interface AvisoSesion {
  id: number
  ruta: string
  estado: 'terminada' | 'error'
  preguntas: number
  frenan: number
  motivo: string | null
}

/**
 * Lo que pasó con Ejecutar Alfa (frente Abrir, AB-2) cuando no abrió: el programa todavía no está armado (con Armar
 * ahora si el proyecto marca cómo se arma) o un error. Uno a la vez; se cierra a mano.
 */
export interface AvisoEjecutar {
  ruta: string
  titulo: string
  detalle: string | null
  error: boolean
  /** Muestra Armar ahora. */
  armar: boolean
  /** Espera el armado (AB-2): se cierra solo cuando termina y la app se abre. */
  esperaArmado?: boolean
}

/** Lo que recuerda la sección Skills mientras Iridium está abierto (H-6). */
export interface VistaSkills {
  /** La skill elegida (su `id`), `framework` o null (la primera vez: Framework si hay alguno fuera, si no la primera propia). */
  elegida: string | null
  /** En Framework, el proyecto con su lista de avisos abierta (T-48); null = ninguno. */
  avisosDe: string | null
  /** Los grupos plegados por origen; null = como empiezan (los de afuera, plegados si pasan de 10). */
  plegados: string[] | null
  /** La skill a la que se le sacó «Sobre la skill …» con la ✕; al elegir otra, vuelve. */
  sinSobre: string | null
  /** Los proyectos a los que se les mandó Pasar al framework desde acá: su «Pasando al framework…» es por eso. */
  enviados: string[]
  /** Por skill (su `id`): el archivo que se mira (null = el Resumen) y las carpetas abiertas del árbol (Q-95). */
  archivos: Record<string, { archivo: string | null; carpetas: string[] }>
}

/** Lo que recuerda la sección Biblioteca mientras Iridium está abierto (H-6; PL-I4). */
export interface VistaBiblioteca {
  /** El área elegida (su carpeta); `''` = Todas. */
  area: string
  busqueda: string
  /** La entrada abierta (su ruta en la biblioteca); null = la lista. */
  abierta: string | null
  /** Las entradas por las que se llegó a la abierta, siguiendo enlaces (T-376); vacío si se abrió desde la lista. */
  camino: string[]
  /** La entrada a la que se le sacó «Sobre la entrada …» con la ✕; al abrir otra, vuelve. */
  sinSobre: string | null
  /** Qué se ve de la abierta: su texto, sus versiones o en qué se distingue de la publicada que espera (PL-I29). */
  pestana: 'texto' | 'versiones' | 'nueva'
  /** Todos los cambios, en vez de la lista de entradas. */
  todos: boolean
  /** Publicar la biblioteca (PL-I30), en vez de la lista. */
  publicar: boolean
  /** De quién son los cambios que se ven ahí; `''` = de todos. */
  quien: string
}

/** Lo que recuerda la sección Enlaces mientras Iridium está abierto (EN-6: los filtros se recuerdan al volver). */
export interface VistaEnlaces {
  filtro: FiltroEnlaces
  busqueda: string
  /** '' todos, SIN_PROYECTO o la carpeta. */
  proyecto: string
  /** '' todas, `tipo:…` o `tema:…`. */
  etiqueta: string
  /** «Anotando lo que copiás» apagado (EN-1). */
  pausa: boolean
  /** El que se abre al llegar (desde «Para revisar» de Ideas, EN-8); null después de abrirlo. */
  abrir: string | null
}

interface EstadoApp {
  /** Si esta Iridium tiene Tienda (T-182): sin catálogo, la sección no aparece. */
  hayTienda: boolean
  ponerHayTienda(hay: boolean): void
  seccion: Seccion
  /** Ruta del proyecto que se ve en la vista del proyecto. */
  proyectoAbierto: string | null
  vistas: Record<string, VistaProyecto>
  lista: ListaProyectos | null
  preferencias: Preferencias
  motor: EstadoMotor
  /** Se está iniciando sesión en Claude (CO-I1): el navegador está abierto. */
  iniciandoSesion: boolean
  conversaciones: Record<string, ConversacionVista>
  /** Las sesiones abiertas desde que se abrió la app, en el orden en que se abrieron (H-2). */
  fichas: FichaSesion[]
  /** Los pendientes de cada proyecto que se miró, tal como llegaron. */
  pendientes: Record<string, PendientesProyecto>
  /** Lo escrito en cada pendiente y todavía no enviado, por `ruta|Q-n`: no se pierde al cambiar (W-5). */
  borradores: Record<string, Borrador>
  /** Dónde se escribió cada una: la clave de su frente en Frentes, o null en la Bandeja. */
  escritoEn: Record<string, string | null>
  /** Las respuestas que cambiaron afuera al enviar la propia, por `ruta|Q-n`, hasta que el usuario elige (T-332). */
  cambiosAfuera: Record<string, CambioAfuera>
  /** Texto que otra sección dejó para el campo de la conversación de un proyecto, sin enviarlo (Pedírselo a la IA). */
  paraElCampo: Record<string, string>
  /** Lo citado arriba del campo de la conversación de cada proyecto, sin enviar (Q-182): sale con el próximo mensaje. */
  citas: Record<string, Cita[]>
  /** Cita algo en la conversación del proyecto; lo mismo otra vez la reemplaza. */
  citar(ruta: string, cita: Cita): void
  /** Saca una cita (la ✕); sin clave, todas (al enviar). */
  quitarCita(ruta: string, clave?: string): void
  /**
   * Pasar al framework (D-196, T-139): abre el proyecto en una conversación nueva con el pedido citado, sin enviar. Queda
   * en `skills.enviados` para que Skills › Framework diga «Actualizando…» cuando lo mande.
   */
  citarPasarAlFramework(ruta: string): void
  /** Ponerse al día con las novedades del framework (T-64, D-118): lo mismo, con el pedido de sus novedades. */
  citarPonerseAlDia(ruta: string, novedades: readonly NovedadFramework[]): void
  /** Lo escrito en el cuadro de cada conversación y no enviado, por ruta (D-060): se guarda en disco. */
  escritos: Record<string, string>
  /** Los adjuntos sin mandar de cada conversación (PA-I2): se guardan con lo escrito. */
  adjuntos: Record<string, AdjuntoPedido[]>
  ponerEscritos(escritos: Record<string, EscritoGuardado>): void
  /** Cambia lo escrito en el cuadro de una conversación y lo guarda en un momento. */
  escribir(ruta: string, texto: string): void
  /** Cambia los adjuntos sin mandar de una conversación y los guarda con lo escrito. */
  adjuntar(ruta: string, adjuntos: AdjuntoPedido[]): void
  /** Al abrir Iridium, vuelve al proyecto que estaba abierto (D-060), si sigue en la carpeta. Una sola vez. */
  volverAlAbierto(recordada?: boolean): void
  /** El uso de la suscripción (H-12); null hasta que se lee. */
  uso: UsoSuscripcion | null
  ponerUso(uso: UsoSuscripcion): void
  /** El arranque del período (frente Arranque): el detalle del uso y el aviso al volver; null hasta que se lee. */
  arranque: EstadoArranque | null
  ponerArranque(arranque: EstadoArranque): void
  /** Apagar al terminar (T-134, D-195): si está armado y la cuenta antes de apagar. */
  apagar: EstadoApagar
  ponerApagar(apagar: EstadoApagar): void
  /** Cerrar cuando termine (T-186): Iridium se cierra solo cuando las IA terminan. */
  cerrarAlTerminar: EstadoApagar
  ponerCerrarAlTerminar(cerrarAlTerminar: EstadoApagar): void
  /** La actualización automática de los proyectos que se arman solos (frente Abrir, AB-3, AB-4), por ruta. */
  actualizaciones: Record<string, ActualizacionProyecto>
  ponerActualizaciones(a: Record<string, ActualizacionProyecto>): void
  /** Los avisos de H-13 a la vista, del más viejo al más nuevo. */
  avisos: AvisoSesion[]
  quitarAviso(id: number): void
  /** El aviso de Ejecutar Alfa (AB-2), o null. */
  avisoEjecutar: AvisoEjecutar | null
  ponerAvisoEjecutar(a: AvisoEjecutar | null): void
  skills: VistaSkills
  cambiarSkills(cambio: Partial<VistaSkills>): void
  biblioteca: VistaBiblioteca
  cambiarBiblioteca(cambio: Partial<VistaBiblioteca>): void
  enlaces: VistaEnlaces
  cambiarEnlaces(cambio: Partial<VistaEnlaces>): void
  /** Lleva a Skills › Framework; con un proyecto, con su lista de avisos abierta (W-13, T-48, T-51). */
  verFramework(ruta?: string): void
  /** La ventana de Ajustes (AJ-W1): si está abierta y en qué sección (la última, mientras Iridium está abierto). */
  ajustes: { abierta: boolean; seccion: SeccionAjustes }
  abrirAjustes(seccion?: SeccionAjustes): void
  cerrarAjustes(): void
  /**
   * Cambia un ajuste en el acto (el ancho de lectura se ve ya) y lo guarda; si no se pudo guardar, vuelve atrás en pantalla y
   * devuelve false (modulos/apariencia/ux.md › Flujos).
   */
  cambiarAjustes(cambio: Partial<Preferencias>): Promise<boolean>
  /** Se quiso cerrar con sesiones trabajando o consolas corriendo (F-6, I-10); null = no se está preguntando. */
  cierre: PedidoCierre | null
  /** null cierra la confirmación: es Cancelar, y si era para reiniciar con Actualizar, cerrar después ya no reinicia. */
  ponerCierre(pedido: PedidoCierre | null): void
  /** La versión nueva lista para entrar al cerrar (CO-I2). */
  versionNueva: VersionNueva | null
  /** Qué espera la versión lista para entrar sola (T-430). */
  entrada: EntradaVista | null
  ponerVersionNueva(v: VersionNueva | null): void
  /** La versión que no pudo salir a GitHub (T-412); null si no hay nada que avisar. */
  noSalio: VersionQueNoSalio | null
  ponerNoSalio(v: VersionQueNoSalio | null): void
  /** Los cambios sin armar (CO-I6); null en desarrollo. */
  sinArmar: SinArmar | null
  ponerSinArmar(s: SinArmar | null): void
  /** El tema propio (T-75): lo que dice `tema.css`; null hasta que llega. */
  tema: EstadoTema | null
  ponerTema(t: EstadoTema): void
  /** Las mascotas que se pueden elegir (frente Mascotas); null hasta que llegan. */
  mascotas: ListaMascotas | null
  ponerMascotas(m: ListaMascotas): void
  /** Las consolas adentro (T-116, D-184): todas, de todos los proyectos. */
  consolas: ConsolaVista[]
  /** Los programas de los encargos que corren (T-348): se dicen «Esperando» aunque su IA ya no escriba (T-391). */
  programas: ProgramaEnMarcha[]
  /** Lo que trabaja, espera o te necesita en cada proyecto que trabaja por encargos (T-353). */
  encargos: ResumenEncargos[]
  ponerConsolas(lista: ConsolaVista[]): void
  /** El panel de abajo, abierto o plegado (plegado al empezar). */
  panelConsolas: boolean
  plegarConsolas(abierto: boolean): void
  /** La pestaña elegida de cada lugar (un proyecto o el inicio, `''`). */
  consolaElegida: Record<string, string>
  elegirConsola(lugar: string, id: string): void
  /** Se abrió una consola: el panel se abre en su pestaña, en su proyecto y en el inicio. */
  consolaAbierta(c: ConsolaVista): void
  /** Se tocó Actualizar con una versión lista: la confirmación de F-6, si aparece, habla de reiniciar. */
  reiniciando: boolean
  reiniciarAhora(): void
  /**
   * Se tocó Actualizar sin versión lista (R-12): arma y, cuando aparece una versión lista distinta de la que había
   * (`antes`, su fecha), reinicia sola. null = no se pidió.
   */
  actualizarPedido: { antes: string | null } | null
  ponerActualizarPedido(p: { antes: string | null } | null): void
  /** Se eligió «Esperar» (T-478): qué falta para reiniciarse solo. Lo decide el proceso principal; null = no se espera. */
  esperaReinicio: EsperaReinicio | null
  esperarParaReiniciar(): void
  /** Escribe en el campo de la conversación del proyecto; no lo envía. */
  escribirEnCampo(ruta: string, texto: string): void
  soltarCampo(ruta: string): void
  irA(seccion: Exclude<Seccion, 'proyecto'>): void
  /** Los pendientes dentro del proyecto (su primera sección): desde un aviso o desde el proyecto mismo. */
  responderEn(ruta: string): void
  ponerPendientes(p: PendientesProyecto): void
  /** Cambia un pendiente después de guardarlo, sin esperar a que se relea el proyecto. */
  ponerPendiente(ruta: string, p: PendienteVista): void
  escribirBorrador(ruta: string, codigo: string, b: Borrador, enFrente?: string | null): void
  /** Olvida lo escrito y, si había, el aviso de que la respuesta cambió afuera. */
  soltarBorrador(ruta: string, codigo: string): void
  ponerCambioAfuera(ruta: string, codigo: string, c: CambioAfuera): void
  /** `entrada`: la sección por la que se entra si es la primera vez (si no, la de W-3). */
  abrirProyecto(ruta: string, entrada?: SeccionProyecto): void
  /** El clic con la ruedita en una tarjeta (R-124): suma su pestaña sin salir de donde se está. */
  abrirEnPestana(ruta: string): void
  /** El botón de arriba a la izquierda: siempre a Proyectos, aunque se viniera de Skills o Ideas (R-62). */
  irAlInicio(): void
  /** × en una pestaña (D-043): deja de estar en la barra; si era el abierto, se vuelve al inicio. */
  cerrarPestana(ruta: string): void
  cambiarVista(ruta: string, cambio: Partial<VistaProyecto>): void
  /** Cambia la sección del proyecto (desde la barra de íconos: no se guarda para Atrás). */
  irASeccion(ruta: string, seccion: SeccionProyecto): void
  /** Cambia la sección desde un enlace: lo de antes queda para Atrás. */
  abrirSeccion(ruta: string, seccion: SeccionProyecto): void
  /** Abre un documento en Docs; lo de antes queda para Atrás (F-4). */
  abrirDoc(ruta: string, doc: LugarDoc, arriba?: number): void
  /** Abre un archivo en Archivos con sus carpetas abiertas (y la línea marcada); lo de antes queda para Atrás. */
  abrirArchivo(ruta: string, archivo: string, linea?: number): void
  /** Abre un comentario en Revisión (null = la lista); lo de antes queda para Atrás. */
  abrirComentario(ruta: string, codigo: string | null): void
  /** Abre Diseño con una maqueta grande (relativa a `docs/diseno/`), desde un comentario; lo de antes queda para Atrás. */
  abrirMaqueta(ruta: string, maqueta: string): void
  /** Abre `docs/trabajo.md` en Docs, en ese `T-n` (F-4; sin la sección Trabajo, D-112); lo de antes queda para Atrás. */
  abrirTrabajo(ruta: string, codigo: string): void
  /** Vuelve un paso: a la sección, al documento o al archivo de antes. */
  volver(ruta: string): void
  ponerLista(lista: ListaProyectos): void
  ponerMotor(motor: EstadoMotor): void
  /** Abre el inicio de sesión de Claude en el navegador (CO-I1); el estado nuevo llega solo al terminar. */
  iniciarSesion(): void
  ponerPreferencias(p: Preferencias): void
  ponerConversacion(c: ConversacionProyecto): void
  sumarAnteriores(ruta: string, entradas: ConversacionProyecto['entradas']): void
  aplicarCambio(c: CambioConversacion): void
  /** Los mensajes en cola de cada conversación (T-138): salen solos cuando la IA termina el turno. */
  cola: Record<string, ColaConversacion>
  /** Pone un mensaje en la cola de la conversación; lo que se había cortado vuelve a esperar el fin del turno. */
  encolar(ruta: string, m: Omit<EnCola, 'id'>): void
  /** Saca un mensaje de la cola (para mandarlo ya, editarlo o quitarlo); el mensaje, o null si ya no estaba. */
  sacarDeCola(ruta: string, id: string): EnCola | null
  /** Anota que esas conversaciones se vieron o se cerró su pestaña (PA-23). */
  moverChats(rutas: string[], cambio: Partial<MovimientoChat>): void
  /** Cambia una preferencia en el acto y la guarda en `config.json`. */
  guardarPreferencias(cambio: Partial<Preferencias>): void
}

/**
 * Un pedido del framework citado en una conversación nueva del proyecto (D-196, T-139, T-64): lo marca como mandado
 * desde Skills › Framework para que diga «Actualizando…» cuando el usuario lo envíe.
 */
function citarEnNueva(s: EstadoApp, ruta: string, cita: Cita): void {
  s.cambiarSkills({ enviados: [...s.skills.enviados.filter((r) => r !== ruta), ruta] })
  s.abrirProyecto(ruta)
  s.cambiarVista(ruta, { enBlanco: true })
  volverAlPreferido(s, ruta)
  s.citar(ruta, cita)
}

/**
 * Una conversación nueva vuelve al modelo preferido (T-229, R-184): lo elegido en el chat del proyecto valía para la
 * anterior. La versión grabada de la demo (DE-I2) queda: la pone y la saca la demo.
 */
export function volverAlPreferido(s: EstadoApp, ruta: string): void {
  const todos = s.preferencias.ajustesIa
  const actual = todos[ruta]
  if (!actual || esDeGrabada(actual.modelo)) return
  const { [ruta]: _, ...otros } = todos
  s.guardarPreferencias({ ajustesIa: otros })
}

export const usarEstado = create<EstadoApp>((set, get) => ({
  seccion: 'proyectos',
  proyectoAbierto: null,
  vistas: {},
  lista: null,
  preferencias: {
    verArchivados: false,
    anchoConversacion: SIN_ANCHOS,
    anchoListaSkills: ANCHO_LISTA_SKILLS.inicial,
    anchoListaIdeas: ANCHO_LISTA_IDEAS.inicial,
    anchoColumnaFrentes: ANCHO_COLUMNA_FRENTES.inicial,
    altoConsolas: ALTO_CONSOLAS.inicial,
    anchoHoja: 'normal',
    acento: 'cian',
    temaPropio: false,
    mascota: null,
    pestanas: [],
    ajustesIa: {},
    iaPreferida: IA_PREFERIDA_INICIAL,
    filtrosBandeja: {},
    qPlegadas: {},
    movimientosChat: {},
    abierto: null,
    nombreUsuario: '',
    nombreIa: '',
    imagenIa: '',
    colorIa: '',
    tono: '',
    arranque: { prendido: false, hora: '03:00' },
    actualizacionApagada: [],
    sincroniaApagada: [],
    avanceSolo: {
      prendido: false,
      horario: null,
      minutosSinUsar: 10,
      libre: 0,
      semana: 100,
      tamanos: ['chico', 'mediano', 'grande'],
      aLaVez: 2,
      soloSinUsar: false,
      frentesEnParalelo: true,
      nuevosApagados: false,
      modelo: null,
      enjambre: 4,
    },
    avanceApagado: { proyectos: [], frentes: [] },
    porEncargos: [],
    encargosEnEspera: [],
    sonido: { prendido: true, cual: 'campana', conAvance: false },
    botonApagar: false,
    conIaTrabajando: 'ahora',
    capacidades: { navegador: false, pc: false, conectoresApagados: [] },
  },
  skills: { elegida: null, avisosDe: null, plegados: null, sinSobre: null, enviados: [], archivos: {} },
  cambiarSkills: (cambio) => set((s) => ({ skills: { ...s.skills, ...cambio } })),
  biblioteca: BIBLIOTECA_INICIAL,
  hayTienda: false,
  ponerHayTienda: (hayTienda) => set({ hayTienda }),
  cambiarBiblioteca: (cambio) => set((s) => ({ biblioteca: { ...s.biblioteca, ...cambio } })),
  enlaces: { filtro: 'por-ver', busqueda: '', proyecto: '', etiqueta: '', pausa: false, abrir: null },
  cambiarEnlaces: (cambio) => set((s) => ({ enlaces: { ...s.enlaces, ...cambio } })),
  verFramework: (ruta) => {
    get().cambiarSkills({ elegida: 'framework', avisosDe: ruta ?? null })
    get().irA('skills')
  },
  ajustes: { abierta: false, seccion: 'perfil' },
  abrirAjustes: (seccion) =>
    set((s) => ({ ajustes: { abierta: true, seccion: seccion ?? s.ajustes.seccion } })),
  cerrarAjustes: () => set((s) => ({ ajustes: { ...s.ajustes, abierta: false } })),
  cambiarAjustes: async (cambio) => {
    const antes = Object.fromEntries(
      Object.keys(cambio).map((k) => [k, get().preferencias[k as keyof Preferencias]]),
    ) as Partial<Preferencias>
    set({ preferencias: { ...get().preferencias, ...cambio } })
    try {
      await window.iridium.guardarPreferencias(cambio)
      return true
    } catch {
      set({ preferencias: { ...get().preferencias, ...antes } })
      return false
    }
  },
  motor: { tipo: 'verificando' },
  iniciandoSesion: false,
  conversaciones: {},
  fichas: [],
  pendientes: {},
  borradores: {},
  escritoEn: {},
  cambiosAfuera: {},
  paraElCampo: {},
  citas: {},
  citar: (ruta, cita) =>
    set((s) => ({ citas: { ...s.citas, [ruta]: sumarCita(s.citas[ruta] ?? [], cita) } })),
  quitarCita: (ruta, clave) =>
    set((s) => {
      const quedan = clave === undefined ? [] : (s.citas[ruta] ?? []).filter((c) => c.clave !== clave)
      const { [ruta]: _, ...resto } = s.citas
      return { citas: quedan.length ? { ...resto, [ruta]: quedan } : resto }
    }),
  citarPasarAlFramework: (ruta) => citarEnNueva(get(), ruta, CITA_PASAR_AL_FRAMEWORK),
  citarPonerseAlDia: (ruta, novedades) => citarEnNueva(get(), ruta, citaPonerseAlDia(novedades)),
  escritos: {},
  adjuntos: {},
  // Lo que ya se escribió antes de que llegue lo guardado no se pisa.
  ponerEscritos: (guardados) =>
    set((s) => ({
      escritos: {
        ...Object.fromEntries(Object.entries(guardados).map(([r, e]) => [r, e.texto])),
        ...s.escritos,
      },
      adjuntos: {
        ...Object.fromEntries(
          Object.entries(guardados)
            .filter(([, e]) => e.adjuntos.length > 0)
            .map(([r, e]) => [r, e.adjuntos]),
        ),
        ...s.adjuntos,
      },
    })),
  escribir: (ruta, texto) => {
    set((s) => ({ escritos: { ...s.escritos, [ruta]: texto } }))
    guardarEscritoLuego(ruta)
  },
  adjuntar: (ruta, adjuntos) => {
    set((s) => ({ adjuntos: { ...s.adjuntos, [ruta]: adjuntos } }))
    guardarEscritoLuego(ruta)
  },
  volverAlAbierto: (recordada = false) => {
    const s = get()
    const ruta = s.preferencias.abierto
    if (!ruta || s.lista?.tipo !== 'lista') return
    if (yaSeVolvio) {
      // Se volvió con la recordada y en la de verdad el proyecto ya no está: al inicio, y no se vuelve más a él.
      if (!recordada && !tarjetaDe(s.lista, ruta)) {
        s.guardarPreferencias({ abierto: null })
        if (s.seccion === 'proyecto' && s.proyectoAbierto === ruta) s.irA('proyectos')
      }
      return
    }
    // Con la lista recordada (T-187) se vuelve enseguida si el proyecto está en ella; si no, decide la de verdad.
    if (recordada && !tarjetaDe(s.lista, ruta)) return
    yaSeVolvio = true
    // Solo si se sigue en el inicio: si el usuario ya fue a otro lado mientras cargaba, no se lo saca de ahí.
    if (s.seccion !== 'proyectos' || s.proyectoAbierto) return
    if (tarjetaDe(s.lista, ruta)) s.abrirProyecto(ruta)
    else s.guardarPreferencias({ abierto: null })
  },
  uso: null,
  ponerUso: (uso) => set({ uso }),
  arranque: null,
  ponerArranque: (arranque) => set({ arranque }),
  apagar: { armado: false, apagaEn: null, esperando: 0 },
  ponerApagar: (apagar) => set({ apagar }),
  cerrarAlTerminar: { armado: false, apagaEn: null, esperando: 0 },
  ponerCerrarAlTerminar: (cerrarAlTerminar) => set({ cerrarAlTerminar }),
  actualizaciones: {},
  ponerActualizaciones: (actualizaciones) => set({ actualizaciones }),
  avisos: [],
  quitarAviso: (id) => set((s) => ({ avisos: s.avisos.filter((a) => a.id !== id) })),
  avisoEjecutar: null,
  ponerAvisoEjecutar: (avisoEjecutar) => set({ avisoEjecutar }),
  cierre: null,
  ponerCierre: (cierre) => {
    if (cierre === null && get().cierre) {
      void window.iridium.cancelarCierre()
      set({ reiniciando: false })
    }
    set({ cierre })
  },
  versionNueva: null,
  ponerVersionNueva: (versionNueva) => set({ versionNueva }),
  noSalio: null,
  entrada: null,
  ponerNoSalio: (noSalio) => set({ noSalio }),
  sinArmar: null,
  ponerSinArmar: (sinArmar) => set({ sinArmar }),
  tema: null,
  ponerTema: (tema) => set({ tema }),
  mascotas: null,
  ponerMascotas: (mascotas) => set({ mascotas }),
  consolas: [],
  programas: [],
  encargos: [],
  ponerConsolas: (consolas) => set({ consolas }),
  panelConsolas: false,
  plegarConsolas: (panelConsolas) => set({ panelConsolas }),
  consolaElegida: {},
  elegirConsola: (lugar, id) =>
    set((s) => ({ consolaElegida: { ...s.consolaElegida, [lugar.toLowerCase()]: id } })),
  consolaAbierta: (c) =>
    set((s) => ({
      panelConsolas: true,
      consolaElegida: {
        ...s.consolaElegida,
        '': c.id,
        ...(c.proyecto ? { [c.proyecto.toLowerCase()]: c.id } : {}),
        ...(c.proyecto === null && s.proyectoAbierto ? { [s.proyectoAbierto.toLowerCase()]: c.id } : {}),
      },
    })),
  reiniciando: false,
  reiniciarAhora: () => {
    set({ reiniciando: true })
    void window.iridium.reiniciarAhora()
  },
  actualizarPedido: null,
  ponerActualizarPedido: (actualizarPedido) => set({ actualizarPedido }),
  esperaReinicio: null,
  esperarParaReiniciar: () => {
    get().ponerCierre(null)
    void window.iridium.esperarReinicio()
  },
  escribirEnCampo: (ruta, texto) => set((s) => ({ paraElCampo: { ...s.paraElCampo, [ruta]: texto } })),
  soltarCampo: (ruta) =>
    set((s) => {
      const { [ruta]: _, ...resto } = s.paraElCampo
      return { paraElCampo: resto }
    }),
  irA: (seccion) => {
    soltarVista(get())
    set({ seccion })
    noAbierto(get())
  },
  responderEn: (ruta) => {
    get().abrirProyecto(ruta, 'pendientes')
    get().abrirSeccion(ruta, 'pendientes')
  },
  irAlInicio: () => get().irA('proyectos'),
  cerrarPestana: (ruta) => {
    const s = get()
    const ficha = s.fichas.find((f) => f.ruta === ruta)
    if (ficha?.estado === 'trabajando') return
    if (ficha) void window.iridium.cerrarFicha(ruta)
    s.guardarPreferencias({ pestanas: s.preferencias.pestanas.filter((r) => r !== ruta) })
    if (s.proyectoAbierto === ruta) {
      if (s.seccion === 'proyecto') s.irAlInicio()
      set({ proyectoAbierto: null })
    }
  },
  ponerPendientes: (p) =>
    set((s) => {
      const previos = s.pendientes[p.ruta]
      const antes = previos?.tipo === 'ok' ? previos.pendientes : []
      // Las preguntas que no cambiaron siguen siendo las mismas: su tarjeta no se vuelve a dibujar (T-420).
      const pendientes = {
        ...s.pendientes,
        [p.ruta]: p.tipo === 'ok' ? { ...p, pendientes: conservar(antes, p.pendientes, (x) => x.codigo) } : p,
      }
      if (p.tipo !== 'ok') return { pendientes }
      const cambios = alDia(s.cambiosAfuera, p.ruta, p.pendientes, s.borradores)
      const cambiosAfuera = respondidasAfuera(cambios, p.ruta, antes, p.pendientes, s.borradores)
      const borradores = conLoDeAMedias(s.borradores, cambiosAfuera, p.ruta, antes, p.pendientes)
      return { pendientes, cambiosAfuera, borradores }
    }),
  ponerPendiente: (ruta, p) =>
    set((s) => {
      const actual = s.pendientes[ruta]
      if (actual?.tipo !== 'ok') return {}
      const pendientes = actual.pendientes.map((x) => (x.codigo === p.codigo ? p : x))
      return { pendientes: { ...s.pendientes, [ruta]: { ...actual, pendientes } } }
    }),
  escribirBorrador: (ruta, codigo, b, enFrente = null) =>
    set((s) => ({
      borradores: { ...s.borradores, [claveBorrador(ruta, codigo)]: b },
      escritoEn: { ...s.escritoEn, [claveBorrador(ruta, codigo)]: enFrente },
    })),
  soltarBorrador: (ruta, codigo) =>
    set((s) => {
      const { [claveBorrador(ruta, codigo)]: _, ...borradores } = s.borradores
      const { [claveBorrador(ruta, codigo)]: __, ...cambiosAfuera } = s.cambiosAfuera
      return { borradores, cambiosAfuera }
    }),
  ponerCambioAfuera: (ruta, codigo, c) =>
    set((s) => ({ cambiosAfuera: { ...s.cambiosAfuera, [claveBorrador(ruta, codigo)]: c } })),
  abrirProyecto: (ruta, entrada) => {
    if (get().seccion !== 'proyecto' || get().proyectoAbierto !== ruta) soltarVista(get())
    // Lo que avisaba de este proyecto ya se ve en su conversación. La primera vez se entra por donde dice W-3; después,
    // como se lo dejó.
    set((s) => ({
      seccion: 'proyecto',
      proyectoAbierto: ruta,
      avisos: s.avisos.filter((a) => a.ruta !== ruta),
      ...(s.vistas[ruta]
        ? {}
        : {
            vistas: {
              ...s.vistas,
              [ruta]: { ...VISTA_INICIAL, seccion: entrada ?? seccionDeEntrada(tarjetaDe(s.lista, ruta)) },
            },
          }),
    }))
    // Queda como pestaña aunque no trabaje (D-043), y es al que se vuelve al abrir Iridium (D-060).
    const { pestanas, abierto } = get().preferencias
    if (!pestanas.includes(ruta)) get().guardarPreferencias({ pestanas: [...pestanas, ruta], abierto: ruta })
    else if (abierto !== ruta) get().guardarPreferencias({ abierto: ruta })
  },
  abrirEnPestana: (ruta) => {
    const { pestanas } = get().preferencias
    if (!pestanas.includes(ruta)) get().guardarPreferencias({ pestanas: [...pestanas, ruta] })
  },
  cambiarVista: (ruta, cambio) =>
    set((s) => ({ vistas: { ...s.vistas, [ruta]: { ...vistaDe(s.vistas, ruta), ...cambio } } })),
  irASeccion: (ruta, seccion) => get().cambiarVista(ruta, { seccion }),
  abrirSeccion: (ruta, seccion) => {
    const v = vistaDe(get().vistas, ruta)
    if (v.seccion !== seccion) get().cambiarVista(ruta, { seccion, atras: conPaso(v) })
  },
  abrirDoc: (ruta, doc, arriba) => {
    const v = vistaDe(get().vistas, ruta)
    get().cambiarVista(ruta, { seccion: 'docs', doc: { ...doc }, atras: conPaso(v, arriba) })
  },
  abrirArchivo: (ruta, archivo, linea) => {
    const v = vistaDe(get().vistas, ruta)
    const partes = archivo.split('/').slice(0, -1)
    const carpetas = partes.map((_, i) => partes.slice(0, i + 1).join('/'))
    get().cambiarVista(ruta, {
      seccion: 'archivos',
      archivo,
      linea: linea ?? null,
      carpetas: [...new Set([...v.carpetas, ...carpetas])],
      atras: conPaso(v),
    })
  },
  abrirComentario: (ruta, codigo) => {
    const v = vistaDe(get().vistas, ruta)
    if (v.seccion === 'revision' && v.comentario === codigo) return
    get().cambiarVista(ruta, { seccion: 'revision', comentario: codigo, atras: conPaso(v) })
  },
  abrirMaqueta: (ruta, maqueta) => {
    const v = vistaDe(get().vistas, ruta)
    get().cambiarVista(ruta, { seccion: 'diseno', maqueta, atras: conPaso(v) })
  },
  abrirTrabajo: (ruta, codigo) =>
    get().abrirDoc(ruta, { documento: 'docs/trabajo.md', ancla: codigo.toLowerCase() }),
  volver: (ruta) => {
    const v = vistaDe(get().vistas, ruta)
    const paso = v.atras.at(-1)
    if (!paso) return
    get().cambiarVista(ruta, {
      seccion: paso.seccion,
      atras: v.atras.slice(0, -1),
      // En Docs sin documento elegido se veía el primero (`estado.md`): se vuelve a él.
      ...(paso.seccion === 'docs' ? { doc: paso.doc ? { ...paso.doc } : null } : {}),
      ...(paso.archivo !== undefined ? { archivo: paso.archivo, linea: paso.linea ?? null } : {}),
      ...(paso.comentario !== undefined ? { comentario: paso.comentario } : {}),
    })
  },
  ponerLista: (lista) => set((s) => ({ lista: conLasDeAntes(s.lista, lista) })),
  ponerMotor: (motor) => set({ motor }),
  iniciarSesion: () => {
    if (get().iniciandoSesion) return
    set({ iniciandoSesion: true })
    void window.iridium
      .iniciarSesion()
      .then((motor) => set({ motor }))
      .catch(() => {})
      .finally(() => set({ iniciandoSesion: false }))
  },
  ponerPreferencias: (preferencias) => set({ preferencias }),
  ponerConversacion: ({ ficha, ...c }) =>
    set((s) => ({
      conversaciones: { ...s.conversaciones, [c.ruta]: c },
      fichas: conFicha(s.fichas, c.ruta, ficha),
    })),
  sumarAnteriores: (ruta, entradas) =>
    set((s) => {
      const c = s.conversaciones[ruta]
      if (!c) return {}
      const anteriores = Math.max(0, c.anteriores - entradas.length)
      return {
        conversaciones: {
          ...s.conversaciones,
          [ruta]: { ...c, anteriores, entradas: [...entradas, ...c.entradas] },
        },
      }
    }),
  aplicarCambio: (cambio) => {
    const fin = finDeTurno(fichaDe(get().fichas, cambio.ruta), cambio)
    set((s) => {
      const c = s.conversaciones[cambio.ruta]
      const base: ConversacionVista = c ?? {
        ruta: cambio.ruta,
        id: null,
        origen: 'iridium',
        arrancada: null,
        titulo: null,
        modificada: null,
        usadaAfuera: null,
        entradas: [],
        anteriores: 0,
        contexto: null,
      }
      const nueva: ConversacionVista = cambio.reiniciar
        ? {
            ...base,
            id: cambio.id,
            origen: 'iridium',
            arrancada: cambio.arrancada ?? null,
            avance: cambio.avance ?? false,
            ajusteAvance: cambio.ajusteAvance ?? null,
            titulo: null,
            modificada: null,
            usadaAfuera: null,
            entradas: cambio.entradas,
            anteriores: 0,
            contexto: cambio.contexto,
          }
        : {
            ...base,
            id: cambio.id,
            usadaAfuera: null,
            ...(cambio.ajusteAvance !== undefined ? { ajusteAvance: cambio.ajusteAvance } : {}),
            entradas: juntarEntradas(base.entradas, cambio.entradas),
            contexto: cambio.contexto,
          }
      return {
        conversaciones: { ...s.conversaciones, [cambio.ruta]: nueva },
        fichas: conFicha(s.fichas, cambio.ruta, cambio.ficha),
        avisos: conAviso(s, cambio.ruta, cambio.ficha),
      }
    })
    if (fin) alTerminarConCola(cambio.ruta, fin)
  },
  cola: {},
  encolar: (ruta, m) =>
    set((s) => ({
      cola: {
        ...s.cola,
        [ruta]: {
          mensajes: [...(s.cola[ruta]?.mensajes ?? []), { ...m, id: `c${siguienteEnCola++}` }],
          sinMandar: null,
        },
      },
    })),
  sacarDeCola: (ruta, id) => {
    const cola = get().cola[ruta]
    const m = cola?.mensajes.find((x) => x.id === id) ?? null
    if (cola && m)
      set((s) => ({
        cola: conCola(
          s.cola,
          ruta,
          cola.mensajes.filter((x) => x !== m),
          cola.sinMandar,
        ),
      }))
    return m
  },
  moverChats: (rutas, cambio) => {
    let movimientosChat = get().preferencias.movimientosChat
    for (const r of rutas) movimientosChat = conMovimiento(movimientosChat, r, cambio)
    get().guardarPreferencias({ movimientosChat })
  },
  guardarPreferencias: (cambio) => {
    set({ preferencias: { ...get().preferencias, ...cambio } })
    void window.iridium.guardarPreferencias(cambio)
  },
}))

// Cuándo empezó o terminó de trabajar cada conversación de un proyecto o de un frente: con eso se ordenan sus pestañas y
// se sabe cuál falta leer (PA-23), también si su proyecto no está a la vista.
usarEstado.subscribe((s, antes) => {
  if (s.fichas === antes.fichas) return
  const rutas = new Set([...s.fichas, ...antes.fichas].map((f) => f.ruta))
  for (const ruta of rutas) {
    const ficha = fichaDe(s.fichas, ruta)
    const previa = fichaDe(antes.fichas, ruta)
    const cambio = movimientoDe(previa?.estado, ficha?.estado, Date.now())
    if (cambio && ((ficha ?? previa)?.deProyecto || tarjetaDe(s.lista, ruta))) s.moverChats([ruta], cambio)
  }
})

/** Lo que se veía, para volver con Atrás. `arriba`: dónde estaba el documento abierto. */
function conPaso(v: VistaProyecto, arriba?: number): PasoAtras[] {
  const paso: PasoAtras = { seccion: v.seccion }
  if (v.seccion === 'docs' && v.doc) paso.doc = arriba === undefined ? v.doc : { ...v.doc, arriba }
  if (v.seccion === 'archivos') {
    paso.archivo = v.archivo
    paso.linea = v.linea
  }
  if (v.seccion === 'revision') paso.comentario = v.comentario
  return [...v.atras, paso].slice(-PASOS_ATRAS)
}

let siguienteAviso = 1
let yaSeVolvio = false

/** En el inicio no hay proyecto al que volver al abrir Iridium. */
function noAbierto(s: EstadoApp): void {
  if (s.preferencias.abierto !== null) s.guardarPreferencias({ abierto: null })
}

/** ¿Es la carpeta del chat de la vista de Proyectos (D-060), en la carpeta Iridium (D-083)? */
export function esGeneral(lista: ListaProyectos | null, ruta: string | null): boolean {
  return ruta !== null && ruta === rutaGeneral(lista)
}

/** ¿Es la carpeta del chat de la sección Skills (D-068), en la carpeta Iridium (D-083)? */
export function esDeSkills(lista: ListaProyectos | null, ruta: string | null): boolean {
  return ruta !== null && ruta === rutaSkills(lista)
}

/**
 * ¿Esa conversación se ve ahora? La de un proyecto, en su vista; la general, en Proyectos y en Ideas; la de Skills, en
 * Skills.
 */
function aLaVista(s: Pick<EstadoApp, 'seccion' | 'proyectoAbierto' | 'lista'>, ruta: string): boolean {
  if (s.seccion === 'proyecto') return s.proyectoAbierto === ruta
  if (s.seccion === 'skills' || s.seccion === 'biblioteca') return esDeSkills(s.lista, ruta)
  return (s.seccion === 'proyectos' || s.seccion === 'ideas') && esGeneral(s.lista, ruta)
}

/**
 * H-13: cuando la IA de un proyecto que no está a la vista termina o falla, aparece su aviso; las preguntas que dejó
 * llegan un momento después y lo completan. Si el proyecto está a la vista, no hay aviso: se ve en la conversación.
 * Si dejó algo de fondo o espera un programa, todavía no terminó: el aviso llega cuando retome y termine (T-65, T-391).
 */
function conAviso(s: EstadoApp, ruta: string, ficha: FichaSesion | null): AvisoSesion[] {
  const antes = s.fichas.find((f) => f.ruta === ruta)
  if (!ficha || ficha.estado === 'trabajando' || ficha.fondo?.length || aLaVista(s, ruta)) return s.avisos
  if (
    ficha.estado === 'terminada' &&
    s.programas.some((p) => p.sigue && claveChat(p.copia) === claveChat(ruta))
  )
    return s.avisos
  // La copia de un frente en paralelo (PA-7) no es un proyecto de la lista: su estado lo dice el selector.
  if (s.lista?.tipo === 'lista' && !tarjetaDe(s.lista, ruta)) return s.avisos
  const preguntas = ficha.preguntas.length
  const frenan = ficha.preguntas.filter((q) => q.frena).length
  const aviso = s.avisos.find((a) => a.ruta === ruta)
  if (antes?.estado === 'trabajando')
    return [
      ...s.avisos.filter((a) => a.ruta !== ruta),
      { id: siguienteAviso++, ruta, estado: ficha.estado, preguntas, frenan, motivo: ficha.motivo },
    ]
  if (aviso && aviso.estado === ficha.estado && aviso.preguntas !== preguntas)
    return s.avisos.map((a) => (a === aviso ? { ...a, preguntas, frenan } : a))
  return s.avisos
}

let siguienteEnCola = 1

/** La cola de una conversación con esos mensajes; sin mensajes, se va. */
function conCola(
  cola: Record<string, ColaConversacion>,
  ruta: string,
  mensajes: EnCola[],
  sinMandar: ColaConversacion['sinMandar'],
): Record<string, ColaConversacion> {
  const { [ruta]: _, ...resto } = cola
  return mensajes.length ? { ...resto, [ruta]: { mensajes, sinMandar } } : resto
}

/**
 * Terminó el turno de una conversación con mensajes en cola (T-138): si terminó bien, salen en orden (el primero abre
 * el turno y los demás se suman a él, como en Claude Code); si se cortó, quedan «sin mandar» hasta que los mandes o
 * los quites. Si uno no se pudo mandar, ese y los que siguen quedan sin mandar.
 */
function alTerminarConCola(ruta: string, fin: FinDeTurno): void {
  const { cola } = usarEstado.getState()
  const enCola = cola[ruta]
  if (!enCola?.mensajes.length) return
  if (fin !== 'ok') {
    usarEstado.setState((s) => ({ cola: conCola(s.cola, ruta, enCola.mensajes, fin) }))
    return
  }
  usarEstado.setState((s) => ({ cola: conCola(s.cola, ruta, [], null) }))
  void (async () => {
    for (const [i, m] of enCola.mensajes.entries()) {
      try {
        await window.iridium.seguir(ruta, pedidoDe(m))
      } catch {
        const quedan = enCola.mensajes.slice(i)
        usarEstado.setState((s) => ({
          cola: conCola(s.cola, ruta, [...quedan, ...(s.cola[ruta]?.mensajes ?? [])], 'error'),
        }))
        return
      }
    }
  })()
}

/** Pone, cambia o quita la ficha de un proyecto sin cambiar el orden de las demás. */
function conFicha(fichas: FichaSesion[], ruta: string, ficha: FichaSesion | null): FichaSesion[] {
  const i = fichas.findIndex((f) => f.ruta === ruta)
  if (!ficha) return i < 0 ? fichas : fichas.filter((f) => f.ruta !== ruta)
  if (i < 0) return [...fichas, ficha]
  return fichas.map((f) => (f.ruta === ruta ? ficha : f))
}

/**
 * Al salir de un proyecto que terminó sin error, su ficha se cierra: ya se vio (W-4: la terminada queda hasta que
 * se abre el proyecto). Una con error queda hasta Seguí o ×.
 */
function soltarVista(s: EstadoApp): void {
  const ruta =
    s.seccion === 'proyecto'
      ? s.proyectoAbierto
      : s.seccion === 'proyectos' || s.seccion === 'ideas'
        ? rutaGeneral(s.lista)
        : s.seccion === 'skills' || s.seccion === 'biblioteca'
          ? rutaSkills(s.lista)
          : null
  if (!ruta) return
  const ficha = s.fichas.find((f) => f.ruta === ruta)
  // La que espera lo que dejó de fondo todavía no terminó: sigue «Esperando» (T-84).
  if (ficha?.estado === 'terminada' && !ficha.fondo?.length) void window.iridium.cerrarFicha(ficha.ruta)
}

/** La carpeta del chat de la vista de Proyectos (D-060), si está (D-083). */
export function rutaGeneral(lista: ListaProyectos | null): string | null {
  return lista?.iridium.ideas?.ruta ?? null
}

/** La carpeta del chat de la sección Skills (D-068), si está (D-083). */
export function rutaSkills(lista: ListaProyectos | null): string | null {
  return lista?.iridium.skills?.ruta ?? null
}

/** La carpeta del tema propio (T-75), si ya se hizo. */
export function rutaTema(lista: ListaProyectos | null): string | null {
  return lista?.iridium.tema?.ruta ?? null
}

/** ¿Es la carpeta de una mascota propia (frente Mascotas, MS-9)? */
export function esDeMascota(lista: ListaProyectos | null, ruta: string): boolean {
  return lista?.iridium.mascotas?.some((m) => m.ruta === ruta) ?? false
}

export function fichaDe(fichas: FichaSesion[], ruta: string | null): FichaSesion | null {
  return fichas.find((f) => f.ruta === ruta) ?? null
}

export function vistaDe(vistas: Record<string, VistaProyecto>, ruta: string): VistaProyecto {
  return vistas[ruta] ?? VISTA_INICIAL
}

/** La tarjeta de un proyecto de la grilla o de una carpeta de la carpeta Iridium (D-083). */
export function tarjetaDe(lista: ListaProyectos | null, ruta: string | null): TarjetaProyecto | null {
  if (lista === null || ruta === null) return null
  const { ideas, skills, tema, mascotas } = lista.iridium
  if (ideas?.ruta === ruta) return ideas
  if (skills?.ruta === ruta) return skills
  if (tema?.ruta === ruta) return tema
  const mascota = mascotas?.find((m) => m.ruta === ruta)
  if (mascota) return mascota
  if (lista.tipo !== 'lista') return null
  return lista.proyectos.find((p) => p.ruta === ruta) ?? null
}

/** Las preguntas sin responder de los proyectos no archivados: el número del ícono de Pendientes. */
/** El único total de la app (04-ux.md › Un número que manda): lo de los proyectos no archivados y cuánto frena. */
export function totalBandeja(lista: ListaProyectos | null): { n: number; frenan: number } {
  if (lista?.tipo !== 'lista') return { n: 0, frenan: 0 }
  let n = 0
  let frenan = 0
  for (const p of lista.proyectos) {
    if (p.archivado) continue
    n += p.preguntas.sinResponder
    frenan += p.preguntas.frenan
  }
  return { n, frenan }
}

/**
 * La lista nueva con las tarjetas de antes en los proyectos que no cambiaron (T-420): la lista llega entera cuando
 * cambia uno solo, y sin esto el proyecto abierto releía y redibujaba lo suyo por un cambio ajeno.
 */
function conLasDeAntes(antes: ListaProyectos | null, nueva: ListaProyectos): ListaProyectos {
  if (!antes) return nueva
  const { iridium: va } = antes
  const iridium = { ...nueva.iridium }
  for (const cual of ['ideas', 'skills', 'tema'] as const) {
    const vieja = va[cual]
    if (vieja && iguales(vieja, iridium[cual])) iridium[cual] = vieja
  }
  if (iridium.mascotas) iridium.mascotas = conservar(va.mascotas ?? [], iridium.mascotas, (m) => m.ruta)
  if (nueva.tipo !== 'lista') return { ...nueva, iridium }
  const proyectos = antes.tipo === 'lista' ? antes.proyectos : []
  return { ...nueva, iridium, proyectos: conservar(proyectos, nueva.proyectos, (t) => t.ruta) }
}

/** Suma las entradas nuevas; una que ya estaba (la del control al terminar de corregir, W-12) se cambia en su lugar. */
function juntarEntradas(antes: readonly Entrada[], nuevas: readonly Entrada[]): Entrada[] {
  const porId = new Map(nuevas.map((e) => [e.id, e]))
  const r = antes.map((e) => porId.get(e.id) ?? e)
  const vistas = new Set(antes.map((e) => e.id))
  return [...r, ...nuevas.filter((e) => !vistas.has(e.id))]
}

/** Guarda en un momento lo escrito de una conversación con sus adjuntos, como estén cuando toque (D-060, PA-I2). */
function guardarEscritoLuego(ruta: string): void {
  guardarLuego(`escrito|${ruta}`, () => {
    const s = usarEstado.getState()
    void window.iridium
      .guardarEscrito(ruta, { texto: s.escritos[ruta] ?? '', adjuntos: s.adjuntos[ruta] ?? [] })
      .catch(() => {})
  })
}
