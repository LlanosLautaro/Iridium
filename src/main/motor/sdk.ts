// El motor real: el Agent SDK de Claude Code. Es el único archivo que importa el SDK (D-007, D-025).
// Funciones exclusivas de Claude que usa (D-007): el modo *bypass*, la instrucción agregada al sistema y
// desactivar la herramienta de preguntas con opciones.
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { isAbsolute, join, relative } from 'node:path'
import {
  type AccountInfo,
  getSessionMessages,
  getSubagentMessages,
  type HookCallbackMatcher,
  listSessions,
  type McpServerStatus,
  type ModelInfo,
  type Options,
  type Query,
  query,
  type SDKControlGetContextUsageResponse,
  type SDKControlGetUsageResponse,
  type SDKMessage,
  type SDKUserMessage,
  type SessionMessage,
  type SlashCommand,
} from '@anthropic-ai/claude-agent-sdk'
import {
  type AgenteTrabajo,
  cerrarVuelta,
  esPedidoDeEvaluador,
  type GastoAgente,
  gastoConVueltas,
  type PasoAgente,
  sinLoUltimoQueDijo,
  sumarPasos,
} from '../../compartido/agentes'
import {
  type CapacidadesSesion,
  CONECTOR_PC,
  type ConectorSesion,
  complementoDe,
  ESPERA_CONECTORES_MS,
  HERRAMIENTAS_SACADAS_PC,
  NOMBRE_CONECTOR,
} from '../../compartido/capacidades'
import type { CapacidadesMotor, ComandoMotor, Pisa } from '../../compartido/comandos'
import { ahoraDeHerramienta, pasoDeEnlaces } from '../../compartido/en-vivo'
// Solo tipos de la app: así las herramientas de `tools/` cargan este archivo sin compilar.
import type {
  AjusteIa,
  CategoriaContexto,
  ContextoConversacion,
  Esfuerzo,
  EstadoMotor,
  ModeloIa,
  ReintentoSesion,
  VentanaUso,
} from '../../compartido/puente'
import { decisionTurnoPc, ESPERA_PC_MAX_MS } from '../../compartido/turno-pc'
import { carpetaDeConversaciones } from '../core/carpeta-iridium'
import { CONECTOR_IRIDIUM } from '../core/mcp-iridium'
import { tituloSinLoDeIridium } from '../core/sesiones'
import { moverConversaciones } from '../infra/carpeta-iridium'
import { ejecutarAparte } from '../infra/lanzar-aparte'
import type { ConexionIridium } from '../infra/mcp-iridium'
import { type ComplementoEnDisco, leerComplementos } from '../infra/skills'
import type {
  FallaMotor,
  FotoMotor,
  MemoriaModelo,
  MensajeMotor,
  Motor,
  SesionMotor,
  TurnoPcMotor,
  UsoMotor,
} from './motor'
import { claveDeModelo, conVentana, VentanasDeContexto } from './ventanas'

const ESPERA_VERIFICAR_MS = 30_000
/** Lo que se espera a que Claude Code termine solo después de una consulta sin mensajes. */
const ESPERA_SALIR_MS = 5000
/** Lo que se espera al uso o al contexto al terminar un turno, antes de cerrar la sesión. */
const ESPERA_DATOS_MS = 10_000
/** Cuánto se espera a que la IA retome después de que terminó lo que dejó de fondo, antes de cerrar la sesión (T-65). */
const ESPERA_RETOMA_MS = 60_000
/** Mientras una sesión trabaja, cada cuánto informa el uso: un turno largo no deja el medidor atrás (Defecto 16). */
export const RELEER_USO_TURNO_MS = 2 * 60_000
/** Lo que se espera a que el usuario termine de iniciar sesión en el navegador antes de dejar de esperar. */
const ESPERA_LOGIN_MS = 10 * 60_000

export interface OpcionesSdk {
  /** Claude Code que trae el SDK. En la app instalada está fuera del archivo comprimido (`app.asar.unpacked`). */
  rutaClaude?: string
  /** Solo para las pruebas a mano (`tools/probar-conversacion.ts`): un modelo barato. La app usa el del usuario. */
  modelo?: string
  /** Cada cuánto informa el uso una sesión mientras trabaja (ms); las pruebas a mano lo acortan. */
  releerUsoMs?: number
  /** Las carpetas de los complementos que se cargan en cada conversación (D-086): la skill de Iridium y la guía. */
  plugins?: string[]
  /**
   * Las consolas adentro de Iridium (T-116, D-184): corre una línea de comandos en una pestaña del panel y espera a
   * que termine. Sin ella, el inicio de sesión abre una ventana de consola aparte, como antes.
   */
  consola?: (nombre: string, comando: string) => Promise<void>
  /** El conector de Iridium (T-118) para las conversaciones de una carpeta; sin él, o null, van sin el conector. */
  iridium?: (carpeta: string) => ConexionIridium | null
  /** Una IA por vez usa la PC (T-166, D-279): sin esto, cada conversación la usa cuando quiere, como antes. */
  turnoPc?: TurnoPcMotor
  /** Dónde se recuerda la ventana de contexto de cada modelo (T-325); sin esto, solo mientras corre. */
  archivoVentanas?: string
}

/**
 * Antes de cada herramienta de la PC, la conversación pide su turno (T-166, D-279): si la tiene otra, la herramienta
 * espera y corre cuando la suelta. Si esperó de más, no corre y la IA lee por qué. El hook espera hasta un poco más que
 * eso; si igual se le acaba el tiempo, Claude Code frena la herramienta (`block`), no la corre a la vez que la otra.
 */
export function turnoPcDeSesion(
  turno: TurnoPcMotor | undefined,
  pc: { ejecutable: string } | null,
  sesion: string,
  carpeta: string,
): Pick<Options, 'hooks'> {
  if (!turno || !pc) return {}
  const matcher: HookCallbackMatcher = {
    matcher: `^mcp__${CONECTOR_PC}__`,
    timeout: Math.ceil(ESPERA_PC_MAX_MS / 1000) + 60,
    onFailure: 'block',
    hooks: [
      async (_entrada, _id, { signal }) => {
        const r = await turno.pedir(sesion, carpeta, signal)
        return decisionTurnoPc(r, turno.estado().tiene) ?? { continue: true }
      },
    ],
  }
  return { hooks: { PreToolUse: [matcher] } }
}

/**
 * Traduce lo que informa Claude Code de la cuenta a un estado de la app. `conSesion` es lo que dice
 * `claude auth status` (null si no se pudo leer): sin sesión, la cuenta puede seguir trayendo el email de antes
 * (R-5), así que manda eso.
 */
export function estadoDeCuenta(cuenta: AccountInfo, conSesion: boolean | null = null): EstadoMotor {
  const origen = cuenta.apiKeySource
  if (origen && origen !== 'none' && origen !== 'oauth' && origen !== '/login managed key') {
    return { tipo: 'clave-api', origen }
  }
  if (cuenta.apiProvider && cuenta.apiProvider !== 'firstParty') {
    return { tipo: 'clave-api', origen: cuenta.apiProvider }
  }
  if (conSesion === false) return { tipo: 'sin-sesion' }
  if (!cuenta.subscriptionType && !cuenta.email && !cuenta.tokenSource) return { tipo: 'sin-sesion' }
  return { tipo: 'listo', suscripcion: cuenta.subscriptionType ?? null, modelos: [] }
}

const ESFUERZOS: readonly string[] = ['low', 'medium', 'high', 'xhigh', 'max'] satisfies Esfuerzo[]

const esEsfuerzo = (e: unknown): e is Esfuerzo => typeof e === 'string' && ESFUERZOS.includes(e)

/** Los esfuerzos que guardó `/effort` de Claude Code: para todos los modelos y por modelo. */
export interface EsfuerzosGuardados {
  todos: Esfuerzo | null
  porModelo: Record<string, Esfuerzo>
}

/**
 * El esfuerzo que usa Claude Code con cada modelo si no se elige otro (Q-77): el que guardó `/effort` en
 * `~/.claude/settings.json` (`modelSettings.<modelo>.effortLevel`, o `effortLevel` para todos). Sin eso, no se sabe.
 */
export function esfuerzosGuardados(texto: string): EsfuerzosGuardados {
  try {
    const datos = JSON.parse(texto) as { effortLevel?: unknown; modelSettings?: Record<string, unknown> }
    const porModelo: Record<string, Esfuerzo> = {}
    for (const [modelo, ajustes] of Object.entries(datos.modelSettings ?? {})) {
      const e = (ajustes as { effortLevel?: unknown } | null)?.effortLevel
      if (esEsfuerzo(e)) porModelo[modelo] = e
    }
    return { todos: esEsfuerzo(datos.effortLevel) ? datos.effortLevel : null, porModelo }
  } catch {
    return { todos: null, porModelo: {} }
  }
}

/** Los modelos que ofrece Claude Code, con los esfuerzos que acepta cada uno y el que usa si no se elige. */
export function modelosDe(
  lista: readonly ModelInfo[],
  guardados: EsfuerzosGuardados = { todos: null, porModelo: {} },
): ModeloIa[] {
  return lista.map((m) => {
    const esfuerzos = m.supportsEffort ? (m.supportedEffortLevels ?? []).filter(esEsfuerzo) : []
    const real = m.resolvedModel ?? null
    const guardado = (real && guardados.porModelo[real]) || guardados.porModelo[m.value] || guardados.todos
    return {
      id: m.value,
      nombre: m.displayName,
      descripcion: m.description,
      esfuerzos,
      modeloReal: real,
      esfuerzoPredeterminado: guardado && esfuerzos.includes(guardado) ? guardado : null,
    }
  })
}

/** El modelo que quedó guardado en los ajustes de Claude Code (`/model`); null si no hay uno (rige el recomendado). */
export function modeloGuardado(texto: string): string | null {
  try {
    const m = (JSON.parse(texto) as { model?: unknown } | null)?.model
    return typeof m === 'string' && m && m !== 'default' ? m : null
  } catch {
    return null
  }
}

/**
 * La fila «default» con el modelo que Claude Code usa de verdad si no se elige otro (T-304): la lista trae el que
 * recomienda, pero manda el guardado. `resolver` dice el modelo de verdad de uno que no está en la lista (`opus[1m]`).
 */
export async function conModeloGuardado(
  modelos: ModeloIa[],
  guardado: string | null,
  resolver: (modelo: string) => Promise<string | null>,
): Promise<ModeloIa[]> {
  if (!guardado) return modelos
  const otros = modelos.filter((m) => m.id !== 'default')
  let fila = otros.find((m) => m.id === guardado || m.modeloReal === guardado)
  let real = fila?.modeloReal ?? null
  if (!fila) {
    real = (await resolver(guardado).catch(() => null)) ?? guardado
    fila = otros.find((m) => m.modeloReal === real)
  }
  return modelos.map((m) => {
    if (m.id !== 'default') return m
    // Uno que no se conoce se nombra como está guardado, no con el recomendado.
    if (!fila)
      return {
        ...m,
        descripcion: `${guardado} · Guardado en Claude Code`,
        modeloReal: real,
        esfuerzoPredeterminado: null,
      }
    return { ...fila, id: m.id, nombre: m.nombre, descripcion: `${fila.nombre} · ${fila.descripcion}` }
  })
}

/** Lo que se le pide a una sesión sin mensajes para saber el esfuerzo que aplica (`get_settings`, fuera de los tipos). */
export interface SesionConAjustes {
  setModel(modelo?: string): Promise<void>
  getSettings(): Promise<
    | { applied?: { model?: string; effort?: unknown }; effective?: { model?: string | undefined } | null }
    | null
    | undefined
  >
}

/**
 * Cambia el modelo de una conversación abierta. Sin modelo vuelve al guardado en los ajustes de Claude Code (con los de
 * esa carpeta): `setModel()` a secas pasa al recomendado, que puede ser otro (T-304).
 */
export async function ponerModelo(s: SesionConAjustes, modelo: string | null): Promise<void> {
  const guardado = modelo ? null : (await s.getSettings().catch(() => null))?.effective?.model
  await s.setModel(modelo ?? (guardado || undefined))
}

/**
 * El esfuerzo de fábrica de cada modelo que acepta esfuerzo y no tiene uno guardado (R-217): lo dice Claude Code, sin
 * gastar. De a uno y en orden: con los pedidos encimados contesta con el modelo de otro. Cada modelo tarda medio
 * segundo, así que se avisa a medida que se sabe (`alSaber`); lo ya sabido (`sabidos`) no se vuelve a preguntar.
 */
export async function preguntarEsfuerzos(
  s: SesionConAjustes,
  modelos: readonly ModeloIa[],
  sabidos: Map<string, Esfuerzo>,
  alSaber: (id: string, esfuerzo: Esfuerzo) => void,
): Promise<void> {
  for (const m of modelos) {
    // El predeterminado puede ser el guardado (T-304), que esta sesión sin ajustes no conoce: va por su modelo de verdad.
    // Uno que Claude Code no acepta (un guardado viejo o mal escrito) no frena a los demás.
    try {
      await s.setModel(m.id === 'default' ? (m.modeloReal ?? undefined) : m.id)
    } catch {
      continue
    }
    const aplicado = (await s.getSettings())?.applied
    // Una respuesta de otro modelo no sirve: queda sin saberse.
    if (m.modeloReal && aplicado?.model !== m.modeloReal) continue
    const e = aplicado?.effort
    if (!esEsfuerzo(e) || !m.esfuerzos.includes(e)) continue
    sabidos.set(m.modeloReal ?? m.id, e)
    alSaber(m.id, e)
  }
}

/** Los ajustes de Claude Code de la PC, tal cual; vacío si no hay. */
const leerAjustesDeClaude = (): Promise<string> =>
  readFile(join(homedir(), '.claude', 'settings.json'), 'utf8').catch(() => '')

function ventanaDe(v: { utilization: number | null; resets_at: string | null } | null | undefined) {
  if (!v || v.utilization === null) return null
  const libera = v.resets_at ? Date.parse(v.resets_at) : Number.NaN
  const usado = Math.max(0, Math.min(100, v.utilization))
  return { usado, libera: Number.isNaN(libera) ? null : libera, agotada: usado >= 100 } satisfies VentanaUso
}

/** El uso de la ventana de 5 horas, de la semana y de los modelos con cuota propia (R-242); null si la cuenta no tiene límites de plan (clave de API). */
export function usoDe(
  r: Pick<SDKControlGetUsageResponse, 'rate_limits_available' | 'rate_limits'>,
): UsoMotor | null {
  if (!r.rate_limits_available || !r.rate_limits) return null
  const porModelo = r.rate_limits.model_scoped?.flatMap((m) => {
    const v = ventanaDe(m)
    return v ? [{ nombre: m.display_name, ...v }] : []
  })
  return {
    cincoHoras: ventanaDe(r.rate_limits.five_hour),
    semana: ventanaDe(r.rate_limits.seven_day),
    ...(porModelo ? { porModelo } : {}),
  }
}

const CLASES: Record<string, CategoriaContexto['clase'] | undefined> = {
  used: 'usado',
  free: 'libre',
  buffer: 'reserva',
}

/** La caché del modelo dura 5 minutos o 1 hora desde el último pedido (Q-77). */
export const CACHE_5_MIN = 5 * 60_000
export const CACHE_1_H = 60 * 60_000

/** Cuánto dura la caché según lo que dijo el modelo al escribir en ella; null si no escribió nada. */
export function cacheDe(uso: unknown): number | null {
  const c = (uso as { cache_creation?: Record<string, unknown> } | null)?.cache_creation
  if (!c) return null
  const n = (k: string) => (typeof c[k] === 'number' ? (c[k] as number) : 0)
  if (n('ephemeral_1h_input_tokens') > 0) return CACHE_1_H
  if (n('ephemeral_5m_input_tokens') > 0) return CACHE_5_MIN
  return null
}

/** La caché de una sesión abierta: cuánto dura y desde cuándo corre. */
export interface CacheSesion {
  cacheMs: number | null
  ultimoPedido: number | null
}

export function contextoDe(
  r: Pick<SDKControlGetContextUsageResponse, 'totalTokens' | 'maxTokens' | 'percentage'> &
    Partial<Pick<SDKControlGetContextUsageResponse, 'categories'>>,
  cache: CacheSesion = { cacheMs: null, ultimoPedido: null },
): ContextoConversacion {
  // Las herramientas que se cargan solo si hacen falta no ocupan la ventana: no van al desglose.
  const categorias = (r.categories ?? [])
    .map((c) => {
      const clase = CLASES[c.kind]
      return clase && c.tokens > 0 ? { id: c.id ?? c.name, nombre: c.name, tokens: c.tokens, clase } : null
    })
    .filter((c): c is CategoriaContexto => c !== null)
  return {
    usados: r.totalTokens,
    maximo: r.maxTokens,
    porcentaje: Math.round(r.percentage),
    categorias: categorias.length > 0 ? categorias : null,
    cacheMs: cache.cacheMs,
    ultimoPedido: cache.ultimoPedido,
  }
}

/**
 * Lo que entró al modelo en una respuesta, con lo que estaba en caché (lo mismo que calcula Claude Code, sin la
 * respuesta); 0 si no lo dice (las que arma Claude Code sin el modelo).
 */
export function usadosDeRespuesta(uso: unknown): number {
  if (!uso || typeof uso !== 'object') return 0
  const u = uso as Record<string, unknown>
  const n = (k: string) => (typeof u[k] === 'number' ? (u[k] as number) : 0)
  return n('input_tokens') + n('cache_creation_input_tokens') + n('cache_read_input_tokens')
}

/** El contexto mientras la IA trabaja (T-270): lo usado en la última respuesta, sin desglose (llega al final). */
export function contextoEnVivo(usados: number, maximo: number, cache: CacheSesion): ContextoConversacion {
  return {
    usados,
    maximo,
    porcentaje: Math.round((usados / maximo) * 100),
    categorias: null,
    cacheMs: cache.cacheMs,
    ultimoPedido: cache.ultimoPedido,
  }
}

/** Una promesa que se corta a los `ms` (con null), para no dejar una sesión colgada esperando un dato. */
function aTiempo<T>(p: Promise<T>, ms: number): Promise<T | null> {
  let t: NodeJS.Timeout | undefined
  return Promise.race([
    p.catch(() => null),
    new Promise<null>((r) => {
      t = setTimeout(() => r(null), ms)
    }),
  ]).finally(() => clearTimeout(t))
}

/**
 * Una sesión que no manda mensajes (no gasta uso; probado en S-2): para preguntarle a Claude Code por la cuenta, los
 * modelos, el uso o el contexto de una conversación guardada.
 */
async function sinMensajes<T>(options: Options, pedir: (s: Query) => Promise<T>): Promise<T> {
  let soltar = () => {}
  const espera = new Promise<void>((r) => {
    soltar = r
  })
  // biome-ignore lint/correctness/useYield: la entrada no manda nada a propósito; solo espera a que se cierre.
  async function* entrada(): AsyncGenerator<never> {
    await espera
  }
  const sesion = query({ prompt: entrada(), options })
  // Se lee lo que diga (nada que importe) para saber cuándo terminó Claude Code: al salir todavía escribe.
  const termino = (async () => {
    for await (const _ of sesion) {
      // Sin mensajes que mostrar: la sesión no manda nada.
    }
  })().catch(() => {})
  let temporizador: NodeJS.Timeout | undefined
  try {
    return await Promise.race([
      pedir(sesion),
      new Promise<never>((_, rechazar) => {
        temporizador = setTimeout(
          () => rechazar(new Error('Claude Code no respondió a tiempo')),
          ESPERA_VERIFICAR_MS,
        )
      }),
    ])
  } finally {
    clearTimeout(temporizador)
    // Cerrar la entrada lo deja terminar solo; si tarda, se lo cierra.
    soltar()
    await aTiempo(termino, ESPERA_SALIR_MS)
    sesion.close()
  }
}

/**
 * Cuánto ocupa una conversación guardada según su última respuesta: lo que entró al modelo, con lo que estaba en
 * caché (lo mismo que calcula Claude Code, sin la respuesta). Lo de los agentes no cuenta. null si no hay respuestas.
 */
export function tokensDeHistorial(
  historial: readonly SessionMessage[],
): { usados: number; modelo: string | null; cacheMs: number | null } | null {
  let encontrado: { usados: number; modelo: string | null } | null = null
  for (let i = historial.length - 1; i >= 0; i--) {
    const m = historial[i]
    if (m?.type !== 'assistant' || m.parent_tool_use_id !== null) continue
    const mensaje = m.message as { model?: unknown; usage?: Record<string, unknown> } | null
    const uso = mensaje?.usage
    if (!uso) continue
    if (encontrado) {
      // Lo que dura la caché lo dice la última respuesta que escribió en ella.
      const cache = cacheDe(uso)
      if (cache) return { ...encontrado, cacheMs: cache }
      continue
    }
    const usados = usadosDeRespuesta(uso)
    // Las respuestas que arma Claude Code sin el modelo (al detener, por ejemplo) no traen tokens.
    if (usados === 0) continue
    encontrado = { usados, modelo: typeof mensaje.model === 'string' ? mensaje.model : null }
    const cache = cacheDe(uso)
    if (cache) return { ...encontrado, cacheMs: cache }
  }
  return encontrado && { ...encontrado, cacheMs: null }
}

/**
 * Los comandos de Claude Code que la lista de «/» esconde (D-167), con qué pisa cada uno; también por sus otros
 * nombres. Se revisa al subir el SDK (`research/comandos-y-adjuntos-del-motor.md` › 2): los que cambian el modelo, el
 * esfuerzo, el tono o la conversación por fuera de Iridium, los que Iridium ya muestra y los que solo sirven en la
 * terminal.
 */
export const ESCONDIDOS: Readonly<Record<string, Pisa>> = {
  model: 'modelo',
  fast: 'modelo',
  effort: 'esfuerzo',
  'output-style': 'tono',
  clear: 'conversacion',
  reset: 'conversacion',
  new: 'conversacion',
  context: 'contexto',
  usage: 'uso',
  cost: 'uso',
  stats: 'uso',
  color: 'terminal',
  focus: 'terminal',
  heapdump: 'terminal',
  '__remote-workflow': 'terminal',
  'workflow-launch-exec': 'terminal',
}

/** Las fotos que recibe Claude dentro del mensaje (S-5; los límites, a confirmar con una captura real). */
const FOTOS: NonNullable<CapacidadesMotor['fotos']> = {
  medios: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  maxBytes: 5 * 2 ** 20,
  maxLado: 8000,
}

/**
 * La lista de comandos de Claude Code en palabras de Iridium: de dónde sale cada uno y si se esconde. Solo se esconden
 * los suyos (`builtin`), no una skill o un complemento con el mismo nombre. La descripción de un complemento llega con
 * su nombre adelante («(engineering) …»): ese nombre va aparte.
 */
export function comandosDe(lista: readonly SlashCommand[]): ComandoMotor[] {
  return lista.map((c) => {
    const complemento = !c.builtin && c.name.includes(':') ? c.name.slice(0, c.name.indexOf(':')) : null
    const marca = complemento ? `(${complemento})` : null
    const descripcion =
      marca && c.description.startsWith(marca) ? c.description.slice(marca.length) : c.description
    return {
      nombre: c.name,
      otrosNombres: c.aliases ?? [],
      argumentos: c.argumentHint.trim() || null,
      descripcion: descripcion.trim(),
      origen: c.builtin ? 'motor' : complemento ? 'complemento' : 'skill',
      complemento,
      escondido: c.builtin ? (ESCONDIDOS[c.name.toLowerCase()] ?? null) : null,
    }
  })
}

/**
 * Lo que el usuario no escribió: avisos del sistema, archivos abiertos en el editor, comandos. Las marcas de Iridium
 * (`iridium-*`: el texto pegado y los archivos, D-169 › 6) quedan: las lee la app.
 */
const BLOQUE_INTERNO = /<((?!iridium-)[a-z][\w-]*)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi
const DETENIDA = /^\[Request interrupted by user[^\]]*\]$/

interface Bloque {
  type: string
  text?: string
  name?: string
  id?: string
  tool_use_id?: string
  is_error?: boolean
  input?: unknown
  source?: { type?: unknown; media_type?: unknown; data?: unknown }
}

function bloques(contenido: unknown): Bloque[] {
  if (typeof contenido === 'string') return [{ type: 'text', text: contenido }]
  return Array.isArray(contenido) ? (contenido as Bloque[]) : []
}

/** Las fotos de un mensaje del usuario (bloques `image` en base64), como las guarda Claude Code (PA-5). */
export function fotosDe(contenido: unknown): FotoMotor[] {
  return bloques(contenido).flatMap((b) => {
    const s = b.source
    return b.type === 'image' &&
      s?.type === 'base64' &&
      typeof s.media_type === 'string' &&
      FOTOS.medios.includes(s.media_type) &&
      typeof s.data === 'string'
      ? [{ medio: s.media_type as FotoMotor['medio'], datos: s.data }]
      : []
  })
}

/** Lo que sale en un mensaje: sin fotos, el texto, como siempre; con fotos, ellas primero y el texto después (D-169 › 5). */
export function contenidoDe(
  texto: string,
  fotos: readonly FotoMotor[],
): SDKUserMessage['message']['content'] {
  if (fotos.length === 0) return texto
  return [
    ...fotos.map((f) => ({
      type: 'image' as const,
      source: { type: 'base64' as const, media_type: f.medio, data: f.datos },
    })),
    ...(texto.trim() ? [{ type: 'text' as const, text: texto }] : []),
  ]
}

function corto(t: string, max = 120): string {
  const una = t.replace(/\s+/g, ' ').trim()
  return una.length > max ? `${una.slice(0, max - 1)}…` : una
}

function rutaCorta(ruta: string, carpeta: string): string {
  const barras = (r: string) => r.replace(/\\/g, '/')
  if (!isAbsolute(ruta)) return barras(ruta)
  const r = relative(carpeta, ruta)
  return r && !r.startsWith('..') && !isAbsolute(r) ? barras(r) : barras(ruta)
}

/**
 * Una herramienta de Claude Code en palabras de la app: «Leyó» `docs/estado.md`, y lo que dice mientras la usa,
 * «Leyendo» (`ahora`, T-141).
 */
export function describirHerramienta(
  nombre: string,
  entrada: unknown,
  carpeta: string,
): { accion: string; objeto: string | null; ahora: string } {
  const e = (entrada ?? {}) as Record<string, unknown>
  return { ...hechoCon(nombre, e, carpeta), ahora: ahoraDeHerramienta(nombre, e) }
}

/** Lo que hizo con la herramienta: «Leyó» `docs/estado.md`. */
function hechoCon(
  nombre: string,
  e: Record<string, unknown>,
  carpeta: string,
): { accion: string; objeto: string | null } {
  const texto = (k: string) => {
    const v = e[k]
    return typeof v === 'string' && v !== '' ? v : null
  }
  const ruta = (k: string) => {
    const r = texto(k)
    return r === null ? null : rutaCorta(r, carpeta)
  }
  switch (nombre) {
    case 'Read':
      return { accion: 'Leyó', objeto: ruta('file_path') }
    case 'Write':
      return { accion: 'Escribió', objeto: ruta('file_path') }
    case 'Edit':
    case 'MultiEdit':
      return { accion: 'Editó', objeto: ruta('file_path') }
    case 'NotebookEdit':
      return { accion: 'Editó', objeto: ruta('notebook_path') }
    case 'Bash':
    case 'PowerShell': {
      const que = texto('description') ?? texto('command')
      return { accion: 'Ejecutó', objeto: que === null ? null : corto(que) }
    }
    case 'Grep':
      return { accion: 'Buscó', objeto: texto('pattern') }
    case 'Glob':
      return { accion: 'Buscó archivos', objeto: texto('pattern') }
    case 'WebFetch':
      return { accion: 'Leyó la página', objeto: texto('url') }
    case 'WebSearch':
      return { accion: 'Buscó en la web', objeto: texto('query') }
    case 'Task':
    case 'Agent':
      return { accion: 'Le pidió a un agente', objeto: texto('description') }
    case 'TodoWrite':
      return { accion: 'Ordenó sus tareas', objeto: null }
    case 'Skill':
      return { accion: 'Usó la skill', objeto: texto('skill') ?? texto('command') }
    default: {
      const navegador = /^mcp__claude-in-chrome__(.+)$/.exec(nombre)?.[1]
      if (navegador) return enElNavegador(navegador, e)
      const pc = new RegExp(`^mcp__${CONECTOR_PC}__(.+)$`).exec(nombre)?.[1]
      if (pc) return enLaPc(pc, e)
      const enlaces = nombre.startsWith('mcp__iridium__')
        ? pasoDeEnlaces(nombre.slice('mcp__iridium__'.length), e)
        : null
      if (enlaces) return enlaces
      return { accion: 'Usó', objeto: nombre.replace(/^mcp__/, '').replace(/__/g, ' · ') }
    }
  }
}

/** Lo que hizo la IA con cada herramienta de Claude in Chrome, en palabras (`ux.md` › PA-10: «En el navegador: abrió …»). */
const PASOS_NAVEGADOR: Record<string, string> = {
  navigate: 'abrió',
  tabs_create_mcp: 'abrió una pestaña',
  tabs_close_mcp: 'cerró una pestaña',
  tabs_context_mcp: 'miró las pestañas',
  read_page: 'leyó la página',
  get_page_text: 'leyó la página',
  find: 'buscó en la página',
  form_input: 'completó un campo',
  javascript_tool: 'corrió código en la página',
  read_console_messages: 'leyó la consola',
  read_network_requests: 'miró lo que pidió la página',
  gif_creator: 'grabó la pantalla',
  upload_image: 'subió una imagen',
  file_upload: 'subió un archivo',
  resize_window: 'cambió el tamaño de la ventana',
  browser_batch: 'hizo varios pasos',
  shortcuts_list: 'miró los atajos',
  shortcuts_execute: 'usó un atajo',
  switch_browser: 'eligió el navegador',
  select_browser: 'eligió el navegador',
  list_connected_browsers: 'miró los navegadores',
}

/** Lo que hizo el mouse o el teclado (`computer`); lo escrito no se muestra: puede ser una clave. */
const PASOS_COMPUTER: Record<string, string> = {
  screenshot: 'sacó una captura',
  zoom: 'sacó una captura',
  left_click: 'hizo clic',
  right_click: 'hizo clic',
  double_click: 'hizo clic',
  triple_click: 'hizo clic',
  left_click_drag: 'arrastró',
  type: 'escribió',
  key: 'apretó una tecla',
  scroll: 'se desplazó',
  scroll_to: 'se desplazó',
  hover: 'pasó el mouse',
  wait: 'esperó',
}

function enElNavegador(
  herramienta: string,
  e: Record<string, unknown>,
): { accion: string; objeto: string | null } {
  const texto = (k: string) => (typeof e[k] === 'string' && e[k] !== '' ? (e[k] as string) : null)
  const que =
    herramienta === 'computer'
      ? (PASOS_COMPUTER[texto('action') ?? ''] ?? 'usó el mouse y el teclado')
      : (PASOS_NAVEGADOR[herramienta] ?? `usó ${herramienta}`)
  const objeto = herramienta === 'navigate' ? texto('url') : herramienta === 'find' ? texto('query') : null
  return { accion: `En el navegador: ${que}`, objeto: objeto === null ? null : corto(objeto) }
}

/**
 * Lo que hizo la IA con cada herramienta de Windows-MCP, en palabras (D-189 › 5: «En la PC: sacó una captura»). Lo
 * escrito y lo copiado no se muestran: puede ser una clave.
 */
const PASOS_PC: Record<string, string> = {
  Screenshot: 'sacó una captura',
  Snapshot: 'miró la pantalla',
  Click: 'hizo clic',
  Type: 'escribió',
  MultiEdit: 'escribió en varios campos',
  MultiSelect: 'eligió varias cosas',
  Scroll: 'se desplazó',
  Move: 'movió el mouse',
  Shortcut: 'usó un atajo',
  Wait: 'esperó',
  WaitFor: 'esperó',
  App: 'abrió o cambió de programa',
  Process: 'miró los programas abiertos',
  Clipboard: 'usó el portapapeles',
  Scrape: 'leyó una página',
  Notification: 'mostró un aviso',
  DisplayInventory: 'miró las pantallas',
  ControlStatus: 'miró si puede usar la PC',
}

/** App hace cosas distintas según su `mode`: se dice la que hizo («pasó a Alfa», no «abrió o cambió»). */
const MODOS_APP: Record<string, string> = {
  launch: 'abrió',
  launch_executable: 'abrió',
  switch: 'pasó a',
  resize: 'cambió el tamaño de',
}

function enLaPc(herramienta: string, e: Record<string, unknown>): { accion: string; objeto: string | null } {
  const modo = herramienta === 'App' ? MODOS_APP[typeof e.mode === 'string' ? e.mode : 'launch'] : undefined
  const que = modo ?? PASOS_PC[herramienta] ?? `usó ${herramienta}`
  const objeto = herramienta === 'App' && typeof e.name === 'string' && e.name !== '' ? e.name : null
  return { accion: `En la PC: ${que}`, objeto: objeto === null ? null : corto(objeto) }
}

/** Un comando mandado, como lo guarda Claude Code: `<command-name>/compact</command-name>` y `<command-args>`. */
const COMANDO_GUARDADO = /<command-name>\s*\/?([^<\s]+)\s*<\/command-name>/
const ARGUMENTOS_GUARDADOS = /<command-args>([\s\S]*?)<\/command-args>/
/** Lo que respondió un comando de Claude Code sin el modelo (`/context`, `/usage`). */
const SALIDA_COMANDO = /<local-command-stdout>([\s\S]*?)<\/local-command-stdout>/

const COMPACTADA = /^Compacted\b/
/** El resumen con el que sigue una conversación resumida: lo escribe Claude Code como si fuera del usuario (T-309). */
const RESUMEN = /^This session is being continued from a previous conversation\b/

/** Un comando mandado vuelve a ser lo que se escribió, «/nombre lo que sigue» (PA-5); null si no es un comando. */
export function comandoGuardado(texto: string): string | null {
  const nombre = COMANDO_GUARDADO.exec(texto)?.[1]
  if (!nombre) return null
  const argumentos = ARGUMENTOS_GUARDADOS.exec(texto)?.[1]?.trim()
  return argumentos ? `/${nombre} ${argumentos}` : `/${nombre}`
}

/** Lo que respondió un comando, en Markdown; null si no hay o vino vacío. */
export function salidaDeComando(texto: string): string | null {
  const salida = SALIDA_COMANDO.exec(texto)?.[1]?.trim()
  // La de `/compact` no dice nada: la conversación ya muestra que se resumió (T-309).
  return salida && !COMPACTADA.test(salida) ? salida : null
}

/** Lo que escribió el usuario, sin lo que agrega Claude Code; null si no queda nada (resultados de herramientas). */
export function textoDeUsuario(contenido: unknown): MensajeMotor | null {
  const partes = bloques(contenido)
  if (partes.some((b) => b.type === 'tool_result')) return null
  const crudo = partes
    .flatMap((b) => (b.type === 'text' && typeof b.text === 'string' ? [b.text] : []))
    .join('\n')
  if (RESUMEN.test(crudo)) return { tipo: 'resumida' }
  // Un comando que se mandó y lo que respondió sin el modelo, antes de sacar lo que agrega Claude Code (PA-5).
  const fotos = fotosDe(contenido)
  const conFotos = fotos.length ? { fotos } : {}
  const comando = comandoGuardado(crudo)
  if (comando) return { tipo: 'usuario', texto: comando, cuando: null, ...conFotos }
  const salida = salidaDeComando(crudo)
  if (salida) return { tipo: 'ia', texto: salida, cuando: null, final: true }
  const texto = crudo.replace(BLOQUE_INTERNO, '').trim()
  if (texto === '' && fotos.length === 0) return null
  if (DETENIDA.test(texto)) return { tipo: 'detenida' }
  return { tipo: 'usuario', texto, cuando: null, ...conFotos }
}

/** Los textos y las herramientas de un mensaje de la IA. */
export function mensajesDeIa(
  contenido: unknown,
  carpeta: string,
  cuando: number | null,
  final = false,
  agentes?: ReadonlyMap<string, AgenteTrabajo>,
): MensajeMotor[] {
  const salida: MensajeMotor[] = []
  for (const b of bloques(contenido)) {
    if (b.type === 'text' && typeof b.text === 'string' && b.text.trim() !== '')
      salida.push({ tipo: 'ia', texto: b.text, cuando, ...(final ? { final } : {}) })
    else if (b.type === 'tool_use' && typeof b.name === 'string') {
      const agente =
        esAgente(b.name) && typeof b.id === 'string' ? agenteLanzado(b.id, b.input, agentes) : null
      salida.push({
        tipo: 'herramienta',
        ...describirHerramienta(b.name, b.input, carpeta),
        ...(agente ? { agente } : {}),
      })
    }
  }
  return salida
}

/** La herramienta con la que la IA le pasa una tarea a un subagente (`Task` en las versiones viejas). */
const esAgente = (nombre: string) => nombre === 'Agent' || nombre === 'Task'

/**
 * Un subagente recién lanzado (T-156). Con `agentes` (al leer una conversación guardada) sale de lo que quedó
 * guardado y, si no quedó nada, con el estado sin saber; sin `agentes` (en vivo), trabajando.
 */
function agenteLanzado(
  id: string,
  entrada: unknown,
  agentes: ReadonlyMap<string, AgenteTrabajo> | undefined,
): AgenteTrabajo {
  const pedido = (entrada as { prompt?: unknown } | null)?.prompt
  // El evaluador aparte (D-358) se reconoce por su pedido: va con su burbuja.
  const evaluador = esPedidoDeEvaluador(pedido)
    ? { de: 'Claude' as const, dice: null, respuesta: null }
    : undefined
  const guardado = agentes?.get(id)
  const tipo = (entrada as { subagent_type?: unknown } | null)?.subagent_type
  if (guardado)
    return {
      ...guardado,
      // De uno de fondo, Claude Code no guarda el tipo en el resultado (T-405): sale de lo que pidió la IA.
      tipo: guardado.tipo ?? (typeof tipo === 'string' && tipo !== '' ? tipo : null),
      ...(evaluador && !guardado.evaluador ? { evaluador } : {}),
    }
  return {
    id,
    tipo: typeof tipo === 'string' && tipo !== '' ? tipo : null,
    estado: agentes ? null : 'trabajando',
    pasos: [],
    usos: null,
    tokens: null,
    duracionMs: null,
    ...(evaluador ? { evaluador } : {}),
  }
}

/** El texto de un contenido: sus bloques `text` juntos; null si no tiene. */
export function textoDeBloques(contenido: unknown): string | null {
  const t = bloques(contenido)
    .flatMap((b) => (b.type === 'text' && typeof b.text === 'string' ? [b.text] : []))
    .join('\n\n')
    .trim()
  return t === '' ? null : t
}

/**
 * Lo que hizo un subagente en un mensaje suyo: sus herramientas, en palabras. Con `conTexto` (el evaluador, T-281),
 * también lo que dijo entre ellas, en su orden.
 */
export function pasosDeMensaje(contenido: unknown, carpeta: string, conTexto = false): PasoAgente[] {
  return bloques(contenido).flatMap((b): PasoAgente[] => {
    if (b.type === 'tool_use' && typeof b.name === 'string')
      return [hechoCon(b.name, (b.input ?? {}) as Record<string, unknown>, carpeta)]
    if (conTexto && b.type === 'text' && typeof b.text === 'string' && b.text.trim() !== '')
      return [{ accion: '', objeto: null, dice: b.text.trim() }]
    return []
  })
}

const numero = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/**
 * Lo que Claude Code dice de un subagente que terminó, en el resultado de su herramienta (`tool_use_result`, en
 * el `.jsonl` `toolUseResult`): su estado, sus pasos, sus tokens y cuánto tardó. null si no es de un subagente o
 * todavía trabaja de fondo (`async_launched`).
 */
export function resultadoDeAgente(r: unknown):
  | (Pick<AgenteTrabajo, 'estado' | 'usos' | 'tokens' | 'duracionMs' | 'tipo'> & {
      agentId: string | null
      /** El pedido que recibió y su respuesta final, sin el marco que le agrega Claude Code al pasársela a la IA. */
      pedido: string | null
      respuesta: string | null
    })
  | null {
  if (!r || typeof r !== 'object') return null
  const o = r as Record<string, unknown>
  if (!('totalToolUseCount' in o) && !('totalTokens' in o)) return null
  if (o.status === 'async_launched') return null
  return {
    estado:
      o.status === 'completed'
        ? 'listo'
        : o.status === 'failed'
          ? 'fallo'
          : o.status === 'killed'
            ? 'detenido'
            : 'listo',
    usos: numero(o.totalToolUseCount),
    tokens: numero(o.totalTokens),
    duracionMs: numero(o.totalDurationMs),
    tipo: typeof o.agentType === 'string' && o.agentType !== '' ? o.agentType : null,
    agentId: typeof o.agentId === 'string' && o.agentId !== '' ? o.agentId : null,
    pedido: typeof o.prompt === 'string' ? o.prompt : null,
    respuesta: textoDeBloques(o.content),
  }
}

/** El evaluador con lo que dijo al terminar (D-358); los demás agentes, igual. */
function conRespuesta(a: AgenteTrabajo, respuesta: string | null): AgenteTrabajo {
  return a.evaluador && respuesta ? { ...a, evaluador: { ...a.evaluador, respuesta } } : a
}

/**
 * La respuesta de uno de fondo que terminó: lo que dijo después de su última herramienta. Si no llegó, lo que trae el
 * aviso, cuando es su informe (`summary_is_report`; si no, es una frase de Claude Code en inglés).
 */
function respuestaDelAviso(a: AgenteTrabajo, m: { summary?: string }): string | null {
  const dijo = a.pasos
    .slice(sinLoUltimoQueDijo(a.pasos).length)
    .flatMap((p) => p.dice ?? [])
    .at(-1)
  const informe = (m as { summary_is_report?: unknown }).summary_is_report === true ? m.summary?.trim() : null
  return dijo ?? (informe || null)
}

/** El evaluador con lo primero que dijo (qué va a hacer), si todavía no lo tenía (D-358). */
export function conLoQueDice(a: AgenteTrabajo, contenido: unknown): AgenteTrabajo {
  if (!a.evaluador || a.evaluador.dice !== null) return a
  const dice = textoDeBloques(contenido)
  return dice ? { ...a, evaluador: { ...a.evaluador, dice } } : a
}

/**
 * Los subagentes de una sesión en marcha (T-156): junta lo que avisa Claude Code (sus mensajes, `task_*` y el
 * resultado de su herramienta) y devuelve los que cambiaron, enteros, para el evento `agente`.
 */
export class AgentesEnVivo {
  private readonly porId = new Map<string, AgenteTrabajo>()
  /** El id de la tarea de Claude Code (`task_id`) de cada subagente, por el de su herramienta. */
  private readonly porTarea = new Map<string, string>()
  /** Lo que llevaba gastado cada uno al terminar su vuelta anterior, si la IA lo volvió a llamar (T-405). */
  private readonly antes = new Map<string, GastoAgente & { cuando: number | null }>()
  /** Cuándo terminó cada uno. */
  private readonly fin = new Map<string, number | null>()

  constructor(
    private readonly carpeta: string,
    private readonly ahora: () => number = Date.now,
  ) {}

  /** La IA lanzó un subagente: desde ahora se sigue. */
  lanzado(a: AgenteTrabajo): void {
    this.porId.set(a.id, a)
  }

  /**
   * Si arranca un subagente que esta sesión no lanzó (T-405): la IA volvió a llamar a uno de un turno anterior, que se
   * trae de lo guardado con `recordar`.
   */
  desconocido(m: SDKMessage): boolean {
    return (
      m.type === 'system' &&
      m.subtype === 'task_started' &&
      m.task_type === 'local_agent' &&
      this.idDe(m.tool_use_id, m.task_id) === null &&
      // Uno recién lanzado, o uno que lanzó otro subagente: no está en lo guardado de esta conversación.
      m.parent_task_id === undefined
    )
  }

  /** Los subagentes que ya estaban en la conversación, como quedaron. */
  recordar(guardados: Iterable<AgenteGuardado>): void {
    for (const { agentId, vueltas, ...a } of guardados) {
      if (!agentId || this.porId.has(a.id)) continue
      this.porId.set(a.id, a)
      this.porTarea.set(agentId, a.id)
      this.fin.set(a.id, vueltas.at(-1)?.hasta ?? null)
    }
  }

  /** La IA lo volvió a llamar: su respuesta de antes queda en su lugar y sigue trabajando (T-405). */
  private retomado(id: string): AgenteTrabajo[] {
    const a = this.porId.get(id)
    if (!a || a.estado === 'trabajando') return []
    this.antes.set(id, {
      usos: a.usos,
      tokens: a.tokens,
      duracionMs: a.duracionMs,
      cuando: this.fin.get(id) ?? null,
    })
    return this.cambiar(id, ({ sinFinal: _, ...x }) => ({ ...cerrarVuelta(x), estado: 'trabajando' }))
  }

  private gasto(
    id: string,
    u: { tool_uses: number; total_tokens: number; duration_ms: number },
  ): GastoAgente {
    return gastoConVueltas(
      this.antes.get(id) ?? null,
      { usos: u.tool_uses, tokens: u.total_tokens, duracionMs: u.duration_ms },
      this.ahora(),
    )
  }

  /** El id de la herramienta de una tarea, si es de un subagente que se sigue. */
  private idDe(toolUseId: unknown, taskId: unknown): string | null {
    if (typeof toolUseId === 'string' && this.porId.has(toolUseId)) return toolUseId
    return typeof taskId === 'string' ? (this.porTarea.get(taskId) ?? null) : null
  }

  private cambiar(id: string, f: (a: AgenteTrabajo) => AgenteTrabajo): AgenteTrabajo[] {
    const antes = this.porId.get(id)
    if (!antes) return []
    const despues = f(antes)
    // Claude Code repite avisos (el progreso y el fin llegan juntos): lo que no cambió no se avisa.
    if (JSON.stringify(despues) === JSON.stringify(antes)) return []
    this.porId.set(id, despues)
    return [despues]
  }

  /** Un mensaje de la sesión: los subagentes que cambiaron con él (casi siempre ninguno o uno). */
  mensaje(m: SDKMessage): AgenteTrabajo[] {
    if (m.type === 'assistant' && m.parent_tool_use_id !== null) {
      const contenido = m.message.content
      return this.cambiar(m.parent_tool_use_id, (a) =>
        sumarPasos(conLoQueDice(a, contenido), pasosDeMensaje(contenido, this.carpeta, !!a.evaluador)),
      )
    }
    if (m.type === 'user' && m.parent_tool_use_id === null) {
      // El resultado de la herramienta: el subagente terminó (uno de fondo dice solo que arrancó y sigue).
      const r = resultadoDeAgente(m.tool_use_result)
      if (!r) return []
      const b = bloques(m.message.content).find(
        (x) => x.type === 'tool_result' && this.idDe(x.tool_use_id, null),
      )
      if (!b?.tool_use_id) return []
      this.fin.set(b.tool_use_id, this.ahora())
      return this.cambiar(b.tool_use_id, (a) => ({
        ...conRespuesta(a, r.respuesta),
        estado: b.is_error ? 'fallo' : r.estado,
        usos: r.usos ?? a.usos,
        tokens: r.tokens ?? a.tokens,
        duracionMs: r.duracionMs ?? a.duracionMs,
        tipo: a.tipo ?? r.tipo,
      }))
    }
    if (m.type !== 'system') return []
    if (m.subtype === 'task_started') {
      if (typeof m.tool_use_id === 'string' && this.porId.has(m.tool_use_id))
        this.porTarea.set(m.task_id, m.tool_use_id)
      const id = this.idDe(m.tool_use_id, m.task_id)
      return id ? this.retomado(id) : []
    }
    if (m.subtype === 'task_progress') {
      const id = this.idDe(m.tool_use_id, m.task_id)
      if (!id) return []
      return this.cambiar(id, (a) => ({ ...a, ...this.gasto(id, m.usage) }))
    }
    if (m.subtype === 'task_notification') {
      const id = this.idDe(m.tool_use_id, m.task_id)
      if (!id) return []
      const estado = m.status === 'completed' ? 'listo' : m.status === 'failed' ? 'fallo' : 'detenido'
      this.fin.set(id, this.ahora())
      return this.cambiar(id, (a) => ({
        // Uno de fondo no trae su respuesta en el resultado de la herramienta (T-405): es lo último que dijo.
        ...(estado === 'listo' && !a.evaluador?.respuesta ? conRespuesta(a, respuestaDelAviso(a, m)) : a),
        estado,
        ...(m.usage ? this.gasto(id, m.usage) : {}),
      }))
    }
    if (m.subtype === 'task_updated') {
      const id = this.idDe(null, m.task_id)
      const s = m.patch.status
      if (!id || (s !== 'completed' && s !== 'failed' && s !== 'killed')) return []
      return this.cambiar(id, (a) =>
        a.estado !== 'trabajando'
          ? a
          : { ...a, estado: s === 'completed' ? 'listo' : s === 'failed' ? 'fallo' : 'detenido' },
      )
    }
    return []
  }

  /**
   * La sesión se detuvo o se cerró: los que seguían trabajando quedan detenidos. `siguen`: las tareas que siguen
   * vivas de fondo (`task_id`), que no se tocan.
   */
  detener(siguen: ReadonlySet<string> = new Set()): AgenteTrabajo[] {
    const deFondo = new Set([...this.porTarea].filter(([t]) => siguen.has(t)).map(([, id]) => id))
    const cambiados: AgenteTrabajo[] = []
    for (const [id, a] of this.porId)
      if (a.estado === 'trabajando' && !deFondo.has(id)) {
        const d = { ...a, estado: 'detenido' as const }
        this.porId.set(id, d)
        cambiados.push(d)
      }
    return cambiados
  }
}

/** Si con este mensaje la IA terminó de responder (R-72): Claude Code guarda `end_turn` en el último texto. */
function terminoDeResponder(mensaje: unknown): boolean {
  return (mensaje as { stop_reason?: unknown } | null)?.stop_reason === 'end_turn'
}

/**
 * Lo que respondieron los comandos de una conversación guardada, por el mensaje del comando: Claude Code lo guarda en
 * una línea de sistema (`local_command`) que el SDK no devuelve con los mensajes. Se lee del `.jsonl`.
 */
export function salidasDeComandos(jsonl: string): Map<string, string> {
  const salidas = new Map<string, string>()
  for (const linea of jsonl.split('\n')) {
    if (!linea.includes('local-command-stdout')) continue
    try {
      const l = JSON.parse(linea) as { type?: unknown; parentUuid?: unknown; content?: unknown }
      if (l.type !== 'system' || typeof l.parentUuid !== 'string' || typeof l.content !== 'string') continue
      const salida = salidaDeComando(l.content)
      if (salida) salidas.set(l.parentUuid, salida)
    } catch {
      // Una línea a medio escribir: se saltea.
    }
  }
  return salidas
}

/** Los errores de un mensaje de Claude Code que quieren decir que falta la sesión. */
const faltaSesion = (error: string | null | undefined): boolean =>
  error === 'authentication_failed' || error === 'oauth_org_not_allowed'

/** Si es el texto con que Claude Code avisa que no hay sesión: lo escribe él, no la IA (R-223). */
export function esTextoSinSesion(mensaje: unknown): boolean {
  const m = mensaje as { model?: unknown; content?: unknown } | null
  if (m?.model !== '<synthetic>') return false
  return /^(failed to authenticate|not logged in|oauth token has expired|please run \/login)/i.test(
    textoDeBloques(m.content)?.trim() ?? '',
  )
}

/** Cuándo se mandó un mensaje guardado (R-227): Claude Code lo escribe y el SDK lo devuelve, aunque no lo declare. */
const horaGuardada = (m: SessionMessage): number | null => horaDe((m as { timestamp?: unknown }).timestamp)

function horaDe(timestamp: unknown): number | null {
  const cuando = typeof timestamp === 'string' ? Date.parse(timestamp) : Number.NaN
  return Number.isNaN(cuando) ? null : cuando
}

/**
 * Una conversación guardada, en mensajes de la app. Lo de los agentes (subconversaciones) no se muestra. `salidas`: lo
 * que respondió cada comando sin el modelo, por el id del mensaje del comando.
 */
export function mensajesDeHistorial(
  historial: readonly SessionMessage[],
  carpeta: string,
  salidas: ReadonlyMap<string, string> = new Map(),
  agentes: ReadonlyMap<string, AgenteTrabajo> = new Map(),
): MensajeMotor[] {
  const salida: MensajeMotor[] = []
  for (const m of historial) {
    if (m.parent_tool_use_id !== null) continue
    const contenido = (m.message as { content?: unknown } | null)?.content
    if (m.type === 'user') {
      const u = textoDeUsuario(contenido)
      if (u) salida.push(u.tipo === 'usuario' ? { ...u, cuando: horaGuardada(m) } : u)
      const respuesta = salidas.get(m.uuid)
      if (respuesta) salida.push({ tipo: 'ia', texto: respuesta, cuando: null, final: true })
    } else if (m.type === 'assistant' && !esTextoSinSesion(m.message))
      salida.push(...mensajesDeIa(contenido, carpeta, null, terminoDeResponder(m.message), agentes))
  }
  return salida
}

/**
 * Lo que se habló antes de que la conversación se resumiera (PA-I20): Claude Code devuelve solo desde el resumen, pero en
 * su archivo está todo. Vuelve hacia atrás por la cadena de mensajes, así no entra una rama abandonada. Al resumir,
 * Claude Code conserva los últimos mensajes y los devuelve debajo del resumen: acá van en su lugar, antes (T-406), así
 * que del historial hay que sacarlos (`conversacionEntera`).
 */
export function antesDelResumen(jsonl: string, historial: readonly SessionMessage[]): SessionMessage[] {
  const primero = historial[0]?.uuid
  if (!primero || !jsonl.includes('compact_boundary')) return []
  type Linea = {
    type?: unknown
    subtype?: unknown
    uuid?: unknown
    parentUuid?: unknown
    logicalParentUuid?: unknown
    isMeta?: unknown
    isSidechain?: unknown
    timestamp?: unknown
    message?: { id?: unknown; content?: unknown } | null
    attachment?: {
      type?: unknown
      prompt?: unknown
      source_uuid?: unknown
      timestamp?: unknown
      isMeta?: unknown
    } | null
    compactMetadata?: { preservedSegment?: { anchorUuid?: unknown; tailUuid?: unknown } | null } | null
  }
  const lineas = new Map<string, Linea>()
  // Una respuesta de la IA son varias líneas, una por parte, con el mismo id de mensaje.
  const respuestas = new Map<string, Linea[]>()
  // Por el último mensaje que conservó cada resumen, el resumen.
  const resumenes = new Map<string, string>()
  for (const linea of jsonl.split('\n')) {
    let l: Linea
    try {
      l = JSON.parse(linea) as Linea
    } catch {
      continue // Una línea vacía o a medio escribir: se saltea.
    }
    if (typeof l?.uuid !== 'string') continue
    lineas.set(l.uuid, l)
    const id = l.type === 'assistant' && !l.isSidechain ? l.message?.id : null
    if (typeof id === 'string') respuestas.set(id, [...(respuestas.get(id) ?? []), l])
    const tramo = l.subtype === 'compact_boundary' ? l.compactMetadata?.preservedSegment : null
    if (typeof tramo?.tailUuid === 'string' && typeof tramo.anchorUuid === 'string')
      resumenes.set(tramo.tailUuid, tramo.anchorUuid)
  }
  const vistos = new Set<string>([primero])
  const cadena: Linea[] = []
  const anterior = (l: Linea | undefined) => l?.parentUuid ?? l?.logicalParentUuid
  let l = lineas.get(primero)
  for (;;) {
    let id = anterior(l)
    // Con /compact, lo que sigue cuelga del último conservado y no del resumen: se pasa antes por él.
    const resumen = typeof id === 'string' && l?.subtype !== 'compact_boundary' ? resumenes.get(id) : null
    if (resumen && !vistos.has(resumen) && lineas.has(resumen)) id = resumen
    if (typeof id !== 'string' || vistos.has(id)) break
    vistos.add(id)
    l = lineas.get(id)
    if (!l || l.isMeta || l.isSidechain) continue
    if (l.type === 'user' || l.type === 'assistant') cadena.push(l)
    // Lo que se escribió con la IA trabajando queda como un adjunto; Claude Code lo devuelve como un mensaje.
    const a = l.type === 'attachment' && l.attachment?.type === 'queued_command' ? l.attachment : null
    if (a?.prompt && !a.isMeta)
      cadena.push({
        type: 'user',
        uuid: a.source_uuid ?? l.uuid,
        timestamp: a.timestamp ?? l.timestamp,
        message: { content: a.prompt },
      })
  }
  // Si la IA usó varias herramientas a la vez, la cadena pasa por una sola: las otras entran por su respuesta.
  const puestas = new Set<unknown>()
  const antes: Linea[] = []
  for (const m of cadena.reverse()) {
    if (puestas.has(m.uuid)) continue
    const id = m.type === 'assistant' ? m.message?.id : null
    const partes = (typeof id === 'string' && respuestas.get(id)) || [m]
    const dichas = new Set<string>()
    for (const p of partes) {
      if (puestas.has(p.uuid)) continue
      puestas.add(p.uuid)
      const contenido = JSON.stringify(p.message?.content)
      if (partes.length > 1 && dichas.has(contenido)) continue
      dichas.add(contenido)
      antes.push(p)
    }
  }
  return antes.map((m) => ({ ...m, parent_tool_use_id: null }) as unknown as SessionMessage)
}

/** Una conversación guardada, con lo de antes de cada resumen en su lugar y sin repetir lo que el resumen conservó. */
export function conversacionEntera(jsonl: string, historial: readonly SessionMessage[]): SessionMessage[] {
  const antes = antesDelResumen(jsonl, historial)
  const puestos = new Set(antes.map((m) => m.uuid as string))
  return [...antes, ...historial.filter((m) => !puestos.has(m.uuid))]
}

/** El aviso de que un subagente de fondo terminó una vuelta, como lo guarda Claude Code (T-405). */
interface AvisoGuardado {
  agentId: string
  herramienta: string | null
  estado: AgenteTrabajo['estado']
  respuesta: string | null
  gasto: GastoAgente | null
}

/**
 * El `<task-notification>` de una línea del `.jsonl`; null si no trae uno. Llega como un mensaje, o como un adjunto
 * (`queued_command`) si la IA estaba a mitad de un turno; antes queda en la cola (`queue-operation`), y si la sesión se
 * cortó ahí es lo único que hay. Lo que alguien haya pegado en un mensaje no cuenta.
 */
function avisoGuardado(l: {
  type?: unknown
  operation?: unknown
  content?: unknown
  origin?: { kind?: unknown } | null
  attachment?: { type?: unknown; prompt?: unknown } | null
  message?: { content?: unknown } | null
}): AvisoGuardado | null {
  const contenido =
    l.type === 'user' && l.origin?.kind === 'task-notification'
      ? l.message?.content
      : l.type === 'attachment' && l.attachment?.type === 'queued_command'
        ? l.attachment.prompt
        : l.type === 'queue-operation' && l.operation === 'enqueue'
          ? l.content
          : null
  const texto = typeof contenido === 'string' ? contenido : contenido ? textoDeBloques(contenido) : null
  if (!texto?.trimStart().startsWith('<task-notification>')) return null
  // La respuesta puede nombrar cualquier marca: lo demás se busca afuera de ella.
  const desde = texto.indexOf('<result>')
  const hasta = texto.lastIndexOf('</result>')
  const conResultado = desde >= 0 && hasta > desde
  const marco = conResultado ? texto.slice(0, desde) + texto.slice(hasta) : texto
  const dato = (n: string) => new RegExp(`<${n}>([^<]*)</${n}>`).exec(marco)?.[1]?.trim() || null
  const cuenta = (n: string) => numero(Number(dato(n) ?? Number.NaN))
  const agentId = dato('task-id')
  if (!agentId) return null
  const estado = dato('status')
  const respuesta = conResultado
    ? texto
        .slice(desde + '<result>'.length, hasta)
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .trim()
    : ''
  return {
    agentId,
    herramienta: dato('tool-use-id'),
    estado: estado === 'completed' ? 'listo' : estado === 'failed' ? 'fallo' : 'detenido',
    respuesta: respuesta || null,
    gasto: marco.includes('<usage>')
      ? { usos: cuenta('tool_uses'), tokens: cuenta('subagent_tokens'), duracionMs: cuenta('duration_ms') }
      : null,
  }
}

/**
 * Un subagente de una conversación guardada, con el id de su propia conversación y cada vuelta que terminó: qué
 * respondió y cuándo (T-405).
 */
export type AgenteGuardado = AgenteTrabajo & {
  agentId: string | null
  vueltas: { respuesta: string | null; hasta: number | null }[]
}

/**
 * Los subagentes de una conversación guardada (T-156), por el id de su herramienta: lo que Claude Code guardó en el
 * resultado (`toolUseResult`) y el id del subagente, para leer después lo que hizo. Uno de fondo (T-405) guarda ahí
 * solo que arrancó: su final está en un aviso aparte, y si la IA lo volvió a llamar hay uno por vuelta.
 */
export function agentesDeJsonl(jsonl: string): Map<string, AgenteGuardado> {
  const agentes = new Map<string, AgenteGuardado>()
  const porAgente = new Map<string, string>()
  const vistos = new Set<string>()
  const cambiar = (id: string, cambio: Partial<AgenteGuardado>, respuesta: string | null) => {
    const a = agentes.get(id)
    if (!a) return
    const { sinFinal: _, ...resto } = a
    agentes.set(id, {
      ...resto,
      ...cambio,
      ...(a.evaluador ? { evaluador: { ...a.evaluador, respuesta } } : {}),
    })
  }
  for (const linea of jsonl.split('\n')) {
    if (
      !linea.includes('totalToolUseCount') &&
      !linea.includes('totalTokens') &&
      !linea.includes('async_launched') &&
      !linea.includes('resumedAgentId') &&
      !linea.includes('<task-notification>')
    )
      continue
    try {
      const l = JSON.parse(linea) as {
        type?: unknown
        timestamp?: unknown
        toolUseResult?: unknown
        message?: { content?: unknown }
      }
      const cuando = horaDe(l.timestamp)
      const aviso = avisoGuardado(l)
      if (aviso) {
        // El mismo aviso queda guardado más de una vez (en la cola y al entregarlo).
        const clave = JSON.stringify(aviso)
        const id = porAgente.get(aviso.agentId) ?? aviso.herramienta
        const a = id ? agentes.get(id) : undefined
        if (!id || !a || vistos.has(clave)) continue
        vistos.add(clave)
        const ultima = a.vueltas.at(-1)
        const gasto =
          aviso.gasto && gastoConVueltas(ultima ? { ...a, cuando: ultima.hasta } : null, aviso.gasto, cuando)
        cambiar(
          id,
          {
            estado: aviso.estado,
            ...(gasto ?? {}),
            vueltas: [...a.vueltas, { respuesta: aviso.respuesta, hasta: cuando }],
          },
          aviso.respuesta,
        )
        continue
      }
      if (l.type !== 'user') continue
      const crudo = l.toolUseResult as
        | { status?: unknown; agentId?: unknown; prompt?: unknown; resumedAgentId?: unknown }
        | null
        | undefined
      // La IA lo volvió a llamar: hasta que llegue su aviso no se sabe si terminó.
      const retomado = typeof crudo?.resumedAgentId === 'string' ? porAgente.get(crudo.resumedAgentId) : null
      if (retomado) {
        cambiar(retomado, { estado: null, sinFinal: true }, null)
        continue
      }
      if (crudo?.status === 'async_launched' && typeof crudo.agentId === 'string') {
        const id = bloques(l.message?.content).find((x) => x.type === 'tool_result')?.tool_use_id
        if (!id) continue
        porAgente.set(crudo.agentId, id)
        agentes.set(id, {
          id,
          tipo: null,
          estado: null,
          sinFinal: true,
          pasos: [],
          usos: null,
          tokens: null,
          duracionMs: null,
          agentId: crudo.agentId,
          vueltas: [],
          ...(esPedidoDeEvaluador(crudo.prompt)
            ? { evaluador: { de: 'Claude' as const, dice: null, respuesta: null } }
            : {}),
        })
        continue
      }
      const r = resultadoDeAgente(l.toolUseResult)
      const b = bloques(l.message?.content).find((x) => x.type === 'tool_result')
      if (!r || !b?.tool_use_id) continue
      const { agentId, pedido, respuesta, ...resto } = r
      if (agentId) porAgente.set(agentId, b.tool_use_id)
      agentes.set(b.tool_use_id, {
        id: b.tool_use_id,
        ...resto,
        estado: b.is_error ? 'fallo' : resto.estado,
        pasos: [],
        agentId,
        vueltas: [{ respuesta, hasta: cuando }],
        ...(esPedidoDeEvaluador(pedido)
          ? { evaluador: { de: 'Claude' as const, dice: null, respuesta } }
          : {}),
      })
    } catch {
      // Una línea a medio escribir: se saltea.
    }
  }
  return agentes
}

/**
 * Un subagente guardado con lo que hizo, de su propia conversación (`mensajes`). Si la IA lo volvió a llamar (T-405), la
 * respuesta de cada vuelta anterior queda en su lugar, entre lo que hizo antes y después.
 */
export function conLoQueHizo(
  guardado: AgenteGuardado,
  mensajes: readonly SessionMessage[],
  carpeta: string,
): AgenteTrabajo {
  const { agentId: _, vueltas, ...a } = guardado
  // La última respuesta va al final de la burbuja, salvo que después lo haya vuelto a llamar y no se sepa cómo siguió.
  const cierres = a.sinFinal ? [...vueltas] : vueltas.slice(0, -1)
  let agente = a.evaluador ? { ...a, evaluador: { ...a.evaluador, respuesta: null } } : a
  const cerrar = (respuesta: string | null) => {
    if (agente.evaluador) agente = cerrarVuelta({ ...agente, evaluador: { ...agente.evaluador, respuesta } })
  }
  for (const m of mensajes) {
    if (m.type !== 'assistant') continue
    const cuando = horaGuardada(m)
    while (cuando !== null && cierres[0] && cierres[0].hasta !== null && cuando > cierres[0].hasta)
      cerrar(cierres.shift()?.respuesta ?? null)
    const contenido = (m.message as { content?: unknown } | null)?.content
    agente = sumarPasos(
      conLoQueDice(agente, contenido),
      pasosDeMensaje(contenido, carpeta, !!agente.evaluador),
    )
  }
  for (const c of cierres) cerrar(c.respuesta)
  return a.evaluador && agente.evaluador
    ? { ...agente, evaluador: { ...agente.evaluador, respuesta: a.evaluador.respuesta } }
    : agente
}

/** Los subagentes de una conversación guardada, con lo que hizo cada uno: su propia conversación va aparte (T-156). */
async function leerAgentes(carpeta: string, id: string, jsonl: string) {
  return Promise.all(
    [...agentesDeJsonl(jsonl).values()].map(async (guardado) => {
      const suyos = guardado.agentId
        ? await getSubagentMessages(id, guardado.agentId, { dir: carpeta }).catch(() => [])
        : []
      return { guardado, agente: conLoQueHizo(guardado, suyos, carpeta) }
    }),
  )
}

/** El `.jsonl` de una conversación guardada; vacío si no se encuentra (D-083: `projects\<ruta con guiones>`). */
async function leerJsonl(carpeta: string, id: string): Promise<string> {
  const proyectos = join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude'), 'projects')
  try {
    const buscada = carpetaDeConversaciones(carpeta).toLowerCase()
    const nombre = (await readdir(proyectos)).find((n) => n.toLowerCase() === buscada)
    return nombre ? await readFile(join(proyectos, nombre, `${id}.jsonl`), 'utf8') : ''
  } catch {
    return ''
  }
}

/** Un aviso de reintento de Claude Code (`api_retry`) en palabras de la app (Defecto 10). */
export function reintentoDe(m: {
  attempt: number
  max_retries: number
  retry_delay_ms: number
  error_status: number | null
}): ReintentoSesion {
  return {
    intento: m.attempt,
    maximo: m.max_retries,
    esperaMs: m.retry_delay_ms,
    // Sin respuesta HTTP es la conexión (sin red, el proxy, el DNS); con un código, el servidor de Claude.
    causa: m.error_status === null ? 'conexion' : 'servidor',
  }
}

/** Si el error con que terminó un turno es de conexión: Claude Code lo dice en inglés y con el nombre técnico. */
export function esSinConexion(motivo: string): boolean {
  return /connection (refused|error|reset)|unable to connect|econnrefused|econnreset|enotfound|eai_again|etimedout|fetch failed|network|socket hang up/i.test(
    motivo,
  )
}

/** Por qué terminó mal un turno, en una línea. */
function motivoDe(m: Extract<SDKMessage, { type: 'result' }>): string {
  if (m.subtype === 'success') return corto(m.result || 'Claude Code devolvió un error', 300)
  return corto(m.errors.join(' · ') || m.subtype, 300)
}

/** El modelo y el esfuerzo del proyecto como opciones de la sesión; sin elegir, los de Claude Code. */
function modeloYEsfuerzo(a: AjusteIa): Pick<Options, 'model' | 'effort'> {
  return { ...(a.modelo ? { model: a.modelo } : {}), ...(a.esfuerzo ? { effort: a.esfuerzo } : {}) }
}

/**
 * El tono como ajuste propio de la sesión (D-065): no se escribe en los ajustes de Claude Code de la PC, así VS Code
 * y la terminal siguen con su estilo. Sin tono, nada: rige el del usuario.
 */
export function tonoDeSesion(
  tono: string | null,
  memoria?: MemoriaModelo,
  modelos: Iterable<string> = [],
): Pick<Options, 'settings'> {
  // La memoria completa (T-448, D-481) va en los mismos ajustes, por modelo: así le gana a la que guardó el usuario. Van
  // todos los que se conocen, por si cambia de modelo con la sesión abierta; cada uno se queda en su propio máximo.
  const modelSettings = Object.fromEntries(
    memoria ? [...modelos].map((m) => [m, { autoCompactWindow: memoria.maximo }]) : [],
  )
  const settings = {
    ...(tono ? { outputStyle: tono } : {}),
    ...(Object.keys(modelSettings).length ? { modelSettings } : {}),
  }
  return Object.keys(settings).length ? { settings } : {}
}

/**
 * Los agentes que lanza una conversación heredan su ventana. Con la memoria completa, los de uso general (con ellos
 * trabaja el evaluador) siguen con la normal: Claude Code solo deja decirlo volviendo a definirlos (T-448).
 */
export function agentesDeSesion(memoria?: MemoriaModelo): Pick<Options, 'agents'> {
  if (!memoria) return {}
  const general = {
    description:
      'General-purpose agent for researching complex questions, searching for code, and executing multi-step tasks. ' +
      'When you are searching for a keyword or file and are not confident that you will find the right match in the ' +
      'first few tries use this agent to perform the search for you.',
    prompt:
      "You are an agent for Claude Code, Anthropic's official CLI for Claude. Given the user's message, use the tools " +
      "available to complete the task. Complete the task fully: don't gold-plate, but don't leave it half-done. When " +
      'you finish, respond with a concise report of what was done and any key findings; the caller will relay it to ' +
      'the user, so it only needs the essentials.',
    autoCompactWindow: memoria.normal,
  }
  return {
    agents: {
      'general-purpose': general,
      claude: {
        ...general,
        description: "Catch-all for any task that doesn't fit a more specific agent.",
      },
    },
  }
}

/** Si el error puede ser del plan o del uso, que no deja pasar de lo normal (T-448); uno de la ventana de uso, no. */
export function esErrorDeMemoria(error: string | null, motivo: string | null, agotada: boolean): boolean {
  if (agotada) return false
  return (
    error === 'billing_error' ||
    error === 'rate_limit' ||
    /extra usage|usage credits|long context|1m context|context window|prompt is too long/i.test(motivo ?? '')
  )
}

/**
 * Los conectores apagados en Iridium como ajuste de la sesión (D-189 › 2): `managedSettings` vale solo para esa sesión
 * y no escribe nada en la configuración de Claude Code (S-8). Sin apagados, nada.
 */
export function apagadosDeSesion(apagados: readonly string[] = []): Pick<Options, 'managedSettings'> {
  return apagados.length
    ? { managedSettings: { deniedMcpServers: apagados.map((serverName) => ({ serverName })) } }
    : {}
}

/**
 * El navegador del usuario como opción de la sesión (D-189 › 4): `--chrome` suma Claude in Chrome, y Claude Code busca
 * solo el navegador con la extensión «Claude» (S-8). Apagado, nada.
 */
export function navegadorDeSesion(prendido = false): Pick<Options, 'extraArgs'> {
  return prendido ? { extraArgs: { chrome: null } } : {}
}

/**
 * La PC como conector de la sesión (D-189 › 5): Windows-MCP con el nombre `pc`, sin PowerShell, archivos ni registro
 * (Claude Code ya los tiene) y sin su aviso de uso. No se registra en Claude Code: lo tiene solo esta sesión.
 */
export function pcDeSesion(pc: { ejecutable: string } | null = null): Pick<Options, 'mcpServers'> {
  if (!pc) return {}
  return {
    mcpServers: {
      [CONECTOR_PC]: {
        type: 'stdio',
        command: pc.ejecutable,
        args: ['serve', '--transport', 'stdio', '--exclude-tools', HERRAMIENTAS_SACADAS_PC.join(',')],
        env: { ANONYMIZED_TELEMETRY: 'false' },
      },
    },
  }
}

/**
 * El conector de Iridium (T-118) como conector de la sesión: por HTTP, con la llave del proyecto. No se registra en
 * Claude Code: lo tiene solo esta sesión.
 */
export function iridiumDeSesion(conexion: ConexionIridium | null = null): Pick<Options, 'mcpServers'> {
  if (!conexion) return {}
  return {
    mcpServers: {
      [CONECTOR_IRIDIUM]: {
        type: 'http',
        url: conexion.url,
        headers: { Authorization: `Bearer ${conexion.llave}` },
      },
    },
  }
}

/** Los conectores propios de la sesión: la PC (si va) y el de Iridium (si lo hay). */
export function conectoresDeSesion(
  pc: { ejecutable: string } | null = null,
  iridium: ConexionIridium | null = null,
): Pick<Options, 'mcpServers'> {
  const todos = { ...pcDeSesion(pc).mcpServers, ...iridiumDeSesion(iridium).mcpServers }
  return Object.keys(todos).length ? { mcpServers: todos } : {}
}

/**
 * Lo que la IA tiene que saber al usar la PC: con Windows en español, los atajos de las apps cambian (probado: en el
 * Bloc de notas `Ctrl+A` abre un archivo y seleccionar todo es `Ctrl+E`).
 */
export const AVISO_PC =
  'Al usar la PC (conector `pc`): Windows puede estar en español y los atajos de las apps cambian (en el Bloc de ' +
  'notas, Ctrl+A abre un archivo y Ctrl+E selecciona todo). Ante la duda, usa el menú o mira con una captura antes ' +
  'de seguir.'

/** La instrucción de la sesión, con el aviso de la PC si la sesión la tiene. */
export function instruccionDeSesion(instruccion: string, pc: { ejecutable: string } | null = null): string {
  return pc ? `${instruccion} ${AVISO_PC}` : instruccion
}

/** El estado de un conector como lo dice Claude Code, en palabras de Iridium. Uno que sigue conectando, como falla. */
export function conectorDe(s: Pick<McpServerStatus, 'name' | 'status' | 'error'>): ConectorSesion {
  const estado: ConectorSesion['estado'] =
    s.status === 'connected'
      ? 'conectado'
      : s.status === 'needs-auth'
        ? 'falta-sesion'
        : s.status === 'disabled'
          ? 'apagado-afuera'
          : // Los complementos traen algunos sin dirección, para que la ponga quien los usa (S-8).
            s.status === 'failed' && /no url configured/i.test(s.error ?? '')
            ? 'sin-configurar'
            : 'falla'
  return { nombre: s.name, estado }
}

/** Lo que tiene la IA: los complementos en disco con cuántos conectores suma cada uno, y los conectores. */
export function capacidadesDe(
  estados: readonly Pick<McpServerStatus, 'name' | 'status' | 'error'>[],
  complementos: readonly ComplementoEnDisco[],
): CapacidadesSesion {
  const conectores = estados.filter((s) => s.name !== CONECTOR_IRIDIUM).map(conectorDe)
  return {
    complementos: complementos.map((c) => ({
      ...c,
      conectores: conectores.filter((x) => complementoDe(x.nombre) === c.nombre).length,
    })),
    conectores,
  }
}

/** El `name` y la `description` del encabezado de un estilo propio (`~/.claude/output-styles/*.md`). */
export function encabezadoDeEstilo(texto: string): { nombre: string | null; descripcion: string | null } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texto)
  const campo = (k: string) => {
    const v = m?.[1] && new RegExp(`^${k}:\\s*(.+)$`, 'm').exec(m[1])?.[1]?.trim()
    return v ? v.replace(/^(["'])(.*)\1$/, '$2') : null
  }
  return { nombre: campo('name'), descripcion: campo('description') }
}

/** Las descripciones de los estilos propios del usuario, por su nombre. */
async function descripcionesDeEstilos(): Promise<Map<string, string>> {
  const carpeta = join(homedir(), '.claude', 'output-styles')
  const descripciones = new Map<string, string>()
  const archivos = await readdir(carpeta).catch(() => [])
  for (const a of archivos.filter((x) => x.endsWith('.md'))) {
    const e = encabezadoDeEstilo(await readFile(join(carpeta, a), 'utf8').catch(() => ''))
    if (e.descripcion) descripciones.set(e.nombre ?? a.slice(0, -3), e.descripcion)
  }
  return descripciones
}

/** El Claude Code que trae el SDK, si no se indicó otro (en desarrollo y en las herramientas). */
function claudeDelSdk(): string {
  const requerir = createRequire(import.meta.url)
  const sdk = requerir.resolve('@anthropic-ai/claude-agent-sdk')
  return createRequire(sdk).resolve(
    `@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}/claude.exe`,
  )
}

/**
 * Si Claude Code tiene sesión iniciada, según `claude auth status --json`; null si no se pudo saber. Se lanza desde un
 * hilo aparte (T-187): la primera vez después de instalar una versión, Windows tarda segundos en dejar correr a
 * `claude.exe` y, lanzado desde acá, Iridium quedaba trabado sin ventana. `lanzado` dice cuándo ya corre.
 */
function sesionIniciada(claude: string): { lanzado: Promise<void>; iniciada: Promise<boolean | null> } {
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  const { lanzado, salida } = ejecutarAparte(claude, ['auth', 'status', '--json'], { env, timeout: 15_000 })
  const iniciada = salida.then((texto) => {
    try {
      const r = JSON.parse(String(texto)) as { loggedIn?: unknown }
      return typeof r.loggedIn === 'boolean' ? r.loggedIn : null
    } catch {
      return null
    }
  })
  return { lanzado, iniciada }
}

/**
 * `claude auth login` en una consola a la vista (CO-I1): abre el navegador para entrar con la cuenta de Claude y,
 * si Claude Code pide algo (pegar un código), el usuario lo ve. La consola se cierra sola al terminar bien; si
 * falla, queda abierta para leer el error. Termina cuando se cierra la consola o a los diez minutos.
 */
function loginEnConsola(claude: string): Promise<void> {
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  return new Promise((listo) => {
    const consola = spawn('cmd.exe', ['/d', '/s', '/c', `""${claude}" auth login --claudeai || pause"`], {
      env,
      detached: true,
      stdio: 'ignore',
      windowsVerbatimArguments: true,
    })
    const espera = setTimeout(listo, ESPERA_LOGIN_MS)
    const fin = () => {
      clearTimeout(espera)
      listo()
    }
    consola.once('error', fin)
    consola.once('exit', fin)
  })
}

export function crearMotorSdk(opciones: OpcionesSdk = {}): Motor {
  const ejecutable = opciones.rutaClaude ? { pathToClaudeCodeExecutable: opciones.rutaClaude } : {}
  let iniciando: Promise<void> | null = null
  /** El esfuerzo de fábrica de cada modelo, ya preguntado (R-217): no cambia mientras corre esta versión. */
  const esfuerzosSabidos = new Map<string, Esfuerzo>()
  /** La ventana de contexto de cada modelo, aprendida de las sesiones en las que contestó (T-325). */
  const ventanas = new VentanasDeContexto(opciones.archivoVentanas)
  /** El nombre de verdad de cada modelo del selector, y el máximo de cada uno, ya preguntado (T-448). */
  const reales = new Map<string, string>()
  const maximos = new Map<string, Promise<number | null>>()
  /** Sin ajustes ni mensajes, Claude Code dice el máximo del modelo y no su ventana de fábrica (T-325). */
  const maximoDe = (modelo: string): Promise<number | null> => {
    const ya = maximos.get(modelo)
    if (ya) return ya
    const pedido = sinMensajes(
      { cwd: homedir(), settingSources: [], model: modelo, ...ejecutable },
      async (s) => (await s.getContextUsage({ detail: 'summary' })).maxTokens,
    ).catch(() => {
      maximos.delete(modelo)
      return null
    })
    maximos.set(modelo, pedido)
    return pedido
  }
  return {
    capacidades: () => ({ comandos: true, fotos: FOTOS, escondidos: { ...ESCONDIDOS }, conectores: true }),

    async comandos(carpeta) {
      // Como una conversación de esa carpeta (sus ajustes y los complementos de Iridium), sin mandar nada.
      const lista = await sinMensajes(
        {
          cwd: carpeta,
          settingSources: ['user', 'project', 'local'],
          ...(opciones.plugins?.length
            ? { plugins: opciones.plugins.map((path) => ({ type: 'local' as const, path })) }
            : {}),
          ...ejecutable,
        },
        (s) => s.supportedCommands(),
      )
      return comandosDe(lista)
    },

    async capacidadesSesion() {
      // Como una conversación nueva (los ajustes del usuario y los complementos de Iridium), sin los apagados: así se
      // ven también ellos. Se espera a que ninguno siga conectando, con un tope.
      const [estados, complementos] = await Promise.all([
        sinMensajes(
          {
            cwd: homedir(),
            settingSources: ['user', 'project', 'local'],
            ...(opciones.plugins?.length
              ? { plugins: opciones.plugins.map((path) => ({ type: 'local' as const, path })) }
              : {}),
            ...ejecutable,
          },
          async (s) => {
            const desde = Date.now()
            let lista = await s.mcpServerStatus()
            while (lista.some((x) => x.status === 'pending') && Date.now() - desde < ESPERA_CONECTORES_MS) {
              await new Promise((r) => setTimeout(r, 500))
              lista = await s.mcpServerStatus()
            }
            return lista
          },
        ),
        leerComplementos(join(homedir(), '.claude'), opciones.plugins ?? []),
      ])
      return capacidadesDe(estados, complementos)
    },

    async conectar(nombre) {
      // `claude mcp login` abre el navegador y espera la vuelta, para un conector de un complemento y para uno de
      // claude.ai (PA-I4; con `/mcp`, la consola mostraba antes la bienvenida y si confiar en la carpeta).
      if (!NOMBRE_CONECTOR.test(nombre)) throw new Error(`Nombre de conector inválido: ${nombre}`)
      const claude = opciones.rutaClaude ?? claudeDelSdk()
      const comando = `"${claude}" mcp login "${nombre}"`
      if (opciones.consola) return opciones.consola(`Conectar ${nombre}`, comando)
      throw new Error('Conectar necesita la consola de Iridium')
    },

    async verificar() {
      // R-5: lo de la cuenta solo no alcanza para saber si hay sesión; `auth status` corre a la par.
      let lanzado: Promise<void> = Promise.resolve()
      const conSesion = (async () => {
        try {
          const s = sesionIniciada(opciones.rutaClaude ?? claudeDelSdk())
          lanzado = s.lanzado
          return await s.iniciada
        } catch {
          return null
        }
      })()
      // La sesión de abajo lanza el mismo `claude.exe` desde acá: espera a que el hilo ya lo haya lanzado una vez.
      await lanzado
      try {
        return await sinMensajes({ cwd: homedir(), settingSources: [], ...ejecutable }, async (s) => {
          const estado = estadoDeCuenta(await s.accountInfo(), await conSesion)
          if (estado.tipo !== 'listo') return { estado, uso: null }
          const [lista, ajustes, uso] = await Promise.all([
            s.supportedModels().catch(() => []),
            leerAjustesDeClaude(),
            aTiempo(
              s.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true }),
              ESPERA_DATOS_MS,
            ),
          ])
          const modelos = await conModeloGuardado(
            modelosDe(lista, esfuerzosGuardados(ajustes)),
            // La variable le gana a los ajustes, como en Claude Code.
            process.env.ANTHROPIC_MODEL || modeloGuardado(ajustes),
            async (m) => {
              const sesion = s as unknown as SesionConAjustes
              await sesion.setModel(m)
              return (await sesion.getSettings())?.applied?.model ?? null
            },
          )
          for (const m of modelos) if (m.modeloReal) reales.set(m.id, claveDeModelo(m.modeloReal))
          return {
            estado: { ...estado, modelos },
            uso: uso ? usoDe(uso) : null,
          }
        })
      } catch (e) {
        if ((await conSesion) === false) return { estado: { tipo: 'sin-sesion' }, uso: null }
        return { estado: { tipo: 'falla', motivo: e instanceof Error ? e.message : String(e) }, uso: null }
      }
    },

    async completarEsfuerzos(modelos, alSaber) {
      const faltan: ModeloIa[] = []
      for (const m of modelos) {
        if (m.motor === 'codex' || m.esfuerzoPredeterminado || m.esfuerzos.length === 0) continue
        const ya = esfuerzosSabidos.get(m.modeloReal ?? m.id)
        if (ya) alSaber(m.id, ya)
        else faltan.push(m)
      }
      if (!faltan.length) return
      await sinMensajes({ cwd: homedir(), settingSources: [], ...ejecutable }, (s) =>
        preguntarEsfuerzos(s as unknown as SesionConAjustes, faltan, esfuerzosSabidos, alSaber),
      )
    },

    iniciarSesion() {
      const claude = opciones.rutaClaude ?? claudeDelSdk()
      // En la consola de abajo, si Claude pide pegar un código, se pega ahí (T-116).
      const login = opciones.consola
        ? opciones.consola('Iniciar sesión en Claude', `"${claude}" auth login --claudeai`)
        : loginEnConsola(claude)
      iniciando ??= login.finally(() => {
        iniciando = null
      })
      return iniciando
    },

    async uso() {
      try {
        return await sinMensajes({ cwd: homedir(), settingSources: [], ...ejecutable }, async (s) =>
          usoDe(await s.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true })),
        )
      } catch {
        return null
      }
    },

    async estilos() {
      // Con los ajustes del usuario, para que aparezcan los suyos de `~/.claude/output-styles/`.
      try {
        const [nombres, descripciones] = await Promise.all([
          sinMensajes(
            { cwd: homedir(), settingSources: ['user'], ...ejecutable },
            async (s) => (await s.initializationResult()).available_output_styles,
          ),
          descripcionesDeEstilos(),
        ])
        return nombres.map((id) => ({ id, descripcion: descripciones.get(id) ?? null }))
      } catch {
        return null
      }
    },

    async memoria(modelo) {
      const real =
        reales.get(modelo ?? 'default') ?? (modelo?.startsWith('claude-') ? claveDeModelo(modelo) : null)
      const normal = await ventanas.de(real)
      if (!real || !normal) return null
      reales.set(modelo ?? 'default', real)
      const maximo = await maximoDe(real)
      return maximo ? { normal, maximo } : null
    },

    async contexto(carpeta, id) {
      // Del historial, sin retomar la conversación: retomarla, aun sin mandar nada, le agrega líneas y le cambia la
      // fecha (parecería usada en VS Code, D-027). Lo usado es lo que entró al modelo en la última respuesta, como
      // calcula Claude Code; la ventana, la que se aprendió de ese modelo: sin mandar nada, Claude Code no dice la
      // cierta, y sin saberla no se muestra (T-325).
      try {
        const t = tokensDeHistorial(await getSessionMessages(id, { dir: carpeta }))
        if (!t) return null
        const maximo = await ventanas.de(t.modelo)
        if (!maximo) return null
        // Cuándo fue el último pedido no está en los mensajes: lo pone la app con la fecha de la conversación.
        return {
          usados: t.usados,
          maximo,
          porcentaje: Math.round((t.usados / maximo) * 100),
          categorias: null,
          cacheMs: t.cacheMs,
          ultimoPedido: null,
        }
      } catch {
        return null
      }
    },

    abrir(
      { carpeta, conversacion, instruccion, ajuste, tono, apagados, navegador, pc, memoria },
      alEvento,
    ): SesionMotor {
      const cola: { texto: string; fotos: FotoMotor[] }[] = []
      let despertar: (() => void) | null = null
      let terminada = false
      let deteniendo = false
      let turnoAbierto = false
      /** Con qué nombre pide esta sesión el turno de la PC (T-166). */
      const sesionPc = randomUUID()
      const soltarPc = () => opciones.turnoPc?.soltar(sesionPc)
      /** Lo último que dijo Claude Code de por qué falló un mensaje, y si el plan rechazó el pedido (F-5). */
      let errorDeMensaje: string | null = null
      let rechazo: { libera: number | null } | null = null
      /** El último reintento de Claude Code en este turno; se borra cuando vuelve a llegar algo de Claude. */
      let reintento: ReintentoSesion | null = null
      /** Por qué no se pudo resumir (T-309): Claude Code lo repite como una respuesta, en inglés, que no se muestra. */
      let falloResumen: string | null = null
      /** El modelo que responde: su ventana de contexto se recuerda para las conversaciones guardadas. */
      let modelo: string | null = null
      /** Su primera respuesta en esta sesión: recién con la siguiente Claude Code dice la ventana cierta (T-325). */
      let primeraRespuesta: string | null = null
      /** Ya se aprendió de esta sesión la ventana del modelo que responde. */
      let ventanaAprendida = false
      /** La caché de la conversación: cuánto dura y desde cuándo corre (el último pedido al modelo). */
      const cache: CacheSesion = { cacheMs: null, ultimoPedido: null }
      /** Lo que la IA dejó corriendo de fondo, sin lo que no es trabajo (los que solo miran), por id (T-65). */
      let fondo = new Map<string, string>()
      /** Terminó un turno con algo de fondo: la sesión queda abierta hasta que la IA retome y termine. */
      let esperandoFondo = false
      /** Los subagentes que lanzó la IA: lo que hacen y lo que gastan (T-156). */
      const agentes = new AgentesEnVivo(carpeta)
      const avisarAgentes = (cambiados: AgenteTrabajo[]) => {
        for (const agente of cambiados) alEvento({ tipo: 'agente', agente })
      }

      const terminarEntrada = () => {
        terminada = true
        despertar?.()
      }
      async function* entrada(): AsyncGenerator<SDKUserMessage> {
        while (true) {
          const m = cola.shift()
          if (m !== undefined) {
            turnoAbierto = true
            esperandoFondo = false
            yield {
              type: 'user',
              message: { role: 'user', content: contenidoDe(m.texto, m.fotos) },
              parent_tool_use_id: null,
            }
            continue
          }
          if (terminada) return
          await new Promise<void>((r) => {
            despertar = r
          })
          despertar = null
        }
      }

      const config: Options = {
        cwd: carpeta,
        // Las del usuario y las del proyecto: así cargan las skills, el `AGENTS.md` (o `CLAUDE.md`) y la guía (05-arquitectura.md › Seguí).
        settingSources: ['user', 'project', 'local'],
        permissionMode: 'bypassPermissions',
        allowDangerouslySkipPermissions: true,
        disallowedTools: ['AskUserQuestion'],
        systemPrompt: { type: 'preset', preset: 'claude_code', append: instruccionDeSesion(instruccion, pc) },
        // Solo en las conversaciones de Iridium: el Claude de VS Code o de la terminal no los ve (D-086).
        ...(opciones.plugins?.length
          ? { plugins: opciones.plugins.map((path) => ({ type: 'local' as const, path })) }
          : {}),
        // Sin `canUseTool`: en *bypass* el SDK no consulta permisos nunca (lo avisa él mismo; S-2, D-021).
        ...(conversacion ? { resume: conversacion } : {}),
        ...modeloYEsfuerzo(ajuste),
        ...tonoDeSesion(tono, memoria, reales.values()),
        ...agentesDeSesion(memoria),
        ...apagadosDeSesion(apagados),
        ...navegadorDeSesion(navegador),
        ...conectoresDeSesion(pc, opciones.iridium?.(carpeta) ?? null),
        ...turnoPcDeSesion(opciones.turnoPc, pc ?? null, sesionPc, carpeta),
        ...(opciones.modelo ? { model: opciones.modelo } : {}),
        ...ejecutable,
      }
      const sesion = query({ prompt: entrada(), options: config })
      let poniendoModelo: Promise<void> = Promise.resolve()

      /** Por qué falló el turno, en los motivos de la app. */
      const fallaDelTurno = (motivo: string | null): FallaMotor => {
        if (faltaSesion(errorDeMensaje)) return { tipo: 'sin-sesion' }
        if (rechazo || errorDeMensaje === 'rate_limit')
          return { tipo: 'uso-agotado', libera: rechazo?.libera ?? null }
        if (reintento?.causa === 'conexion' || (motivo && esSinConexion(motivo)))
          return { tipo: 'sin-conexion' }
        return { tipo: 'falla' }
      }
      const porMemoria = (motivo: string | null) =>
        memoria && esErrorDeMemoria(errorDeMensaje, motivo, rechazo !== null && rechazo.libera !== null)
          ? { porMemoria: true as const }
          : {}
      /** El contexto de la sesión; si ese modelo ya terminó una respuesta en ella, se aprende su ventana (T-325). */
      let ventanaCompleta = memoria?.maximo ?? null
      const preguntarContexto = async (respondio: boolean) => {
        const r = await aTiempo(sesion.getContextUsage({ detail: 'summary' }), ESPERA_DATOS_MS)
        if (!r) return null
        const cierta = respondio && modelo !== null && claveDeModelo(r.model) === claveDeModelo(modelo)
        if (cierta) {
          ventanaAprendida = true
          // La de la memoria completa es de esta conversación: la normal del modelo no cambia (T-448).
          if (memoria) ventanaCompleta = r.maxTokens
          else await ventanas.aprender(r.model, r.maxTokens)
        }
        return { r, cierta }
      }
      /**
       * El contexto en vivo (T-270): con cada respuesta del modelo, lo usado, sin esperar al final del turno. `vivo`
       * cuenta los avisos: uno que llega tarde (la ventana del modelo se preguntó) no pisa al del final. La primera
       * vez que se usa un modelo, espera a su segunda respuesta: antes no se sabe la ventana.
       */
      let vivo = 0
      let ultimoEnVivo = 0
      const contextoAlResponder = (respuesta: string, usados: number) => {
        if (usados <= 0 || usados === ultimoEnVivo) return
        ultimoEnVivo = usados
        const este = ++vivo
        const de = modelo
        void (async () => {
          if (respuesta !== primeraRespuesta && !ventanaAprendida) await preguntarContexto(true)
          const maximo = ventanaCompleta ?? (await ventanas.de(de))
          if (maximo && este === vivo && !terminada)
            alEvento({ tipo: 'contexto', contexto: contextoEnVivo(usados, maximo, cache), enVivo: true })
        })()
      }
      /** Al terminar un turno: el contexto de la conversación y el uso, antes de cerrar la sesión. */
      const datosDelTurno = async (termino: boolean) => {
        vivo++
        const [contexto, uso] = await Promise.all([
          preguntarContexto(termino || ventanaAprendida),
          aTiempo(
            sesion.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true }),
            ESPERA_DATOS_MS,
          ),
        ])
        if (contexto) {
          const { r, cierta } = contexto
          // Un turno sin una respuesta entera (sin uso, sin conexión, detenido) da el límite del modelo: vale lo aprendido.
          const maximo = cierta
            ? r.maxTokens
            : (ventanaCompleta ?? (await ventanas.de(r.model)) ?? r.maxTokens)
          alEvento({ tipo: 'contexto', contexto: conVentana(contextoDe(r, cache), maximo) })
        }
        const u = uso ? usoDe(uso) : null
        if (u) alEvento({ tipo: 'uso', uso: u })
      }

      // Mientras trabaja, el uso cada tanto: con un turno largo el medidor no queda en lo de antes (Defecto 16).
      let leyendoUso = false
      const usoEnMarcha = setInterval(() => {
        if (terminada || !turnoAbierto || leyendoUso) return
        leyendoUso = true
        void aTiempo(
          sesion.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true }),
          ESPERA_DATOS_MS,
        )
          .then((r) => {
            const u = r && !terminada ? usoDe(r) : null
            if (u) alEvento({ tipo: 'uso', uso: u })
          })
          .catch(() => {})
          .finally(() => {
            leyendoUso = false
          })
      }, opciones.releerUsoMs ?? RELEER_USO_TURNO_MS)
      usoEnMarcha.unref?.()

      void (async () => {
        let anunciada = false
        try {
          for await (const m of sesion) {
            if (!anunciada && 'session_id' in m && typeof m.session_id === 'string' && m.session_id) {
              anunciada = true
              alEvento({ tipo: 'conversacion', id: m.session_id })
            }
            // La IA volvió a llamar a un subagente de un turno anterior: sigue en su burbuja (T-405).
            if (conversacion && agentes.desconocido(m)) {
              const guardados = await leerAgentes(
                carpeta,
                conversacion,
                await leerJsonl(carpeta, conversacion),
              )
              agentes.recordar(guardados.map(({ guardado, agente }) => ({ ...guardado, ...agente })))
            }
            avisarAgentes(agentes.mensaje(m))
            if (m.type === 'system' && m.subtype === 'background_tasks_changed') {
              // La lista entera cada vez (se reemplaza, no se suma): así un aviso perdido no deja nada colgado.
              fondo = new Map(m.tasks.filter((t) => !t.ambient).map((t) => [t.task_id, t.description]))
              alEvento({ tipo: 'fondo', tareas: [...fondo.values()] })
              // Terminó lo de fondo: si la IA no retoma en un rato, la sesión se cierra igual (no queda abierta sin trabajar).
              if (fondo.size === 0 && esperandoFondo)
                setTimeout(() => {
                  if (esperandoFondo && !turnoAbierto) terminarEntrada()
                }, ESPERA_RETOMA_MS).unref?.()
            } else if (m.type === 'system' && m.subtype === 'commands_changed') {
              // Descubrió skills mientras trabajaba: la lista entera, que reemplaza a la de antes (PA-1).
              alEvento({ tipo: 'comandos', comandos: comandosDe(m.commands) })
            } else if (m.type === 'system' && m.subtype === 'status') {
              // Resume la conversación, a pedido o sola (T-309): tarda, y sin esto parece colgada.
              if (m.compact_result === 'failed') falloResumen = m.compact_error ?? null
              if (m.status === 'compacting') alEvento({ tipo: 'resumiendo', si: true })
              else if (m.compact_result)
                alEvento({
                  tipo: 'resumiendo',
                  si: false,
                  ...(m.compact_result === 'failed' ? { fallo: m.compact_error ?? 'sin motivo' } : {}),
                })
            } else if (m.type === 'system' && m.subtype === 'compact_boundary') {
              alEvento({ tipo: 'mensaje', mensaje: { tipo: 'resumida' } })
            } else if (m.type === 'system' && m.subtype === 'api_retry') {
              // Claude Code no llega a Claude y reintenta solo: sin esto, la sesión parece colgada (Defecto 10).
              reintento = reintentoDe(m)
              alEvento({ tipo: 'reintento', reintento })
            } else if (m.type === 'assistant' && m.parent_tool_use_id === null) {
              // Terminó lo de fondo y Claude Code se lo avisó a la IA: retoma sola, sin un mensaje del usuario.
              if (!turnoAbierto && esperandoFondo) {
                turnoAbierto = true
                esperandoFondo = false
                alEvento({ tipo: 'retoma' })
              }
              if (m.error) errorDeMensaje = m.error
              else reintento = null
              if (typeof m.message.model === 'string' && m.message.model !== '<synthetic>') {
                if (modelo !== m.message.model) {
                  modelo = m.message.model
                  primeraRespuesta = m.message.id
                  ventanaAprendida = false
                }
                cache.ultimoPedido = Date.now()
                cache.cacheMs = cacheDe(m.message.usage) ?? cache.cacheMs
                contextoAlResponder(m.message.id, usadosDeRespuesta(m.message.usage))
              }
              for (const mensaje of mensajesDeIa(
                m.message.content,
                carpeta,
                Date.now(),
                terminoDeResponder(m.message),
              )) {
                if (mensaje.tipo === 'ia' && mensaje.texto === falloResumen) continue
                // Sin sesión, lo dice el aviso de Iridium: el texto en inglés de Claude Code no va (R-223).
                if (mensaje.tipo === 'ia' && (faltaSesion(m.error) || esTextoSinSesion(m.message))) continue
                if (mensaje.tipo === 'herramienta' && mensaje.agente) agentes.lanzado(mensaje.agente)
                alEvento({ tipo: 'mensaje', mensaje })
              }
            } else if (m.type === 'rate_limit_event') {
              const r = m.rate_limit_info
              if (r.status === 'rejected')
                rechazo = { libera: r.resetsAt ? (r.resetsAt < 1e12 ? r.resetsAt * 1000 : r.resetsAt) : null }
            } else if (m.type === 'result') {
              const sigue = (m.queued_turn_count ?? 0) > 0 || cola.length > 0
              const resultado = deteniendo
                ? 'detenida'
                : m.is_error || m.subtype !== 'success'
                  ? 'error'
                  : 'ok'
              const motivo = resultado === 'error' ? motivoDe(m) : null
              // Detenida o con error, el subagente que no siguió de fondo ya no trabaja.
              if (resultado !== 'ok') avisarAgentes(agentes.detener(new Set(fondo.keys())))
              // Al terminar el turno suelta la PC: la que espera sigue sola.
              soltarPc()
              alEvento({
                tipo: 'turno',
                resultado,
                motivo,
                sigue,
                ...(resultado === 'error' ? { falla: fallaDelTurno(motivo), ...porMemoria(motivo) } : {}),
              })
              turnoAbierto = sigue
              deteniendo = false
              errorDeMensaje = null
              rechazo = null
              reintento = null
              if (sigue) continue
              await datosDelTurno(resultado === 'ok')
              // Con algo de fondo, la sesión queda abierta: cuando termine, Claude Code se lo avisa a la IA y ella
              // retoma (T-65); cerrarla lo cortaría a la mitad.
              if (!turnoAbierto && fondo.size > 0) esperandoFondo = true
              // Sin nada en cola ni de fondo, la sesión se cierra: un Claude Code abierto sin trabajar ocupa memoria.
              // Si mientras se leían los datos llegó otro mensaje, ya arrancó otro turno y sigue abierta.
              else if (!turnoAbierto && cola.length === 0) terminarEntrada()
            }
          }
        } catch (e) {
          // Después de Detener, el SDK termina con un error (S-2): el turno ya se informó como detenida.
          if (turnoAbierto) {
            const motivo = deteniendo ? null : corto(e instanceof Error ? e.message : String(e), 300)
            alEvento({
              tipo: 'turno',
              resultado: deteniendo ? 'detenida' : 'error',
              motivo,
              sigue: false,
              ...(deteniendo ? {} : { falla: fallaDelTurno(motivo), ...porMemoria(motivo) }),
            })
          }
        } finally {
          clearInterval(usoEnMarcha)
          soltarPc()
          avisarAgentes(agentes.detener())
          terminarEntrada()
          sesion.close()
          alEvento({ tipo: 'cerrada' })
        }
      })()

      return {
        enviar(texto, fotos = []) {
          if (terminada) return false
          cola.push({ texto, fotos })
          despertar?.()
          return true
        },
        ajustar(a) {
          if (terminada) return
          // Valen desde el próximo mensaje; null vuelve a lo de Claude Code.
          // De a uno: el último elegido es el que queda.
          poniendoModelo = poniendoModelo
            .then(() => ponerModelo(sesion as unknown as SesionConAjustes, a.modelo))
            .catch(() => {})
          void sesion.applyFlagSettings({ effortLevel: a.esfuerzo }).catch(() => {})
        },
        ponerTono(t) {
          if (terminada) return
          void sesion.applyFlagSettings({ outputStyle: t }).catch(() => {})
        },
        async detener() {
          if (terminada) return
          // Solo espera algo de fondo: se corta y la sesión se cierra (ya no hay turno que detener).
          if (!turnoAbierto) {
            if (esperandoFondo) {
              terminarEntrada()
              sesion.close()
            }
            return
          }
          deteniendo = true
          cola.length = 0
          // Si esperaba la PC, deja la fila; si la tenía, la suelta.
          soltarPc()
          await sesion.interrupt().catch(() => {})
          terminarEntrada()
        },
        cerrar() {
          terminarEntrada()
          sesion.close()
        },
      }
    },

    async conversaciones(carpeta) {
      const lista = await listSessions({ dir: carpeta, includeWorktrees: false, limit: 50 })
      return lista
        .map((s) => ({
          id: s.sessionId,
          modificada: s.lastModified,
          titulo: tituloSinLoDeIridium(s.customTitle || s.summary || s.firstPrompt),
        }))
        .sort((a, b) => b.modificada - a.modificada)
    },

    async mensajes(carpeta, id) {
      const [historial, jsonl] = await Promise.all([
        getSessionMessages(id, { dir: carpeta }),
        leerJsonl(carpeta, id),
      ])
      const agentes = new Map(
        (await leerAgentes(carpeta, id, jsonl)).map(({ agente }) => [agente.id, agente]),
      )
      return mensajesDeHistorial(
        conversacionEntera(jsonl, historial),
        carpeta,
        salidasDeComandos(jsonl),
        agentes,
      )
    },

    // Claude Code las guarda en `.claude\projects\<ruta con guiones>` (D-083).
    mudarConversaciones: (antes, despues) =>
      moverConversaciones(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude'), antes, despues),
  }
}
